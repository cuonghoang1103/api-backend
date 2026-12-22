/**
 * kubernetes-admin-cka — Chapter 12 — The CKA exam and interviews / Chương 12 — Thi CKA và phỏng vấn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T20:20. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — The CKA exam and interviews|||Chương 12 — Thi CKA và phỏng vấn",
  description: "Thi trên terminal có giờ, và trả lời như người đã vận hành cụm thật.",
  lessons: [
    {
      title: "12.1 — The CKA curriculum: domains, weights and what changed in recent revisions|||12.1 — Đề cương CKA: các mảng, tỉ trọng và những gì đổi ở các bản gần đây",
      slug: "cka-12-1-de-cuong",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc đề cương CKA chính thức (5 mảng, tỉ trọng, v1.37), đối chiếu từng mục với bài trong khoá bằng YAML, chia giờ ôn, theo dõi lịch đổi đề cương và làm một tác vụ luyện kiểu đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · The CKA curriculum</span>
<h2>The CKA curriculum is your study map: five domains with clear weights, and you must check yourself whether the map is still current</h2>
<p class="lead">You have been through most of the course: building a cluster, upgrading, backing up etcd, renewing certificates, scheduling, troubleshooting. This lesson answers one question: in the CKA (Certified Kubernetes Administrator) exam, which domain carries how much weight, which lesson of this course covers each item, which Kubernetes version the exam is based on, and how do you notice that the curriculum has changed. By the end you can read the official curriculum PDF yourself, build a mapping table in YAML, split your study hours by weight, and solve an exam-style drill in a few minutes.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-12-1-de-cuong/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-12-1-de-cuong/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a> (Kubernetes course): a cluster is a control plane (the brain: kube-apiserver, etcd, scheduler, controller-manager) plus nodes running kubelet and a container runtime. Chapter 1 of this course opened each of those parts, so today we do not re-teach the architecture; we use it as the frame to attach each curriculum item to the right lesson. The question "what is CKA and who does this job" is answered in the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-8-bat-dau-tai-day">opening lesson 0.8</a>.</p></div>

<h3>Why read the curriculum before you study</h3>
<p>Imagine you hire an inspection of a whole building: the management hands you a sheet saying "electricity is one part, water another, fire safety another". If you skip that sheet you will study everything evenly, or worse, study the part you like and skip the part that carries most points. <strong>The curriculum is that sheet.</strong> It is published openly by the CNCF (Cloud Native Computing Foundation — the foundation that hosts Kubernetes and many related open-source projects).</p>
<p>There are two practical reasons to read it first. First, the exam is <strong>hands-on in the command line</strong>: you solve several tasks on a real cluster against the clock. There is no time to learn on the spot, so knowing which domain is heavy helps you allocate study hours. (Exam technique — looking things up in the docs, <code>ssh</code> to the right host, aliases — is taught in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a>; this lesson only covers "what is examined".) Second, loose material (blog posts, old videos, "collected exam questions") usually describes an <em>older version</em> of the curriculum. Only the official file tells you what is examined today.</p>
<p>For you, Cường, it is also about the job: when applying for a DevOps internship at FPT Software, the recruiter does not ask "how many commands do you know" but "what can you do on a cluster". The CKA curriculum is that list of tasks, agreed across the industry, so reading it is also a way to read "what a cluster administrator must know". In week one on a project nobody usually hands you top-level rights; you typically start by asking the cluster what your own account may do:</p>
<pre><code class="language-bash"># week one on a project: before touching anything, ask the cluster what your account may do
kubectl auth can-i --list
kubectl auth can-i get nodes
kubectl auth can-i delete nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints a table with the columns <code>Resources</code>, <code>Non-Resource URLs</code>, <code>Resource Names</code>, <code>Verbs</code> listing what the current account may do; the next two print a single word, <code>yes</code> or <code>no</code>. <strong>Done when:</strong> with an admin account on your lab both answers are <code>yes</code>; with a read-only account <code>get nodes</code> is <code>yes</code> and <code>delete nodes</code> is <code>no</code>.</p></div>

<h3>Where the curriculum lives and the exam rules</h3>
<p>The only trustworthy source is the repository <code>github.com/cncf/curriculum</code>, where the CNCF keeps the curriculum PDFs; the current file this lesson relies on is <code>CKA_Curriculum_v1.37.pdf</code>. The official exam page is the CKA certification page of the Linux Foundation (the parent organisation of the CNCF, which sells and runs the exam). The course coordinator read both pages on 08/12/2026, and the rules below come from them:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Format</span><span class="v">Online proctored (watched remotely by a supervisor), hands-on in the command line: you solve several tasks on a real cluster.</span></div>
<div class="kv"><span class="k">Duration</span><span class="v">2 hours for the whole exam.</span></div>
<div class="kv"><span class="k">Kubernetes version</span><span class="v">The exam is based on Kubernetes v1.37 (the current curriculum).</span></div>
<div class="kv"><span class="k">Exam environment updates</span><span class="v">Follows the newest minor release, within roughly 4–8 weeks after Kubernetes ships it.</span></div>
<div class="kv"><span class="k">Price, retakes, certificate validity</span><span class="v">This lesson prints no figures — those terms change over time; read the official page on the day you register.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — studying from an old blog post or video.</strong> A video from two years ago may teach correct commands that belong to an older curriculum: some items were added, some lost their explicit name. How to avoid it: open the PDF of the exact version (the file name carries the version number), write down the date you read it, and treat every other source as secondary.</p></div>

<h3>Five domains and their weights</h3>
<p>The curriculum splits knowledge into five domains, each with a weight. Think of it as the scoring sheet of a building inspection: incident handling is the heaviest part, then building and configuring the systems, then the plumbing, then room allocation, and finally storage.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Troubleshooting — 30%</span><span class="lz-v">Clusters and nodes, cluster components, resource monitoring, container output streams, services and networking. Like the building's emergency crew.</span></div>
<div class="lz-layer"><span class="lz-k">Cluster Architecture, Installation &amp; Configuration — 25%</span><span class="lz-v">RBAC, infrastructure preparation, kubeadm, cluster lifecycle, highly available control plane, Helm and Kustomize, CNI/CSI/CRI interfaces, CRDs and operators. Like constructing and handing over the building.</span></div>
<div class="lz-layer"><span class="lz-k">Services &amp; Networking — 20%</span><span class="lz-v">Pod connectivity, NetworkPolicy, ClusterIP/NodePort/LoadBalancer and endpoints, Gateway API, Ingress, CoreDNS. Like the pipes and the phone book.</span></div>
<div class="lz-layer"><span class="lz-k">Workloads &amp; Scheduling — 15%</span><span class="lz-v">Rolling updates and rollbacks, ConfigMaps and Secrets, autoscaling, self-healing, admission and scheduling (limits, node affinity…). Like the room allocator and the house rules.</span></div>
<div class="lz-layer"><span class="lz-k">Storage — 10%</span><span class="lz-v">StorageClass and dynamic provisioning, volume types, access modes, reclaim policy, PV/PVC. Like each tenant's storage room.</span></div>
</div>
<p>The total is 100%. The program below reads the lesson's own hand-written YAML file (you will see it in the "Run it step by step" section), checks the weights sum, and splits 120 minutes by weight. This is the lesson's <strong>assumed split</strong>, not a CNCF rule: it only gives you a number to compare against a real clock while practising.</p>
<div class="out">Đề cương ghi tay — Kubernetes v1.37, thời gian thi 120 phút
Tổng trọng số 5 mảng = 100% → hợp lệ

Mảng                                                  Trọng số  Số mục  Phút (giả định chia theo trọng số)
Troubleshooting                                       30%       5       36
Cluster Architecture, Installation &amp; Configuration    25%       8       30
Services &amp; Networking                                 20%       6       24
Workloads &amp; Scheduling                                15%       5       18
Storage                                               10%       3       12

Giả định để tự tính lại: thời gian chia theo trọng số, mọi phần trăm khó như nhau.
Trọng số trung bình mỗi mục (trọng số ÷ số mục): thấp nhất 3.00%, cao nhất 6.00%</div>
<p>Reading the result: Troubleshooting is almost a third of the exam, so 36 minutes in this split is a reference, not a hard limit. The "items" column and the "weight ÷ items" figure are only reference numbers from this lesson's own hand-written record; the curriculum is not graded per item, so do not use them to order your study (and fewer items does not mean easier).</p>
<div class="callout warn"><p>The weight is the weight of a <em>knowledge domain</em> in the curriculum, not a promise that the exam has exactly that many questions or minutes for that domain. This lesson has no official figure for the number of tasks or the points per task, so use the weights only as a direction for study.</p></div>

<h3>Inside each domain: the concrete work</h3>
<p>Below is the list of work according to the v1.37 curriculum, summarised in plain words (open the PDF to compare against the original wording). Each domain is a group of administrator tasks:</p>
<ul>
<li><strong>Troubleshooting (30%)</strong>: troubleshoot clusters and nodes; troubleshoot cluster components; monitor resource usage; read container output streams; troubleshoot services and networking.</li>
<li><strong>Cluster Architecture, Installation &amp; Configuration (25%)</strong>: manage RBAC; prepare infrastructure; create and manage clusters with kubeadm; manage the cluster lifecycle; highly available control plane; use Helm and Kustomize to install cluster components; understand the extension interfaces CNI, CSI, CRI; understand CRDs and install operators.</li>
<li><strong>Services &amp; Networking (20%)</strong>: Pod-to-Pod connectivity; NetworkPolicy; ClusterIP, NodePort, LoadBalancer and endpoints; Gateway API; Ingress controllers and Ingress; CoreDNS.</li>
<li><strong>Workloads &amp; Scheduling (15%)</strong>: rolling updates and rollbacks; ConfigMaps and Secrets; workload autoscaling; self-healing primitives; admission and scheduling (limits, node affinity…).</li>
<li><strong>Storage (10%)</strong>: StorageClass and dynamic provisioning; volume types, access modes, reclaim policy; PVs and PVCs.</li>
</ul>
<p>Two things deserve attention. One: the current curriculum names Helm and Kustomize, the CNI/CSI/CRI interfaces, CRDs and operators, Gateway API, and workload autoscaling: these are "platform-style" items, not just kubectl commands. Two: <strong>the v1.37 curriculum no longer carries a dedicated name for "etcd backup and restore" or "certificate management"</strong> (per the coordinator's note from the official page, 08/12/2026). This course still teaches both in depth (Chapters 4 and 5) because they are real administrator work. But this lesson does <strong>not</strong> say "it is certainly not in the exam": a curriculum lists competencies, it does not guarantee which commands will or will not appear. The safe reasoning is to learn both.</p>

<h3>Map each item to a lesson of this course</h3>
<p>The practical job of this lesson is to turn the curriculum into an "item → lesson" table. Below is the table by domain; each lesson cell is a link inside the course. Items that belong to the application side, covered by the Kubernetes course that is still being written, say "will be studied in depth in" rather than "already learned".</p>
<table>
<thead><tr><th>Domain</th><th>Curriculum item</th><th>Lessons in this course</th></tr></thead>
<tbody>
<tr><td>Troubleshooting 30%</td><td>Troubleshoot clusters and nodes</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a></td></tr>
<tr><td></td><td>Troubleshoot cluster components</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a></td></tr>
<tr><td></td><td>Resource monitoring and container logs</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a></td></tr>
<tr><td></td><td>Troubleshoot services and networking</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>Cluster Architecture 25%</td><td>RBAC</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a></td></tr>
<tr><td></td><td>Infrastructure, kubeadm, configuration</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a></td></tr>
<tr><td></td><td>Cluster lifecycle</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a></td></tr>
<tr><td></td><td>Highly available control plane</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a></td></tr>
<tr><td></td><td>Helm/Kustomize, CRDs/operators</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a></td></tr>
<tr><td></td><td>CNI, CSI, CRI interfaces</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a></td></tr>
<tr><td>Services &amp; Networking 20%</td><td>Pod connectivity, CNI</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a></td></tr>
<tr><td></td><td>NetworkPolicy</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a></td></tr>
<tr><td></td><td>Services, endpoints</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a></td></tr>
<tr><td></td><td>Gateway API, Ingress</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a></td></tr>
<tr><td></td><td>CoreDNS</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>Workloads &amp; Scheduling 15%</td><td>Rolling updates, ConfigMap/Secret, autoscaling, self-healing</td><td>Will be studied in depth in the Kubernetes course: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">Rollout 2.2</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">ConfigMap 4.1</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">HPA 6.3</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Probe 6.1</a> (these numbers are lessons of the <em>Kubernetes</em> course, not lessons 6.3/6.1 of this course)</td></tr>
<tr><td></td><td>Admission and scheduling</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a></td></tr>
<tr><td>Storage 10%</td><td>StorageClass, volumes, PV/PVC</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a></td></tr>
</tbody>
</table>
<p>The table is machine-checked: the program <code>02-doi-chieu-bai.mjs</code> reads the same YAML file plus the list of 49 teaching lessons in Chapters 1–11, verifies that every lesson slug exists, counts items per domain, and lists lessons that map to no item.</p>
<div class="out">Đối chiếu: mục đề cương → bài trong khoá kubernetes-admin-cka
Troubleshooting                                        30%  mục=5  có bài trong khoá này=5  chỉ ở khoá kubernetes=0  chưa gắn=0
Cluster Architecture, Installation &amp; Configuration     25%  mục=8  có bài trong khoá này=8  chỉ ở khoá kubernetes=0  chưa gắn=0
Services &amp; Networking                                  20%  mục=6  có bài trong khoá này=6  chỉ ở khoá kubernetes=0  chưa gắn=0
Workloads &amp; Scheduling                                 15%  mục=5  có bài trong khoá này=1  chỉ ở khoá kubernetes=4  chưa gắn=0
Storage                                                10%  mục=3  có bài trong khoá này=3  chỉ ở khoá kubernetes=0  chưa gắn=0

Slug sai: 0
Mục thuộc khoá kubernetes (nền ứng dụng):
  - Rolling update và rollback → k8s-2-2-rollout
  - ConfigMap và Secret → k8s-4-1-configmap
  - Autoscaling workload → k8s-6-3-hpa
  - Nguyên thủy tự lành của workload → k8s-6-1-probe

Việc quản trị khoá dạy nhưng đề cương v1.37 không còn ghi tên riêng:
  - Sao lưu và khôi phục etcd: 5 bài
  - Quản lý chứng chỉ của cụm: 2 bài

Bài dạy chưa gắn với mục nào trong bản ghi (4/49) — hãy đối chiếu lại với PDF:
  - cka-1-1-neu-da-hoc-k8s
  - cka-5-5-audit-ma-hoa
  - cka-7-4-priority
  - cka-7-5-static-daemonset</div>
<p>Three conclusions from the output. <strong>One</strong>: the three heaviest domains (Troubleshooting, Cluster Architecture, Services &amp; Networking) have a lesson in this course for every item of the record. <strong>Two</strong>: in Workloads &amp; Scheduling only one item (admission and scheduling) is taught in depth here; the other four are application-side items that belong to the Kubernetes course, which is <em>still being written</em>, so this lesson only says "will be studied in depth in". If you are not solid on those four, study the Kubernetes course before booking the exam. <strong>Three</strong>: the four lessons mapped to no item (<code>cka-1-1</code> is the architecture recap; audit and Secret encryption; PriorityClass; static pods and DaemonSets) are not superfluous: the lesson's hand-written record only maps an item when the curriculum wording clearly matches. When you compare with the PDF and find an item that covers them, edit the YAML file — that is exactly what you will do in the practice section.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open the PDF of the exact version</div><div class="lz-nsub">github.com/cncf/curriculum, file CKA_Curriculum_v1.37.pdf. Write down the date you read it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Copy it into your own YAML</div><div class="lz-nsub">One line per item: id, meaning, list of lessons. Use your own words, not the original text.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run the mapping program</div><div class="lz-nsub">Wrong slugs, items with no lesson, lessons with no item — it prints them all.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Self-rate each domain 1–5</div><div class="lz-nsub">Be honest; a low score in a heavy domain is where to start.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Split the hours, then drill tasks</div><div class="lz-nsub">Each week re-check that curriculum and lab still match.</div></div></div>
</div>

<h3>The exam's Kubernetes version: keep your lab close to it</h3>
<p>The exam is based on Kubernetes v1.37, and the exam environment follows the newest minor release within roughly 4–8 weeks after Kubernetes ships it. The consequence for you: if your lab runs a version that is too old, you practise on a cluster that may lack features or behave differently. The Kubernetes project maintains the three newest branches (currently 1.37, 1.36, 1.35), and since 1.19 each minor release is patched for about a year (<a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">the Version Skew Policy page</a>, read 08/12/2026). A lab on a version that has left those three branches gets no more patches.</p>
<p>The program <code>05-phien-ban-lab.mjs</code> reads <code>phien-ban-lab.yaml</code> (three assumed labs; replace them with yours) and answers three questions: is the lab still inside the three supported branches, how many minor versions away from the exam is it, and is kubectl within ±1 minor of kube-apiserver. This is a <strong>simulation</strong> of the rules on the Version Skew Policy page and the kubeadm-upgrade page (kubeadm upgrades one minor version at a time); it only compares minor numbers and ignores patch versions and specific features.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/releases/version-skew-policy/ và trang kubeadm-upgrade
Đề thi dựa trên Kubernetes 1.37; nhánh đang được hỗ trợ: 1.37, 1.36, 1.35

ba-may-ao-kubeadm    cụm 1.36, kubectl 1.36
  còn hỗ trợ: có
  cách đề thi: 1 bản minor — đường nâng kubeadm: 1.36 → 1.37
  kubectl lệch cụm 0 bản → trong ±1, được hỗ trợ

kind-nhanh           cụm 1.35, kubectl 1.34
  còn hỗ trợ: có
  cách đề thi: 2 bản minor — đường nâng kubeadm: 1.35 → 1.36 → 1.37
  kubectl lệch cụm 1 bản → trong ±1, được hỗ trợ

cum-cu-bo-quen       cụm 1.33, kubectl 1.33
  còn hỗ trợ: KHÔNG (ngoài 3 nhánh mới nhất)
  cách đề thi: 4 bản minor — đường nâng kubeadm: 1.33 → 1.34 → 1.35 → 1.36 → 1.37
  kubectl lệch cụm 0 bản → trong ±1, được hỗ trợ</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Kubernetes ships a new minor</span><span class="lz-d">For example the minor after the current exam version.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Roughly 4–8 weeks later</span><span class="lz-d">The exam environment moves to the newest minor.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The curriculum may get a new file</span><span class="lz-d">The PDF name carries the version; check the cncf/curriculum repository.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Upgrade your lab</span><span class="lz-d">One minor at a time with kubeadm, following <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Re-practise what changed</span><span class="lz-d">Only the differing items, not everything from scratch.</span></div>
</div>
<p>How to upgrade the lab was taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a> and the version skew policy in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a>; your three VMs were built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>. Before the exam, re-check two things on the official page: which version the exam is based on, and which version the exam environment currently runs. The figure "4–8 weeks" is only the range the certification page gave when it was read, not a specific calendar.</p>
<div class="callout ok"><p>You do not need to chase every patch release. The goal of the lab is the same minor version as the exam, or as close as possible, with kubectl within ±1 minor of the cluster.</p></div>

<h3>What changed, and how to follow the curriculum's change calendar</h3>
<p>You will often see "CKA just changed its exam!" online. What this lesson can state, based on the official page read on 08/12/2026, is only the present state of v1.37: it names Helm/Kustomize, CNI/CSI/CRI, CRDs/operators, Gateway API, autoscaling, and it carries <strong>no dedicated name</strong> for etcd backup/restore and certificate management. The lesson does <strong>not</strong> narrate "which version added which item on which date", because no comparable older version was read while writing; writing it would be guessing. Instead, you get a way to verify it yourself, using the Git history of the CNCF repository:</p>
<pre><code class="language-bash"># 1) get the official curriculum repo (history first, files fetched on demand)
git clone --filter=blob:none https://github.com/cncf/curriculum.git
cd curriculum
# 2) find the CKA curriculum file and the history of its changes
ls | grep -i cka
git log --oneline --name-status -- 'CKA_Curriculum*'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and makes no outside network calls) — on your machine you should see:</strong> <code>git clone</code> reports creating the <code>curriculum</code> directory; <code>ls | grep -i cka</code> prints the names of the CKA curriculum PDFs; <code>git log</code> prints, for each commit, a short hash and the file status line (for example <code>A</code> means added, <code>M</code> means modified). <strong>Done when:</strong> you can count how many times the CKA file appears in the history and write down the file name of the current version.</p></div>
<p>A PDF is a binary file, so <code>git diff</code> usually cannot show its content. The workable way is to convert each version to plain text and compare (this needs <code>pdftotext</code> from the poppler package, optional):</p>
<pre><code class="language-bash"># needs pdftotext (poppler package) — optional; take the old file name from the git log output above
git show &lt;old-commit&gt;:&lt;old-file-name&gt;.pdf &gt; old.pdf
pdftotext -layout old.pdf old.txt
pdftotext -layout CKA_Curriculum_v1.37.pdf new.txt
diff old.txt new.txt | less</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not run commands against the real repository) — on your machine you should see:</strong> <code>diff</code> prints lines starting with <code>&lt;</code> (only in the old version) and <code>&gt;</code> (only in the new one). <strong>Done when:</strong> you can write the list of items added and removed between the two versions. If <code>pdftotext</code> output is messy, comparing the two tables of contents by eye is fine too.</p></div>
<p>If you prefer to install nothing, do it the lesson's way: keep one YAML snapshot per reading, then compare two snapshots with a program. The program <code>04-so-sanh-ban.mjs</code> below compares <code>de-cuong-v1.37.yaml</code> with an <strong>assumed version B</strong> that the lesson edited by hand (two weights changed, two items removed) only to test the tool. <strong>It is not the real history of the CNCF curriculum.</strong></p>
<div class="out">So sánh bản A (v1.37 ghi tay) với bản B (GIẢ ĐỊNH — không phải lịch sử thật)
~ trọng số Troubleshooting: 30% → 35%
~ trọng số Workloads &amp; Scheduling: 15% → 10%
- mục bị bỏ [Cluster Architecture, Installation &amp; Configuration]: CRD và operator
- mục bị bỏ [Services &amp; Networking]: Gateway API
Tổng số khác biệt: 4
Việc phải làm khi có khác biệt: mở bài khoá ứng với mảng/mục đó (cột "bai" trong YAML) và ôn lại.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "the curriculum does not name it" as "never asked", or the reverse.</strong> etcd and certificates no longer have a dedicated name, yet you cannot troubleshoot the control plane (30% of the exam) without understanding etcd and certificates. Conversely, the word "Helm" in the curriculum does not mean you must know the whole Helm book: you only need to do the task described. How to avoid it: read an item as a competency ("what can you do"), then ask "what must I know underneath to do it".</p></div>
<p>The real incidents below show why the two heaviest domains revolve around operating the cluster, not just running applications. On <strong>14/03/2023</strong> Reddit had its "Pi-Day" outage while upgrading a cluster from Kubernetes 1.23 to 1.24: the label <code>node-role.kubernetes.io/master</code> no longer existed, and a configuration (related to Calico) that depended on that label selected the wrong nodes. On <strong>08/03/2023</strong> Datadog had an incident when a systemd patch affected routes managed by Cilium. Both are cluster-administration incidents, exactly the kind of work the Troubleshooting domain and the cluster lifecycle items test (read the original write-ups through the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue). The shared lesson: upgrades and infrastructure changes are when a cluster is most likely to break, which is why both the exam and the job give them so much room.</p>

<h3>Run it step by step: build your own mapping tool</h3>
<p>You need no cluster for this part, only Node 22 or newer (Mac, Windows or Linux). Step 1: create a scratch folder and copy the lesson's files into it. The central file is the curriculum YAML, one line per item. Here is the start of it (the Troubleshooting domain):</p>
<pre><code class="language-yaml"># Đề cương CKA — bản ghi tay theo Kubernetes v1.37 (nguồn: github.com/cncf/curriculum, tệp CKA_Curriculum_v1.37.pdf).
# Đây là BẢN GHI TÓM TẮT bằng tiếng Việt của khoá học (không phải bản sao nguyên văn). Bạn nên tự mở PDF và đối chiếu từng dòng.
version: "1.37"
thoi_gian_phut: 120
mang:
  - ten: Troubleshooting
    trong_so: 30
    muc:
      - { id: ts-cum-node,   y: "Gỡ lỗi cụm và node",                         bai: [cka-10-1-phuong-phap, cka-10-2-node-notready] }
      - { id: ts-thanh-phan, y: "Gỡ lỗi các thành phần của cụm",              bai: [cka-10-3-control-plane-hong, cka-1-2-apiserver, cka-1-3-etcd, cka-1-4-scheduler-controller, cka-1-5-kubelet-cri] }
      - { id: ts-tai-nguyen, y: "Theo dõi mức dùng tài nguyên của cụm và ứng dụng", bai: [cka-10-5-log-chi-so-cum, cka-8-4-co-gian-cum] }
      - { id: ts-log,        y: "Đọc luồng output của container",             bai: [cka-10-5-log-chi-so-cum] }
      - { id: ts-mang,       y: "Gỡ lỗi service và mạng",                     bai: [cka-10-4-mang-hong, cka-6-4-service-endpoint, cka-6-3-coredns] }</code></pre>
<p>Step 2: read the file with a program. This is the whole of <code>01-doc-de-cuong.mjs</code>, short enough for you to retype (it uses the small helper <code>lib.mjs</code> that reads YAML with js-yaml, the only package you must install):</p>
<pre><code class="language-javascript">// 01 — đọc CHÍNH tệp de-cuong-v1.37.yaml: kiểm tổng trọng số, đếm mục, và chia 120 phút theo trọng số (phép chia giả định).
// MÔ PHỎNG/TÍNH TOÁN: không phải công cụ của CNCF. Quy tắc duy nhất lấy từ nguồn: 5 mảng + trọng số + 2 giờ (trang thi CKA của Linux Foundation).
import { doc, pad } from './lib.mjs';
const d = doc('de-cuong-v1.37.yaml');
console.log(&#96;Đề cương ghi tay — Kubernetes v&#36;{d.version}, thời gian thi &#36;{d.thoi_gian_phut} phút&#96;);
const tong = d.mang.reduce((s, m) =&gt; s + m.trong_so, 0);
console.log(&#96;Tổng trọng số 5 mảng = &#36;{tong}% → &#36;{tong === 100 ? 'hợp lệ' : 'SAI, kiểm lại bản ghi'}&#92;n&#96;);
console.log(pad('Mảng', 54) + pad('Trọng số', 10) + pad('Số mục', 8) + 'Phút (giả định chia theo trọng số)');
for (const m of [...d.mang].sort((a, b) =&gt; b.trong_so - a.trong_so)) {
  const phut = (d.thoi_gian_phut * m.trong_so) / 100;
  console.log(pad(m.ten, 54) + pad(m.trong_so + '%', 10) + pad(m.muc.length, 8) + phut);
}
const gia = d.mang.map((m) =&gt; m.trong_so / m.muc.length);
console.log('&#92;nGiả định để tự tính lại: thời gian chia theo trọng số, mọi phần trăm khó như nhau.');
console.log(&#96;Trọng số trung bình mỗi mục (trọng số ÷ số mục): thấp nhất &#36;{Math.min(...gia).toFixed(2)}%, cao nhất &#36;{Math.max(...gia).toFixed(2)}%&#96;);</code></pre>
<p>Step 3: run the first three programs in order and compare the output with the blocks above:</p>
<pre><code class="language-bash"># your scratch folder: copy the lesson's .yaml and .mjs files in, then install exactly one package
npm install js-yaml@4
node 01-doc-de-cuong.mjs
node 02-doi-chieu-bai.mjs
node 03-ke-hoach-on.mjs</code></pre>
<div class="callout ok"><p><strong>On your machine you should see:</strong> program 01 prints a line confirming that the five weights sum to 100% (followed by the five-domain table); program 02 prints "Slug sai: 0" (zero wrong slugs). The output of 01 and 02 must match the output blocks above (that output was measured on the authoring machine, one run — yours does not differ because it is pure computation). <strong>Done when:</strong> you change one weight to 31 and see a line starting with "SAI" (the program telling you the record is wrong) appear.</p></div>
<p>Step 4: the study plan. The lesson's formula (not the CNCF's): a domain's priority = weight × (6 − self-rating 1..5), then the remaining hours are split in proportion to priority. A low score in a heavy domain pushes its priority up. The file <code>tu-danh-gia-mau.yaml</code> is an <strong>assumed sample</strong>; you must replace it with your real ratings:</p>
<pre><code class="language-javascript">const d = doc('de-cuong-v1.37.yaml');
const t = doc('tu-danh-gia-mau.yaml');
const dong = d.mang.map((m) =&gt; ({ ten: m.ten, w: m.trong_so, diem: t.diem[m.ten], uuTien: m.trong_so * (6 - t.diem[m.ten]) }));
const tong = dong.reduce((s, x) =&gt; s + x.uuTien, 0);
console.log(&#96;Tự chấm (MẪU giả định) và kế hoạch &#36;{t.gio_con_lai} giờ — công thức: ưu tiên = trọng số × (6 − điểm)&#96;);
console.log(pad('Mảng', 54) + pad('w%', 5) + pad('điểm', 6) + pad('ưu tiên', 9) + 'giờ');
let cong = 0;
for (const x of [...dong].sort((a, b) =&gt; b.uuTien - a.uuTien)) {
  const gio = Math.round((t.gio_con_lai * x.uuTien) / tong * 10) / 10;
  cong += gio;
  console.log(pad(x.ten, 54) + pad(x.w, 5) + pad(x.diem, 6) + pad(x.uuTien, 9) + gio);
}</code></pre>
<div class="out">Tự chấm (MẪU giả định) và kế hoạch 40 giờ — công thức: ưu tiên = trọng số × (6 − điểm)
Mảng                                                  w%   điểm  ưu tiên  giờ
Troubleshooting                                       30   2     120      14.8
Cluster Architecture, Installation &amp; Configuration    25   3     75       9.2
Services &amp; Networking                                 20   3     60       7.4
Storage                                               10   2     40       4.9
Workloads &amp; Scheduling                                15   4     30       3.7
Tổng giờ sau làm tròn: 40.0</div>
<p>With the assumed sample, Troubleshooting gets the most hours because it is both the heaviest and rated low; Workloads &amp; Scheduling gets the fewest because it is rated high. Try changing the Storage rating to 5 and see where its 4.9 hours go. Remember that a formula for splitting hours is only a suggestion: the domain you fear most should still be touched every week.</p>

<h3>An exam-style task (a practice drill, not a leaked exam)</h3>
<div class="callout ok"><p><strong>Practice task — suggested time 8 minutes.</strong> This is a drill the course wrote for hand practice, not a leaked real exam. On your cluster: (1) create namespace <code>lab-a</code>; (2) create ServiceAccount <code>ci</code> in <code>lab-a</code>; (3) give <code>ci</code> read access (the built-in ClusterRole <code>view</code>) <strong>only within</strong> <code>lab-a</code>; (4) set ResourceQuota <code>hanmuc</code> in <code>lab-a</code>: at most 4 Pods and a total <code>requests.cpu</code> of 2.</p></div>
<p>This task touches two domains: RBAC (Cluster Architecture) and resource limits (Workloads &amp; Scheduling). The solution uses only imperative commands (direct commands, no hand-written YAML). The program <code>06-tac-vu-luyen.mjs</code> runs the <strong>real kubectl in client mode</strong> (<code>--dry-run=client -o yaml</code>, no cluster needed), writes the manifests to files, reads them back with js-yaml, and then grades them with a simulated grader. The "grading" and the "scope of a RoleBinding" parts are a <strong>simulation</strong>: it only reads fields in the YAML, has no real apiserver, and does not know the real content of the ClusterRole <code>view</code>.</p>
<div class="out">$ kubectl create namespace lab-a --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: lab-a
spec: {}
status: {}

$ kubectl create serviceaccount ci -n lab-a --dry-run=client -o yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: lab-a

$ kubectl create rolebinding xem -n lab-a --clusterrole=view --serviceaccount=lab-a:ci --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: xem
  namespace: lab-a
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- kind: ServiceAccount
  name: ci
  namespace: lab-a

$ kubectl create quota hanmuc -n lab-a --hard=pods=4,requests.cpu=2 --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: hanmuc
  namespace: lab-a
spec:
  hard:
    pods: "4"
    requests.cpu: "2"
status: {}

Đọc lại bằng js-yaml: Namespace/lab-a , ServiceAccount/ci , RoleBinding/xem , ResourceQuota/hanmuc

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/reference/access-authn-authz/rbac/ (RoleBinding chỉ có hiệu lực trong namespace của nó) ; bỏ qua: nội dung thật của ClusterRole view, xác thực, admission.
  SA lab-a/ci mang quyền "view" trong namespace lab-a: CÓ
  SA lab-a/ci mang quyền "view" trong namespace lab-b: KHÔNG

Bộ chấm mô phỏng:
  [x] namespace lab-a
  [x] ServiceAccount ci nằm trong lab-a
  [x] dùng RoleBinding (không phải ClusterRoleBinding)
  [x] roleRef = ClusterRole view
  [x] quota pods = 4
  [x] quota requests.cpu = 2
Điểm: 6/6</div>
<p>Notice the middle of the output: a <code>RoleBinding</code> pointing at the <code>ClusterRole</code> <code>view</code> only takes effect inside the RoleBinding's own namespace (<code>lab-a</code>); in <code>lab-b</code> it does not. This is where many people go wrong: with a <code>ClusterRoleBinding</code> the permission would cover the whole cluster. Now run the solution on your real cluster:</p>
<pre><code class="language-bash"># solution: imperative commands only, no hand-typed YAML
kubectl create namespace lab-a
kubectl create serviceaccount ci -n lab-a
kubectl create rolebinding xem -n lab-a --clusterrole=view --serviceaccount=lab-a:ci
kubectl create quota hanmuc -n lab-a --hard=pods=4,requests.cpu=2
# verify the result yourself — do not trust memory
kubectl auth can-i list pods -n lab-a --as=system:serviceaccount:lab-a:ci
kubectl auth can-i list pods -n default --as=system:serviceaccount:lab-a:ci
kubectl describe quota hanmuc -n lab-a</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the four <code>create</code> commands each report the object created (<code>namespace/lab-a created</code> and similar lines); the first <code>auth can-i</code> prints <code>yes</code>, the second prints <code>no</code>; <code>describe quota</code> shows a table with two rows, <code>pods</code> and <code>requests.cpu</code>, with the <code>Used</code> column at 0 and the <code>Hard</code> column at 4 and 2 respectively. <strong>Done when:</strong> all three checks come out as above and you finish in about 8 minutes without opening the docs.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — finishing and never checking.</strong> In a hands-on task, verifying your own result is half the skill. Like the real cuongthai.com incident of 18/08/2026: build green, push green, swap green, yet the backend image ran wrong and the API returned 502 for about seven minutes; the lesson was "green does not mean it runs". On a cluster, always have one final check command (<code>auth can-i</code>, <code>get</code>, <code>describe</code>) for every task.</p></div>

<h3>How companies do it</h3>
<p>On customer projects that self-host their cluster (banks, telecoms — said qualitatively), the CKA curriculum often serves as the <strong>team's competency list</strong> more than as an exam. One neat practice: each person self-rates 1–5 across the five domains, and the team immediately sees which domain only one person knows (a risk if that person leaves). The kubeadm configuration is kept in Git; upgrades follow a calendar (each minor release is patched for about a year, so you cannot sit on one version forever); etcd backups run automatically to a place outside the cluster, with restore drills at regular intervals; there are alerts for certificates about to expire; a change request before anyone touches the control plane; a runbook for a NotReady node; cluster-admin rights held by a few people, with a recorded emergency entry.</p>
<p>On a managed cluster (EKS, GKE, AKS — Kubernetes services run by a cloud provider) the provider runs the control plane, but version upgrades, add-ons, quotas, scheduling, networking and storage remain the team's work. That means most of Troubleshooting, Services &amp; Networking, Workloads &amp; Scheduling and Storage is still daily work; only building the control plane and etcd is reduced.</p>
<p><strong>How does an intern DevOps meet this in week one?</strong> Usually you are not allowed near the control plane yet. The real work: run <code>kubectl auth can-i --list</code> to learn your own rights, read the runbook, use <code>kubectl get</code>/<code>describe</code>/<code>logs</code> when something breaks, and ask "who holds the etcd backup, and when is the next upgrade". The CKA curriculum helps you see which domain each of those three questions belongs to.</p>
<div class="callout ok"><p><strong>And for cuongthai.com?</strong> cuongthai.com runs on one VPS with Docker Compose and the <code>deploy-nha.sh</code> script, with no cluster, so you do not need CKA to operate it. Only small-scale equivalents exist: the reverse proxy's self-renewing TLS certificate ↔ cluster certificates that expire after a year; PostgreSQL backups ↔ etcd backups; one failed deploy ↔ one failed cluster upgrade. A certificate is only worth the investment when your goal is a cluster-operations job (DevOps, SRE, platform) or a customer project that self-hosts Kubernetes. If your immediate goal is only a DevOps internship, a real project such as "the self-administered LabFlow cluster" may say more than a certificate: read the real job posting you are aiming at and underline its keywords before you decide.</p></div>

<h3>What interviewers will ask</h3>
<table>
<thead><tr><th>Level</th><th>Question</th><th>Short model answer</th><th>Follow-up "why"</th><th>Common mistake</th></tr></thead>
<tbody>
<tr><td>Intern/fresher</td><td>What does CKA test, how many domains, which is heaviest?</td><td>A 2-hour hands-on command-line exam; 5 domains: Troubleshooting 30%, Cluster Architecture 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10%.</td><td>"Why do you think troubleshooting is heaviest?" — because an administrator's job is keeping the cluster alive when things go wrong; this is your reading, the CNCF gives no reason in the curriculum.</td><td>Misremembering weights, or calling it multiple-choice.</td></tr>
<tr><td>Fresher</td><td>With 2 hours, how do you split your time?</td><td>A reference split by weight, take the sure tasks first, come back to the hard ones; always verify each task's result.</td><td>"Why not split evenly?" — because heavier domains hold more work; but the weight split is only an assumption, adapt to real difficulty.</td><td>Sinking too long into one task, or not re-checking.</td></tr>
<tr><td>1–2 years</td><td>The new curriculum does not name etcd backup — do you still study it?</td><td>Yes: troubleshooting the control plane cannot be separated from etcd and certificates; real work needs backups, so you still drill restores.</td><td>"How do you know the exam changed?" — read the PDF of the exact version and compare the history in the cncf/curriculum repository.</td><td>Claiming "it is certainly not examined" with no source.</td></tr>
<tr><td>3+ years</td><td>How would you build a CKA path for a team of 5 on a customer project that self-hosts its cluster?</td><td>Self-rating by the five domains, groups by weak domain, a lab close to the exam version, timed task drills, and drills of real incidents (backup, certificates, upgrades).</td><td>"What when the curriculum changes?" — watch the cncf/curriculum repository, compare old and new, and re-practise only the differing items.</td><td>Treating the certificate as the goal and skipping real operations drills.</td></tr>
</tbody>
</table>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open the <code>github.com/cncf/curriculum</code> repository, download <code>CKA_Curriculum_v1.37.pdf</code>, and note the date you read it in your own notes file.</li>
<li>Copy the lesson's programs and YAML files into a scratch folder; run <code>npm install js-yaml@4</code>, then run programs 01, 02 and 05.</li>
<li>Open the PDF, find one item you think is missing from <code>de-cuong-v1.37.yaml</code> or mapped to the wrong lesson; edit the file and re-run 02 until it prints "Slug sai: 0".</li>
<li>Put your real ratings into <code>tu-danh-gia-mau.yaml</code> (rename it to your own file) and run 03 with the hours you really have left.</li>
<li>Do the <code>lab-a</code> task on your cluster, time yourself, and run the three final check commands.</li>
</ol><p><strong>Done when:</strong> program 02 prints "Slug sai: 0" for your edited YAML, the study-plan table adds up to the hours you entered, and the two <code>auth can-i</code> commands return <code>yes</code> then <code>no</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CKA (Certified Kubernetes Administrator)</span><span class="v">A 2-hour hands-on command-line exam about administering a Kubernetes cluster.</span></div>
<div class="kv"><span class="k">curriculum</span><span class="v">The CNCF document listing the exam's knowledge domains and weights.</span></div>
<div class="kv"><span class="k">domain</span><span class="v">One of the five large groups of the curriculum, each with a weight.</span></div>
<div class="kv"><span class="k">CNCF (Cloud Native Computing Foundation)</span><span class="v">The foundation that hosts Kubernetes and many related open-source projects; publishes the curriculum.</span></div>
<div class="kv"><span class="k">proctored exam</span><span class="v">An online exam watched remotely by a supervisor.</span></div>
<div class="kv"><span class="k">version skew</span><span class="v">The allowed version gap between components; kubectl stays within ±1 minor of the apiserver.</span></div>
<div class="kv"><span class="k">imperative command</span><span class="v">A command like <code>kubectl create …</code> that creates the object immediately, without hand-written YAML.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The CKA curriculum at github.com/cncf/curriculum is the only trustworthy source; the current version this lesson relies on is v1.37, and the exam is a 2-hour hands-on command-line exam.</li>
<li>Five domains: Troubleshooting 30%, Cluster Architecture 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10% — 100% in total.</li>
<li>The v1.37 curriculum no longer carries a dedicated name for etcd backup/restore and certificate management; the course still teaches them in depth, and the lesson does not claim they are "certainly not examined".</li>
<li>Four of the five Workloads &amp; Scheduling items are the application side of the Kubernetes course (still being written); study that course before registering.</li>
<li>Keep your lab at the same minor version as the exam, which follows the newest release roughly 4–8 weeks after Kubernetes ships it; kubectl stays within ±1 minor of the cluster.</li>
<li>To learn what changed in the curriculum, do not trust rumours: compare the PDF versions through Git history, and always verify the result of each practice task yourself.</li>
</ul>

<p>📌 Further reading:</p>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cncf/curriculum — the official curriculum</span><span class="lc-sub">The repository of CKA, CKAD and CKS curriculum PDFs; find CKA_Curriculum_v1.37.pdf and the history of its changes.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation CKA certification page</span><span class="lc-sub">Exam format, duration and the Kubernetes version of the exam; re-read it on the day you register.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The allowed version gaps between kube-apiserver, kubelet, kubectl and other components.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">k8s.af — real Kubernetes failure stories</span><span class="lc-sub">A catalogue of incident write-ups, including the two March 2023 cases mentioned in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Đề cương CKA</span>
<h2>Đề cương CKA là tấm bản đồ ôn thi: năm mảng, tỉ trọng rõ ràng, và bạn phải tự kiểm xem bản đồ còn mới không</h2>
<p class="lead">Bạn đã đi gần hết khoá: dựng cụm, nâng cấp, sao lưu etcd, gia hạn chứng chỉ, lập lịch, gỡ lỗi. Bài này trả lời một câu: trong kỳ thi CKA (Certified Kubernetes Administrator — Quản trị viên Kubernetes được chứng nhận), mảng nào chiếm bao nhiêu phần, mỗi mục tương ứng bài nào của khoá, đề dựa trên bản Kubernetes nào, và làm sao biết đề cương đã đổi. Học xong, bạn tự đọc được PDF đề cương chính thức, lập bảng đối chiếu bằng YAML, chia giờ ôn theo trọng số và làm được một tác vụ luyện kiểu đề thi trong vài phút.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-12-1-de-cuong/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-12-1-de-cuong/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a> (khoá Kubernetes): một cụm gồm control plane (bộ não: kube-apiserver, etcd, scheduler, controller-manager) và các node chạy kubelet cùng container runtime. Khoá này đã mở từng bộ phận đó ra ở Chương 1, nên bài hôm nay không giảng lại kiến trúc mà chỉ dùng nó làm khung để gắn từng mục đề cương vào đúng bài. Còn câu hỏi "CKA là gì, ai làm việc này" đã có ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-8-bat-dau-tai-day">bài mở đầu 0.8</a>.</p></div>

<h3>Vì sao đọc đề cương trước khi ôn</h3>
<p>Hãy tưởng tượng bạn thuê một kỳ kiểm tra toàn bộ toà nhà: ban quản lý đưa trước một tờ giấy ghi "phần điện chiếm một phần, phần nước một phần, phần chữa cháy một phần". Nếu không đọc tờ giấy đó, bạn sẽ ôn đều mọi thứ, hoặc tệ hơn, ôn kỹ món mình thích và bỏ món chiếm nhiều điểm. <strong>Đề cương (curriculum) chính là tờ giấy đó.</strong> Nó do CNCF (Cloud Native Computing Foundation — quỹ giữ nhiều dự án nguồn mở của hệ Kubernetes) công bố công khai.</p>
<p>Có hai lý do thực tế để đọc đề cương trước. Thứ nhất, kỳ thi là bài <strong>thực hành trên dòng lệnh</strong>: bạn giải nhiều tác vụ trên cụm thật, thời gian có hạn. Không có thời gian để học tại chỗ, nên biết mảng nào nặng để phân giờ ôn là lợi thế lớn. (Cách thi cụ thể — tra tài liệu, <code>ssh</code> vào đúng host, alias — học ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a>; bài này chỉ lo phần "thi gì".) Thứ hai, tài liệu trôi nổi (bài blog, video cũ, "đề thi tổng hợp") thường nói về <em>bản cũ</em> của đề cương. Chỉ có tệp chính thức mới cho bạn biết hôm nay thi gì.</p>
<p>Với Cường, đây cũng là chuyện nghề: khi nộp đơn Intern DevOps ở FPT Software, nhà tuyển dụng không hỏi "bạn thuộc bao nhiêu lệnh" mà hỏi "bạn làm được việc gì trên cụm". Đề cương CKA là danh sách việc đó đã được cả ngành thống nhất, nên đọc nó cũng là cách đọc "một quản trị viên cụm phải biết gì". Tuần đầu ở dự án, người ta hiếm khi giao ngay quyền cao nhất; thường bạn sẽ bắt đầu bằng việc hỏi cụm xem tài khoản của mình được làm gì:</p>
<pre><code class="language-bash"># tuần đầu ở dự án: trước khi động vào gì, hỏi cụm xem tài khoản của bạn được làm gì
kubectl auth can-i --list
kubectl auth can-i get nodes
kubectl auth can-i delete nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind hoặc cụm kubeadm của bạn, cần thấy:</strong> lệnh đầu in ra một bảng có các cột <code>Resources</code>, <code>Non-Resource URLs</code>, <code>Resource Names</code>, <code>Verbs</code> liệt kê quyền của tài khoản hiện tại; hai lệnh sau trả đúng một chữ <code>yes</code> hoặc <code>no</code>. <strong>Đạt khi:</strong> với tài khoản quản trị trên lab của bạn cả hai đều <code>yes</code>; với một tài khoản chỉ đọc thì <code>get nodes</code> là <code>yes</code> còn <code>delete nodes</code> là <code>no</code>.</p></div>

<h3>Đề cương nằm ở đâu và thi theo những quy tắc nào</h3>
<p>Nguồn gốc duy nhất đáng tin là kho <code>github.com/cncf/curriculum</code>, nơi CNCF để các tệp PDF đề cương; bản hiện hành mà bài này dựa vào là <code>CKA_Curriculum_v1.37.pdf</code>. Trang chính thức của kỳ thi là trang chứng chỉ CKA của Linux Foundation (Linux Foundation — tổ chức mẹ của CNCF, bán và tổ chức kỳ thi). Điều phối khoá đã đọc hai trang đó ngày 08/12/2026, và các quy tắc dưới đây lấy từ đó:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Hình thức</span><span class="v">Thi trực tuyến có giám thị (proctored — có người giám sát qua mạng), dạng thực hành trên dòng lệnh: giải nhiều tác vụ trên cụm thật.</span></div>
<div class="kv"><span class="k">Thời gian</span><span class="v">2 giờ cho toàn bài.</span></div>
<div class="kv"><span class="k">Phiên bản Kubernetes</span><span class="v">Đề dựa trên Kubernetes v1.37 (bản đề cương hiện hành).</span></div>
<div class="kv"><span class="k">Cập nhật môi trường thi</span><span class="v">Theo bản minor mới nhất, trong khoảng 4–8 tuần sau khi Kubernetes phát hành bản đó.</span></div>
<div class="kv"><span class="k">Giá thi, số lần thi lại, thời hạn chứng chỉ</span><span class="v">Bài này không ghi con số nào — các điều khoản đó đổi theo thời gian; hãy đọc trang chính thức vào ngày bạn đăng ký.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ôn theo bài blog hoặc video cũ.</strong> Một video quay hai năm trước có thể dạy đúng lệnh nhưng đúng cho đề cương cũ: có mục đã thêm, có mục đã bỏ tên. Cách tránh: mở PDF của đúng phiên bản (tên tệp có số phiên bản), ghi lại ngày bạn đọc, và coi mọi nguồn khác chỉ là phụ.</p></div>

<h3>Năm mảng và tỉ trọng</h3>
<p>Đề cương chia kiến thức thành năm mảng (domain), mỗi mảng có một tỉ trọng. Hãy nghĩ nó như bảng chia điểm của một đợt kiểm tra toà nhà: gỡ sự cố là phần nặng nhất, tiếp theo là dựng và cấu hình hệ thống, rồi mạng, rồi lập lịch, cuối cùng là lưu trữ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Troubleshooting — 30%</span><span class="lz-v">Gỡ lỗi cụm và node, thành phần cụm, theo dõi tài nguyên, luồng output container, service và mạng. Giống đội cấp cứu của toà nhà.</span></div>
<div class="lz-layer"><span class="lz-k">Cluster Architecture, Installation &amp; Configuration — 25%</span><span class="lz-v">RBAC, chuẩn bị hạ tầng, kubeadm, vòng đời cụm, control plane sẵn sàng cao, Helm và Kustomize, giao diện CNI/CSI/CRI, CRD và operator. Giống phần xây và nghiệm thu toà nhà.</span></div>
<div class="lz-layer"><span class="lz-k">Services &amp; Networking — 20%</span><span class="lz-v">Kết nối giữa Pod, NetworkPolicy, ClusterIP/NodePort/LoadBalancer và endpoint, Gateway API, Ingress, CoreDNS. Giống hệ thống ống dẫn và danh bạ.</span></div>
<div class="lz-layer"><span class="lz-k">Workloads &amp; Scheduling — 15%</span><span class="lz-v">Rolling update và rollback, ConfigMap và Secret, autoscaling, cơ chế tự lành, admission và lập lịch (limit, node affinity…). Giống người xếp phòng và nội quy.</span></div>
<div class="lz-layer"><span class="lz-k">Storage — 10%</span><span class="lz-v">StorageClass và cấp phát động, loại volume, access mode, reclaim policy, PV/PVC. Giống kho chứa đồ của từng hộ.</span></div>
</div>
<p>Tổng là 100%. Chương trình dưới đây đọc chính tệp YAML ghi tay của bài (bạn sẽ thấy nó ở phần "Chạy thử"), kiểm tổng trọng số và chia 120 phút theo trọng số. Đây là <strong>phép chia giả định</strong> của bài, không phải quy tắc của CNCF: nó chỉ cho bạn một con số để so với đồng hồ thật khi luyện đề.</p>
<div class="out">Đề cương ghi tay — Kubernetes v1.37, thời gian thi 120 phút
Tổng trọng số 5 mảng = 100% → hợp lệ

Mảng                                                  Trọng số  Số mục  Phút (giả định chia theo trọng số)
Troubleshooting                                       30%       5       36
Cluster Architecture, Installation &amp; Configuration    25%       8       30
Services &amp; Networking                                 20%       6       24
Workloads &amp; Scheduling                                15%       5       18
Storage                                               10%       3       12

Giả định để tự tính lại: thời gian chia theo trọng số, mọi phần trăm khó như nhau.
Trọng số trung bình mỗi mục (trọng số ÷ số mục): thấp nhất 3.00%, cao nhất 6.00%</div>
<p>Đọc kết quả: Troubleshooting gần bằng một phần ba kỳ thi, nên 36 phút theo phép chia này là mức tham khảo, không phải hạn cứng. Cột "Số mục" và chỉ số "trọng số ÷ số mục" chỉ là con số tham khảo do bài tự ghi tay; đề cương không chấm theo từng mục, nên đừng dùng nó để xếp thứ tự ôn (và số mục ít cũng không có nghĩa là dễ).</p>
<div class="callout warn"><p>Tỉ trọng là tỉ trọng của <em>mảng kiến thức</em> trong đề cương, không phải một lời hứa rằng đề có đúng bấy nhiêu câu hay bấy nhiêu phút cho mảng đó. Bài này không có số liệu chính thức về số tác vụ hay điểm từng tác vụ, nên chỉ dùng tỉ trọng làm hướng ôn.</p></div>

<h3>Bên trong từng mảng: những việc cụ thể</h3>
<p>Dưới đây là danh sách việc theo đề cương v1.37, tóm tắt bằng tiếng Việt (hãy tự mở PDF để đối chiếu từng câu chữ gốc). Mỗi mảng là một nhóm việc của người quản trị:</p>
<ul>
<li><strong>Troubleshooting (30%)</strong>: gỡ lỗi cụm và node; gỡ lỗi các thành phần của cụm; theo dõi mức dùng tài nguyên; đọc luồng output của container; gỡ lỗi service và mạng.</li>
<li><strong>Cluster Architecture, Installation &amp; Configuration (25%)</strong>: quản lý RBAC; chuẩn bị hạ tầng; dựng và quản lý cụm bằng kubeadm; quản lý vòng đời cụm; control plane sẵn sàng cao; dùng Helm và Kustomize để cài thành phần cụm; hiểu các giao diện mở rộng CNI, CSI, CRI; hiểu CRD và cài operator.</li>
<li><strong>Services &amp; Networking (20%)</strong>: kết nối giữa các Pod; NetworkPolicy; ClusterIP, NodePort, LoadBalancer và endpoint; Gateway API; Ingress controller và Ingress; CoreDNS.</li>
<li><strong>Workloads &amp; Scheduling (15%)</strong>: rolling update và rollback; ConfigMap và Secret; autoscaling workload; các nguyên thủy tự lành; admission và lập lịch (limit, node affinity…).</li>
<li><strong>Storage (10%)</strong>: StorageClass và cấp phát động; loại volume, access mode, reclaim policy; PV và PVC.</li>
</ul>
<p>Hai điều đáng để ý. Một là đề cương hiện hành nhắc tên Helm và Kustomize, các giao diện CNI/CSI/CRI, CRD và operator, Gateway API, autoscaling workload: đó là những mục "kiểu nền tảng", không chỉ lệnh kubectl. Hai là <strong>đề cương v1.37 không còn ghi tên riêng "sao lưu và khôi phục etcd" hay "quản lý chứng chỉ"</strong> (theo ghi chú điều phối đọc trang chính thức ngày 08/12/2026). Khoá này vẫn dạy kỹ hai việc đó (Chương 4 và Chương 5) vì chúng là việc thật của người quản trị cụm. Nhưng bài này <strong>không</strong> nói "chắc chắn không có trong đề": đề cương liệt kê năng lực chứ không cam kết từng lệnh sẽ hay không xuất hiện. Lập luận an toàn là học đủ cả hai.</p>

<h3>Đối chiếu từng mục với bài trong khoá này</h3>
<p>Công việc thực tế của bài này là biến đề cương thành bảng "mục → bài". Dưới đây là bảng theo mảng; mỗi ô bài là liên kết trong khoá. Mục nào thuộc phần ứng dụng mà khoá Kubernetes đang soạn sẽ ghi "sẽ học kỹ ở" thay vì "đã học".</p>
<table>
<thead><tr><th>Mảng</th><th>Mục đề cương</th><th>Bài trong khoá này</th></tr></thead>
<tbody>
<tr><td>Troubleshooting 30%</td><td>Gỡ lỗi cụm và node</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a></td></tr>
<tr><td></td><td>Gỡ lỗi thành phần cụm</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a></td></tr>
<tr><td></td><td>Theo dõi tài nguyên và đọc log container</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a></td></tr>
<tr><td></td><td>Gỡ lỗi service và mạng</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>Cluster Architecture 25%</td><td>RBAC</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a></td></tr>
<tr><td></td><td>Hạ tầng, kubeadm, cấu hình</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a></td></tr>
<tr><td></td><td>Vòng đời cụm</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a></td></tr>
<tr><td></td><td>Control plane sẵn sàng cao</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a></td></tr>
<tr><td></td><td>Helm/Kustomize, CRD/operator</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a></td></tr>
<tr><td></td><td>Giao diện CNI, CSI, CRI</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a></td></tr>
<tr><td>Services &amp; Networking 20%</td><td>Kết nối Pod, CNI</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a></td></tr>
<tr><td></td><td>NetworkPolicy</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a></td></tr>
<tr><td></td><td>Service, endpoint</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a></td></tr>
<tr><td></td><td>Gateway API, Ingress</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a></td></tr>
<tr><td></td><td>CoreDNS</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>Workloads &amp; Scheduling 15%</td><td>Rolling update, ConfigMap/Secret, autoscaling, tự lành</td><td>Sẽ học kỹ ở khoá Kubernetes: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">Rollout 2.2</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">ConfigMap 4.1</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">HPA 6.3</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Probe 6.1</a> (các số này là bài của khoá <em>Kubernetes</em>, không phải bài 6.3/6.1 của khoá này)</td></tr>
<tr><td></td><td>Admission và lập lịch</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a></td></tr>
<tr><td>Storage 10%</td><td>StorageClass, volume, PV/PVC</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a></td></tr>
</tbody>
</table>
<p>Bảng trên được kiểm bằng máy: chương trình <code>02-doi-chieu-bai.mjs</code> đọc cùng tệp YAML và danh sách 49 bài dạy của Chương 1–11, kiểm xem mọi slug bài có thật, đếm mục theo mảng và liệt kê bài chưa gắn với mục nào.</p>
<div class="out">Đối chiếu: mục đề cương → bài trong khoá kubernetes-admin-cka
Troubleshooting                                        30%  mục=5  có bài trong khoá này=5  chỉ ở khoá kubernetes=0  chưa gắn=0
Cluster Architecture, Installation &amp; Configuration     25%  mục=8  có bài trong khoá này=8  chỉ ở khoá kubernetes=0  chưa gắn=0
Services &amp; Networking                                  20%  mục=6  có bài trong khoá này=6  chỉ ở khoá kubernetes=0  chưa gắn=0
Workloads &amp; Scheduling                                 15%  mục=5  có bài trong khoá này=1  chỉ ở khoá kubernetes=4  chưa gắn=0
Storage                                                10%  mục=3  có bài trong khoá này=3  chỉ ở khoá kubernetes=0  chưa gắn=0

Slug sai: 0
Mục thuộc khoá kubernetes (nền ứng dụng):
  - Rolling update và rollback → k8s-2-2-rollout
  - ConfigMap và Secret → k8s-4-1-configmap
  - Autoscaling workload → k8s-6-3-hpa
  - Nguyên thủy tự lành của workload → k8s-6-1-probe

Việc quản trị khoá dạy nhưng đề cương v1.37 không còn ghi tên riêng:
  - Sao lưu và khôi phục etcd: 5 bài
  - Quản lý chứng chỉ của cụm: 2 bài

Bài dạy chưa gắn với mục nào trong bản ghi (4/49) — hãy đối chiếu lại với PDF:
  - cka-1-1-neu-da-hoc-k8s
  - cka-5-5-audit-ma-hoa
  - cka-7-4-priority
  - cka-7-5-static-daemonset</div>
<p>Ba kết luận từ output. <strong>Một</strong>: ba mảng nặng nhất (Troubleshooting, Cluster Architecture, Services &amp; Networking) có bài trong khoá này cho mọi mục của bản ghi. <strong>Hai</strong>: mảng Workloads &amp; Scheduling chỉ có một mục (admission và lập lịch) được khoá này dạy sâu; bốn mục còn lại là phần ứng dụng, thuộc khoá Kubernetes, và khoá đó <em>đang soạn</em> nên bài này chỉ viết "sẽ học kỹ ở". Nếu bạn chưa vững bốn mục đó, hãy học khoá Kubernetes trước khi đặt lịch thi. <strong>Ba</strong>: bốn bài chưa gắn với mục nào (<code>cka-1-1</code> là bài nhắc lại kiến trúc; audit và mã hoá Secret; PriorityClass; static pod và DaemonSet) không có nghĩa là thừa: bản ghi tay của bài chỉ gắn khi tên mục đề cương khớp rõ. Khi bạn đối chiếu với PDF và thấy mục nào bao trùm chúng, hãy sửa tệp YAML — đó đúng là việc bạn sẽ tự làm ở phần thực hành.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở PDF đề cương đúng phiên bản</div><div class="lz-nsub">github.com/cncf/curriculum, tệp CKA_Curriculum_v1.37.pdf. Ghi ngày đọc.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chép thành YAML của riêng bạn</div><div class="lz-nsub">Mỗi mục một dòng: id, ý, danh sách bài. Chép bằng lời của bạn, không chép nguyên văn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy chương trình đối chiếu</div><div class="lz-nsub">Slug sai, mục chưa gắn bài, bài chưa gắn mục — in hết ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tự chấm 1–5 từng mảng</div><div class="lz-nsub">Thành thật; điểm thấp ở mảng nặng là chỗ ưu tiên.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chia giờ ôn rồi luyện tác vụ</div><div class="lz-nsub">Mỗi tuần đối chiếu lại: đề cương và lab còn khớp không.</div></div></div>
</div>

<h3>Phiên bản Kubernetes của đề: lab của bạn phải sát đề</h3>
<p>Đề thi dựa trên Kubernetes v1.37, và môi trường thi theo bản minor mới nhất trong khoảng 4–8 tuần sau khi Kubernetes phát hành. Hệ quả cho người luyện: nếu lab của bạn chạy bản quá cũ, bạn sẽ luyện trên cụm có thể thiếu tính năng hoặc có hành vi khác. Dự án Kubernetes duy trì ba nhánh mới nhất (hiện là 1.37, 1.36, 1.35) và từ bản 1.19 mỗi bản minor được vá khoảng một năm (<a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">trang Version Skew Policy</a>, đọc ngày 08/12/2026). Một lab ở bản đã ra khỏi ba nhánh đó thì không còn được vá nữa.</p>
<p>Chương trình <code>05-phien-ban-lab.mjs</code> đọc tệp <code>phien-ban-lab.yaml</code> (ba lab giả định, bạn thay bằng lab của mình) và trả lời ba câu: lab còn nằm trong ba nhánh được hỗ trợ không, cách đề thi bao nhiêu bản minor, và kubectl có nằm trong ±1 bản minor so với kube-apiserver không. Đây là <strong>mô phỏng</strong> quy tắc ở trang Version Skew Policy và trang kubeadm-upgrade (kubeadm chỉ nâng từng bản minor một); nó chỉ so số minor và bỏ qua patch và tính năng cụ thể.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/releases/version-skew-policy/ và trang kubeadm-upgrade
Đề thi dựa trên Kubernetes 1.37; nhánh đang được hỗ trợ: 1.37, 1.36, 1.35

ba-may-ao-kubeadm    cụm 1.36, kubectl 1.36
  còn hỗ trợ: có
  cách đề thi: 1 bản minor — đường nâng kubeadm: 1.36 → 1.37
  kubectl lệch cụm 0 bản → trong ±1, được hỗ trợ

kind-nhanh           cụm 1.35, kubectl 1.34
  còn hỗ trợ: có
  cách đề thi: 2 bản minor — đường nâng kubeadm: 1.35 → 1.36 → 1.37
  kubectl lệch cụm 1 bản → trong ±1, được hỗ trợ

cum-cu-bo-quen       cụm 1.33, kubectl 1.33
  còn hỗ trợ: KHÔNG (ngoài 3 nhánh mới nhất)
  cách đề thi: 4 bản minor — đường nâng kubeadm: 1.33 → 1.34 → 1.35 → 1.36 → 1.37
  kubectl lệch cụm 0 bản → trong ±1, được hỗ trợ</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kubernetes ra bản minor mới</span><span class="lz-d">Ví dụ minor kế tiếp của đề hiện hành.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khoảng 4–8 tuần sau</span><span class="lz-d">Môi trường thi chuyển sang bản minor mới nhất.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đề cương có thể có bản mới</span><span class="lz-d">Tên tệp PDF mang số phiên bản; kiểm kho cncf/curriculum.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lab của bạn nâng theo</span><span class="lz-d">Từng bản minor một bằng kubeadm, theo <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Luyện lại phần đổi</span><span class="lz-d">Chỉ ôn mục khác biệt, không ôn lại từ đầu.</span></div>
</div>
<p>Cách nâng lab đã dạy ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a> và chính sách lệch phiên bản ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a>; ba máy ảo của bạn dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>. Trước kỳ thi, hãy kiểm lại hai điều trên trang chính thức: đề dựa trên bản nào, và môi trường thi hiện ở bản nào. Con số "4–8 tuần" chỉ là khoảng mà trang chứng chỉ ghi lúc đọc, không phải lịch cụ thể.</p>
<div class="callout ok"><p>Bạn không cần đuổi theo mọi bản patch. Mục tiêu của lab là cùng bản minor với đề, hoặc sát nhất có thể, và kubectl nằm trong ±1 bản minor của cụm.</p></div>

<h3>Điều gì đã đổi, và làm sao theo dõi lịch đổi đề cương</h3>
<p>Bạn sẽ hay thấy câu "CKA vừa đổi đề!" trên mạng. Điều bài này khẳng định được, dựa trên trang chính thức đọc ngày 08/12/2026, chỉ là hiện trạng v1.37: có tên các mục Helm/Kustomize, CNI/CSI/CRI, CRD/operator, Gateway API, autoscaling, và <strong>không còn tên riêng</strong> cho sao lưu/khôi phục etcd và quản lý chứng chỉ. Bài <strong>không</strong> kể "bản nào thêm mục nào, ngày nào" vì không có bản đối chiếu được đọc lúc soạn; viết ra là đoán. Thay vào đó, bạn có cách tự kiểm chứng, dùng lịch sử Git của chính kho CNCF:</p>
<pre><code class="language-bash"># 1) lấy kho đề cương chính thức (chỉ lịch sử trước, tải tệp khi cần)
git clone --filter=blob:none https://github.com/cncf/curriculum.git
cd curriculum
# 2) tìm tệp đề cương CKA và lịch sử các lần đổi
ls | grep -i cka
git log --oneline --name-status -- 'CKA_Curriculum*'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không gọi mạng ngoài) — trên máy bạn, cần thấy:</strong> <code>git clone</code> báo đã tạo thư mục <code>curriculum</code>; <code>ls | grep -i cka</code> in tên các tệp PDF đề cương CKA; <code>git log</code> in mỗi dòng gồm mã commit ngắn và dòng trạng thái tệp (ví dụ chữ <code>A</code> là thêm, <code>M</code> là sửa). <strong>Đạt khi:</strong> bạn đếm được tệp CKA có mấy lần xuất hiện trong lịch sử và ghi lại được tên tệp bản hiện hành.</p></div>
<p>PDF là tệp nhị phân nên <code>git diff</code> thường không đọc được nội dung. Cách làm là đổi từng bản sang chữ thường rồi so (cần <code>pdftotext</code> từ gói poppler, tuỳ chọn):</p>
<pre><code class="language-bash"># cần pdftotext (gói poppler) — tuỳ chọn; tên tệp cũ lấy từ kết quả git log ở trên
git show &lt;ma-commit-cu&gt;:&lt;ten-tep-cu&gt;.pdf &gt; cu.pdf
pdftotext -layout cu.pdf cu.txt
pdftotext -layout CKA_Curriculum_v1.37.pdf moi.txt
diff cu.txt moi.txt | less</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy lệnh trên kho thật) — trên máy bạn, cần thấy:</strong> <code>diff</code> in các dòng bắt đầu bằng <code>&lt;</code> (chỉ có ở bản cũ) và <code>&gt;</code> (chỉ có ở bản mới). <strong>Đạt khi:</strong> bạn lập được danh sách mục thêm, mục bỏ giữa hai bản. Nếu <code>pdftotext</code> in lộn xộn, so bằng mắt hai trang mục lục cũng được.</p></div>
<p>Nếu không muốn cài gì, hãy làm theo cách của bài: giữ mỗi lần đọc một bản YAML, rồi so hai bản bằng chương trình. Chương trình <code>04-so-sanh-ban.mjs</code> dưới đây so <code>de-cuong-v1.37.yaml</code> với một <strong>bản B giả định</strong> do bài sửa tay (đổi hai trọng số, bỏ hai mục) chỉ để thử công cụ. <strong>Nó không phải lịch sử thật của đề cương CNCF.</strong></p>
<div class="out">So sánh bản A (v1.37 ghi tay) với bản B (GIẢ ĐỊNH — không phải lịch sử thật)
~ trọng số Troubleshooting: 30% → 35%
~ trọng số Workloads &amp; Scheduling: 15% → 10%
- mục bị bỏ [Cluster Architecture, Installation &amp; Configuration]: CRD và operator
- mục bị bỏ [Services &amp; Networking]: Gateway API
Tổng số khác biệt: 4
Việc phải làm khi có khác biệt: mở bài khoá ứng với mảng/mục đó (cột "bai" trong YAML) và ôn lại.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hiểu "đề cương không ghi tên" thành "không bao giờ hỏi", và ngược lại.</strong> Etcd và chứng chỉ không còn tên riêng, nhưng bạn không thể gỡ lỗi control plane (30% của đề) mà không hiểu etcd và chứng chỉ. Ngược lại, đề cương có chữ "Helm" không có nghĩa phải thuộc cả sách Helm: chỉ cần làm được việc được nêu. Cách tránh: đọc mục như một năng lực ("làm được gì"), rồi hỏi "việc đó cần biết thêm cái gì ở bên dưới".</p></div>
<p>Sự cố thật dưới đây cho thấy vì sao hai mảng nặng nhất xoay quanh vận hành chứ không chỉ chạy ứng dụng. Ngày <strong>14/03/2023</strong>, Reddit gặp sự cố "Pi-Day" khi nâng cụm từ Kubernetes 1.23 lên 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn nữa, và một cấu hình (liên quan Calico) dựa vào nhãn đó đã chọn nhầm. Ngày <strong>08/03/2023</strong>, Datadog gặp sự cố khi một bản vá systemd ảnh hưởng tới các route do Cilium quản lý. Cả hai đều là sự cố ở tầng quản trị cụm, đúng loại việc mảng Troubleshooting và vòng đời cụm kiểm tra (đọc bản tường thuật gốc qua danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>). Bài học chung: nâng cấp và thay đổi hạ tầng là lúc cụm dễ hỏng nhất, nên kỳ thi và nghề đều dành nhiều chỗ cho nó.</p>

<h3>Chạy thử từng bước: dựng bộ đối chiếu của riêng bạn</h3>
<p>Bạn không cần cụm cho phần này, chỉ cần Node 22 trở lên (Mac, Windows hay Linux đều được). Bước 1: tạo một thư mục thử và chép các tệp của bài vào. Tệp trung tâm là YAML đề cương, mỗi mục một dòng. Dưới đây là phần đầu của tệp (mảng Troubleshooting):</p>
<pre><code class="language-yaml"># Đề cương CKA — bản ghi tay theo Kubernetes v1.37 (nguồn: github.com/cncf/curriculum, tệp CKA_Curriculum_v1.37.pdf).
# Đây là BẢN GHI TÓM TẮT bằng tiếng Việt của khoá học (không phải bản sao nguyên văn). Bạn nên tự mở PDF và đối chiếu từng dòng.
version: "1.37"
thoi_gian_phut: 120
mang:
  - ten: Troubleshooting
    trong_so: 30
    muc:
      - { id: ts-cum-node,   y: "Gỡ lỗi cụm và node",                         bai: [cka-10-1-phuong-phap, cka-10-2-node-notready] }
      - { id: ts-thanh-phan, y: "Gỡ lỗi các thành phần của cụm",              bai: [cka-10-3-control-plane-hong, cka-1-2-apiserver, cka-1-3-etcd, cka-1-4-scheduler-controller, cka-1-5-kubelet-cri] }
      - { id: ts-tai-nguyen, y: "Theo dõi mức dùng tài nguyên của cụm và ứng dụng", bai: [cka-10-5-log-chi-so-cum, cka-8-4-co-gian-cum] }
      - { id: ts-log,        y: "Đọc luồng output của container",             bai: [cka-10-5-log-chi-so-cum] }
      - { id: ts-mang,       y: "Gỡ lỗi service và mạng",                     bai: [cka-10-4-mang-hong, cka-6-4-service-endpoint, cka-6-3-coredns] }</code></pre>
<p>Bước 2: đọc tệp bằng chương trình. Đây là toàn bộ <code>01-doc-de-cuong.mjs</code>, ngắn để bạn tự viết lại được (nó dùng thư viện nhỏ <code>lib.mjs</code> đọc YAML bằng js-yaml, gói duy nhất cần cài):</p>
<pre><code class="language-javascript">// 01 — đọc CHÍNH tệp de-cuong-v1.37.yaml: kiểm tổng trọng số, đếm mục, và chia 120 phút theo trọng số (phép chia giả định).
// MÔ PHỎNG/TÍNH TOÁN: không phải công cụ của CNCF. Quy tắc duy nhất lấy từ nguồn: 5 mảng + trọng số + 2 giờ (trang thi CKA của Linux Foundation).
import { doc, pad } from './lib.mjs';
const d = doc('de-cuong-v1.37.yaml');
console.log(&#96;Đề cương ghi tay — Kubernetes v&#36;{d.version}, thời gian thi &#36;{d.thoi_gian_phut} phút&#96;);
const tong = d.mang.reduce((s, m) =&gt; s + m.trong_so, 0);
console.log(&#96;Tổng trọng số 5 mảng = &#36;{tong}% → &#36;{tong === 100 ? 'hợp lệ' : 'SAI, kiểm lại bản ghi'}&#92;n&#96;);
console.log(pad('Mảng', 54) + pad('Trọng số', 10) + pad('Số mục', 8) + 'Phút (giả định chia theo trọng số)');
for (const m of [...d.mang].sort((a, b) =&gt; b.trong_so - a.trong_so)) {
  const phut = (d.thoi_gian_phut * m.trong_so) / 100;
  console.log(pad(m.ten, 54) + pad(m.trong_so + '%', 10) + pad(m.muc.length, 8) + phut);
}
const gia = d.mang.map((m) =&gt; m.trong_so / m.muc.length);
console.log('&#92;nGiả định để tự tính lại: thời gian chia theo trọng số, mọi phần trăm khó như nhau.');
console.log(&#96;Trọng số trung bình mỗi mục (trọng số ÷ số mục): thấp nhất &#36;{Math.min(...gia).toFixed(2)}%, cao nhất &#36;{Math.max(...gia).toFixed(2)}%&#96;);</code></pre>
<p>Bước 3: chạy ba chương trình đầu theo thứ tự và so output với các khối ở trên:</p>
<pre><code class="language-bash"># thư mục thử của bạn: chép tệp .yaml và .mjs của bài vào, rồi cài đúng một gói
npm install js-yaml@4
node 01-doc-de-cuong.mjs
node 02-doi-chieu-bai.mjs
node 03-ke-hoach-on.mjs</code></pre>
<div class="callout ok"><p><strong>Trên máy bạn, cần thấy:</strong> chương trình 01 in dòng "Tổng trọng số 5 mảng = 100% → hợp lệ" và bảng năm mảng; chương trình 02 in "Slug sai: 0". Output chương trình 01 và 02 phải giống khối output ở trên (đó là output đo thật trên máy soạn, một lần chạy — máy bạn không khác vì đây là phép tính thuần). <strong>Đạt khi:</strong> bạn sửa thử một trọng số thành 31 và thấy dòng "SAI, kiểm lại bản ghi" xuất hiện.</p></div>
<p>Bước 4: kế hoạch ôn. Công thức của bài (không phải của CNCF): ưu tiên của mảng = trọng số × (6 − điểm tự chấm 1..5), rồi chia số giờ còn lại theo tỉ lệ ưu tiên. Điểm thấp ở mảng nặng sẽ đẩy ưu tiên lên cao. Tệp <code>tu-danh-gia-mau.yaml</code> là <strong>mẫu giả định</strong>, bạn phải thay bằng điểm thật của mình:</p>
<pre><code class="language-javascript">const d = doc('de-cuong-v1.37.yaml');
const t = doc('tu-danh-gia-mau.yaml');
const dong = d.mang.map((m) =&gt; ({ ten: m.ten, w: m.trong_so, diem: t.diem[m.ten], uuTien: m.trong_so * (6 - t.diem[m.ten]) }));
const tong = dong.reduce((s, x) =&gt; s + x.uuTien, 0);
console.log(&#96;Tự chấm (MẪU giả định) và kế hoạch &#36;{t.gio_con_lai} giờ — công thức: ưu tiên = trọng số × (6 − điểm)&#96;);
console.log(pad('Mảng', 54) + pad('w%', 5) + pad('điểm', 6) + pad('ưu tiên', 9) + 'giờ');
let cong = 0;
for (const x of [...dong].sort((a, b) =&gt; b.uuTien - a.uuTien)) {
  const gio = Math.round((t.gio_con_lai * x.uuTien) / tong * 10) / 10;
  cong += gio;
  console.log(pad(x.ten, 54) + pad(x.w, 5) + pad(x.diem, 6) + pad(x.uuTien, 9) + gio);
}</code></pre>
<div class="out">Tự chấm (MẪU giả định) và kế hoạch 40 giờ — công thức: ưu tiên = trọng số × (6 − điểm)
Mảng                                                  w%   điểm  ưu tiên  giờ
Troubleshooting                                       30   2     120      14.8
Cluster Architecture, Installation &amp; Configuration    25   3     75       9.2
Services &amp; Networking                                 20   3     60       7.4
Storage                                               10   2     40       4.9
Workloads &amp; Scheduling                                15   4     30       3.7
Tổng giờ sau làm tròn: 40.0</div>
<p>Với mẫu giả định, Troubleshooting nhận nhiều giờ nhất vì vừa nặng nhất vừa tự chấm thấp; Workloads &amp; Scheduling nhận ít nhất vì tự chấm cao. Hãy thử đổi điểm Storage thành 5 và xem 4,9 giờ chuyển sang đâu. Đừng quên: một công thức chia giờ chỉ là gợi ý. Mảng bạn sợ nhất vẫn nên được chạm vào mỗi tuần.</p>

<h3>Tác vụ kiểu đề thi (bài tập luyện, không phải đề thật)</h3>
<div class="callout ok"><p><strong>Đề luyện — thời gian gợi ý 8 phút.</strong> Đây là bài tập tự soạn để luyện tay, không phải đề thật bị lộ. Trên cụm của bạn: (1) tạo namespace <code>lab-a</code>; (2) tạo ServiceAccount <code>ci</code> trong <code>lab-a</code>; (3) cho <code>ci</code> quyền xem (ClusterRole <code>view</code> có sẵn) <strong>chỉ trong</strong> <code>lab-a</code>; (4) đặt ResourceQuota <code>hanmuc</code> trong <code>lab-a</code>: tối đa 4 Pod và tổng <code>requests.cpu</code> là 2.</p></div>
<p>Tác vụ này chạm hai mảng: RBAC (Cluster Architecture) và giới hạn tài nguyên (Workloads &amp; Scheduling). Lời giải chỉ dùng lệnh imperative (ra lệnh trực tiếp, không viết YAML tay). Chương trình <code>06-tac-vu-luyen.mjs</code> chạy <strong>kubectl thật ở chế độ client</strong> (<code>--dry-run=client -o yaml</code>, không cần cụm), ghi manifest ra tệp, đọc lại bằng js-yaml rồi chấm thử bằng một bộ chấm mô phỏng. Phần "chấm" và "phạm vi hiệu lực của RoleBinding" là <strong>mô phỏng</strong>: nó chỉ đọc trường trong YAML, không có apiserver thật, không biết nội dung thật của ClusterRole <code>view</code>.</p>
<div class="out">$ kubectl create namespace lab-a --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: lab-a
spec: {}
status: {}

$ kubectl create serviceaccount ci -n lab-a --dry-run=client -o yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: lab-a

$ kubectl create rolebinding xem -n lab-a --clusterrole=view --serviceaccount=lab-a:ci --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: xem
  namespace: lab-a
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- kind: ServiceAccount
  name: ci
  namespace: lab-a

$ kubectl create quota hanmuc -n lab-a --hard=pods=4,requests.cpu=2 --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: hanmuc
  namespace: lab-a
spec:
  hard:
    pods: "4"
    requests.cpu: "2"
status: {}

Đọc lại bằng js-yaml: Namespace/lab-a , ServiceAccount/ci , RoleBinding/xem , ResourceQuota/hanmuc

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/reference/access-authn-authz/rbac/ (RoleBinding chỉ có hiệu lực trong namespace của nó) ; bỏ qua: nội dung thật của ClusterRole view, xác thực, admission.
  SA lab-a/ci mang quyền "view" trong namespace lab-a: CÓ
  SA lab-a/ci mang quyền "view" trong namespace lab-b: KHÔNG

Bộ chấm mô phỏng:
  [x] namespace lab-a
  [x] ServiceAccount ci nằm trong lab-a
  [x] dùng RoleBinding (không phải ClusterRoleBinding)
  [x] roleRef = ClusterRole view
  [x] quota pods = 4
  [x] quota requests.cpu = 2
Điểm: 6/6</div>
<p>Chú ý khoảng giữa output: <code>RoleBinding</code> trỏ tới <code>ClusterRole</code> <code>view</code> chỉ có hiệu lực trong namespace của RoleBinding (<code>lab-a</code>); trong <code>lab-b</code> thì không. Đây là chỗ nhiều người sai: nếu dùng <code>ClusterRoleBinding</code>, quyền sẽ phủ cả cụm. Giờ chạy lời giải trên cụm thật của bạn:</p>
<pre><code class="language-bash"># lời giải: toàn lệnh imperative, không gõ YAML tay
kubectl create namespace lab-a
kubectl create serviceaccount ci -n lab-a
kubectl create rolebinding xem -n lab-a --clusterrole=view --serviceaccount=lab-a:ci
kubectl create quota hanmuc -n lab-a --hard=pods=4,requests.cpu=2
# tự kiểm kết quả — đừng tin trí nhớ
kubectl auth can-i list pods -n lab-a --as=system:serviceaccount:lab-a:ci
kubectl auth can-i list pods -n default --as=system:serviceaccount:lab-a:ci
kubectl describe quota hanmuc -n lab-a</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind hoặc cụm kubeadm của bạn, cần thấy:</strong> bốn lệnh <code>create</code> báo đã tạo từng đối tượng (<code>namespace/lab-a created</code> và các dòng tương tự); lệnh <code>auth can-i</code> thứ nhất trả <code>yes</code>, thứ hai trả <code>no</code>; <code>describe quota</code> hiện bảng có hai dòng <code>pods</code> và <code>requests.cpu</code> với cột <code>Used</code> bằng 0 và cột <code>Hard</code> lần lượt là 4 và 2. <strong>Đạt khi:</strong> cả ba kiểm chứng đúng như trên và bạn làm xong trong khoảng 8 phút mà không mở tài liệu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm xong rồi không kiểm lại.</strong> Với tác vụ thực hành, tự kiểm kết quả là một nửa kỹ năng. Giống sự cố thật của cuongthai.com ngày 18/08/2026: build xanh, đẩy xanh, tráo xanh, nhưng ảnh backend chạy sai nên API chết 502 khoảng bảy phút; bài học là "xanh không có nghĩa là chạy được". Với cụm, hãy luôn có một lệnh kiểm cuối (<code>auth can-i</code>, <code>get</code>, <code>describe</code>) cho mỗi tác vụ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án khách hàng tự host cụm (ngân hàng, viễn thông — nói định tính), đề cương CKA thường đóng vai trò <strong>danh sách năng lực của đội</strong> hơn là bài thi. Một cách làm gọn: mỗi người trong đội tự chấm 1–5 theo năm mảng, đội thấy ngay mảng nào chỉ một người biết (rủi ro khi người đó nghỉ). Cấu hình kubeadm được giữ trong Git; nâng cấp theo lịch (mỗi bản minor được vá khoảng một năm nên không thể ngồi yên mãi ở một bản); sao lưu etcd tự động ra ngoài cụm và có buổi diễn tập khôi phục định kỳ; cảnh báo chứng chỉ sắp hết hạn; change request trước khi động vào control plane; runbook cho node NotReady; quyền cluster-admin chỉ vài người, có lối vào khẩn cấp được ghi lại.</p>
<p>Ở cụm managed (EKS, GKE, AKS — dịch vụ Kubernetes do nhà cung cấp cloud vận hành) thì control plane do nhà cung cấp lo, nhưng nâng cấp phiên bản, add-on, quota, lập lịch, mạng và lưu trữ vẫn là việc của đội. Nghĩa là phần lớn mảng Troubleshooting, Services &amp; Networking, Workloads &amp; Scheduling và Storage vẫn dùng hằng ngày; chỉ phần dựng control plane và etcd là bớt đi.</p>
<p><strong>Intern DevOps tuần đầu gặp cái này thế nào?</strong> Thường bạn chưa được đụng control plane. Việc thật là: chạy <code>kubectl auth can-i --list</code> để biết quyền của mình, đọc runbook, đọc <code>kubectl get</code>/<code>describe</code>/<code>logs</code> khi có sự cố, và hỏi "ai giữ bản sao lưu etcd, lịch nâng cấp tới khi nào". Đề cương CKA giúp bạn nhìn ra ba câu hỏi đó thuộc mảng nào.</p>
<div class="callout ok"><p><strong>Với cuongthai.com thì sao?</strong> cuongthai.com chạy trên một VPS với Docker Compose và script <code>deploy-nha.sh</code>, không có cụm, nên bạn không cần CKA để vận hành nó. Việc tương đương chỉ có ở mức nhỏ: chứng chỉ TLS tự gia hạn của reverse proxy ↔ chứng chỉ cụm hết hạn sau một năm; sao lưu PostgreSQL ↔ sao lưu etcd; một lần deploy hỏng ↔ một lần nâng cấp cụm hỏng. Chứng chỉ chỉ đáng đầu tư khi mục tiêu của bạn là một công việc vận hành cụm (DevOps, SRE, platform) hoặc một dự án khách hàng dùng Kubernetes tự host. Nếu mục tiêu trước mắt chỉ là Intern DevOps, một dự án thật như "Cụm LabFlow tự quản trị" có thể nói được nhiều hơn một tấm chứng chỉ: hãy đọc tin tuyển dụng thật bạn nhắm tới và gạch chân từ khoá trước khi quyết định.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<table>
<thead><tr><th>Cấp độ</th><th>Câu hỏi</th><th>Trả lời mẫu ngắn</th><th>Đào sâu "vì sao"</th><th>Lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td>Intern/fresher</td><td>CKA thi gì, mấy mảng, mảng nào nặng nhất?</td><td>Thi thực hành dòng lệnh 2 giờ; 5 mảng: Troubleshooting 30%, Cluster Architecture 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10%.</td><td>"Vì sao bạn nghĩ gỡ lỗi nặng nhất?" — vì việc của quản trị viên là giữ cụm sống khi có chuyện; đây là cách đọc của bạn chứ CNCF không nêu lý do trong đề cương.</td><td>Nhớ nhầm trọng số, hoặc nói thi trắc nghiệm.</td></tr>
<tr><td>Fresher</td><td>Thi 2 giờ, bạn chia thời gian ra sao?</td><td>Chia tham khảo theo trọng số, làm câu chắc trước, quay lại câu khó; luôn tự kiểm kết quả mỗi tác vụ.</td><td>"Sao không chia đều?" — vì mảng nặng có nhiều việc hơn; nhưng chia theo trọng số chỉ là giả định, phải thích nghi theo độ khó thật.</td><td>Sa lầy một câu quá lâu, hoặc không kiểm lại.</td></tr>
<tr><td>1–2 năm</td><td>Đề cương mới không ghi tên sao lưu etcd, bạn có còn học không?</td><td>Có: gỡ lỗi control plane không tách khỏi etcd và chứng chỉ; công việc thật cần sao lưu, nên vẫn diễn tập khôi phục.</td><td>"Làm sao biết đề đã đổi?" — đọc PDF đúng phiên bản và so lịch sử trong kho cncf/curriculum.</td><td>Khẳng định "chắc chắn không thi" mà không có nguồn.</td></tr>
<tr><td>3+ năm</td><td>Bạn dựng lộ trình CKA cho đội 5 người ở dự án khách hàng tự host cụm?</td><td>Tự chấm theo năm mảng, chia nhóm theo mảng yếu, lab bám sát phiên bản của đề, luyện tác vụ có giờ, diễn tập sự cố thật (sao lưu, chứng chỉ, nâng cấp).</td><td>"Khi đề cương đổi thì sao?" — theo dõi kho cncf/curriculum, so bản cũ–mới, chỉ ôn mục khác biệt.</td><td>Coi chứng chỉ là đích, bỏ qua diễn tập vận hành thật.</td></tr>
</tbody>
</table>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở kho <code>github.com/cncf/curriculum</code>, tải <code>CKA_Curriculum_v1.37.pdf</code>, ghi ngày bạn đọc vào tệp ghi chú của bạn.</li>
<li>Chép chương trình và các tệp YAML của bài vào một thư mục thử; chạy <code>npm install js-yaml@4</code>, rồi chạy chương trình 01, 02 và 05.</li>
<li>Mở PDF, tìm một mục bạn thấy chưa có trong <code>de-cuong-v1.37.yaml</code> hoặc gắn sai bài; sửa tệp, chạy lại 02 cho tới khi "Slug sai: 0".</li>
<li>Điền điểm thật của bạn vào <code>tu-danh-gia-mau.yaml</code> (đổi tên thành tệp của bạn), chạy 03 với số giờ bạn thật sự còn.</li>
<li>Làm tác vụ <code>lab-a</code> trên cụm của bạn, đo thời gian và chạy ba lệnh kiểm cuối.</li>
</ol><p><strong>Đạt khi:</strong> chương trình 02 in "Slug sai: 0" với bản YAML đã sửa của bạn, bảng kế hoạch giờ cộng đúng số giờ bạn nhập, và hai lệnh <code>auth can-i</code> trả <code>yes</code> rồi <code>no</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CKA (Certified Kubernetes Administrator — Quản trị viên Kubernetes được chứng nhận)</span><span class="v">Kỳ thi thực hành dòng lệnh 2 giờ về quản trị cụm Kubernetes.</span></div>
<div class="kv"><span class="k">curriculum (đề cương)</span><span class="v">Tài liệu CNCF liệt kê các mảng kiến thức và tỉ trọng của kỳ thi.</span></div>
<div class="kv"><span class="k">domain (mảng kiến thức)</span><span class="v">Một trong năm nhóm lớn của đề cương, mỗi nhóm có một tỉ trọng.</span></div>
<div class="kv"><span class="k">CNCF (Cloud Native Computing Foundation)</span><span class="v">Quỹ giữ Kubernetes và nhiều dự án nguồn mở liên quan; công bố đề cương.</span></div>
<div class="kv"><span class="k">proctored exam (thi có giám thị)</span><span class="v">Thi trực tuyến có người giám sát qua mạng.</span></div>
<div class="kv"><span class="k">version skew (lệch phiên bản)</span><span class="v">Mức chênh lệch bản giữa các thành phần được phép; kubectl nằm trong ±1 bản minor so với apiserver.</span></div>
<div class="kv"><span class="k">imperative command (lệnh ra lệnh trực tiếp)</span><span class="v">Lệnh như <code>kubectl create …</code> tạo đối tượng ngay, không cần viết YAML tay.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đề cương CKA ở github.com/cncf/curriculum là nguồn duy nhất đáng tin; bản hiện hành bài dựa vào là v1.37, kỳ thi là thực hành dòng lệnh 2 giờ.</li>
<li>Năm mảng: Troubleshooting 30%, Cluster Architecture 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10% — tổng 100%.</li>
<li>Đề cương v1.37 không còn ghi tên riêng sao lưu/khôi phục etcd và quản lý chứng chỉ; khoá vẫn dạy kỹ, và bài không khẳng định chúng "chắc chắn không thi".</li>
<li>Bốn trong năm mục Workloads &amp; Scheduling là phần ứng dụng của khoá Kubernetes (đang soạn); hãy học khoá đó trước khi đăng ký thi.</li>
<li>Lab nên cùng bản minor với đề, và môi trường thi theo bản mới nhất sau khoảng 4–8 tuần kể từ khi Kubernetes phát hành; kubectl nằm trong ±1 bản minor của cụm.</li>
<li>Muốn biết đề cương đã đổi gì, đừng tin lời đồn: so các bản PDF qua lịch sử Git, và luôn tự kiểm kết quả mỗi tác vụ luyện.</li>
</ul>

<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cncf/curriculum — đề cương chính thức</span><span class="lc-sub">Kho các tệp PDF đề cương CKA, CKAD, CKS; tìm CKA_Curriculum_v1.37.pdf và lịch sử các lần đổi.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Trang chứng chỉ CKA của Linux Foundation</span><span class="lc-sub">Hình thức thi, thời gian, phiên bản Kubernetes của đề; đọc lại vào ngày bạn đăng ký.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Quy tắc lệch phiên bản giữa kube-apiserver, kubelet, kubectl và các thành phần khác.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">k8s.af — các sự cố Kubernetes thật</span><span class="lc-sub">Danh mục bản tường thuật sự cố, trong đó có hai vụ tháng 3/2023 được nhắc trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — Exam technique: imperative commands, aliases, context switching and using the docs fast|||12.2 — Kỹ thuật thi: lệnh imperative, alias, đổi context và tra tài liệu nhanh",
      slug: "cka-12-2-meo-thi",
      type: "LESSON",
      isFreePreview: true,
      description: "Luyện tay nghề thi CKA: sinh manifest bằng kubectl --dry-run=client -o yaml, alias và completion, đổi đúng context mỗi câu, tra tài liệu nhanh, chia giờ và bỏ qua câu khó, kèm một tác vụ kiểu đề thi có bộ chấm mô phỏng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Exam technique</span>
<h2>The CKA is a race against the clock: generate YAML with commands, switch to the right context on every task, and know when to skip one</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 7:43 · 21:11</strong>, the video says: every task starts with <code>use-context</code> on the base machine.<br><strong>Correct:</strong> every task names its own host: <code>ssh</code> into that host first, then work. The base machine (<code>base</code>) has no <code>kubectl</code>.</li><li><strong>At 10:59 · 11:09</strong>, the video says: do not type <code>kubectl</code> on the node; <code>exit</code> twice and type it on the base machine.<br><strong>Correct:</strong> type <code>kubectl</code> right on the host you logged in to. When the task is done, <code>exit</code> to the base machine (leave root first if you became root). You cannot ssh from one host to another.</li></ul></div>
<p class="lead">You know how to build, upgrade and back up a cluster — but the exam is two hours of typing commands in a real terminal, not a knowledge quiz. This lesson teaches the "hands" part: generating manifests with <code>kubectl create … --dry-run=client -o yaml</code> instead of typing YAML from scratch, aliases and completion to type less, switching to the right context (the cluster kubectl points at) on each task, looking things up in the docs fast, and budgeting time by skipping hard tasks and coming back. By the end you can run this lesson's drills, solve an exam-style task with a checker, and tell an interviewer why "working fast" is itself an operations skill.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-12-2-meo-thi/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-12-2-meo-thi/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-4-tuy-bien-shell">Linux &amp; Bash 8.4 — Customising the shell</a>: aliases, functions, prompt, history — this lesson applies exactly those things to <code>kubectl</code>. And in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — A local cluster with kind</a> you saw kind write a context into your kubeconfig and the <code>--context</code> flag; today we turn that habit into exam discipline. The kind cluster is built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1 of this course</a>. The curriculum and domain weights are in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">12.1</a> and are not repeated here.</p></div>

<h3>Why "hands" decide the score</h3>
<p>Picture a driving test: you know the rules, but if it takes five minutes to find the gear lever you still fail. The CKA (Certified Kubernetes Administrator) is a <strong>hands-on, command-line exam of 2 hours</strong> in which you solve several tasks on a real cluster (per the official Linux Foundation exam page, read 08/12/2026). Two hours split across several tasks leaves only a few minutes per task. Three habits make the difference:</p>
<ul>
<li><strong>Generate, don't type:</strong> let a command build the YAML skeleton (a manifest is the file describing an object) and edit only a few lines.</li>
<li><strong>Right cluster first, right command second:</strong> a perfect command run on the wrong cluster still scores zero.</li>
<li><strong>Manage time like an incident:</strong> don't get stuck; mark it, move on, return.</li>
</ul>
<p>For you, Cường, this is also a professional attitude exercise: on a real project at 2 a.m. you have no time to "relearn the syntax" either. The person who works fast and safely is usually the one who practised enough.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the task + get to the right place</span><span class="lz-d">Find the line naming the host and namespace; run the task's <code>ssh</code> command at once and look at the prompt (if the task names a context, switch it and verify with <code>current-context</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Generate a skeleton</span><span class="lz-d"><code>kubectl create … --dry-run=client -o yaml &gt; file.yaml</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Minimal edit</span><span class="lz-d">Add only the fields the task asks for (nodeSelector, resources…); look up field names in the docs if you forget.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Apply</span><span class="lz-d"><code>kubectl apply -f file.yaml</code> (with <code>-n</code> if the task names a namespace).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Self-check</span><span class="lz-d">Run <code>get</code>/<code>describe</code>; if you pass your planned time, mark it and move on.</span></div>
</div>

<h3>Imperative commands: let kubectl build the YAML skeleton</h3>
<p>Imperative means you command "create this" in one line; declarative means you write a YAML file and <code>apply</code> it. Exam tip: use <strong>imperative to generate the skeleton, declarative to adjust</strong>. The flag <code>--dry-run=client</code> tells kubectl "build the object on your machine, don't send it to the cluster"; <code>-o yaml</code> says "print it as YAML". Together kubectl prints a manifest without touching the cluster. Below is REAL output of <code>kubectl</code> v1.34.1 (client part only) on the authoring machine — seven object kinds, with command length measured against the generated YAML:</p>
<p>The program that ran is <code>chay/cka-12-2-meo-thi/02-sinh-yaml.mjs</code> (it calls <code>kubectl</code>, then reads the result back with js-yaml). Output:</p>
<div class="out">Deployment/web               apiVersion=apps/v1                    lệnh  86 ký tự -&gt; YAML 325 ký tự
Job/dem                      apiVersion=batch/v1                   lệnh  81 ký tự -&gt; YAML 269 ký tự
CronJob/dinh-ky              apiVersion=batch/v1                   lệnh 107 ký tự -&gt; YAML 395 ký tự
Service/web                  apiVersion=v1                         lệnh  73 ký tự -&gt; YAML 225 ký tự
ResourceQuota/han-muc        apiVersion=v1                         lệnh  82 ký tự -&gt; YAML 122 ký tự
ConfigMap/cau-hinh           apiVersion=v1                         lệnh  82 ký tự -&gt; YAML  76 ký tự
PriorityClass/quan-trong     apiVersion=scheduling.k8s.io/v1       lệnh  77 ký tự -&gt; YAML 133 ký tự
Tổng: lệnh 588 ký tự, YAML sinh ra 1545 ký tự (đo trên máy soạn: macOS arm64, Node v26.8.1, kubectl v1.34.1)
</div>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1; your machine will differ in detail but not in trend): seven commands totalling 588 characters produce 1545 characters of YAML — you type under 40% of the length (588/1545) and, more importantly, make no indentation errors. This is the Deployment skeleton the first command generates:</p>
<div class="out">kind: Deployment
metadata:
  labels:
    app: web
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  strategy: {}
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        resources: {}
status: {}</div>
<p>You will see two "junk" lines, <code>resources: {}</code> and <code>status: {}</code> — harmless, <code>apply</code> accepts them. The table is the command set to know by heart (the "runs immediately" group was tried for real; the group needing a cluster is only printed for you to type on your kind cluster):</p>
<table>
<thead><tr><th>To create</th><th>Skeleton command</th><th>Tried on the authoring machine?</th></tr></thead>
<tbody>
<tr><td>Deployment</td><td><code>kubectl create deployment web --image=nginx:1.27 --replicas=3</code></td><td>Yes (no cluster needed)</td></tr>
<tr><td>Job / CronJob</td><td><code>kubectl create job dem --image=busybox:1.36 -- echo xong</code>; <code>kubectl create cronjob …  --schedule="*/5 * * * *" -- date</code></td><td>Yes</td></tr>
<tr><td>Service ClusterIP</td><td><strong>Main way:</strong> <code>kubectl expose deployment web --port=80</code> (takes the selector from the Deployment's Pods). <strong>Only to illustrate the trap:</strong> <code>kubectl create service clusterip web --tcp=80:80</code></td><td><code>expose</code>: No — needs a cluster to read the Deployment (authoring machine: connection refused); <code>create service clusterip</code>: Yes</td></tr>
<tr><td>ResourceQuota, ConfigMap, PriorityClass</td><td><code>kubectl create quota …</code>, <code>create configmap …</code>, <code>create priorityclass …</code></td><td>Yes</td></tr>
<tr><td>Single Pod</td><td><code>kubectl run web --image=nginx:1.27 --dry-run=client -o yaml</code></td><td>No — the authoring machine errors out without a cluster; works normally on yours</td></tr>
<tr><td>Role / ClusterRole</td><td><code>kubectl create role r --verb=get,list --resource=pods</code></td><td>No — also needs a cluster (resource-name lookup)</td></tr>
</tbody>
</table>
<p>The "No" rows are a real lesson: <strong>on the authoring machine there is no cluster</strong>, and <code>kubectl run</code>, <code>create role</code> and <code>expose</code> fail with a connection error because they ask the cluster (for its API list, or for the Deployment whose port you are exposing). In the exam you always have a cluster, so you won't hit this. Try on your kind cluster:</p>
<pre><code class="language-bash">kubectl run web --image=nginx:1.27 --dry-run=client -o yaml &gt; pod.yaml
kubectl create role doc-pod --verb=get,list --resource=pods --dry-run=client -o yaml
kubectl explain pod.spec.containers.resources</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command writes <code>pod.yaml</code> containing <code>kind: Pod</code> and <code>name: web</code>, with no line saying anything was created; the second prints a Role whose <code>verbs</code> are <code>get</code> and <code>list</code> and <code>resources: pods</code>; the third prints a description of the container <code>resources</code> field (with <code>limits</code> and <code>requests</code>). <strong>Done when:</strong> <code>kubectl get pod web</code> says "not found" (nothing was created) and you read the field name from <code>explain</code> without opening a browser.</p></div>

<h3>Other imperative commands the CKA likes to ask for</h3>
<p>Beyond "generate a skeleton", tasks often ask you to <em>change</em> something already running. For these small jobs a one-line command is faster and less error-prone than opening vim. This whole group needs a running cluster; the authoring machine tried <code>expose</code>, <code>set image</code>, <code>scale</code>, <code>label</code> and <code>taint</code> without one and all five reported connection refused, so <strong>this table is commands for you to type on your kind cluster, not run in the lesson</strong>:</p>
<table>
<thead><tr><th>What the task asks</th><th>Command</th><th>Note</th></tr></thead>
<tbody>
<tr><td>Expose a Deployment as a Service</td><td><code>kubectl expose deployment web --port=80 --target-port=8080</code></td><td>Selector comes from the Deployment; add <code>--type=NodePort</code> if asked; <code>--name</code> if the Service name differs from the Deployment's</td></tr>
<tr><td>Change a container image</td><td><code>kubectl set image deployment/web nginx=nginx:1.28</code></td><td>The left side of <code>=</code> is the <em>container name</em>, not the Deployment name; find it with <code>kubectl get deploy web -o wide</code></td></tr>
<tr><td>Watch / undo a rollout</td><td><code>kubectl rollout status deployment/web</code>; <code>kubectl rollout undo deployment/web</code>; <code>kubectl rollout history deployment/web</code></td><td><code>undo --to-revision=N</code> returns to a specific revision</td></tr>
<tr><td>Change the replica count</td><td><code>kubectl scale deployment web --replicas=5</code></td><td>Then <code>get deploy web</code> to see READY</td></tr>
<tr><td>Label an object</td><td><code>kubectl label node worker1 disk=ssd</code>; <code>kubectl label pod web-x env=dev --overwrite</code></td><td>Remove a label with <code>disk-</code>; node labels feed nodeSelector</td></tr>
<tr><td>Taint a node</td><td><code>kubectl taint nodes worker1 gpu=true:NoSchedule</code></td><td>Remove by appending <code>-</code>: <code>gpu=true:NoSchedule-</code> (see lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>)</td></tr>
<tr><td>See resource usage</td><td><code>kubectl top pod -A --sort-by=cpu</code>; <code>kubectl top node</code></td><td>Needs metrics-server (see lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>)</td></tr>
</tbody>
</table>
<p>Another family of tasks is "write the result to a file": the task gives a path and you redirect (<code>&gt;</code>) the output of <code>get</code>. Three flags worth knowing: <code>-o jsonpath='…'</code> (pull one field), <code>-o custom-columns=…</code> (choose your own columns) and <code>--sort-by=…</code> (sort):</p>
<pre><code class="language-bash">kubectl get pods -A --sort-by=.metadata.creationTimestamp &gt; /tmp/pods.txt
kubectl get nodes -o jsonpath='{.items[*].metadata.name}' &gt; /tmp/nodes.txt
kubectl get pods -A -o custom-columns=NS:.metadata.namespace,NAME:.metadata.name,NODE:.spec.nodeName &gt; /tmp/pod-node.txt
kubectl top pod -A --sort-by=cpu &gt; /tmp/top.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> none of the commands print anything to the screen (the output went into files); <code>cat /tmp/nodes.txt</code> shows the node names on one line separated by spaces; <code>/tmp/pod-node.txt</code> has a header line <code>NS NAME NODE</code>. <code>top</code> reports "Metrics API not available" if metrics-server is not installed. <strong>Done when:</strong> the four files exist, none is empty (except <code>top.txt</code> without metrics-server) and you can open each with <code>cat</code>.</p></div>

<h3>Minimal edits: change only what the task asks</h3>
<p>Suppose the task says "the Deployment runs on nodes labelled <code>disk=ssd</code> and requests 100m CPU and 64Mi memory". You don't retype the file: open the generated file in vim and add exactly two blocks. The small simulation below reads two YAML files (the generated one and the hand-edited one) and lists exactly which fields changed — so you can see how small a "minimal edit" is:</p>
<div class="out">Đọc lại: Deployment/web
Khác biệt so với YAML kubectl sinh ra (đường dẫn trường):
  spec.template.spec.containers[0].resources: {} -&gt; (đã bỏ)
  status: {} -&gt; (đã bỏ)
  spec.template.spec.nodeSelector.disk: (chưa có) -&gt; "ssd"
  spec.template.spec.containers[0].resources.requests.cpu: (chưa có) -&gt; "100m"
  spec.template.spec.containers[0].resources.requests.memory: (chưa có) -&gt; "64Mi"</div>
<p>Only five differing lines (<code>resources: {}</code> and <code>status: {}</code> dropped, three real fields added). That is all the "YAML writing" you need in the exam. Remember YAML uses <strong>spaces, never tabs</strong>; configure vim once in <code>~/.vimrc</code> with the line <code>set expandtab tabstop=2 shiftwidth=2</code> so the Tab key produces two spaces.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — naming the Service makes the selector drift.</strong> That is why the main way is <code>kubectl expose deployment web --port=80</code>, which takes the selector straight from the Deployment. <code>kubectl create service clusterip NAME</code> generates <code>selector: app: NAME</code> from the Service name. If the task says the Service is <code>web-svc</code> for Deployment <code>web</code>, the generated selector is <code>app: web-svc</code> — it does not match the Pod label <code>app: web</code>, so the Service runs but has no endpoints. How to avoid it: after generating, edit the <code>selector</code> line to match the Pod's real label, then check with <code>kubectl get endpoints</code>. The "exam-style task" section below has a simulated checker that catches exactly this.</p></div>

<h3>Aliases, completion and shortcut variables: type less without changing meaning</h3>
<p>An alias is a short name for a long command; completion is pressing Tab so the shell suggests command and object names. The block below is the minimum kubectl setup, to put in <code>~/.bashrc</code> on your practice machine:</p>
<pre><code class="language-bash"># Khối dán vào ~/.bashrc trên máy luyện (và gõ lại trong 1 phút ở đầu buổi thi nếu môi trường chưa có)
source &lt;(kubectl completion bash)
alias k=kubectl
complete -o default -F __start_kubectl k
export do="--dry-run=client -o yaml"
export now="--force --grace-period=0"</code></pre>
<p>The program <code>05-alias.mjs</code> loads this very file in a child bash and asks the shell whether the alias took effect (kubectl generates the real completion code, no cluster connection):</p>
<div class="out">$ complete -p k
complete -o default -F __start_kubectl k

$ type -t k
alias

$ echo "$do"
--dry-run=client -o yaml

$ echo kubectl create deployment web --image=nginx:1.27 $do
kubectl create deployment web --image=nginx:1.27 --dry-run=client -o yaml

kubectl completion bash sinh ra 441 dòng mã bash; có hàm __start_kubectl: true</div>
<p>Two things to remember: <code>complete -o default -F __start_kubectl k</code> makes Tab work with the alias <code>k</code> (without it, <code>k get po[Tab]</code> suggests nothing). And the variable <code>$do</code> is just a string the shell substitutes: <code>kubectl create deployment web --image=nginx:1.27 $do</code> expands to exactly the command with <code>--dry-run=client -o yaml</code>. The completion script length (441 lines) was measured on the authoring machine; your kubectl version may differ. The official instructions page says the exam hosts already have <code>kubectl</code> with the <code>k</code> alias and Bash completion; the <code>$do</code> variable is yours to type, and each host is a new shell, so practise typing it in a few seconds.</p>
<p><strong>On macOS/zsh?</strong> The lines <code>source &lt;(kubectl completion bash)</code> and <code>complete -F __start_kubectl</code> above will fail in zsh (zsh has no bash-style <code>complete</code> command). Put these three lines in <code>~/.zshrc</code> instead:</p>
<pre><code class="language-bash">source &lt;(kubectl completion zsh)
alias k=kubectl
compdef k=kubectl</code></pre>
<p>If <code>compdef</code> says "command not found", add <code>autoload -Uz compinit &amp;&amp; compinit</code> before the three lines. One more difference: zsh does not word-split an unquoted <code>$do</code> (bash does), so in zsh write <code>&#36;{=do}</code> (or run <code>setopt SH_WORD_SPLIT</code>). <strong>The exam machine uses bash</strong> (check with <code>echo $SHELL</code> as soon as you log in), so practise with the bash block above; the zsh block is only so your Mac does not error while you practise. The real run above (<code>05-alias.mjs</code>) tests the bash version, not the zsh one.</p>
<div class="callout warn"><p>Aliases shorten commands but thin out habits: on a customer's machine your aliases don't exist. Practise both: type in full when writing a runbook (operations handbook), use <code>k</code> when you need speed.</p></div>

<h3>Always switch to the right context on every task</h3>
<div class="callout warn"><p><strong>How it works in the current exam.</strong> The official <a href="https://docs.linuxfoundation.org/tc-docs/certification/tips-cka-and-ckad" target="_blank" rel="noopener">Important Instructions: CKA and CKAD</a> page (read 22 Dec 2026) says: a box at the start of each task gives you the <code>ssh</code> command for the designated host; <code>kubectl</code> (with the <code>k</code> alias and Bash completion) is installed <em>on those hosts</em>; the base machine (hostname <code>base</code>) has none of these tools; ssh from one host to another is not supported, so you <code>exit</code> back to <code>base</code> after every task. So "right cluster first" now mostly means "right <code>ssh</code> first". Context switching below is still worth practising: it is what you do at work with several clusters, and you use it whenever a task asks for it.</p></div>
<p>A kubeconfig (the client configuration file, usually <code>~/.kube/config</code>) holds three lists: clusters (cluster addresses), users (credentials) and contexts (the triple "cluster + user + default namespace"). <code>kubectl</code> always runs against the <strong>current context</strong>. Picture a building with several reception desks; the context is the sign saying which desk you are standing at. Forgetting to change the sign means giving orders to the wrong building.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read the task: find the context/cluster name</div><div class="lz-nsub">Each task names the host or cluster to use — copy its <code>ssh</code> (or context-switch) line verbatim.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl config use-context …</code></div><div class="lz-nsub">Change the sign. The command only edits the <code>current-context</code> field in the kubeconfig.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl config current-context</code></div><div class="lz-nsub">Verify with your eyes. One second is cheaper than a zero-point task.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Work; name the namespace with <code>-n</code></div><div class="lz-nsub">Or set a default with <code>set-context --current --namespace=…</code>.</div></div></div>
</div>
<p>The program <code>01-context.mjs</code> builds a sample kubeconfig with two clusters (addresses are closed <code>127.0.0.1</code> ports; no command connects to them) and runs REAL <code>kubectl config</code> commands:</p>
<div class="out">--- câu 1: "dùng context ctx-prod" ---
$ kubectl config use-context ctx-prod
Switched to context "ctx-prod".
$ kubectl config current-context
ctx-prod
$ kubectl config view --minify -o jsonpath={.clusters[0].name}/{.contexts[0].context.namespace}
prod/lab

--- câu 2: "dùng context ctx-dev" ---
$ kubectl config use-context ctx-dev
Switched to context "ctx-dev".
$ kubectl config current-context
ctx-dev
$ kubectl config get-contexts
CURRENT   NAME       CLUSTER   AUTHINFO     NAMESPACE
*         ctx-dev    dev       admin-dev    
          ctx-prod   prod      admin-prod   lab

--- không đổi context chung: chỉ định cho MỘT lệnh ---
$ kubectl --context=ctx-prod config view --minify -o jsonpath={.clusters[0].name}
prod
$ kubectl config current-context
ctx-dev

--- đặt namespace mặc định cho context hiện tại ---
$ kubectl config set-context --current --namespace=kube-system
Context "ctx-dev" modified.
$ kubectl config view --minify -o jsonpath={.contexts[0].context.namespace}
kube-system</div>
<p>Two things deserve a close look. One: <code>use-context</code> changes <em>every</em> later command, whereas the flag <code>--context=ctx-prod</code> changes only <em>one</em> command (the <code>current-context</code> afterwards is still <code>ctx-dev</code>). Two: the default namespace is tied to the context — <code>set-context --current --namespace=…</code> edits the current context. The simulation at the end of the program shows the consequence of forgetting:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc: mọi lệnh kubectl chạy trên context hiện tại của kubeconfig (https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/) ; bỏ qua: cụm thật, quyền.
  câu 1: đề đòi ctx-prod, lệnh chạy trên ctx-prod -&gt; đúng cụm
  câu 2: đề đòi ctx-dev, lệnh chạy trên ctx-dev -&gt; đúng cụm
  câu 3: đề đòi ctx-prod, lệnh chạy trên ctx-dev -&gt; SAI CỤM (0 điểm, và có thể phá cụm khác)
  câu 4: đề đòi ctx-dev, lệnh chạy trên ctx-dev -&gt; đúng cụm</div>
<p>This is a pure-computation simulation (rule: kubectl runs against the current context — the "Configure Access to Multiple Clusters" doc), ignoring real clusters and permissions. It teaches one habit: <strong>start every task by switching context, even when you think it is already right</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking the context but forgetting the namespace.</strong> The context is right but the object landed in the wrong namespace (<code>default</code> instead of <code>lab</code>) — still zero. Habit: write <code>-n NAME</code> in every create/get command, or set the context default and remember to reset it on the next task.</p></div>
<div class="callout ok"><p><strong>A real story of the same family — at cuongthai.com:</strong> on 10/10/2026, running tests on a personal machine with real R2 keys left test junk in the production bucket (98 files cleaned by hand) and one automated run sent real emails out. That is exactly "ran in the wrong environment". cuongthai.com's fix was a mandatory "sandbox" whenever it is not production; on a cluster the equivalent is explicit contexts, explicit namespaces, and (in a company) cluster-admin rights held by only a few people.</p></div>

<h3>Looking things up in the docs fast</h3>
<p>According to the Linux Foundation "Resources Allowed" page (read 11/12/2026), CKA candidates may use the <code>kubernetes.io</code> documentation, the Kubernetes blog and the Helm documentation, plus the Gateway API documentation for the CKA only; searching inside kubernetes.io is allowed but opening external search results is not; access is through the browser inside the exam machine. These rules change over time — <strong>re-read that exact page before exam day</strong>. Three fast lookups:</p>
<ul>
<li><strong>Terminal first, browser second:</strong> <code>kubectl create deployment -h</code> prints built-in examples; <code>kubectl explain pod.spec.containers.resources</code> prints field names. Neither costs a window switch.</li>
<li><strong>kubernetes.io pages:</strong> type a short keyword in the search box (for example "taint toleration", "kubeadm upgrade"); each task page usually has copyable command blocks.</li>
<li><strong>Preparation:</strong> while studying, note which page answers which job (upgrade, etcd, drain…). The table below is a starting point — build your own list in the same shape (the exam browser may not carry your bookmarks, so what you must remember is <em>the page name to type in the search box</em>).</li>
</ul>
<table>
<thead><tr><th>Task</th><th>Page to bookmark (or search keyword)</th><th>Course lesson</th></tr></thead>
<tbody>
<tr><td>Upgrade a cluster</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">Upgrading kubeadm clusters</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a></td></tr>
<tr><td>etcd snapshot / restore</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">Operating etcd clusters for Kubernetes</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a></td></tr>
<tr><td>Drain a node</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a></td></tr>
<tr><td>Taints / tolerations</td><td><a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">Taints and Tolerations</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a></td></tr>
<tr><td>Expiring certificates</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">Certificate Management with kubeadm</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a></td></tr>
<tr><td>NetworkPolicy</td><td>search keyword: "network policies"</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a></td></tr>
<tr><td>Gateway API</td><td>search keyword: "gateway api" (Gateway API docs are allowed for the CKA specifically)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a></td></tr>
<tr><td>StorageClass / PV</td><td><a href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">Storage Classes</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
</tbody>
</table>
<p>The goal is not memorising syntax but knowing <em>which page holds the answer within 30 seconds</em>. The course lessons in the right column are where you already did each job; reopen them before the exam.</p>

<h3>What to do when you sit down in the exam</h3>
<p>This part is about handling, not knowledge, yet it loses the most points on kubeadm, etcd and node tasks. Those tasks often tell you to SSH (log in remotely) to another node, work there, and come back. The key point: <strong>you must get out after you finish</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t"><code>ssh node01</code></span><span class="lz-d">Enter the node the task names. The prompt changes to the node name.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t"><code>sudo -i</code></span><span class="lz-d">Become root if the task needs it (kubeadm, systemctl, etcd). The prompt ends in <code>#</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Work on the node</span><span class="lz-d">Do everything here, <code>kubectl</code> included: the base machine has no <code>kubectl</code>. Tools and kubeconfig are already set up on the designated host.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t"><code>exit</code> twice</span><span class="lz-d">The first leaves root, the second leaves SSH and returns you to the origin machine.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t"><code>hostname</code></span><span class="lz-d">Confirm you are back on the origin machine before starting the next task.</span></div>
</div>
<pre><code class="language-bash">ssh node01      # enter the node the task names
sudo -i         # become root if needed
# ... work on the node ...
exit            # leave root
exit            # leave SSH, back on the origin machine
hostname        # must be the origin machine, not node01</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to leave SSH.</strong> You finish the etcd task on one host, forget <code>exit</code>, then start the next task: the new <code>ssh</code> fails (ssh from host to host is not supported), or worse, you type <code>kubectl apply</code> straight away and it lands on the <em>previous task's cluster</em>. This is a variant of "ran in the wrong environment". How to avoid it: treat <code>exit</code> as the mandatory last step of that task, and look at the prompt (or type <code>hostname</code>) before the first command of the next one.</p></div>
<p>A few more habits to rehearse before exam day (I could not confirm every detail of the exam terminal from an official page, so test all of them in the simulator):</p>
<ul>
<li><strong>Copy/paste:</strong> in a Linux terminal, <code>Ctrl+C</code> <em>interrupts the running command</em>, it does not copy. Use <code>Ctrl+Shift+C</code> to copy and <code>Ctrl+Shift+V</code> to paste (many Linux terminals also accept <code>Ctrl+Insert</code>/<code>Shift+Insert</code>). If pasting a long block from a docs page into <code>vim</code> staircases the indentation, type <code>:set paste</code> before pasting.</li>
<li><strong>tmux (if the exam machine has it):</strong> split one window into panes, for example commands on the left and <code>watch kubectl get pods</code> on the right. Basic keys: <code>Ctrl+b %</code> splits vertically, <code>Ctrl+b "</code> splits horizontally, <code>Ctrl+b o</code> switches pane. If it is not installed, don't spend time installing it; practise without it.</li>
<li><strong>vim:</strong> already configured in the "Minimal edits" section (<code>expandtab</code>, <code>tabstop=2</code>).</li>
<li><strong><code>kubectl explain --recursive</code>:</strong> <code>kubectl explain pod.spec --recursive | less</code> prints the whole field tree; filter for a name with <code>| grep -i -A3 toleration</code>. Faster than paging through docs.</li>
<li><strong><code>kubectl api-resources</code>:</strong> lists every resource type, its short name (<code>po</code>, <code>svc</code>, <code>pvc</code>…), whether it is namespaced (<code>--namespaced=false</code> shows only cluster-wide kinds) and its API group. Useful when the task names a kind you have never typed.</li>
</ul>

<h3>Budgeting time and skipping hard tasks</h3>
<p>A common question: "should I push through a hard task or skip it?". Try a model: a <strong>hypothetical</strong> exam of 14 tasks (invented in <code>de-luyen.yaml</code> — not the real exam structure, since the real number of tasks and points per task are not stated here), 120 minutes, three tasks that tend to jam. Strategy A: work in order, push each to completion. Strategy B: if a task is not done after 8 minutes, mark it, skip it, and return at the end.</p>
<div class="out">MÔ PHỎNG (không phải kỳ thi thật) — đề giả định 14 tác vụ, tổng 100 điểm, ngân sách 120 phút; chỉ mô hình thời gian, bỏ qua mọi chi tiết kỹ thuật.
Tổng phút nếu mọi tác vụ trơn tru: 110

Chiến lược A: làm tuần tự, cố tới khi xong
  tác vụ 10: cần 11 phút, còn 9 -&gt; hết giờ giữa chừng, 0 điểm
  =&gt; dùng 120/120 phút, được 63/100 điểm

Chiến lược B: bỏ qua khi quá trần, quay lại sau
  lượt 1: tác vụ 2 quá 8 phút -&gt; đánh dấu, bỏ qua
  lượt 1: tác vụ 6 quá 8 phút -&gt; đánh dấu, bỏ qua
  lượt 1: tác vụ 12 quá 8 phút -&gt; đánh dấu, bỏ qua
  lượt 2: quay lại tác vụ 2, xong sau 12 phút
  lượt 2: tác vụ 6 cần 14, còn 10 -&gt; bỏ hẳn
  lượt 2: tác vụ 12 cần 15, còn 10 -&gt; bỏ hẳn
  =&gt; dùng 110/120 phút, được 82/100 điểm</div>
<p>Result in the model: A runs out of time in the middle of task 10 and scores 63; B uses 110 minutes and scores 82. This is a <strong>calculation with stated assumptions</strong> (a jammed task costs 30+ minutes if you push, only 12–15 minutes when you come back fresh) — edit the numbers in <code>de-luyen.yaml</code> to match your own experience and rerun. <strong>Do not treat 63/82 as your benchmark</strong> — they are only the numbers of a hypothetical model; measure your own real timing in the simulator. The qualitative lesson is sturdier than the numbers: every minute put into a jammed task is a minute taken from a task that was sure points.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pass 1 — quick sweep</span><span class="lz-v">Do every task you are sure of; when you jam past the time cap you set, write the task number on scratch paper and move on.</span></div>
<div class="lz-layer"><span class="lz-k">Pass 2 — come back</span><span class="lz-v">Pick the skipped task with the best points-per-minute; reread the task from the top instead of continuing from where you stopped.</span></div>
<div class="lz-layer"><span class="lz-k">Pass 3 — review</span><span class="lz-v">In the last minutes rerun each finished task's check (right context? right namespace?).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "green" does not mean correct.</strong> <code>kubectl apply</code> printing <code>created</code> only means the cluster accepted the manifest. Like 18/08/2026 at cuongthai.com: build green, push green, swap green, but the backend restarted endlessly and the API was down with 502 for about seven minutes — "a green build does not mean the image runs". After each task run one command that checks the real result (<code>get</code>, <code>describe</code>, <code>get endpoints</code>).</p></div>

<h3>The official practice environment that comes with the exam</h3>
<p>According to the Linux Foundation FAQ page (read 11/12/2026): exam registration includes a simulator provided by Killer.sh, with two simulation attempts per registration, each giving 36 hours of access from activation; the "CKA-SINGLE" registration does not include it. By its launch announcement the simulator uses a fixed question set that is the same for everyone and is graded. What to do: <strong>save both attempts</strong> — run the first early to find your weak spots, the second close to exam day to practise time budgeting; don't burn one before you can do the individual tasks. Current terms (number of attempts, duration, whether included) can change: <strong>re-read the FAQ on the day you register</strong>.</p>

<h3>Run it step by step</h3>
<p>Part A — on your machine (Node 22+, the <code>kubectl</code> client installed; no cluster needed). Work in a new folder and copy this lesson's <code>.mjs</code>/<code>.yaml</code> files into it:</p>
<p>First point this terminal at an <em>empty</em> kubeconfig, so no <code>kubectl</code> command in Part A can touch the real cluster (or your employer's) that you normally use — this very lesson teaches "don't run on the wrong cluster", so don't skip this step. The programs set <code>KUBECONFIG</code> for their own child processes, but the <code>export</code> line also protects the commands you type by hand:</p>
<pre><code class="language-bash">touch kube-trong                      # an empty kubeconfig file
export KUBECONFIG=$PWD/kube-trong     # only affects this terminal
npm install js-yaml@4
node 01-context.mjs
node 02-sinh-yaml.mjs
node 03-chia-gio.mjs
node 04-tac-vu-de-thi.mjs
node 05-alias.mjs
node 06-sua-toi-thieu.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (these programs were run on the authoring machine, which is not yours) — on your machine you should see:</strong> each program prints output like the presentation above, except a few measurements (completion line count, kubectl version). <strong>Done when:</strong> 04 prints "Điểm: 6/6" then "Điểm: 5/6", and 03 prints two lines "=> dùng … phút, được …/100 điểm".</p></div>
<p>Part B — on your kind cluster (hand-typed commands, to build exam habits): open a <strong>new</strong> terminal (or run <code>unset KUBECONFIG</code> to drop Part A's empty kubeconfig, otherwise <code>kubectl</code> cannot see kind), then set a 5-minute timer for each round.</p>
<pre><code class="language-bash">kubectl config get-contexts
kubectl config use-context kind-labflow
kubectl create namespace thi-b
kubectl -n thi-b create deployment web --image=nginx:1.27 --replicas=3
kubectl -n thi-b get deployment web
kubectl -n thi-b get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get-contexts</code> lists the context <code>kind-labflow</code> (if you built the cluster as in lesson 0.1 and used that name); <code>create namespace</code> reports it created; the Deployment's READY column climbs to <code>3/3</code>; <code>get pods -o wide</code> lists 3 Pods with status <code>Running</code> on the worker nodes. <strong>Done when:</strong> all six commands finish in under 5 minutes and <code>get deployment web</code> shows <code>3/3</code>.</p></div>

<h3>Exam-style task (a practice drill, not a leaked real question)</h3>
<p><strong>Task (suggested 12 minutes):</strong> on context <code>ctx-prod</code> create namespace <code>thi-b</code>; inside it: Deployment <code>web</code> with image <code>nginx:1.27</code> and 3 replicas; ClusterIP Service <code>web</code> on port 80 selecting the Deployment's Pods; CronJob <code>don-dep</code> running <code>date</code> every 5 minutes with <code>busybox:1.36</code>; ResourceQuota <code>han-muc</code> limiting to 10 Pods. This is a self-written drill for practice, not a leaked exam question.</p>
<p><strong>Solution, command by command (the YAML generation for the Deployment, CronJob and Quota was really run; <code>expose</code> needs the Deployment to exist on a cluster, so it could not run on the authoring machine):</strong></p>
<pre><code class="language-bash">kubectl config use-context ctx-prod
kubectl create namespace thi-b
kubectl create deployment web -n thi-b --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml &gt; web.yaml
kubectl create cronjob don-dep -n thi-b --image=busybox:1.36 --schedule="*/5 * * * *" --dry-run=client -o yaml -- date &gt; cj.yaml
kubectl create quota han-muc -n thi-b --hard=pods=10
kubectl apply -f web.yaml -f cj.yaml
kubectl expose deployment web -n thi-b --port=80
kubectl -n thi-b get deploy,svc,cronjob,quota</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get deploy,svc,cronjob,quota</code> lists Deployment <code>web</code> READY <code>3/3</code>, Service <code>web</code> of type ClusterIP on port 80, CronJob <code>don-dep</code> with schedule <code>*/5 * * * *</code>, and ResourceQuota <code>han-muc</code>. If your kind cluster has another name, replace <code>ctx-prod</code> with your context. <strong>Done when:</strong> <code>kubectl -n thi-b get endpoints web</code> shows Pod addresses (not empty).</p></div>
<p>The YAML-generation part of the solution really ran on the authoring machine, except that for the Service the program uses the file generated by <code>create service clusterip web</code> (the Service name equals the Deployment name, so its selector <code>app: web</code> is identical to what <code>expose</code> would create). The program <code>04-tac-vu-de-thi.mjs</code> merges the objects into <code>sinh/loi-giai.yaml</code>, reads it back with js-yaml and grades it with a SIMULATED checker — it compares YAML fields only and ignores real Pod state:</p>
<div class="out">Đọc lại bằng js-yaml: Namespace/thi-b , Deployment/web , Service/web , CronJob/don-dep , ResourceQuota/han-muc
namespace trong metadata: Namespace=(không) , Deployment=thi-b , Service=thi-b , CronJob=thi-b , ResourceQuota=thi-b
…
Bài làm 1 (Service tên web, đúng như lời giải):
  [x] Deployment web, 3 replicas, nginx:1.27
  [x] Service ClusterIP web cổng 80
  [x] selector của Service khớp nhãn Pod của Deployment
  [x] CronJob lịch */5, busybox:1.36, lệnh date
  [x] ResourceQuota pods = 10
  [x] mọi đối tượng đúng namespace thi-b
  Điểm: 6/6

Bài làm 2 (đặt tên Service là web-svc, selector sinh theo tên Service = app: web-svc):
  [x] Deployment web, 3 replicas, nginx:1.27
  [x] Service ClusterIP web cổng 80
  [ ] selector của Service khớp nhãn Pod của Deployment
  [x] CronJob lịch */5, busybox:1.36, lệnh date
  [x] ResourceQuota pods = 10
  [x] mọi đối tượng đúng namespace thi-b
  Điểm: 5/6</div>
<p>Attempt 2 (Service named <code>web-svc</code> without fixing the selector) loses exactly one item: the selector no longer matches the Pod label. A real grader catches this kind of error too — so the "check endpoints" step is worth more than you think.</p>

<h3>How it is done at a company</h3>
<p>On a customer project that self-hosts its cluster (banks, telecoms — said qualitatively), nobody types YAML from scratch for an urgent change, but nobody runs <code>kubectl edit</code> directly on production either. In practice: kubeadm configuration and manifests live in Git; changes to the control plane go through a change request; upgrades follow a schedule (each minor release is patched for about a year); etcd backups run automatically to outside the cluster and restores are rehearsed periodically; there are alerts for certificates about to expire; a runbook for NotReady nodes; cluster-admin rights held by few people with a recorded emergency path. The exam technique still applies: the on-call engineer quickly generates a trial manifest with <code>--dry-run=client -o yaml</code> and then puts it in Git, and <strong>always reads the context name before typing a destructive command</strong> (many teams put the context name in the shell prompt and colour production red). With managed clusters (EKS, GKE, AKS) the provider runs the control plane, but multi-cluster kubeconfigs and the risk of running against the wrong cluster remain.</p>
<p><strong>How does a DevOps intern meet this in week one?</strong> You usually get narrow rights on one namespace of a dev cluster. The first worthwhile thing: <code>kubectl config get-contexts</code> to know which clusters you have, and <code>kubectl config current-context</code> before every write command. You will be judged on that care more than on typing speed.</p>
<div class="callout ok"><p><strong>What about cuongthai.com?</strong> cuongthai.com is one VPS with Docker Compose and the <code>deploy-nha.sh</code> script — no cluster, no kubeconfig, no context. "Wrong environment" there means the wrong <code>.env</code> file or running the script on the wrong machine (the 10/10/2026 lesson above). This exam technique is worth the investment only when you will really operate a cluster or sit the CKA; if your near-term goal is just a DevOps internship, use this lesson as an exercise in operating discipline: check the environment before, check the result after.</p></div>

<h3>What interviewers will ask</h3>
<table>
<thead><tr><th>Level</th><th>Question</th><th>Short model answer</th><th>Follow-up "why"</th><th>Common mistake</th></tr></thead>
<tbody>
<tr><td>Intern/fresher</td><td>What is <code>--dry-run=client -o yaml</code> for?</td><td>It builds the object on the client and prints YAML without sending it to the cluster; used to generate a manifest skeleton and then edit it.</td><td>"How is it different from <code>--dry-run=server</code>?" — server sends it to the apiserver for validation/admission without persisting (per the kubectl docs).</td><td>Thinking dry-run checks every error; the client only checks syntax locally.</td></tr>
<tr><td>Fresher</td><td>How do you know which cluster kubectl is talking to?</td><td><code>kubectl config current-context</code> and <code>get-contexts</code>; change with <code>use-context</code>.</td><td>"How does <code>--context</code> differ?" — the flag applies to one command, <code>use-context</code> changes every later command.</td><td>Forgetting that the namespace is tied to the context too.</td></tr>
<tr><td>1–2 years</td><td>What do you use to avoid running a command on production by mistake?</td><td>Context name in the prompt, permissions split per environment, changes through Git/change requests, a check step before writes.</td><td>"Why not rely on memory?" — mistakes are human errors that happen when tired or rushed, so you need systematic barriers.</td><td>Answering "I'm careful" with no mechanism.</td></tr>
<tr><td>3+ years</td><td>How do you coach a team of 5 to prepare for the CKA?</td><td>Labs matching the exam version, timed tasks, rehearsals of real incidents, using both official simulator attempts, a retrospective after each.</td><td>"Can a certificate replace experience?" — no; it proves a foundation, real experience comes from operating and rehearsing.</td><td>Drilling YAML from memory without drilling result checks and time budgeting.</td></tr>
</tbody>
</table>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>bashrc-thi.sh</code> into <code>~/.bashrc</code> (on zsh/macOS, put the three zsh lines from the alias section into <code>~/.zshrc</code>), open a new shell and check <code>type k</code>.</li>
<li>Run <code>node 01-context.mjs</code> and <code>node 02-sinh-yaml.mjs</code>; compare the output with the lesson.</li>
<li>Edit <code>de-luyen.yaml</code>: change <code>tran_phut_mot_lan</code> from 8 to 15, rerun <code>03-chia-gio.mjs</code>, note strategy B's score and explain why it changed.</li>
<li>On the kind cluster: do the <code>thi-b</code> task solution with a 12-minute timer; then deliberately name the Service <code>web-svc</code>, run <code>get endpoints web-svc</code>, and fix the selector.</li>
</ol><p><strong>Done when:</strong> <code>type k</code> reports <code>k is aliased to kubectl</code> (or similar), program 03 prints the new score after you change the cap, and <code>get endpoints</code> for the Service with the correct selector shows Pod addresses.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">imperative</span><span class="v">Creating an object with a single kubectl command instead of writing a YAML file.</span></div>
<div class="kv"><span class="k">declarative</span><span class="v">Writing the desired state in YAML and running <code>apply</code>.</span></div>
<div class="kv"><span class="k">dry-run</span><span class="v">Building an object without persisting it to the cluster; <code>client</code> does it on your machine.</span></div>
<div class="kv"><span class="k">context</span><span class="v">The triple cluster + user + default namespace in a kubeconfig.</span></div>
<div class="kv"><span class="k">kubeconfig</span><span class="v">The file listing clusters, users and contexts; default <code>~/.kube/config</code>.</span></div>
<div class="kv"><span class="k">alias</span><span class="v">A short name for a long shell command, e.g. <code>k</code> for <code>kubectl</code>.</span></div>
<div class="kv"><span class="k">completion</span><span class="v">Pressing Tab so the shell suggests commands and object names.</span></div>
<div class="kv"><span class="k">simulator</span><span class="v">The practice environment that comes with exam registration, per the Linux Foundation FAQ.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The CKA is a 2-hour hands-on command-line exam: hands (generating YAML, right context, time budgeting) matter as much as knowledge.</li>
<li>Use <code>kubectl create … --dry-run=client -o yaml</code> to generate a skeleton, then edit minimally; <code>run</code>/<code>create role</code> need a cluster.</li>
<li>Start every task with <code>ssh</code> to the host the task names and end it with <code>exit</code>; when one kubeconfig holds several clusters, switch context and check <code>current-context</code>; remember the namespace too.</li>
<li>Look things up within the current "Resources Allowed" rules; prefer <code>-h</code> and <code>explain</code> in the terminal.</li>
<li>Skip a task that passes its time cap, come back by points-per-minute; always check the real result, never trust "created".</li>
<li>Use both official simulator attempts (if your registration includes them) and re-read the FAQ on the day you register.</li>
</ul>

<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Resources Allowed — Linux Foundation</span><span class="lc-sub">The current rules on which documentation you may use in the exam; re-read before exam day.</span></span></a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks" target="_blank" rel="noopener"><span class="lc-ico">❓</span><span class="lc-body"><span class="lc-title">FAQ: CKA, CKAD and CKS</span><span class="lc-sub">Simulator terms, exam procedure and common questions.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/quick-reference/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">kubectl Quick Reference</span><span class="lc-sub">Quick command table, aliases and completion from the official docs.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/" target="_blank" rel="noopener"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Configure Access to Multiple Clusters</span><span class="lc-sub">Kubeconfig, contexts and how to switch clusters.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Kỹ thuật thi</span>
<h2>Thi CKA là cuộc đua với đồng hồ: sinh YAML bằng lệnh, đổi đúng context mỗi câu, và biết lúc nào nên bỏ một câu</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 7:43 · 21:11</strong>, video nói: mỗi câu bắt đầu bằng <code>use-context</code> ngay tại máy gốc.<br><strong>Đúng là:</strong> mỗi câu cho một host riêng: <code>ssh</code> vào đúng host đề ghi rồi mới làm. Máy gốc (<code>base</code>) không có <code>kubectl</code>.</li><li><strong>Phút 10:59 · 11:09</strong>, video nói: không gõ <code>kubectl</code> trên node, <code>exit</code> hai lần để thoát rồi mới gõ ở máy gốc.<br><strong>Đúng là:</strong> gõ <code>kubectl</code> NGAY trên host đã ssh vào. Xong câu thì <code>exit</code> về máy gốc (đang là root thì thoát root trước). Từ host này không ssh tiếp sang host khác được.</li></ul></div>
<p class="lead">Bạn biết cách dựng, nâng cấp, sao lưu cụm — nhưng kỳ thi là 2 giờ gõ lệnh trên terminal thật, không phải bài kiểm tra kiến thức. Bài này dạy phần "tay nghề": sinh manifest bằng <code>kubectl create … --dry-run=client -o yaml</code> thay vì gõ YAML từ đầu, alias và completion để gõ ít hơn, đổi đúng context (cụm đang trỏ tới) ở mỗi câu, tra tài liệu nhanh, chia giờ và bỏ qua câu khó rồi quay lại. Học xong bạn chạy được bộ lệnh luyện của bài, làm một tác vụ kiểu đề thi có chấm, và nói được với phỏng vấn viên vì sao "làm nhanh" cũng là một kỹ năng vận hành.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-12-2-meo-thi/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-12-2-meo-thi/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-4-tuy-bien-shell">Linux &amp; Bash 8.4 — Tuỳ biến shell</a>: bí danh (alias), hàm, dấu nhắc, lịch sử — bài này chỉ áp đúng những thứ đó cho <code>kubectl</code>. Và ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — Một cụm cục bộ bằng kind</a> bạn đã thấy kind tự ghi một context vào kubeconfig và lệnh <code>--context</code>; hôm nay ta biến thói quen đó thành kỷ luật thi. Cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1 của khoá này</a>. Đề cương và tỉ trọng các mảng nằm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">12.1</a>, không nhắc lại ở đây.</p></div>

<h3>Vì sao "tay nghề" quyết định điểm</h3>
<p>Hình dung kỳ thi lái xe: bạn thuộc luật, nhưng nếu mất 5 phút mới tìm ra cần số thì vẫn trượt. CKA (Certified Kubernetes Administrator — chứng nhận quản trị viên Kubernetes) là thi <strong>thực hành trên dòng lệnh, 2 giờ</strong>, giải nhiều tác vụ trên cụm thật (theo trang thi chính thức của Linux Foundation, đọc 08/12/2026). Hai giờ chia cho nhiều tác vụ nghĩa là mỗi tác vụ chỉ có vài phút. Ba thói quen tạo khác biệt:</p>
<ul>
<li><strong>Sinh, đừng gõ:</strong> để lệnh dựng khung YAML (manifest — tệp mô tả đối tượng), bạn chỉ sửa vài dòng.</li>
<li><strong>Đúng cụm trước, đúng lệnh sau:</strong> lệnh hoàn hảo chạy nhầm cụm vẫn là 0 điểm.</li>
<li><strong>Quản lý giờ như quản lý sự cố:</strong> không sa lầy; đánh dấu, đi tiếp, quay lại.</li>
</ul>
<p>Với Cường, điều này còn là bài tập thái độ nghề: ở dự án thật, lúc 2 giờ sáng bạn cũng không có thời gian "học lại cú pháp". Người chạy nhanh và an toàn thường là người đã luyện tay đủ nhiều.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đề + vào đúng chỗ</span><span class="lz-d">Tìm dòng nói host nào, namespace nào; chạy ngay lệnh <code>ssh</code> của đề và nhìn dấu nhắc (đề có nêu context thì đổi rồi kiểm bằng <code>current-context</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sinh khung bằng lệnh</span><span class="lz-d"><code>kubectl create … --dry-run=client -o yaml &gt; tep.yaml</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa tối thiểu</span><span class="lz-d">Chỉ thêm trường đề đòi (nodeSelector, resources…); tra tài liệu nếu quên tên trường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Áp dụng</span><span class="lz-d"><code>kubectl apply -f tep.yaml</code> (có <code>-n</code> nếu đề nói namespace).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tự kiểm</span><span class="lz-d">Chạy <code>get</code>/<code>describe</code>; quá giờ dự kiến thì đánh dấu và đi tiếp.</span></div>
</div>

<h3>Lệnh imperative: để kubectl dựng khung YAML cho bạn</h3>
<p>Imperative (mệnh lệnh) là bạn ra lệnh "tạo cái này" bằng một dòng; declarative (khai báo) là bạn viết tệp YAML rồi <code>apply</code>. Mẹo thi: dùng <strong>imperative để sinh khung, declarative để chỉnh</strong>. Cờ <code>--dry-run=client</code> bảo kubectl "chỉ dựng đối tượng ở phía máy bạn, đừng gửi lên cụm"; cờ <code>-o yaml</code> bảo "in ra dưới dạng YAML". Ghép lại, kubectl in ra manifest mà không đụng cụm. Dưới đây là đầu ra THẬT của <code>kubectl</code> v1.34.1 (chỉ phần client) trên máy soạn — bảy loại đối tượng, đo độ dài lệnh so với YAML sinh ra:</p>
<p>Phần mã chạy thật nằm ở <code>chay/cka-12-2-meo-thi/02-sinh-yaml.mjs</code> (gọi <code>kubectl</code> rồi đọc lại bằng js-yaml). Output:</p>
<div class="out">Deployment/web               apiVersion=apps/v1                    lệnh  86 ký tự -&gt; YAML 325 ký tự
Job/dem                      apiVersion=batch/v1                   lệnh  81 ký tự -&gt; YAML 269 ký tự
CronJob/dinh-ky              apiVersion=batch/v1                   lệnh 107 ký tự -&gt; YAML 395 ký tự
Service/web                  apiVersion=v1                         lệnh  73 ký tự -&gt; YAML 225 ký tự
ResourceQuota/han-muc        apiVersion=v1                         lệnh  82 ký tự -&gt; YAML 122 ký tự
ConfigMap/cau-hinh           apiVersion=v1                         lệnh  82 ký tự -&gt; YAML  76 ký tự
PriorityClass/quan-trong     apiVersion=scheduling.k8s.io/v1       lệnh  77 ký tự -&gt; YAML 133 ký tự
Tổng: lệnh 588 ký tự, YAML sinh ra 1545 ký tự (đo trên máy soạn: macOS arm64, Node v26.8.1, kubectl v1.34.1)
</div>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1; máy bạn sẽ khác về chi tiết nhưng không về xu hướng): bảy lệnh dài 588 ký tự cho ra 1545 ký tự YAML — bạn gõ chưa tới 40% độ dài (588/1545), và quan trọng hơn, không có lỗi thụt lề. Đây là khung Deployment mà lệnh đầu tiên sinh ra:</p>
<div class="out">kind: Deployment
metadata:
  labels:
    app: web
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  strategy: {}
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        resources: {}
status: {}</div>
<p>Bạn sẽ thấy hai dòng "rác" <code>resources: {}</code> và <code>status: {}</code> — vô hại, <code>apply</code> vẫn nhận. Bảng dưới là bộ lệnh nên thuộc lòng (nhóm "chạy được ngay" đã thử thật; nhóm cần cụm thì chỉ in cho bạn gõ trên cụm kind):</p>
<table>
<thead><tr><th>Cần tạo</th><th>Lệnh sinh khung</th><th>Đã chạy thử ở máy soạn?</th></tr></thead>
<tbody>
<tr><td>Deployment</td><td><code>kubectl create deployment web --image=nginx:1.27 --replicas=3</code></td><td>Có (không cần cụm)</td></tr>
<tr><td>Job / CronJob</td><td><code>kubectl create job dem --image=busybox:1.36 -- echo xong</code>; <code>kubectl create cronjob …  --schedule="*/5 * * * *" -- date</code></td><td>Có</td></tr>
<tr><td>Service ClusterIP</td><td><strong>Cách chính:</strong> <code>kubectl expose deployment web --port=80</code> (tự lấy selector từ Pod của Deployment). <strong>Chỉ để minh hoạ bẫy:</strong> <code>kubectl create service clusterip web --tcp=80:80</code></td><td><code>expose</code>: Không — cần cụm để đọc Deployment (máy soạn báo connection refused); <code>create service clusterip</code>: Có</td></tr>
<tr><td>ResourceQuota, ConfigMap, PriorityClass</td><td><code>kubectl create quota …</code>, <code>create configmap …</code>, <code>create priorityclass …</code></td><td>Có</td></tr>
<tr><td>Pod đơn</td><td><code>kubectl run web --image=nginx:1.27 --dry-run=client -o yaml</code></td><td>Không — máy soạn báo lỗi vì không có cụm; trên cụm của bạn chạy bình thường</td></tr>
<tr><td>Role / ClusterRole</td><td><code>kubectl create role r --verb=get,list --resource=pods</code></td><td>Không — cũng cần cụm (tra tên tài nguyên)</td></tr>
</tbody>
</table>
<p>Các dòng "Không" là bài học thật: <strong>trên máy soạn không có cụm</strong>, <code>kubectl run</code>, <code>create role</code> và <code>expose</code> báo lỗi kết nối vì chúng cần hỏi cụm (danh sách API, hoặc chính Deployment cần mở cổng). Trong phòng thi bạn luôn có cụm nên không gặp. Hãy chạy thử trên kind của bạn:</p>
<pre><code class="language-bash">kubectl run web --image=nginx:1.27 --dry-run=client -o yaml &gt; pod.yaml
kubectl create role doc-pod --verb=get,list --resource=pods --dry-run=client -o yaml
kubectl explain pod.spec.containers.resources</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu ghi tệp <code>pod.yaml</code> có <code>kind: Pod</code> và <code>name: web</code>, không có dòng nào báo đã tạo; lệnh hai in một Role với <code>verbs</code> gồm <code>get</code>, <code>list</code> và <code>resources: pods</code>; lệnh ba in mô tả trường <code>resources</code> của container (có <code>limits</code> và <code>requests</code>). <strong>Đạt khi:</strong> <code>kubectl get pod web</code> trả "not found" (chưa hề tạo gì) và bạn đọc được tên trường từ <code>explain</code> mà không mở trình duyệt.</p></div>

<h3>Các lệnh imperative khác mà đề CKA hay ra</h3>
<p>Ngoài "sinh khung", đề thường đòi <em>sửa</em> thứ đang chạy. Với các việc nhỏ này, một dòng lệnh nhanh và ít lỗi hơn mở vim. Toàn bộ nhóm này cần một cụm đang chạy; máy soạn đã thử <code>expose</code>, <code>set image</code>, <code>scale</code>, <code>label</code>, <code>taint</code> không cụm và cả năm báo connection refused, nên <strong>bảng này là lệnh để bạn gõ trên cụm kind, chưa chạy trong bài</strong>:</p>
<table>
<thead><tr><th>Việc đề đòi</th><th>Lệnh</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>Mở Service cho Deployment</td><td><code>kubectl expose deployment web --port=80 --target-port=8080</code></td><td>Selector lấy từ Deployment; thêm <code>--type=NodePort</code> nếu đề đòi; <code>--name</code> nếu tên Service khác tên Deployment</td></tr>
<tr><td>Đổi ảnh container</td><td><code>kubectl set image deployment/web nginx=nginx:1.28</code></td><td>Vế trái dấu <code>=</code> là <em>tên container</em>, không phải tên Deployment; xem tên bằng <code>kubectl get deploy web -o wide</code></td></tr>
<tr><td>Theo dõi / hoàn tác rollout</td><td><code>kubectl rollout status deployment/web</code>; <code>kubectl rollout undo deployment/web</code>; <code>kubectl rollout history deployment/web</code></td><td><code>undo --to-revision=N</code> quay về bản cụ thể</td></tr>
<tr><td>Đổi số bản sao</td><td><code>kubectl scale deployment web --replicas=5</code></td><td>Sau đó <code>get deploy web</code> xem READY</td></tr>
<tr><td>Gắn nhãn</td><td><code>kubectl label node worker1 disk=ssd</code>; <code>kubectl label pod web-x env=dev --overwrite</code></td><td>Gỡ nhãn bằng <code>disk-</code>; nhãn node dùng cho nodeSelector</td></tr>
<tr><td>Taint node</td><td><code>kubectl taint nodes worker1 gpu=true:NoSchedule</code></td><td>Gỡ bằng thêm dấu <code>-</code> cuối: <code>gpu=true:NoSchedule-</code> (xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>)</td></tr>
<tr><td>Xem mức dùng tài nguyên</td><td><code>kubectl top pod -A --sort-by=cpu</code>; <code>kubectl top node</code></td><td>Cần metrics-server (xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>)</td></tr>
</tbody>
</table>
<p>Một nhóm đề khác là "ghi kết quả ra tệp": đề cho đường dẫn, bạn chuyển hướng (<code>&gt;</code>) đầu ra của <code>get</code>. Ba cờ đáng thuộc: <code>-o jsonpath='…'</code> (lấy đúng một trường), <code>-o custom-columns=…</code> (tự chọn cột) và <code>--sort-by=…</code> (sắp xếp):</p>
<pre><code class="language-bash">kubectl get pods -A --sort-by=.metadata.creationTimestamp &gt; /tmp/pods.txt
kubectl get nodes -o jsonpath='{.items[*].metadata.name}' &gt; /tmp/nodes.txt
kubectl get pods -A -o custom-columns=NS:.metadata.namespace,NAME:.metadata.name,NODE:.spec.nodeName &gt; /tmp/pod-node.txt
kubectl top pod -A --sort-by=cpu &gt; /tmp/top.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh nào cũng không in gì ra màn hình (đầu ra đã vào tệp); <code>cat /tmp/nodes.txt</code> là tên các node trên một dòng cách nhau dấu cách; <code>/tmp/pod-node.txt</code> có dòng tiêu đề <code>NS NAME NODE</code>. Lệnh <code>top</code> báo lỗi "Metrics API not available" nếu chưa cài metrics-server. <strong>Đạt khi:</strong> bốn tệp tồn tại, không tệp nào rỗng (trừ <code>top.txt</code> khi chưa có metrics-server) và bạn mở được từng tệp bằng <code>cat</code>.</p></div>

<h3>Sửa tối thiểu: chỉ đổi đúng chỗ đề đòi</h3>
<p>Giả sử đề bảo "Deployment chạy trên node có nhãn <code>disk=ssd</code> và xin 100m CPU, 64Mi bộ nhớ". Bạn không gõ lại cả tệp: mở tệp đã sinh bằng vim, thêm đúng hai khối. Mô phỏng nhỏ dưới đây đọc hai tệp YAML (bản sinh ra và bản đã sửa tay) rồi liệt kê đúng những trường đã đổi — để bạn thấy "sửa tối thiểu" là bao nhiêu:</p>
<div class="out">Đọc lại: Deployment/web
Khác biệt so với YAML kubectl sinh ra (đường dẫn trường):
  spec.template.spec.containers[0].resources: {} -&gt; (đã bỏ)
  status: {} -&gt; (đã bỏ)
  spec.template.spec.nodeSelector.disk: (chưa có) -&gt; "ssd"
  spec.template.spec.containers[0].resources.requests.cpu: (chưa có) -&gt; "100m"
  spec.template.spec.containers[0].resources.requests.memory: (chưa có) -&gt; "64Mi"</div>
<p>Chỉ năm dòng khác biệt (<code>resources: {}</code> và <code>status: {}</code> bị bỏ, ba trường thật được thêm). Đó là toàn bộ công sức "viết YAML" bạn cần trong phòng thi. Lưu ý YAML dùng <strong>dấu cách, không dùng tab</strong>; cấu hình vim một lần bằng <code>~/.vimrc</code> với dòng <code>set expandtab tabstop=2 shiftwidth=2</code> để phím Tab tự ra hai dấu cách.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt tên đối tượng làm selector lệch.</strong> Vì vậy cách chính là <code>kubectl expose deployment web --port=80</code>, lấy selector thẳng từ Deployment. Còn <code>kubectl create service clusterip TÊN</code> sinh <code>selector: app: TÊN</code> theo tên Service. Nếu đề bảo Service tên <code>web-svc</code> cho Deployment <code>web</code>, selector sinh ra là <code>app: web-svc</code> — không khớp nhãn Pod <code>app: web</code>, Service chạy nhưng không có endpoint. Cách tránh: sau khi sinh, sửa dòng <code>selector</code> cho khớp nhãn thật của Pod, rồi kiểm bằng <code>kubectl get endpoints</code>. Mục "Tác vụ kiểu đề thi" bên dưới có bộ chấm mô phỏng bắt đúng lỗi này.</p></div>

<h3>Alias, completion và biến tắt: gõ ít hơn mà không đổi nghĩa</h3>
<p>Alias (bí danh) là cách đặt tên ngắn cho lệnh dài; completion (tự hoàn thành) là nhấn Tab để shell gợi ý tên lệnh và tên đối tượng. Khối dưới là cấu hình tối thiểu cho kubectl, đặt vào <code>~/.bashrc</code> của máy luyện:</p>
<pre><code class="language-bash"># Khối dán vào ~/.bashrc trên máy luyện (và gõ lại trong 1 phút ở đầu buổi thi nếu môi trường chưa có)
source &lt;(kubectl completion bash)
alias k=kubectl
complete -o default -F __start_kubectl k
export do="--dry-run=client -o yaml"
export now="--force --grace-period=0"</code></pre>
<p>Chương trình <code>05-alias.mjs</code> nạp chính tệp này trong một bash con và hỏi lại shell xem bí danh có hiệu lực không (kubectl sinh mã completion thật, không nối cụm):</p>
<div class="out">$ complete -p k
complete -o default -F __start_kubectl k

$ type -t k
alias

$ echo "$do"
--dry-run=client -o yaml

$ echo kubectl create deployment web --image=nginx:1.27 $do
kubectl create deployment web --image=nginx:1.27 --dry-run=client -o yaml

kubectl completion bash sinh ra 441 dòng mã bash; có hàm __start_kubectl: true</div>
<p>Hai thứ cần nhớ: <code>complete -o default -F __start_kubectl k</code> làm Tab hoạt động với bí danh <code>k</code> (không có dòng này, <code>k get po[Tab]</code> không gợi ý gì). Và biến <code>$do</code> chỉ là chuỗi được shell thay vào: <code>kubectl create deployment web --image=nginx:1.27 $do</code> mở thành đúng lệnh có <code>--dry-run=client -o yaml</code>. Số dòng mã completion (441) là đo trên máy soạn; bản kubectl của bạn có thể khác. Trang hướng dẫn chính thức ghi các host trong phòng thi đã có <code>kubectl</code> kèm bí danh <code>k</code> và completion cho Bash; còn biến <code>$do</code> thì bạn tự gõ, và mỗi host là một shell mới, nên hãy tập gõ lại nó trong vài giây.</p>
<p><strong>Dùng macOS/zsh?</strong> Hai dòng <code>source &lt;(kubectl completion bash)</code> và <code>complete -F __start_kubectl</code> ở trên sẽ lỗi trong zsh (zsh không có lệnh <code>complete</code> kiểu bash). Dán ba dòng này vào <code>~/.zshrc</code> thay thế:</p>
<pre><code class="language-bash">source &lt;(kubectl completion zsh)
alias k=kubectl
compdef k=kubectl</code></pre>
<p>Nếu <code>compdef</code> báo "command not found", thêm <code>autoload -Uz compinit &amp;&amp; compinit</code> lên trước ba dòng. Thêm một khác biệt: zsh không tự tách chuỗi khi bạn viết <code>$do</code> (bash thì tách), nên trong zsh hãy viết <code>&#36;{=do}</code> (hoặc chạy <code>setopt SH_WORD_SPLIT</code>). <strong>Phòng thi dùng bash</strong> (kiểm bằng <code>echo $SHELL</code> ngay khi vào), nên luyện bằng khối bash ở trên; khối zsh chỉ để máy Mac của bạn không lỗi khi luyện. Phần chạy thật ở trên (<code>05-alias.mjs</code>) kiểm bản bash, không kiểm bản zsh.</p>
<div class="callout warn"><p>Alias làm lệnh ngắn hơn nhưng làm thói quen mỏng hơn: ở máy khách hàng không có alias của bạn. Luyện cả hai: gõ đầy đủ khi viết runbook (sổ tay vận hành), dùng <code>k</code> khi cần chạy nhanh.</p></div>

<h3>Luôn đổi đúng context ở mỗi câu</h3>
<div class="callout warn"><p><strong>Trong kỳ thi hiện nay thì làm thế nào.</strong> Trang chính thức <a href="https://docs.linuxfoundation.org/tc-docs/certification/tips-cka-and-ckad" target="_blank" rel="noopener">Important Instructions: CKA and CKAD</a> (đọc 22/12/2026) ghi: đầu mỗi tác vụ có một ô cho lệnh <code>ssh</code> vào host chỉ định; <code>kubectl</code> (kèm bí danh <code>k</code> và completion cho Bash) được cài <em>trên các host đó</em>; máy gốc (hostname <code>base</code>) không có các công cụ này; không ssh lồng từ host này sang host kia, nên xong mỗi tác vụ phải <code>exit</code> về <code>base</code>. Vì vậy "đúng cụm trước" nay chủ yếu là "đúng lệnh <code>ssh</code> trước". Phần đổi context dưới đây vẫn đáng luyện: ở công ty bạn làm việc với nhiều cụm bằng cách đó, và dùng nó khi đề yêu cầu.</p></div>
<p>Kubeconfig (tệp cấu hình client, thường <code>~/.kube/config</code>) gồm ba danh sách: cluster (địa chỉ cụm), user (thông tin đăng nhập) và context (bộ ba "cụm + người dùng + namespace mặc định"). <code>kubectl</code> luôn chạy trên <strong>context hiện tại</strong>. Hình dung: toà nhà có nhiều quầy lễ tân; context là tấm biển ghi bạn đang đứng trước quầy nào. Quên đổi biển nghĩa là bạn ra lệnh nhầm toà.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc đề: tìm tên context/cụm</div><div class="lz-nsub">Mỗi tác vụ chỉ rõ host hoặc cụm cần dùng — chép nguyên dòng <code>ssh</code> (hoặc dòng đổi context) của đề.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl config use-context …</code></div><div class="lz-nsub">Đổi biển. Lệnh chỉ sửa trường <code>current-context</code> trong kubeconfig.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl config current-context</code></div><div class="lz-nsub">Kiểm lại bằng mắt. Một giây rẻ hơn một câu 0 điểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Làm việc; ghi namespace bằng <code>-n</code></div><div class="lz-nsub">Hoặc đặt mặc định bằng <code>set-context --current --namespace=…</code>.</div></div></div>
</div>
<p>Chương trình <code>01-context.mjs</code> dựng một kubeconfig mẫu có hai cụm (địa chỉ là cổng đóng <code>127.0.0.1</code>, không lệnh nào nối tới) và chạy các lệnh <code>kubectl config</code> THẬT:</p>
<div class="out">--- câu 1: "dùng context ctx-prod" ---
$ kubectl config use-context ctx-prod
Switched to context "ctx-prod".
$ kubectl config current-context
ctx-prod
$ kubectl config view --minify -o jsonpath={.clusters[0].name}/{.contexts[0].context.namespace}
prod/lab

--- câu 2: "dùng context ctx-dev" ---
$ kubectl config use-context ctx-dev
Switched to context "ctx-dev".
$ kubectl config current-context
ctx-dev
$ kubectl config get-contexts
CURRENT   NAME       CLUSTER   AUTHINFO     NAMESPACE
*         ctx-dev    dev       admin-dev    
          ctx-prod   prod      admin-prod   lab

--- không đổi context chung: chỉ định cho MỘT lệnh ---
$ kubectl --context=ctx-prod config view --minify -o jsonpath={.clusters[0].name}
prod
$ kubectl config current-context
ctx-dev

--- đặt namespace mặc định cho context hiện tại ---
$ kubectl config set-context --current --namespace=kube-system
Context "ctx-dev" modified.
$ kubectl config view --minify -o jsonpath={.contexts[0].context.namespace}
kube-system</div>
<p>Hai điều đáng nhìn kỹ. Một: <code>use-context</code> đổi <em>mọi</em> lệnh sau đó, còn cờ <code>--context=ctx-prod</code> chỉ đổi cho <em>một</em> lệnh (dòng <code>current-context</code> sau đó vẫn là <code>ctx-dev</code>). Hai: namespace mặc định gắn với context — <code>set-context --current --namespace=…</code> sửa context hiện tại. Phần mô phỏng cuối chương trình cho thấy hậu quả khi quên:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc: mọi lệnh kubectl chạy trên context hiện tại của kubeconfig (https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/) ; bỏ qua: cụm thật, quyền.
  câu 1: đề đòi ctx-prod, lệnh chạy trên ctx-prod -&gt; đúng cụm
  câu 2: đề đòi ctx-dev, lệnh chạy trên ctx-dev -&gt; đúng cụm
  câu 3: đề đòi ctx-prod, lệnh chạy trên ctx-dev -&gt; SAI CỤM (0 điểm, và có thể phá cụm khác)
  câu 4: đề đòi ctx-dev, lệnh chạy trên ctx-dev -&gt; đúng cụm</div>
<p>Đây là mô phỏng thuần tính toán (quy tắc: kubectl chạy trên context hiện tại — tài liệu "Configure Access to Multiple Clusters"), bỏ qua cụm thật và quyền. Nó dạy một thói quen: <strong>câu nào cũng bắt đầu bằng đổi context, kể cả khi bạn nghĩ nó đang đúng</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm context nhưng quên namespace.</strong> Context đúng nhưng đối tượng nằm sai namespace (<code>default</code> thay vì <code>lab</code>) vẫn là 0 điểm. Thói quen: viết <code>-n TÊN</code> trong từng lệnh tạo/xem, hoặc đặt mặc định cho context rồi nhớ đặt lại ở câu sau.</p></div>
<div class="callout ok"><p><strong>Chuyện thật cùng họ với lỗi này — ở cuongthai.com:</strong> ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (phải dọn tay 98 tệp) và một lượt chạy tự động gửi email thật ra ngoài. Đó chính là "chạy nhầm môi trường". Cách sửa của cuongthai.com là "hộp cát" bắt buộc khi không phải production; trên cụm, tương đương là context rõ ràng, tên namespace rõ ràng, và (ở công ty) quyền cluster-admin chỉ vài người.</p></div>

<h3>Tra tài liệu nhanh</h3>
<p>Theo trang "Resources Allowed" của Linux Foundation (đọc 11/12/2026), thí sinh CKA được dùng tài liệu <code>kubernetes.io</code>, blog Kubernetes và tài liệu Helm, riêng CKA còn có tài liệu Gateway API; được tìm kiếm trong trang kubernetes.io nhưng không được mở kết quả tìm kiếm ngoài; truy cập qua trình duyệt trong chính máy thi. Các quy tắc này đổi theo thời gian — <strong>đọc lại đúng trang đó trước ngày thi</strong>. Ba thao tác tra nhanh:</p>
<ul>
<li><strong>Trong terminal trước, trình duyệt sau:</strong> <code>kubectl create deployment -h</code> in ví dụ có sẵn; <code>kubectl explain pod.spec.containers.resources</code> in tên trường. Cả hai không tốn thao tác chuyển cửa sổ.</li>
<li><strong>Trang kubernetes.io:</strong> gõ từ khoá ngắn vào ô tìm (ví dụ "taint toleration", "kubeadm upgrade"); mỗi trang tác vụ thường có khối lệnh chép được.</li>
<li><strong>Chuẩn bị:</strong> lúc ôn, ghi tên trang tương ứng với từng việc (nâng cấp, etcd, drain…). Bảng dưới là điểm khởi đầu — hãy tự lập danh sách của riêng bạn theo cùng khuôn (trình duyệt trong phòng thi có thể không mang theo bookmark của bạn, nên thứ cần nhớ là <em>tên trang để gõ vào ô tìm</em>).</li>
</ul>
<table>
<thead><tr><th>Việc cần làm</th><th>Trang nên bookmark (hoặc từ khoá tìm)</th><th>Bài của khoá</th></tr></thead>
<tbody>
<tr><td>Nâng cấp cụm</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">Upgrading kubeadm clusters</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a></td></tr>
<tr><td>Snapshot / khôi phục etcd</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">Operating etcd clusters for Kubernetes</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> · <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a></td></tr>
<tr><td>Drain node</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a></td></tr>
<tr><td>Taint / toleration</td><td><a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">Taints and Tolerations</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a></td></tr>
<tr><td>Chứng chỉ hết hạn</td><td><a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">Certificate Management with kubeadm</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a></td></tr>
<tr><td>NetworkPolicy</td><td>từ khoá tìm: "network policies"</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a></td></tr>
<tr><td>Gateway API</td><td>từ khoá tìm: "gateway api" (tài liệu Gateway API được phép riêng cho CKA)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a></td></tr>
<tr><td>StorageClass / PV</td><td><a href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">Storage Classes</a></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
</tbody>
</table>
<p>Mục đích không phải học thuộc cú pháp mà biết <em>trang nào chứa câu trả lời trong 30 giây</em>. Bài của khoá ở cột phải là nơi bạn đã làm việc đó; mở lại trước khi thi.</p>

<h3>Việc cần làm khi vào phòng thi</h3>
<p>Phần này nói về thao tác, không phải kiến thức, nhưng hay làm mất điểm nhất ở các câu kubeadm, etcd và node. Những câu đó thường bảo bạn vào một node khác bằng SSH (đăng nhập từ xa), làm việc ở đó, rồi quay về. Điểm mấu chốt: <strong>bạn phải thoát ra sau khi làm xong</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t"><code>ssh node01</code></span><span class="lz-d">Vào đúng node đề nêu. Dấu nhắc đổi sang tên node.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t"><code>sudo -i</code></span><span class="lz-d">Lên root nếu đề cần (kubeadm, systemctl, etcd). Dấu nhắc thành <code>#</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Làm việc trên node</span><span class="lz-d">Làm mọi việc ở đây, kể cả <code>kubectl</code>: máy gốc không có <code>kubectl</code>. Công cụ và kubeconfig đã sẵn trên host chỉ định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t"><code>exit</code> hai lần</span><span class="lz-d">Lần một thoát root, lần hai thoát SSH về máy gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t"><code>hostname</code></span><span class="lz-d">Xác nhận bạn đã về máy gốc rồi mới sang câu tiếp.</span></div>
</div>
<pre><code class="language-bash">ssh node01      # vào node theo đề
sudo -i         # lên root nếu cần
# ... làm việc trên node ...
exit            # thoát root
exit            # thoát SSH, về máy gốc
hostname        # phải là tên máy gốc, không phải node01</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên thoát SSH.</strong> Bạn xong câu etcd trên một host, quên <code>exit</code>, rồi làm câu sau: lệnh <code>ssh</code> mới bị lỗi (không hỗ trợ ssh từ host này sang host kia), hoặc tệ hơn, bạn gõ luôn <code>kubectl apply</code> và nó rơi vào <em>cụm của câu trước</em>. Đây là biến thể của lỗi "chạy nhầm môi trường". Cách tránh: coi <code>exit</code> là bước cuối bắt buộc của câu đó, và nhìn dấu nhắc (hoặc gõ <code>hostname</code>) trước lệnh đầu tiên của câu tiếp theo.</p></div>
<p>Vài thao tác khác nên tập sẵn trước ngày thi (tôi không xác nhận được từ trang chính thức mọi chi tiết của terminal trong phòng thi, nên hãy thử tất cả trong bộ mô phỏng):</p>
<ul>
<li><strong>Sao chép/dán:</strong> trong terminal Linux, <code>Ctrl+C</code> là <em>ngắt lệnh đang chạy</em>, không phải sao chép. Dùng <code>Ctrl+Shift+C</code> để chép và <code>Ctrl+Shift+V</code> để dán (nhiều terminal Linux cũng nhận <code>Ctrl+Insert</code>/<code>Shift+Insert</code>). Dán một lệnh dài từ trang tài liệu vào <code>vim</code> mà thụt lề bị lệch thành bậc thang: gõ <code>:set paste</code> trước khi dán.</li>
<li><strong>tmux (nếu máy thi có):</strong> chia một cửa sổ thành nhiều ngăn, ví dụ ngăn trái chạy lệnh, ngăn phải <code>watch kubectl get pods</code>. Phím cơ bản: <code>Ctrl+b %</code> chia dọc, <code>Ctrl+b "</code> chia ngang, <code>Ctrl+b o</code> chuyển ngăn. Nếu chưa có, đừng mất giờ cài; tập không cần nó.</li>
<li><strong>vim:</strong> đã có cấu hình ở mục "Sửa tối thiểu" (<code>expandtab</code>, <code>tabstop=2</code>).</li>
<li><strong><code>kubectl explain --recursive</code>:</strong> <code>kubectl explain pod.spec --recursive | less</code> in toàn bộ cây trường; lọc tên cần tìm bằng <code>| grep -i -A3 toleration</code>. Nhanh hơn lật trang tài liệu.</li>
<li><strong><code>kubectl api-resources</code>:</strong> liệt kê mọi loại tài nguyên, tên viết tắt (<code>po</code>, <code>svc</code>, <code>pvc</code>…), thuộc namespace hay không (<code>--namespaced=false</code> chỉ lấy loại toàn cụm) và nhóm API. Hữu ích khi đề nhắc một loại bạn chưa từng gõ tên.</li>
</ul>

<h3>Chia giờ và bỏ qua câu khó</h3>
<p>Câu hỏi hay gặp: "nên cố tới cùng một câu khó hay bỏ?". Thử mô hình: một đề <strong>giả định</strong> 14 tác vụ (tự đặt trong <code>de-luyen.yaml</code> — không phải cấu trúc đề thật, vì số câu và điểm từng câu của đề thật không được nêu ở đây), 120 phút, ba tác vụ dễ kẹt. Chiến lược A: làm tuần tự, cố tới khi xong. Chiến lược B: quá 8 phút chưa xong thì đánh dấu, bỏ qua, quay lại sau cùng.</p>
<div class="out">MÔ PHỎNG (không phải kỳ thi thật) — đề giả định 14 tác vụ, tổng 100 điểm, ngân sách 120 phút; chỉ mô hình thời gian, bỏ qua mọi chi tiết kỹ thuật.
Tổng phút nếu mọi tác vụ trơn tru: 110

Chiến lược A: làm tuần tự, cố tới khi xong
  tác vụ 10: cần 11 phút, còn 9 -&gt; hết giờ giữa chừng, 0 điểm
  =&gt; dùng 120/120 phút, được 63/100 điểm

Chiến lược B: bỏ qua khi quá trần, quay lại sau
  lượt 1: tác vụ 2 quá 8 phút -&gt; đánh dấu, bỏ qua
  lượt 1: tác vụ 6 quá 8 phút -&gt; đánh dấu, bỏ qua
  lượt 1: tác vụ 12 quá 8 phút -&gt; đánh dấu, bỏ qua
  lượt 2: quay lại tác vụ 2, xong sau 12 phút
  lượt 2: tác vụ 6 cần 14, còn 10 -&gt; bỏ hẳn
  lượt 2: tác vụ 12 cần 15, còn 10 -&gt; bỏ hẳn
  =&gt; dùng 110/120 phút, được 82/100 điểm</div>
<p>Kết quả trong mô hình: A hết giờ giữa tác vụ 10 và được 63 điểm; B dùng 110 phút và được 82 điểm. Đây là <strong>phép tính với giả định nêu rõ</strong> (tác vụ kẹt tốn 30+ phút nếu cố, chỉ 12–15 phút khi quay lại với đầu óc mới) — hãy sửa số trong <code>de-luyen.yaml</code> theo trải nghiệm thật của bạn và chạy lại. <strong>Đừng dùng 63/82 làm tiêu chuẩn của bạn</strong> — đó chỉ là số của mô hình giả định; hãy đo thời gian thật của chính bạn trong bộ mô phỏng. Bài học định tính vững hơn con số: mỗi phút bỏ vào tác vụ kẹt là phút lấy đi từ tác vụ chắc điểm.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lượt 1 — quét nhanh</span><span class="lz-v">Làm mọi tác vụ chắc tay; thấy sa lầy quá trần thời gian bạn tự đặt thì ghi số câu vào giấy nháp rồi đi tiếp.</span></div>
<div class="lz-layer"><span class="lz-k">Lượt 2 — quay lại</span><span class="lz-v">Chọn câu có điểm/phút cao nhất trong số đã bỏ; đọc lại đề từ đầu, đừng tiếp tục từ chỗ cũ.</span></div>
<div class="lz-layer"><span class="lz-k">Lượt 3 — rà soát</span><span class="lz-v">Chạy lại lệnh kiểm của từng câu đã làm (đúng context? đúng namespace?) trong những phút cuối.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh" không có nghĩa là đúng.</strong> <code>kubectl apply</code> báo <code>created</code> chỉ nghĩa là cụm nhận manifest. Giống ngày 18/08/2026 ở cuongthai.com: build xanh, đẩy xanh, tráo xanh nhưng backend khởi động lại vô tận và API chết 502 khoảng bảy phút — "build xanh không có nghĩa là ảnh chạy được". Sau mỗi tác vụ hãy chạy một lệnh kiểm kết quả thật (<code>get</code>, <code>describe</code>, <code>get endpoints</code>).</p></div>

<h3>Môi trường thi thử chính thức đi kèm</h3>
<p>Theo trang FAQ của Linux Foundation (đọc 11/12/2026): đăng ký thi có kèm bộ mô phỏng (simulator) do Killer.sh cung cấp, mỗi lượt đăng ký được hai lần chạy mô phỏng, mỗi lần có 36 giờ truy cập kể từ lúc kích hoạt; bản đăng ký "CKA-SINGLE" thì không kèm. Bộ mô phỏng này theo tài liệu ra mắt là bộ câu hỏi cố định cho mọi người và có chấm điểm. Điều nên làm: <strong>để dành hai lần đó</strong> — chạy lần đầu sớm để biết chỗ yếu, lần hai sát ngày thi để tập chia giờ; đừng "đốt" lần nào trước khi bạn làm được các tác vụ riêng lẻ. Điều kiện hiện hành (số lần, thời lượng, có kèm hay không) có thể đổi: <strong>đọc lại FAQ ngày bạn đăng ký</strong>.</p>

<h3>Chạy thử từng bước</h3>
<p>Phần A — trên máy bạn (Node 22+, đã có <code>kubectl</code> client; không cần cụm). Làm trong thư mục mới, chép các tệp <code>.mjs</code>/<code>.yaml</code> của bài vào đó:</p>
<p>Trước hết đặt một kubeconfig <em>rỗng</em> cho terminal này, để mọi lệnh <code>kubectl</code> trong phần A không thể chạm cụm thật (hoặc cụm công ty) mà bạn đang dùng — chính bài này dạy "đừng chạy nhầm cụm", nên đừng bỏ bước này. Các chương trình tự đặt <code>KUBECONFIG</code> cho tiến trình con của chúng, nhưng dòng <code>export</code> bảo vệ cả những lệnh bạn gõ tay:</p>
<pre><code class="language-bash">touch kube-trong                      # tệp kubeconfig rỗng
export KUBECONFIG=$PWD/kube-trong     # chỉ có hiệu lực trong terminal này
npm install js-yaml@4
node 01-context.mjs
node 02-sinh-yaml.mjs
node 03-chia-gio.mjs
node 04-tac-vu-de-thi.mjs
node 05-alias.mjs
node 06-sua-toi-thieu.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn đã chạy các chương trình này nhưng không phải máy của bạn) — trên máy bạn, cần thấy:</strong> mỗi chương trình in output giống phần trình bày ở trên, trừ vài số đo (số dòng completion, phiên bản kubectl). <strong>Đạt khi:</strong> 04 in "Điểm: 6/6" rồi "Điểm: 5/6", và 03 in hai dòng "=> dùng … phút, được …/100 điểm".</p></div>
<p>Phần B — trên cụm kind của bạn (loại lệnh gõ tay, tập thói quen thi): mở một terminal <strong>mới</strong> (hoặc chạy <code>unset KUBECONFIG</code> để bỏ kubeconfig rỗng của phần A, nếu không <code>kubectl</code> sẽ không thấy kind), rồi đặt một hẹn giờ 5 phút cho mỗi lần.</p>
<pre><code class="language-bash">kubectl config get-contexts
kubectl config use-context kind-labflow
kubectl create namespace thi-b
kubectl -n thi-b create deployment web --image=nginx:1.27 --replicas=3
kubectl -n thi-b get deployment web
kubectl -n thi-b get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get-contexts</code> liệt kê context <code>kind-labflow</code> (nếu bạn dựng cụm đúng như bài 0.1 và đặt tên đó); <code>create namespace</code> báo đã tạo; Deployment hiện cột READY tiến dần tới <code>3/3</code>; <code>get pods -o wide</code> liệt kê 3 Pod trạng thái <code>Running</code> trên các node worker. <strong>Đạt khi:</strong> cả sáu lệnh xong dưới 5 phút và <code>get deployment web</code> báo <code>3/3</code>.</p></div>

<h3>Tác vụ kiểu đề thi (bài tập luyện, không phải đề thật)</h3>
<p><strong>Đề (gợi ý 12 phút):</strong> trên context <code>ctx-prod</code> tạo namespace <code>thi-b</code>; trong đó: Deployment <code>web</code> ảnh <code>nginx:1.27</code> 3 bản sao; Service ClusterIP <code>web</code> cổng 80 chọn đúng Pod của Deployment; CronJob <code>don-dep</code> chạy mỗi 5 phút lệnh <code>date</code> bằng <code>busybox:1.36</code>; ResourceQuota <code>han-muc</code> giới hạn 10 Pod. Đây là bài tập tự soạn để luyện, không phải đề bị lộ.</p>
<p><strong>Lời giải từng lệnh (phần sinh YAML của Deployment, CronJob, Quota đã chạy thật; <code>expose</code> cần Deployment đã có trên cụm nên chưa chạy được ở máy soạn):</strong></p>
<pre><code class="language-bash">kubectl config use-context ctx-prod
kubectl create namespace thi-b
kubectl create deployment web -n thi-b --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml &gt; web.yaml
kubectl create cronjob don-dep -n thi-b --image=busybox:1.36 --schedule="*/5 * * * *" --dry-run=client -o yaml -- date &gt; cj.yaml
kubectl create quota han-muc -n thi-b --hard=pods=10
kubectl apply -f web.yaml -f cj.yaml
kubectl expose deployment web -n thi-b --port=80
kubectl -n thi-b get deploy,svc,cronjob,quota</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get deploy,svc,cronjob,quota</code> liệt kê Deployment <code>web</code> READY <code>3/3</code>, Service <code>web</code> loại ClusterIP cổng 80, CronJob <code>don-dep</code> lịch <code>*/5 * * * *</code>, ResourceQuota <code>han-muc</code>. Nếu bạn dựng cụm kind theo tên khác, thay <code>ctx-prod</code> bằng context của bạn. <strong>Đạt khi:</strong> <code>kubectl -n thi-b get endpoints web</code> có địa chỉ Pod (không để trống).</p></div>
<p>Phần sinh YAML của lời giải đã chạy thật ở máy soạn, riêng Service thì chương trình dùng bản sinh bằng <code>create service clusterip web</code> (tên Service trùng tên Deployment nên selector <code>app: web</code> giống hệt cái <code>expose</code> sẽ tạo). Chương trình <code>04-tac-vu-de-thi.mjs</code> gộp các đối tượng vào <code>sinh/loi-giai.yaml</code>, đọc lại bằng js-yaml và chấm bằng bộ chấm MÔ PHỎNG — chỉ so trường trong YAML, bỏ qua trạng thái Pod thật:</p>
<div class="out">Đọc lại bằng js-yaml: Namespace/thi-b , Deployment/web , Service/web , CronJob/don-dep , ResourceQuota/han-muc
namespace trong metadata: Namespace=(không) , Deployment=thi-b , Service=thi-b , CronJob=thi-b , ResourceQuota=thi-b
…
Bài làm 1 (Service tên web, đúng như lời giải):
  [x] Deployment web, 3 replicas, nginx:1.27
  [x] Service ClusterIP web cổng 80
  [x] selector của Service khớp nhãn Pod của Deployment
  [x] CronJob lịch */5, busybox:1.36, lệnh date
  [x] ResourceQuota pods = 10
  [x] mọi đối tượng đúng namespace thi-b
  Điểm: 6/6

Bài làm 2 (đặt tên Service là web-svc, selector sinh theo tên Service = app: web-svc):
  [x] Deployment web, 3 replicas, nginx:1.27
  [x] Service ClusterIP web cổng 80
  [ ] selector của Service khớp nhãn Pod của Deployment
  [x] CronJob lịch */5, busybox:1.36, lệnh date
  [x] ResourceQuota pods = 10
  [x] mọi đối tượng đúng namespace thi-b
  Điểm: 5/6</div>
<p>Bài làm 2 (Service tên <code>web-svc</code> mà không sửa selector) mất đúng một ý: selector lệch nhãn Pod. Đây là loại lỗi bộ chấm thật cũng bắt — nên bước "kiểm endpoints" đáng giá hơn bạn nghĩ.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án khách hàng tự host cụm (ngân hàng, viễn thông — nói định tính), không ai gõ YAML từ đầu cho thay đổi gấp, nhưng cũng không ai <code>kubectl edit</code> trực tiếp trên production. Thực tế: cấu hình kubeadm và manifest nằm trong Git; thay đổi lên control plane đi qua change request (phiếu xin thay đổi); nâng cấp theo lịch (mỗi bản minor được vá khoảng một năm); sao lưu etcd tự động ra ngoài cụm và diễn tập khôi phục định kỳ; có cảnh báo chứng chỉ sắp hết hạn; runbook cho node NotReady; quyền cluster-admin chỉ vài người, có lối vào khẩn cấp được ghi lại. Kỹ thuật thi vẫn dùng: người trực sự cố sinh nhanh một manifest thử bằng <code>--dry-run=client -o yaml</code> rồi đưa vào Git, và <strong>luôn đọc tên context trước khi gõ lệnh phá</strong> (nhiều đội đặt dấu nhắc shell hiện tên context, và tô đỏ cụm production). Với cụm managed (EKS, GKE, AKS) thì control plane do nhà cung cấp lo, nhưng kubeconfig nhiều cụm và rủi ro chạy nhầm cụm vẫn nguyên.</p>
<p><strong>Intern DevOps tuần đầu gặp cái này thế nào?</strong> Bạn thường được cấp quyền hẹp trên một namespace của cụm dev. Việc đầu tiên đáng làm: <code>kubectl config get-contexts</code> để biết mình đang có những cụm nào, và chạy <code>kubectl config current-context</code> trước mỗi lệnh ghi. Bạn sẽ được đánh giá bởi sự cẩn thận ấy hơn là tốc độ gõ.</p>
<div class="callout ok"><p><strong>Với cuongthai.com thì sao?</strong> cuongthai.com là một VPS với Docker Compose và script <code>deploy-nha.sh</code> — không có cụm, không có kubeconfig, không có context. "Chạy nhầm môi trường" ở đó là chạy nhầm tệp <code>.env</code> hoặc chạy script ở máy sai (bài học ngày 10/10/2026 ở trên). Kỹ thuật thi này chỉ đáng đầu tư khi bạn thật sự sẽ vận hành cụm hoặc thi CKA; nếu mục tiêu trước mắt chỉ là Intern DevOps, hãy dùng bài này như bài tập về kỷ luật thao tác: kiểm môi trường trước, kiểm kết quả sau.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<table>
<thead><tr><th>Cấp độ</th><th>Câu hỏi</th><th>Trả lời mẫu ngắn</th><th>Đào sâu "vì sao"</th><th>Lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td>Intern/fresher</td><td><code>--dry-run=client -o yaml</code> để làm gì?</td><td>Dựng đối tượng ở phía client và in YAML mà không gửi lên cụm; dùng để sinh khung manifest rồi sửa.</td><td>"Khác <code>--dry-run=server</code> thế nào?" — server gửi lên apiserver để kiểm hợp lệ/admission nhưng không lưu (theo tài liệu kubectl).</td><td>Tưởng dry-run đã kiểm được mọi lỗi; thực ra client chỉ kiểm cú pháp cục bộ.</td></tr>
<tr><td>Fresher</td><td>Làm sao biết kubectl đang nói chuyện với cụm nào?</td><td><code>kubectl config current-context</code> và <code>get-contexts</code>; đổi bằng <code>use-context</code>.</td><td>"Khác <code>--context</code> chỗ nào?" — cờ chỉ áp một lệnh, <code>use-context</code> đổi mọi lệnh sau.</td><td>Quên rằng namespace cũng gắn với context.</td></tr>
<tr><td>1–2 năm</td><td>Bạn dùng gì để không chạy nhầm lệnh lên production?</td><td>Hiện tên context trên dấu nhắc, quyền tách theo môi trường, thay đổi qua Git/change request, bước kiểm trước khi ghi.</td><td>"Vì sao không dựa vào trí nhớ?" — lỗi nhầm là lỗi con người xảy ra khi mệt/gấp, nên cần rào cản có hệ thống.</td><td>Trả lời "tôi cẩn thận" mà không có cơ chế.</td></tr>
<tr><td>3+ năm</td><td>Bạn huấn luyện đội 5 người luyện CKA như thế nào?</td><td>Lab bám phiên bản đề, tác vụ có giờ, diễn tập sự cố thật, dùng đủ hai lần mô phỏng chính thức, rút kinh nghiệm sau mỗi lần.</td><td>"Chứng chỉ có thay được kinh nghiệm?" — không; nó chứng minh nền tảng, kinh nghiệm thật đến từ vận hành và diễn tập.</td><td>Luyện thuộc YAML mà không luyện kiểm kết quả và chia giờ.</td></tr>
</tbody>
</table>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép tệp <code>bashrc-thi.sh</code> vào <code>~/.bashrc</code> (nếu dùng zsh/macOS thì dán ba dòng zsh ở mục alias vào <code>~/.zshrc</code>), mở shell mới và kiểm <code>type k</code>.</li>
<li>Chạy <code>node 01-context.mjs</code> và <code>node 02-sinh-yaml.mjs</code>; so output với bài.</li>
<li>Sửa <code>de-luyen.yaml</code>: đổi <code>tran_phut_mot_lan</code> từ 8 thành 15, chạy lại <code>03-chia-gio.mjs</code>, ghi lại điểm chiến lược B và giải thích vì sao đổi.</li>
<li>Trên cụm kind: làm lời giải tác vụ <code>thi-b</code> với hẹn giờ 12 phút; sau đó cố ý đặt tên Service là <code>web-svc</code>, chạy <code>get endpoints web-svc</code>, rồi sửa selector.</li>
</ol><p><strong>Đạt khi:</strong> <code>type k</code> báo <code>k is aliased to kubectl</code> (hoặc tương đương), chương trình 03 in điểm mới sau khi bạn đổi trần, và <code>get endpoints</code> của Service đúng selector có địa chỉ Pod.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">imperative (mệnh lệnh)</span><span class="v">Ra lệnh tạo đối tượng bằng một dòng kubectl thay vì viết tệp YAML.</span></div>
<div class="kv"><span class="k">declarative (khai báo)</span><span class="v">Viết trạng thái mong muốn trong YAML rồi <code>apply</code>.</span></div>
<div class="kv"><span class="k">dry-run (chạy thử khô)</span><span class="v">Dựng đối tượng nhưng không lưu lên cụm; <code>client</code> làm ở máy bạn.</span></div>
<div class="kv"><span class="k">context (ngữ cảnh kubectl)</span><span class="v">Bộ ba cụm + người dùng + namespace mặc định trong kubeconfig.</span></div>
<div class="kv"><span class="k">kubeconfig (tệp cấu hình client)</span><span class="v">Tệp liệt kê cluster, user, context; mặc định <code>~/.kube/config</code>.</span></div>
<div class="kv"><span class="k">alias (bí danh)</span><span class="v">Tên ngắn cho một lệnh dài trong shell, ví dụ <code>k</code> cho <code>kubectl</code>.</span></div>
<div class="kv"><span class="k">completion (tự hoàn thành)</span><span class="v">Nhấn Tab để shell gợi ý lệnh và tên đối tượng.</span></div>
<div class="kv"><span class="k">simulator (bộ mô phỏng thi)</span><span class="v">Môi trường luyện thi kèm đăng ký thi theo FAQ của Linux Foundation.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thi CKA là thực hành dòng lệnh 2 giờ: tay nghề (sinh YAML, đúng context, chia giờ) quan trọng ngang kiến thức.</li>
<li>Dùng <code>kubectl create … --dry-run=client -o yaml</code> để sinh khung rồi sửa tối thiểu; <code>run</code>/<code>create role</code> cần có cụm.</li>
<li>Mỗi câu bắt đầu bằng <code>ssh</code> vào đúng host của đề và kết thúc bằng <code>exit</code>; khi làm việc với nhiều cụm trong một kubeconfig thì đổi context và kiểm <code>current-context</code>; nhớ cả namespace.</li>
<li>Tra tài liệu theo quy tắc "Resources Allowed" hiện hành; ưu tiên <code>-h</code> và <code>explain</code> trong terminal.</li>
<li>Bỏ qua câu quá trần thời gian, quay lại theo điểm/phút; luôn kiểm kết quả thật, không tin "created".</li>
<li>Dùng đủ hai lần mô phỏng chính thức (nếu bản đăng ký có kèm) và đọc lại FAQ ngày đăng ký.</li>
</ul>

<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Resources Allowed — Linux Foundation</span><span class="lc-sub">Quy tắc hiện hành về tài liệu được dùng trong kỳ thi; đọc lại trước ngày thi.</span></span></a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks" target="_blank" rel="noopener"><span class="lc-ico">❓</span><span class="lc-body"><span class="lc-title">FAQ: CKA, CKAD và CKS</span><span class="lc-sub">Điều kiện bộ mô phỏng, quy trình thi và các câu hỏi thường gặp.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/quick-reference/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">kubectl Quick Reference</span><span class="lc-sub">Bảng lệnh nhanh, alias và completion theo tài liệu chính thức.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/" target="_blank" rel="noopener"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Configure Access to Multiple Clusters</span><span class="lc-sub">Kubeconfig, context và cách đổi cụm.</span></span></a>
</div>
`,
    },
    {
      title: "12.3 — Cluster administration interview questions from intern to senior|||12.3 — Câu hỏi phỏng vấn quản trị cụm từ thực tập tới senior",
      slug: "cka-12-3-cau-hoi",
      type: "LESSON",
      isFreePreview: true,
      description: "Luyện nói bốn câu phỏng vấn quản trị cụm kinh điển (đường đi một lệnh kubectl, etcd mất quorum, nâng cấp không gián đoạn, node NotReady lúc 2 giờ sáng) cùng ngân hàng 12 câu theo ba cấp độ, có mô phỏng chạy thật và bộ chấm câu trả lời.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Interview questions</span>
<h2>A cluster-administration interview does not score how many commands you know — it scores whether you picture the cluster correctly while it is breaking</h2>
<p class="lead">You have built, upgraded, backed up and rescued a cluster in the earlier chapters. This lesson teaches the missing piece for the interview: <strong>saying it out loud</strong>. We practise four classic questions — retell the path of one <code>kubectl</code> command, what happens when etcd loses quorum, upgrading a cluster without downtime, a node NotReady at 2 a.m. — then a bank of 12 questions at three levels (intern, 1–2 years, 3+ years). By the end you have a 4-step frame for answering any administration question, you know what interviewers listen for, and you can score your own answers with a program that really runs.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-12-3-cau-hoi/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-12-3-cau-hoi/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: a cluster is a control plane (the management office: kube-apiserver, etcd, scheduler, controller-manager) plus nodes that run the kubelet. This course opened each component up in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2</a> (apiserver), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> (etcd and quorum), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> (upgrades) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> (NotReady nodes). This lesson does NOT re-teach them — it practises retelling them briefly, in the right order, and answering the follow-up "why".</p></div>
<p>The application side (Pods, Services, probes…) will get its own lesson in the Kubernetes course: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3 — Kubernetes interview questions</a> (still being written; you will study it in depth there). This lesson covers only the cluster-administration side. For general interview technique (telling stories, asking questions back) see the <a href="/courses/interview-prep">Interview Prep</a> course.</p>

<h3>1. What the interviewer is really listening for</h3>
<p>Picture a DevOps internship interview at an outsourcing company (a company that builds projects for customers, such as FPT Software). Some customer projects host their own Kubernetes cluster (they own the machines and run them) — banks and telecoms are common places for that; we say it qualitatively because every project is different. The interviewer is not waiting for you to recite <code>kubeadm</code> flags. They listen for three things, and the three grow with the level:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 3 — 3+ years</span><span class="lz-v">Knows TRADE-OFFS and process: why this approach, what risk remains, who approves, how it is rehearsed, and when NOT to do it.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 — 1–2 years</span><span class="lz-v">Knows WHERE TO LOOK and WHICH COMMAND: when the cluster breaks, which log or command first, in what order, and how to verify.</span></div>
<div class="lz-layer"><span class="lz-k">Level 1 — intern / fresher</span><span class="lz-v">Uses the RIGHT NAMES in the right ORDER: who does what, which part calls which; does not invent, and can say "I have not done it for real, but I would find out by…".</span></div>
</div>
<p>And what will an intern DevOps meet in the first week of a project? Usually: reading the runbook (the written step-by-step guide for recurring incidents), getting read-only access to the cluster, running <code>kubectl get</code> and <code>kubectl describe</code> as instructed, sitting next to whoever is on call (the person paged when something breaks) and watching. Nobody hands you the production control-plane upgrade alone. So intern-level questions revolve around "name the components", "what does x509 mean", "how is drain different from cordon" — the exact vocabulary of the work you will be standing next to.</p>

<h3>2. A 4-step frame for answering any administration question</h3>
<p>A good answer sounds like a short incident report: you do not guess, you narrow down. Use the same frame every time, so even an unfamiliar question gives you something to hold on to:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scope</span><span class="lz-d">One node or many? One cluster or all of them? Did something just change? Ask the interviewer if the question leaves it out.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The picture in your head</span><span class="lz-d">Say which components are involved (apiserver? etcd? kubelet?) and how they connect. You may draw it on the whiteboard.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Commands and where to look</span><span class="lz-d">The exact command, file, log: <code>describe</code>, <code>journalctl</code>, <code>crictl</code>, <code>kubeadm certs check-expiration</code>…</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Risk and verification</span><span class="lz-d">Could this action break something else? How do you verify afterwards? What goes into the ticket?</span></div>
</div>
<p>One honest tip: if you have not done it for real, say so, then say how you would learn and verify. Interviewers prefer "I have not met that, I would read the kubelet log and ask the on-call person" over a fluent invention — because inventing is the dangerous habit in a real incident.</p>

<h3>3. Question 1 — Retell the path of one <code>kubectl apply</code></h3>
<p>This is the most common opening question because one answer touches almost every component. An analogy to remember it: <strong>the cluster is a building with exactly one front desk</strong> (kube-apiserver). Every request — yours, the scheduler's, the kubelet's — must pass the desk: badge check (authentication), permission check (authorization), house-rules check (admission control). Only the front desk may open the safe and write in the ledger (etcd). The other departments do not call each other; they <em>listen</em> for the desk's announcements (watch — subscribing to changes) and do their own part.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl (your machine)</div><div class="lz-nsub">Reads the kubeconfig (apiserver address + certificate/token), reads the YAML, builds an HTTPS request: POST if the object does not exist yet (create), PATCH if it does (modify).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver: authentication</div><div class="lz-nsub">Who are you? A token or user that cannot be authenticated gets 401. A client certificate signed by the wrong CA usually fails earlier, in the TLS handshake (an x509 / “certificate signed by unknown authority” error), before this step is reached.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver: authorization</div><div class="lz-nsub">May you do this (RBAC)? If not, 403.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Admission: mutating, then validating</div><div class="lz-nsub">Mutating may add defaults; the schema is checked; then validating may reject — for example over quota → 403, or a webhook says no.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">etcd: the ledger</div><div class="lz-nsub">Only kube-apiserver writes to etcd. Only after the write do you get "created" back.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Controllers and scheduler (watch)</div><div class="lz-nsub">The Deployment controller creates a ReplicaSet → the ReplicaSet controller creates Pods → the scheduler assigns each Pod a node. Every step is a WRITE through the apiserver.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">kubelet on the node</div><div class="lz-nsub">Sees a Pod assigned to it (also by watch), asks the container runtime to start containers through CRI, CNI wires the network, then it reports status back to the apiserver.</div></div></div>
</div>
<p>The map above is the "answer on paper". Let us test it with a program. The first part <strong>really runs</strong>: <code>kubectl</code> v1.34.1 (client only, no cluster needed) generates the Deployment and js-yaml reads it back. The second part is a <strong>simulation</strong> of the path inside the apiserver — it reads the file <code>rbac.yaml</code> to decide who is allowed, and uses a "fake etcd" that is just a table with a revision counter. It keeps the true order authentication → authorization → mutating → schema check → validating → write, and the 401/403/422/409 codes; it <em>skips</em> the network, TLS (so the “ghost → 401” case means an unauthenticatable token/user; a certificate from the wrong CA would already have failed at the TLS handshake), the full list of admission plugins, and the many Event/status writes of a real cluster. The code is <code>chay/cka-12-3-cau-hoi/02-duong-di.mjs</code>.</p>
<p>The authorization file the simulation reads (a Role allowing create/update of Deployments in namespace <code>labflow-a</code>, bound to user <code>cuong</code>):</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deploy-editor
  namespace: labflow-a
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: cuong-deploy-editor
  namespace: labflow-a
subjects:
  - kind: User
    name: cuong
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: deploy-editor
  apiGroup: rbac.authorization.k8s.io</code></pre>
<p>The real part — kubectl client generating the Deployment:</p>
<div class="out">$ kubectl create deployment web -n labflow-a --image=nginx:1.27 --replicas=2 --dry-run=client -o yaml
đọc lại bằng js-yaml: apps/v1 Deployment/web ns=labflow-a replicas=2 image=nginx:1.27
(lệnh trên KHÔNG đụng cụm: --dry-run=client chỉ dựng đối tượng ở máy bạn)</div>
<p>Run 1: <code>cuong</code> applies the Deployment. Read it line by line like the map: the front desk's six steps, then the ledger line.</p>
<div class="out">### Lượt 1: cuong apply Deployment web (replicas=2)
&gt; CREATE deployments/web (ns labflow-a) bởi cuong
  1 xác thực      OK (user=cuong)
  2 phân quyền    OK (RoleBinding cuong-deploy-editor → Role deploy-editor cho phép create deployments)
  3 mutating      không sửa gì
  4 kiểm schema   OK
  5 validating    OK (không webhook/quota nào từ chối)
  6 ghi etcd      OK → 201 Created, trả về cho cuong
  rev  1  cuong                      ghi /registry/deployments/labflow-a/web</div>
<p>Once the Deployment is in the ledger, <strong>nobody calls anybody</strong>: controllers and the scheduler hear the change and write their own part — still through the same apiserver door (the simulation even shows the "mutating" step adding defaults to the Pod: the ServiceAccount and a 300-second toleration for the not-ready taint):</p>
<div class="out">  — sau đó mọi thành phần chỉ NGHE (watch) kube-apiserver, rồi ghi lại qua chính kube-apiserver —
  rev  2  system:deployment-controller ghi /registry/replicasets/labflow-a/web-rs
&gt; CREATE pods/web-rs-1 (ns labflow-a) bởi system:replicaset-controller
  1 xác thực      OK (user=system:replicaset-controller)
  2 phân quyền    OK (controller có ClusterRole riêng (không mô phỏng))
  3 mutating      ServiceAccount plugin: thêm serviceAccountName=default; DefaultTolerationSeconds: thêm toleration not-ready 300s
  4 kiểm schema   OK
  5 validating    OK (không webhook/quota nào từ chối)
  6 ghi etcd      OK → 201 Created, trả về cho system:replicaset-controller
  rev  3  system:replicaset-controller ghi /registry/pods/labflow-a/web-rs-1
  rev  4  system:kube-scheduler (binding) ghi /registry/pods/labflow-a/web-rs-1
  rev  5  system:node:w1 (status)    ghi /registry/pods/labflow-a/web-rs-1
  rev  6  system:replicaset-controller ghi /registry/pods/labflow-a/web-rs-2
  rev  7  system:kube-scheduler (binding) ghi /registry/pods/labflow-a/web-rs-2
  rev  8  system:node:w2 (status)    ghi /registry/pods/labflow-a/web-rs-2
Tổng số lần ghi etcd cho MỘT lệnh apply trong mô phỏng này: 8  (cụm thật còn ghi thêm Event, cập nhật status nhiều lần… nên con số thật lớn hơn)
Chỉ kube-apiserver chạm etcd; người ghi (actor) khác nhau nhưng cửa vào là một.</div>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1; your run prints the same lines because the program uses no randomness): in this simulation one apply causes 8 etcd writes. A real cluster also writes Events and several status updates, so the real number is larger — do not memorise "8", remember <em>there is only one write door</em>.</p>
<p>Three different failures give three different codes, and <strong>etcd is not touched</strong> (rev stays 8):</p>
<div class="out">### Lượt 2: khach (có chứng chỉ nhưng không có RoleBinding) cố apply
&gt; CREATE deployments/web (ns labflow-a) bởi khach
  1 xác thực      OK (user=khach)
  2 phân quyền    THẤT BẠI
  ⇒ 403 Forbidden (khach không có quyền create deployments ở ns labflow-a); etcd không bị chạm (rev 8)
…
### Lượt 3: ghost (token/user không xác thực được) cố apply
&gt; CREATE deployments/web (ns labflow-a) bởi ghost
  1 xác thực      THẤT BẠI
  ⇒ 401 Unauthorized (ghost là token/user không xác thực được); etcd không bị chạm (rev 8)
…
### Lượt 4: cuong apply Deployment thiếu spec.selector
&gt; CREATE deployments/web-hong (ns labflow-a) bởi cuong
  1 xác thực      OK (user=cuong)
  2 phân quyền    OK (RoleBinding cuong-deploy-editor → Role deploy-editor cho phép create deployments)
  3 mutating      không sửa gì
  4 kiểm schema   THẤT BẠI
  ⇒ 422 Unprocessable (spec.selector: Required value); etcd không bị chạm (rev 8)</div>
<p>The last run is a favourite follow-up: what if two people edit the same Deployment? Every object carries a resourceVersion (its version number in etcd). Whoever writes second with the old number is rejected with 409 Conflict — optimistic locking: no lock up front, the check happens at write time.</p>
<div class="out">### Lượt 5: hai người (cùng tài khoản cuong, hai máy) cùng sửa Deployment web — khoá lạc quan bằng resourceVersion
  Cả hai đọc cùng phiên bản, rồi người A ghi trước:
…
  6 ghi etcd      OK → 200 OK, trả về cho cuong
  rev  9  cuong                      ghi /registry/deployments/labflow-a/web
  Người B ghi sau với phiên bản cũ:
…
  6 ghi etcd      THẤT BẠI
  ⇒ 409 Conflict (đối tượng đã đổi: bạn giữ resourceVersion 1, hiện tại là 9)
Sau ba lượt thất bại (401/403/422) etcd vẫn ở rev 8; chỉ lượt 5 (ghi hợp lệ) làm rev tăng lên 9.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — retelling it as if components call each other.</strong> "kubectl sends to the scheduler, the scheduler tells the kubelet to run the container" sounds smooth but is WRONG: no component calls another directly; all talk through kube-apiserver and read/write shared state. Do not say the scheduler "creates" or "runs" containers either: the scheduler only records the decision "this pod belongs on that node"; the kubelet runs the container. Tell it right: "who writes what into the ledger, who hears what".</p></div>
<p><strong>Three versions of the same answer.</strong> <em>Intern (about 30 seconds):</em> "kubectl reads the kubeconfig and sends an HTTPS request to kube-apiserver. The apiserver checks who I am, whether I may, then admission, then writes to etcd. Controllers create the ReplicaSet and Pods, the scheduler picks a node, the kubelet on that node runs the container." <em>1–2 years (add):</em> mutating before validating, the 401/403/422 codes, that components watch for changes, that the kubelet calls the container runtime through CRI and CNI provides the network. <em>3+ years (add):</em> resourceVersion and 409, server-side apply versus client-side, which step a dead webhook would block (see the incidents section below), and what keeps running when the apiserver is briefly down (running pods do not stop, but nobody can create or change anything).</p>

<h3>4. Question 2 — What happens when etcd loses quorum</h3>
<p>Quorum (the minimum number of members that must agree) in Raft — the consensus protocol etcd uses — is a <strong>strict majority</strong>: ⌊n/2⌋ + 1. Analogy: <strong>a voting council</strong>. With three members, if one is absent the other two can still decide; if two are absent nobody has a majority and the council stands still. A council standing still does not mean the building collapses — but nobody can change the ledger any more.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">Is there still a quorum?</span><span class="lz-d">Count the members that can still talk to each other. Enough → the cluster can still write; just replace the broken member.</span></div>
<div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Machines only down, or data lost?</span><span class="lz-d">If the disks are intact, power the machines back on and quorum returns by itself. NO restore needed.</span></div>
<div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Is there a snapshot?</span><span class="lz-d">Yes → restore with <code>etcdutl snapshot restore</code> into a NEW data directory (lessons 4.3, 4.5). Changes made after the snapshot are lost.</span></div>
<div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">No snapshot?</span><span class="lz-d">A member that still holds data → the last resort may be forcing it into a one-member cluster; nothing left → build a new cluster and redeploy from Git.</span></div>
</div>
<p>The program <code>03-quorum.mjs</code> is a <strong>simulation</strong> of the majority rule per the etcd and Kubernetes docs (no elections, terms or real disks). The quorum table — look at the rows for 3 and 4:</p>
<div class="out">Số thành viên | quorum | chịu mất tối đa
            1 |      1 | 0
            2 |      2 | 0
            3 |      2 | 1
            4 |      3 | 1
            5 |      3 | 2
            7 |      4 | 3</div>
<p>A 4-member cluster needs 3 votes yet also tolerates only 1 loss — <strong>the same as 3 members</strong>, but costs one more machine and one more thing that can fail. That is why etcd clusters should have an odd number of members. A network split is also decided by majority: a 5-member cluster split into 3 and 2 can write only on the side of 3.</p>
<div class="out">Ghi một bản ghi khi có k thành viên liên lạc được với nhau:
  cụm 3 thành viên, 3 còn thông nhau: COMMIT được (3/3 ≥ 2)
  cụm 3 thành viên, 2 còn thông nhau: COMMIT được (2/3 ≥ 2)
  cụm 3 thành viên, 1 còn thông nhau: KHÔNG commit (1/3 &lt; 2) ⇒ apiserver không ghi được gì
  cụm 4 thành viên, 3 còn thông nhau: COMMIT được (3/4 ≥ 3)
  cụm 4 thành viên, 2 còn thông nhau: KHÔNG commit (2/4 &lt; 3) ⇒ apiserver không ghi được gì
  cụm 5 thành viên, 3 còn thông nhau: COMMIT được (3/5 ≥ 3)
  cụm 5 thành viên, 2 còn thông nhau: KHÔNG commit (2/5 &lt; 3) ⇒ apiserver không ghi được gì
…
Mạng chia đôi cụm 5 thành viên thành hai phía 3 và 2:
  phía 3: COMMIT được (3/5 ≥ 3)
  phía 2: KHÔNG commit (2/5 &lt; 3) ⇒ apiserver không ghi được gì
Hai phía không bao giờ cùng ghi được, vì hai "đa số" luôn chung ít nhất một thành viên.</div>
<p>And here is the rescue decision tree run over five made-up scenarios in <code>kich-ban-quorum.yaml</code> (not anyone's real incident):</p>
<div class="out">Cây quyết định cứu hộ (đọc kich-ban-quorum.yaml):
- Một máy control plane hỏng nguồn, 2/3 còn sống
    ⇒ còn quorum (2/3 ≥ 2): cụm vẫn ghi được → thay thành viên hỏng (member remove rồi member add), không cần snapshot
- Mất điện cả dãy tủ: 2/3 tắt, ổ đĩa còn nguyên
    ⇒ mất quorum (1/3 &lt; 2) nhưng ổ đĩa các máy chết còn nguyên → bật lại máy/etcd, quorum tự quay lại, KHÔNG cần khôi phục
- Hai máy bị xoá nhầm cả ổ đĩa, còn snapshot hôm qua
    ⇒ mất quorum và mất dữ liệu → khôi phục từ snapshot bằng etcdutl snapshot restore (thư mục dữ liệu MỚI), mất các thay đổi sau lúc chụp
- Hai máy mất ổ đĩa, không có snapshot, thành viên còn lại vẫn có dữ liệu
    ⇒ không snapshot nhưng một thành viên còn dữ liệu → phương án cuối: ép nó thành cụm một thành viên (cờ --force-new-cluster của etcd), rồi thêm lại các thành viên khác; đọc tài liệu etcd trước khi làm
- Cụm một control plane: ổ đĩa chết, không snapshot
    ⇒ mất dữ liệu hoàn toàn, không snapshot → chỉ còn dựng cụm mới và triển khai lại từ Git/Helm; đó là lý do snapshot phải nằm NGOÀI node</div>
<p><strong>The "still has quorum" branch, as commands.</strong> First find out who is broken and who leads, then replace the broken member — and <em>remove it before you add</em>:</p>
<pre><code class="language-bash">E="--endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
sudo etcdctl $E member list -w table                 # ID, name, peer/client URLs of every member
sudo etcdctl $E endpoint status --cluster -w table   # IS LEADER, DB size, errors; a dead member shows an error or is missing
sudo etcdctl $E member remove &lt;ID-of-broken-member&gt;
sudo etcdctl $E member add cp3 --peer-urls=https://10.0.0.13:2380   # example name and IP</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-control-plane cluster you should see:</strong> <code>member list</code> prints one row per member; <code>endpoint status --cluster</code> has an <code>IS LEADER</code> column with exactly one <code>true</code> — the broken member has no healthy row (an error line or a missing endpoint). <strong>Why remove first:</strong> if you added first, the cluster would become 4 members and need 3 votes while only 2 are healthy and the new one has not joined yet, so it could stall; after removing the dead member the cluster is 2 members with quorum 2, and adding the new one brings it back to 3. Then start etcd on the new machine with <code>--initial-cluster-state=existing</code>. In a kubeadm cluster with stacked etcd, joining a new control plane with <code>kubeadm join --control-plane</code> normally adds the etcd member for you — the manual commands are for when you operate etcd yourself. <strong>Done when:</strong> <code>member list</code> shows 3 members, all started, and <code>endpoint status --cluster</code> shows one leader.</p></div>
<p><strong>While etcd has no quorum, what does the cluster do?</strong> Many answers forget this. Pods already running on nodes <em>keep running</em> — the kubelet already knows its pods and keeps the containers alive. But nobody can create, change or scale anything, nobody replaces a dead pod, and <code>kubectl</code> usually hangs or times out because the apiserver cannot read/write etcd. So "losing the control plane" differs from "losing the application": the application may survive, but you lose the ability to steer.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "back up whichever directory etcd uses".</strong> Copying <code>/var/lib/etcd</code> while etcd is writing can yield a broken copy, and a copy on the same disk dies with the disk. The right way: <code>etcdctl snapshot save</code> (a consistent snapshot), store it OFF the control-plane node, verify with <code>etcdutl snapshot status</code>, and rehearse a real restore regularly. Remember also that a snapshot contains every Secret, so store it like a password.</p></div>
<p>A senior-level follow-up: "with no quorum, can you still <em>read</em>?". Do not claim it firmly if you have not tried: read behaviour depends on how the client asks, so the safe answer is "kubectl usually errors or hangs; I would check <code>etcdctl endpoint health</code> on each member". Knowing the edge of what you know is also a plus.</p>

<h3>5. Question 3 — Upgrading a cluster without downtime</h3>
<p>"No downtime" has two layers, and a strong answer separates them at once: the <strong>application layer</strong> (do web users see errors?) and the <strong>control-plane layer</strong> (does kubectl go dark?). Analogy: <strong>drain = asking guests to move to another room before you repair this one</strong>; a PodDisruptionBudget (PDB) is the house rule "at least N guests must always remain in this wing".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">Prepare</span><span class="lz-d">Read the release notes, rehearse on a cluster like production, take an etcd snapshot, file the change request.</span></div>
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Control plane first</span><span class="lz-d">First control plane: upgrade kubeadm → <code>kubeadm upgrade apply</code> → drain → upgrade kubelet/kubectl → uncordon, the order of the official kubeadm-upgrade page; the other control planes and the workers: <code>kubeadm upgrade node</code> (lesson 3.2).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">One worker at a time</span><span class="lz-d">drain → upgrade kubeadm/kubelet → restart kubelet → uncordon (lesson 3.3).</span></div>
<div class="lz-step"><span class="lz-k">After</span><span class="lz-t">Final checks</span><span class="lz-d">Every node at the right version, no node left cordoned, pods healthy, add-ons compatible. Write it down.</span></div>
</div>
<p>The rules behind that order (from the kubeadm upgrade page and the version skew policy): upgrade <strong>one minor version at a time</strong>; the kubelet <strong>must not be newer than</strong> kube-apiserver; so the control plane always goes before the workers. The program <code>04-ke-hoach-nang-cap.mjs</code> is a <strong>simulation</strong> of a checker for exactly those rules on this course's 3-VM cluster (cp1, w1, w2). It reads <code>cum-nang-cap.yaml</code>, <code>pdb-web.yaml</code> and two plan files. It keeps five rules (one minor per step, kubelet not newer than apiserver, drain before touching the kubelet and uncordon after — on a worker drain even comes before <code>upgrade node</code>, while on the first control plane the order is <code>upgrade apply</code> → drain → kubelet → uncordon — snapshot first, PDB blocking drain) and skips package download, certificates and runtime; a new pod counts as ready immediately. Patch numbers are deliberately left out — check the official release page when you do it for real.</p>
<p>The PDB of the <code>web</code> app, read from a file:</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web-pdb
  namespace: labflow-a
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: web</code></pre>
<p>Plan A (correct) when <code>web</code> has 3 replicas — drain moves pods one by one while at least 2 stay healthy:</p>
<div class="out">## Kế hoạch A (đúng): 1.35 → 1.36, snapshot trước, control plane trước, từng worker một
   cụm: cp1=1.35, w1=1.35, w2=1.35; ứng dụng web: 3 replica, PDB web-pdb minAvailable=2
  ✓  1. snapshot_etcd
  ✓  2. kubeadm_upgrade_apply cp1 → 1.36
  ✓  3. drain cp1 (đã di dời 0 pod web; 3/3 pod web vẫn khoẻ)
  ✓  4. nang_kubelet cp1 → 1.36
  ✓  5. uncordon cp1
  ✓  6. drain w1 (đã di dời 1 pod web; 3/3 pod web vẫn khoẻ)
  ✓  7. kubeadm_upgrade_node w1 → 1.36
  ✓  8. nang_kubelet w1 → 1.36
  ✓  9. uncordon w1
  ✓ 10. drain w2 (đã di dời 3 pod web; 3/3 pod web vẫn khoẻ)
  ✓ 11. kubeadm_upgrade_node w2 → 1.36
  ✓ 12. nang_kubelet w2 → 1.36
  ✓ 13. uncordon w2
  ⇒ 0 vi phạm</div>
<p><strong>Why can drain evict all 3 pods on w2 when the PDB says <code>minAvailable: 2</code>?</strong> In reality drain evicts the pods one at a time and waits for each replacement to become Ready (pass its readiness probe) before evicting the next, so 2 always stay available; the simulation merges that waiting step for brevity and counts a new pod as ready at once.</p>
<p>The same plan but <code>web</code> has only 2 replicas while the PDB demands <code>minAvailable: 2</code>: the number of pods allowed to be lost is 0, so drain hangs forever. A real mistake many teams make — the PDB and the replica count must be designed together:</p>
<div class="out">## Kế hoạch A (đúng): 1.35 → 1.36, snapshot trước, control plane trước, từng worker một
   cụm: cp1=1.35, w1=1.35, w2=1.35; ứng dụng web: 2 replica, PDB web-pdb minAvailable=2
  ✓  1. snapshot_etcd
  ✓  2. kubeadm_upgrade_apply cp1 → 1.36
  ✓  3. drain cp1 (đã di dời 0 pod web; 2/2 pod web vẫn khoẻ)
  ✓  4. nang_kubelet cp1 → 1.36
  ✓  5. uncordon cp1
  ✗  6. drain w1: TREO — PDB web-pdb cho phép 0 lần đuổi thêm (còn 1 pod web trên w1, 2 khoẻ, minAvailable=2)
  ⇒ DỪNG: drain treo thì người vận hành phải chờ/xử lý (tăng replica hoặc nới PDB), KHÔNG đi tiếp sang bước nâng node
  ⇒ 1 vi phạm</div>
<p>Plan B is the hurried person's plan: starts changing before any snapshot, upgrades a worker's kubelet before the control plane, jumps two minors at once, forgets to drain:</p>
<div class="out">## Kế hoạch B (của người vội): không snapshot, worker trước, nhảy hai minor, quên drain
   cụm: cp1=1.35, w1=1.35, w2=1.35; ứng dụng web: 3 replica, PDB web-pdb minAvailable=2
  ✗  1. nang_kubelet w1 → 1.36: bước thay đổi đầu tiên mà CHƯA có snapshot etcd
  ✗  1. nang_kubelet w1 → 1.36: kubelet mới hơn kube-apiserver (1.35) — vi phạm chính sách lệch phiên bản
  ✗  2. kubeadm_upgrade_apply cp1 → 1.37: nhảy 2 minor một lần — kubeadm chỉ nâng từng minor (đang ở 1.35)
  ✓  3. drain cp1 (đã di dời 0 pod web; 3/3 pod web vẫn khoẻ)
  ✓  4. nang_kubelet cp1 → 1.37
  ✓  5. uncordon cp1
  ✗  6. kubeadm_upgrade_node w2 → 1.37: node CHƯA drain/cordon — pod đang chạy bị khởi động lại ngoài tầm kiểm soát
  ✗  7. nang_kubelet w2 → 1.37: restart kubelet khi node CHƯA cordon/drain
  ✗ kết thúc: node chưa về đích 1.37 hoặc còn cordon: w1(kubelet 1.36)
  ⇒ 6 vi phạm</div>
<p>And the control-plane layer? The course lab has only <strong>one</strong> control plane, so while kube-apiserver is being replaced the API is down for a moment (running pods keep running). To keep the API up you need a highly available control plane: several kube-apiservers behind a load balancer, upgraded one machine at a time (lesson 2.5).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "upgrading is something we do when we have spare time".</strong> Each minor version is patched for only about a year; on the release page as read on 08/12/2026 the project maintains the three newest branches, 1.37, 1.36 and 1.35. A frozen cluster slowly stops receiving security fixes, and jumping several minors in one go is not allowed — you must go step by step. Treat upgrading as a <em>calendar</em> (every few months), not an event.</p></div>
<p><strong>Model answer (1–2 years → 3+ years):</strong> "I separate two layers. Application: several replicas, a readiness probe, a sensible PDB so drain is not blocked. Control plane: several apiservers behind a load balancer. Process: read the release notes, rehearse on staging, snapshot etcd, upgrade one minor at a time — control plane first, then each worker (drain, upgrade, uncordon) — and verify at the end. If it breaks halfway I stop instead of pressing on, and I have the snapshot to go back to."</p>

<h3>6. Question 4 — A node NotReady at 2 a.m.: what do you do first</h3>
<p>The phone rings at 2 a.m.: one node is NotReady. The "first" in the question really tests <strong>discipline</strong>, not command knowledge. The right first move is <em>not to type any fix at all</em>: determine the <strong>scope</strong> (one node or many? does kubectl still answer?) and ask <strong>what changed recently</strong>. Reason: one broken node is a node problem; several nodes breaking together almost certainly share a COMMON cause (network, certificates, clocks, a change made across the fleet) — rebooting node after node only erases the trail.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Does kubectl still answer?</span><span class="lz-d">No → the problem is in the way into the cluster or the control plane, not in a node yet (lesson 10.3).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">How many nodes?</span><span class="lz-d">All workers at once → look for a shared cause and the latest change. One node → local.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">describe node</span><span class="lz-d">Read Conditions: is Ready True, False or Unknown? Any DiskPressure/MemoryPressure? Read Events.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Get onto the node</span><span class="lz-d"><code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code>, <code>crictl ps</code>, <code>df -h</code>, <code>free -h</code> (lesson 10.2).</span></div>
</div>
<p>The program <code>05-hai-gio-sang.mjs</code> is a <strong>simulation</strong>: it is not a Kubernetes algorithm but this course's craft rule (lessons 10.1, 10.2), run over MADE-UP data in <code>kich-ban-2h-sang.yaml</code> — not kubectl output. The meaning of Ready=True/False/Unknown follows the Kubernetes node-status page: Unknown means the control plane cannot hear the kubelet (longer than <code>node-monitor-grace-period</code>, default 50 seconds); False means the kubelet itself reports not ready. A scenario with one silent node, then one with both workers failing after a network change, then kubectl not answering:</p>
<div class="out">Kịch bản 1: một worker im lặng
  Phạm vi : 1/3 node (w2) NotReady, kubectl vẫn trả lời → vấn đề CỤC BỘ ở node đó
  Bước 1  : kubectl describe node w2 → đọc Conditions (Ready, MemoryPressure, DiskPressure, PIDPressure) và Events
  Bước 2  : Ready=Unknown: control plane KHÔNG nghe được kubelet → ssh w2: systemctl status kubelet; journalctl -u kubelet -n 50; sudo crictl ps
  Bước 3  : Pod trên node chưa bị đuổi ngay (toleration mặc định 300 giây cho taint not-ready/unreachable) → có vài phút để nhìn kỹ
  ĐỪNG    : reboot ngay khi chưa đọc log (mất bằng chứng); kubectl delete node làm bước đầu tiên</div>
<div class="out">Kịch bản 3: cả hai worker cùng NotReady sau thay đổi mạng
  Phạm vi : TẤT CẢ 2 worker cùng NotReady, control plane còn trả lời → nguyên nhân CHUNG (mạng/CNI, đồng hồ, load balancer, đường tới apiserver), không phải 2 sự cố riêng lẻ
  Bước 1  : Bắt đầu từ thay đổi gần nhất: "21:30 hôm qua: đổi cấu hình CNI" — hoàn tác hoặc đọc log của đúng thành phần đó trước
  Bước 2  : kubectl get --raw='/readyz?verbose' để xem control plane có khoẻ không
  Bước 3  : Chọn MỘT worker, ssh vào, journalctl -u kubelet -n 50: lỗi chung hay lỗi riêng?
  ĐỪNG    : reboot lần lượt từng node (làm mất dấu vết chung); xoá và join lại node khi chưa biết nguyên nhân
…
Kịch bản 4: kubectl không trả lời
  Phạm vi : chính kubectl/kube-apiserver không trả lời → vấn đề nằm ở đường vào cụm hoặc control plane, CHƯA phải ở node nào
  Bước 1  : Thử từ máy khác/kubeconfig khác để loại trừ lỗi máy mình (kubectl config current-context)
  Bước 2  : Vào máy control plane: sudo crictl ps -a (kube-apiserver, etcd có chạy không?) và journalctl -u kubelet -n 50
  Bước 3  : Nghi theo thứ tự: chứng chỉ hết hạn (x509), etcd mất quorum/đĩa đầy, manifest static pod bị sửa sai, load balancer tới apiserver
  ĐỪNG    : chạy kubeadm certs renew khi chưa biết lỗi có phải chứng chỉ; xoá thư mục /var/lib/etcd</div>
<p>Two things worth saying to the interviewer. One: pods on a NotReady node are <em>not evicted at once</em> — the not-ready/unreachable taints come with a default toleration of 300 seconds, so you have a few minutes to look carefully (disk or memory pressure is different: the kubelet itself may evict pods once eviction thresholds are crossed). Two: every command you type at 2 a.m. should be <em>written down</em> in the ticket — because at 8 a.m. someone else must understand what you did.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering "I reboot the node" or "I delete the node and rejoin it" as the first step.</strong> Both erase evidence (logs in memory, process state) before you understand what happened, and if the cause is shared by several nodes you will just repeat the failure node by node. Rebooting has its place — after you have read the logs and know why. A good opening line: "First I establish the scope: one node or many, and what changed recently."</p></div>

<h3>A bank of 12 questions by level</h3>
<p>The twelve questions below live in the file <code>cau-hoi.yaml</code> — the program <code>01-ngan-hang.mjs</code> reads it (and <code>rbac.yaml</code>, <code>pdb-web.yaml</code>) with js-yaml:</p>
<div class="out">Ngân hàng: 12 câu

== intern/fresher (4 câu) ==
  I1 [control-plane] 4 ý chính, 1 lỗi hay gặp
  I2 [chung-chi] 5 ý chính, 1 lỗi hay gặp
  I3 [bao-tri-node] 5 ý chính, 1 lỗi hay gặp
  I4 [static-pod] 3 ý chính, 1 lỗi hay gặp

== 1–2 năm (4 câu) ==
  J1 [duong-di-kubectl] 6 ý chính, 2 lỗi hay gặp
  J2 [node-notready] 5 ý chính, 2 lỗi hay gặp
  J3 [sao-luu-etcd] 5 ý chính, 1 lỗi hay gặp
  J4 [pod-pending] 4 ý chính, 1 lỗi hay gặp

== 3+ năm (4 câu) ==
  S1 [etcd-quorum] 5 ý chính, 2 lỗi hay gặp
  S2 [nang-cap] 6 ý chính, 2 lỗi hay gặp
  S3 [admission-webhook] 5 ý chính, 1 lỗi hay gặp
  S4 [tu-host-hay-managed] 4 ý chính, 1 lỗi hay gặp
…
Tổng số ý chính cần nói: 57; trung bình 4.8 ý/câu
Câu thiếu "đào sâu" / "lỗi hay gặp" / "ý chính": 0</div>
<p>The YAML for one question (J2, the "NotReady node" question) so you can see the structure: each key point has keyword patterns, plus a common mistake and a follow-up. The grader in the "Step-by-step run" section uses exactly this structure:</p>
<pre><code class="language-yaml">- id: J2
  cap: junior
  chu_de: node-notready
  hoi: "2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?"
  y_chinh:
    - { y: "xác định phạm vi: một node hay nhiều node", phai: ["phạm vi|một node hay|bao nhiêu node|nhiều node"] }
    - { y: "hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)", phai: ["đổi gì|thay đổi|change|vừa (nâng cấp|vá)"] }
    - { y: "kubectl describe node, đọc Conditions", phai: ["describe node", "conditions?"] }
    - { y: "vào node: systemctl status kubelet, journalctl -u kubelet", phai: ["journalctl", "systemctl"] }
    - { y: "kiểm container runtime (crictl), đĩa, bộ nhớ", phai: ["crictl|containerd", "đĩa|disk|bộ nhớ|memory"] }
  loi_hay_gap:
    - { loi: "Khởi động lại node ngay mà chưa nhìn gì", bat: ["reboot (ngay|luôn)|khởi động lại (ngay|luôn)"] }
    - { loi: "Xoá node khỏi cụm làm bước đầu", bat: ["xoá node (trước|đầu)|kubectl delete node (trước|đầu)"] }
  dao_sau: "Nếu NotReady cùng lúc ở nhiều node thì bạn đổi hướng nghĩ thế nào?"</code></pre>

<h3>How it is done at a company</h3>
<p>Interviewers often ask to find out whether you understand "how grown-ups do it". For self-hosted clusters at a bank or an enterprise customer, these habits are almost always present (qualitative — every place differs):</p>
<ul>
<li><strong>Configuration in Git:</strong> the kubeadm configuration files, add-on manifests and quota policies live in a repository and change through pull requests.</li>
<li><strong>Upgrades on a calendar:</strong> a clear schedule (because each minor version is patched for only about a year), rehearsal on a like-for-like environment first, and a change request before anyone touches the control plane.</li>
<li><strong>Automatic etcd backup stored outside the cluster</strong> and <strong>regular restore drills</strong> — a backup that was never restored is not yet a backup.</li>
<li><strong>Alerts for certificates about to expire</strong> (kubeadm certificates last one year) so nobody meets an x509 error at midnight.</li>
<li><strong>Runbooks</strong> for recurring incidents like a NotReady node: which step first, whom to call, when to escalate.</li>
<li><strong>cluster-admin rights for only a few people</strong>, with a recorded emergency (break-glass) path whose every use is logged.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane (apiserver, etcd), but version upgrades, add-ons, quotas, scheduling and cost remain the team's job. "Managed" does not mean "no work left".</li>
</ul>

<h3>With cuongthai.com: how it is done today, and when a cluster would be worth it</h3>
<p>cuongthai.com has no cluster: Cloudflare → nginx → Docker Compose on one VPS, images built on the home machine and then pulled and swapped on the VPS, deployed by the script <code>deploy-nha.sh</code>. So what is the "equivalent" of each of this lesson's four questions? The table is an analogy so you can tell your own story in an interview:</p>
<table>
<thead><tr><th>Question</th><th>At cuongthai.com today</th><th>When a cluster becomes worth it</th></tr></thead>
<tbody>
<tr><td>Path of one kubectl command</td><td>The deploy script runs a fixed chain: pull the image, swap the container, smoke-test the core GET routes. One "door" — the script — and one person driving.</td><td>When several teams/services need a shared door with permissions and house-rule checks (the apiserver).</td></tr>
<tr><td>etcd loses quorum</td><td>A single PostgreSQL copy on a single VPS: there is no "quorum", losing the disk loses the data. The equivalent question: is a copy of PostgreSQL stored OFF the VPS, and has a restore been rehearsed? (This lesson only asks the question; it claims nothing about the current state.)</td><td>When the control plane must survive losing one machine and keep running (3 etcd members).</td></tr>
<tr><td>Upgrade without downtime</td><td>On 18/08/2026 the wrong Dockerfile was used (Alpine/musl base, Prisma engine built for glibc) — build, push and swap were all green, then the backend restarted endlessly and the API returned 502 for about seven minutes. The lesson "a green build does not mean a working image" led to a check before pushing.</td><td>A rolling update plus a readiness probe keeps old pods when new ones are not ready; but it does NOT stop a "runs fine but wrong" business bug.</td></tr>
<tr><td>Node NotReady at 2 a.m.</td><td>Only one machine: if it dies the web dies, there is no other node to move to. The disk falling to 1.8 GB on 18/08/2026 killed one deploy midway — a close cousin of DiskPressure.</td><td>When pods should move to another machine by themselves (by default after about 300 seconds per the toleration) instead of a person waking at 2 a.m.</td></tr>
<tr><td>Two people acting at once</td><td>03/07 and 06/07/2026: two deploy runs raced each other → deploy-on-push was dropped and only one hand-run script remains.</td><td>In a cluster, 409 Conflict stops overwriting one object, but does NOT stop two engineers running upgrade commands at the same time — that part is process (change request, one person driving).</td></tr>
</tbody>
</table>
<p>Honest conclusion: <strong>one VPS + Compose + a script is still enough</strong> when the system is small, one team runs it, and a few minutes of downtime during maintenance is acceptable. A self-run cluster pays off when infrastructure must sit in the customer's data center (regulation, banks, telecoms), several teams share it, many services need self-healing and zero-downtime rollouts — and the company accepts the price in on-call people, rehearsals and an upgrade calendar. If you only want "Kubernetes without caring for the control plane", managed usually fits better than building it yourself.</p>

<h3>Real incidents and the attacker's corner</h3>
<ul>
<li><strong>Reddit, 14/03/2023 ("Pi-Day"):</strong> an incident while upgrading a cluster from 1.23 to 1.24 — the label <code>node-role.kubernetes.io/master</code> no longer existed as before, so the Calico configuration selected the wrong nodes. The lesson for question 3: <em>read what changed in the new version before upgrading</em>, and rehearse on a like-for-like cluster. The original write-up is listed in the k8s.af catalogue (link at the end); the detail here stays at the level already checked in the Kubernetes course.</li>
<li><strong>Datadog, 08/03/2023:</strong> a systemd patch on nodes affected routes managed by Cilium. The lesson for questions 3 and 4: patching the operating system is <em>also a cluster change</em>; patch group by group, not the whole cluster at once.</li>
<li><strong>A dead admission webhook that stops the whole cluster creating pods</strong> (per the docs on failurePolicy — the policy for when a webhook fails): with <code>failurePolicy: Fail</code>, if the apiserver cannot reach the webhook the request is rejected. If the webhook also applies to the pods of its own service, that service cannot be recreated — a vicious circle. Mechanisms that can prevent it: exclude system namespaces with namespaceSelector, several replicas plus a PDB, or ValidatingAdmissionPolicy (runs inside the apiserver). What does NOT prevent it: a correctly placed webhook whose own configuration is broken. Getting out: the webhook configuration objects are not intercepted by webhooks themselves, so they can be deleted (see lesson 11.3).</li>
<li><strong>Expired cluster certificates:</strong> client certificates issued by kubeadm expire after one year; when they do, <code>kubectl</code> reports an x509 error. A classic at many teams — we tell it qualitatively without naming a company. Mechanisms that help: <code>kubeadm upgrade</code> renews them automatically, early alerts, <code>kubeadm certs renew</code> (lesson 5.2).</li>
<li><strong>The attacker's corner:</strong> whoever can read etcd (or a snapshot file) can read every Secret — by default they are only base64, not encrypted (turn on EncryptionConfiguration in lesson 5.5). A leaked <code>admin.conf</code> means someone else is cluster-admin; client certificates cannot be revoked one by one in a simple way, so reduce the risk with few cluster-admins, short-lived certificates through CSR (lessons 5.3, 5.4), and store snapshots like passwords.</li>
</ul>

<h3>The interviewer will ask</h3>
<p>Each question comes with a short model answer, a "why" follow-up and the common mistake. The four main questions (J1, J2, S1, S2) are solved in full in sections 3–6; here they are condensed.</p>
<h4>Level 1 — intern / fresher</h4>
<p><strong>I1. What is in the control plane and what does each part do?</strong></p>
<ul>
<li><strong>Model:</strong> "kube-apiserver is the single door into the cluster. etcd stores the whole cluster state. The scheduler picks a node for pods that have none. The controller-manager runs reconcile loops: when reality drifts from what is wanted, it fixes it. On each node the kubelet runs the pods."</li>
<li><strong>Follow-up:</strong> which component is the only one that talks to etcd? (kube-apiserver.)</li>
<li><strong>Common mistake:</strong> saying the scheduler runs pods; thinking etcd holds application data (it holds only the cluster's own objects).</li>
</ul>
<p><strong>I2. <code>kubectl</code> reports <code>x509: certificate has expired or is not yet valid</code>. What do you think, what do you do?</strong></p>
<ul>
<li><strong>Model:</strong> "I suspect an expired certificate — kubeadm certificates last one year. I run <code>kubeadm certs check-expiration</code>, then <code>kubeadm certs renew all</code>, restart the control-plane static pods so they load the new certificates, and copy the new <code>admin.conf</code> over my own kubeconfig."</li>
<li><strong>Follow-up:</strong> and if it says "not yet valid"? (A clock is off — check time/NTP, because by the clock of the checking machine the certificate has not reached its start date.)</li>
<li><strong>Common mistake:</strong> only restarting the kubelet and calling it done; forgetting the fault may be an old kubeconfig on your own machine.</li>
</ul>
<p><strong>I3. How is cordon different from drain?</strong></p>
<ul>
<li><strong>Model:</strong> "cordon only marks a node as not accepting new pods. drain is cordon plus evicting the running pods to other nodes, respecting PodDisruptionBudgets; it usually needs <code>--ignore-daemonsets</code> and <code>--delete-emptydir-data</code>. After maintenance you uncordon."</li>
<li><strong>Follow-up:</strong> why can drain hang forever? (A PDB allows no further eviction; a pod owned by no controller needs <code>--force</code>.) What do you do? (Read the error to see which pod blocks it; raise replicas or adjust the PDB — as in the simulation in section 5.)</li>
<li><strong>Common mistake:</strong> believing cordon also deletes pods; using <code>--force --delete-emptydir-data</code> carelessly and losing temporary data.</li>
</ul>
<p><strong>I4. What is a static pod, and why does kubeadm run kube-apiserver as one?</strong></p>
<ul>
<li><strong>Model:</strong> "A pod the kubelet reads from a manifest in <code>/etc/kubernetes/manifests</code> and runs by itself, with no apiserver needed. That lets you bring up a control plane from bare machines without the chicken-and-egg problem: with no apiserver yet, who would create the apiserver pod?"</li>
<li><strong>Follow-up:</strong> what if you mistype one line in the kube-apiserver manifest? (The kubelet cannot start the right container → the apiserver does not come up → kubectl does not answer; look at <code>crictl ps -a</code> and <code>journalctl -u kubelet</code> on the node — lesson 10.3.)</li>
<li><strong>Common mistake:</strong> thinking <code>kubectl delete pod</code> stops a static pod (the "mirror" pod is recreated; to stop it you must move the file out of the manifests directory).</li>
</ul>
<h4>Level 2 — 1–2 years</h4>
<p><strong>J1. Retell the path of <code>kubectl apply -f deployment.yaml</code>.</strong> → see section 3.</p>
<ul>
<li><strong>Model (short):</strong> kubectl → apiserver (authentication, authorization, admission mutating then validating) → etcd → controllers/scheduler watch and write back through the apiserver → the kubelet runs the pod through CRI.</li>
<li><strong>Follow-up:</strong> which code at which step? (401 authentication, 403 authorization or admission rejection, 422 bad schema, 409 version conflict.) What if two people edit the same object? (resourceVersion — the later writer with the old number gets 409.)</li>
<li><strong>Common mistake:</strong> telling it as if components call each other; saying the scheduler runs containers.</li>
</ul>
<p><strong>J2. A node is NotReady at 2 a.m. — what is the first thing you do?</strong> → see section 6.</p>
<ul>
<li><strong>Model (short):</strong> "I establish the scope and ask what changed recently, then <code>kubectl describe node</code> and read Conditions, then go onto the node and look at the kubelet, container runtime, disk and memory."</li>
<li><strong>Follow-up:</strong> how does your thinking change if several nodes are NotReady together? (A shared cause: network/CNI, clocks, load balancer, a fleet-wide change.)</li>
<li><strong>Common mistake:</strong> rebooting at once; deleting the node as the first step.</li>
</ul>
<p><strong>J3. How do you back up etcd, and how do you know the backup is usable?</strong></p>
<ul>
<li><strong>Model:</strong> "<code>etcdctl snapshot save</code> with <code>--endpoints</code> and the three certificate flags <code>--cacert --cert --key</code>, writing one file; copy the file OFF the control-plane node; verify with <code>etcdutl snapshot status</code>; rehearse a restore on a test machine regularly. The file contains every Secret, so protect it."</li>
<li><strong>Follow-up:</strong> why restore with <code>etcdutl</code> and not <code>etcdctl</code>? (Using etcdctl for restore/status was deprecated — discouraged — in etcd v3.5 and removed in v3.6, so from v3.6 on only <code>etcdutl</code> can do it; <code>etcdctl snapshot save</code> remains. etcdutl works directly on the file.)</li>
<li><strong>Common mistake:</strong> copying <code>/var/lib/etcd</code> while it runs; backing up without ever trying a restore; keeping the backup on the same disk as etcd.</li>
</ul>
<p><strong>J4. A pod stays Pending. What could the cluster side be?</strong></p>
<ul>
<li><strong>Model:</strong> "I <code>describe pod</code> and read Events, usually <code>FailedScheduling</code>. Causes: no node has enough CPU/memory for the requests; nodes are tainted and the pod has no toleration; nodeSelector/affinity does not match; a PVC cannot be bound."</li>
<li><strong>Follow-up:</strong> if the namespace quota is full, is the pod Pending or rejected? (Rejected at creation, 403 exceeded quota — the Deployment is accepted but the ReplicaSet cannot create pods; look at the ReplicaSet's events.)</li>
<li><strong>Common mistake:</strong> confusing Pending with CrashLoopBackOff; asking for the log of a Pending pod (no container yet, so no log).</li>
</ul>
<h4>Level 3 — 3+ years</h4>
<p><strong>S1. A cluster with 3 control planes, etcd loses quorum — what happens, how do you rescue it?</strong> → see section 4.</p>
<ul>
<li><strong>Model (short):</strong> "Quorum is a majority; 3 members tolerate losing 1. Losing 2 means no writes, but running pods keep running. Tell machines that are only down (power them back on) from lost data (restore from a snapshot with etcdutl into a new directory)."</li>
<li><strong>Follow-up:</strong> why do 4 members not tolerate more than 3? In a 5-member cluster split 3/2, which side can write? (The side of 3 — two majorities always share a member, so two sides can never both write.)</li>
<li><strong>Follow-up:</strong> quorum is still there but one member is dead — how do you find it and replace it? (<code>etcdctl member list -w table</code> and <code>endpoint status --cluster -w table</code> with the three certificate flags show who is the leader and who is broken; then <code>member remove</code> first, <code>member add</code> second — see section 4.)</li>
<li><strong>Common mistake:</strong> believing even numbers are better; rebuilding the cluster from scratch without thinking of the snapshot.</li>
</ul>
<p><strong>S2. Design an upgrade process to a new minor version with no visible downtime.</strong> → see section 5.</p>
<ul>
<li><strong>Model (short):</strong> release notes + staging rehearsal + snapshot; one minor at a time, control plane first; each node drain–upgrade–uncordon; the application has several replicas, readiness and a PDB; an HA control plane.</li>
<li><strong>Follow-up:</strong> what does the 2023 Reddit incident teach? (Read what the new version changes — one renamed label made a configuration pick the wrong nodes.)</li>
<li><strong>Common mistake:</strong> jumping several minors; upgrading workers before the control plane; a PDB that does not match the replica count so drain hangs.</li>
</ul>
<p><strong>S3. An admission webhook dies and the whole cluster cannot create pods. Why, and how do you prevent it?</strong></p>
<ul>
<li><strong>Model:</strong> "With <code>failurePolicy: Fail</code> a webhook that does not answer means the request is rejected. If the webhook also applies to system pods and its own pods, it cannot be recreated. Prevention: exclude system namespaces and the webhook's own namespace with namespaceSelector, run several replicas plus a PDB, use <code>Ignore</code> for non-critical webhooks, or ValidatingAdmissionPolicy (CEL) running inside the apiserver."</li>
<li><strong>Follow-up:</strong> once the cluster is stuck, how do you get out? (Delete or edit the ValidatingWebhookConfiguration or MutatingWebhookConfiguration object — webhooks do not intercept those configuration objects.)</li>
<li><strong>Common mistake:</strong> setting <code>Ignore</code> on every security webhook — which removes the protection.</li>
</ul>
<p><strong>S4. Should the company build with kubeadm itself or use EKS/GKE/AKS?</strong></p>
<ul>
<li><strong>Model:</strong> "Managed: the provider runs the control plane, the team still owns version upgrades, add-ons, quotas, networking and cost. Self-hosted fits when it must live in a data center or an air-gapped (isolated network) site, or regulation or deep control demands it — but it needs on-call people, rehearsals and an upgrade calendar."</li>
<li><strong>Follow-up:</strong> when should a startup on one VPS + Compose think about a cluster? (When there are many services/teams, and zero-downtime rollouts and self-healing across several machines are needed; before that a cluster is a cost.)</li>
<li><strong>Common mistake:</strong> saying managed means no work left; saying self-hosting is cheaper without counting the operating effort.</li>
</ul>

<h3>Step-by-step run</h3>
<p><strong>A. On your own machine (Node 22+, Mac/Windows/Linux).</strong> You need <code>kubectl</code> (installed in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>) for program 02, and the js-yaml package (<code>npm install js-yaml@4</code> in the folder that contains <code>chay/</code>). The programs below run entirely on your machine, with no cluster and no network:</p>
<pre><code class="language-bash">node chay/cka-12-3-cau-hoi/01-ngan-hang.mjs
node chay/cka-12-3-cau-hoi/02-duong-di.mjs
node chay/cka-12-3-cau-hoi/03-quorum.mjs
node chay/cka-12-3-cau-hoi/04-ke-hoach-nang-cap.mjs
node chay/cka-12-3-cau-hoi/05-hai-gio-sang.mjs
node chay/cka-12-3-cau-hoi/06-cham-tra-loi.mjs</code></pre>
<p>The first line of 03, 04, 05 and 06 is always "MÔ PHỎNG" (simulation) — a reminder that this is not output from a real cluster. Program 02 calls <code>kubectl create deployment … --dry-run=client</code>, so it needs <code>kubectl</code> on the PATH but no cluster.</p>
<p><strong>B. On your 3 kubeadm VMs (cp1, w1, w2 — built in lesson 0.1).</strong> For each question, <em>say the answer aloud first</em>, then type the commands that prove what you just said. Question 1 — see the real path of a command through kubectl's own log:</p>
<pre><code class="language-bash">kubectl create namespace labflow-a
kubectl --v=6 create deployment web -n labflow-a --image=nginx:1.27 --replicas=2
kubectl get events -n labflow-a --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> with <code>--v=6</code> kubectl prints extra lines that log the HTTP request: a POST to a path like <code>/apis/apps/v1/namespaces/labflow-a/deployments</code> with response code 201; <code>get events</code> lists events such as <code>ScalingReplicaSet</code> (from the Deployment controller), then <code>SuccessfulCreate</code> (the ReplicaSet creating pods), <code>Scheduled</code> (the scheduler assigning a node), <code>Pulled</code>, <code>Created</code>, <code>Started</code> (the kubelet). <strong>Done when:</strong> you can point at each event and say which of the seven steps in section 3 it belongs to.</p></div>
<p>Question 2 — check etcd health and take a snapshot (the certificate paths are kubeadm's defaults on a control-plane node):</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  endpoint health
sudo mkdir -p /opt/backup
sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db -w table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cp1 you should see:</strong> <code>endpoint health</code> reports the endpoint as healthy with a response time; <code>snapshot save</code> reports the snapshot saved to <code>/opt/backup/etcd-snapshot.db</code>; <code>snapshot status</code> prints a table with hash, revision, total keys and size. <strong>Done when:</strong> the file exists and <code>snapshot status</code> reports no error. (If your machine lacks <code>etcdctl</code>/<code>etcdutl</code>, install them as in lesson 4.1.)</p></div>
<p>Question 3 — preview an upgrade without changing anything, and check PDBs:</p>
<pre><code class="language-bash">sudo kubeadm upgrade plan
kubectl get nodes
kubectl get pdb -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cp1 you should see:</strong> <code>kubeadm upgrade plan</code> only analyses and prints the versions you could upgrade to plus the component version table — it changes nothing (changing is what <code>upgrade apply</code> does); <code>get nodes</code> has a VERSION column per node; <code>get pdb -A</code> lists PDBs (an empty list if you have created none). <strong>Done when:</strong> you can read each node's current version and name any PDB that could block a drain.</p></div>
<p>Question 4 — simulate "sitting next to the on-call person": on w1, stop the kubelet for a while and watch from cp1 (do this only on YOUR lab):</p>
<pre><code class="language-bash"># on w1
sudo systemctl stop kubelet
# on cp1, after about a minute
kubectl get nodes
kubectl describe node w1 | grep -A9 '^Conditions'
# on w1: bring it back, then read the log
sudo systemctl start kubelet
sudo journalctl -u kubelet -n 30 --no-pager</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your lab you should see:</strong> after the node controller's wait (default 50 seconds), w1's STATUS changes to <code>NotReady</code>; in Conditions, <code>Ready</code> has Status <code>Unknown</code> (the control plane no longer hears the kubelet) with a reason saying the kubelet stopped posting status; after you start the kubelet again, w1 returns to <code>Ready</code>. <strong>Done when:</strong> you can explain why the Status is Unknown and not False, and write a three-line ticket: scope, evidence, what you did.</p></div>

<h3>An exam-style task (self-made practice, not a real exam question)</h3>
<p><strong>Suggested time: 12 minutes.</strong> Task: "On cp1, take an etcd snapshot into <code>/opt/backup/etcd-snapshot.db</code> and confirm the file is valid. Then move the pods off w1 for maintenance (ignoring DaemonSets and deleting emptyDir data), confirm w1 accepts no new pods, then let w1 accept pods again. Finally print the expiry dates of the cluster certificates."</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db -w table
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
kubectl get node w1
kubectl uncordon w1
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the snapshot saves and <code>snapshot status</code> prints a table; <code>drain</code> lists the evicted pods and then says the node is drained; <code>get node w1</code> shows <code>Ready,SchedulingDisabled</code>; after <code>uncordon</code> the <code>SchedulingDisabled</code> is gone; <code>check-expiration</code> prints a certificate table with expiry dates and remaining time. <strong>Done when:</strong> all commands succeed in this order and no node is left in <code>SchedulingDisabled</code>. If drain hangs, read the message to find which pod a PDB blocks and handle it as in section 5 — do not add <code>--force</code> before you understand why.</p></div>
<p>Self-check: under 12 minutes and in the right order is good. Note that <code>/opt/backup</code> must exist (<code>mkdir -p</code> earlier) and <code>drain</code> always runs from a machine that holds a kubeconfig, not from inside w1.</p>

<h3>Scoring your own answer with a program</h3>
<p><code>06-cham-tra-loi.mjs</code> is a <strong>crude simulation</strong>: it searches your text for keywords (using the patterns in <code>cau-hoi.yaml</code>) and reports which key points are missing and which common mistakes you hit. It does NOT understand meaning. Below are two J2 answers — one weak, one good:</p>
<div class="out">[J2] (1–2 năm) 2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?
  tệp: tra-loi-yeu-J2.txt  (23 từ)
   ✗ xác định phạm vi: một node hay nhiều node
   ✗ hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)
   ✗ kubectl describe node, đọc Conditions
   ✗ vào node: systemctl status kubelet, journalctl -u kubelet
   ✗ kiểm container runtime (crictl), đĩa, bộ nhớ
  Điểm từ khoá: 0/5
  ⚠ lỗi hay gặp: Khởi động lại node ngay mà chưa nhìn gì
…
[J2] (1–2 năm) 2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?
  tệp: tra-loi-tot-J2.txt  (82 từ)
   ✓ xác định phạm vi: một node hay nhiều node
   ✓ hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)
   ✓ kubectl describe node, đọc Conditions
   ✓ vào node: systemctl status kubelet, journalctl -u kubelet
   ✓ kiểm container runtime (crictl), đĩa, bộ nhớ
  Điểm từ khoá: 5/5
  → Người phỏng vấn sẽ hỏi tiếp: Nếu NotReady cùng lúc ở nhiều node thì bạn đổi hướng nghĩ thế nào?</div>
<p>And a "keyword-stuffed" answer: just a list of words, no sentence, yet the grader still gives 5/5:</p>
<div class="out">[J2] (1–2 năm) 2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?
  tệp: tra-loi-nhoi-tu-khoa-J2.txt  (11 từ)
   ✓ xác định phạm vi: một node hay nhiều node
   ✓ hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)
   ✓ kubectl describe node, đọc Conditions
   ✓ vào node: systemctl status kubelet, journalctl -u kubelet
   ✓ kiểm container runtime (crictl), đĩa, bộ nhớ
  Điểm từ khoá: 5/5
  → Người phỏng vấn sẽ hỏi tiếp: Nếu NotReady cùng lúc ở nhiều node thì bạn đổi hướng nghĩ thế nào?</div>
<p>The lesson: the tool only helps you check "did I mention enough points". A real interviewer listens for <em>reasoning</em> and asks "why" when you merely list. The right way to use it: write your answer in your own words into a file (see the Practice section), run the grader, then <em>read it aloud</em> to a friend — if they cannot follow, neither will the interviewer.</p>

<h3>Related knowledge — where to go next</h3>
<ul>
<li>Request path, admission: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</li>
<li>etcd, quorum, backup, restore: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>. Raft and consensus in more depth will be studied in the <a href="/courses/distributed-systems">Distributed Systems (distributed-systems)</a> course.</li>
<li>Upgrades and drain: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>.</li>
<li>Debugging nodes and the control plane: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>; reading the kubelet log with journalctl: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux &amp; Bash 10.3</a>.</li>
<li>Cluster certificates: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Incidents and on-call will be studied in depth in the <a href="/courses/incident-response">Incident Response</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Large Systems</a> courses.</li>
<li>Which certification, which path: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a>. Roadmap: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-12-3-cau-hoi/06-cham-tra-loi.mjs</code> to see the three J2 samples. Then create the file <code>chay/cka-12-3-cau-hoi/tra-loi-cua-ban.txt</code>, write YOUR answer to question J2 (5–8 sentences in your own words), and run <code>node chay/cka-12-3-cau-hoi/06-cham-tra-loi.mjs J2 tra-loi-cua-ban.txt</code>. Edit until every point is covered and no mistake flag appears. (The grader looks for Vietnamese keywords and for English technical terms such as <code>describe node</code> and <code>journalctl</code>.)</li>
<li>Open <code>kich-ban-quorum.yaml</code> and add a new scenario: a 5-member cluster, 2 alive, the disks of the dead machines intact. Run <code>node chay/cka-12-3-cau-hoi/03-quorum.mjs</code> and read what the decision tree concludes.</li>
<li>Open <code>ke-hoach-tot.yaml</code>, change <code>den: 36</code> of the <code>kubeadm_upgrade_apply</code> step to <code>den: 37</code>, run <code>04-ke-hoach-nang-cap.mjs</code> and find the line that reports the two-minor jump.</li>
<li>Record yourself on your phone for 2 minutes retelling question 1 (the path of <code>kubectl apply</code>), listen back, and count whether all 7 steps of the map in section 3 are there.</li>
</ol>
<p><strong>Done when:</strong> step 1 prints <code>Điểm từ khoá: 5/5</code> for your file; step 2 prints a conclusion for the new scenario (containing the words "ổ đĩa các máy chết còn nguyên"); step 3 prints a line containing "nhảy 2 minor"; in step 4 you tell all 7 steps without looking at the map.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quorum</span><span class="v">The number of members that must agree for etcd to write: ⌊n/2⌋ + 1; a 3-member cluster tolerates 1 loss, a 5-member cluster 2.</span></div>
<div class="kv"><span class="k">Raft</span><span class="v">The consensus protocol by which etcd members agree on a record by majority.</span></div>
<div class="kv"><span class="k">Admission</span><span class="v">The step after authorization: mutating modifies the object, validating checks it and may reject it.</span></div>
<div class="kv"><span class="k">Watch</span><span class="v">How controllers, the scheduler and kubelets listen for changes from the apiserver instead of calling each other.</span></div>
<div class="kv"><span class="k">resourceVersion</span><span class="v">Used to detect two people editing at once: writing with an old number returns 409 Conflict.</span></div>
<div class="kv"><span class="k">drain / cordon</span><span class="v">cordon blocks new pods; drain = cordon + evict running pods; uncordon accepts pods again.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (PDB)</span><span class="v">The house rule "always keep at least N healthy pods"; set too close to the replica count it can make drain hang.</span></div>
<div class="kv"><span class="k">Runbook / on-call</span><span class="v">A step-by-step guide for recurring incidents; on-call is the person paged when something breaks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A cluster-administration interview scores picture and discipline: right names, knowing where to look, knowing the trade-offs — not memorised commands.</li>
<li>Use the 4-step frame: scope → picture → commands/where to look → risk and verification; if you do not know, say so and say how you would find out.</li>
<li>The path of one command: kubectl → apiserver (authentication, authorization, admission, write to etcd) → watch → controllers/scheduler → kubelet; components do not call each other, they go through one door.</li>
<li>With no etcd quorum there are no writes but running pods keep running; tell machines that are only down from lost data, and always keep a rehearsed snapshot off the node.</li>
<li>A zero-downtime upgrade has two layers: the application (replicas, readiness, a sensible PDB) and the control plane (HA); one minor at a time, control plane first, drain–upgrade–uncordon.</li>
<li>A NotReady node at 2 a.m.: scope and latest change first, read evidence before fixing; write down every command.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page on backing up, restoring and operating etcd for Kubernetes — the source for question 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The official upgrade procedure: control plane first, then each node — the source for question 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">drain, PodDisruptionBudget and why a drain can hang.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">The official way to debug a cluster: look at nodes, component logs and common situations — the source for question 4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.6/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery (v3.6)</span><span class="lc-sub">How to restore etcd from a snapshot with etcdutl, per the etcd v3.6 documentation (the v3.5 docs are older and still describe etcdctl restore).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents from many companies — read it to have real stories to tell in interviews.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Câu hỏi phỏng vấn</span>
<h2>Phỏng vấn quản trị cụm không chấm bạn thuộc bao nhiêu lệnh — mà chấm bạn có hình dung đúng cái cụm khi nó đang hỏng hay không</h2>
<p class="lead">Bạn đã dựng, nâng cấp, sao lưu và cứu cụm ở các chương trước. Bài này dạy phần còn thiếu để đi phỏng vấn: <strong>nói ra thành lời</strong> những gì bạn đã làm. Ta luyện bốn câu kinh điển — kể lại đường đi một lệnh <code>kubectl</code>, etcd mất quorum thì sao, nâng cấp cụm không gián đoạn, node NotReady lúc 2 giờ sáng — rồi một ngân hàng 12 câu theo ba cấp độ (thực tập, 1–2 năm, 3 năm trở lên). Học xong bạn có khung 4 bước để trả lời mọi câu quản trị, biết người phỏng vấn nghe điều gì, và tự chấm được câu trả lời của mình bằng chương trình chạy thật.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-12-3-cau-hoi/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-12-3-cau-hoi/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: cụm gồm control plane (ban điều hành: kube-apiserver, etcd, scheduler, controller-manager) và các node chạy kubelet. Khoá này đã mở từng thành phần ra ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2</a> (apiserver), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> (etcd và quorum), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> (nâng cấp) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> (node NotReady). Bài này KHÔNG dạy lại chúng — chỉ luyện cách kể lại ngắn, đúng thứ tự, và trả lời khi bị hỏi "vì sao".</p></div>
<p>Phía người chạy ứng dụng (Pod, Service, probe…) sẽ có bài riêng ở khoá Kubernetes: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3 — Câu hỏi phỏng vấn Kubernetes</a> (đang soạn, sẽ học kỹ ở đó). Bài này chỉ lo phía quản trị cụm. Ôn kỹ thuật phỏng vấn nói chung (kể chuyện, hỏi ngược lại) ở khoá <a href="/courses/interview-prep">Interview Prep</a>.</p>

<h3>1. Người phỏng vấn thật sự nghe điều gì</h3>
<p>Hình dung buổi phỏng vấn thực tập DevOps ở một công ty outsourcing (công ty nhận làm dự án cho khách hàng, như FPT Software). Một số dự án khách hàng tự host (tự đặt máy, tự vận hành) cụm Kubernetes — ngân hàng, viễn thông là những nơi hay gặp, ta nói định tính vì mỗi dự án một khác. Người hỏi không chờ bạn đọc thuộc cờ của <code>kubeadm</code>. Họ nghe ba thứ, và ba thứ này tăng dần theo cấp độ:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cấp 3 — 3 năm trở lên</span><span class="lz-v">Biết ĐÁNH ĐỔI và quy trình: vì sao chọn cách này, rủi ro còn lại là gì, ai duyệt, diễn tập thế nào, khi nào KHÔNG nên làm.</span></div>
<div class="lz-layer"><span class="lz-k">Cấp 2 — 1–2 năm</span><span class="lz-v">Biết CHỖ XEM và LỆNH: cụm hỏng thì nhìn log/lệnh nào trước, theo thứ tự nào, và kiểm lại bằng cách nào.</span></div>
<div class="lz-layer"><span class="lz-k">Cấp 1 — thực tập / fresher</span><span class="lz-v">Gọi ĐÚNG TÊN và đúng THỨ TỰ: ai làm gì, cái nào gọi cái nào; không bịa, và biết nói "em chưa làm thật, nhưng em sẽ tìm ra bằng cách…".</span></div>
</div>
<p>Còn "intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào"? Thường là đọc sổ tay xử lý sự cố (runbook), được cấp quyền chỉ đọc vào cụm, chạy <code>kubectl get</code> và <code>kubectl describe</code> theo hướng dẫn, ngồi cạnh người trực (on-call — người được gọi dậy khi có sự cố) để xem họ làm. Chưa ai giao bạn một mình việc nâng cấp control plane của hệ thống thật. Vì thế câu hỏi dành cho intern hay xoay quanh: "gọi tên các thành phần", "báo x509 là gì", "drain khác cordon thế nào" — đúng ngôn ngữ của những việc bạn sẽ được đứng cạnh xem.</p>

<h3>2. Khung 4 bước trả lời mọi câu quản trị</h3>
<p>Một câu trả lời hay giống một báo cáo sự cố ngắn: bạn không đoán, bạn thu hẹp dần. Dùng cùng một khung cho mọi câu, nhờ vậy khi gặp câu lạ bạn vẫn có chỗ bám:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phạm vi (scope)</span><span class="lz-d">Một node hay nhiều? Một cụm hay mọi cụm? Có thay đổi nào vừa xảy ra không? Hỏi lại người phỏng vấn nếu đề thiếu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bức tranh trong đầu</span><span class="lz-d">Nói ra thành phần nào liên quan (apiserver? etcd? kubelet?) và chúng nối với nhau thế nào. Có thể vẽ lên bảng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lệnh và chỗ xem</span><span class="lz-d">Đúng lệnh, đúng tệp, đúng log: <code>describe</code>, <code>journalctl</code>, <code>crictl</code>, <code>kubeadm certs check-expiration</code>…</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rủi ro và kiểm lại</span><span class="lz-d">Việc này có làm hỏng thêm gì không? Làm xong kiểm bằng cách nào? Ghi lại gì vào ticket?</span></div>
</div>
<p>Một mẹo trung thực: nếu chưa làm thật việc đó thì nói thẳng, rồi nói cách bạn sẽ học/kiểm. Người phỏng vấn thích "em chưa gặp, em sẽ đọc log kubelet rồi hỏi người trực" hơn một câu bịa trôi chảy — vì bịa trong sự cố thật mới là thứ nguy hiểm.</p>

<h3>3. Câu 1 — Kể lại đường đi của một lệnh <code>kubectl apply</code></h3>
<p>Đây là câu "mở màn" phổ biến nhất vì một câu trả lời chạm gần hết các thành phần. Liên tưởng cho dễ nhớ: <strong>cụm là một toà nhà có một quầy lễ tân duy nhất</strong> (kube-apiserver). Mọi yêu cầu — của bạn, của scheduler, của kubelet — đều phải qua quầy: kiểm thẻ (xác thực — authentication), kiểm quyền (phân quyền — authorization), kiểm nội quy (admission — kiểm soát nhận vào). Chỉ lễ tân mới được mở két sắt ghi sổ (etcd). Các bộ phận còn lại không gọi nhau mà <em>đứng nghe</em> lễ tân thông báo thay đổi (watch — theo dõi thay đổi) rồi tự làm phần việc của mình.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl (máy bạn)</div><div class="lz-nsub">Đọc kubeconfig (địa chỉ apiserver + chứng chỉ/token), đọc tệp YAML, dựng yêu cầu HTTPS: đối tượng chưa có thì POST (tạo), đã có thì PATCH (sửa).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver: xác thực</div><div class="lz-nsub">Bạn là ai? Token hoặc user không xác thực được → 401. Chứng chỉ client sai CA thường lỗi ngay ở bắt tay TLS (lỗi x509 / “certificate signed by unknown authority”), trước khi tới được bước này.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver: phân quyền</div><div class="lz-nsub">Bạn có được làm việc này không (RBAC)? Không → 403.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Admission: mutating rồi validating</div><div class="lz-nsub">Mutating (sửa đổi) có thể thêm giá trị mặc định; kiểm schema; rồi validating (kiểm tra) có thể từ chối — ví dụ vượt quota → 403, webhook từ chối.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">etcd: ghi sổ</div><div class="lz-nsub">Chỉ kube-apiserver ghi vào etcd. Ghi xong mới trả "đã tạo" cho bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Controller và scheduler (watch)</div><div class="lz-nsub">Deployment controller tạo ReplicaSet → ReplicaSet controller tạo Pod → scheduler gán node cho Pod. Mỗi bước là một lần GHI qua apiserver.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">kubelet trên node</div><div class="lz-nsub">Thấy Pod được gán cho mình (cũng bằng watch), nhờ container runtime chạy container qua CRI, CNI nối mạng, rồi báo trạng thái ngược lên apiserver.</div></div></div>
</div>
<p>Bảng trên là "đáp án trên giấy". Ta thử nó bằng chương trình. Phần đầu <strong>chạy thật</strong>: <code>kubectl</code> v1.34.1 (chỉ phần client, không cần cụm) sinh ra Deployment, đọc lại bằng js-yaml. Phần sau là <strong>mô phỏng</strong> đường đi trong apiserver — nó đọc chính tệp <code>rbac.yaml</code> để quyết định ai được phép, và dùng một "etcd giả" chỉ là một bảng có số revision. Nó giữ đúng thứ tự xác thực → phân quyền → mutating → kiểm schema → validating → ghi, và các mã 401/403/422/409; nó <em>bỏ qua</em> mạng, TLS (nên ca “ghost → 401” nghĩa là token/user không xác thực được; chứng chỉ sai CA thì đã hỏng từ bắt tay TLS), danh sách đầy đủ plugin admission, và nhiều lần ghi Event/status của cụm thật. Phần mã nằm ở <code>chay/cka-12-3-cau-hoi/02-duong-di.mjs</code>.</p>
<p>Tệp phân quyền mà mô phỏng đọc (một Role cho phép tạo/sửa Deployment ở namespace <code>labflow-a</code>, gắn cho người dùng <code>cuong</code>):</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deploy-editor
  namespace: labflow-a
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: cuong-deploy-editor
  namespace: labflow-a
subjects:
  - kind: User
    name: cuong
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: deploy-editor
  apiGroup: rbac.authorization.k8s.io</code></pre>
<p>Phần chạy thật — kubectl client sinh Deployment:</p>
<div class="out">$ kubectl create deployment web -n labflow-a --image=nginx:1.27 --replicas=2 --dry-run=client -o yaml
đọc lại bằng js-yaml: apps/v1 Deployment/web ns=labflow-a replicas=2 image=nginx:1.27
(lệnh trên KHÔNG đụng cụm: --dry-run=client chỉ dựng đối tượng ở máy bạn)</div>
<p>Lượt 1: <code>cuong</code> áp Deployment. Hãy đọc từng dòng như đọc trên bảng: sáu bước của lễ tân, rồi dòng ghi sổ.</p>
<div class="out">### Lượt 1: cuong apply Deployment web (replicas=2)
&gt; CREATE deployments/web (ns labflow-a) bởi cuong
  1 xác thực      OK (user=cuong)
  2 phân quyền    OK (RoleBinding cuong-deploy-editor → Role deploy-editor cho phép create deployments)
  3 mutating      không sửa gì
  4 kiểm schema   OK
  5 validating    OK (không webhook/quota nào từ chối)
  6 ghi etcd      OK → 201 Created, trả về cho cuong
  rev  1  cuong                      ghi /registry/deployments/labflow-a/web</div>
<p>Sau khi Deployment nằm trong sổ, <strong>không ai gọi ai</strong>: các controller và scheduler nghe thay đổi rồi tự ghi phần của mình — vẫn qua cùng cửa apiserver (mô phỏng cho thấy cả bước "mutating" thêm giá trị mặc định cho Pod: ServiceAccount và toleration 300 giây cho taint not-ready):</p>
<div class="out">  — sau đó mọi thành phần chỉ NGHE (watch) kube-apiserver, rồi ghi lại qua chính kube-apiserver —
  rev  2  system:deployment-controller ghi /registry/replicasets/labflow-a/web-rs
&gt; CREATE pods/web-rs-1 (ns labflow-a) bởi system:replicaset-controller
  1 xác thực      OK (user=system:replicaset-controller)
  2 phân quyền    OK (controller có ClusterRole riêng (không mô phỏng))
  3 mutating      ServiceAccount plugin: thêm serviceAccountName=default; DefaultTolerationSeconds: thêm toleration not-ready 300s
  4 kiểm schema   OK
  5 validating    OK (không webhook/quota nào từ chối)
  6 ghi etcd      OK → 201 Created, trả về cho system:replicaset-controller
  rev  3  system:replicaset-controller ghi /registry/pods/labflow-a/web-rs-1
  rev  4  system:kube-scheduler (binding) ghi /registry/pods/labflow-a/web-rs-1
  rev  5  system:node:w1 (status)    ghi /registry/pods/labflow-a/web-rs-1
  rev  6  system:replicaset-controller ghi /registry/pods/labflow-a/web-rs-2
  rev  7  system:kube-scheduler (binding) ghi /registry/pods/labflow-a/web-rs-2
  rev  8  system:node:w2 (status)    ghi /registry/pods/labflow-a/web-rs-2
Tổng số lần ghi etcd cho MỘT lệnh apply trong mô phỏng này: 8  (cụm thật còn ghi thêm Event, cập nhật status nhiều lần… nên con số thật lớn hơn)
Chỉ kube-apiserver chạm etcd; người ghi (actor) khác nhau nhưng cửa vào là một.</div>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1; máy bạn chạy sẽ ra cùng dòng vì chương trình không dùng số ngẫu nhiên): trong mô phỏng này một lệnh apply sinh 8 lần ghi etcd. Cụm thật còn ghi thêm Event và nhiều lần cập nhật status, nên con số thật lớn hơn — đừng nhớ "8", hãy nhớ <em>chỉ có một cửa ghi</em>.</p>
<p>Ba kiểu thất bại khác nhau cho ba mã khác nhau, và <strong>etcd không bị chạm</strong> (rev vẫn 8):</p>
<div class="out">### Lượt 2: khach (có chứng chỉ nhưng không có RoleBinding) cố apply
&gt; CREATE deployments/web (ns labflow-a) bởi khach
  1 xác thực      OK (user=khach)
  2 phân quyền    THẤT BẠI
  ⇒ 403 Forbidden (khach không có quyền create deployments ở ns labflow-a); etcd không bị chạm (rev 8)
…
### Lượt 3: ghost (token/user không xác thực được) cố apply
&gt; CREATE deployments/web (ns labflow-a) bởi ghost
  1 xác thực      THẤT BẠI
  ⇒ 401 Unauthorized (ghost là token/user không xác thực được); etcd không bị chạm (rev 8)
…
### Lượt 4: cuong apply Deployment thiếu spec.selector
&gt; CREATE deployments/web-hong (ns labflow-a) bởi cuong
  1 xác thực      OK (user=cuong)
  2 phân quyền    OK (RoleBinding cuong-deploy-editor → Role deploy-editor cho phép create deployments)
  3 mutating      không sửa gì
  4 kiểm schema   THẤT BẠI
  ⇒ 422 Unprocessable (spec.selector: Required value); etcd không bị chạm (rev 8)</div>
<p>Lượt cuối là câu hỏi đào sâu hay gặp: hai người cùng sửa một Deployment thì sao? Mỗi đối tượng mang một resourceVersion (số phiên bản của nó trong etcd). Ai ghi sau với số cũ thì bị từ chối 409 Conflict — đó là khoá lạc quan (optimistic locking): không khoá trước, chỉ kiểm lúc ghi.</p>
<div class="out">### Lượt 5: hai người (cùng tài khoản cuong, hai máy) cùng sửa Deployment web — khoá lạc quan bằng resourceVersion
  Cả hai đọc cùng phiên bản, rồi người A ghi trước:
…
  6 ghi etcd      OK → 200 OK, trả về cho cuong
  rev  9  cuong                      ghi /registry/deployments/labflow-a/web
  Người B ghi sau với phiên bản cũ:
…
  6 ghi etcd      THẤT BẠI
  ⇒ 409 Conflict (đối tượng đã đổi: bạn giữ resourceVersion 1, hiện tại là 9)
Sau ba lượt thất bại (401/403/422) etcd vẫn ở rev 8; chỉ lượt 5 (ghi hợp lệ) làm rev tăng lên 9.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kể như thể các thành phần gọi nhau.</strong> Câu "kubectl gửi cho scheduler, scheduler bảo kubelet chạy container" nghe trơn tru nhưng SAI: không có thành phần nào gọi trực tiếp thành phần khác; tất cả nói chuyện qua kube-apiserver và đọc/ghi trạng thái chung. Cũng đừng nói scheduler "tạo" hay "chạy" container: scheduler chỉ ghi quyết định "pod này thuộc node kia"; kubelet mới chạy container. Kể đúng cách: "ai ghi gì vào sổ, ai nghe thấy gì".</p></div>
<p><strong>Ba phiên bản của cùng một câu trả lời.</strong> <em>Thực tập (khoảng 30 giây):</em> "kubectl đọc kubeconfig rồi gửi yêu cầu HTTPS tới kube-apiserver. Apiserver kiểm tra em là ai, em có quyền không, rồi admission, rồi ghi vào etcd. Controller tạo ReplicaSet và Pod, scheduler chọn node, kubelet trên node chạy container." <em>1–2 năm (thêm):</em> nêu mutating trước validating, mã 401/403/422, nói rõ các thành phần theo dõi bằng watch, kubelet gọi container runtime qua CRI và CNI cấp mạng. <em>3 năm trở lên (thêm):</em> resourceVersion và 409, server-side apply so với client-side, webhook chết sẽ chặn bước nào (xem mục sự cố bên dưới), và điều gì vẫn chạy khi apiserver tạm tắt (pod đang chạy không dừng, nhưng không ai tạo/sửa được gì).</p>

<h3>4. Câu 2 — etcd mất quorum thì sao</h3>
<p>Quorum (số thành viên tối thiểu phải đồng ý) của Raft — giao thức đồng thuận mà etcd dùng — là <strong>đa số quá bán</strong>: ⌊n/2⌋ + 1. Liên tưởng: <strong>hội đồng biểu quyết</strong>. Ba người, vắng một thì hai người còn lại vẫn quyết được; vắng hai thì không ai đủ đa số, hội đồng đứng im. Hội đồng đứng im không có nghĩa toà nhà sập — nhưng không ai sửa đổi được sổ cái nữa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Còn đủ quorum không?</span><span class="lz-d">Đếm thành viên còn thông nhau. Đủ → cụm vẫn ghi được; chỉ cần thay thành viên hỏng.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Máy chỉ tắt hay mất dữ liệu?</span><span class="lz-d">Ổ đĩa còn nguyên thì bật lại máy, quorum tự về. KHÔNG cần khôi phục.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Có snapshot không?</span><span class="lz-d">Có → khôi phục bằng <code>etcdutl snapshot restore</code> vào thư mục dữ liệu MỚI (bài 4.3, 4.5). Mất các thay đổi sau lúc chụp.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Không snapshot?</span><span class="lz-d">Còn thành viên giữ dữ liệu → phương án cuối có thể là ép nó thành cụm một thành viên; không còn gì → dựng cụm mới và triển khai lại từ Git.</span></div>
</div>
<p>Chương trình <code>03-quorum.mjs</code> là <strong>mô phỏng</strong> quy tắc đa số theo tài liệu etcd và Kubernetes (không có bầu cử, nhiệm kỳ hay đĩa thật). Bảng quorum — hãy để ý hai hàng 3 và 4:</p>
<div class="out">Số thành viên | quorum | chịu mất tối đa
            1 |      1 | 0
            2 |      2 | 0
            3 |      2 | 1
            4 |      3 | 1
            5 |      3 | 2
            7 |      4 | 3</div>
<p>Cụm 4 thành viên cần 3 người đồng ý nhưng cũng chỉ chịu mất 1 — <strong>giống cụm 3</strong>, mà tốn thêm một máy và thêm một chỗ có thể hỏng. Đó là lý do cụm etcd nên có số thành viên lẻ. Mạng chia đôi cũng được xử lý bằng đa số: cụm 5 chia thành 3 và 2 thì chỉ phía 3 ghi được.</p>
<div class="out">Ghi một bản ghi khi có k thành viên liên lạc được với nhau:
  cụm 3 thành viên, 3 còn thông nhau: COMMIT được (3/3 ≥ 2)
  cụm 3 thành viên, 2 còn thông nhau: COMMIT được (2/3 ≥ 2)
  cụm 3 thành viên, 1 còn thông nhau: KHÔNG commit (1/3 &lt; 2) ⇒ apiserver không ghi được gì
  cụm 4 thành viên, 3 còn thông nhau: COMMIT được (3/4 ≥ 3)
  cụm 4 thành viên, 2 còn thông nhau: KHÔNG commit (2/4 &lt; 3) ⇒ apiserver không ghi được gì
  cụm 5 thành viên, 3 còn thông nhau: COMMIT được (3/5 ≥ 3)
  cụm 5 thành viên, 2 còn thông nhau: KHÔNG commit (2/5 &lt; 3) ⇒ apiserver không ghi được gì
…
Mạng chia đôi cụm 5 thành viên thành hai phía 3 và 2:
  phía 3: COMMIT được (3/5 ≥ 3)
  phía 2: KHÔNG commit (2/5 &lt; 3) ⇒ apiserver không ghi được gì
Hai phía không bao giờ cùng ghi được, vì hai "đa số" luôn chung ít nhất một thành viên.</div>
<p>Và đây là cây quyết định cứu hộ chạy trên năm kịch bản tự đặt trong <code>kich-ban-quorum.yaml</code> (không phải sự cố thật của ai):</p>
<div class="out">Cây quyết định cứu hộ (đọc kich-ban-quorum.yaml):
- Một máy control plane hỏng nguồn, 2/3 còn sống
    ⇒ còn quorum (2/3 ≥ 2): cụm vẫn ghi được → thay thành viên hỏng (member remove rồi member add), không cần snapshot
- Mất điện cả dãy tủ: 2/3 tắt, ổ đĩa còn nguyên
    ⇒ mất quorum (1/3 &lt; 2) nhưng ổ đĩa các máy chết còn nguyên → bật lại máy/etcd, quorum tự quay lại, KHÔNG cần khôi phục
- Hai máy bị xoá nhầm cả ổ đĩa, còn snapshot hôm qua
    ⇒ mất quorum và mất dữ liệu → khôi phục từ snapshot bằng etcdutl snapshot restore (thư mục dữ liệu MỚI), mất các thay đổi sau lúc chụp
- Hai máy mất ổ đĩa, không có snapshot, thành viên còn lại vẫn có dữ liệu
    ⇒ không snapshot nhưng một thành viên còn dữ liệu → phương án cuối: ép nó thành cụm một thành viên (cờ --force-new-cluster của etcd), rồi thêm lại các thành viên khác; đọc tài liệu etcd trước khi làm
- Cụm một control plane: ổ đĩa chết, không snapshot
    ⇒ mất dữ liệu hoàn toàn, không snapshot → chỉ còn dựng cụm mới và triển khai lại từ Git/Helm; đó là lý do snapshot phải nằm NGOÀI node</div>
<p><strong>Nhánh "còn quorum" viết thành lệnh.</strong> Trước hết tìm ra ai hỏng, ai là leader, rồi thay thành viên hỏng — và phải <em>remove trước khi add</em>:</p>
<pre><code class="language-bash">E="--endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
sudo etcdctl $E member list -w table                 # ID, tên, URL peer/client của mọi thành viên
sudo etcdctl $E endpoint status --cluster -w table   # IS LEADER, cỡ DB, lỗi; thành viên chết báo lỗi hoặc thiếu hàng
sudo etcdctl $E member remove &lt;ID-thanh-vien-hong&gt;
sudo etcdctl $E member add cp3 --peer-urls=https://10.0.0.13:2380   # tên và IP là ví dụ</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 control plane của bạn, cần thấy:</strong> <code>member list</code> in một hàng cho mỗi thành viên; <code>endpoint status --cluster</code> có cột <code>IS LEADER</code> với đúng một ô <code>true</code> — thành viên hỏng không có hàng khoẻ (một dòng lỗi hoặc thiếu endpoint). <strong>Vì sao remove trước:</strong> nếu add trước, cụm thành 4 thành viên và cần 3 phiếu trong khi chỉ 2 thành viên khoẻ và thành viên mới chưa vào được, nên có thể bị đứng; sau khi remove thành viên chết, cụm còn 2 thành viên với quorum 2, và add thành viên mới đưa lại về 3. Rồi khởi động etcd trên máy mới với <code>--initial-cluster-state=existing</code>. Với cụm kubeadm có etcd chạy chung (stacked), <code>kubeadm join --control-plane</code> cho control plane mới thường tự thêm thành viên etcd — lệnh tay dành cho lúc bạn tự vận hành etcd. <strong>Đạt khi:</strong> <code>member list</code> có 3 thành viên đều đã started và <code>endpoint status --cluster</code> có đúng một leader.</p></div>
<p><strong>Trong lúc etcd mất quorum thì cụm làm gì?</strong> Đây là phần nhiều người trả lời sót. Các pod đang chạy trên node <em>vẫn chạy tiếp</em> — kubelet đã có thông tin pod và tự giữ container sống. Nhưng không ai tạo, sửa, mở rộng được gì, không ai thay pod chết, và <code>kubectl</code> thường treo hoặc báo hết thời gian vì apiserver không đọc/ghi được etcd. Nên "mất control plane" khác "mất ứng dụng": ứng dụng chưa chắc chết, nhưng bạn mất khả năng điều khiển.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "etcd chạy trên node nào thì sao lưu thư mục đó".</strong> Chép nguyên <code>/var/lib/etcd</code> lúc etcd đang ghi có thể ra bản hỏng, và để bản sao ngay trên cùng đĩa thì mất đĩa là mất cả hai. Cách đúng: <code>etcdctl snapshot save</code> (bản chụp nhất quán), cất RA KHỎI node control plane, kiểm bằng <code>etcdutl snapshot status</code>, và định kỳ diễn tập khôi phục thật. Nhớ thêm: bản chụp chứa cả Secret, nên cất như cất mật khẩu.</p></div>
<p>Một câu hỏi đào sâu của người phỏng vấn senior: "mất quorum thì <em>đọc</em> có được không?". Đừng khẳng định chắc nếu bạn chưa thử: hành vi đọc phụ thuộc cách client yêu cầu đọc, nên câu an toàn là "kubectl thường bị lỗi/treo; em sẽ kiểm bằng <code>etcdctl endpoint health</code> trên từng thành viên". Biết ranh giới của điều mình biết cũng là điểm cộng.</p>

<h3>5. Câu 3 — Nâng cấp cụm không gián đoạn</h3>
<p>Chữ "không gián đoạn" có hai tầng, và người trả lời giỏi tách chúng ra ngay: <strong>tầng ứng dụng</strong> (người dùng web có thấy lỗi không) và <strong>tầng control plane</strong> (kubectl có bị tắt không). Liên tưởng: <strong>drain = mời khách sang phòng khác trước khi sửa phòng</strong>; PodDisruptionBudget (PDB — hạn mức gián đoạn) là nội quy "phải luôn còn ít nhất N khách trong khu này".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">Chuẩn bị</span><span class="lz-d">Đọc ghi chú thay đổi (release notes), thử trên cụm giống production, chụp snapshot etcd, xin change request.</span></div>
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Control plane trước</span><span class="lz-d">Control plane đầu tiên: nâng kubeadm → <code>kubeadm upgrade apply</code> → drain → nâng kubelet/kubectl → uncordon, đúng thứ tự trang kubeadm-upgrade chính thức; các control plane còn lại và worker: <code>kubeadm upgrade node</code> (bài 3.2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Từng worker một</span><span class="lz-d">drain → nâng kubeadm/kubelet → restart kubelet → uncordon (bài 3.3).</span></div>
<div class="lz-step"><span class="lz-k">Sau</span><span class="lz-t">Kiểm cuối</span><span class="lz-d">Mọi node về đúng phiên bản, không còn node bị cordon, pod khoẻ, add-on tương thích. Ghi lại.</span></div>
</div>
<p>Các quy tắc đứng sau thứ tự đó (theo tài liệu kubeadm upgrade và chính sách lệch phiên bản): chỉ nâng <strong>từng bản minor một</strong>; kubelet <strong>không được mới hơn</strong> kube-apiserver; vì vậy control plane luôn đi trước worker. Chương trình <code>04-ke-hoach-nang-cap.mjs</code> là <strong>mô phỏng</strong> bộ kiểm các quy tắc ấy cho cụm 3 máy ảo của khoá (cp1, w1, w2), đọc <code>cum-nang-cap.yaml</code>, <code>pdb-web.yaml</code> và hai tệp kế hoạch. Nó giữ năm quy tắc (một minor mỗi lần, kubelet không mới hơn apiserver, drain trước khi đụng kubelet và uncordon sau — worker thì drain trước cả <code>upgrade node</code>, còn control plane đầu tiên thì <code>upgrade apply</code> → drain → kubelet → uncordon —, snapshot trước, PDB chặn drain) và bỏ qua tải gói, chứng chỉ, thời gian chạy; pod mới được coi là sẵn sàng ngay. Số patch cố ý không nêu — hãy tra trang phát hành chính thức khi làm thật.</p>
<p>PDB của ứng dụng <code>web</code> đọc từ tệp:</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web-pdb
  namespace: labflow-a
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: web</code></pre>
<p>Kế hoạch A (đúng) khi <code>web</code> có 3 replica — drain di dời từng pod mà luôn còn ít nhất 2 pod khoẻ:</p>
<div class="out">## Kế hoạch A (đúng): 1.35 → 1.36, snapshot trước, control plane trước, từng worker một
   cụm: cp1=1.35, w1=1.35, w2=1.35; ứng dụng web: 3 replica, PDB web-pdb minAvailable=2
  ✓  1. snapshot_etcd
  ✓  2. kubeadm_upgrade_apply cp1 → 1.36
  ✓  3. drain cp1 (đã di dời 0 pod web; 3/3 pod web vẫn khoẻ)
  ✓  4. nang_kubelet cp1 → 1.36
  ✓  5. uncordon cp1
  ✓  6. drain w1 (đã di dời 1 pod web; 3/3 pod web vẫn khoẻ)
  ✓  7. kubeadm_upgrade_node w1 → 1.36
  ✓  8. nang_kubelet w1 → 1.36
  ✓  9. uncordon w1
  ✓ 10. drain w2 (đã di dời 3 pod web; 3/3 pod web vẫn khoẻ)
  ✓ 11. kubeadm_upgrade_node w2 → 1.36
  ✓ 12. nang_kubelet w2 → 1.36
  ✓ 13. uncordon w2
  ⇒ 0 vi phạm</div>
<p><strong>Vì sao drain w2 đuổi được cả 3 pod mà PDB đòi <code>minAvailable: 2</code>?</strong> Thật ra drain đuổi từng pod một và chờ pod mới Ready (qua readiness) rồi mới đuổi tiếp, nên luôn còn 2 pod khoẻ; mô phỏng gộp bước chờ này cho gọn và coi pod mới sẵn sàng ngay.</p>
<p>Cùng kế hoạch nhưng <code>web</code> chỉ có 2 replica trong khi PDB đòi <code>minAvailable: 2</code>: số pod "được phép mất" là 0, nên drain treo mãi. Đây là lỗi thật mà nhiều đội mắc — PDB và số replica phải cùng được thiết kế:</p>
<div class="out">## Kế hoạch A (đúng): 1.35 → 1.36, snapshot trước, control plane trước, từng worker một
   cụm: cp1=1.35, w1=1.35, w2=1.35; ứng dụng web: 2 replica, PDB web-pdb minAvailable=2
  ✓  1. snapshot_etcd
  ✓  2. kubeadm_upgrade_apply cp1 → 1.36
  ✓  3. drain cp1 (đã di dời 0 pod web; 2/2 pod web vẫn khoẻ)
  ✓  4. nang_kubelet cp1 → 1.36
  ✓  5. uncordon cp1
  ✗  6. drain w1: TREO — PDB web-pdb cho phép 0 lần đuổi thêm (còn 1 pod web trên w1, 2 khoẻ, minAvailable=2)
  ⇒ DỪNG: drain treo thì người vận hành phải chờ/xử lý (tăng replica hoặc nới PDB), KHÔNG đi tiếp sang bước nâng node
  ⇒ 1 vi phạm</div>
<p>Kế hoạch B là của người vội: bắt đầu thay đổi mà chưa có snapshot, nâng kubelet worker trước control plane, nhảy hai minor một lần, quên drain:</p>
<div class="out">## Kế hoạch B (của người vội): không snapshot, worker trước, nhảy hai minor, quên drain
   cụm: cp1=1.35, w1=1.35, w2=1.35; ứng dụng web: 3 replica, PDB web-pdb minAvailable=2
  ✗  1. nang_kubelet w1 → 1.36: bước thay đổi đầu tiên mà CHƯA có snapshot etcd
  ✗  1. nang_kubelet w1 → 1.36: kubelet mới hơn kube-apiserver (1.35) — vi phạm chính sách lệch phiên bản
  ✗  2. kubeadm_upgrade_apply cp1 → 1.37: nhảy 2 minor một lần — kubeadm chỉ nâng từng minor (đang ở 1.35)
  ✓  3. drain cp1 (đã di dời 0 pod web; 3/3 pod web vẫn khoẻ)
  ✓  4. nang_kubelet cp1 → 1.37
  ✓  5. uncordon cp1
  ✗  6. kubeadm_upgrade_node w2 → 1.37: node CHƯA drain/cordon — pod đang chạy bị khởi động lại ngoài tầm kiểm soát
  ✗  7. nang_kubelet w2 → 1.37: restart kubelet khi node CHƯA cordon/drain
  ✗ kết thúc: node chưa về đích 1.37 hoặc còn cordon: w1(kubelet 1.36)
  ⇒ 6 vi phạm</div>
<p>Còn tầng control plane? Cụm lab của khoá chỉ có <strong>một</strong> control plane, nên lúc kube-apiserver được thay, API tắt trong chốc lát (pod đang chạy vẫn chạy). Muốn API không tắt, cần control plane sẵn sàng cao: nhiều kube-apiserver sau một load balancer (bộ cân bằng tải) và nâng từng máy một (bài 2.5).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "nâng cấp là chuyện lúc rảnh mới làm".</strong> Mỗi bản minor chỉ được vá khoảng một năm; theo trang phát hành lúc soạn (08/12/2026) dự án duy trì ba nhánh mới nhất là 1.37, 1.36, 1.35. Cụm đứng yên là cụm dần mất vá bảo mật, và nâng một lần nhảy nhiều minor là không được phép — bạn phải đi từng bước. Hãy coi nâng cấp là <em>lịch</em> (mỗi vài tháng), không phải sự kiện.</p></div>
<p><strong>Câu trả lời mẫu (1–2 năm → 3 năm):</strong> "Em tách hai tầng. Ứng dụng: nhiều replica, readiness probe, PDB hợp lý để drain không chặn. Control plane: nhiều apiserver sau load balancer. Quy trình: đọc release notes, thử ở cụm staging, snapshot etcd, nâng từng minor một — control plane trước, rồi từng worker (drain, nâng, uncordon) — và kiểm cuối. Nếu hỏng giữa chừng em dừng lại, không chạy tiếp, và có snapshot để quay về."</p>

<h3>6. Câu 4 — Một node NotReady lúc 2 giờ sáng: bạn làm gì đầu tiên</h3>
<p>Điện thoại reo lúc 2 giờ sáng: một node NotReady. Câu "đầu tiên" thực chất kiểm tra <strong>kỷ luật</strong>, không phải kiến thức lệnh. Việc đầu tiên đúng là <em>chưa gõ lệnh sửa nào</em>: xác định <strong>phạm vi</strong> (một node hay nhiều? kubectl còn trả lời không?) và hỏi <strong>gần đây ai đổi gì</strong>. Lý do: một node hỏng là sự cố của node; nhiều node cùng hỏng gần như chắc chắn có nguyên nhân CHUNG (mạng, chứng chỉ, đồng hồ, thay đổi hàng loạt) — reboot từng node chỉ làm mất dấu vết.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">kubectl còn trả lời?</span><span class="lz-d">Không → vấn đề ở đường vào cụm/control plane, chưa phải ở node (bài 10.3).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Bao nhiêu node?</span><span class="lz-d">Tất cả worker cùng hỏng → tìm nguyên nhân chung + thay đổi gần nhất. Một node → cục bộ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">describe node</span><span class="lz-d">Đọc Conditions: Ready là True, False hay Unknown? Có DiskPressure/MemoryPressure không? Đọc Events.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Vào node</span><span class="lz-d"><code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code>, <code>crictl ps</code>, <code>df -h</code>, <code>free -h</code> (bài 10.2).</span></div>
</div>
<p>Chương trình <code>05-hai-gio-sang.mjs</code> là <strong>mô phỏng</strong>: nó không phải thuật toán của Kubernetes mà là quy tắc tay nghề của khoá (bài 10.1, 10.2), chạy trên dữ liệu GIẢ LẬP tự đặt trong <code>kich-ban-2h-sang.yaml</code> — không phải output của kubectl. Ý nghĩa Ready=True/False/Unknown theo trang node-status của Kubernetes: Unknown nghĩa là control plane không nghe được kubelet (quá <code>node-monitor-grace-period</code>, mặc định 50 giây); False nghĩa là kubelet tự báo chưa sẵn sàng. Kịch bản một node im lặng, và kịch bản hai worker cùng hỏng sau một thay đổi mạng, rồi kubectl không trả lời:</p>
<div class="out">Kịch bản 1: một worker im lặng
  Phạm vi : 1/3 node (w2) NotReady, kubectl vẫn trả lời → vấn đề CỤC BỘ ở node đó
  Bước 1  : kubectl describe node w2 → đọc Conditions (Ready, MemoryPressure, DiskPressure, PIDPressure) và Events
  Bước 2  : Ready=Unknown: control plane KHÔNG nghe được kubelet → ssh w2: systemctl status kubelet; journalctl -u kubelet -n 50; sudo crictl ps
  Bước 3  : Pod trên node chưa bị đuổi ngay (toleration mặc định 300 giây cho taint not-ready/unreachable) → có vài phút để nhìn kỹ
  ĐỪNG    : reboot ngay khi chưa đọc log (mất bằng chứng); kubectl delete node làm bước đầu tiên</div>
<div class="out">Kịch bản 3: cả hai worker cùng NotReady sau thay đổi mạng
  Phạm vi : TẤT CẢ 2 worker cùng NotReady, control plane còn trả lời → nguyên nhân CHUNG (mạng/CNI, đồng hồ, load balancer, đường tới apiserver), không phải 2 sự cố riêng lẻ
  Bước 1  : Bắt đầu từ thay đổi gần nhất: "21:30 hôm qua: đổi cấu hình CNI" — hoàn tác hoặc đọc log của đúng thành phần đó trước
  Bước 2  : kubectl get --raw='/readyz?verbose' để xem control plane có khoẻ không
  Bước 3  : Chọn MỘT worker, ssh vào, journalctl -u kubelet -n 50: lỗi chung hay lỗi riêng?
  ĐỪNG    : reboot lần lượt từng node (làm mất dấu vết chung); xoá và join lại node khi chưa biết nguyên nhân
…
Kịch bản 4: kubectl không trả lời
  Phạm vi : chính kubectl/kube-apiserver không trả lời → vấn đề nằm ở đường vào cụm hoặc control plane, CHƯA phải ở node nào
  Bước 1  : Thử từ máy khác/kubeconfig khác để loại trừ lỗi máy mình (kubectl config current-context)
  Bước 2  : Vào máy control plane: sudo crictl ps -a (kube-apiserver, etcd có chạy không?) và journalctl -u kubelet -n 50
  Bước 3  : Nghi theo thứ tự: chứng chỉ hết hạn (x509), etcd mất quorum/đĩa đầy, manifest static pod bị sửa sai, load balancer tới apiserver
  ĐỪNG    : chạy kubeadm certs renew khi chưa biết lỗi có phải chứng chỉ; xoá thư mục /var/lib/etcd</div>
<p>Hai điều đáng nhớ để nói với người phỏng vấn. Một: pod trên node NotReady <em>không bị đuổi ngay</em> — taint not-ready/unreachable có toleration mặc định 300 giây, nên bạn có vài phút để nhìn kỹ (riêng áp lực đĩa/bộ nhớ thì chính kubelet có thể đuổi pod theo ngưỡng eviction). Hai: mọi lệnh bạn gõ vào lúc 2 giờ sáng nên được <em>ghi lại</em> vào ticket — vì 8 giờ sáng người khác phải hiểu bạn đã làm gì.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời "em reboot node" hoặc "em xoá node rồi join lại" làm bước đầu.</strong> Cả hai đều xoá bằng chứng (log trong bộ nhớ, trạng thái tiến trình) trước khi bạn hiểu chuyện gì xảy ra, và nếu nguyên nhân là chung cho nhiều node thì bạn sẽ lặp lại cái hỏng ở từng node. Reboot có chỗ đứng — sau khi đã đọc log và biết vì sao. Câu mở đầu tốt: "Em xác định phạm vi trước: một hay nhiều node, và gần đây đổi gì."</p></div>

<h3>Ngân hàng 12 câu theo cấp độ</h3>
<p>Mười hai câu dưới đây nằm trong tệp <code>cau-hoi.yaml</code> — chương trình <code>01-ngan-hang.mjs</code> đọc nó (và <code>rbac.yaml</code>, <code>pdb-web.yaml</code>) bằng js-yaml:</p>
<div class="out">Ngân hàng: 12 câu

== intern/fresher (4 câu) ==
  I1 [control-plane] 4 ý chính, 1 lỗi hay gặp
  I2 [chung-chi] 5 ý chính, 1 lỗi hay gặp
  I3 [bao-tri-node] 5 ý chính, 1 lỗi hay gặp
  I4 [static-pod] 3 ý chính, 1 lỗi hay gặp

== 1–2 năm (4 câu) ==
  J1 [duong-di-kubectl] 6 ý chính, 2 lỗi hay gặp
  J2 [node-notready] 5 ý chính, 2 lỗi hay gặp
  J3 [sao-luu-etcd] 5 ý chính, 1 lỗi hay gặp
  J4 [pod-pending] 4 ý chính, 1 lỗi hay gặp

== 3+ năm (4 câu) ==
  S1 [etcd-quorum] 5 ý chính, 2 lỗi hay gặp
  S2 [nang-cap] 6 ý chính, 2 lỗi hay gặp
  S3 [admission-webhook] 5 ý chính, 1 lỗi hay gặp
  S4 [tu-host-hay-managed] 4 ý chính, 1 lỗi hay gặp
…
Tổng số ý chính cần nói: 57; trung bình 4.8 ý/câu
Câu thiếu "đào sâu" / "lỗi hay gặp" / "ý chính": 0</div>
<p>Tệp YAML của một câu (J2, câu "node NotReady") để bạn thấy cấu trúc: mỗi ý chính có các mẫu từ khoá, kèm lỗi hay gặp và câu đào sâu. Chương trình chấm ở mục "Chạy thử" dùng đúng cấu trúc này:</p>
<pre><code class="language-yaml">- id: J2
  cap: junior
  chu_de: node-notready
  hoi: "2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?"
  y_chinh:
    - { y: "xác định phạm vi: một node hay nhiều node", phai: ["phạm vi|một node hay|bao nhiêu node|nhiều node"] }
    - { y: "hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)", phai: ["đổi gì|thay đổi|change|vừa (nâng cấp|vá)"] }
    - { y: "kubectl describe node, đọc Conditions", phai: ["describe node", "conditions?"] }
    - { y: "vào node: systemctl status kubelet, journalctl -u kubelet", phai: ["journalctl", "systemctl"] }
    - { y: "kiểm container runtime (crictl), đĩa, bộ nhớ", phai: ["crictl|containerd", "đĩa|disk|bộ nhớ|memory"] }
  loi_hay_gap:
    - { loi: "Khởi động lại node ngay mà chưa nhìn gì", bat: ["reboot (ngay|luôn)|khởi động lại (ngay|luôn)"] }
    - { loi: "Xoá node khỏi cụm làm bước đầu", bat: ["xoá node (trước|đầu)|kubectl delete node (trước|đầu)"] }
  dao_sau: "Nếu NotReady cùng lúc ở nhiều node thì bạn đổi hướng nghĩ thế nào?"</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Phỏng vấn viên thường hỏi để biết bạn có hiểu "cách làm của người lớn" không. Với cụm tự host ở ngân hàng hay khách hàng doanh nghiệp, các thói quen sau gần như luôn có (định tính — mỗi nơi một khác):</p>
<ul>
<li><strong>Cấu hình trong Git:</strong> tệp cấu hình kubeadm, manifest add-on, chính sách quota đều nằm trong kho mã, thay đổi qua pull request.</li>
<li><strong>Nâng cấp theo lịch:</strong> có lịch rõ (vì mỗi bản minor chỉ được vá khoảng một năm), thử ở môi trường giống thật trước, có change request (phiếu xin thay đổi) trước khi động vào control plane.</li>
<li><strong>Sao lưu etcd tự động ra ngoài cụm</strong> và <strong>diễn tập khôi phục định kỳ</strong> — bản sao chưa từng khôi phục thử thì chưa phải là bản sao.</li>
<li><strong>Cảnh báo chứng chỉ sắp hết hạn</strong> (chứng chỉ do kubeadm cấp có hạn một năm) để không phải gặp lỗi x509 lúc nửa đêm.</li>
<li><strong>Runbook</strong> (sổ tay xử lý) cho các sự cố lặp lại như node NotReady: bước nào làm trước, ai được gọi, khi nào leo thang.</li>
<li><strong>Quyền cluster-admin chỉ vài người</strong>, và có lối vào khẩn cấp (break-glass) được ghi lại mỗi lần dùng.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane (apiserver, etcd), nhưng nâng phiên bản, add-on, quota, lập lịch và chi phí vẫn là việc của đội. "Managed" không có nghĩa "hết việc".</li>
</ul>

<h3>Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng cụm</h3>
<p>cuongthai.com không có cụm: Cloudflare → nginx → Docker Compose trên một VPS, ảnh build ở máy nhà rồi VPS kéo về và tráo, deploy bằng script <code>deploy-nha.sh</code>. Vậy bốn câu hỏi của bài này có "bản tương đương" nào? Bảng dưới là liên tưởng để bạn kể chuyện của chính mình khi phỏng vấn:</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Ở cuongthai.com hôm nay</th><th>Khi nào cụm mới đáng</th></tr></thead>
<tbody>
<tr><td>Đường đi một lệnh kubectl</td><td>Script deploy chạy một chuỗi cố định: kéo ảnh, tráo container, smoke-test các route GET cốt lõi. Một "cửa" là script, một người cầm lái.</td><td>Khi nhiều đội/nhiều dịch vụ cần một cửa chung có phân quyền và kiểm nội quy (apiserver).</td></tr>
<tr><td>etcd mất quorum</td><td>Chỉ một bản PostgreSQL trên một VPS: không có "quorum", mất đĩa là mất. Câu hỏi tương đương: bản sao PostgreSQL nằm NGOÀI VPS chưa, và đã diễn tập khôi phục chưa? (Bài chỉ đặt câu hỏi, không khẳng định gì về hiện trạng.)</td><td>Khi cần control plane tự chịu mất một máy mà vẫn chạy (3 thành viên etcd).</td></tr>
<tr><td>Nâng cấp không gián đoạn</td><td>18/08/2026: dựng nhầm Dockerfile (nền Alpine/musl, engine Prisma bản glibc) — build, đẩy, tráo đều xanh, rồi backend khởi động lại vô tận, API 502 khoảng bảy phút. Bài học "build xanh không có nghĩa là ảnh chạy được" → thêm chốt kiểm trước khi đẩy.</td><td>Rolling update + readiness probe giữ pod cũ khi pod mới chưa sẵn sàng; nhưng nó KHÔNG chặn được lỗi nghiệp vụ "chạy được mà sai".</td></tr>
<tr><td>Node NotReady 2 giờ sáng</td><td>Chỉ một máy: nó chết là web chết, không có node khác để chuyển sang. Đĩa tụt còn 1,8 GB ngày 18/08/2026 làm một lần deploy chết giữa chừng — đúng họ hàng của DiskPressure.</td><td>Khi cần pod tự chuyển sang máy khác (mặc định sau khoảng 300 giây theo toleration) thay vì người dậy lúc 2 giờ sáng.</td></tr>
<tr><td>Hai người cùng thao tác</td><td>03/07 và 06/07/2026: hai quy trình deploy đua nhau → bỏ deploy-khi-push, chỉ một script chạy tay.</td><td>Cụm: 409 Conflict chặn ghi đè một đối tượng, nhưng KHÔNG chặn hai kỹ sư cùng chạy lệnh nâng cấp — phần đó là quy trình (change request, một người cầm lái).</td></tr>
</tbody>
</table>
<p>Kết luận trung thực: <strong>một VPS + Compose + script vẫn đủ</strong> khi hệ thống nhỏ, một đội, chấp nhận vài phút gián đoạn khi bảo trì. Cụm tự quản trị đáng khi phải đặt hạ tầng trong trung tâm dữ liệu của khách (quy định, ngân hàng, viễn thông), nhiều đội dùng chung, nhiều dịch vụ cần tự phục hồi và triển khai không gián đoạn — và công ty chấp nhận trả giá bằng người trực, diễn tập và lịch nâng cấp. Còn chỉ cần "Kubernetes mà không muốn lo control plane" thì managed thường hợp hơn tự dựng.</p>

<h3>Sự cố thật và góc kẻ xấu</h3>
<ul>
<li><strong>Reddit, 14/03/2023 ("Pi-Day"):</strong> sự cố khi nâng cụm từ 1.23 lên 1.24 — nhãn <code>node-role.kubernetes.io/master</code> không còn như trước nên cấu hình Calico chọn nhầm node. Bài học cho câu 3: <em>đọc thay đổi của bản mới trước khi nâng</em> và thử ở cụm giống thật. Bài viết gốc nằm trong danh mục k8s.af (link ở cuối bài); mức chi tiết ở đây chỉ như đã kiểm ở khoá Kubernetes.</li>
<li><strong>Datadog, 08/03/2023:</strong> một bản vá systemd trên node ảnh hưởng tới route do Cilium quản lý. Bài học cho câu 3 và 4: vá hệ điều hành <em>cũng là thay đổi của cụm</em>; vá dần từng nhóm node, không vá cả cụm một lúc.</li>
<li><strong>Webhook admission chết làm cả cụm không tạo được pod</strong> (theo tài liệu về failurePolicy — chính sách khi webhook lỗi): với <code>failurePolicy: Fail</code>, nếu apiserver không gọi được webhook thì yêu cầu bị từ chối. Nếu webhook áp lên cả pod của chính dịch vụ webhook thì không thể tạo lại nó — vòng luẩn quẩn. Cơ chế chặn được: loại namespace hệ thống bằng namespaceSelector, nhiều replica + PDB, hoặc ValidatingAdmissionPolicy (chạy trong apiserver). Cơ chế KHÔNG chặn được: một webhook đặt đúng nhưng chính nó bị hỏng cấu hình. Gỡ kẹt: đối tượng cấu hình webhook không bị chính webhook chặn nên có thể xoá (xem bài 11.3).</li>
<li><strong>Chứng chỉ cụm hết hạn:</strong> chứng chỉ client do kubeadm cấp hết hạn sau một năm; khi hết, <code>kubectl</code> báo lỗi x509. Chuyện kinh điển ở nhiều đội — ta kể định tính, không gắn tên công ty. Cơ chế chặn được: <code>kubeadm upgrade</code> tự gia hạn, cảnh báo sớm, <code>kubeadm certs renew</code> (bài 5.2).</li>
<li><strong>Góc kẻ xấu:</strong> ai đọc được etcd (hoặc tệp snapshot) thì đọc được mọi Secret — mặc định chúng chỉ là base64, không phải mã hoá (bật EncryptionConfiguration ở bài 5.5). Tệp <code>admin.conf</code> bị lộ nghĩa là người khác là cluster-admin; chứng chỉ client không thu hồi từng cái một cách đơn giản, nên giảm rủi ro bằng ít cluster-admin, chứng chỉ ngắn hạn qua CSR (bài 5.3, 5.4), và cất snapshot như cất mật khẩu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Mỗi câu có: câu trả lời mẫu ngắn, câu đào sâu "vì sao", và lỗi trả lời hay gặp. Bốn câu chính (J1, J2, S1, S2) đã có bài giải đầy đủ ở các mục 3–6; ở đây chỉ gọn lại.</p>
<h4>Cấp 1 — thực tập / fresher</h4>
<p><strong>I1. Control plane gồm những gì, mỗi thành phần làm gì?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "kube-apiserver là cửa duy nhất vào cụm. etcd lưu toàn bộ trạng thái cụm. scheduler chọn node cho pod chưa có chỗ. controller-manager chạy các vòng đối soát, thấy thực tế lệch mong muốn thì sửa. Trên mỗi node, kubelet chạy pod."</li>
<li><strong>Đào sâu:</strong> thành phần nào duy nhất nói chuyện với etcd? (kube-apiserver.)</li>
<li><strong>Lỗi hay gặp:</strong> nói scheduler chạy pod; nghĩ etcd chứa cả dữ liệu ứng dụng (nó chỉ chứa đối tượng của cụm).</li>
</ul>
<p><strong>I2. <code>kubectl</code> báo <code>x509: certificate has expired or is not yet valid</code>. Bạn nghĩ gì, làm gì?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "Nghi chứng chỉ hết hạn — kubeadm cấp chứng chỉ có hạn một năm. Em chạy <code>kubeadm certs check-expiration</code>, rồi <code>kubeadm certs renew all</code>, khởi động lại các static pod control plane để nạp chứng chỉ mới, và chép <code>admin.conf</code> mới thành kubeconfig của em."</li>
<li><strong>Đào sâu:</strong> còn nếu là "not yet valid" thì sao? (Đồng hồ máy lệch — kiểm giờ/NTP, vì chứng chỉ chưa tới ngày có hiệu lực theo đồng hồ của máy đang kiểm.)</li>
<li><strong>Lỗi hay gặp:</strong> chỉ restart kubelet rồi coi như xong; quên rằng lỗi có thể nằm ở kubeconfig cũ trên máy mình.</li>
</ul>
<p><strong>I3. cordon khác drain thế nào?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "cordon chỉ đánh dấu node không nhận pod mới. drain là cordon rồi đuổi (evict) các pod đang chạy sang node khác, tôn trọng PodDisruptionBudget; thường cần <code>--ignore-daemonsets</code> và <code>--delete-emptydir-data</code>. Bảo trì xong thì uncordon."</li>
<li><strong>Đào sâu:</strong> vì sao drain có thể treo mãi? (PDB không cho đuổi thêm; pod không thuộc controller nào cần <code>--force</code>.) Bạn làm gì? (Đọc thông báo lỗi để biết pod nào chặn; tăng replica hoặc điều chỉnh PDB — như mô phỏng ở mục 5.)</li>
<li><strong>Lỗi hay gặp:</strong> nghĩ cordon cũng xoá pod; dùng <code>--force --delete-emptydir-data</code> bừa làm mất dữ liệu tạm.</li>
</ul>
<p><strong>I4. Static pod là gì, vì sao kubeadm chạy kube-apiserver bằng static pod?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "Là pod mà kubelet tự đọc từ manifest trong <code>/etc/kubernetes/manifests</code> và tự chạy, không cần apiserver. Nhờ vậy dựng được control plane từ máy trắng mà không bị 'con gà và quả trứng': chưa có apiserver thì ai tạo pod apiserver?"</li>
<li><strong>Đào sâu:</strong> gõ sai một dòng trong manifest kube-apiserver thì sao? (Kubelet không dựng được container đúng → apiserver không lên → kubectl không trả lời; xem <code>crictl ps -a</code> và <code>journalctl -u kubelet</code> trên node — bài 10.3.)</li>
<li><strong>Lỗi hay gặp:</strong> tưởng <code>kubectl delete pod</code> dừng được static pod (pod "gương" bị tạo lại; muốn dừng phải đưa tệp ra khỏi thư mục manifests).</li>
</ul>
<h4>Cấp 2 — 1–2 năm</h4>
<p><strong>J1. Kể lại đường đi của <code>kubectl apply -f deployment.yaml</code>.</strong> → xem mục 3.</p>
<ul>
<li><strong>Mẫu (ngắn):</strong> kubectl → apiserver (xác thực, phân quyền, admission mutating rồi validating) → etcd → controller/scheduler theo dõi và ghi lại qua apiserver → kubelet chạy pod qua CRI.</li>
<li><strong>Đào sâu:</strong> mã nào ở bước nào? (401 xác thực, 403 phân quyền hoặc admission từ chối, 422 sai schema, 409 xung đột phiên bản.) Hai người sửa cùng đối tượng thì sao? (resourceVersion, người ghi sau với số cũ nhận 409.)</li>
<li><strong>Lỗi hay gặp:</strong> kể như các thành phần gọi nhau; nói scheduler chạy container.</li>
</ul>
<p><strong>J2. Node NotReady lúc 2 giờ sáng — việc đầu tiên?</strong> → xem mục 6.</p>
<ul>
<li><strong>Mẫu (ngắn):</strong> "Xác định phạm vi và hỏi gần đây đổi gì, rồi <code>kubectl describe node</code> đọc Conditions, rồi vào node xem kubelet, container runtime, đĩa, bộ nhớ."</li>
<li><strong>Đào sâu:</strong> nhiều node cùng NotReady thì đổi hướng nghĩ thế nào? (Nguyên nhân chung: mạng/CNI, đồng hồ, load balancer, thay đổi hàng loạt.)</li>
<li><strong>Lỗi hay gặp:</strong> reboot ngay; xoá node làm bước đầu.</li>
</ul>
<p><strong>J3. Bạn sao lưu etcd thế nào, và biết bản sao dùng được ra sao?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "<code>etcdctl snapshot save</code> với <code>--endpoints</code> và ba cờ chứng chỉ <code>--cacert --cert --key</code>, ghi ra một tệp; chép tệp RA KHỎI node control plane; kiểm bằng <code>etcdutl snapshot status</code>; định kỳ diễn tập khôi phục ở máy thử. Tệp chứa cả Secret nên phải bảo vệ."</li>
<li><strong>Đào sâu:</strong> vì sao khôi phục bằng <code>etcdutl</code> chứ không <code>etcdctl</code>? (Dùng etcdctl cho restore/status đã deprecated — không khuyến khích — từ etcd v3.5 và bị gỡ ở v3.6, nên từ v3.6 chỉ dùng được <code>etcdutl</code>; <code>etcdctl snapshot save</code> vẫn còn. etcdutl thao tác trực tiếp trên tệp.)</li>
<li><strong>Lỗi hay gặp:</strong> chép <code>/var/lib/etcd</code> lúc đang chạy; sao lưu mà chưa từng thử khôi phục; để bản sao cùng đĩa với etcd.</li>
</ul>
<p><strong>J4. Pod Pending mãi. Phía cụm có thể do đâu?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "Em <code>describe pod</code> xem Events, thường có <code>FailedScheduling</code>. Nguyên nhân: không node nào đủ CPU/bộ nhớ theo requests; node có taint mà pod không có toleration; nodeSelector/affinity không khớp; PVC chưa gắn được."</li>
<li><strong>Đào sâu:</strong> quota namespace đầy thì pod Pending hay bị từ chối? (Bị từ chối ngay lúc tạo, 403 vượt quota — Deployment vẫn nhận nhưng ReplicaSet không tạo được pod; xem sự kiện của ReplicaSet.)</li>
<li><strong>Lỗi hay gặp:</strong> nhầm Pending với CrashLoopBackOff; đòi xem log của pod Pending (chưa có container nên chưa có log).</li>
</ul>
<h4>Cấp 3 — 3 năm trở lên</h4>
<p><strong>S1. Cụm 3 control plane, etcd mất quorum — chuyện gì xảy ra, cứu thế nào?</strong> → xem mục 4.</p>
<ul>
<li><strong>Mẫu (ngắn):</strong> "Quorum là đa số; 3 thành viên chịu mất 1. Mất 2 thì không ghi được, nhưng pod đang chạy vẫn chạy. Phân biệt máy tắt tạm (bật lại) với mất dữ liệu (khôi phục từ snapshot bằng etcdutl vào thư mục mới)."</li>
<li><strong>Đào sâu:</strong> vì sao 4 thành viên không chịu lỗi hơn 3? Mạng chia 3/2 trong cụm 5 thì phía nào ghi được? (Phía 3 — hai "đa số" luôn chung một thành viên nên không có hai phía cùng ghi.)</li>
<li><strong>Đào sâu:</strong> còn quorum nhưng một thành viên chết — tìm và thay thế thế nào? (<code>etcdctl member list -w table</code> và <code>endpoint status --cluster -w table</code> kèm ba cờ chứng chỉ cho biết ai là leader, ai hỏng; rồi <code>member remove</code> trước, <code>member add</code> sau — xem mục 4.)</li>
<li><strong>Lỗi hay gặp:</strong> nghĩ số chẵn tốt hơn; dựng lại cụm từ đầu mà không nghĩ tới snapshot.</li>
</ul>
<p><strong>S2. Thiết kế quy trình nâng cấp lên minor mới mà người dùng không thấy gián đoạn.</strong> → xem mục 5.</p>
<ul>
<li><strong>Mẫu (ngắn):</strong> release notes + thử staging + snapshot; từng minor một, control plane trước; mỗi node drain–nâng–uncordon; ứng dụng có nhiều replica, readiness, PDB; control plane HA.</li>
<li><strong>Đào sâu:</strong> sự cố Reddit 2023 dạy gì? (Đọc thay đổi của bản mới — một nhãn đổi tên làm cấu hình chọn nhầm.)</li>
<li><strong>Lỗi hay gặp:</strong> nhảy cóc nhiều minor; nâng worker trước control plane; PDB không khớp số replica nên drain treo.</li>
</ul>
<p><strong>S3. Một admission webhook chết và cả cụm không tạo được pod. Vì sao, phòng thế nào?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "<code>failurePolicy: Fail</code> thì webhook không trả lời là yêu cầu bị từ chối. Nếu webhook áp cả lên pod hệ thống và pod của chính nó thì không dựng lại được nó. Phòng: loại namespace hệ thống và namespace của webhook bằng namespaceSelector, chạy nhiều replica + PDB, dùng <code>Ignore</code> cho webhook không bắt buộc, hoặc ValidatingAdmissionPolicy (CEL) chạy ngay trong apiserver."</li>
<li><strong>Đào sâu:</strong> cụm đã kẹt thì gỡ bằng cách nào? (Xoá/sửa đối tượng ValidatingWebhookConfiguration hoặc MutatingWebhookConfiguration — webhook không chặn được các đối tượng cấu hình webhook.)</li>
<li><strong>Lỗi hay gặp:</strong> đặt <code>Ignore</code> cho mọi webhook bảo mật — mất tác dụng bảo vệ.</li>
</ul>
<p><strong>S4. Công ty nên tự dựng bằng kubeadm hay dùng EKS/GKE/AKS?</strong></p>
<ul>
<li><strong>Mẫu:</strong> "Managed: nhà cung cấp lo control plane, đội vẫn lo nâng phiên bản, add-on, quota, mạng, chi phí. Tự host hợp khi bắt buộc đặt trong trung tâm dữ liệu/air-gap (mạng cách ly) hoặc quy định, hoặc cần kiểm soát sâu — nhưng cần người trực, diễn tập và lịch nâng cấp."</li>
<li><strong>Đào sâu:</strong> một startup một VPS + Compose khi nào nên nghĩ tới cụm? (Khi nhiều dịch vụ/nhiều đội, cần triển khai không gián đoạn và tự phục hồi trên nhiều máy; trước đó cụm là chi phí.)</li>
<li><strong>Lỗi hay gặp:</strong> nói managed là hết việc; nói tự host rẻ hơn mà không tính công vận hành.</li>
</ul>

<h3>Chạy thử từng bước</h3>
<p><strong>A. Trên máy bạn (Node 22+, Mac/Windows/Linux).</strong> Cần <code>kubectl</code> (cài ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>) cho chương trình 02, và gói js-yaml (<code>npm install js-yaml@4</code> trong thư mục chứa <code>chay/</code>). Các chương trình dưới đây chạy hoàn toàn trên máy bạn, không cần cụm và không dùng mạng:</p>
<pre><code class="language-bash">node chay/cka-12-3-cau-hoi/01-ngan-hang.mjs
node chay/cka-12-3-cau-hoi/02-duong-di.mjs
node chay/cka-12-3-cau-hoi/03-quorum.mjs
node chay/cka-12-3-cau-hoi/04-ke-hoach-nang-cap.mjs
node chay/cka-12-3-cau-hoi/05-hai-gio-sang.mjs
node chay/cka-12-3-cau-hoi/06-cham-tra-loi.mjs</code></pre>
<p>Dòng đầu của 03, 04, 05, 06 luôn là "MÔ PHỎNG" — nhắc bạn đây không phải output của cụm thật. Chương trình 02 gọi <code>kubectl create deployment … --dry-run=client</code> nên cần <code>kubectl</code> trong PATH nhưng không cần cụm.</p>
<p><strong>B. Trên 3 máy ảo kubeadm của bạn (cp1, w1, w2 — dựng ở bài 0.1).</strong> Với mỗi câu, hãy <em>nói thành lời trước</em>, rồi gõ lệnh để chứng minh điều vừa nói. Câu 1 — xem đường đi thật của một lệnh qua log của kubectl:</p>
<pre><code class="language-bash">kubectl create namespace labflow-a
kubectl --v=6 create deployment web -n labflow-a --image=nginx:1.27 --replicas=2
kubectl get events -n labflow-a --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> với <code>--v=6</code>, kubectl in thêm các dòng ghi yêu cầu HTTP: có một dòng phương thức POST tới đường dẫn dạng <code>/apis/apps/v1/namespaces/labflow-a/deployments</code> kèm mã trả về 201; lệnh <code>get events</code> liệt kê các sự kiện như <code>ScalingReplicaSet</code> (từ Deployment controller), rồi <code>SuccessfulCreate</code> (ReplicaSet tạo pod), <code>Scheduled</code> (scheduler gán node), <code>Pulled</code>, <code>Created</code>, <code>Started</code> (kubelet). <strong>Đạt khi:</strong> bạn chỉ ra được từng sự kiện thuộc về bước nào trong bảy bước ở mục 3.</p></div>
<p>Câu 2 — kiểm sức khoẻ etcd và chụp snapshot (đường dẫn chứng chỉ là mặc định của kubeadm trên control plane):</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  endpoint health
sudo mkdir -p /opt/backup
sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db -w table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cp1 của bạn, cần thấy:</strong> lệnh <code>endpoint health</code> báo endpoint ở trạng thái khoẻ (healthy) kèm thời gian phản hồi; <code>snapshot save</code> báo đã lưu vào <code>/opt/backup/etcd-snapshot.db</code>; <code>snapshot status</code> in một bảng có hash, revision, số khoá và kích thước. <strong>Đạt khi:</strong> tệp tồn tại và <code>snapshot status</code> không báo lỗi. (Nếu máy bạn chưa có <code>etcdctl</code>/<code>etcdutl</code>, cài theo bài 4.1.)</p></div>
<p>Câu 3 — xem trước một lần nâng cấp mà không thay đổi gì, và kiểm PDB:</p>
<pre><code class="language-bash">sudo kubeadm upgrade plan
kubectl get nodes
kubectl get pdb -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cp1 của bạn, cần thấy:</strong> <code>kubeadm upgrade plan</code> chỉ phân tích và in các phiên bản có thể nâng tới cùng bảng phiên bản các thành phần — nó không đổi gì (việc đổi là <code>upgrade apply</code>); <code>get nodes</code> có cột VERSION cho từng node; <code>get pdb -A</code> liệt kê PDB (nếu bạn chưa tạo thì danh sách trống). <strong>Đạt khi:</strong> bạn đọc được phiên bản hiện tại của từng node và chỉ ra được PDB nào có thể chặn drain.</p></div>
<p>Câu 4 — mô phỏng "đứng cạnh người trực": trên w1, tạm dừng kubelet rồi quan sát từ cp1 (chỉ làm trên LAB của bạn):</p>
<pre><code class="language-bash"># trên w1
sudo systemctl stop kubelet
# trên cp1, sau khoảng một phút
kubectl get nodes
kubectl describe node w1 | grep -A9 '^Conditions'
# trên w1: khôi phục, rồi đọc log
sudo systemctl start kubelet
sudo journalctl -u kubelet -n 30 --no-pager</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên lab của bạn, cần thấy:</strong> sau khoảng thời gian chờ của node controller (mặc định 50 giây), cột STATUS của w1 chuyển sang <code>NotReady</code>; trong Conditions, <code>Ready</code> có Status <code>Unknown</code> (control plane không còn nghe kubelet) kèm lý do cho biết kubelet đã ngừng báo trạng thái; sau khi bật lại kubelet, w1 trở về <code>Ready</code>. <strong>Đạt khi:</strong> bạn giải thích được vì sao Status là Unknown chứ không phải False, và ghi được ba dòng ticket: phạm vi, bằng chứng, việc đã làm.</p></div>

<h3>Tác vụ kiểu đề thi (bài luyện tự soạn, không phải đề thật)</h3>
<p><strong>Thời gian gợi ý: 12 phút.</strong> Đề: "Trên cp1, chụp snapshot etcd vào <code>/opt/backup/etcd-snapshot.db</code> và xác nhận tệp hợp lệ. Sau đó di dời pod khỏi w1 để bảo trì (bỏ qua DaemonSet và xoá dữ liệu emptyDir), xác nhận w1 không nhận pod mới, rồi cho w1 nhận pod trở lại. Cuối cùng in ngày hết hạn của chứng chỉ cụm."</p>
<pre><code class="language-bash">sudo etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  snapshot save /opt/backup/etcd-snapshot.db
sudo etcdutl snapshot status /opt/backup/etcd-snapshot.db -w table
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
kubectl get node w1
kubectl uncordon w1
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> snapshot lưu thành công và <code>snapshot status</code> in bảng; <code>drain</code> in các pod bị đuổi rồi báo node đã drain xong; <code>get node w1</code> hiện trạng thái <code>Ready,SchedulingDisabled</code>; sau <code>uncordon</code> thì <code>SchedulingDisabled</code> biến mất; <code>check-expiration</code> in bảng chứng chỉ với cột ngày hết hạn và thời gian còn lại. <strong>Đạt khi:</strong> cả năm lệnh thành công theo đúng thứ tự và không còn node nào ở <code>SchedulingDisabled</code>. Nếu drain treo, đọc thông báo để biết pod nào bị PDB chặn rồi xử lý như mục 5 — đừng thêm <code>--force</code> khi chưa hiểu.</p></div>
<p>Tự chấm: dưới 12 phút và đúng thứ tự là tốt. Chú ý <code>/opt/backup</code> phải tồn tại (<code>mkdir -p</code> ở trên) và lệnh <code>drain</code> luôn chạy từ máy có kubeconfig, không phải từ trong w1.</p>

<h3>Tự chấm câu trả lời của bạn bằng chương trình</h3>
<p><code>06-cham-tra-loi.mjs</code> là <strong>mô phỏng thô</strong>: nó tìm từ khoá trong văn bản của bạn (theo các mẫu trong <code>cau-hoi.yaml</code>) và báo ý nào còn thiếu, lỗi hay gặp nào bị dính. Nó KHÔNG hiểu nghĩa câu. Dưới đây là hai câu trả lời J2 — một yếu, một tốt — và một câu "nhồi từ khoá" để thấy giới hạn của bộ chấm:</p>
<div class="out">[J2] (1–2 năm) 2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?
  tệp: tra-loi-yeu-J2.txt  (23 từ)
   ✗ xác định phạm vi: một node hay nhiều node
   ✗ hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)
   ✗ kubectl describe node, đọc Conditions
   ✗ vào node: systemctl status kubelet, journalctl -u kubelet
   ✗ kiểm container runtime (crictl), đĩa, bộ nhớ
  Điểm từ khoá: 0/5
  ⚠ lỗi hay gặp: Khởi động lại node ngay mà chưa nhìn gì
…
[J2] (1–2 năm) 2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?
  tệp: tra-loi-tot-J2.txt  (82 từ)
   ✓ xác định phạm vi: một node hay nhiều node
   ✓ hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)
   ✓ kubectl describe node, đọc Conditions
   ✓ vào node: systemctl status kubelet, journalctl -u kubelet
   ✓ kiểm container runtime (crictl), đĩa, bộ nhớ
  Điểm từ khoá: 5/5
  → Người phỏng vấn sẽ hỏi tiếp: Nếu NotReady cùng lúc ở nhiều node thì bạn đổi hướng nghĩ thế nào?</div>
<p>Câu "nhồi từ khoá" chỉ liệt kê từ, không có câu nào, nhưng bộ chấm vẫn cho 5/5:</p>
<div class="out">[J2] (1–2 năm) 2 giờ sáng có cảnh báo một node NotReady. Việc đầu tiên bạn làm là gì?
  tệp: tra-loi-nhoi-tu-khoa-J2.txt  (11 từ)
   ✓ xác định phạm vi: một node hay nhiều node
   ✓ hỏi gần đây đổi gì (nâng cấp, vá, đổi mạng)
   ✓ kubectl describe node, đọc Conditions
   ✓ vào node: systemctl status kubelet, journalctl -u kubelet
   ✓ kiểm container runtime (crictl), đĩa, bộ nhớ
  Điểm từ khoá: 5/5
  → Người phỏng vấn sẽ hỏi tiếp: Nếu NotReady cùng lúc ở nhiều node thì bạn đổi hướng nghĩ thế nào?</div>
<p>Bài học: công cụ chỉ giúp bạn kiểm "đã nhắc đủ ý chưa". Người phỏng vấn thật nghe <em>lập luận</em>, và hỏi "vì sao" khi bạn chỉ liệt kê. Cách dùng đúng: viết câu trả lời bằng lời của bạn vào một tệp (xem mục Thực hành), chạy bộ chấm, rồi <em>đọc to</em> câu trả lời cho một người bạn nghe — nếu họ không theo kịp thì phỏng vấn viên cũng không.</p>

<h3>Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Đường đi của request, admission: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</li>
<li>etcd, quorum, sao lưu, khôi phục: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>. Raft và đồng thuận sâu hơn sẽ học kỹ ở khoá <a href="/courses/distributed-systems">Hệ phân tán (distributed-systems)</a>.</li>
<li>Nâng cấp và drain: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>.</li>
<li>Gỡ lỗi node và control plane: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>; đọc log kubelet bằng journalctl: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux &amp; Bash 10.3</a>.</li>
<li>Chứng chỉ cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Sự cố và trực: sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</li>
<li>Chứng chỉ nào, đi đường nào: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a>. Lộ trình: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-12-3-cau-hoi/06-cham-tra-loi.mjs</code> để xem ba mẫu J2. Rồi tạo tệp <code>chay/cka-12-3-cau-hoi/tra-loi-cua-ban.txt</code>, viết câu trả lời của BẠN cho câu J2 (5–8 câu, bằng lời của bạn), và chạy <code>node chay/cka-12-3-cau-hoi/06-cham-tra-loi.mjs J2 tra-loi-cua-ban.txt</code>. Sửa tới khi đủ ý và không dính cờ lỗi. (Bộ chấm tìm từ khoá tiếng Việt và thuật ngữ kỹ thuật tiếng Anh như <code>describe node</code>, <code>journalctl</code>.)</li>
<li>Mở <code>kich-ban-quorum.yaml</code>, thêm một kịch bản mới: cụm 5 thành viên, còn 2 sống, ổ đĩa các máy chết còn nguyên. Chạy <code>node chay/cka-12-3-cau-hoi/03-quorum.mjs</code> và đọc kết luận của cây quyết định.</li>
<li>Mở <code>ke-hoach-tot.yaml</code>, đổi <code>den: 36</code> của bước <code>kubeadm_upgrade_apply</code> thành <code>den: 37</code>, chạy <code>04-ke-hoach-nang-cap.mjs</code> và tìm dòng báo nhảy hai minor.</li>
<li>Ghi âm điện thoại 2 phút bạn kể lại câu 1 (đường đi của <code>kubectl apply</code>), nghe lại và đếm xem đã có đủ 7 bước của bảng ở mục 3 chưa.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 in <code>Điểm từ khoá: 5/5</code> cho tệp của bạn; bước 2 in một kết luận cho kịch bản mới (có chữ "ổ đĩa các máy chết còn nguyên"); bước 3 in một dòng chứa "nhảy 2 minor"; bước 4 bạn kể đủ 7 bước không phải nhìn bảng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quorum (đa số tối thiểu)</span><span class="v">Số thành viên phải đồng ý để etcd ghi được: ⌊n/2⌋ + 1; cụm 3 chịu mất 1, cụm 5 chịu mất 2.</span></div>
<div class="kv"><span class="k">Raft (giao thức đồng thuận)</span><span class="v">Cách các thành viên etcd thống nhất một bản ghi nhờ đa số.</span></div>
<div class="kv"><span class="k">Admission (kiểm soát nhận vào)</span><span class="v">Bước sau phân quyền: mutating sửa đối tượng, validating kiểm tra và có thể từ chối.</span></div>
<div class="kv"><span class="k">Watch (theo dõi thay đổi)</span><span class="v">Cách controller, scheduler, kubelet nghe thay đổi từ apiserver thay vì gọi nhau.</span></div>
<div class="kv"><span class="k">resourceVersion (số phiên bản đối tượng)</span><span class="v">Dùng để phát hiện hai người cùng sửa: ghi với số cũ sẽ nhận 409 Conflict.</span></div>
<div class="kv"><span class="k">drain / cordon (di dời / đánh dấu không nhận)</span><span class="v">cordon chặn pod mới; drain = cordon + đuổi pod đang chạy; uncordon để nhận lại.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget — PDB (hạn mức gián đoạn pod)</span><span class="v">Nội quy "luôn còn ít nhất N pod khoẻ"; có thể làm drain treo nếu đặt sát số replica.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Tài liệu từng bước cho sự cố lặp lại; on-call là người được gọi khi có sự cố.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phỏng vấn quản trị cụm chấm hình dung và kỷ luật: gọi đúng tên, biết chỗ xem, biết đánh đổi — không chấm thuộc lệnh.</li>
<li>Dùng khung 4 bước: phạm vi → bức tranh → lệnh/chỗ xem → rủi ro và kiểm lại; không biết thì nói thẳng và nói cách sẽ tìm ra.</li>
<li>Đường đi một lệnh: kubectl → apiserver (xác thực, phân quyền, admission, ghi etcd) → watch → controller/scheduler → kubelet; các thành phần không gọi nhau mà đi qua một cửa.</li>
<li>etcd mất quorum thì không ghi được nhưng pod đang chạy vẫn chạy; phân biệt máy tắt tạm với mất dữ liệu, và luôn có snapshot ngoài node đã diễn tập.</li>
<li>Nâng cấp không gián đoạn là hai tầng: ứng dụng (replica, readiness, PDB hợp lý) và control plane (HA); từng minor, control plane trước, drain–nâng–uncordon.</li>
<li>Node NotReady lúc 2 giờ sáng: xác định phạm vi và thay đổi gần nhất trước, đọc bằng chứng rồi mới sửa; ghi lại mọi lệnh.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức về sao lưu, khôi phục và vận hành etcd cho cụm Kubernetes — nguồn của câu 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Quy trình nâng cấp chính thức: control plane trước, rồi từng node — nguồn của câu 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">drain, PodDisruptionBudget và vì sao drain có thể treo.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Cách chính thức gỡ lỗi cụm: nhìn node, log thành phần, các tình huống hay gặp — nguồn của câu 4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.6/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery (v3.6)</span><span class="lc-sub">Cách khôi phục etcd từ snapshot bằng etcdutl theo tài liệu etcd v3.6 (tài liệu v3.5 cũ hơn và còn nói về etcdctl restore).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật của nhiều công ty — đọc để có chuyện thật kể khi phỏng vấn.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — CKA, CKAD, CKS and the managed-Kubernetes certifications: which path, in which order|||12.4 — CKA, CKAD, CKS và chứng chỉ Kubernetes của cloud: đi đường nào, theo thứ tự nào",
      slug: "cka-12-4-cka-ckad-cks",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ chứng chỉ Kubernetes (KCNA, KCSA, CKAD, CKA, CKS): điều kiện dự thi CKS, hạn hiệu lực 2 năm và cách gia hạn, chứng chỉ cloud đứng ở đâu, và vì sao chứng chỉ phải đi cùng dự án có bằng chứng trong CV.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · Kubernetes certifications</span>
<h2>CKA is the front door; CKAD and CKS are two side doors — and a certificate is only worth something next to a project that others can open and check</h2>
<p class="lead">You have been through most of the course: building a cluster, upgrading, backing up etcd, renewing certificates, scheduling, troubleshooting. This lesson answers a very practical question for a student about to apply for a DevOps internship: in the Kubernetes certification family (KCNA, KCSA, CKAD, CKA, CKS) which exam do you take, in which order, how long does a certificate last, where do the cloud providers' certifications fit, and on a CV, which weighs more — a certificate or a real project. Every exam figure in this lesson was copied from the official Linux Foundation pages, read on 11/12/2026 — prices and policies change, so read the pages again before you buy.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-12-4-cka-ckad-cks/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-12-4-cka-ckad-cks/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">lesson 12.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">lesson 12.3</a>: 12.1 read the CKA curriculum closely (5 domains, weights, version 1.37) and matched every item to a lesson of this course; 12.3 practised telling interview answers about cluster administration. This lesson does not repeat them — it places CKA on the <em>map</em> of the certifications around it and helps you pick a path.</p></div>

<h3>1. The certification map: five names, two kinds of exam</h3>
<p><strong>Everyday analogy:</strong> think of driving licences. One for someone who only drives to the market, one for a long-haul truck driver, an extra endorsement for carrying dangerous goods. The Kubernetes family works the same way: the person who <em>writes applications that run on the cluster</em>, the person who <em>operates the cluster itself</em>, and the person who <em>is responsible for cluster security</em> take three different exams. Two multiple-choice "entry" exams sit at the bottom.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CKS</span><span class="lz-v">Certified Kubernetes Security Specialist. Hands-on exam. <strong>You must have passed CKA first.</strong></span></div>
<div class="lz-layer"><span class="lz-k">CKA</span><span class="lz-v">Certified Kubernetes Administrator. Hands-on exam — the target of this course. No prerequisite exam.</span></div>
<div class="lz-layer"><span class="lz-k">CKAD</span><span class="lz-v">Certified Kubernetes Application Developer. Hands-on exam. No prerequisite exam.</span></div>
<div class="lz-layer"><span class="lz-k">KCNA · KCSA</span><span class="lz-v">Two "associate" (entry-level) exams: Kubernetes and Cloud Native Associate and Kubernetes and Cloud Native Security Associate. <strong>Multiple choice</strong>, no typing of commands.</span></div>
</div>
<p>The order in the picture is "harder and more specialised going up" — it is <strong>not</strong> a mandatory order; the only hard rule is that CKS needs CKA (section 3). Run program 01: it reads the file <code>chung-chi.yaml</code> (figures copied from the Linux Foundation pages, with the reading date written inside the file), prints a comparison table and <em>adds up</em> the domain weights of every certification to make sure I did not mis-copy (each must come to exactly 100):</p>
<div class="out">Nguồn: trang chính thức của Linux Foundation, đọc 2026-12-11
mã    dạng thi                                              phút  hiệu lực  thi trước tổng %
KCNA  trắc nghiệm, trực tuyến, có giám thị                  90    2 năm     —         100 ✓
KCSA  trắc nghiệm, trực tuyến, có giám thị                  90    2 năm     —         100 ✓
CKAD  thực hành trên dòng lệnh, trực tuyến, có giám thị     120   2 năm     —         100 ✓
CKA   thực hành trên dòng lệnh, trực tuyến, có giám thị     120   2 năm     —         100 ✓
CKS   thực hành trên dòng lệnh, trực tuyến, có giám thị     120   2 năm     CKA       100 ✓

CKS — các mảng:
  15%   Cluster Setup
  15%   Cluster Hardening
  10%   System Hardening
  20%   Minimize Microservice Vulnerabilities
  20%   Supply Chain Security
  20%   Monitoring, Logging and Runtime Security</div>
<p>Two things to read from the table. One: the three <strong>hands-on</strong> exams (CKAD, CKA, CKS) all last 120 minutes and share the same style — "sit at a terminal and solve tasks on a real cluster" — so the exam technique of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> works for all three. Two: <strong>all five certifications show a 2-year validity</strong> (CKA/CKAD/CKS per the Linux Foundation FAQ; only CKA and CKAD earned before 01/04/2024 are valid for 3 years). "Expiry" is discussed in section 4.</p>
<div class="callout warn"><p><strong>Do not confuse the two kinds of "exam".</strong> KCNA and KCSA are 90-minute multiple-choice exams — they test that you <em>know</em> the concepts. CKAD/CKA/CKS are 120-minute hands-on exams — they test that you <em>can do</em> the work. A recruiter reading "CKA" understands you typed commands to solve tasks on a cluster; reading "KCNA" they understand you studied the concepts. Both are valid, they are just two levels of evidence.</p></div>

<h3>2. Three people, three mindsets: CKAD, CKA, CKS</h3>
<p>On the same cluster, three roles look at three different places. Use the building from the start of the course: <strong>CKAD</strong> is a tenant running a shop in the building — knows how to declare their own room (Deployment, ConfigMap, probe) but does not touch the management office. <strong>CKA</strong> is the building management — builds the building, upgrades it, guards the safe with the master ledger (etcd), issues the access cards (certificates), assigns rooms, fixes incidents. <strong>CKS</strong> is the head of security — locks doors, checks cameras, screens strangers, but to do that you must first understand how the building runs, which is why CKA is required first.</p>
<table>
<thead><tr><th>Certification</th><th>Who fits</th><th>Domains (weights, per the pages read on 11/12/2026)</th></tr></thead>
<tbody>
<tr><td>CKAD</td><td>Backend/fullstack developers who push applications to a cluster built by someone else</td><td>Application Design and Build 20% · Application Deployment 20% · Application Observability and Maintenance 15% · Application Environment, Configuration and Security 25% · Services and Networking 20%</td></tr>
<tr><td>CKA</td><td>DevOps, SRE, platform engineers, system administrators moving to cloud-native</td><td>Troubleshooting 30% · Cluster Architecture, Installation and Configuration 25% · Services and Networking 20% · Workloads and Scheduling 15% · Storage 10%</td></tr>
<tr><td>CKS</td><td>People who already administer a cluster and are now responsible for its security</td><td>Cluster Setup 15% · Cluster Hardening 15% · System Hardening 10% · Minimize Microservice Vulnerabilities 20% · Supply Chain Security 20% · Monitoring, Logging and Runtime Security 20%</td></tr>
</tbody>
</table>
<p>For you — a Node.js student aiming at an Intern DevOps position — ask "what will I touch in my first week on a project?". On most outsourcing projects for a client you are given access to one namespace, read an existing pipeline, look at pod logs, and edit manifests through pull requests. That is <em>CKAD</em>-level work and the first half of <em>CKA</em> (Workloads, Services). Work inside the control plane (upgrades, etcd, certificates) usually belongs to the infrastructure/platform team — you reach it gradually as you are trusted. That is why this course teaches the administration side, while "running applications" lives in the <a href="/courses/kubernetes">Kubernetes</a> course.</p>
<div class="callout ok"><p><strong>Useful overlap:</strong> the Services and Networking domain appears in both CKAD (20%) and CKA (20%), and CKA's Workloads/application configuration overlaps heavily with CKAD. So once you have studied for CKA, you already hold most of CKAD's "cluster user" part; what is left is speed at writing application manifests. This comes from comparing the domain names, not from official statistics.</p></div>

<h3>3. The CKS prerequisite — and which orders are valid</h3>
<p>The official CKS page says candidates "must have taken and passed" CKA before attempting CKS (quoted wording). CKA and CKAD say "no pre-requisites" — anyone can take them directly. Note the exact words: the page does <em>not</em> say that CKA must still be valid when you take CKS, so this lesson does not claim it — read the page again before you register.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">KCNA (optional)</span><span class="lz-d">Multiple-choice warm-up on concepts. Required for none of the other exams.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">CKA</span><span class="lz-d">The front door: no prerequisite, and itself the prerequisite of CKS.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CKAD or CKS</span><span class="lz-d">Branch by your job: writing/shipping applications more → CKAD; responsible for cluster security → CKS.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Renew</span><span class="lz-d">Each certificate expires after 2 years; retake and pass before the expiry date to refresh it (section 4).</span></div>
</div>
<p>Program 02 is a very small order checker: it reads each certification's <code>dieu_kien_truoc</code> (prerequisite) from the YAML and tests five hypothetical plans. It simulates <em>only</em> one rule (CKS needs CKA) and adds up the "exam only" prices from the pages read — it knows nothing about exam dates, retake counts or promotions:</p>
<div class="out">MÔ PHỎNG (không phải Linux Foundation) — quy tắc theo trang chứng chỉ CKS: phải đã đỗ CKA trước khi thi CKS
A — nhảy thẳng CKS                   KHÔNG HỢP LỆ — CKS cần đã đỗ CKA trước   (tiền chỉ thi: 445 USD)
B — CKS trước, CKA sau               KHÔNG HỢP LỆ — CKS cần đã đỗ CKA trước   (tiền chỉ thi: 890 USD)
C — CKA rồi CKS                      hợp lệ   (tiền chỉ thi: 890 USD)
D — CKAD, CKA, CKS (đủ ba)           hợp lệ   (tiền chỉ thi: 1335 USD)
E — KCNA để làm quen, rồi CKA        hợp lệ   (tiền chỉ thi: 695 USD)</div>
<p>Reading the result: plan A (jump straight to CKS) and B (CKS, then CKA) are invalid; C, D, E are valid. The money column shows B costs exactly as much as C yet cannot be taken — the most expensive kind of mistake. The USD figures are just the sum of the "exam only" prices the pages showed on 11/12/2026 (CKA/CKAD/CKS 445, KCNA/KCSA 250); bundles with a course or a subscription cost differently.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — buying CKS first because "security is hot".</strong> CKS needs CKA, so buying CKS before you hold CKA buys an exam you cannot sit. And even if you have the money: buy only the exam you can sit <em>now</em> and will sit <em>within the voucher's window</em> — the CKA and CKAD pages show "12 Month Exam Eligibility" (12 months to schedule and take it); an exam bought and not taken in time is money lost. How to avoid it: write the plan on paper in order C or D above and buy each exam only after finishing the preparation for the previous one.</p></div>

<h3>4. Certificates expire — like the cluster's access cards</h3>
<p>Remember that kubeadm cluster certificates expire after 1 year (lesson 5.2)? Professional certificates expire too, and also quietly lapse if no one reminds you. According to the Linux Foundation FAQ (read 11/12/2026): CKA, CKAD and CKS are valid for <strong>2 years</strong>; to refresh one you <strong>retake and pass before the expiry date</strong>, and the new certificate counts 2 years from the date you pass. The FAQ also describes a programme under which a CKS passed or renewed from 18/06/2026 automatically renews CKA to the CKS expiry date — meaning that if you later hold both, taking CKS can "pull" CKA further out. Program 03 computes it with made-up dates (not yours, not anyone's real dates):</p>
<div class="out">MÔ PHỎNG (không phải Linux Foundation) — quy tắc theo FAQ docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks
Giả định: đỗ CKA ngày 2027-03-15, đỗ CKS ngày 2027-09-20
CKA hết hạn nếu đứng một mình:      2029-03-15
CKS hết hạn:                         2029-09-20
CKS đỗ sau 18/06/2026?               có
CKA sau khi CKS tự gia hạn cho nó:   2029-09-20
CKA được kéo dài thêm 189 ngày</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pass CKA</span><span class="lz-t">Day N</span><span class="lz-d">The certificate is valid for 2 years from the pass date.</span></div>
<div class="lz-step"><span class="lz-k">Pass CKS</span><span class="lz-t">Day M &gt; N</span><span class="lz-d">CKS has its own expiry M + 2 years; per the FAQ, CKA can be pulled out to that same date.</span></div>
<div class="lz-step"><span class="lz-k">Reminder</span><span class="lz-t">A few months before</span><span class="lz-d">Put an alert in your calendar — like the alert for cluster certificates about to expire.</span></div>
<div class="lz-step"><span class="lz-k">Retake</span><span class="lz-t">Pass before expiry</span><span class="lz-d">The new certificate counts 2 years from the day you pass the retake.</span></div>
</div>
<p>This is a simulation of one rule read from the FAQ — the lesson does <em>not</em> simulate the detailed conditions of the auto-renewal programme. Read the original FAQ (link at the end) before relying on it. Likewise for retakes: the product page shows both "Two exam attempts" near the top and "One Retake" under "Includes" and does not explain the difference — so the lesson does not state a number: read it carefully at purchase, because it changes how you plan (one "trial" sitting, or prepare fully before scheduling).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pass it, shelve it, remember two years later.</strong> Hands-on Kubernetes skill fades quickly without typing commands, while the certificate expires on an exact date. Many minor releases will have shipped in two years (each minor release is patched for only about one year). How to avoid it: set a calendar reminder three months before expiry and keep a lab cluster (the course's LabFlow cluster) so you still type commands every month. Skills live by use, not by the piece of paper.</p></div>

<h3>5. Where the "cloud" certifications fit</h3>
<p>"Cloud Kubernetes certificates" can mean three different things, easy to mix up:</p>
<ul>
<li><strong>Linux Foundation / CNCF certifications</strong> (KCNA, KCSA, CKAD, CKA, CKS): vendor-neutral, tested on "plain" Kubernetes like the one you built with kubeadm. This is the group of this lesson.</li>
<li><strong>Cloud provider certifications</strong> (AWS, Microsoft Azure, Google Cloud): examine the provider's own platform — networking, identity, managed services. This lesson does <em>not</em> claim how much Kubernetes any specific exam contains: read each provider's official "exam guide" and decide. On this site, the <a href="/courses/cloud-architecture">Cloud Architecture</a> course covers the Azure and Google Cloud direction, and EKS (AWS's managed Kubernetes service) will be studied in depth in the aws-devops-pro course (in preparation).</li>
<li><strong>Skill in running managed clusters</strong> (EKS, GKE, AKS): not a certificate but real work — the provider runs the control plane, you still own version upgrades, add-ons, quota, scheduling (lesson 12.3).</li>
</ul>
<p>Takeaway: CKA is vendor-neutral and trains exactly the "inside the cluster" part — still useful when a company uses EKS/GKE/AKS, because every managed cluster is Kubernetes underneath. Conversely a cloud certificate does not teach you kubeadm or etcd — and that is where interviewers like to dig.</p>

<h3>6. Certificate versus a real project on a CV</h3>
<p><strong>Real situation:</strong> a person reading CVs skims many intern applications. For each line they ask: <em>can I check this line?</em> "Knows Kubernetes" cannot be checked; "CKA" can be checked through the issuer (if the issuer offers a lookup); "Operates cuongthai.com" can be checked by opening the site, reading the repo, reading the incident notes. Program 04 scores three <em>hypothetical</em> CVs by exactly that criterion. Note: this yardstick was invented for this lesson to make you think — it is not an industry standard:</p>
<div class="out">MÔ PHỎNG (thước đo tự đặt của bài, không phải chuẩn ngành)

CV 1 — chỉ liệt kê chứng chỉ
  ✓ CKA (đã đỗ)  [ma_xac_minh_chung_chi]
  · Biết Kubernetes, Docker, CI/CD  (không có gì để mở ra kiểm)
  → 1/2 dòng kiểm được; 1 loại bằng chứng khác nhau

CV 2 — chỉ có dự án tự vận hành
  ✓ Vận hành cuongthai.com: Cloudflare → nginx → Docker Compose trên một VPS  [url_song, kho_ma, runbook]
  ✓ Sự cố 18/08/2026: build xanh nhưng API 502 ~7 phút → thêm chốt kiểm trước khi đẩy  [kho_ma, postmortem]
  · Biết Kubernetes  (không có gì để mở ra kiểm)
  → 2/3 dòng kiểm được; 4 loại bằng chứng khác nhau

CV 3 — chứng chỉ + dự án có thật
  ✓ CKA (đã đỗ)  [ma_xac_minh_chung_chi]
  ✓ Cụm LabFlow 3 máy ảo: kubeadm, nâng cấp minor, sao lưu + khôi phục etcd  [kho_ma, runbook, nhat_ky_dien_tap]
  ✓ Vận hành cuongthai.com trên một VPS (không dùng cụm — có lý do)  [url_song, kho_ma, postmortem]
  → 3/3 dòng kiểm được; 6 loại bằng chứng khác nhau</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Claim</div><div class="lz-nsub">"Knows Kubernetes". Anyone can write it, no one can check it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Certificate</div><div class="lz-nsub">Shows you solved tasks in 2 hours under pressure. Does not show you operated anything over time.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Project with evidence</div><div class="lz-nsub">Repo, runbook, postmortem, drill log: shows you did it, broke it and fixed it.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Both, consistent</div><div class="lz-nsub">The certificate proves the foundation; the project proves you used it. Whatever they ask, you can answer from real work.</div></div></div>
</div>
<p>The three versions split along two axes: CV 1 has a certificate but half its lines are bare claims; CV 2 has a real project but lacks a Kubernetes foundation; CV 3 has both and all three lines point at something that can be opened and checked. The hard part of CV 3 is that it demands you <em>actually do the work</em> — which is exactly the course's through-line project "a self-administered LabFlow cluster" (kubeadm cluster, upgrade, etcd backup + restore). Each milestone is one CV line with evidence.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — listing tools instead of telling what you did.</strong> "Kubernetes, Docker, CI/CD, AWS" is four claims with no evidence; the interviewer will pick the word you are weakest on and dig. Write one line in the pattern <em>work + result + where to check</em>, for example "upgraded a 3-VM cluster from 1.35 to 1.36 node by node (drain → upgrade → uncordon), log in the repo". If you have not done it, do not write it — do it, then write it.</p></div>

<h3>7. With cuongthai.com: how it is done today, and when a certificate is worth taking</h3>
<p>cuongthai.com has no cluster: Cloudflare → nginx → Docker Compose on one VPS, images built on the home machine then pulled and swapped on the VPS, deployed with the script <code>deploy-nha.sh</code>. One VPS plus a script at this scale is the <em>right</em> choice, not a shortfall: you do not need a cluster, and you do not need CKA to run it. A certificate does not make cuongthai.com run better.</p>
<p>But cuongthai.com is a <strong>store of evidence</strong> for a CV line: the incident of 18/08/2026 (the wrong Dockerfile — Alpine base with a glibc Prisma engine — build green, push green, swap green, then the API died with 502 for about seven minutes → a check was added before pushing) is a real postmortem you can tell in a DevOps interview without touching Kubernetes. So for Cường, a suggested order (a <em>recommendation</em> of this lesson, not a rule):</p>
<ol>
<li><strong>Before applying for the Intern DevOps role:</strong> no certificate is needed yet. KCNA is an option if you want an entry milestone, but the LabFlow project with evidence and the cuongthai.com story carry more weight.</li>
<li><strong>After finishing this course and having the LabFlow cluster:</strong> take CKA — this course trains exactly that and you already have a lab like the exam.</li>
<li><strong>Only when the job demands it:</strong> CKAD if your project mostly writes and ships applications; CKS if you are given cluster security (the courses <a href="/courses/cloud-container-security">cloud-container-security</a> and <a href="/courses/devsecops">devsecops</a> — will be studied in depth there, both in preparation).</li>
</ol>
<p>When is a self-hosted cluster worth considering? When there are many services, several teams sharing infrastructure, the need for isolation and self-healing at a scale one VPS cannot carry, or a client who demands it run in their own data centre. Then a CKA certificate says you understand the control plane underneath.</p>

<h3>Step-by-step run</h3>
<p><strong>A. On your own machine (Node 22+, Mac/Windows/Linux).</strong> You need the js-yaml package (<code>npm install js-yaml@4</code> in the folder that contains <code>chay/</code>) and <code>kubectl</code> in PATH for program 05 (no cluster needed). The five programs run entirely on your machine and use no network:</p>
<pre><code class="language-bash"># in a folder that has chay/ and node_modules/js-yaml (npm install js-yaml@4)
node chay/cka-12-4-cka-ckad-cks/01-bang-chung-chi.mjs
node chay/cka-12-4-cka-ckad-cks/02-kiem-thu-tu.mjs
node chay/cka-12-4-cka-ckad-cks/03-han-chung-chi.mjs
node chay/cka-12-4-cka-ckad-cks/04-bang-chung-cv.mjs
node chay/cka-12-4-cka-ckad-cks/05-tac-vu.mjs   # needs kubectl in PATH, no cluster needed</code></pre>
<p>The first line of 02, 03 and 04 says it is a "MÔ PHỎNG" (simulation) — do not mistake it for the output of a real system. Program 01 only reads YAML and adds weights; 05 calls <code>kubectl create … --dry-run=client</code> to generate real manifests. Look now at part of the data 01 and 02 use — the CKS block in <code>chung-chi.yaml</code>:</p>
<pre><code class="language-yaml">  - ma: CKS
    ten: Certified Kubernetes Security Specialist
    dang_thi: thực hành trên dòng lệnh, trực tuyến, có giám thị
    phut: 120
    hieu_luc_nam: 2
    gia_usd: 445
    dieu_kien_truoc: [CKA]   # trang: phải đã "taken and passed" CKA trước khi thi CKS
    mang:
      - { ten: Cluster Setup, pct: 15 }
      - { ten: Cluster Hardening, pct: 15 }
      - { ten: System Hardening, pct: 10 }
      - { ten: Minimize Microservice Vulnerabilities, pct: 20 }
      - { ten: Supply Chain Security, pct: 20 }
      - { ten: "Monitoring, Logging and Runtime Security", pct: 20 }</code></pre>
<p><strong>B. On your 3 kubeadm virtual machines (built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</strong> Check whether you already have evidence for your CV lines. In the repo of your LabFlow cluster project:</p>
<pre><code class="language-bash"># in the repo of your LabFlow cluster project — each CV line should point at something like this
git log --oneline | head -20
ls docs/runbook/ docs/postmortem/ 2&gt;/dev/null</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> <code>git log</code> lists commits whose messages say clearly what was done (cluster built, upgrade, backup), and the runbook/postmortem folder (if you created it) contains files. <strong>Done when:</strong> you can point at at least three commits/files matching your three CV lines.</p></div>

<h3>An exam-style task (self-made practice, not a real exam question)</h3>
<p><strong>Task (suggested 8–10 minutes):</strong> On your cluster, team A needs a namespace <code>doi-a</code>. Create a ServiceAccount <code>ci-bot</code> in it; give it the ClusterRole <code>edit</code> <em>inside this namespace only</em>. Limit the namespace to at most 10 pods, total CPU requests 2 and memory requests 2Gi. Finally run a Deployment <code>web</code> with image <code>nginx:1.27</code>, 2 replicas. Rule: all with imperative commands, no hand-written YAML. Program 05 runs the "no cluster" version of the same commands with <code>--dry-run=client -o yaml</code> and reads the results back with js-yaml:</p>
<div class="out">ns.yaml     Namespace/doi-a
sa.yaml     ServiceAccount/ci-bot (ns doi-a)
quota.yaml  ResourceQuota/han-muc (ns doi-a)
rb.yaml     RoleBinding/ci-sua (ns doi-a)
web.yaml    Deployment/web (ns doi-a)
hạn mức: {"pods":"10","requests.cpu":"2","requests.memory":"2Gi"}
ràng buộc: ServiceAccount doi-a/ci-bot → ClusterRole edit</div>
<p>The real solution on your cluster (without the dry-run flag) — note the last line:</p>
<pre><code class="language-bash"># practice task — imperative solution (run for real on your cluster)
kubectl create namespace doi-a
kubectl create serviceaccount ci-bot -n doi-a
kubectl create rolebinding ci-sua -n doi-a --clusterrole=edit --serviceaccount=doi-a:ci-bot
kubectl create resourcequota han-muc -n doi-a --hard=pods=10,requests.cpu=2,requests.memory=2Gi
kubectl create deployment web -n doi-a --image=nginx:1.27 --replicas=2
# the quota tracks requests.cpu/memory → pods must declare requests, or they are rejected
kubectl set resources deployment web -n doi-a --requests=cpu=100m,memory=64Mi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — quota on requests while the pod declares no requests.</strong> According to the Resource Quotas documentation, when a namespace has a quota on CPU/memory, pods must declare matching requests (or limits), otherwise the system may reject pod creation. The Deployment <code>web</code> made with <code>kubectl create deployment</code> has no requests, so the ReplicaSet may be unable to create pods until you run <code>kubectl set resources</code>. You notice it with <code>kubectl get events</code>. Longer-term fix: a <code>LimitRange</code> that sets defaults (lesson 8.2) so people who forget to declare still get through.</p></div>
<pre><code class="language-bash">kubectl get events -n doi-a --sort-by=.metadata.creationTimestamp
kubectl describe resourcequota han-muc -n doi-a
kubectl auth can-i create deployments -n doi-a --as=system:serviceaccount:doi-a:ci-bot
kubectl auth can-i create deployments -n kube-system --as=system:serviceaccount:doi-a:ci-bot
kubectl get pods -n doi-a</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> before running <code>set resources</code>, <code>get events</code> may show an error event about creating pods related to quota/requests (per the documentation); afterwards <code>describe resourcequota</code> lists Used against Hard for pods, requests.cpu and requests.memory; <code>can-i … -n doi-a</code> returns <code>yes</code> while <code>can-i … -n kube-system</code> returns <code>no</code> (the RoleBinding only applies inside <code>doi-a</code>); <code>get pods</code> shows the two <code>web</code> pods with STATUS Running once the image is pulled. <strong>Done when:</strong> the two <code>can-i</code> commands give yes/no exactly as above and <code>describe resourcequota</code> shows a non-zero Used for pods.</p></div>

<h3>How it is done at a company</h3>
<p>About certificates in a company setting (qualitative, every place differs — this lesson does not state the policy of any specific company):</p>
<ul>
<li><strong>A certificate is a signal, not a permit:</strong> no certificate gives you cluster-admin. Access is granted by the owner through RBAC, and only a few people hold cluster-admin plus a recorded emergency (break-glass) way in.</li>
<li><strong>Learning as a team:</strong> many teams pick one person to take CKA and share back; upgrades, etcd backup and certificate renewal still follow a <em>change request</em> and a runbook rather than depending on who holds the certificate.</li>
<li><strong>Self-hosted clusters</strong> (banks, enterprise clients): kubeadm configuration in Git, upgrades on a schedule (each minor release is patched for about a year), etcd backups sent outside the cluster with restore drills, alerts for certificates about to expire. <strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs the control plane, the team still owns version upgrades, add-ons, quota, scheduling.</li>
<li><strong>An intern DevOps's first week on a project:</strong> usually requesting access, reading project documents, running an existing pipeline, reading logs. Do not expect to touch the control plane at once. What makes you stand out is asking "which namespace, what permissions, who approves the change" — exactly the spirit of RBAC and change requests.</li>
</ul>

<h3>Real incidents and the attacker's corner</h3>
<p><strong>Reddit "Pi-Day", 14/03/2023:</strong> during an upgrade of a cluster from 1.23 to 1.24 the label <code>node-role.kubernetes.io/master</code> no longer existed, so a Calico configuration selected the wrong nodes. The lesson tied to certificates: a certificate does not replace the habit of reading release notes before an upgrade; that habit belongs to the operator and is built through drills. <strong>Datadog, 08/03/2023:</strong> a systemd patch affected routes managed by Cilium — once again the fault sat in "a change in a lower layer that the cluster did not announce". Both are retellings with sources, at the level summarised in the k8s.af catalogue.</p>
<div class="callout danger"><p><strong>Attacker's corner:</strong> the certification exams are proctored, but any "someone else sits it for you" or "buy leaked questions" story lowers the value of the certificate: a hands-on interview (type commands, read logs) exposes it at once. For a learner the best defence is to learn by building and breaking a cluster yourself — exactly how this course teaches. The Linux Foundation has its own exam rules; read their policy page before registering.</p></div>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "Do you have any Kubernetes certificate? How do CKA and CKAD differ?"</strong> Sample: "CKAD is for people who write applications running on a cluster — Deployment, ConfigMap, probes. CKA is for people who operate the cluster — kubeadm, upgrades, etcd, certificates, troubleshooting. Both are 2-hour hands-on exams; I am studying toward CKA and have a self-built lab cluster." <em>Follow-up:</em> "Why does CKS need CKA?" — because securing a cluster rests on understanding how it runs. <em>Common mistake:</em> saying "CKA is memorising commands" — the exam is hands-on tasks, you must understand to troubleshoot.</li>
<li><strong>(Intern/fresher) "With no certificate yet, how do you prove you know Kubernetes?"</strong> Sample: "I have a 3-VM cluster project: kubeadm build, minor upgrade, etcd backup and restore, with a runbook in the repo; and I run a real website on one VPS with a postmortem of an incident." <em>Follow-up:</em> "Open the repo and show me the etcd restore." <em>Common mistake:</em> telling it without being able to show it.</li>
<li><strong>(1–2 years) "How long is your certificate valid and what do you do about it?"</strong> Sample: "CKA/CKAD/CKS are valid for 2 years (per the Linux Foundation FAQ), renewed by retaking and passing before expiry; I keep a calendar reminder." <em>Follow-up:</em> "Many new minor releases ship between two sittings; how do you keep the skill?" — keep a lab cluster, upgrade it release by release. <em>Common mistake:</em> not knowing the expiry, or thinking a certificate is forever.</li>
<li><strong>(3+ years) "The company uses EKS — what is CKA still worth?"</strong> Sample: "AWS runs the control plane, but version upgrades, add-ons, quota, scheduling, pod networking and node troubleshooting remain the team's job; CKA trains exactly that model. Understanding the control plane helps me read the errors when a managed cluster also has trouble." <em>Follow-up:</em> "When would you self-host instead of managed?" — a requirement to run on-premises, control, compliance; in exchange you carry upgrades and backups yourself. <em>Common mistake:</em> saying "managed means no work left".</li>
</ol>

<h3>Related knowledge — where to go next</h3>
<ul>
<li>The application side on a cluster (the base of CKAD): the <a href="/courses/kubernetes">Kubernetes</a> course — its certification lesson is 10.4, in preparation.</li>
<li>Deep cluster security (the base of CKS): <a href="/courses/cloud-container-security">cloud-container-security</a>, <a href="/courses/devsecops">devsecops</a>.</li>
<li>Career roadmaps: <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/kubernetes">Kubernetes</a>.</li>
<li>In this course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2 exam technique</a> applies to CKAD and CKS too (same hands-on terminal format).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the five programs in "Step-by-step run"; edit <code>lo-trinh.yaml</code> to add a plan of your own and see whether the checker calls it valid.</li>
<li>Reopen the official certification pages; check whether price, retake count and validity still match <code>chung-chi.yaml</code>; edit the file if they differ.</li>
<li>Change the pass date in <code>03-han-chung-chi.mjs</code> to the date you plan to take CKA; put the expiry date in your calendar with a reminder three months before.</li>
<li>Write three CV lines of your own in the pattern "work + result + where to check"; add them to <code>cv-mau.yaml</code> and run 04.</li>
<li>Do the exam-style task on your kind cluster in 10 minutes, then run <code>can-i</code> to verify.</li>
</ol><p><strong>Done when:</strong> 02 calls your plan valid; 04 reports all three of your CV lines as checkable; the two <code>can-i</code> commands return yes/no exactly as in the task.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CKAD (Certified Kubernetes Application Developer)</span><span class="v">Hands-on certification for people who write applications running on Kubernetes.</span></div>
<div class="kv"><span class="k">CKA (Certified Kubernetes Administrator)</span><span class="v">Hands-on certification for cluster administrators; the target of this course.</span></div>
<div class="kv"><span class="k">CKS (Certified Kubernetes Security Specialist)</span><span class="v">Hands-on certification on Kubernetes security; requires having passed CKA.</span></div>
<div class="kv"><span class="k">KCNA / KCSA (Associate)</span><span class="v">Two entry-level multiple-choice exams on cloud-native Kubernetes and its security.</span></div>
<div class="kv"><span class="k">Performance-based</span><span class="v">An exam where you type commands to solve tasks on a real cluster instead of picking answers.</span></div>
<div class="kv"><span class="k">Proctored</span><span class="v">Taken online but watched by a person through camera and screen.</span></div>
<div class="kv"><span class="k">Retake</span><span class="v">The next sitting when the previous one was not passed; the count is on the product page.</span></div>
<div class="kv"><span class="k">Renewal</span><span class="v">Refreshing a certificate by retaking and passing before the expiry date.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>CKAD is for application writers, CKA for operators, CKS for security owners; the three hands-on exams are all 120 minutes.</li>
<li>CKA and CKAD have no prerequisite; CKS requires having passed CKA — buying CKS first buys an exam you cannot sit.</li>
<li>CKA/CKAD/CKS are valid for 2 years (earned from 01/04/2024), renewed by retaking and passing before expiry; price and retake count must be read again on the official page at purchase.</li>
<li>KCNA/KCSA are 90-minute multiple-choice (level: know); CKAD/CKA/CKS are hands-on (level: can do).</li>
<li>Cloud certifications examine the provider's platform; CKA trains the inside of the cluster, so it still helps with EKS/GKE/AKS.</li>
<li>A certificate proves the foundation, a project with evidence proves you did the work; a strong CV has both, consistent — and cuongthai.com plus the LabFlow cluster are your store of evidence.</li>
</ul>

<p>Read more from official sources:</p>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CKS certification page (Linux Foundation)</span><span class="lc-sub">Prerequisite, domains, validity, price — read before buying.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">CKA certification page (Linux Foundation)</span><span class="lc-sub">Duration, the exam's Kubernetes version, bundles and the scheduling window.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">CKA, CKAD, CKS FAQ</span><span class="lc-sub">Certificate validity, renewal by retaking, pass marks and the auto-renewal programme.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cncf/curriculum</span><span class="lc-sub">Official curriculum PDFs for CKA, CKAD, CKS — see the history of changes.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real, sourced Kubernetes incidents.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · Chứng chỉ Kubernetes</span>
<h2>CKA là cửa chính; CKAD và CKS là hai nhánh rẽ — và chứng chỉ chỉ có giá khi đi cùng một dự án người khác mở ra kiểm được</h2>
<p class="lead">Bạn đã đi gần hết khoá: dựng cụm, nâng cấp, sao lưu etcd, gia hạn chứng chỉ, lập lịch, gỡ lỗi. Bài này trả lời câu hỏi rất thực tế của một sinh viên sắp xin thực tập DevOps: trong họ chứng chỉ Kubernetes (KCNA, KCSA, CKAD, CKA, CKS) thì thi cái nào, theo thứ tự nào, chứng chỉ giữ được bao lâu, các chứng chỉ của nhà cung cấp cloud đứng ở đâu, và khi viết CV thì chứng chỉ với dự án thật cái nào nặng hơn. Mọi số liệu về kỳ thi trong bài đều chép từ trang chính thức của Linux Foundation, đọc ngày 11/12/2026 — giá và chính sách hay đổi, nên trước khi mua bạn tự đọc lại trang.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-12-4-cka-ckad-cks/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-12-4-cka-ckad-cks/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">bài 12.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">bài 12.3</a>: bài 12.1 đã đọc kỹ đề cương CKA (5 mảng, tỉ trọng, phiên bản 1.37) và đối chiếu từng mục với bài của khoá; bài 12.3 đã luyện kể câu trả lời phỏng vấn quản trị cụm. Bài này không lặp lại các phần đó — nó đặt CKA vào <em>bản đồ</em> các chứng chỉ quanh nó và giúp bạn chọn đường.</p></div>

<h3>1. Bản đồ chứng chỉ: năm cái tên, hai loại kỳ thi</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy nghĩ tới bằng lái xe. Có bằng cho người chỉ cần biết lái xe đi chợ, có bằng cho người lái xe tải đường dài, có thêm chứng nhận cho người chở hàng nguy hiểm. Họ chứng chỉ Kubernetes cũng vậy: người <em>viết ứng dụng chạy trên cụm</em>, người <em>vận hành chính cụm</em>, và người <em>chịu trách nhiệm bảo mật cụm</em> thi ba kỳ thi khác nhau. Thêm hai kỳ "nhập môn" dạng trắc nghiệm ở dưới cùng.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CKS</span><span class="lz-v">Certified Kubernetes Security Specialist (chuyên gia bảo mật Kubernetes). Thi thực hành. <strong>Phải đã thi đỗ CKA trước.</strong></span></div>
<div class="lz-layer"><span class="lz-k">CKA</span><span class="lz-v">Certified Kubernetes Administrator (quản trị viên Kubernetes). Thi thực hành — chính là đích của khoá này. Không có điều kiện thi trước.</span></div>
<div class="lz-layer"><span class="lz-k">CKAD</span><span class="lz-v">Certified Kubernetes Application Developer (lập trình viên ứng dụng chạy trên Kubernetes). Thi thực hành. Không có điều kiện thi trước.</span></div>
<div class="lz-layer"><span class="lz-k">KCNA · KCSA</span><span class="lz-v">Hai kỳ "associate" (mức nhập môn): Kubernetes and Cloud Native Associate và Kubernetes and Cloud Native Security Associate. Thi <strong>trắc nghiệm</strong>, không gõ lệnh.</span></div>
</div>
<p>Thứ tự trong hình là mức "khó và chuyên" tăng dần, <strong>không phải</strong> thứ tự bắt buộc — duy nhất ràng buộc cứng là CKS cần CKA (mục 3). Chạy chương trình 01: nó đọc tệp <code>chung-chi.yaml</code> (số liệu chép từ trang Linux Foundation, ngày đọc ghi ngay trong tệp), in bảng so sánh và <em>tự cộng</em> tỉ trọng các mảng của mỗi chứng chỉ để chắc mình không chép sai (phải ra đúng 100):</p>
<div class="out">Nguồn: trang chính thức của Linux Foundation, đọc 2026-12-11
mã    dạng thi                                              phút  hiệu lực  thi trước tổng %
KCNA  trắc nghiệm, trực tuyến, có giám thị                  90    2 năm     —         100 ✓
KCSA  trắc nghiệm, trực tuyến, có giám thị                  90    2 năm     —         100 ✓
CKAD  thực hành trên dòng lệnh, trực tuyến, có giám thị     120   2 năm     —         100 ✓
CKA   thực hành trên dòng lệnh, trực tuyến, có giám thị     120   2 năm     —         100 ✓
CKS   thực hành trên dòng lệnh, trực tuyến, có giám thị     120   2 năm     CKA       100 ✓

CKS — các mảng:
  15%   Cluster Setup
  15%   Cluster Hardening
  10%   System Hardening
  20%   Minimize Microservice Vulnerabilities
  20%   Supply Chain Security
  20%   Monitoring, Logging and Runtime Security</div>
<p>Hai điều đọc ra từ bảng. Một: ba kỳ <strong>thực hành</strong> (CKAD, CKA, CKS) đều dài 120 phút và dùng chung kiểu "ngồi trước terminal, giải tác vụ trên cụm thật" — kỹ thuật thi ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> dùng được cho cả ba. Hai: <strong>cả năm chứng chỉ đều ghi hiệu lực 2 năm</strong> (CKA/CKAD/CKS theo FAQ của Linux Foundation; riêng CKA và CKAD đạt trước 01/04/2024 có hiệu lực 3 năm). Phần "có hạn" bàn ở mục 4.</p>
<div class="callout warn"><p><strong>Đừng nhầm hai loại "thi".</strong> KCNA và KCSA là trắc nghiệm 90 phút — kiểm bạn <em>biết</em> khái niệm. CKAD/CKA/CKS là thực hành 120 phút — kiểm bạn <em>làm được</em>. Nhà tuyển dụng đọc "CKA" là hiểu bạn đã gõ lệnh giải tác vụ trên cụm; đọc "KCNA" là hiểu bạn đã học khái niệm. Cả hai đều hợp lệ, chỉ là hai mức bằng chứng khác nhau.</p></div>

<h3>2. Ba người, ba bộ não: CKAD, CKA, CKS</h3>
<p>Cùng một cụm, ba vai nhìn vào ba chỗ khác nhau. Dùng toà nhà ở đầu khoá: <strong>CKAD</strong> là người thuê phòng kinh doanh trong toà nhà — biết khai báo phòng của mình (Deployment, ConfigMap, probe) nhưng không đụng tới ban quản lý. <strong>CKA</strong> là ban quản lý toà nhà — dựng toà, nâng cấp, giữ két sổ cái (etcd), phát thẻ ra vào (chứng chỉ), xếp phòng, khắc phục sự cố. <strong>CKS</strong> là trưởng bảo vệ — khoá cửa, kiểm camera, rà người lạ, nhưng muốn làm được điều đó thì trước hết phải hiểu toà nhà vận hành thế nào, nên mới đòi CKA trước.</p>
<table>
<thead><tr><th>Chứng chỉ</th><th>Ai hợp</th><th>Các mảng (tỉ trọng, theo trang đọc 11/12/2026)</th></tr></thead>
<tbody>
<tr><td>CKAD</td><td>Lập trình viên backend/fullstack đẩy ứng dụng lên cụm do người khác dựng</td><td>Application Design and Build 20% · Application Deployment 20% · Application Observability and Maintenance 15% · Application Environment, Configuration and Security 25% · Services and Networking 20%</td></tr>
<tr><td>CKA</td><td>DevOps, SRE, platform engineer, quản trị viên hệ thống chuyển sang cloud-native</td><td>Troubleshooting 30% · Cluster Architecture, Installation and Configuration 25% · Services and Networking 20% · Workloads and Scheduling 15% · Storage 10%</td></tr>
<tr><td>CKS</td><td>Người đã quản trị cụm và giờ chịu trách nhiệm bảo mật</td><td>Cluster Setup 15% · Cluster Hardening 15% · System Hardening 10% · Minimize Microservice Vulnerabilities 20% · Supply Chain Security 20% · Monitoring, Logging and Runtime Security 20%</td></tr>
</tbody>
</table>
<p>Với bạn — người học Node.js đang nhắm vị trí Intern DevOps — hãy tự hỏi "tuần đầu ở dự án mình đụng vào cái gì?". Đa phần dự án outsourcing cho khách hàng: bạn được cấp quyền vào một namespace, đọc pipeline có sẵn, xem log pod, sửa manifest qua pull request. Đó là việc ở mức <em>CKAD</em> và nửa đầu của <em>CKA</em> (Workloads, Services). Việc bên trong control plane (nâng cấp, etcd, chứng chỉ) thường thuộc nhóm hạ tầng/ platform — bạn sẽ chạm tới dần khi được tin cậy. Đó là lý do khoá này dạy phần quản trị, còn phần "chạy ứng dụng" đã nằm ở khoá <a href="/courses/kubernetes">Kubernetes</a>.</p>
<div class="callout ok"><p><strong>Chồng lấn có lợi:</strong> mảng Services and Networking có mặt ở cả CKAD (20%) lẫn CKA (20%), và Workloads/cấu hình ứng dụng ở CKA trùng nhiều với CKAD. Nghĩa là học CKA xong, phần "người dùng cụm" của CKAD bạn đã nắm gần hết; thứ còn thiếu là tốc độ viết manifest ứng dụng. Đây là nhận xét từ việc so tên mảng, không phải thống kê chính thức.</p></div>

<h3>3. Điều kiện dự thi CKS — và thứ tự nào hợp lệ</h3>
<p>Trang chính thức của CKS ghi người dự thi "must have taken and passed" CKA trước khi thi CKS (cụm từ trích nguyên văn). CKA và CKAD thì ghi "no pre-requisites" — ai cũng thi thẳng được. Lưu ý chữ chính xác: trang <em>không</em> nói CKA phải còn hiệu lực lúc thi CKS, nên bài không khẳng định điều đó — bạn tự đọc lại trang trước khi đăng ký.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">KCNA (tuỳ chọn)</span><span class="lz-d">Trắc nghiệm làm quen khái niệm. Không bắt buộc cho bất kỳ kỳ nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CKA</span><span class="lz-d">Cửa chính: không điều kiện, và là điều kiện của CKS.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CKAD hoặc CKS</span><span class="lz-d">Rẽ theo việc bạn làm: viết/đẩy ứng dụng nhiều hơn → CKAD; chịu trách nhiệm bảo mật cụm → CKS.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gia hạn</span><span class="lz-d">Mỗi chứng chỉ hết hạn sau 2 năm; thi lại và đỗ trước hạn để làm mới (mục 4).</span></div>
</div>
<p>Chương trình 02 là một bộ kiểm thứ tự rất nhỏ: nó đọc <code>dieu_kien_truoc</code> của từng chứng chỉ trong YAML và xét năm kế hoạch giả định. Nó <em>chỉ</em> mô phỏng một quy tắc (CKS cần CKA) và cộng giá "chỉ thi" của trang đã đọc — không biết ngày thi, số lần thi lại hay gói khuyến mãi:</p>
<div class="out">MÔ PHỎNG (không phải Linux Foundation) — quy tắc theo trang chứng chỉ CKS: phải đã đỗ CKA trước khi thi CKS
A — nhảy thẳng CKS                   KHÔNG HỢP LỆ — CKS cần đã đỗ CKA trước   (tiền chỉ thi: 445 USD)
B — CKS trước, CKA sau               KHÔNG HỢP LỆ — CKS cần đã đỗ CKA trước   (tiền chỉ thi: 890 USD)
C — CKA rồi CKS                      hợp lệ   (tiền chỉ thi: 890 USD)
D — CKAD, CKA, CKS (đủ ba)           hợp lệ   (tiền chỉ thi: 1335 USD)
E — KCNA để làm quen, rồi CKA        hợp lệ   (tiền chỉ thi: 695 USD)</div>
<p>Đọc kết quả: kế hoạch A (nhảy thẳng CKS) và B (CKS rồi mới CKA) đều không hợp lệ; C, D, E hợp lệ. Cột tiền cho thấy B tốn tiền đúng bằng C mà lại không thi được — đó là kiểu sai đắt nhất. Con số USD ở đây chỉ là tổng giá "exam only" trang ghi ngày 11/12/2026 (CKA/CKAD/CKS 445, KCNA/KCSA 250); bạn có gói đi kèm khoá học hay gói đăng ký riêng thì giá khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "bảo mật" đang hot rồi mua CKS trước.</strong> CKS cần CKA, nên mua CKS khi chưa có CKA là mua một kỳ thi không thi được. Còn nếu bạn đã gom đủ tiền: chỉ mua kỳ nào bạn thi được <em>ngay</em> và sẽ thi <em>trong thời hạn của vé</em> — trang CKA và CKAD ghi "12 Month Exam Eligibility" (12 tháng để đặt lịch và thi); vé mua mà không thi trong hạn thì tiền mất. Cách tránh: viết kế hoạch ra giấy theo thứ tự C hoặc D ở trên, mua từng kỳ khi đã ôn xong kỳ trước.</p></div>

<h3>4. Chứng chỉ có hạn — như thẻ ra vào của cụm</h3>
<p>Nhớ thẻ ra vào của cụm kubeadm hết hạn sau 1 năm (bài 5.2)? Chứng chỉ nghề cũng có hạn, và cũng lặng lẽ hết nếu không ai nhắc. Theo FAQ của Linux Foundation (đọc 11/12/2026): CKA, CKAD, CKS có hiệu lực <strong>2 năm</strong>; muốn làm mới thì <strong>thi lại và đỗ trước ngày hết hạn</strong>, chứng chỉ mới tính 2 năm từ ngày đỗ. FAQ còn nêu một chương trình mà CKS đạt hoặc gia hạn từ 18/06/2026 sẽ tự gia hạn CKA theo ngày hết hạn của CKS — nghĩa là nếu sau này bạn lấy cả hai, thi CKS có thể "kéo" CKA sống lâu hơn. Chương trình 03 tính thử bằng ngày giả định (không phải ngày thật của bạn hay của ai):</p>
<div class="out">MÔ PHỎNG (không phải Linux Foundation) — quy tắc theo FAQ docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks
Giả định: đỗ CKA ngày 2027-03-15, đỗ CKS ngày 2027-09-20
CKA hết hạn nếu đứng một mình:      2029-03-15
CKS hết hạn:                         2029-09-20
CKS đỗ sau 18/06/2026?               có
CKA sau khi CKS tự gia hạn cho nó:   2029-09-20
CKA được kéo dài thêm 189 ngày</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đỗ CKA</span><span class="lz-t">Ngày N</span><span class="lz-d">Chứng chỉ có hiệu lực 2 năm kể từ ngày đỗ.</span></div>
<div class="lz-step"><span class="lz-k">Đỗ CKS</span><span class="lz-t">Ngày M &gt; N</span><span class="lz-d">CKS có hạn riêng M + 2 năm; theo FAQ, CKA có thể được kéo tới đúng ngày đó.</span></div>
<div class="lz-step"><span class="lz-k">Cảnh báo</span><span class="lz-t">Trước hạn vài tháng</span><span class="lz-d">Đặt lời nhắc vào lịch — như cảnh báo chứng chỉ cụm sắp hết hạn.</span></div>
<div class="lz-step"><span class="lz-k">Thi lại</span><span class="lz-t">Đỗ trước hạn</span><span class="lz-d">Chứng chỉ mới tính 2 năm từ ngày đỗ lần thi lại.</span></div>
</div>
<p>Đây là mô phỏng với một quy tắc đọc từ FAQ — bài <em>không</em> mô phỏng điều kiện chi tiết của chương trình tự gia hạn. Trước khi dựa vào nó, đọc FAQ gốc (link ở cuối bài). Tương tự, về số lần thi lại, trang sản phẩm ghi cả "Two exam attempts" ở phần đầu lẫn "One Retake" ở phần "Includes" và không giải thích chỗ khác nhau — nên bài không khẳng định số lần: đọc kỹ lúc mua, vì nó đổi cách bạn lập kế hoạch (thi một lần "thử" hay phải ôn kỹ rồi mới đặt lịch).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đỗ rồi để đó, hai năm sau mới nhớ.</strong> Kỹ năng thực hành Kubernetes mòn nhanh nếu không gõ lệnh, và chứng chỉ thì hết hạn đúng ngày. Trong hai năm có nhiều bản minor mới ra (mỗi bản minor chỉ được vá khoảng một năm). Cách tránh: đặt lời nhắc trong lịch ba tháng trước hạn và duy trì cụm lab (cụm LabFlow của khoá) để vẫn gõ lệnh hằng tháng. Kỹ năng sống nhờ dùng, không nhờ tấm bằng.</p></div>

<h3>5. Chứng chỉ "của cloud" đứng ở đâu</h3>
<p>Khi nói "chứng chỉ Kubernetes của cloud", có ba nhóm khác nhau, dễ lẫn:</p>
<ul>
<li><strong>Chứng chỉ của Linux Foundation / CNCF</strong> (KCNA, KCSA, CKAD, CKA, CKS): trung lập nhà cung cấp, thi trên Kubernetes "gốc" như bạn dựng bằng kubeadm. Đây là nhóm của bài này.</li>
<li><strong>Chứng chỉ của nhà cung cấp cloud</strong> (AWS, Microsoft Azure, Google Cloud): thi về nền tảng của chính họ — mạng, danh tính, dịch vụ quản lý. Bài này <em>không</em> khẳng định đề thi cụ thể nào chứa bao nhiêu Kubernetes: đọc "exam guide" (hướng dẫn kỳ thi) chính thức của từng nhà cung cấp rồi quyết định. Trong web này, khoá <a href="/courses/cloud-architecture">Cloud Architecture</a> bàn về hướng Azure và Google Cloud, còn EKS (dịch vụ Kubernetes quản lý của AWS) sẽ học kỹ ở khoá aws-devops-pro (đang soạn).</li>
<li><strong>Kỹ năng vận hành cụm managed</strong> (EKS, GKE, AKS): không phải một chứng chỉ, mà là việc làm thật — nhà cung cấp lo control plane, bạn vẫn lo nâng phiên bản, add-on, quota, lập lịch (bài 12.3).</li>
</ul>
<p>Điểm cần nhớ: CKA là trung lập nhà cung cấp và luyện đúng phần "bên trong cụm" — thứ vẫn có ích khi công ty dùng EKS/GKE/AKS, vì mọi cụm managed đều là Kubernetes bên dưới. Ngược lại một chứng chỉ cloud không dạy bạn kubeadm hay etcd — và đó là chỗ mà phỏng vấn viên hay đào.</p>

<h3>6. Chứng chỉ vs dự án thật trong CV</h3>
<p><strong>Tình huống thật:</strong> một người đọc CV phải lướt nhiều hồ sơ intern. Với mỗi dòng họ tự hỏi: <em>mình kiểm được dòng này không?</em> "Biết Kubernetes" thì không kiểm được; "CKA" thì kiểm được qua nhà cấp bằng (nếu nhà cấp có cách tra cứu); "Vận hành cuongthai.com" thì kiểm được bằng cách mở trang web, đọc kho mã, đọc sổ tay sự cố. Chương trình 04 chấm ba bản CV <em>giả định</em> theo đúng tiêu chí đó. Lưu ý: thước đo này do bài tự đặt để bạn nghĩ, không phải chuẩn ngành:</p>
<div class="out">MÔ PHỎNG (thước đo tự đặt của bài, không phải chuẩn ngành)

CV 1 — chỉ liệt kê chứng chỉ
  ✓ CKA (đã đỗ)  [ma_xac_minh_chung_chi]
  · Biết Kubernetes, Docker, CI/CD  (không có gì để mở ra kiểm)
  → 1/2 dòng kiểm được; 1 loại bằng chứng khác nhau

CV 2 — chỉ có dự án tự vận hành
  ✓ Vận hành cuongthai.com: Cloudflare → nginx → Docker Compose trên một VPS  [url_song, kho_ma, runbook]
  ✓ Sự cố 18/08/2026: build xanh nhưng API 502 ~7 phút → thêm chốt kiểm trước khi đẩy  [kho_ma, postmortem]
  · Biết Kubernetes  (không có gì để mở ra kiểm)
  → 2/3 dòng kiểm được; 4 loại bằng chứng khác nhau

CV 3 — chứng chỉ + dự án có thật
  ✓ CKA (đã đỗ)  [ma_xac_minh_chung_chi]
  ✓ Cụm LabFlow 3 máy ảo: kubeadm, nâng cấp minor, sao lưu + khôi phục etcd  [kho_ma, runbook, nhat_ky_dien_tap]
  ✓ Vận hành cuongthai.com trên một VPS (không dùng cụm — có lý do)  [url_song, kho_ma, postmortem]
  → 3/3 dòng kiểm được; 6 loại bằng chứng khác nhau</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lời khẳng định</div><div class="lz-nsub">"Biết Kubernetes". Ai cũng viết được, không ai kiểm được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chứng chỉ</div><div class="lz-nsub">Cho thấy bạn đã giải được tác vụ trong 2 giờ dưới áp lực. Không cho thấy bạn đã vận hành thứ gì lâu dài.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dự án có bằng chứng</div><div class="lz-nsub">Kho mã, runbook, postmortem, nhật ký diễn tập: cho thấy bạn đã làm, đã hỏng, đã sửa.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cả hai, khớp nhau</div><div class="lz-nsub">Chứng chỉ chứng minh nền; dự án chứng minh bạn dùng nền đó. Hỏi gì cũng kể được từ việc thật.</div></div></div>
</div>
<p>Ba bản chia hai trục: CV 1 có chứng chỉ nhưng nửa số dòng chỉ là lời khẳng định; CV 2 có dự án thật nhưng thiếu nền Kubernetes; CV 3 có cả hai và cả ba dòng đều chỉ tới thứ mở ra kiểm được. Cái khó của CV 3 là nó đòi bạn <em>thật sự làm</em> — và đó chính là dự án xuyên suốt "Cụm LabFlow tự quản trị" của khoá này (cụm kubeadm, nâng cấp, sao lưu + khôi phục etcd). Mỗi mốc là một dòng CV có bằng chứng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — liệt kê công cụ thay vì kể việc đã làm.</strong> "Kubernetes, Docker, CI/CD, AWS" là bốn lời khẳng định không bằng chứng; phỏng vấn viên sẽ chọn đúng từ bạn yếu nhất để đào. Hãy viết một dòng theo mẫu: <em>việc + kết quả + chỗ kiểm</em>, ví dụ "nâng cụm 3 máy ảo từ 1.35 lên 1.36 theo từng node (drain → nâng → uncordon), nhật ký trong kho". Nếu chưa làm thì đừng viết — làm xong rồi viết.</p></div>

<h3>7. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng thi</h3>
<p>cuongthai.com không có cụm: Cloudflare → nginx → Docker Compose trên một VPS, ảnh build ở máy nhà rồi VPS kéo về và tráo, deploy bằng script <code>deploy-nha.sh</code>. Một VPS + script ở quy mô này là lựa chọn <em>đúng</em>, không phải thiếu sót: bạn không cần cụm, và không cần CKA để vận hành nó. Chứng chỉ không làm cuongthai.com chạy tốt hơn.</p>
<p>Nhưng cuongthai.com lại là <strong>kho bằng chứng</strong> cho dòng CV: sự cố 18/08/2026 (dựng nhầm Dockerfile Alpine với engine Prisma bản glibc, build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng bảy phút → thêm chốt kiểm trước khi đẩy) là một postmortem thật bạn kể được trong phỏng vấn DevOps, không cần chạm Kubernetes. Vì vậy với Cường, thứ tự gợi ý (một <em>khuyến nghị</em> của bài, không phải quy định):</p>
<ol>
<li><strong>Trước khi nộp đơn Intern DevOps:</strong> chưa cần chứng chỉ nào. Có thể có KCNA nếu muốn một dấu mốc nhập môn, nhưng dự án LabFlow có bằng chứng và câu chuyện cuongthai.com có sức nặng hơn.</li>
<li><strong>Sau khi xong khoá này và có cụm LabFlow:</strong> thi CKA — vì khoá này luyện đúng phần đó và bạn đã có lab giống đề.</li>
<li><strong>Chỉ khi việc đòi hỏi:</strong> CKAD nếu dự án bạn chủ yếu viết và đẩy ứng dụng; CKS nếu được giao bảo mật cụm (khoá <a href="/courses/cloud-container-security">cloud-container-security</a> và <a href="/courses/devsecops">devsecops</a> — sẽ học kỹ phần này ở đó, hai khoá đang soạn).</li>
</ol>
<p>Khi nào mới đáng cân nhắc cụm tự host? Khi có nhiều dịch vụ, nhiều đội dùng chung hạ tầng, cần cô lập và tự lành ở quy mô mà một VPS không gánh nổi, hoặc khách hàng yêu cầu chạy trong trung tâm dữ liệu của họ. Khi đó tấm bằng CKA nói lên rằng bạn hiểu phần control plane bên dưới.</p>

<h3>Chạy thử từng bước</h3>
<p><strong>A. Trên máy bạn (Node 22+, Mac/Windows/Linux).</strong> Cần gói js-yaml (<code>npm install js-yaml@4</code> trong thư mục chứa <code>chay/</code>) và <code>kubectl</code> trong PATH cho chương trình 05 (không cần cụm). Năm chương trình chạy hoàn toàn trên máy bạn, không dùng mạng:</p>
<pre><code class="language-bash"># trong thư mục có chay/ và node_modules/js-yaml (npm install js-yaml@4)
node chay/cka-12-4-cka-ckad-cks/01-bang-chung-chi.mjs
node chay/cka-12-4-cka-ckad-cks/02-kiem-thu-tu.mjs
node chay/cka-12-4-cka-ckad-cks/03-han-chung-chi.mjs
node chay/cka-12-4-cka-ckad-cks/04-bang-chung-cv.mjs
node chay/cka-12-4-cka-ckad-cks/05-tac-vu.mjs   # cần kubectl trong PATH, không cần cụm</code></pre>
<p>Dòng đầu của 02, 03, 04 đều cho biết đó là "MÔ PHỎNG" — đừng nhầm với output của hệ thống thật. Chương trình 01 chỉ đọc YAML và cộng tỉ trọng; 05 gọi <code>kubectl create … --dry-run=client</code> để sinh manifest thật. Đọc ngay một phần dữ liệu mà 01 và 02 dùng — khối CKS trong <code>chung-chi.yaml</code>:</p>
<pre><code class="language-yaml">  - ma: CKS
    ten: Certified Kubernetes Security Specialist
    dang_thi: thực hành trên dòng lệnh, trực tuyến, có giám thị
    phut: 120
    hieu_luc_nam: 2
    gia_usd: 445
    dieu_kien_truoc: [CKA]   # trang: phải đã "taken and passed" CKA trước khi thi CKS
    mang:
      - { ten: Cluster Setup, pct: 15 }
      - { ten: Cluster Hardening, pct: 15 }
      - { ten: System Hardening, pct: 10 }
      - { ten: Minimize Microservice Vulnerabilities, pct: 20 }
      - { ten: Supply Chain Security, pct: 20 }
      - { ten: "Monitoring, Logging and Runtime Security", pct: 20 }</code></pre>
<p><strong>B. Trên 3 máy ảo kubeadm của bạn (dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</strong> Tự kiểm xem mình đã có bằng chứng cho dòng CV chưa. Trong kho mã của dự án cụm LabFlow:</p>
<pre><code class="language-bash"># trong kho mã của dự án cụm LabFlow — mỗi dòng CV nên chỉ tới một thứ như thế này
git log --oneline | head -20
ls docs/runbook/ docs/postmortem/ 2&gt;/dev/null</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> <code>git log</code> liệt kê các commit có thông điệp nói rõ việc đã làm (dựng cụm, nâng cấp, sao lưu), và thư mục runbook/postmortem (nếu bạn đã tạo) có tệp. <strong>Đạt khi:</strong> bạn chỉ ra được ít nhất ba commit/tệp ứng với ba dòng CV của bạn.</p></div>

<h3>Tác vụ kiểu đề thi (bài luyện tự soạn, không phải đề thật)</h3>
<p><strong>Đề (gợi ý 8–10 phút):</strong> Trên cụm của bạn, đội A cần một namespace <code>doi-a</code>. Tạo ServiceAccount <code>ci-bot</code> trong đó; chỉ cho nó quyền ClusterRole <code>edit</code> <em>trong namespace này</em>. Giới hạn namespace tối đa 10 pod, tổng requests CPU 2, requests bộ nhớ 2Gi. Cuối cùng chạy Deployment <code>web</code> ảnh <code>nginx:1.27</code>, 2 bản sao. Hướng dẫn: tất cả bằng lệnh imperative, không viết YAML tay. Chương trình 05 chạy phiên bản "không cần cụm" của cùng các lệnh bằng <code>--dry-run=client -o yaml</code> rồi đọc lại bằng js-yaml:</p>
<div class="out">ns.yaml     Namespace/doi-a
sa.yaml     ServiceAccount/ci-bot (ns doi-a)
quota.yaml  ResourceQuota/han-muc (ns doi-a)
rb.yaml     RoleBinding/ci-sua (ns doi-a)
web.yaml    Deployment/web (ns doi-a)
hạn mức: {"pods":"10","requests.cpu":"2","requests.memory":"2Gi"}
ràng buộc: ServiceAccount doi-a/ci-bot → ClusterRole edit</div>
<p>Lời giải thật trên cụm của bạn (bỏ cờ dry-run) — lưu ý dòng cuối:</p>
<pre><code class="language-bash"># đề luyện — lời giải bằng lệnh imperative (chạy thật trên cụm của bạn)
kubectl create namespace doi-a
kubectl create serviceaccount ci-bot -n doi-a
kubectl create rolebinding ci-sua -n doi-a --clusterrole=edit --serviceaccount=doi-a:ci-bot
kubectl create resourcequota han-muc -n doi-a --hard=pods=10,requests.cpu=2,requests.memory=2Gi
kubectl create deployment web -n doi-a --image=nginx:1.27 --replicas=2
# quota đang theo dõi requests.cpu/memory → pod phải khai requests, nếu không bị từ chối
kubectl set resources deployment web -n doi-a --requests=cpu=100m,memory=64Mi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quota theo requests mà pod không khai requests.</strong> Theo tài liệu Resource Quotas, khi namespace có quota cho CPU/bộ nhớ thì pod phải khai requests (hoặc limits) tương ứng, nếu không hệ thống có thể từ chối tạo pod. Deployment <code>web</code> tạo bằng <code>kubectl create deployment</code> không có requests, nên ReplicaSet có thể không tạo được pod cho tới khi bạn chạy <code>kubectl set resources</code>. Nhận ra bằng <code>kubectl get events</code>. Cách tránh dài hạn: một <code>LimitRange</code> đặt mặc định (bài 8.2) để người quên khai vẫn qua được.</p></div>
<pre><code class="language-bash">kubectl get events -n doi-a --sort-by=.metadata.creationTimestamp
kubectl describe resourcequota han-muc -n doi-a
kubectl auth can-i create deployments -n doi-a --as=system:serviceaccount:doi-a:ci-bot
kubectl auth can-i create deployments -n kube-system --as=system:serviceaccount:doi-a:ci-bot
kubectl get pods -n doi-a</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trước khi chạy <code>set resources</code>, <code>get events</code> có thể có sự kiện lỗi tạo pod liên quan đến quota/requests (theo tài liệu); sau đó <code>describe resourcequota</code> liệt kê mức đã dùng (Used) so với hạn mức (Hard) của pods, requests.cpu, requests.memory; <code>can-i … -n doi-a</code> trả <code>yes</code> còn <code>can-i … -n kube-system</code> trả <code>no</code> (vì RoleBinding chỉ có hiệu lực trong <code>doi-a</code>); <code>get pods</code> cho thấy hai pod của <code>web</code>, cột STATUS là Running khi ảnh đã kéo xong. <strong>Đạt khi:</strong> hai lệnh <code>can-i</code> cho đúng yes/no như trên và <code>describe resourcequota</code> hiện Used khác 0 cho pods.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Về chứng chỉ trong môi trường công ty (định tính, mỗi nơi một khác — bài này không khẳng định chính sách của công ty cụ thể nào):</p>
<ul>
<li><strong>Chứng chỉ là tín hiệu, không phải giấy phép:</strong> không có tấm bằng nào cho bạn quyền cluster-admin. Quyền do người phụ trách cấp, theo RBAC, và chỉ vài người có cluster-admin cùng lối vào khẩn cấp được ghi lại.</li>
<li><strong>Tập thể cùng học:</strong> nhiều đội chọn một người thi CKA rồi chia sẻ lại; việc nâng cấp, sao lưu etcd, gia hạn chứng chỉ vẫn đi theo <em>change request</em> và runbook chứ không phụ thuộc người có bằng.</li>
<li><strong>Cụm tự host</strong> (ngân hàng, khách hàng doanh nghiệp): cấu hình kubeadm trong Git, nâng cấp theo lịch (mỗi bản minor được vá khoảng một năm), sao lưu etcd ra ngoài cụm kèm diễn tập khôi phục, cảnh báo chứng chỉ sắp hết hạn. <strong>Cụm managed</strong> (EKS/GKE/AKS): nhà cung cấp lo control plane, đội vẫn lo nâng phiên bản, add-on, quota, lập lịch.</li>
<li><strong>Tuần đầu của intern DevOps ở dự án:</strong> thường là xin quyền truy cập, đọc tài liệu dự án, chạy thử pipeline có sẵn, đọc log. Đừng mong động vào control plane ngay. Điều làm bạn nổi bật là biết hỏi "namespace nào, quyền gì, ai duyệt thay đổi" — đúng tinh thần RBAC và change request.</li>
</ul>

<h3>Sự cố thật và góc kẻ xấu</h3>
<p><strong>Reddit "Pi-Day", 14/03/2023:</strong> khi nâng cụm 1.23 → 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nên cấu hình Calico chọn nhầm node. Bài học liên quan tới chứng chỉ: chứng chỉ không thay được thói quen đọc ghi chú phát hành trước khi nâng cấp; thói quen đó là của người vận hành, rèn bằng diễn tập. <strong>Datadog, 08/03/2023:</strong> một bản vá systemd ảnh hưởng route do Cilium quản lý — lại một lần nữa lỗi nằm ở chỗ "thay đổi ở tầng dưới mà cụm không báo trước". Cả hai là kể lại có nguồn, đúng mức tóm tắt ở danh mục k8s.af.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> chứng chỉ thực hành có giám thị, nhưng mọi chuyện "thi hộ", "mua đề rò rỉ" đều làm giá trị tấm bằng xuống: một buổi phỏng vấn thực hành (gõ lệnh, đọc log) lộ ngay. Với người học, phòng thủ tốt nhất là học bằng việc tự dựng và tự phá cụm — đúng cách khoá này dạy. Linux Foundation có quy định riêng cho kỳ thi; đọc trang chính sách của họ trước khi đăng ký.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "Em có chứng chỉ Kubernetes nào không? CKA và CKAD khác nhau thế nào?"</strong> Mẫu: "CKAD dành cho người viết ứng dụng chạy trên cụm — Deployment, ConfigMap, probe. CKA dành cho người vận hành cụm — kubeadm, nâng cấp, etcd, chứng chỉ, gỡ lỗi. Cả hai thi thực hành 2 giờ; em đang học theo hướng CKA và có cụm lab tự dựng." <em>Đào sâu:</em> "Vì sao CKS cần CKA?" — vì bảo mật cụm dựa trên hiểu cách cụm vận hành. <em>Lỗi hay gặp:</em> nói "CKA là học thuộc lệnh" — đề là tác vụ thực hành, phải hiểu để gỡ lỗi.</li>
<li><strong>(Intern/fresher) "Chưa có chứng chỉ thì em chứng minh mình biết Kubernetes bằng cách nào?"</strong> Mẫu: "Em có dự án cụm 3 máy ảo: dựng kubeadm, nâng cấp minor, sao lưu và khôi phục etcd, có runbook trong kho mã; và em tự vận hành một web thật trên một VPS với postmortem của sự cố." <em>Đào sâu:</em> "Mở kho mã cho anh xem chỗ khôi phục etcd." <em>Lỗi hay gặp:</em> kể mà không mở ra cho xem được.</li>
<li><strong>(1–2 năm) "Chứng chỉ của anh hết hạn sau bao lâu và làm gì?"</strong> Mẫu: "CKA/CKAD/CKS hiệu lực 2 năm (theo FAQ Linux Foundation), gia hạn bằng thi lại và đỗ trước hạn; em đặt lời nhắc trong lịch." <em>Đào sâu:</em> "Giữa hai lần thi có nhiều bản minor mới; làm sao giữ kỹ năng?" — duy trì cụm lab, nâng cấp theo từng bản. <em>Lỗi hay gặp:</em> không biết hạn, hoặc tưởng chứng chỉ vĩnh viễn.</li>
<li><strong>(3+ năm) "Công ty dùng EKS, vậy CKA còn giá trị gì?"</strong> Mẫu: "Control plane do AWS lo, nhưng nâng phiên bản, add-on, quota, lập lịch, mạng pod và gỡ lỗi node vẫn là việc của đội; CKA luyện đúng mô hình đó. Phần control plane em hiểu giúp em đọc lỗi khi managed cũng có chuyện." <em>Đào sâu:</em> "Khi nào nên tự host thay vì managed?" — yêu cầu chạy tại chỗ, kiểm soát, tuân thủ; đổi lại tự gánh nâng cấp và sao lưu. <em>Lỗi hay gặp:</em> nói "managed thì hết việc".</li>
</ol>

<h3>Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li>Phần ứng dụng trên cụm (nền của CKAD): khoá <a href="/courses/kubernetes">Kubernetes</a> — bài chứng chỉ ở đó là 10.4, đang soạn.</li>
<li>Bảo mật cụm sâu (nền của CKS): <a href="/courses/cloud-container-security">cloud-container-security</a>, <a href="/courses/devsecops">devsecops</a>.</li>
<li>Lộ trình nghề: <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/kubernetes">Kubernetes</a>.</li>
<li>Trong khoá này: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2 kỹ thuật thi</a> dùng được cho cả CKAD và CKS (cùng dạng thực hành trên terminal).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy năm chương trình ở mục "Chạy thử từng bước"; đổi lịch trong <code>lo-trinh.yaml</code> để thêm một kế hoạch của bạn và xem bộ kiểm báo hợp lệ hay không.</li>
<li>Mở lại các trang chứng chỉ chính thức; tự kiểm giá, số lần thi lại, hạn hiệu lực xem còn khớp với <code>chung-chi.yaml</code> không; sửa tệp nếu khác.</li>
<li>Sửa ngày đỗ trong <code>03-han-chung-chi.mjs</code> thành ngày bạn dự định thi CKA; ghi ngày hết hạn vào lịch, nhắc trước ba tháng.</li>
<li>Viết ba dòng CV của bạn theo mẫu "việc + kết quả + chỗ kiểm"; thêm chúng vào <code>cv-mau.yaml</code> và chạy 04.</li>
<li>Làm tác vụ kiểu đề thi trên cụm kind của bạn trong 10 phút, rồi chạy <code>can-i</code> để kiểm.</li>
</ol><p><strong>Đạt khi:</strong> 02 báo kế hoạch của bạn hợp lệ; 04 báo cả ba dòng CV của bạn kiểm được; hai lệnh <code>can-i</code> trả yes/no đúng như đề.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CKAD (Certified Kubernetes Application Developer)</span><span class="v">Chứng chỉ thực hành cho người viết ứng dụng chạy trên Kubernetes.</span></div>
<div class="kv"><span class="k">CKA (Certified Kubernetes Administrator)</span><span class="v">Chứng chỉ thực hành cho người quản trị cụm; đích của khoá này.</span></div>
<div class="kv"><span class="k">CKS (Certified Kubernetes Security Specialist)</span><span class="v">Chứng chỉ thực hành về bảo mật Kubernetes; cần đã đỗ CKA.</span></div>
<div class="kv"><span class="k">KCNA / KCSA (Associate)</span><span class="v">Hai kỳ trắc nghiệm nhập môn về Kubernetes cloud-native và bảo mật.</span></div>
<div class="kv"><span class="k">Performance-based (thi dựa trên thực hành)</span><span class="v">Kỳ thi bạn gõ lệnh giải tác vụ trên cụm thật, không chọn đáp án.</span></div>
<div class="kv"><span class="k">Proctored (có giám thị)</span><span class="v">Thi trực tuyến nhưng có người theo dõi qua camera và màn hình.</span></div>
<div class="kv"><span class="k">Retake (thi lại)</span><span class="v">Lượt thi tiếp theo khi lần trước chưa đỗ; số lượt ghi ở trang sản phẩm.</span></div>
<div class="kv"><span class="k">Renewal (gia hạn)</span><span class="v">Làm mới chứng chỉ bằng cách thi lại và đỗ trước ngày hết hạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CKAD cho người viết ứng dụng, CKA cho người vận hành, CKS cho người lo bảo mật; ba kỳ thực hành đều 120 phút.</li>
<li>CKA và CKAD không có điều kiện thi trước; CKS bắt buộc đã thi đỗ CKA — mua CKS trước là mua kỳ thi không thi được.</li>
<li>Chứng chỉ CKA/CKAD/CKS hiệu lực 2 năm (đạt từ 01/04/2024), gia hạn bằng thi lại và đỗ trước hạn; giá và số lần thi lại phải đọc lại trang chính thức lúc mua.</li>
<li>KCNA/KCSA là trắc nghiệm 90 phút (mức biết); CKAD/CKA/CKS thực hành (mức làm được).</li>
<li>Chứng chỉ cloud thi về nền tảng của nhà cung cấp; CKA luyện bên trong cụm nên vẫn có ích với EKS/GKE/AKS.</li>
<li>Chứng chỉ chứng minh nền, dự án có bằng chứng chứng minh bạn đã làm; CV mạnh có cả hai, khớp nhau — và cuongthai.com cùng cụm LabFlow là kho bằng chứng của bạn.</li>
</ul>

<p>Đọc thêm từ nguồn chính thức:</p>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Trang chứng chỉ CKS (Linux Foundation)</span><span class="lc-sub">Điều kiện thi, các mảng, hiệu lực, giá — đọc trước khi mua.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Trang chứng chỉ CKA (Linux Foundation)</span><span class="lc-sub">Thời lượng, phiên bản Kubernetes của đề, gói thi và thời hạn đặt lịch.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">FAQ CKA, CKAD, CKS</span><span class="lc-sub">Hiệu lực chứng chỉ, gia hạn bằng thi lại, điểm đỗ và chương trình tự gia hạn.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cncf/curriculum</span><span class="lc-sub">Đề cương PDF chính thức của CKA, CKAD, CKS — xem lịch sử các lần đổi.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, có nguồn, về Kubernetes ngoài đời.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — 🧪 Lab 12: a timed mock exam for the LabFlow cluster + 🛠 Project milestone 12|||12.5 — 🧪 Lab 12: phòng thi thử có giờ cho cụm LabFlow + 🛠 Mốc dự án 12",
      slug: "cka-12-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Chạy bộ chấm 15 phép trên đề thi thử chín tác vụ, đọc 15 lỗi của bài làm hỏng, phân tích nhật ký giờ, làm một tác vụ kiểu CKA và đo bốn bằng chứng trên cụm; nộp Mốc dự án 12 của cụm LabFlow.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · Lab + Project milestone 12</span>
<h2>A timed mock exam room for the LabFlow cluster: grade 15 checks over nine tasks, read your own time log, then take four measurements on your cluster — Project milestone 12</h2>
<p class="lead">The first four lessons of chapter 12 taught you to read the curriculum (12.1), type fast and in the right cluster (12.2), speak the four classic interview answers fluently (12.3) and choose a certification path (12.4). This lesson joins them into ONE acceptance session: you run a 15-check grader over a nine-task mock exam (100 points, matching the five domain weights of 12.1), find the 15 mistakes in a broken answer set, read the time logs of two mock sessions, solve one CKA-style task on your own, then take four measurements on your kind cluster. The result is Project milestone 12 of the LabFlow cluster: two timed mock sessions, answers that pass the grader, and four interview answers that quote numbers from your own cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-12-5-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-12-5-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 12: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">12.1</a> (five domains: Troubleshooting 30%, Cluster Architecture, Installation &amp; Configuration 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10%; a hands-on command-line exam, 2 hours), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> (generate YAML skeletons with <code>--dry-run=client -o yaml</code>, be on the right host or context for every task, skip hard tasks and come back), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">12.3</a> (the four classics: the path of <code>kubectl apply</code>, etcd losing quorum, upgrading without downtime, a NotReady node) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a> (a certificate must come with a project that has evidence). This lesson does NOT teach them again — it makes you use them together, on one set of files. The cluster part needs the kind cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; the virtual-machine part needs the three machines cp1, w1, w2, also built there.</p></div>

<h3>1. The brief: a ticket to "prove you can work against the clock"</h3>
<p>Picture this: you are about to apply for a DevOps internship at FPT Software, and your mentor writes: <em>"Before the interview, send me evidence, not promises: can you do nine cluster-administration tasks in 120 minutes, and can you retell the four classic answers with numbers from your own cluster?"</em> This is exactly the kind of work in an intern's first week: nobody trusts your hands on the real cluster yet, but everybody trusts a check that runs and a log that was measured.</p>
<p>You receive the folder <code>chay/cka-12-5-lab/</code>: the mock exam <code>de-thi-thu.yaml</code> (nine tasks T1–T9), the correct answers <code>bai-lam/tot/</code>, the broken answers <code>bai-lam/hong/</code> (generated by <code>00-sinh-hong.mjs</code>), two sample time logs and the graders. You must submit: the Milestone 12 dossier for YOUR cluster (the 🛠 section at the end).</p>
<h3>✅ Required for the lab</h3>
<ol><li>Run <code>01-cham-bai-lam.mjs</code> on <code>bai-lam/tot</code> and read every check: each one catches a mistake that exam candidates really make.</li><li>PREDICT FIRST, then run <code>00-sinh-hong.mjs</code> and <code>01-cham-bai-lam.mjs</code> on <code>bai-lam/hong</code>: write down the check code, the file and the line to fix for all 15 mistakes.</li><li>Run <code>02-nhat-ky-gio.mjs</code>: explain in words why session 1 loses points even though every task was "attempted".</li><li>Do the CKA-style task of section 9 and verify it with commands.</li><li>On your kind cluster take the four measurements C1–C4 of section 7, run the VM part of section 7 if you have the three machines, then clean up.</li></ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">de-thi-thu.yaml — nine tasks, 100 points</div><div class="lz-nsub">each task has a domain, points, suggested minutes, a context (which cluster or machine you must be on) and the answer file to submit</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">bai-lam/tot and bai-lam/hong — two answer sets</div><div class="lz-nsub">the correct set is the reference; the broken set has exactly 15 mistakes so you can practise reading errors before you write your own</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">01-cham-bai-lam.mjs — the 15-check grader</div><div class="lz-nsub">reads the files with js-yaml and compares them with the exam; a task earns points only if all its checks pass AND the context is right</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">time log + four pieces of evidence on the cluster</div><div class="lz-nsub">02 reads the log you write yourself; C1–C4 are commands on kind — what a static grader cannot replace</div></div></div>
</div>

<h3>2. The mock exam: nine tasks, weights matching the curriculum</h3>
<p>The exam is SELF-WRITTEN by this lesson (it is not a real Linux Foundation exam and not taken from one). It keeps three things of the real exam that 12.1 taught: hands-on work on the command line, 2 hours, and points split over five domains with weights 30/25/20/15/10. Adding up the tasks per domain: Troubleshooting = T6 15 + T9 15 = 30; Cluster Architecture, Installation &amp; Configuration = T2 8 + T7 9 + T8 8 = 25; Services &amp; Networking = T4 20; Workloads &amp; Scheduling = T1 7 + T5 8 = 15; Storage = T3 10.</p>
<table><thead><tr><th>Task</th><th>What to do</th><th>Domain</th><th>Points</th><th>Suggested min</th><th>Context</th></tr></thead><tbody>
<tr><td>T1</td><td>Deployment <code>web</code>, 3 replicas, <code>nginx:1.27</code>, with requests</td><td>Workloads &amp; Scheduling</td><td>7</td><td>6</td><td>kind-labflow</td></tr>
<tr><td>T2</td><td>ServiceAccount <code>ci-bot</code> that can only read Pods in <code>lab-12</code></td><td>Cluster Architecture…</td><td>8</td><td>8</td><td>kind-labflow</td></tr>
<tr><td>T3</td><td>StorageClass <code>cham</code> + PVC <code>du-lieu</code></td><td>Storage</td><td>10</td><td>8</td><td>kind-labflow</td></tr>
<tr><td>T4</td><td>Default-deny NetworkPolicy + allow <code>web</code> to <code>api</code> on port 8080</td><td>Services &amp; Networking</td><td>20</td><td>12</td><td>kind-labflow</td></tr>
<tr><td>T5</td><td>Pod <code>train</code> that can only run on the node labelled <code>workload=gpu</code> (tainted)</td><td>Workloads &amp; Scheduling</td><td>8</td><td>8</td><td>kind-labflow</td></tr>
<tr><td>T6</td><td>Fix a broken kube-scheduler static pod manifest</td><td>Troubleshooting</td><td>15</td><td>14</td><td>ssh cp1</td></tr>
<tr><td>T7</td><td>An upgrade plan 1.35 → 1.36 (with an etcd backup first)</td><td>Cluster Architecture…</td><td>9</td><td>10</td><td>ssh cp1</td></tr>
<tr><td>T8</td><td>Take an etcd snapshot and restore it into a NEW data directory</td><td>Cluster Architecture…</td><td>8</td><td>10</td><td>ssh cp1</td></tr>
<tr><td>T9</td><td>Node w2 is NotReady because kubelet was stopped: diagnosis and fix commands</td><td>Troubleshooting</td><td>15</td><td>14</td><td>ssh cp1 (only the middle stage goes to w2)</td></tr>
</tbody></table>
<p>The suggested minutes add up to 90; adding the 15-minute reserve (<code>phut_du_tru</code>) for reading the task, switching context and a final review gives 105 — a 15-minute buffer inside 120. These are this lesson's numbers; recompute them by adding the "Suggested min" column. The top of the exam file, exactly as it is:</p>
<pre><code class="language-yaml"># Đề thi thử TỰ SOẠN cho bài 12.5 — KHÔNG phải đề thật của Linux Foundation. Tỉ trọng 5 mảng theo bài 12.1 (đề cương v1.37).
# Mỗi tác vụ: id, mảng, điểm, phút gợi ý, ngữ cảnh (cụm hoặc máy phải ở), tệp bài làm cần nộp.
phut_tong: 120
phut_du_tru: 15          # để đọc đề, đổi ngữ cảnh, soát lại cuối giờ
trong_so:
  "Troubleshooting": 30
  "Cluster Architecture, Installation &amp; Configuration": 25
  "Services &amp; Networking": 20
  "Workloads &amp; Scheduling": 15
  "Storage": 10
tac_vu:
  - { id: T1, mang: "Workloads &amp; Scheduling", diem: 7,  phut: 6,  ngu_canh: "kind-labflow", tep: t1-deployment.yaml,
      de: "Trong namespace lab-12: tạo Deployment web, 3 bản sao, ảnh nginx:1.27, nhãn pod app=web; mỗi container yêu cầu requests cpu 100m và memory 128Mi." }
  - { id: T2, mang: "Cluster Architecture, Installation &amp; Configuration", diem: 8, phut: 8, ngu_canh: "kind-labflow", tep: t2-rbac.yaml,</code></pre>
<p>Look at the "Context" column. In the real exam today each task gives you the <code>ssh</code> command for a designated host; <code>kubectl</code> lives on that host and the base machine (<code>base</code>) has none — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> called this habit number one. This lesson turns it into a real check: every answer file must start with a line <code># ngữ cảnh: …</code> (Vietnamese for "context") that matches the exam, and <strong>the wrong context = 0 points for that task</strong> even if the content is right (a convention of this lesson's grader to train the habit — it does not claim how the real exam is marked). Note T9: its context is <code>ssh cp1</code>, not <code>ssh w2</code>, because <code>kubectl</code> only works on cp1; the <code>ssh w2</code> is one stage INSIDE the file (see section 7).</p>
<div class="callout warn"><p><strong>This lab differs from the exam room in two places.</strong> T1–T5 switch context because your lab is a kind cluster on your own machine; in the exam the matching step is <code>ssh</code> to the host the task names. T9 goes from cp1 to w2 and back because these are your own three VMs; the exam instructions say nested ssh is not supported, so in the exam work on the host the task designates and <code>exit</code> back to <code>base</code> before the next task. Details: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a>.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read + switch context</span><span class="lz-d">type <code>kubectl config use-context</code> or <code>ssh</code> to the right place, THEN work</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Generate a skeleton</span><span class="lz-d">kubectl create … --dry-run=client -o yaml; write by hand where a command cannot generate it</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Minimal edit</span><span class="lz-d">add only the fields the task asks for (requests, toleration…), do not rewrite</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify the result</span><span class="lz-d">get / describe / auth can-i — exactly what the task asks, no guessing</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Log the time</span><span class="lz-d">one line in the log: how many minutes, done or not, which pass</span></div>
</div>

<h3>3. Starter code 1 — 01-cham-bai-lam.mjs: fifteen checks on the correct answers</h3>
<p>The grader reads every file of an answer folder with js-yaml (<code>.sh</code> files are read as text) and compares it with the exam. Fifteen checks; the last column tells you where the rule comes from so you do not confuse "a convention of this lesson" with "a rule of Kubernetes":</p>
<table><thead><tr><th>Code</th><th>What mistake the check catches</th><th>Where the rule comes from</th></tr></thead><tbody>
<tr><td>K1</td><td>a file missing the first-line context comment, or naming the wrong cluster/machine</td><td>convention of this lesson (the 12.2 habit)</td></tr>
<tr><td>K2</td><td>a Deployment with the wrong name, namespace, replica count, a <code>:latest</code> image, or a selector that does not match the pod labels</td><td>the exam + the Deployment selector rule</td></tr>
<tr><td>K3</td><td>missing cpu or memory <code>requests</code></td><td>the exam</td></tr>
<tr><td>K4</td><td>a Role with extra verbs or a <code>*</code></td><td>the exam (least privilege — 5.4)</td></tr>
<tr><td>K5</td><td>a RoleBinding pointing at a missing Role/ServiceAccount, or a ServiceAccount in the wrong namespace</td><td>RBAC rule: a ServiceAccount belongs to a namespace</td></tr>
<tr><td>K6</td><td>a StorageClass with the wrong provisioner, binding mode or reclaim policy</td><td>the exam + StorageClass docs</td></tr>
<tr><td>K7</td><td>a PVC with the wrong size, access mode, class or namespace</td><td>the exam</td></tr>
<tr><td>K8</td><td>no NetworkPolicy that blocks all ingress (<code>podSelector: {}</code> selects EVERY Pod, no rules)</td><td>NetworkPolicy docs</td></tr>
<tr><td>K9</td><td>the rule letting <code>web</code> reach <code>api</code> has the wrong label or the wrong port</td><td>the exam</td></tr>
<tr><td>K10</td><td>scheduling simulation: the Pod cannot land exactly on node <code>gpu-1</code></td><td>taint/toleration and nodeSelector docs</td></tr>
<tr><td>K11</td><td>a <code>--…kubeconfig</code> flag points at a file that has no volumeMount</td><td>rule: a static pod only sees mounted files</td></tr>
<tr><td>K12</td><td>a <code>volumeMounts.name</code> that is not in <code>volumes</code></td><td>Pod spec rule</td></tr>
<tr><td>K13</td><td>an upgrade plan in the wrong order, without a backup, or without the <code>kubeadm</code> package upgrade step (new-minor repo + <code>apt-mark unhold</code>/<code>hold</code>) before <code>kubeadm upgrade</code></td><td>the kubeadm-upgrade page + 3.2, 3.3</td></tr>
<tr><td>K14</td><td>etcd commands missing certificate flags, or a restore that overwrites the old directory</td><td>the etcd operations page + 4.2, 4.3</td></tr>
<tr><td>K15</td><td>a NotReady diagnosis in the wrong order (fixing before reading the cause)</td><td>lesson 10.2 + the 4-step frame of 12.3</td></tr>
</tbody></table>
<p>The check most worth reading is K10, because it imitates something the real kube-scheduler does: for each node, reject it if the <code>nodeSelector</code> does not match the node labels, or if the node has a taint (effect <code>NoSchedule</code>/<code>NoExecute</code>) that the Pod has no matching toleration for. A toleration matches when <code>operator: Equal</code> and key, value and effect all agree, or when <code>operator: Exists</code> and key and effect agree (a toleration that leaves <code>effect</code> out matches every effect). The imaginary cluster lives in <code>the-gioi.yaml</code> (cp1 with the control-plane taint, two workers, and <code>gpu-1</code> with the label <code>workload=gpu</code> + the taint <code>gpu=true:NoSchedule</code>). Run it on the correct answers (commands run from the root of the lesson repo):</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/01-cham-bai-lam.mjs bai-lam/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kỳ thi thật, không phải Kubernetes thật) — bộ chấm tự soạn của bài 12.5: chỉ so trường trong tệp bài làm; bỏ qua: trạng thái Pod thật, mạng thật, đĩa thật. Lập lịch (K10) theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Chấm bai-lam/tot
✓ K1 mọi tệp bài làm có dòng đầu "# ngữ cảnh: …" khớp ngữ cảnh của đề (đổi đúng cụm/máy trước khi gõ)
✓ K2 T1: Deployment web / lab-12 / 3 bản sao / ảnh nginx:1.27 (không latest) / selector khớp nhãn pod
✓ K3 T1: container có requests cpu=100m và memory=128Mi
✓ K4 T2: Role chỉ có get/list/watch trên pods (không *, không verb thừa) trong lab-12
✓ K5 T2: RoleBinding trỏ Role và ServiceAccount có thật trong bài làm, cùng namespace lab-12
✓ K6 T3: StorageClass cham: no-provisioner + WaitForFirstConsumer + Retain
✓ K7 T3: PVC du-lieu 1Gi, ReadWriteOnce, storageClassName cham, ở lab-12
✓ K8 T4: có NetworkPolicy chặn mọi ingress: podSelector {} (chọn MỌI pod), policyTypes Ingress, không có rule ingress
✓ K9 T4: NetworkPolicy cho Pod app=web vào Pod app=api, đúng TCP 8080
✓ K10 T5: mô phỏng lập lịch — Pod train chỉ có thể rơi vào node nhãn workload=gpu (gpu-1)
✓ K11 T6: mọi cờ *kubeconfig của kube-scheduler trỏ tới tệp có volumeMount
✓ K12 T6: mọi volumeMount.name có trong volumes (tên khớp)
✓ K13 T7: kế hoạch nâng cấp: snapshot đầu tiên, nâng gói kubeadm (repo minor mới, unhold/hold) trước mỗi kubeadm upgrade, control plane trước worker, mỗi node drain → nâng kubelet → uncordon, chỉ một minor
✓ K14 T8: etcdctl snapshot save đủ 4 cờ (--endpoints --cacert --cert --key); etcdutl snapshot restore với --data-dir MỚI; sửa etcd.yaml
✓ K15 T9: chuỗi chẩn đoán NotReady theo thứ tự: describe node → status kubelet → journalctl -u kubelet → start kubelet → kubectl get nodes cuối
Tổng: 0 phép ✗ / 15
Điểm thi thử (một tác vụ chỉ có điểm khi MỌI phép của nó đạt và đúng ngữ cảnh):
  T1  7/7  
  T2  8/8  
  T3 10/10 
  T4 20/20 
  T5  8/8  
  T6 15/15 
  T7  9/9  
  T8  8/8  
  T9 15/15 
  Cộng: 100/100</div>
<p>Fifteen ✓ lines, 0 failed checks of 15 (the program prints the count in Vietnamese) and 100/100 points. This is a <em>simulation and a static grader</em>: the first output line says what it keeps (comparing fields in files, scheduling per the taint-and-toleration page) and what it skips (real Pod state, real network, real disks). It is NOT kubectl output.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 — the clock</span><span class="lz-v">only a timed session on a real machine tells you where you are slow (the time log, section 5)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — a real cluster</span><span class="lz-v">commands on kind and on the virtual machines: <code>get</code>, <code>describe</code>, <code>auth can-i</code> (section 7)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — simulation</span><span class="lz-v">K10 and the time log: keep a few rules, skip the rest</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — static grading</span><span class="lz-v">read files, compare fields: fast and repeatable, but it only knows "the file looks right"</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green grader means the cluster will behave".</strong> The grader only reads files: it does not know whether the image can be pulled, whether a node has room, or whether your CNI enforces NetworkPolicy. 100/100 only means "eligible to be tried on a cluster". The four pieces of evidence in section 7 are the real test. The reverse is also wrong: do not drop the static grader — it catches 15 small mistakes in milliseconds that would cost minutes each to find by typing on a cluster.</p></div>

<h3>4. A read-the-errors exercise: the fifteen mistakes of bai-lam/hong/</h3>
<p>The <code>hong/</code> folder is the correct set with exactly 15 edits, each breaking one check (T6 reuses the exam's broken file, so one file breaks two checks, K11 and K12). BEFORE you look at the answers, run the grader and read the errors — reading an error message is exactly what an interviewer asks about in "how do you debug":</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/01-cham-bai-lam.mjs bai-lam/hong</code></pre>
<div class="out">Chấm bai-lam/hong
✗ K1 mọi tệp bài làm có dòng đầu "# ngữ cảnh: …" khớp ngữ cảnh của đề (đổi đúng cụm/máy trước khi gõ)
    - T9: dòng đầu "# ngữ cảnh: ssh w2" ≠ "# ngữ cảnh: ssh cp1"
✗ K2 T1: Deployment web / lab-12 / 3 bản sao / ảnh nginx:1.27 (không latest) / selector khớp nhãn pod
    - ảnh "nginx:latest" ≠ nginx:1.27
✗ K3 T1: container có requests cpu=100m và memory=128Mi
    - requests.memory = (thiếu)
✗ K4 T2: Role chỉ có get/list/watch trên pods (không *, không verb thừa) trong lab-12
    - verbs = delete,get,list,watch (đề chỉ cho get,list,watch)
✗ K5 T2: RoleBinding trỏ Role và ServiceAccount có thật trong bài làm, cùng namespace lab-12
    - ServiceAccount default/ci-bot không có trong bài làm
    - subject ci-bot ở namespace default, đề đòi lab-12
✗ K6 T3: StorageClass cham: no-provisioner + WaitForFirstConsumer + Retain
    - reclaimPolicy Delete
✗ K7 T3: PVC du-lieu 1Gi, ReadWriteOnce, storageClassName cham, ở lab-12
    - dung lượng 5Gi ≠ 1Gi
✗ K8 T4: có NetworkPolicy chặn mọi ingress: podSelector {} (chọn MỌI pod), policyTypes Ingress, không có rule ingress
    - không có NetworkPolicy podSelector {} không rule ingress (chặn mặc định)
✗ K9 T4: NetworkPolicy cho Pod app=web vào Pod app=api, đúng TCP 8080
    - rule from không có podSelector app=web
    - cổng [] ≠ TCP 8080
✗ K10 T5: mô phỏng lập lịch — Pod train chỉ có thể rơi vào node nhãn workload=gpu (gpu-1)
    - không node nào hợp ⇒ Pod Pending: cp1: nodeSelector workload=gpu không khớp; taint node-role.kubernetes.io/control-plane:NoSchedule chưa được dung thứ | w1: nodeSelector workload=gpu không khớp | w2: nodeSelector workload=gpu không khớp | gpu-1: taint gpu=true:NoSchedule chưa được dung thứ
✗ K11 T6: mọi cờ *kubeconfig của kube-scheduler trỏ tới tệp có volumeMount
    - --authentication-kubeconfig trỏ /etc/kubernetes/scheduler.cnf nhưng không có volumeMount nào với mountPath đó
✗ K12 T6: mọi volumeMount.name có trong volumes (tên khớp)
    - volumeMount "kubeconfig" không có trong volumes (có: kube-config)
✗ K13 T7: kế hoạch nâng cấp: snapshot đầu tiên, nâng gói kubeadm (repo minor mới, unhold/hold) trước mỗi kubeadm upgrade, control plane trước worker, mỗi node drain → nâng kubelet → uncordon, chỉ một minor
    - bước đầu không phải snapshot_etcd
✗ K14 T8: etcdctl snapshot save đủ 4 cờ (--endpoints --cacert --cert --key); etcdutl snapshot restore với --data-dir MỚI; sửa etcd.yaml
    - snapshot save thiếu --cert=
✗ K15 T9: chuỗi chẩn đoán NotReady theo thứ tự: describe node → status kubelet → journalctl -u kubelet → start kubelet → kubectl get nodes cuối
    - thiếu journalctl -u kubelet
Tổng: 15 phép ✗ / 15</div>
<p>For every ✗ line write down: which file, which field, what to change it to. Only then open the answers — the program that generates the broken copy lists exactly what it edited:</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/00-sinh-hong.mjs</code></pre>
<div class="out">Sinh bai-lam/hong từ bai-lam/tot:
  K1   t9-notready.sh: dòng đầu ghi nhầm máy (ssh w2 thay vì ssh cp1: kubectl không chạy được trên w2)
  K2   t1-deployment.yaml: ảnh nginx:latest
  K3   t1-deployment.yaml: bỏ requests.memory
  K4   t2-rbac.yaml: thêm verb delete
  K5   t2-rbac.yaml: subject ci-bot ở namespace default (sửa lần xuất hiện cuối)
  K6   t3-luu-tru.yaml: reclaimPolicy Delete
  K7   t3-luu-tru.yaml: PVC xin 5Gi
  K8   t4-netpol.yaml: default-deny chỉ chọn Pod app=api, không phải mọi Pod
  K9   t4-netpol.yaml: cho cổng 80 thay vì 8080
  K10  t5-pod-gpu.yaml: bỏ toleration
  K13  t7-nang-cap.yaml: bỏ bước snapshot_etcd
  K14  t8-etcd.sh: bỏ cờ --cert
  K15  t9-notready.sh: bỏ journalctl
  K11  t6-kube-scheduler.yaml: lấy lại bản hỏng của đề (cờ trỏ scheduler.cnf)
  K12  t6-kube-scheduler.yaml: cùng bản hỏng đó có volumeMount "kubeconfig" nhưng volume tên "kube-config"</div>
<p>Two things are worth noticing in the score table at the end of that grading run (<code>01-hong.txt</code>): T9 loses its points because of the <em>wrong context</em>, not a wrong command — the first line says <code>ssh w2</code> while the exam wants <code>ssh cp1</code> (only cp1 has the admin kubeconfig, so <code>kubectl</code> cannot run on w2) — and T1 loses all 7 points because of two small mistakes (a <code>latest</code> image, a missing <code>memory</code>).</p>
<div class="out">Điểm thi thử (một tác vụ chỉ có điểm khi MỌI phép của nó đạt và đúng ngữ cảnh):
  T1  0/7  có phép ✗
  T2  0/8  có phép ✗
  T3  0/10 có phép ✗
  T4  0/20 có phép ✗
  T5  0/8  có phép ✗
  T6  0/15 có phép ✗
  T7  0/9  có phép ✗
  T8  0/8  có phép ✗
  T9  0/15 sai ngữ cảnh
  Cộng: 0/100</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — patching one error line at a time instead of finding the root cause.</strong> Errors K11 and K12 come from one file and one hurried hand: one wrong path (<code>.cnf</code>), one wrong volume name. Fix K11, run again, and K12 is still there — and in an exam room that is two file openings and two waits for kubelet to rebuild the pod. How to avoid it: read the whole error list once, fix the whole file, then re-check. This is also the lesson of 10.1 about a debugging routine.</p></div>

<h3>5. Starter code 2 — 02-nhat-ky-gio.mjs: reading the time log of a session</h3>
<p>Your score depends not only on knowing commands but on where the minutes burn. The time log is a YAML file you write yourself after each task: minutes used, done or not, which pass you are on. The two sample files (<code>nhat-ky-gio-mau.yaml</code> and <code>nhat-ky-gio-mau-2.yaml</code>) are numbers this lesson MADE UP so you can see the file shape — they are nobody's measurements. The program computes: which task took more than 2× its suggested minutes (this lesson's ceiling convention), how many minutes burned on tasks with no points, and how much the later session improved on the earlier one.</p>
<pre><code class="language-yaml">phien: 1
tac_vu:
  - { id: T1, phut_dung: 7,  xong: true,  luot: 1 }
  - { id: T2, phut_dung: 9,  xong: true,  luot: 1 }
  - { id: T3, phut_dung: 12, xong: true,  luot: 1 }
  - { id: T4, phut_dung: 25, xong: true,  luot: 1 }
  - { id: T5, phut_dung: 10, xong: true,  luot: 1 }
  - { id: T6, phut_dung: 30, xong: false, luot: 1 }
  - { id: T7, phut_dung: 14, xong: true,  luot: 1 }
  - { id: T8, phut_dung: 18, xong: false, luot: 1 }
  - { id: T9, phut_dung: 0,  xong: false, luot: 0 }</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): it is just addition over the log, your machine prints the same. It is not a measurement of any exam.</em></p>
<pre><code class="language-bash">node chay/cka-12-5-lab/02-nhat-ky-gio.mjs</code></pre>
<div class="out">Phiên 1 (nhat-ky-gio-mau.yaml)
  tác vụ  gợi ý  dùng  lượt  xong  nhận xét
  T1         6     7     1  có    
  T2         8     9     1  có    
  T3         8    12     1  có    
  T4        12    25     1  có    quá trần 24 phút
  T5         8    10     1  có    
  T6        14    30     1  không quá trần 28 phút; giờ đã cháy mà 0 điểm
  T7        10    14     1  có    
  T8        10    18     1  không giờ đã cháy mà 0 điểm
  T9        14     0     0  không chưa đụng tới
  Tổng dùng 125/120 phút — VƯỢT 5 phút (đề thật không cho); giờ cháy vào tác vụ không có điểm: 48 phút; tác vụ quá trần: T4, T6
  Điểm nếu mọi tác vụ "xong" đều đạt: 62/100

Phiên 2 (nhat-ky-gio-mau-2.yaml)
  tác vụ  gợi ý  dùng  lượt  xong  nhận xét
  T1         6     5     1  có    
  T2         8     7     1  có    
  T3         8     9     1  có    
  T4        12    14     2  có    
  T5         8     8     1  có    
  T6        14    16     2  có    
  T7        10     9     1  có    
  T8        10    11     1  có    
  T9        14    13     1  có    
  Tổng dùng 92/120 phút — còn 28 phút; giờ cháy vào tác vụ không có điểm: 0 phút; tác vụ quá trần: không
  Điểm nếu mọi tác vụ "xong" đều đạt: 100/100

So sánh phiên 1 → phiên 2: điểm 62 → 100 (+38), phút 125 → 92 (-33)</div>
<p>Reading session 1: T4 (NetworkPolicy, 20 points) took 25 minutes, T6 took 30 minutes and earned nothing, T8 took 18 minutes and was abandoned, T9 (15 points) was never touched. The total is 125 minutes — over the limit — with 48 minutes burned on work without points. Session 2 has the same exam but skips tasks that go past their suggested time and comes back (the "pass" column is 2 for T4 and T6): 92 minutes, all nine tasks done. The "set a ceiling, skip, come back" strategy was already simulated in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> — this lesson does not repeat that simulation; it makes you use YOUR OWN numbers.</p>
<div class="callout warn"><p><strong>Two honest notes.</strong> (1) The "done" column is marked by you; the program cannot know whether a task is right — that check is grader 01. (2) The real exam may give partial credit per small requirement inside a task; this lesson grades "whole task or nothing" for simplicity, so its score is only for comparing your own sessions with each other, not for predicting a real exam score.</p></div>

<h3>6. Starter code 3 — a real kubectl generates YAML skeletons, and the limit of a machine without a cluster</h3>
<p>Step 2 of the diagram in section 2 is "generate a skeleton with a command". The program below runs the real kubectl client (v1.34.1) in <code>--dry-run=client</code> mode — no cluster needed — to generate skeletons for T1, the two objects of T2 and a ResourceQuota (used in section 9), reads them back with js-yaml, then compares the skeleton with the sample answer to show the work you must still do BY HAND. At the end it tries two commands that need a cluster so you see the limit:</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/03-kubectl-sinh.mjs</code></pre>
<div class="out">Client Version: v1.34.1
đọc lại t1-deployment: apps/v1 Deployment/web (namespace lab-12)
đọc lại t2-sa: v1 ServiceAccount/ci-bot (namespace lab-12)
đọc lại t2-rolebinding: rbac.authorization.k8s.io/v1 RoleBinding/ci-bot-doc-pod (namespace lab-12)
đọc lại x-quota: v1 ResourceQuota/han-muc (namespace lab-12)

--- khung quota của tác vụ bổ sung (mục 9) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc
  namespace: lab-12
spec:
  hard:
    pods: "4"

--- khung T1 kubectl sinh (đã bỏ dòng status/creationTimestamp rỗng để gọn) ---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: web
  name: web
  namespace: lab-12
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - image: nginx:1.27
        name: nginx

--- việc còn phải sửa tay ---
T1: khung có resources.requests? KHÔNG — bài làm mẫu có: {"cpu":"100m","memory":"128Mi"}
T5: bài làm mẫu cần nodeSelector {"workload":"gpu"} và tolerations [{"key":"gpu","operator":"Equal","value":"true","effect":"NoSchedule"}] — kubectl run không có cờ cho hai trường này, nên luôn phải thêm tay

--- kubectl create role … --dry-run=client khi KHÔNG có cụm: exit 1 ---
The connection to the server localhost:8080 was refused - did you specify the right host or port?

--- kubectl run … --dry-run=client khi KHÔNG có cụm: exit 1 ---
The connection to the server localhost:8080 was refused - did you specify the right host or port?

=&gt; trong bài làm mẫu, Role và Pod được viết tay; trên cụm kind của bạn hai lệnh này chạy bình thường vì có máy chủ để hỏi.</div>
<p>Measured on the authoring machine (macOS arm64, kubectl v1.34.1, no cluster) — yours will differ. Three takeaways: (1) <code>create deployment</code> gives a correct skeleton but NO <code>resources.requests</code>, so T1 always needs one hand-edited block; (2) <code>kubectl run</code> has no dedicated flag for <code>nodeSelector</code> or <code>tolerations</code>, so T5 needs them added by hand; (3) <code>create role</code> and <code>run</code> fail with a connection error without a cluster because they must ask the server — so in the sample answers the Role and the Pod are hand-written. On your kind cluster those two commands work normally because there is a server to ask. Exam tip: generate the skeleton with a command when the command works; when it does not, copy an example from the docs page and edit it — faster than writing from scratch.</p>
<p>You can also read back EVERY YAML file of the lesson with <code>04-doc-yaml.mjs</code> (it prints <code>kind</code> and <code>metadata.name</code> of every document) to be sure no file has a wrong indent:</p>
<div class="out">bai-lam/tot/t1-deployment.yaml           Deployment/web
bai-lam/tot/t2-rbac.yaml                 ServiceAccount/ci-bot , Role/pod-reader , RoleBinding/ci-bot-doc-pod
bai-lam/tot/t3-luu-tru.yaml              StorageClass/cham , PersistentVolumeClaim/du-lieu
bai-lam/tot/t4-netpol.yaml               NetworkPolicy/chan-het-vao , NetworkPolicy/web-vao-api
bai-lam/tot/t5-pod-gpu.yaml              Pod/train
bai-lam/tot/t6-kube-scheduler.yaml       Pod/kube-scheduler
bai-lam/tot/t7-nang-cap.yaml             (tu,den,buoc…)
Đọc xong 14 tệp, 18 tài liệu YAML, không lỗi.</div>

<h3>7. On your cluster: four pieces of evidence C1–C4, then clean up (commands for the learner — not run on the authoring machine)</h3>
<p>From here on this is TYPE 2: commands you type on the kind cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (cluster <code>labflow</code>, context <code>kind-labflow</code>, nodes <code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>), with NO output in the lesson. The lesson prints no fake <code>kubectl get</code> table; each block has a "you should see" in words and a "Done when". Stand at the root of the lesson repo when you type.</p>
<pre><code class="language-bash"># C1 — ngữ cảnh: biết mình đang ở cụm nào TRƯỚC khi gõ lệnh ghi
kubectl config get-contexts
kubectl config use-context kind-labflow
kubectl config current-context
kubectl create namespace lab-12
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get-contexts</code> lists the context <code>kind-labflow</code> with a <code>*</code> on the current one; <code>current-context</code> prints exactly <code>kind-labflow</code>; <code>create namespace</code> reports success; <code>get nodes</code> lists three nodes in the Ready state. <strong>Done when:</strong> you can read the context name BEFORE typing your first write command and say why (the wrong context = a correct command run on the wrong cluster).</p></div>
<pre><code class="language-bash"># C2 — RBAC: ServiceAccount ci-bot chỉ được ĐỌC Pod
cd chay/cka-12-5-lab
kubectl apply -f bai-lam/tot/t1-deployment.yaml
kubectl apply -f bai-lam/tot/t2-rbac.yaml
kubectl rollout status deployment/web -n lab-12
kubectl auth can-i list pods    -n lab-12 --as=system:serviceaccount:lab-12:ci-bot
kubectl auth can-i delete pods  -n lab-12 --as=system:serviceaccount:lab-12:ci-bot
kubectl auth can-i list secrets -n lab-12 --as=system:serviceaccount:lab-12:ci-bot</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the two <code>apply</code> commands report the objects created (Deployment, ServiceAccount, Role, RoleBinding); <code>rollout status</code> waits and reports the Deployment rolled out successfully; the three <code>auth can-i</code> commands print <code>yes</code>, <code>no</code>, <code>no</code> in that order (reading Pods is allowed; deleting Pods and reading Secrets are not). <strong>Done when:</strong> the three lines yes/no/no are in this order — that is the evidence for "read-only, nothing more" in T2 (compare check K4).</p></div>
<pre><code class="language-bash"># C3 — taint + nodeSelector: bản HỎNG (thiếu toleration) rồi bản đúng. Trên kind: node labflow-worker đóng vai gpu-1
kubectl label node labflow-worker workload=gpu
kubectl taint nodes labflow-worker gpu=true:NoSchedule
kubectl apply -f bai-lam/hong/t5-pod-gpu.yaml
kubectl get pod train -n lab-12
kubectl describe pod train -n lab-12 | tail -n 8
kubectl delete pod train -n lab-12
kubectl apply -f bai-lam/tot/t5-pod-gpu.yaml
kubectl get pod train -n lab-12 -o wide
kubectl delete pod train -n lab-12   # xoá Pod train để nó không chiếm chỗ trong hạn mức pods của bài tập quota (mục 9)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> with the <code>hong</code> version (a <code>nodeSelector</code> but no toleration) the Pod <code>train</code> stays Pending, and the Events section of <code>describe</code> has a <code>FailedScheduling</code> event saying, in essence, that a node has a taint the Pod does not tolerate and the other nodes do not match the selector. After you delete it and apply the <code>tot</code> version, the Pod is scheduled onto <code>labflow-worker</code> (the NODE column of <code>-o wide</code>) and moves on to Running. <strong>Done when:</strong> you can point at the event line that explains Pending and match it to exactly check K10 (the same reason).</p></div>
<pre><code class="language-bash"># C4 — một phiên có giờ trên kind: ghi giờ đầu và cuối rồi điền nhat-ky-gio-&lt;phien&gt;.yaml của bạn
date +%T
kubectl apply -f bai-lam/tot/t3-luu-tru.yaml
kubectl apply -f bai-lam/tot/t4-netpol.yaml
kubectl get storageclass cham
kubectl get pvc du-lieu -n lab-12
kubectl get networkpolicy -n lab-12
date +%T</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the StorageClass <code>cham</code> is listed with provisioner <code>kubernetes.io/no-provisioner</code>; the PVC <code>du-lieu</code> is Pending — and that is NORMAL, because <code>WaitForFirstConsumer</code> delays binding until a Pod uses the PVC (and this provisioner does not create PVs by itself); <code>get networkpolicy</code> lists the two policies <code>chan-het-vao</code> and <code>web-vao-api</code>. The two <code>date</code> commands give you the start and end time of this block. <strong>Done when:</strong> you can fill one log line (minutes used, done, pass) for T3 and T4, and explain why a Pending PVC is not an error. Note: whether kind ENFORCES NetworkPolicy depends on the CNI you installed in chapter 6; this step only checks that the policies were created, not that traffic is blocked.</p></div>
<p>The virtual-machine part (T6–T9) is done on the three machines cp1, w1, w2 built in lesson 0.1 if you have them. Task T6 overwrites the kube-scheduler static pod manifest with the broken one — always keep the original before editing:</p>
<pre><code class="language-bash"># --- trên cp1 (máy ảo của bài 0.1) — T6: static pod hỏng ---
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml ~/kube-scheduler.yaml.goc     # LUÔN giữ bản gốc trước khi sửa
# (đổi tag ảnh trong bản hỏng cho KHỚP phiên bản cụm của bạn; tệp de/... nằm ở máy có kho bài, dùng scp đưa sang cp1 trước)
sudo cp de/t6-kube-scheduler-hong.yaml /etc/kubernetes/manifests/kube-scheduler.yaml
sudo crictl ps -a | grep kube-scheduler
sudo journalctl -u kubelet --no-pager -n 30
sudo cp ~/kube-scheduler.yaml.goc /etc/kubernetes/manifests/kube-scheduler.yaml     # trả lại bản đúng (hoặc nộp bản bạn tự sửa)
# --- trên w2 — T9: dựng sự cố rồi chẩn đoán ---
sudo systemctl stop kubelet
# (từ cp1, chờ khoảng một phút) kubectl get nodes   -&gt; w2 NotReady
sudo systemctl start kubelet</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no kubelet/crictl) — on your virtual machines you should see:</strong> after you copy the broken file, kubelet notices the file changed and processes the kube-scheduler Pod again; because the broken file has a <code>volumeMount</code> naming a volume that does not exist, kubelet will most likely reject the Pod outright (an invalid spec) instead of running it, so <code>crictl ps</code> no longer shows a running kube-scheduler container and <code>journalctl -u kubelet</code> has an error line about that manifest/Pod (read the message closely — it is the clue to K12). With no scheduler, newly created Pods stay Pending. After you put the original back, the scheduler returns. For T9, after stopping kubelet on w2 and waiting about a minute (lesson 10.2), <code>kubectl get nodes</code> from cp1 shows w2 NotReady; starting kubelet makes it Ready again. <strong>Done when:</strong> you logged the time of each task and <code>01-cham-bai-lam.mjs</code> on your own answer folder prints 0 failed checks.</p></div>
<h4>Two tasks with an ordering trap (the grader checks both)</h4>
<p><strong>T9 — three stages, two machines.</strong> Many people see "node w2 NotReady", ssh straight to w2 and type <code>kubectl describe node w2</code>. w2 has no admin kubeconfig, so the command fails and you lose precious minutes. The right way: look at the state from cp1, go to w2 only to fix kubelet, then come back to cp1 to confirm.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Stage 1 · cp1</span><span class="lz-t">Detect</span><span class="lz-d"><code>kubectl get nodes</code> shows w2 NotReady; <code>kubectl describe node w2</code> reads Conditions/Events.</span></div><div class="lz-step"><span class="lz-k">Stage 2 · w2</span><span class="lz-t">Diagnose and fix</span><span class="lz-d"><code>ssh w2</code> → <code>systemctl status kubelet</code> → <code>journalctl -u kubelet</code> → <code>systemctl start kubelet</code> → <code>exit</code>.</span></div><div class="lz-step"><span class="lz-k">Stage 3 · cp1</span><span class="lz-t">Confirm</span><span class="lz-d"><code>kubectl get nodes</code> shows w2 Ready — the last command of the file (check K15).</span></div></div>
<p><strong>T7 — upgrade the <code>kubeadm</code> package first, only then <code>kubeadm upgrade</code>.</strong> The apt repository of <code>pkgs.k8s.io</code> is split PER MINOR: the <code>v1.35</code> repo does not contain 1.36 packages. To go 1.35 → 1.36 you must point the repo at <code>v1.36</code>, <code>apt-mark unhold</code> the package (kubeadm is usually held so apt never upgrades it by accident), install the exact version, then <code>apt-mark hold</code> it again. Skip this and <code>kubeadm upgrade apply v1.36.N</code> runs with kubeadm 1.35, which refuses a target newer than itself. Every node does it once for kubeadm (step <code>nang_kubeadm</code>) and once for kubelet/kubectl (step <code>nang_kubelet</code>).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1 · cp1</span><span class="lz-t">snapshot_etcd</span><span class="lz-d">Back up before touching anything.</span></div><div class="lz-step"><span class="lz-k">Step 2 · cp1</span><span class="lz-t">nang_kubeadm</span><span class="lz-d">Switch the repo to v1.36, <code>unhold</code>, install kubeadm 1.36.N, <code>hold</code>.</span></div><div class="lz-step"><span class="lz-k">Step 3 · cp1</span><span class="lz-t">kubeadm_upgrade_apply</span><span class="lz-d"><code>kubeadm upgrade plan</code> then <code>apply v1.36.N</code>.</span></div><div class="lz-step"><span class="lz-k">Step 4 · cp1</span><span class="lz-t">drain → nang_kubelet → uncordon</span><span class="lz-d">kubelet/kubectl 1.36 also need <code>unhold</code> → install → <code>hold</code>.</span></div><div class="lz-step"><span class="lz-k">Step 5 · w1, w2</span><span class="lz-t">drain → nang_kubeadm → kubeadm_upgrade_node → nang_kubelet → uncordon</span><span class="lz-d">One worker at a time, after the control plane is done.</span></div></div>
<div class="callout warn"><p>Check K13 verifies: the snapshot comes first; every node has <code>nang_kubeadm</code> BEFORE its <code>kubeadm upgrade</code>; the <code>nang_kubeadm</code>/<code>nang_kubelet</code> commands contain <code>apt-mark unhold</code> then <code>hold</code>; control plane before workers; each node drain → nang_kubelet → uncordon; one minor only. The patch number <code>N</code> is a placeholder — you pick the real patch release from the repo.</p></div>
<p>Clean up when you finish measuring (return kind to how it was):</p>
<pre><code class="language-bash"># dọn dẹp — trả kind về như cũ
kubectl taint nodes labflow-worker gpu=true:NoSchedule-
kubectl label node labflow-worker workload-
kubectl delete namespace lab-12
kubectl delete storageclass cham</code></pre>

<h3>8. 💡 Hints — three levels, open one at a time</h3>
<p>Try first. Read level 1 only when stuck, then 2, then 3.</p>
<h4>Level 1 — a direction</h4>
<ul><li>Each ✗ line of the grader says ONE thing; do not guess, read the "- …" line right under it.</li><li>For a context error ask: does this task run on the cluster or on a machine? What does the first line of the file say?</li><li>A PVC that is Pending with no Pod using it is the normal behaviour of <code>WaitForFirstConsumer</code>.</li></ul>
<h4>Level 2 — narrowing down</h4>
<ul><li>K5: a ServiceAccount is a namespaced object; a RoleBinding in <code>lab-12</code> that references a ServiceAccount must name that ServiceAccount's real namespace.</li><li>K8 and K9 are two different policies: one selects EVERY Pod and gives no rule; the other selects Pods <code>app=api</code> and opens exactly one door.</li><li>K11/K12: a static pod only sees a file on the machine when <code>volumes</code> + <code>volumeMounts</code> match by name.</li></ul>
<h4>Level 3 — close to the solution</h4>
<ul><li>Run <code>diff -r chay/cka-12-5-lab/bai-lam/tot chay/cka-12-5-lab/bai-lam/hong</code> — it lists exactly the lines that differ; match each one with a check code.</li><li>T6: change <code>scheduler.cnf</code> to <code>scheduler.conf</code> and rename the volume to match <code>volumeMounts</code>.</li><li>T7: move <code>snapshot_etcd</code> to the top of the <code>buoc</code> list; before every <code>kubeadm upgrade</code> there must be a <code>nang_kubeadm</code> step (point the <code>pkgs.k8s.io</code> repo at the new minor, <code>apt-mark unhold</code> → install → <code>hold</code>).</li><li>T9: the first line is <code>ssh cp1</code>; <code>kubectl</code> runs on cp1, only the <code>systemctl</code>/<code>journalctl</code> part runs after <code>ssh w2</code>, then <code>exit</code> back to cp1.</li></ul>

<h3>9. A CKA-style task (a practice task written for this lesson — not a real exam item)</h3>
<div class="callout ok"><p><strong>Task (suggested 8 minutes · cluster kind-labflow · namespace lab-12):</strong> The Deployment <code>web</code> (from T1, 3 replicas) is running. The namespace <code>lab-12</code> has a ResourceQuota <code>han-muc</code> limiting <code>pods</code> to 4. You scale <code>web</code> to 6 replicas but only 4 Pods run. (The quota counts EVERY Pod in the namespace: if the <code>train</code> Pod from C3 is still there it takes 1 slot and only 3 <code>web</code> Pods run — C3 now deletes it at the end; if you skipped that line, run <code>kubectl delete pod train -n lab-12</code> first, or count it in.) (a) Create the quota with an imperative command. (b) Scale to 6 and show with commands why 6 do not fit. (c) Fix it so 6 Pods run WITHOUT deleting the quota (raise the limit to 8). (d) Verify the result.</p></div>
<p>The solution, command by command (type on kind). Command (a) generates a quota skeleton even without a cluster — the skeleton it makes was printed in section 6:</p>
<pre><code class="language-bash">kubectl create quota han-muc --hard=pods=4 -n lab-12
kubectl scale deployment web --replicas=6 -n lab-12
kubectl get deployment web -n lab-12
kubectl describe quota han-muc -n lab-12
kubectl get events -n lab-12 --field-selector reason=FailedCreate
kubectl patch quota han-muc -n lab-12 -p '{"spec":{"hard":{"pods":"8"}}}'
kubectl get deployment web -n lab-12</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after the scale, <code>get deployment</code> shows READY below 6 (no room in the quota); <code>describe quota</code> shows a <code>pods</code> line where Used equals Hard; the events include <code>FailedCreate</code> from the ReplicaSet with a message saying, in essence, that quota <code>han-muc</code> was exceeded (with the requested, used and limited numbers). After the <code>patch</code> the ReplicaSet creates more Pods (it may take a few tens of seconds because it retries on a schedule) and <code>get deployment</code> climbs to 6/6. <strong>Done when:</strong> you see both the event line that explains the REASON and the number 6/6 after the fix, and you did not delete the quota.</p></div>
<div class="callout ok"><p><strong>Why this task is worth practising:</strong> a quota blocks at the moment the ReplicaSet creates Pods, so the failure shows up in the ReplicaSet's events, not in the <code>scale</code> command (which still reports success). A candidate who only watches <code>kubectl scale</code> thinks it is done — exactly the trap 12.2 calls "verify the result, do not guess". Quotas are taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>.</p></div>

<h3>10. Lab grading rubric (10 points total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How it is graded</th></tr></thead><tbody>
<tr><td>Predict the mistakes of <code>hong/</code> BEFORE running the grader</td><td>2</td><td>≥ 12 of 15 checks predicted: 2 points; 8–11 checks: 1 point; fewer: 0</td></tr>
<tr><td>Grader 01 on your own answers: 0 failed checks</td><td>2</td><td>submit the output; any failed check means 0 for this criterion</td></tr>
<tr><td>Two time logs YOU wrote (not the samples), the later one better</td><td>2</td><td>both cover all 9 tasks; the later score is higher than the earlier or reaches 100</td></tr>
<tr><td>Four pieces of evidence C1–C4 with commands and results</td><td>2</td><td>0.5 points each; no typed command, no credit</td></tr>
<tr><td>The CKA-style task of section 9 (6/6 Pods, quota not deleted)</td><td>1</td><td>submit the <code>FailedCreate</code> event line and the final result</td></tr>
<tr><td>Retell the 4 interview answers in 5 minutes, quoting numbers</td><td>1</td><td>record or write it; self-check against the three steps "model answer – dig deeper – common mistake" of 12.3</td></tr>
</tbody></table>

<h3>11. What static checks catch, what they do not — and something that really happened</h3>
<p>Check K1 handles an extremely common human mistake: <em>running the right command in the wrong place</em>. A real story from cuongthai.com itself: on 10/10/2026, running tests/dev on a personal machine with the real R2 keys left test junk on the production bucket (98 files had to be cleaned by hand), and one automated run sent REAL report emails out, producing dozens of bounces to fake addresses. The commands were not wrong — the environment was. The project's fix: a "sandbox" for storage and email whenever it is not production, mandatory and automatic for tests. Side by side: the context comment line of this lesson is the "sandbox" version of a kubectl habit — it forces you to say where you are before you write.</p>
<p>What static checking does NOT catch: the grader does not know whether kubelet rebuilds the kube-scheduler Pod, whether a PVC will be Pending or Bound, whether node w2 really returns to Ready. That is why section 7 exists — and on a self-managed cluster the mechanism that can stop a K1-type slip must be discipline plus tooling (clearly named contexts, a reminder in the shell prompt, limited permissions), while the thing NO mechanism can stop is a hurried hand at 2 a.m.</p>

<h3>12. For cuongthai.com: one VPS, one Compose, one script — and when this mechanism is worth it</h3>
<p>cuongthai.com has no cluster: one VPS, Docker Compose, images built on the home machine and the VPS only pulls and swaps them, deployed by the script <code>deploy-nha.sh</code>, secrets in a <code>.env</code> on the VPS. What is "switching to the right context" there? Knowing whether you are typing on the home machine or on the VPS; and a "timed session" is one deploy run followed by a smoke test — if a core route returns 404 the deploy counts as broken. The two are the same in spirit: discipline plus one automatic check.</p>
<p>When is CKA-style practice worth the effort? When your job really is to administer a self-hosted cluster (a bank, a telecom, a customer who houses its own machines), where one mistake during an upgrade or a backup can paralyse many services at once. If you only run one application on one VPS, a few kubectl practice sessions on kind are enough to know what you understand; do not build a self-managed cluster just to "look like a big company".</p>

<h3>13. How it is done at a company</h3>
<ul><li><strong>Regular operations drills:</strong> a team with a self-hosted cluster typically rehearses the rare, high-impact jobs — restoring etcd from a snapshot, renewing certificates, a minor upgrade — on a test cluster, with someone timing it and writing minutes. The goal is to find where the runbook (the step-by-step procedure) is wrong before the real event.</li><li><strong>Automatic checks before applying:</strong> configuration lives in Git, passes a check in the pipeline (like this lesson's 15 checks, or the 11.4 grader), and only then gets a reviewer (change request) — nobody types straight into the control plane.</li><li><strong>Clear contexts:</strong> context names state the environment, cluster-admin belongs to a few people, the emergency way in is recorded.</li><li><strong>An intern DevOps in week one:</strong> is usually asked to read runbooks, run read-only commands, run the check on a change and write up the notes — exactly what sections 3–5 train.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but version upgrades, add-ons, quotas and scheduling are still the team's job; practice with kubectl, RBAC, taints and quotas keeps its full value.</li></ul>

<h3>14. The interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "How do you practise kubectl? Describe one session."</strong></p>
<ul><li><em>Model answer:</em> "I wrote a nine-task exam split over the five domains in the curriculum's proportions, did it timed on a kind cluster and three virtual machines, logged the minutes per task in a YAML file, and ran a grader that catches mistakes like a wrong namespace or missing requests. In session two I set a ceiling, skipped overdue tasks and came back, and went from 125 to 92 minutes in the lesson's sample numbers."</li><li><em>Dig deeper:</em> "Why log each task instead of just the total?" (to see where the minutes burn).</li><li><em>Common mistake:</em> only saying "I watched videos and read the docs" — no evidence anyone can check.</li></ul>
<p><strong>Question 2 (fresher): "My PVC stays Pending and the StorageClass uses <code>WaitForFirstConsumer</code>. Is that an error?"</strong></p>
<ul><li><em>Model answer:</em> "Not necessarily. That mode delays binding until a Pod uses the PVC, so the volume is chosen by the node the scheduler picks for the Pod. I create a Pod that uses the PVC and look again; only if it is still Pending do I read the PVC's events. With the <code>no-provisioner</code> provisioner a PV also has to be created in advance."</li><li><em>Dig deeper:</em> "Why is delaying useful?" (a local volume must sit on the same node as the Pod).</li><li><em>Common mistake:</em> deleting and recreating the PVC again and again without reading events.</li></ul>
<p><strong>Question 3 (1–2 years): "How do you prove a read-only ServiceAccount is really read-only?"</strong></p>
<ul><li><em>Model answer:</em> "<code>kubectl auth can-i</code> with <code>--as=system:serviceaccount:&lt;ns&gt;:&lt;name&gt;</code> for each verb: list pods must be yes, delete pods and list secrets must be no. Because it asks the real authorizer about that identity, it counts the other bindings that apply to the identity too, not only the Role I just wrote."</li><li><em>Dig deeper:</em> "What if another ClusterRoleBinding also grants rights to the ServiceAccount group?" (can-i will expose the extra right).</li><li><em>Common mistake:</em> re-reading the Role's YAML and concluding, ignoring the other bindings.</li></ul>
<p><strong>Question 4 (3+ years): "Design an operations drill for a team of five on a self-hosted cluster."</strong></p>
<ul><li><em>Model answer:</em> "A test cluster that can be rebuilt from Git; scenarios taken from the team's own real postmortems; someone timing from detection to recovery; a check that grades the final state; after the session the runbook is updated and the fixes go to the backlog. No drill on production without a way back."</li><li><em>Dig deeper:</em> "What do you measure to know the team improves?" (recovery time over several drills, the number of runbook steps that turned out wrong).</li><li><em>Common mistake:</em> running one drill and filing the notes away; or running it without anyone recording what happened outside the plan.</li></ul>

<h3>15. 🚀 Stretch challenges</h3>
<ul><li>Write check K16 for the grader: every Pod in the answers must declare <code>requests</code>; prove it catches a mistake you cause on purpose.</li><li>Write a tenth task of your own (for example, drain a node that has a PodDisruptionBudget) with its check; test with a correct and a broken version.</li><li>Turn the "2× suggested minutes" ceiling of 02 into a command-line parameter and compare two of your sessions at two ceilings.</li></ul>

<h3>🛠 Project milestone 12 — the exam-and-interview readiness dossier of the LabFlow cluster: two timed mock sessions, answers that pass the grader, four pieces of evidence on the cluster, four answers quoting your own numbers</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–11). Milestone 11 proved you could <em>extend the cluster without making it fragile</em>; milestone 12 proves you can <em>do and say</em>: work against a clock, with evidence anyone can re-check, and retell the four classic answers with numbers from your own cluster. So the grader can be shared, every topic keeps the namespace <code>lab-12</code> and the object names of <code>tot/</code>; your topic decides the <em>explanation</em> in the README.</p>
<h3>✅ Required for the milestone</h3>
<ol><li>A folder <code>labflow-cluster/moc12/</code> in Git containing: <code>bai-lam/</code> (the answers of the LAST session, one file per task as <code>de-thi-thu.yaml</code> specifies), <code>nhat-ky-gio-1.yaml</code> and <code>nhat-ky-gio-2.yaml</code> (numbers YOU measured), <code>tra-loi/q1.md</code> … <code>q4.md</code>, <code>docs/c1.txt</code> … <code>docs/c4.txt</code>, <code>ho-so-moc12.yaml</code> and <code>README.md</code>.</li><li>Two TIMED mock sessions on your cluster (kind for T1–T5, the three virtual machines for T6–T9 if you have them). Session 2 must beat session 1 or reach the full 100 points; the last session must not exceed 120 minutes and every task must be done.</li><li><code>01-cham-bai-lam.mjs</code> on the answer folder of the last session prints 0 failed checks (you may add checks of your own as long as the README explains them).</li><li>Four pieces of evidence C1–C4 measured on your cluster, each with the COMMAND you typed in <code>docs/cN.txt</code>.</li><li>Four answers <code>tra-loi/q1.md</code>–<code>q4.md</code> (the path of <code>kubectl apply</code>; etcd losing quorum; upgrading without downtime; a NotReady node at 2 a.m.), each ≥ 400 characters, using the main keywords and CITING EVIDENCE of the form <code>docs/moc4/…</code> that points into the products of your own milestones 1–11. The lesson's sample answers (<code>tra-loi-mau/</code>) only show the file shape; yours must stick to your cluster.</li><li><code>node 05-cham-moc12.mjs ho-so-moc12.yaml</code> prints a full 10/10. The score is measured — if something is not done, write the reason in the README instead of filling it in for show. The repo has the tag <code>moc-12</code> (pin exactly what was graded — remember the incident of 23/09/2026: the script pushed <code>HEAD</code> at push time instead of the commit that was deployed, and 26 undeployed commits reached GitHub).</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Do a third session on an exam written by a teammate (with renamed objects and different numbers) to make sure you did not just memorise the sample.</li><li>Re-read the time logs of the three sessions and write 5 lines: "what I changed between sessions and why".</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for the team's SWP391 project</td><td>Turn 3 tasks of the exam into a 30-minute check for the whole five-person team before the defence, and record who did which task and how long it took</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>Add a grader check of your own (for example every RBAC change must carry a ticket comment) and describe the change-request path your answers go through before being applied</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>Replace T4 with the pair of policies of the two real teams in your cluster; record how you checked whether your CNI enforces blocking</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI work</td><td>Use the exact node and taint you built in milestone 7 for T5 instead of the lesson's <code>gpu-1</code>, and update <code>the-gioi.yaml</code> to match</td></tr>
<tr><td>(e) Your own topic</td><td>2–3 sentences: which of the nine tasks is closest to the real work of your topic, which one you would add, and what you measure to know you got faster</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>Grader 01 on the last session's answers prints 0 failed checks; the two time logs are yours, session 2 beats session 1 (or reaches 100) and stays within 120 minutes.</li><li>C1–C4 all have a command and a result; the clean-up has been run.</li><li><code>05-cham-moc12.mjs</code> prints a full 10/10; the README lists the command for each field; the repo has the tag <code>moc-12</code>.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + the tag <code>moc-12</code></li><li>the file <code>ho-so-moc12.yaml</code> and the last line of the output of <code>05-cham-moc12.mjs</code></li></ul>
<p>A sample dossier: this is a SAMPLE written by the lesson (not real measurements) so you see the shape of the file to fill in; the paths are those of the lesson repo — in your repo change them to <code>bai-lam/…</code>, <code>nhat-ky-gio-1.yaml</code>…</p>
<pre><code class="language-yaml">deTai: c                    # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
phien:                      # ít nhất 2 phiên thi thử CÓ GIỜ; phiên cuối phải tốt hơn phiên đầu
  - { so: 1, nhatKy: nhat-ky-gio-mau.yaml }
  - { so: 2, nhatKy: nhat-ky-gio-mau-2.yaml }
baiLam: bai-lam/tot         # thư mục bài làm của PHIÊN CUỐI; phải qua bộ chấm 01 với 0 phép ✗
cum:                        # bốn bằng chứng đo trên cụm kind của bạn: mã, lệnh đã gõ, kết quả đạt hay không
  - { ma: C1, lenh: "kubectl config current-context ; kubectl --context kind-labflow get nodes", ketQua: true }
  - { ma: C2, lenh: "kubectl apply -f bai-lam/tot/t2-rbac.yaml ; kubectl auth can-i delete pods -n lab-12 --as=system:serviceaccount:lab-12:ci-bot", ketQua: true }
  - { ma: C3, lenh: "kubectl taint nodes labflow-worker gpu=true:NoSchedule ; kubectl apply -f bai-lam/tot/t5-pod-gpu.yaml ; kubectl get pod train -n lab-12 -o wide", ketQua: true }
  - { ma: C4, lenh: "kubectl apply -f bai-lam/tot/t4-netpol.yaml ; kubectl get networkpolicy -n lab-12", ketQua: true }
phongVan:                   # bốn câu kinh điển của bài 12.3, trả lời BẰNG chứng cứ từ cụm của bạn
  - { cau: Q1, tep: tra-loi-mau/q1.md }
  - { cau: Q2, tep: tra-loi-mau/q2.md }
  - { cau: Q3, tep: tra-loi-mau/q3.md }
  - { cau: Q4, tep: tra-loi-mau/q4.md }
readme: { co: true, tag: moc-12 }</code></pre>
<p>Grading the SAMPLE dossier (<code>05-cham-moc12.mjs ho-so-moc12-mau.yaml</code>) and an INCOMPLETE sample (<code>ho-so-moc12-thieu.yaml</code>: one session, answers with mistakes, missing evidence, missing answers) — so you see what the grader penalises:</p>
<div class="out">✓   2/2  P1 ≥ 2 phiên thi thử có giờ, phiên cuối tốt hơn phiên đầu
✓   1/1  P2 phiên cuối ≤ 120 phút và mọi tác vụ xong
✓   2/2  P3 thư mục bài làm của phiên cuối qua bộ chấm 01 với 0 phép ✗
✓   2/2  P4 bốn bằng chứng C1–C4 đo trên cụm, mỗi cái có lệnh và kết quả đạt
✓   2/2  P5 bốn câu trả lời phỏng vấn đủ dài, đủ từ khoá và dẫn bằng chứng từ cụm của bạn
✓   1/1  P6 đề tài hợp lệ, có README, repo có tag moc-12
Điểm: 10/10</div>
<div class="out">✗   0/2  P1 ≥ 2 phiên thi thử có giờ, phiên cuối tốt hơn phiên đầu
        có 1 phiên (cần ≥ 2)
✗   0/1  P2 phiên cuối ≤ 120 phút và mọi tác vụ xong
        phiên cuối dùng 125 phút &gt; 120
        phiên cuối còn tác vụ chưa xong: T6, T8, T9
✗   0/2  P3 thư mục bài làm của phiên cuối qua bộ chấm 01 với 0 phép ✗
…
✗ 0.5/2  P4 bốn bằng chứng C1–C4 đo trên cụm, mỗi cái có lệnh và kết quả đạt
        C2: chưa ghi lệnh đã gõ
        thiếu C3
        thiếu C4
✗ 0.5/2  P5 bốn câu trả lời phỏng vấn đủ dài, đủ từ khoá và dẫn bằng chứng từ cụm của bạn
        Q2: không thấy tệp tra-loi-mau/khong-co.md
        Q3: chưa khai báo
        Q4: chưa khai báo
✗   0/1  P6 đề tài hợp lệ, có README, repo có tag moc-12
        deTai "f" không thuộc a–e
        tag "" ≠ moc-12
Điểm: 1/10</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the answers just to turn the grader green.</strong> Grader 05 only counts length, keywords and evidence paths (12.3 said it already: keyword matching is very crude); you could stuff keywords to earn points without understanding anything. A real interviewer will ask "why" next — and then only numbers you measured yourself will save you. Do not copy <code>tra-loi-mau/</code>; rewrite it with evidence from your own cluster.</p></div>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><strong>The fifteen mistakes of <code>hong/</code>:</strong> listed in section 4 (the output of <code>00-sinh-hong.mjs</code>). The fixes: restore the first line for T9 to the context <code>ssh cp1</code> (K1; <code>kubectl</code> only runs on cp1, <code>ssh w2</code> is the middle stage of the file); image <code>nginx:1.27</code> (K2); add <code>memory: 128Mi</code> (K3); remove the verb <code>delete</code> (K4); set <code>namespace: lab-12</code> on the subject (K5); <code>reclaimPolicy: Retain</code> (K6); <code>storage: 1Gi</code> (K7); <code>podSelector: {}</code> for the default-deny policy (K8); port 8080 (K9); add a toleration for <code>gpu=true:NoSchedule</code> (K10); change <code>scheduler.cnf</code> to <code>scheduler.conf</code> (K11) and the volume name to <code>kubeconfig</code> (K12); move <code>snapshot_etcd</code> to the top and add a <code>nang_kubeadm</code> step (new-minor repo, <code>apt-mark unhold</code>/<code>hold</code>) before every <code>kubeadm upgrade</code> (K13); add the <code>--cert</code> flag back (K14); put <code>journalctl -u kubelet</code> before the fix command (K15).</p>
<p><strong>The task of section 9:</strong> the commands in the block already are the solution. The key point: the reason is in the ReplicaSet's <code>FailedCreate</code> event, not in the <code>scale</code> command; fix it with <code>patch</code> (or <code>kubectl edit quota</code>) instead of deleting the quota.</p>
<p><strong>Self-assessment for section 14:</strong> if you can speak Question 1 and Question 3 fluently while quoting at least two numbers or files from your own cluster, you are ready for an intern interview round.</p>

<h3>16. Related knowledge — where to go next</h3>
<ul><li>Chapter 13 starts the capstone: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1 Build the cluster</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2 Operate</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 Incident drills</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4 Handover</a> — everything you practised today is input.</li><li>A general debugging routine: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Methodical debugging 1.1</a>; writing notes after a drill: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Small postmortem (11.3)</a>.</li><li>Reading kubelet logs while diagnosing T9: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux &amp; Bash 10.3 — journalctl</a>.</li><li>The chapter quiz: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-6-quiz">12.6 Chapter 12 quiz</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-cham-bai-lam.mjs</code> on <code>bai-lam/hong</code> and write on paper the check code, file and line to fix for every mistake BEFORE opening the answers.</li><li>Fix a copy of <code>hong/</code> until the grader reports 0 failed checks (run <code>node chay/cka-12-5-lab/01-cham-bai-lam.mjs &lt;your folder&gt;</code>).</li><li>Write a time log yourself for the first 3 tasks (T1–T3) done on kind and run <code>02-nhat-ky-gio.mjs &lt;your file&gt;</code>.</li><li>Do the quota task of section 9 and capture the <code>FailedCreate</code> event line.</li></ol><p><strong>Done when:</strong> grader 01 on your fixed folder reports 0 failed checks of 15 and you have a time-log file that YOU wrote.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">context</span><span class="v">the "cluster + user" pair kubectl currently points at; the wrong context means running a command on the wrong cluster.</span></div>
<div class="kv"><span class="k">dry-run client</span><span class="v">kubectl builds the object and prints it without sending it to the cluster; used to generate YAML skeletons.</span></div>
<div class="kv"><span class="k">taint / toleration</span><span class="v">a taint marks a node as "reserved"; a toleration is a Pod's permission to enter a node with that taint.</span></div>
<div class="kv"><span class="k">WaitForFirstConsumer</span><span class="v">a StorageClass mode that delays volume binding until a Pod uses the PVC; a Pending PVC is normal then.</span></div>
<div class="kv"><span class="k">NetworkPolicy</span><span class="v">rules that allow or block traffic between Pods; <code>podSelector: {}</code> selects every Pod in the namespace.</span></div>
<div class="kv"><span class="k">runbook</span><span class="v">a step-by-step document for handling one operations situation, rehearsed in advance.</span></div>
<div class="kv"><span class="k">time log</span><span class="v">a record of the minutes spent on each task so you know where the time burns.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A good acceptance session has four layers: static grading, simulation, a real cluster and a clock — each lacks something another layer supplies.</li><li>The wrong context is the costliest human error: a correct command run in the wrong place is still 0 points (and for cuongthai.com once meant junk on the production bucket).</li><li>Generate skeletons with <code>--dry-run=client -o yaml</code> when the command works; where it cannot produce the field (requests, tolerations, a Role on a machine without a cluster) edit or write by hand.</li><li>A quota failure shows up in the ReplicaSet's events, not in the <code>scale</code> command; a Pending PVC with <code>WaitForFirstConsumer</code> is normal.</li><li>Your own time log is more trustworthy than any generic advice about splitting the clock.</li><li>Milestone 12 gathers two mock sessions, answers that pass the grader, four pieces of evidence and four answers quoting your own cluster's numbers.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The official upgrade order that check K13 rests on: control plane first, then each worker.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">The scheduling rules that the K10 simulation keeps, with the NoSchedule, PreferNoSchedule and NoExecute effects.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">The docs behind the task of section 9: a quota limits the number of Pods and resources in a namespace.</span></span></a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener"><span class="lc-ico">🗄️</span><span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">How to restore from a snapshot for T8; also check the v3.6 version of the page if your cluster runs a newer etcd.</span></span></a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">CNCF curriculum</span><span class="lc-sub">The official CKA curriculum, to cross-check the five domain weights of the mock exam.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · Lab + Mốc dự án 12</span>
<h2>Phòng thi thử có giờ cho cụm LabFlow: chấm 15 phép trên chín tác vụ, đọc nhật ký giờ của chính bạn, rồi đo bốn bằng chứng trên cụm — Mốc dự án 12</h2>
<p class="lead">Bốn bài đầu của chương 12 dạy bạn đọc đề cương (12.1), gõ nhanh và đúng cụm (12.2), nói trôi chảy bốn câu phỏng vấn kinh điển (12.3) và chọn đường chứng chỉ (12.4). Bài này nối chúng thành MỘT buổi nghiệm thu: bạn chạy bộ chấm 15 phép trên một đề thi thử chín tác vụ (tổng 100 điểm, đúng tỉ trọng năm mảng của 12.1), tìm 15 lỗi trong bản bài làm hỏng, đọc nhật ký giờ của hai phiên thi thử, tự làm một tác vụ kiểu CKA, rồi đo bốn bằng chứng trên cụm kind của mình. Kết quả là Mốc dự án 12 của cụm LabFlow: hai phiên thi thử có giờ, bài làm qua bộ chấm, và bốn câu trả lời phỏng vấn dẫn số liệu từ chính cụm của bạn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-12-5-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-12-5-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 12: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">12.1</a> (năm mảng: Troubleshooting 30%, Cluster Architecture, Installation &amp; Configuration 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10%; thi thực hành trên dòng lệnh, 2 giờ), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> (sinh khung YAML bằng <code>--dry-run=client -o yaml</code>, vào đúng host hoặc context ở mỗi câu, bỏ qua câu khó rồi quay lại), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">12.3</a> (bốn câu kinh điển: đường đi của <code>kubectl apply</code>, etcd mất quorum, nâng cấp không gián đoạn, node NotReady) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a> (chứng chỉ phải đi cùng dự án có bằng chứng). Bài này KHÔNG dạy lại chúng — nó bắt bạn dùng chúng cùng lúc, trên một bộ tệp. Phần cụm cần kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; phần máy ảo cần 3 máy cp1, w1, w2 cũng dựng ở bài đó.</p></div>

<h3>1. Đề bài: một ticket "chứng minh bạn làm được dưới đồng hồ"</h3>
<p>Hình dung: bạn sắp nộp đơn Intern DevOps ở FPT Software, và người hướng dẫn nhắn: <em>"Trước buổi phỏng vấn, em gửi anh bằng chứng chứ đừng gửi lời hứa: em làm được chín việc quản trị cụm trong 120 phút không, và em kể lại được bốn câu kinh điển bằng số liệu cụm của em không?"</em> Đây đúng là kiểu việc tuần đầu của một intern: chưa ai tin tay bạn trên cụm thật, nhưng ai cũng tin một bộ kiểm chạy được và một nhật ký đo được.</p>
<p>Bạn nhận: thư mục <code>chay/cka-12-5-lab/</code> gồm đề thi thử <code>de-thi-thu.yaml</code> (chín tác vụ T1–T9), bài làm đúng <code>bai-lam/tot/</code>, bài làm hỏng <code>bai-lam/hong/</code> (sinh bằng <code>00-sinh-hong.mjs</code>), hai nhật ký giờ mẫu và bộ chấm. Bạn phải nộp: hồ sơ Mốc 12 của CỤM CỦA BẠN (mục 🛠 cuối bài).</p>
<h3>✅ Yêu cầu bắt buộc của bài lab</h3>
<ol><li>Chạy <code>01-cham-bai-lam.mjs</code> trên <code>bai-lam/tot</code> và đọc từng phép: mỗi phép bắt một kiểu lỗi mà người thi hay mắc.</li><li>DỰ ĐOÁN TRƯỚC, rồi chạy <code>00-sinh-hong.mjs</code> và <code>01-cham-bai-lam.mjs</code> trên <code>bai-lam/hong</code>: viết ra mã phép, tệp và dòng cần sửa cho cả 15 lỗi.</li><li>Chạy <code>02-nhat-ky-gio.mjs</code>: giải thích bằng lời vì sao phiên 1 mất điểm dù tác vụ nào cũng "có làm".</li><li>Làm tác vụ kiểu CKA ở mục 9 và tự kiểm bằng lệnh.</li><li>Trên cụm kind, đo bốn bằng chứng C1–C4 của mục 7, chạy phần VM của mục 7 nếu có 3 máy ảo, rồi dọn dẹp.</li></ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">de-thi-thu.yaml — chín tác vụ, 100 điểm</div><div class="lz-nsub">mỗi tác vụ có mảng, điểm, phút gợi ý, ngữ cảnh (cụm hay máy phải ở) và tệp bài làm cần nộp</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">bai-lam/tot và bai-lam/hong — hai bản bài làm</div><div class="lz-nsub">bản đúng làm chuẩn; bản hỏng có đúng 15 lỗi để bạn tập đọc lỗi trước khi tự làm</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">01-cham-bai-lam.mjs — bộ chấm 15 phép</div><div class="lz-nsub">đọc tệp bằng js-yaml, so với đề; một tác vụ chỉ có điểm khi mọi phép của nó đạt VÀ đúng ngữ cảnh</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">nhật ký giờ + bốn bằng chứng trên cụm</div><div class="lz-nsub">02 đọc nhật ký bạn tự ghi; C1–C4 là lệnh gõ trên kind — thứ bộ chấm tĩnh không thay được</div></div></div>
</div>

<h3>2. Đề thi thử: chín tác vụ, tỉ trọng khớp đề cương</h3>
<p>Đề do bài TỰ SOẠN (không phải đề thật của Linux Foundation và không lấy từ đề thật nào). Nó giữ ba thứ của kỳ thi thật mà 12.1 đã dạy: thực hành trên dòng lệnh, 2 giờ, và điểm chia theo năm mảng với tỉ trọng 30/25/20/15/10. Cộng điểm các tác vụ theo mảng: Troubleshooting (xử lý sự cố) = T6 15 + T9 15 = 30; Cluster Architecture, Installation &amp; Configuration (kiến trúc, cài đặt, cấu hình cụm) = T2 8 + T7 9 + T8 8 = 25; Services &amp; Networking (dịch vụ và mạng) = T4 20; Workloads &amp; Scheduling (khối lượng công việc và lập lịch) = T1 7 + T5 8 = 15; Storage (lưu trữ) = T3 10.</p>
<table><thead><tr><th>Tác vụ</th><th>Việc phải làm</th><th>Mảng</th><th>Điểm</th><th>Phút gợi ý</th><th>Ngữ cảnh</th></tr></thead><tbody>
<tr><td>T1</td><td>Deployment <code>web</code> 3 bản sao, <code>nginx:1.27</code>, có requests</td><td>Workloads &amp; Scheduling</td><td>7</td><td>6</td><td>kind-labflow</td></tr>
<tr><td>T2</td><td>ServiceAccount <code>ci-bot</code> chỉ đọc Pod trong <code>lab-12</code></td><td>Cluster Architecture…</td><td>8</td><td>8</td><td>kind-labflow</td></tr>
<tr><td>T3</td><td>StorageClass <code>cham</code> + PVC <code>du-lieu</code></td><td>Storage</td><td>10</td><td>8</td><td>kind-labflow</td></tr>
<tr><td>T4</td><td>NetworkPolicy chặn mặc định + cho <code>web</code> vào <code>api</code> cổng 8080</td><td>Services &amp; Networking</td><td>20</td><td>12</td><td>kind-labflow</td></tr>
<tr><td>T5</td><td>Pod <code>train</code> chỉ chạy được trên node nhãn <code>workload=gpu</code> (có taint)</td><td>Workloads &amp; Scheduling</td><td>8</td><td>8</td><td>kind-labflow</td></tr>
<tr><td>T6</td><td>Sửa manifest static pod kube-scheduler bị hỏng</td><td>Troubleshooting</td><td>15</td><td>14</td><td>ssh cp1</td></tr>
<tr><td>T7</td><td>Kế hoạch nâng cụm 1.35 → 1.36 (có sao lưu etcd)</td><td>Cluster Architecture…</td><td>9</td><td>10</td><td>ssh cp1</td></tr>
<tr><td>T8</td><td>Chụp snapshot etcd và khôi phục vào thư mục dữ liệu MỚI</td><td>Cluster Architecture…</td><td>8</td><td>10</td><td>ssh cp1</td></tr>
<tr><td>T9</td><td>Node w2 NotReady vì kubelet bị dừng: chuỗi chẩn đoán và sửa</td><td>Troubleshooting</td><td>15</td><td>14</td><td>ssh cp1 (chỉ chặng giữa ssh sang w2)</td></tr>
</tbody></table>
<p>Phút gợi ý cộng lại là 90; thêm 15 phút dự trữ (<code>phut_du_tru</code>) để đọc đề, đổi ngữ cảnh và soát lại cuối giờ là 105 — còn 15 phút đệm trong 120. Đây là con số của bài, bạn tự tính lại được bằng cách cộng cột "Phút gợi ý". Phần đầu của đề, đúng như trong tệp:</p>
<pre><code class="language-yaml"># Đề thi thử TỰ SOẠN cho bài 12.5 — KHÔNG phải đề thật của Linux Foundation. Tỉ trọng 5 mảng theo bài 12.1 (đề cương v1.37).
# Mỗi tác vụ: id, mảng, điểm, phút gợi ý, ngữ cảnh (cụm hoặc máy phải ở), tệp bài làm cần nộp.
phut_tong: 120
phut_du_tru: 15          # để đọc đề, đổi ngữ cảnh, soát lại cuối giờ
trong_so:
  "Troubleshooting": 30
  "Cluster Architecture, Installation &amp; Configuration": 25
  "Services &amp; Networking": 20
  "Workloads &amp; Scheduling": 15
  "Storage": 10
tac_vu:
  - { id: T1, mang: "Workloads &amp; Scheduling", diem: 7,  phut: 6,  ngu_canh: "kind-labflow", tep: t1-deployment.yaml,
      de: "Trong namespace lab-12: tạo Deployment web, 3 bản sao, ảnh nginx:1.27, nhãn pod app=web; mỗi container yêu cầu requests cpu 100m và memory 128Mi." }
  - { id: T2, mang: "Cluster Architecture, Installation &amp; Configuration", diem: 8, phut: 8, ngu_canh: "kind-labflow", tep: t2-rbac.yaml,</code></pre>
<p>Chú ý cột "Ngữ cảnh". Trong kỳ thi thật hiện nay, mỗi tác vụ cho sẵn lệnh <code>ssh</code> vào một host chỉ định; <code>kubectl</code> nằm trên host đó, còn máy gốc <code>base</code> thì không có — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> gọi đây là thói quen số một. Bài này biến nó thành phép chấm thật: mỗi tệp bài làm phải mở đầu bằng một dòng <code># ngữ cảnh: …</code> khớp đề, và <strong>nhầm ngữ cảnh = tác vụ đó 0 điểm</strong> dù nội dung đúng (quy ước của bộ chấm bài này, nhằm luyện thói quen — không khẳng định cách chấm của kỳ thi thật). Lưu ý T9: ngữ cảnh của nó là <code>ssh cp1</code> chứ không phải <code>ssh w2</code>, vì <code>kubectl</code> chỉ chạy được ở cp1; việc <code>ssh w2</code> là một chặng NẰM TRONG tệp (xem mục 7).</p>
<div class="callout warn"><p><strong>Lab này khác phòng thi ở hai chỗ.</strong> T1–T5 đổi context vì lab của bạn là một cụm kind trên máy mình; trong kỳ thi, bước tương ứng là <code>ssh</code> vào host của đề. T9 đi từ cp1 sang w2 rồi quay về vì đây là ba máy ảo của bạn; trang hướng dẫn thi ghi không hỗ trợ ssh lồng, nên trong phòng thi hãy làm trên đúng host đề chỉ định, xong thì <code>exit</code> về <code>base</code> trước câu sau. Chi tiết: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a>.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đề + đổi ngữ cảnh</span><span class="lz-d">gõ <code>kubectl config use-context</code> hoặc <code>ssh</code> đúng chỗ rồi MỚI làm</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sinh khung bằng lệnh</span><span class="lz-d">kubectl create … --dry-run=client -o yaml; chỗ nào lệnh không sinh nổi thì viết tay</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa tối thiểu</span><span class="lz-d">chỉ thêm đúng trường đề đòi (requests, toleration…), không viết lại</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm kết quả</span><span class="lz-d">get / describe / auth can-i — đúng thứ đề hỏi, không đoán</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi giờ</span><span class="lz-d">một dòng vào nhật ký: bao nhiêu phút, xong chưa, lượt thứ mấy</span></div>
</div>

<h3>3. Mã khởi đầu 1 — 01-cham-bai-lam.mjs: mười lăm phép trên bài làm đúng</h3>
<p>Bộ chấm đọc từng tệp trong thư mục bài làm bằng js-yaml (tệp <code>.sh</code> thì đọc như văn bản) và so với đề. Mười lăm phép; cột cuối cho biết luật đến từ đâu để bạn không nhầm "quy ước của bài" với "luật của Kubernetes":</p>
<table><thead><tr><th>Mã</th><th>Phép bắt lỗi gì</th><th>Luật đến từ đâu</th></tr></thead><tbody>
<tr><td>K1</td><td>tệp thiếu dòng <code># ngữ cảnh</code> hoặc ghi sai cụm/máy</td><td>quy ước của bài (luyện thói quen 12.2)</td></tr>
<tr><td>K2</td><td>Deployment sai tên, namespace, số bản sao, ảnh <code>:latest</code>, selector lệch nhãn pod</td><td>đề + quy tắc selector của Deployment</td></tr>
<tr><td>K3</td><td>thiếu <code>requests</code> cpu hoặc memory</td><td>đề</td></tr>
<tr><td>K4</td><td>Role có verb thừa hoặc dùng <code>*</code></td><td>đề (đặc quyền tối thiểu — 5.4)</td></tr>
<tr><td>K5</td><td>RoleBinding trỏ Role/ServiceAccount không có, hoặc ServiceAccount sai namespace</td><td>quy tắc RBAC: ServiceAccount thuộc một namespace</td></tr>
<tr><td>K6</td><td>StorageClass sai provisioner, binding mode hoặc reclaim policy</td><td>đề + tài liệu StorageClass</td></tr>
<tr><td>K7</td><td>PVC sai dung lượng, access mode, class hoặc namespace</td><td>đề</td></tr>
<tr><td>K8</td><td>không có NetworkPolicy chặn mọi ingress (<code>podSelector: {}</code> chọn MỌI Pod, không có rule)</td><td>tài liệu NetworkPolicy</td></tr>
<tr><td>K9</td><td>rule cho <code>web</code> vào <code>api</code> sai nhãn hoặc sai cổng</td><td>đề</td></tr>
<tr><td>K10</td><td>mô phỏng lập lịch: Pod không thể rơi đúng vào node <code>gpu-1</code></td><td>tài liệu taint/toleration và nodeSelector</td></tr>
<tr><td>K11</td><td>cờ <code>--…kubeconfig</code> trỏ tới tệp không có volumeMount</td><td>quy tắc: static pod chỉ thấy tệp được mount</td></tr>
<tr><td>K12</td><td><code>volumeMounts.name</code> không có trong <code>volumes</code></td><td>quy tắc của Pod spec</td></tr>
<tr><td>K13</td><td>kế hoạch nâng cấp sai thứ tự, thiếu sao lưu, hoặc thiếu bước nâng gói <code>kubeadm</code> (repo minor mới + <code>apt-mark unhold</code>/<code>hold</code>) trước <code>kubeadm upgrade</code></td><td>trang kubeadm-upgrade + 3.2, 3.3</td></tr>
<tr><td>K14</td><td>lệnh etcd thiếu cờ chứng chỉ, hoặc khôi phục đè lên thư mục cũ</td><td>trang vận hành etcd + 4.2, 4.3</td></tr>
<tr><td>K15</td><td>chẩn đoán NotReady sai thứ tự (sửa trước khi đọc nguyên nhân)</td><td>bài 10.2 + khung 4 bước 12.3</td></tr>
</tbody></table>
<p>Phép đáng đọc nhất là K10, vì nó mô phỏng một việc kube-scheduler thật làm: với mỗi node, loại node nếu <code>nodeSelector</code> không khớp nhãn, hoặc nếu node có taint (loại <code>NoSchedule</code>/<code>NoExecute</code>) mà Pod không có toleration phù hợp. Toleration khớp khi <code>operator: Equal</code> và key, value, effect đều trùng, hoặc <code>operator: Exists</code> và key, effect trùng (toleration bỏ trống <code>effect</code> thì khớp mọi effect). Cụm giả định nằm trong <code>the-gioi.yaml</code> (cp1 có taint control-plane, hai worker, và <code>gpu-1</code> có nhãn <code>workload=gpu</code> + taint <code>gpu=true:NoSchedule</code>). Chạy trên bài làm đúng (lệnh chạy từ gốc kho bài):</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/01-cham-bai-lam.mjs bai-lam/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kỳ thi thật, không phải Kubernetes thật) — bộ chấm tự soạn của bài 12.5: chỉ so trường trong tệp bài làm; bỏ qua: trạng thái Pod thật, mạng thật, đĩa thật. Lập lịch (K10) theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Chấm bai-lam/tot
✓ K1 mọi tệp bài làm có dòng đầu "# ngữ cảnh: …" khớp ngữ cảnh của đề (đổi đúng cụm/máy trước khi gõ)
✓ K2 T1: Deployment web / lab-12 / 3 bản sao / ảnh nginx:1.27 (không latest) / selector khớp nhãn pod
✓ K3 T1: container có requests cpu=100m và memory=128Mi
✓ K4 T2: Role chỉ có get/list/watch trên pods (không *, không verb thừa) trong lab-12
✓ K5 T2: RoleBinding trỏ Role và ServiceAccount có thật trong bài làm, cùng namespace lab-12
✓ K6 T3: StorageClass cham: no-provisioner + WaitForFirstConsumer + Retain
✓ K7 T3: PVC du-lieu 1Gi, ReadWriteOnce, storageClassName cham, ở lab-12
✓ K8 T4: có NetworkPolicy chặn mọi ingress: podSelector {} (chọn MỌI pod), policyTypes Ingress, không có rule ingress
✓ K9 T4: NetworkPolicy cho Pod app=web vào Pod app=api, đúng TCP 8080
✓ K10 T5: mô phỏng lập lịch — Pod train chỉ có thể rơi vào node nhãn workload=gpu (gpu-1)
✓ K11 T6: mọi cờ *kubeconfig của kube-scheduler trỏ tới tệp có volumeMount
✓ K12 T6: mọi volumeMount.name có trong volumes (tên khớp)
✓ K13 T7: kế hoạch nâng cấp: snapshot đầu tiên, nâng gói kubeadm (repo minor mới, unhold/hold) trước mỗi kubeadm upgrade, control plane trước worker, mỗi node drain → nâng kubelet → uncordon, chỉ một minor
✓ K14 T8: etcdctl snapshot save đủ 4 cờ (--endpoints --cacert --cert --key); etcdutl snapshot restore với --data-dir MỚI; sửa etcd.yaml
✓ K15 T9: chuỗi chẩn đoán NotReady theo thứ tự: describe node → status kubelet → journalctl -u kubelet → start kubelet → kubectl get nodes cuối
Tổng: 0 phép ✗ / 15
Điểm thi thử (một tác vụ chỉ có điểm khi MỌI phép của nó đạt và đúng ngữ cảnh):
  T1  7/7  
  T2  8/8  
  T3 10/10 
  T4 20/20 
  T5  8/8  
  T6 15/15 
  T7  9/9  
  T8  8/8  
  T9 15/15 
  Cộng: 100/100</div>
<p>Mười lăm dấu ✓, <code>0 phép ✗ / 15</code> và 100/100 điểm. Đây là <em>mô phỏng và chấm tĩnh</em>: dòng đầu của output nói rõ nó giữ gì (so trường trong tệp, lập lịch theo trang taint-and-toleration) và bỏ gì (trạng thái Pod thật, mạng thật, đĩa thật). Nó KHÔNG phải output của kubectl.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 — đồng hồ</span><span class="lz-v">chỉ phiên có giờ trên máy thật mới cho bạn biết mình chậm ở đâu (nhật ký giờ, mục 5)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — cụm thật</span><span class="lz-v">lệnh trên kind và máy ảo: <code>get</code>, <code>describe</code>, <code>auth can-i</code> (mục 7)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — mô phỏng</span><span class="lz-v">K10 và nhật ký giờ: giữ vài quy tắc, bỏ phần còn lại</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — chấm tĩnh</span><span class="lz-v">đọc tệp, so trường: nhanh, lặp được, nhưng chỉ biết "tệp trông đúng"</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bộ chấm xanh nghĩa là cụm sẽ chạy đúng".</strong> Bộ chấm chỉ đọc tệp: nó không biết ảnh có kéo được không, node có đủ chỗ không, CNI của bạn có thực thi NetworkPolicy không. 100/100 chỉ có nghĩa "đủ điều kiện để thử trên cụm". Bốn bằng chứng ở mục 7 mới là phép thử thật. Đặt ngược lại cũng sai: đừng bỏ bộ chấm tĩnh — nó bắt 15 lỗi vặt trong vài mili-giây mà gõ tay trên cụm sẽ tốn vài phút mỗi lỗi.</p></div>

<h3>4. Bài tập đọc lỗi: mười lăm chỗ sai của bai-lam/hong/</h3>
<p>Thư mục <code>hong/</code> là bản đúng với đúng 15 sửa đổi, mỗi sửa đổi phá một phép (riêng T6 lấy lại bản hỏng của đề nên một tệp phá hai phép K11 và K12). TRƯỚC KHI xem đáp án, hãy chạy bộ chấm và đọc lỗi — đọc thông báo lỗi chính là điều phỏng vấn viên hỏi ở câu "bạn gỡ lỗi thế nào":</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/01-cham-bai-lam.mjs bai-lam/hong</code></pre>
<div class="out">Chấm bai-lam/hong
✗ K1 mọi tệp bài làm có dòng đầu "# ngữ cảnh: …" khớp ngữ cảnh của đề (đổi đúng cụm/máy trước khi gõ)
    - T9: dòng đầu "# ngữ cảnh: ssh w2" ≠ "# ngữ cảnh: ssh cp1"
✗ K2 T1: Deployment web / lab-12 / 3 bản sao / ảnh nginx:1.27 (không latest) / selector khớp nhãn pod
    - ảnh "nginx:latest" ≠ nginx:1.27
✗ K3 T1: container có requests cpu=100m và memory=128Mi
    - requests.memory = (thiếu)
✗ K4 T2: Role chỉ có get/list/watch trên pods (không *, không verb thừa) trong lab-12
    - verbs = delete,get,list,watch (đề chỉ cho get,list,watch)
✗ K5 T2: RoleBinding trỏ Role và ServiceAccount có thật trong bài làm, cùng namespace lab-12
    - ServiceAccount default/ci-bot không có trong bài làm
    - subject ci-bot ở namespace default, đề đòi lab-12
✗ K6 T3: StorageClass cham: no-provisioner + WaitForFirstConsumer + Retain
    - reclaimPolicy Delete
✗ K7 T3: PVC du-lieu 1Gi, ReadWriteOnce, storageClassName cham, ở lab-12
    - dung lượng 5Gi ≠ 1Gi
✗ K8 T4: có NetworkPolicy chặn mọi ingress: podSelector {} (chọn MỌI pod), policyTypes Ingress, không có rule ingress
    - không có NetworkPolicy podSelector {} không rule ingress (chặn mặc định)
✗ K9 T4: NetworkPolicy cho Pod app=web vào Pod app=api, đúng TCP 8080
    - rule from không có podSelector app=web
    - cổng [] ≠ TCP 8080
✗ K10 T5: mô phỏng lập lịch — Pod train chỉ có thể rơi vào node nhãn workload=gpu (gpu-1)
    - không node nào hợp ⇒ Pod Pending: cp1: nodeSelector workload=gpu không khớp; taint node-role.kubernetes.io/control-plane:NoSchedule chưa được dung thứ | w1: nodeSelector workload=gpu không khớp | w2: nodeSelector workload=gpu không khớp | gpu-1: taint gpu=true:NoSchedule chưa được dung thứ
✗ K11 T6: mọi cờ *kubeconfig của kube-scheduler trỏ tới tệp có volumeMount
    - --authentication-kubeconfig trỏ /etc/kubernetes/scheduler.cnf nhưng không có volumeMount nào với mountPath đó
✗ K12 T6: mọi volumeMount.name có trong volumes (tên khớp)
    - volumeMount "kubeconfig" không có trong volumes (có: kube-config)
✗ K13 T7: kế hoạch nâng cấp: snapshot đầu tiên, nâng gói kubeadm (repo minor mới, unhold/hold) trước mỗi kubeadm upgrade, control plane trước worker, mỗi node drain → nâng kubelet → uncordon, chỉ một minor
    - bước đầu không phải snapshot_etcd
✗ K14 T8: etcdctl snapshot save đủ 4 cờ (--endpoints --cacert --cert --key); etcdutl snapshot restore với --data-dir MỚI; sửa etcd.yaml
    - snapshot save thiếu --cert=
✗ K15 T9: chuỗi chẩn đoán NotReady theo thứ tự: describe node → status kubelet → journalctl -u kubelet → start kubelet → kubectl get nodes cuối
    - thiếu journalctl -u kubelet
Tổng: 15 phép ✗ / 15</div>
<p>Với mỗi dòng ✗, viết ra: tệp nào, trường nào, sửa thành gì. Rồi mới mở đáp án — chương trình sinh bản hỏng liệt kê đúng những gì nó đã sửa:</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/00-sinh-hong.mjs</code></pre>
<div class="out">Sinh bai-lam/hong từ bai-lam/tot:
  K1   t9-notready.sh: dòng đầu ghi nhầm máy (ssh w2 thay vì ssh cp1: kubectl không chạy được trên w2)
  K2   t1-deployment.yaml: ảnh nginx:latest
  K3   t1-deployment.yaml: bỏ requests.memory
  K4   t2-rbac.yaml: thêm verb delete
  K5   t2-rbac.yaml: subject ci-bot ở namespace default (sửa lần xuất hiện cuối)
  K6   t3-luu-tru.yaml: reclaimPolicy Delete
  K7   t3-luu-tru.yaml: PVC xin 5Gi
  K8   t4-netpol.yaml: default-deny chỉ chọn Pod app=api, không phải mọi Pod
  K9   t4-netpol.yaml: cho cổng 80 thay vì 8080
  K10  t5-pod-gpu.yaml: bỏ toleration
  K13  t7-nang-cap.yaml: bỏ bước snapshot_etcd
  K14  t8-etcd.sh: bỏ cờ --cert
  K15  t9-notready.sh: bỏ journalctl
  K11  t6-kube-scheduler.yaml: lấy lại bản hỏng của đề (cờ trỏ scheduler.cnf)
  K12  t6-kube-scheduler.yaml: cùng bản hỏng đó có volumeMount "kubeconfig" nhưng volume tên "kube-config"</div>
<p>Hai điểm đáng nhìn trong bảng điểm cuối của lần chấm này (<code>01-hong.txt</code>): T9 mất điểm vì <em>sai ngữ cảnh</em> chứ không vì lệnh sai — dòng đầu ghi <code>ssh w2</code> trong khi đề đòi <code>ssh cp1</code> (kubeconfig quản trị chỉ có ở cp1, nên <code>kubectl</code> không chạy được trên w2) — và T1 mất toàn bộ 7 điểm chỉ vì hai lỗi nhỏ (ảnh <code>latest</code>, thiếu <code>memory</code>).</p>
<div class="out">Điểm thi thử (một tác vụ chỉ có điểm khi MỌI phép của nó đạt và đúng ngữ cảnh):
  T1  0/7  có phép ✗
  T2  0/8  có phép ✗
  T3  0/10 có phép ✗
  T4  0/20 có phép ✗
  T5  0/8  có phép ✗
  T6  0/15 có phép ✗
  T7  0/9  có phép ✗
  T8  0/8  có phép ✗
  T9  0/15 sai ngữ cảnh
  Cộng: 0/100</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vá từng dòng lỗi thay vì tìm nguyên nhân gốc.</strong> Lỗi K11 và K12 đến từ cùng một tệp, cùng một bàn tay gõ vội: một chỗ sai đường dẫn <code>.cnf</code>, một chỗ sai tên volume. Sửa K11 xong, chạy lại vẫn còn K12 — và nếu bạn đang ở phòng thi, đó là hai lần mở tệp, hai lần chờ kubelet dựng lại pod. Cách tránh: đọc hết danh sách lỗi một lượt, sửa cả tệp rồi mới kiểm lại. Đây cũng là bài học của bài 10.1 về quy trình gỡ lỗi.</p></div>

<h3>5. Mã khởi đầu 2 — 02-nhat-ky-gio.mjs: đọc nhật ký giờ của một phiên</h3>
<p>Điểm số không chỉ do bạn biết lệnh, mà do giờ cháy vào đâu. Nhật ký giờ là một tệp YAML bạn tự ghi sau mỗi tác vụ: số phút đã dùng, xong hay chưa, quay lại lần thứ mấy. Hai tệp mẫu (<code>nhat-ky-gio-mau.yaml</code> và <code>nhat-ky-gio-mau-2.yaml</code>) là số do bài TỰ ĐẶT để bạn thấy dạng tệp — không phải đo của ai. Chương trình tính: tác vụ nào dùng quá 2 lần giờ gợi ý (quy ước trần của bài), bao nhiêu phút cháy vào tác vụ không có điểm, và phiên sau tốt hơn phiên trước bao nhiêu.</p>
<pre><code class="language-yaml">phien: 1
tac_vu:
  - { id: T1, phut_dung: 7,  xong: true,  luot: 1 }
  - { id: T2, phut_dung: 9,  xong: true,  luot: 1 }
  - { id: T3, phut_dung: 12, xong: true,  luot: 1 }
  - { id: T4, phut_dung: 25, xong: true,  luot: 1 }
  - { id: T5, phut_dung: 10, xong: true,  luot: 1 }
  - { id: T6, phut_dung: 30, xong: false, luot: 1 }
  - { id: T7, phut_dung: 14, xong: true,  luot: 1 }
  - { id: T8, phut_dung: 18, xong: false, luot: 1 }
  - { id: T9, phut_dung: 0,  xong: false, luot: 0 }</code></pre>
<p><em>Mô phỏng chạy ở máy soạn (macOS arm64, Node 26.8.1): chỉ là phép cộng trên nhật ký, máy bạn in y hệt. Đây không phải đo từ một kỳ thi.</em></p>
<pre><code class="language-bash">node chay/cka-12-5-lab/02-nhat-ky-gio.mjs</code></pre>
<div class="out">Phiên 1 (nhat-ky-gio-mau.yaml)
  tác vụ  gợi ý  dùng  lượt  xong  nhận xét
  T1         6     7     1  có    
  T2         8     9     1  có    
  T3         8    12     1  có    
  T4        12    25     1  có    quá trần 24 phút
  T5         8    10     1  có    
  T6        14    30     1  không quá trần 28 phút; giờ đã cháy mà 0 điểm
  T7        10    14     1  có    
  T8        10    18     1  không giờ đã cháy mà 0 điểm
  T9        14     0     0  không chưa đụng tới
  Tổng dùng 125/120 phút — VƯỢT 5 phút (đề thật không cho); giờ cháy vào tác vụ không có điểm: 48 phút; tác vụ quá trần: T4, T6
  Điểm nếu mọi tác vụ "xong" đều đạt: 62/100

Phiên 2 (nhat-ky-gio-mau-2.yaml)
  tác vụ  gợi ý  dùng  lượt  xong  nhận xét
  T1         6     5     1  có    
  T2         8     7     1  có    
  T3         8     9     1  có    
  T4        12    14     2  có    
  T5         8     8     1  có    
  T6        14    16     2  có    
  T7        10     9     1  có    
  T8        10    11     1  có    
  T9        14    13     1  có    
  Tổng dùng 92/120 phút — còn 28 phút; giờ cháy vào tác vụ không có điểm: 0 phút; tác vụ quá trần: không
  Điểm nếu mọi tác vụ "xong" đều đạt: 100/100

So sánh phiên 1 → phiên 2: điểm 62 → 100 (+38), phút 125 → 92 (-33)</div>
<p>Đọc phiên 1: T4 (NetworkPolicy, 20 điểm) ngốn 25 phút, T6 ngốn 30 phút mà không ra điểm, T8 ngốn 18 phút rồi bỏ, T9 (15 điểm) không được chạm tới. Tổng 125 phút, vượt giờ, và 48 phút cháy vào việc không có điểm. Phiên 2 cùng đề nhưng bỏ qua khi quá giờ gợi ý rồi quay lại (cột "lượt" = 2 ở T4 và T6): 92 phút, đủ chín tác vụ. Chiến lược "đặt trần, bỏ qua, quay lại" đã được mô phỏng riêng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> — bài này không lặp lại mô phỏng đó, mà bắt bạn dùng số của CHÍNH BẠN.</p>
<div class="callout warn"><p><strong>Hai lưu ý trung thực.</strong> (1) Cột "xong" do bạn tự đánh dấu; chương trình không biết tác vụ đó đúng hay sai — bước kiểm đúng là bộ chấm 01. (2) Kỳ thi thật có thể cho điểm từng phần theo từng yêu cầu nhỏ của một tác vụ; bài này chấm "cả tác vụ hoặc không" cho đơn giản, nên điểm của bài chỉ để so phiên với phiên của chính bạn, không dự đoán điểm thi thật.</p></div>

<h3>6. Mã khởi đầu 3 — kubectl thật sinh khung YAML, và giới hạn của máy không có cụm</h3>
<p>Bước 2 của sơ đồ ở mục 2 là "sinh khung bằng lệnh". Chương trình dưới đây chạy kubectl client thật (v1.34.1) ở chế độ <code>--dry-run=client</code> — không cần cụm — để sinh khung cho T1, hai đối tượng của T2 và một ResourceQuota (dùng ở mục 9), đọc lại bằng js-yaml, rồi so khung với bài làm mẫu để cho thấy việc còn phải SỬA TAY. Cuối cùng nó thử hai lệnh cần cụm để bạn thấy giới hạn:</p>
<pre><code class="language-bash">node chay/cka-12-5-lab/03-kubectl-sinh.mjs</code></pre>
<div class="out">Client Version: v1.34.1
đọc lại t1-deployment: apps/v1 Deployment/web (namespace lab-12)
đọc lại t2-sa: v1 ServiceAccount/ci-bot (namespace lab-12)
đọc lại t2-rolebinding: rbac.authorization.k8s.io/v1 RoleBinding/ci-bot-doc-pod (namespace lab-12)
đọc lại x-quota: v1 ResourceQuota/han-muc (namespace lab-12)

--- khung quota của tác vụ bổ sung (mục 9) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc
  namespace: lab-12
spec:
  hard:
    pods: "4"

--- khung T1 kubectl sinh (đã bỏ dòng status/creationTimestamp rỗng để gọn) ---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: web
  name: web
  namespace: lab-12
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - image: nginx:1.27
        name: nginx

--- việc còn phải sửa tay ---
T1: khung có resources.requests? KHÔNG — bài làm mẫu có: {"cpu":"100m","memory":"128Mi"}
T5: bài làm mẫu cần nodeSelector {"workload":"gpu"} và tolerations [{"key":"gpu","operator":"Equal","value":"true","effect":"NoSchedule"}] — kubectl run không có cờ cho hai trường này, nên luôn phải thêm tay

--- kubectl create role … --dry-run=client khi KHÔNG có cụm: exit 1 ---
The connection to the server localhost:8080 was refused - did you specify the right host or port?

--- kubectl run … --dry-run=client khi KHÔNG có cụm: exit 1 ---
The connection to the server localhost:8080 was refused - did you specify the right host or port?

=&gt; trong bài làm mẫu, Role và Pod được viết tay; trên cụm kind của bạn hai lệnh này chạy bình thường vì có máy chủ để hỏi.</div>
<p>Đo trên máy soạn (macOS arm64, kubectl v1.34.1, không có cụm) — máy bạn sẽ khác. Ba điều rút ra: (1) <code>create deployment</code> cho khung đúng, nhưng KHÔNG có <code>resources.requests</code>, nên T1 luôn cần sửa tay một khối; (2) <code>kubectl run</code> không có cờ riêng cho <code>nodeSelector</code> hay <code>tolerations</code>, nên T5 phải thêm tay; (3) <code>create role</code> và <code>run</code> báo lỗi kết nối khi không có cụm vì chúng phải hỏi máy chủ — nên trong bài làm mẫu Role và Pod được viết tay. Trên cụm kind của bạn, hai lệnh đó chạy bình thường vì có máy chủ để hỏi. Mẹo thi: sinh khung bằng lệnh khi lệnh chạy được; khi không, copy một ví dụ từ trang tài liệu rồi sửa — nhanh hơn viết từ đầu.</p>
<p>Bạn cũng có thể đọc lại MỌI tệp YAML của bài bằng <code>04-doc-yaml.mjs</code> (in <code>kind</code> và <code>metadata.name</code> từng tài liệu) để chắc không có tệp nào thụt lề sai:</p>
<div class="out">bai-lam/tot/t1-deployment.yaml           Deployment/web
bai-lam/tot/t2-rbac.yaml                 ServiceAccount/ci-bot , Role/pod-reader , RoleBinding/ci-bot-doc-pod
bai-lam/tot/t3-luu-tru.yaml              StorageClass/cham , PersistentVolumeClaim/du-lieu
bai-lam/tot/t4-netpol.yaml               NetworkPolicy/chan-het-vao , NetworkPolicy/web-vao-api
bai-lam/tot/t5-pod-gpu.yaml              Pod/train
bai-lam/tot/t6-kube-scheduler.yaml       Pod/kube-scheduler
bai-lam/tot/t7-nang-cap.yaml             (tu,den,buoc…)
Đọc xong 14 tệp, 18 tài liệu YAML, không lỗi.</div>

<h3>7. Trên cụm của bạn: bốn bằng chứng C1–C4, rồi dọn dẹp (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Từ đây là LOẠI 2: lệnh bạn gõ trên cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (cụm <code>labflow</code>, context <code>kind-labflow</code>, node <code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>), KHÔNG có output trong bài. Bài không in bảng <code>kubectl get</code> giả; mỗi khối có lời mô tả "cần thấy" và tiêu chí "Đạt khi". Đứng ở gốc kho bài khi gõ.</p>
<pre><code class="language-bash"># C1 — ngữ cảnh: biết mình đang ở cụm nào TRƯỚC khi gõ lệnh ghi
kubectl config get-contexts
kubectl config use-context kind-labflow
kubectl config current-context
kubectl create namespace lab-12
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get-contexts</code> liệt kê context <code>kind-labflow</code> và dấu <code>*</code> đứng ở context đang dùng; <code>current-context</code> in đúng <code>kind-labflow</code>; <code>create namespace</code> báo tạo thành công; <code>get nodes</code> liệt kê ba node ở trạng thái Ready. <strong>Đạt khi:</strong> bạn đọc ra được tên context TRƯỚC khi gõ lệnh ghi đầu tiên và kể được vì sao (nhầm context = chạy lệnh đúng vào cụm sai).</p></div>
<pre><code class="language-bash"># C2 — RBAC: ServiceAccount ci-bot chỉ được ĐỌC Pod
cd chay/cka-12-5-lab
kubectl apply -f bai-lam/tot/t1-deployment.yaml
kubectl apply -f bai-lam/tot/t2-rbac.yaml
kubectl rollout status deployment/web -n lab-12
kubectl auth can-i list pods    -n lab-12 --as=system:serviceaccount:lab-12:ci-bot
kubectl auth can-i delete pods  -n lab-12 --as=system:serviceaccount:lab-12:ci-bot
kubectl auth can-i list secrets -n lab-12 --as=system:serviceaccount:lab-12:ci-bot</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai lệnh <code>apply</code> báo các đối tượng được tạo (Deployment, ServiceAccount, Role, RoleBinding); <code>rollout status</code> chờ tới khi báo Deployment đã rollout thành công; ba lệnh <code>auth can-i</code> in lần lượt <code>yes</code>, <code>no</code>, <code>no</code> (đọc Pod được; xoá Pod và đọc Secret thì không). <strong>Đạt khi:</strong> ba dòng yes/no/no đúng thứ tự — đó là bằng chứng "chỉ đọc, không hơn" của T2 (liên hệ phép K4).</p></div>
<pre><code class="language-bash"># C3 — taint + nodeSelector: bản HỎNG (thiếu toleration) rồi bản đúng. Trên kind: node labflow-worker đóng vai gpu-1
kubectl label node labflow-worker workload=gpu
kubectl taint nodes labflow-worker gpu=true:NoSchedule
kubectl apply -f bai-lam/hong/t5-pod-gpu.yaml
kubectl get pod train -n lab-12
kubectl describe pod train -n lab-12 | tail -n 8
kubectl delete pod train -n lab-12
kubectl apply -f bai-lam/tot/t5-pod-gpu.yaml
kubectl get pod train -n lab-12 -o wide
kubectl delete pod train -n lab-12   # xoá Pod train để nó không chiếm chỗ trong hạn mức pods của bài tập quota (mục 9)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> với bản <code>hong</code> (có <code>nodeSelector</code> nhưng không có toleration) Pod <code>train</code> nằm ở trạng thái Pending, và phần Events của <code>describe</code> có sự kiện <code>FailedScheduling</code> nói đại ý có node bị taint mà Pod không dung thứ, các node còn lại không khớp selector. Sau khi xoá và áp bản <code>tot</code>, Pod được lập lịch lên <code>labflow-worker</code> (cột NODE của <code>-o wide</code>) và dần sang Running. <strong>Đạt khi:</strong> bạn chỉ ra được dòng event giải thích Pending và đối chiếu nó với đúng phép K10 (cùng một lý do).</p></div>
<pre><code class="language-bash"># C4 — một phiên có giờ trên kind: ghi giờ đầu và cuối rồi điền nhat-ky-gio-&lt;phien&gt;.yaml của bạn
date +%T
kubectl apply -f bai-lam/tot/t3-luu-tru.yaml
kubectl apply -f bai-lam/tot/t4-netpol.yaml
kubectl get storageclass cham
kubectl get pvc du-lieu -n lab-12
kubectl get networkpolicy -n lab-12
date +%T</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> StorageClass <code>cham</code> được liệt kê với provisioner <code>kubernetes.io/no-provisioner</code>; PVC <code>du-lieu</code> ở trạng thái Pending — và đó là BÌNH THƯỜNG, vì <code>WaitForFirstConsumer</code> hoãn việc gắn volume cho tới khi có Pod dùng PVC (và provisioner này không tự tạo PV); <code>get networkpolicy</code> liệt kê hai chính sách <code>chan-het-vao</code> và <code>web-vao-api</code>. Hai lệnh <code>date</code> cho bạn giờ bắt đầu và kết thúc của đoạn này. <strong>Đạt khi:</strong> bạn điền được một dòng nhật ký (phút dùng, xong, lượt) cho T3 và T4, và nói được vì sao PVC Pending không phải lỗi. Lưu ý: kind có THỰC THI NetworkPolicy hay không phụ thuộc CNI bạn đã cài ở chương 6; bước này chỉ kiểm chính sách được tạo, không kiểm việc chặn.</p></div>
<p>Phần máy ảo (T6–T9) làm trên ba máy cp1, w1, w2 dựng ở bài 0.1 nếu bạn có chúng. Tác vụ T6 ghi đè manifest static pod của kube-scheduler bằng bản hỏng — luôn giữ bản gốc trước khi sửa:</p>
<pre><code class="language-bash"># --- trên cp1 (máy ảo của bài 0.1) — T6: static pod hỏng ---
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml ~/kube-scheduler.yaml.goc     # LUÔN giữ bản gốc trước khi sửa
# (đổi tag ảnh trong bản hỏng cho KHỚP phiên bản cụm của bạn; tệp de/... nằm ở máy có kho bài, dùng scp đưa sang cp1 trước)
sudo cp de/t6-kube-scheduler-hong.yaml /etc/kubernetes/manifests/kube-scheduler.yaml
sudo crictl ps -a | grep kube-scheduler
sudo journalctl -u kubelet --no-pager -n 30
sudo cp ~/kube-scheduler.yaml.goc /etc/kubernetes/manifests/kube-scheduler.yaml     # trả lại bản đúng (hoặc nộp bản bạn tự sửa)
# --- trên w2 — T9: dựng sự cố rồi chẩn đoán ---
sudo systemctl stop kubelet
# (từ cp1, chờ khoảng một phút) kubectl get nodes   -&gt; w2 NotReady
sudo systemctl start kubelet</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không có kubelet/crictl) — trên máy ảo của bạn, cần thấy:</strong> sau khi chép bản hỏng, kubelet thấy tệp đổi và xử lý lại Pod kube-scheduler; vì bản hỏng có một <code>volumeMount</code> gọi tên volume không tồn tại, kubelet nhiều khả năng từ chối thẳng Pod này (spec không hợp lệ) thay vì chạy nó, nên <code>crictl ps</code> không còn container kube-scheduler đang chạy, còn <code>journalctl -u kubelet</code> có dòng lỗi nói về manifest/Pod đó (đọc kỹ lời lỗi — nó chính là manh mối của K12). Khi không có scheduler, Pod mới tạo sẽ nằm Pending. Sau khi trả bản gốc, scheduler quay lại. Ở T9, sau khi dừng kubelet trên w2 và chờ khoảng một phút (bài 10.2), <code>kubectl get nodes</code> từ cp1 cho thấy w2 NotReady; khởi động lại kubelet thì Ready lại. <strong>Đạt khi:</strong> bạn ghi giờ từng tác vụ vào nhật ký và <code>01-cham-bai-lam.mjs</code> trên thư mục bài làm của bạn in 0 phép ✗.</p></div>
<h4>Hai tác vụ có bẫy thứ tự (bộ chấm kiểm cả hai)</h4>
<p><strong>T9 — ba chặng, hai máy.</strong> Nhiều người thấy "node w2 NotReady" rồi ssh luôn sang w2 và gõ <code>kubectl describe node w2</code>. Trên w2 không có kubeconfig quản trị nên lệnh lỗi, và bạn mất phút quý. Đúng là: nhìn trạng thái từ cp1, sang w2 chỉ để sửa kubelet, rồi quay về cp1 xác nhận.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Chặng 1 · cp1</span><span class="lz-t">Phát hiện</span><span class="lz-d"><code>kubectl get nodes</code> thấy w2 NotReady; <code>kubectl describe node w2</code> đọc Conditions/Events.</span></div><div class="lz-step"><span class="lz-k">Chặng 2 · w2</span><span class="lz-t">Chẩn đoán và sửa</span><span class="lz-d"><code>ssh w2</code> → <code>systemctl status kubelet</code> → <code>journalctl -u kubelet</code> → <code>systemctl start kubelet</code> → <code>exit</code>.</span></div><div class="lz-step"><span class="lz-k">Chặng 3 · cp1</span><span class="lz-t">Xác nhận</span><span class="lz-d"><code>kubectl get nodes</code> thấy w2 Ready — lệnh cuối của tệp (phép K15).</span></div></div>
<p><strong>T7 — nâng gói <code>kubeadm</code> trước, rồi mới <code>kubeadm upgrade</code>.</strong> Repo apt của <code>pkgs.k8s.io</code> tách THEO MINOR: repo <code>v1.35</code> không chứa gói 1.36. Muốn nâng 1.35 → 1.36 bạn phải trỏ repo sang <code>v1.36</code>, <code>apt-mark unhold</code> gói (kubeadm thường bị hold để apt không tự nâng), cài đúng bản, rồi <code>apt-mark hold</code> lại. Nếu bỏ bước đó, <code>kubeadm upgrade apply v1.36.N</code> chạy bằng kubeadm 1.35 và bị từ chối vì bản đích mới hơn chính nó. Mỗi node làm một lần cho kubeadm (bước <code>nang_kubeadm</code>) và một lần cho kubelet/kubectl (bước <code>nang_kubelet</code>).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1 · cp1</span><span class="lz-t">snapshot_etcd</span><span class="lz-d">Sao lưu trước khi đụng vào gì.</span></div><div class="lz-step"><span class="lz-k">Bước 2 · cp1</span><span class="lz-t">nang_kubeadm</span><span class="lz-d">Đổi repo sang v1.36, <code>unhold</code>, cài kubeadm 1.36.N, <code>hold</code>.</span></div><div class="lz-step"><span class="lz-k">Bước 3 · cp1</span><span class="lz-t">kubeadm_upgrade_apply</span><span class="lz-d"><code>kubeadm upgrade plan</code> rồi <code>apply v1.36.N</code>.</span></div><div class="lz-step"><span class="lz-k">Bước 4 · cp1</span><span class="lz-t">drain → nang_kubelet → uncordon</span><span class="lz-d">Kubelet/kubectl 1.36 cũng cần <code>unhold</code> → cài → <code>hold</code>.</span></div><div class="lz-step"><span class="lz-k">Bước 5 · w1, w2</span><span class="lz-t">drain → nang_kubeadm → kubeadm_upgrade_node → nang_kubelet → uncordon</span><span class="lz-d">Lần lượt từng worker, sau khi control plane xong.</span></div></div>
<div class="callout warn"><p>Phép K13 kiểm: snapshot đứng đầu; mỗi node có <code>nang_kubeadm</code> đứng TRƯỚC <code>kubeadm upgrade</code> của nó; các lệnh <code>nang_kubeadm</code>/<code>nang_kubelet</code> có <code>apt-mark unhold</code> rồi <code>hold</code>; control plane trước worker; mỗi node drain → nang_kubelet → uncordon; chỉ một minor. Số vá <code>N</code> là chỗ giữ chỗ — bạn chọn bản vá thật trong repo.</p></div>
<p>Dọn dẹp sau khi đo xong (trả kind về như cũ):</p>
<pre><code class="language-bash"># dọn dẹp — trả kind về như cũ
kubectl taint nodes labflow-worker gpu=true:NoSchedule-
kubectl label node labflow-worker workload-
kubectl delete namespace lab-12
kubectl delete storageclass cham</code></pre>

<h3>8. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p>Thử trước. Chỉ đọc bậc 1 khi kẹt, rồi bậc 2, rồi bậc 3.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul><li>Mỗi dòng ✗ của bộ chấm nói MỘT điều; đừng đoán, hãy đọc dòng "- …" ngay dưới nó.</li><li>Với lỗi ngữ cảnh, tự hỏi: tác vụ này chạy ở cụm hay ở máy? Dòng đầu tệp ghi gì?</li><li>PVC Pending không có Pod dùng nó là hành vi bình thường của <code>WaitForFirstConsumer</code>.</li></ul>
<h4>Bậc 2 — thu hẹp</h4>
<ul><li>K5: ServiceAccount là đối tượng có namespace; RoleBinding trong <code>lab-12</code> tham chiếu ServiceAccount phải ghi đúng namespace của ServiceAccount đó.</li><li>K8 và K9 là hai chính sách khác nhau: một chọn MỌI Pod và không cho rule nào; một chọn Pod <code>app=api</code> và mở đúng một cửa.</li><li>K11/K12: static pod chỉ thấy tệp trên máy khi có <code>volumes</code> + <code>volumeMounts</code> khớp tên.</li></ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul><li>Chạy <code>diff -r chay/cka-12-5-lab/bai-lam/tot chay/cka-12-5-lab/bai-lam/hong</code> — nó liệt kê đúng các dòng khác nhau; đối chiếu từng cái với mã phép.</li><li>T6: đổi <code>scheduler.cnf</code> thành <code>scheduler.conf</code> và đổi tên volume cho khớp với <code>volumeMounts</code>.</li><li>T7: đưa <code>snapshot_etcd</code> lên đầu danh sách <code>buoc</code>; trước mỗi <code>kubeadm upgrade</code> phải có một bước <code>nang_kubeadm</code> (đổi repo <code>pkgs.k8s.io</code> sang minor mới, <code>apt-mark unhold</code> → cài → <code>hold</code>).</li><li>T9: dòng đầu là <code>ssh cp1</code>; <code>kubectl</code> chạy ở cp1, chỉ phần <code>systemctl</code>/<code>journalctl</code> mới chạy sau <code>ssh w2</code>, rồi <code>exit</code> về cp1.</li></ul>

<h3>9. Tác vụ kiểu CKA (bài luyện tự soạn — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Đề (gợi ý 8 phút · cụm kind-labflow · namespace lab-12):</strong> Deployment <code>web</code> (từ T1, 3 bản sao) đang chạy. Namespace <code>lab-12</code> có ResourceQuota <code>han-muc</code> giới hạn <code>pods</code> = 4. Bạn scale <code>web</code> lên 6 bản sao nhưng chỉ có 4 Pod chạy. (Hạn mức đếm MỌI Pod trong namespace: nếu Pod <code>train</code> của C3 còn đó thì nó chiếm 1 chỗ và chỉ 3 Pod <code>web</code> chạy — C3 đã xoá nó ở cuối; nếu bạn bỏ qua dòng đó, chạy <code>kubectl delete pod train -n lab-12</code> trước, hoặc cộng nó vào số đếm.) (a) Tạo quota bằng lệnh imperative. (b) Scale lên 6 và chỉ ra bằng lệnh vì sao không đủ 6. (c) Sửa để đủ 6 Pod mà KHÔNG xoá quota (nâng giới hạn lên 8). (d) Kiểm kết quả.</p></div>
<p>Lời giải từng lệnh (gõ trên kind). Lệnh (a) sinh khung quota chạy cả khi không có cụm — khung nó sinh ra đã in ở mục 6:</p>
<pre><code class="language-bash">kubectl create quota han-muc --hard=pods=4 -n lab-12
kubectl scale deployment web --replicas=6 -n lab-12
kubectl get deployment web -n lab-12
kubectl describe quota han-muc -n lab-12
kubectl get events -n lab-12 --field-selector reason=FailedCreate
kubectl patch quota han-muc -n lab-12 -p '{"spec":{"hard":{"pods":"8"}}}'
kubectl get deployment web -n lab-12</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi scale, <code>get deployment</code> cho READY ít hơn 6 (không đủ chỗ trong quota); <code>describe quota</code> cho thấy dòng <code>pods</code> với Used bằng Hard; mục sự kiện có <code>FailedCreate</code> từ ReplicaSet với thông điệp nói đại ý đã vượt quota <code>han-muc</code> (có ghi số đã yêu cầu, đã dùng, giới hạn). Sau <code>patch</code>, ReplicaSet tạo thêm Pod (có thể mất vài chục giây vì nó thử lại theo nhịp) và <code>get deployment</code> dần về 6/6. <strong>Đạt khi:</strong> bạn thấy được cả dòng sự kiện giải thích LÝ DO lẫn con số 6/6 sau khi sửa, và không phải xoá quota.</p></div>
<div class="callout ok"><p><strong>Vì sao đây là đề đáng luyện:</strong> quota chặn ở lúc ReplicaSet tạo Pod, nên lỗi hiện ra ở sự kiện của ReplicaSet chứ không ở lệnh <code>scale</code> (lệnh đó vẫn báo thành công). Người thi chỉ nhìn <code>kubectl scale</code> sẽ tưởng xong — đúng kiểu bẫy mà 12.2 gọi là "kiểm kết quả, đừng đoán". Quota được dạy ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>.</p></div>

<h3>10. Rubric chấm bài lab (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead><tbody>
<tr><td>Dự đoán lỗi của <code>hong/</code> TRƯỚC khi chạy bộ chấm</td><td>2</td><td>đoán đúng ≥ 12/15 phép: 2 điểm; 8–11 phép: 1 điểm; ít hơn: 0</td></tr>
<tr><td>Bộ chấm 01 trên bài làm của bạn: 0 phép ✗</td><td>2</td><td>nộp output; còn phép ✗ thì 0 điểm tiêu chí này</td></tr>
<tr><td>Hai phiên nhật ký giờ TỰ GHI (không dùng bản mẫu), phiên sau tốt hơn</td><td>2</td><td>cả hai có đủ 9 tác vụ; điểm phiên sau &gt; phiên trước hoặc đạt 100</td></tr>
<tr><td>Bốn bằng chứng C1–C4 có lệnh và kết quả</td><td>2</td><td>mỗi bằng chứng 0,5 điểm; thiếu lệnh đã gõ thì không tính</td></tr>
<tr><td>Tác vụ kiểu CKA của mục 9 (đủ 6/6 Pod, không xoá quota)</td><td>1</td><td>nộp dòng sự kiện <code>FailedCreate</code> và kết quả cuối</td></tr>
<tr><td>Nói lại 4 câu phỏng vấn trong 5 phút, có dẫn số liệu</td><td>1</td><td>ghi âm hoặc viết ra; tự đối chiếu với ba bước "đáp án mẫu – đào sâu – lỗi hay gặp" của 12.3</td></tr>
</tbody></table>

<h3>11. Kiểm tĩnh bắt được gì, không bắt được gì — và một chuyện có thật</h3>
<p>Bộ chấm K1 xử lý một lỗi con người cực kỳ phổ biến: <em>chạy đúng lệnh vào sai chỗ</em>. Chuyện thật của chính cuongthai.com: ngày 10/10/2026, chạy test/dev ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo THẬT ra ngoài, kéo theo hàng chục thư bị trả về tới địa chỉ giả. Lệnh không sai — môi trường sai. Cách sửa của dự án: "hộp cát" cho lưu trữ và email khi không phải production, test thì bắt buộc và tự bật. Đặt cạnh nhau: dòng <code># ngữ cảnh</code> của bài này là phiên bản "hộp cát" của thói quen kubectl — buộc bạn nói rõ mình đang ở đâu trước khi ghi.</p>
<p>Còn điều tĩnh KHÔNG bắt được: bộ chấm không biết kubelet có dựng lại Pod kube-scheduler không, không biết PVC sẽ Pending hay Bound, không biết node w2 có thật sự về Ready. Vì vậy mục 7 tồn tại — và trên cụm tự quản trị, cơ chế chặn được nhầm lẫn kiểu K1 phải là kỷ luật + công cụ (context đặt tên rõ, lời nhắc ở dấu nhắc shell, quyền hạn chế), còn cơ chế KHÔNG chặn được là chính bàn tay gõ vội lúc 2 giờ sáng.</p>

<h3>12. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>Ở cuongthai.com không có cụm: một VPS, Docker Compose, ảnh build ở máy nhà rồi VPS chỉ kéo về và tráo, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm trong <code>.env</code> trên VPS. "Đổi đúng context" ở đó là gì? Là biết mình đang gõ trên máy nhà hay trên VPS; "phiên thi có giờ" là một lượt deploy có smoke-test sau cùng — nếu route lõi trả 404 thì coi như hỏng. Hai thứ đó tương đương nhau về tinh thần: kỷ luật + một cửa kiểm tự động.</p>
<p>Khi nào đáng bỏ công luyện kiểu thi CKA? Khi công việc của bạn thật sự là quản trị một cụm tự host (ngân hàng, viễn thông, khách hàng doanh nghiệp tự đặt máy), nơi một sai sót khi nâng cấp hay sao lưu có thể làm tê liệt nhiều dịch vụ cùng lúc. Nếu chỉ chạy một ứng dụng trên một VPS, vài phiên luyện kubectl trên kind là đủ để biết mình hiểu gì; đừng dựng cụm tự quản trị chỉ để cho "giống công ty lớn".</p>

<h3>13. Ở công ty làm thế nào</h3>
<ul><li><strong>Diễn tập vận hành định kỳ:</strong> đội có cụm tự host thường dành thời gian diễn tập các việc ít xảy ra nhưng hậu quả lớn — khôi phục etcd từ snapshot, gia hạn chứng chỉ, nâng cấp minor — trên cụm thử, có người bấm giờ và ghi biên bản. Mục đích là tìm chỗ runbook (sổ tay thao tác) sai trước khi gặp thật.</li><li><strong>Kiểm tự động trước khi áp:</strong> tệp cấu hình nằm trong Git, qua bộ kiểm trong pipeline (như 15 phép của bài này, hay bộ kiểm 11.4) rồi mới có người duyệt (change request) — không ai gõ thẳng vào control plane.</li><li><strong>Ngữ cảnh rõ ràng:</strong> tên context ghi rõ môi trường, quyền cluster-admin chỉ ở vài người, lối vào khẩn cấp được ghi lại.</li><li><strong>Intern DevOps tuần đầu:</strong> thường được giao đọc runbook, chạy các lệnh chỉ-đọc, chạy bộ kiểm trên một thay đổi và viết lại biên bản — đúng những việc mục 3–5 luyện cho bạn.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng nâng cấp phiên bản, add-on, quota, lập lịch vẫn là việc của đội; phần luyện tay nghề với kubectl, RBAC, taint, quota vẫn nguyên giá trị.</li></ul>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Bạn đã tự luyện kubectl thế nào? Kể một phiên luyện."</strong></p>
<ul><li><em>Đáp án mẫu:</em> "Em tự soạn đề chín tác vụ chia theo năm mảng đúng tỉ trọng đề cương, làm có giờ trên cụm kind và ba máy ảo, mỗi tác vụ ghi phút dùng vào một tệp YAML, rồi chạy bộ chấm để bắt lỗi như sai namespace hay thiếu requests. Phiên hai em đặt trần thời gian, bỏ qua tác vụ quá hạn rồi quay lại, và rút từ 125 xuống 92 phút trong số mẫu của bài."</li><li><em>Đào sâu:</em> "Vì sao em ghi giờ từng tác vụ thay vì chỉ ghi tổng?" (để biết giờ cháy vào đâu).</li><li><em>Lỗi hay gặp:</em> chỉ nói "em xem video và đọc tài liệu" — không có bằng chứng kiểm được.</li></ul>
<p><strong>Câu 2 (fresher): "PVC của em Pending mãi, StorageClass dùng <code>WaitForFirstConsumer</code>. Có phải lỗi không?"</strong></p>
<ul><li><em>Đáp án mẫu:</em> "Chưa chắc. Chế độ này hoãn gắn volume tới khi có Pod dùng PVC, để volume được chọn theo node mà scheduler xếp Pod vào. Em tạo một Pod dùng PVC rồi xem lại; nếu vẫn Pending thì mới đọc Events của PVC. Với provisioner <code>no-provisioner</code> còn phải có PV được tạo sẵn."</li><li><em>Đào sâu:</em> "Vì sao hoãn lại có ích?" (volume cục bộ phải nằm cùng node với Pod).</li><li><em>Lỗi hay gặp:</em> xoá PVC rồi tạo lại nhiều lần mà không đọc sự kiện.</li></ul>
<p><strong>Câu 3 (1–2 năm): "Làm sao em chứng minh một ServiceAccount chỉ-đọc thật sự chỉ-đọc?"</strong></p>
<ul><li><em>Đáp án mẫu:</em> "<code>kubectl auth can-i</code> với <code>--as=system:serviceaccount:&lt;ns&gt;:&lt;tên&gt;</code> cho từng động từ: list pods phải yes, delete pods và list secrets phải no. Vì nó hỏi bộ phân quyền thật cho danh tính đó nên tính cả các binding khác đang áp lên danh tính ấy, không chỉ Role em vừa viết."</li><li><em>Đào sâu:</em> "Nếu một ClusterRoleBinding khác cũng gán quyền cho nhóm ServiceAccount thì sao?" (can-i sẽ lộ ra quyền thừa).</li><li><em>Lỗi hay gặp:</em> chỉ đọc lại YAML của Role rồi kết luận, bỏ qua các binding khác.</li></ul>
<p><strong>Câu 4 (3+ năm): "Thiết kế một đợt diễn tập vận hành cho đội 5 người, cụm tự host."</strong></p>
<ul><li><em>Đáp án mẫu:</em> "Cụm thử dựng lại được từ Git; kịch bản lấy từ postmortem thật của chính đội; có người bấm giờ từ lúc phát hiện tới lúc khôi phục; bộ kiểm chấm trạng thái cuối; sau buổi cập nhật runbook và đưa việc sửa vào backlog. Không diễn tập trên production nếu chưa có đường lùi."</li><li><em>Đào sâu:</em> "Đo cái gì để biết đội tiến bộ?" (thời gian khôi phục qua các lần, số bước runbook sai).</li><li><em>Lỗi hay gặp:</em> diễn tập một lần rồi cất biên bản; hoặc diễn tập mà không ai ghi lại điều ngoài kế hoạch đã xảy ra.</li></ul>

<h3>15. 🚀 Thử thách thêm</h3>
<ul><li>Viết phép K16 cho bộ chấm: mọi Pod trong bài làm phải khai <code>requests</code>; chứng minh nó bắt được một lỗi bạn cố ý gây ra.</li><li>Viết một tác vụ thứ mười của riêng bạn (ví dụ drain một node có PodDisruptionBudget) kèm phép chấm; kiểm bằng bản đúng và bản hỏng.</li><li>Đổi trần "2× giờ gợi ý" của 02 thành một tham số dòng lệnh và so hai phiên của bạn ở hai mức trần.</li></ul>

<h3>🛠 Mốc dự án 12 — hồ sơ sẵn sàng thi và phỏng vấn của cụm LabFlow: hai phiên thi thử có giờ, bài làm qua bộ chấm, bốn bằng chứng trên cụm, bốn câu trả lời dẫn số liệu của chính bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–11). Mốc 11 chứng minh bạn <em>mở rộng được cụm mà không làm nó dễ vỡ</em>; mốc 12 chứng minh bạn <em>làm được và nói được</em>: làm dưới đồng hồ, có bằng chứng kiểm lại được, và kể lại bốn câu kinh điển bằng số liệu từ cụm của chính bạn. Để bộ chấm dùng chung, mọi đề tài giữ namespace <code>lab-12</code> và tên đối tượng như trong <code>tot/</code>; đề tài của bạn quyết định <em>phần giải thích</em> trong README.</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc12/</code> trong Git gồm: <code>bai-lam/</code> (bài làm của PHIÊN CUỐI, mỗi tác vụ một tệp như <code>de-thi-thu.yaml</code> quy định), <code>nhat-ky-gio-1.yaml</code> và <code>nhat-ky-gio-2.yaml</code> (số do BẠN đo), <code>tra-loi/q1.md</code> … <code>q4.md</code>, <code>docs/c1.txt</code> … <code>docs/c4.txt</code>, <code>ho-so-moc12.yaml</code> và <code>README.md</code>.</li><li>Hai phiên thi thử CÓ GIỜ trên cụm của bạn (kind cho T1–T5, ba máy ảo cho T6–T9 nếu có). Phiên 2 phải tốt hơn phiên 1 hoặc đạt đủ 100 điểm; phiên cuối không vượt 120 phút và mọi tác vụ xong.</li><li><code>01-cham-bai-lam.mjs</code> trên thư mục bài làm của phiên cuối in 0 phép ✗ (bạn được thêm phép của riêng mình, miễn README giải thích).</li><li>Bốn bằng chứng C1–C4 đo trên cụm của bạn, mỗi cái ghi LỆNH đã gõ vào <code>docs/cN.txt</code>.</li><li>Bốn câu trả lời <code>tra-loi/q1.md</code>–<code>q4.md</code> (đường đi của <code>kubectl apply</code>; etcd mất quorum; nâng cấp không gián đoạn; node NotReady lúc 2 giờ sáng), mỗi câu ≥ 400 ký tự, dùng đủ từ khoá chính và DẪN BẰNG CHỨNG dạng <code>docs/moc4/…</code> trỏ vào sản phẩm của chính các mốc 1–11 của bạn. Bài làm mẫu của bài (<code>tra-loi-mau/</code>) chỉ là dạng tệp; câu trả lời của bạn phải bám cụm của bạn.</li><li><code>node 05-cham-moc12.mjs ho-so-moc12.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — mục nào không làm được thì ghi lý do trong README thay vì điền cho đẹp. Repo có tag <code>moc-12</code> (chốt đúng thứ đã chấm — nhớ sự cố 23/09/2026: script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, 26 commit chưa deploy lọt lên GitHub).</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Làm phiên thứ ba với đề do một người bạn trong nhóm soạn (đổi tên đối tượng và số liệu) để chắc bạn không chỉ thuộc đề mẫu.</li><li>Đọc lại nhật ký giờ của ba phiên và viết 5 dòng "điều tôi đã đổi giữa các phiên và vì sao".</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Biến 3 tác vụ của đề thành "bài kiểm 30 phút" cho cả nhóm năm người trước buổi bảo vệ, và ghi ai làm tác vụ nào, mất bao lâu</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Thêm một phép chấm riêng (ví dụ mọi thay đổi RBAC phải có comment ticket) và mô tả quy trình change request mà bài làm của bạn đi qua trước khi áp</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Thay T4 bằng cặp chính sách của hai đội thật trong cụm bạn; ghi cách bạn kiểm CNI của mình có thực thi chặn không</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Dùng đúng node và taint bạn đã dựng ở mốc 7 cho T5 thay vì <code>gpu-1</code> của bài, và cập nhật <code>the-gioi.yaml</code> cho khớp</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: tác vụ nào trong chín tác vụ gần nhất với việc thật của đề tài, tác vụ nào bạn muốn thêm, và bạn đo gì để biết mình đã nhanh hơn</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bộ chấm 01 trên bài làm của phiên cuối in 0 phép ✗; hai nhật ký giờ do bạn ghi, phiên 2 tốt hơn phiên 1 (hoặc đủ 100 điểm) và ≤ 120 phút.</li><li>C1–C4 đều có lệnh và kết quả; phần dọn dẹp đã chạy.</li><li><code>05-cham-moc12.mjs</code> in <code>Điểm: 10/10</code>; README ghi lệnh cho từng trường; repo có tag <code>moc-12</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-12</code></li><li>tệp <code>ho-so-moc12.yaml</code> và dòng cuối của output <code>05-cham-moc12.mjs</code></li></ul>
<p>Mẫu hồ sơ: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền; đường dẫn là đường dẫn của kho bài — ở repo của bạn đổi thành <code>bai-lam/…</code>, <code>nhat-ky-gio-1.yaml</code>…</p>
<pre><code class="language-yaml">deTai: c                    # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
phien:                      # ít nhất 2 phiên thi thử CÓ GIỜ; phiên cuối phải tốt hơn phiên đầu
  - { so: 1, nhatKy: nhat-ky-gio-mau.yaml }
  - { so: 2, nhatKy: nhat-ky-gio-mau-2.yaml }
baiLam: bai-lam/tot         # thư mục bài làm của PHIÊN CUỐI; phải qua bộ chấm 01 với 0 phép ✗
cum:                        # bốn bằng chứng đo trên cụm kind của bạn: mã, lệnh đã gõ, kết quả đạt hay không
  - { ma: C1, lenh: "kubectl config current-context ; kubectl --context kind-labflow get nodes", ketQua: true }
  - { ma: C2, lenh: "kubectl apply -f bai-lam/tot/t2-rbac.yaml ; kubectl auth can-i delete pods -n lab-12 --as=system:serviceaccount:lab-12:ci-bot", ketQua: true }
  - { ma: C3, lenh: "kubectl taint nodes labflow-worker gpu=true:NoSchedule ; kubectl apply -f bai-lam/tot/t5-pod-gpu.yaml ; kubectl get pod train -n lab-12 -o wide", ketQua: true }
  - { ma: C4, lenh: "kubectl apply -f bai-lam/tot/t4-netpol.yaml ; kubectl get networkpolicy -n lab-12", ketQua: true }
phongVan:                   # bốn câu kinh điển của bài 12.3, trả lời BẰNG chứng cứ từ cụm của bạn
  - { cau: Q1, tep: tra-loi-mau/q1.md }
  - { cau: Q2, tep: tra-loi-mau/q2.md }
  - { cau: Q3, tep: tra-loi-mau/q3.md }
  - { cau: Q4, tep: tra-loi-mau/q4.md }
readme: { co: true, tag: moc-12 }</code></pre>
<p>Chấm hồ sơ MẪU (<code>05-cham-moc12.mjs ho-so-moc12-mau.yaml</code>) và một hồ sơ MẪU THIẾU (<code>ho-so-moc12-thieu.yaml</code>: một phiên, bài làm còn lỗi, thiếu bằng chứng, thiếu câu trả lời) — để bạn thấy bộ chấm phạt cái gì:</p>
<div class="out">✓   2/2  P1 ≥ 2 phiên thi thử có giờ, phiên cuối tốt hơn phiên đầu
✓   1/1  P2 phiên cuối ≤ 120 phút và mọi tác vụ xong
✓   2/2  P3 thư mục bài làm của phiên cuối qua bộ chấm 01 với 0 phép ✗
✓   2/2  P4 bốn bằng chứng C1–C4 đo trên cụm, mỗi cái có lệnh và kết quả đạt
✓   2/2  P5 bốn câu trả lời phỏng vấn đủ dài, đủ từ khoá và dẫn bằng chứng từ cụm của bạn
✓   1/1  P6 đề tài hợp lệ, có README, repo có tag moc-12
Điểm: 10/10</div>
<div class="out">✗   0/2  P1 ≥ 2 phiên thi thử có giờ, phiên cuối tốt hơn phiên đầu
        có 1 phiên (cần ≥ 2)
✗   0/1  P2 phiên cuối ≤ 120 phút và mọi tác vụ xong
        phiên cuối dùng 125 phút &gt; 120
        phiên cuối còn tác vụ chưa xong: T6, T8, T9
✗   0/2  P3 thư mục bài làm của phiên cuối qua bộ chấm 01 với 0 phép ✗
…
✗ 0.5/2  P4 bốn bằng chứng C1–C4 đo trên cụm, mỗi cái có lệnh và kết quả đạt
        C2: chưa ghi lệnh đã gõ
        thiếu C3
        thiếu C4
✗ 0.5/2  P5 bốn câu trả lời phỏng vấn đủ dài, đủ từ khoá và dẫn bằng chứng từ cụm của bạn
        Q2: không thấy tệp tra-loi-mau/khong-co.md
        Q3: chưa khai báo
        Q4: chưa khai báo
✗   0/1  P6 đề tài hợp lệ, có README, repo có tag moc-12
        deTai "f" không thuộc a–e
        tag "" ≠ moc-12
Điểm: 1/10</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết câu trả lời cho qua để bộ chấm xanh.</strong> Bộ chấm 05 chỉ đếm độ dài, từ khoá và đường dẫn bằng chứng (12.3 đã nói: so từ khoá rất thô); bạn có thể nhồi từ khoá để được điểm mà không hiểu gì. Người phỏng vấn thật sẽ hỏi tiếp "vì sao" — và khi đó chỉ số liệu bạn đã tự đo mới cứu bạn. Đừng chép <code>tra-loi-mau/</code>; viết lại bằng chứng cứ của cụm bạn.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Mười lăm lỗi của <code>hong/</code>:</strong> đã liệt kê ở mục 4 (output của <code>00-sinh-hong.mjs</code>). Cách sửa: trả đúng dòng đầu <code># ngữ cảnh: ssh cp1</code> cho T9 (K1; <code>kubectl</code> chỉ chạy ở cp1, <code>ssh w2</code> là chặng giữa của tệp); ảnh <code>nginx:1.27</code> (K2); thêm <code>memory: 128Mi</code> (K3); bỏ verb <code>delete</code> (K4); đặt <code>namespace: lab-12</code> cho subject (K5); <code>reclaimPolicy: Retain</code> (K6); <code>storage: 1Gi</code> (K7); <code>podSelector: {}</code> cho chính sách chặn mặc định (K8); cổng 8080 (K9); thêm toleration cho <code>gpu=true:NoSchedule</code> (K10); đổi <code>scheduler.cnf</code> thành <code>scheduler.conf</code> (K11) và tên volume <code>kubeconfig</code> (K12); đưa <code>snapshot_etcd</code> lên đầu và thêm bước <code>nang_kubeadm</code> (đổi repo minor mới, <code>apt-mark unhold</code>/<code>hold</code>) trước mỗi <code>kubeadm upgrade</code> (K13); thêm lại cờ <code>--cert</code> (K14); thêm <code>journalctl -u kubelet</code> trước lệnh sửa (K15).</p>
<p><strong>Tác vụ mục 9:</strong> các lệnh trong khối đã là lời giải. Điểm mấu chốt: lý do nằm ở <code>FailedCreate</code> của ReplicaSet, không nằm ở lệnh <code>scale</code>; sửa bằng <code>patch</code> (hoặc <code>kubectl edit quota</code>) thay vì xoá quota.</p>
<p><strong>Tự đánh giá mục 14:</strong> nếu bạn nói trôi chảy được Câu 1 và Câu 3 mà dẫn được ít nhất hai con số/tệp của chính cụm bạn thì bạn đã sẵn sàng cho vòng phỏng vấn intern.</p>

<h3>16. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li>Chương 13 bắt đầu dự án cuối khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1 Dựng cụm</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2 Vận hành</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 Diễn tập sự cố</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4 Bàn giao</a> — mọi thứ bạn luyện hôm nay là dữ liệu đầu vào.</li><li>Quy trình gỡ lỗi chung: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1</a>; viết biên bản sau diễn tập: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Postmortem nhỏ (11.3)</a>.</li><li>Đọc log của kubelet khi chẩn đoán T9: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux &amp; Bash 10.3 — journalctl</a>.</li><li>Quiz chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-6-quiz">12.6 Kiểm tra chương 12</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-cham-bai-lam.mjs</code> trên <code>bai-lam/hong</code> và ghi ra giấy mã phép, tệp, dòng cần sửa cho từng lỗi TRƯỚC khi mở đáp án.</li><li>Sửa một bản chép của <code>hong/</code> cho tới khi bộ chấm báo 0 phép ✗ (chạy bằng <code>node chay/cka-12-5-lab/01-cham-bai-lam.mjs &lt;thư mục của bạn&gt;</code>).</li><li>Tự ghi nhật ký giờ cho 3 tác vụ đầu (T1–T3) làm trên kind, chạy <code>02-nhat-ky-gio.mjs &lt;tệp của bạn&gt;</code>.</li><li>Làm tác vụ quota ở mục 9 và chụp dòng sự kiện <code>FailedCreate</code>.</li></ol><p><strong>Đạt khi:</strong> bộ chấm 01 trên thư mục đã sửa in <code>0 phép ✗ / 15</code> và bạn có một tệp nhật ký giờ do chính bạn ghi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">context (ngữ cảnh kubectl)</span><span class="v">cặp "cụm + người dùng" mà kubectl đang trỏ tới; nhầm context là chạy lệnh vào sai cụm.</span></div>
<div class="kv"><span class="k">dry-run client (chạy thử phía máy khách)</span><span class="v">kubectl dựng đối tượng và in ra mà không gửi lên cụm; dùng để sinh khung YAML.</span></div>
<div class="kv"><span class="k">taint / toleration (vết ố / dung thứ)</span><span class="v">taint đánh dấu node "dành riêng"; toleration là giấy phép của Pod để vào node có taint đó.</span></div>
<div class="kv"><span class="k">WaitForFirstConsumer (chờ người dùng đầu tiên)</span><span class="v">chế độ StorageClass hoãn gắn volume tới khi có Pod dùng PVC; PVC Pending lúc đó là bình thường.</span></div>
<div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">luật cho phép/chặn lưu lượng giữa Pod; <code>podSelector: {}</code> chọn mọi Pod trong namespace.</span></div>
<div class="kv"><span class="k">runbook (sổ tay thao tác)</span><span class="v">tài liệu từng bước để xử lý một tình huống vận hành, đã được diễn tập.</span></div>
<div class="kv"><span class="k">nhật ký giờ (time log)</span><span class="v">bản ghi số phút dùng cho từng tác vụ để biết giờ cháy vào đâu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Một buổi nghiệm thu tốt gồm bốn tầng: chấm tĩnh, mô phỏng, cụm thật và đồng hồ — tầng nào cũng thiếu một thứ mà tầng khác bù được.</li><li>Nhầm ngữ cảnh là lỗi con người đắt nhất: lệnh đúng chạy vào sai chỗ vẫn là 0 điểm (và với cuongthai.com từng là rác trên bucket production).</li><li>Sinh khung bằng <code>--dry-run=client -o yaml</code> khi lệnh chạy được; chỗ lệnh không sinh nổi (requests, tolerations, Role trên máy không có cụm) thì sửa hoặc viết tay.</li><li>Lỗi quota hiện ở sự kiện của ReplicaSet chứ không ở lệnh <code>scale</code>; PVC Pending với <code>WaitForFirstConsumer</code> là bình thường.</li><li>Nhật ký giờ của chính bạn đáng tin hơn mọi lời khuyên chung chung về chia giờ.</li><li>Mốc 12 gom hai phiên thi thử, bài làm qua bộ chấm, bốn bằng chứng và bốn câu trả lời bằng số liệu cụm của bạn.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Thứ tự nâng cấp chính thức mà phép K13 dựa vào: control plane trước, rồi từng worker.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Quy tắc lập lịch mà mô phỏng K10 giữ lại, kèm các effect NoSchedule, PreferNoSchedule, NoExecute.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Tài liệu cho tác vụ mục 9: quota giới hạn số Pod và tài nguyên trong một namespace.</span></span></a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener"><span class="lc-ico">🗄️</span><span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Cách khôi phục từ snapshot cho T8; kiểm thêm trang bản v3.6 nếu cụm của bạn dùng etcd mới.</span></span></a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">CNCF curriculum</span><span class="lc-sub">Đề cương CKA chính thức, để đối chiếu tỉ trọng năm mảng của đề thi thử.</span></span></a>
</div>
`,
    },
    {
      title: "12.6 — Chapter 12 quiz (8 questions)|||12.6 — Kiểm tra Chương 12 (8 câu)",
      slug: "cka-12-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 12: phiên bản lab so với đề, context và dry-run, mã 403, quorum khi chia mạng, drain bị PDB giữ, NotReady lúc 2 giờ sáng và hạn chứng chỉ CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.6 · Quiz</span>
<h2>Check what stuck: eight questions on the exam, the habits and the interview answers</h2>
<p class="lead">Eight scenario questions that follow chapter 12 in order: the curriculum and the version of the lab (12.1, question 1), exam technique (12.2, questions 2 and 3), the four classic interview questions (12.3, questions 4 to 7) and the life of a certificate (12.4, question 8). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 2 (a command that runs happily on the wrong cluster, so nothing warns you) and question 7 (rebooting node after node before you know the cause). The eight questions need no cluster; only the practice at the bottom uses the machines you built in chapter 0. The lab of lesson 12.5 is practised, not asked.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can compare the version of my lab with the version of the exam and say whether the gap is a skew-policy problem or a "read what changed" problem.</li>
<li>In the exam I ssh to the host the task names and exit when the task is done; when one kubeconfig holds several clusters I switch context and confirm it with current-context, because kubectl runs on the current context and the wrong cluster ruins the work.</li>
<li>I know that --dry-run=client builds the object on my machine and creates nothing, and that the exam routine is generate, edit, apply.</li>
<li>I can walk a request through the gates (authentication, authorization, mutating admission, schema, validating admission, etcd) and name the code each failure returns: 401, 403, 422.</li>
<li>I can compute a quorum, say which side of a split cluster can still write, and say why a restore is not the answer while a majority is alive.</li>
<li>I can explain a hung drain with a PodDisruptionBudget, answer "NotReady at 2 a.m." by scope first, and tell the 2-year life of an exam certificate from the 1-year life of a cluster certificate.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it ran, so it was right".</strong> Four of the eight questions hide the same mistake: a command that succeeds quietly and is believed. The quota that lands on the wrong cluster (question 2). The dry run that prints YAML and creates nothing (question 3). The drain that waits because a budget says no (question 6). The certificate whose life is read as one year because the cluster ones are one year (question 8). The habit of the whole chapter: after every command, read where it ran and what it changed, instead of trusting the silence.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">12.1</span><span class="lz-t">Curriculum</span><span class="lz-d">Five domains with their weights, the Kubernetes version the exam is based on, and a lab that must stay close to it.</span></div>
<div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">Technique</span><span class="lz-d">Generate YAML with dry-run, edit minimally, be on the right host and context in every task, move on from a hard task and come back.</span></div>
<div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Interview</span><span class="lz-d">The path of kubectl apply, etcd quorum, an upgrade without downtime, and a NotReady node at 2 a.m.</span></div>
<div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">Certificates</span><span class="lz-d">CKAD, CKA and CKS, the CKA that CKS requires, the 2-year life of each, and a CV that carries evidence.</span></div>
<div class="lz-step"><span class="lz-k">12.5</span><span class="lz-t">Lab</span><span class="lz-d">A timed practice exam for the LabFlow cluster, your own time log, and four pieces of evidence from your cluster.</span></div>
</div>
<h3>Checking the answers with a program</h3>
<p>The facts behind the answers were checked by a program in this lesson (<code>chay/cka-12-6-quiz/01-kiem-dap-an.mjs</code>), so the explanations do not rest on memory. Three kinds of line appear in its output and you must not mix them up. The kubectl lines are real: kubectl v1.34.1 as a client with an empty kubeconfig, no cluster at all. Every other line starts from a block headed "MÔ PHỎNG" in the program: it applies one documented rule (the skew policy, the order of the gates, the majority rule, the PDB arithmetic, the certificate life) and ignores everything else, so it is not the output of a cluster. Dates and versions of the lab are numbers made up for the exercise. Below is an excerpt; the full text is in the file <code>01-kiem-dap-an.txt</code>.</p>
<div class="out">$ kubectl create deployment web --image=nginx:1.27 --replicas=2 --dry-run=client -o yaml
đọc lại bằng js-yaml: apps/v1 Deployment/web replicas=2 image=nginx:1.27
kubectl get deployment web: KHÔNG có đối tượng nào được tạo (không có cụm để tạo) — mã thoát 1
…
câu 4: khach create deployments → 403 Forbidden (cửa 2: phân quyền)
câu 4: ghost create deployments → 401 Unauthorized (cửa 1: xác thực)
câu 5: cụm 5 thành viên, chia mạng, phía 3 thành viên: COMMIT được (3/5, quorum 3)
câu 5: cụm 5 thành viên, chia mạng, phía 2 thành viên: KHÔNG commit (2/5, quorum 3)
câu 6: web 2 replica khoẻ, PDB minAvailable=2 → cho phép đuổi 0 pod → drain TREO
câu 6: web 3 replica khoẻ, PDB minAvailable=2 → cho phép đuổi 1 pod → drain đi tiếp được
câu 7: 2/2 worker NotReady → tất cả node → nguyên nhân CHUNG (mạng/CNI, đồng hồ, đường tới apiserver): bắt đầu từ thay đổi gần nhất
câu 8: đỗ CKA ngày 2027-03-15 (sau 01/04/2024) → hết hạn 2029-03-15 (hiệu lực 2 năm kể từ ngày đỗ)
câu 8: thi lại và đỗ ngày 2029-02-10 (trước hạn) → hiệu lực mới đến 2031-02-10</div>
<p>Read it twice, by kind of line. The REAL lines are the three under <code>$ kubectl</code>: the proof behind question 3 (YAML exists, no object exists). Every line starting with <code>câu N:</code> is SIMULATED: question 4 is the order of the gates (an unknown identity stops at 401, a known one without permission at 403), questions 5 and 6 the majority rule and the budget arithmetic, question 7 the rule of this course (every worker down means a common cause, start from the latest change), and question 8 the date arithmetic, including the retake line, on a date that is not yours. Question 1 sits in the full file; the <code>…</code> marks what the excerpt skips.</p>
<h3>With cuongthai.com: a wrong target is the same mistake without a cluster</h3>
<p>cuongthai.com has no cluster and no context to switch, but question 2 has an exact twin there. On 10/10/2026 test and dev code ran on a personal machine with the real R2 keys, so test rubbish sat in the production bucket (98 files cleaned by hand) and an automated run sent real report emails and caused dozens of bounces to made-up addresses. The command was valid, it ran, it just ran against the wrong target. The fix was a sandbox for storage and email whenever the environment is not production. In a cluster the same defence is the habit of question 2 plus separate credentials per cluster. For one VPS, one Compose file and one script, a sandbox switch in the script is enough; a team with two or more clusters is the day you add the context check to your routine and to your shell prompt.</p>
<h3>What the interviewer will ask</h3>
<ul>
<li>Intern level: "You ran a create command and nothing appeared. What do you check first?" (question 3) Whether it was a client dry run, and which context it ran on. Follow-up: how do you make it real? Redirect to a file, edit, apply. Common wrong answer: blame the cluster.</li>
<li>1–2 years: "Two of your three etcd members are down. Can the cluster write?" (question 5) No: 1 of 3 is below the quorum of 2; if the disks are intact, bringing the machines back restores the quorum with no restore. Common wrong answer: restore a snapshot at once.</li>
<li>3+ years: "The drain of a worker hangs during an upgrade. How do you decide what to do?" (question 6) Read the budget before touching the node: allowed disruptions is healthy minus minAvailable; add capacity or loosen the budget on purpose. Common wrong answer: skip the drain.</li>
<li>3+ years: "Both workers go NotReady at 2 a.m. What do you do first?" (question 7) Read the scope first: 2 of 2 is every node, so suspect a common cause (network or CNI, clock, the path to the apiserver) and look for the latest change. Then read <code>journalctl -u kubelet</code> on ONE node. Do not reboot machines in bulk. Common wrong answer: reboot them one by one before knowing the cause.</li>
</ul>
<h3>At the company</h3>
<ul>
<li>Put the context name in the shell prompt and keep one kubeconfig per cluster, so the wrong target is visible before the command, not after.</li>
<li>Write the upgrade plan as a checklist with a snapshot first, then the control plane, then one worker at a time, and review the budgets of the applications before the night of the change.</li>
<li>Keep a list of the expiry dates that matter, both the cluster certificates and your own team's exam certificates, with a reminder 30 days before.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons and write down the questions you got wrong.</li>
<li>For each wrong question, open the lesson named in its explanation (12.1 to 12.4) and run the program of that lesson again.</li>
<li>Run the program of this lesson with <code>node chay/cka-12-6-quiz/01-kiem-dap-an.mjs</code>, change the lab version and the pass date in it, and predict each line before you read it.</li>
<li>Write three lines about cuongthai.com as described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 2, 5 and 7 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Context (a named bundle of cluster, user and namespace)</span><span class="v">The entry of the kubeconfig that kubectl uses for every command until you switch it.</span></div>
<div class="kv"><span class="k">Dry run (a trial that creates nothing)</span><span class="v">With --dry-run=client the object is built and printed on your machine only.</span></div>
<div class="kv"><span class="k">Authorization (the permission check)</span><span class="v">The gate after authentication; failing it returns 403 Forbidden.</span></div>
<div class="kv"><span class="k">Quorum (the majority needed to commit)</span><span class="v">floor(n/2)+1 members of an etcd cluster; without it nothing is written.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (the limit on voluntary evictions)</span><span class="v">With minAvailable it allows evictions only while healthy pods stay above the number.</span></div>
<div class="kv"><span class="k">Drain (move the workload off a node)</span><span class="v">Cordons the node and evicts its pods, respecting budgets, before maintenance.</span></div>
<div class="kv"><span class="k">Version skew (allowed version gap between components)</span><span class="v">For example kubectl may differ from the apiserver by one minor version.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Compare the version of your lab with the version of the exam before you practise on it.</li>
<li>Every kubectl command runs on the current context: switch and confirm it in every task.</li>
<li>A client dry run creates nothing; generate, edit, then apply.</li>
<li>401 means the identity is unknown, 403 means it is known but not allowed, and RBAC is the fix for the second.</li>
<li>A majority can always write and two sides of a split can never both write; restore only when the quorum and the data are both lost.</li>
<li>A hung drain is a budget saying no; read the scope of a NotReady before you reboot anything; an exam certificate lives 2 years, not 1.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The official page behind question 1: how far kubectl, kubelet and the control plane may differ.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official exam page: format, duration and the curriculum version behind questions 1 and 8.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cluster administration · 12.3 Interview questions</span><span class="lc-sub">The path of kubectl apply, quorum, the upgrade plan and NotReady, behind questions 4 to 7.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cluster administration · 12.2 Exam technique</span><span class="lc-sub">Context, dry run and minimal edits, behind questions 2 and 3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về kỳ thi, thói quen và câu trả lời phỏng vấn</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 12: đề cương và phiên bản của lab (12.1, câu 1), kỹ thuật thi (12.2, câu 2 và 3), bốn câu phỏng vấn kinh điển (12.3, câu 4 đến 7) và vòng đời một chứng chỉ (12.4, câu 8). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 2 (một lệnh chạy vui vẻ trên nhầm cụm nên không có gì cảnh báo) và câu 7 (reboot hết node này tới node khác khi chưa biết nguyên nhân). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối dùng máy bạn đã dựng ở chương 0. Lab của bài 12.5 được luyện chứ không bị hỏi.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi so được phiên bản lab của mình với phiên bản đề thi và nói được khoảng cách đó là vấn đề chính sách lệch phiên bản hay là vấn đề "đọc xem đã đổi gì".</li>
<li>Khi thi, tôi ssh vào đúng host đề nêu rồi exit khi xong tác vụ; khi một kubeconfig có nhiều cụm, tôi đổi context và xác nhận bằng current-context, vì kubectl chạy trên context hiện tại và nhầm cụm là hỏng việc.</li>
<li>Tôi biết --dry-run=client dựng đối tượng trên máy tôi và không tạo gì cả, và thói quen khi thi là sinh, sửa, áp.</li>
<li>Tôi dẫn được một request đi qua các cửa (xác thực, phân quyền, admission sửa, schema, admission kiểm, etcd) và nói được mã mỗi chỗ rớt trả về: 401, 403, 422.</li>
<li>Tôi tính được quorum, nói được phía nào của cụm bị chia còn ghi được, và vì sao khôi phục không phải đáp án khi một đa số còn sống.</li>
<li>Tôi giải thích được drain bị treo vì PodDisruptionBudget, trả lời "NotReady lúc 2 giờ sáng" theo phạm vi trước, và phân biệt hạn 2 năm của chứng chỉ thi với hạn 1 năm của chứng chỉ trong cụm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy được nghĩa là đúng".</strong> Bốn trong tám câu giấu cùng một sai lầm: một lệnh thành công lặng lẽ và bị tin. Quota rơi vào nhầm cụm (câu 2). Lần chạy thử in YAML mà không tạo gì (câu 3). Lệnh drain chờ vì một ngân sách nói không (câu 6). Chứng chỉ bị đọc thành một năm vì chứng chỉ của cụm là một năm (câu 8). Thói quen của cả chương: sau mỗi lệnh, đọc xem nó chạy ở đâu và đã đổi gì, thay vì tin sự im lặng.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">12.1</span><span class="lz-t">Đề cương</span><span class="lz-d">Năm mảng kèm tỉ trọng, phiên bản Kubernetes mà đề dựa vào, và một lab phải bám sát phiên bản đó.</span></div>
<div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">Kỹ thuật</span><span class="lz-d">Sinh YAML bằng dry-run, sửa tối thiểu, ở đúng host và đúng context ở mọi tác vụ, bỏ câu khó để quay lại sau.</span></div>
<div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Phỏng vấn</span><span class="lz-d">Đường đi của kubectl apply, quorum etcd, nâng cấp không gián đoạn, và node NotReady lúc 2 giờ sáng.</span></div>
<div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">Chứng chỉ</span><span class="lz-d">CKAD, CKA và CKS, CKA mà CKS đòi trước, hạn 2 năm của mỗi cái, và một bản CV có bằng chứng đi kèm.</span></div>
<div class="lz-step"><span class="lz-k">12.5</span><span class="lz-t">Lab</span><span class="lz-d">Một phòng thi thử có giờ cho cụm LabFlow, nhật ký giờ của chính bạn và bốn bằng chứng lấy từ cụm của bạn.</span></div>
</div>
<h3>Kiểm đáp án bằng chương trình</h3>
<p>Các dữ kiện đứng sau đáp án đã được một chương trình kiểm trong bài này (<code>chay/cka-12-6-quiz/01-kiem-dap-an.mjs</code>), nên lời giải thích không dựa vào trí nhớ. Output có ba loại dòng và bạn không được lẫn chúng. Các dòng kubectl là THẬT: kubectl v1.34.1 chạy như client với kubeconfig rỗng, không có cụm nào. Mọi dòng còn lại xuất phát từ một khối đề "MÔ PHỎNG" trong chương trình: nó áp MỘT quy tắc có trong tài liệu (chính sách lệch phiên bản, thứ tự các cửa, quy tắc đa số, phép tính PDB, vòng đời chứng chỉ) và bỏ qua mọi thứ khác, nên đó không phải output của một cụm. Ngày tháng và phiên bản lab là số tự đặt cho bài tập. Dưới đây là một đoạn trích; toàn văn nằm trong tệp <code>01-kiem-dap-an.txt</code>.</p>
<div class="out">$ kubectl create deployment web --image=nginx:1.27 --replicas=2 --dry-run=client -o yaml
đọc lại bằng js-yaml: apps/v1 Deployment/web replicas=2 image=nginx:1.27
kubectl get deployment web: KHÔNG có đối tượng nào được tạo (không có cụm để tạo) — mã thoát 1
…
câu 4: khach create deployments → 403 Forbidden (cửa 2: phân quyền)
câu 4: ghost create deployments → 401 Unauthorized (cửa 1: xác thực)
câu 5: cụm 5 thành viên, chia mạng, phía 3 thành viên: COMMIT được (3/5, quorum 3)
câu 5: cụm 5 thành viên, chia mạng, phía 2 thành viên: KHÔNG commit (2/5, quorum 3)
câu 6: web 2 replica khoẻ, PDB minAvailable=2 → cho phép đuổi 0 pod → drain TREO
câu 6: web 3 replica khoẻ, PDB minAvailable=2 → cho phép đuổi 1 pod → drain đi tiếp được
câu 7: 2/2 worker NotReady → tất cả node → nguyên nhân CHUNG (mạng/CNI, đồng hồ, đường tới apiserver): bắt đầu từ thay đổi gần nhất
câu 8: đỗ CKA ngày 2027-03-15 (sau 01/04/2024) → hết hạn 2029-03-15 (hiệu lực 2 năm kể từ ngày đỗ)
câu 8: thi lại và đỗ ngày 2029-02-10 (trước hạn) → hiệu lực mới đến 2031-02-10</div>
<p>Đọc hai lần, theo loại dòng. Các dòng THẬT là ba dòng dưới <code>$ kubectl</code>: bằng chứng của câu 3 (YAML có, đối tượng không có). Mọi dòng bắt đầu bằng <code>câu N:</code> là MÔ PHỎNG: câu 4 là thứ tự các cửa (danh tính lạ dừng ở 401, danh tính quen mà thiếu quyền dừng ở 403), câu 5 và 6 là quy tắc đa số và phép tính ngân sách, câu 7 là quy tắc tay nghề của khoá (cả hai worker cùng sập nghĩa là nguyên nhân chung, bắt đầu từ thay đổi gần nhất), câu 8 là phép tính ngày, gồm cả dòng thi lại, trên một ngày không phải của bạn. Câu 1 nằm trong tệp đầy đủ; dấu <code>…</code> là chỗ đoạn trích bỏ qua.</p>
<h3>Với cuongthai.com: nhầm đích là cùng một lỗi, chỉ không có cụm</h3>
<p>cuongthai.com không có cụm và không có context để đổi, nhưng câu 2 có một bản sinh đôi y hệt ở đó. Ngày 10/10/2026, mã test và dev chạy ở máy cá nhân với khoá R2 thật, nên rác test nằm trên bucket production (phải dọn tay 98 tệp) và một lượt chạy tự động gửi email báo cáo THẬT ra ngoài, gây hàng chục thư bị trả về tới địa chỉ giả. Lệnh hợp lệ, nó chạy, chỉ là chạy vào nhầm đích. Cách sửa là một hộp cát cho lưu trữ và email mỗi khi môi trường không phải production. Trong cụm, cách phòng tương đương là thói quen của câu 2 cộng với thông tin đăng nhập riêng cho từng cụm. Với một VPS, một tệp Compose và một script, một công tắc hộp cát trong script là đủ; một đội có từ hai cụm trở lên là ngày bạn đưa phép kiểm context vào thói quen và vào dấu nhắc của shell.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>Cấp intern: "Bạn chạy lệnh create mà không thấy gì xuất hiện. Kiểm gì đầu tiên?" (câu 3) Xem nó có phải dry run phía client không, và nó chạy trên context nào. Câu đào sâu: làm sao cho nó thành thật? Chuyển hướng ra tệp, sửa, rồi apply. Lỗi trả lời hay gặp: đổ lỗi cho cụm.</li>
<li>Cấp 1–2 năm: "Hai trong ba thành viên etcd đã chết. Cụm còn ghi được không?" (câu 5) Không: 1 trên 3 thấp hơn quorum là 2; nếu ổ đĩa còn nguyên thì bật lại máy là quorum quay lại, không cần khôi phục. Lỗi trả lời hay gặp: khôi phục snapshot ngay.</li>
<li>Cấp 3+ năm: "Drain một worker bị treo giữa lúc nâng cấp. Bạn quyết định làm gì?" (câu 6) Đọc ngân sách trước khi động vào node: số lần đuổi cho phép bằng số pod khoẻ trừ minAvailable; thêm năng lực hoặc nới ngân sách có chủ đích. Lỗi trả lời hay gặp: bỏ qua drain.</li>
<li>Cấp 3+ năm: "Cả hai worker NotReady lúc 2 giờ sáng, bạn làm gì đầu tiên?" (câu 7) Đọc phạm vi trước: 2 trên 2 là mọi node, nên nghi một nguyên nhân chung (mạng hoặc CNI, đồng hồ, đường tới apiserver) và tìm thay đổi gần nhất. Rồi đọc <code>journalctl -u kubelet</code> trên MỘT node. Không reboot hàng loạt. Lỗi trả lời hay gặp: reboot từng máy khi chưa biết nguyên nhân.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đặt tên context vào dấu nhắc của shell và giữ một kubeconfig riêng cho mỗi cụm, để nhầm đích hiện ra TRƯỚC khi chạy lệnh chứ không phải sau.</li>
<li>Viết kế hoạch nâng cấp thành một checklist: snapshot trước, rồi control plane, rồi từng worker một, và rà ngân sách của các ứng dụng trước đêm thay đổi.</li>
<li>Giữ một danh sách các ngày hết hạn quan trọng, cả chứng chỉ của cụm lẫn chứng chỉ thi của đội, kèm nhắc việc trước 30 ngày.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở bài được nêu trong lời giải thích (12.1 đến 12.4) và chạy lại chương trình của bài đó.</li>
<li>Chạy chương trình của bài này bằng <code>node chay/cka-12-6-quiz/01-kiem-dap-an.mjs</code>, đổi phiên bản lab và ngày đỗ trong đó, và đoán từng dòng trước khi đọc.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 2, 5 và 7 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Context (bộ tên gọi gom cụm, người dùng và namespace)</span><span class="v">Mục của kubeconfig mà kubectl dùng cho mọi lệnh cho tới khi bạn đổi nó.</span></div>
<div class="kv"><span class="k">Dry run (lần chạy thử không tạo gì)</span><span class="v">Với --dry-run=client, đối tượng chỉ được dựng và in ra trên máy bạn.</span></div>
<div class="kv"><span class="k">Authorization (kiểm quyền)</span><span class="v">Cửa đứng sau xác thực; rớt ở đây trả về 403 Forbidden.</span></div>
<div class="kv"><span class="k">Quorum (đa số cần để commit)</span><span class="v">floor(n/2)+1 thành viên của cụm etcd; thiếu nó thì không ghi được gì.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (ngân sách gián đoạn pod)</span><span class="v">Với minAvailable, nó chỉ cho đuổi pod khi số pod khoẻ còn lại vẫn trên mức đó.</span></div>
<div class="kv"><span class="k">Drain (di dời tải khỏi một node)</span><span class="v">Cordon node rồi đuổi pod, tôn trọng ngân sách, trước khi bảo trì.</span></div>
<div class="kv"><span class="k">Version skew (độ lệch phiên bản cho phép)</span><span class="v">Ví dụ kubectl được lệch kube-apiserver một bản minor.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>So phiên bản lab của bạn với phiên bản đề thi trước khi luyện trên đó.</li>
<li>Mọi lệnh kubectl chạy trên context hiện tại: đổi và xác nhận nó ở mọi tác vụ.</li>
<li>Dry run phía client không tạo gì; sinh, sửa, rồi mới apply.</li>
<li>401 là danh tính không biết, 403 là danh tính biết nhưng không được phép, và RBAC là cách sửa cho trường hợp thứ hai.</li>
<li>Một đa số luôn ghi được và hai phía của một cụm bị chia không bao giờ cùng ghi; chỉ khôi phục khi mất cả quorum lẫn dữ liệu.</li>
<li>Drain treo là một ngân sách đang nói không; đọc phạm vi của NotReady trước khi reboot bất cứ thứ gì; chứng chỉ thi sống 2 năm, không phải 1.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Trang chính thức đứng sau câu 1: kubectl, kubelet và control plane được lệch nhau bao nhiêu.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang thi chính thức: hình thức, thời lượng và phiên bản đề cương đứng sau câu 1 và 8.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 12.3 Câu hỏi phỏng vấn</span><span class="lc-sub">Đường đi của kubectl apply, quorum, kế hoạch nâng cấp và NotReady, đứng sau câu 4 đến 7.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 12.2 Kỹ thuật thi</span><span class="lc-sub">Context, dry run và sửa tối thiểu, đứng sau câu 2 và 3.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Lesson 12.1 (read on 08/12/2026) says the exam is based on Kubernetes 1.37 and that the branches still supported are 1.37, 1.36 and 1.35. Your practice cluster is a kind cluster on 1.35 with kubectl 1.34. What is the right reading?|||Bài 12.1 (đọc ngày 08/12/2026) nói đề thi dựa trên Kubernetes 1.37 và các nhánh còn được hỗ trợ là 1.37, 1.36, 1.35. Cụm luyện của bạn là một cụm kind bản 1.35 với kubectl 1.34. Cách đọc đúng là gì?",
            "options": [
              "kubectl 1.34 is three minors behind the exam (1.37) and therefore outside the skew policy, so the lab is unusable for practice until kubectl is upgraded to 1.37 and the whole cluster is rebuilt|||kubectl 1.34 cũ hơn đề (1.37) ba bản minor nên nằm ngoài chính sách lệch phiên bản, vì vậy lab không dùng để luyện được cho tới khi nâng kubectl lên 1.37 và dựng lại cả cụm",
              "The version does not matter: the commands are identical in every release, so the lab needs no change and the release notes can be skipped|||Phiên bản không quan trọng: lệnh giống nhau ở mọi bản, nên lab không cần đổi gì và có thể bỏ qua ghi chú phát hành",
              "The lab works (kubectl is one minor from the cluster, 1.35 is supported) but trails the exam by two minors: rebuild closer to 1.37 or read what changed|||Lab dùng được (kubectl lệch cụm một bản, 1.35 còn được hỗ trợ) nhưng cách đề hai bản minor: dựng lại gần 1.37 hơn hoặc đọc những gì đã đổi",
              "Only the exam environment counts, so stop practising on kind and wait to learn the real commands during the exam itself|||Chỉ môi trường thi mới tính, nên thôi luyện trên kind và chờ tới lúc thi mới học lệnh thật"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The lab-versus-exam check of lesson 12.1 applies the version skew policy: kubectl may differ from the cluster by one minor (1.34 against 1.35 is fine) and 1.35 is still a supported branch, so nothing is broken. The gap that remains is between the lab and the exam (two minors, a kubeadm path 1.35 to 1.36 to 1.37), and that gap is the lesson: align the lab or read what changed. A is the tempting one: it compares kubectl with the exam (three minors apart) instead of with your own cluster (one minor apart), which is not what the policy measures; do not confuse that three with the two minors between the lab cluster 1.35 and the exam 1.37. B treats a two-minor gap as zero. D throws away the only practice you can do before the day.|||VI: C đúng. Phép kiểm lab-so-với-đề của bài 12.1 áp dụng chính sách lệch phiên bản: kubectl được lệch cụm một bản minor (1.34 với 1.35 là ổn) và 1.35 vẫn là nhánh được hỗ trợ, nên không có gì hỏng. Khoảng cách còn lại là giữa lab và đề (hai bản minor, đường kubeadm 1.35 lên 1.36 lên 1.37), và đó chính là bài học: dựng lab sát hơn hoặc đọc những gì đã đổi. A hấp dẫn nhất: nó so kubectl với đề (lệch ba bản) thay vì với cụm của chính bạn (lệch một bản), mà chính sách không đo điều đó; đừng lẫn con số ba này với hai bản minor giữa cụm lab 1.35 và đề 1.37. B coi khoảng cách hai bản minor là bằng không. D bỏ đi cách luyện duy nhất bạn có trước ngày thi."
          },
          {
            "question": "On your laptop one kubeconfig holds two clusters. Ticket 5 says \"use context ctx-prod\" and ticket 6 says \"use context ctx-dev\". You finish ticket 5, read ticket 6 and run kubectl create quota straight away because the command is the same style. What is the problem and the habit that prevents it?|||Trên laptop của bạn, một kubeconfig chứa hai cụm. Phiếu việc 5 ghi \"dùng context ctx-prod\" và phiếu 6 ghi \"dùng context ctx-dev\". Bạn xong phiếu 5, đọc phiếu 6 và chạy ngay kubectl create quota vì lệnh cùng kiểu. Vấn đề là gì và thói quen nào ngăn được nó?",
            "options": [
              "kubectl runs on the current context, still ctx-prod: run use-context, then confirm with current-context, in every task|||kubectl chạy trên context hiện tại, lúc này vẫn là ctx-prod: chạy use-context rồi xác nhận bằng current-context ở mọi tác vụ",
              "Nothing is wrong: kubectl reads the task text and picks the cluster, so the quota is created in ctx-dev by itself|||Không có gì sai: kubectl đọc đề và tự chọn cụm, nên quota tự được tạo ở ctx-dev",
              "The command fails with an error as soon as the context is wrong, so a mistake always shows up immediately on the first command and checking the context beforehand is a waste of time|||Lệnh báo lỗi ngay khi context sai, nên nhầm lẫn luôn lộ ra ngay ở lệnh đầu tiên và kiểm context trước là phí thời gian",
              "Contexts only change the namespace, never the cluster, so a wrong context costs at most a few seconds of retyping|||Context chỉ đổi namespace chứ không đổi cụm, nên context sai chỉ tốn vài giây gõ lại"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The simulation of lesson 12.2 keeps one rule: every kubectl command runs on the current context, so after ticket 5 the quota lands on the prod cluster, where it may hurt other people's work. The habit is two commands at the top of every task: use-context, then current-context. (In today's CKA the same discipline is the ssh command given with each task, and exit when it is done.) C is the tempting one: a wrong context usually does not fail, because the same command is valid on both clusters, which is exactly why the mistake is silent. D is false: a context bundles cluster, user and namespace. B invents behaviour kubectl does not have.|||VI: A đúng. Phần mô phỏng của bài 12.2 giữ một quy tắc: mọi lệnh kubectl chạy trên context hiện tại, nên sau phiếu 5 quota sẽ nằm ở cụm prod và có thể làm hỏng việc của người khác. Thói quen là hai lệnh ở đầu mỗi tác vụ: use-context rồi current-context. (Trong kỳ thi CKA hiện nay, kỷ luật đó là lệnh ssh cho sẵn ở mỗi tác vụ, và exit khi làm xong.) C hấp dẫn nhất: context sai thường KHÔNG báo lỗi, vì cùng một lệnh hợp lệ ở cả hai cụm, và chính vì thế lỗi này im lặng. D sai: một context gom cả cụm, người dùng và namespace. B bịa ra hành vi kubectl không có."
          },
          {
            "question": "You run kubectl create deployment web --image=nginx:1.27 --replicas=2 --dry-run=client -o yaml. A YAML document scrolls past, but kubectl get deployment web then finds nothing. A teammate says the command failed. What is the right reading and the next step?|||Bạn chạy kubectl create deployment web --image=nginx:1.27 --replicas=2 --dry-run=client -o yaml. Một tài liệu YAML hiện ra, nhưng sau đó kubectl get deployment web không thấy gì. Đồng đội bảo lệnh đã thất bại. Cách đọc và bước tiếp theo đúng là gì?",
            "options": [
              "The cluster is broken because it rejected the object; run kubeadm reset on the control plane and create the Deployment again|||Cụm bị hỏng vì nó từ chối đối tượng; chạy kubeadm reset trên control plane rồi tạo lại Deployment",
              "The dry-run flag needs --save-config to take effect against the cluster; add it, run the command again and the Deployment will then appear in the cluster as expected|||Cờ dry-run này cần --save-config mới có hiệu lực với cụm; thêm nó, chạy lại và Deployment khi đó sẽ xuất hiện trong cụm như mong đợi",
              "Only --dry-run=server prints YAML; client mode prints nothing useful and the YAML on screen was left over from an earlier command|||Chỉ --dry-run=server mới in YAML; chế độ client không in gì hữu ích và YAML trên màn hình là của lệnh trước còn sót",
              "Nothing failed: --dry-run=client only builds and prints the object on your machine; save it to a file, edit it, then run kubectl apply -f|||Không có gì thất bại: --dry-run=client chỉ dựng và in đối tượng trên máy bạn; lưu vào tệp, sửa tệp, rồi chạy kubectl apply -f"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Lesson 12.2 ran exactly this command with kubectl v1.34.1 and an empty kubeconfig: the YAML is built and read back (apps/v1 Deployment/web, replicas=2, image=nginx:1.27) and no object exists anywhere, because nothing was sent. The exam habit is \"generate, edit, apply\". B is the tempting one: --save-config records an annotation on a real object, it does not make a dry run real. C reverses the facts: client mode needs no cluster at all, and 12.2 ran it with none. A blames the cluster for a command that never reached it.|||VI: D đúng. Bài 12.2 đã chạy đúng lệnh này với kubectl v1.34.1 và kubeconfig rỗng: YAML được dựng và đọc lại (apps/v1 Deployment/web, replicas=2, image=nginx:1.27) và không có đối tượng nào tồn tại ở đâu cả, vì chưa gửi gì đi. Thói quen khi thi là \"sinh, sửa, áp\". B hấp dẫn nhất: --save-config ghi một chú thích lên đối tượng THẬT, nó không biến lần chạy thử thành thật. C đảo ngược sự thật: chế độ client không cần cụm nào, và bài 12.2 đã chạy nó khi không có cụm. A đổ lỗi cho cụm trong khi lệnh chưa hề tới đó."
          },
          {
            "question": "User khach holds a valid client certificate but has no RoleBinding. kubectl create deployment web as khach ends with \"Forbidden\" and nothing is written to etcd. Which gate of the request path rejected it, and what is the fix?|||User khach có chứng chỉ client hợp lệ nhưng chưa có RoleBinding nào. kubectl create deployment web bằng khach kết thúc với \"Forbidden\" và không có gì được ghi vào etcd. Cửa nào của đường đi request đã từ chối, và cách sửa là gì?",
            "options": [
              "Authentication rejected it (the 401 gate), so issue khach a new certificate and the same command will then succeed|||Xác thực đã từ chối (cửa 401), nên cấp cho khach một chứng chỉ mới và cùng lệnh đó sẽ thành công",
              "Authorization rejected it (the 403 gate): the identity is known but has no permission, so grant a narrow Role and RoleBinding|||Phân quyền đã từ chối (cửa 403): danh tính đã biết nhưng chưa có quyền, nên cấp Role và RoleBinding đúng phạm vi cần",
              "Schema validation rejected it (422), so add the missing spec.selector and the required labels to the Deployment manifest and run the same command again|||Kiểm schema đã từ chối (422), nên thêm spec.selector còn thiếu cùng các nhãn bắt buộc vào manifest của Deployment và chạy lại đúng lệnh đó",
              "etcd rejected the write because it has no quorum, so restore the last snapshot before khach tries again|||etcd từ chối ghi vì mất quorum, nên khôi phục snapshot gần nhất trước khi khach thử lại"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. In the path of lesson 12.3 authentication comes first and authorization second: khach passes the first gate (the certificate is valid) and fails the second, which gives 403 Forbidden, with etcd untouched. The fix lives in RBAC (chapter 5), at the narrowest scope. A is the tempting one: the word \"valid certificate\" in the question already rules out the 401 gate, and a new certificate would carry the same user and the same missing permission. C would give 422 and a message naming the field; D would be a timeout or an etcd error, not Forbidden.|||VI: B đúng. Trong đường đi của bài 12.3, xác thực đứng trước và phân quyền đứng sau: khach qua cửa đầu (chứng chỉ hợp lệ) và rớt ở cửa thứ hai, cho ra 403 Forbidden, etcd không bị chạm. Cách sửa nằm ở RBAC (chương 5), ở phạm vi hẹp nhất. A hấp dẫn nhất: chữ \"chứng chỉ hợp lệ\" trong đề đã loại cửa 401, và một chứng chỉ mới vẫn mang cùng user và cùng quyền còn thiếu. C sẽ cho 422 kèm thông điệp nêu đúng trường; D sẽ là hết giờ hoặc lỗi etcd, không phải Forbidden."
          },
          {
            "question": "A five-member etcd cluster is split by a network fault into a side with 3 members and a side with 2. A kube-apiserver sits on each side. What happens to writes, and what do you do about the data?|||Một cụm etcd năm thành viên bị lỗi mạng chia thành một phía 3 thành viên và một phía 2 thành viên. Mỗi phía có một kube-apiserver. Việc ghi sẽ ra sao, và bạn làm gì với dữ liệu?",
            "options": [
              "Both sides keep accepting writes and merge them afterwards, so no action is needed and nothing can conflict|||Cả hai phía cùng nhận ghi và gộp lại sau, nên không cần làm gì và không thể xung đột",
              "Both sides stop, because a split cluster has no leader on either side and cannot elect one; restore the latest snapshot on all five members to bring the cluster back|||Cả hai phía dừng, vì cụm bị chia không có leader ở phía nào và không bầu được; khôi phục snapshot gần nhất trên cả năm thành viên để cụm sống lại",
              "Only the side with 3 members commits writes (3 of 5 is a majority); repair the network and the other 2 catch up, with no restore|||Chỉ phía 3 thành viên commit được (3 trên 5 là đa số); sửa mạng thì 2 thành viên kia tự bắt kịp, không cần khôi phục",
              "The side that received the write first wins, so the two sides must be reconciled by hand when the network returns|||Phía nhận ghi trước thì thắng, nên hai phía phải được đối chiếu thủ công khi mạng trở lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The simulation of lesson 12.3 keeps the Raft rule quorum = floor(n/2)+1: for 5 members the quorum is 3, so the side with 3 commits and the side with 2 does not (the output prints 3/5 against 2/5). Two majorities always share at least one member, so the two sides can never both write. Nothing diverged, so no snapshot is involved. B is the tempting one: restoring is the answer when quorum and data are both lost, not when a majority is alive. A and D both imagine two writers, which the majority rule exists to prevent.|||VI: C đúng. Phần mô phỏng của bài 12.3 giữ quy tắc đa số của Raft quorum = floor(n/2)+1: với 5 thành viên quorum là 3, nên phía 3 commit được còn phía 2 thì không (output in 3/5 và 2/5). Hai đa số luôn chung ít nhất một thành viên, nên hai phía không bao giờ cùng ghi được. Không có gì phân nhánh, nên không dính tới snapshot. B hấp dẫn nhất: khôi phục là đáp án khi mất cả quorum lẫn dữ liệu, không phải khi một đa số còn sống. A và D cùng tưởng tượng ra hai bên cùng ghi, điều mà quy tắc đa số sinh ra để chặn."
          },
          {
            "question": "You are upgrading worker w1. The Deployment web has 2 healthy replicas and a PodDisruptionBudget with minAvailable: 2. kubectl drain w1 keeps retrying and never finishes. What is the right reading and the safe next step?|||Bạn đang nâng cấp worker w1. Deployment web có 2 replica khoẻ và một PodDisruptionBudget với minAvailable: 2. kubectl drain w1 cứ thử lại và không bao giờ xong. Cách đọc và bước tiếp theo an toàn là gì?",
            "options": [
              "The node is broken; delete the node object and join it again, because drain never waits on application settings|||Node bị hỏng; xoá đối tượng node và join lại, vì drain không bao giờ chờ cấu hình của ứng dụng",
              "Skip the drain and upgrade the kubelet in place on w1; the pods will restart by themselves afterwards and the budget only matters in production clusters|||Bỏ qua drain và nâng kubelet tại chỗ trên w1; pod sẽ tự khởi động lại sau đó và ngân sách chỉ có ý nghĩa trên cụm production",
              "Wait an hour: the budget releases itself once the upgrade timer expires and the second replica is evicted automatically|||Chờ một giờ: ngân sách tự nhả khi đồng hồ nâng cấp hết hạn và replica thứ hai bị đuổi tự động",
              "The budget allows 0 evictions now: scale web to 3 replicas (or loosen the budget on purpose), wait until ready, then drain again|||Ngân sách đang cho phép đuổi 0 pod: tăng web lên 3 replica (hoặc nới ngân sách có chủ đích), chờ sẵn sàng, rồi drain lại"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The upgrade-plan simulation of lesson 12.3 reproduces this: with 2 replicas and minAvailable 2 the allowed disruptions are 0 and the drain hangs; with 3 replicas it is 1 and the drain goes on. A hung drain is the budget doing its job, so you fix the capacity (or the budget, knowingly) and never step over the step. B is the tempting one: upgrading the kubelet in place without a drain skips the safety step. The containers may be recreated when the new version changes the spec hash, and no pod was moved away first, so the application can be interrupted. The budget only blocks evictions that go through the API; it does not block this action, which is exactly why the drain step is mandatory (restarting the kubelet by itself does not kill pods). A removes a healthy node over an application rule; C invents a timer that does not exist.|||VI: D đúng. Phần mô phỏng kế hoạch nâng cấp của bài 12.3 tái hiện đúng chuyện này: với 2 replica và minAvailable 2 số lần đuổi được phép là 0 và drain treo; với 3 replica là 1 và drain đi tiếp. Drain treo là ngân sách đang làm đúng việc của nó, nên bạn sửa năng lực (hoặc nới ngân sách, có ý thức) chứ không bước qua bước đó. B hấp dẫn nhất: nâng kubelet tại chỗ mà không drain là bỏ qua bước an toàn. Container có thể bị tạo lại khi bản mới đổi spec hash, và không có pod nào được dời đi trước, nên ứng dụng có thể gián đoạn. Ngân sách PDB chỉ chặn việc evict qua API, không chặn thao tác này, vì thế bước drain là bắt buộc (riêng việc khởi động lại kubelet thì không tự làm pod chết). A xoá một node khoẻ vì một quy tắc của ứng dụng; C bịa ra một đồng hồ không tồn tại."
          },
          {
            "question": "At 2 a.m. both workers show NotReady while kubectl on the control plane still answers. The change log says the CNI configuration was edited at 21:30. What do you do first?|||2 giờ sáng, cả hai worker cùng NotReady trong khi kubectl trên control plane vẫn trả lời. Nhật ký thay đổi ghi cấu hình CNI được sửa lúc 21:30. Bạn làm gì đầu tiên?",
            "options": [
              "Treat it as one shared cause: start from the 21:30 change and read journalctl -u kubelet on ONE worker first|||Coi đây là một nguyên nhân chung: bắt đầu từ thay đổi lúc 21:30 và đọc journalctl -u kubelet trên MỘT worker trước",
              "Reboot the workers one after the other starting with the oldest one, because a reboot fixes any NotReady and the logs can be read afterwards if it comes back|||Khởi động lại lần lượt từng worker bắt đầu từ máy cũ nhất, vì reboot sửa được mọi NotReady và log đọc sau cũng được nếu nó lên lại",
              "Delete both node objects and run kubeadm join again, since two nodes failing together means both were installed badly|||Xoá cả hai đối tượng node và chạy kubeadm join lại, vì hai node hỏng cùng lúc nghĩa là cả hai cài sai",
              "Run kubeadm certs renew all on the control plane at once, because every NotReady comes from an expired certificate|||Chạy kubeadm certs renew all trên control plane ngay, vì mọi NotReady đều do chứng chỉ hết hạn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The classification of lesson 12.3 (and 10.2) reads the scope first: every worker is NotReady while the control plane answers, so the cause is shared (network, CNI, clock, the path to the apiserver), not two separate failures, and the last change is the first suspect. B is the tempting one: rebooting node after node destroys the traces that show the common cause. C and D act before the cause is known; renewing certificates is a fix for a certificate problem, and nothing in the question points at one.|||VI: A đúng. Cách phân loại của bài 12.3 (và 10.2) đọc phạm vi trước: mọi worker đều NotReady trong khi control plane còn trả lời, nên nguyên nhân là chung (mạng, CNI, đồng hồ, đường tới apiserver) chứ không phải hai sự cố riêng, và thay đổi gần nhất là nghi phạm đầu tiên. B hấp dẫn nhất: reboot hết node này tới node khác xoá mất dấu vết cho thấy nguyên nhân chung. C và D ra tay trước khi biết nguyên nhân; gia hạn chứng chỉ là cách sửa cho lỗi chứng chỉ, mà đề không có gì chỉ về chứng chỉ."
          },
          {
            "question": "You pass the CKA on 15 March 2027 (a date made up for this exercise, after 1 April 2024). A teammate says \"it lasts a year, like the certificates inside a kubeadm cluster\". What is the right reading, according to lesson 12.4?|||Bạn đỗ CKA ngày 15/03/2027 (ngày tự đặt cho bài tập, sau 01/04/2024). Một đồng đội nói \"nó có hạn một năm, như chứng chỉ bên trong cụm kubeadm\". Theo bài 12.4, cách đọc đúng là gì?",
            "options": [
              "It expires on 15 March 2028, and the only way to keep it valid is to pay a renewal fee online without ever taking the exam again|||Nó hết hạn ngày 15/03/2028 và cách duy nhất để giữ hiệu lực là đóng phí gia hạn trực tuyến mà không bao giờ phải thi lại",
              "It is valid for 2 years, until 15 March 2029; you extend it by passing the exam again before that date|||Nó có hiệu lực 2 năm, tới 15/03/2029; bạn gia hạn bằng cách thi lại và đỗ trước ngày đó",
              "It never expires once passed, so the date only matters for the first job application and can be dropped from the CV afterwards|||Đã đỗ thì không bao giờ hết hạn, nên ngày chỉ quan trọng cho lần xin việc đầu và sau đó có thể bỏ khỏi CV",
              "It is valid for 3 years because every CKA passed so far was granted three years, regardless of the date you passed|||Nó có hiệu lực 3 năm vì mọi CKA đã đỗ đều được cấp ba năm, bất kể ngày bạn đỗ"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The simulation of lesson 12.4 follows the Linux Foundation FAQ (read on 11/12/2026): a CKA passed after 1 April 2024 is valid for 2 years from the pass date, and you renew by taking the exam again and passing before expiry, which restarts the 2 years. The program prints 2029-03-15, and 2028-03-15 only as the wrong answer that confuses the exam with the certificates in a cluster. It also prints the renewal line: if you retake and pass before expiry, for example on 10 February 2029, the new expiry is 2 years from the new pass date, that is 10 February 2031; it is not added on top of the old date. D is the tempting one: three years is the FAQ rule for passes before 1 April 2024, not for this date. A invents a fee-only renewal. C ignores that the lesson treats the expiry date as something to track, like the cluster certificates.|||VI: B đúng. Phần mô phỏng của bài 12.4 theo FAQ của Linux Foundation (đọc ngày 11/12/2026): CKA đỗ sau 01/04/2024 có hiệu lực 2 năm kể từ ngày đỗ, và gia hạn bằng cách thi lại và đỗ trước ngày hết hạn, khi đó 2 năm được tính lại. Chương trình in 2029-03-15, và 2028-03-15 chỉ xuất hiện như đáp án sai do nhầm kỳ thi với chứng chỉ trong cụm. Chương trình còn in dòng thi lại: nếu thi lại và đỗ trước hạn, ví dụ ngày 10/02/2029, thì hạn mới tính 2 năm từ ngày đỗ mới, tức 10/02/2031, không cộng dồn vào hạn cũ. D hấp dẫn nhất: ba năm là quy tắc của FAQ cho các lần đỗ trước 01/04/2024, không phải cho ngày này. A bịa ra việc gia hạn chỉ bằng phí. C bỏ qua việc bài coi ngày hết hạn là thứ phải theo dõi, như chứng chỉ của cụm."
          }
        ]
      },
    },
  ],
};
