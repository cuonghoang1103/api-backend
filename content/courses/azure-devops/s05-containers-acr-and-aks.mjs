/**
 * azure-devops — Chapter 5 — Containers: ACR and AKS / Chương 5 — Container: ACR và AKS
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T15:19. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Containers: ACR and AKS|||Chương 5 — Container: ACR và AKS",
  description: "Đẩy ảnh và chạy trên Kubernetes của Azure.",
  lessons: [
    {
      title: "5.1 — Azure Container Registry: push, pull with managed identity, tasks|||5.1 — Azure Container Registry: push, pull bằng managed identity, ACR Tasks",
      slug: "azd-5-1-acr",
      type: "LESSON",
      isFreePreview: true,
      description: "Tạo ACR, đăng nhập bằng az acr login, gán AcrPull cho danh tính của máy và gắn ACR cho AKS không mật khẩu, build bằng ACR Tasks, quét và dọn ảnh, đối chiếu với ECR.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Container registry (ACR)</span>
<h2>Azure Container Registry: push images with your own identity, let AKS pull without anyone holding a password, and clean the registry before it bloats</h2>
<p class="lead">This lesson answers one question: where do LabFlow's Docker images live on Azure, who may push, who may pull, and how do you do it without storing a single password? The answer is <strong>Azure Container Registry</strong> (<strong>ACR</strong>), Azure's private image store. By the end you can create a registry, sign in with <code>az acr login</code>, push and pull images, assign the <code>AcrPull</code> role to a machine identity (no password), know the command that attaches ACR to AKS, know what <strong>ACR Tasks</strong> (building images in the cloud) does, and clean old images under control. Everything in the lab lives in one dedicated resource group that you delete with one command.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-5-1-acr/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-5-1-acr/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-1-ecr">Cloud AWS 7.1 — ECR: a private image registry</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — Tags move, digests do not</a> and <a href="/courses/docker/learn?lessonSlug=dk-3-3-registry">3.3 — Registry: Hub, GHCR and your own</a>: you know a registry stores and serves images, and that a tag can be pointed at another image while a digest never changes. This lesson does not repeat that. It shows where ACR differs from ECR: sign-in identity, role names, the link to AKS, Tasks and cleanup.</p></div>
<p>Prerequisites: identities and roles in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>, managed identity in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>, App Service and container images in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">lesson 4.3</a>, short-lived containers in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">lesson 4.5</a>. The next lesson, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2</a>, teaches AKS; here we cover only the "AKS pulls from ACR" part.</p>

<h3>First week of the internship: "the image is pushed but the cluster says it cannot pull" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a client on Azure. Your mentor gives you the Contributor role on one resource group and asks: "The pipeline pushed the <code>labflow/api</code> image to ACR, but the pod on AKS cannot pull it. Please look." You must answer three questions in order: (1) is the image really in that registry, with the right name and tag; (2) which cluster identity is doing the pulling, and does it already have <code>AcrPull</code> on the registry; (3) who is allowed to assign roles. If (1) and (2) are fine, add a fourth check: the registry's network (see the "What if…" item on network blocks below). Question 3 often surprises interns: assigning a role needs more than Contributor, so your job is to diagnose correctly and ask someone with the right to run one command. This lesson gives you enough of a picture to do all three.</p>

<h3>AWS ↔ Azure comparison: ECR ↔ ACR</h3>
<p>The official page <em>AWS to Azure services comparison – compute</em> lists Amazon ECR as the counterpart of Azure Container Registry, with the note "both services support vulnerability scanning, geo-replication, and private networking". The other rows are <strong>this lesson's own teaching table</strong>, matched by role and based on the documentation pages read on 09/12/2026.</p>
<table><thead><tr><th>Job to do</th><th>AWS (already learned)</th><th>Azure (this lesson)</th><th>What differs</th></tr></thead><tbody>
<tr><td>Private image registry</td><td>ECR</td><td>ACR</td><td>An ECR address contains the account number and the region; an ACR address contains the registry name you chose (unique across Azure)</td></tr>
<tr><td>Docker sign-in</td><td><code>aws ecr get-login-password</code> then <code>docker login</code>; token per region, valid 12 hours</td><td><code>az acr login</code>; Entra token valid 3 hours</td><td>ACR uses your own Entra identity; there is no separate "fetch a password" step</td></tr>
<tr><td>Pull / push permission</td><td>IAM policy</td><td>Azure RBAC roles: <code>AcrPull</code>, <code>AcrPush</code>, <code>AcrDelete</code></td><td>Assigned at registry scope (or higher, inherited downward)</td></tr>
<tr><td>Vulnerability scanning</td><td>Basic or enhanced (Amazon Inspector)</td><td>Defender for Containers (scanning with Microsoft Defender Vulnerability Management)</td><td>On ACR this is a Defender for Cloud service you enable separately; see the pricing page</td></tr>
<tr><td>Cleaning old images</td><td>Lifecycle policy (JSON, rules, images expire within 24 hours)</td><td><code>acr purge</code> (preview), retention policy (Premium, preview), soft delete (preview)</td><td>ACR has no single JSON policy; you run a scheduled command or turn on a separate policy</td></tr>
<tr><td>Pulling public images through your registry</td><td>Pull through cache</td><td>Artifact cache (cache rules)</td><td>Both cache images from Docker Hub and many other registries</td></tr>
</tbody></table>

<h3>Analogy: a warehouse with access cards</h3>
<p>Think of a registry as a <strong>warehouse</strong>. Each <strong>repository</strong> (a sub-store named after an image) is a row of shelves for one product: <code>labflow/api</code>, <code>labflow/web</code>. Each version is a box on the shelf. A <strong>tag</strong> (a version label) is a sticker on the box that you can peel off and stick on another box. A <strong>digest</strong> (a content hash) is a serial number engraved into the box itself; nobody can change it. Staff cards come in two kinds: an <code>AcrPull</code> card only lets you take goods out; an <code>AcrPush</code> card lets you bring goods in and take them out. The AKS cluster's machines carry the take-out-only card; the pipeline carries the bring-in card. Nobody needs a warehouse key in their pocket.</p>

<h3>Anatomy of an ACR image name</h3>
<p>A full reference looks like <code>&lt;login-server&gt;/&lt;repository&gt;:&lt;tag&gt;</code> or <code>&lt;login-server&gt;/&lt;repository&gt;@&lt;digest&gt;</code>. According to ACR's concepts page, a repository can have a "namespace" such as <code>labflow/api</code>, but the registry manages repositories independently, not as a folder tree. The registry name must be unique within Azure and consist of 5–50 lowercase letters or digits (Azure CLI quickstart page). The small program below splits image names and checks the naming rule.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">login server</span><span class="lz-v">acrlabflow4821.azurecr.io — the warehouse address; get it with <code>az acr show --query loginServer</code></span></div>
<div class="lz-layer"><span class="lz-k">repository</span><span class="lz-v">labflow/api — one "row of shelves"; the name may contain a slash</span></div>
<div class="lz-layer"><span class="lz-k">tag or digest</span><span class="lz-v">:v1.4.2 (a label that can be re-pointed) or @sha256:… (a hash that cannot change)</span></div>
</div>
<div class="out">acrlabflow4821.azurecr.io/labflow/api:v1.4.2
  server=acrlabflow4821.azurecr.io repo=labflow/api tag=v1.4.2 digest=null
  tên registry hợp lệ: true · kiểu tham chiếu: tag (có thể bị ghi đè nếu không khoá)
acrlabflow4821.azurecr.io/labflow/api@sha256:ab12ab1…
  server=acrlabflow4821.azurecr.io repo=labflow/api tag=null digest=sha256:ab12ab1…
  tên registry hợp lệ: true · kiểu tham chiếu: digest (bất biến)
acrlabflow4821.azurecr.io/labflow/web:latest
  server=acrlabflow4821.azurecr.io repo=labflow/web tag=latest digest=null
  tên registry hợp lệ: true · kiểu tham chiếu: tag latest (di chuyển)
ACR-LabFlow.azurecr.io/labflow/web:v1
  server=ACR-LabFlow.azurecr.io repo=labflow/web tag=v1 digest=null
  tên registry hợp lệ: false · kiểu tham chiếu: tag (có thể bị ghi đè nếu không khoá)</div>
<p>The last line says <code>false</code> because the name has uppercase letters and a hyphen. One honest detail: the <code>--dnl-scope</code> option of <code>az acr create</code> (preview) can add a hash to the registry's domain name, so the real login server may differ from the name you chose. So <strong>never assemble</strong> the login server by hand; always read it from <code>az acr show</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — hand-assembling the login server or using uppercase in image names.</strong> The documentation says to always use the fully qualified lowercase name in <code>docker login</code> and when tagging. Read the login server with <code>az acr show --name … --query loginServer --output tsv</code>, store it in a variable, and do not type it by hand in a pipeline.</p></div>

<h3>Three SKUs: choose by feature, not by feeling</h3>
<p>The <strong>SKU</strong> (service tier) of ACR has three levels: Basic, Standard, Premium. The official SKU page lists Premium-only features: private link (private endpoints), geo-replication (copying the registry to several regions), content trust, customer-managed keys, a retention policy for untagged manifests, and dedicated agent pools for Tasks. Anonymous pull is available in Standard and Premium; artifact cache is available in all three. For an experimental LabFlow, Basic is enough. Prices and included storage change over time, so this lesson copies no numbers: see the pricing page and the SKU page. You can change tier later as long as the new tier's maximum storage can hold the data you already have.</p>
<p>Two more tips from the best-practices page: put the registry in the <strong>same region</strong> as the place that runs the containers, and give the registry its <strong>own resource group</strong> when several projects share it.</p>

<h3>az acr login: sign in with an Entra identity, no registry password</h3>
<p>There are four ways to sign in, per the "Authentication options" table on the authentication page: an individual Entra identity (<code>az acr login</code>), a service principal (a contractor's badge; its password expires after 1 year by default), a managed identity (a badge tied to an Azure service), and the <strong>admin user</strong> (one shared account for the whole registry, always able to push and pull, off by default). The page says the admin account has full permissions, so enable it only when needed and do not share it among users. For people, use <code>az acr login</code>. How it works: the command uses the Docker client to put an Entra token into Docker's config file; the token lives <strong>3 hours</strong>, and when it expires you run the command again. If the machine has no Docker daemon (for example Cloud Shell), add <code>--expose-token</code> to print the token and pass it to <code>docker login</code> yourself, with the all-zero username (<code>00000000-0000-0000-0000-000000000000</code>) and the token as the password.</p>
<p><strong>No Docker daemon, or in CI?</strong> The same switch is the standard answer. The command <code>az acr login --name &lt;registry&gt; --expose-token</code> (checked with <code>az acr login --help</code>: "Expose refresh token instead of automatically logging in through Docker CLI") prints a token as JSON instead of touching Docker. Feed it to a tool that accepts a password on stdin, for example <code>docker login &lt;login-server&gt; --username 00000000-0000-0000-0000-000000000000 --password-stdin</code> (or the same login of <code>podman</code>/<code>skopeo</code>/<code>helm</code>). The token is also short-lived, about <strong>3 hours</strong> like the one from plain <code>az acr login</code>, so request it fresh on every pipeline run and never store it as a secret. Whoever runs it must already be signed in with <code>az login</code> (in CI: the pipeline's own identity) and hold <code>AcrPush</code> or <code>AcrPull</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">az login</span><span class="lz-d">You prove who you are to Entra ID (lesson 2.1).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">az acr login</span><span class="lz-d">Entra exchanges that identity for a registry token; the command stores it in Docker's config.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">docker push / pull</span><span class="lz-d">The registry checks the token and your Azure RBAC role on the registry.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">After 3 hours</span><span class="lz-d">The token expires; docker is refused until you sign in again.</span></div>
</div>
<p>Step 4 is where long jobs stumble. The simulation below builds a fake registry at <code>127.0.0.1</code> (port 20450) and shrinks the token lifetime from 3 hours to 1.5 seconds so you can <em>see</em> it: the first layer pulls, the second gets 401, and signing in again lets it continue. This is a <strong>simulation of the registry protocol</strong>, not ACR; it ignores token signatures, scopes and real image layers.</p>
<div class="out">MÔ PHỎNG: registry giả, token sống 1500 ms (ACR thật: 3 giờ)
1) không token        -&gt; HTTP 401 | WWW-Authenticate: Bearer realm="http://127.0.0.1:20450/token"
2) xin token          -&gt; tok1
3) pull lớp 1         -&gt; HTTP 200
4) sau 2 giây, lớp 2  -&gt; HTTP 401 (token cũ hết hạn giữa chừng)
5) đăng nhập lại      -&gt; tok2 -&gt; HTTP 200</div>
<p>For a pipeline machine you should not rely on one person's <code>az acr login</code>: use the pipeline's own identity (lesson 9.4) or a managed identity, requesting a fresh token on every run.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling the admin user "to be quick".</strong> The admin user is one shared password: it cannot tell you who pushed an image and cannot be revoked per person. It is off by default; do not turn it on just to get one command through. The authentication page notes that some portal scenarios (for example deploying straight to ACI or Container Apps from the UI) still need it; if you hit that, enable it briefly, turn it off, and write it down.</p></div>

<h3>Try it step by step: create a registry, push, import, lock a tag, assign AcrPull</h3>
<p>All of this runs on <em>your</em> Azure account (lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>; budget and alert in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>). The authoring machine does not sign in to Azure, does not use Docker and makes no network calls, so these are <strong>commands for you to type</strong>, with no invented output. First, the part that does run on the authoring machine: the command syntax in Azure CLI 2.93.0 (<code>--help</code> only), so you know which options really exist.</p>
<div class="out">== az acr login
--expose-token -t : Expose refresh token instead of automatically logging in through Docker CLI.
--name -n [Required] : The name of the container registry. It should be specified in lower case. You can configure the default registry name using &#96;az configure --default
== az acr build
--registry -r [Required] : The name of the container registry. It should be specified in lower case. You can configure the default registry name using &#96;az configure --def
--image -t : The name and tag of the image using the format: '-t repo/image:tag'. Multiple tags are supported by passing -t multiple times.
--no-push : Indicates whether the image built should be pushed to the registry.
--file -f : The relative path of the the docker file to the source code root folder. Default to 'Dockerfile'.
== az acr task create
--base-image-trigger-enabled : Indicates whether the base image trigger is enabled. Allowed values: false, true. Default: True.
--schedule : Schedule for a timer trigger represented as a cron expression. An optional trigger name can be specified using &#96;--schedule name:schedule&#96; format. Multiples s
--assign-identity : Assign managed identities to the task. Use '[system]' to refer to the system-assigned identity or a resource ID to refer to a user-assigned identity. 
== az acr import
--source [Required] : Source image name or fully qualified source containing the registry login server. If &#96;--registry&#96; is used, &#96;--source&#96; will always be interpreted as 
--image -t : The name and tag of the image using the format: '-t repo/image:tag'. Multiple tags are supported by passing -t multiple times.
--force : Overwrite the existing tag of the image to be imported.
== az acr repository update
--write-enabled : Indicates whether write or delete operation is allowed. Allowed values: false, true.
--delete-enabled : Indicates whether delete operation is allowed. Allowed values: false, true.
== az acr config retention update
--days : The number of days to retain an untagged manifest after which it gets purged (Range: 0 to 365). Value "0" will delete untagged manifests immediately. Default: 7.
--type [Required] : The type of retention policy. Allowed values: UntaggedManifests.</div>
<p>The first line of each group is the description printed by Azure CLI itself; I only cut it to fit. Now the lab (file <code>lab.sh</code>; each lab ends with <code>lab-don.sh</code>).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB (type 2: runs on YOUR Azure account). Did you set a budget + alert in lesson 1.4?
set -euo pipefail
RG="rg-labflow-acr-lab"
LOC="&#36;{LOC:-southeastasia}"            # change it if this region does not suit your subscription
ACR="acrlabflow&#36;{RANDOM}&#36;{RANDOM}"     # 5-50 lowercase letters/digits, unique across Azure

az group create --name "$RG" --location "$LOC" --tags owner=intern env=lab cost=acr-lab

# 1) Create the registry. Do NOT enable the admin user (off by default: re-check below).
az acr create --resource-group "$RG" --name "$ACR" --sku Basic
az acr show --name "$ACR" --query "{server:loginServer,admin:adminUserEnabled,sku:sku.name}" --output table
LOGIN_SERVER="$(az acr show --name "$ACR" --query loginServer --output tsv)"

# 2) Push an image with Docker (log in with your Entra identity, token lasts ~3 hours)
az acr login --name "$ACR"
docker pull mcr.microsoft.com/azuredocs/aci-helloworld
docker tag mcr.microsoft.com/azuredocs/aci-helloworld "$LOGIN_SERVER/labflow/hello:v1"
docker push "$LOGIN_SERVER/labflow/hello:v1"
az acr repository list --name "$ACR" --output table
az acr repository show-tags --name "$ACR" --repository labflow/hello --output table

# 3) Import another image WITHOUT local Docker, then lock the "released" tag
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:v2
az acr repository update --name "$ACR" --image labflow/hello:v1 --write-enabled false

# Try to overwrite the locked tag: it MUST fail
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:v1 --force &#92;
  || echo "Blocked, as expected"

# 4) Pull-only identity: user-assigned managed identity + AcrPull at registry scope
az identity create --resource-group "$RG" --name id-labflow-pull
PRINCIPAL_ID="$(az identity show --resource-group "$RG" --name id-labflow-pull --query principalId --output tsv)"
ACR_ID="$(az acr show --name "$ACR" --query id --output tsv)"
az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal &#92;
  --role AcrPull --scope "$ACR_ID"
az role assignment list --scope "$ACR_ID" --query "[].{role:roleDefinitionName,type:principalType}" --output table

# 5) (Optional) ACR Tasks: may be paused for free credits, see the tasks-overview page
# az acr build --registry "$ACR" --image labflow/hello:v3 --file Dockerfile .
echo "Registry: $ACR — run lab-don.sh when done."</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and does not use Docker) — on your machine you should see:</strong> (1) <code>az acr show</code> prints a table with a login server like <code>…azurecr.io</code>, <code>adminUserEnabled</code> as <code>false</code> and SKU <code>Basic</code>; (2) <code>az acr login</code> prints a successful login line, and <code>docker push</code> pushes the layers then prints a <code>sha256:…</code> digest; (3) <code>az acr repository list</code> contains <code>labflow/hello</code> and <code>show-tags</code> contains <code>v1</code>; after the import there is also <code>v2</code>; (4) pushing or importing over the locked <code>v1</code> tag must be blocked (the image-lock page says <code>write-enabled false</code> blocks writes); (5) the role assignment table has one <code>AcrPull</code> row of type <code>ServicePrincipal</code>. <strong>Done when:</strong> you captured the five points above and <code>adminUserEnabled</code> is still false.</p></div>
<p>All <code>.sh</code> files in this lesson pass shellcheck (run for real on the authoring machine):</p>
<div class="out">shellcheck thoát với mã 0 (0 = không cảnh báo) cho 7 tệp .sh</div>
<div class="callout ok"><p>Pulling a public Docker Hub image into your own registry with <code>az acr import</code> needs no local Docker; the import page says you need the <code>Container Registry Data Importer and Data Reader</code> role on the target registry. The public-content page also advises signing in to Docker Hub to avoid pull rate limits.</p></div>

<h3>Permissions: AcrPull, AcrPush, AcrDelete and where to assign them</h3>
<p>According to ACR's roles page, <code>AcrPull</code> grants read-only data-plane access to pull images; <code>AcrPush</code> allows push and pull and managing tags; <code>AcrDelete</code> allows deleting artifacts and tags across all repositories. Two things to remember: management roles such as <code>Container Registry Contributor and Data Access Configuration Administrator</code> manage registry configuration but do <em>not</em> include pushing or pulling images; and to <strong>assign</strong> a role you need <code>Owner</code> or <code>Role Based Access Control Administrator</code> on the registry. A registry also has two "role assignment permissions modes": <em>RBAC Registry Permissions</em> (roles apply to the whole registry) and <em>RBAC Registry + ABAC Repository Permissions</em> (roles per repository, such as <code>Container Registry Repository Reader</code>). Assignment scope inherits downward as lesson 2.2 taught: assign <code>AcrPull</code> at a resource group and every registry in it allows pulling.</p>
<p>The simulation below reads the file <code>03-rbac.json</code> (printed right under this paragraph) and answers "who can do what". It is a <strong>simulation</strong> following the roles page, with only the three roles above; it ignores Owner/Contributor, deny assignments and ABAC conditions. Verify for real with <code>az role assignment list</code>.</p>
<pre><code class="language-json">{
  "registry": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow",
  "vaiTro": [
    { "ten": "AcrPull", "hanhDong": ["pull"] },
    { "ten": "AcrPush", "hanhDong": ["pull", "push"] },
    { "ten": "AcrDelete", "hanhDong": ["delete"] }
  ],
  "gan": [
    { "ai": "kubelet-aks", "vaiTro": "AcrPull", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow" },
    { "ai": "ci-pipeline", "vaiTro": "AcrPush", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow" },
    { "ai": "don-dep", "vaiTro": "AcrDelete", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow" },
    { "ai": "app-service-mi", "vaiTro": "AcrPull", "phamVi": "/subscriptions/SUB/resourceGroups/rg-khac/providers/Microsoft.ContainerRegistry/registries/acrkhac" },
    { "ai": "rg-doc-chung", "vaiTro": "AcrPull", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow" }
  ]
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang container-registry-roles
kubelet-aks (AcrPull)                      pull   -&gt; CHO PHÉP
kubelet-aks (AcrPull)                      push   -&gt; TỪ CHỐI
ci-pipeline (AcrPush)                      push   -&gt; CHO PHÉP
ci-pipeline (AcrPush)                      pull   -&gt; CHO PHÉP
ci-pipeline (AcrPush)                      delete -&gt; TỪ CHỐI
don-dep (AcrDelete)                        delete -&gt; CHO PHÉP
don-dep (AcrDelete)                        pull   -&gt; TỪ CHỐI
app-service-mi (AcrPull ở registry KHÁC)   pull   -&gt; TỪ CHỐI
-- gán AcrPull ở cấp resource group rg-labflow: kế thừa xuống registry
rg-doc-chung (AcrPull ở rg) pull -&gt; CHO PHÉP</div>
<p>Reading the result: the kubelet identity (the cluster's machine) can pull but not push; the pipeline can push but not delete; the "cleanup" account can only delete, and cannot even pull. An <code>AcrPull</code> on a <em>different</em> registry does nothing here. That is <strong>least privilege</strong>: one job per identity.</p>

<h3>Attach ACR to AKS without a password</h3>
<p>Recall <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">managed identity</a>: an identity tied to a resource, with Azure rotating the keys. AKS nodes run a component called the <strong>kubelet</strong> (the agent on each cluster machine that fetches images) and it has its own managed identity. The AKS–ACR integration page says the <code>--attach-acr</code> option assigns the <code>AcrPull</code> role to the managed identity of the agent pool, specifically the kubelet identity. There is no <code>imagePullSecret</code> with a password inside the cluster.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pod needs an image</span><span class="lz-d">The manifest says <code>image: acrlabflow….azurecr.io/labflow/api:v1.4.2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">kubelet asks for a token</span><span class="lz-d">It uses the kubelet managed identity; no password in YAML.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">ACR checks the role</span><span class="lz-d">Does it have AcrPull on this registry? If so, the pull is allowed.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pod runs</span><span class="lz-d">Without the role the pod sits in ImagePullBackOff.</span></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
RG="rg-labflow-aks"
AKS="aks-labflow"
ACR="acrlabflow"

az aks update --resource-group "$RG" --name "$AKS" --attach-acr "$ACR"
az aks check-acr --resource-group "$RG" --name "$AKS" --acr "$ACR.azurecr.io"
az aks update --resource-group "$RG" --name "$AKS" --detach-acr "$ACR"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account, and the AKS cluster is built in 5.2) — on your machine you should see:</strong> the <code>--attach-acr</code> command finishes without an error; <code>az aks check-acr</code> reports the cluster can reach the registry (run <code>az aks check-acr --help</code> for the exact syntax); after <code>--detach-acr</code> the registry's role assignment list loses the kubelet's <code>AcrPull</code> row. <strong>Done when:</strong> you see the AcrPull row appear and then disappear in <code>az role assignment list --scope</code> of the registry.</p></div>
<p>Three things the documentation states that an intern must know. One: the person running the command needs high privileges (the page says <code>Owner</code>, Azure account administrator or co-administrator on the subscription), so on a 403 ask someone with rights to run it instead of forcing it. Two: if the registry is in another subscription, use the ACR <strong>resource ID</strong> instead of the name. Three: <code>--attach-acr</code> is <strong>not supported</strong> for registries in "RBAC Registry + ABAC Repository Permissions" mode; in that case assign <code>Container Registry Repository Reader</code> to the kubelet identity.</p>
<p>Other services also pull by identity, with the same principle: App Service uses <code>az webapp identity assign</code>, assigns <code>AcrPull</code>, then sets <code>acrUseManagedIdentityCreds</code> to true with <code>az webapp config set --generic-configurations</code>; the custom-container page adds that ACR must allow the ARM audience token, and if it is off the pull fails with "token validation failed". ACI needs a user-assigned identity (as lesson 4.5 noted).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "AcrPull is assigned but it still fails" because of the wrong identity or the wrong scope.</strong> Two common causes: assigning to the <em>pipeline's</em> identity instead of the <em>kubelet's</em>, and assigning on a different registry. Check with <code>az role assignment list --scope &lt;registry id&gt;</code> and read the principal column. The AKS page also warns that assignments through an Entra group may take time to take effect; wait a while before concluding.</p></div>

<h3>ACR Tasks: build images in the cloud</h3>
<p><strong>ACR Tasks</strong> (build/run tasks of ACR) lets you build images on Azure's machines instead of Docker on your own. The overview page lists the kinds: a <em>quick task</em> (<code>az acr build</code> takes a source folder, builds and pushes), a trigger on commit (and pull request), a trigger on a <strong>base image</strong> change, a timer trigger, and multi-step tasks in YAML. Quick task syntax: <code>az acr build --registry acrlabflow --image labflow/api:v1.4.2 --file Dockerfile .</code>, where the trailing dot is the source folder.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not sign in to Azure) — on your machine you should see:</strong> build logs streaming to the terminal, then a line saying the image was pushed to the registry. <strong>Important note:</strong> the ACR Tasks overview page says verbatim "Azure Container Registry task runs are temporarily paused from Azure free credits". If your subscription uses free credits, <code>az acr build</code> may not run; use <code>docker build</code> + <code>docker push</code> on your machine instead, and read that page before blaming yourself.</p></div>
<p>The base-image trigger is useful when you build on <code>node:22-bookworm-slim</code>: when the base image gets a security patch, the task rebuilds your image. The base-image page lists the conditions: the base image needs a fixed tag; the task must run at least once to "learn" the base image; a base image on Docker Hub or MCR is checked at a random interval of 10–60 minutes, while one in the same registry triggers immediately; and the task watches only the last stage's base image in a multi-stage Dockerfile, not the build stages. Below is LabFlow's Dockerfile and a simulation that reads that very file.</p>
<pre><code class="language-text">FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /src/dist ./dist
COPY --from=build /src/node_modules ./node_modules
USER node
CMD ["node", "dist/server.js"]</code></pre>
<div class="out">MÔ PHỎNG (không phải ACR Tasks thật) — quy tắc theo trang container-registry-tasks-base-images
Dockerfile có 2 dòng FROM: node:22-bookworm-slim AS build | node:22-bookworm-slim
Ảnh nền được theo dõi (giai đoạn cuối): node:22-bookworm-slim
Giai đoạn build-time KHÔNG được theo dõi: build
Có tag cụ thể? có (22-bookworm-slim)
Nguồn ảnh nền: Docker Hub -&gt; kiểm ở khoảng ngẫu nhiên 10–60 phút
Điều kiện: phải chạy task ít nhất một lần để task học ảnh nền.</div>
<p>This is a <strong>simulation</strong> following the base-image page: it only reads the <code>FROM</code> lines, does not build and does not authenticate. To create the task on your machine, <code>az acr task create</code> has the options <code>--base-image-trigger-enabled</code> (default true), <code>--commit-trigger-enabled</code>, <code>--git-access-token</code> and <code>--schedule</code> (printed in the help section above).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green build means it runs".</strong> On 18/08/2026 cuongthai.com built with the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine): build green, push green, swap green, then the backend restarted forever and the API returned 502 for about seven minutes. ACR Tasks also only says "pushed successfully", not "the image runs". You need a gate (start the image, call one route) before you attach the release tag. A tag does not change meaning just because the build is green.</p></div>

<h3>Tags: unique for deployments, and lock the released tag</h3>
<p>ACR's tagging page separates two kinds: <em>stable tags</em> (reused tags such as <code>latest</code>) and <em>unique tags</em> (a different tag per image). The page's recommendation: use stable tags for base images, and <strong>use unique tags for deployments</strong>, especially where the environment scales across several nodes; avoid deploying with stable tags because they keep receiving updates. It also recommends locking a deployed tag with <code>write-enabled false</code>. The sample pipeline below pushes with the build number as tag, followed by code that reads that very file to check the "no latest" rule. That is this lesson's rule, not an Azure Pipelines rule.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]
pool:
  vmImage: ubuntu-24.04
variables:
  imageRepo: labflow/api
steps:
  - task: Docker@2
    displayName: Build and push to ACR
    inputs:
      command: buildAndPush
      containerRegistry: sc-acr-labflow
      repository: $(imageRepo)
      Dockerfile: app/Dockerfile
      tags: |
        $(Build.BuildId)</code></pre>
<div class="out">khoá cấp cao: trigger, pool, variables, steps
bước: Docker@2 · command=buildAndPush · kết nối=sc-acr-labflow
tags: $(Build.BuildId) · không có latest — đúng quy tắc bài</div>
<p>The <code>Docker@2</code> task with <code>command: buildAndPush</code> uses a <em>service connection</em> named <code>sc-acr-labflow</code> pointing at the registry; creating it without secrets is taught in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a>. This lesson does not run the pipeline; the YAML reading above did run for real with js-yaml.</p>

<h3>Scanning and cleaning images</h3>
<p><strong>Scanning.</strong> According to the pages read, scanning images in a registry is a Defender for Containers feature (enabled separately), not a default property of the registry. The Defender for Cloud page says registry image scanning uses Microsoft Defender Vulnerability Management and comes through the Defender for Containers plan; newly pushed or imported images are typically scanned within a few hours, images pushed or pulled in the last 30 days are rescanned daily, and when you delete an image its findings usually disappear within about an hour. That page does not state a price; check Defender's pricing page before enabling it. Reading scan results and patching are taught in depth in the <a href="/courses/cloud-container-security">cloud-container-security</a> course (in preparation).</p>
<p><strong>Cleaning.</strong> A registry bloats because every build creates a new tag. There are four tools, from light to strong: <code>acr purge</code> (preview, run inside <code>az acr run</code> or on a schedule), a <em>retention policy</em> for untagged manifests (Premium, preview, default 7 days, range 0–365), <em>soft delete</em> (preview, all SKUs, keeps items 1–90 days; the page says it cannot be enabled together with the retention policy), and <em>locking</em> images with the write/delete-enabled attributes. Always run <code>--dry-run</code> first, because the page says deleted data cannot be recovered.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ACR="acrlabflow"
PURGE_CMD="acr purge --filter 'labflow/api:.*' --ago 30d --keep 5 --untagged"

az acr run --registry "$ACR" --cmd "$PURGE_CMD --dry-run" /dev/null
az acr task create --name purge-labflow --registry "$ACR" &#92;
  --cmd "$PURGE_CMD" --schedule "0 0 * * *" --context /dev/null</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no registry) — on your machine you should see:</strong> the dry-run prints the list of tags and manifests that WOULD be deleted (same format as a real run but nothing is deleted); the <code>az acr task create</code> command creates a scheduled task. With free credits these commands may be blocked, as noted in the Tasks section. <strong>Done when:</strong> you can read in the dry-run result that the tag <em>currently running in production</em> is not on the delete list.</p></div>
<p>So you can see the logic in advance, here is a simulation reading the file <code>05-kho.json</code> (a fake registry with tags, untagged manifests and one locked tag) with exactly the parameters of the command above. It is <strong>not</strong> <code>acr purge</code>: the rules come from the auto-purge page (<code>--keep</code> retains the N most recent items among those that would be deleted; locked images are skipped), and it ignores concurrency, timeout and shared image layers.</p>
<div class="out">MÔ PHỎNG (không phải acr purge thật) — quy tắc theo trang container-registry-auto-purge
acr purge --filter 'labflow/api:.*' --ago 30d --keep 2 --untagged --dry-run
labflow/api:v1.0.0                 120 ngày  SẼ XOÁ
labflow/api:v1.1.0                  90 ngày  SẼ XOÁ
labflow/api:v1.2.0                  60 ngày  giữ (nằm trong --keep)
labflow/api:v1.3.0                  45 ngày  giữ (nằm trong --keep)
labflow/api:v1.3.1                  20 ngày  giữ (chưa đủ tuổi)
labflow/api:v1.0.1                 100 ngày  BỎ QUA (đã khoá write-enabled=false)
labflow/api@sha256:aa11             75 ngày  SẼ XOÁ (manifest không tag)
labflow/api@sha256:bb22              5 ngày  giữ (chưa đủ tuổi)
labflow/web:v2.0.0                 200 ngày  giữ (không khớp filter)
--dry-run: không xoá gì. Chạy thật thì dữ liệu đã xoá KHÔNG khôi phục được (theo trang).</div>
<p>Notice: <code>v1.3.1</code> is safe because it is under 30 days old; <code>v1.2.0</code> and <code>v1.3.0</code> survive thanks to <code>--keep 2</code>; <code>v1.0.1</code> survives thanks to the lock; <code>labflow/web</code> survives because it does not match the filter. The page also warns: if your systems pull by digest, do not delete untagged manifests, since digests point straight at them.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — cleaning by age without knowing what is running.</strong> Deleting every tag older than 30 days will also delete the stable version running in production if you have not released a newer one for a while. Use <code>--keep</code> (retain at least N versions), lock the running version, run <code>--dry-run</code> and compare with what is deployed before turning on a real delete schedule.</p></div>

<h3>ECR comparison, in detail: sign-in, cleanup, scanning</h3>
<p>You already know the ECR sign-in command; here it sits next to the ACR one so you can see the difference. Note: <code>123456789012</code> is an example account number.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
aws ecr get-login-password --region ap-southeast-1 &#92;
  | docker login --username AWS --password-stdin 123456789012.dkr.ecr.ap-southeast-1.amazonaws.com
az acr login --name acrlabflow</code></pre>
<p>On AWS, <code>aws ecr get-login-password</code> prints a temporary password (a token per region, valid 12 hours per the ECR authentication page) and <code>docker login --username AWS</code> uses it. On Azure, <code>az acr login</code> does both steps and relies on the Entra sign-in you already have. For scanning, ECR has two modes: basic (CVE database, OS packages only) and enhanced (via Amazon Inspector, continuous, including language packages). For cleanup, ECR has a lifecycle policy that takes effect within 24 hours and offers a preview; with ACR you schedule <code>acr purge</code> yourself or enable retention. Both have caching of public images (pull through cache and artifact cache).</p>

<h3>What if…</h3>
<ul>
<li><strong>What if</strong> you enabled the admin user and the password leaks into a pipeline log? Anyone holding it can push images, including a fake image under an old tag. Rotate the password (<code>az acr credential renew</code>), turn the admin user off, and move to identities. The authentication page says a regenerated password takes about 60 seconds to take effect.</li>
<li><strong>What if</strong> you delete the registry? Every image in it goes too; the true source of an image must be the code and Dockerfile in Git (the <a href="/courses/git">git</a> course), not the registry.</li>
<li><strong>What if</strong> two pipelines both push the <code>latest</code> tag? They overwrite each other and you do not know which version is running; that is why you use unique tags. cuongthai.com once had two auto-triggered deploys racing each other (03/07/2026): same lesson, two processes writing to the same place and nobody knows which wins.</li>
<li><strong>What if</strong> the pull fails even though the image exists and <code>AcrPull</code> is assigned? The second most common cause, after a missing <code>AcrPull</code>, is the registry's network. The error is usually a timeout or <code>403</code>/"client with IP … is not allowed access" rather than <code>unauthorized</code>: <em>authentication</em> passed but the <em>network path</em> is blocked. Check in order: (1) <code>az acr show --name &lt;registry&gt; --query "{sku:sku.name, publicNetworkAccess:publicNetworkAccess, defaultAction:networkRuleSet.defaultAction}" -o table</code>: if <code>publicNetworkAccess</code> is <code>Disabled</code>, or <code>defaultAction</code> is <code>Deny</code>, the public door is closed or filtered; (2) <code>az acr network-rule list --name &lt;registry&gt;</code> shows which IP ranges are allowed (firewall rules need Premium); (3) if the registry uses a <strong>private endpoint</strong>, then AKS or App Service must reach it from inside the VNet (VNet integration or a peered network) and resolve the registry name to the private IP through private DNS; pulling from your laptop or from a Microsoft-hosted agent will then fail by design, while a self-hosted agent in the VNet works; (4) from inside the network, <code>az acr check-health --name &lt;registry&gt; --vnet &lt;vnet-id&gt;</code> checks DNS and connectivity. The fix is to change the network (a rule, a private endpoint, DNS), never to re-grant roles or turn on the admin user. A policy may have closed the public network on purpose, so report it and ask before opening it. How private endpoints and private DNS work is in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a>; this lesson does not repeat it.</li>
<li><strong>What if</strong> the registry is in one region and AKS in another? Pulls still work but slower and with extra bandwidth cost; the best-practices page says to co-locate them, or use geo-replication (Premium).</li>
</ul>

<h3>Attacker's corner: swapping the image behind your back (hypothetical) and the Codecov case</h3>
<p>Suppose an attacker obtains the registry's admin password. They do not need to break the cluster: they only push a different image to the exact tag <code>v1.4.2</code>. The next time a pod restarts, the cluster pulls the malicious image and nobody notices. Three layers of defence: turn off the admin user and use identities; <strong>lock</strong> released tags (<code>write-enabled false</code>); deploy by digest or unique tag so changes show up in the deployment history. There is a real case of the same family: <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov (security update, 2021)</a> showed a Bash script downloaded from the internet being modified to send CI environment variables out, so customers had to rotate all their CI secrets. Lesson: everything a pipeline pulls, images included, is a supply chain; and the fewer secrets in CI, the smaller the damage.</p>

<h3>With cuongthai.com: what does ACR replace on one VPS plus scripts, and when is it not needed yet</h3>
<p>cuongthai.com builds images on the home machine, pushes them to a registry (GHCR), and the VPS only pulls and swaps containers with the <code>deploy-nha.sh</code> script; secrets sit in the <code>.env</code> file on the VPS. ACR would replace the job of <em>"giving the server a way to pull images"</em>: a machine on Azure pulls with an identity, so no registry password is stored in <code>.env</code>. But as long as there is one VPS and one operator, GHCR plus a script is still enough and cheap. ACR is worth it when the system runs on Azure (AKS, App Service, ACI), when you need role-based access for several people and pipelines, or when the client requires images to live in their own tenant. The lesson of the 18/08/2026 incident holds for every registry: you need a gate that checks the image runs before release.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Tags and labels:</strong> the registry carries governance tags (owner, environment, cost) and sits in a resource group that follows the convention.</li>
<li><strong>Permissions go to groups or machine identities:</strong> the pipeline has <code>AcrPush</code>, the cluster has <code>AcrPull</code>, nobody uses the admin user.</li>
<li><strong>No long-lived secrets:</strong> the pipeline pushes through a service connection using workload identity federation (lesson 9.4), the cluster pulls with the kubelet identity.</li>
<li><strong>Traceability:</strong> the image tag is the build number or commit id; from an image you can trace to the commit, the PR and the work item in Boards (outsourcing clients often require this).</li>
<li><strong>Policy:</strong> Azure Policy can block registries with the admin user enabled or public network access, so on such projects "cannot pull" often means the network, not the role (see the "What if…" item above, and <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a>); budgets and alerts per subscription.</li>
<li><strong>Intern's first week:</strong> you usually have only Reader or Contributor on one client resource group. The right move: read <code>az acr repository show-tags</code>, read <code>az role assignment list</code>, and report back with evidence instead of editing permissions yourself.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) What is ACR and which AWS service does it match? How do you push an image?</strong> Model answer: ACR is Azure's private container image registry, matching ECR; create the registry, <code>az acr login --name …</code>, tag the image as <code>&lt;login-server&gt;/&lt;repo&gt;:&lt;tag&gt;</code>, <code>docker push</code>. Follow-up: "Why not use the admin user?" — a shared password, no traceability, cannot be revoked per person. Common mistake: confusing the registry name with the login server, or using uppercase.</p>
<p><strong>2. (Intern → 1 year) How does AKS pull from ACR with no password?</strong> Model answer: <code>az aks update --attach-acr</code> assigns <code>AcrPull</code> to the kubelet managed identity; the manifest only names the image. Follow-up: "A pod is stuck in ImagePullBackOff, what do you check?" — is the image in the registry, is the role assigned to the right identity on the right registry, is the registry in ABAC mode. Common mistake: assigning to the pipeline identity instead of the kubelet.</p>
<p><strong>3. (1–2 years) Design a tagging and cleanup convention for LabFlow.</strong> Model answer: unique tag per build number, lock released tags, deploy a specific tag or digest, clean with <code>acr purge</code> using <code>--keep</code> and <code>--dry-run</code>, keep the running version. Follow-up: "Why not deploy latest?" — it changes meaning over time, several nodes may pull different versions, and rollback is not certain. Common mistake: cleaning by age and deleting the running version too.</p>
<p><strong>4. (3+ years) A pipeline pushes to ACR without secrets: how, and what risk remains?</strong> Model answer: a service connection with workload identity federation, <code>AcrPush</code> only on that registry, unique tags, Defender scanning, locked release tags, Azure Policy blocking the admin user. Follow-up: "What risk is left?" — a malicious or outdated base image (use base-image triggers and scanning), a hijacked pipeline (least privilege), tags overwritten if not locked. Common mistake: thinking "no password" means no risk.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-5-1-acr/02-ten-anh.mjs</code> (you need a working folder set up like the lesson; see lesson 0.1). Change one reference in the <code>refs</code> array to a name with 4 characters and watch the line that reports whether the registry name is valid (the program prints its messages in Vietnamese).</li>
<li>Edit <code>chay/azd-5-1-acr/05-kho.json</code>: change <code>keep</code> from 2 to 4, run <code>node chay/azd-5-1-acr/05-purge-sim.mjs</code> and explain why <code>v1.1.0</code> changes status.</li>
<li>Edit <code>03-rbac.json</code>: assign <code>AcrPush</code> to <code>kubelet-aks</code>; run <code>03-rbac-sim.mjs</code> and say why this violates least privilege.</li>
<li>If you already have a budget and alert: run <code>lab.sh</code> block by block, capture the five points in the callout, then <strong>always</strong> run <code>lab-don.sh</code>, that is, the single command <code>az group delete --name rg-labflow-acr-lab --yes --no-wait</code> (a registry is billed per day for as long as it exists).</li>
</ol><p><strong>Done when:</strong> (a) step 2 lets you explain what <code>--keep</code> does; (b) step 3 shows <code>kubelet-aks</code> can push and you can say why it should not; (c) <code>az group exists --name rg-labflow-acr-lab</code> returns <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ACR (Azure Container Registry)</span><span class="v">Azure's private container image registry, the counterpart of ECR</span></div>
<div class="kv"><span class="k">Repository</span><span class="v">the set of versions of one image, for example labflow/api</span></div>
<div class="kv"><span class="k">Digest</span><span class="v">the sha256 of the manifest; it never changes, unlike a tag</span></div>
<div class="kv"><span class="k">AcrPull / AcrPush / AcrDelete</span><span class="v">three Azure RBAC roles for the registry's data operations</span></div>
<div class="kv"><span class="k">Kubelet identity</span><span class="v">the managed identity AKS nodes use to pull images</span></div>
<div class="kv"><span class="k">ACR Tasks</span><span class="v">builds and runs images in the cloud, with commit, base-image and timer triggers</span></div>
<div class="kv"><span class="k">Admin user</span><span class="v">one shared registry password, off by default, best avoided</span></div>
<div class="kv"><span class="k">acr purge</span><span class="v">a command that deletes tags and manifests by filter, in preview</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>ACR is Azure's private image registry; the registry name is unique across Azure and the login server comes from az acr show, never hand-assembled.</li>
<li>People use az acr login (Entra token, 3 hours); machines use a managed identity or pipeline identity; the admin user is off by default and should stay off.</li>
<li>Three data roles: AcrPull pulls, AcrPush pushes and pulls, AcrDelete deletes; one job per identity.</li>
<li>az aks update --attach-acr assigns AcrPull to the kubelet identity; it needs high privileges and does not work with the registry's ABAC mode.</li>
<li>ACR Tasks builds in the cloud and has a base-image trigger, but a green build does not mean the image runs, and tasks may be paused for free credits.</li>
<li>Deploy with unique tags, lock released tags, clean with acr purge using --keep and --dry-run, and scan with Defender before trusting an image.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Azure Container Registry — documentation</span><span class="lc-sub">Official index: SKUs, authentication, Tasks, cleanup.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/container-registry-authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Authenticate with ACR</span><span class="lc-sub">The table of sign-in options, az acr login, the admin user.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/cluster-container-registry-integration" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Integrate AKS with ACR</span><span class="lc-sub">attach-acr, the AcrPull role and the limits.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">ACR Tasks — overview</span><span class="lc-sub">Quick tasks, triggers, the note about free credits.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/compute" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure: compute comparison</span><span class="lc-sub">The ECR ↔ ACR row and the container services.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">CI supply chain and secrets in environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Kho ảnh container (ACR)</span>
<h2>Azure Container Registry: đẩy ảnh lên bằng danh tính của bạn, để AKS kéo về mà không ai cầm mật khẩu, và dọn kho trước khi nó phình ra</h2>
<p class="lead">Bài này trả lời một câu: ảnh Docker của LabFlow nằm ở đâu trên Azure, ai được đẩy lên, ai được kéo về, và bằng cách nào mà không phải cất một mật khẩu nào? Đó là <strong>Azure Container Registry</strong> (viết tắt <strong>ACR</strong>, tạm dịch: kho ảnh container của Azure). Học xong, bạn tạo được một registry, đăng nhập bằng <code>az acr login</code>, đẩy và kéo ảnh, gán đúng vai trò <code>AcrPull</code> cho danh tính của máy (không dùng mật khẩu), biết lệnh gắn ACR cho AKS, biết <strong>ACR Tasks</strong> (build ảnh ngay trên cloud) làm gì, và dọn ảnh cũ có kiểm soát. Mọi thứ trong lab nằm trong một resource group riêng để xoá bằng một lệnh.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-5-1-acr/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-5-1-acr/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-1-ecr">Cloud AWS 7.1 — ECR: kho ảnh riêng</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — Tag thì di chuyển, digest thì không</a> và <a href="/courses/docker/learn?lessonSlug=dk-3-3-registry">3.3 — Registry: Hub, GHCR và của riêng bạn</a>: bạn đã biết registry là nơi lưu và phát ảnh, tag có thể bị gắn sang ảnh khác còn digest thì không đổi. Bài này không dạy lại những ý đó. Nó chỉ chỉ ra chỗ ACR khác ECR: danh tính đăng nhập, tên vai trò, cách gắn với AKS, Tasks và cách dọn.</p></div>
<p>Nền cần có: danh tính và vai trò ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>, managed identity ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>, App Service và ảnh container ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">bài 4.3</a>, container chạy ngắn ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-5-aci">bài 4.5</a>. Bài sau, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2</a>, sẽ dạy AKS; ở đây chỉ phần "AKS kéo ảnh từ ACR".</p>

<h3>Tuần đầu thực tập: "ảnh đẩy lên rồi mà cụm vẫn báo không kéo được" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing cho khách dùng Azure. Mentor đưa bạn quyền Contributor trên một resource group và nhờ: "Pipeline đã đẩy ảnh <code>labflow/api</code> lên ACR, nhưng pod trên AKS báo không kéo được ảnh. Em xem giúp." Bạn sẽ phải trả lời ba câu theo thứ tự: (1) ảnh có thật sự nằm trong registry đó, đúng tên, đúng tag không; (2) danh tính nào của cụm đang đi kéo, và nó có vai trò <code>AcrPull</code> ở registry chưa; (3) ai có quyền gán vai trò. Nếu (1) và (2) đều ổn thì thêm câu kiểm thứ tư: mạng của registry (xem mục "Nếu… thì sao" về mạng bị chặn ở dưới). Câu (3) hay làm intern bất ngờ: gán vai trò cần quyền cao hơn Contributor, nên việc của bạn là chẩn đoán đúng rồi nhờ người có quyền chạy một lệnh. Bài này cho bạn đủ hình dung để làm cả ba bước.</p>

<h3>Bảng đối chiếu ECR ↔ ACR</h3>
<p>Trang chính thức <em>AWS to Azure services comparison – compute</em> ghi: Amazon ECR tương ứng Azure Container Registry, kèm ghi chú "cả hai hỗ trợ quét lỗ hổng, sao chép địa lý và mạng riêng". Các hàng còn lại là <strong>cách dạy của bài</strong>, ghép theo vai trò và theo các trang tài liệu đọc ngày 09/12/2026.</p>
<table><thead><tr><th>Việc cần làm</th><th>AWS (đã học)</th><th>Azure (bài này)</th><th>Khác ở đâu</th></tr></thead><tbody>
<tr><td>Kho ảnh riêng</td><td>ECR</td><td>ACR</td><td>Địa chỉ ECR chứa số tài khoản và region; địa chỉ ACR chứa tên registry bạn đặt (duy nhất toàn Azure)</td></tr>
<tr><td>Đăng nhập Docker</td><td><code>aws ecr get-login-password</code> rồi <code>docker login</code>; token theo region, hiệu lực 12 giờ</td><td><code>az acr login</code>; token Entra hiệu lực 3 giờ</td><td>ACR dùng chính danh tính Entra của bạn, không có bước "lấy mật khẩu" riêng</td></tr>
<tr><td>Quyền kéo / đẩy</td><td>Chính sách IAM</td><td>Vai trò Azure RBAC: <code>AcrPull</code>, <code>AcrPush</code>, <code>AcrDelete</code></td><td>Gán ở phạm vi registry (hoặc cao hơn, kế thừa xuống)</td></tr>
<tr><td>Quét lỗ hổng</td><td>Basic hoặc enhanced (Amazon Inspector)</td><td>Defender for Containers (quét bằng Microsoft Defender Vulnerability Management)</td><td>Ở ACR đây là dịch vụ của Defender for Cloud, bật riêng; xem trang giá</td></tr>
<tr><td>Dọn ảnh cũ</td><td>Lifecycle policy (JSON, rule, ảnh hết hạn trong 24 giờ)</td><td><code>acr purge</code> (preview), retention policy (Premium, preview), soft delete (preview)</td><td>ACR không có "một chính sách JSON"; bạn chạy lệnh có lịch hoặc bật chính sách riêng</td></tr>
<tr><td>Kéo ảnh công khai qua kho mình</td><td>Pull through cache</td><td>Artifact cache (cache rule)</td><td>Cả hai cache ảnh từ Docker Hub và nhiều registry khác</td></tr>
</tbody></table>

<h3>Liên tưởng: nhà kho có thẻ ra vào</h3>
<p>Hãy nghĩ registry là một <strong>nhà kho</strong>. Mỗi <strong>repository</strong> (kho con theo tên ảnh) là một dãy kệ cho một sản phẩm: <code>labflow/api</code>, <code>labflow/web</code>. Mỗi phiên bản là một thùng trên kệ. <strong>Tag</strong> (nhãn phiên bản) là nhãn dán ngoài thùng, bóc ra dán sang thùng khác được. <strong>Digest</strong> (mã băm nội dung) là số seri khắc vào chính thùng, không ai đổi được. Thẻ ra vào của nhân viên chia hai loại: thẻ <code>AcrPull</code> chỉ được lấy hàng ra, thẻ <code>AcrPush</code> được nhập hàng vào và lấy ra. Máy của cụm AKS mang thẻ chỉ-lấy-hàng; pipeline mang thẻ nhập-hàng. Không ai cần cầm chìa khoá kho trong túi.</p>

<h3>Giải phẫu một tên ảnh trên ACR</h3>
<p>Một tham chiếu đầy đủ có dạng <code>&lt;login-server&gt;/&lt;repository&gt;:&lt;tag&gt;</code> hoặc <code>&lt;login-server&gt;/&lt;repository&gt;@&lt;digest&gt;</code>. Theo trang khái niệm của ACR, repository có thể có "namespace" kiểu <code>labflow/api</code>, nhưng registry quản lý các repository độc lập chứ không theo cây thư mục. Tên registry phải duy nhất trong Azure và gồm 5–50 ký tự chữ thường hoặc số (trang quickstart Azure CLI). Chương trình nhỏ dưới đây tách tên ảnh và kiểm quy tắc tên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">login server</span><span class="lz-v">acrlabflow4821.azurecr.io — địa chỉ kho; lấy bằng <code>az acr show --query loginServer</code></span></div>
<div class="lz-layer"><span class="lz-k">repository</span><span class="lz-v">labflow/api — một "dãy kệ", có thể có dấu / trong tên</span></div>
<div class="lz-layer"><span class="lz-k">tag hoặc digest</span><span class="lz-v">:v1.4.2 (nhãn, có thể gắn lại) hoặc @sha256:… (mã băm, bất biến)</span></div>
</div>
<div class="out">acrlabflow4821.azurecr.io/labflow/api:v1.4.2
  server=acrlabflow4821.azurecr.io repo=labflow/api tag=v1.4.2 digest=null
  tên registry hợp lệ: true · kiểu tham chiếu: tag (có thể bị ghi đè nếu không khoá)
acrlabflow4821.azurecr.io/labflow/api@sha256:ab12ab1…
  server=acrlabflow4821.azurecr.io repo=labflow/api tag=null digest=sha256:ab12ab1…
  tên registry hợp lệ: true · kiểu tham chiếu: digest (bất biến)
acrlabflow4821.azurecr.io/labflow/web:latest
  server=acrlabflow4821.azurecr.io repo=labflow/web tag=latest digest=null
  tên registry hợp lệ: true · kiểu tham chiếu: tag latest (di chuyển)
ACR-LabFlow.azurecr.io/labflow/web:v1
  server=ACR-LabFlow.azurecr.io repo=labflow/web tag=v1 digest=null
  tên registry hợp lệ: false · kiểu tham chiếu: tag (có thể bị ghi đè nếu không khoá)</div>
<p>Dòng cuối ra <code>false</code> vì tên có chữ hoa và dấu gạch ngang. Một chi tiết trung thực: tuỳ chọn <code>--dnl-scope</code> của <code>az acr create</code> (đang preview) có thể thêm một chuỗi băm vào tên miền của registry, nên login server thật có thể khác tên bạn đặt. Vì vậy <strong>đừng tự ghép</strong> login server; luôn lấy nó từ <code>az acr show</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tự ghép tên login server hoặc viết hoa tên ảnh.</strong> Trang tài liệu dặn luôn dùng tên đầy đủ viết thường khi <code>docker login</code> và khi gắn tag. Lấy login server bằng <code>az acr show --name … --query loginServer --output tsv</code> rồi đặt vào biến; đừng gõ tay trong pipeline.</p></div>

<h3>Ba bậc SKU: chọn theo tính năng, không theo cảm giác</h3>
<p><strong>SKU</strong> (gói dịch vụ) của ACR có ba bậc: Basic, Standard, Premium. Trang SKU chính thức ghi rõ: tính năng riêng của Premium gồm private link (endpoint riêng), geo-replication (sao chép kho sang nhiều vùng), content trust, khoá do khách quản lý, retention policy cho manifest không tag, và agent pool riêng cho Tasks. Truy cập ẩn danh để pull có ở Standard và Premium; artifact cache có ở cả ba bậc. Với LabFlow thử nghiệm, Basic đủ. Giá và dung lượng gồm sẵn đổi theo thời gian, nên bài không chép số: xem trang giá và trang SKU. Bạn có thể đổi bậc sau này miễn là dung lượng tối đa của bậc mới chứa được dữ liệu hiện có.</p>
<p>Còn hai lời khuyên từ trang best practices: đặt registry <strong>cùng region</strong> với nơi chạy container, và cho registry một <strong>resource group riêng</strong> khi dùng chung nhiều dự án.</p>

<h3>az acr login: đăng nhập bằng danh tính Entra, không mật khẩu registry</h3>
<p>Có bốn cách đăng nhập, theo bảng "Authentication options" của trang xác thực: danh tính Entra của từng người (<code>az acr login</code>), service principal (thẻ của nhà thầu, mật khẩu mặc định hết hạn sau 1 năm), managed identity (thẻ gắn liền với dịch vụ Azure), và <strong>admin user</strong> (một tài khoản chung cho cả registry, luôn có quyền đẩy và kéo, mặc định tắt). Trang ghi: tài khoản admin có toàn quyền nên chỉ bật khi thật cần, và đừng chia sẻ giữa nhiều người. Với người, dùng <code>az acr login</code>. Cơ chế: lệnh dùng Docker client đặt một token Entra vào tệp cấu hình Docker; token này sống <strong>3 giờ</strong>, hết hạn thì chạy lại lệnh. Nếu máy không có Docker daemon (ví dụ Cloud Shell), thêm <code>--expose-token</code> để in token ra rồi tự đưa cho <code>docker login</code> với tên người dùng toàn số không (<code>00000000-0000-0000-0000-000000000000</code>), mật khẩu là token.</p>
<p><strong>Không có Docker daemon, hoặc đang ở CI?</strong> Cùng công tắc đó là câu trả lời chuẩn. Lệnh <code>az acr login --name &lt;registry&gt; --expose-token</code> (đã kiểm bằng <code>az acr login --help</code>: "Expose refresh token instead of automatically logging in through Docker CLI") in token ra dạng JSON thay vì đụng vào Docker. Đưa token cho công cụ nhận mật khẩu qua stdin, ví dụ <code>docker login &lt;login-server&gt; --username 00000000-0000-0000-0000-000000000000 --password-stdin</code> (hoặc lệnh login tương đương của <code>podman</code>/<code>skopeo</code>/<code>helm</code>). Token này cũng ngắn hạn, khoảng <strong>3 giờ</strong> như token của <code>az acr login</code> thường, nên mỗi lần chạy pipeline hãy xin token mới và đừng cất nó thành secret. Người chạy lệnh phải đã đăng nhập bằng <code>az login</code> (ở CI: danh tính của chính pipeline) và có <code>AcrPush</code> hoặc <code>AcrPull</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">az login</span><span class="lz-d">Bạn chứng minh mình là ai với Entra ID (bài 2.1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">az acr login</span><span class="lz-d">Entra đổi danh tính đó lấy token cho registry; lệnh đặt token vào cấu hình Docker.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">docker push / pull</span><span class="lz-d">Registry kiểm token và kiểm vai trò Azure RBAC của bạn trên registry.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sau 3 giờ</span><span class="lz-d">Token hết hạn; lệnh docker báo từ chối cho tới khi đăng nhập lại.</span></div>
</div>
<p>Bước 4 là chỗ dễ vấp với job dài. Đoạn mô phỏng dưới đây dựng một registry giả ở <code>127.0.0.1</code> (cổng 20450) và thu hạn token từ 3 giờ xuống 1,5 giây để bạn <em>thấy</em> hiện tượng: lớp đầu kéo được, lớp sau bị 401, đăng nhập lại thì chạy tiếp. Đây là <strong>mô phỏng giao thức registry</strong>, không phải ACR; nó bỏ qua chữ ký token, phạm vi và lớp ảnh thật.</p>
<div class="out">MÔ PHỎNG: registry giả, token sống 1500 ms (ACR thật: 3 giờ)
1) không token        -&gt; HTTP 401 | WWW-Authenticate: Bearer realm="http://127.0.0.1:20450/token"
2) xin token          -&gt; tok1
3) pull lớp 1         -&gt; HTTP 200
4) sau 2 giây, lớp 2  -&gt; HTTP 401 (token cũ hết hạn giữa chừng)
5) đăng nhập lại      -&gt; tok2 -&gt; HTTP 200</div>
<p>Với máy chạy pipeline thì không nên dựa vào <code>az acr login</code> của một người: dùng danh tính của chính pipeline (bài 9.4) hoặc managed identity, mỗi lần chạy xin token mới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật admin user "cho nhanh".</strong> Admin user là một mật khẩu chung, không ghi được "ai" đã đẩy ảnh, và không thu hồi được riêng từng người. Nó mặc định tắt; đừng bật chỉ để một lệnh chạy qua. Trang xác thực có nói đây là cách một số kịch bản portal (ví dụ triển khai thẳng sang ACI hay Container Apps từ giao diện) vẫn đang cần; nếu gặp cảnh đó, bật tạm rồi tắt, và ghi lại.</p></div>

<h3>Chạy thử từng bước: tạo registry, đẩy ảnh, nhập ảnh, khoá tag, gán AcrPull</h3>
<p>Tất cả chạy trên tài khoản Azure của <em>bạn</em> (lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>; ngân sách và cảnh báo ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>). Máy soạn bài không đăng nhập Azure, không dùng Docker và không gọi mạng, nên đây là <strong>lệnh cho bạn gõ</strong>, không có output giả. Trước hết là phần chạy thật được ở máy soạn: cú pháp lệnh trong Azure CLI 2.93.0 (chỉ <code>--help</code>), để bạn biết tuỳ chọn nào có thật.</p>
<div class="out">== az acr login
--expose-token -t : Expose refresh token instead of automatically logging in through Docker CLI.
--name -n [Required] : The name of the container registry. It should be specified in lower case. You can configure the default registry name using &#96;az configure --default
== az acr build
--registry -r [Required] : The name of the container registry. It should be specified in lower case. You can configure the default registry name using &#96;az configure --def
--image -t : The name and tag of the image using the format: '-t repo/image:tag'. Multiple tags are supported by passing -t multiple times.
--no-push : Indicates whether the image built should be pushed to the registry.
--file -f : The relative path of the the docker file to the source code root folder. Default to 'Dockerfile'.
== az acr task create
--base-image-trigger-enabled : Indicates whether the base image trigger is enabled. Allowed values: false, true. Default: True.
--schedule : Schedule for a timer trigger represented as a cron expression. An optional trigger name can be specified using &#96;--schedule name:schedule&#96; format. Multiples s
--assign-identity : Assign managed identities to the task. Use '[system]' to refer to the system-assigned identity or a resource ID to refer to a user-assigned identity. 
== az acr import
--source [Required] : Source image name or fully qualified source containing the registry login server. If &#96;--registry&#96; is used, &#96;--source&#96; will always be interpreted as 
--image -t : The name and tag of the image using the format: '-t repo/image:tag'. Multiple tags are supported by passing -t multiple times.
--force : Overwrite the existing tag of the image to be imported.
== az acr repository update
--write-enabled : Indicates whether write or delete operation is allowed. Allowed values: false, true.
--delete-enabled : Indicates whether delete operation is allowed. Allowed values: false, true.
== az acr config retention update
--days : The number of days to retain an untagged manifest after which it gets purged (Range: 0 to 365). Value "0" will delete untagged manifests immediately. Default: 7.
--type [Required] : The type of retention policy. Allowed values: UntaggedManifests.</div>
<p>Dòng đầu mỗi nhóm là mô tả do chính Azure CLI in; tôi chỉ cắt cho vừa. Giờ đến lab (tệp <code>lab.sh</code>; cuối mỗi lab có <code>lab-don.sh</code>).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB (loại 2: chạy trên tài khoản Azure của BẠN). Đã đặt ngân sách + cảnh báo ở bài 1.4 chưa?
set -euo pipefail
RG="rg-labflow-acr-lab"
LOC="&#36;{LOC:-southeastasia}"            # đổi nếu vùng này không hợp với subscription của bạn
ACR="acrlabflow&#36;{RANDOM}&#36;{RANDOM}"     # 5–50 ký tự chữ thường/số, duy nhất toàn Azure

az group create --name "$RG" --location "$LOC" --tags owner=intern env=lab cost=acr-lab

# 1) Tạo registry. Không bật admin user (mặc định đã tắt: kiểm lại bằng dòng dưới).
az acr create --resource-group "$RG" --name "$ACR" --sku Basic
az acr show --name "$ACR" --query "{server:loginServer,admin:adminUserEnabled,sku:sku.name}" --output table
LOGIN_SERVER="$(az acr show --name "$ACR" --query loginServer --output tsv)"

# 2) Đẩy một ảnh bằng Docker (đăng nhập bằng danh tính Entra của bạn, token ~3 giờ)
az acr login --name "$ACR"
docker pull mcr.microsoft.com/azuredocs/aci-helloworld
docker tag mcr.microsoft.com/azuredocs/aci-helloworld "$LOGIN_SERVER/labflow/hello:v1"
docker push "$LOGIN_SERVER/labflow/hello:v1"
az acr repository list --name "$ACR" --output table
az acr repository show-tags --name "$ACR" --repository labflow/hello --output table

# 3) Nhập thêm ảnh KHÔNG cần Docker cục bộ, rồi khoá tag đã "phát hành"
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:v2
az acr repository update --name "$ACR" --image labflow/hello:v1 --write-enabled false

# Thử ghi đè tag đã khoá: PHẢI thất bại
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:v1 --force &#92;
  || echo "Bị chặn, đúng như mong đợi"

# 4) Danh tính chỉ-được-kéo: user-assigned managed identity + vai trò AcrPull ở phạm vi registry
az identity create --resource-group "$RG" --name id-labflow-pull
PRINCIPAL_ID="$(az identity show --resource-group "$RG" --name id-labflow-pull --query principalId --output tsv)"
ACR_ID="$(az acr show --name "$ACR" --query id --output tsv)"
az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal &#92;
  --role AcrPull --scope "$ACR_ID"
az role assignment list --scope "$ACR_ID" --query "[].{role:roleDefinitionName,type:principalType}" --output table

# 5) (Tuỳ chọn) ACR Tasks: có thể bị tạm dừng với tín dụng miễn phí, xem trang tasks-overview
# az acr build --registry "$ACR" --image labflow/hello:v3 --file Dockerfile .
echo "Registry: $ACR — nhớ chạy lab-don.sh khi xong."</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure và không dùng Docker) — trên máy bạn, cần thấy:</strong> (1) <code>az acr show</code> in bảng có login server dạng <code>…azurecr.io</code>, <code>adminUserEnabled</code> là <code>false</code> và SKU là <code>Basic</code>; (2) <code>az acr login</code> in dòng đăng nhập thành công, <code>docker push</code> đẩy các lớp rồi in digest <code>sha256:…</code>; (3) <code>az acr repository list</code> có <code>labflow/hello</code> và <code>show-tags</code> có <code>v1</code>; sau bước import có thêm <code>v2</code>; (4) lệnh đẩy hoặc nhập đè lên tag <code>v1</code> đã khoá phải bị chặn (trang image-lock ghi <code>write-enabled false</code> chặn ghi); (5) bảng role assignment có một dòng <code>AcrPull</code> kiểu <code>ServicePrincipal</code>. <strong>Đạt khi:</strong> bạn chụp lại được năm điểm trên và <code>adminUserEnabled</code> vẫn là false.</p></div>
<p>Các tệp <code>.sh</code> của bài đều qua shellcheck (chạy thật ở máy soạn):</p>
<div class="out">shellcheck thoát với mã 0 (0 = không cảnh báo) cho 7 tệp .sh</div>
<div class="callout ok"><p>Kéo ảnh công khai từ Docker Hub vào registry của mình bằng <code>az acr import</code> không cần Docker cục bộ; trang import ghi cần vai trò <code>Container Registry Data Importer and Data Reader</code> trên registry đích. Trang best practice của public content còn khuyên đăng nhập Docker Hub để tránh giới hạn tốc độ kéo.</p></div>

<h3>Quyền: AcrPull, AcrPush, AcrDelete và gán ở đâu</h3>
<p>Theo trang vai trò của ACR, <code>AcrPull</code> cấp quyền chỉ-đọc ở mặt phẳng dữ liệu để kéo ảnh; <code>AcrPush</code> cho đẩy và kéo, quản lý tag; <code>AcrDelete</code> cho xoá artifact và tag trên mọi repository. Hai điều cần nhớ: vai trò quản trị như <code>Container Registry Contributor and Data Access Configuration Administrator</code> quản lý cấu hình registry nhưng <em>không</em> gồm đẩy/kéo ảnh; và để <strong>gán</strong> vai trò, bạn cần <code>Owner</code> hoặc <code>Role Based Access Control Administrator</code> trên registry. Registry còn có hai "chế độ gán quyền": <em>RBAC Registry Permissions</em> (vai trò áp cho cả registry) và <em>RBAC Registry + ABAC Repository Permissions</em> (vai trò theo từng repository, như <code>Container Registry Repository Reader</code>). Phạm vi gán kế thừa xuống như bài 2.2 đã dạy: gán <code>AcrPull</code> ở resource group thì mọi registry trong đó cho phép kéo.</p>
<p>Đoạn mô phỏng sau đọc tệp <code>03-rbac.json</code> (in ngay dưới) và trả lời "ai làm được gì". Nó là <strong>mô phỏng</strong> theo trang vai trò, chỉ có ba vai trò trên; nó bỏ qua Owner/Contributor, deny assignment và điều kiện ABAC. Kiểm thật bằng <code>az role assignment list</code>.</p>
<pre><code class="language-json">{
  "registry": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow",
  "vaiTro": [
    { "ten": "AcrPull", "hanhDong": ["pull"] },
    { "ten": "AcrPush", "hanhDong": ["pull", "push"] },
    { "ten": "AcrDelete", "hanhDong": ["delete"] }
  ],
  "gan": [
    { "ai": "kubelet-aks", "vaiTro": "AcrPull", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow" },
    { "ai": "ci-pipeline", "vaiTro": "AcrPush", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow" },
    { "ai": "don-dep", "vaiTro": "AcrDelete", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow" },
    { "ai": "app-service-mi", "vaiTro": "AcrPull", "phamVi": "/subscriptions/SUB/resourceGroups/rg-khac/providers/Microsoft.ContainerRegistry/registries/acrkhac" },
    { "ai": "rg-doc-chung", "vaiTro": "AcrPull", "phamVi": "/subscriptions/SUB/resourceGroups/rg-labflow" }
  ]
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang container-registry-roles
kubelet-aks (AcrPull)                      pull   -&gt; CHO PHÉP
kubelet-aks (AcrPull)                      push   -&gt; TỪ CHỐI
ci-pipeline (AcrPush)                      push   -&gt; CHO PHÉP
ci-pipeline (AcrPush)                      pull   -&gt; CHO PHÉP
ci-pipeline (AcrPush)                      delete -&gt; TỪ CHỐI
don-dep (AcrDelete)                        delete -&gt; CHO PHÉP
don-dep (AcrDelete)                        pull   -&gt; TỪ CHỐI
app-service-mi (AcrPull ở registry KHÁC)   pull   -&gt; TỪ CHỐI
-- gán AcrPull ở cấp resource group rg-labflow: kế thừa xuống registry
rg-doc-chung (AcrPull ở rg) pull -&gt; CHO PHÉP</div>
<p>Đọc kết quả: danh tính của kubelet (máy của cụm) kéo được, đẩy thì không; pipeline đẩy được nhưng không xoá được; tài khoản "dọn dẹp" chỉ xoá, thậm chí không kéo được. Vai trò <code>AcrPull</code> ở một registry <em>khác</em> không giúp gì cho registry này. Đó là <strong>quyền tối thiểu</strong>: mỗi danh tính một việc.</p>

<h3>Gắn ACR cho AKS không cần mật khẩu</h3>
<p>Nhớ lại <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">managed identity</a>: danh tính gắn liền với tài nguyên, Azure tự xoay khoá. Nút của AKS chạy một thành phần tên <strong>kubelet</strong> (tác nhân trên mỗi máy của cụm, đi kéo ảnh) và nó có một managed identity riêng. Trang tích hợp AKS–ACR ghi: lệnh <code>--attach-acr</code> gán vai trò <code>AcrPull</code> cho managed identity của agent pool, cụ thể là kubelet identity. Không có <code>imagePullSecret</code> chứa mật khẩu trong cụm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod cần ảnh</span><span class="lz-d">Manifest ghi <code>image: acrlabflow….azurecr.io/labflow/api:v1.4.2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">kubelet xin token</span><span class="lz-d">Dùng kubelet managed identity, không có mật khẩu trong YAML.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ACR kiểm vai trò</span><span class="lz-d">Có AcrPull ở registry này không? Có thì cho kéo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Pod chạy</span><span class="lz-d">Không có vai trò thì pod kẹt ở ImagePullBackOff.</span></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
RG="rg-labflow-aks"
AKS="aks-labflow"
ACR="acrlabflow"

az aks update --resource-group "$RG" --name "$AKS" --attach-acr "$ACR"
az aks check-acr --resource-group "$RG" --name "$AKS" --acr "$ACR.azurecr.io"
az aks update --resource-group "$RG" --name "$AKS" --detach-acr "$ACR"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, và bài AKS dựng ở 5.2) — trên máy bạn, cần thấy:</strong> lệnh <code>--attach-acr</code> hoàn tất không báo lỗi; <code>az aks check-acr</code> báo cụm truy cập được registry (cú pháp chính xác chạy <code>az aks check-acr --help</code>); sau <code>--detach-acr</code> thì danh sách role assignment của registry mất dòng <code>AcrPull</code> của kubelet. <strong>Đạt khi:</strong> bạn thấy dòng AcrPull xuất hiện rồi biến mất ở <code>az role assignment list --scope</code> của registry.</p></div>
<p>Ba điều trang tài liệu nêu mà intern phải biết. Một: người chạy lệnh cần quyền cao (trang ghi <code>Owner</code>, Azure account administrator hoặc co-administrator trên subscription), nên khi gặp lỗi 403 thì xin người có quyền chạy, đừng cố. Hai: nếu registry ở subscription khác, dùng <strong>resource ID</strong> của ACR thay cho tên. Ba: <code>--attach-acr</code> <strong>không hỗ trợ</strong> registry ở chế độ "RBAC Registry + ABAC Repository Permissions"; khi đó gán vai trò <code>Container Registry Repository Reader</code> cho kubelet identity.</p>
<p>Các dịch vụ khác cũng kéo ảnh bằng danh tính, cùng nguyên tắc: App Service dùng <code>az webapp identity assign</code>, gán <code>AcrPull</code>, rồi đặt <code>acrUseManagedIdentityCreds</code> thành true bằng <code>az webapp config set --generic-configurations</code>; trang cấu hình container tuỳ chỉnh ghi thêm là ACR phải cho phép token ARM audience, nếu tắt thì kéo ảnh lỗi "token validation failed". ACI cần user-assigned identity (như bài 4.5 đã nêu).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "AcrPull đã gán mà vẫn lỗi" vì gán sai danh tính hoặc sai phạm vi.</strong> Hai nguyên nhân hay gặp: gán cho danh tính của <em>pipeline</em> thay vì của <em>kubelet</em>, và gán ở một registry khác. Hãy kiểm bằng <code>az role assignment list --scope &lt;id registry&gt;</code> và đọc cột principal. Trang AKS cũng cảnh báo gán qua Entra group có thể chậm hiệu lực; chờ một lúc trước khi kết luận.</p></div>

<h3>ACR Tasks: build ảnh ngay trên cloud</h3>
<p><strong>ACR Tasks</strong> (các tác vụ build/chạy của ACR) cho phép dựng ảnh bằng máy của Azure thay vì Docker ở máy bạn. Trang tổng quan nêu các kiểu: <em>quick task</em> (<code>az acr build</code> lấy một thư mục nguồn, build và đẩy luôn), trigger khi commit (và pull request), trigger khi <strong>ảnh nền</strong> (base image) đổi, trigger theo lịch (timer), và multi-step task bằng YAML. Cú pháp quick task: <code>az acr build --registry acrlabflow --image labflow/api:v1.4.2 --file Dockerfile .</code>, dấu chấm cuối là thư mục nguồn.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> log build chảy về terminal, rồi một dòng báo ảnh đã đẩy vào registry. <strong>Lưu ý quan trọng:</strong> trang tổng quan ACR Tasks ghi nguyên văn "Azure Container Registry task runs are temporarily paused from Azure free credits". Nếu subscription của bạn dùng tín dụng miễn phí, <code>az acr build</code> có thể không chạy; dùng <code>docker build</code> + <code>docker push</code> ở máy bạn thay thế, và kiểm trang đó trước khi đổ lỗi cho mình.</p></div>
<p>Trigger theo ảnh nền hữu ích khi bạn dựng trên <code>node:22-bookworm-slim</code>: khi ảnh nền được vá lỗi bảo mật, task tự build lại ảnh của bạn. Trang ảnh nền nêu điều kiện: ảnh nền cần tag cố định; task phải chạy ít nhất một lần để "học" ảnh nền; ảnh nền ở Docker Hub hay MCR được kiểm ở khoảng ngẫu nhiên 10–60 phút, còn ảnh nền trong chính registry thì chạy lại ngay; và task chỉ theo dõi ảnh nền của giai đoạn cuối trong Dockerfile nhiều giai đoạn, không theo dõi giai đoạn build. Dưới đây là Dockerfile của LabFlow và một mô phỏng đọc chính tệp đó.</p>
<pre><code class="language-text">FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /src/dist ./dist
COPY --from=build /src/node_modules ./node_modules
USER node
CMD ["node", "dist/server.js"]</code></pre>
<div class="out">MÔ PHỎNG (không phải ACR Tasks thật) — quy tắc theo trang container-registry-tasks-base-images
Dockerfile có 2 dòng FROM: node:22-bookworm-slim AS build | node:22-bookworm-slim
Ảnh nền được theo dõi (giai đoạn cuối): node:22-bookworm-slim
Giai đoạn build-time KHÔNG được theo dõi: build
Có tag cụ thể? có (22-bookworm-slim)
Nguồn ảnh nền: Docker Hub -&gt; kiểm ở khoảng ngẫu nhiên 10–60 phút
Điều kiện: phải chạy task ít nhất một lần để task học ảnh nền.</div>
<p>Đây là <strong>mô phỏng</strong> theo trang ảnh nền: nó chỉ đọc dòng <code>FROM</code>, không build, không xác thực. Tạo task trên máy bạn: <code>az acr task create</code> có các tuỳ chọn <code>--base-image-trigger-enabled</code> (mặc định true), <code>--commit-trigger-enabled</code>, <code>--git-access-token</code> và <code>--schedule</code> (đã in ở phần help phía trên).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "build xanh là chạy được".</strong> Ngày 18/08/2026, cuongthai.com dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. ACR Tasks cũng chỉ nói "đẩy thành công", không nói "ảnh chạy được". Cần một chốt kiểm (khởi động ảnh, gọi một route) trước khi gắn tag phát hành. Tag không đổi nghĩa chỉ vì build xanh.</p></div>

<h3>Tag: duy nhất để triển khai, và khoá tag đã phát hành</h3>
<p>Trang về tag của ACR phân hai kiểu: <em>stable tag</em> (tag tái sử dụng như <code>latest</code>) và <em>unique tag</em> (mỗi ảnh một tag khác nhau). Khuyến nghị nguyên văn của trang: dùng stable tag cho ảnh nền, và <strong>dùng unique tag cho triển khai</strong>, nhất là khi môi trường mở rộng trên nhiều nút; tránh triển khai bằng stable tag vì nó vẫn tiếp tục nhận bản cập nhật. Trang còn khuyến nghị khoá tag đã triển khai bằng <code>write-enabled false</code>. Pipeline mẫu dưới đây đẩy ảnh với tag là số build, và một đoạn mã đọc chính tệp để kiểm quy tắc "không có latest". Đây là quy tắc của bài, không phải của Azure Pipelines.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]
pool:
  vmImage: ubuntu-24.04
variables:
  imageRepo: labflow/api
steps:
  - task: Docker@2
    displayName: Build and push to ACR
    inputs:
      command: buildAndPush
      containerRegistry: sc-acr-labflow
      repository: $(imageRepo)
      Dockerfile: app/Dockerfile
      tags: |
        $(Build.BuildId)</code></pre>
<div class="out">khoá cấp cao: trigger, pool, variables, steps
bước: Docker@2 · command=buildAndPush · kết nối=sc-acr-labflow
tags: $(Build.BuildId) · không có latest — đúng quy tắc bài</div>
<p>Tác vụ <code>Docker@2</code> với <code>command: buildAndPush</code> dùng một <em>service connection</em> (kết nối dịch vụ) tên <code>sc-acr-labflow</code> trỏ vào registry; cách tạo nó không dùng bí mật sẽ dạy ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a>. Bài này không chạy pipeline; hành vi đọc YAML ở trên đã chạy thật bằng js-yaml.</p>

<h3>Quét và dọn ảnh</h3>
<p><strong>Quét.</strong> Theo các trang đã đọc, quét ảnh trong registry là chức năng của Defender for Containers (bật riêng), không phải thuộc tính mặc định của registry. Trang Defender for Cloud ghi: việc quét ảnh trong registry dùng Microsoft Defender Vulnerability Management và có qua gói Defender for Containers; ảnh mới đẩy hoặc nhập thường được quét trong vài giờ, ảnh được đẩy hay kéo trong 30 ngày gần nhất được quét lại hằng ngày; xoá ảnh thì kết quả thường biến mất trong khoảng một giờ. Trang đó không nêu giá; xem trang giá của Defender trước khi bật. Cách đọc kết quả quét và vá sẽ học sâu ở khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (đang soạn).</p>
<p><strong>Dọn.</strong> Registry phình vì mỗi lần build tạo một tag mới. Có bốn công cụ, từ nhẹ tới mạnh: <code>acr purge</code> (đang preview, chạy trong <code>az acr run</code> hoặc theo lịch), <em>retention policy</em> cho manifest không tag (Premium, preview, mặc định 7 ngày, trong khoảng 0–365), <em>soft delete</em> (preview, ở mọi SKU, giữ lại 1–90 ngày; trang ghi không bật cùng lúc với retention policy), và <em>khoá</em> ảnh bằng thuộc tính write/delete-enabled. Hãy luôn chạy <code>--dry-run</code> trước, vì trang ghi dữ liệu đã xoá không khôi phục được.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ACR="acrlabflow"
PURGE_CMD="acr purge --filter 'labflow/api:.*' --ago 30d --keep 5 --untagged"

az acr run --registry "$ACR" --cmd "$PURGE_CMD --dry-run" /dev/null
az acr task create --name purge-labflow --registry "$ACR" &#92;
  --cmd "$PURGE_CMD" --schedule "0 0 * * *" --context /dev/null</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có registry) — trên máy bạn, cần thấy:</strong> lệnh dry-run in danh sách tag và manifest SẼ bị xoá (cùng định dạng như khi chạy thật nhưng không xoá gì); lệnh <code>az acr task create</code> tạo một task theo lịch. Với tín dụng miễn phí, các lệnh này có thể bị chặn như đã nói ở phần Tasks. <strong>Đạt khi:</strong> bạn đọc được trong kết quả dry-run rằng tag <em>đang chạy ở production</em> không nằm trong danh sách xoá.</p></div>
<p>Để bạn thấy trước logic, đây là mô phỏng đọc tệp <code>05-kho.json</code> (một kho giả có tag, manifest không tag và một tag đã khoá) với đúng bộ tham số của lệnh trên. Nó <strong>không phải</strong> <code>acr purge</code>: quy tắc lấy từ trang auto-purge (<code>--keep</code> giữ lại N mục mới nhất trong số các mục sẽ bị xoá; ảnh bị khoá bị bỏ qua), và nó bỏ qua concurrency, timeout và lớp ảnh dùng chung.</p>
<div class="out">MÔ PHỎNG (không phải acr purge thật) — quy tắc theo trang container-registry-auto-purge
acr purge --filter 'labflow/api:.*' --ago 30d --keep 2 --untagged --dry-run
labflow/api:v1.0.0                 120 ngày  SẼ XOÁ
labflow/api:v1.1.0                  90 ngày  SẼ XOÁ
labflow/api:v1.2.0                  60 ngày  giữ (nằm trong --keep)
labflow/api:v1.3.0                  45 ngày  giữ (nằm trong --keep)
labflow/api:v1.3.1                  20 ngày  giữ (chưa đủ tuổi)
labflow/api:v1.0.1                 100 ngày  BỎ QUA (đã khoá write-enabled=false)
labflow/api@sha256:aa11             75 ngày  SẼ XOÁ (manifest không tag)
labflow/api@sha256:bb22              5 ngày  giữ (chưa đủ tuổi)
labflow/web:v2.0.0                 200 ngày  giữ (không khớp filter)
--dry-run: không xoá gì. Chạy thật thì dữ liệu đã xoá KHÔNG khôi phục được (theo trang).</div>
<p>Đáng chú ý: <code>v1.3.1</code> an toàn vì chưa đủ 30 ngày; <code>v1.2.0</code> và <code>v1.3.0</code> sống nhờ <code>--keep 2</code>; <code>v1.0.1</code> sống nhờ khoá; <code>labflow/web</code> sống vì không khớp filter. Trang cũng cảnh báo: nếu hệ thống kéo ảnh theo digest thì đừng xoá manifest không tag, vì digest trỏ thẳng vào chúng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn theo tuổi mà không biết cái gì đang chạy.</strong> Xoá mọi tag cũ hơn 30 ngày sẽ xoá luôn bản ổn định đang chạy production nếu lâu rồi chưa phát hành bản mới. Dùng <code>--keep</code> (giữ tối thiểu N bản), khoá bản đang chạy, chạy <code>--dry-run</code> và đối chiếu với bản đang triển khai trước khi bật lịch xoá thật.</p></div>

<h3>Đối chiếu ECR cho kỹ: đăng nhập, dọn, quét</h3>
<p>Bạn đã làm quen lệnh đăng nhập ECR; đặt cạnh lệnh ACR để thấy khác ở đâu. Ghi chú: <code>123456789012</code> là số tài khoản ví dụ.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
aws ecr get-login-password --region ap-southeast-1 &#92;
  | docker login --username AWS --password-stdin 123456789012.dkr.ecr.ap-southeast-1.amazonaws.com
az acr login --name acrlabflow</code></pre>
<p>Ở AWS, <code>aws ecr get-login-password</code> in một mật khẩu tạm (token theo region, hiệu lực 12 giờ, theo trang xác thực ECR) và <code>docker login --username AWS</code> dùng nó. Ở Azure, <code>az acr login</code> làm cả hai bước và nó dựa vào đăng nhập Entra bạn đã có. Về quét, ECR có hai chế độ: basic (cơ sở dữ liệu CVE, chỉ gói hệ điều hành) và enhanced (qua Amazon Inspector, quét liên tục, gồm gói ngôn ngữ). Về dọn, ECR có lifecycle policy chạy trong 24 giờ và có chế độ xem trước; ACR thì bạn tự lên lịch <code>acr purge</code> hoặc bật retention. Cả hai có cache ảnh công khai (pull through cache và artifact cache).</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu</strong> bạn bật admin user và mật khẩu lọt vào log pipeline? Ai có nó đều đẩy được ảnh, kể cả ảnh giả mạo dưới tag cũ. Xoay mật khẩu (<code>az acr credential renew</code>), tắt admin user, và chuyển sang danh tính. Trang xác thực ghi mật khẩu mới mất khoảng 60 giây để có hiệu lực.</li>
<li><strong>Nếu</strong> bạn xoá registry? Mọi ảnh trong đó mất theo; nguồn thật của ảnh phải là mã và Dockerfile trong Git (khoá <a href="/courses/git">git</a>), không phải registry.</li>
<li><strong>Nếu</strong> hai pipeline cùng đẩy tag <code>latest</code>? Tag bị ghi đè lẫn nhau và bạn không biết bản nào đang chạy; vì thế dùng unique tag. Cuongthai.com từng bị hai lượt deploy tự chạy đua nhau (03/07/2026): cùng một bài học, hai tiến trình ghi vào cùng một chỗ thì không ai biết bản nào thắng.</li>
<li><strong>Nếu</strong> kéo vẫn lỗi dù ảnh có thật và đã gán <code>AcrPull</code>? Nguyên nhân phổ biến thứ hai, sau thiếu <code>AcrPull</code>, là mạng của registry. Lỗi thường là timeout hoặc <code>403</code>/"client with IP … is not allowed access" chứ không phải <code>unauthorized</code>: <em>xác thực</em> đã qua nhưng <em>đường mạng</em> bị chặn. Kiểm theo thứ tự: (1) <code>az acr show --name &lt;registry&gt; --query "{sku:sku.name, publicNetworkAccess:publicNetworkAccess, defaultAction:networkRuleSet.defaultAction}" -o table</code>: nếu <code>publicNetworkAccess</code> là <code>Disabled</code>, hoặc <code>defaultAction</code> là <code>Deny</code>, cửa công khai đã đóng hoặc bị lọc; (2) <code>az acr network-rule list --name &lt;registry&gt;</code> cho biết dải IP nào được phép (quy tắc tường lửa cần Premium); (3) nếu registry dùng <strong>private endpoint</strong> thì AKS hoặc App Service phải đi tới nó từ bên trong VNet (VNet integration hoặc mạng đã peering) và phân giải tên registry ra IP riêng qua private DNS; kéo từ laptop hay từ agent do Microsoft cấp sẽ lỗi theo đúng thiết kế, còn self-hosted agent nằm trong VNet thì chạy được; (4) từ bên trong mạng, <code>az acr check-health --name &lt;registry&gt; --vnet &lt;vnet-id&gt;</code> kiểm DNS và kết nối. Cách sửa là chỉnh mạng (một quy tắc, một private endpoint, DNS), không phải gán lại vai trò hay bật admin user. Có thể một policy đã chủ ý đóng mạng công khai, nên hãy báo và hỏi trước khi mở. Cách private endpoint và private DNS hoạt động nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a>; bài này không dạy lại.</li>
<li><strong>Nếu</strong> registry ở vùng này mà AKS ở vùng kia? Vẫn kéo được nhưng chậm hơn và tốn băng thông; trang best practices dặn đặt cùng vùng, hoặc dùng geo-replication (Premium).</li>
</ul>

<h3>Góc kẻ xấu: đổi ảnh sau lưng bạn (tình huống giả định) và vụ Codecov</h3>
<p>Giả sử kẻ xấu lấy được mật khẩu admin của registry. Nó không cần phá cụm: chỉ cần đẩy một ảnh khác lên đúng tag <code>v1.4.2</code>. Lần sau pod khởi động lại, cụm kéo ảnh độc hại mà không ai thấy. Có ba lớp phòng: tắt admin user và dùng danh tính; <strong>khoá</strong> tag đã phát hành (<code>write-enabled false</code>); triển khai bằng digest hoặc unique tag để thay đổi hiện ra trong lịch sử deploy. Có một vụ thật cùng họ: <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov (cập nhật bảo mật, 2021)</a> cho thấy một script Bash tải từ internet bị sửa để gửi biến môi trường của CI ra ngoài, nên khách hàng phải xoay toàn bộ bí mật CI. Bài học: mọi thứ pipeline kéo về, kể cả ảnh, là chuỗi cung ứng; và bí mật càng ít trong CI thì thiệt hại càng nhỏ.</p>

<h3>Với cuongthai.com: một VPS + script thì ACR thay việc gì, và khi nào chưa cần</h3>
<p>cuongthai.com build ảnh ở máy nhà, đẩy lên registry (GHCR), còn VPS chỉ kéo về và tráo container bằng script <code>deploy-nha.sh</code>; bí mật nằm ở tệp <code>.env</code> trên VPS. ACR sẽ thay việc <em>"cấp cho máy chủ một cách kéo ảnh"</em>: máy trên Azure kéo bằng danh tính, không cần cất mật khẩu registry trong <code>.env</code>. Nhưng chừng nào chỉ có một VPS và một người vận hành, GHCR cộng script vẫn đủ và rẻ. ACR đáng dùng khi hệ thống chạy trên Azure (AKS, App Service, ACI), khi cần phân quyền theo vai trò cho nhiều người và pipeline, hoặc khi khách hàng yêu cầu ảnh nằm trong tenant của họ. Bài học từ sự cố 18/08/2026 vẫn đúng ở mọi registry: cần chốt kiểm ảnh chạy được trước khi phát hành.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tag và nhãn:</strong> registry có tag quản trị (chủ sở hữu, môi trường, chi phí) và nằm trong resource group đúng quy ước.</li>
<li><strong>Quyền gán cho nhóm hoặc danh tính của máy:</strong> pipeline có <code>AcrPush</code>, cụm có <code>AcrPull</code>, không ai có admin user.</li>
<li><strong>Không bí mật sống lâu:</strong> pipeline đẩy ảnh bằng service connection dùng workload identity federation (bài 9.4), cụm kéo bằng kubelet identity.</li>
<li><strong>Truy vết:</strong> tag ảnh là số build hoặc mã commit; từ ảnh lần được về commit, PR và work item trong Boards (khách outsourcing hay yêu cầu).</li>
<li><strong>Chính sách:</strong> Azure Policy có thể chặn registry bật admin user hoặc mở mạng công khai, nên ở những dự án đó "không kéo được" thường là do mạng chứ không phải vai trò (xem mục "Nếu… thì sao" ở trên và <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a>); ngân sách và cảnh báo theo subscription.</li>
<li><strong>Intern tuần đầu:</strong> thường chỉ có Reader hoặc Contributor ở một resource group của khách. Việc đúng: đọc <code>az acr repository show-tags</code>, đọc <code>az role assignment list</code>, báo lại với bằng chứng thay vì tự sửa phân quyền.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) ACR là gì và tương ứng dịch vụ nào bên AWS? Làm sao đẩy một ảnh lên?</strong> Mẫu: ACR là kho ảnh container riêng của Azure, tương ứng ECR; tạo registry, <code>az acr login --name …</code>, gắn tag ảnh bằng <code>&lt;login-server&gt;/&lt;repo&gt;:&lt;tag&gt;</code>, <code>docker push</code>. Đào sâu: "Vì sao không dùng admin user?" — mật khẩu chung, không truy vết, không thu hồi riêng. Lỗi hay gặp: nhầm tên registry với login server, hoặc viết hoa.</p>
<p><strong>2. (Intern → 1 năm) Làm sao AKS kéo được ảnh từ ACR mà không có mật khẩu?</strong> Mẫu: <code>az aks update --attach-acr</code> gán <code>AcrPull</code> cho kubelet managed identity; manifest chỉ ghi tên ảnh. Đào sâu: "Pod kẹt ImagePullBackOff thì kiểm gì?" — ảnh có trong registry không, vai trò gán cho đúng danh tính và đúng registry không, có đang ở chế độ ABAC không. Lỗi hay gặp: gán cho danh tính pipeline thay vì kubelet.</p>
<p><strong>3. (1–2 năm) Thiết kế quy ước tag và dọn ảnh cho LabFlow.</strong> Mẫu: tag duy nhất theo số build, khoá tag đã phát hành, deploy theo tag hoặc digest cụ thể, dọn bằng <code>acr purge</code> có <code>--keep</code> và <code>--dry-run</code>, giữ bản đang chạy. Đào sâu: "Vì sao không dùng latest cho deploy?" — nó đổi nghĩa theo thời gian, nhiều nút có thể kéo các bản khác nhau, không rollback chắc chắn. Lỗi hay gặp: dọn theo tuổi mà xoá cả bản đang chạy.</p>
<p><strong>4. (3+ năm) Pipeline đẩy ảnh lên ACR mà không có bí mật; làm sao và rủi ro còn lại?</strong> Mẫu: service connection workload identity federation, vai trò <code>AcrPush</code> chỉ ở registry đó, tag duy nhất, quét Defender, khoá tag release, Azure Policy chặn admin user. Đào sâu: "Còn rủi ro nào?" — ảnh nền độc hại hoặc lỗi thời (dùng trigger ảnh nền, quét), pipeline bị chiếm (quyền tối thiểu), tag bị ghi đè nếu không khoá. Lỗi hay gặp: nghĩ "không có mật khẩu" là hết rủi ro.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-5-1-acr/02-ten-anh.mjs</code> (cần thư mục làm việc dựng giống bài; xem bài 0.1). Đổi một tham chiếu trong mảng <code>refs</code> thành tên có 4 ký tự và xem dòng "tên registry hợp lệ".</li>
<li>Sửa <code>chay/azd-5-1-acr/05-kho.json</code>: đổi <code>keep</code> từ 2 sang 4, chạy <code>node chay/azd-5-1-acr/05-purge-sim.mjs</code> và giải thích vì sao <code>v1.1.0</code> thay đổi trạng thái.</li>
<li>Sửa <code>03-rbac.json</code>: gán <code>AcrPush</code> cho <code>kubelet-aks</code>; chạy <code>03-rbac-sim.mjs</code> và nói vì sao đây vi phạm quyền tối thiểu.</li>
<li>Nếu đã có ngân sách và cảnh báo: chạy <code>lab.sh</code> từng khối, chụp kết quả năm điểm trong callout, rồi <strong>luôn</strong> chạy <code>lab-don.sh</code>, tức một lệnh <code>az group delete --name rg-labflow-acr-lab --yes --no-wait</code> (registry tính tiền theo ngày chừng nào còn tồn tại).</li>
</ol><p><strong>Đạt khi:</strong> (a) bước 2 cho bạn giải thích được vai trò của <code>--keep</code>; (b) bước 3 cho thấy <code>kubelet-aks</code> đẩy được ảnh và bạn nói được vì sao không nên; (c) <code>az group exists --name rg-labflow-acr-lab</code> trả <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ACR (Azure Container Registry)</span><span class="v">kho ảnh container riêng trên Azure, tương ứng ECR</span></div>
<div class="kv"><span class="k">Repository (kho con theo tên ảnh)</span><span class="v">tập các phiên bản của một ảnh, ví dụ labflow/api</span></div>
<div class="kv"><span class="k">Digest (mã băm nội dung)</span><span class="v">sha256 của manifest; không đổi, khác tag</span></div>
<div class="kv"><span class="k">AcrPull / AcrPush / AcrDelete (vai trò kéo / đẩy / xoá)</span><span class="v">ba vai trò Azure RBAC cho thao tác dữ liệu của registry</span></div>
<div class="kv"><span class="k">Kubelet identity (danh tính của kubelet)</span><span class="v">managed identity mà nút AKS dùng để kéo ảnh</span></div>
<div class="kv"><span class="k">ACR Tasks (tác vụ của ACR)</span><span class="v">build và chạy ảnh trên cloud, có trigger commit, ảnh nền, lịch</span></div>
<div class="kv"><span class="k">Admin user (tài khoản quản trị của registry)</span><span class="v">một mật khẩu chung, mặc định tắt, nên tránh</span></div>
<div class="kv"><span class="k">acr purge (dọn ảnh)</span><span class="v">lệnh xoá tag và manifest theo bộ lọc, đang preview</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>ACR là kho ảnh riêng của Azure; tên registry duy nhất toàn Azure, login server lấy bằng az acr show chứ không tự ghép.</li>
<li>Người dùng az acr login (token Entra 3 giờ); máy dùng managed identity hoặc danh tính pipeline; admin user mặc định tắt và nên để tắt.</li>
<li>Ba vai trò dữ liệu: AcrPull kéo, AcrPush đẩy và kéo, AcrDelete xoá; mỗi danh tính một việc.</li>
<li>az aks update --attach-acr gán AcrPull cho kubelet identity; cần quyền cao, và không dùng được với chế độ ABAC của registry.</li>
<li>ACR Tasks build trên cloud và có trigger ảnh nền, nhưng build xanh không có nghĩa là ảnh chạy được, và tác vụ có thể bị tạm dừng với tín dụng miễn phí.</li>
<li>Deploy bằng tag duy nhất, khoá tag đã phát hành, dọn bằng acr purge có --keep và --dry-run, và quét bằng Defender trước khi tin ảnh.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Azure Container Registry — tài liệu</span><span class="lc-sub">Mục lục chính thức: SKU, xác thực, Tasks, dọn ảnh.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/container-registry-authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Xác thực với ACR</span><span class="lc-sub">Bảng các cách đăng nhập, az acr login, admin user.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/cluster-container-registry-integration" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Tích hợp AKS với ACR</span><span class="lc-sub">attach-acr, vai trò AcrPull và các giới hạn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">ACR Tasks — tổng quan</span><span class="lc-sub">Quick task, trigger, ghi chú về tín dụng miễn phí.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/compute" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">AWS sang Azure: so sánh tính toán</span><span class="lc-sub">Hàng ECR ↔ ACR và các dịch vụ container.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo bảo mật</span><span class="lc-sub">Chuỗi cung ứng CI và bí mật trong biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — AKS: what Azure manages and what is still yours|||5.2 — AKS: Azure quản lý gì và cái gì vẫn là của bạn",
      slug: "azd-5-2-aks",
      type: "LESSON",
      isFreePreview: true,
      description: "AKS: Azure lo control plane, còn node pool, nâng cấp phiên bản và truy cập bằng Entra ID/Azure RBAC vẫn là việc của bạn; có mô phỏng kế hoạch nâng cấp và lab tạo rồi xoá cụm nhỏ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · AKS: Kubernetes managed by Azure</span>
<h2>AKS: Azure runs the "brain" of the cluster, while nodes, upgrades and access remain your job</h2>
<p class="lead">This lesson answers one question: when you rent <strong>AKS</strong> (Azure Kubernetes Service), which part does Azure carry and which part stays on your shoulders? After it you can draw that boundary on a diagram, create a small cluster in its own resource group, add a <strong>node pool</strong> (a group of machines that run your apps), read an upgrade plan, and connect the cluster to <strong>Microsoft Entra ID</strong> (the new name of Azure Active Directory) so people sign in and get permissions without a shared kubeconfig. How Kubernetes works inside (Pod, Deployment, Service…) belongs to the <a href="/courses/kubernetes">Kubernetes</a> course; this lesson teaches only what is specific to AKS.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Cluster architecture in one picture</a>, <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">Cloud AWS 7.4 — EC2 vs ECS vs EKS vs App Runner</a>: you already know a Kubernetes cluster has a control part and machines that run apps, and you have placed EKS next to the other choices. This lesson does not teach that again. It only shows where AKS differs: who answers for the control part, node pools and upgrades on Azure, and signing in with Entra ID.</p></div>
<p>Prerequisites: identities and roles in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>, managed identity in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>, cost and budgets in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>, the image registry in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a>. The next lesson, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">5.3</a>, puts LabFlow on this cluster (ingress, secrets from Key Vault, workload identity).</p>

<h3>First week of the internship: "kubectl says Forbidden, but I created the cluster" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a customer on Azure. Your mentor gives you Contributor on a resource group that holds the customer's AKS cluster. You run <code>az aks get-credentials</code>, then <code>kubectl get pods -A</code>, and get <code>Forbidden</code>. You can see the cluster in the portal and you have Contributor, so why the block? Because AKS has <strong>two different layers of permission</strong>. Layer one is rights on the <em>Azure resource</em> (create, delete, upgrade the cluster). Layer two is rights <em>inside Kubernetes</em> (see Pods, edit Deployments). Contributor belongs to layer one, and layer one also covers <em>fetching the kubeconfig</em>: <code>az aks get-credentials</code> needs the <code>listClusterUserCredential</code> permission on the cluster, and Contributor has it. So <code>get-credentials</code> succeeds and the error only appears at <code>kubectl</code>: layer two (reading Pods) needs an additional Kubernetes RBAC role, or you must belong to the cluster's Entra admin group. If the cluster has Entra ID and Azure RBAC for Kubernetes turned on, layer two is also granted by Azure roles, but different ones. Understanding these two layers explains most of the "why can't I get in" questions of the first week. The "Entra ID integration" section below goes into detail. The picture shows the two layers in the order you meet them:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Layer one</span><span class="lz-t">Get the kubeconfig</span><span class="lz-d"><code>az aks get-credentials</code> needs <code>listClusterUserCredential</code> at cluster scope: the <code>Azure Kubernetes Service Cluster User Role</code> role, or Contributor (which already includes it)</span></div>
<div class="lz-step"><span class="lz-k">Layer two</span><span class="lz-t">Read/edit Pods</span><span class="lz-d"><code>kubectl get pods</code> needs a Kubernetes RBAC role (for example <code>RBAC Reader</code>) or membership of the Entra admin group; Contributor cannot replace this step</span></div>
</div>

<h3>EKS ↔ AKS comparison</h3>
<table>
<thead><tr><th>Item</th><th>AWS (EKS)</th><th>Azure (AKS)</th></tr></thead>
<tbody>
<tr><td>Cluster control part (API server, etcd…)</td><td>Managed by AWS</td><td>Managed by Azure; there are no "control plane machines" in your subscription</td></tr>
<tr><td>Machines that run apps</td><td>Node groups / your EC2 machines</td><td><strong>Node pool</strong> (nodes with the same configuration), in fact a Virtual Machine Scale Set in a resource group AKS creates</td></tr>
<tr><td>User sign-in</td><td>IAM identities mapped to Kubernetes permissions</td><td>Microsoft Entra ID, with permissions grantable through Azure RBAC itself</td></tr>
<tr><td>Pulling from a private registry</td><td>ECR, permission for the node role</td><td>ACR, <code>AcrPull</code> for the kubelet identity (learned in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1</a>)</td></tr>
<tr><td>Cluster network</td><td>VPC, subnets</td><td>VNet, subnets (foundation in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>), plus a choice made at creation: the <strong>network plugin</strong> (Azure CNI, Azure CNI Overlay or kubenet) decides where Pods get their IPs</td></tr>
</tbody></table>
<p>The most important difference is not in the table but in habit: in EKS you think "IAM role for the node"; in AKS you think "<strong>managed identity</strong> for the cluster and for the kubelet" plus "an Azure role assigned at the right scope".</p>

<h3>Analogy: a rented office building</h3>
<p>Think of AKS as an office building. The <strong>building management</strong> (Azure) runs the central control room: lifts, power, fire alarm, the register of who sits in which room. That is the <strong>control plane</strong>. You rent <strong>rooms</strong> (nodes), put desks and staff (Pods running your app) inside, and decide whether to rent more rooms. Management sometimes announces "next week we replace the electrical system"; for <em>upgrades</em> you pick the time and confirm so staff are not thrown out mid-work. <em>Access badges</em> (Entra ID) come from HR; management only reads the badge. The common misunderstanding: management looks after the building, not the furniture in your room. If your room floods because you left a tap running, that is still yours.</p>

<h3>The control plane is Azure's: which part, and what you pay</h3>
<p>A Kubernetes cluster has a "brain" made of <code>kube-apiserver</code> (the door that receives every command), <code>etcd</code> (the store of cluster state), <code>kube-scheduler</code> (decides which node a Pod runs on), <code>kube-controller-manager</code> and <code>cloud-controller-manager</code> (loops that keep reality equal to what you declared). The AKS concepts page states that the control plane is managed by Azure. You do not SSH into those machines, patch them, back up etcd, or worry whether they are alive. You only call the API server with <code>kubectl</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your application</span><span class="lz-v">Images, Deployments, Services, config, secrets: <strong>yours</strong></span></div>
<div class="lz-layer"><span class="lz-k">Node pool configuration</span><span class="lz-v">VM size, node count, labels, taints: <strong>yours</strong> (per the support policy page)</span></div>
<div class="lz-layer"><span class="lz-k">Kubernetes version, node operating system</span><span class="lz-v"><strong>Shared</strong>: Azure provides new versions and tooling, you choose timing/channel</span></div>
<div class="lz-layer"><span class="lz-k">Network, in-cluster RBAC, secrets, backup</span><span class="lz-v">VNet, NSG, Kubernetes RBAC, Pod protection, backup and restore: <strong>yours</strong></span></div>
<div class="lz-layer"><span class="lz-k">Control plane (API server, etcd, scheduler, controllers)</span><span class="lz-v">Operated by <strong>Azure</strong>; automatic repair of broken nodes is Azure's too</span></div>
</div>
<p>The diagram summarises the "who is responsible" table in the AKS support policy page (read 09 Dec 2026). The line to remember: <strong>secrets, network, backup and Pod protection are yours</strong>. An ingress controller that is not from Microsoft (such as nginx) is also yours to carry; the page marks it as not officially supported.</p>

<h4>Cluster network: where Pods get their IPs (network plugin)</h4>
<p>When you create a cluster you choose a <strong>network plugin</strong> (the networking software that hands out IPs to Pods) with <code>--network-plugin</code> (<code>azure</code>, <code>kubenet</code>, <code>none</code>) and <code>--network-plugin-mode</code> (<code>overlay</code>). The choice decides where Pods get their IPs, that is, how many VNet addresses the cluster eats, and it is hard to change once the cluster runs. Decide before you create the cluster; do not accept the default and ask questions later.</p>
<table>
<thead><tr><th>Choice</th><th>Pods get IPs from</th><th>Remember</th></tr></thead>
<tbody>
<tr><td>Azure CNI (node subnet)</td><td>The node's own subnet; every Pod gets a real VNet IP</td><td>The official page calls it legacy; it drains subnet IPs very fast</td></tr>
<tr><td>Azure CNI Overlay (<code>--network-plugin azure --network-plugin-mode overlay</code>)</td><td>A private CIDR range you give at creation (<code>--pod-cidr</code>), each node gets a /24 slice</td><td>The subnet only supplies IPs for nodes; Pods have no real VNet IP</td></tr>
<tr><td>kubenet (<code>--network-plugin kubenet</code>)</td><td>A private Pod CIDR, NATed through the node</td><td>The official page says AKS stops supporting kubenet on 31 Mar 2028, so a new cluster should not pick it</td></tr>
</tbody></table>
<p>Example: a /24 subnet has only about 250 addresses. With the node-subnet kind, 10 nodes with 30 Pods each already need about 300 IPs and the subnet runs dry; with Overlay the subnet only needs room for 10 nodes. The lab uses the default of <code>az aks create</code> to stay simple; at a company, a network architect picks the plugin before anyone types the create command.</p>

<h3>Three tiers: Free, Standard, Premium</h3>
<p>The control plane's "management fee" depends on the <strong>tier</strong> (service level). The official page lists three: <code>free</code>, <code>standard</code>, <code>premium</code>, set with <code>--tier</code> when creating the cluster. The main differences: <code>free</code> has no SLA (an uptime commitment with financial compensation), <code>standard</code> enables the SLA by default, <code>premium</code> adds long-term support (LTS) for Kubernetes versions. Your lab cluster uses <code>free</code>. Production should use <code>standard</code> or higher; this lesson does not copy a price list because prices change, so check the official pricing page. Whatever the tier, <strong>the nodes are still virtual machines you pay for</strong>: a free control plane does not mean a free cluster.</p>

<h3>The node resource group: a "basement" you do not edit by hand</h3>
<p>When you create a cluster, AKS also creates a second resource group called the <strong>node resource group</strong>, named with the prefix <code>MC_</code> by default (you can choose a name with <code>--node-resource-group</code>). It holds the virtual machines, scale sets, disks, load balancers… that AKS builds for you. The support policy page is explicit: changing the node IaaS resources through the portal or API directly is <strong>not supported</strong>, it can leave the cluster "unsupportable", and changes not made through the AKS API do not persist through an upgrade, scale or reboot. The practical rule: change nodes with <code>az aks nodepool …</code> or infrastructure as code; do not open the portal and tweak the scale set.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — hand-editing a VM inside the MC_ resource group and calling it done.</strong> You add a disk or change a scale set setting in the portal to save time; after the next node upgrade the change is gone, and worse, the cluster may lose support. How to avoid it: send every node change through the AKS API (<code>az aks nodepool update</code>, Bicep, Terraform). If you need something on every node, use a Kubernetes DaemonSet, but remember that a DaemonSet that breaks a node is still your responsibility.</p></div>

<h3>Node pools: system and user</h3>
<p>A <strong>node pool</strong> is a group of nodes with the same VM size, version and configuration; a cluster may have several (for example a small pool for the system, a large pool for apps, a GPU pool for AI). There are two kinds, set with <code>--mode</code>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">System node pool</span><span class="v">mainly runs the cluster's own Pods such as CoreDNS and konnectivity-agent</span></div>
<div class="kv"><span class="k">User node pool</span><span class="v">mainly runs your application Pods</span></div>
</div>
<p>The practical meaning: <strong>keep your apps away from system Pods</strong> so a memory-hungry app cannot kill the cluster's DNS. To make your Pod land on the right pool, put a label on the pool (<code>--labels</code>) and use <code>nodeSelector</code> in the manifest; to keep strangers out of a special pool, add a taint (<code>--node-taints</code>). A <strong>taint</strong> is a "keep out" mark on a node: a Pod that declares nothing is not placed there. A <strong>toleration</strong> is a line in the Pod saying "I can live with this taint"; only with it may the Pod be placed on the tainted node. A toleration only <em>permits</em>, it does not <em>force</em> the Pod onto that pool, so it is usually paired with a nodeSelector. The exact syntax belongs to the Kubernetes course. Below is the LabFlow API manifest using the label <code>workload=labflow</code> and a <strong>PodDisruptionBudget</strong> (PDB: a rule that says how many Pods must stay alive while nodes are being emptied). The file is in <code>chay/azd-5-2-aks/</code>; you recreate the same content:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      nodeSelector:
        workload: labflow
      containers:
        - name: api
          image: labflowacr.azurecr.io/labflow/api:1.0.0
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /healthz
              port: 3000
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: labflow-api</code></pre>
<p>Read it with a real program (js-yaml). Because <code>kubectl apply</code> needs an API server to ask, the authoring machine does not run it; the program below only checks the YAML syntax and does a simple subtraction:</p>
<pre><code class="language-javascript">// CHẠY THẬT: js-yaml đọc manifest (kubectl apply cần máy chủ API nên không chạy ở máy soạn).
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const f = new URL('./labflow-api.yaml', import.meta.url);
const docs = yaml.loadAll(readFileSync(f, 'utf8'));
for (const d of docs) console.log(&#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;, Object.keys(d.spec).join(','));
const dep = docs[0], pdb = docs[1];
console.log('nodeSelector:', JSON.stringify(dep.spec.template.spec.nodeSelector));
console.log(&#96;replicas=&#36;{dep.spec.replicas}, minAvailable=&#36;{pdb.spec.minAvailable} =&gt; drain được tối đa &#36;{dep.spec.replicas - pdb.spec.minAvailable} pod cùng lúc&#96;);</code></pre>
<div class="out">Deployment/labflow-api replicas,selector,template
PodDisruptionBudget/labflow-api minAvailable,selector
nodeSelector: {"workload":"labflow"}
replicas=3, minAvailable=2 =&gt; drain được tối đa 1 pod cùng lúc</div>
<p>The last line matters: 3 replicas minus <code>minAvailable: 2</code> means only <strong>one</strong> Pod may be removed at a time. When AKS upgrades nodes it has to drain them one by one; the PDB protects the app from being drained too aggressively. But remember the opposite direction in the "What if…" section.</p>

<h4>Adding and removing nodes: manual scale and the cluster autoscaler</h4>
<p>There are two ways to change the node count of a pool. (1) <strong>Manual scale</strong>: you say "this pool has 3 nodes" with <code>az aks nodepool scale --node-count</code>. (2) The <strong>cluster autoscaler</strong> (automatic node scaling): you only declare a range <code>--min-count</code> to <code>--max-count</code>, and AKS <strong>adds nodes</strong> when Pods cannot be scheduled for lack of resources (Pods stuck in Pending), and <strong>removes nodes</strong> when a node is underused and its Pods can safely move elsewhere.</p>
<pre><code class="language-bash"># Way 1: manual scale, you choose the node count
az aks nodepool scale -g $RG --cluster-name aks-labflow --name user1 --node-count 3

# Way 2: cluster autoscaler, you choose a range; AKS chooses the count
az aks nodepool update -g $RG --cluster-name aks-labflow --name user1 &#92;
  --enable-cluster-autoscaler --min-count 1 --max-count 5
# (or declare it when creating the pool: az aks nodepool add ... --enable-cluster-autoscaler --min-count 1 --max-count 5)

# change the range later
az aks nodepool update -g $RG --cluster-name aks-labflow --name user1 &#92;
  --update-cluster-autoscaler --min-count 2 --max-count 8</code></pre>
<p>Example with a range of 1 to 5: you raise a Deployment to 20 replicas, many Pods go Pending because existing nodes are full, and the autoscaler adds nodes up to 5; when you scale back down, the surplus nodes are removed down to 1. Two links to the upgrade topic: an autoscaled node is still a billed virtual machine and needs vCPU quota like a surge node, so <code>--max-count</code> is the cost ceiling and quota ceiling you accept; and once the autoscaler is on, let it decide the node count inside min-max instead of scaling by hand while it runs (the docs also warn against editing the scale set by hand).</p>

<h3>Upgrades: version, step by step, pool by pool</h3>
<p>Kubernetes ships minor versions (the middle number, e.g. <code>1.34</code>) regularly, and AKS supports only the three newest GA ones: the latest N plus N-1 and N-2 (the supported-versions page). If your cluster stands still, sooner or later its version becomes "too old". There are three rules to know, all from the official upgrade page:</p>
<ul>
<li>A normal (non-LTS) cluster <strong>cannot skip minor versions</strong>: from 1.33 to 1.35 you must pass 1.34. (The official page says an LTS cluster, the long-term support plan that comes with the Premium tier, may skip minor versions when moving to a higher LTS version offered by AKS.)</li>
<li><strong>The control plane must always be equal to or newer than every node pool.</strong> You cannot upgrade nodes before the control plane.</li>
<li><code>az aks upgrade</code> with no extra flag upgrades the control plane first, then each node pool in turn; add <code>--control-plane-only</code> to split the two steps.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">See the path</span><span class="lz-d"><code>az aks get-upgrades</code> lists the reachable versions</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Control plane first</span><span class="lz-d">Azure upgrades it; the API keeps answering, running Pods are not touched</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Node pools, one by one</span><span class="lz-d">add surge nodes, cordon + drain old nodes, delete them</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify</span><span class="lz-d">Pods Ready, the app answers, only then the next pool/version</span></div>
</div>
<p><strong>Surge</strong> (temporary extra nodes): by default AKS adds one extra node when upgrading a pool; you set it with <code>--max-surge</code>, which takes an integer (<code>5</code>) or a percentage (<code>33%</code>), and a percentage is <strong>rounded up</strong>. The official page recommends 33% for production pools and notes that surge needs enough vCPU quota in the subscription. <strong>Cordon</strong> marks a node "accept no new Pods", <strong>drain</strong> politely moves existing Pods to other nodes (honouring the PDB). By default the drain waits up to 30 minutes (<code>--drain-timeout</code>); if Pods are still there when it expires, the upgrade operation stops.</p>
<p>To see the plan in numbers, I wrote a <strong>simulation</strong> that reads a cluster description file (<code>cum.json</code>) and applies the three rules. It is not the real <code>az aks</code>: it ignores PDBs, drain timeouts, vCPU quota and auto-upgrade.</p>
<pre><code class="language-json">{
  "name": "aks-labflow-dev",
  "tier": "free",
  "controlPlaneVersion": "1.33.4",
  "lts": false,
  "pools": [
    { "name": "system", "mode": "System", "nodes": 3, "version": "1.33.4", "maxSurge": "1" },
    { "name": "user1", "mode": "User", "nodes": 10, "version": "1.33.4", "maxSurge": "33%" }
  ]
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: đọc cum.json rồi áp quy tắc nâng cấp AKS theo tài liệu chính thức.
import { readFileSync } from 'node:fs';
const cum = JSON.parse(readFileSync(new URL('./cum.json', import.meta.url), 'utf8'));
const dich = process.argv[2] ?? '1.35.0';
const minor = (v) =&gt; Number(v.split('.')[1]);
const surgeNodes = (s, n) =&gt; (s.endsWith('%') ? Math.ceil((n * Number(s.slice(0, -1))) / 100) : Number(s));

console.log('MÔ PHỎNG (không phải az aks thật) — quy tắc theo learn.microsoft.com/azure/aks/upgrade-aks-control-plane và upgrade-aks-node-pools-rolling');
console.log(&#96;cụm: &#36;{cum.name}, control plane &#36;{cum.controlPlaneVersion}, đích &#36;{dich}&#96;);
const buoc = [];
if (!cum.lts) {
  for (let m = minor(cum.controlPlaneVersion) + 1; m &lt;= minor(dich); m++) buoc.push(&#96;1.&#36;{m}&#96;);
  if (buoc.length &gt; 1) console.log(&#96;quy tắc: cụm không-LTS không được nhảy cóc bản minor =&gt; đi &#36;{buoc.length} bước: &#36;{buoc.join(' -&gt; ')}&#96;);
} else buoc.push(dich);
for (const v of buoc) {
  console.log(&#96;--- bước nâng lên &#36;{v} ---&#96;);
  console.log(&#96;1) control plane -&gt; &#36;{v} (Azure làm; node pool vẫn cũ, API vẫn trả lời)&#96;);
  let i = 2;
  for (const p of cum.pools) {
    const s = surgeNodes(p.maxSurge, p.nodes);
    const vong = Math.ceil(p.nodes / s);
    console.log(&#96;&#36;{i++}) pool &#36;{p.name} (&#36;{p.mode}, &#36;{p.nodes} nút, maxSurge &#36;{p.maxSurge} =&gt; &#36;{s} nút phụ): &#36;{vong} vòng cordon+drain, đỉnh &#36;{p.nodes + s} VM cùng lúc&#96;);
  }
}
const nguoc = cum.pools.map((p) =&gt; &#96;&#36;{p.name}=&#36;{p.version}&#96;);
console.log(&#96;kiểm: pool nâng TRƯỚC control plane? không cho phép (control plane phải &gt;= pool). pool hiện tại: &#36;{nguoc.join(', ')}&#96;);
console.log('BỎ QUA: PodDisruptionBudget, drain-timeout, soak, quota vCPU, auto-upgrade, bản vá.');</code></pre>
<div class="out">MÔ PHỎNG (không phải az aks thật) — quy tắc theo learn.microsoft.com/azure/aks/upgrade-aks-control-plane và upgrade-aks-node-pools-rolling
cụm: aks-labflow-dev, control plane 1.33.4, đích 1.35.0
quy tắc: cụm không-LTS không được nhảy cóc bản minor =&gt; đi 2 bước: 1.34 -&gt; 1.35
--- bước nâng lên 1.34 ---
1) control plane -&gt; 1.34 (Azure làm; node pool vẫn cũ, API vẫn trả lời)
2) pool system (System, 3 nút, maxSurge 1 =&gt; 1 nút phụ): 3 vòng cordon+drain, đỉnh 4 VM cùng lúc
3) pool user1 (User, 10 nút, maxSurge 33% =&gt; 4 nút phụ): 3 vòng cordon+drain, đỉnh 14 VM cùng lúc
--- bước nâng lên 1.35 ---
1) control plane -&gt; 1.35 (Azure làm; node pool vẫn cũ, API vẫn trả lời)
2) pool system (System, 3 nút, maxSurge 1 =&gt; 1 nút phụ): 3 vòng cordon+drain, đỉnh 4 VM cùng lúc
3) pool user1 (User, 10 nút, maxSurge 33% =&gt; 4 nút phụ): 3 vòng cordon+drain, đỉnh 14 VM cùng lúc
kiểm: pool nâng TRƯỚC control plane? không cho phép (control plane phải &gt;= pool). pool hiện tại: system=1.33.4, user1=1.33.4
BỎ QUA: PodDisruptionBudget, drain-timeout, soak, quota vCPU, auto-upgrade, bản vá.</div>
<p>Reading the result: pool <code>user1</code> has 10 nodes, <code>33%</code> of 10 is 3.3 so it rounds up to 4 surge nodes; 10 nodes in groups of 4 take 3 rounds; the peak is 14 virtual machines at the same time, meaning you <strong>pay for extra VMs and need quota</strong> during the upgrade. The "rounds" figure is my own simple model for intuition, not a promise by AKS about timing.</p>

<h4>Letting Azure upgrade for you: channels and maintenance windows</h4>
<p>There are two separate automations; do not mix them up. (1) <strong>Cluster auto-upgrade</strong> (automatic Kubernetes version upgrade) is set with <code>--auto-upgrade-channel</code> using <code>none</code>, <code>patch</code>, <code>stable</code>, <code>rapid</code> (and the older <code>node-image</code>, which the page says is no longer recommended). (2) <strong>Node OS upgrade</strong> (updating the nodes' operating system) is set with <code>--node-os-upgrade-channel</code> using <code>None</code>, <code>Unmanaged</code>, <code>SecurityPatch</code>, <code>NodeImage</code>; per the official page, new Standard clusters from API version 2023-06-01 default to <code>NodeImage</code>. To make this happen only in quiet hours use <strong>planned maintenance</strong> (maintenance windows) through <code>az aks maintenanceconfiguration add</code>, with the configuration name <code>aksManagedAutoUpgradeSchedule</code> for version upgrades and <code>aksManagedNodeOSUpgradeSchedule</code> for OS patching. That page says windows are "best effort" only and should be four hours or longer.</p>
<p>One more thing few people know: the auto-upgrade page says that from a stated future date, a cluster that stays on an unsupported version past the grace period will be upgraded by AKS, even if you chose <code>none</code>. Do not rely on "if I do not touch it, it stays put"; read the exact date on that page when you read this.</p>

<h3>Entra ID integration: sign-in and permissions</h3>
<p>By default a Kubernetes cluster trusts the certificate in the kubeconfig file: whoever holds the file gets in. Like handing building keys to someone whose name you do not know. Entra ID integration changes that: you sign in with your company account (with MFA and conditional access policies), and the cluster asks Entra "who is this person and which groups are they in". It has <strong>three levels</strong> you switch on independently:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Level 1</span><span class="lz-t">Sign-in</span><span class="lz-d"><code>--enable-aad</code>: kubectl makes you sign in with Entra</span></div>
<div class="lz-step"><span class="lz-k">Level 2</span><span class="lz-t">Admin group</span><span class="lz-d"><code>--aad-admin-group-object-ids</code>: an Entra group becomes cluster admin</span></div>
<div class="lz-step"><span class="lz-k">Level 3</span><span class="lz-t">Permissions via Azure RBAC</span><span class="lz-d"><code>--enable-azure-rbac</code>: Azure roles decide who may do what inside the cluster</span></div>
<div class="lz-step"><span class="lz-k">Back door</span><span class="lz-t">Disable local accounts</span><span class="lz-d"><code>--disable-local-accounts</code>: no more certificate kubeconfig</span></div>
</div>
<p>Details checked against the official pages (read 09 Dec 2026):</p>
<ul>
<li>Entra ID in AKS is service-managed (flag <code>--enable-aad</code>); the page says that <strong>once enabled it cannot be disabled</strong>. Use <code>az aks update</code> to enable it on an existing cluster.</li>
<li>With Azure RBAC for Kubernetes the built-in roles have exact names: <code>Azure Kubernetes Service RBAC Reader</code> (read-only in a namespace, cannot view Secrets), <code>… RBAC Writer</code> (read/write most objects, but the page warns it can access Secrets and run Pods as any ServiceAccount), <code>… RBAC Admin</code> and <code>… RBAC Cluster Admin</code> (super-user).</li>
<li>The assignment scope is the cluster's resource ID, or <code>&lt;cluster id&gt;/namespaces/&lt;name&gt;</code> to limit to one namespace (the page confirms this for Reader and Writer). A new assignment can take up to five minutes to take effect.</li>
<li>Two layers, two roles: <code>Azure Kubernetes Service Cluster User Role</code> (it contains <code>listClusterUserCredential</code>, the right to fetch the kubeconfig) assigned at cluster scope; the <code>RBAC Reader/Writer/…</code> roles decide what you may read/write inside the cluster. Without the first you cannot fetch the kubeconfig; without the second you can, but <code>kubectl</code> says Forbidden.</li>
<li>The Entra tenant must be the same tenant as the subscription that holds the cluster.</li>
<li>The escape hatch (<strong>break-glass</strong>): <code>az aks get-credentials --admin</code> returns a certificate-based kubeconfig that bypasses Entra. The page calls it a temporary fallback; once fixed, switch local accounts off again with <code>az aks update --disable-local-accounts</code>.</li>
</ul>
<div class="callout ok"><p>Link with lesson 2.2: this is exactly the "key card that opens the right room". An Azure role assigned at <em>cluster</em> scope opens every namespace; assigned at <em>namespace</em> scope it opens only that room. An Entra group is the "staff list": assign to the group, not to each person.</p></div>
<p>Also tell apart the cluster's own two identities, often confused with user identities. According to the AKS managed identity page: the <strong>control plane identity</strong> (named after the cluster) is what control plane components use to manage the cluster's Azure resources (load balancers, IPs, disks…); the <strong>kubelet identity</strong> (cluster name plus the suffix <code>-agentpool</code>) is used to authenticate to ACR, and by default has no permissions until you assign <code>AcrPull</code> as in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a>. The identity that lets your <em>Pods</em> read Key Vault is another matter (workload identity), coming in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">lesson 5.3</a>.</p>

<h3>Try it step by step: build a small cluster and delete it with one command</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (Azure CLI signed in, budget and alert set in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>). Step 0: see the real syntax on your machine, at no cost.</p>
<pre><code class="language-bash">az aks create --help
az aks upgrade --help
az aks nodepool add --help</code></pre>
<p>The authoring machine ran those <code>--help</code> commands with Azure CLI 2.93.0 (program <code>01-az-help.mjs</code>, not signed in). Your version may differ slightly; these are the options this lesson uses:</p>
<div class="out">== az aks create
--tier : Specify SKU tier for managed clusters. '--tier standard' enables a standard managed cluster service with a financially backed SLA. '--tier fr
--enable-aad : Enable managed AAD feature for cluster.
--aad-admin-group-object-ids : Comma-separated list of aad group object IDs that will be set as cluster admin.
--enable-azure-rbac : Enable Azure RBAC to control authorization checks on cluster.
--disable-local-accounts : If set to true, getting static credential will be disabled for this cluster.
--auto-upgrade-channel : Specify the upgrade channel for autoupgrade. Allowed values: node-image, none, patch, rapid, stable.
--node-os-upgrade-channel : Manner in which the OS on your nodes is updated. It could be NodeImage, None, SecurityPatch or Unmanaged. Allowed values: 
--node-resource-group : The node resource group is the resource group where all customer's resources will be created in, such as virtual machines.
--network-plugin : The Kubernetes network plugin to use. Allowed values: azure, kubenet, none.
--network-plugin-mode : The network plugin mode to use. Allowed values: overlay.
--pod-cidr : A CIDR notation IP range from which to assign pod IPs when Azure CNI Overlay or Kubenet is used (On 31 March 2028, Kubenet will be retire
== az aks upgrade
--control-plane-only : Upgrade the cluster control plane only. If not specified, both control plane AND all node pools will be upgraded.
--kubernetes-version -k : Version of Kubernetes to upgrade the cluster to, such as "1.16.9". Values from: &#96;az aks get-upgrades&#96;.
--node-image-only : Only upgrade node image for agent pools.
== az aks nodepool add
--mode : The mode for a node pool which defines a node pool's primary function. If set as "System", AKS prefers system pods scheduling to node pools w
--max-surge : Extra nodes used to speed upgrade. When specified, it represents the number or percent used, eg. 5 or 33%.
--node-taints : The node taints for the node pool.
--labels : The node labels for the node pool. See https://aka.ms/node-labels for syntax of labels.
--enable-cluster-autoscaler -e : Enable cluster autoscaler.
--min-count : Minimum nodes count used for autoscaler, when "--enable- cluster-autoscaler" specified. Please specify the value in the range of [0, 100
--max-count : Maximum nodes count used for autoscaler, when "--enable- cluster-autoscaler" specified. Please specify the value in the range of [0, 100
== az aks nodepool scale
--node-count -c : Number of nodes in the Kubernetes node pool. Default: 3.
== az aks nodepool update
--enable-cluster-autoscaler -e : Enable cluster autoscaler. For VirtualMachines pools, converts all manual scale profiles to autoscale profiles using 
--update-cluster-autoscaler -u : Update min-count or max-count for cluster autoscaler. Not supported for VirtualMachines pools; use 'az aks nodepool a
--disable-cluster-autoscaler -d : Disable cluster autoscaler. For VirtualMachines pools, converts all autoscale profiles back to manual scale profiles
== az aks nodepool upgrade
--max-surge : Extra nodes used to speed upgrade. When specified, it represents the number or percent used, eg. 5 or 33% (mutually exclusive with "--no
--node-image-only : Only upgrade agent pool's node image.
--drain-timeout : When nodes are drain how long to wait for all pods to be evicted.
== az aks get-upgrades
--name -n [Required] : Name of the managed cluster.</div>
<p>Step 1: create a dedicated resource group and an Entra group to administer the cluster. Replace <code>&lt;…&gt;</code> with your values; registry and cluster names must be unique under each service's rules.</p>
<pre><code class="language-bash">RG=rg-labflow-aks
LOC=&lt;region-ban-chon&gt;
az group create --name $RG --location $LOC --tags owner=ban env=lab cost=hoc-tap

# nhóm Entra làm admin cụm (cần quyền tạo nhóm trong tenant của bạn)
GID=$(az ad group create --display-name labflow-aks-admins &#92;
  --mail-nickname labflow-aks-admins --query id -o tsv)
az ad group member add --group $GID &#92;
  --member-id $(az ad signed-in-user show --query id -o tsv)</code></pre>
<div class="callout warn"><p><code>$GID</code> (and <code>$RG</code>, <code>$AKS_ID</code>) exist only in <strong>this terminal session</strong>. Keep the same terminal until the end of step 5. If you opened a new one, look the group up again with <code>az ad group show --group labflow-aks-admins --query id -o tsv</code> and set <code>RG=rg-labflow-aks</code> again. The Entra group lives in the tenant, not in the resource group, so deleting the resource group does <strong>not</strong> delete it.</p></div>
<p>Step 2: create a small cluster, <code>free</code> tier, two nodes, with Entra ID and Azure RBAC. Pick a small VM size that is in stock in your region (see <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">lesson 4.1</a>). <strong>Work out the vCPU quota first</strong>: the whole lab uses three nodes (two here, one in step 4), so a 2-vCPU size needs 6 vCPUs. See what is left with <code>az vm list-usage --location $LOC -o table</code>; free-trial and student subscriptions have a low quota that cannot be raised, and in that case change <code>--node-count 2</code> to <code>1</code> (and expect to see one node).</p>
<pre><code class="language-bash">az aks create --resource-group $RG --name aks-labflow &#92;
  --tier free --node-count 2 --node-vm-size &lt;co-vm-nho&gt; &#92;
  --enable-aad --aad-admin-group-object-ids $GID --enable-azure-rbac &#92;
  --generate-ssh-keys

az aks get-credentials --resource-group $RG --name aks-labflow
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az aks create</code> runs for a few minutes and prints a JSON description of the cluster, with the Entra information in managed form (<code>"managed": true</code>) and Azure RBAC enabled; the first <code>kubectl get nodes</code> <strong>opens a browser or prints a code for you to sign in with Entra</strong>, then lists two nodes in <code>Ready</code> state. If kubectl complains that <code>kubelogin</code> is missing, install it from the official page. If <code>az ad group create</code> is refused because your tenant does not allow creating groups, ask an administrator or use an existing group. <strong>Done when:</strong> you see two Ready nodes and find a second resource group whose name starts with <code>MC_</code> using <code>az group list -o table</code>.</p></div>
<p>Step 3: assign permissions to a teammate in <strong>two layers</strong> (the picture in "First week of the internship"). Layer one is the right to <em>fetch the kubeconfig</em>: <code>az aks get-credentials</code> needs <code>listClusterUserCredential</code> at cluster scope, so the <code>Azure Kubernetes Service Cluster User Role</code> role must be assigned on the <strong>whole cluster</strong> (<code>$AKS_ID</code>). Layer two is the right to <em>read Pods</em>: <code>RBAC Reader</code> assigned narrowly on a namespace. With layer two but no layer one, your teammate cannot fetch the kubeconfig and never reaches the <code>kubectl</code> step.</p>
<pre><code class="language-bash">AKS_ID=$(az aks show -g $RG -n aks-labflow --query id -o tsv)

# layer one: may fetch the kubeconfig (whole-cluster scope)
az role assignment create --assignee &lt;object-id-dong-doi&gt; &#92;
  --role "Azure Kubernetes Service Cluster User Role" --scope "$AKS_ID"

# layer two: may read Pods in the default namespace (narrow scope)
az role assignment create --assignee &lt;object-id-dong-doi&gt; &#92;
  --role "Azure Kubernetes Service RBAC Reader" &#92;
  --scope "$AKS_ID/namespaces/default"

az role assignment list --assignee &lt;object-id-dong-doi&gt; --all -o table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the list has two rows: <code>Azure Kubernetes Service Cluster User Role</code> at cluster scope and <code>Azure Kubernetes Service RBAC Reader</code> at a scope containing <code>/namespaces/default</code>. A new assignment can take up to five minutes to take effect. <strong>Done when:</strong> your teammate (or your second account) can run <code>az aks get-credentials</code>, then <code>kubectl get pods -n default</code> shows Pods, while <code>kubectl get secrets -n default</code> is refused.</p></div>
<p>Step 3b (optional): disable local accounts. This is a separate job, not part of assigning permissions. Do it only <strong>after</strong> you and your teammate have signed in with Entra successfully, because from then on the certificate kubeconfig (<code>--admin</code>) is no longer a rescue door. The flag only makes sense when the cluster already has Entra ID on, as in step 2.</p>
<pre><code class="language-bash">az aks update -g $RG -n aks-labflow --disable-local-accounts</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> after that command <code>az aks get-credentials --admin</code> is refused, while your Entra account still uses <code>kubectl</code> normally. <strong>Done when:</strong> exactly those two things hold together.</p></div>
<p>Step 4: add a user node pool, look at the upgrade path, then at the cluster itself.</p>
<pre><code class="language-bash">az aks nodepool add -g $RG --cluster-name aks-labflow --name user1 &#92;
  --mode User --node-count 1 --node-vm-size &lt;co-vm-nho&gt; &#92;
  --labels workload=labflow --max-surge 33%

az aks get-upgrades -g $RG -n aks-labflow -o table
az aks nodepool list -g $RG --cluster-name aks-labflow -o table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the pool list has two rows (the pool created with the cluster and <code>user1</code>) with <code>Mode</code> <code>System</code> and <code>User</code>; <code>kubectl get nodes --show-labels</code> shows the label <code>workload=labflow</code> on the <code>user1</code> node; <code>get-upgrades</code> prints the current version and the versions you can move to (it may be empty if the cluster is already on the newest). <strong>Done when:</strong> you apply <code>labflow-api.yaml</code> (<code>kubectl apply -f</code>) and <code>kubectl get pods -o wide</code> shows the Pods only on the <code>user1</code> node. The image <code>labflowacr.azurecr.io/…</code> in the file is an example; in the lab use your own image from <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a> or swap in a small public image.</p></div>
<p>Step 5 (the most important): <strong>clean up</strong>. Deleting the whole resource group removes the cluster and the <code>MC_</code> resource group AKS created.</p>
<pre><code class="language-bash">az group delete --name $RG --yes --no-wait
# uses the display name, so it works in a new terminal too
az ad group delete --group labflow-aks-admins</code></pre>
<p>The second command uses the display name instead of <code>$GID</code> so it still works after you opened a new terminal; forget it and an orphan Entra group stays in your tenant.</p>
<p>If you cannot clean up right away and want to stop paying for machines, <code>az aks stop</code> stops the control plane and nodes while keeping objects (except standalone Pods not owned by a Deployment); the stopped state is kept for up to 12 months, and the official page warns that in some regions a stopped cluster may not restart immediately. That page says nothing about whether the control plane is still billed while stopped, so this lesson does not claim either way; to be sure of paying nothing, delete.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if</strong> you set a PDB <code>minAvailable</code> equal to the replica count? No Pod may be evicted, the node cannot drain, and the upgrade hangs until <code>--drain-timeout</code> expires and then stops. Fix: keep <code>minAvailable</code> at least one below the replica count, and run at least two replicas.</li>
<li><strong>What if</strong> you run only one replica of the API? When its node is emptied the app drops for a moment; and if you set a PDB <code>minAvailable: 1</code> on a single replica the node cannot be emptied at all (as above). Smooth upgrades need an app that survives losing one replica.</li>
<li><strong>What if</strong> surge needs extra nodes but the subscription is out of vCPU quota? The upgrade fails at the step that creates the surge node. Check quota before upgrading, or lower <code>--max-surge</code>.</li>
<li><strong>What if</strong> you assign the wrong Entra group as cluster admin and lock yourself out? The official page uses <code>--aad-admin-group-object-ids</code> to fix it; <code>--admin</code> is a temporary rescue and needs the <code>Azure Kubernetes Service Contributor</code> role on the cluster, so do not let both doors close without someone holding enough rights.</li>
<li><strong>What if</strong> a teammate has only <code>RBAC Reader</code> on a namespace but not <code>Cluster User Role</code> on the cluster? <code>az aks get-credentials</code> is refused because the right to fetch the kubeconfig (layer one) is missing, even though layer two is complete. Add Cluster User Role at cluster scope.</li>
<li><strong>What if</strong> you picked the wrong network plugin at creation (say the node-subnet kind on a tiny subnet)? The subnet runs out of IPs, new Pods cannot start, and changing the plugin once the cluster runs is hard. Avoid it: estimate the node and maximum Pod count, then choose Overlay or a wide enough subnet before creating.</li>
<li><strong>What if</strong> you forget to delete the cluster over the weekend? Nodes are virtual machines running continuously, so the money keeps flowing (a hypothetical scenario; that is why the budget step in lesson 1.4 and <code>az group delete</code> are mandatory in every lab).</li>
</ul>

<h3>Attacker's corner: a certificate kubeconfig in the repo (hypothetical)</h3>
<p>Suppose a teammate runs <code>az aks get-credentials --admin</code> for speed, then commits the kubeconfig to a public repo. That file contains certificate-style credentials: no Entra, no MFA, no groups; whoever downloads it is cluster admin until the certificate is revoked or local accounts are turned off. Prevention: turn on Entra ID and <code>--disable-local-accounts</code> to remove this kind of credential entirely, scan for secrets before committing (<a href="/courses/devsecops">DevSecOps</a>, a course in progress, will teach it in depth), and assign permissions to groups on the least-privilege principle. This is a hypothetical scenario for illustration, not a named incident.</p>

<h3>With cuongthai.com: what does AKS replace on one VPS plus Compose plus scripts, and when is it not needed yet</h3>
<p>cuongthai.com runs Docker Compose on one 6 GB VPS: images are built on the home machine, the VPS pulls them and swaps containers with a script. The 03/07/2026 incident (two deploys that started automatically on push, raced each other, and the feed returned 500 because the schema lagged behind the new image) came from <em>nobody coordinating the swap</em>; your fix was to drop deploy-on-push and run one manual script in a fixed order. Kubernetes (and AKS) would replace part of that: a Deployment rolls Pods one by one, a <code>readinessProbe</code> keeps unready Pods from receiving requests, a PDB keeps a minimum number of replicas alive. But in return you run a whole cluster: nodes, version upgrades, Entra permissions, ingress. For one app, one operator and one VPS, Compose plus a script is still enough and much cheaper. AKS pays off when many services must scale independently, several teams deploy to the same platform, or the customer requires Kubernetes. A deeper comparison of platforms is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy 14.3</a> and <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>.</p>

<h3>How it is done at a company</h3>
<ul>
<li>The cluster lives in a resource group with tags for owner, environment and cost centre; an Azure policy blocks creating clusters without tags or in the wrong region.</li>
<li>Entra ID is almost always on; permissions go to <strong>groups</strong> (developers: Writer on the team's namespace; operations: Admin; read-only group: Reader), never to individuals. Local accounts are usually disabled.</li>
<li>One cluster per environment, or at least a separate pool/namespace; upgrades are tried in non-production first (the official page also advises upgrading non-production pools first).</li>
<li>The cluster and node pools are declared in Bicep/Terraform in a repo (taught properly in <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>, and rebuilt in lesson 12.1 of this course), not clicked in the portal.</li>
<li>Maintenance windows are set for nights or weekends according to the customer contract; every upgrade is recorded as a work item.</li>
<li>Interns usually receive <code>Reader</code> on the cluster's resource group, <strong>Cluster User Role</strong> at cluster scope (to fetch the kubeconfig) and <strong>RBAC Reader</strong> on one namespace; your first job is to read: <code>kubectl get/describe/logs</code>, do not edit.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) How does AKS differ from building Kubernetes yourself on virtual machines?</strong> Model answer: Azure operates the control plane (API server, etcd, scheduler, controllers); you manage node pools, apps, network and secrets. Follow-up: "Can you SSH into the control plane?" No, and you do not need to. Common mistake: saying "Azure handles everything"; in reality nodes, upgrades, RBAC and backup are still yours.</p>
<p><strong>2. (Intern → 1 year) How does a system node pool differ from a user node pool, and why separate them?</strong> Model answer: the system pool mainly runs the cluster's Pods (CoreDNS…), the user pool runs apps; separating them stops a resource-hungry app from killing the cluster's DNS. Follow-up: "How do you make a Pod land on the right pool?" nodeSelector with a label; a taint on the pool keeps strangers out, and a toleration is the line in a Pod saying "I can live with this taint" so it may enter. Common mistake: putting everything in one pool.</p>
<p><strong>3. (1–2 years) How does an AKS upgrade from 1.33 to 1.35 happen, and what makes it hang?</strong> Model answer: minor versions cannot be skipped, so go 1.34 then 1.35; control plane first, node pools after, pool by pool; nodes get a surge node and are cordoned/drained. It usually hangs because of an over-tight PDB, no quota for the surge node, or a drain that exceeds its timeout. Follow-up: "How do you choose <code>--max-surge</code>?" 33% for production per the recommendation; higher is faster but costs more temporary VMs. Common mistake: thinking nodes can be upgraded before the control plane.</p>
<p><strong>4. (3+ years) Design cluster access for 30 engineers in 3 teams, with a customer who requires traceability.</strong> Model answer: Entra ID plus Azure RBAC for Kubernetes, groups per team and per namespace, minimal Reader/Writer/Admin roles, local accounts disabled, break-glass with a procedure and logging, role assignments through IaC in a reviewed repo. Follow-up: "Can Writer read Secrets?" The official page warns that it can. Common mistake: giving the whole team Cluster Admin for convenience.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Recreate <code>cum.json</code> (change the node count of <code>user1</code> to 12 and <code>maxSurge</code> to <code>"25%"</code>), run <code>node 02-nang-cap-sim.mjs 1.35.0</code>. Compute by hand the surge node count (rounded up) and the number of rounds, then compare with the output.</li>
<li>Set <code>"lts": true</code> and run again; observe the difference in the number of steps. Explain in one sentence why the simulation allows it, and remember it is only a simulation of the documented rules.</li>
<li>Change <code>minAvailable</code> in <code>labflow-api.yaml</code> to 3, run <code>03-kiem-manifest.mjs</code>, read the "drain" line. Write one sentence on what that does to a node upgrade.</li>
<li>If you have an Azure account: do "Try it step by step" up to step 4, then <strong>always run step 5 to clean up</strong>.</li>
</ol>
<p><strong>Done when:</strong> you can explain why <code>1.33 → 1.35</code> takes two steps, why <code>minAvailable</code> equal to the replica count hangs an upgrade, and (if you did the lab) <code>az group list</code> no longer shows <code>rg-labflow-aks</code> or <code>MC_…</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">AKS</span><span class="v">Azure runs the control plane; you manage nodes and apps</span></div>
<div class="kv"><span class="k">Control plane</span><span class="v">API server, etcd, scheduler, controllers</span></div>
<div class="kv"><span class="k">Node pool</span><span class="v">a group of machines with one configuration; System and User kinds</span></div>
<div class="kv"><span class="k">Node resource group</span><span class="v">the second resource group AKS creates itself; do not edit by hand</span></div>
<div class="kv"><span class="k">Surge</span><span class="v">extra temporary nodes added so an upgrade does not lose capacity</span></div>
<div class="kv"><span class="k">Cordon / Drain</span><span class="v">stop accepting new Pods / move existing Pods to other nodes</span></div>
<div class="kv"><span class="k">PodDisruptionBudget</span><span class="v">a rule for how many Pods must stay alive while nodes are emptied</span></div>
<div class="kv"><span class="k">Kubelet identity</span><span class="v">the node's managed identity, used to pull images from ACR</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Azure operates the control plane; nodes, apps, network, secrets and backup remain yours.</li>
<li>Node pools split System (cluster Pods) from User (apps); choose the pool with labels and nodeSelector; change the node count with <code>nodepool scale</code> or the cluster autoscaler.</li>
<li>Never edit resources in the <code>MC_</code> resource group by hand; change them through the AKS API or IaC.</li>
<li>Upgrades: no skipping minor versions, control plane before node pools, surge rounded up, an over-tight PDB hangs them.</li>
<li>Entra ID authorises in two layers: Cluster User Role to fetch the kubeconfig, RBAC Reader/Writer to read/write in the cluster; assign to groups, at narrow scope, then disable local accounts.</li>
<li>For cuongthai.com on one VPS Compose plus a script is still enough; AKS pays off when scale and team size demand it.</li>
</ul>

<p>📌 Further reading on the official pages:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Kubernetes Service documentation</span><span class="lc-sub">The entry point to all AKS docs: concepts, upgrades, security.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/support-policies" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AKS support policies</span><span class="lc-sub">The table of who is responsible for what, and the rule against editing the node resource group.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/upgrade-aks-node-pools-rolling" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Rolling node pool upgrades</span><span class="lc-sub">max surge, drain timeout, soak time and upgrade events.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/manage-azure-rbac" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Use Azure RBAC for Kubernetes authorization</span><span class="lc-sub">The RBAC Reader/Writer/Admin roles and namespace scope.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · AKS: Kubernetes do Azure quản lý</span>
<h2>AKS: Azure lo "bộ não" của cụm, còn node, nâng cấp và quyền truy cập vẫn là việc của bạn</h2>
<p class="lead">Bài này trả lời một câu: khi thuê <strong>AKS</strong> (Azure Kubernetes Service, tạm dịch: dịch vụ Kubernetes do Azure quản lý), Azure gánh phần nào và phần nào vẫn nằm trên vai bạn? Học xong, bạn chỉ ra được ranh giới đó trên một sơ đồ, tạo một cụm nhỏ trong resource group riêng, thêm một <strong>node pool</strong> (nhóm máy chạy ứng dụng), đọc được kế hoạch nâng cấp phiên bản, và nối cụm với <strong>Microsoft Entra ID</strong> (tên mới của Azure Active Directory) để đăng nhập và phân quyền mà không phát kubeconfig dùng chung. Còn cách Kubernetes vận hành bên trong (Pod, Deployment, Service…) thuộc khoá <a href="/courses/kubernetes">Kubernetes</a>; bài này chỉ dạy phần riêng của AKS.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>, <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">Cloud AWS 7.4 — EC2 vs ECS vs EKS vs App Runner</a>: bạn đã biết cụm Kubernetes có một phần điều khiển và các máy chạy ứng dụng, và đã đặt EKS cạnh các lựa chọn khác. Bài này không dạy lại. Nó chỉ chỉ chỗ AKS khác: ai trả lời cho phần điều khiển, node pool và nâng cấp ở Azure, và đăng nhập bằng Entra ID.</p></div>
<p>Nền cần có: danh tính và vai trò ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>, managed identity ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>, chi phí và ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>, kho ảnh ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a>. Bài sau, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">5.3</a>, mới đem LabFlow lên cụm này (ingress, bí mật từ Key Vault, workload identity).</p>

<h3>Tuần đầu thực tập: "kubectl báo Forbidden, mà em là người tạo cụm" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing cho khách dùng Azure. Mentor cấp cho bạn quyền Contributor trên một resource group có cụm AKS của khách. Bạn chạy <code>az aks get-credentials</code>, rồi <code>kubectl get pods -A</code> và nhận lỗi <code>Forbidden</code>. Bạn vừa thấy cụm trên portal, vừa có Contributor, sao lại bị chặn? Lý do: ở AKS có <strong>hai lớp quyền khác nhau</strong>. Lớp một là quyền trên <em>tài nguyên Azure</em> (được tạo, xoá, nâng cấp cụm). Lớp hai là quyền <em>bên trong Kubernetes</em> (được xem Pod, sửa Deployment). Contributor thuộc lớp một, và lớp một còn gồm cả việc <em>lấy kubeconfig</em>: lệnh <code>az aks get-credentials</code> cần quyền <code>listClusterUserCredential</code> trên cụm, mà Contributor có quyền này. Vì thế <code>get-credentials</code> chạy trót lọt, còn lỗi chỉ hiện ra ở <code>kubectl</code>: lớp hai (đọc Pod) cần thêm một vai trò RBAC của Kubernetes, hoặc bạn phải thuộc nhóm admin Entra của cụm. Nếu cụm bật Entra ID và Azure RBAC cho Kubernetes thì lớp hai cũng do vai trò Azure cấp, nhưng bằng những vai trò khác. Hiểu hai lớp này giải thích được phần lớn câu hỏi "vì sao em không vào được" ở tuần đầu. Mục "Tích hợp Entra ID" bên dưới đi vào chi tiết. Hình dưới là hai lớp theo thứ tự bạn gặp chúng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lớp một</span><span class="lz-t">Lấy kubeconfig</span><span class="lz-d"><code>az aks get-credentials</code> cần <code>listClusterUserCredential</code> ở phạm vi cụm: vai trò <code>Azure Kubernetes Service Cluster User Role</code>, hoặc Contributor (đã gồm quyền này)</span></div>
<div class="lz-step"><span class="lz-k">Lớp hai</span><span class="lz-t">Đọc/sửa Pod</span><span class="lz-d"><code>kubectl get pods</code> cần vai trò RBAC của Kubernetes (ví dụ <code>RBAC Reader</code>) hoặc thuộc nhóm admin Entra; Contributor không thay được bước này</span></div>
</div>

<h3>Bảng đối chiếu EKS ↔ AKS</h3>
<table>
<thead><tr><th>Việc</th><th>AWS (EKS)</th><th>Azure (AKS)</th></tr></thead>
<tbody>
<tr><td>Phần điều khiển cụm (API server, etcd…)</td><td>Do AWS quản lý</td><td>Do Azure quản lý, không có "máy control plane" nào trong subscription của bạn</td></tr>
<tr><td>Máy chạy ứng dụng</td><td>Node group / máy EC2 của bạn</td><td><strong>Node pool</strong> (nhóm node cùng cấu hình), thực chất là Virtual Machine Scale Set trong một resource group do AKS tạo</td></tr>
<tr><td>Đăng nhập người dùng</td><td>Danh tính IAM được ánh xạ sang quyền Kubernetes</td><td>Microsoft Entra ID, có thể phân quyền bằng chính Azure RBAC</td></tr>
<tr><td>Kéo ảnh từ kho riêng</td><td>ECR, cấp quyền cho role của node</td><td>ACR, <code>AcrPull</code> cho kubelet identity (đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1</a>)</td></tr>
<tr><td>Mạng của cụm</td><td>VPC, subnet</td><td>VNet, subnet (nền ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>), cộng một lựa chọn lúc tạo cụm: <strong>network plugin</strong> (Azure CNI, Azure CNI Overlay hoặc kubenet) quyết định Pod lấy IP ở đâu</td></tr>
</tbody></table>
<p>Khác biệt cần nhớ nhất không nằm ở bảng mà ở thói quen: trong EKS bạn hay nghĩ "IAM role cho node", còn ở AKS bạn nghĩ "<strong>managed identity</strong> cho cụm và cho kubelet" cùng "vai trò Azure gán ở đúng phạm vi".</p>

<h3>Liên tưởng: toà nhà văn phòng cho thuê</h3>
<p>Hãy nghĩ AKS là một toà nhà văn phòng. <strong>Ban quản lý toà nhà</strong> (Azure) lo phòng điều khiển trung tâm: thang máy, điện, báo cháy, sổ ghi ai ở phòng nào. Đó là <strong>control plane</strong> (phần điều khiển của cụm). Bạn thuê các <strong>phòng</strong> (node), đặt bàn ghế và nhân viên (Pod chạy ứng dụng) vào đó, và tự quyết định có thêm phòng không. Ban quản lý đôi khi báo "tuần sau thay hệ thống điện"; <em>lịch nâng cấp</em> thì bạn phải chọn giờ và xác nhận để nhân viên không bị đuổi ra giữa giờ làm. <em>Thẻ ra vào</em> (Entra ID) do phòng nhân sự cấp, ban quản lý chỉ đọc thẻ. Chỗ dễ hiểu lầm: ban quản lý lo toà nhà, không lo đồ đạc trong phòng bạn. Phòng nào ngập vì bạn để vòi nước chảy thì đó vẫn là việc của bạn.</p>

<h3>Control plane do Azure lo: phần nào, và bạn trả gì</h3>
<p>Một cụm Kubernetes có một "bộ não" gồm <code>kube-apiserver</code> (cổng nhận mọi lệnh), <code>etcd</code> (kho lưu trạng thái cụm), <code>kube-scheduler</code> (quyết định Pod chạy ở node nào), <code>kube-controller-manager</code> và <code>cloud-controller-manager</code> (các vòng lặp giữ trạng thái đúng như bạn khai báo). Trang khái niệm của AKS ghi rằng control plane do Azure quản lý. Bạn không SSH vào máy chạy chúng, không vá, không sao lưu etcd, không tự lo chuyện chúng sống hay chết. Bạn chỉ gọi vào API server bằng <code>kubectl</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ứng dụng của bạn</span><span class="lz-v">Image, Deployment, Service, cấu hình, bí mật, <strong>việc của bạn</strong></span></div>
<div class="lz-layer"><span class="lz-k">Cấu hình node pool</span><span class="lz-v">Cỡ VM, số node, nhãn, taint, <strong>của bạn</strong> (theo trang chính sách hỗ trợ)</span></div>
<div class="lz-layer"><span class="lz-k">Phiên bản Kubernetes, hệ điều hành node</span><span class="lz-v"><strong>Chia sẻ</strong>: Azure cung cấp bản mới và công cụ, bạn chọn thời điểm/kênh</span></div>
<div class="lz-layer"><span class="lz-k">Mạng, RBAC trong cụm, bí mật, sao lưu</span><span class="lz-v">VNet, NSG, Kubernetes RBAC, bảo vệ Pod, sao lưu và khôi phục: <strong>của bạn</strong></span></div>
<div class="lz-layer"><span class="lz-k">Control plane (API server, etcd, scheduler, controllers)</span><span class="lz-v"><strong>Azure</strong> vận hành; tự sửa node hỏng (auto-repair) cũng do Azure</span></div>
</div>
<p>Sơ đồ trên tóm lại bảng "ai chịu trách nhiệm" trong trang chính sách hỗ trợ của AKS (đọc ngày 09/12/2026). Dòng đáng nhớ nhất: <strong>bí mật, mạng, sao lưu, bảo vệ Pod đều là của bạn</strong>. Một nhóm "ingress controller" không phải của Microsoft (như nginx) cũng do bạn tự chịu, trang đó ghi là không được hỗ trợ chính thức.</p>

<h4>Mạng của cụm: Pod lấy IP ở đâu (network plugin)</h4>
<p>Khi tạo cụm bạn chọn <strong>network plugin</strong> (phần mềm mạng cấp IP cho Pod) bằng <code>--network-plugin</code> (<code>azure</code>, <code>kubenet</code>, <code>none</code>) và <code>--network-plugin-mode</code> (<code>overlay</code>). Lựa chọn này quyết định Pod nhận IP từ đâu, tức là cụm ngốn bao nhiêu địa chỉ của VNet, và rất khó đổi sau khi cụm đã chạy. Hãy chọn trước khi tạo, đừng để mặc định rồi mới hỏi.</p>
<table>
<thead><tr><th>Lựa chọn</th><th>Pod lấy IP từ</th><th>Cần nhớ</th></tr></thead>
<tbody>
<tr><td>Azure CNI (node subnet)</td><td>Chính subnet của node, mỗi Pod một IP thật trong VNet</td><td>Trang chính thức gọi là kiểu cũ (legacy); ngốn IP của subnet rất nhanh</td></tr>
<tr><td>Azure CNI Overlay (<code>--network-plugin azure --network-plugin-mode overlay</code>)</td><td>Một dải CIDR riêng tư bạn khai lúc tạo (<code>--pod-cidr</code>), mỗi node được một khúc /24</td><td>Subnet chỉ cấp IP cho node; Pod không có IP thật trong VNet</td></tr>
<tr><td>kubenet (<code>--network-plugin kubenet</code>)</td><td>Dải CIDR riêng của Pod, NAT qua node</td><td>Trang chính thức báo AKS ngừng hỗ trợ kubenet từ 31/3/2028, nên cụm mới không nên chọn</td></tr>
</tbody></table>
<p>Ví dụ: subnet /24 chỉ có khoảng 250 địa chỉ. Với kiểu node subnet, 10 node chạy 30 Pod mỗi node đã cần khoảng 300 IP và subnet cạn; với Overlay, subnet chỉ cần chỗ cho 10 node. Bài lab dùng cấu hình mặc định của <code>az aks create</code> để đơn giản; ở công ty, kiến trúc sư mạng chọn plugin trước khi ai gõ lệnh tạo cụm.</p>

<h3>Ba bậc của cụm: Free, Standard, Premium</h3>
<p>Phần "phí quản lý" của control plane chọn theo <strong>tier</strong> (bậc dịch vụ). Trang chính thức nêu ba bậc: <code>free</code>, <code>standard</code>, <code>premium</code>, đặt bằng <code>--tier</code> khi tạo cụm. Điểm khác chính: <code>free</code> không có SLA (cam kết uptime kèm bồi thường tài chính), <code>standard</code> bật SLA mặc định, <code>premium</code> thêm hỗ trợ dài hạn (LTS) cho phiên bản Kubernetes. Cụm lab của bạn dùng <code>free</code>. Production nên dùng <code>standard</code> trở lên; bài này không chép bảng giá vì giá đổi theo thời gian, hãy xem trang giá chính thức. Dù tier nào, <strong>các node vẫn là máy ảo bạn trả tiền</strong>: control plane miễn phí không có nghĩa cụm miễn phí.</p>

<h3>Node resource group: "tầng hầm" mà bạn đừng sửa tay</h3>
<p>Khi tạo cụm, AKS tự tạo thêm một resource group thứ hai gọi là <strong>node resource group</strong> (nhóm tài nguyên chứa node), mặc định có tên bắt đầu bằng <code>MC_</code> và bạn có thể đặt tên riêng bằng <code>--node-resource-group</code>. Trong đó là máy ảo, scale set, đĩa, load balancer… mà AKS dựng cho bạn. Trang chính sách hỗ trợ nói rõ: sửa tài nguyên IaaS của node bằng portal hay API trực tiếp là <strong>không được hỗ trợ</strong>, làm vậy có thể khiến cụm "unsupportable" (không còn được hỗ trợ), và thay đổi không đi qua API của AKS sẽ không giữ lại sau khi nâng cấp, scale hay khởi động lại. Quy tắc thực dụng: muốn đổi node thì đổi bằng <code>az aks nodepool …</code> hoặc IaC, đừng vào portal chỉnh scale set.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉnh tay máy ảo trong resource group MC_ rồi tưởng đã xong.</strong> Bạn thêm đĩa hay đổi cấu hình scale set bằng portal cho nhanh; sau lần nâng cấp node tiếp theo, thay đổi biến mất, và tệ hơn là cụm có thể mất hỗ trợ. Cách tránh: mọi thay đổi node đi qua AKS API (<code>az aks nodepool update</code>, Bicep, Terraform). Cần thêm thứ chạy trên mọi node thì dùng DaemonSet trong Kubernetes, nhưng nhớ DaemonSet làm hỏng node thì vẫn là việc của bạn.</p></div>

<h3>Node pool: system và user</h3>
<p><strong>Node pool</strong> là nhóm node cùng cỡ VM, cùng phiên bản, cùng cấu hình; một cụm có thể có nhiều pool (ví dụ pool nhỏ cho hệ thống, pool lớn cho ứng dụng, pool GPU cho AI). Có hai loại, đặt bằng <code>--mode</code>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">System node pool (pool hệ thống)</span><span class="v">chủ yếu chạy Pod của chính cụm như CoreDNS và konnectivity-agent</span></div>
<div class="kv"><span class="k">User node pool (pool người dùng)</span><span class="v">chủ yếu chạy Pod ứng dụng của bạn</span></div>
</div>
<p>Ý nghĩa thực tế: <strong>tách ứng dụng khỏi Pod hệ thống</strong> để một ứng dụng ngốn RAM không làm DNS của cả cụm chết theo. Muốn Pod của bạn rơi đúng pool, gắn nhãn (<code>--labels</code>) cho pool rồi dùng <code>nodeSelector</code> trong manifest; muốn "cấm" Pod lạ vào pool đặc biệt thì thêm taint (<code>--node-taints</code>). <strong>Taint</strong> là vết "cấm cửa" gắn lên node: Pod nào không khai báo gì sẽ không được xếp vào đó. <strong>Toleration</strong> là dòng Pod khai báo "tôi chịu được taint này"; có nó thì Pod mới được phép xếp vào node bị taint. Toleration chỉ <em>cho phép</em>, không <em>ép</em> Pod đến pool đó, nên thường dùng cùng nodeSelector. Cú pháp chi tiết nằm ở khoá Kubernetes. Dưới đây là manifest LabFlow API dùng nhãn <code>workload=labflow</code> và một <strong>PodDisruptionBudget</strong> (PDB, "ngân sách gián đoạn": luật nói tối thiểu bao nhiêu Pod phải còn sống khi node bị dọn). Tệp có trong <code>chay/azd-5-2-aks/</code>; bạn tạo lại cùng nội dung:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      nodeSelector:
        workload: labflow
      containers:
        - name: api
          image: labflowacr.azurecr.io/labflow/api:1.0.0
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /healthz
              port: 3000
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: labflow-api</code></pre>
<p>Đọc thử bằng chương trình thật (js-yaml). Vì <code>kubectl apply</code> cần một máy chủ API để hỏi, máy soạn không chạy lệnh đó; phần dưới chỉ kiểm cú pháp YAML và tính phép trừ đơn giản:</p>
<pre><code class="language-javascript">// CHẠY THẬT: js-yaml đọc manifest (kubectl apply cần máy chủ API nên không chạy ở máy soạn).
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const f = new URL('./labflow-api.yaml', import.meta.url);
const docs = yaml.loadAll(readFileSync(f, 'utf8'));
for (const d of docs) console.log(&#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;, Object.keys(d.spec).join(','));
const dep = docs[0], pdb = docs[1];
console.log('nodeSelector:', JSON.stringify(dep.spec.template.spec.nodeSelector));
console.log(&#96;replicas=&#36;{dep.spec.replicas}, minAvailable=&#36;{pdb.spec.minAvailable} =&gt; drain được tối đa &#36;{dep.spec.replicas - pdb.spec.minAvailable} pod cùng lúc&#96;);</code></pre>
<div class="out">Deployment/labflow-api replicas,selector,template
PodDisruptionBudget/labflow-api minAvailable,selector
nodeSelector: {"workload":"labflow"}
replicas=3, minAvailable=2 =&gt; drain được tối đa 1 pod cùng lúc</div>
<p>Dòng cuối đáng nhớ: 3 bản sao trừ <code>minAvailable: 2</code> thì mỗi lúc chỉ được dọn <strong>một</strong> Pod. Khi AKS nâng cấp node, nó phải "dọn" (drain) từng node; PDB là thứ bảo vệ ứng dụng khỏi bị dọn quá tay. Nhưng nhớ chiều ngược lại ở mục "Nếu… thì sao".</p>

<h4>Thêm bớt node: scale tay và cluster autoscaler</h4>
<p>Có hai cách đổi số node của một pool. (1) <strong>Scale tay</strong>: bạn nói thẳng "pool này 3 node" bằng <code>az aks nodepool scale --node-count</code>. (2) <strong>Cluster autoscaler</strong> (bộ tự co giãn node): bạn chỉ khai khoảng <code>--min-count</code> đến <code>--max-count</code>, còn AKS tự <strong>thêm node</strong> khi có Pod không xếp lịch được vì thiếu tài nguyên (Pod đứng ở trạng thái Pending), và <strong>bớt node</strong> khi có node dùng ít mà Pod trên đó dời đi chỗ khác an toàn được.</p>
<pre><code class="language-bash"># Cách 1: scale tay, bạn tự chọn số node
az aks nodepool scale -g $RG --cluster-name aks-labflow --name user1 --node-count 3

# Cách 2: cluster autoscaler, bạn chọn khoảng; AKS chọn số node
az aks nodepool update -g $RG --cluster-name aks-labflow --name user1 &#92;
  --enable-cluster-autoscaler --min-count 1 --max-count 5
# (hoặc khai ngay lúc tạo pool: az aks nodepool add ... --enable-cluster-autoscaler --min-count 1 --max-count 5)

# đổi khoảng sau này
az aks nodepool update -g $RG --cluster-name aks-labflow --name user1 &#92;
  --update-cluster-autoscaler --min-count 2 --max-count 8</code></pre>
<p>Ví dụ với khoảng 1 đến 5: bạn tăng Deployment lên 20 bản sao, nhiều Pod Pending vì node hiện có hết chỗ, autoscaler thêm node dần tới tối đa 5; khi bạn giảm lại, node thừa được bớt dần về 1. Hai điểm nối với phần nâng cấp: node tự thêm vẫn là máy ảo tính tiền và cần quota vCPU như node surge, nên <code>--max-count</code> chính là trần chi phí và trần quota bạn chấp nhận; và khi đã bật autoscaler, hãy để nó quyết định số node trong khoảng min-max thay vì vừa scale tay vừa để nó chạy (trang tài liệu cũng dặn đừng chỉnh scale set bằng tay).</p>

<h3>Nâng cấp: version, từng bước, từng pool</h3>
<p>Kubernetes ra bản minor (số giữa, ví dụ <code>1.34</code>) đều đặn, và AKS chỉ hỗ trợ ba bản GA gần nhất: bản mới nhất N cùng N-1 và N-2 (trang phiên bản được hỗ trợ). Cụm của bạn đứng yên thì sớm muộn bản của nó thành "quá cũ". Có ba luật phải thuộc, đều từ trang nâng cấp chính thức:</p>
<ul>
<li>Cụm thường (không-LTS) <strong>không được nhảy cóc bản minor</strong>: từ 1.33 lên 1.35 phải đi qua 1.34. (Trang chính thức ghi: cụm LTS, gói hỗ trợ dài hạn đi cùng tier Premium, được nhảy bản minor khi lên bản LTS cao hơn do AKS đưa ra.)</li>
<li><strong>Control plane luôn phải bằng hoặc mới hơn mọi node pool.</strong> Không thể nâng node trước control plane.</li>
<li><code>az aks upgrade</code> không kèm cờ gì sẽ nâng control plane trước rồi nâng từng node pool lần lượt; thêm <code>--control-plane-only</code> nếu muốn tách hai bước.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xem đường đi</span><span class="lz-d"><code>az aks get-upgrades</code> liệt kê bản có thể lên</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Control plane trước</span><span class="lz-d">Azure nâng; API vẫn trả lời, Pod đang chạy không bị đụng</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Node pool, từng pool</span><span class="lz-d">thêm node phụ (surge), cordon + drain node cũ, xoá nó</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Pod Ready, ứng dụng trả lời, rồi mới sang pool/bản kế</span></div>
</div>
<p><strong>Surge</strong> (node phụ tạm thời): mặc định AKS thêm một node phụ khi nâng một pool; đặt bằng <code>--max-surge</code>, nhận số nguyên (<code>5</code>) hoặc phần trăm (<code>33%</code>), phần trăm được <strong>làm tròn lên</strong>. Trang chính thức khuyến nghị 33% cho pool production, và nhắc surge cần đủ quota vCPU trong subscription. <strong>Cordon</strong> là đánh dấu node "không nhận Pod mới", <strong>drain</strong> là đuổi Pod hiện có sang node khác một cách lịch sự (tôn trọng PDB). Mặc định drain chờ tối đa 30 phút (<code>--drain-timeout</code>); quá hạn mà Pod còn đó thì thao tác nâng cấp dừng.</p>
<p>Để thấy kế hoạch bằng số, tôi viết một chương trình <strong>mô phỏng</strong> đọc tệp mô tả cụm (<code>cum.json</code>) rồi áp ba luật trên. Nó không phải <code>az aks</code> thật: nó bỏ qua PDB, drain-timeout, quota vCPU và auto-upgrade.</p>
<pre><code class="language-json">{
  "name": "aks-labflow-dev",
  "tier": "free",
  "controlPlaneVersion": "1.33.4",
  "lts": false,
  "pools": [
    { "name": "system", "mode": "System", "nodes": 3, "version": "1.33.4", "maxSurge": "1" },
    { "name": "user1", "mode": "User", "nodes": 10, "version": "1.33.4", "maxSurge": "33%" }
  ]
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: đọc cum.json rồi áp quy tắc nâng cấp AKS theo tài liệu chính thức.
import { readFileSync } from 'node:fs';
const cum = JSON.parse(readFileSync(new URL('./cum.json', import.meta.url), 'utf8'));
const dich = process.argv[2] ?? '1.35.0';
const minor = (v) =&gt; Number(v.split('.')[1]);
const surgeNodes = (s, n) =&gt; (s.endsWith('%') ? Math.ceil((n * Number(s.slice(0, -1))) / 100) : Number(s));

console.log('MÔ PHỎNG (không phải az aks thật) — quy tắc theo learn.microsoft.com/azure/aks/upgrade-aks-control-plane và upgrade-aks-node-pools-rolling');
console.log(&#96;cụm: &#36;{cum.name}, control plane &#36;{cum.controlPlaneVersion}, đích &#36;{dich}&#96;);
const buoc = [];
if (!cum.lts) {
  for (let m = minor(cum.controlPlaneVersion) + 1; m &lt;= minor(dich); m++) buoc.push(&#96;1.&#36;{m}&#96;);
  if (buoc.length &gt; 1) console.log(&#96;quy tắc: cụm không-LTS không được nhảy cóc bản minor =&gt; đi &#36;{buoc.length} bước: &#36;{buoc.join(' -&gt; ')}&#96;);
} else buoc.push(dich);
for (const v of buoc) {
  console.log(&#96;--- bước nâng lên &#36;{v} ---&#96;);
  console.log(&#96;1) control plane -&gt; &#36;{v} (Azure làm; node pool vẫn cũ, API vẫn trả lời)&#96;);
  let i = 2;
  for (const p of cum.pools) {
    const s = surgeNodes(p.maxSurge, p.nodes);
    const vong = Math.ceil(p.nodes / s);
    console.log(&#96;&#36;{i++}) pool &#36;{p.name} (&#36;{p.mode}, &#36;{p.nodes} nút, maxSurge &#36;{p.maxSurge} =&gt; &#36;{s} nút phụ): &#36;{vong} vòng cordon+drain, đỉnh &#36;{p.nodes + s} VM cùng lúc&#96;);
  }
}
const nguoc = cum.pools.map((p) =&gt; &#96;&#36;{p.name}=&#36;{p.version}&#96;);
console.log(&#96;kiểm: pool nâng TRƯỚC control plane? không cho phép (control plane phải &gt;= pool). pool hiện tại: &#36;{nguoc.join(', ')}&#96;);
console.log('BỎ QUA: PodDisruptionBudget, drain-timeout, soak, quota vCPU, auto-upgrade, bản vá.');</code></pre>
<div class="out">MÔ PHỎNG (không phải az aks thật) — quy tắc theo learn.microsoft.com/azure/aks/upgrade-aks-control-plane và upgrade-aks-node-pools-rolling
cụm: aks-labflow-dev, control plane 1.33.4, đích 1.35.0
quy tắc: cụm không-LTS không được nhảy cóc bản minor =&gt; đi 2 bước: 1.34 -&gt; 1.35
--- bước nâng lên 1.34 ---
1) control plane -&gt; 1.34 (Azure làm; node pool vẫn cũ, API vẫn trả lời)
2) pool system (System, 3 nút, maxSurge 1 =&gt; 1 nút phụ): 3 vòng cordon+drain, đỉnh 4 VM cùng lúc
3) pool user1 (User, 10 nút, maxSurge 33% =&gt; 4 nút phụ): 3 vòng cordon+drain, đỉnh 14 VM cùng lúc
--- bước nâng lên 1.35 ---
1) control plane -&gt; 1.35 (Azure làm; node pool vẫn cũ, API vẫn trả lời)
2) pool system (System, 3 nút, maxSurge 1 =&gt; 1 nút phụ): 3 vòng cordon+drain, đỉnh 4 VM cùng lúc
3) pool user1 (User, 10 nút, maxSurge 33% =&gt; 4 nút phụ): 3 vòng cordon+drain, đỉnh 14 VM cùng lúc
kiểm: pool nâng TRƯỚC control plane? không cho phép (control plane phải &gt;= pool). pool hiện tại: system=1.33.4, user1=1.33.4
BỎ QUA: PodDisruptionBudget, drain-timeout, soak, quota vCPU, auto-upgrade, bản vá.</div>
<p>Đọc kết quả: pool <code>user1</code> có 10 node, <code>33%</code> của 10 là 3,3 nên làm tròn lên 4 node phụ; 10 node chia nhóm 4 thì cần 3 vòng; đỉnh là 14 máy ảo chạy cùng lúc, tức bạn <strong>trả thêm tiền VM và cần quota</strong> trong lúc nâng cấp. Con số "vòng" ở đây là mô hình đơn giản của tôi để dễ hình dung, không phải lời hứa của AKS về thời gian.</p>

<h4>Để Azure tự nâng: kênh nâng cấp và cửa sổ bảo trì</h4>
<p>Có hai thứ tự động hoá riêng, đừng nhầm. (1) <strong>Cluster auto-upgrade</strong> (tự nâng phiên bản Kubernetes) đặt bằng <code>--auto-upgrade-channel</code> với các giá trị <code>none</code>, <code>patch</code>, <code>stable</code>, <code>rapid</code> (và <code>node-image</code> cũ, trang ghi không còn khuyến nghị). (2) <strong>Node OS upgrade</strong> (cập nhật hệ điều hành node) đặt bằng <code>--node-os-upgrade-channel</code> với <code>None</code>, <code>Unmanaged</code>, <code>SecurityPatch</code>, <code>NodeImage</code>; cụm Standard mới tạo từ API 2023-06-01 mặc định dùng <code>NodeImage</code>, theo trang chính thức. Muốn việc đó chỉ xảy ra trong giờ thấp điểm thì dùng <strong>planned maintenance</strong> (cửa sổ bảo trì) bằng <code>az aks maintenanceconfiguration add</code> với tên cấu hình <code>aksManagedAutoUpgradeSchedule</code> cho nâng phiên bản và <code>aksManagedNodeOSUpgradeSchedule</code> cho vá hệ điều hành. Trang này ghi cửa sổ chỉ "best effort" (cố gắng chứ không đảm bảo) và nên dài từ bốn giờ trở lên.</p>
<p>Còn một điều ít người biết: trang auto-upgrade ghi rằng từ một ngày xác định trong tương lai, cụm ở lại phiên bản không còn được hỗ trợ quá thời gian ân hạn sẽ bị AKS tự nâng, kể cả khi bạn chọn <code>none</code>. Đừng dựa vào "tôi không đụng thì nó đứng yên"; hãy xem ngày chính xác ở trang đó khi bạn đọc.</p>

<h3>Tích hợp Entra ID: đăng nhập và phân quyền</h3>
<p>Mặc định, một cụm Kubernetes tin vào chứng chỉ trong tệp kubeconfig: ai cầm tệp là vào. Giống đưa chìa khoá toà nhà cho người không rõ tên. Tích hợp Entra ID đổi chuyện đó: bạn đăng nhập bằng tài khoản công ty (có MFA, có chính sách truy cập có điều kiện), và cụm hỏi Entra "người này là ai, thuộc nhóm nào". Phần này có <strong>ba nấc</strong> bật độc lập:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nấc 1</span><span class="lz-t">Đăng nhập</span><span class="lz-d"><code>--enable-aad</code>: kubectl đòi bạn đăng nhập Entra</span></div>
<div class="lz-step"><span class="lz-k">Nấc 2</span><span class="lz-t">Nhóm quản trị</span><span class="lz-d"><code>--aad-admin-group-object-ids</code>: nhóm Entra làm cluster admin</span></div>
<div class="lz-step"><span class="lz-k">Nấc 3</span><span class="lz-t">Phân quyền bằng Azure RBAC</span><span class="lz-d"><code>--enable-azure-rbac</code>: vai trò Azure quyết định ai được làm gì trong cụm</span></div>
<div class="lz-step"><span class="lz-k">Khoá cửa sau</span><span class="lz-t">Tắt tài khoản cục bộ</span><span class="lz-d"><code>--disable-local-accounts</code>: không còn kubeconfig chứng chỉ</span></div>
</div>
<p>Chi tiết đã đối chiếu với trang chính thức (đọc 09/12/2026):</p>
<ul>
<li>Entra ID ở AKS do dịch vụ tự quản lý (cờ <code>--enable-aad</code>); trang ghi <strong>một khi đã bật thì không tắt lại được</strong>. Dùng <code>az aks update</code> để bật cho cụm đã có.</li>
<li>Với Azure RBAC cho Kubernetes, các vai trò dựng sẵn có tên chính xác: <code>Azure Kubernetes Service RBAC Reader</code> (chỉ đọc trong namespace, không xem được Secret), <code>… RBAC Writer</code> (đọc/ghi hầu hết đối tượng, nhưng trang cảnh báo nó truy cập được Secret và chạy Pod dưới ServiceAccount bất kỳ), <code>… RBAC Admin</code> và <code>… RBAC Cluster Admin</code> (siêu quyền).</li>
<li>Phạm vi gán là resource ID của cụm, hoặc <code>&lt;id cụm&gt;/namespaces/&lt;tên&gt;</code> để giới hạn một namespace (trang xác nhận cho Reader và Writer). Gán mới có thể mất tới năm phút mới có hiệu lực.</li>
<li>Hai lớp, hai vai trò: <code>Azure Kubernetes Service Cluster User Role</code> (gồm <code>listClusterUserCredential</code>, tức quyền lấy kubeconfig) gán ở phạm vi cụm; các vai trò <code>RBAC Reader/Writer/…</code> mới quyết định đọc/ghi gì trong cụm. Thiếu vai trò đầu thì không lấy được kubeconfig; thiếu vai trò sau thì lấy được nhưng <code>kubectl</code> báo Forbidden.</li>
<li>Tenant Entra phải cùng tenant với subscription chứa cụm.</li>
<li>Cửa thoát hiểm (<strong>break-glass</strong>): <code>az aks get-credentials --admin</code> trả kubeconfig dạng chứng chỉ, bỏ qua Entra. Trang gọi nó là phương án tạm; sau khi sửa xong thì tắt tài khoản cục bộ lại bằng <code>az aks update --disable-local-accounts</code>.</li>
</ul>
<div class="callout ok"><p>Ghép với bài 2.2: đây chính là "thẻ từ mở đúng phòng". Vai trò Azure gán ở phạm vi <em>cụm</em> thì mở được mọi namespace; gán ở phạm vi <em>namespace</em> thì chỉ mở phòng đó. Nhóm Entra là "tờ danh sách nhân viên", gán cho nhóm thay vì từng người.</p></div>
<p>Phân biệt thêm hai danh tính của chính cụm, hay bị lẫn với danh tính người dùng. Theo trang managed identity của AKS: <strong>control plane identity</strong> (đặt tên theo tên cụm) là danh tính các thành phần control plane dùng để quản lý tài nguyên Azure của cụm (load balancer, IP, đĩa…); <strong>kubelet identity</strong> (tên cụm kèm hậu tố <code>-agentpool</code>) là danh tính để xác thực với ACR, và mặc định không có quyền gì cho tới khi bạn gán <code>AcrPull</code> như ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a>. Còn danh tính để <em>Pod</em> của bạn đọc Key Vault là chuyện khác (workload identity), sẽ nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">bài 5.3</a>.</p>

<h3>Chạy thử từng bước: dựng một cụm nhỏ rồi xoá trong một lệnh</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (Azure CLI đã đăng nhập, ngân sách và cảnh báo đã đặt ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>). Bước 0: xem cú pháp thật trên máy bạn, không tốn tiền.</p>
<pre><code class="language-bash">az aks create --help
az aks upgrade --help
az aks nodepool add --help</code></pre>
<p>Máy soạn đã chạy các lệnh <code>--help</code> đó với Azure CLI 2.93.0 (chương trình <code>01-az-help.mjs</code>, không đăng nhập). Phiên bản của bạn có thể khác chút; đây là các tuỳ chọn bài này dùng:</p>
<div class="out">== az aks create
--tier : Specify SKU tier for managed clusters. '--tier standard' enables a standard managed cluster service with a financially backed SLA. '--tier fr
--enable-aad : Enable managed AAD feature for cluster.
--aad-admin-group-object-ids : Comma-separated list of aad group object IDs that will be set as cluster admin.
--enable-azure-rbac : Enable Azure RBAC to control authorization checks on cluster.
--disable-local-accounts : If set to true, getting static credential will be disabled for this cluster.
--auto-upgrade-channel : Specify the upgrade channel for autoupgrade. Allowed values: node-image, none, patch, rapid, stable.
--node-os-upgrade-channel : Manner in which the OS on your nodes is updated. It could be NodeImage, None, SecurityPatch or Unmanaged. Allowed values: 
--node-resource-group : The node resource group is the resource group where all customer's resources will be created in, such as virtual machines.
--network-plugin : The Kubernetes network plugin to use. Allowed values: azure, kubenet, none.
--network-plugin-mode : The network plugin mode to use. Allowed values: overlay.
--pod-cidr : A CIDR notation IP range from which to assign pod IPs when Azure CNI Overlay or Kubenet is used (On 31 March 2028, Kubenet will be retire
== az aks upgrade
--control-plane-only : Upgrade the cluster control plane only. If not specified, both control plane AND all node pools will be upgraded.
--kubernetes-version -k : Version of Kubernetes to upgrade the cluster to, such as "1.16.9". Values from: &#96;az aks get-upgrades&#96;.
--node-image-only : Only upgrade node image for agent pools.
== az aks nodepool add
--mode : The mode for a node pool which defines a node pool's primary function. If set as "System", AKS prefers system pods scheduling to node pools w
--max-surge : Extra nodes used to speed upgrade. When specified, it represents the number or percent used, eg. 5 or 33%.
--node-taints : The node taints for the node pool.
--labels : The node labels for the node pool. See https://aka.ms/node-labels for syntax of labels.
--enable-cluster-autoscaler -e : Enable cluster autoscaler.
--min-count : Minimum nodes count used for autoscaler, when "--enable- cluster-autoscaler" specified. Please specify the value in the range of [0, 100
--max-count : Maximum nodes count used for autoscaler, when "--enable- cluster-autoscaler" specified. Please specify the value in the range of [0, 100
== az aks nodepool scale
--node-count -c : Number of nodes in the Kubernetes node pool. Default: 3.
== az aks nodepool update
--enable-cluster-autoscaler -e : Enable cluster autoscaler. For VirtualMachines pools, converts all manual scale profiles to autoscale profiles using 
--update-cluster-autoscaler -u : Update min-count or max-count for cluster autoscaler. Not supported for VirtualMachines pools; use 'az aks nodepool a
--disable-cluster-autoscaler -d : Disable cluster autoscaler. For VirtualMachines pools, converts all autoscale profiles back to manual scale profiles
== az aks nodepool upgrade
--max-surge : Extra nodes used to speed upgrade. When specified, it represents the number or percent used, eg. 5 or 33% (mutually exclusive with "--no
--node-image-only : Only upgrade agent pool's node image.
--drain-timeout : When nodes are drain how long to wait for all pods to be evicted.
== az aks get-upgrades
--name -n [Required] : Name of the managed cluster.</div>
<p>Bước 1: tạo resource group riêng và một nhóm Entra làm quản trị cụm. Bạn thay <code>&lt;…&gt;</code> bằng giá trị của mình; tên registry/cụm phải duy nhất theo quy tắc từng dịch vụ.</p>
<pre><code class="language-bash">RG=rg-labflow-aks
LOC=&lt;region-ban-chon&gt;
az group create --name $RG --location $LOC --tags owner=ban env=lab cost=hoc-tap

# nhóm Entra làm admin cụm (cần quyền tạo nhóm trong tenant của bạn)
GID=$(az ad group create --display-name labflow-aks-admins &#92;
  --mail-nickname labflow-aks-admins --query id -o tsv)
az ad group member add --group $GID &#92;
  --member-id $(az ad signed-in-user show --query id -o tsv)</code></pre>
<div class="callout warn"><p><code>$GID</code> (và <code>$RG</code>, <code>$AKS_ID</code>) chỉ tồn tại trong <strong>phiên terminal này</strong>. Hãy giữ cùng một terminal tới hết bước 5. Nếu lỡ mở terminal mới, tra lại bằng <code>az ad group show --group labflow-aks-admins --query id -o tsv</code>, và đặt lại <code>RG=rg-labflow-aks</code>. Nhóm Entra nằm ở tenant, không nằm trong resource group, nên xoá resource group sẽ <strong>không</strong> xoá nó.</p></div>
<p>Bước 2: tạo cụm nhỏ, bậc <code>free</code>, hai node, bật Entra ID và Azure RBAC. Chọn cỡ VM nhỏ còn hàng ở region bạn (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">bài 4.1</a>). <strong>Tính hạn mức vCPU trước</strong>: cả lab dùng ba node (hai ở đây, một ở bước 4), nên cỡ 2 vCPU cần 6 vCPU. Xem còn bao nhiêu bằng <code>az vm list-usage --location $LOC -o table</code>; tài khoản dùng thử hoặc sinh viên có hạn mức thấp và không xin tăng được, khi đó đổi <code>--node-count 2</code> thành <code>1</code> (và chỉ chờ thấy một node).</p>
<pre><code class="language-bash">az aks create --resource-group $RG --name aks-labflow &#92;
  --tier free --node-count 2 --node-vm-size &lt;co-vm-nho&gt; &#92;
  --enable-aad --aad-admin-group-object-ids $GID --enable-azure-rbac &#92;
  --generate-ssh-keys

az aks get-credentials --resource-group $RG --name aks-labflow
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az aks create</code> chạy vài phút rồi in JSON mô tả cụm, có thông tin Entra ở dạng quản lý (<code>"managed": true</code>) và Azure RBAC được bật; <code>kubectl get nodes</code> lần đầu <strong>mở trình duyệt hoặc in mã để bạn đăng nhập Entra</strong>, rồi liệt kê hai node ở trạng thái <code>Ready</code>. Nếu kubectl phàn nàn thiếu <code>kubelogin</code>, cài theo trang chính thức. Nếu <code>az ad group create</code> bị từ chối vì tenant của bạn không cho tạo nhóm, nhờ người quản trị tạo giúp hoặc dùng nhóm có sẵn. <strong>Đạt khi:</strong> bạn thấy hai node Ready và tìm được resource group thứ hai tên bắt đầu <code>MC_</code> bằng <code>az group list -o table</code>.</p></div>
<p>Bước 3: gán quyền cho một đồng đội, theo <strong>hai lớp</strong> (hình ở mục "Tuần đầu thực tập"). Lớp một là quyền <em>lấy kubeconfig</em>: <code>az aks get-credentials</code> cần <code>listClusterUserCredential</code> ở phạm vi cụm, nên vai trò <code>Azure Kubernetes Service Cluster User Role</code> phải gán ở <strong>cả cụm</strong> (<code>$AKS_ID</code>). Lớp hai là quyền <em>đọc Pod</em>: <code>RBAC Reader</code> gán hẹp ở namespace. Chỉ có lớp hai mà thiếu lớp một thì đồng đội không lấy được kubeconfig, nên không bao giờ tới được bước <code>kubectl</code>.</p>
<pre><code class="language-bash">AKS_ID=$(az aks show -g $RG -n aks-labflow --query id -o tsv)

# lớp một: được lấy kubeconfig (phạm vi cả cụm)
az role assignment create --assignee &lt;object-id-dong-doi&gt; &#92;
  --role "Azure Kubernetes Service Cluster User Role" --scope "$AKS_ID"

# lớp hai: được đọc Pod ở namespace default (phạm vi hẹp)
az role assignment create --assignee &lt;object-id-dong-doi&gt; &#92;
  --role "Azure Kubernetes Service RBAC Reader" &#92;
  --scope "$AKS_ID/namespaces/default"

az role assignment list --assignee &lt;object-id-dong-doi&gt; --all -o table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> danh sách có hai dòng: <code>Azure Kubernetes Service Cluster User Role</code> ở phạm vi cụm và <code>Azure Kubernetes Service RBAC Reader</code> ở phạm vi chứa <code>/namespaces/default</code>. Gán mới có thể mất tới năm phút mới có hiệu lực. <strong>Đạt khi:</strong> đồng đội (hoặc tài khoản thứ hai của bạn) chạy được <code>az aks get-credentials</code>, rồi <code>kubectl get pods -n default</code> xem được Pod, còn <code>kubectl get secrets -n default</code> bị từ chối.</p></div>
<p>Bước 3b (tuỳ chọn): tắt tài khoản cục bộ. Đây là một việc riêng, không phải một phần của việc gán quyền. Chỉ làm <strong>sau khi</strong> bạn và đồng đội đã đăng nhập bằng Entra thành công, vì từ lúc đó kubeconfig chứng chỉ (<code>--admin</code>) không còn làm cửa cứu hộ. Cờ này chỉ có ý nghĩa khi cụm đã bật Entra ID, như ở bước 2.</p>
<pre><code class="language-bash">az aks update -g $RG -n aks-labflow --disable-local-accounts</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> sau lệnh trên, <code>az aks get-credentials --admin</code> bị từ chối, còn tài khoản Entra của bạn vẫn dùng <code>kubectl</code> bình thường. <strong>Đạt khi:</strong> đúng hai điều đó cùng xảy ra.</p></div>
<p>Bước 4: thêm một user node pool, xem đường nâng cấp, rồi xem bản thân cụm.</p>
<pre><code class="language-bash">az aks nodepool add -g $RG --cluster-name aks-labflow --name user1 &#92;
  --mode User --node-count 1 --node-vm-size &lt;co-vm-nho&gt; &#92;
  --labels workload=labflow --max-surge 33%

az aks get-upgrades -g $RG -n aks-labflow -o table
az aks nodepool list -g $RG --cluster-name aks-labflow -o table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> danh sách pool có hai dòng (pool tạo cùng cụm và <code>user1</code>) với <code>Mode</code> lần lượt <code>System</code> và <code>User</code>; <code>kubectl get nodes --show-labels</code> cho thấy nhãn <code>workload=labflow</code> trên node của <code>user1</code>; <code>get-upgrades</code> in bản hiện tại và các bản có thể lên (có thể trống nếu cụm đã ở bản mới nhất). <strong>Đạt khi:</strong> bạn áp <code>labflow-api.yaml</code> (<code>kubectl apply -f</code>) và <code>kubectl get pods -o wide</code> cho thấy Pod chỉ nằm trên node của <code>user1</code>. Ảnh <code>labflowacr.azurecr.io/…</code> trong tệp là ví dụ; ở lab chỉ dùng ảnh của bạn từ <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a> hoặc thay bằng một ảnh công khai nhỏ.</p></div>
<p>Bước 5 (quan trọng nhất): <strong>dọn</strong>. Xoá cả resource group thì xoá luôn cụm và resource group <code>MC_</code> do AKS tạo.</p>
<pre><code class="language-bash">az group delete --name $RG --yes --no-wait
# dùng tên hiển thị, nên chạy được cả ở terminal mới
az ad group delete --group labflow-aks-admins</code></pre>
<p>Lệnh thứ hai dùng tên hiển thị thay vì <code>$GID</code> để vẫn chạy được khi bạn đã mở terminal mới; quên nó thì nhóm Entra mồ côi nằm lại trong tenant.</p>
<p>Nếu chưa dọn ngay mà muốn dừng tiền máy, <code>az aks stop</code> dừng control plane và node, giữ lại đối tượng (trừ Pod đơn lẻ không thuộc Deployment); trạng thái dừng được giữ tối đa 12 tháng, và trang chính thức dặn có vùng thiếu tài nguyên có thể không khởi động lại được ngay. Trang đó không nói gì về việc control plane có còn tính phí khi dừng, nên bài không khẳng định; muốn rẻ chắc chắn thì xoá.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu</strong> đặt PDB <code>minAvailable</code> bằng đúng số bản sao? Không Pod nào được phép bị đuổi, node không drain được, nâng cấp kẹt tới hết <code>--drain-timeout</code> rồi dừng. Cách sửa: giữ <code>minAvailable</code> nhỏ hơn số bản sao ít nhất một, và chạy ít nhất hai bản sao.</li>
<li><strong>Nếu</strong> chỉ chạy một bản sao của API? Khi node của nó được dọn, ứng dụng ngắt một nhịp; còn nếu bạn đặt PDB <code>minAvailable: 1</code> cho một bản sao duy nhất thì node không dọn được (như ở trên). Nâng cấp trơn tru cần ứng dụng chịu được việc mất một bản sao.</li>
<li><strong>Nếu</strong> surge cần thêm node mà subscription hết quota vCPU? Nâng cấp thất bại ở bước tạo node phụ. Kiểm quota trước khi nâng, hoặc hạ <code>--max-surge</code>.</li>
<li><strong>Nếu</strong> bạn lỡ gán nhóm Entra sai cho admin cụm và bị khoá ngoài? Trang chính thức chỉ dùng <code>--aad-admin-group-object-ids</code> để sửa; <code>--admin</code> là cứu hộ tạm và cần quyền <code>Azure Kubernetes Service Contributor</code> trên cụm, nên đừng để cả hai cửa cùng bị đóng mà không có người đủ quyền.</li>
<li><strong>Nếu</strong> đồng đội chỉ có <code>RBAC Reader</code> ở namespace mà không có <code>Cluster User Role</code> ở cụm? <code>az aks get-credentials</code> bị từ chối vì thiếu quyền lấy kubeconfig (lớp một), dù lớp hai đã đủ. Gán thêm Cluster User Role ở phạm vi cụm.</li>
<li><strong>Nếu</strong> chọn sai network plugin lúc tạo cụm (ví dụ kiểu node subnet trên subnet quá nhỏ)? Subnet cạn IP, Pod mới không khởi động được, và đổi plugin sau khi cụm chạy là việc khó. Cách tránh: ước lượng số node và số Pod tối đa rồi chọn Overlay hoặc subnet đủ rộng trước khi tạo.</li>
<li><strong>Nếu</strong> quên xoá cụm cuối tuần? Node là máy ảo chạy liên tục nên tiền vẫn chạy (tình huống giả định, vì vậy bước ngân sách ở bài 1.4 và lệnh <code>az group delete</code> là bắt buộc trong mọi lab).</li>
</ul>

<h3>Góc kẻ xấu: kubeconfig chứng chỉ nằm trong repo (tình huống giả định)</h3>
<p>Giả sử một đồng đội chạy <code>az aks get-credentials --admin</code> cho nhanh, rồi commit tệp kubeconfig vào repo công khai. Tệp đó chứa thông tin xác thực kiểu chứng chỉ, không đi qua Entra, không có MFA, không có nhóm; ai tải về là có quyền admin cụm cho tới khi chứng chỉ bị thu hồi hoặc tài khoản cục bộ bị tắt. Cách phòng: bật Entra ID và <code>--disable-local-accounts</code> để loại hẳn loại thông tin xác thực này, quét bí mật trước khi commit (<a href="/courses/devsecops">DevSecOps</a>, khoá đang soạn, sẽ dạy kỹ), và gán quyền cho nhóm theo nguyên tắc tối thiểu. Đây là tình huống giả định để minh hoạ, không phải một vụ có tên.</p>

<h3>Với cuongthai.com: một VPS + Compose + script thì AKS thay việc gì, và khi nào chưa cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS 6 GB RAM: build ảnh ở máy nhà, VPS kéo ảnh về rồi tráo container bằng script. Sự cố 03/07/2026 (hai lượt deploy tự chạy khi push, đua nhau, feed trả 500 vì schema đi sau ảnh mới) đến từ chỗ <em>không có ai điều phối việc tráo</em>; cách sửa của bạn là bỏ deploy-khi-push và chạy một script chạy tay theo trình tự cố định. Kubernetes (và AKS) sẽ thay một phần đó: Deployment cuốn chiếu từng Pod, <code>readinessProbe</code> chặn Pod chưa sẵn sàng nhận request, PDB giữ tối thiểu bản sao sống. Nhưng đổi lại bạn nuôi cả một cụm: node, nâng cấp phiên bản, quyền Entra, ingress. Với một ứng dụng, một người vận hành và một VPS, Compose + script vẫn đủ và rẻ hơn nhiều. AKS đáng dùng khi nhiều dịch vụ cần scale độc lập, nhiều đội cùng deploy lên cùng nền, hoặc khách hàng yêu cầu chạy trên Kubernetes. So sánh các nền chạy sâu hơn ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy 14.3</a> và <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Cụm nằm trong resource group có tag chủ sở hữu, môi trường, trung tâm chi phí; policy Azure chặn tạo cụm thiếu tag hoặc sai region.</li>
<li>Hầu như luôn bật Entra ID; quyền cấp cho <strong>nhóm</strong> (nhóm dev: Writer ở namespace của đội; nhóm vận hành: Admin; nhóm đọc: Reader), không cấp từng người. Tài khoản cục bộ thường bị tắt.</li>
<li>Mỗi môi trường một cụm hoặc ít nhất một pool/namespace riêng; nâng cấp thử ở môi trường không phải production trước (trang chính thức cũng khuyên nâng pool không-production trước).</li>
<li>Cụm và node pool khai báo bằng Bicep/Terraform trong repo (<a href="/courses/infrastructure-as-code">infrastructure-as-code</a> dạy kỹ, bài 12.1 của khoá này dựng lại), không bấm portal.</li>
<li>Cửa sổ bảo trì đặt vào đêm hoặc cuối tuần theo hợp đồng với khách; mọi nâng cấp ghi lại bằng work item.</li>
<li>Intern thường nhận quyền <code>Reader</code> ở resource group của cụm, <strong>Cluster User Role</strong> ở phạm vi cụm (để lấy kubeconfig) và <strong>RBAC Reader</strong> ở một namespace; việc đầu tiên là đọc, chạy <code>kubectl get/describe/logs</code>, đừng sửa.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) AKS khác tự dựng Kubernetes trên máy ảo ở điểm nào?</strong> Mẫu: Azure vận hành control plane (API server, etcd, scheduler, controllers); bạn quản lý node pool, ứng dụng, mạng, bí mật. Đào sâu: "Vậy bạn có SSH vào control plane được không?" Không, và cũng không cần. Lỗi hay gặp: nói "Azure lo hết"; thực tế node, nâng cấp, RBAC, sao lưu vẫn là của bạn.</p>
<p><strong>2. (Intern → 1 năm) System node pool khác user node pool thế nào, vì sao tách?</strong> Mẫu: pool hệ thống chủ yếu chạy Pod của cụm (CoreDNS…), pool người dùng chạy ứng dụng; tách để ứng dụng ngốn tài nguyên không làm chết DNS của cụm. Đào sâu: "Làm sao cho Pod rơi đúng pool?" nodeSelector với nhãn; taint đặt trên pool để cấm Pod lạ, toleration là dòng Pod khai báo "tôi chịu được taint này" để được vào. Lỗi hay gặp: nhét mọi thứ vào một pool.</p>
<p><strong>3. (1–2 năm) Nâng cấp AKS từ 1.33 lên 1.35 diễn ra thế nào, và điều gì làm nó kẹt?</strong> Mẫu: không nhảy cóc minor nên đi 1.34 rồi 1.35; control plane trước, node pool sau, từng pool; node được thêm surge rồi cordon/drain. Kẹt thường do PDB quá chặt, thiếu quota cho node phụ, hoặc drain quá thời hạn. Đào sâu: "<code>--max-surge</code> chọn sao?" 33% cho production theo khuyến nghị, tăng thì nhanh hơn nhưng tốn thêm VM tạm. Lỗi hay gặp: tưởng node nâng trước control plane được.</p>
<p><strong>4. (3+ năm) Thiết kế truy cập cụm cho 30 kỹ sư, 3 đội, có khách hàng yêu cầu truy vết.</strong> Mẫu: Entra ID + Azure RBAC cho Kubernetes, nhóm theo đội và theo namespace, vai trò Reader/Writer/Admin tối thiểu, tắt tài khoản cục bộ, break-glass có quy trình và log, quyền gán qua IaC trong repo có review. Đào sâu: "Writer có đọc được Secret không?" Trang chính thức cảnh báo là có. Lỗi hay gặp: cấp Cluster Admin cho cả đội cho tiện.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo lại <code>cum.json</code> (đổi số node của <code>user1</code> thành 12 và <code>maxSurge</code> thành <code>"25%"</code>), chạy <code>node 02-nang-cap-sim.mjs 1.35.0</code>. Tự tính tay số node phụ (làm tròn lên) và số vòng, đối chiếu với output.</li>
<li>Đặt <code>"lts": true</code> rồi chạy lại, quan sát sự khác biệt về số bước. Giải thích bằng một câu vì sao mô phỏng lại cho phép, và nhớ đây chỉ là mô phỏng theo luật tài liệu.</li>
<li>Sửa <code>minAvailable</code> trong <code>labflow-api.yaml</code> thành 3, chạy <code>03-kiem-manifest.mjs</code>, đọc dòng "drain được tối đa". Viết một câu nói điều đó gây gì cho nâng cấp node.</li>
<li>Nếu có tài khoản Azure: làm "Chạy thử từng bước" tới bước 4, rồi <strong>luôn chạy bước 5 để dọn</strong>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn giải thích được vì sao <code>1.33 → 1.35</code> có hai bước, vì sao <code>minAvailable</code> bằng số bản sao làm kẹt nâng cấp, và (nếu làm lab) <code>az group list</code> không còn <code>rg-labflow-aks</code> lẫn <code>MC_…</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">AKS (dịch vụ Kubernetes do Azure quản lý)</span><span class="v">Azure vận hành control plane; bạn quản lý node và ứng dụng</span></div>
<div class="kv"><span class="k">Control plane (phần điều khiển cụm)</span><span class="v">API server, etcd, scheduler, controllers</span></div>
<div class="kv"><span class="k">Node pool (nhóm node)</span><span class="v">nhóm máy cùng cấu hình; có loại System và User</span></div>
<div class="kv"><span class="k">Node resource group (nhóm tài nguyên của node)</span><span class="v">resource group thứ hai AKS tự tạo, đừng sửa tay</span></div>
<div class="kv"><span class="k">Surge (node phụ tạm thời)</span><span class="v">node thêm vào để nâng cấp mà không thiếu công suất</span></div>
<div class="kv"><span class="k">Cordon / Drain (khoá node / dọn node)</span><span class="v">ngừng nhận Pod mới / đuổi Pod hiện có sang node khác</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (ngân sách gián đoạn)</span><span class="v">luật tối thiểu bao nhiêu Pod phải sống khi dọn node</span></div>
<div class="kv"><span class="k">Kubelet identity (danh tính kubelet)</span><span class="v">managed identity của node để kéo ảnh từ ACR</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Azure vận hành control plane; node, ứng dụng, mạng, bí mật, sao lưu vẫn là của bạn.</li>
<li>Node pool tách System (Pod của cụm) và User (ứng dụng); chọn pool bằng nhãn và nodeSelector; đổi số node bằng <code>nodepool scale</code> hoặc cluster autoscaler.</li>
<li>Không sửa tay tài nguyên trong resource group <code>MC_</code>; mọi đổi thay đi qua AKS API hoặc IaC.</li>
<li>Nâng cấp: không nhảy cóc minor, control plane trước node pool, surge làm tròn lên, PDB quá chặt làm kẹt.</li>
<li>Entra ID phân quyền hai lớp: Cluster User Role để lấy kubeconfig, RBAC Reader/Writer để đọc/ghi trong cụm; gán cho nhóm, phạm vi hẹp, rồi tắt tài khoản cục bộ.</li>
<li>cuongthai.com với một VPS thì Compose + script vẫn đủ; AKS đáng dùng khi quy mô và đội ngũ đòi hỏi.</li>
</ul>

<p>📌 Đọc thêm trên trang chính thức:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Azure Kubernetes Service</span><span class="lc-sub">Điểm vào của toàn bộ tài liệu AKS: khái niệm, nâng cấp, bảo mật.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/support-policies" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Chính sách hỗ trợ AKS</span><span class="lc-sub">Bảng ai chịu trách nhiệm phần nào và luật không sửa node resource group.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/upgrade-aks-node-pools-rolling" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Nâng cấp node pool cuốn chiếu</span><span class="lc-sub">max surge, drain timeout, soak time và sự kiện nâng cấp.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/manage-azure-rbac" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Dùng Azure RBAC cho Kubernetes</span><span class="lc-sub">Các vai trò RBAC Reader/Writer/Admin và phạm vi namespace.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Deploying LabFlow to AKS with an ingress and secrets from Key Vault|||5.3 — Deploy LabFlow lên AKS với ingress và bí mật từ Key Vault",
      slug: "azd-5-3-aks-deploy",
      type: "LESSON",
      isFreePreview: true,
      description: "Pod trên AKS lấy bí mật từ Key Vault bằng workload identity và Secrets Store CSI driver, vào qua ingress, và được kiểm sức khoẻ bằng probe và log.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Deploying to AKS</span>
<h2>Deploying LabFlow to AKS: Pods fetch secrets from Key Vault with an identity, not a password</h2>
<p class="lead">This lesson answers one question: how does an application running in a Pod on AKS get its database connection string and token-signing key from <strong>Azure Key Vault</strong> (a safe for secrets) without any password sitting in the Docker image, the manifest or the repo? After it you can build the whole chain: <strong>workload identity</strong> (an identity for the workload running in a Pod), the <strong>Secrets Store CSI driver</strong> (a component that mounts secrets into a Pod as a folder), an <strong>ingress</strong> (the door from the internet) and <strong>probes</strong> (health checks), and then read logs to find where it broke.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">Cloud AWS 1.5 — Roles and temporary credentials (STS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3 — Secrets Manager and Parameter Store</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Cluster architecture in one picture</a>: you already know the idea "a temporary badge issued to the machine, no long-lived key in your pocket", that a secret store is kept apart from code, and that a cluster has a control part plus nodes that run Pods. This lesson does not teach those again; it answers the next question: which badge does a <em>Pod</em> (not the whole node) carry, and by which road do secrets reach the Pod on Azure.</p></div>
<p>Prerequisites (earlier lessons of this course): how AKS splits the work between Azure and you, that the kubelet identity pulls images from ACR, and what a managed identity is — in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">lesson 5.2</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>. Specifically: the cluster and node pools from <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">lesson 5.2</a>, the registry from <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a>, the budget from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a> and the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>. Key Vault gets its full treatment in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>; here we use just what the lab needs.</p>

<h3>First week of the internship: "the Pod is stuck in ContainerCreating" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a customer on Azure. Your mentor hands you the manifests of an API service and says: "Deploy it to the dev cluster." You run <code>kubectl apply</code>; the Pods appear and then sit still in <code>ContainerCreating</code> (scheduled, but the container cannot start yet). There is no log line at all, because the container never started. You run <code>kubectl describe pod</code>, scroll to the bottom, the <code>Events</code> section, and see a <code>FailedMount</code> warning (the volume could not be mounted) with a message saying the secret could not be fetched from Key Vault.</p>
<p>Remember this first: <strong>secrets are mounted into the Pod before the container runs</strong>. If the Pod's identity cannot be exchanged for a badge at Entra ID, or that badge may not read Key Vault, the Pod stands still instead of printing an error in the application log. To find the broken spot you need to see the whole chain. The picture below is the map of this lesson:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AKS cluster with an OIDC issuer</div><div class="lz-nsub">The cluster signs a "certificate" for the ServiceAccount; Entra ID looks up the cluster's public keys to check it</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Managed identity + federated credential</div><div class="lz-nsub">The "badge" in Azure, with a note: exchange only for a certificate from this exact cluster, namespace and ServiceAccount</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Role "Key Vault Secrets User" on the Key Vault</div><div class="lz-nsub">That badge may only READ secrets, not write, not delete</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">SecretProviderClass + CSI volume</div><div class="lz-nsub">Declares "which secrets, from which vault"; the driver mounts them into the Pod as files</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ingress → Service → Pod</div><div class="lz-nsub">Requests from the internet enter through the ingress controller and reach only Pods that said "ready"</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Probes + logs</div><div class="lz-nsub">The kubelet asks about health; you read <code>describe</code> and <code>logs</code> to find where it broke</div></div></div>
</div>

<h3>AWS ↔ Azure comparison for this lesson</h3>
<table>
<thead><tr><th>Job</th><th>AWS (you learned it)</th><th>Azure (this lesson)</th></tr></thead>
<tbody>
<tr><td>Give a Pod its own cloud identity</td><td>Attach an IAM role to a ServiceAccount (IRSA, or EKS Pod Identity, the newer mechanism)</td><td><strong>Workload identity</strong>: a managed identity plus a federated credential tied to a ServiceAccount</td></tr>
<tr><td>Secret store</td><td>Secrets Manager / Parameter Store (<a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3</a>)</td><td>Key Vault, access granted with Azure RBAC</td></tr>
<tr><td>Bring secrets into a Pod</td><td>Secrets Store CSI driver with the AWS provider</td><td>Secrets Store CSI driver with the Azure provider, shipped as an AKS add-on</td></tr>
<tr><td>Door from the internet</td><td>A load balancer created by a controller</td><td>An ingress controller (app routing add-on) or Application Gateway for Containers</td></tr>
<tr><td>See container logs</td><td>CloudWatch Logs</td><td><code>kubectl logs</code> first; long term, the <code>ContainerLogV2</code> table in Log Analytics</td></tr>
</tbody></table>
<p>The AWS column only names the mechanism so you can put the two side by side; the AWS details belong to the <a href="/courses/cloud-aws">Cloud AWS</a> course. The Azure side follows the <code>learn.microsoft.com/azure/aks</code> pages read on 09 Dec 2026.</p>

<h3>Analogy: a temporary badge issued against the building manager's certificate</h3>
<p>Picture the AKS cluster as an office building and Entra ID as your company's HR department, in another building. Each Pod is a new employee. A new employee has no company badge and is not handed a permanent key. Instead, the <strong>building management</strong> (AKS) gives them a stamped certificate: "this person works in room X of this building". The employee takes the certificate to HR. HR already has a note: "exchange a temporary badge only for a certificate issued by this building, for room X". If it matches, HR issues a temporary badge, and the badge opens only the one safe (Key Vault) named in the register. If it does not match, not even by one character, there is no badge. Nobody in the whole process carries a long-lived key.</p>

<h3>Workload identity: four pieces</h3>
<p>The AKS documentation describes <strong>workload identity</strong> as built on two mechanisms of Kubernetes and Entra: a token projected into the Pod (service account token volume projection) and <strong>OIDC federation</strong> (identity federation using the OpenID Connect standard, where the two sides trust each other through a public address instead of a shared password). The AKS cluster plays the token <em>issuer</em>; Entra ID uses the cluster's OIDC discovery address to verify the token. Four pieces must line up:</p>
<table>
<thead><tr><th>Piece</th><th>Where it lives</th><th>Its job</th></tr></thead>
<tbody>
<tr><td>OIDC issuer</td><td>Enabled on the cluster (<code>--enable-oidc-issuer</code>); read the address with <code>az aks show … --query oidcIssuerProfile.issuerUrl</code></td><td>Tells Entra ID "which cluster signed this token"</td></tr>
<tr><td>Managed identity</td><td>An Azure resource (user-assigned, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>)</td><td>The "badge" the Pod borrows; Azure roles are assigned to it</td></tr>
<tr><td>Federated credential</td><td>Attached to the managed identity</td><td>The note: which issuer, subject and audience may exchange for the badge</td></tr>
<tr><td>Kubernetes ServiceAccount</td><td>In the Pod's namespace (a name space inside the cluster, like a department)</td><td>A ServiceAccount (an account for workloads inside the cluster) is the employee's "name"; the Pod declares <code>serviceAccountName</code> to use it</td></tr>
</tbody></table>
<p>The exchange has four steps; drawn out so you can see that no secret travels along the way:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The Pod receives a token</span><span class="lz-d">Kubernetes writes the ServiceAccount's token to a file in the Pod; the path is in the variable <code>AZURE_FEDERATED_TOKEN_FILE</code></span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Send the token to Entra ID</span><span class="lz-d">The Azure Identity library (or the CSI driver) takes the token to be exchanged, naming the managed identity it wants to borrow</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Entra ID compares</span><span class="lz-d">Checks that issuer, subject and audience match the federated credential; verifies the signature through the cluster's public address</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Receive an access token</span><span class="lz-d">Use it to call Key Vault; Key Vault checks the managed identity's role</span></div>
</div>
<p>The <strong>subject</strong> ("who is this") has a fixed shape <code>system:serviceaccount:&lt;namespace&gt;:&lt;serviceaccount-name&gt;</code>; the <strong>audience</strong> (who the token is meant for) in the documentation is <code>api://AzureADTokenExchange</code>. One wrong character and it is refused. The authoring machine has no real Entra ID, so the program below is a <strong>simulation</strong>: it only keeps the rule "the three fields must match", following the <code>workload-identity-overview</code> page, and skips signature and expiry checks.</p>
<div class="out">MÔ PHỎNG (không phải Microsoft Entra ID thật) — quy tắc theo trang workload-identity-overview
federated credential: {"issuer":"https://demo.oic.example/tenant-demo/cum-a","subject":"system:serviceaccount:labflow:labflow-api","audiences":["api://AzureADTokenExchange"]}
- đúng ServiceAccount, đúng namespace
    sub=system:serviceaccount:labflow:labflow-api
    =&gt; CHẤP NHẬN: cấp access token cho managed identity
- Pod chạy ở namespace "staging"
    sub=system:serviceaccount:staging:labflow-api
    =&gt; TỪ CHỐI: subject không khớp
- Pod dùng ServiceAccount "default"
    sub=system:serviceaccount:labflow:default
    =&gt; TỪ CHỐI: subject không khớp
- token có audience khác
    sub=system:serviceaccount:labflow:labflow-api
    =&gt; TỪ CHỐI: audience không khớp
- token từ cụm AKS khác (issuer khác)
    sub=system:serviceaccount:labflow:labflow-api
    =&gt; TỪ CHỐI: issuer không khớp</div>
<p>The two most common real cases: the Pod runs in another namespace (the subject changes with the namespace), and the Pod accidentally uses the <code>default</code> ServiceAccount because <code>serviceAccountName</code> was forgotten. Both give the same symptom: the Pod cannot get its secrets.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a federated credential with the right cluster but the wrong subject.</strong> You create the credential for <code>system:serviceaccount:labflow:labflow-api</code> and then deploy the Pod into namespace <code>staging</code>. Nobody says "wrong namespace"; you only see the Pod without a valid token. How to avoid it: take the subject from the manifest itself (namespace + ServiceAccount name), never type it by hand in two places, and compare each pair before you apply (the manifest checker below does exactly that).</p></div>

<h4>Two ways to use the identity: mounted file (CSI) or a direct SDK call</h4>
<p>Secrets can reach the application in two ways, and this lesson teaches both because you will meet both on projects:</p>
<table>
<thead><tr><th></th><th>Way A — CSI driver mounts files</th><th>Way B — the app calls Key Vault with an SDK</th></tr></thead>
<tbody>
<tr><td>Who talks to Key Vault</td><td>The driver, before the container runs</td><td>Your code, at run time</td></tr>
<tr><td>What the app sees</td><td>A file (or a Kubernetes Secret); no Azure library needed</td><td>A function call that fetches the secret; needs an Azure library</td></tr>
<tr><td>Needs the workload identity add-on, an annotation on the ServiceAccount, a label on the Pod?</td><td>Per the AKS CSI page: <strong>no</strong> add-on, annotation or label is needed for this path; you only need the OIDC issuer + federated credential and the <code>clientID</code> in the SecretProviderClass. (The lab manifests still put the annotation on the ServiceAccount and the label on the Pod so one set of files serves both paths; remove them and path A still works.)</td><td>Yes: enable workload identity, the annotation <code>azure.workload.identity/client-id</code>, the pod label <code>azure.workload.identity/use: "true"</code></td></tr>
<tr><td>Fits</td><td>Existing apps that only read variables/files (Express + Prisma usually)</td><td>New apps that need many secrets or flexible key rotation</td></tr>
</tbody></table>
<p>Way B with Node.js uses the <code>@azure/identity</code> package (the documentation states minimum version 3.2.0 for Node.js) and <code>@azure/keyvault-secrets</code>. <code>DefaultAzureCredential</code> tries several kinds of identity in turn, including <code>WorkloadIdentityCredential</code>:</p>
<pre><code class="language-javascript">import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const vault = 'https://' + process.env.KEY_VAULT_NAME + '.vault.azure.net';
const client = new SecretClient(vault, new DefaultAzureCredential());
const jwt = await client.getSecret('jwt-secret');
console.log('secret fetched, length:', jwt.value.length);</code></pre>
<p>(This snippet does not run in the lesson — it needs a real Pod on AKS and a real Key Vault; the part "by which rule the certificate is exchanged" ran in the simulation above.) One important detail from the documentation: Kubernetes refreshes the token in the file periodically, so the library must re-read the file and never copy the value into a variable to keep forever. The Azure Identity libraries already do this; hand-written code must do it itself.</p>

<h3>The Key Vault side: grant read only</h3>
<p>A managed identity is only a badge; opening the safe takes a role. The AKS guide uses Key Vault in <strong>Azure RBAC</strong> mode (<code>--enable-rbac-authorization</code>) and gives the Pod's identity the role <strong>Key Vault Secrets User</strong> (read secret values only). The person who creates the secrets (you, in the lab) needs <strong>Key Vault Secrets Officer</strong>. The scope should be <em>exactly one vault</em>, not the whole resource group, following the principle in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>. Two things the documentation points out: creating a role assignment needs rights such as Owner or Role Based Access Control Administrator (Contributor is not enough), and a role assignment can take up to 10 minutes to take effect, whereas a federated credential takes only a few seconds. So the "wait a bit and retry" in the lab below is normal, not your fault. The full Key Vault (soft delete, purge protection, certificates) is in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>.</p>

<h3>The Secrets Store CSI driver, at a usable level</h3>
<p><strong>CSI</strong> (Container Storage Interface) is the standard Kubernetes uses to attach kinds of "storage" to Pods. The <strong>Secrets Store CSI driver</strong> is a driver in that standard, but instead of attaching a disk it attaches <em>secrets from an outside store</em> as files in the Pod's folder. Talking to Key Vault is done by the Azure <strong>provider</strong>. On AKS both are installed by one add-on named <code>azure-keyvault-secrets-provider</code>. The real options on Azure CLI 2.93.0 (run with <code>--help</code> on the authoring machine, program <code>01-az-help.mjs</code>, not signed in):</p>
<div class="out">== az aks create
--enable-oidc-issuer : Enable OIDC issuer.
--enable-workload-identity : Enable workload identity addon.
--enable-addons -a : Enable the Kubernetes addons in a comma-separated list.
--enable-secret-rotation : Enable secret rotation. Use with azure-keyvault-secrets-provider addon.
--rotation-poll-interval : Set interval of rotation poll. Use with azure-keyvault-secrets- provider addon.
--attach-acr : Grant the 'acrpull' role assignment to the ACR specified by name or resource ID.
--enable-app-routing : Enable Application Routing addon.
== az identity federated-credential create
--identity-name [Required] : The name of the identity resource.
--issuer : The openId connect metadata URL of the issuer of the identity provider that Azure AD would use in the token exchange protocol for
--subject : The sub value in the token sent to Azure AD for getting the user- assigned managed identity token. The value configured in the f
--audiences : The aud value in the token sent to Azure for getting the user- assigned managed identity token. The value configured in the fe
== az keyvault create
--enable-rbac-authorization : Property that controls how data actions are authorized. When true, the key vault will use Role Based Access Co
== az keyvault purge
--name -n : Name of the deleted Vault.
--location -l : Location of the deleted Vault or HSM.
== az role assignment create
--assignee-object-id : The assignee's object ID (also known as principal ID). Use this argument instead of '--assignee' to bypass Microsoft 
--assignee-principal-type : Use with --assignee-object-id to avoid errors caused by propagation latency in Microsoft Graph. Allowed values: </div>
<p>After the add-on is enabled, the driver's Pods run in the <code>kube-system</code> namespace; according to the documentation the DaemonSet names (a DaemonSet is a workload that runs one copy on every node) carry the prefix <code>aks-</code> (<code>aks-secrets-store-csi-driver</code>, <code>aks-secrets-store-provider-azure</code>), while the <code>app</code> label values are <code>secrets-store-csi-driver</code> and <code>secrets-store-provider-azure</code>. A detail worth remembering: the add-on also creates an identity named like <code>azurekeyvaultsecretsprovider-…</code> in the node's <code>MC_</code> resource group; you cannot prevent that, and our lab does <em>not</em> use it, using a dedicated identity per application instead.</p>

<h4>SecretProviderClass: the secret order form</h4>
<p><strong>SecretProviderClass</strong> is a Kubernetes resource (added by the driver) that declares: which provider, which identity to sign in with, which secrets to fetch, and whether to sync to a Kubernetes Secret. This is the lesson's <code>labflow-identity.yaml</code> (ServiceAccount + SecretProviderClass); replace the <code>&lt;…&gt;</code> with your values:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow
  annotations:
    azure.workload.identity/client-id: "&lt;managed-identity-client-id&gt;"
---
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: labflow-kv
  namespace: labflow
spec:
  provider: azure
  parameters:
    usePodIdentity: "false"
    clientID: "&lt;managed-identity-client-id&gt;"
    keyvaultName: "&lt;key-vault-name&gt;"
    tenantId: "&lt;tenant-id&gt;"
    objects: |
      array:
        - |
          objectName: database-url
          objectType: secret
          objectVersion: ""
        - |
          objectName: jwt-secret
          objectType: secret
          objectVersion: ""
  secretObjects:
    - secretName: labflow-secrets
      type: Opaque
      data:
        - objectName: database-url
          key: DATABASE_URL</code></pre>
<p>Reading it piece by piece: <code>clientID</code> is the managed identity's client ID; <code>usePodIdentity: "false"</code> states that the old pod identity mechanism is not used (the documentation says the open-source Microsoft Entra pod-managed identity was deprecated as of 24 Oct 2022, and workload identity replaces it); <code>objects</code> is a <em>YAML string nested inside YAML</em> listing the secret names in the vault (<code>objectType: secret</code>; <code>key</code> and <code>cert</code> exist for keys and certificates); <code>objectVersion: ""</code> means take the latest version. The <code>secretObjects</code> part tells the driver to sync <code>database-url</code> into a <strong>Kubernetes Secret</strong> named <code>labflow-secrets</code>, key <code>DATABASE_URL</code>, so the Deployment can read it with <code>secretKeyRef</code> as an environment variable.</p>

<h4>Deployment and Service: mount the volume and declare probes</h4>
<p>The file <code>labflow-api.yaml</code> extends the manifest from lesson 5.2: it adds the ServiceAccount, the CSI volume, an environment variable taken from the Secret, and three kinds of probe (explained in the health section below).</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
        azure.workload.identity/use: "true"
    spec:
      serviceAccountName: labflow-api
      containers:
        - name: api
          image: &lt;acr-name&gt;.azurecr.io/labflow/api:1.0.0
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: labflow-secrets
                  key: DATABASE_URL
            - name: JWT_SECRET_FILE
              value: /mnt/secrets/jwt-secret
          volumeMounts:
            - name: kv
              mountPath: /mnt/secrets
              readOnly: true
          startupProbe:
            httpGet:
              path: /healthz
              port: 3000
            periodSeconds: 5
            failureThreshold: 12
          livenessProbe:
            httpGet:
              path: /healthz
              port: 3000
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /readyz
              port: 3000
            periodSeconds: 5
            failureThreshold: 3
      volumes:
        - name: kv
          csi:
            driver: secrets-store.csi.k8s.io
            readOnly: true
            volumeAttributes:
              secretProviderClass: labflow-kv
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 3000</code></pre>
<p>Three places to look at: <code>serviceAccountName: labflow-api</code> (matches the federated credential's subject); the <code>csi</code> volume with <code>driver: secrets-store.csi.k8s.io</code>, <code>readOnly: true</code> and <code>secretProviderClass: labflow-kv</code> (matches the SecretProviderClass name); and the label <code>azure.workload.identity/use: "true"</code> (needed for way B, harmless for way A). The authoring machine has no Kubernetes API to <code>kubectl apply</code> against, so a program that <strong>really ran with js-yaml</strong> reads the three manifest files and checks the "wires" between them (ServiceAccount name, SecretProviderClass name, Secret key, selector labels, port):</p>
<div class="out">Tệp: ServiceAccount/labflow-api, SecretProviderClass/labflow-kv, Deployment/labflow-api, Service/labflow-api, Ingress/labflow
OK   Deployment dùng ServiceAccount "labflow-api"
     subject của federated credential phải là: system:serviceaccount:labflow:labflow-api
OK   volume CSI trỏ tới SecretProviderClass "labflow-kv"
     objects trong Key Vault: database-url, jwt-secret
OK   secretObjects đồng bộ "database-url" -&gt; Secret labflow-secrets/DATABASE_URL
OK   env DATABASE_URL đọc Secret labflow-secrets/DATABASE_URL
OK   volumeMounts "kv" khớp volume
OK   selector của Service khớp nhãn Pod
OK   targetPort 3000 = containerPort
OK   Ingress -&gt; Service labflow-api:80
     ingressClassName: webapprouting.kubernetes.azure.com
     startupProbe: /healthz, mỗi 5s, tối đa 12 lần trượt
     livenessProbe: /healthz, mỗi 10s, tối đa 3 lần trượt
     readinessProbe: /readyz, mỗi 5s, tối đa 3 lần trượt
OK   volume CSI readOnly: true</div>
<p>This program checks the <em>internal consistency</em> across the files; it does not know whether your Key Vault really holds secrets with those names, and it does not replace <code>kubectl apply</code>.</p>

<h4>When a secret is rotated, what does the application see</h4>
<p>The driver can <strong>rotate</strong> secrets (pick up changes made in the vault): with <code>--enable-secret-rotation</code> it asks Key Vault again on a schedule (the <em>poll interval</em>); the documentation gives the default as 2 minutes and rotation is <em>off</em> by default. But the driver only updates the <em>files in the volume</em> and the synced Secret. Whether the application sees the new value depends on how it reads:</p>
<ul>
<li>Reading the <strong>file</strong> in the volume each time it is needed: sees the new value. The documentation: the application must watch the file for changes itself.</li>
<li>An environment variable taken from a Kubernetes Secret: does <strong>not</strong> change until the Pod is restarted.</li>
<li>A volume mounted with <code>subPath</code>: does not receive automatic updates either.</li>
</ul>
<p>The program below ran for real on a temporary file. The "driver overwrites the file" part is a <strong>simulation</strong> (the program itself overwrites the file); the part where an application reads a file versus an environment variable is real Node behaviour:</p>
<div class="out">MÔ PHỎNG phía driver: poll Key Vault, ghi đè tệp trong volume (đường mount giả: tmp/mount-gia/)
trước khi xoay (Pod mới khởi động) đọc tệp =&gt; phien-ban-1 | đọc biến env =&gt; phien-ban-1
sau khi driver ghi bí mật mới      đọc tệp =&gt; phien-ban-2 | đọc biến env =&gt; phien-ban-1
sau khi khởi động lại Pod          đọc tệp =&gt; phien-ban-2 | đọc biến env =&gt; phien-ban-2</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on rotation and assuming the application updates itself.</strong> You rotate the database password in Key Vault, wait a few minutes, the driver has written the new file, but the API still uses the old password and suddenly loses its connection when the database switches. The reason: <code>DATABASE_URL</code> is an environment variable captured when the Pod started. How to avoid it: if you need rotation without a restart, read the file every time you open a connection; otherwise plan a Pod restart (<code>kubectl rollout restart</code>) after each rotation. Two more conditions of the synced Secret follow.</p></div>
<div class="callout warn"><p><strong>Two conditions of the synced Secret (per the add-on's configuration page).</strong> The Kubernetes Secret is only created while at least one Pod mounts that volume; and when the Pods that use it are all deleted, the Secret is deleted too. Do not expect <code>kubectl get secret labflow-secrets</code> to return anything before any Pod has run. And the <code>objectName</code> in <code>secretObjects</code> must match the name of the mounted file.</p></div>

<h3>Ingress: the door from the internet</h3>
<p>A Service of type <code>ClusterIP</code> (the default) is only visible inside the cluster. An <strong>Ingress</strong> is a Kubernetes resource describing the rule "requests for this address/path go to that Service". The Ingress itself is only a form; you need an <strong>ingress controller</strong> (a program running in the cluster that reads those forms and does the work) for the rule to take effect. On AKS the <strong>application routing</strong> add-on installs an Azure-managed NGINX controller and creates an ingress class named <code>webapprouting.kubernetes.azure.com</code>; you enable it with the flag <code>--enable-app-routing</code> when creating the cluster (or <code>az aks approuting enable</code> on an existing cluster). This is the lesson's <code>labflow-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow
spec:
  ingressClassName: webapprouting.kubernetes.azure.com
  rules:
    - http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p>The path of one request to LabFlow inside the cluster:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The user</span><span class="lz-d">Calls the public address of the ingress controller (an Azure load balancer)</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ingress controller</span><span class="lz-d">Reads the Ingress resource and picks the Service by the path <code>/</code></span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Service <code>labflow-api</code></span><span class="lz-d">Forwards only to Pods that are Ready (readiness probe passing)</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pod, port 3000</span><span class="lz-d">The application answers; logs go to stdout</span></div>
</div>
<div class="callout danger"><p><strong>Read the warning line before choosing a controller.</strong> The top of the page <code>aks/app-routing</code> (updated 27 Oct 2026, read 09 Dec 2026) says: the Kubernetes Ingress NGINX project stops being maintained from March 2026; Microsoft supports critical security patches for the add-on's NGINX part until November 2026. Today is 09 Dec 2026, so that date <strong>has passed</strong>, and the page does not say what happens after it. So this add-on is fine for a short-lived lab cluster, but for a customer's real cluster you must ask the architect which way to go. The page's long-term recommendation is the <strong>Gateway API</strong> (the newer standard replacing Ingress), with three named options: the Gateway API implementation of application routing itself, <strong>Application Gateway for Containers</strong>, or Gateway API with the Istio add-on (read the limitations section on that page carefully). The <a href="/courses/kubernetes">Kubernetes</a> course (in progress) will teach Ingress and Gateway API in detail.</p></div>
<table>
<thead><tr><th>Option</th><th>Runs where</th><th>To remember, per the AKS documentation</th></tr></thead>
<tbody>
<tr><td>Application routing add-on (NGINX)</td><td>Inside your cluster</td><td>Supports the Ingress API; carries the NGINX maintenance warning above</td></tr>
<tr><td>Application Gateway for Containers</td><td>A hosted service on Azure</td><td>Supports the Ingress API and the Gateway API; has WAF, mTLS, traffic splitting</td></tr>
<tr><td>Istio ingress gateway (Istio add-on)</td><td>Inside the cluster, based on Envoy</td><td>Use it when you already run a service mesh</td></tr>
</tbody></table>
<p>The lab uses plain HTTP over an IP address only because it is quick to try: this ingress has no <code>host</code> and no TLS, so everything, login tokens included, travels unencrypted. A real cluster needs three things: a domain name pointing at the controller's address, a <code>host</code> field in the Ingress that matches it, and a TLS certificate (declared in the Ingress <code>tls</code> section). The certificate can be requested and renewed automatically by cert-manager from Let's Encrypt, or it can be a certificate stored in Key Vault that app routing brings into the ingress. Do not treat the lab deployment as production.</p>
<p>One security note from the app routing page itself: this NGINX controller does <em>not</em> isolate tenants by namespace, so do not treat it as a security boundary between teams sharing a cluster.</p>

<h3>Health checks and logs</h3>
<p>The kubelet (the process on each node that runs Pods) uses <strong>probes</strong> (periodic checks) to learn whether a container is alive or healthy. There are three kinds, and mixing them up is a classic source of incidents:</p>
<table>
<thead><tr><th>Probe</th><th>Question</th><th>When it fails past the threshold</th></tr></thead>
<tbody>
<tr><td><strong>Liveness</strong> (is it alive)</td><td>Is the process stuck?</td><td>The kubelet <strong>restarts</strong> the container</td></tr>
<tr><td><strong>Readiness</strong> (is it ready)</td><td>Should requests be sent to this Pod right now?</td><td>The Pod is removed from the Service's endpoints; it is <strong>not</strong> restarted</td></tr>
<tr><td><strong>Startup</strong> (has it finished starting)</td><td>Has a slow-starting app finished?</td><td>Until it passes, liveness and readiness do not begin; if it fails, the container is killed</td></tr>
</tbody></table>
<p>For an <code>httpGet</code> probe, success is a status code from 200 to 399. The defaults per the Kubernetes documentation: <code>periodSeconds</code> 10 seconds, <code>timeoutSeconds</code> 1 second, <code>failureThreshold</code> 3, <code>successThreshold</code> 1, <code>initialDelaySeconds</code> 0 (re-check the official page before relying on them in a project). The probe lesson of the Kubernetes course (in progress) goes deeper; here is the part you can use right away.</p>
<p>Design rule: <strong>liveness shallow, readiness one level deeper</strong>. Liveness should only answer "can the process still turn", because if liveness checks the database too, every database hiccup makes the kubelet restart <em>all</em> the healthy Pods, turning a small incident into a big one. Readiness may check "have the secrets been read, are required dependencies alive", because the only consequence is temporarily not receiving requests. The lesson's sample app <code>app/server.cjs</code> does exactly that (<code>/healthz</code> shallow; <code>/readyz</code> needs the <code>DATABASE_URL</code> variable and the secret file). Here is the result of running that app for real on 127.0.0.1, once without secrets and once with all secrets:</p>
<div class="out">--- chưa có bí mật (Pod chưa mount được)
GET /healthz   -&gt; 200 {"ok":true}
GET /readyz    -&gt; 503 {"ready":false}
GET /          -&gt; 200 {"service":"labflow-api","databaseUrlSet":false,"jwtSecretBytes":0}
GET /khong-co  -&gt; 404 {"error":"not found"}
log của app (giá trị bí mật không xuất hiện):
  {"msg":"listening","port":20451}
  {"method":"GET","path":"/healthz","status":200}
  {"method":"GET","path":"/readyz","status":503}
--- đủ bí mật
GET /healthz   -&gt; 200 {"ok":true}
GET /readyz    -&gt; 200 {"ready":true}
GET /          -&gt; 200 {"service":"labflow-api","databaseUrlSet":true,"jwtSecretBytes":22}
GET /khong-co  -&gt; 404 {"error":"not found"}
log của app (giá trị bí mật không xuất hiện):
  {"msg":"listening","port":20451}
  {"method":"GET","path":"/healthz","status":200}
  {"method":"GET","path":"/readyz","status":200}</div>
<p>The next program is a <strong>kubelet simulation</strong> (not a real kubelet): it calls a real Node server on 127.0.0.1 on two paths, applies the rule "act after 3 consecutive failures" from the Kubernetes documentation, and ignores <code>timeoutSeconds</code>, the startup probe and real time (each "tick" is one probe call). Watch two things: at tick 8 the database "goes down" so <code>/readyz</code> fails, but the Pod is only <em>removed from the endpoints</em>, not restarted; only when the process is truly stuck (tick 16, <code>/healthz</code> returns 500) does the restart come.</p>
<div class="out">tick | /readyz | /healthz | ghi chú
   0 | 503     | 200      | 
   1 | 503     | 200      | 
   2 | 503     | 200      | 
   3 | 200     | 200      | Pod VÀO endpoint của Service
   4 | 200     | 200      | 
   5 | 200     | 200      | 
   6 | 200     | 200      | 
   7 | 200     | 200      | 
   8 | 503     | 200      | 
   9 | 503     | 200      | 
  10 | 503     | 200      | Pod bị GỠ khỏi endpoint (không khởi động lại)
  11 | 503     | 200      | 
  12 | 200     | 200      | Pod VÀO endpoint của Service
  13 | 200     | 200      | 
  14 | 200     | 200      | 
  15 | 200     | 200      | 
  16 | 503     | 500      | 
  17 | 503     | 500      | 
  18 | 503     | 500      | Pod bị GỠ khỏi endpoint (không khởi động lại); liveness trượt 3 lần =&gt; kubelet KHỞI ĐỘNG LẠI container</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — liveness and readiness pointing at the same path that checks the database.</strong> The database is slow for a few dozen seconds, three probes in a row fail, the kubelet restarts every Pod at once; the app comes back, the database is still slow, and the loop goes on. How to avoid it: separate <code>/healthz</code> (shallow) from <code>/readyz</code> (deep), as the lesson's manifest does.</p></div>

<h4>Logs: three places to look, in order</h4>
<ol>
<li><strong><code>kubectl describe pod</code></strong>, the <code>Events</code> section at the bottom: errors that happen <em>before</em> the container runs (image cannot be pulled, volume cannot be mounted, no node to schedule on) show up only here, never in the application log.</li>
<li><strong><code>kubectl logs</code></strong>: what the application writes to stdout/stderr. If the container was just restarted, read the previous run with <code>kubectl logs --previous</code>.</li>
<li><strong>Log Analytics</strong>: if you enable Container insights per the Azure Monitor page <code>kubernetes-monitoring-enable</code>, container logs land in the <code>ContainerLogV2</code> table (the recommended schema) and are queried with KQL; lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> teaches it properly. A sample query (not run in the lesson, it needs a real cluster and workspace):</li>
</ol>
<pre><code class="language-text">ContainerLogV2
| where PodNamespace == "labflow"
| where LogMessage has "readyz"
| project TimeGenerated, PodName, LogMessage
| order by TimeGenerated desc
| take 20</code></pre>
<p>For the "Pod stuck in ContainerCreating" at the start of the lesson, the only place with information is item 1. Build the habit of typing <code>describe</code> before <code>logs</code>.</p>

<h3>Try it step by step: from an empty cluster to LabFlow answering through the ingress</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (Azure CLI signed in, <code>kubectl</code>, the budget and alert from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>) and the ACR basics from <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a> (that lab's registry was deleted during cleanup, so step 1 creates a new one). The commands are written for a bash shell (macOS, Linux, Git Bash or WSL on Windows, or Azure Cloud Shell). Keep <strong>one terminal</strong> for the whole lesson because variables such as <code>$RG</code> and <code>$KV</code> live only in that session. Create a working folder and put in it the files <code>labflow-identity.yaml</code>, <code>labflow-api.yaml</code>, <code>labflow-ingress.yaml</code> printed above, and an <code>app/</code> folder with the two files below.</p>
<pre><code class="language-javascript">const http = require('node:http');
const fs = require('node:fs');

const PORT = Number(process.env.PORT || 3000);
const JWT_FILE = process.env.JWT_SECRET_FILE || '/mnt/secrets/jwt-secret';

function jwtBytes() {
  try { return fs.readFileSync(JWT_FILE).length; } catch { return 0; }
}

const server = http.createServer((req, res) =&gt; {
  let status = 200;
  let body = { service: 'labflow-api' };
  if (req.url === '/healthz') {
    body = { ok: true };
  } else if (req.url === '/readyz') {
    const ready = Boolean(process.env.DATABASE_URL) &amp;&amp; jwtBytes() &gt; 0;
    status = ready ? 200 : 503;
    body = { ready };
  } else if (req.url === '/') {
    body = { service: 'labflow-api', databaseUrlSet: Boolean(process.env.DATABASE_URL), jwtSecretBytes: jwtBytes() };
  } else {
    status = 404;
    body = { error: 'not found' };
  }
  console.log(JSON.stringify({ time: new Date().toISOString(), method: req.method, path: req.url, status }));
  res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
});

server.listen(PORT, () =&gt; console.log(JSON.stringify({ msg: 'listening', port: PORT })));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY server.cjs .
EXPOSE 3000
CMD ["node", "server.cjs"]</code></pre>
<p>This application never prints a secret value; it only tells you whether one is present. The Dockerfile is deliberately minimal for the lab (it runs as the image's default user); in a real project run as a non-root user and check the read permission on mounted files.</p>
<p>Step 0 (free): see the real syntax on your machine.</p>
<pre><code class="language-bash">az aks create --help
az identity federated-credential create --help
az keyvault purge --help</code></pre>
<p>Step 1: create the resource group, build the image with ACR Tasks (no local Docker needed, as in lesson 5.1), then create a cluster that has everything: the OIDC issuer, workload identity, the Key Vault CSI add-on with rotation, app routing, and the right to pull images from your ACR. Replace the values in <code>&lt;…&gt;</code>; choose a small machine size that is in stock in your region (<a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">lesson 4.1</a>). This lab cluster leaves out the Entra ID integration from lesson 5.2 to stay on topic; you can add those flags. <code>&lt;your-acr-name&gt;</code> is a new, globally unique name made only of lowercase letters and digits. If <code>az acr build</code> is refused because your account runs on free credits (see lesson 5.1), build with Docker on your machine: <code>az acr login --name $ACR</code>, then <code>docker build --platform linux/amd64 -t $ACR.azurecr.io/labflow/api:1.0.0 ./app</code>, then <code>docker push $ACR.azurecr.io/labflow/api:1.0.0</code>.</p>
<pre><code class="language-bash">RG=rg-labflow-deploy
LOC="&lt;your-region&gt;"
ACR="&lt;your-acr-name&gt;"

az group create --name $RG --location $LOC --tags owner=me env=lab cost=learning

az acr create --resource-group $RG --name $ACR --sku Basic
az acr build --registry $ACR --image labflow/api:1.0.0 ./app

az aks create --resource-group $RG --name aks-labflow &#92;
  --tier free --node-count 2 --node-vm-size "&lt;small-vm-size&gt;" &#92;
  --enable-oidc-issuer --enable-workload-identity &#92;
  --enable-addons azure-keyvault-secrets-provider --enable-secret-rotation &#92;
  --enable-app-routing --attach-acr $ACR --generate-ssh-keys

az aks get-credentials --resource-group $RG --name aks-labflow
kubectl get nodes
kubectl get pods -n kube-system -l 'app in (secrets-store-csi-driver,secrets-store-provider-azure)'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az acr build</code> prints the build log and ends successfully; <code>az aks create</code> runs for a few minutes and prints a JSON description of the cluster; <code>kubectl get nodes</code> lists two <code>Ready</code> nodes; the last command lists the Pods of the two CSI DaemonSets (names with the prefix <code>aks-</code>), one Pod of each kind per node, in state <code>Running</code>. <strong>Done when:</strong> all three look like that.</p></div>
<p>Step 2: create the Key Vault in RBAC mode, give yourself the right to write secrets, then set two secrets. The database password here is fake; the <code>.invalid</code> domain is reserved so it never resolves. Passing <code>--value</code> on the command line leaves the value in your shell history, so the lab only uses fake values; in real work feed secrets through a file or a secret-management tool.</p>
<pre><code class="language-bash">KV="&lt;globally-unique-vault-name&gt;"

az keyvault create --resource-group $RG --name $KV --enable-rbac-authorization true
KV_ID=$(az keyvault show --resource-group $RG --name $KV --query id -o tsv)

ME=$(az ad signed-in-user show --query id -o tsv)
az role assignment create --assignee-object-id $ME --assignee-principal-type User &#92;
  --role "Key Vault Secrets Officer" --scope $KV_ID

az keyvault secret set --vault-name $KV --name database-url &#92;
  --value "postgres://labflow:not-a-real-password@db.example.invalid:5432/labflow"
az keyvault secret set --vault-name $KV --name jwt-secret --value "$(openssl rand -hex 32)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the two <code>secret set</code> commands print JSON with the secret's <code>id</code>. If you are refused right after assigning the role, wait a few minutes and run it again (a role assignment can take up to 10 minutes per the documentation). <strong>Done when:</strong> <code>az keyvault secret list --vault-name $KV -o table</code> lists <code>database-url</code> and <code>jwt-secret</code>.</p></div>
<p>Step 3: create the managed identity and the federated credential (the subject must be exactly <code>system:serviceaccount:labflow:labflow-api</code>) and give the identity the right to read secrets. The final <code>echo</code> prints the three values you will fill into <code>labflow-identity.yaml</code> (<code>&lt;managed-identity-client-id&gt;</code>, <code>&lt;tenant-id&gt;</code>, <code>&lt;key-vault-name&gt;</code>).</p>
<pre><code class="language-bash">az identity create --resource-group $RG --name id-labflow-api --location $LOC

CLIENT_ID=$(az identity show -g $RG -n id-labflow-api --query clientId -o tsv)
PRINCIPAL_ID=$(az identity show -g $RG -n id-labflow-api --query principalId -o tsv)
TENANT_ID=$(az account show --query tenantId -o tsv)
ISSUER=$(az aks show -g $RG -n aks-labflow --query oidcIssuerProfile.issuerUrl -o tsv)

az identity federated-credential create --name fic-labflow-api &#92;
  --identity-name id-labflow-api --resource-group $RG &#92;
  --issuer "$ISSUER" &#92;
  --subject system:serviceaccount:labflow:labflow-api &#92;
  --audiences api://AzureADTokenExchange

az role assignment create --assignee-object-id $PRINCIPAL_ID &#92;
  --assignee-principal-type ServicePrincipal &#92;
  --role "Key Vault Secrets User" --scope $KV_ID

echo $CLIENT_ID $TENANT_ID $KV</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>federated-credential create</code> prints JSON whose <code>issuer</code> equals your cluster's OIDC address and whose <code>subject</code> is what you typed; <code>role assignment create</code> prints the role <code>Key Vault Secrets User</code> with the <code>scope</code> being your vault. <strong>Done when:</strong> <code>az identity federated-credential list --identity-name id-labflow-api -g $RG -o table</code> shows exactly one row.</p></div>
<p>Step 4: edit the three <code>&lt;…&gt;</code> places in <code>labflow-identity.yaml</code> and the <code>&lt;acr-name&gt;</code> in <code>labflow-api.yaml</code>, then deploy.</p>
<pre><code class="language-bash">kubectl create namespace labflow

kubectl apply -f labflow-identity.yaml
kubectl apply -f labflow-api.yaml
kubectl -n labflow get pods --watch</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Kubernetes/Azure) — on your machine you should see:</strong> two <code>labflow-api-…</code> Pods go through <code>ContainerCreating</code> (mounting the volume) and then <code>Running</code> with READY <code>1/1</code>. If they stay in <code>ContainerCreating</code> for more than a few minutes, go to step 5 and read <code>Events</code>; the usual causes are the role not yet in effect, or a typo in the subject, clientID, tenantId or vault name. <strong>Done when:</strong> both Pods are <code>1/1 Running</code>.</p></div>
<p>Step 5: check each link of the chain. Note that <code>get secret</code> only lists; do <strong>not</strong> add <code>-o yaml</code> (it would print the base64-encoded value, which is not protection).</p>
<pre><code class="language-bash">kubectl -n labflow get pods
kubectl -n labflow describe pod -l app=labflow-api
kubectl -n labflow exec deploy/labflow-api -- ls /mnt/secrets
kubectl -n labflow get secret labflow-secrets
kubectl -n labflow get endpoints labflow-api
kubectl -n labflow logs deploy/labflow-api --tail=20</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> <code>describe</code> has no <code>FailedMount</code> event; <code>exec … ls /mnt/secrets</code> lists <code>database-url</code> and <code>jwt-secret</code>; the Secret <code>labflow-secrets</code> exists (only because a Pod mounted the volume); <code>endpoints</code> lists the addresses of the two Pods; the log consists of JSON lines, including lines for <code>/healthz</code> and <code>/readyz</code> sent by the kubelet. Secret values do not appear in the log. <strong>Done when:</strong> all five hold.</p></div>
<p>Step 6: open the ingress door. The <code>ADDRESS</code> column of the Ingress may stay empty for a few dozen seconds before an IP address appears. Note that this step uses HTTP and a bare IP only to try things out; a real service needs a domain name and TLS (see the Ingress section).</p>
<pre><code class="language-bash">kubectl apply -f labflow-ingress.yaml
kubectl -n labflow get ingress labflow --watch

curl -i http://&lt;ingress-address&gt;/
curl -i http://&lt;ingress-address&gt;/readyz</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> the Ingress <code>labflow</code> has <code>CLASS</code> <code>webapprouting.kubernetes.azure.com</code> and an IP address; <code>curl /</code> returns <code>200</code> with JSON like <code>{"service":"labflow-api","databaseUrlSet":true,"jwtSecretBytes":…}</code>; <code>/readyz</code> returns <code>200</code>. <strong>Done when:</strong> you can call LabFlow from a browser or <code>curl</code> using that IP address.</p></div>
<p>Step 7: <strong>break it on purpose</strong> to learn the symptom. In <code>edit</code>, change one <code>objectName</code> (for example <code>jwt-secret</code> to <code>jwt-secret-wrong</code>), save, delete the Pods so they are recreated, and then read the events. When done, fix it and delete the Pods once more.</p>
<pre><code class="language-bash">kubectl -n labflow edit secretproviderclass labflow-kv
kubectl -n labflow delete pod -l app=labflow-api
kubectl -n labflow get pods
kubectl -n labflow describe pod -l app=labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> the new Pods sit in <code>ContainerCreating</code> (typically), and <code>describe</code> shows a <code>FailedMount</code> event with a message that the secret could not be fetched. Because we deleted both Pods, for a while no Pod is Ready. The add-on's documentation does not describe this symptom, so the exact wording of the message may differ; what you must recognise is "stuck before the container runs, and <code>logs</code> is empty". <strong>Done when:</strong> you can point at the <code>Events</code> line about mounting the volume and you have fixed it so the Pods return to <code>Running</code>.</p></div>
<p>Step 8 (the most important): <strong>clean up</strong>. Deleting the resource group removes the cluster, <code>MC_</code>, the identity and the Key Vault. A deleted Key Vault stays in a "deleted, recoverable" state (soft delete) and keeps your name; if you want to reuse the name right away or wipe it, purge it.</p>
<pre><code class="language-bash">az group delete --name $RG --yes

az keyvault list-deleted -o table
az keyvault purge --name $KV --location $LOC</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> <code>az group delete</code> runs for a few minutes until everything is gone (no <code>--no-wait</code> on purpose: <code>purge</code> only works once the vault has really been deleted); after that <code>az group exists --name $RG</code> prints <code>false</code>. <code>az keyvault list-deleted</code> shows your vault; <code>az keyvault purge</code> removes it for good. If your organisation enables purge protection, the purge is refused and the vault must wait for its retention period. <strong>Done when:</strong> the lab resource group is gone and you have glanced at the Cost Management page to be sure nothing is still running.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if</strong> you assign the Key Vault role at the whole subscription for convenience? Every Pod using that identity can read the secrets of every vault in the subscription; the role name is unchanged but the scope decides the reach. Assign at exactly one vault.</li>
<li><strong>What if</strong> two services share one ServiceAccount and one identity? Both see the same set of secrets. Give each service its own ServiceAccount, identity and federated credential (the documentation limits the number of federated credentials per identity, so do not pile everything on one identity).</li>
<li><strong>What if</strong> you forget <code>--enable-secret-rotation</code>? Rotation is off by default: you change a secret in the vault, the file in the Pod does not change, and you think the system is broken.</li>
<li><strong>What if</strong> you disable the add-on while a SecretProviderClass still exists? The documentation says disabling errors out as long as a SecretProviderClass exists, and a Pod that restarts when the driver is gone cannot run.</li>
<li><strong>What if</strong> the readiness probe points at a path that does not exist (404)? 404 is outside the range 200–399, so the probe fails; the Pod never becomes Ready, the Service has no endpoints, and the ingress has no backend to forward to. It looks like "the ingress is broken" but the root is the probe.</li>
<li><strong>What if</strong> you forget <code>az group delete</code>? The two nodes are virtual machines that run continuously, so money keeps flowing (a hypothetical scenario; that is why the budget from lesson 1.4 and the cleanup command are mandatory).</li>
</ul>

<h3>Attacker's corner: whoever can borrow the ServiceAccount can borrow the badge (hypothetical)</h3>
<p>Workload identity removes the password from the manifest, but it does not make permission invisible: <em>anyone who can create a Pod that uses the ServiceAccount <code>labflow-api</code> in namespace <code>labflow</code> can exchange for the badge</em>, because the subject says only "namespace + ServiceAccount name", not "which Pod". Suppose a team member with the right to create Pods in that namespace (or a compromised Pod) declares <code>serviceAccountName: labflow-api</code>; now they can read the secrets. Prevention: limit who may create Pods in sensitive namespaces with Kubernetes RBAC, give each service that holds secrets its own namespace, and assign minimal Azure roles. In essence this is in the same family as the lesson about <em>token-signing keys</em>: according to the MSRC post of July 2023 about <strong>Storm-0558</strong>, the attacker used a stolen token-signing key to impersonate users. Workload identity helps by keeping tokens short-lived and not keeping long-lived keys in your cluster; but the trust of the whole chain rests on "who issues tokens and who may use an identity", so keeping those two doors tight is your job. One more point: a Kubernetes Secret is only base64-encoded when displayed, so anyone with <code>get secret</code> can read the value; that is why the lab never uses <code>-o yaml</code>, and it is the subject of the Secret lessons in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (in progress).</p>

<h3>With cuongthai.com: how is this done now on one VPS + Compose + scripts, and when are AKS + Key Vault worth it</h3>
<p>On cuongthai.com the secrets live in a <code>.env</code> file on the VPS; images are built on the home machine and the VPS pulls them and swaps containers with a script. That is enough for one VPS and one operator. But it relies on human discipline, and your own incident of 10/10/2026 shows the price of discipline: running tests on a personal machine with real R2 keys left junk on the production bucket (98 files cleaned by hand) and an automated run sent real emails out. A real key sat on a machine that should not have had it. With Key Vault + workload identity, your personal machine by default has <em>no</em> production key; only a Pod with the right ServiceAccount in the right namespace can exchange for the badge, and if you enable diagnostic logs on the vault every secret read leaves an audit trail (lessons 6.4 and 7.1 teach it). In exchange you carry a cluster, an add-on, some identity resources and the skill of debugging <code>FailedMount</code>. Your smoke test (call a few GET routes, a 404 means broken, added after the 02/07/2026 incident) does a different job from a probe: a probe looks from <em>inside</em> the cluster and answers "should this Pod receive requests"; a smoke test looks from <em>outside</em> after the deploy and answers "do the real paths work". A good AKS cluster has both. And if cuongthai.com stays one VPS with one operator, a <code>.env</code> with tight file permissions and the discipline of never bringing production keys to a personal machine is still enough; you only need identity + a secret store with many services, many people, or a customer who demands to trace who read which secret.</p>

<h3>How it is done at a company</h3>
<ul>
<li>Each service gets one namespace, one ServiceAccount, one user-assigned managed identity and one federated credential; the Azure role is assigned at exactly one Key Vault, granted to the identity and not to people.</li>
<li>Manifests live in the repo next to the code; per-environment values (clientID, vault name, tenant) are filled in by Helm/Kustomize or the pipeline, never typed by hand. Real secrets live only in Key Vault, managed by a group with the Officer role.</li>
<li>The platform team builds the ingress/gateway; applications only declare routing resources. The controller choice follows the architect's direction (remember the NGINX warning above).</li>
<li>The development team writes the probes; code review checks "liveness shallow, readiness one level deeper". Logs go to Log Analytics, and alerts are set on them (lesson 7.3).</li>
<li>The deploy pipeline uses a service connection with workload identity federation (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>) to run <code>kubectl apply</code>/Helm without holding passwords. The cluster infrastructure is declared in Bicep/Terraform (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-12-1-ha-tang">12.1</a>).</li>
<li>The sample manifest in this lesson deliberately omits <code>resources.requests/limits</code> and a <code>securityContext</code> (<code>runAsNonRoot: true</code>, dropped capabilities) to stay short. A real project must have both: without requests/limits the scheduler places Pods blindly and one leaking Pod can take down a node; without <code>runAsNonRoot</code> the container runs as root, so anyone who exploits an application bug starts with elevated rights. Code reviews and interviews almost always ask about these two; the details are in the <a href="/courses/kubernetes">Kubernetes</a> and <a href="/courses/cloud-container-security">container security</a> courses.</li>
<li>Interns usually receive read access: <code>Reader</code> on the resource group, the right to fetch the kubeconfig and read access in the namespace. Your first job: use <code>describe</code> and <code>logs</code> to say why a Pod is not Ready, then write it in the work item.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) How can a Pod on AKS read secrets from Key Vault without a password in the manifest?</strong></p>
<p><em>Model answer:</em> Use workload identity: create a user-assigned managed identity, create a federated credential that trusts the Pod's ServiceAccount (issuer is the cluster's OIDC issuer, subject is <code>system:serviceaccount:ns:name</code>), and give the identity the role Key Vault Secrets User. Then mount the secrets through the Secrets Store CSI driver or call Key Vault with an SDK. <em>Follow-up:</em> "Why not a Kubernetes Secret?" — a Secret is only base64, anyone who can read it can read the value, and the value has to be put there by hand or by a pipeline. <em>Common mistake:</em> saying "use a service principal with a client secret", which still means a long-lived password to rotate.</p>
<p><strong>2. (Fresher) How does workload identity differ from a managed identity attached to the node?</strong></p>
<p><em>Model answer:</em> An identity attached to the node or scale set is shared by every Pod on that node; workload identity gives each ServiceAccount its own identity, so permissions are split per service. <em>Follow-up:</em> "What is the subject for?" — it is the exact-match condition under which Entra agrees to exchange the token. <em>Common mistake:</em> forgetting that the subject depends on the namespace.</p>
<p><strong>3. (1–2 years) A Pod is stuck in ContainerCreating and <code>kubectl logs</code> is empty. How do you debug it?</strong></p>
<p><em>Model answer:</em> The container has not run, so there is no log; I read the Events section of <code>kubectl describe pod</code>. If it is <code>FailedMount</code> on a CSI volume, I check in order: the SecretProviderClass name, clientID/tenantId/vault name, whether the federated credential's subject matches the ServiceAccount/namespace, the role Key Vault Secrets User and its propagation time. <em>Follow-up:</em> "What if everything matches and it still fails?" — look at the driver's Pod logs in <code>kube-system</code>. <em>Common mistake:</em> restarting the cluster or recreating Pods again and again instead of reading Events.</p>
<p><strong>4. (3+ years) Design liveness and readiness for an API with a database; and how do you choose an ingress for a new cluster at the end of 2026?</strong></p>
<p><em>Model answer:</em> Liveness shallow (the process can still turn), readiness checks the necessary dependencies and that secrets are present; a startup probe for slow-starting apps. For ingress, the Kubernetes NGINX project ended maintenance in March 2026 and the AKS NGINX add-on has a security-patch support date of November 2026 per the documentation page, so for a new cluster I lean towards the Gateway API (the application routing Gateway API or Application Gateway for Containers) and re-check the support page before deciding. <em>Follow-up:</em> "Why is a liveness probe that checks the database dangerous?" — it restarts healthy Pods in bulk. <em>Common mistake:</em> naming one solution without stating its support status.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do steps 1–6 of the lab (you need an Azure account with the budget from lesson 1.4). Write down the four values you fill into <code>labflow-identity.yaml</code>.</li>
<li>Explain in words: if you change <code>serviceAccountName</code> in <code>labflow-api.yaml</code> to <code>default</code>, which field will the federated credential reject? (compare with the subject you created in step 3).</li>
<li>Do step 7 (break it with a wrong secret name) and copy the <code>FailedMount</code> line from <code>describe</code> into your work item, with the command you used and the root cause.</li>
<li>Do step 8 to clean up.</li>
</ol>
<p><strong>Done when:</strong> you can call LabFlow through the ingress address, you can say why <code>kubectl logs</code> is empty while <code>describe</code> shows the error in step 7, and <code>az group exists</code> prints <code>false</code> after the cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Workload identity</span><span class="v">Lets a Pod borrow a managed identity through its ServiceAccount, with no long-lived password</span></div>
<div class="kv"><span class="k">OIDC issuer</span><span class="v">The cluster's public address that Entra ID uses to verify token signatures</span></div>
<div class="kv"><span class="k">Federated credential</span><span class="v">A note on the managed identity: which issuer, subject and audience may exchange for the badge</span></div>
<div class="kv"><span class="k">Subject</span><span class="v">Shaped <code>system:serviceaccount:namespace:name</code>; must match exactly</span></div>
<div class="kv"><span class="k">Secrets Store CSI driver</span><span class="v">Mounts secrets from Key Vault into a Pod as files, optionally syncing to a Secret</span></div>
<div class="kv"><span class="k">SecretProviderClass</span><span class="v">Declares the provider, the identity and the list of secrets to fetch</span></div>
<div class="kv"><span class="k">Ingress / ingress controller</span><span class="v">The routing-rule form and the program that carries out those rules</span></div>
<div class="kv"><span class="k">Probe</span><span class="v">Liveness restarts, readiness removes from the Service, startup waits for boot</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A Pod gets secrets through an identity: ServiceAccount + federated credential + a read-only role on one Key Vault, with no long-lived password.</li>
<li>The subject must match the namespace and ServiceAccount name exactly; one wrong letter and the Pod has no badge.</li>
<li>The CSI driver mounts secrets as files before the container runs; a mount failure shows in <code>describe</code>, not in <code>logs</code>.</li>
<li>Rotating a secret updates the file, not the environment variable; the app must re-read the file or be restarted.</li>
<li>An ingress needs a controller; the add-on's NGINX support date (11/2026) has passed, so real clusters should head towards the Gateway API.</li>
<li>Liveness shallow, readiness one level deeper; and always clean up the lab with <code>az group delete</code>.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AKS: Workload identity overview</span><span class="lc-sub">The official page on the mechanism, annotations, Pod labels and limits; read it to check each detail.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">AKS: Azure Key Vault provider for Secrets Store CSI driver</span><span class="lc-sub">How to enable the add-on, rotation, SecretProviderClass and syncing to a Secret.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/app-routing" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">AKS: Application routing add-on</span><span class="lc-sub">Read the warning at the top about NGINX and the Gateway API direction before choosing an ingress.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MSRC: Storm-0558 (07/2023)</span><span class="lc-sub">Microsoft's official post on the incident involving a token-signing key, to see why "who issues tokens" must be guarded.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Deploy lên AKS</span>
<h2>Deploy LabFlow lên AKS: Pod lấy bí mật từ Key Vault bằng danh tính, không bằng mật khẩu</h2>
<p class="lead">Bài này trả lời một câu hỏi: ứng dụng chạy trong Pod trên AKS lấy chuỗi kết nối CSDL và khoá ký token từ <strong>Azure Key Vault</strong> (két sắt lưu bí mật) thế nào mà <em>không</em> có mật khẩu nào nằm trong ảnh Docker, trong manifest hay trong repo? Học xong bạn dựng được cả chuỗi: <strong>workload identity</strong> (danh tính cho khối lượng công việc chạy trong Pod), <strong>Secrets Store CSI driver</strong> (bộ gắn bí mật vào Pod như một thư mục), <strong>ingress</strong> (cửa vào từ internet) và <strong>probe</strong> (phép kiểm sức khoẻ), rồi đọc log để biết chỗ nào hỏng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">Cloud AWS 1.5 — Role và thông tin xác thực tạm (STS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3 — Secrets Manager và Parameter Store</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: bạn đã biết ý "thẻ tạm cấp theo máy, không có chìa khoá dài hạn trong túi", biết kho bí mật tách khỏi mã, và biết một cụm có phần điều khiển cùng các node chạy Pod. Bài này không dạy lại các ý đó; nó trả lời câu tiếp theo: <em>Pod</em> (không phải cả node) cầm thẻ nào, và bí mật đi vào Pod bằng đường nào trên Azure.</p></div>
<p>Cần có trước (các bài của khoá này): AKS đã chia việc giữa Azure và bạn, kubelet identity kéo ảnh từ ACR, managed identity là gì — ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">bài 5.2</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>. Cụ thể: cụm và node pool ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">bài 5.2</a>, registry ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a>, ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a> và lab ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>. Key Vault sẽ được dạy đầy đủ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>; ở đây ta chỉ dùng đúng phần cần để lab chạy.</p>

<h3>Tuần đầu thực tập: "Pod kẹt ở ContainerCreating" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing cho khách hàng dùng Azure. Mentor đưa bạn bộ manifest của một dịch vụ API và nói: "Deploy lên cụm dev đi." Bạn chạy <code>kubectl apply</code>, các Pod hiện lên rồi đứng yên ở trạng thái <code>ContainerCreating</code> (Pod đã được xếp lịch nhưng container chưa chạy được). Không có dòng log nào, vì container chưa từng khởi động. Bạn gõ <code>kubectl describe pod</code> và kéo xuống cuối, phần <code>Events</code>, thấy cảnh báo <code>FailedMount</code> (không gắn được volume) kèm lời nhắn rằng không lấy được bí mật từ Key Vault.</p>
<p>Đây là điều đầu tiên cần nhớ: <strong>bí mật được gắn vào Pod trước khi container chạy</strong>. Nếu danh tính của Pod không đổi được thẻ ở Entra ID, hoặc thẻ đó không có quyền đọc Key Vault, Pod đứng im chứ không báo lỗi trong log ứng dụng. Muốn tìm đúng chỗ hỏng, bạn cần thấy cả chuỗi. Sơ đồ dưới là bản đồ của cả bài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cụm AKS có OIDC issuer</div><div class="lz-nsub">Cụm tự ký "giấy xác nhận" cho ServiceAccount; Entra ID tra khoá công khai của cụm để kiểm</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Managed identity + federated credential</div><div class="lz-nsub">"Thẻ" ở Azure, kèm dòng ghi: chỉ đổi cho giấy xác nhận từ đúng cụm, đúng namespace, đúng ServiceAccount</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Role "Key Vault Secrets User" trên Key Vault</div><div class="lz-nsub">Thẻ đó chỉ được ĐỌC bí mật, không ghi, không xoá</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">SecretProviderClass + volume CSI</div><div class="lz-nsub">Khai báo "lấy bí mật nào, từ vault nào"; driver gắn chúng vào Pod như tệp</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ingress → Service → Pod</div><div class="lz-nsub">Request từ internet đi vào qua ingress controller, chỉ tới Pod đã báo "sẵn sàng"</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Probe + log</div><div class="lz-nsub">Kubelet hỏi sức khoẻ; bạn đọc <code>describe</code>, <code>logs</code> để tìm chỗ gãy</div></div></div>
</div>

<h3>Bảng đối chiếu AWS ↔ Azure cho bài này</h3>
<table>
<thead><tr><th>Việc</th><th>AWS (bạn đã học)</th><th>Azure (bài này)</th></tr></thead>
<tbody>
<tr><td>Cho Pod một danh tính cloud riêng</td><td>Gắn IAM role vào ServiceAccount (IRSA, hoặc EKS Pod Identity là cơ chế mới hơn)</td><td><strong>Workload identity</strong>: managed identity + federated credential gắn với ServiceAccount</td></tr>
<tr><td>Kho bí mật</td><td>Secrets Manager / Parameter Store (<a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3</a>)</td><td>Key Vault, quyền cấp bằng Azure RBAC</td></tr>
<tr><td>Đưa bí mật vào Pod</td><td>Secrets Store CSI driver với provider của AWS</td><td>Secrets Store CSI driver với provider của Azure, có sẵn như add-on của AKS</td></tr>
<tr><td>Cửa vào từ internet</td><td>Load balancer do một controller tạo</td><td>Ingress controller (app routing add-on) hoặc Application Gateway for Containers</td></tr>
<tr><td>Xem log container</td><td>CloudWatch Logs</td><td><code>kubectl logs</code> trước; về lâu dài là bảng <code>ContainerLogV2</code> trong Log Analytics</td></tr>
</tbody></table>
<p>Cột AWS ở đây chỉ nêu tên cơ chế để bạn đặt cạnh nhau; chi tiết phía AWS nằm ở khoá <a href="/courses/cloud-aws">Cloud AWS</a>. Phần Azure đi theo các trang <code>learn.microsoft.com/azure/aks</code> đọc ngày 09/12/2026.</p>

<h3>Liên tưởng: thẻ nhân viên tạm cấp theo giấy của ban quản lý toà nhà</h3>
<p>Hình dung cụm AKS là một toà nhà văn phòng và Entra ID là phòng nhân sự của công ty ở toà nhà khác. Mỗi Pod là một nhân viên mới. Nhân viên mới không có thẻ của công ty và cũng không được phát chìa khoá vĩnh viễn. Thay vào đó, <strong>ban quản lý toà nhà</strong> (AKS) cấp cho họ một tờ giấy xác nhận có đóng dấu: "người này đang làm việc ở phòng X của toà nhà này". Nhân viên cầm tờ giấy đến phòng nhân sự. Phòng nhân sự có sẵn một dòng ghi chép: "chỉ đổi thẻ tạm cho giấy do toà nhà này cấp, cho đúng phòng X". Khớp thì phát thẻ tạm, thẻ chỉ mở được đúng két sắt (Key Vault) được ghi trong sổ. Không khớp, một chữ cũng không khớp, thì không có thẻ. Không ai trong cả quy trình phải cầm một chiếc chìa khoá dài hạn.</p>

<h3>Workload identity: bốn mảnh ghép</h3>
<p>Tài liệu AKS mô tả <strong>workload identity</strong> dựa trên hai cơ chế của Kubernetes và Entra: một token gắn vào Pod (service account token volume projection, tạm dịch "chiếu token của ServiceAccount vào volume") và <strong>OIDC federation</strong> (liên kết danh tính theo chuẩn OpenID Connect, hai bên tin nhau qua một địa chỉ công khai chứ không qua mật khẩu dùng chung). Cụm AKS đóng vai bên phát hành token (<em>issuer</em>); Entra ID dùng địa chỉ phát hiện OIDC của cụm để kiểm token. Có bốn mảnh cần khớp nhau:</p>
<table>
<thead><tr><th>Mảnh</th><th>Nằm ở đâu</th><th>Việc của nó</th></tr></thead>
<tbody>
<tr><td>OIDC issuer</td><td>Bật trên cụm (<code>--enable-oidc-issuer</code>); xem địa chỉ bằng <code>az aks show … --query oidcIssuerProfile.issuerUrl</code></td><td>Cho Entra ID biết "token này do cụm nào ký"</td></tr>
<tr><td>Managed identity</td><td>Tài nguyên Azure (user-assigned, bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a>)</td><td>Là "chiếc thẻ" mà Pod sẽ mượn; role Azure gán cho nó</td></tr>
<tr><td>Federated credential</td><td>Gắn lên managed identity</td><td>Dòng ghi chép: issuer nào, subject nào, audience nào được đổi lấy thẻ</td></tr>
<tr><td>ServiceAccount của Kubernetes</td><td>Trong namespace (ngăn tên, như phòng ban) của Pod</td><td>ServiceAccount (tài khoản dịch vụ trong cụm) là "tên" của nhân viên; Pod khai <code>serviceAccountName</code> để dùng nó</td></tr>
</tbody></table>
<p>Cơ chế đổi thẻ gồm bốn bước, vẽ ra để bạn thấy không có bí mật nào nằm trên đường đi:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod nhận token</span><span class="lz-d">Kubernetes ghi token của ServiceAccount vào một tệp trong Pod, đường dẫn nằm trong biến <code>AZURE_FEDERATED_TOKEN_FILE</code></span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gửi token cho Entra ID</span><span class="lz-d">Thư viện Azure Identity (hoặc driver CSI) mang token đi đổi, nói rõ managed identity muốn mượn</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Entra ID đối chiếu</span><span class="lz-d">Kiểm issuer, subject, audience có khớp federated credential không; kiểm chữ ký qua địa chỉ công khai của cụm</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhận access token</span><span class="lz-d">Dùng access token gọi Key Vault; Key Vault kiểm role của managed identity</span></div>
</div>
<p><strong>Subject</strong> (chủ thể, "người này là ai") có dạng cố định <code>system:serviceaccount:&lt;namespace&gt;:&lt;tên-serviceaccount&gt;</code>; <strong>audience</strong> (đối tượng nhận token) trong tài liệu là <code>api://AzureADTokenExchange</code>. Chỉ cần sai một ký tự là bị từ chối. Máy soạn không có Entra ID thật, nên chương trình dưới đây là <strong>mô phỏng</strong>: nó chỉ giữ đúng quy tắc "ba trường phải khớp" theo trang <code>workload-identity-overview</code>, còn bỏ qua việc kiểm chữ ký và hạn của token.</p>
<div class="out">MÔ PHỎNG (không phải Microsoft Entra ID thật) — quy tắc theo trang workload-identity-overview
federated credential: {"issuer":"https://demo.oic.example/tenant-demo/cum-a","subject":"system:serviceaccount:labflow:labflow-api","audiences":["api://AzureADTokenExchange"]}
- đúng ServiceAccount, đúng namespace
    sub=system:serviceaccount:labflow:labflow-api
    =&gt; CHẤP NHẬN: cấp access token cho managed identity
- Pod chạy ở namespace "staging"
    sub=system:serviceaccount:staging:labflow-api
    =&gt; TỪ CHỐI: subject không khớp
- Pod dùng ServiceAccount "default"
    sub=system:serviceaccount:labflow:default
    =&gt; TỪ CHỐI: subject không khớp
- token có audience khác
    sub=system:serviceaccount:labflow:labflow-api
    =&gt; TỪ CHỐI: audience không khớp
- token từ cụm AKS khác (issuer khác)
    sub=system:serviceaccount:labflow:labflow-api
    =&gt; TỪ CHỐI: issuer không khớp</div>
<p>Hai ca hay gặp nhất trong thực tế: Pod chạy ở namespace khác (subject đổi theo namespace), và Pod vô tình dùng ServiceAccount <code>default</code> vì quên khai <code>serviceAccountName</code>. Cả hai cho cùng một triệu chứng: Pod không lấy được bí mật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — federated credential đúng cụm nhưng sai subject.</strong> Bạn tạo credential cho <code>system:serviceaccount:labflow:labflow-api</code> rồi deploy Pod vào namespace <code>staging</code>. Không ai báo "sai namespace"; chỉ thấy Pod không có token hợp lệ. Cách tránh: lấy subject từ chính manifest (namespace + tên ServiceAccount), không gõ tay hai nơi khác nhau; và đối chiếu từng cặp trước khi apply (chương trình kiểm manifest ở dưới làm đúng việc đó).</p></div>

<h4>Hai đường dùng danh tính: gắn tệp (CSI) hoặc gọi thẳng bằng SDK</h4>
<p>Có hai cách để bí mật tới được ứng dụng, và bài này dạy cả hai vì bạn sẽ gặp cả hai ở dự án:</p>
<table>
<thead><tr><th></th><th>Đường A — CSI driver gắn tệp</th><th>Đường B — ứng dụng gọi Key Vault bằng SDK</th></tr></thead>
<tbody>
<tr><td>Ai nói chuyện với Key Vault</td><td>Driver, trước khi container chạy</td><td>Mã của bạn, lúc chạy</td></tr>
<tr><td>Ứng dụng thấy gì</td><td>Một tệp (hoặc Secret của Kubernetes); không cần thư viện Azure</td><td>Gọi hàm lấy bí mật, cần thư viện Azure</td></tr>
<tr><td>Cần add-on workload identity, annotation trên ServiceAccount, nhãn trên Pod?</td><td>Theo trang CSI của AKS: <strong>không</strong> cần add-on, annotation hay nhãn riêng cho đường này; chỉ cần OIDC issuer + federated credential và khai <code>clientID</code> trong SecretProviderClass. (Manifest của lab vẫn gắn annotation lên ServiceAccount và nhãn lên Pod để dùng chung một bộ tệp cho cả hai đường; bỏ hai thứ đó đi thì đường A vẫn chạy.)</td><td>Có: bật workload identity, annotation <code>azure.workload.identity/client-id</code>, nhãn pod <code>azure.workload.identity/use: "true"</code></td></tr>
<tr><td>Hợp với</td><td>Ứng dụng sẵn có chỉ đọc biến/tệp (Express + Prisma thường vậy)</td><td>Ứng dụng viết mới, cần lấy nhiều bí mật hoặc xoay khoá linh hoạt</td></tr>
</tbody></table>
<p>Đường B với Node.js dùng gói <code>@azure/identity</code> (trang tài liệu nêu phiên bản tối thiểu 3.2.0 cho Node.js) và <code>@azure/keyvault-secrets</code>. <code>DefaultAzureCredential</code> thử lần lượt nhiều kiểu danh tính, trong đó có <code>WorkloadIdentityCredential</code>:</p>
<pre><code class="language-javascript">import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const vault = 'https://' + process.env.KEY_VAULT_NAME + '.vault.azure.net';
const client = new SecretClient(vault, new DefaultAzureCredential());
const jwt = await client.getSecret('jwt-secret');
console.log('đã lấy bí mật, độ dài:', jwt.value.length);</code></pre>
<p>(Đoạn này không chạy trong bài — cần Pod thật trên AKS và Key Vault thật; phần "tờ giấy xác nhận được đổi theo quy tắc nào" đã chạy ở mô phỏng phía trên.) Nhắc một chi tiết quan trọng từ tài liệu: token trong tệp được Kubernetes làm mới định kỳ, nên thư viện phải đọc lại tệp, không được chép giá trị vào biến rồi giữ mãi. Các thư viện Azure Identity đã làm sẵn điều này; mã tự viết thì phải tự lo.</p>

<h3>Phía Key Vault: chỉ cấp quyền đọc</h3>
<p>Managed identity chỉ là cái thẻ; muốn mở két phải có role. Trang hướng dẫn của AKS dùng Key Vault ở chế độ <strong>Azure RBAC</strong> (<code>--enable-rbac-authorization</code>) và gán cho identity của Pod role <strong>Key Vault Secrets User</strong> (chỉ đọc giá trị bí mật). Người tạo bí mật (là bạn trong lab) cần role <strong>Key Vault Secrets Officer</strong>. Phạm vi gán nên là <em>đúng một vault</em>, không phải cả resource group, theo nguyên tắc ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>. Hai điều tài liệu nhắc: tạo role assignment cần quyền như Owner hoặc Role Based Access Control Administrator (Contributor không đủ), và role assignment có thể mất tới 10 phút để có hiệu lực, còn federated credential chỉ vài giây. Vì vậy lab bên dưới có chỗ "đợi một chút rồi thử lại" là chuyện bình thường, không phải lỗi của bạn. Key Vault đầy đủ (soft delete, purge protection, chứng chỉ) nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>.</p>

<h3>Secrets Store CSI driver ở mức dùng được</h3>
<p><strong>CSI</strong> (Container Storage Interface) là chuẩn để Kubernetes gắn các loại "ổ lưu trữ" vào Pod. <strong>Secrets Store CSI driver</strong> là một driver trong chuẩn đó, nhưng thay vì gắn ổ đĩa, nó gắn <em>bí mật lấy từ kho ngoài</em> thành tệp trong thư mục của Pod. Phần nói chuyện với Key Vault do <strong>provider</strong> của Azure đảm nhiệm. Trên AKS cả hai được cài bằng một add-on tên <code>azure-keyvault-secrets-provider</code>. Các tuỳ chọn thật trên Azure CLI 2.93.0 (chạy <code>--help</code> trên máy soạn, chương trình <code>01-az-help.mjs</code>, không đăng nhập):</p>
<div class="out">== az aks create
--enable-oidc-issuer : Enable OIDC issuer.
--enable-workload-identity : Enable workload identity addon.
--enable-addons -a : Enable the Kubernetes addons in a comma-separated list.
--enable-secret-rotation : Enable secret rotation. Use with azure-keyvault-secrets-provider addon.
--rotation-poll-interval : Set interval of rotation poll. Use with azure-keyvault-secrets- provider addon.
--attach-acr : Grant the 'acrpull' role assignment to the ACR specified by name or resource ID.
--enable-app-routing : Enable Application Routing addon.
== az identity federated-credential create
--identity-name [Required] : The name of the identity resource.
--issuer : The openId connect metadata URL of the issuer of the identity provider that Azure AD would use in the token exchange protocol for
--subject : The sub value in the token sent to Azure AD for getting the user- assigned managed identity token. The value configured in the f
--audiences : The aud value in the token sent to Azure for getting the user- assigned managed identity token. The value configured in the fe
== az keyvault create
--enable-rbac-authorization : Property that controls how data actions are authorized. When true, the key vault will use Role Based Access Co
== az keyvault purge
--name -n : Name of the deleted Vault.
--location -l : Location of the deleted Vault or HSM.
== az role assignment create
--assignee-object-id : The assignee's object ID (also known as principal ID). Use this argument instead of '--assignee' to bypass Microsoft 
--assignee-principal-type : Use with --assignee-object-id to avoid errors caused by propagation latency in Microsoft Graph. Allowed values: </div>
<p>Sau khi bật add-on, các Pod của driver chạy ở namespace <code>kube-system</code>; tên DaemonSet (loại workload chạy một bản trên mỗi node) theo trang tài liệu có tiền tố <code>aks-</code> (<code>aks-secrets-store-csi-driver</code>, <code>aks-secrets-store-provider-azure</code>), còn nhãn <code>app</code> là <code>secrets-store-csi-driver</code> và <code>secrets-store-provider-azure</code>. Chi tiết đáng nhớ: add-on tự tạo thêm một identity tên dạng <code>azurekeyvaultsecretsprovider-…</code> trong resource group <code>MC_</code> của node; bạn không ngăn được việc này, và lab của ta <em>không dùng</em> nó mà dùng identity riêng cho từng ứng dụng.</p>

<h4>SecretProviderClass: đơn đặt hàng bí mật</h4>
<p><strong>SecretProviderClass</strong> là một tài nguyên của Kubernetes (do driver thêm vào) khai: dùng provider nào, đăng nhập bằng identity nào, lấy những bí mật nào, và có đồng bộ sang Secret của Kubernetes không. Đây là tệp <code>labflow-identity.yaml</code> của bài (ServiceAccount + SecretProviderClass); thay các <code>&lt;…&gt;</code> bằng giá trị của bạn:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow
  annotations:
    azure.workload.identity/client-id: "&lt;managed-identity-client-id&gt;"
---
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: labflow-kv
  namespace: labflow
spec:
  provider: azure
  parameters:
    usePodIdentity: "false"
    clientID: "&lt;managed-identity-client-id&gt;"
    keyvaultName: "&lt;key-vault-name&gt;"
    tenantId: "&lt;tenant-id&gt;"
    objects: |
      array:
        - |
          objectName: database-url
          objectType: secret
          objectVersion: ""
        - |
          objectName: jwt-secret
          objectType: secret
          objectVersion: ""
  secretObjects:
    - secretName: labflow-secrets
      type: Opaque
      data:
        - objectName: database-url
          key: DATABASE_URL</code></pre>
<p>Đọc từng phần: <code>clientID</code> là client ID của managed identity; <code>usePodIdentity: "false"</code> nói rõ không dùng cơ chế pod identity cũ (trang tài liệu ghi cơ chế mã nguồn mở Microsoft Entra pod-managed identity đã bị ngừng từ 24/10/2022, workload identity thay thế nó); <code>objects</code> là một <em>chuỗi YAML lồng trong YAML</em> liệt kê tên bí mật trong vault (<code>objectType: secret</code>; còn <code>key</code> và <code>cert</code> cho khoá và chứng chỉ); <code>objectVersion: ""</code> nghĩa là lấy bản mới nhất. Phần <code>secretObjects</code> bảo driver đồng bộ <code>database-url</code> thành một <strong>Secret của Kubernetes</strong> tên <code>labflow-secrets</code>, khoá <code>DATABASE_URL</code>, để Deployment đọc bằng <code>secretKeyRef</code> như biến môi trường.</p>

<h4>Deployment, Service: gắn volume và khai probe</h4>
<p>Tệp <code>labflow-api.yaml</code> là bản mở rộng của manifest ở bài 5.2: thêm ServiceAccount, volume CSI, biến môi trường lấy từ Secret, và ba loại probe (giải thích ở mục sức khoẻ bên dưới).</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
        azure.workload.identity/use: "true"
    spec:
      serviceAccountName: labflow-api
      containers:
        - name: api
          image: &lt;acr-name&gt;.azurecr.io/labflow/api:1.0.0
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: labflow-secrets
                  key: DATABASE_URL
            - name: JWT_SECRET_FILE
              value: /mnt/secrets/jwt-secret
          volumeMounts:
            - name: kv
              mountPath: /mnt/secrets
              readOnly: true
          startupProbe:
            httpGet:
              path: /healthz
              port: 3000
            periodSeconds: 5
            failureThreshold: 12
          livenessProbe:
            httpGet:
              path: /healthz
              port: 3000
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /readyz
              port: 3000
            periodSeconds: 5
            failureThreshold: 3
      volumes:
        - name: kv
          csi:
            driver: secrets-store.csi.k8s.io
            readOnly: true
            volumeAttributes:
              secretProviderClass: labflow-kv
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 3000</code></pre>
<p>Ba chỗ cần nhìn: <code>serviceAccountName: labflow-api</code> (khớp subject của federated credential); volume <code>csi</code> với <code>driver: secrets-store.csi.k8s.io</code>, <code>readOnly: true</code> và <code>secretProviderClass: labflow-kv</code> (khớp tên SecretProviderClass); và nhãn <code>azure.workload.identity/use: "true"</code> (cần cho đường B, vô hại với đường A). Máy soạn không có Kubernetes API để <code>kubectl apply</code>, nên có một chương trình <strong>chạy thật bằng js-yaml</strong> đọc cả ba tệp manifest và kiểm các "sợi dây" nối chúng với nhau (tên ServiceAccount, tên SecretProviderClass, khoá Secret, nhãn selector, cổng):</p>
<div class="out">Tệp: ServiceAccount/labflow-api, SecretProviderClass/labflow-kv, Deployment/labflow-api, Service/labflow-api, Ingress/labflow
OK   Deployment dùng ServiceAccount "labflow-api"
     subject của federated credential phải là: system:serviceaccount:labflow:labflow-api
OK   volume CSI trỏ tới SecretProviderClass "labflow-kv"
     objects trong Key Vault: database-url, jwt-secret
OK   secretObjects đồng bộ "database-url" -&gt; Secret labflow-secrets/DATABASE_URL
OK   env DATABASE_URL đọc Secret labflow-secrets/DATABASE_URL
OK   volumeMounts "kv" khớp volume
OK   selector của Service khớp nhãn Pod
OK   targetPort 3000 = containerPort
OK   Ingress -&gt; Service labflow-api:80
     ingressClassName: webapprouting.kubernetes.azure.com
     startupProbe: /healthz, mỗi 5s, tối đa 12 lần trượt
     livenessProbe: /healthz, mỗi 10s, tối đa 3 lần trượt
     readinessProbe: /readyz, mỗi 5s, tối đa 3 lần trượt
OK   volume CSI readOnly: true</div>
<p>Chương trình này kiểm <em>sự khớp nội bộ</em> giữa các tệp; nó không biết Key Vault của bạn có bí mật tên đó thật hay không, và không thay cho <code>kubectl apply</code>.</p>

<h4>Bí mật được xoay thì ứng dụng thấy gì</h4>
<p>Driver có thể <strong>xoay</strong> (rotate, cập nhật khi bí mật trong vault đổi) bí mật: bật <code>--enable-secret-rotation</code>, driver hỏi lại Key Vault theo chu kỳ (<em>poll interval</em>); trang tài liệu ghi mặc định là 2 phút và rotation mặc định <em>tắt</em>. Nhưng driver chỉ cập nhật <em>tệp trong volume</em> và Secret đồng bộ. Ứng dụng thấy giá trị mới hay không còn tuỳ cách nó đọc:</p>
<ul>
<li>Đọc <strong>tệp</strong> trong volume mỗi lần cần: thấy giá trị mới. Trang tài liệu: ứng dụng phải tự theo dõi thay đổi của tệp.</li>
<li>Biến môi trường lấy từ Secret của Kubernetes: <strong>không</strong> đổi cho tới khi Pod được khởi động lại.</li>
<li>Volume gắn bằng <code>subPath</code>: cũng không nhận cập nhật tự động.</li>
</ul>
<p>Chương trình dưới đây chạy thật trên tệp tạm. Phần "driver ghi đè tệp" là <strong>mô phỏng</strong> (chính chương trình ghi đè tệp); phần ứng dụng đọc tệp so với biến môi trường là hành vi Node thật:</p>
<div class="out">MÔ PHỎNG phía driver: poll Key Vault, ghi đè tệp trong volume (đường mount giả: tmp/mount-gia/)
trước khi xoay (Pod mới khởi động) đọc tệp =&gt; phien-ban-1 | đọc biến env =&gt; phien-ban-1
sau khi driver ghi bí mật mới      đọc tệp =&gt; phien-ban-2 | đọc biến env =&gt; phien-ban-1
sau khi khởi động lại Pod          đọc tệp =&gt; phien-ban-2 | đọc biến env =&gt; phien-ban-2</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật rotation rồi tưởng ứng dụng tự cập nhật.</strong> Bạn xoay mật khẩu CSDL trong Key Vault, đợi vài phút, driver đã ghi tệp mới, nhưng API vẫn dùng mật khẩu cũ và đột nhiên mất kết nối khi CSDL đổi. Lý do: <code>DATABASE_URL</code> là biến môi trường chụp lúc Pod khởi động. Cách tránh: nếu cần xoay không cần khởi động lại thì đọc tệp mỗi lần tạo kết nối; còn không thì lên kế hoạch khởi động lại Pod (<code>kubectl rollout restart</code>) sau mỗi lần xoay. Ở cuối bài có thêm hai điều kiện của Secret đồng bộ.</p></div>
<div class="callout warn"><p><strong>Hai điều kiện của Secret đồng bộ (theo trang cấu hình của add-on).</strong> Secret của Kubernetes chỉ được tạo khi có ít nhất một Pod gắn volume đó; và khi các Pod dùng nó bị xoá hết thì Secret cũng bị xoá theo. Đừng mong <code>kubectl get secret labflow-secrets</code> có kết quả trước khi bất kỳ Pod nào chạy. Và <code>objectName</code> trong <code>secretObjects</code> phải trùng tên tệp được gắn.</p></div>

<h3>Ingress: cửa vào từ internet</h3>
<p>Service loại <code>ClusterIP</code> (mặc định) chỉ thấy được bên trong cụm. <strong>Ingress</strong> là một tài nguyên Kubernetes mô tả luật "request tới địa chỉ/đường dẫn này thì chuyển cho Service kia". Bản thân Ingress chỉ là tờ khai; cần một <strong>ingress controller</strong> (chương trình chạy trong cụm đọc các tờ khai và làm thật) thì luật mới có hiệu lực. Trên AKS, add-on <strong>application routing</strong> cài một controller NGINX do Azure quản lý, tạo ingress class tên <code>webapprouting.kubernetes.azure.com</code>; bạn bật nó bằng cờ <code>--enable-app-routing</code> khi tạo cụm (hoặc <code>az aks approuting enable</code> trên cụm sẵn có). Đây là manifest <code>labflow-ingress.yaml</code> của bài:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow
spec:
  ingressClassName: webapprouting.kubernetes.azure.com
  rules:
    - http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p>Sơ đồ đường đi của một request tới LabFlow trong cụm:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Người dùng</span><span class="lz-d">Gọi địa chỉ công khai của ingress controller (một load balancer của Azure)</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ingress controller</span><span class="lz-d">Đọc tài nguyên Ingress, chọn Service theo đường dẫn <code>/</code></span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Service <code>labflow-api</code></span><span class="lz-d">Chỉ chuyển tới Pod đang ở trạng thái Ready (readiness probe đạt)</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Pod, cổng 3000</span><span class="lz-d">Ứng dụng trả lời; log ghi ra stdout</span></div>
</div>
<div class="callout danger"><p><strong>Đọc dòng cảnh báo trước khi chọn controller.</strong> Đầu trang <code>aks/app-routing</code> (cập nhật 27/10/2026, đọc 09/12/2026) ghi: dự án Ingress NGINX của Kubernetes sẽ ngừng bảo trì từ tháng 3/2026; Microsoft hỗ trợ bản vá bảo mật quan trọng cho phần NGINX của add-on đến tháng 11/2026. Hôm nay là 09/12/2026, tức mốc đó <strong>đã qua</strong>, và trang không nói rõ điều gì xảy ra sau mốc. Vì vậy dùng add-on này cho cụm lab ngắn ngày thì được, còn cụm thật của khách hàng thì phải hỏi kiến trúc sư hướng đi. Trang khuyến nghị lâu dài là <strong>Gateway API</strong> (chuẩn mới thay Ingress), với ba lựa chọn nêu tên: bản Gateway API của chính application routing, <strong>Application Gateway for Containers</strong>, hoặc Gateway API với Istio add-on (mục giới hạn trên trang cần đọc kỹ). Khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn) sẽ dạy Ingress và Gateway API chi tiết.</p></div>
<table>
<thead><tr><th>Lựa chọn</th><th>Chạy ở đâu</th><th>Ghi nhớ theo tài liệu AKS</th></tr></thead>
<tbody>
<tr><td>Application routing add-on (NGINX)</td><td>Trong cụm của bạn</td><td>Hỗ trợ Ingress API; có cảnh báo ngừng bảo trì NGINX như trên</td></tr>
<tr><td>Application Gateway for Containers</td><td>Dịch vụ hosted trên Azure</td><td>Hỗ trợ Ingress API và Gateway API; có WAF, mTLS, chia lưu lượng</td></tr>
<tr><td>Istio ingress gateway (Istio add-on)</td><td>Trong cụm, dựa trên Envoy</td><td>Dùng khi đã có service mesh</td></tr>
</tbody></table>
<p>Lab dùng HTTP thuần qua địa chỉ IP chỉ vì chạy thử cho nhanh: ingress ở đây không có <code>host</code>, không có TLS, nên mọi thứ (kể cả token đăng nhập) đi trên đường truyền không mã hoá. Cụm thật cần ba thứ: một tên miền trỏ về địa chỉ của controller, trường <code>host</code> trong Ingress khớp tên miền đó, và chứng chỉ TLS (khai trong mục <code>tls</code> của Ingress). Chứng chỉ có thể do cert-manager xin và gia hạn tự động từ Let's Encrypt, hoặc là chứng chỉ lưu trong Key Vault được app routing đưa vào ingress. Đừng coi bản deploy của lab là production.</p>
<p>Một lưu ý bảo mật trên chính trang app routing: controller NGINX này <em>không</em> cô lập các tenant theo namespace, nên đừng coi nó là ranh giới an ninh giữa các nhóm dùng chung một cụm.</p>

<h3>Kiểm sức khoẻ và log</h3>
<p>Kubelet (tiến trình trên mỗi node lo chạy Pod) dùng <strong>probe</strong> (phép thăm dò định kỳ) để biết container sống hay khoẻ. Có ba loại, và nhầm chúng là nguồn sự cố kinh điển:</p>
<table>
<thead><tr><th>Probe</th><th>Câu hỏi</th><th>Khi trượt liên tiếp quá ngưỡng</th></tr></thead>
<tbody>
<tr><td><strong>Liveness</strong> (còn sống không)</td><td>Tiến trình có kẹt cứng không?</td><td>Kubelet <strong>khởi động lại</strong> container</td></tr>
<tr><td><strong>Readiness</strong> (sẵn sàng chưa)</td><td>Có nên gửi request tới Pod này lúc này không?</td><td>Gỡ Pod khỏi danh sách endpoint của Service; <strong>không</strong> khởi động lại</td></tr>
<tr><td><strong>Startup</strong> (khởi động xong chưa)</td><td>Ứng dụng khởi động chậm đã xong chưa?</td><td>Trong lúc chưa đạt, liveness và readiness chưa bắt đầu; trượt thì container bị kill</td></tr>
</tbody></table>
<p>Với probe kiểu <code>httpGet</code>, thành công là mã trạng thái từ 200 đến 399. Các giá trị mặc định theo tài liệu Kubernetes: <code>periodSeconds</code> 10 giây, <code>timeoutSeconds</code> 1 giây, <code>failureThreshold</code> 3, <code>successThreshold</code> 1, <code>initialDelaySeconds</code> 0 (xem lại trang chính thức trước khi dựa vào chúng ở dự án). Bài hay của khoá Kubernetes về probe (đang soạn) sẽ đi sâu; ở đây là phần dùng được ngay.</p>
<p>Nguyên tắc thiết kế: <strong>liveness nông, readiness sâu hơn một bậc</strong>. Liveness chỉ nên trả lời "tiến trình còn xoay được không", vì nếu liveness kiểm cả CSDL, mỗi lần CSDL chập chờn kubelet sẽ khởi động lại <em>toàn bộ</em> Pod đang khoẻ, biến sự cố nhỏ thành sự cố lớn. Readiness thì được phép kiểm "đã đọc được bí mật chưa, kết nối phụ thuộc có sống không", vì hậu quả chỉ là tạm thời không nhận request. Ứng dụng mẫu <code>app/server.cjs</code> của bài làm đúng như thế (<code>/healthz</code> nông; <code>/readyz</code> cần có biến <code>DATABASE_URL</code> và tệp bí mật). Đây là kết quả chạy thật ứng dụng đó trên 127.0.0.1, một lần không có bí mật và một lần đủ bí mật:</p>
<div class="out">--- chưa có bí mật (Pod chưa mount được)
GET /healthz   -&gt; 200 {"ok":true}
GET /readyz    -&gt; 503 {"ready":false}
GET /          -&gt; 200 {"service":"labflow-api","databaseUrlSet":false,"jwtSecretBytes":0}
GET /khong-co  -&gt; 404 {"error":"not found"}
log của app (giá trị bí mật không xuất hiện):
  {"msg":"listening","port":20451}
  {"method":"GET","path":"/healthz","status":200}
  {"method":"GET","path":"/readyz","status":503}
--- đủ bí mật
GET /healthz   -&gt; 200 {"ok":true}
GET /readyz    -&gt; 200 {"ready":true}
GET /          -&gt; 200 {"service":"labflow-api","databaseUrlSet":true,"jwtSecretBytes":22}
GET /khong-co  -&gt; 404 {"error":"not found"}
log của app (giá trị bí mật không xuất hiện):
  {"msg":"listening","port":20451}
  {"method":"GET","path":"/healthz","status":200}
  {"method":"GET","path":"/readyz","status":200}</div>
<p>Chương trình kế tiếp là <strong>mô phỏng kubelet</strong> (không phải kubelet thật): nó gọi một server Node thật ở 127.0.0.1 qua hai đường dẫn, áp quy tắc "trượt đủ 3 lần liên tiếp thì hành động" theo tài liệu Kubernetes, và bỏ qua <code>timeoutSeconds</code>, startup probe và thời gian thật (mỗi "tick" là một lần gọi). Xem hai điều: ở tick 8 CSDL "sập" thì <code>/readyz</code> trượt nhưng Pod chỉ bị <em>gỡ khỏi endpoint</em>, không bị khởi động lại; chỉ khi tiến trình kẹt thật (tick 16, <code>/healthz</code> trả 500) mới tới lượt khởi động lại.</p>
<div class="out">tick | /readyz | /healthz | ghi chú
   0 | 503     | 200      | 
   1 | 503     | 200      | 
   2 | 503     | 200      | 
   3 | 200     | 200      | Pod VÀO endpoint của Service
   4 | 200     | 200      | 
   5 | 200     | 200      | 
   6 | 200     | 200      | 
   7 | 200     | 200      | 
   8 | 503     | 200      | 
   9 | 503     | 200      | 
  10 | 503     | 200      | Pod bị GỠ khỏi endpoint (không khởi động lại)
  11 | 503     | 200      | 
  12 | 200     | 200      | Pod VÀO endpoint của Service
  13 | 200     | 200      | 
  14 | 200     | 200      | 
  15 | 200     | 200      | 
  16 | 503     | 500      | 
  17 | 503     | 500      | 
  18 | 503     | 500      | Pod bị GỠ khỏi endpoint (không khởi động lại); liveness trượt 3 lần =&gt; kubelet KHỞI ĐỘNG LẠI container</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — liveness và readiness trỏ cùng một đường dẫn kiểm cả CSDL.</strong> CSDL chậm vài chục giây, ba lần thăm dò trượt liên tiếp, kubelet khởi động lại mọi Pod cùng lúc; ứng dụng bật lại, CSDL vẫn đang chậm, vòng lặp tiếp tục. Cách tránh: tách <code>/healthz</code> (nông) và <code>/readyz</code> (sâu), như manifest của bài.</p></div>

<h4>Log: ba nơi để nhìn, theo thứ tự</h4>
<ol>
<li><strong><code>kubectl describe pod</code></strong>, mục <code>Events</code> ở cuối: lỗi xảy ra <em>trước khi</em> container chạy (không kéo được ảnh, không gắn được volume, không xếp lịch được) chỉ hiện ở đây, không hiện trong log ứng dụng.</li>
<li><strong><code>kubectl logs</code></strong>: những gì ứng dụng ghi ra stdout/stderr. Container vừa bị khởi động lại thì xem bản của lần chạy trước bằng <code>kubectl logs --previous</code>.</li>
<li><strong>Log Analytics</strong>: nếu bật Container insights theo trang <code>kubernetes-monitoring-enable</code> của Azure Monitor, log container nằm trong bảng <code>ContainerLogV2</code> (schema được khuyến nghị) và truy vấn bằng KQL; bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> dạy kỹ. Một truy vấn mẫu (không chạy trong bài, cần cụm và workspace thật):</li>
</ol>
<pre><code class="language-text">ContainerLogV2
| where PodNamespace == "labflow"
| where LogMessage has "readyz"
| project TimeGenerated, PodName, LogMessage
| order by TimeGenerated desc
| take 20</code></pre>
<p>Với lỗi "Pod đứng ở ContainerCreating" ở đầu bài, nơi duy nhất có thông tin là mục 1. Hãy tập thói quen gõ <code>describe</code> trước khi gõ <code>logs</code>.</p>

<h3>Chạy thử từng bước: từ cụm trống tới LabFlow trả lời qua ingress</h3>
<p>Cần lab ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (Azure CLI đã đăng nhập, <code>kubectl</code>, ngân sách và cảnh báo ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>) và cách dùng ACR ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a> (registry của lab đó đã bị xoá khi dọn, nên bước 1 tạo một cái mới). Lệnh viết cho shell bash (macOS, Linux, Git Bash hoặc WSL trên Windows, hoặc Azure Cloud Shell). Giữ <strong>một terminal</strong> suốt bài vì các biến như <code>$RG</code>, <code>$KV</code> chỉ sống trong phiên đó. Tạo thư mục làm việc, đặt vào đó các tệp <code>labflow-identity.yaml</code>, <code>labflow-api.yaml</code>, <code>labflow-ingress.yaml</code> in ở trên và thư mục <code>app/</code> gồm hai tệp dưới đây.</p>
<pre><code class="language-javascript">const http = require('node:http');
const fs = require('node:fs');

const PORT = Number(process.env.PORT || 3000);
const JWT_FILE = process.env.JWT_SECRET_FILE || '/mnt/secrets/jwt-secret';

function jwtBytes() {
  try { return fs.readFileSync(JWT_FILE).length; } catch { return 0; }
}

const server = http.createServer((req, res) =&gt; {
  let status = 200;
  let body = { service: 'labflow-api' };
  if (req.url === '/healthz') {
    body = { ok: true };
  } else if (req.url === '/readyz') {
    const ready = Boolean(process.env.DATABASE_URL) &amp;&amp; jwtBytes() &gt; 0;
    status = ready ? 200 : 503;
    body = { ready };
  } else if (req.url === '/') {
    body = { service: 'labflow-api', databaseUrlSet: Boolean(process.env.DATABASE_URL), jwtSecretBytes: jwtBytes() };
  } else {
    status = 404;
    body = { error: 'not found' };
  }
  console.log(JSON.stringify({ time: new Date().toISOString(), method: req.method, path: req.url, status }));
  res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
});

server.listen(PORT, () =&gt; console.log(JSON.stringify({ msg: 'listening', port: PORT })));
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY server.cjs .
EXPOSE 3000
CMD ["node", "server.cjs"]</code></pre>
<p>Ứng dụng này không in giá trị bí mật; nó chỉ cho biết đã có hay chưa. Dockerfile cố ý tối giản cho lab (chạy bằng người dùng mặc định của ảnh); ở dự án thật hãy chạy bằng người dùng không phải root và kiểm quyền đọc tệp được gắn.</p>
<p>Bước 0 (miễn phí): xem cú pháp thật trên máy bạn.</p>
<pre><code class="language-bash">az aks create --help
az identity federated-credential create --help
az keyvault purge --help</code></pre>
<p>Bước 1: tạo resource group, build ảnh bằng ACR Tasks (không cần Docker cục bộ, như bài 5.1), rồi tạo cụm có đủ: OIDC issuer, workload identity, add-on Key Vault CSI có rotation, app routing, và quyền kéo ảnh từ ACR của bạn. Thay các giá trị trong <code>&lt;…&gt;</code>; chọn cỡ máy nhỏ còn hàng ở vùng của bạn (<a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">bài 4.1</a>). Cụm lab này bỏ phần tích hợp Entra ID của bài 5.2 để tập trung vào chủ đề; bạn có thể cộng thêm các cờ đó. <code>&lt;your-acr-name&gt;</code> là tên mới, duy nhất toàn cầu, chỉ gồm chữ thường và số. Nếu <code>az acr build</code> bị từ chối vì tài khoản dùng tín dụng miễn phí (đã nói ở bài 5.1), dựng bằng Docker trên máy bạn: <code>az acr login --name $ACR</code>, rồi <code>docker build --platform linux/amd64 -t $ACR.azurecr.io/labflow/api:1.0.0 ./app</code>, rồi <code>docker push $ACR.azurecr.io/labflow/api:1.0.0</code>.</p>
<pre><code class="language-bash">RG=rg-labflow-deploy
LOC="&lt;your-region&gt;"
ACR="&lt;your-acr-name&gt;"

az group create --name $RG --location $LOC --tags owner=me env=lab cost=learning

az acr create --resource-group $RG --name $ACR --sku Basic
az acr build --registry $ACR --image labflow/api:1.0.0 ./app

az aks create --resource-group $RG --name aks-labflow &#92;
  --tier free --node-count 2 --node-vm-size "&lt;small-vm-size&gt;" &#92;
  --enable-oidc-issuer --enable-workload-identity &#92;
  --enable-addons azure-keyvault-secrets-provider --enable-secret-rotation &#92;
  --enable-app-routing --attach-acr $ACR --generate-ssh-keys

az aks get-credentials --resource-group $RG --name aks-labflow
kubectl get nodes
kubectl get pods -n kube-system -l 'app in (secrets-store-csi-driver,secrets-store-provider-azure)'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az acr build</code> in log build và kết thúc thành công; <code>az aks create</code> chạy vài phút rồi in JSON mô tả cụm; <code>kubectl get nodes</code> liệt kê hai node <code>Ready</code>; lệnh cuối liệt kê Pod của hai DaemonSet CSI (tên có tiền tố <code>aks-</code>), mỗi node một Pod mỗi loại, trạng thái <code>Running</code>. <strong>Đạt khi:</strong> cả ba thấy đúng như vậy.</p></div>
<p>Bước 2: tạo Key Vault ở chế độ RBAC, tự cấp cho mình quyền ghi bí mật rồi đặt hai bí mật. Giá trị mật khẩu CSDL ở đây là giả; tên miền <code>.invalid</code> được dành riêng để không bao giờ phân giải. Cách <code>--value</code> trên dòng lệnh để lại giá trị trong lịch sử shell, nên lab chỉ dùng giá trị giả; ở công việc thật hãy nhập bí mật qua tệp hoặc công cụ quản lý bí mật.</p>
<pre><code class="language-bash">KV="&lt;globally-unique-vault-name&gt;"

az keyvault create --resource-group $RG --name $KV --enable-rbac-authorization true
KV_ID=$(az keyvault show --resource-group $RG --name $KV --query id -o tsv)

ME=$(az ad signed-in-user show --query id -o tsv)
az role assignment create --assignee-object-id $ME --assignee-principal-type User &#92;
  --role "Key Vault Secrets Officer" --scope $KV_ID

az keyvault secret set --vault-name $KV --name database-url &#92;
  --value "postgres://labflow:not-a-real-password@db.example.invalid:5432/labflow"
az keyvault secret set --vault-name $KV --name jwt-secret --value "$(openssl rand -hex 32)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> hai lệnh <code>secret set</code> in JSON có trường <code>id</code> của bí mật. Nếu bị từ chối quyền ngay sau khi gán role, đợi vài phút rồi chạy lại (role assignment có thể mất tới 10 phút theo tài liệu). <strong>Đạt khi:</strong> <code>az keyvault secret list --vault-name $KV -o table</code> liệt kê <code>database-url</code> và <code>jwt-secret</code>.</p></div>
<p>Bước 3: tạo managed identity, federated credential (subject phải đúng <code>system:serviceaccount:labflow:labflow-api</code>) và cho identity quyền đọc bí mật. Dòng <code>echo</code> cuối in ba giá trị bạn sẽ điền vào <code>labflow-identity.yaml</code> (<code>&lt;managed-identity-client-id&gt;</code>, <code>&lt;tenant-id&gt;</code>, <code>&lt;key-vault-name&gt;</code>).</p>
<pre><code class="language-bash">az identity create --resource-group $RG --name id-labflow-api --location $LOC

CLIENT_ID=$(az identity show -g $RG -n id-labflow-api --query clientId -o tsv)
PRINCIPAL_ID=$(az identity show -g $RG -n id-labflow-api --query principalId -o tsv)
TENANT_ID=$(az account show --query tenantId -o tsv)
ISSUER=$(az aks show -g $RG -n aks-labflow --query oidcIssuerProfile.issuerUrl -o tsv)

az identity federated-credential create --name fic-labflow-api &#92;
  --identity-name id-labflow-api --resource-group $RG &#92;
  --issuer "$ISSUER" &#92;
  --subject system:serviceaccount:labflow:labflow-api &#92;
  --audiences api://AzureADTokenExchange

az role assignment create --assignee-object-id $PRINCIPAL_ID &#92;
  --assignee-principal-type ServicePrincipal &#92;
  --role "Key Vault Secrets User" --scope $KV_ID

echo $CLIENT_ID $TENANT_ID $KV</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>federated-credential create</code> in JSON có <code>issuer</code> trùng địa chỉ OIDC của cụm và <code>subject</code> bạn đã nhập; <code>role assignment create</code> in role <code>Key Vault Secrets User</code> với <code>scope</code> là vault của bạn. <strong>Đạt khi:</strong> <code>az identity federated-credential list --identity-name id-labflow-api -g $RG -o table</code> hiện đúng một dòng.</p></div>
<p>Bước 4: sửa ba chỗ <code>&lt;…&gt;</code> trong <code>labflow-identity.yaml</code> và chỗ <code>&lt;acr-name&gt;</code> trong <code>labflow-api.yaml</code>, rồi deploy.</p>
<pre><code class="language-bash">kubectl create namespace labflow

kubectl apply -f labflow-identity.yaml
kubectl apply -f labflow-api.yaml
kubectl -n labflow get pods --watch</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Kubernetes/Azure) — trên máy bạn, cần thấy:</strong> hai Pod <code>labflow-api-…</code> đi qua <code>ContainerCreating</code> (gắn volume) rồi tới <code>Running</code> với cột READY <code>1/1</code>. Nếu chúng kẹt ở <code>ContainerCreating</code> quá vài phút, sang bước 5 và đọc <code>Events</code>; nguyên nhân thường gặp là role chưa kịp có hiệu lực, hoặc subject/clientID/tenantId/tên vault gõ sai. <strong>Đạt khi:</strong> hai Pod <code>1/1 Running</code>.</p></div>
<p>Bước 5: kiểm từng nấc của chuỗi. Lưu ý lệnh <code>get secret</code> chỉ liệt kê, <strong>không</strong> thêm <code>-o yaml</code> (sẽ in giá trị mã hoá base64, không phải bảo mật).</p>
<pre><code class="language-bash">kubectl -n labflow get pods
kubectl -n labflow describe pod -l app=labflow-api
kubectl -n labflow exec deploy/labflow-api -- ls /mnt/secrets
kubectl -n labflow get secret labflow-secrets
kubectl -n labflow get endpoints labflow-api
kubectl -n labflow logs deploy/labflow-api --tail=20</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> <code>describe</code> không có sự kiện <code>FailedMount</code>; lệnh <code>exec … ls /mnt/secrets</code> liệt kê <code>database-url</code> và <code>jwt-secret</code>; Secret <code>labflow-secrets</code> tồn tại (chỉ vì đã có Pod gắn volume); <code>endpoints</code> liệt kê địa chỉ của hai Pod; log là các dòng JSON, trong đó có các dòng của <code>/healthz</code> và <code>/readyz</code> từ kubelet. Giá trị bí mật không xuất hiện trong log. <strong>Đạt khi:</strong> đủ năm điều trên.</p></div>
<p>Bước 6: mở cửa ingress. Cột <code>ADDRESS</code> của Ingress có thể trống vài chục giây rồi mới hiện địa chỉ IP. Lưu ý: ở bước này ta gọi bằng HTTP và IP chỉ để thử; dịch vụ thật phải có tên miền và TLS (xem mục Ingress).</p>
<pre><code class="language-bash">kubectl apply -f labflow-ingress.yaml
kubectl -n labflow get ingress labflow --watch

curl -i http://&lt;ingress-address&gt;/
curl -i http://&lt;ingress-address&gt;/readyz</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> Ingress <code>labflow</code> có <code>CLASS</code> là <code>webapprouting.kubernetes.azure.com</code> và một địa chỉ IP; <code>curl /</code> trả <code>200</code> với JSON dạng <code>{"service":"labflow-api","databaseUrlSet":true,"jwtSecretBytes":…}</code>; <code>/readyz</code> trả <code>200</code>. <strong>Đạt khi:</strong> bạn gọi được LabFlow từ trình duyệt hoặc <code>curl</code> bằng địa chỉ IP đó.</p></div>
<p>Bước 7: <strong>phá thử có chủ đích</strong> để nhận mặt triệu chứng. Trong <code>edit</code>, đổi một <code>objectName</code> (ví dụ <code>jwt-secret</code> thành <code>jwt-secret-sai</code>), lưu lại, xoá Pod cho nó tạo lại, rồi đọc sự kiện. Sau khi xong, sửa lại đúng và xoá Pod một lần nữa.</p>
<pre><code class="language-bash">kubectl -n labflow edit secretproviderclass labflow-kv
kubectl -n labflow delete pod -l app=labflow-api
kubectl -n labflow get pods
kubectl -n labflow describe pod -l app=labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> Pod mới đứng ở <code>ContainerCreating</code> (thường), <code>describe</code> hiện sự kiện <code>FailedMount</code> kèm lời nhắn không lấy được bí mật. Vì ta xoá cả hai Pod nên tạm thời không có Pod nào Ready. Trang tài liệu của add-on không mô tả triệu chứng này, nên chữ chính xác của thông báo có thể khác; điều cần nhận ra là "kẹt trước khi container chạy, và <code>logs</code> trống". <strong>Đạt khi:</strong> bạn chỉ ra được dòng <code>Events</code> nói về việc gắn volume và sửa lại để Pod về <code>Running</code>.</p></div>
<p>Bước 8 (quan trọng nhất): <strong>dọn</strong>. Xoá resource group là xoá cụm, <code>MC_</code>, identity và Key Vault. Key Vault bị xoá vẫn nằm ở trạng thái "đã xoá, có thể khôi phục" (soft delete) và giữ tên của bạn; nếu muốn dùng lại tên ngay hoặc dọn sạch thì purge.</p>
<pre><code class="language-bash">az group delete --name $RG --yes

az keyvault list-deleted -o table
az keyvault purge --name $KV --location $LOC</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> <code>az group delete</code> chạy vài phút tới khi xoá xong (cố ý không dùng <code>--no-wait</code>: <code>purge</code> chỉ chạy được khi vault đã thật sự bị xoá); sau đó <code>az group exists --name $RG</code> in <code>false</code>. <code>az keyvault list-deleted</code> hiện vault của bạn; <code>az keyvault purge</code> xoá hẳn nó. Nếu tổ chức của bạn bật purge protection thì purge bị từ chối và vault phải chờ hết thời gian lưu giữ. <strong>Đạt khi:</strong> không còn resource group lab và bạn đã xem thử trang Cost Management để chắc không còn tài nguyên chạy.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu</strong> bạn gán role Key Vault ở phạm vi cả subscription cho tiện? Mọi Pod dùng identity đó đọc được bí mật của mọi vault trong subscription; tên role không đổi nhưng phạm vi quyết định tầm với. Gán đúng một vault.</li>
<li><strong>Nếu</strong> hai dịch vụ dùng chung một ServiceAccount và một identity? Cả hai thấy cùng bộ bí mật. Tách mỗi dịch vụ một ServiceAccount, một identity, một federated credential (tài liệu giới hạn số federated credential trên mỗi identity, nên đừng gom mọi thứ vào một identity).</li>
<li><strong>Nếu</strong> bạn quên <code>--enable-secret-rotation</code>? Rotation mặc định tắt: đổi bí mật trong vault mà tệp trong Pod không đổi, và bạn tưởng hệ thống hỏng.</li>
<li><strong>Nếu</strong> bạn tắt add-on khi còn SecretProviderClass? Tài liệu nói tắt sẽ báo lỗi chừng nào còn SecretProviderClass, và Pod khởi động lại khi driver không còn thì không chạy được.</li>
<li><strong>Nếu</strong> readiness probe trỏ tới đường dẫn không tồn tại (404)? 404 nằm ngoài khoảng 200–399 nên probe trượt; Pod không bao giờ Ready, Service không có endpoint, ingress không có backend nào để chuyển tới. Triệu chứng nhìn như "ingress hỏng" nhưng gốc là probe.</li>
<li><strong>Nếu</strong> bạn quên <code>az group delete</code>? Hai node là máy ảo chạy liên tục nên tiền vẫn chảy (tình huống giả định; vì vậy ngân sách ở bài 1.4 và lệnh dọn là bắt buộc).</li>
</ul>

<h3>Góc kẻ xấu: ai mượn được ServiceAccount thì mượn được thẻ (tình huống giả định)</h3>
<p>Workload identity bỏ được mật khẩu khỏi manifest, nhưng không biến quyền thành vô hình: <em>bất kỳ ai tạo được Pod dùng ServiceAccount <code>labflow-api</code> trong namespace <code>labflow</code> đều đổi được thẻ</em>, vì subject chỉ nói "namespace + tên ServiceAccount", không nói "Pod nào". Giả sử một thành viên có quyền tạo Pod trong namespace đó (hoặc một Pod bị chiếm quyền) khai <code>serviceAccountName: labflow-api</code>; thế là họ đọc được các bí mật. Cách phòng: giới hạn ai được tạo Pod ở namespace nhạy cảm bằng Kubernetes RBAC, dùng namespace riêng cho từng dịch vụ có bí mật, và gán role Azure tối thiểu. Về bản chất, đây cùng họ với bài học về <em>khoá ký token</em>: theo bài đăng của MSRC tháng 07/2023 về <strong>Storm-0558</strong>, kẻ tấn công dùng một khoá ký token đã bị lấy để giả danh người dùng. Workload identity giúp bằng cách giữ token ngắn hạn và không để chìa khoá dài hạn nằm trong cụm của bạn; nhưng niềm tin của cả chuỗi dồn vào chỗ "ai phát hành token và ai được dùng danh tính", nên việc giữ chặt hai cửa đó là việc của bạn. Một điều nữa: Secret của Kubernetes chỉ được mã hoá base64 khi hiển thị, ai có quyền <code>get secret</code> đều đọc được giá trị; đây là lý do lab không bao giờ dùng <code>-o yaml</code>, và là chủ đề của bài Secret trong khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (đang soạn).</p>

<h3>Với cuongthai.com: một VPS + Compose + script thì việc này đang làm thế nào, và khi nào mới đáng dùng AKS + Key Vault</h3>
<p>Ở cuongthai.com, bí mật nằm trong tệp <code>.env</code> trên VPS; ảnh được build ở máy nhà rồi VPS kéo về và tráo container bằng script. Cách đó đủ cho một VPS, một người vận hành. Nhưng nó dựa vào kỷ luật của con người, và sự cố ngày 10/10/2026 của chính bạn cho thấy giá của kỷ luật: chạy test ở máy cá nhân với khoá R2 thật, để lại rác trên bucket production (dọn tay 98 tệp) và một lượt chạy tự động gửi email thật ra ngoài. Chìa khoá thật nằm ở máy mà không nên có nó. Với Key Vault + workload identity, máy cá nhân của bạn mặc định <em>không</em> có chìa khoá production; chỉ Pod đúng ServiceAccount ở đúng namespace mới đổi được thẻ, và nếu bật log chẩn đoán cho vault thì mỗi lần đọc bí mật để lại dấu vết kiểm toán (bài 6.4 và 7.1 sẽ dạy). Đổi lại, bạn gánh một cụm, một add-on, vài tài nguyên danh tính và cách debug <code>FailedMount</code>. Smoke-test của bạn (gọi vài route GET, 404 là hỏng, sau sự cố 02/07/2026) làm một việc khác với probe: probe nhìn từ <em>trong</em> cụm, trả lời "Pod này có nên nhận request không"; smoke-test nhìn từ <em>ngoài</em> vào sau khi deploy, trả lời "đường dẫn thật có chạy không". Một cụm AKS tốt có cả hai. Còn nếu cuongthai.com vẫn là một VPS với một người vận hành thì <code>.env</code> với quyền tệp chặt và kỷ luật không đem khoá production về máy cá nhân vẫn đủ; chỉ cần danh tính + kho bí mật khi có nhiều dịch vụ, nhiều người, hoặc khách hàng đòi truy vết ai đọc bí mật nào.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mỗi dịch vụ một namespace, một ServiceAccount, một user-assigned managed identity, một federated credential; role Azure gán ở phạm vi đúng một Key Vault, cấp cho identity chứ không cho người.</li>
<li>Manifest nằm trong repo cùng mã; giá trị theo môi trường (clientID, tên vault, tenant) được điền bằng Helm/Kustomize hoặc pipeline, không gõ tay. Bí mật thật chỉ nằm trong Key Vault, quản lý bởi nhóm có quyền Officer.</li>
<li>Ingress/Gateway do nhóm nền tảng dựng; ứng dụng chỉ khai tài nguyên định tuyến. Lựa chọn controller tuân theo hướng của kiến trúc sư (nhớ cảnh báo NGINX ở trên).</li>
<li>Mọi probe do nhóm phát triển viết; code review kiểm "liveness nông, readiness sâu hơn". Log đi về Log Analytics, cảnh báo đặt trên đó (bài 7.3).</li>
<li>Pipeline deploy dùng service connection kiểu workload identity federation (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>) để chạy <code>kubectl apply</code>/Helm, không giữ mật khẩu. Hạ tầng cụm được khai bằng Bicep/Terraform (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-12-1-ha-tang">12.1</a>).</li>
<li>Manifest mẫu của bài cố ý bỏ <code>resources.requests/limits</code> và <code>securityContext</code> (<code>runAsNonRoot: true</code>, bỏ quyền thừa) cho gọn. Dự án thật bắt buộc có cả hai: không có requests/limits thì scheduler xếp Pod bừa và một Pod rò bộ nhớ có thể kéo sập cả node; không có <code>runAsNonRoot</code> thì container chạy root, kẻ khai thác lỗi ứng dụng có sẵn quyền cao. Review code và phỏng vấn gần như luôn hỏi hai thứ này; phần chi tiết ở khoá <a href="/courses/kubernetes">Kubernetes</a> và <a href="/courses/cloud-container-security">bảo mật container</a>.</li>
<li>Intern thường nhận quyền đọc: <code>Reader</code> ở resource group, quyền lấy kubeconfig và quyền đọc trong namespace. Việc đầu tiên: <code>describe</code> và <code>logs</code> để chỉ ra một Pod chưa Ready vì sao, rồi ghi vào work item.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Làm sao để Pod trên AKS đọc được bí mật từ Key Vault mà không lưu mật khẩu trong manifest?</strong></p>
<p><em>Trả lời mẫu:</em> Dùng workload identity: tạo user-assigned managed identity, tạo federated credential tin cậy ServiceAccount của Pod (issuer là OIDC issuer của cụm, subject là <code>system:serviceaccount:ns:tên</code>), gán role Key Vault Secrets User cho identity. Rồi gắn bí mật qua Secrets Store CSI driver hoặc gọi Key Vault bằng SDK. <em>Đào sâu:</em> "Vì sao không dùng Secret của Kubernetes?" — vì Secret chỉ là base64, ai có quyền đọc thì đọc được, và giá trị phải được đặt vào đâu đó bằng tay hoặc pipeline. <em>Lỗi hay gặp:</em> nói "dùng service principal với client secret", tức vẫn có mật khẩu dài hạn phải xoay.</p>
<p><strong>2. (Fresher) Workload identity khác managed identity gắn vào node ở chỗ nào?</strong></p>
<p><em>Trả lời mẫu:</em> Identity gắn vào node/VMSS thì mọi Pod trên node dùng chung; workload identity cho từng ServiceAccount một danh tính riêng nên quyền chia nhỏ theo dịch vụ. <em>Đào sâu:</em> "Subject đóng vai trò gì?" — là điều kiện khớp chính xác để Entra chịu đổi token. <em>Lỗi hay gặp:</em> quên rằng subject phụ thuộc namespace.</p>
<p><strong>3. (1–2 năm) Pod đứng ở ContainerCreating, <code>kubectl logs</code> trống. Bạn debug thế nào?</strong></p>
<p><em>Trả lời mẫu:</em> Container chưa chạy nên không có log; tôi đọc <code>kubectl describe pod</code> phần Events. Nếu là <code>FailedMount</code> với volume CSI, kiểm theo thứ tự: tên SecretProviderClass, clientID/tenantId/tên vault, federated credential subject khớp ServiceAccount/namespace, role Key Vault Secrets User và thời gian lan truyền. <em>Đào sâu:</em> "Nếu mọi thứ khớp mà vẫn lỗi?" — xem log Pod của driver ở <code>kube-system</code>. <em>Lỗi hay gặp:</em> khởi động lại cụm hoặc tạo lại Pod liên tục thay vì đọc Events.</p>
<p><strong>4. (3+ năm) Thiết kế liveness và readiness cho API có CSDL; và bạn chọn ingress cho cụm mới ở cuối 2026 thế nào?</strong></p>
<p><em>Trả lời mẫu:</em> Liveness nông (tiến trình xoay được), readiness kiểm các phụ thuộc cần thiết và đã có bí mật; startup probe cho ứng dụng khởi động chậm. Với ingress, NGINX của Kubernetes đã hết bảo trì dự án từ 03/2026 và add-on NGINX của AKS có mốc hỗ trợ bản vá đến 11/2026 theo trang tài liệu, nên cụm mới tôi hướng tới Gateway API (application routing Gateway API hoặc Application Gateway for Containers), và kiểm lại trang hỗ trợ trước khi chốt. <em>Đào sâu:</em> "Vì sao liveness kiểm CSDL là nguy hiểm?" — khởi động lại hàng loạt Pod khoẻ. <em>Lỗi hay gặp:</em> chỉ tên một giải pháp mà không kể tình trạng hỗ trợ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm bước 1–6 của lab (cần tài khoản Azure đã có ngân sách ở bài 1.4). Ghi lại bốn giá trị bạn điền vào <code>labflow-identity.yaml</code>.</li>
<li>Giải thích bằng lời: nếu đổi <code>serviceAccountName</code> trong <code>labflow-api.yaml</code> thành <code>default</code>, federated credential sẽ từ chối vì trường nào? (đối chiếu với subject bạn đã tạo ở bước 3).</li>
<li>Làm bước 7 (phá thử bằng tên bí mật sai) và chép dòng <code>FailedMount</code> trong <code>describe</code> vào work item của bạn, kèm lệnh đã dùng và nguyên nhân gốc.</li>
<li>Làm bước 8 để dọn.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn gọi được LabFlow qua địa chỉ ingress, chỉ ra được vì sao <code>kubectl logs</code> trống mà <code>describe</code> có lỗi ở bước 7, và <code>az group exists</code> in <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Workload identity (danh tính cho khối lượng công việc)</span><span class="v">Cho Pod mượn danh tính managed identity thông qua ServiceAccount, không có mật khẩu dài hạn</span></div>
<div class="kv"><span class="k">OIDC issuer (bên phát hành token theo chuẩn OIDC)</span><span class="v">Địa chỉ công khai của cụm để Entra ID kiểm chữ ký token</span></div>
<div class="kv"><span class="k">Federated credential (thông tin xác thực liên kết)</span><span class="v">Dòng ghi trên managed identity: issuer, subject, audience nào được đổi thẻ</span></div>
<div class="kv"><span class="k">Subject (chủ thể)</span><span class="v">Dạng <code>system:serviceaccount:namespace:tên</code>; phải khớp chính xác</span></div>
<div class="kv"><span class="k">Secrets Store CSI driver (bộ gắn bí mật)</span><span class="v">Gắn bí mật từ Key Vault vào Pod như tệp, có thể đồng bộ sang Secret</span></div>
<div class="kv"><span class="k">SecretProviderClass (đơn đặt hàng bí mật)</span><span class="v">Khai provider, identity và danh sách bí mật cần lấy</span></div>
<div class="kv"><span class="k">Ingress / ingress controller (cửa vào / bộ điều khiển cửa vào)</span><span class="v">Tờ khai luật định tuyến và chương trình thực hiện luật đó</span></div>
<div class="kv"><span class="k">Probe (phép thăm dò)</span><span class="v">Liveness khởi động lại, readiness gỡ khỏi Service, startup chờ khởi động</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Pod lấy bí mật bằng danh tính: ServiceAccount + federated credential + role chỉ đọc trên một Key Vault, không có mật khẩu dài hạn.</li>
<li>Subject phải khớp chính xác namespace và tên ServiceAccount; sai một chữ là Pod không có thẻ.</li>
<li>CSI driver gắn bí mật thành tệp trước khi container chạy; lỗi gắn hiện ở <code>describe</code>, không ở <code>logs</code>.</li>
<li>Xoay bí mật cập nhật tệp, không cập nhật biến môi trường; ứng dụng phải đọc lại tệp hoặc được khởi động lại.</li>
<li>Ingress cần controller; NGINX của add-on có mốc hỗ trợ đã qua (11/2026), cụm thật phải hướng tới Gateway API.</li>
<li>Liveness nông, readiness sâu hơn; và luôn dọn lab bằng <code>az group delete</code>.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AKS: Workload identity overview</span><span class="lc-sub">Trang chính thức về cơ chế, annotation, nhãn Pod và giới hạn; đọc khi cần đối chiếu từng chi tiết.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">AKS: Azure Key Vault provider cho Secrets Store CSI driver</span><span class="lc-sub">Cách bật add-on, rotation, SecretProviderClass và đồng bộ sang Secret.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/app-routing" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">AKS: Application routing add-on</span><span class="lc-sub">Đọc cảnh báo đầu trang về NGINX và hướng Gateway API trước khi chọn ingress.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MSRC: Storm-0558 (07/2023)</span><span class="lc-sub">Bài chính thức của Microsoft về sự cố liên quan khoá ký token, để hiểu vì sao giữ chặt "ai phát hành token" là quan trọng.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — 🧪 Lab 5: check LabFlow's ACR + AKS plan + 🛠 Project milestone 5|||5.4 — 🧪 Lab 5: kiểm kế hoạch ACR + AKS của LabFlow + 🛠 Mốc dự án 5",
      slug: "azd-5-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 5: viết năm hàm kiểm kế hoạch container của LabFlow (tên ảnh, quyền trên registry, nâng cấp và quota của cụm, chuỗi workload identity và probe), kiểm trạng thái thật trên tài khoản của bạn, rồi nộp Mốc dự án 5 là thẻ registry, ai được làm gì và workload chạy ra sao của đề tài.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Lab and Project Milestone 5</span>
<h2>Lab 5: let a machine read LabFlow's ACR + AKS plan and catch the mistakes before the cluster runs</h2>
<p class="lead">This lab bundles the three lessons of chapter 5 (the ACR image registry, the AKS cluster, deploying to AKS with workload identity) into something that feels like a first week at work: you receive a draft of "how LabFlow runs on Azure's container services" and write five checking functions so a machine points out floating image names, permissions that are too wide or missing, an upgrade plan that bites itself, and a Pod identity chain that is broken. Part A runs on your machine, no account needed. Part B builds a small registry on your own account, deliberately sets three things wrong, and lets the checker read the real state. Finally you hand in Project Milestone 5: a card saying "registry, who may do what, how the workload runs" for your topic.</p>

<h3>Minimum route — follow this order, do not read everything first</h3>
<p>The lesson has nine large files, but the most valuable part is the <em>five <code>[SỬA]</code> functions</em> in <code>aks.mjs</code>. Take this short path; wherever you stop, you have learned something worth learning:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy 2 files</span><span class="lz-d"><code>aks.mjs</code> (the starter code) and <code>check-aks.mjs</code>. You need the <code>plan/</code> folder only when you run <code>report-plan.mjs</code> later.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Part A</span><span class="lz-d">Run <code>node check-aks.mjs ./aks.mjs</code> and fix function after function until it is green 60/60. This is the core of the lab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Part B, Milestone 5, Part C</span><span class="lz-d">Only after Part A is green: copy the remaining files, check real resources, submit the Milestone 5 card, then let the pipeline check again.</span></div>
</div>
<p>In the section "Files of the lab", a file marked <strong>[copy only, no need to read]</strong> should simply be copied verbatim and run; do not stop to read every line. A file marked <strong>[read closely]</strong> is where you learn.</p>

<h3>Context and the brief</h3>
<p>A hypothetical situation. You are a DevOps intern in the LabFlow team (lab room booking, equipment loans, sensor readings). After three weeks of container experiments the team has a <code>plan/</code> folder: the registry and the list of "who may do what with it" (<code>registry.json</code>), a description of the cluster (<code>cluster.json</code>), a Kubernetes Deployment and ServiceAccount (two YAML files), and the identity information (<code>federation.json</code>). Your lead messages you: "On Friday I sign off a trial run on the client's cluster. I do not dare sign this draft. Please write me a checker: a machine that reads the draft and says where an image is of unknown version, where a permission is wrong, where the upgrade plan cannot work. I review it this afternoon."</p>
<p>Everyday picture: before a building opens, the manager walks through with a list. "The warehouse is labelled 'newest goods', not a batch number; who will know later which batch was delivered?" "The guard only needs to open the receiving door but the badge also opens the safe." "The lift upgrade goes floor by floor but the plan says jump three floors." "The temporary staff badge is issued for room 'labflow' but the authorisation letter says room 'labflow-prod'." Writing the checker means playing the person with that list, but letting a machine do the walking.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write five checking functions</span><span class="lz-d">The file <code>aks.mjs</code>: image names, registry permissions, cluster upgrade and quota, whether the cluster matches the manifest, the Pod's identity chain and probes.</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Check the real thing</span><span class="lz-d">Build a Basic registry, an identity and an image on your own account; deliberately set three things wrong; export JSON; let <code>audit-live.mjs</code> catch them.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 5</span><span class="lz-t">The <code>moc5.yml</code> card</span><span class="lz-d">Registry, images, registry users, the workload and the reason to choose (or not choose) AKS for your topic, checked by <code>check-moc5.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">The pipeline checks again</span><span class="lz-d">Push to a repo, let Azure Pipelines rerun the checkers, then delete the whole resource group.</span></div>
</div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-5-lab-7">Cloud AWS — 7.5 Lab chapter 7 + interview questions</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">7.4 Choosing: EC2 vs ECS vs EKS vs App Runner</a>: you have already turned a container chapter (the ECR image registry, running containers) into a lab and faced the question "where does it run". Today you do the same job with Azure's pieces, so this lesson does not reteach what a registry or a container is; it only makes you apply the rules <em>specific to Azure</em> from the previous three lessons.</p></div>

<h3>What you bring from the previous three lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used by</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1 ACR</a></td><td>A registry name is 5–50 lowercase letters or digits and globally unique. A tag moves; a digest does not. Three data roles: AcrPull (pull), AcrPush (push and pull), AcrDelete (delete). A role assigned at a parent scope (resource group, subscription) is inherited down to the registry. The registry admin account is a long-lived password: keep it off.</td><td><code>imageProblems</code>, <code>registryProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2 AKS</a></td><td>The control plane is run by Azure; you run the node pools (groups of machines that host Pods). A non-LTS cluster may not skip minor versions when upgrading; the control plane must be newer than or equal to every node pool. Surge is the number of extra nodes created during an upgrade, default 1, percentages round up, and it needs VM quota. The Free tier has no financially backed SLA.</td><td><code>surgeNodes</code>, <code>upgradePath</code>, <code>clusterProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">5.3 Deploy to AKS</a></td><td>Workload identity: the ServiceAccount carries the annotation <code>azure.workload.identity/client-id</code>, the Pod carries the label <code>azure.workload.identity/use: "true"</code>, and the federated credential matches the issuer, the subject <code>system:serviceaccount:&lt;namespace&gt;:&lt;name&gt;</code> and the audience <code>api://AzureADTokenExchange</code> <em>exactly</em>. Key Vault gets read-only permission. Probes: startup, liveness, readiness.</td><td><code>workloadProblems</code></td></tr>
</tbody>
</table>
<p>The whole chapter in one row per item (after the official AWS ↔ Azure service comparison on Microsoft Learn; "similar", not "identical"):</p>
<table>
<thead><tr><th>What you need</th><th>AWS (you know it)</th><th>Azure (chapter 5)</th><th>Difference worth remembering</th></tr></thead>
<tbody>
<tr><td>Container image registry</td><td>ECR</td><td>Azure Container Registry (ACR)</td><td>Pull/push rights are Azure roles assigned at a scope; the higher SKUs add features</td></tr>
<tr><td>Managed Kubernetes</td><td>EKS</td><td>AKS</td><td>A separate node resource group, Free/Standard/Premium tiers, Entra ID integration</td></tr>
<tr><td>Give a Pod a cloud identity</td><td>IRSA (IAM Roles for Service Accounts)</td><td>Workload identity on AKS</td><td>Matched by the three fields issuer/subject/audience of the federated credential</td></tr>
<tr><td>Secrets into a Pod</td><td>Secrets Manager + CSI driver</td><td>Key Vault + Secrets Store CSI driver</td><td>Key Vault uses RBAC; the read role (<em>Secrets User</em>) and the write role (<em>Secrets Officer</em>) are separate</td></tr>
<tr><td>Entrance from the internet</td><td>AWS load balancer/ingress</td><td>Ingress (application routing add-on, Application Gateway for Containers…)</td><td>Choosing the ingress kind is its own decision in lesson 5.3</td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully so you do not mix them up)</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Run for real on the authoring machine</span><span class="lz-v">Every <em>output</em> block in this lesson: the Node checkers (<code>check-aks.mjs</code>, <code>report-plan.mjs</code>, <code>audit-live.mjs</code>, <code>check-moc5.mjs</code>), Azure CLI 2.93.0 <code>az … --help</code>, <code>js-yaml</code>, <code>shellcheck</code>, <code>diff</code>. The authoring machine is not signed in to Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Simulated rules</span><span class="lz-v">The five functions you write are <em>lab rules</em> drawn from lessons 5.1–5.3, not real Azure: Azure does not forbid the tag "latest" by itself, and the VM-peak formula during an upgrade (total nodes + largest surge) is the lab's estimate under the assumption that one pool is upgraded at a time.</span></div>
  <div class="lz-layer"><span class="lz-k">Commands for you to type</span><span class="lz-v">Every <code>az …</code> command that touches an account (Part B). The lesson does not invent their results; after each block a "Not run in this lesson — on your machine you should see" note describes it in words.</span></div>
</div>
<div class="note-ct">The two folders <code>live.sample-truoc/</code> and <code>live.sample-sau/</code> are <em>hand-written</em> data in exactly the shape the <code>--query</code> expressions of Part B will produce; the program that reads them is real, but the data itself is not taken from any Azure account. Every name (<code>acrlabflow4821</code>, <code>SUB</code>, the issuer <code>demo.oic.example</code>) is fake.</div>

<h3>Requirements (numbered)</h3>
<ol>
<li><strong><code>imageProblems(ref, loginServer)</code></strong>: for an image name <code>&lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;@&lt;digest&gt;</code> return a list of codes: <code>BAD_REGISTRY_NAME</code> (the registry name has capitals, hyphens or is outside 5–50 characters), <code>NOT_IN_REGISTRY</code> (the image is in another registry, for example <code>ghcr.io</code>), <code>NO_TAG</code> (no tag written, implicitly <code>latest</code>) and <code>LATEST_TAG</code>. With a digest the image is immutable, so no tag code.</li>
<li><strong><code>registryProblems(reg)</code></strong>: report <code>ADMIN_USER_ENABLED</code>, <code>ANONYMOUS_PULL_ON</code>, and for each registry user: <code>MISSING_ACCESS</code> (a needed permission is absent) or <code>TOO_BROAD</code> (an extra permission is present). An assignment at a parent scope is inherited by the registry; an assignment at another registry does not count; resource IDs are compared case-insensitively.</li>
<li><strong><code>surgeNodes(maxSurge, nodes)</code> and <code>upgradePath(cluster)</code></strong>: the number of extra nodes during an upgrade (default 1, percentages round UP) and the list of minor-version steps to take (a normal cluster goes step by step, an LTS cluster jumps straight).</li>
<li><strong><code>clusterProblems(cluster, nodeSelector)</code></strong>: report <code>PROD_ON_FREE_TIER</code>, <code>UPGRADE_SKIPS_MINOR</code>, <code>POOL_AHEAD_OF_CONTROL_PLANE</code> (compare versions NUMBER by NUMBER), <code>SURGE_EXCEEDS_QUOTA</code> and <code>NODESELECTOR_NO_POOL</code>.</li>
<li><strong><code>workloadProblems(w)</code></strong>: report breaks in the identity chain (<code>WRONG_SERVICE_ACCOUNT</code>, <code>NO_CLIENT_ID_ANNOTATION</code>, <code>NO_WI_LABEL</code>, <code>SUBJECT_MISMATCH</code>, <code>ISSUER_MISMATCH</code>, <code>AUDIENCE_MISMATCH</code>), the Key Vault role (<code>KV_WRITE_ROLE</code>, <code>KV_CANNOT_READ</code>), secrets written straight into the manifest (<code>PLAIN_SECRET_ENV</code>) and probes (<code>NO_READINESS_PROBE</code>, <code>START_BUDGET_TOO_SMALL</code>).</li>
<li><strong>Read the report and fix the plan</strong>: run <code>report-plan.mjs</code>, rank the findings by priority (things that expose access or kill the cluster first, things that merely make it hard to read later), and fix the <code>plan/</code> folder into a clean <code>plan.fixed/</code>.</li>
</ol>

<h3>The files of the lab (copy them verbatim into your working folder)</h3>
<p>This lesson is self-contained: every checker file is right below. You need Node 22 or newer. Create a working folder (for example <code>lab5/</code>), go into it and run <code>npm init -y</code> then <code>npm install js-yaml@4</code> (two checkers read YAML and need this package). Those two commands create <code>package.json</code> and <code>package-lock.json</code>: <strong>commit both</strong> with your code, because the pipeline in Part C runs <code>npm ci</code>, which only runs when <code>package-lock.json</code> exists. The authoring machine used <code>js-yaml</code> 4.2.0. Create a subfolder <code>plan/</code> and copy the five input files:</p>
<p><strong>1. <code>plan/registry.json</code></strong> <strong>[read closely]</strong> — the registry, who uses it (<code>consumers</code>, with their need <code>need</code>), who has been assigned which role at which scope (<code>assignments</code>), and the list of images in use (fake data):</p>
<pre><code class="language-json">{
  "name": "acrlabflow4821",
  "loginServer": "acrlabflow4821.azurecr.io",
  "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821",
  "adminUserEnabled": true,
  "anonymousPullEnabled": false,
  "consumers": [
    { "id": "kubelet-aks", "need": "pull" },
    { "id": "ci-pipeline", "need": "push" },
    { "id": "don-dep", "need": "delete" },
    { "id": "webapp-mi", "need": "pull" },
    { "id": "nguoi-moi", "need": "pull" },
    { "id": "bao-cao-job", "need": "pull" }
  ],
  "assignments": [
    { "who": "kubelet-aks", "role": "AcrPull", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821" },
    { "who": "ci-pipeline", "role": "AcrPush", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow" },
    { "who": "don-dep", "role": "AcrDelete", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821" },
    { "who": "webapp-mi", "role": "AcrPush", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821" },
    { "who": "bao-cao-job", "role": "AcrPull", "scope": "/subscriptions/SUB/resourceGroups/rg-khac/providers/Microsoft.ContainerRegistry/registries/acrkhac" }
  ],
  "images": [
    "acrlabflow4821.azurecr.io/labflow/api:latest",
    "acrlabflow4821.azurecr.io/labflow/web",
    "acrlabflow4821.azurecr.io/labflow/web:2.3.0",
    "ghcr.io/example-org/labflow/worker:1.0.0",
    "ACRLabFlow4821.azurecr.io/labflow/db-migrate:1.2.0",
    "acrlabflow4821.azurecr.io/labflow/api@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
  ]
}</code></pre>
<p><strong>2. <code>plan/cluster.json</code></strong> <strong>[read closely]</strong> — the cluster (a draft), with the upgrade plan <code>plannedSteps</code> and the account's VM quota <code>quotaVms</code> (the number you have <em>already been granted</em> by Azure, not one you set yourself). Azure grants quota in <strong>vCPUs</strong> (per region and per VM family), not in VMs; the lab converts it: <code>quotaVms</code> = granted vCPUs ÷ vCPUs per node, rounded down:</p>
<pre><code class="language-json">{
  "name": "aks-labflow-prod",
  "env": "production",
  "tier": "free",
  "lts": false,
  "controlPlaneVersion": "1.33.4",
  "target": "1.35.0",
  "plannedSteps": ["1.35"],
  "quotaVms": 10,
  "pools": [
    { "name": "system", "mode": "System", "nodes": 3, "version": "1.33.4", "maxSurge": "1", "labels": {} },
    { "name": "apps", "mode": "User", "nodes": 6, "version": "1.34.0", "maxSurge": "33%", "labels": { "workload": "lab-flow" } }
  ]
}</code></pre>
<p><strong>3. <code>plan/labflow-api.yaml</code> and 4. <code>plan/labflow-identity.yaml</code></strong> <strong>[read closely]</strong> — the Deployment and the ServiceAccount the team wrote:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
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
      nodeSelector:
        workload: labflow
      containers:
        - name: api
          image: acrlabflow4821.azurecr.io/labflow/api:latest
          ports:
            - containerPort: 3000
          env:
            - name: DB_PASSWORD
              value: "doi-sau"
            - name: JWT_SECRET_FILE
              value: /mnt/secrets/jwt-secret
          livenessProbe:
            httpGet:
              path: /healthz
              port: 3000</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow</code></pre>
<p><strong>5. <code>plan/federation.json</code></strong> <strong>[read closely]</strong> — the Azure side of the identity chain: the cluster's issuer, the federated credential that was created, the Key Vault role that was assigned, and the number of seconds the app needs to start (measured on a dev machine):</p>
<pre><code class="language-json">{
  "oidcIssuer": "https://demo.oic.example/tenant-demo/cum-a",
  "kvRole": "Key Vault Secrets Officer",
  "appStartSeconds": 45,
  "credential": {
    "issuer": "https://demo.oic.example/tenant-demo/cum-a",
    "subject": "system:serviceaccount:labflow-prod:labflow-api",
    "audiences": ["https://vault.azure.net"]
  }
}</code></pre>
<p><strong>6. <code>check-aks.mjs</code></strong> <strong>[copy only; read test names only when red]</strong> — the test set, sixty questions about facts. Read each test <em>name</em> before fixing a function; every name is a specification:</p>
<pre><code class="language-javascript">// usage: node check-aks.mjs [file hàm]   (mặc định ./aks.mjs) — mỗi dòng là một câu hỏi về sự thật; đọc TÊN phép thử trước khi sửa hàm.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? './aks.mjs';
const m = await import(pathToFileURL(resolve(file)));
const LS = 'acrlabflow4821.azurecr.io';
const DG = 'sha256:' + '0123456789abcdef'.repeat(4);
const codes = (a) =&gt; a.map((x) =&gt; x.code ?? x);
let fail = 0, total = 0;
const test = (ten, thucTe, kyVong) =&gt; {
  total++;
  const a = JSON.stringify(thucTe), b = JSON.stringify(kyVong);
  if (a === b) console.log(&#96;  ok    &#36;{ten}&#96;);
  else { fail++; console.log(&#96;  SAI   &#36;{ten}&#92;n          mong &#36;{b}&#92;n          được &#36;{a}&#96;); }
};

console.log('imageProblems');
test('tag cố định, đúng registry: sạch', m.imageProblems(&#96;&#36;{LS}/labflow/api:1.4.2&#96;, LS), []);
test('tag latest', m.imageProblems(&#96;&#36;{LS}/labflow/api:latest&#96;, LS), ['LATEST_TAG']);
test('không ghi tag (ngầm là latest)', m.imageProblems(&#96;&#36;{LS}/labflow/web&#96;, LS), ['NO_TAG']);
test('digest thì bất biến, dù có kèm tag latest', m.imageProblems(&#96;&#36;{LS}/labflow/api:latest@&#36;{DG}&#96;, LS), []);
test('chỉ digest: sạch', m.imageProblems(&#96;&#36;{LS}/labflow/api@&#36;{DG}&#96;, LS), []);
test('ảnh từ registry khác (ghcr.io)', m.imageProblems('ghcr.io/example-org/labflow/worker:1.0.0', LS), ['NOT_IN_REGISTRY']);
test('một ACR khác của bạn', m.imageProblems('acrkhac.azurecr.io/labflow/api:1.0.0', LS), ['NOT_IN_REGISTRY']);
test('tên registry có chữ HOA', m.imageProblems('ACRLabFlow4821.azurecr.io/labflow/api:1.0.0', LS), ['BAD_REGISTRY_NAME']);
test('tên registry có gạch ngang', m.imageProblems('acr-labflow.azurecr.io/labflow/api:1.0.0', LS), ['BAD_REGISTRY_NAME']);
test('tên registry 4 ký tự (ngắn hơn 5)', m.imageProblems('acrl.azurecr.io/labflow/api:1.0.0', 'acrl.azurecr.io'), ['BAD_REGISTRY_NAME']);

console.log('registryProblems');
const R = '/subscriptions/S/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821';
const reg = (consumers, assignments, extra = {}) =&gt; ({ name: 'acrlabflow4821', scope: R, adminUserEnabled: false, anonymousPullEnabled: false, consumers, assignments, ...extra });
test('admin user bật', codes(m.registryProblems(reg([], [], { adminUserEnabled: true }))), ['ADMIN_USER_ENABLED']);
test('pull ẩn danh bật', codes(m.registryProblems(reg([], [], { anonymousPullEnabled: true }))), ['ANONYMOUS_PULL_ON']);
test('AcrPull cho người chỉ cần pull: sạch', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R }]))), []);
test('gán ở resource group cha thì kế thừa xuống registry', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: '/subscriptions/S/resourceGroups/rg-labflow' }]))), []);
test('gán ở subscription cha cũng kế thừa', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: '/subscriptions/S' }]))), []);
test('ID tài nguyên khác hoa/thường vẫn là cùng một nơi', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: '/subscriptions/S/resourceGroups/RG-LabFlow' }]))), []);
test('gán ở registry KHÁC thì không tính', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R.replace('acrlabflow4821', 'acrkhac') }]))), ['MISSING_ACCESS']);
test('tiền tố giống nhưng khác tên (acrlabflow48211)', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R + '1' }]))), ['MISSING_ACCESS']);
test('chưa được gán gì', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], []))), ['MISSING_ACCESS']);
test('cần push mà chỉ có AcrPull', codes(m.registryProblems(reg([{ id: 'a', need: 'push' }], [{ who: 'a', role: 'AcrPull', scope: R }]))), ['MISSING_ACCESS']);
test('cần push, AcrPush gồm cả pull: sạch', codes(m.registryProblems(reg([{ id: 'a', need: 'push' }], [{ who: 'a', role: 'AcrPush', scope: R }]))), []);
test('chỉ cần pull mà được AcrPush', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPush', scope: R }]))), ['TOO_BROAD']);
test('cần xoá, có AcrDelete: sạch', codes(m.registryProblems(reg([{ id: 'a', need: 'delete' }], [{ who: 'a', role: 'AcrDelete', scope: R }]))), []);
test('AcrPull + AcrDelete cho người chỉ cần pull', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R }, { who: 'a', role: 'AcrDelete', scope: R }]))), ['TOO_BROAD']);

console.log('surgeNodes và upgradePath');
test('không đặt maxSurge ⇒ mặc định 1', m.surgeNodes(undefined, 8), 1);
test('"1" nút', m.surgeNodes('1', 8), 1);
test('33% của 6 = 1,98 ⇒ làm tròn LÊN 2', m.surgeNodes('33%', 6), 2);
test('33% của 10 = 3,3 ⇒ 4', m.surgeNodes('33%', 10), 4);
test('50% của 3 = 1,5 ⇒ 2', m.surgeNodes('50%', 3), 2);
test('cụm thường: từng bước minor 1.33 → 1.35', m.upgradePath({ controlPlaneVersion: '1.33.4', target: '1.35.0', lts: false }), ['1.34', '1.35']);
test('cụm LTS được nhảy thẳng', m.upgradePath({ controlPlaneVersion: '1.33.4', target: '1.35.0', lts: true }), ['1.35']);
test('đích cùng minor ⇒ không có bước minor nào', m.upgradePath({ controlPlaneVersion: '1.33.4', target: '1.33.9', lts: false }), []);

console.log('clusterProblems');
const base = () =&gt; ({ name: 'c', env: 'production', tier: 'standard', lts: false, controlPlaneVersion: '1.33.4', target: '1.34.0', plannedSteps: ['1.34'], quotaVms: 20, pools: [{ name: 'system', nodes: 3, version: '1.33.4', maxSurge: '1', labels: {} }, { name: 'apps', nodes: 6, version: '1.33.4', maxSurge: '33%', labels: { workload: 'labflow' } }] });
test('cụm sạch', codes(m.clusterProblems(base(), { workload: 'labflow' })), []);
test('production ở bậc free', codes(m.clusterProblems({ ...base(), tier: 'free' })), ['PROD_ON_FREE_TIER']);
test('môi trường dev ở bậc free: được', codes(m.clusterProblems({ ...base(), tier: 'free', env: 'dev' })), []);
test('kế hoạch nâng nhảy cóc minor', codes(m.clusterProblems({ ...base(), target: '1.35.0', plannedSteps: ['1.35'] })), ['UPGRADE_SKIPS_MINOR']);
test('pool mới hơn control plane (1.34.0 &gt; 1.33.4)', codes(m.clusterProblems({ ...base(), pools: [{ name: 'p', nodes: 1, version: '1.34.0', labels: {} }] })), ['POOL_AHEAD_OF_CONTROL_PLANE']);
test('so SỐ chứ không so chuỗi: pool 1.10.0 mới hơn 1.9.2', codes(m.clusterProblems({ ...base(), controlPlaneVersion: '1.9.2', target: '1.9.5', plannedSteps: [], pools: [{ name: 'p', nodes: 1, version: '1.10.0', labels: {} }] })), ['POOL_AHEAD_OF_CONTROL_PLANE']);
test('pool cũ hơn control plane: được', codes(m.clusterProblems({ ...base(), pools: [{ name: 'p', nodes: 1, version: '1.32.9', labels: {} }] })), []);
test('đỉnh 9 + surge 2 = 11 vượt quota 10', codes(m.clusterProblems({ ...base(), quotaVms: 10 })), ['SURGE_EXCEEDS_QUOTA']);
test('đỉnh 11 đúng bằng quota 11: được', codes(m.clusterProblems({ ...base(), quotaVms: 11 })), []);
test('nodeSelector không khớp nhãn pool nào', codes(m.clusterProblems(base(), { workload: 'lab-flow' })), ['NODESELECTOR_NO_POOL']);

console.log('workloadProblems');
const sa = (an = { 'azure.workload.identity/client-id': 'CID' }) =&gt; ({ metadata: { name: 'labflow-api', namespace: 'labflow', annotations: an } });
const ctr = (x = {}) =&gt; ({ name: 'api', env: [{ name: 'JWT_SECRET_FILE', value: '/mnt/secrets/jwt-secret' }], startupProbe: { periodSeconds: 5, failureThreshold: 12 }, readinessProbe: {}, ...x });
const dep = (podLabels = { 'azure.workload.identity/use': 'true' }, spec = {}, c = ctr()) =&gt; ({ metadata: { name: 'labflow-api' }, spec: { template: { metadata: { labels: podLabels }, spec: { serviceAccountName: 'labflow-api', containers: [c], ...spec } } } });
const W = (o = {}) =&gt; ({ sa: sa(), deployment: dep(), oidcIssuer: 'https://oidc/a', kvRole: 'Key Vault Secrets User', appStartSeconds: 45, fic: { issuer: 'https://oidc/a', subject: 'system:serviceaccount:labflow:labflow-api', audiences: ['api://AzureADTokenExchange'] }, ...o });
test('khối lượng sạch', codes(m.workloadProblems(W())), []);
test('Pod dùng ServiceAccount default', codes(m.workloadProblems(W({ deployment: dep(undefined, { serviceAccountName: undefined }) }))), ['WRONG_SERVICE_ACCOUNT']);
test('ServiceAccount thiếu annotation client-id', codes(m.workloadProblems(W({ sa: sa({}) }))), ['NO_CLIENT_ID_ANNOTATION']);
test('Pod thiếu nhãn azure.workload.identity/use', codes(m.workloadProblems(W({ deployment: dep({}) }))), ['NO_WI_LABEL']);
test('nhãn use phải là chuỗi "true"', codes(m.workloadProblems(W({ deployment: dep({ 'azure.workload.identity/use': 'false' }) }))), ['NO_WI_LABEL']);
test('subject sai namespace', codes(m.workloadProblems(W({ fic: { ...W().fic, subject: 'system:serviceaccount:staging:labflow-api' } }))), ['SUBJECT_MISMATCH']);
test('issuer của cụm khác', codes(m.workloadProblems(W({ fic: { ...W().fic, issuer: 'https://oidc/b' } }))), ['ISSUER_MISMATCH']);
test('audience sai', codes(m.workloadProblems(W({ fic: { ...W().fic, audiences: ['https://vault.azure.net'] } }))), ['AUDIENCE_MISMATCH']);
test('Key Vault Secrets Officer là quyền GHI', codes(m.workloadProblems(W({ kvRole: 'Key Vault Secrets Officer' }))), ['KV_WRITE_ROLE']);
test('Reader không đọc được ruột bí mật', codes(m.workloadProblems(W({ kvRole: 'Reader' }))), ['KV_CANNOT_READ']);
test('mật khẩu viết thẳng vào env', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ env: [{ name: 'DB_PASSWORD', value: 'x' }] })) }))), ['PLAIN_SECRET_ENV']);
test('biến *_FILE chỉ là đường dẫn tệp, không phải bí mật', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ env: [{ name: 'JWT_SECRET_FILE', value: '/mnt/s' }] })) }))), []);
test('bí mật lấy từ Secret (valueFrom) thì được', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ env: [{ name: 'DATABASE_URL', valueFrom: { secretKeyRef: { name: 's', key: 'k' } } }] })) }))), []);
test('thiếu readinessProbe', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ readinessProbe: undefined })) }))), ['NO_READINESS_PROBE']);
test('startupProbe 5s × 12 = 60s đủ cho app khởi động 45s', m.startBudget(ctr()), 60);
test('chỉ liveness mặc định: 10s × 3 = 30s &lt; 45s', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ startupProbe: undefined, livenessProbe: { httpGet: {} } })) }))), ['START_BUDGET_TOO_SMALL']);
test('initialDelaySeconds cộng vào ngân sách', m.startBudget({ livenessProbe: { initialDelaySeconds: 20, periodSeconds: 10, failureThreshold: 3 } }), 50);
test('không probe nào thì không ai giết', m.startBudget({}), Infinity);

console.log(fail ? &#96;&#92;n&#36;{fail} phép thử SAI trên &#36;{total}&#96; : &#96;&#92;nTất cả &#36;{total} phép thử ĐẠT&#96;);
process.exit(fail ? 1 : 0);</code></pre>
<p><strong>7. <code>report-plan.mjs</code></strong> <strong>[copy only, no need to read]</strong> — prints every finding of a plan folder (argument 1: the functions file; argument 2: the folder, default <code>plan</code>); exits with code 1 if any finding remains:</p>
<pre><code class="language-javascript">// usage: node report-plan.mjs [file hàm] [thư mục kế hoạch]   (mặc định ./aks.mjs và plan)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const [file = './aks.mjs', dir = 'plan'] = process.argv.slice(2);
const { planProblems } = await import(pathToFileURL(resolve(file)));
const json = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const plan = {
  registry: json('registry.json'),
  cluster: json('cluster.json'),
  fic: json('federation.json'),
  sa: yaml.load(readFileSync(&#96;&#36;{dir}/labflow-identity.yaml&#96;, 'utf8')),
  deployment: yaml.load(readFileSync(&#96;&#36;{dir}/labflow-api.yaml&#96;, 'utf8')),
};
const found = planProblems(plan);
for (const f of found) console.log(&#96;&#36;{f.area.padEnd(9)} &#36;{f.code.padEnd(28)} &#36;{f.subject}&#96;);
console.log(found.length ? &#96;&#36;{found.length} phát hiện, &#36;{new Set(found.map((f) =&gt; f.code)).size} mã khác nhau&#96; : 'sạch: không phát hiện nào');
process.exit(found.length ? 1 : 0);</code></pre>
<p><strong>8. <code>audit-live.mjs</code></strong> <strong>[copy only, no need to read; used in Part B]</strong> — reads the JSON of Part B and reuses your functions:</p>
<pre><code class="language-javascript">// usage: node audit-live.mjs [thư mục live] [file hàm]   (mặc định live và ./aks.mjs)
// Đọc JSON do lệnh az xuất ra (Phần B) và dùng lại hàm của bạn. Biến môi trường QUOTA_VMS (số VM tối đa bạn được dùng) chỉ cần khi có cụm.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [dir = 'live', file = './aks.mjs'] = process.argv.slice(2);
const { imageProblems, registryProblems, clusterProblems } = await import(pathToFileURL(resolve(file)));
const doc = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const found = [];

const reg = doc('registry.json');
const consumers = doc('consumers.json');
const byPrincipal = new Map(consumers.map((c) =&gt; [c.principalId, c.id]));
const assignments = doc('assignments.json').filter((a) =&gt; byPrincipal.has(a.principalId)).map((a) =&gt; ({ who: byPrincipal.get(a.principalId), role: a.role, scope: a.scope }));
const images = doc('images.json');
for (const t of images.tags) for (const code of imageProblems(&#96;&#36;{reg.loginServer}/&#36;{images.repository}:&#36;{t}&#96;, reg.loginServer)) found.push({ area: 'image', code, subject: &#96;&#36;{images.repository}:&#36;{t}&#96; });
for (const f of registryProblems({ name: reg.name, scope: reg.id, adminUserEnabled: reg.adminUserEnabled, anonymousPullEnabled: reg.anonymousPullEnabled, consumers: consumers.map(({ id, need }) =&gt; ({ id, need })), assignments })) found.push({ area: 'registry', ...f });

if (existsSync(&#96;&#36;{dir}/cluster.raw.json&#96;)) {
  const raw = doc('cluster.raw.json');
  const cluster = {
    name: raw.name, env: raw.tags?.env, tier: String(raw.sku?.tier ?? '').toLowerCase(), lts: false,
    controlPlaneVersion: raw.kubernetesVersion, target: raw.kubernetesVersion, quotaVms: Number(process.env.QUOTA_VMS ?? Infinity),
    pools: raw.agentPoolProfiles.map((p) =&gt; ({ name: p.name, nodes: p.count, version: p.currentOrchestratorVersion ?? p.orchestratorVersion, maxSurge: p.upgradeSettings?.maxSurge, labels: p.nodeLabels ?? {} })),
  };
  for (const f of clusterProblems(cluster)) found.push({ area: 'cluster', ...f });
} else console.log('(không có cluster.raw.json: bỏ qua phần cụm)');

for (const f of found) console.log(&#96;&#36;{f.area.padEnd(9)} &#36;{f.code.padEnd(28)} &#36;{f.subject}&#96;);
console.log(found.length ? &#96;&#36;{found.length} phát hiện&#96; : 'sạch: không phát hiện nào');
process.exit(found.length ? 1 : 0);</code></pre>
<p><strong>9. <code>check-moc5.mjs</code></strong> <strong>[copy only, no need to read; used in Milestone 5]</strong> — checks the Milestone 5 card, plus the empty card <code>moc5.yml</code> for you to fill in:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc5.mjs [thẻ] [file hàm]   (mặc định moc5.yml và ./aks.mjs)
const [cardFile = 'moc5.yml', file = './aks.mjs'] = process.argv.slice(2);
const m = await import(pathToFileURL(resolve(file)));
const card = yaml.load(readFileSync(cardFile, 'utf8')) ?? {};
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

need(String(card.topic ?? '').trim().length &gt;= 3, 'topic: ghi tên đề tài của bạn');
const rg = String(card.resourceGroup ?? '');
need(/^rg-[a-z0-9-]+$/.test(rg), 'resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh');
for (const k of m.TAG_KEYS) need(String((card.tags ?? {})[k] ?? '').trim() !== '', &#96;tags: thiếu "&#36;{k}" (cần đủ &#36;{m.TAG_KEYS.join(', ')})&#96;);

const r = card.registry ?? {};
const login = &#96;&#36;{r.name}.azurecr.io&#96;;
need(m.NAME_RE.test(String(r.name ?? '')), 'registry.name: 5–50 ký tự, chỉ chữ thường và số');
need(['Basic', 'Standard', 'Premium'].includes(r.sku), 'registry.sku: Basic | Standard | Premium');
need(r.adminUser === false, 'registry.adminUser: phải là false (đăng nhập bằng danh tính Entra, không dùng tài khoản admin)');
const images = card.images ?? [];
need(images.length &gt;= 2, &#96;images: cần ít nhất 2 ảnh (có &#36;{images.length})&#96;);
for (const ref of images) for (const code of m.imageProblems(String(ref), login)) errors.push(&#96;images: &#36;{ref} → &#36;{code}&#96;);

const consumers = card.consumers ?? [];
need(consumers.length &gt;= 2 &amp;&amp; new Set(consumers.map((c) =&gt; c.need)).size &gt;= 2, 'consumers: cần ít nhất 2 bên dùng registry với nhu cầu khác nhau (vd pull và push)');
const minimal = { pull: 'AcrPull', push: 'AcrPush', delete: 'AcrDelete' };
const scope = &#96;/registries/&#36;{r.name}&#96;;
const reg = { name: r.name, scope, adminUserEnabled: false, anonymousPullEnabled: false,
  consumers: consumers.map((c) =&gt; ({ id: c.id, need: c.need })), assignments: consumers.map((c) =&gt; ({ who: c.id, role: c.role, scope })) };
for (const c of consumers) {
  need(minimal[c.need] !== undefined, &#96;consumer &#36;{c.id}: need phải là pull | push | delete&#96;);
  need(['managed-identity', 'workload-identity-federation'].includes(c.how), &#96;consumer &#36;{c.id}: how phải là managed-identity hoặc workload-identity-federation (không mật khẩu dài hạn)&#96;);
}
for (const f of m.registryProblems(reg)) errors.push(&#96;consumers: &#36;{f.subject} → &#36;{f.code} (role ghi là "&#36;{(consumers.find((c) =&gt; c.id === f.subject) ?? {}).role}")&#96;);

const w = card.workload ?? {};
need(w.namespace &amp;&amp; w.serviceAccount, 'workload: cần namespace và serviceAccount');
need(w.subject === &#96;system:serviceaccount:&#36;{w.namespace}:&#36;{w.serviceAccount}&#96;, &#96;workload.subject: phải đúng system:serviceaccount:&#36;{w.namespace}:&#36;{w.serviceAccount}&#96;);
const budget = m.startBudget({ startupProbe: w.startupProbe });
need(Number(w.startSeconds) &gt; 0, 'workload.startSeconds: ghi số giây app của bạn cần để khởi động (lớn hơn 0)');
need(!(Number(w.startSeconds) &gt; 0) || budget &gt;= Number(w.startSeconds), &#96;workload: app cần &#36;{w.startSeconds}s để khởi động nhưng startupProbe chỉ cho &#36;{budget}s (periodSeconds × failureThreshold)&#96;);

need(String(card.whyAks ?? '').trim().length &gt;= 40, 'whyAks: giải thích (&gt;= 40 ký tự) vì sao đề tài cần AKS');
need(String(card.whenNotAks ?? '').trim().length &gt;= 40, 'whenNotAks: nêu (&gt;= 40 ký tự) khi nào bạn sẽ chọn App Service hoặc Container Apps thay cho AKS');
need(/az group delete/.test(card.cleanup ?? '') &amp;&amp; rg !== '' &amp;&amp; String(card.cleanup).includes(rg), 'cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn');
console.log(&#96;kiểm &#36;{cardFile}&#96;);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT: thẻ Mốc 5 hợp lệ');
process.exit(errors.length ? 1 : 0);</code></pre>
<pre><code class="language-yaml">topic: ""
resourceGroup: ""
tags: { owner: "", env: "", cost: "" }
registry: { name: "", sku: "", adminUser: true }
images: []
consumers: []
workload: { namespace: "", serviceAccount: "", subject: "", startSeconds: 0, startupProbe: { periodSeconds: 5, failureThreshold: 6 } }
whyAks: ""
whenNotAks: ""
cleanup: ""</code></pre>

<h3>Starter code — run it to see where it is wrong</h3>
<p>This is <code>aks.mjs</code>. The <code>planProblems</code> part at the bottom is pre-written and collects the results. The five blocks marked <code>[SỬA]</code> (Vietnamese for "fix") are deliberately wrong, each in a familiar way. <code>startBudget</code> and the constants at the top are already correct; do not change them.</p>
<pre><code class="language-javascript">// aks.mjs — bộ kiểm kế hoạch ACR + AKS của LabFlow (Lab 5). Bản KHỞI ĐẦU: năm hàm [SỬA] cố ý sai.
// Mọi quy tắc là quy tắc CỦA LAB, rút từ bài 5.1–5.3 — không phải Azure thật; mỗi hàm ghi ý của trang tài liệu nó dựa vào.

export const AUDIENCE = 'api://AzureADTokenExchange';
export const NAME_RE = /^[a-z0-9]{5,50}$/;
export const ACR_ROLES = { AcrPull: ['pull'], AcrPush: ['pull', 'push'], AcrDelete: ['delete'] };
export const NEED = { pull: ['pull'], push: ['pull', 'push'], delete: ['delete'] };
export const TAG_KEYS = ['owner', 'env', 'cost'];

// [SỬA 1] tên ảnh &lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;@&lt;digest&gt;. Tên registry 5–50 chữ thường/số; tag trôi nổi (latest, hoặc không ghi tag) thì không biết đang chạy bản nào; digest thì bất biến.
export function imageProblems(ref, loginServer) {
  const out = [];
  if (ref.endsWith(':latest')) out.push('LATEST_TAG');
  return out;
}

// [SỬA 2] trang container-registry-roles: AcrPull = pull; AcrPush = push + pull; AcrDelete = xoá. Gán ở cấp trên thì kế thừa xuống registry.
// ID tài nguyên Azure thường không phân biệt hoa thường ⇒ so sánh sau khi đưa về chữ thường.
const trong = (cha, con) =&gt; con === cha;
export function registryProblems(reg) {
  const out = [];
  for (const c of reg.consumers) {
    const duoc = new Set(reg.assignments.filter((a) =&gt; a.who === c.id &amp;&amp; trong(a.scope, reg.scope)).flatMap((a) =&gt; ACR_ROLES[a.role] ?? []));
    const can = NEED[c.need];
    if (can.some((x) =&gt; !duoc.has(x))) out.push({ code: 'MISSING_ACCESS', subject: c.id });
  }
  return out;
}

// [SỬA 3] trang upgrade-aks-node-pools-rolling: surge mặc định 1; phần trăm làm tròn LÊN. Trang upgrade-aks-control-plane: cụm không-LTS không nhảy cóc bản minor.
export function surgeNodes(maxSurge, nodes) {
  const s = String(maxSurge);
  return s.endsWith('%') ? Math.floor((nodes * Number(s.slice(0, -1))) / 100) : Number(s);
}
const minor = (v) =&gt; Number(v.split('.')[1]);
export function upgradePath(c) {
  return [&#96;1.&#36;{minor(c.target)}&#96;];
}
// so sánh phiên bản theo TỪNG SỐ (chuỗi "1.9.2" &gt; "1.10.0" là sai)
export function cmpVersion(a, b) {
  return a &gt; b ? 1 : a &lt; b ? -1 : 0;
}

// [SỬA 4] control plane phải &gt;= mọi node pool; production không nên ở bậc Free (không có SLA bồi thường); nodeSelector phải khớp nhãn của một pool;
// quy tắc của lab: mỗi lần chỉ nâng MỘT pool, nên đỉnh = tổng số nút hiện có + surge lớn nhất, và không được vượt quota VM của bạn.
export function clusterProblems(c, nodeSelector = {}) {
  const out = [];
  if (c.tier === 'free') out.push({ code: 'PROD_ON_FREE_TIER', subject: c.name });
  for (const p of c.pools) if (cmpVersion(p.version, c.controlPlaneVersion) &gt; 0) out.push({ code: 'POOL_AHEAD_OF_CONTROL_PLANE', subject: p.name });
  return out;
}

// Ngân sách khởi động (giây) trước khi kubelet giết container: có startupProbe thì dùng nó, không thì dùng liveness. Mặc định của Kubernetes: period 10, failureThreshold 3, initialDelay 0.
// Xấp xỉ (bỏ timeoutSeconds). Không có probe nào thì không ai giết ⇒ vô hạn.
export function startBudget(c) {
  const p = c.startupProbe ?? c.livenessProbe;
  if (!p) return Infinity;
  return (p.initialDelaySeconds ?? 0) + (p.periodSeconds ?? 10) * (p.failureThreshold ?? 3);
}

// [SỬA 5] workload identity (đường SDK): ServiceAccount có annotation client-id; Pod có nhãn use=true và dùng đúng ServiceAccount;
// federated credential khớp CHÍNH XÁC issuer, subject, audience; Key Vault chỉ cho quyền đọc; bí mật không nằm trong manifest; có readiness; đủ thời gian khởi động.
export function workloadProblems(w) {
  const out = [];
  const add = (code, subject) =&gt; out.push({ code, subject });
  const sa = w.sa, pod = w.deployment.spec.template, spec = pod.spec, c = spec.containers[0];
  const dung = spec.serviceAccountName ?? 'default';
  if (dung !== sa.metadata.name) add('WRONG_SERVICE_ACCOUNT', dung);
  if (!sa.metadata.annotations?.['azure.workload.identity/client-id']) add('NO_CLIENT_ID_ANNOTATION', sa.metadata.name);
  if (pod.metadata?.labels?.['azure.workload.identity/use'] !== 'true') add('NO_WI_LABEL', w.deployment.metadata.name);
  const subject = &#96;system:serviceaccount:default:&#36;{sa.metadata.name}&#96;;
  if (w.fic.subject !== subject) add('SUBJECT_MISMATCH', w.fic.subject);
  if (w.fic.issuer !== w.oidcIssuer) add('ISSUER_MISMATCH', w.fic.issuer);
  for (const e of c.env ?? []) if (e.value !== undefined &amp;&amp; /PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL/i.test(e.name)) add('PLAIN_SECRET_ENV', e.name);
  if (!c.readinessProbe) add('NO_READINESS_PROBE', c.name);
  if (startBudget(c) &lt; w.appStartSeconds) add('START_BUDGET_TOO_SMALL', c.name);
  return out;
}

// Phần viết sẵn: gom kết quả để báo cáo.
export function planProblems(p) {
  const nodeSelector = p.deployment.spec.template.spec.nodeSelector ?? {};
  const out = [];
  for (const ref of p.registry.images) for (const code of imageProblems(ref, p.registry.loginServer)) out.push({ area: 'image', code, subject: ref });
  for (const f of registryProblems(p.registry)) out.push({ area: 'registry', ...f });
  for (const f of clusterProblems(p.cluster, nodeSelector)) out.push({ area: 'cluster', ...f });
  for (const f of workloadProblems({ sa: p.sa, deployment: p.deployment, fic: p.fic.credential, oidcIssuer: p.fic.oidcIssuer, kvRole: p.fic.kvRole, appStartSeconds: p.fic.appStartSeconds })) out.push({ area: 'workload', ...f });
  return out;
}</code></pre>
<p>Run the checker on the starter (<code>node check-aks.mjs ./aks.mjs</code>). Run for real on the authoring machine; here is the first group and the summary line (the middle is cut):</p>
<div class="out">imageProblems
  ok    tag cố định, đúng registry: sạch
  ok    tag latest
  SAI   không ghi tag (ngầm là latest)
          mong ["NO_TAG"]
          được []
  ok    digest thì bất biến, dù có kèm tag latest
  ok    chỉ digest: sạch
  SAI   ảnh từ registry khác (ghcr.io)
          mong ["NOT_IN_REGISTRY"]
          được []
  SAI   một ACR khác của bạn
          mong ["NOT_IN_REGISTRY"]
          được []
  SAI   tên registry có chữ HOA
          mong ["BAD_REGISTRY_NAME"]
          được []
  SAI   tên registry có gạch ngang
          mong ["BAD_REGISTRY_NAME"]
          được []
  SAI   tên registry 4 ký tự (ngắn hơn 5)
          mong ["BAD_REGISTRY_NAME"]
          được []
…</div>
<div class="out">…

39 phép thử SAI trên 60
exit 1</div>
<p>Thirty-nine tests wrong out of sixty. Look at the <em>kind</em> of wrongness, not just the count: <code>imageProblems</code> only knows the suffix <code>:latest</code> so it ignores untagged images and images in another registry; <code>registryProblems</code> only compares scopes for equality so it cannot see rights inherited from the resource group, and it never says "too many rights"; <code>upgradePath</code> always jumps straight to the target.</p>

<h3>Hints — one layer at a time, try first</h3>
<p>Open tier 1 when stuck, then tier 2, then tier 3. Each tier is closer to the solution.</p>
<table>
<thead><tr><th>Function</th><th>Tier 1 — a way of thinking</th><th>Tier 2 — the formula/rule</th><th>Tier 3 — close to the solution</th></tr></thead>
<tbody>
<tr><td><code>imageProblems</code></td><td>An image name has three parts glued together. Split out each part first, then ask one question per part.</td><td>Split on <code>@</code> first (digest), then the first <code>/</code> (server), then the LAST <code>:</code> of the rest (tag). Only look at the tag when there is no digest.</td><td>A host ending in <code>.azurecr.io</code>: check the name with <code>/^[a-z0-9]{5,50}$/</code>, and if it is valid compare it with <code>loginServer</code>. Any other host: <code>NOT_IN_REGISTRY</code>.</td></tr>
<tr><td><code>registryProblems</code></td><td>For each user ask two questions: "what is it allowed to do?" and "what does it need to do?". Compare the two sets in both directions.</td><td>Allowed = the union of the actions of every role assigned at a scope that <em>contains</em> the registry (a parent or itself). "Contains" means equal, or a prefix followed by <code>/</code>.</td><td>Missing something: <code>MISSING_ACCESS</code>; nothing missing but extra actions beyond the need: <code>TOO_BROAD</code>. Lowercase both IDs before comparing.</td></tr>
<tr><td><code>surgeNodes</code>, <code>upgradePath</code></td><td>Each function is a small formula. Work three examples by hand (33% of 6, of 10, going from 1.33 to 1.35) before writing code.</td><td>Percentage: multiply, divide by 100, round UP. Upgrade path: the minor number rises one at a time from the current minor + 1 to the target minor; LTS has a single step.</td><td>A target that is not above the current minor returns an empty array. No <code>maxSurge</code> set returns 1.</td></tr>
<tr><td><code>clusterProblems</code></td><td>Five independent questions, five <code>if</code>s. The hard one is comparing versions: do not compare strings.</td><td>Split <code>1.9.2</code> into three numbers and compare in order. VM peak = total nodes + the largest surge of one pool; above <code>quotaVms</code> means report it.</td><td><code>PROD_ON_FREE_TIER</code> needs both conditions (<code>env</code> is production and <code>tier</code> is free). <code>NODESELECTOR_NO_POOL</code>: every key-value pair must be carried by at least one pool.</td></tr>
<tr><td><code>workloadProblems</code></td><td>Follow the identity chain from the Pod to Key Vault, one "does it match?" question per link.</td><td>The expected subject is built from the <em>namespace and the name of the ServiceAccount</em> (not a constant). The audience must be in the list. The startup budget already has a function, <code>startBudget</code>.</td><td>A variable name ending in <code>_FILE</code> holds a file path, not a secret. <code>Key Vault Secrets Officer</code> and <code>Key Vault Administrator</code> can read secrets but have too much power (<code>KV_WRITE_ROLE</code>). Only a role without the right to read secret data is <code>KV_CANNOT_READ</code>, for example <em>Key Vault Reader</em> or no role at all. This is the lab's own classification, not a complete list of Azure roles.</td></tr>
</tbody>
</table>

<h3>A Pod's identity chain: six links, one break and it fails</h3>
<p>The hardest function in the lab is <code>workloadProblems</code>, because errors here do not explode loudly: the Pod still runs, it is just refused when it calls Key Vault. Below is the chain you are checking; each number is an error code that may appear.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The Pod uses the right ServiceAccount and has the label use=true</div><div class="lz-nsub"><code>WRONG_SERVICE_ACCOUNT</code>, <code>NO_WI_LABEL</code>. Without the label the workload identity component does not inject a token into the Pod; without <code>serviceAccountName</code> the Pod uses the <code>default</code> ServiceAccount, which points to no identity.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The ServiceAccount points to an Azure identity</div><div class="lz-nsub"><code>NO_CLIENT_ID_ANNOTATION</code>: without the annotation <code>azure.workload.identity/client-id</code> it is unknown which identity to request a token for.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The federated credential matches the cluster's token</div><div class="lz-nsub"><code>ISSUER_MISMATCH</code>, <code>SUBJECT_MISMATCH</code>, <code>AUDIENCE_MISMATCH</code>: Entra ID exchanges the token only when all three fields match EXACTLY.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The identity has the right role on Key Vault</div><div class="lz-nsub"><code>KV_CANNOT_READ</code> (a role without the right to read secret data, for example Key Vault Reader, or nothing assigned) or <code>KV_WRITE_ROLE</code> (can read, but can also write and delete: too much). This is the lab's own classification, not a complete list of Azure roles.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Secrets are not in the manifest</div><div class="lz-nsub"><code>PLAIN_SECRET_ENV</code>: a password written straight into <code>value:</code> is already in Git, in etcd and in every <code>kubectl get -o yaml</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">The Pod lives long enough to get a token and is ready for traffic</div><div class="lz-nsub"><code>START_BUDGET_TOO_SMALL</code>, <code>NO_READINESS_PROBE</code>: the kubelet kills the container before the app finishes starting, or sends it traffic before it is ready.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "subject" is a string, not an intention.</strong> <code>system:serviceaccount:labflow-prod:labflow-api</code> and <code>system:serviceaccount:labflow:labflow-api</code> look almost the same, but to Entra ID they are completely different: it compares strings and does not guess "surely you meant the other namespace". The manifest <em>still has valid syntax</em> and every resource is created successfully; the error only shows when the Pod really asks for a token. How to avoid it: build the subject in code from the ServiceAccount file itself (exactly what your function does) instead of typing it by hand in two places.</p></div>

<h3>Let the CLI say what the lab relies on, for real</h3>
<p>Part B uses the flags below. Instead of trusting memory, ask Azure CLI 2.93.0 itself with <code>--help</code> (run for real on the authoring machine, not signed in, no network; I shortened each line):</p>
<div class="out">== az acr create
--sku [Required] : The SKU of the container registry. Allowed values: Basic, Premium, Standard.
--admin-enabled : Indicates whether the admin user is enabled. Allowed values: false, true.
== az acr update
--admin-enabled : Indicates whether the admin user is enabled. Allowed values: false, true.
--anonymous-pull-enabled : Enable registry-wide pull from unauthenticated clients. Allowed values: false, true.
== az acr import
--source [Required] : Source image name or fully qualified source containing the registry login server. If &#96;--registry&#96; is used, &#96;--source&#96; will alway
--image -t : The name and tag of the image using the format: '-t repo/image:tag'. Multiple tags are supported by passing -t multiple times.
== az identity create
--name --resource-name -n [Required] : The name of the identity resource.
--resource-group -g [Required] : Name of resource group. You can configure the default group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
== az role assignment create
--assignee-object-id : The assignee's object ID (also known as principal ID). Use this argument instead of '--assignee' to bypass Microsoft Graph quer
--assignee-principal-type : Use with --assignee-object-id to avoid errors caused by propagation latency in Microsoft Graph. Allowed values: ForeignGro
--role [Required] : Role name or id.
--scope [Required] : Scope at which the role assignment or definition applies to, e.g., /subscriptions/0b1f6471-1bf0-4dda-aec3-111122223333, /subscrip
== az role assignment list
--include-inherited : Include assignments applied on parent scopes.
--scope : Scope at which the role assignment or definition applies to, e.g., /subscriptions/0b1f6471-1bf0-4dda-aec3-111122223333, /subscriptions/0b1f6
== az role assignment delete
--ids : Space-separated role assignment ids.
== az acr repository show-tags
--repository [Required] : The name of the repository.
== az acr repository untag
--image -t [Required] : The name of the image. May include a tag in the format 'name:tag'.
== az aks show
--name -n [Required] : Name of the managed cluster.
--resource-group -g [Required] : Name of resource group. You can configure the default group using &#96;az configure --defaults group=&lt;name&gt;&#96;.</div>
<p>Two places deserve a careful read: <code>--admin-enabled</code> sits right on <code>az acr create</code>, which means turning on the admin account takes one flag (and forgetting to turn it off is forgetting one flag), and <code>--include-inherited</code> of <code>az role assignment list</code> is the way to catch roles assigned at a parent scope, exactly what <code>registryProblems</code> must account for.</p>

<h3>The report on the solution: twenty-two findings, twenty-one codes</h3>
<p>First, what the starter sees (run for real). It finds only fourteen findings and gets several wrong:</p>
<div class="out">image     LATEST_TAG                   acrlabflow4821.azurecr.io/labflow/api:latest
registry  MISSING_ACCESS               ci-pipeline
registry  MISSING_ACCESS               nguoi-moi
registry  MISSING_ACCESS               bao-cao-job
cluster   PROD_ON_FREE_TIER            aks-labflow-prod
cluster   POOL_AHEAD_OF_CONTROL_PLANE  apps
workload  WRONG_SERVICE_ACCOUNT        default
workload  NO_CLIENT_ID_ANNOTATION      labflow-api
workload  NO_WI_LABEL                  labflow-api
workload  SUBJECT_MISMATCH             system:serviceaccount:labflow-prod:labflow-api
workload  PLAIN_SECRET_ENV             DB_PASSWORD
workload  PLAIN_SECRET_ENV             JWT_SECRET_FILE
workload  NO_READINESS_PROBE           api
workload  START_BUDGET_TOO_SMALL       api
14 phát hiện, 11 mã khác nhau
exit 1</div>
<p>And this is the solution's report on the very same <code>plan/</code> folder:</p>
<div class="out">image     LATEST_TAG                   acrlabflow4821.azurecr.io/labflow/api:latest
image     NO_TAG                       acrlabflow4821.azurecr.io/labflow/web
image     NOT_IN_REGISTRY              ghcr.io/example-org/labflow/worker:1.0.0
image     BAD_REGISTRY_NAME            ACRLabFlow4821.azurecr.io/labflow/db-migrate:1.2.0
registry  ADMIN_USER_ENABLED           acrlabflow4821
registry  TOO_BROAD                    webapp-mi
registry  MISSING_ACCESS               nguoi-moi
registry  MISSING_ACCESS               bao-cao-job
cluster   PROD_ON_FREE_TIER            aks-labflow-prod
cluster   UPGRADE_SKIPS_MINOR          aks-labflow-prod
cluster   POOL_AHEAD_OF_CONTROL_PLANE  apps
cluster   SURGE_EXCEEDS_QUOTA          aks-labflow-prod
cluster   NODESELECTOR_NO_POOL         workload=labflow
workload  WRONG_SERVICE_ACCOUNT        default
workload  NO_CLIENT_ID_ANNOTATION      labflow-api
workload  NO_WI_LABEL                  labflow-api
workload  SUBJECT_MISMATCH             system:serviceaccount:labflow-prod:labflow-api
workload  AUDIENCE_MISMATCH            https://vault.azure.net
workload  KV_WRITE_ROLE                Key Vault Secrets Officer
workload  PLAIN_SECRET_ENV             DB_PASSWORD
workload  NO_READINESS_PROBE           api
workload  START_BUDGET_TOO_SMALL       api
22 phát hiện, 21 mã khác nhau
exit 1</div>
<p>How to read it: the first thirteen lines belong to three groups, <em>image, registry, cluster</em> (mostly not exploding yet: they explode when pushing an image, at upgrade time, or when a stranger holds a surplus right); the last nine lines belong to the <em>workload</em> group (the identity chain and the manifest, where the Pod still runs but is refused when it calls Key Vault). Order of fixing: (1) <code>ADMIN_USER_ENABLED</code>, <code>KV_WRITE_ROLE</code>, <code>PLAIN_SECRET_ENV</code>: three things about permissions and secrets, first because a leak is a loss; (2) <code>MISSING_ACCESS</code>, <code>SUBJECT_MISMATCH</code>, <code>AUDIENCE_MISMATCH</code>, <code>NO_WI_LABEL</code>…: the things that stop the Pod running or reading secrets; (3) <code>POOL_AHEAD_OF_CONTROL_PLANE</code>, <code>UPGRADE_SKIPS_MINOR</code>, <code>SURGE_EXCEEDS_QUOTA</code>: things that only explode during an upgrade (weeks from now); (4) <code>LATEST_TAG</code>, <code>NO_TAG</code>: things that make tracing and rollback hard.</p>

<h3>Part B — check on your own account</h3>
<p>You need the lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: account, budget and alert set (see <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>), <code>az login</code> done, the right subscription selected. A Basic registry is billed by how long it exists and by storage, so do it in one go and clean up right away. Prices change by region and over time: see the official Azure Container Registry pricing page; this lesson copies no numbers. Part B <strong>does not create a new AKS cluster</strong> (a cluster costs money for the machines it runs); if you still have a cluster from lessons 5.2/5.3 there is a read-only step at the end.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Build</span><span class="lz-d">A resource group with all tags, a Basic registry, one image imported from outside, one identity (standing in for the kubelet).</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Deliberately set wrong</span><span class="lz-d">Turn on the admin user, an image tagged <code>latest</code>, <code>AcrPush</code> for an identity that only needs to pull.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Export</span><span class="lz-d">Four JSON files in the <code>live/</code> folder (registry, roles, users, tags).</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Catch and fix</span><span class="lz-d"><code>audit-live.mjs</code> prints findings; fix the three; export again; repeat until clean.</span></div>
</div>
<p>The lab script (<code>lab-5.sh</code>, passed <code>shellcheck</code>, result in the clean-up section). Set <code>SUFFIX</code> (a short lowercase string of letters/digits of your own, since a registry name must be globally unique) before running:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 5 — Phần B: dựng một registry nhỏ trên tài khoản Azure của BẠN, cố ý đặt sai ba chỗ, xuất trạng thái ra live/ rồi để audit-live.mjs bắt.
# ACR bậc Basic: tốn ít, nhưng vẫn là tiền thật — dọn bằng lab-5-down.sh. Cần: az login, đã đặt ngân sách + cảnh báo (bài 0.1).
# Chạy bằng bash (macOS/Linux, hoặc WSL/Git Bash trên Windows) trong thư mục chứa audit-live.mjs và aks.mjs.
set -euo pipefail

RG="rg-labflow-lab5"
LOC="&#36;{LOC:-southeastasia}"            # vùng bạn được phép dùng
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là chuỗi chữ thường/số ngắn của bạn, ví dụ SUFFIX=cuong01}"
ACR="acrlabflow&#36;{SUFFIX}"              # 5–50 ký tự chữ thường/số, duy nhất toàn cầu
IDN="id-labflow-pull"

# 1) Resource group riêng, đủ ba tag
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) Registry Basic, CỐ Ý bật admin user (lỗi số 1)
az acr create --resource-group "$RG" --name "$ACR" --sku Basic --admin-enabled true
ACR_ID=$(az acr show --name "$ACR" --query id --output tsv)

# 3) Nhập một ảnh công khai, CỐ Ý với tag latest (lỗi số 2)
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:latest

# 4) Một danh tính (thế vai kubelet của cụm) chỉ cần PULL, nhưng CỐ Ý gán AcrPush (lỗi số 3)
az identity create --resource-group "$RG" --name "$IDN"
PRINCIPAL=$(az identity show --resource-group "$RG" --name "$IDN" --query principalId --output tsv)
az role assignment create --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal --role AcrPush --scope "$ACR_ID"

# 5) Xuất trạng thái THẬT ra thư mục live/
mkdir -p live
az acr show --name "$ACR" --query "{name:name,loginServer:loginServer,id:id,adminUserEnabled:adminUserEnabled,anonymousPullEnabled:anonymousPullEnabled}" --output json &gt; live/registry.json
az role assignment list --scope "$ACR_ID" --include-inherited --query "[].{principalId:principalId,role:roleDefinitionName,scope:scope}" --output json &gt; live/assignments.json
printf '[{"id":"%s","principalId":"%s","need":"pull"}]&#92;n' "$IDN" "$PRINCIPAL" &gt; live/consumers.json
printf '{"repository":"labflow/hello","tags":%s}&#92;n' "$(az acr repository show-tags --name "$ACR" --repository labflow/hello --output json)" &gt; live/images.json

node audit-live.mjs live ./aks.mjs || true</code></pre>
<div class="callout warn"><p><strong>If you hit a quota, region or permission error.</strong> An Azure for Students or free-trial account may restrict regions, and <code>az role assignment create</code> needs the right to assign roles (Owner or Role Based Access Control Administrator at that scope), so it can fail midway, after the resource group was created. Do this in order: (1) run <code>bash lab-5-down.sh</code> to delete the half-built resource group; (2) try another region your account allows, for example <code>LOC=eastasia bash lab-5.sh</code> (wait until <code>az group exists --name rg-labflow-lab5</code> prints <code>false</code> first; on Azure for Students the allowed regions are in the portal under Policy → Assignments → "Allowed resource deployment regions" → Parameters; <code>az account list-locations</code> does not show that limit); (3) if it still fails, <strong>skip Part B</strong> and write the reason in your README (the error message, the regions tried). The marking scheme allows "state clearly why you did not do it", so skipping with a reason does not cost points for being wrong; the audit practice is still possible with the sample data right below.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> each <code>az … create</code> prints a JSON block describing the resource just created; <code>az acr create</code> and <code>az acr import</code> may take a while. The <code>live/</code> folder has four files: <code>registry.json</code> with <code>adminUserEnabled</code> equal to <code>true</code> (we turned it on on purpose), <code>images.json</code> with <code>tags</code> equal to <code>["latest"]</code>, <code>consumers.json</code> with one identity and the need <code>pull</code>, and <code>assignments.json</code>, an array of roles that includes the <code>AcrPush</code> line of the identity you just created (possibly with a few of your own lines at subscription level, such as <code>Owner</code>; the checker ignores lines that belong to no user in <code>consumers.json</code>). The last line of the script (<code>node audit-live.mjs</code>) prints at least three findings: <code>LATEST_TAG</code>, <code>ADMIN_USER_ENABLED</code> and <code>TOO_BROAD</code> for your identity. <strong>Done when:</strong> you see all three codes from your own account's data. If the imported image shows another tag as well, that deserves a careful look rather than being a checker bug. <strong>Limit:</strong> Part B only checks which <em>settings are present</em> (is admin off, which role, which tag), not their <em>effect</em> (can a Pod really pull the image). To check the effect you need a real cluster and <code>az aks check-acr</code> or a real image pull (lessons 5.1, 5.3).</p></div>
<p>While you have not built anything, you can still see the program run: two hand-written sample folders show "before" and "after" the fix. This is <code>audit-live.mjs</code> run for real on the authoring machine on the sample data (remember: the data is hand-written, the program is real; <code>QUOTA_VMS=4</code> for the 2-node sample cluster). Before the fix:</p>
<div class="out">image     LATEST_TAG                   labflow/hello:latest
registry  ADMIN_USER_ENABLED           acrlabflowlab5x
registry  TOO_BROAD                    id-labflow-pull
cluster   PROD_ON_FREE_TIER            aks-labflow-lab5
4 phát hiện
exit 1</div>
<p>Fix the three things on your own account (<code>lab-5-sua.sh</code>, run after <code>lab-5.sh</code>, same folder and same <code>SUFFIX</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 5 — sửa ba lỗi rồi xuất lại. Chạy sau lab-5.sh, cùng thư mục, cùng SUFFIX.
set -euo pipefail

RG="rg-labflow-lab5"
SUFFIX="&#36;{SUFFIX:?đặt lại đúng SUFFIX đã dùng ở lab-5.sh}"
ACR="acrlabflow&#36;{SUFFIX}"
IDN="id-labflow-pull"
ACR_ID=$(az acr show --name "$ACR" --query id --output tsv)
PRINCIPAL=$(az identity show --resource-group "$RG" --name "$IDN" --query principalId --output tsv)

# lỗi 1: tắt admin user
az acr update --name "$ACR" --admin-enabled false
# lỗi 2: có tag cố định, gỡ tag latest (untag chỉ gỡ nhãn, KHÔNG xoá ảnh; xoá theo tag có thể xoá luôn ảnh dưới tag khác)
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:1.0.0
az acr repository untag --name "$ACR" --image labflow/hello:latest
# lỗi 3: thu AcrPush, cấp AcrPull
OLD=$(az role assignment list --assignee "$PRINCIPAL" --scope "$ACR_ID" --role AcrPush --query "[].id" --output tsv)
az role assignment delete --ids "$OLD"
az role assignment create --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal --role AcrPull --scope "$ACR_ID"

# xuất lại ba tệp rồi audit lại
az acr show --name "$ACR" --query "{name:name,loginServer:loginServer,id:id,adminUserEnabled:adminUserEnabled,anonymousPullEnabled:anonymousPullEnabled}" --output json &gt; live/registry.json
az role assignment list --scope "$ACR_ID" --include-inherited --query "[].{principalId:principalId,role:roleDefinitionName,scope:scope}" --output json &gt; live/assignments.json
printf '{"repository":"labflow/hello","tags":%s}&#92;n' "$(az acr repository show-tags --name "$ACR" --repository labflow/hello --output json)" &gt; live/images.json
node audit-live.mjs live ./aks.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az acr update --admin-enabled false</code> prints the registry description again with <code>adminUserEnabled</code> equal to <code>false</code>; the second import adds the tag <code>1.0.0</code> and the <code>untag</code> command removes the label <code>latest</code> (it only removes the label; the image stays under the tag <code>1.0.0</code>; do not replace it with <code>az acr repository delete --image …:latest</code>, because deleting by tag may delete the image that other tags point to as well); the <code>AcrPush</code> role is deleted and <code>AcrPull</code> is created. The last audit line is the program's "clean: no findings" message (the program's own messages are in Vietnamese). <strong>Done when:</strong> exactly that line appears after you fix the three. If the role-delete command complains that <code>--ids</code> is missing (an empty list because the role has not propagated yet), wait a minute and run it again. The "after" sample data looks like this:</p></div>
<div class="out">sạch: không phát hiện nào
exit 0</div>
<p><strong>Optional, read-only, if you still have an AKS cluster from lessons 5.2/5.3.</strong> Do not build a cluster just for this step. Export the cluster's raw JSON and rerun the audit; <code>audit-live.mjs</code> skips the cluster part when the file is absent:</p>
<pre><code class="language-bash">az aks show --resource-group rg-labflow-aks --name aks-labflow-dev --output json &gt; live/cluster.raw.json
QUOTA_VMS=10 node audit-live.mjs live ./aks.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>cluster.raw.json</code> is a long JSON block; <code>audit-live.mjs</code> reads from it <code>sku.tier</code>, <code>kubernetesVersion</code>, <code>tags.env</code> and each element of <code>agentPoolProfiles</code> (<code>count</code>, <code>currentOrchestratorVersion</code> or <code>orchestratorVersion</code>, <code>upgradeSettings.maxSurge</code>, <code>nodeLabels</code>). The field names follow the service's data model; if your <code>az</code> prints different names, open the JSON file and edit the five mapping lines in <code>audit-live.mjs</code> (which is itself a lesson: a checker always stands behind a fragile mapping layer). Change <code>10</code> to your real quota converted to nodes (granted vCPUs ÷ vCPUs per node; see <code>az vm list-usage --location &lt;region&gt; -o table</code>). <strong>Done when:</strong> the report has <code>PROD_ON_FREE_TIER</code> only if your cluster is tagged <code>env=production</code> and is on the Free tier; a lab cluster tagged <code>env=lab</code> is not reported, and that is correct.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the audit only sees the users you <em>declare</em>.</strong> <code>audit-live.mjs</code> only examines identities listed in <code>consumers.json</code>; a stranger identity holding <code>AcrPush</code> on the registry is skipped because nobody declared its need. A "clean" result with an incomplete user list is a false clean. How to avoid it: read <code>assignments.json</code> with your own eyes once (every unknown <code>principalId</code> is a "who is this?" question), and at a company treat "every right on the registry has an owner" as a rule to check in its own right.</p></div>

<h3>🛠 Project Milestone 5 — hand in the "registry, who may do what, how the workload runs" card for your topic</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 (a self-chosen topic follows the same general requirements; if a requirement does not fit, write in the README which part of your topic practises that skill instead). The table gives, for each suggested topic, hints about what runs in containers. These are <em>hints</em>, not answers.</p>
<table>
<thead><tr><th>Topic</th><th>Suggested images in the registry and their users</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>Images <code>labflow/api</code> and <code>labflow/web</code>; users: the cluster's kubelet (pull), the build pipeline (push); the API Pod reads secrets from Key Vault with workload identity</td></tr>
<tr><td>Library API</td><td>An image for the borrow/return API and an image for the due-date reminder job; kubelet pulls; the pipeline pushes; one identity reads the database connection string</td></tr>
<tr><td>Small shop</td><td>Web, API and an order-processing worker image; the pipeline pushes, the cluster pulls; the worker's identity reads the payment gateway key</td></tr>
<tr><td>Assignment submission and grading</td><td>An API image and a grader image; the kubelet pulls both; only the pipeline may push; the grader reads the exercise store through its own read-only identity</td></tr>
<tr><td>Your group's SWP391 project</td><td>A Spring Boot image (the JAR on a JRE base image) and a web image; write down who builds and who runs; team members need no personal push right because the team pipeline pushes the images</td></tr>
<tr><td>Self-chosen</td><td>List at least two images, two registry users with different needs, and one workload that reads a secret; say why you need (or do not need) AKS</td></tr>
</tbody>
</table>
<p><strong>Requirements of the milestone:</strong></p>
<ol>
<li>One <code>moc5.yml</code> card for your topic: the topic name; the resource group name (of the form <code>rg-…</code>); the three tags <code>owner</code>, <code>env</code>, <code>cost</code>; the registry (a valid <code>name</code>, <code>sku</code>, <code>adminUser: false</code>); at least 2 images for which <code>imageProblems</code> returns no code; at least 2 registry users with different needs, each with <code>how</code> equal to <code>managed-identity</code> or <code>workload-identity-federation</code> and a <code>role</code> exactly equal to the minimum role for its need; a <code>workload</code> block with a correctly built <code>subject</code> and a <code>startupProbe</code> with enough budget for <code>startSeconds</code>.</li>
<li>Two paragraphs of your own: <code>whyAks</code> (why this topic needs AKS, at least 40 characters, naming something concrete) and <code>whenNotAks</code> (when you would pick App Service or Container Apps instead). If you really think the topic does not need AKS, still fill in the card for the registry part and say clearly in <code>whyAks</code> what would make it need AKS.</li>
<li>A <code>cleanup</code> line with the <code>az group delete</code> command for the exact name of your resource group.</li>
<li>A short README (5–8 lines): what the checker cannot see (for example: it does not know whether your app really starts within <code>startSeconds</code> seconds; how you measured it).</li>
</ol>
<p>A sample card for the topic "School library" (a sample topic, <em>not</em> your answer) and the checker's result on three cards (run for real; the checker used the solution functions so the result does not depend on your version). The sample card:</p>
<pre><code class="language-yaml">topic: Thư viện trường (mượn trả, nhắc hạn)
resourceGroup: rg-thuvien-lab5
tags: { owner: cuong, env: lab, cost: hoc }
registry: { name: acrthuvien7305, sku: Basic, adminUser: false }
images:
  - acrthuvien7305.azurecr.io/thuvien/api:1.0.0
  - acrthuvien7305.azurecr.io/thuvien/nhac-han:1.0.0
consumers:
  - { id: kubelet-aks, need: pull, how: managed-identity, role: AcrPull }
  - { id: pipeline-build, need: push, how: workload-identity-federation, role: AcrPush }
workload:
  namespace: thuvien
  serviceAccount: thuvien-api
  subject: system:serviceaccount:thuvien:thuvien-api
  startSeconds: 20
  startupProbe: { periodSeconds: 5, failureThreshold: 6 }
whyAks: Nhóm đã có hai dịch vụ cần chạy cạnh nhau và muốn tập kubectl, probe, workload identity như đi làm; chấp nhận trả tiền cụm trong lúc học
whenNotAks: Nếu chỉ còn một API và một việc theo giờ thì App Service có slot cộng Functions timer đã đủ, ít việc vận hành hơn nhiều
cleanup: az group delete --name rg-thuvien-lab5 --yes --no-wait</code></pre>
<p>The result on the sample card, on the empty card (showing what the checker demands) and on a sloppy card:</p>
<div class="out">kiểm moc5.example.yml
ĐẠT: thẻ Mốc 5 hợp lệ
exit 0</div>
<div class="out">kiểm moc5.yml
  - topic: ghi tên đề tài của bạn
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "owner" (cần đủ owner, env, cost)
  - tags: thiếu "env" (cần đủ owner, env, cost)
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - registry.name: 5–50 ký tự, chỉ chữ thường và số
  - registry.sku: Basic | Standard | Premium
  - registry.adminUser: phải là false (đăng nhập bằng danh tính Entra, không dùng tài khoản admin)
  - images: cần ít nhất 2 ảnh (có 0)
  - consumers: cần ít nhất 2 bên dùng registry với nhu cầu khác nhau (vd pull và push)
  - workload: cần namespace và serviceAccount
  - workload.subject: phải đúng system:serviceaccount::
  - workload.startSeconds: ghi số giây app của bạn cần để khởi động (lớn hơn 0)
  - whyAks: giải thích (&gt;= 40 ký tự) vì sao đề tài cần AKS
  - whenNotAks: nêu (&gt;= 40 ký tự) khi nào bạn sẽ chọn App Service hoặc Container Apps thay cho AKS
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 16 lỗi
exit 1</div>
<div class="out">kiểm moc5.bad.yml
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "env" (cần đủ owner, env, cost)
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - registry.name: 5–50 ký tự, chỉ chữ thường và số
  - registry.sku: Basic | Standard | Premium
  - registry.adminUser: phải là false (đăng nhập bằng danh tính Entra, không dùng tài khoản admin)
  - images: cần ít nhất 2 ảnh (có 1)
  - images: acrcuahang.azurecr.io/cuahang/web:latest → NOT_IN_REGISTRY
  - images: acrcuahang.azurecr.io/cuahang/web:latest → LATEST_TAG
  - consumers: cần ít nhất 2 bên dùng registry với nhu cầu khác nhau (vd pull và push)
  - consumer kubelet-aks: how phải là managed-identity hoặc workload-identity-federation (không mật khẩu dài hạn)
  - consumers: kubelet-aks → TOO_BROAD (role ghi là "AcrPush")
  - workload.subject: phải đúng system:serviceaccount:cuahang:web
  - workload: app cần 60s để khởi động nhưng startupProbe chỉ cho 30s (periodSeconds × failureThreshold)
  - whyAks: giải thích (&gt;= 40 ký tự) vì sao đề tài cần AKS
  - whenNotAks: nêu (&gt;= 40 ký tự) khi nào bạn sẽ chọn App Service hoặc Container Apps thay cho AKS
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 17 lỗi
exit 1</div>
<div class="callout ok"><p><strong>🎯 Done when (Milestone 5)</strong></p><ul><li><code>node check-moc5.mjs moc5.yml ./aks.mjs</code> prints its PASS line for the Milestone 5 card (the program's messages are in Vietnamese) with your fixed <code>aks.mjs</code></li><li><code>whyAks</code> and <code>whenNotAks</code> give at least one concrete reason from your topic (a component name, a number you measured or calculated yourself)</li><li>The README names at least one thing the checker cannot see</li></ul></div>

<h3>Part C — let the pipeline check again</h3>
<p>Push the folder to Azure Repos (lesson 0.1 created the organisation and project) or a repo you use, add <code>azure-pipelines.yml</code> at the repo root, then create a pipeline from this YAML file. The machine that runs it is chosen by the <code>pool:</code> block with the line <code>vmImage: ubuntu-24.04</code> (lines 5 and 6 of <code>azure-pipelines.yml</code>): that is a Microsoft-hosted agent. This lesson only uses the basic syntax (<code>trigger</code>, <code>pool</code>, <code>steps</code>); stages, environments and manual approvals belong to <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">chapter 9</a>.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

steps:
  - task: UseNode@1
    inputs:
      version: '22.x'
  - script: npm ci
    displayName: Install js-yaml from the lock file
  - script: node check-aks.mjs ./aks.mjs
    displayName: Lab 5 rules
  - script: node report-plan.mjs ./aks.mjs plan.fixed
    displayName: Plan report (fails the build while findings remain)
  - script: node check-moc5.mjs moc5.yml ./aks.mjs
    displayName: Milestone 5 card</code></pre>
<p>This is <code>js-yaml</code> reading the lesson's YAML files again, run for real on the authoring machine: no indentation errors, and the steps are read in the right order:</p>
<div class="out">azure-pipelines.yml: trigger, pool, steps
plan/labflow-api.yaml: apiVersion, kind, metadata, spec
plan/labflow-identity.yaml: apiVersion, kind, metadata
plan.fixed/labflow-api.yaml: apiVersion, kind, metadata, spec
plan.fixed/labflow-identity.yaml: apiVersion, kind, metadata
moc5.yml: topic, resourceGroup, tags, registry, images, consumers, workload, whyAks, whenNotAks, cleanup
moc5.example.yml: topic, resourceGroup, tags, registry, images, consumers, workload, whyAks, whenNotAks, cleanup
moc5.bad.yml: topic, resourceGroup, tags, registry, images, consumers, workload, whyAks, whenNotAks, cleanup
các bước pipeline: UseNode@1 | Install js-yaml from the lock file | Lab 5 rules | Plan report (fails the build while findings remain) | Milestone 5 card</div>
<div class="callout warn"><p><strong>A new organisation may not be allowed to run Microsoft's agents yet.</strong> If the first run says <code>No hosted parallelism has been purchased or granted</code>, your organisation has no free parallelism (jobs running at the same time) for Microsoft-hosted agents. You have two ways out: request the free grant through Microsoft's form (the form is linked from the Azure DevOps documentation on parallel jobs; you usually wait a few working days), or set up a self-hosted agent (an agent that runs on your own machine) and change <code>pool:</code> to <code>name: &lt;your-pool-name&gt;</code>. While you wait, run the three checkers on your own machine: the results are identical.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organisation) — on your machine you should see:</strong> the first run is usually <em>red</em>: the step "Lab 5 rules" is red while <code>aks.mjs</code> still has wrong functions, "Plan report" is red while <code>plan.fixed/</code> still has findings, "Milestone 5 card" is red while <code>moc5.yml</code> is still empty. If the pipeline says it needs permission on first use of a resource (pool, repo), choose <em>Permit</em> as the run page instructs. <strong>Done when:</strong> after you fix all three, the next run is green on all three steps. Building the real image and pushing it to ACR through a secret-free service connection is chapter 9's job; here the pipeline only runs checks.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the pipeline is red because <code>package-lock.json</code> is missing.</strong> The <code>npm ci</code> step only works when the repo contains <code>package-lock.json</code>; if you forgot to commit it (or <code>.gitignore</code> blocked it), the pipeline goes red at step 2 before any test, and the message mentions a "lock file" rather than the checkers. How to avoid it: after <code>npm install js-yaml@4</code>, run <code>git status</code> and make sure both <code>package.json</code> and <code>package-lock.json</code> are in the commit.</p></div>

<h3>Clean up and close Milestone 5</h3>
<p>At the end of the lab, delete the whole resource group in one command (the script passed <code>shellcheck</code>, result right below):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 5 — dọn: xoá cả resource group trong một lệnh.
set -euo pipefail
RG="rg-labflow-lab5"
az group delete --name "$RG" --yes --no-wait
echo "đã gửi lệnh xoá; kiểm sau vài phút: az group exists --name $RG (phải in false)"</code></pre>
<div class="out">shellcheck 0.11.0 lab-5.sh lab-5-sua.sh lab-5-down.sh
exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group delete … --no-wait</code> returns immediately (it does not wait for the deletion to finish). A few minutes later, <code>az group exists --name rg-labflow-lab5</code> prints <code>false</code>. If you still have an AKS cluster from an earlier lesson, it sits in another resource group: clean it with the <code>az group delete</code> command of that lesson. <strong>Done when:</strong> <code>az group exists</code> prints <code>false</code>, and your Cost Management page shows no resource of this lab.</p></div>

<h3>Marking scheme (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How it is marked</th></tr></thead>
<tbody>
<tr><td><code>imageProblems</code> correct (the ten tests of the <code>imageProblems</code> group pass)</td><td>1.5</td><td>Run <code>check-aks.mjs</code></td></tr>
<tr><td><code>registryProblems</code> correct: scope inheritance, telling missing from surplus, not counting rights at another registry</td><td>2</td><td>Fourteen tests pass</td></tr>
<tr><td><code>surgeNodes</code>, <code>upgradePath</code>, <code>clusterProblems</code> correct; you can recompute one <code>SURGE_EXCEEDS_QUOTA</code> example by hand</td><td>2</td><td>Eighteen tests pass + the calculation written in the README</td></tr>
<tr><td><code>workloadProblems</code> correct, without falsely flagging <code>JWT_SECRET_FILE</code></td><td>1.5</td><td>Eighteen tests pass</td></tr>
<tr><td>Exactly 22 findings on <code>plan/</code>; <code>plan.fixed/</code> has 0 findings and you can explain the order of the fixes</td><td>1</td><td><code>report-plan.mjs</code> on both folders</td></tr>
<tr><td>Part B: you saw the three codes and fixed until clean, and cleaned up the resource group (or explained clearly why not)</td><td>1</td><td>Screenshots of the audit before/after + <code>az group exists</code> printing <code>false</code></td></tr>
<tr><td>Milestone 5: the card passes <code>check-moc5.mjs</code>, <code>whyAks</code>/<code>whenNotAks</code> give concrete reasons for your topic (not generic)</td><td>1</td><td>Read the card</td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Add a new code.</strong> Write <code>PROBE_SAME_PATH</code>: liveness and readiness on the same path (when readiness can check dependencies such as the database, a liveness probe on the same path means a slow database makes the kubelet restart the container, which does not help). Read the Kubernetes page on probes and write the source and the date you read it in a comment before you believe me.</li>
<li><strong>Run the checker on a real read-only registry.</strong> Write a script that runs <code>az role assignment list --scope … --include-inherited</code> on a registry where you <em>only have Reader</em> (for example your class's, if the lecturer allows) and finds every <code>principalId</code> that is not in the user list. This is real intern work in the second week.</li>
<li><strong>Turn the upgrade plan into a schedule.</strong> Use <code>upgradePath</code> to print a schedule: one line per step, with the number of node-replacement rounds of each pool as <code>ceil(nodes / surge)</code> (the lab's estimate; lesson 5.2 says clearly this is not an AKS guarantee).</li>
<li><strong>Policy instead of reminders.</strong> Read <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5 Governance</a> and write (no need to run it) an idea for an Azure Policy that makes <code>ADMIN_USER_ENABLED</code> impossible from the start instead of being detected later. Note that Policy can block a <em>configuration</em> (admin user, tags) but it does not create quota: the VM limit is still something you ask Azure for.</li>
</ul>

<h3>Compared with cuongthai.com — and when you do not need this yet</h3>
<p>Today cuongthai.com runs on one VPS: Docker Compose holds the web, the API, PostgreSQL and Redis; images are built on the home machine, pushed to a registry, the VPS pulls them and swaps the containers; <code>deploy-nha.sh</code> is the only door for deploys; secrets live in <code>.env</code> on the VPS. There, <em>none</em> of the three things this lab checks exists: no pull/push rights split by role (one person holds the key), no step-by-step minor upgrade of a cluster, no identity chain from Pod to Key Vault (replaced by one <code>.env</code> file that only someone with SSH rights can read).</p>
<p>But cuongthai.com has needed the goal of the checker. On 18/08/2026 the backend image was built with the wrong Dockerfile (Alpine/musl base, Prisma engine for glibc): the build was green, the push was green, the swap was green, then the API restarted endlessly and was dead with 502 for about seven minutes. The lesson recorded then: "a green build does not mean the image runs" (the result was an extra check before pushing). <code>imageProblems</code> and the lab's other functions are that kind of check for an infrastructure plan: <em>a green plan does not mean the Pod will be able to read its secret</em>, and Part B exists because it looks at the real state, not just the drawing. And on 02/07/2026 production ran a half-built image without the route <code>/api/v1/gifs</code> and returned 404; the result was a smoke test that blocks 404 after each deploy. That smoke test is the "one person, one machine" version of <code>NO_READINESS_PROBE</code>: checking that what was just swapped in really answers.</p>
<p>When do you not yet need ACR + AKS? When one person deploys, the load fits one machine, a few seconds of interruption while swapping containers is acceptable, and you already have the discipline of "fixed image tags, one door for deploys". One VPS + Compose + a script is still enough, cheaper and far easier to read. They pay off when (a) many people or teams deploy and you need role-based permissions, (b) the client demands traceability, approval before production, and identities without long-lived passwords, (c) several services need to go up and down independently and heal themselves. Being able to say this in an interview shows you choose tools by the problem, not by fashion.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>The registry is a shared resource with an owner.</strong> Usually one registry per team in its own resource group with the tags <code>owner</code>/<code>env</code>/<code>cost</code>; rights are assigned to a <em>group</em>, not to individuals (lesson 2.2), and the registry admin account is always off (many places enforce this with Azure Policy).</li>
<li><strong>The pipeline pushes images with a federated identity, not a password.</strong> The service connection uses workload identity federation, with the role <code>AcrPush</code> at the registry scope (lesson 9.4). Developers usually have no direct push right to the production registry.</li>
<li><strong>Clusters do not use the Free tier for production</strong>, have an upgrade schedule one minor version at a time with a maintenance window, and VM quota is checked before an upgrade, because running out of quota midway is a classic upgrade failure.</li>
<li><strong>Interns usually receive Reader or Contributor on one resource group</strong> of the client's subscription, plus the Azure Kubernetes Service Cluster User Role to fetch the kubeconfig. First-week work is often reading: <code>az role assignment list</code>, <code>az acr repository show-tags</code>, <code>kubectl get pods</code>. A read-only checker like this lab is a good gift for the whole team.</li>
<li><strong>Outsourcing clients often ask for traceability:</strong> which version is running on the cluster, built from which commit, who approved it. A fixed tag or a digest, tied to a commit and a work item (lesson 8.3), is the answer; the tag <code>latest</code> is the fastest way to lose this ability.</li>
<li><strong>One clean-up command for a lab.</strong> Everything experimental goes in its own resource group tagged <code>env=lab</code>, deleted with <code>az group delete</code>, and the budget has an alert before you create the first resource.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How do you let an AKS cluster pull images from ACR without storing a registry password anywhere?"</strong></p>
<ul>
<li><em>Model answer:</em> Assign the role <code>AcrPull</code> on the registry to the cluster's kubelet identity (the identity the cluster uses to pull images). You can do it with <code>--attach-acr</code> when creating or updating the cluster. Turn off the registry admin account so no long-lived password remains.</li>
<li><em>Follow-up:</em> "Why not use the admin user, it is quicker?" Because it is one shared name/password pair, it cannot record who did what per identity, a leak loses access immediately, and it cannot be revoked per party.</li>
<li><em>Common mistake:</em> saying "create an imagePullSecret holding the password" as the only way; or assigning AcrPush to the cluster "to be safe".</li>
</ul>
<p><strong>2. (Fresher) "A Pod uses workload identity but its call to Key Vault is refused. In what order do you check?"</strong></p>
<ul>
<li><em>Model answer:</em> Follow the chain from the Pod to Key Vault: does the Pod use the right ServiceAccount and the label <code>azure.workload.identity/use</code>; does the ServiceAccount have the right client-id annotation; does the federated credential match the issuer, the subject (namespace and ServiceAccount name) and the audience; does the identity have a role that reads secrets on the Key Vault; only then think about role propagation delay.</li>
<li><em>Follow-up:</em> "Why does a wrong namespace in the subject break things without a syntax error?" Because Entra ID only compares strings with the registered federated credential; it does not know which namespace you "meant".</li>
<li><em>Common mistake:</em> jumping straight to giving the identity Owner "to be safe", which is wrong at the root and then masked by surplus rights.</li>
</ul>
<p><strong>3. (1–2 years) "The cluster is on 1.33 and the client wants 1.35. How do you plan it?"</strong></p>
<ul>
<li><em>Model answer:</em> If the cluster is not LTS, go one minor at a time (1.33 → 1.34 → 1.35); at each step upgrade the control plane first and then each node pool (a pool may not be newer than the control plane). Check that VM quota is enough for the extra surge nodes before starting, choose a sensible surge (percentages round up), try it on a staging cluster, set a maintenance window, and have a plan for when a pool gets stuck.</li>
<li><em>Follow-up:</em> "Why not jump straight there to save time?" A non-LTS cluster may not skip minor versions; LTS is different (but comes with the Premium tier). The details of the PodDisruptionBudget (a limit on how many Pods may be down at once) are learned properly in the Kubernetes course.</li>
<li><em>Common mistake:</em> not asking about quota, or forgetting that a Free cluster carries no SLA commitment.</li>
</ul>
<p><strong>4. (3+ years) "When would you advise NOT using AKS?"</strong></p>
<ul>
<li><em>Model answer:</em> When there are only one or two simple web services (App Service with slots or Container Apps is enough, with much less operational work), when the team has nobody who can operate Kubernetes out of hours, or when the cost of running the cluster outweighs the benefit. Choose AKS when you need the real Kubernetes API, the tooling ecosystem around it, or a shared deployment model for many services.</li>
<li><em>Follow-up:</em> "What do you measure 'worth it' by?" The number of services, the number of teams, the need to customise networking/scheduling, operating skills, and the opportunity cost: the time the team spends feeding a cluster instead of building features.</li>
<li><em>Common mistake:</em> "Kubernetes is the standard so use it everywhere", or the opposite, "Kubernetes is too complex, never use it"; both ignore the context.</li>
</ul>

<h3>✅ Reference solution (read only after you've done it)</h3>
<p>This is the complete <code>aks.solution.mjs</code>. The five functions marked <code>[SỬA]</code> are the parts that differ from the starter:</p>
<pre><code class="language-javascript">// aks.mjs — bộ kiểm kế hoạch ACR + AKS của LabFlow (Lab 5). Bản LỜI GIẢI.
// Mọi quy tắc là quy tắc CỦA LAB, rút từ bài 5.1–5.3 — không phải Azure thật; mỗi hàm ghi ý của trang tài liệu nó dựa vào.

export const AUDIENCE = 'api://AzureADTokenExchange';
export const NAME_RE = /^[a-z0-9]{5,50}$/;
export const ACR_ROLES = { AcrPull: ['pull'], AcrPush: ['pull', 'push'], AcrDelete: ['delete'] };
export const NEED = { pull: ['pull'], push: ['pull', 'push'], delete: ['delete'] };
export const TAG_KEYS = ['owner', 'env', 'cost'];

// [SỬA 1] tên ảnh &lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;@&lt;digest&gt;. Tên registry 5–50 chữ thường/số; tag trôi nổi (latest, hoặc không ghi tag) thì không biết đang chạy bản nào; digest thì bất biến.
export function imageProblems(ref, loginServer) {
  const out = [];
  const [truocDigest, digest = null] = ref.split('@');
  const slash = truocDigest.indexOf('/');
  const host = slash &lt; 0 ? '' : truocDigest.slice(0, slash);
  const phanCon = slash &lt; 0 ? truocDigest : truocDigest.slice(slash + 1);
  const c = phanCon.lastIndexOf(':');
  const tag = c &gt;= 0 ? phanCon.slice(c + 1) : null;
  if (host.endsWith('.azurecr.io')) {
    if (!NAME_RE.test(host.slice(0, -'.azurecr.io'.length))) out.push('BAD_REGISTRY_NAME');
    else if (host !== loginServer) out.push('NOT_IN_REGISTRY');
  } else out.push('NOT_IN_REGISTRY');
  if (!digest) {
    if (tag === null) out.push('NO_TAG');
    else if (tag === 'latest') out.push('LATEST_TAG');
  }
  return out;
}

// [SỬA 2] trang container-registry-roles: AcrPull = pull; AcrPush = push + pull; AcrDelete = xoá. Gán ở cấp trên thì kế thừa xuống registry.
// ID tài nguyên Azure thường không phân biệt hoa thường ⇒ so sánh sau khi đưa về chữ thường.
const trong = (cha, con) =&gt; { const a = cha.toLowerCase(), b = con.toLowerCase(); return b === a || b.startsWith(a + '/'); };
export function registryProblems(reg) {
  const out = [];
  if (reg.adminUserEnabled) out.push({ code: 'ADMIN_USER_ENABLED', subject: reg.name });
  if (reg.anonymousPullEnabled) out.push({ code: 'ANONYMOUS_PULL_ON', subject: reg.name });
  for (const c of reg.consumers) {
    const duoc = new Set(reg.assignments.filter((a) =&gt; a.who === c.id &amp;&amp; trong(a.scope, reg.scope)).flatMap((a) =&gt; ACR_ROLES[a.role] ?? []));
    const can = NEED[c.need];
    if (can.some((x) =&gt; !duoc.has(x))) out.push({ code: 'MISSING_ACCESS', subject: c.id });
    else if ([...duoc].some((x) =&gt; !can.includes(x))) out.push({ code: 'TOO_BROAD', subject: c.id });
  }
  return out;
}

// [SỬA 3] trang upgrade-aks-node-pools-rolling: surge mặc định 1; phần trăm làm tròn LÊN. Trang upgrade-aks-control-plane: cụm không-LTS không nhảy cóc bản minor.
export function surgeNodes(maxSurge, nodes) {
  if (maxSurge === undefined || maxSurge === null) return 1;
  const s = String(maxSurge);
  return s.endsWith('%') ? Math.ceil((nodes * Number(s.slice(0, -1))) / 100) : Number(s);
}
const minor = (v) =&gt; Number(v.split('.')[1]);
export function upgradePath(c) {
  const tu = minor(c.controlPlaneVersion), den = minor(c.target);
  if (den &lt;= tu) return [];
  if (c.lts) return [&#96;1.&#36;{den}&#96;];
  return Array.from({ length: den - tu }, (_, i) =&gt; &#96;1.&#36;{tu + 1 + i}&#96;);
}
// so sánh phiên bản theo TỪNG SỐ (chuỗi "1.9.2" &gt; "1.10.0" là sai)
export function cmpVersion(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) { const d = (x[i] ?? 0) - (y[i] ?? 0); if (d) return d; }
  return 0;
}

// [SỬA 4] control plane phải &gt;= mọi node pool; production không nên ở bậc Free (không có SLA bồi thường); nodeSelector phải khớp nhãn của một pool;
// quy tắc của lab: mỗi lần chỉ nâng MỘT pool, nên đỉnh = tổng số nút hiện có + surge lớn nhất, và không được vượt quota VM của bạn.
export function clusterProblems(c, nodeSelector = {}) {
  const out = [];
  if (c.env === 'production' &amp;&amp; c.tier === 'free') out.push({ code: 'PROD_ON_FREE_TIER', subject: c.name });
  if (c.plannedSteps &amp;&amp; c.plannedSteps.join() !== upgradePath(c).join()) out.push({ code: 'UPGRADE_SKIPS_MINOR', subject: c.name });
  for (const p of c.pools) if (cmpVersion(p.version, c.controlPlaneVersion) &gt; 0) out.push({ code: 'POOL_AHEAD_OF_CONTROL_PLANE', subject: p.name });
  const tong = c.pools.reduce((n, p) =&gt; n + p.nodes, 0);
  const surge = Math.max(...c.pools.map((p) =&gt; surgeNodes(p.maxSurge, p.nodes)));
  if (tong + surge &gt; c.quotaVms) out.push({ code: 'SURGE_EXCEEDS_QUOTA', subject: c.name });
  for (const [k, v] of Object.entries(nodeSelector)) if (!c.pools.some((p) =&gt; p.labels?.[k] === v)) out.push({ code: 'NODESELECTOR_NO_POOL', subject: &#96;&#36;{k}=&#36;{v}&#96; });
  return out;
}

// Ngân sách khởi động (giây) trước khi kubelet giết container: có startupProbe thì dùng nó, không thì dùng liveness. Mặc định của Kubernetes: period 10, failureThreshold 3, initialDelay 0.
// Xấp xỉ (bỏ timeoutSeconds). Không có probe nào thì không ai giết ⇒ vô hạn.
export function startBudget(c) {
  const p = c.startupProbe ?? c.livenessProbe;
  if (!p) return Infinity;
  return (p.initialDelaySeconds ?? 0) + (p.periodSeconds ?? 10) * (p.failureThreshold ?? 3);
}

// [SỬA 5] workload identity (đường SDK): ServiceAccount có annotation client-id; Pod có nhãn use=true và dùng đúng ServiceAccount;
// federated credential khớp CHÍNH XÁC issuer, subject, audience; Key Vault chỉ cho quyền đọc; bí mật không nằm trong manifest; có readiness; đủ thời gian khởi động.
export function workloadProblems(w) {
  const out = [];
  const add = (code, subject) =&gt; out.push({ code, subject });
  const sa = w.sa, pod = w.deployment.spec.template, spec = pod.spec, c = spec.containers[0];
  const dung = spec.serviceAccountName ?? 'default';
  if (dung !== sa.metadata.name) add('WRONG_SERVICE_ACCOUNT', dung);
  if (!sa.metadata.annotations?.['azure.workload.identity/client-id']) add('NO_CLIENT_ID_ANNOTATION', sa.metadata.name);
  if (pod.metadata?.labels?.['azure.workload.identity/use'] !== 'true') add('NO_WI_LABEL', w.deployment.metadata.name);
  const subject = &#96;system:serviceaccount:&#36;{sa.metadata.namespace}:&#36;{sa.metadata.name}&#96;;
  if (w.fic.subject !== subject) add('SUBJECT_MISMATCH', w.fic.subject);
  if (w.fic.issuer !== w.oidcIssuer) add('ISSUER_MISMATCH', w.fic.issuer);
  if (!(w.fic.audiences ?? []).includes(AUDIENCE)) add('AUDIENCE_MISMATCH', (w.fic.audiences ?? []).join(','));
  if (['Key Vault Secrets Officer', 'Key Vault Administrator'].includes(w.kvRole)) add('KV_WRITE_ROLE', w.kvRole);
  // Quy tắc đơn giản hoá của lab (không phải danh sách vai trò đầy đủ của Azure): ngoài ba vai trò đọc được đã biết
  // (Secrets User; Officer và Administrator đã bị bắt ở nhánh trên) thì coi là không đọc được bí mật.
  // Vai trò tuỳ biến có quyền getSecret sẽ bị gắn nhầm nhãn này.
  else if (w.kvRole !== 'Key Vault Secrets User') add('KV_CANNOT_READ', w.kvRole);
  for (const e of c.env ?? []) if (e.value !== undefined &amp;&amp; /PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL/i.test(e.name) &amp;&amp; !/_FILE$/.test(e.name)) add('PLAIN_SECRET_ENV', e.name);
  if (!c.readinessProbe) add('NO_READINESS_PROBE', c.name);
  if (startBudget(c) &lt; w.appStartSeconds) add('START_BUDGET_TOO_SMALL', c.name);
  return out;
}

// Phần viết sẵn: gom kết quả để báo cáo.
export function planProblems(p) {
  const nodeSelector = p.deployment.spec.template.spec.nodeSelector ?? {};
  const out = [];
  for (const ref of p.registry.images) for (const code of imageProblems(ref, p.registry.loginServer)) out.push({ area: 'image', code, subject: ref });
  for (const f of registryProblems(p.registry)) out.push({ area: 'registry', ...f });
  for (const f of clusterProblems(p.cluster, nodeSelector)) out.push({ area: 'cluster', ...f });
  for (const f of workloadProblems({ sa: p.sa, deployment: p.deployment, fic: p.fic.credential, oidcIssuer: p.fic.oidcIssuer, kvRole: p.fic.kvRole, appStartSeconds: p.fic.appStartSeconds })) out.push({ area: 'workload', ...f });
  return out;
}</code></pre>
<p>The checker on the solution, run for real on the authoring machine (the last group and the summary line):</p>
<div class="out">…
workloadProblems
  ok    khối lượng sạch
  ok    Pod dùng ServiceAccount default
  ok    ServiceAccount thiếu annotation client-id
  ok    Pod thiếu nhãn azure.workload.identity/use
  ok    nhãn use phải là chuỗi "true"
  ok    subject sai namespace
  ok    issuer của cụm khác
  ok    audience sai
  ok    Key Vault Secrets Officer là quyền GHI
  ok    Reader không đọc được ruột bí mật
  ok    mật khẩu viết thẳng vào env
  ok    biến *_FILE chỉ là đường dẫn tệp, không phải bí mật
  ok    bí mật lấy từ Secret (valueFrom) thì được
  ok    thiếu readinessProbe
  ok    startupProbe 5s × 12 = 60s đủ cho app khởi động 45s
  ok    chỉ liveness mặc định: 10s × 3 = 30s &lt; 45s
  ok    initialDelaySeconds cộng vào ngân sách
  ok    không probe nào thì không ai giết

Tất cả 60 phép thử ĐẠT
exit 0</div>
<p>Points to remember: (1) <code>imageProblems</code> examines the <em>host</em> first, because a wrong registry name (capital letters) gives a single root error and does not add <code>NOT_IN_REGISTRY</code>; (2) <code>registryProblems</code> returns <code>MISSING_ACCESS</code> before <code>TOO_BROAD</code> because missing access is what stops the system running while surplus access has not exploded yet; (3) a prefix that merely looks alike (<code>acrlabflow48211</code>) is not a "parent": the comparison must include the <code>/</code>; (4) compare versions number by number because <code>"1.9.2" &gt; "1.10.0"</code> when compared as strings; (5) a name ending in <code>_FILE</code> holds a file path, not a secret.</p>
<p><code>plan/</code> fixed into <code>plan.fixed/</code>: this is <code>diff -r -x '*.json' plan plan.fixed</code> run for real (the YAML part; the changes in the JSON files are described right below):</p>
<div class="out">diff -r -x *.json plan/labflow-api.yaml plan.fixed/labflow-api.yaml
14a15
&gt;         azure.workload.identity/use: "true"
15a17
&gt;       serviceAccountName: labflow-api
20c22
&lt;           image: acrlabflow4821.azurecr.io/labflow/api:latest
---
&gt;           image: acrlabflow4821.azurecr.io/labflow/api:1.4.2
24,25d25
&lt;             - name: DB_PASSWORD
&lt;               value: "doi-sau"
27a28,33
&gt;           startupProbe:
&gt;             httpGet:
&gt;               path: /healthz
&gt;               port: 3000
&gt;             periodSeconds: 5
&gt;             failureThreshold: 12
30a37,40
&gt;               port: 3000
&gt;           readinessProbe:
&gt;             httpGet:
&gt;               path: /readyz
diff -r -x *.json plan/labflow-identity.yaml plan.fixed/labflow-identity.yaml
5a6,7
&gt;   annotations:
&gt;     azure.workload.identity/client-id: "&lt;managed-identity-client-id&gt;"</div>
<p>Changes in the three JSON files (<code>diff</code> skips them because reformatting changes many lines): <code>registry.json</code> turns off the admin user, changes the <code>AcrPush</code> of <code>webapp-mi</code> into <code>AcrPull</code>, adds <code>AcrPull</code> for <code>nguoi-moi</code>, moves the rights of <code>bao-cao-job</code> to this registry, moves every assignment to the registry scope (the narrowest possible), and changes the image list to fixed tags plus one image by digest; <code>cluster.json</code> raises the tier to standard, makes <code>plannedSteps</code> equal <code>["1.34", "1.35"]</code>, lowers the <code>apps</code> pool version to 1.33.4, corrects the label <code>lab-flow</code> to <code>labflow</code> and changes <code>quotaVms</code> from 10 to 12 <em>on the assumption</em> that you asked for and were granted a quota increase (see just below); <code>federation.json</code> changes the role to <code>Key Vault Secrets User</code>, the subject to <code>system:serviceaccount:labflow:labflow-api</code> and the audience to <code>api://AzureADTokenExchange</code>. One last decision worth stating: <code>quotaVms</code> is <em>the limit you have already been granted</em>, for example after a quota-increase ticket was approved, not a number you type so that the checker goes quiet. Editing the number in the file creates no extra VM. In reality you submit a quota-increase request and write 12 only once it is confirmed; the checker only says "with this plan you will run short". If it is not approved yet, a fix that does not "invent" quota is to lower <code>maxSurge</code> of the <code>apps</code> pool from <code>33%</code> to <code>1</code> (VM peak = 9 + 1 = 10, which fits the old limit) or to reduce the node count of a pool; in exchange, the upgrade takes longer.</p>
<p>The report on <code>plan.fixed/</code>, run for real:</p>
<div class="out">sạch: không phát hiện nào
exit 0</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node check-aks.mjs ./aks.mjs</code> and write down how many tests pass before you change anything.</li>
<li>Fix <code>surgeNodes</code> and <code>upgradePath</code> (the two shortest functions) and run again: the surge/upgrade group must be all green.</li>
<li>Fix the other three; stop when the summary says all 60 tests pass. Run <code>node report-plan.mjs ./aks.mjs plan</code> and compare with the 22 findings above.</li>
<li>Open <code>moc5.yml</code>, fill in the card for your topic, and run <code>node check-moc5.mjs moc5.yml ./aks.mjs</code> until it prints its PASS line.</li>
</ol><p><strong>Done when:</strong> <code>check-aks.mjs</code> reports that all 60 tests pass and <code>check-moc5.mjs</code> prints its PASS line.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">registry</span><span class="v">A place that stores and serves container images; on Azure it is Azure Container Registry (ACR).</span></div>
<div class="kv"><span class="k">digest</span><span class="v">The immutable hash of an image; a tag can be pointed at another image, a digest cannot.</span></div>
<div class="kv"><span class="k">kubelet identity</span><span class="v">The managed identity the nodes use to pull images; giving it AcrPull is how a cluster pulls images without a password.</span></div>
<div class="kv"><span class="k">surge</span><span class="v">The number of extra nodes created temporarily to replace old nodes gradually; needs VM quota, default 1, percentages round up.</span></div>
<div class="kv"><span class="k">federated credential</span><span class="v">A setting on an Azure identity saying "trust tokens from this issuer, this subject, this audience"; no secret is involved.</span></div>
<div class="kv"><span class="k">startupProbe</span><span class="v">A test for slow-starting apps: until it passes, liveness does not run; budget ≈ periodSeconds × failureThreshold.</span></div>
<div class="kv"><span class="k">readinessProbe</span><span class="v">A test that decides whether the Pod may receive traffic; failing it removes the Pod from the Service but does not kill it.</span></div>
<div class="kv"><span class="k">least privilege</span><span class="v">Grant only the actions a user needs; <code>TOO_BROAD</code> is the code that catches a violation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Container images should have a fixed tag or a digest; <code>latest</code> and "no tag written" lose traceability and rollback.</li>
<li>Rights on a registry are the union of the roles at every scope that contains it; check both directions: missing (<code>MISSING_ACCESS</code>) and surplus (<code>TOO_BROAD</code>), and turn the admin account off.</li>
<li>An AKS upgrade is a plan with formulas: one minor at a time for a normal cluster, control plane first, surge rounded up and covered by quota.</li>
<li>The Pod → Key Vault identity chain has six links; subject, issuer and audience must match character for character; secrets do not live in the manifest.</li>
<li>A checker is only as right as its rules: say which rules are Azure's and which are the lab's, and check the real state, not just the drawing.</li>
<li>One VPS + Compose + a script is still enough for one person with a moderate load; ACR + AKS pays off with many people, a client demanding traceability, or many services that must scale independently.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Container Registry — official documentation</span><span class="lc-sub">Roles, authentication, SKUs, tags and cleaning up images: the basis of <code>imageProblems</code> and <code>registryProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Kubernetes Service — official documentation</span><span class="lc-sub">Upgrades, node pools, workload identity and probes: the basis of <code>clusterProblems</code> and <code>workloadProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Workload identity federation</span><span class="lc-sub">Why issuer, subject and audience must match exactly and no long-lived secret is needed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">AWS and Azure service comparison</span><span class="lc-sub">The official comparison table behind the table at the top of the lesson.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — command reference</span><span class="lc-sub">Look up <code>az acr</code>, <code>az role assignment</code>, <code>az aks</code> and how to use <code>--query</code>.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Lab và Mốc dự án 5</span>
<h2>Lab 5: để máy đọc kế hoạch ACR + AKS của LabFlow và bắt lỗi trước khi cụm chạy</h2>
<p class="lead">Lab này gộp ba bài của chương 5 (kho ảnh ACR, cụm AKS, deploy lên AKS với workload identity) thành một việc giống tuần đầu đi làm: nhận một bản nháp "LabFlow chạy thế nào trên container của Azure", viết năm hàm kiểm để máy chỉ ra chỗ ảnh trôi nổi, chỗ cấp quyền thừa hoặc thiếu, chỗ kế hoạch nâng cấp tự cắn mình, chỗ chuỗi danh tính của Pod bị đứt. Phần A làm trên máy bạn, không cần tài khoản. Phần B dựng một registry nhỏ trên tài khoản của bạn, cố ý đặt sai ba chỗ rồi để bộ kiểm đọc trạng thái thật. Cuối cùng bạn nộp Mốc dự án 5: thẻ "registry, ai được làm gì, workload chạy ra sao" cho đề tài của bạn.</p>

<h3>Lộ trình tối thiểu — làm theo thứ tự này, đừng đọc hết trước</h3>
<p>Bài có chín tệp lớn, nhưng phần có giá trị nhất là <em>năm hàm [SỬA]</em> trong <code>aks.mjs</code>. Đi đường ngắn này, dừng ở mốc nào cũng đã học được thứ đáng học:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép 2 tệp</span><span class="lz-d"><code>aks.mjs</code> (mã khởi đầu) và <code>check-aks.mjs</code>. Cần thêm thư mục <code>plan/</code> chỉ khi chạy <code>report-plan.mjs</code> ở bước sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phần A</span><span class="lz-d">Chạy <code>node check-aks.mjs ./aks.mjs</code>, sửa từng hàm tới khi xanh 60/60. Đây là lõi của lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần B, Mốc 5, Phần C</span><span class="lz-d">Chỉ sau khi Phần A xanh: chép các tệp còn lại, kiểm đồ thật, nộp thẻ Mốc 5, rồi để pipeline chấm lại.</span></div>
</div>
<p>Trong mục "Các tệp của lab", tệp nào ghi <strong>[chỉ chép, không cần đọc]</strong> thì cứ chép nguyên văn và chạy; đừng dừng lại đọc từng dòng. Tệp ghi <strong>[đọc kỹ]</strong> là nơi bạn học.</p>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu số đo cảm biến). Sau ba tuần thử nghiệm container, nhóm có một thư mục <code>plan/</code> gồm: kho ảnh và danh sách "ai được làm gì với kho" (<code>registry.json</code>), mô tả cụm (<code>cluster.json</code>), một Deployment và một ServiceAccount của Kubernetes (hai tệp YAML), và thông tin danh tính (<code>federation.json</code>). Trưởng nhóm nhắn: "Thứ Sáu anh ký cho phép chạy thử trên cụm của khách. Anh không dám ký bản nháp này. Em viết giúp anh một bộ kiểm: máy đọc bản nháp và nói chỗ nào ảnh không biết là bản nào, chỗ nào cấp quyền sai, chỗ nào kế hoạch nâng cấp không chạy nổi. Chiều anh duyệt."</p>
<p>Liên tưởng đời thường: trước khi khai trương một toà nhà, người quản lý đi một vòng với bản danh sách. "Kho hàng ghi 'hàng mới nhất' chứ không ghi mã lô, sau này ai biết đang giao lô nào?" "Anh bảo vệ chỉ cần mở cửa nhận hàng nhưng thẻ lại mở được cả két." "Thang máy nâng cấp từng tầng mà kế hoạch ghi nhảy cóc ba tầng." "Thẻ nhân viên tạm cấp cho phòng 'labflow' nhưng giấy uỷ quyền ghi phòng 'labflow-prod'." Bạn viết bộ kiểm là đóng vai người cầm danh sách đó, nhưng để máy đi thay.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết năm hàm kiểm</span><span class="lz-d">Tệp <code>aks.mjs</code>: tên ảnh, quyền trên registry, nâng cấp và quota của cụm, cụm có khớp manifest không, chuỗi danh tính + probe của Pod.</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Kiểm đồ thật</span><span class="lz-d">Dựng registry Basic, một danh tính, một ảnh trên tài khoản của bạn; cố ý đặt sai ba chỗ; xuất JSON; để <code>audit-live.mjs</code> bắt.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 5</span><span class="lz-t">Thẻ <code>moc5.yml</code></span><span class="lz-d">Registry, ảnh, bên dùng registry, workload và lý do chọn (hoặc không chọn) AKS cho đề tài của bạn, qua <code>check-moc5.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Pipeline kiểm lại</span><span class="lz-d">Đẩy lên kho, để Azure Pipelines chạy lại các bộ kiểm, rồi xoá cả resource group.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-5-lab-7">Cloud AWS — 7.5 Lab chương 7 + câu hỏi phỏng vấn</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">7.4 Chọn: EC2 vs ECS vs EKS vs App Runner</a>: bạn đã từng gom một chương container (kho ảnh ECR, chạy container) thành lab và đã đứng trước câu hỏi "chạy ở đâu". Hôm nay bạn làm lại đúng việc đó với đồ của Azure, nên bài không dạy lại khái niệm registry hay container; nó chỉ bắt bạn dùng các quy tắc <em>riêng của Azure</em> ở ba bài trước.</p></div>

<h3>Bạn mang gì từ ba bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở hàm</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1 ACR</a></td><td>Tên registry 5–50 ký tự chữ thường/số, duy nhất. Tag là thứ di chuyển được, digest thì không. Ba vai trò dữ liệu: AcrPull (kéo), AcrPush (đẩy và kéo), AcrDelete (xoá). Gán vai trò ở cấp cha (resource group, subscription) thì kế thừa xuống registry. Tài khoản admin của registry là mật khẩu dài hạn: để tắt.</td><td><code>imageProblems</code>, <code>registryProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2 AKS</a></td><td>Control plane (bộ điều khiển cụm) do Azure lo; bạn lo node pool (nhóm máy chạy Pod). Cụm không-LTS không được nhảy cóc bản minor khi nâng cấp; control plane phải mới hơn hoặc bằng mọi node pool. Surge là số nút phụ dựng thêm lúc nâng cấp, mặc định 1, phần trăm làm tròn lên, và cần quota VM. Bậc Free không có SLA có bồi thường.</td><td><code>surgeNodes</code>, <code>upgradePath</code>, <code>clusterProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">5.3 Deploy lên AKS</a></td><td>Workload identity (danh tính cho khối lượng chạy): ServiceAccount có annotation <code>azure.workload.identity/client-id</code>, Pod có nhãn <code>azure.workload.identity/use: "true"</code>, federated credential khớp <em>chính xác</em> issuer, subject <code>system:serviceaccount:&lt;namespace&gt;:&lt;tên&gt;</code> và audience <code>api://AzureADTokenExchange</code>. Key Vault chỉ cho quyền đọc. Probe (khám sức khoẻ) startup, liveness, readiness.</td><td><code>workloadProblems</code></td></tr>
</tbody>
</table>
<p>Bảng đối chiếu cả chương trong một dòng mỗi thứ (theo bảng so sánh dịch vụ AWS ↔ Azure chính thức trên Microsoft Learn; "gần giống" chứ không "giống hệt"):</p>
<table>
<thead><tr><th>Việc bạn cần</th><th>AWS (bạn đã học)</th><th>Azure (chương 5)</th><th>Chỗ khác đáng nhớ</th></tr></thead>
<tbody>
<tr><td>Kho ảnh container</td><td>ECR</td><td>Azure Container Registry (ACR)</td><td>Quyền kéo/đẩy là vai trò Azure gán ở một phạm vi; hai bậc SKU cao hơn có thêm tính năng</td></tr>
<tr><td>Kubernetes có người quản</td><td>EKS</td><td>AKS</td><td>Node resource group riêng, bậc Free/Standard/Premium, tích hợp Entra ID</td></tr>
<tr><td>Cho Pod một danh tính cloud</td><td>IRSA (IAM Roles for Service Accounts)</td><td>Workload identity trên AKS</td><td>Khớp bằng ba trường issuer/subject/audience của federated credential</td></tr>
<tr><td>Bí mật đưa vào Pod</td><td>Secrets Manager + driver CSI</td><td>Key Vault + Secrets Store CSI driver</td><td>Key Vault dùng RBAC; hai vai trò đọc (<em>Secrets User</em>) và ghi (<em>Secrets Officer</em>) tách nhau</td></tr>
<tr><td>Cửa vào từ internet</td><td>Load balancer/ingress của AWS</td><td>Ingress (add-on application routing, Application Gateway for Containers…)</td><td>Chọn kiểu ingress là quyết định riêng ở bài 5.3</td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chạy thật ở máy soạn</span><span class="lz-v">Mọi khối <em>output</em> trong bài này: bộ kiểm Node (<code>check-aks.mjs</code>, <code>report-plan.mjs</code>, <code>audit-live.mjs</code>, <code>check-moc5.mjs</code>), <code>az … --help</code> của Azure CLI 2.93.0, <code>js-yaml</code>, <code>shellcheck</code>, <code>diff</code>. Máy soạn không đăng nhập Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Mô phỏng quy tắc</span><span class="lz-v">Năm hàm bạn viết là <em>quy tắc của lab</em> rút từ bài 5.1–5.3, không phải Azure thật: Azure không tự cấm "tag latest", và công thức đỉnh VM lúc nâng cấp (tổng nút + surge lớn nhất) là ước lượng của lab với giả định mỗi lần chỉ nâng một pool.</span></div>
  <div class="lz-layer"><span class="lz-k">Lệnh cho bạn gõ</span><span class="lz-v">Mọi lệnh <code>az …</code> chạm tài khoản (Phần B). Bài không bịa kết quả của chúng; sau mỗi khối lệnh có đoạn "Chưa chạy trong bài — trên máy bạn, cần thấy" tả bằng lời.</span></div>
</div>
<div class="note-ct">Hai thư mục <code>live.sample-truoc/</code> và <code>live.sample-sau/</code> là dữ liệu <em>soạn tay</em> theo đúng hình dạng mà các câu <code>--query</code> của Phần B sẽ cho ra; chương trình đọc chúng là thật, nhưng bản thân dữ liệu không phải trích từ một tài khoản Azure nào. Mọi tên (<code>acrlabflow4821</code>, <code>SUB</code>, issuer <code>demo.oic.example</code>) là giả.</div>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><strong><code>imageProblems(ref, loginServer)</code></strong>: với một tên ảnh <code>&lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;@&lt;digest&gt;</code> trả danh sách mã: <code>BAD_REGISTRY_NAME</code> (tên registry có chữ hoa, gạch ngang hoặc ngoài 5–50 ký tự), <code>NOT_IN_REGISTRY</code> (ảnh nằm ở registry khác, ví dụ <code>ghcr.io</code>), <code>NO_TAG</code> (không ghi tag, ngầm là <code>latest</code>) và <code>LATEST_TAG</code>. Có digest thì ảnh bất biến, không báo tag.</li>
<li><strong><code>registryProblems(reg)</code></strong>: báo <code>ADMIN_USER_ENABLED</code>, <code>ANONYMOUS_PULL_ON</code>, và cho từng bên dùng registry: <code>MISSING_ACCESS</code> (thiếu quyền cần có) hoặc <code>TOO_BROAD</code> (có quyền thừa). Gán ở cấp cha kế thừa xuống registry; gán ở registry khác không tính; so sánh ID tài nguyên không phân biệt hoa thường.</li>
<li><strong><code>surgeNodes(maxSurge, nodes)</code> và <code>upgradePath(cluster)</code></strong>: số nút phụ lúc nâng cấp (mặc định 1, phần trăm làm tròn LÊN) và danh sách bước minor phải đi (cụm thường đi từng bước, cụm LTS nhảy thẳng).</li>
<li><strong><code>clusterProblems(cluster, nodeSelector)</code></strong>: báo <code>PROD_ON_FREE_TIER</code>, <code>UPGRADE_SKIPS_MINOR</code>, <code>POOL_AHEAD_OF_CONTROL_PLANE</code> (so phiên bản theo từng SỐ), <code>SURGE_EXCEEDS_QUOTA</code> và <code>NODESELECTOR_NO_POOL</code>.</li>
<li><strong><code>workloadProblems(w)</code></strong>: báo đứt ở chuỗi danh tính (<code>WRONG_SERVICE_ACCOUNT</code>, <code>NO_CLIENT_ID_ANNOTATION</code>, <code>NO_WI_LABEL</code>, <code>SUBJECT_MISMATCH</code>, <code>ISSUER_MISMATCH</code>, <code>AUDIENCE_MISMATCH</code>), vai trò Key Vault (<code>KV_WRITE_ROLE</code>, <code>KV_CANNOT_READ</code>), bí mật viết thẳng vào manifest (<code>PLAIN_SECRET_ENV</code>) và probe (<code>NO_READINESS_PROBE</code>, <code>START_BUDGET_TOO_SMALL</code>).</li>
<li><strong>Đọc báo cáo và sửa kế hoạch</strong>: chạy <code>report-plan.mjs</code>, xếp các phát hiện theo mức ưu tiên (thứ làm lộ quyền hoặc làm cụm chết trước, thứ chỉ làm khó đọc sau), sửa thư mục <code>plan/</code> thành bản <code>plan.fixed/</code> sạch.</li>
</ol>

<h3>Các tệp của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p>Bài này tự đủ: mọi tệp bộ kiểm nằm ngay dưới đây. Cần Node 22 trở lên. Tạo thư mục làm việc (ví dụ <code>lab5/</code>), vào đó chạy <code>npm init -y</code> rồi <code>npm install js-yaml@4</code> (hai bộ kiểm đọc YAML cần gói này). Hai lệnh đó tạo <code>package.json</code> và <code>package-lock.json</code>: <strong>commit cả hai</strong> cùng mã, vì pipeline ở Phần C chạy <code>npm ci</code> và lệnh này chỉ chạy khi có <code>package-lock.json</code>. Máy soạn của bài dùng <code>js-yaml</code> 4.2.0. Tạo thư mục con <code>plan/</code> và chép năm tệp đầu vào:</p>
<p><strong>1. <code>plan/registry.json</code></strong> <strong>[đọc kỹ]</strong> — kho ảnh, ai là bên dùng (<code>consumers</code>, kèm nhu cầu <code>need</code>), ai đã được gán vai trò gì ở phạm vi nào (<code>assignments</code>), và danh sách ảnh đang dùng (dữ liệu giả):</p>
<pre><code class="language-json">{
  "name": "acrlabflow4821",
  "loginServer": "acrlabflow4821.azurecr.io",
  "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821",
  "adminUserEnabled": true,
  "anonymousPullEnabled": false,
  "consumers": [
    { "id": "kubelet-aks", "need": "pull" },
    { "id": "ci-pipeline", "need": "push" },
    { "id": "don-dep", "need": "delete" },
    { "id": "webapp-mi", "need": "pull" },
    { "id": "nguoi-moi", "need": "pull" },
    { "id": "bao-cao-job", "need": "pull" }
  ],
  "assignments": [
    { "who": "kubelet-aks", "role": "AcrPull", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821" },
    { "who": "ci-pipeline", "role": "AcrPush", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow" },
    { "who": "don-dep", "role": "AcrDelete", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821" },
    { "who": "webapp-mi", "role": "AcrPush", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821" },
    { "who": "bao-cao-job", "role": "AcrPull", "scope": "/subscriptions/SUB/resourceGroups/rg-khac/providers/Microsoft.ContainerRegistry/registries/acrkhac" }
  ],
  "images": [
    "acrlabflow4821.azurecr.io/labflow/api:latest",
    "acrlabflow4821.azurecr.io/labflow/web",
    "acrlabflow4821.azurecr.io/labflow/web:2.3.0",
    "ghcr.io/example-org/labflow/worker:1.0.0",
    "ACRLabFlow4821.azurecr.io/labflow/db-migrate:1.2.0",
    "acrlabflow4821.azurecr.io/labflow/api@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
  ]
}</code></pre>
<p><strong>2. <code>plan/cluster.json</code></strong> <strong>[đọc kỹ]</strong> — cụm (bản nháp), kèm kế hoạch nâng cấp <code>plannedSteps</code> và hạn mức VM <code>quotaVms</code> của tài khoản (con số bạn <em>đã xin được</em> từ Azure, không phải thứ bạn tự đặt). Azure cấp hạn mức theo <strong>vCPU</strong> (theo vùng và theo họ VM), không theo số VM; lab quy đổi cho gọn: <code>quotaVms</code> = số vCPU được cấp ÷ số vCPU mỗi node, làm tròn xuống:</p>
<pre><code class="language-json">{
  "name": "aks-labflow-prod",
  "env": "production",
  "tier": "free",
  "lts": false,
  "controlPlaneVersion": "1.33.4",
  "target": "1.35.0",
  "plannedSteps": ["1.35"],
  "quotaVms": 10,
  "pools": [
    { "name": "system", "mode": "System", "nodes": 3, "version": "1.33.4", "maxSurge": "1", "labels": {} },
    { "name": "apps", "mode": "User", "nodes": 6, "version": "1.34.0", "maxSurge": "33%", "labels": { "workload": "lab-flow" } }
  ]
}</code></pre>
<p><strong>3. <code>plan/labflow-api.yaml</code> và 4. <code>plan/labflow-identity.yaml</code></strong> <strong>[đọc kỹ]</strong> — Deployment và ServiceAccount nhóm đã viết:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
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
      nodeSelector:
        workload: labflow
      containers:
        - name: api
          image: acrlabflow4821.azurecr.io/labflow/api:latest
          ports:
            - containerPort: 3000
          env:
            - name: DB_PASSWORD
              value: "doi-sau"
            - name: JWT_SECRET_FILE
              value: /mnt/secrets/jwt-secret
          livenessProbe:
            httpGet:
              path: /healthz
              port: 3000</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow</code></pre>
<p><strong>5. <code>plan/federation.json</code></strong> <strong>[đọc kỹ]</strong> — chuỗi danh tính phía Azure: issuer của cụm, federated credential đã tạo, vai trò Key Vault đã gán, và số giây app cần để khởi động (đo ở máy dev):</p>
<pre><code class="language-json">{
  "oidcIssuer": "https://demo.oic.example/tenant-demo/cum-a",
  "kvRole": "Key Vault Secrets Officer",
  "appStartSeconds": 45,
  "credential": {
    "issuer": "https://demo.oic.example/tenant-demo/cum-a",
    "subject": "system:serviceaccount:labflow-prod:labflow-api",
    "audiences": ["https://vault.azure.net"]
  }
}</code></pre>
<p><strong>6. <code>check-aks.mjs</code></strong> <strong>[chỉ chép; chỉ đọc tên phép thử khi bị đỏ]</strong> — bộ phép thử, sáu mươi câu hỏi về sự thật. Đọc <em>tên</em> phép thử trước khi sửa hàm; mỗi tên là một đặc tả:</p>
<pre><code class="language-javascript">// usage: node check-aks.mjs [file hàm]   (mặc định ./aks.mjs) — mỗi dòng là một câu hỏi về sự thật; đọc TÊN phép thử trước khi sửa hàm.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? './aks.mjs';
const m = await import(pathToFileURL(resolve(file)));
const LS = 'acrlabflow4821.azurecr.io';
const DG = 'sha256:' + '0123456789abcdef'.repeat(4);
const codes = (a) =&gt; a.map((x) =&gt; x.code ?? x);
let fail = 0, total = 0;
const test = (ten, thucTe, kyVong) =&gt; {
  total++;
  const a = JSON.stringify(thucTe), b = JSON.stringify(kyVong);
  if (a === b) console.log(&#96;  ok    &#36;{ten}&#96;);
  else { fail++; console.log(&#96;  SAI   &#36;{ten}&#92;n          mong &#36;{b}&#92;n          được &#36;{a}&#96;); }
};

console.log('imageProblems');
test('tag cố định, đúng registry: sạch', m.imageProblems(&#96;&#36;{LS}/labflow/api:1.4.2&#96;, LS), []);
test('tag latest', m.imageProblems(&#96;&#36;{LS}/labflow/api:latest&#96;, LS), ['LATEST_TAG']);
test('không ghi tag (ngầm là latest)', m.imageProblems(&#96;&#36;{LS}/labflow/web&#96;, LS), ['NO_TAG']);
test('digest thì bất biến, dù có kèm tag latest', m.imageProblems(&#96;&#36;{LS}/labflow/api:latest@&#36;{DG}&#96;, LS), []);
test('chỉ digest: sạch', m.imageProblems(&#96;&#36;{LS}/labflow/api@&#36;{DG}&#96;, LS), []);
test('ảnh từ registry khác (ghcr.io)', m.imageProblems('ghcr.io/example-org/labflow/worker:1.0.0', LS), ['NOT_IN_REGISTRY']);
test('một ACR khác của bạn', m.imageProblems('acrkhac.azurecr.io/labflow/api:1.0.0', LS), ['NOT_IN_REGISTRY']);
test('tên registry có chữ HOA', m.imageProblems('ACRLabFlow4821.azurecr.io/labflow/api:1.0.0', LS), ['BAD_REGISTRY_NAME']);
test('tên registry có gạch ngang', m.imageProblems('acr-labflow.azurecr.io/labflow/api:1.0.0', LS), ['BAD_REGISTRY_NAME']);
test('tên registry 4 ký tự (ngắn hơn 5)', m.imageProblems('acrl.azurecr.io/labflow/api:1.0.0', 'acrl.azurecr.io'), ['BAD_REGISTRY_NAME']);

console.log('registryProblems');
const R = '/subscriptions/S/resourceGroups/rg-labflow/providers/Microsoft.ContainerRegistry/registries/acrlabflow4821';
const reg = (consumers, assignments, extra = {}) =&gt; ({ name: 'acrlabflow4821', scope: R, adminUserEnabled: false, anonymousPullEnabled: false, consumers, assignments, ...extra });
test('admin user bật', codes(m.registryProblems(reg([], [], { adminUserEnabled: true }))), ['ADMIN_USER_ENABLED']);
test('pull ẩn danh bật', codes(m.registryProblems(reg([], [], { anonymousPullEnabled: true }))), ['ANONYMOUS_PULL_ON']);
test('AcrPull cho người chỉ cần pull: sạch', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R }]))), []);
test('gán ở resource group cha thì kế thừa xuống registry', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: '/subscriptions/S/resourceGroups/rg-labflow' }]))), []);
test('gán ở subscription cha cũng kế thừa', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: '/subscriptions/S' }]))), []);
test('ID tài nguyên khác hoa/thường vẫn là cùng một nơi', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: '/subscriptions/S/resourceGroups/RG-LabFlow' }]))), []);
test('gán ở registry KHÁC thì không tính', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R.replace('acrlabflow4821', 'acrkhac') }]))), ['MISSING_ACCESS']);
test('tiền tố giống nhưng khác tên (acrlabflow48211)', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R + '1' }]))), ['MISSING_ACCESS']);
test('chưa được gán gì', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], []))), ['MISSING_ACCESS']);
test('cần push mà chỉ có AcrPull', codes(m.registryProblems(reg([{ id: 'a', need: 'push' }], [{ who: 'a', role: 'AcrPull', scope: R }]))), ['MISSING_ACCESS']);
test('cần push, AcrPush gồm cả pull: sạch', codes(m.registryProblems(reg([{ id: 'a', need: 'push' }], [{ who: 'a', role: 'AcrPush', scope: R }]))), []);
test('chỉ cần pull mà được AcrPush', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPush', scope: R }]))), ['TOO_BROAD']);
test('cần xoá, có AcrDelete: sạch', codes(m.registryProblems(reg([{ id: 'a', need: 'delete' }], [{ who: 'a', role: 'AcrDelete', scope: R }]))), []);
test('AcrPull + AcrDelete cho người chỉ cần pull', codes(m.registryProblems(reg([{ id: 'a', need: 'pull' }], [{ who: 'a', role: 'AcrPull', scope: R }, { who: 'a', role: 'AcrDelete', scope: R }]))), ['TOO_BROAD']);

console.log('surgeNodes và upgradePath');
test('không đặt maxSurge ⇒ mặc định 1', m.surgeNodes(undefined, 8), 1);
test('"1" nút', m.surgeNodes('1', 8), 1);
test('33% của 6 = 1,98 ⇒ làm tròn LÊN 2', m.surgeNodes('33%', 6), 2);
test('33% của 10 = 3,3 ⇒ 4', m.surgeNodes('33%', 10), 4);
test('50% của 3 = 1,5 ⇒ 2', m.surgeNodes('50%', 3), 2);
test('cụm thường: từng bước minor 1.33 → 1.35', m.upgradePath({ controlPlaneVersion: '1.33.4', target: '1.35.0', lts: false }), ['1.34', '1.35']);
test('cụm LTS được nhảy thẳng', m.upgradePath({ controlPlaneVersion: '1.33.4', target: '1.35.0', lts: true }), ['1.35']);
test('đích cùng minor ⇒ không có bước minor nào', m.upgradePath({ controlPlaneVersion: '1.33.4', target: '1.33.9', lts: false }), []);

console.log('clusterProblems');
const base = () =&gt; ({ name: 'c', env: 'production', tier: 'standard', lts: false, controlPlaneVersion: '1.33.4', target: '1.34.0', plannedSteps: ['1.34'], quotaVms: 20, pools: [{ name: 'system', nodes: 3, version: '1.33.4', maxSurge: '1', labels: {} }, { name: 'apps', nodes: 6, version: '1.33.4', maxSurge: '33%', labels: { workload: 'labflow' } }] });
test('cụm sạch', codes(m.clusterProblems(base(), { workload: 'labflow' })), []);
test('production ở bậc free', codes(m.clusterProblems({ ...base(), tier: 'free' })), ['PROD_ON_FREE_TIER']);
test('môi trường dev ở bậc free: được', codes(m.clusterProblems({ ...base(), tier: 'free', env: 'dev' })), []);
test('kế hoạch nâng nhảy cóc minor', codes(m.clusterProblems({ ...base(), target: '1.35.0', plannedSteps: ['1.35'] })), ['UPGRADE_SKIPS_MINOR']);
test('pool mới hơn control plane (1.34.0 &gt; 1.33.4)', codes(m.clusterProblems({ ...base(), pools: [{ name: 'p', nodes: 1, version: '1.34.0', labels: {} }] })), ['POOL_AHEAD_OF_CONTROL_PLANE']);
test('so SỐ chứ không so chuỗi: pool 1.10.0 mới hơn 1.9.2', codes(m.clusterProblems({ ...base(), controlPlaneVersion: '1.9.2', target: '1.9.5', plannedSteps: [], pools: [{ name: 'p', nodes: 1, version: '1.10.0', labels: {} }] })), ['POOL_AHEAD_OF_CONTROL_PLANE']);
test('pool cũ hơn control plane: được', codes(m.clusterProblems({ ...base(), pools: [{ name: 'p', nodes: 1, version: '1.32.9', labels: {} }] })), []);
test('đỉnh 9 + surge 2 = 11 vượt quota 10', codes(m.clusterProblems({ ...base(), quotaVms: 10 })), ['SURGE_EXCEEDS_QUOTA']);
test('đỉnh 11 đúng bằng quota 11: được', codes(m.clusterProblems({ ...base(), quotaVms: 11 })), []);
test('nodeSelector không khớp nhãn pool nào', codes(m.clusterProblems(base(), { workload: 'lab-flow' })), ['NODESELECTOR_NO_POOL']);

console.log('workloadProblems');
const sa = (an = { 'azure.workload.identity/client-id': 'CID' }) =&gt; ({ metadata: { name: 'labflow-api', namespace: 'labflow', annotations: an } });
const ctr = (x = {}) =&gt; ({ name: 'api', env: [{ name: 'JWT_SECRET_FILE', value: '/mnt/secrets/jwt-secret' }], startupProbe: { periodSeconds: 5, failureThreshold: 12 }, readinessProbe: {}, ...x });
const dep = (podLabels = { 'azure.workload.identity/use': 'true' }, spec = {}, c = ctr()) =&gt; ({ metadata: { name: 'labflow-api' }, spec: { template: { metadata: { labels: podLabels }, spec: { serviceAccountName: 'labflow-api', containers: [c], ...spec } } } });
const W = (o = {}) =&gt; ({ sa: sa(), deployment: dep(), oidcIssuer: 'https://oidc/a', kvRole: 'Key Vault Secrets User', appStartSeconds: 45, fic: { issuer: 'https://oidc/a', subject: 'system:serviceaccount:labflow:labflow-api', audiences: ['api://AzureADTokenExchange'] }, ...o });
test('khối lượng sạch', codes(m.workloadProblems(W())), []);
test('Pod dùng ServiceAccount default', codes(m.workloadProblems(W({ deployment: dep(undefined, { serviceAccountName: undefined }) }))), ['WRONG_SERVICE_ACCOUNT']);
test('ServiceAccount thiếu annotation client-id', codes(m.workloadProblems(W({ sa: sa({}) }))), ['NO_CLIENT_ID_ANNOTATION']);
test('Pod thiếu nhãn azure.workload.identity/use', codes(m.workloadProblems(W({ deployment: dep({}) }))), ['NO_WI_LABEL']);
test('nhãn use phải là chuỗi "true"', codes(m.workloadProblems(W({ deployment: dep({ 'azure.workload.identity/use': 'false' }) }))), ['NO_WI_LABEL']);
test('subject sai namespace', codes(m.workloadProblems(W({ fic: { ...W().fic, subject: 'system:serviceaccount:staging:labflow-api' } }))), ['SUBJECT_MISMATCH']);
test('issuer của cụm khác', codes(m.workloadProblems(W({ fic: { ...W().fic, issuer: 'https://oidc/b' } }))), ['ISSUER_MISMATCH']);
test('audience sai', codes(m.workloadProblems(W({ fic: { ...W().fic, audiences: ['https://vault.azure.net'] } }))), ['AUDIENCE_MISMATCH']);
test('Key Vault Secrets Officer là quyền GHI', codes(m.workloadProblems(W({ kvRole: 'Key Vault Secrets Officer' }))), ['KV_WRITE_ROLE']);
test('Reader không đọc được ruột bí mật', codes(m.workloadProblems(W({ kvRole: 'Reader' }))), ['KV_CANNOT_READ']);
test('mật khẩu viết thẳng vào env', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ env: [{ name: 'DB_PASSWORD', value: 'x' }] })) }))), ['PLAIN_SECRET_ENV']);
test('biến *_FILE chỉ là đường dẫn tệp, không phải bí mật', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ env: [{ name: 'JWT_SECRET_FILE', value: '/mnt/s' }] })) }))), []);
test('bí mật lấy từ Secret (valueFrom) thì được', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ env: [{ name: 'DATABASE_URL', valueFrom: { secretKeyRef: { name: 's', key: 'k' } } }] })) }))), []);
test('thiếu readinessProbe', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ readinessProbe: undefined })) }))), ['NO_READINESS_PROBE']);
test('startupProbe 5s × 12 = 60s đủ cho app khởi động 45s', m.startBudget(ctr()), 60);
test('chỉ liveness mặc định: 10s × 3 = 30s &lt; 45s', codes(m.workloadProblems(W({ deployment: dep(undefined, {}, ctr({ startupProbe: undefined, livenessProbe: { httpGet: {} } })) }))), ['START_BUDGET_TOO_SMALL']);
test('initialDelaySeconds cộng vào ngân sách', m.startBudget({ livenessProbe: { initialDelaySeconds: 20, periodSeconds: 10, failureThreshold: 3 } }), 50);
test('không probe nào thì không ai giết', m.startBudget({}), Infinity);

console.log(fail ? &#96;&#92;n&#36;{fail} phép thử SAI trên &#36;{total}&#96; : &#96;&#92;nTất cả &#36;{total} phép thử ĐẠT&#96;);
process.exit(fail ? 1 : 0);</code></pre>
<p><strong>7. <code>report-plan.mjs</code></strong> <strong>[chỉ chép, không cần đọc]</strong> — in mọi phát hiện của một thư mục kế hoạch (tham số 1: tệp hàm; tham số 2: thư mục, mặc định <code>plan</code>); thoát với mã 1 nếu còn phát hiện:</p>
<pre><code class="language-javascript">// usage: node report-plan.mjs [file hàm] [thư mục kế hoạch]   (mặc định ./aks.mjs và plan)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const [file = './aks.mjs', dir = 'plan'] = process.argv.slice(2);
const { planProblems } = await import(pathToFileURL(resolve(file)));
const json = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const plan = {
  registry: json('registry.json'),
  cluster: json('cluster.json'),
  fic: json('federation.json'),
  sa: yaml.load(readFileSync(&#96;&#36;{dir}/labflow-identity.yaml&#96;, 'utf8')),
  deployment: yaml.load(readFileSync(&#96;&#36;{dir}/labflow-api.yaml&#96;, 'utf8')),
};
const found = planProblems(plan);
for (const f of found) console.log(&#96;&#36;{f.area.padEnd(9)} &#36;{f.code.padEnd(28)} &#36;{f.subject}&#96;);
console.log(found.length ? &#96;&#36;{found.length} phát hiện, &#36;{new Set(found.map((f) =&gt; f.code)).size} mã khác nhau&#96; : 'sạch: không phát hiện nào');
process.exit(found.length ? 1 : 0);</code></pre>
<p><strong>8. <code>audit-live.mjs</code></strong> <strong>[chỉ chép, không cần đọc; dùng ở Phần B]</strong> — đọc JSON của Phần B, dùng lại hàm của bạn:</p>
<pre><code class="language-javascript">// usage: node audit-live.mjs [thư mục live] [file hàm]   (mặc định live và ./aks.mjs)
// Đọc JSON do lệnh az xuất ra (Phần B) và dùng lại hàm của bạn. Biến môi trường QUOTA_VMS (số VM tối đa bạn được dùng) chỉ cần khi có cụm.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [dir = 'live', file = './aks.mjs'] = process.argv.slice(2);
const { imageProblems, registryProblems, clusterProblems } = await import(pathToFileURL(resolve(file)));
const doc = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const found = [];

const reg = doc('registry.json');
const consumers = doc('consumers.json');
const byPrincipal = new Map(consumers.map((c) =&gt; [c.principalId, c.id]));
const assignments = doc('assignments.json').filter((a) =&gt; byPrincipal.has(a.principalId)).map((a) =&gt; ({ who: byPrincipal.get(a.principalId), role: a.role, scope: a.scope }));
const images = doc('images.json');
for (const t of images.tags) for (const code of imageProblems(&#96;&#36;{reg.loginServer}/&#36;{images.repository}:&#36;{t}&#96;, reg.loginServer)) found.push({ area: 'image', code, subject: &#96;&#36;{images.repository}:&#36;{t}&#96; });
for (const f of registryProblems({ name: reg.name, scope: reg.id, adminUserEnabled: reg.adminUserEnabled, anonymousPullEnabled: reg.anonymousPullEnabled, consumers: consumers.map(({ id, need }) =&gt; ({ id, need })), assignments })) found.push({ area: 'registry', ...f });

if (existsSync(&#96;&#36;{dir}/cluster.raw.json&#96;)) {
  const raw = doc('cluster.raw.json');
  const cluster = {
    name: raw.name, env: raw.tags?.env, tier: String(raw.sku?.tier ?? '').toLowerCase(), lts: false,
    controlPlaneVersion: raw.kubernetesVersion, target: raw.kubernetesVersion, quotaVms: Number(process.env.QUOTA_VMS ?? Infinity),
    pools: raw.agentPoolProfiles.map((p) =&gt; ({ name: p.name, nodes: p.count, version: p.currentOrchestratorVersion ?? p.orchestratorVersion, maxSurge: p.upgradeSettings?.maxSurge, labels: p.nodeLabels ?? {} })),
  };
  for (const f of clusterProblems(cluster)) found.push({ area: 'cluster', ...f });
} else console.log('(không có cluster.raw.json: bỏ qua phần cụm)');

for (const f of found) console.log(&#96;&#36;{f.area.padEnd(9)} &#36;{f.code.padEnd(28)} &#36;{f.subject}&#96;);
console.log(found.length ? &#96;&#36;{found.length} phát hiện&#96; : 'sạch: không phát hiện nào');
process.exit(found.length ? 1 : 0);</code></pre>
<p><strong>9. <code>check-moc5.mjs</code></strong> <strong>[chỉ chép, không cần đọc; dùng ở Mốc 5]</strong> — kiểm thẻ Mốc 5, cùng thẻ trống <code>moc5.yml</code> để bạn điền:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc5.mjs [thẻ] [file hàm]   (mặc định moc5.yml và ./aks.mjs)
const [cardFile = 'moc5.yml', file = './aks.mjs'] = process.argv.slice(2);
const m = await import(pathToFileURL(resolve(file)));
const card = yaml.load(readFileSync(cardFile, 'utf8')) ?? {};
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

need(String(card.topic ?? '').trim().length &gt;= 3, 'topic: ghi tên đề tài của bạn');
const rg = String(card.resourceGroup ?? '');
need(/^rg-[a-z0-9-]+$/.test(rg), 'resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh');
for (const k of m.TAG_KEYS) need(String((card.tags ?? {})[k] ?? '').trim() !== '', &#96;tags: thiếu "&#36;{k}" (cần đủ &#36;{m.TAG_KEYS.join(', ')})&#96;);

const r = card.registry ?? {};
const login = &#96;&#36;{r.name}.azurecr.io&#96;;
need(m.NAME_RE.test(String(r.name ?? '')), 'registry.name: 5–50 ký tự, chỉ chữ thường và số');
need(['Basic', 'Standard', 'Premium'].includes(r.sku), 'registry.sku: Basic | Standard | Premium');
need(r.adminUser === false, 'registry.adminUser: phải là false (đăng nhập bằng danh tính Entra, không dùng tài khoản admin)');
const images = card.images ?? [];
need(images.length &gt;= 2, &#96;images: cần ít nhất 2 ảnh (có &#36;{images.length})&#96;);
for (const ref of images) for (const code of m.imageProblems(String(ref), login)) errors.push(&#96;images: &#36;{ref} → &#36;{code}&#96;);

const consumers = card.consumers ?? [];
need(consumers.length &gt;= 2 &amp;&amp; new Set(consumers.map((c) =&gt; c.need)).size &gt;= 2, 'consumers: cần ít nhất 2 bên dùng registry với nhu cầu khác nhau (vd pull và push)');
const minimal = { pull: 'AcrPull', push: 'AcrPush', delete: 'AcrDelete' };
const scope = &#96;/registries/&#36;{r.name}&#96;;
const reg = { name: r.name, scope, adminUserEnabled: false, anonymousPullEnabled: false,
  consumers: consumers.map((c) =&gt; ({ id: c.id, need: c.need })), assignments: consumers.map((c) =&gt; ({ who: c.id, role: c.role, scope })) };
for (const c of consumers) {
  need(minimal[c.need] !== undefined, &#96;consumer &#36;{c.id}: need phải là pull | push | delete&#96;);
  need(['managed-identity', 'workload-identity-federation'].includes(c.how), &#96;consumer &#36;{c.id}: how phải là managed-identity hoặc workload-identity-federation (không mật khẩu dài hạn)&#96;);
}
for (const f of m.registryProblems(reg)) errors.push(&#96;consumers: &#36;{f.subject} → &#36;{f.code} (role ghi là "&#36;{(consumers.find((c) =&gt; c.id === f.subject) ?? {}).role}")&#96;);

const w = card.workload ?? {};
need(w.namespace &amp;&amp; w.serviceAccount, 'workload: cần namespace và serviceAccount');
need(w.subject === &#96;system:serviceaccount:&#36;{w.namespace}:&#36;{w.serviceAccount}&#96;, &#96;workload.subject: phải đúng system:serviceaccount:&#36;{w.namespace}:&#36;{w.serviceAccount}&#96;);
const budget = m.startBudget({ startupProbe: w.startupProbe });
need(Number(w.startSeconds) &gt; 0, 'workload.startSeconds: ghi số giây app của bạn cần để khởi động (lớn hơn 0)');
need(!(Number(w.startSeconds) &gt; 0) || budget &gt;= Number(w.startSeconds), &#96;workload: app cần &#36;{w.startSeconds}s để khởi động nhưng startupProbe chỉ cho &#36;{budget}s (periodSeconds × failureThreshold)&#96;);

need(String(card.whyAks ?? '').trim().length &gt;= 40, 'whyAks: giải thích (&gt;= 40 ký tự) vì sao đề tài cần AKS');
need(String(card.whenNotAks ?? '').trim().length &gt;= 40, 'whenNotAks: nêu (&gt;= 40 ký tự) khi nào bạn sẽ chọn App Service hoặc Container Apps thay cho AKS');
need(/az group delete/.test(card.cleanup ?? '') &amp;&amp; rg !== '' &amp;&amp; String(card.cleanup).includes(rg), 'cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn');
console.log(&#96;kiểm &#36;{cardFile}&#96;);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT: thẻ Mốc 5 hợp lệ');
process.exit(errors.length ? 1 : 0);</code></pre>
<pre><code class="language-yaml">topic: ""
resourceGroup: ""
tags: { owner: "", env: "", cost: "" }
registry: { name: "", sku: "", adminUser: true }
images: []
consumers: []
workload: { namespace: "", serviceAccount: "", subject: "", startSeconds: 0, startupProbe: { periodSeconds: 5, failureThreshold: 6 } }
whyAks: ""
whenNotAks: ""
cleanup: ""</code></pre>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Đây là <code>aks.mjs</code>. Phần <code>planProblems</code> ở cuối viết sẵn, gom kết quả. Năm khối đánh dấu <code>[SỬA]</code> cố ý sai; mỗi khối sai một kiểu quen thuộc. <code>startBudget</code> và các hằng số ở đầu viết đúng sẵn, đừng sửa.</p>
<pre><code class="language-javascript">// aks.mjs — bộ kiểm kế hoạch ACR + AKS của LabFlow (Lab 5). Bản KHỞI ĐẦU: năm hàm [SỬA] cố ý sai.
// Mọi quy tắc là quy tắc CỦA LAB, rút từ bài 5.1–5.3 — không phải Azure thật; mỗi hàm ghi ý của trang tài liệu nó dựa vào.

export const AUDIENCE = 'api://AzureADTokenExchange';
export const NAME_RE = /^[a-z0-9]{5,50}$/;
export const ACR_ROLES = { AcrPull: ['pull'], AcrPush: ['pull', 'push'], AcrDelete: ['delete'] };
export const NEED = { pull: ['pull'], push: ['pull', 'push'], delete: ['delete'] };
export const TAG_KEYS = ['owner', 'env', 'cost'];

// [SỬA 1] tên ảnh &lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;@&lt;digest&gt;. Tên registry 5–50 chữ thường/số; tag trôi nổi (latest, hoặc không ghi tag) thì không biết đang chạy bản nào; digest thì bất biến.
export function imageProblems(ref, loginServer) {
  const out = [];
  if (ref.endsWith(':latest')) out.push('LATEST_TAG');
  return out;
}

// [SỬA 2] trang container-registry-roles: AcrPull = pull; AcrPush = push + pull; AcrDelete = xoá. Gán ở cấp trên thì kế thừa xuống registry.
// ID tài nguyên Azure thường không phân biệt hoa thường ⇒ so sánh sau khi đưa về chữ thường.
const trong = (cha, con) =&gt; con === cha;
export function registryProblems(reg) {
  const out = [];
  for (const c of reg.consumers) {
    const duoc = new Set(reg.assignments.filter((a) =&gt; a.who === c.id &amp;&amp; trong(a.scope, reg.scope)).flatMap((a) =&gt; ACR_ROLES[a.role] ?? []));
    const can = NEED[c.need];
    if (can.some((x) =&gt; !duoc.has(x))) out.push({ code: 'MISSING_ACCESS', subject: c.id });
  }
  return out;
}

// [SỬA 3] trang upgrade-aks-node-pools-rolling: surge mặc định 1; phần trăm làm tròn LÊN. Trang upgrade-aks-control-plane: cụm không-LTS không nhảy cóc bản minor.
export function surgeNodes(maxSurge, nodes) {
  const s = String(maxSurge);
  return s.endsWith('%') ? Math.floor((nodes * Number(s.slice(0, -1))) / 100) : Number(s);
}
const minor = (v) =&gt; Number(v.split('.')[1]);
export function upgradePath(c) {
  return [&#96;1.&#36;{minor(c.target)}&#96;];
}
// so sánh phiên bản theo TỪNG SỐ (chuỗi "1.9.2" &gt; "1.10.0" là sai)
export function cmpVersion(a, b) {
  return a &gt; b ? 1 : a &lt; b ? -1 : 0;
}

// [SỬA 4] control plane phải &gt;= mọi node pool; production không nên ở bậc Free (không có SLA bồi thường); nodeSelector phải khớp nhãn của một pool;
// quy tắc của lab: mỗi lần chỉ nâng MỘT pool, nên đỉnh = tổng số nút hiện có + surge lớn nhất, và không được vượt quota VM của bạn.
export function clusterProblems(c, nodeSelector = {}) {
  const out = [];
  if (c.tier === 'free') out.push({ code: 'PROD_ON_FREE_TIER', subject: c.name });
  for (const p of c.pools) if (cmpVersion(p.version, c.controlPlaneVersion) &gt; 0) out.push({ code: 'POOL_AHEAD_OF_CONTROL_PLANE', subject: p.name });
  return out;
}

// Ngân sách khởi động (giây) trước khi kubelet giết container: có startupProbe thì dùng nó, không thì dùng liveness. Mặc định của Kubernetes: period 10, failureThreshold 3, initialDelay 0.
// Xấp xỉ (bỏ timeoutSeconds). Không có probe nào thì không ai giết ⇒ vô hạn.
export function startBudget(c) {
  const p = c.startupProbe ?? c.livenessProbe;
  if (!p) return Infinity;
  return (p.initialDelaySeconds ?? 0) + (p.periodSeconds ?? 10) * (p.failureThreshold ?? 3);
}

// [SỬA 5] workload identity (đường SDK): ServiceAccount có annotation client-id; Pod có nhãn use=true và dùng đúng ServiceAccount;
// federated credential khớp CHÍNH XÁC issuer, subject, audience; Key Vault chỉ cho quyền đọc; bí mật không nằm trong manifest; có readiness; đủ thời gian khởi động.
export function workloadProblems(w) {
  const out = [];
  const add = (code, subject) =&gt; out.push({ code, subject });
  const sa = w.sa, pod = w.deployment.spec.template, spec = pod.spec, c = spec.containers[0];
  const dung = spec.serviceAccountName ?? 'default';
  if (dung !== sa.metadata.name) add('WRONG_SERVICE_ACCOUNT', dung);
  if (!sa.metadata.annotations?.['azure.workload.identity/client-id']) add('NO_CLIENT_ID_ANNOTATION', sa.metadata.name);
  if (pod.metadata?.labels?.['azure.workload.identity/use'] !== 'true') add('NO_WI_LABEL', w.deployment.metadata.name);
  const subject = &#96;system:serviceaccount:default:&#36;{sa.metadata.name}&#96;;
  if (w.fic.subject !== subject) add('SUBJECT_MISMATCH', w.fic.subject);
  if (w.fic.issuer !== w.oidcIssuer) add('ISSUER_MISMATCH', w.fic.issuer);
  for (const e of c.env ?? []) if (e.value !== undefined &amp;&amp; /PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL/i.test(e.name)) add('PLAIN_SECRET_ENV', e.name);
  if (!c.readinessProbe) add('NO_READINESS_PROBE', c.name);
  if (startBudget(c) &lt; w.appStartSeconds) add('START_BUDGET_TOO_SMALL', c.name);
  return out;
}

// Phần viết sẵn: gom kết quả để báo cáo.
export function planProblems(p) {
  const nodeSelector = p.deployment.spec.template.spec.nodeSelector ?? {};
  const out = [];
  for (const ref of p.registry.images) for (const code of imageProblems(ref, p.registry.loginServer)) out.push({ area: 'image', code, subject: ref });
  for (const f of registryProblems(p.registry)) out.push({ area: 'registry', ...f });
  for (const f of clusterProblems(p.cluster, nodeSelector)) out.push({ area: 'cluster', ...f });
  for (const f of workloadProblems({ sa: p.sa, deployment: p.deployment, fic: p.fic.credential, oidcIssuer: p.fic.oidcIssuer, kvRole: p.fic.kvRole, appStartSeconds: p.fic.appStartSeconds })) out.push({ area: 'workload', ...f });
  return out;
}</code></pre>
<p>Chạy bộ kiểm trên bản khởi đầu (<code>node check-aks.mjs ./aks.mjs</code>). Máy soạn chạy thật; đây là nhóm đầu tiên và dòng tổng kết (đoạn giữa cắt bớt):</p>
<div class="out">imageProblems
  ok    tag cố định, đúng registry: sạch
  ok    tag latest
  SAI   không ghi tag (ngầm là latest)
          mong ["NO_TAG"]
          được []
  ok    digest thì bất biến, dù có kèm tag latest
  ok    chỉ digest: sạch
  SAI   ảnh từ registry khác (ghcr.io)
          mong ["NOT_IN_REGISTRY"]
          được []
  SAI   một ACR khác của bạn
          mong ["NOT_IN_REGISTRY"]
          được []
  SAI   tên registry có chữ HOA
          mong ["BAD_REGISTRY_NAME"]
          được []
  SAI   tên registry có gạch ngang
          mong ["BAD_REGISTRY_NAME"]
          được []
  SAI   tên registry 4 ký tự (ngắn hơn 5)
          mong ["BAD_REGISTRY_NAME"]
          được []
…</div>
<div class="out">…

39 phép thử SAI trên 60
exit 1</div>
<p>Ba mươi chín phép thử sai trên sáu mươi. Nhìn <em>kiểu</em> sai chứ đừng chỉ đếm: <code>imageProblems</code> chỉ biết đuôi <code>:latest</code> nên bỏ qua ảnh không tag và ảnh ở registry khác; <code>registryProblems</code> chỉ so phạm vi bằng nhau nên không thấy quyền kế thừa từ resource group, và không bao giờ nói "thừa quyền"; <code>upgradePath</code> luôn nhảy thẳng tới đích.</p>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Mở bậc 1 khi kẹt, rồi bậc 2, rồi bậc 3. Mỗi bậc gần lời giải hơn.</p>
<table>
<thead><tr><th>Hàm</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công thức/quy tắc</th><th>Bậc 3 — gần lời giải</th></tr></thead>
<tbody>
<tr><td><code>imageProblems</code></td><td>Một tên ảnh có ba phần ghép lại. Tách từng phần ra trước, rồi mới hỏi từng câu về từng phần.</td><td>Tách theo <code>@</code> trước (digest), rồi ký tự <code>/</code> đầu tiên (server), rồi dấu <code>:</code> CUỐI cùng của phần còn lại (tag). Không có digest mới cần xét tag.</td><td>Host kết thúc <code>.azurecr.io</code>: kiểm tên bằng <code>/^[a-z0-9]{5,50}$/</code>, đúng tên thì so với <code>loginServer</code>. Host khác: <code>NOT_IN_REGISTRY</code>.</td></tr>
<tr><td><code>registryProblems</code></td><td>Với mỗi bên dùng, hỏi hai câu: "đã được phép làm những gì?" và "cần làm những gì?". Hai tập hợp đó so với nhau theo hai chiều.</td><td>Quyền đã có = hợp của các hành động của mọi vai trò được gán ở phạm vi <em>chứa</em> registry (cha hoặc chính nó). "Chứa" nghĩa là bằng nhau hoặc là tiền tố cộng dấu <code>/</code>.</td><td>Thiếu thì <code>MISSING_ACCESS</code>; không thiếu mà còn hành động ngoài nhu cầu thì <code>TOO_BROAD</code>. Đưa hai ID về chữ thường trước khi so.</td></tr>
<tr><td><code>surgeNodes</code>, <code>upgradePath</code></td><td>Mỗi hàm là một công thức nhỏ. Viết ra ba ví dụ bằng tay (33% của 6, của 10, đi từ 1.33 tới 1.35) rồi mới viết mã.</td><td>Phần trăm: nhân rồi chia 100 rồi làm tròn LÊN. Đường nâng cấp: số minor tăng từng đơn vị từ minor hiện tại + 1 tới minor đích; LTS chỉ có một bước.</td><td>Đích không lớn hơn minor hiện tại thì trả mảng rỗng. Không đặt <code>maxSurge</code> thì trả 1.</td></tr>
<tr><td><code>clusterProblems</code></td><td>Năm câu hỏi độc lập, năm <code>if</code>. Câu khó là so phiên bản: đừng so chuỗi.</td><td>Tách <code>1.9.2</code> thành ba số rồi so lần lượt. Đỉnh VM = tổng nút + surge lớn nhất của một pool; vượt <code>quotaVms</code> thì báo.</td><td><code>PROD_ON_FREE_TIER</code> cần cả hai điều kiện (<code>env</code> là production và <code>tier</code> là free). <code>NODESELECTOR_NO_POOL</code>: mỗi cặp khoá-giá trị phải có ít nhất một pool mang đúng nhãn đó.</td></tr>
<tr><td><code>workloadProblems</code></td><td>Đi theo chuỗi danh tính từ Pod tới Key Vault, mỗi mắt xích một câu hỏi "có khớp không?".</td><td>Subject mong đợi dựng từ <em>namespace và tên của ServiceAccount</em> (không phải hằng số). Audience phải nằm trong danh sách. Ngân sách khởi động đã có hàm <code>startBudget</code>.</td><td>Tên biến kết thúc <code>_FILE</code> chứa đường dẫn tệp, không phải bí mật. <code>Key Vault Secrets Officer</code> và <code>Key Vault Administrator</code> đọc được bí mật nhưng quá quyền (<code>KV_WRITE_ROLE</code>). Chỉ vai trò không có quyền đọc dữ liệu secret mới là <code>KV_CANNOT_READ</code>, ví dụ <em>Key Vault Reader</em> hoặc không có vai trò nào. Đây là phân loại của lab, không phải danh sách vai trò đầy đủ của Azure.</td></tr>
</tbody>
</table>

<h3>Chuỗi danh tính của Pod: sáu mắt xích, đứt một là hỏng</h3>
<p>Hàm khó nhất của lab là <code>workloadProblems</code>, vì lỗi ở đây không nổ to: Pod vẫn chạy, chỉ là khi gọi Key Vault thì bị từ chối. Dưới đây là chuỗi bạn đang kiểm; mỗi số là một mã lỗi có thể xuất hiện.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pod dùng đúng ServiceAccount, và có nhãn use=true</div><div class="lz-nsub"><code>WRONG_SERVICE_ACCOUNT</code>, <code>NO_WI_LABEL</code>. Thiếu nhãn thì thành phần của workload identity không tiêm token vào Pod; không khai <code>serviceAccountName</code> thì Pod dùng ServiceAccount <code>default</code>, vốn không trỏ tới danh tính nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ServiceAccount trỏ tới danh tính Azure</div><div class="lz-nsub"><code>NO_CLIENT_ID_ANNOTATION</code>: thiếu annotation <code>azure.workload.identity/client-id</code> thì không biết xin token cho danh tính nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Federated credential khớp token của cụm</div><div class="lz-nsub"><code>ISSUER_MISMATCH</code>, <code>SUBJECT_MISMATCH</code>, <code>AUDIENCE_MISMATCH</code>: Entra ID đổi token chỉ khi cả ba trường khớp CHÍNH XÁC.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Danh tính có đúng vai trò trên Key Vault</div><div class="lz-nsub"><code>KV_CANNOT_READ</code> (vai trò không có quyền đọc dữ liệu secret, ví dụ Key Vault Reader hoặc chưa gán gì) hoặc <code>KV_WRITE_ROLE</code> (đọc được nhưng ghi và xoá cũng được: quá tay). Đây là phân loại của lab, không phải danh sách vai trò đầy đủ của Azure.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bí mật không nằm trong manifest</div><div class="lz-nsub"><code>PLAIN_SECRET_ENV</code>: mật khẩu viết thẳng vào <code>value:</code> thì đã nằm trong Git, trong etcd và trong mọi bản <code>kubectl get -o yaml</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Pod sống đủ lâu để xin được token và sẵn sàng nhận tải</div><div class="lz-nsub"><code>START_BUDGET_TOO_SMALL</code>, <code>NO_READINESS_PROBE</code>: kubelet giết container trước khi app kịp khởi động xong, hoặc cho nhận tải khi chưa sẵn sàng.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "subject" là chuỗi, không phải ý định.</strong> <code>system:serviceaccount:labflow-prod:labflow-api</code> và <code>system:serviceaccount:labflow:labflow-api</code> trông gần như nhau, nhưng với Entra ID chúng khác hẳn nhau: nó so chuỗi, không đoán "chắc ý bạn là namespace kia". Manifest <em>vẫn đúng cú pháp</em>, mọi tài nguyên đều tạo thành công; lỗi chỉ lộ khi Pod thật sự xin token. Cách tránh: dựng subject bằng mã từ chính tệp ServiceAccount (đúng cái hàm của bạn làm) thay vì gõ tay hai lần ở hai nơi.</p></div>

<h3>Chạy thật để CLI tự nói những điều lab dựa vào</h3>
<p>Các cờ dưới đây Phần B sẽ dùng. Thay vì tin trí nhớ, hỏi chính Azure CLI 2.93.0 bằng <code>--help</code> (chạy thật ở máy soạn, không đăng nhập, không gọi mạng; tôi cắt mỗi dòng cho gọn):</p>
<div class="out">== az acr create
--sku [Required] : The SKU of the container registry. Allowed values: Basic, Premium, Standard.
--admin-enabled : Indicates whether the admin user is enabled. Allowed values: false, true.
== az acr update
--admin-enabled : Indicates whether the admin user is enabled. Allowed values: false, true.
--anonymous-pull-enabled : Enable registry-wide pull from unauthenticated clients. Allowed values: false, true.
== az acr import
--source [Required] : Source image name or fully qualified source containing the registry login server. If &#96;--registry&#96; is used, &#96;--source&#96; will alway
--image -t : The name and tag of the image using the format: '-t repo/image:tag'. Multiple tags are supported by passing -t multiple times.
== az identity create
--name --resource-name -n [Required] : The name of the identity resource.
--resource-group -g [Required] : Name of resource group. You can configure the default group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
== az role assignment create
--assignee-object-id : The assignee's object ID (also known as principal ID). Use this argument instead of '--assignee' to bypass Microsoft Graph quer
--assignee-principal-type : Use with --assignee-object-id to avoid errors caused by propagation latency in Microsoft Graph. Allowed values: ForeignGro
--role [Required] : Role name or id.
--scope [Required] : Scope at which the role assignment or definition applies to, e.g., /subscriptions/0b1f6471-1bf0-4dda-aec3-111122223333, /subscrip
== az role assignment list
--include-inherited : Include assignments applied on parent scopes.
--scope : Scope at which the role assignment or definition applies to, e.g., /subscriptions/0b1f6471-1bf0-4dda-aec3-111122223333, /subscriptions/0b1f6
== az role assignment delete
--ids : Space-separated role assignment ids.
== az acr repository show-tags
--repository [Required] : The name of the repository.
== az acr repository untag
--image -t [Required] : The name of the image. May include a tag in the format 'name:tag'.
== az aks show
--name -n [Required] : Name of the managed cluster.
--resource-group -g [Required] : Name of resource group. You can configure the default group using &#96;az configure --defaults group=&lt;name&gt;&#96;.</div>
<p>Hai chỗ đáng đọc kỹ: <code>--admin-enabled</code> nằm ngay trên lệnh <code>az acr create</code>, nghĩa là bật tài khoản admin chỉ cần một cờ (và quên tắt cũng chỉ cần quên một cờ), và <code>--include-inherited</code> của <code>az role assignment list</code> là cách bắt cả vai trò gán ở cấp cha, đúng thứ <code>registryProblems</code> phải tính.</p>

<h3>Báo cáo trên lời giải: hai mươi hai phát hiện, hai mươi mốt mã</h3>
<p>Trước hết xem bản khởi đầu nhìn thấy gì (chạy thật). Nó chỉ thấy mười bốn phát hiện và thấy sai nhiều chỗ:</p>
<div class="out">image     LATEST_TAG                   acrlabflow4821.azurecr.io/labflow/api:latest
registry  MISSING_ACCESS               ci-pipeline
registry  MISSING_ACCESS               nguoi-moi
registry  MISSING_ACCESS               bao-cao-job
cluster   PROD_ON_FREE_TIER            aks-labflow-prod
cluster   POOL_AHEAD_OF_CONTROL_PLANE  apps
workload  WRONG_SERVICE_ACCOUNT        default
workload  NO_CLIENT_ID_ANNOTATION      labflow-api
workload  NO_WI_LABEL                  labflow-api
workload  SUBJECT_MISMATCH             system:serviceaccount:labflow-prod:labflow-api
workload  PLAIN_SECRET_ENV             DB_PASSWORD
workload  PLAIN_SECRET_ENV             JWT_SECRET_FILE
workload  NO_READINESS_PROBE           api
workload  START_BUDGET_TOO_SMALL       api
14 phát hiện, 11 mã khác nhau
exit 1</div>
<p>Còn đây là báo cáo của lời giải trên đúng thư mục <code>plan/</code> ấy:</p>
<div class="out">image     LATEST_TAG                   acrlabflow4821.azurecr.io/labflow/api:latest
image     NO_TAG                       acrlabflow4821.azurecr.io/labflow/web
image     NOT_IN_REGISTRY              ghcr.io/example-org/labflow/worker:1.0.0
image     BAD_REGISTRY_NAME            ACRLabFlow4821.azurecr.io/labflow/db-migrate:1.2.0
registry  ADMIN_USER_ENABLED           acrlabflow4821
registry  TOO_BROAD                    webapp-mi
registry  MISSING_ACCESS               nguoi-moi
registry  MISSING_ACCESS               bao-cao-job
cluster   PROD_ON_FREE_TIER            aks-labflow-prod
cluster   UPGRADE_SKIPS_MINOR          aks-labflow-prod
cluster   POOL_AHEAD_OF_CONTROL_PLANE  apps
cluster   SURGE_EXCEEDS_QUOTA          aks-labflow-prod
cluster   NODESELECTOR_NO_POOL         workload=labflow
workload  WRONG_SERVICE_ACCOUNT        default
workload  NO_CLIENT_ID_ANNOTATION      labflow-api
workload  NO_WI_LABEL                  labflow-api
workload  SUBJECT_MISMATCH             system:serviceaccount:labflow-prod:labflow-api
workload  AUDIENCE_MISMATCH            https://vault.azure.net
workload  KV_WRITE_ROLE                Key Vault Secrets Officer
workload  PLAIN_SECRET_ENV             DB_PASSWORD
workload  NO_READINESS_PROBE           api
workload  START_BUDGET_TOO_SMALL       api
22 phát hiện, 21 mã khác nhau
exit 1</div>
<p>Cách đọc: mười ba dòng đầu thuộc ba nhóm <em>ảnh, registry, cụm</em> (phần lớn chưa nổ ngay: nó nổ lúc đẩy ảnh, lúc nâng cấp hoặc khi có người lạ cầm quyền thừa); chín dòng cuối thuộc nhóm <em>workload</em> (chuỗi danh tính và manifest, nơi Pod vẫn chạy nhưng gọi Key Vault thì bị từ chối). Thứ tự ưu tiên khi sửa: (1) <code>ADMIN_USER_ENABLED</code> và <code>KV_WRITE_ROLE</code>, <code>PLAIN_SECRET_ENV</code>: ba thứ liên quan quyền và bí mật, làm trước vì lộ là mất; (2) <code>MISSING_ACCESS</code>, <code>SUBJECT_MISMATCH</code>, <code>AUDIENCE_MISMATCH</code>, <code>NO_WI_LABEL</code>…: những thứ làm Pod không chạy được hoặc không đọc được bí mật; (3) <code>POOL_AHEAD_OF_CONTROL_PLANE</code>, <code>UPGRADE_SKIPS_MINOR</code>, <code>SURGE_EXCEEDS_QUOTA</code>: thứ chỉ nổ lúc nâng cấp (vài tuần sau); (4) <code>LATEST_TAG</code>, <code>NO_TAG</code>: thứ gây khó truy vết và rollback.</p>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: tài khoản, ngân sách và cảnh báo đã đặt (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>), <code>az login</code> xong, đã chọn đúng subscription. Registry bậc Basic tính tiền theo thời gian tồn tại và dung lượng, nên làm một mạch rồi dọn ngay. Giá thay đổi theo vùng và thời điểm: xem trang giá chính thức của Azure Container Registry, bài không chép con số. Phần B <strong>không dựng cụm AKS mới</strong> (cụm tốn tiền theo máy chạy); nếu bạn còn cụm từ bài 5.2/5.3 thì có một bước chỉ-đọc ở cuối.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Dựng</span><span class="lz-d">Resource group có đủ tag, registry Basic, một ảnh nhập từ ngoài, một danh tính (thế vai kubelet).</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Cố ý đặt sai</span><span class="lz-d">Bật admin user, ảnh tag <code>latest</code>, gán <code>AcrPush</code> cho danh tính chỉ cần pull.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Xuất</span><span class="lz-d">Bốn tệp JSON vào thư mục <code>live/</code> (registry, vai trò, bên dùng, tag).</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Bắt và sửa</span><span class="lz-d"><code>audit-live.mjs</code> in phát hiện; sửa ba chỗ; xuất lại; chạy tới khi sạch.</span></div>
</div>
<p>Script của lab (<code>lab-5.sh</code>, đã qua <code>shellcheck</code>, kết quả ở mục dọn dẹp). Đặt <code>SUFFIX</code> (chuỗi chữ thường/số ngắn của bạn, vì tên registry phải duy nhất toàn cầu) trước khi chạy:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 5 — Phần B: dựng một registry nhỏ trên tài khoản Azure của BẠN, cố ý đặt sai ba chỗ, xuất trạng thái ra live/ rồi để audit-live.mjs bắt.
# ACR bậc Basic: tốn ít, nhưng vẫn là tiền thật — dọn bằng lab-5-down.sh. Cần: az login, đã đặt ngân sách + cảnh báo (bài 0.1).
# Chạy bằng bash (macOS/Linux, hoặc WSL/Git Bash trên Windows) trong thư mục chứa audit-live.mjs và aks.mjs.
set -euo pipefail

RG="rg-labflow-lab5"
LOC="&#36;{LOC:-southeastasia}"            # vùng bạn được phép dùng
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là chuỗi chữ thường/số ngắn của bạn, ví dụ SUFFIX=cuong01}"
ACR="acrlabflow&#36;{SUFFIX}"              # 5–50 ký tự chữ thường/số, duy nhất toàn cầu
IDN="id-labflow-pull"

# 1) Resource group riêng, đủ ba tag
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) Registry Basic, CỐ Ý bật admin user (lỗi số 1)
az acr create --resource-group "$RG" --name "$ACR" --sku Basic --admin-enabled true
ACR_ID=$(az acr show --name "$ACR" --query id --output tsv)

# 3) Nhập một ảnh công khai, CỐ Ý với tag latest (lỗi số 2)
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:latest

# 4) Một danh tính (thế vai kubelet của cụm) chỉ cần PULL, nhưng CỐ Ý gán AcrPush (lỗi số 3)
az identity create --resource-group "$RG" --name "$IDN"
PRINCIPAL=$(az identity show --resource-group "$RG" --name "$IDN" --query principalId --output tsv)
az role assignment create --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal --role AcrPush --scope "$ACR_ID"

# 5) Xuất trạng thái THẬT ra thư mục live/
mkdir -p live
az acr show --name "$ACR" --query "{name:name,loginServer:loginServer,id:id,adminUserEnabled:adminUserEnabled,anonymousPullEnabled:anonymousPullEnabled}" --output json &gt; live/registry.json
az role assignment list --scope "$ACR_ID" --include-inherited --query "[].{principalId:principalId,role:roleDefinitionName,scope:scope}" --output json &gt; live/assignments.json
printf '[{"id":"%s","principalId":"%s","need":"pull"}]&#92;n' "$IDN" "$PRINCIPAL" &gt; live/consumers.json
printf '{"repository":"labflow/hello","tags":%s}&#92;n' "$(az acr repository show-tags --name "$ACR" --repository labflow/hello --output json)" &gt; live/images.json

node audit-live.mjs live ./aks.mjs || true</code></pre>
<div class="callout warn"><p><strong>Nếu gặp lỗi quota, vùng hoặc quyền.</strong> Tài khoản Azure for Students hoặc dùng thử miễn phí có thể giới hạn vùng, và lệnh <code>az role assignment create</code> cần quyền gán vai trò (Owner hoặc Role Based Access Control Administrator trên phạm vi đó) nên có thể báo lỗi quyền giữa chừng, lúc resource group đã tạo. Làm theo thứ tự: (1) chạy <code>bash lab-5-down.sh</code> để xoá resource group dở; (2) thử vùng khác mà tài khoản được phép, ví dụ <code>LOC=eastasia bash lab-5.sh</code> (đợi <code>az group exists --name rg-labflow-lab5</code> in <code>false</code> đã; với Azure for Students, vùng được phép nằm trên portal ở Policy → Assignments → "Allowed resource deployment regions" → Parameters; <code>az account list-locations</code> không cho thấy giới hạn này); (3) nếu vẫn không được thì <strong>bỏ Phần B</strong>, ghi vào README lý do (thông báo lỗi, vùng đã thử). Bảng chấm cho phép "nói rõ vì sao chưa làm" nên bỏ có lý do không mất điểm vì sai; phần luyện audit vẫn làm được với dữ liệu mẫu ngay dưới.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> mỗi lệnh <code>az … create</code> trả một khối JSON mô tả tài nguyên vừa tạo; lệnh <code>az acr create</code> và <code>az acr import</code> có thể chạy một lúc. Thư mục <code>live/</code> có bốn tệp: <code>registry.json</code> với <code>adminUserEnabled</code> là <code>true</code> (ta cố ý bật), <code>images.json</code> với <code>tags</code> là <code>["latest"]</code>, <code>consumers.json</code> với một danh tính và nhu cầu <code>pull</code>, và <code>assignments.json</code> là một mảng các vai trò, trong đó có dòng <code>AcrPush</code> của danh tính vừa tạo (có thể kèm vài dòng của chính bạn ở cấp subscription, như <code>Owner</code>; bộ kiểm bỏ qua những dòng không thuộc bên dùng nào trong <code>consumers.json</code>). Dòng cuối script (<code>node audit-live.mjs</code>) in ít nhất ba phát hiện: <code>LATEST_TAG</code>, <code>ADMIN_USER_ENABLED</code> và <code>TOO_BROAD</code> cho danh tính của bạn. <strong>Đạt khi:</strong> bạn nhìn thấy cả ba mã đó từ dữ liệu của chính tài khoản mình. Nếu ảnh nhập về hiện thêm tag khác, đó là điều đáng nhìn kỹ chứ không phải lỗi bộ kiểm. <strong>Giới hạn:</strong> Phần B chỉ kiểm <em>cài đặt có mặt</em> (admin tắt chưa, vai trò gì, tag gì), không kiểm <em>tác dụng</em> (Pod có thực sự kéo được ảnh không). Muốn kiểm tác dụng, cần cụm thật và <code>az aks check-acr</code> hoặc một lần kéo ảnh thật (bài 5.1, 5.3).</p></div>
<p>Trong lúc chưa dựng, bạn vẫn thấy chương trình chạy: hai thư mục mẫu soạn tay cho thấy "trước" và "sau" bước sửa. Đây là <code>audit-live.mjs</code> chạy thật ở máy soạn trên dữ liệu mẫu (nhớ: dữ liệu soạn tay, chương trình là thật; <code>QUOTA_VMS=4</code> cho mẫu cụm 2 nút). Trước khi sửa:</p>
<div class="out">image     LATEST_TAG                   labflow/hello:latest
registry  ADMIN_USER_ENABLED           acrlabflowlab5x
registry  TOO_BROAD                    id-labflow-pull
cluster   PROD_ON_FREE_TIER            aks-labflow-lab5
4 phát hiện
exit 1</div>
<p>Sửa ba chỗ trên tài khoản của bạn (<code>lab-5-sua.sh</code>, chạy sau <code>lab-5.sh</code>, cùng thư mục và cùng <code>SUFFIX</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 5 — sửa ba lỗi rồi xuất lại. Chạy sau lab-5.sh, cùng thư mục, cùng SUFFIX.
set -euo pipefail

RG="rg-labflow-lab5"
SUFFIX="&#36;{SUFFIX:?đặt lại đúng SUFFIX đã dùng ở lab-5.sh}"
ACR="acrlabflow&#36;{SUFFIX}"
IDN="id-labflow-pull"
ACR_ID=$(az acr show --name "$ACR" --query id --output tsv)
PRINCIPAL=$(az identity show --resource-group "$RG" --name "$IDN" --query principalId --output tsv)

# lỗi 1: tắt admin user
az acr update --name "$ACR" --admin-enabled false
# lỗi 2: có tag cố định, gỡ tag latest (untag chỉ gỡ nhãn, KHÔNG xoá ảnh; xoá theo tag có thể xoá luôn ảnh dưới tag khác)
az acr import --name "$ACR" --source mcr.microsoft.com/azuredocs/aci-helloworld --image labflow/hello:1.0.0
az acr repository untag --name "$ACR" --image labflow/hello:latest
# lỗi 3: thu AcrPush, cấp AcrPull
OLD=$(az role assignment list --assignee "$PRINCIPAL" --scope "$ACR_ID" --role AcrPush --query "[].id" --output tsv)
az role assignment delete --ids "$OLD"
az role assignment create --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal --role AcrPull --scope "$ACR_ID"

# xuất lại ba tệp rồi audit lại
az acr show --name "$ACR" --query "{name:name,loginServer:loginServer,id:id,adminUserEnabled:adminUserEnabled,anonymousPullEnabled:anonymousPullEnabled}" --output json &gt; live/registry.json
az role assignment list --scope "$ACR_ID" --include-inherited --query "[].{principalId:principalId,role:roleDefinitionName,scope:scope}" --output json &gt; live/assignments.json
printf '{"repository":"labflow/hello","tags":%s}&#92;n' "$(az acr repository show-tags --name "$ACR" --repository labflow/hello --output json)" &gt; live/images.json
node audit-live.mjs live ./aks.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az acr update --admin-enabled false</code> in lại mô tả registry với <code>adminUserEnabled</code> là <code>false</code>; lệnh nhập ảnh thứ hai thêm tag <code>1.0.0</code> rồi lệnh <code>untag</code> gỡ nhãn <code>latest</code> (chỉ gỡ nhãn, ảnh vẫn còn dưới tag <code>1.0.0</code>; đừng thay bằng <code>az acr repository delete --image …:latest</code>, vì xoá theo tag có thể xoá luôn ảnh mà các tag khác cùng trỏ tới); vai trò <code>AcrPush</code> được xoá, <code>AcrPull</code> được tạo. Dòng audit cuối in "sạch: không phát hiện nào". <strong>Đạt khi:</strong> đúng dòng đó hiện ra sau khi bạn sửa ba chỗ. Nếu lệnh xoá vai trò báo thiếu <code>--ids</code> (danh sách rỗng vì vai trò chưa kịp lan truyền), chờ một phút rồi chạy lại. Dữ liệu mẫu "sau" trông như sau:</p></div>
<div class="out">sạch: không phát hiện nào
exit 0</div>
<p><strong>Tuỳ chọn, chỉ đọc, nếu bạn còn cụm AKS từ bài 5.2/5.3.</strong> Đừng dựng cụm chỉ để làm bước này. Xuất JSON thô của cụm rồi chạy lại audit; <code>audit-live.mjs</code> tự bỏ qua phần cụm khi không có tệp:</p>
<pre><code class="language-bash">az aks show --resource-group rg-labflow-aks --name aks-labflow-dev --output json &gt; live/cluster.raw.json
QUOTA_VMS=10 node audit-live.mjs live ./aks.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>cluster.raw.json</code> là một khối JSON dài; <code>audit-live.mjs</code> đọc từ đó <code>sku.tier</code>, <code>kubernetesVersion</code>, <code>tags.env</code> và từng phần tử của <code>agentPoolProfiles</code> (<code>count</code>, <code>currentOrchestratorVersion</code> hoặc <code>orchestratorVersion</code>, <code>upgradeSettings.maxSurge</code>, <code>nodeLabels</code>). Tên trường theo mô hình dữ liệu của dịch vụ; nếu bản <code>az</code> của bạn in tên khác, mở tệp JSON và chỉnh năm dòng ánh xạ trong <code>audit-live.mjs</code> (đó cũng là bài học: bộ kiểm luôn đứng sau một lớp ánh xạ dễ vỡ). Đổi <code>10</code> thành hạn mức thật quy ra số node (số vCPU được cấp ÷ số vCPU mỗi node; xem bằng <code>az vm list-usage --location &lt;vùng&gt; -o table</code>). <strong>Đạt khi:</strong> báo cáo có mã <code>PROD_ON_FREE_TIER</code> chỉ khi cụm bạn gắn tag <code>env=production</code> và ở bậc Free; cụm lab gắn <code>env=lab</code> thì không bị báo, và đó là đúng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — audit chỉ nhìn thấy những bên dùng bạn <em>khai</em>.</strong> <code>audit-live.mjs</code> chỉ xét các danh tính nằm trong <code>consumers.json</code>; một danh tính lạ có <code>AcrPush</code> trên registry sẽ bị bỏ qua vì không ai khai nhu cầu của nó. Kết quả "sạch" khi danh sách bên dùng thiếu là sạch giả. Cách tránh: đọc thêm danh sách <code>assignments.json</code> bằng mắt một lần (mọi <code>principalId</code> lạ là một câu hỏi "ai đây?"), và ở công ty coi việc "mọi quyền trên registry đều có chủ" là một quy tắc kiểm riêng.</p></div>

<h3>🛠 Mốc dự án 5 — nộp thẻ "registry, ai được làm gì, workload chạy ra sao" của đề tài bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế). Bảng dưới cho biết, với từng đề tài gợi ý, gợi ý thành phần chạy trên container. Đây là <em>gợi ý</em>, không phải đáp án.</p>
<table>
<thead><tr><th>Đề tài</th><th>Ảnh gợi ý trong registry và bên dùng</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>Ảnh <code>labflow/api</code> và <code>labflow/web</code>; bên dùng: kubelet của cụm (pull), pipeline build (push); Pod API đọc bí mật từ Key Vault bằng workload identity</td></tr>
<tr><td>API thư viện</td><td>Ảnh API mượn trả và ảnh job nhắc hạn; kubelet pull; pipeline push; một danh tính đọc chuỗi kết nối CSDL</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Ảnh web, ảnh API, ảnh worker xử lý đơn; pipeline push, cụm pull; danh tính của worker đọc khoá cổng thanh toán</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>Ảnh API và ảnh bộ chấm bài; kubelet pull cả hai; chỉ pipeline có quyền push; bộ chấm đọc kho đề qua một danh tính riêng với quyền chỉ đọc</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Ảnh Spring Boot (JAR trong ảnh nền JRE) và ảnh web; ghi rõ ai build, ai chạy; thành viên nhóm không cần quyền push cá nhân vì pipeline của nhóm đẩy ảnh</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê ít nhất hai ảnh, hai bên dùng registry với nhu cầu khác nhau, và một workload đọc bí mật; nêu vì sao cần (hoặc không cần) AKS</td></tr>
</tbody>
</table>
<p><strong>Yêu cầu của mốc:</strong></p>
<ol>
<li>Một thẻ <code>moc5.yml</code> cho đề tài của bạn: tên đề tài; tên resource group (dạng <code>rg-…</code>); ba tag <code>owner</code>, <code>env</code>, <code>cost</code>; registry (<code>name</code> hợp lệ, <code>sku</code>, <code>adminUser: false</code>); ít nhất 2 ảnh qua <code>imageProblems</code> không còn mã nào; ít nhất 2 bên dùng registry với nhu cầu khác nhau, mỗi bên có <code>how</code> là <code>managed-identity</code> hoặc <code>workload-identity-federation</code> và <code>role</code> đúng bằng vai trò tối thiểu cho nhu cầu của nó; một khối <code>workload</code> có <code>subject</code> dựng đúng và <code>startupProbe</code> đủ ngân sách cho <code>startSeconds</code>.</li>
<li>Hai đoạn văn của riêng bạn: <code>whyAks</code> (vì sao đề tài này cần AKS, ít nhất 40 ký tự, nêu thứ cụ thể) và <code>whenNotAks</code> (khi nào bạn sẽ chọn App Service hoặc Container Apps thay thế). Nếu bạn thật sự thấy đề tài không cần AKS, vẫn điền thẻ cho phần registry rồi nói rõ trong <code>whyAks</code> điều gì khiến nó sẽ cần.</li>
<li>Dòng <code>cleanup</code> ghi lệnh <code>az group delete</code> đúng tên resource group của bạn.</li>
<li>README ngắn (5–8 dòng): đâu là chỗ bộ kiểm không nhìn thấy (ví dụ: nó không biết app của bạn có thật sự khởi động trong <code>startSeconds</code> giây không; bạn đo bằng cách nào).</li>
</ol>
<p>Thẻ mẫu cho đề tài "Thư viện trường" (đề tài mẫu, <em>không phải</em> đáp án của bạn) và kết quả bộ kiểm trên ba thẻ (chạy thật; bộ kiểm đã dùng hàm lời giải để kết quả không phụ thuộc bản của bạn). Thẻ mẫu:</p>
<pre><code class="language-yaml">topic: Thư viện trường (mượn trả, nhắc hạn)
resourceGroup: rg-thuvien-lab5
tags: { owner: cuong, env: lab, cost: hoc }
registry: { name: acrthuvien7305, sku: Basic, adminUser: false }
images:
  - acrthuvien7305.azurecr.io/thuvien/api:1.0.0
  - acrthuvien7305.azurecr.io/thuvien/nhac-han:1.0.0
consumers:
  - { id: kubelet-aks, need: pull, how: managed-identity, role: AcrPull }
  - { id: pipeline-build, need: push, how: workload-identity-federation, role: AcrPush }
workload:
  namespace: thuvien
  serviceAccount: thuvien-api
  subject: system:serviceaccount:thuvien:thuvien-api
  startSeconds: 20
  startupProbe: { periodSeconds: 5, failureThreshold: 6 }
whyAks: Nhóm đã có hai dịch vụ cần chạy cạnh nhau và muốn tập kubectl, probe, workload identity như đi làm; chấp nhận trả tiền cụm trong lúc học
whenNotAks: Nếu chỉ còn một API và một việc theo giờ thì App Service có slot cộng Functions timer đã đủ, ít việc vận hành hơn nhiều
cleanup: az group delete --name rg-thuvien-lab5 --yes --no-wait</code></pre>
<p>Kết quả trên thẻ mẫu, trên thẻ trống (cho thấy bộ kiểm đòi gì) và trên một thẻ viết ẩu:</p>
<div class="out">kiểm moc5.example.yml
ĐẠT: thẻ Mốc 5 hợp lệ
exit 0</div>
<div class="out">kiểm moc5.yml
  - topic: ghi tên đề tài của bạn
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "owner" (cần đủ owner, env, cost)
  - tags: thiếu "env" (cần đủ owner, env, cost)
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - registry.name: 5–50 ký tự, chỉ chữ thường và số
  - registry.sku: Basic | Standard | Premium
  - registry.adminUser: phải là false (đăng nhập bằng danh tính Entra, không dùng tài khoản admin)
  - images: cần ít nhất 2 ảnh (có 0)
  - consumers: cần ít nhất 2 bên dùng registry với nhu cầu khác nhau (vd pull và push)
  - workload: cần namespace và serviceAccount
  - workload.subject: phải đúng system:serviceaccount::
  - workload.startSeconds: ghi số giây app của bạn cần để khởi động (lớn hơn 0)
  - whyAks: giải thích (&gt;= 40 ký tự) vì sao đề tài cần AKS
  - whenNotAks: nêu (&gt;= 40 ký tự) khi nào bạn sẽ chọn App Service hoặc Container Apps thay cho AKS
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 16 lỗi
exit 1</div>
<div class="out">kiểm moc5.bad.yml
  - resourceGroup: tên dạng rg-… (chữ thường, số, gạch ngang) để xoá cả lab bằng một lệnh
  - tags: thiếu "env" (cần đủ owner, env, cost)
  - tags: thiếu "cost" (cần đủ owner, env, cost)
  - registry.name: 5–50 ký tự, chỉ chữ thường và số
  - registry.sku: Basic | Standard | Premium
  - registry.adminUser: phải là false (đăng nhập bằng danh tính Entra, không dùng tài khoản admin)
  - images: cần ít nhất 2 ảnh (có 1)
  - images: acrcuahang.azurecr.io/cuahang/web:latest → NOT_IN_REGISTRY
  - images: acrcuahang.azurecr.io/cuahang/web:latest → LATEST_TAG
  - consumers: cần ít nhất 2 bên dùng registry với nhu cầu khác nhau (vd pull và push)
  - consumer kubelet-aks: how phải là managed-identity hoặc workload-identity-federation (không mật khẩu dài hạn)
  - consumers: kubelet-aks → TOO_BROAD (role ghi là "AcrPush")
  - workload.subject: phải đúng system:serviceaccount:cuahang:web
  - workload: app cần 60s để khởi động nhưng startupProbe chỉ cho 30s (periodSeconds × failureThreshold)
  - whyAks: giải thích (&gt;= 40 ký tự) vì sao đề tài cần AKS
  - whenNotAks: nêu (&gt;= 40 ký tự) khi nào bạn sẽ chọn App Service hoặc Container Apps thay cho AKS
  - cleanup: ghi lệnh az group delete đúng tên resourceGroup của bạn
CHƯA ĐẠT: 17 lỗi
exit 1</div>
<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc 5)</strong></p><ul><li><code>node check-moc5.mjs moc5.yml ./aks.mjs</code> in "ĐẠT: thẻ Mốc 5 hợp lệ" với bản <code>aks.mjs</code> đã sửa của bạn</li><li><code>whyAks</code> và <code>whenNotAks</code> nêu ít nhất một lý do cụ thể của đề tài (tên thành phần, con số bạn tự đo hoặc tự tính)</li><li>README nêu ít nhất một chỗ bộ kiểm không nhìn thấy</li></ul></div>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Đẩy thư mục lên Azure Repos (bài 0.1 đã tạo tổ chức và project) hoặc một kho bạn dùng, thêm <code>azure-pipelines.yml</code> ở gốc kho, rồi tạo pipeline từ tệp YAML này. Máy chạy được chọn ở khối <code>pool:</code> với dòng <code>vmImage: ubuntu-24.04</code> (dòng 5 và 6 của <code>azure-pipelines.yml</code>): đó là agent do Microsoft cung cấp (Microsoft-hosted agent). Bài này chỉ dùng cú pháp cơ bản (<code>trigger</code>, <code>pool</code>, <code>steps</code>); stage, environment và duyệt thủ công thuộc <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">chương 9</a>.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

steps:
  - task: UseNode@1
    inputs:
      version: '22.x'
  - script: npm ci
    displayName: Install js-yaml from the lock file
  - script: node check-aks.mjs ./aks.mjs
    displayName: Lab 5 rules
  - script: node report-plan.mjs ./aks.mjs plan.fixed
    displayName: Plan report (fails the build while findings remain)
  - script: node check-moc5.mjs moc5.yml ./aks.mjs
    displayName: Milestone 5 card</code></pre>
<p>Đây là <code>js-yaml</code> đọc lại các tệp YAML của bài, chạy thật ở máy soạn: không lỗi thụt lề, và các bước đọc ra đúng thứ tự:</p>
<div class="out">azure-pipelines.yml: trigger, pool, steps
plan/labflow-api.yaml: apiVersion, kind, metadata, spec
plan/labflow-identity.yaml: apiVersion, kind, metadata
plan.fixed/labflow-api.yaml: apiVersion, kind, metadata, spec
plan.fixed/labflow-identity.yaml: apiVersion, kind, metadata
moc5.yml: topic, resourceGroup, tags, registry, images, consumers, workload, whyAks, whenNotAks, cleanup
moc5.example.yml: topic, resourceGroup, tags, registry, images, consumers, workload, whyAks, whenNotAks, cleanup
moc5.bad.yml: topic, resourceGroup, tags, registry, images, consumers, workload, whyAks, whenNotAks, cleanup
các bước pipeline: UseNode@1 | Install js-yaml from the lock file | Lab 5 rules | Plan report (fails the build while findings remain) | Milestone 5 card</div>
<div class="callout warn"><p><strong>Tổ chức mới có thể chưa được chạy agent của Microsoft.</strong> Nếu lần chạy đầu báo <code>No hosted parallelism has been purchased or granted</code>, tổ chức của bạn chưa có parallelism (số job chạy song song) miễn phí cho Microsoft-hosted agent. Có hai đường: xin cấp miễn phí qua form của Microsoft (form này được dẫn từ tài liệu Azure DevOps về parallel jobs; thường phải chờ vài ngày làm việc), hoặc dựng một self-hosted agent (agent chạy trên máy của bạn) rồi đổi <code>pool:</code> thành <code>name: &lt;tên-pool-của-bạn&gt;</code>. Trong lúc chờ, vẫn chạy ba bộ kiểm ở máy bạn: kết quả giống hệt.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> lần chạy đầu thường <em>đỏ</em>: bước "Lab 5 rules" đỏ chừng nào <code>aks.mjs</code> còn hàm sai, bước "Plan report" đỏ chừng nào <code>plan.fixed/</code> còn phát hiện, bước "Milestone 5 card" đỏ chừng nào <code>moc5.yml</code> còn trống. Nếu pipeline báo lần đầu cần cấp quyền dùng tài nguyên (pool, kho), chọn <em>Permit</em> theo hướng dẫn trên trang chạy. <strong>Đạt khi:</strong> sau khi sửa xong cả ba, lần chạy kế tiếp xanh cả ba bước. Bước dựng ảnh thật và đẩy lên ACR bằng service connection không bí mật là việc của chương 9; ở đây pipeline chỉ chạy kiểm.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — pipeline đỏ vì thiếu <code>package-lock.json</code>.</strong> Bước <code>npm ci</code> chỉ chạy khi trong kho có <code>package-lock.json</code>; nếu bạn quên commit nó (hoặc <code>.gitignore</code> chặn mất), pipeline đỏ ngay bước 2 trước khi đến phép thử nào, và thông báo nhắc tới "lock file" chứ không nhắc tới bộ kiểm. Cách tránh: sau <code>npm install js-yaml@4</code>, chạy <code>git status</code> và đảm bảo cả <code>package.json</code> lẫn <code>package-lock.json</code> nằm trong lần commit.</p></div>

<h3>Dọn dẹp và đóng Mốc 5</h3>
<p>Kết thúc lab, xoá cả resource group trong một lệnh (script đã qua <code>shellcheck</code>, kết quả ngay dưới):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 5 — dọn: xoá cả resource group trong một lệnh.
set -euo pipefail
RG="rg-labflow-lab5"
az group delete --name "$RG" --yes --no-wait
echo "đã gửi lệnh xoá; kiểm sau vài phút: az group exists --name $RG (phải in false)"</code></pre>
<div class="out">shellcheck 0.11.0 lab-5.sh lab-5-sua.sh lab-5-down.sh
exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group delete … --no-wait</code> trả về ngay (không chờ xoá xong). Vài phút sau, <code>az group exists --name rg-labflow-lab5</code> in <code>false</code>. Nếu bạn còn dựng cụm AKS ở bài trước thì chúng nằm trong resource group khác: dọn bằng lệnh <code>az group delete</code> của bài đó. <strong>Đạt khi:</strong> <code>az group exists</code> in <code>false</code>, và trang Cost Management của bạn không còn tài nguyên nào của lab này.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead>
<tbody>
<tr><td><code>imageProblems</code> đúng (mười phép thử của nhóm <code>imageProblems</code> đạt)</td><td>1,5</td><td>Chạy <code>check-aks.mjs</code></td></tr>
<tr><td><code>registryProblems</code> đúng: có kế thừa phạm vi, phân biệt thiếu và thừa, không đếm quyền ở registry khác</td><td>2</td><td>Mười bốn phép thử đạt</td></tr>
<tr><td><code>surgeNodes</code>, <code>upgradePath</code>, <code>clusterProblems</code> đúng; bạn tự tính lại được bằng tay một ví dụ <code>SURGE_EXCEEDS_QUOTA</code></td><td>2</td><td>Mười tám phép thử đạt + phép tính viết trong README</td></tr>
<tr><td><code>workloadProblems</code> đúng, không báo nhầm <code>JWT_SECRET_FILE</code></td><td>1,5</td><td>Mười tám phép thử đạt</td></tr>
<tr><td>Đúng 22 phát hiện trên <code>plan/</code>; <code>plan.fixed/</code> còn 0 phát hiện và bạn giải thích được thứ tự sửa</td><td>1</td><td><code>report-plan.mjs</code> trên hai thư mục</td></tr>
<tr><td>Phần B: thấy ba mã rồi sửa tới khi sạch, đã dọn resource group (hoặc nói rõ vì sao chưa làm)</td><td>1</td><td>Ảnh chụp audit trước/sau + <code>az group exists</code> in <code>false</code></td></tr>
<tr><td>Mốc 5: thẻ qua <code>check-moc5.mjs</code>, <code>whyAks</code>/<code>whenNotAks</code> nêu lý do cụ thể của đề tài (không chung chung)</td><td>1</td><td>Đọc thẻ</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Thêm một mã mới.</strong> Viết <code>PROBE_SAME_PATH</code>: liveness và readiness cùng đường dẫn (khi readiness có thể kiểm phụ thuộc như CSDL, liveness trỏ cùng đường đó thì CSDL chậm sẽ khiến kubelet khởi động lại container, vốn không giúp được gì). Đọc trang Kubernetes về probe và ghi nguồn cùng ngày đọc vào comment trước khi bạn tin tôi.</li>
<li><strong>Chạy bộ kiểm trên registry thật chỉ-đọc.</strong> Viết script chạy <code>az role assignment list --scope … --include-inherited</code> trên một registry bạn <em>chỉ có quyền Reader</em> (ví dụ của lớp, nếu giảng viên cho phép) và tìm mọi <code>principalId</code> không có trong danh sách bên dùng. Đây là việc thật của intern tuần thứ hai.</li>
<li><strong>Đổi kế hoạch nâng cấp thành lịch.</strong> Dùng <code>upgradePath</code> để in lịch: mỗi bước một dòng, kèm số vòng thay nút của từng pool theo <code>ceil(nodes / surge)</code> (ước lượng của lab; bài 5.2 nêu rõ đây không phải cam kết của AKS).</li>
<li><strong>Policy thay lời nhắc.</strong> Đọc <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5 Quản trị</a> và viết (chưa cần chạy) một ý tưởng Azure Policy khiến <code>ADMIN_USER_ENABLED</code> không xảy ra được ngay từ đầu, thay vì phát hiện sau. Lưu ý Policy chặn được <em>cấu hình</em> (admin user, tag) nhưng không tạo ra quota: hạn mức VM vẫn là việc xin Azure.</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần thứ này</h3>
<p>cuongthai.com hôm nay chạy trên một VPS: Docker Compose giữ web, API, PostgreSQL và Redis; ảnh build ở máy nhà, đẩy lên registry, VPS kéo về rồi tráo; <code>deploy-nha.sh</code> là cửa deploy duy nhất; bí mật nằm ở <code>.env</code> trên VPS. Ở đó <em>không có</em> ba thứ lab này kiểm: không có quyền kéo/đẩy chia theo vai (một người cầm chìa), không có nâng cấp từng bước minor của một cụm, không có chuỗi danh tính Pod → Key Vault (thay bằng một tệp <code>.env</code> mà chỉ người có quyền SSH đọc được).</p>
<p>Nhưng mục tiêu của bộ kiểm thì cuongthai.com đã từng cần. Ngày 18/08/2026 dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl, engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi API khởi động lại vô tận và chết 502 khoảng bảy phút. Bài học ghi lại lúc đó: "build xanh không có nghĩa là ảnh chạy được" (kết quả là thêm chốt kiểm trước khi đẩy). <code>imageProblems</code> và các hàm của lab là chốt kiểm kiểu đó cho kế hoạch hạ tầng: <em>kế hoạch xanh không có nghĩa là Pod sẽ đọc được bí mật</em>, và Phần B có mặt vì nó nhìn trạng thái thật, không chỉ bản vẽ. Còn ngày 02/07/2026, production chạy nhầm một bản build dựng dở không gắn route <code>/api/v1/gifs</code> và trả 404; hệ quả là smoke-test chặn 404 sau deploy. Smoke-test đó chính là phiên bản "một người, một máy" của <code>NO_READINESS_PROBE</code>: kiểm xem cái vừa tráo vào có thật sự trả lời không.</p>
<p>Khi nào chưa cần ACR + AKS? Khi một người deploy, tải vừa với một máy, chịu được vài giây gián đoạn lúc tráo container, và bạn đã có kỷ luật "ảnh có tag cố định, deploy một cửa". Một VPS + Compose + script vẫn đủ, rẻ và dễ đọc hơn nhiều. Chúng đáng giá khi (a) nhiều người hoặc nhiều đội cùng deploy và cần phân quyền theo vai, (b) khách yêu cầu truy vết, duyệt trước production, và danh tính không mật khẩu dài hạn, (c) nhiều dịch vụ cần lên xuống độc lập và tự hồi phục. Nói được điều này trong phỏng vấn cho thấy bạn chọn công cụ theo vấn đề chứ không theo mốt.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Registry là tài nguyên dùng chung có chủ.</strong> Thường một registry cho cả đội trong một resource group riêng có tag <code>owner</code>/<code>env</code>/<code>cost</code>; quyền gán cho <em>group</em> chứ không cho từng người (bài 2.2), và tài khoản admin của registry luôn tắt (nhiều nơi bắt buộc bằng Azure Policy).</li>
<li><strong>Pipeline đẩy ảnh bằng danh tính liên kết, không bằng mật khẩu.</strong> Service connection dùng workload identity federation, vai trò <code>AcrPush</code> ở phạm vi registry (bài 9.4). Người dev thường không có quyền push trực tiếp lên registry của production.</li>
<li><strong>Cụm không dùng bậc Free cho production</strong>, có lịch nâng cấp theo từng bản minor và cửa sổ bảo trì, và quota VM được kiểm trước khi nâng cấp, vì lỗi thiếu quota giữa chừng là lỗi nâng cấp quen thuộc.</li>
<li><strong>Intern thường nhận quyền Reader hoặc Contributor ở một resource group</strong> của subscription khách, kèm quyền Azure Kubernetes Service Cluster User Role để lấy kubeconfig. Việc tuần đầu hay là đọc: <code>az role assignment list</code>, <code>az acr repository show-tags</code>, <code>kubectl get pods</code>. Bộ kiểm chỉ-đọc như lab này là món quà tốt cho cả đội.</li>
<li><strong>Khách outsourcing hay hỏi truy vết:</strong> bản nào đang chạy trên cụm, build từ commit nào, ai duyệt. Tag cố định hoặc digest, gắn với commit và work item (bài 8.3), là câu trả lời; tag <code>latest</code> là cách nhanh nhất để mất khả năng này.</li>
<li><strong>Một lệnh dọn cho lab.</strong> Mọi thứ thử nghiệm trong một resource group riêng có tag <code>env=lab</code>, xoá bằng <code>az group delete</code>, và ngân sách có cảnh báo từ trước khi bạn tạo tài nguyên đầu tiên.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Làm sao để cụm AKS kéo ảnh từ ACR mà không lưu mật khẩu registry ở đâu cả?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Gán vai trò <code>AcrPull</code> trên registry cho danh tính kubelet của cụm (danh tính được cụm dùng để kéo ảnh). Có thể làm bằng <code>--attach-acr</code> lúc tạo hoặc cập nhật cụm. Tắt tài khoản admin của registry để không còn mật khẩu dài hạn nào.</li>
<li><em>Đào sâu:</em> "Sao không dùng admin user cho nhanh?" Vì đó là một cặp tên/mật khẩu dùng chung, không ghi được ai làm gì theo từng danh tính, lộ là mất quyền ngay, và không thu hồi theo từng bên được.</li>
<li><em>Lỗi hay gặp:</em> nói "tạo imagePullSecret chứa mật khẩu" như cách duy nhất; hoặc gán AcrPush cho cụm "cho chắc".</li>
</ul>
<p><strong>2. (Fresher) "Pod dùng workload identity nhưng gọi Key Vault bị từ chối. Em kiểm theo thứ tự nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Đi theo chuỗi từ Pod tới Key Vault: Pod có dùng đúng ServiceAccount và nhãn <code>azure.workload.identity/use</code> không; ServiceAccount có annotation client-id đúng không; federated credential có khớp issuer, subject (namespace và tên ServiceAccount) và audience không; danh tính có vai trò đọc bí mật trên Key Vault không; rồi mới nghĩ tới độ trễ lan truyền vai trò.</li>
<li><em>Đào sâu:</em> "Vì sao subject sai namespace lại hỏng mà không có lỗi cú pháp?" Vì Entra ID chỉ so chuỗi với federated credential đã đăng ký; nó không biết bạn "định" namespace nào.</li>
<li><em>Lỗi hay gặp:</em> nhảy thẳng sang gán thêm quyền Owner cho danh tính "cho chắc", làm sai tận gốc rồi che bằng quyền thừa.</li>
</ul>
<p><strong>3. (1–2 năm) "Cụm đang ở 1.33, khách muốn lên 1.35. Em lên kế hoạch thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Nếu cụm không phải LTS thì đi từng bản minor (1.33 → 1.34 → 1.35), mỗi bước nâng control plane trước rồi tới từng node pool (pool không được mới hơn control plane). Kiểm quota VM đủ cho số nút phụ (surge) trước khi bắt đầu, chọn surge hợp lý (phần trăm làm tròn lên), thử trên cụm staging, đặt cửa sổ bảo trì, và có kế hoạch nếu một pool kẹt.</li>
<li><em>Đào sâu:</em> "Vì sao không nhảy thẳng cho nhanh?" Cụm không-LTS không được nhảy cóc bản minor; còn LTS thì khác (nhưng đi kèm bậc Premium). Chi tiết PodDisruptionBudget (giới hạn số Pod được ngừng cùng lúc) sẽ học kỹ ở khoá Kubernetes.</li>
<li><em>Lỗi hay gặp:</em> không hỏi quota, hoặc quên rằng cụm Free không có cam kết SLA.</li>
</ul>
<p><strong>4. (3+ năm) "Khi nào em khuyên KHÔNG dùng AKS?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Khi chỉ có một hai dịch vụ web đơn giản (App Service có slot hoặc Container Apps đã đủ, ít việc vận hành hơn), khi đội chưa có người biết Kubernetes vận hành được ngoài giờ, hoặc khi chi phí vận hành cụm lớn hơn lợi ích. Chọn AKS khi cần API Kubernetes thật, hệ sinh thái công cụ trên đó, hoặc nhiều dịch vụ cần mô hình triển khai chung.</li>
<li><em>Đào sâu:</em> "Em đo 'đáng dùng' bằng gì?" Số dịch vụ, số đội, nhu cầu tuỳ biến mạng/lập lịch, năng lực vận hành, và chi phí cơ hội: thời gian đội dùng để nuôi cụm thay vì làm tính năng.</li>
<li><em>Lỗi hay gặp:</em> "Kubernetes là tiêu chuẩn nên dùng hết", hoặc ngược lại "Kubernetes quá phức tạp, không bao giờ dùng"; cả hai đều bỏ qua bối cảnh.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là <code>aks.solution.mjs</code> đầy đủ. Năm hàm được đánh dấu <code>[SỬA]</code> là phần khác bản khởi đầu:</p>
<pre><code class="language-javascript">// aks.mjs — bộ kiểm kế hoạch ACR + AKS của LabFlow (Lab 5). Bản LỜI GIẢI.
// Mọi quy tắc là quy tắc CỦA LAB, rút từ bài 5.1–5.3 — không phải Azure thật; mỗi hàm ghi ý của trang tài liệu nó dựa vào.

export const AUDIENCE = 'api://AzureADTokenExchange';
export const NAME_RE = /^[a-z0-9]{5,50}$/;
export const ACR_ROLES = { AcrPull: ['pull'], AcrPush: ['pull', 'push'], AcrDelete: ['delete'] };
export const NEED = { pull: ['pull'], push: ['pull', 'push'], delete: ['delete'] };
export const TAG_KEYS = ['owner', 'env', 'cost'];

// [SỬA 1] tên ảnh &lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;@&lt;digest&gt;. Tên registry 5–50 chữ thường/số; tag trôi nổi (latest, hoặc không ghi tag) thì không biết đang chạy bản nào; digest thì bất biến.
export function imageProblems(ref, loginServer) {
  const out = [];
  const [truocDigest, digest = null] = ref.split('@');
  const slash = truocDigest.indexOf('/');
  const host = slash &lt; 0 ? '' : truocDigest.slice(0, slash);
  const phanCon = slash &lt; 0 ? truocDigest : truocDigest.slice(slash + 1);
  const c = phanCon.lastIndexOf(':');
  const tag = c &gt;= 0 ? phanCon.slice(c + 1) : null;
  if (host.endsWith('.azurecr.io')) {
    if (!NAME_RE.test(host.slice(0, -'.azurecr.io'.length))) out.push('BAD_REGISTRY_NAME');
    else if (host !== loginServer) out.push('NOT_IN_REGISTRY');
  } else out.push('NOT_IN_REGISTRY');
  if (!digest) {
    if (tag === null) out.push('NO_TAG');
    else if (tag === 'latest') out.push('LATEST_TAG');
  }
  return out;
}

// [SỬA 2] trang container-registry-roles: AcrPull = pull; AcrPush = push + pull; AcrDelete = xoá. Gán ở cấp trên thì kế thừa xuống registry.
// ID tài nguyên Azure thường không phân biệt hoa thường ⇒ so sánh sau khi đưa về chữ thường.
const trong = (cha, con) =&gt; { const a = cha.toLowerCase(), b = con.toLowerCase(); return b === a || b.startsWith(a + '/'); };
export function registryProblems(reg) {
  const out = [];
  if (reg.adminUserEnabled) out.push({ code: 'ADMIN_USER_ENABLED', subject: reg.name });
  if (reg.anonymousPullEnabled) out.push({ code: 'ANONYMOUS_PULL_ON', subject: reg.name });
  for (const c of reg.consumers) {
    const duoc = new Set(reg.assignments.filter((a) =&gt; a.who === c.id &amp;&amp; trong(a.scope, reg.scope)).flatMap((a) =&gt; ACR_ROLES[a.role] ?? []));
    const can = NEED[c.need];
    if (can.some((x) =&gt; !duoc.has(x))) out.push({ code: 'MISSING_ACCESS', subject: c.id });
    else if ([...duoc].some((x) =&gt; !can.includes(x))) out.push({ code: 'TOO_BROAD', subject: c.id });
  }
  return out;
}

// [SỬA 3] trang upgrade-aks-node-pools-rolling: surge mặc định 1; phần trăm làm tròn LÊN. Trang upgrade-aks-control-plane: cụm không-LTS không nhảy cóc bản minor.
export function surgeNodes(maxSurge, nodes) {
  if (maxSurge === undefined || maxSurge === null) return 1;
  const s = String(maxSurge);
  return s.endsWith('%') ? Math.ceil((nodes * Number(s.slice(0, -1))) / 100) : Number(s);
}
const minor = (v) =&gt; Number(v.split('.')[1]);
export function upgradePath(c) {
  const tu = minor(c.controlPlaneVersion), den = minor(c.target);
  if (den &lt;= tu) return [];
  if (c.lts) return [&#96;1.&#36;{den}&#96;];
  return Array.from({ length: den - tu }, (_, i) =&gt; &#96;1.&#36;{tu + 1 + i}&#96;);
}
// so sánh phiên bản theo TỪNG SỐ (chuỗi "1.9.2" &gt; "1.10.0" là sai)
export function cmpVersion(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) { const d = (x[i] ?? 0) - (y[i] ?? 0); if (d) return d; }
  return 0;
}

// [SỬA 4] control plane phải &gt;= mọi node pool; production không nên ở bậc Free (không có SLA bồi thường); nodeSelector phải khớp nhãn của một pool;
// quy tắc của lab: mỗi lần chỉ nâng MỘT pool, nên đỉnh = tổng số nút hiện có + surge lớn nhất, và không được vượt quota VM của bạn.
export function clusterProblems(c, nodeSelector = {}) {
  const out = [];
  if (c.env === 'production' &amp;&amp; c.tier === 'free') out.push({ code: 'PROD_ON_FREE_TIER', subject: c.name });
  if (c.plannedSteps &amp;&amp; c.plannedSteps.join() !== upgradePath(c).join()) out.push({ code: 'UPGRADE_SKIPS_MINOR', subject: c.name });
  for (const p of c.pools) if (cmpVersion(p.version, c.controlPlaneVersion) &gt; 0) out.push({ code: 'POOL_AHEAD_OF_CONTROL_PLANE', subject: p.name });
  const tong = c.pools.reduce((n, p) =&gt; n + p.nodes, 0);
  const surge = Math.max(...c.pools.map((p) =&gt; surgeNodes(p.maxSurge, p.nodes)));
  if (tong + surge &gt; c.quotaVms) out.push({ code: 'SURGE_EXCEEDS_QUOTA', subject: c.name });
  for (const [k, v] of Object.entries(nodeSelector)) if (!c.pools.some((p) =&gt; p.labels?.[k] === v)) out.push({ code: 'NODESELECTOR_NO_POOL', subject: &#96;&#36;{k}=&#36;{v}&#96; });
  return out;
}

// Ngân sách khởi động (giây) trước khi kubelet giết container: có startupProbe thì dùng nó, không thì dùng liveness. Mặc định của Kubernetes: period 10, failureThreshold 3, initialDelay 0.
// Xấp xỉ (bỏ timeoutSeconds). Không có probe nào thì không ai giết ⇒ vô hạn.
export function startBudget(c) {
  const p = c.startupProbe ?? c.livenessProbe;
  if (!p) return Infinity;
  return (p.initialDelaySeconds ?? 0) + (p.periodSeconds ?? 10) * (p.failureThreshold ?? 3);
}

// [SỬA 5] workload identity (đường SDK): ServiceAccount có annotation client-id; Pod có nhãn use=true và dùng đúng ServiceAccount;
// federated credential khớp CHÍNH XÁC issuer, subject, audience; Key Vault chỉ cho quyền đọc; bí mật không nằm trong manifest; có readiness; đủ thời gian khởi động.
export function workloadProblems(w) {
  const out = [];
  const add = (code, subject) =&gt; out.push({ code, subject });
  const sa = w.sa, pod = w.deployment.spec.template, spec = pod.spec, c = spec.containers[0];
  const dung = spec.serviceAccountName ?? 'default';
  if (dung !== sa.metadata.name) add('WRONG_SERVICE_ACCOUNT', dung);
  if (!sa.metadata.annotations?.['azure.workload.identity/client-id']) add('NO_CLIENT_ID_ANNOTATION', sa.metadata.name);
  if (pod.metadata?.labels?.['azure.workload.identity/use'] !== 'true') add('NO_WI_LABEL', w.deployment.metadata.name);
  const subject = &#96;system:serviceaccount:&#36;{sa.metadata.namespace}:&#36;{sa.metadata.name}&#96;;
  if (w.fic.subject !== subject) add('SUBJECT_MISMATCH', w.fic.subject);
  if (w.fic.issuer !== w.oidcIssuer) add('ISSUER_MISMATCH', w.fic.issuer);
  if (!(w.fic.audiences ?? []).includes(AUDIENCE)) add('AUDIENCE_MISMATCH', (w.fic.audiences ?? []).join(','));
  if (['Key Vault Secrets Officer', 'Key Vault Administrator'].includes(w.kvRole)) add('KV_WRITE_ROLE', w.kvRole);
  // Quy tắc đơn giản hoá của lab (không phải danh sách vai trò đầy đủ của Azure): ngoài ba vai trò đọc được đã biết
  // (Secrets User; Officer và Administrator đã bị bắt ở nhánh trên) thì coi là không đọc được bí mật.
  // Vai trò tuỳ biến có quyền getSecret sẽ bị gắn nhầm nhãn này.
  else if (w.kvRole !== 'Key Vault Secrets User') add('KV_CANNOT_READ', w.kvRole);
  for (const e of c.env ?? []) if (e.value !== undefined &amp;&amp; /PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL/i.test(e.name) &amp;&amp; !/_FILE$/.test(e.name)) add('PLAIN_SECRET_ENV', e.name);
  if (!c.readinessProbe) add('NO_READINESS_PROBE', c.name);
  if (startBudget(c) &lt; w.appStartSeconds) add('START_BUDGET_TOO_SMALL', c.name);
  return out;
}

// Phần viết sẵn: gom kết quả để báo cáo.
export function planProblems(p) {
  const nodeSelector = p.deployment.spec.template.spec.nodeSelector ?? {};
  const out = [];
  for (const ref of p.registry.images) for (const code of imageProblems(ref, p.registry.loginServer)) out.push({ area: 'image', code, subject: ref });
  for (const f of registryProblems(p.registry)) out.push({ area: 'registry', ...f });
  for (const f of clusterProblems(p.cluster, nodeSelector)) out.push({ area: 'cluster', ...f });
  for (const f of workloadProblems({ sa: p.sa, deployment: p.deployment, fic: p.fic.credential, oidcIssuer: p.fic.oidcIssuer, kvRole: p.fic.kvRole, appStartSeconds: p.fic.appStartSeconds })) out.push({ area: 'workload', ...f });
  return out;
}</code></pre>
<p>Bộ kiểm trên lời giải, chạy thật ở máy soạn (nhóm cuối và dòng tổng kết):</p>
<div class="out">…
workloadProblems
  ok    khối lượng sạch
  ok    Pod dùng ServiceAccount default
  ok    ServiceAccount thiếu annotation client-id
  ok    Pod thiếu nhãn azure.workload.identity/use
  ok    nhãn use phải là chuỗi "true"
  ok    subject sai namespace
  ok    issuer của cụm khác
  ok    audience sai
  ok    Key Vault Secrets Officer là quyền GHI
  ok    Reader không đọc được ruột bí mật
  ok    mật khẩu viết thẳng vào env
  ok    biến *_FILE chỉ là đường dẫn tệp, không phải bí mật
  ok    bí mật lấy từ Secret (valueFrom) thì được
  ok    thiếu readinessProbe
  ok    startupProbe 5s × 12 = 60s đủ cho app khởi động 45s
  ok    chỉ liveness mặc định: 10s × 3 = 30s &lt; 45s
  ok    initialDelaySeconds cộng vào ngân sách
  ok    không probe nào thì không ai giết

Tất cả 60 phép thử ĐẠT
exit 0</div>
<p>Điểm đáng nhớ: (1) <code>imageProblems</code> xét <em>host</em> trước, vì tên registry sai (chữ hoa) cho một lỗi gốc duy nhất, không cộng thêm <code>NOT_IN_REGISTRY</code>; (2) <code>registryProblems</code> trả <code>MISSING_ACCESS</code> trước <code>TOO_BROAD</code> vì thiếu quyền là thứ làm hệ thống không chạy, còn thừa quyền là thứ chưa nổ; (3) tiền tố giống nhưng khác tên (<code>acrlabflow48211</code>) không được coi là "cha": phải so cả dấu <code>/</code>; (4) so phiên bản theo từng số vì <code>"1.9.2" &gt; "1.10.0"</code> khi so chuỗi; (5) tên kết thúc <code>_FILE</code> chứa đường dẫn tệp, không phải bí mật.</p>
<p>Bản <code>plan/</code> sau khi sửa thành <code>plan.fixed/</code>: đây là <code>diff -r -x '*.json' plan plan.fixed</code> chạy thật (phần YAML; thay đổi ở hai tệp JSON nằm ngay dưới):</p>
<div class="out">diff -r -x *.json plan/labflow-api.yaml plan.fixed/labflow-api.yaml
14a15
&gt;         azure.workload.identity/use: "true"
15a17
&gt;       serviceAccountName: labflow-api
20c22
&lt;           image: acrlabflow4821.azurecr.io/labflow/api:latest
---
&gt;           image: acrlabflow4821.azurecr.io/labflow/api:1.4.2
24,25d25
&lt;             - name: DB_PASSWORD
&lt;               value: "doi-sau"
27a28,33
&gt;           startupProbe:
&gt;             httpGet:
&gt;               path: /healthz
&gt;               port: 3000
&gt;             periodSeconds: 5
&gt;             failureThreshold: 12
30a37,40
&gt;               port: 3000
&gt;           readinessProbe:
&gt;             httpGet:
&gt;               path: /readyz
diff -r -x *.json plan/labflow-identity.yaml plan.fixed/labflow-identity.yaml
5a6,7
&gt;   annotations:
&gt;     azure.workload.identity/client-id: "&lt;managed-identity-client-id&gt;"</div>
<p>Thay đổi ở ba tệp JSON (<code>diff</code> đã bỏ qua vì định dạng JSON thay đổi nhiều dòng): <code>registry.json</code> tắt admin user, đổi <code>AcrPush</code> của <code>webapp-mi</code> thành <code>AcrPull</code>, thêm <code>AcrPull</code> cho <code>nguoi-moi</code>, đưa quyền của <code>bao-cao-job</code> về đúng registry này, đưa mọi gán về phạm vi registry (hẹp nhất có thể), và đổi danh sách ảnh sang tag cố định cùng một ảnh theo digest; <code>cluster.json</code> nâng bậc lên standard, đưa <code>plannedSteps</code> thành <code>["1.34", "1.35"]</code>, hạ phiên bản pool <code>apps</code> về 1.33.4, sửa nhãn <code>lab-flow</code> thành <code>labflow</code> và đổi <code>quotaVms</code> từ 10 lên 12 <em>với giả định</em> bạn đã xin và được duyệt tăng quota (xem ngay dưới); <code>federation.json</code> đổi vai trò thành <code>Key Vault Secrets User</code>, subject về <code>system:serviceaccount:labflow:labflow-api</code> và audience về <code>api://AzureADTokenExchange</code>. Quyết định cuối đáng nói: <code>quotaVms</code> là <em>hạn mức bạn đã xin được</em>, ví dụ sau khi ticket tăng quota được duyệt, không phải con số bạn tự gõ cho bộ kiểm im lặng. Sửa số trong tệp không tạo thêm VM nào. Trong thực tế bạn gửi yêu cầu tăng quota và chỉ ghi 12 khi có xác nhận; còn bộ kiểm chỉ báo "với kế hoạch này sẽ thiếu". Nếu chưa được duyệt, cách sửa không cần "bịa" quota là hạ <code>maxSurge</code> của pool <code>apps</code> từ <code>33%</code> xuống <code>1</code> (đỉnh VM = 9 + 1 = 10, vừa hạn mức cũ) hoặc giảm số nút của pool; đổi lại, nâng cấp chạy lâu hơn.</p>
<p>Báo cáo trên <code>plan.fixed/</code>, chạy thật:</p>
<div class="out">sạch: không phát hiện nào
exit 0</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node check-aks.mjs ./aks.mjs</code> và ghi lại số phép thử đạt trước khi sửa gì.</li>
<li>Sửa <code>surgeNodes</code> và <code>upgradePath</code> (hai hàm ngắn nhất), chạy lại: nhóm "surgeNodes và upgradePath" phải xanh hết.</li>
<li>Sửa nốt ba hàm; dừng khi thấy "Tất cả 60 phép thử ĐẠT". Chạy <code>node report-plan.mjs ./aks.mjs plan</code> và đối chiếu với 22 phát hiện ở trên.</li>
<li>Mở <code>moc5.yml</code>, điền thẻ cho đề tài của bạn, chạy <code>node check-moc5.mjs moc5.yml ./aks.mjs</code> tới khi "ĐẠT".</li>
</ol><p><strong>Đạt khi:</strong> <code>check-aks.mjs</code> in "Tất cả 60 phép thử ĐẠT" và <code>check-moc5.mjs</code> in "ĐẠT: thẻ Mốc 5 hợp lệ".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">registry (kho ảnh container)</span><span class="v">Nơi lưu và phát ảnh container; ở Azure là Azure Container Registry (ACR).</span></div>
<div class="kv"><span class="k">digest (dấu vân tay nội dung ảnh)</span><span class="v">Mã băm bất biến của một ảnh; tag có thể bị trỏ sang ảnh khác, digest thì không.</span></div>
<div class="kv"><span class="k">kubelet identity (danh tính kubelet)</span><span class="v">Danh tính managed identity mà các node dùng để kéo ảnh; gán AcrPull cho nó là cách cụm kéo ảnh không mật khẩu.</span></div>
<div class="kv"><span class="k">surge (nút phụ lúc nâng cấp)</span><span class="v">Số nút dựng thêm tạm thời để thay dần nút cũ; cần quota VM, mặc định 1, phần trăm làm tròn lên.</span></div>
<div class="kv"><span class="k">federated credential (thông tin xác thực liên kết)</span><span class="v">Cấu hình trên danh tính Azure nói "tin token của issuer này, subject này, audience này"; không có bí mật nào.</span></div>
<div class="kv"><span class="k">startupProbe (probe khởi động)</span><span class="v">Phép thử cho app khởi động chậm: chừng nào chưa qua thì liveness chưa chạy; ngân sách ≈ periodSeconds × failureThreshold.</span></div>
<div class="kv"><span class="k">readinessProbe (probe sẵn sàng)</span><span class="v">Phép thử quyết định Pod có được nhận lưu lượng không; không qua thì Pod bị rút khỏi Service nhưng không bị giết.</span></div>
<div class="kv"><span class="k">least privilege (quyền tối thiểu)</span><span class="v">Chỉ cấp đúng hành động bên dùng cần; <code>TOO_BROAD</code> là mã bắt vi phạm của nó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ảnh container nên có tag cố định hoặc digest; <code>latest</code> và "không ghi tag" làm mất khả năng truy vết và rollback.</li>
<li>Quyền trên registry tính theo hợp các vai trò ở mọi phạm vi chứa nó; kiểm cả hai chiều: thiếu (<code>MISSING_ACCESS</code>) và thừa (<code>TOO_BROAD</code>), và tắt tài khoản admin.</li>
<li>Nâng cấp AKS là kế hoạch có công thức: từng bước minor với cụm thường, control plane trước, surge làm tròn lên và đủ quota.</li>
<li>Chuỗi danh tính Pod → Key Vault có sáu mắt xích; subject, issuer và audience phải khớp chính xác từng ký tự; bí mật không nằm trong manifest.</li>
<li>Bộ kiểm chỉ đúng khi quy tắc của nó đúng: ghi rõ đâu là quy tắc của Azure, đâu là quy tắc của lab, và kiểm cả trạng thái thật chứ không chỉ bản vẽ.</li>
<li>Một VPS + Compose + script vẫn đủ cho một người, tải vừa; ACR + AKS đáng giá khi có nhiều người, khách yêu cầu truy vết, hoặc nhiều dịch vụ cần lên xuống độc lập.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Container Registry — tài liệu chính thức</span><span class="lc-sub">Vai trò, xác thực, SKU, tag và dọn ảnh: nền của <code>imageProblems</code> và <code>registryProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Kubernetes Service — tài liệu chính thức</span><span class="lc-sub">Nâng cấp, node pool, workload identity và probe: nền của <code>clusterProblems</code> và <code>workloadProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Workload identity federation</span><span class="lc-sub">Vì sao issuer, subject, audience phải khớp chính xác và không cần bí mật dài hạn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">So sánh dịch vụ AWS và Azure</span><span class="lc-sub">Bảng đối chiếu chính thức dùng cho bảng ở đầu bài.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tham chiếu lệnh</span><span class="lc-sub">Tra <code>az acr</code>, <code>az role assignment</code>, <code>az aks</code> và cách dùng <code>--query</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Chapter 5 quiz (8 questions)|||5.5 — Kiểm tra chương 5 (8 câu)",
      slug: "azd-5-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 5: tag duy nhất ở ACR, AcrPull cho kubelet identity, hai lớp quyền AKS, đường nâng cấp không nhảy minor, surge và hạn mức vCPU, subject của federated credential, liveness và readiness, xoay bí mật và biến môi trường.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Quiz</span>
<h2>Before a container reaches production on Azure, you can say who pulls the image, who may enter the cluster and why a secret did not arrive</h2>
<p class="lead">Eight situations from Chapter 5 (Azure Container Registry, AKS, the deployment to AKS with Key Vault, and the lab). You have 12 minutes. Read the setting or the number in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a deployment should use a unique tag, and which tag may stay stable.</li>
<li>I can name which identity pulls an image on AKS (the kubelet identity) and which role it needs (AcrPull).</li>
<li>I can separate the two permission layers of AKS: the Azure layer (get the kubeconfig) and the layer inside the cluster (read Pods).</li>
<li>I can write the upgrade path between two Kubernetes versions on a non-LTS cluster, and work out the surge nodes and the vCPU they need.</li>
<li>I can read a federated credential (issuer, subject, audience) and spot the field that no longer matches after a deploy into another namespace.</li>
<li>I can tell a liveness probe from a readiness probe, and say why a rotated secret may not reach an environment variable.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1 Azure Container Registry</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2 AKS</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">5.3 Deploying to AKS</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-4-lab">5.4 Lab 5</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">The registry</span><span class="lz-d">Unique tag to deploy, lock the released tag; the kubelet identity pulls with AcrPull, the pipeline pushes with AcrPush.</span></div><div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">The cluster</span><span class="lz-d">Azure runs the control plane; you own node pools, upgrades (no skipped minor, surge needs quota) and two permission layers.</span></div><div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">The workload</span><span class="lz-d">Federated credential matches issuer, subject and audience exactly; liveness stays shallow, readiness checks dependencies; rotation needs a restart for environment variables.</span></div><div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">The lab</span><span class="lz-d">A checker reads the plan files and flags tags, roles, versions, surge and identity chains before you pay for them.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — blaming the layer where the error shows up.</strong> The error appears at <code>kubectl</code>, or at the pod, or at the pull, and the first instinct is to fix that very place. In this chapter the cause often sits one layer away: the role on the other identity, the second permission layer, the field of the token that changed with the namespace, the variable fixed at start. Before you answer, write down which identity acts at that moment and which layer checks it, then compare it with what was granted.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then reread the matching section or rerun the command of that lesson. At work or in an interview, saying "I would first check which identity does the action and which role it holds" is a better answer than a guess.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — AKS documentation</span><span class="lc-sub">Upgrades, node pools, Entra ID integration and workload identity, the official source for questions 3 to 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Container Registry documentation</span><span class="lc-sub">Tags, roles and authentication, the official source for questions 1 and 2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — AWS to Azure services comparison</span><span class="lc-sub">The official map between ECR and ACR, EKS and AKS, useful when you explain this chapter to someone who knows AWS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Kiểm tra</span>
<h2>Trước khi một container lên production trên Azure, bạn nói được ai kéo ảnh, ai được vào cụm và vì sao bí mật không tới nơi</h2>
<p class="lead">Tám tình huống rút từ Chương 5 (Azure Container Registry, AKS, triển khai lên AKS với Key Vault, và lab). Bạn có 12 phút. Đọc kỹ cài đặt hoặc con số trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao triển khai nên dùng tag duy nhất, và tag nào được phép để ổn định.</li>
<li>Tôi nói được danh tính nào kéo ảnh trên AKS (kubelet identity, danh tính của tác nhân trên node) và nó cần vai trò nào (AcrPull).</li>
<li>Tôi phân biệt được hai lớp quyền của AKS: lớp Azure (lấy kubeconfig, tệp kết nối cụm) và lớp trong cụm (đọc Pod).</li>
<li>Tôi viết được đường nâng cấp giữa hai phiên bản Kubernetes ở cụm không-LTS, và tính được số node phụ (surge) cùng số vCPU chúng cần.</li>
<li>Tôi đọc được một federated credential (issuer: bên phát hành, subject: chủ thể, audience: đối tượng nhận) và chỉ ra trường không còn khớp sau khi deploy sang namespace khác.</li>
<li>Tôi phân biệt được liveness probe với readiness probe (phép kiểm còn sống / sẵn sàng), và nói được vì sao bí mật đã xoay có thể không tới biến môi trường.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">5.1 Azure Container Registry</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">5.2 AKS</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">5.3 Deploy lên AKS</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-5-4-lab">5.4 Lab 5</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Kho ảnh</span><span class="lz-d">Triển khai bằng tag duy nhất, khoá tag đã phát hành; kubelet identity kéo ảnh bằng AcrPull, pipeline đẩy ảnh bằng AcrPush.</span></div><div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Cụm</span><span class="lz-d">Azure lo control plane (phần điều khiển); bạn lo node pool, nâng cấp (không nhảy cóc minor, surge cần hạn mức) và hai lớp quyền.</span></div><div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Ứng dụng</span><span class="lz-d">Federated credential khớp chính xác issuer, subject, audience; liveness để nông, readiness kiểm phụ thuộc; xoay bí mật thì biến môi trường cần khởi động lại.</span></div><div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Lab</span><span class="lz-d">Bộ kiểm đọc tệp kế hoạch và báo tag, vai trò, phiên bản, surge, chuỗi danh tính trước khi bạn trả tiền.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổ lỗi cho tầng đang hiện lỗi.</strong> Lỗi hiện ở <code>kubectl</code>, ở pod hoặc ở lúc kéo ảnh, và phản xạ đầu tiên là sửa đúng chỗ đó. Ở chương này nguyên nhân thường nằm cách đó một tầng: vai trò của danh tính khác, lớp quyền thứ hai, trường token đã đổi theo namespace, biến bị chốt lúc khởi động. Trước khi chọn, hãy viết ra danh tính nào đang hành động ở khoảnh khắc đó và tầng nào kiểm nó, rồi so với những gì đã được cấp.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi đọc lại phần tương ứng hoặc chạy lại lệnh của bài đó. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm trước xem danh tính nào đang làm việc đó và nó giữ vai trò gì" tốt hơn là đoán.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu AKS</span><span class="lc-sub">Nâng cấp, node pool, tích hợp Entra ID và workload identity, nguồn chính thức cho câu 3 đến 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/container-registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Container Registry</span><span class="lc-sub">Tag, vai trò và xác thực, nguồn chính thức cho câu 1 và 2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Đối chiếu dịch vụ AWS và Azure</span><span class="lc-sub">Bản đồ chính thức giữa ECR và ACR, EKS và AKS, hữu ích khi bạn giải thích chương này cho người đã biết AWS.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A pipeline pushes labflow/api:latest to the registry and the Deployment manifest says image: acrlabflow.azurecr.io/labflow/api:latest. After a bad release nobody can say which build runs on which node. What is the fix?|||Một pipeline đẩy labflow/api:latest lên registry và manifest Deployment ghi image: acrlabflow.azurecr.io/labflow/api:latest. Sau một bản phát hành lỗi, không ai nói được node nào đang chạy bản build nào. Cách sửa là gì?",
            "options": [
              "Keep latest but enable the registry admin user, so that the pulls can be traced back to one person each|||Giữ latest nhưng bật admin user của registry, để mỗi lần kéo truy ra được từng người một",
              "Keep latest but run az acr login again on every node before each pull, so each node gets a fresh image|||Giữ latest nhưng chạy lại az acr login trên mỗi node trước mỗi lần kéo, để node nào cũng nhận ảnh mới",
              "Deploy by a unique tag (build number or commit SHA) and lock the released tag with write-enabled false|||Triển khai bằng tag duy nhất (số build hoặc mã commit) và khoá tag đã phát hành bằng write-enabled false",
              "Switch the registry to the Premium SKU, because only Premium keeps the old versions of a moving tag|||Đổi registry sang bậc Premium, vì chỉ Premium mới giữ lại các phiên bản cũ của một tag hay di chuyển"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A stable tag such as latest keeps moving, so two nodes can pull at different moments and run different builds, and a rollback has no fixed target. The ACR tag guidance is: unique tags for deployments, stable tags for base images, and lock deployed tags (write-enabled false). Option A is the tempting one: the admin user is a shared password, it cannot say who pulled, and it does not fix the moving tag. Re-logging in (B) renews a token, not an image, and SKU (D) is not what makes a tag fixed.|||Tag ổn định như latest cứ di chuyển, nên hai node kéo vào hai lúc khác nhau có thể chạy hai bản build khác nhau, và việc quay lui không có đích cố định. Hướng dẫn tag của ACR là: tag duy nhất cho triển khai, tag ổn định cho ảnh nền, và khoá tag đã triển khai (write-enabled false). Phương án A hấp dẫn nhất nhưng sai: admin user là một mật khẩu chung, không cho biết ai kéo, và không làm tag đứng yên. Đăng nhập lại (B) làm mới token chứ không làm mới ảnh, còn bậc SKU (D) không phải thứ làm tag cố định."
          },
          {
            "question": "The image acrlabflow.azurecr.io/labflow/api:v1.4.2 exists in the registry (you listed it). The pod on AKS sits in ImagePullBackOff. The pipeline's identity has AcrPush on that registry, and the cluster was created without any registry option. What do you check and fix first?|||Ảnh acrlabflow.azurecr.io/labflow/api:v1.4.2 có trong registry (bạn đã liệt kê ra). Pod trên AKS kẹt ở ImagePullBackOff. Danh tính của pipeline có AcrPush trên registry đó, còn cụm được tạo mà không khai tuỳ chọn nào về registry. Bạn kiểm và sửa gì trước?",
            "options": [
              "The cluster's kubelet identity lacks AcrPull on this registry; grant it with az aks update --attach-acr|||Danh tính kubelet của cụm thiếu AcrPull trên registry này; gán bằng az aks update --attach-acr",
              "The pipeline identity needs AcrPull as well, because every pull goes through the identity that pushed the image|||Danh tính pipeline cần thêm AcrPull, vì mọi lần kéo đều đi qua đúng danh tính đã đẩy ảnh lên",
              "Enable the admin user and put its password in an imagePullSecret, the recommended way to pull on AKS|||Bật admin user và đặt mật khẩu của nó vào imagePullSecret, cách kéo ảnh được khuyên dùng trên AKS",
              "Give the kubelet identity AcrPush, since AcrPull is only for people and AcrPush also allows pulling|||Gán AcrPush cho danh tính kubelet, vì AcrPull chỉ dành cho người còn AcrPush thì kéo được luôn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The node agent (kubelet) pulls with its own managed identity, and by default that identity has no role on the registry. The page for AKS-ACR integration says --attach-acr assigns AcrPull to the kubelet identity, and the person running it needs a high role (Owner or similar). Option B confuses who pushes with who pulls: the pipeline identity is not the one the node uses. Option C is the tempting old habit: it works but brings back a shared password. Option D breaks least privilege: AcrPush on a node lets a compromised node overwrite images.|||Tác nhân trên node (kubelet) kéo ảnh bằng managed identity riêng của nó, và mặc định danh tính đó không có vai trò nào trên registry. Trang tích hợp AKS–ACR ghi --attach-acr gán AcrPull cho danh tính kubelet, và người chạy lệnh cần vai trò cao (Owner hoặc tương đương). Phương án B lẫn người đẩy với người kéo: danh tính pipeline không phải danh tính mà node dùng. Phương án C là thói quen cũ hấp dẫn nhất: chạy được nhưng đem mật khẩu chung quay lại. Phương án D phá nguyên tắc quyền tối thiểu: AcrPush trên node cho phép một node bị chiếm ghi đè ảnh."
          },
          {
            "question": "An intern has Contributor on the resource group of an AKS cluster that has Entra ID and Azure RBAC for Kubernetes turned on. az aks get-credentials succeeds, but kubectl get pods -n default prints Forbidden. What is the cause and the right fix?|||Một intern có Contributor trên resource group của cụm AKS đã bật Entra ID và Azure RBAC cho Kubernetes. az aks get-credentials chạy được, nhưng kubectl get pods -n default báo Forbidden. Nguyên nhân và cách sửa đúng là gì?",
            "options": [
              "Contributor lacks the right to fetch the kubeconfig, so the real error is in get-credentials; assign Cluster User Role to the intern and the problem is gone|||Contributor không có quyền lấy kubeconfig, nên lỗi thật nằm ở get-credentials; gán Cluster User Role cho intern là hết vấn đề",
              "The intern should always run az aks get-credentials --admin, which skips Entra and is meant as the everyday way in|||Intern nên luôn chạy az aks get-credentials --admin, vì nó bỏ qua Entra và được dự tính làm đường vào hằng ngày",
              "The Free tier of the cluster blocks every read from a user who is not an admin until the cluster moves to the Standard tier|||Bậc Free của cụm chặn mọi việc đọc từ người không phải admin cho tới khi cụm được chuyển sang bậc Standard",
              "Contributor covers fetching the kubeconfig, but reading Pods needs a second role, such as Azure Kubernetes Service RBAC Reader|||Contributor đã gồm việc lấy kubeconfig, nhưng đọc Pod cần vai trò thứ hai, như Azure Kubernetes Service RBAC Reader"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "AKS has two permission layers. Layer one is Azure: az aks get-credentials needs listClusterUserCredential, which Contributor includes, so it succeeds. Layer two is inside the cluster: with Azure RBAC for Kubernetes the Azure Kubernetes Service RBAC roles decide what kubectl may do, and a new assignment can take up to five minutes to apply. Option A is the tempting one because the error appears after login, but the failing command is kubectl, not get-credentials. Option B is the break-glass path, meant to be temporary, and the tier (C) has nothing to do with permissions.|||AKS có hai lớp quyền. Lớp một là Azure: az aks get-credentials cần listClusterUserCredential, mà Contributor đã có, nên lệnh chạy được. Lớp hai nằm trong cụm: với Azure RBAC cho Kubernetes, các vai trò Azure Kubernetes Service RBAC quyết định kubectl được làm gì, và gán mới có thể mất tới năm phút mới có hiệu lực. Phương án A hấp dẫn nhất vì lỗi hiện sau khi đăng nhập, nhưng lệnh thất bại là kubectl, không phải get-credentials. Phương án B là cửa thoát hiểm, chỉ để tạm, còn bậc dịch vụ (C) không liên quan gì tới quyền."
          },
          {
            "question": "A non-LTS AKS cluster (Free tier) runs Kubernetes 1.33 and the team wants 1.35. Which plan follows the upgrade rules?|||Một cụm AKS không-LTS (bậc Free) đang chạy Kubernetes 1.33 và đội muốn lên 1.35. Kế hoạch nào đúng với luật nâng cấp?",
            "options": [
              "Upgrade every node pool to 1.35 first, then the control plane, so that the workloads move before the brain|||Nâng mọi node pool lên 1.35 trước, rồi mới tới control plane, để khối lượng công việc đi trước phần điều khiển",
              "Go through 1.34 first, then 1.35, with the control plane never older than any node pool|||Đi qua 1.34 trước rồi mới lên 1.35, với control plane không bao giờ cũ hơn bất kỳ node pool nào",
              "Jump straight from 1.33 to 1.35 in one az aks upgrade, because the Free tier allows skipping a minor version|||Nhảy thẳng từ 1.33 lên 1.35 bằng một lệnh az aks upgrade, vì bậc Free cho phép bỏ qua một bản minor",
              "Create the 1.35 node pool first and delete the old one, because a control plane may stay at 1.33 forever|||Tạo node pool 1.35 trước rồi xoá pool cũ, vì control plane được phép ở 1.33 mãi mãi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The upgrade page gives three rules: a non-LTS cluster cannot skip a minor version (1.33 to 1.34 to 1.35), the control plane must be equal or newer than every node pool, and a plain az aks upgrade does the control plane first, then each pool. Option C is the tempting one: skipping minors is only allowed for LTS clusters, and LTS comes with the Premium tier, not Free. Options A and D both put a node pool ahead of the control plane, which is not allowed.|||Trang nâng cấp nêu ba luật: cụm không-LTS không được nhảy cóc bản minor (1.33 rồi 1.34 rồi 1.35), control plane phải bằng hoặc mới hơn mọi node pool, và az aks upgrade thường nâng control plane trước rồi tới từng pool. Phương án C hấp dẫn nhất: chỉ cụm LTS mới được nhảy cóc minor, mà LTS đi cùng bậc Premium chứ không phải Free. Phương án A và D đều đặt node pool đi trước control plane, điều không được phép."
          },
          {
            "question": "A user node pool has 10 nodes of 2 vCPU each and --max-surge 33%. The regional vCPU quota for that VM size is 26 and nothing else uses it. You start the upgrade. What does the arithmetic say?|||Một user node pool có 10 node, mỗi node 2 vCPU, và --max-surge 33%. Hạn mức vCPU của vùng cho cỡ VM đó là 26 và không có gì khác dùng. Bạn bắt đầu nâng cấp. Phép tính nói gì?",
            "options": [
              "It fits: 33% of 10 is rounded down to 3 surge nodes, so 13 nodes are 26 vCPU, exactly the quota|||Vừa đủ: 33% của 10 làm tròn xuống 3 node phụ, nên 13 node là 26 vCPU, đúng bằng hạn mức",
              "It fits: surge nodes are free of quota because they live only a few minutes during the upgrade|||Vừa đủ: node phụ không tính vào hạn mức vì chúng chỉ sống vài phút trong lúc nâng cấp",
              "It does not fit: rounded up to 4 surge nodes, 14 nodes need 28 vCPU; lower --max-surge to 3 or ask for quota|||Không đủ: làm tròn lên 4 node phụ, 14 node cần 28 vCPU; hạ --max-surge xuống 3 hoặc xin thêm hạn mức",
              "It does not fit: surge always doubles the pool, so 20 nodes need 40 vCPU; the only fix is more quota|||Không đủ: surge luôn nhân đôi pool, nên 20 node cần 40 vCPU; cách sửa duy nhất là xin thêm hạn mức"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The upgrade page says the surge value takes an integer or a percentage, a percentage is rounded up, and the surge nodes need vCPU quota like any other VM. 33% of 10 is 3.3, rounded up to 4, so the peak is 14 nodes x 2 vCPU = 28 vCPU, above 26. Option A is the tempting one because it rounds the wrong way. Surge is not quota-free (B), and the default surge is 1 node, not a doubling (D). Redo the sum on paper to see it.|||Trang nâng cấp ghi giá trị surge nhận số nguyên hoặc phần trăm, phần trăm được làm tròn lên, và node phụ cần hạn mức vCPU như mọi VM khác. 33% của 10 là 3,3, làm tròn lên thành 4, nên đỉnh là 14 node x 2 vCPU = 28 vCPU, vượt 26. Phương án A hấp dẫn nhất vì làm tròn sai chiều. Node phụ không miễn hạn mức (B), và surge mặc định là 1 node chứ không nhân đôi (D). Hãy tự tính lại trên giấy để thấy rõ."
          },
          {
            "question": "The federated credential has subject system:serviceaccount:labflow:labflow-api. The team deploys the same manifests into namespace staging, and the pod cannot read Key Vault although the role Key Vault Secrets User is assigned. Why?|||Federated credential có subject system:serviceaccount:labflow:labflow-api. Đội deploy cùng bộ manifest vào namespace staging, và pod không đọc được Key Vault dù vai trò Key Vault Secrets User đã gán. Vì sao?",
            "options": [
              "The subject now says staging, which matches no federated credential; add one for that namespace|||Subject giờ mang tên staging, không khớp federated credential nào; thêm một cái cho namespace đó",
              "The role must be upgraded to Key Vault Secrets Officer, since Secrets User only reads secrets of one namespace|||Phải nâng vai trò lên Key Vault Secrets Officer, vì Secrets User chỉ đọc được bí mật của một namespace",
              "The audience api://AzureADTokenExchange is valid only for the namespace where the cluster was created|||Audience api://AzureADTokenExchange chỉ hợp lệ với namespace nơi cụm được tạo ra",
              "The OIDC issuer URL changes for every namespace, so the credential must be recreated after each deploy|||Địa chỉ OIDC issuer đổi theo từng namespace, nên credential phải tạo lại sau mỗi lần deploy"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Entra ID compares three fields exactly: issuer, subject and audience. The subject contains the namespace and the ServiceAccount name, so the same manifest in another namespace presents a different subject and is refused, even though the vault role is fine. Option B is the tempting one: a vault role has no namespace, and a stronger role would also break least privilege. The audience (C) and the issuer (D) belong to the cluster, not to a namespace. The lesson's simulation shows the same refusal for staging and for the default ServiceAccount.|||Entra ID so ba trường khớp chính xác: issuer, subject và audience. Subject chứa namespace và tên ServiceAccount, nên cùng manifest ở namespace khác mang subject khác và bị từ chối, dù vai trò trên vault không sai. Phương án B hấp dẫn nhất: vai trò vault không có khái niệm namespace, và vai trò mạnh hơn còn phá quyền tối thiểu. Audience (C) và issuer (D) thuộc về cụm chứ không theo namespace. Mô phỏng của bài 5.3 cho thấy cùng kiểu từ chối với staging và với ServiceAccount default."
          },
          {
            "question": "A Deployment sets livenessProbe httpGet path /readyz, and /readyz also checks the database. The database stalls for a minute. With the default failureThreshold of 3 and period of 10 seconds, what happens, and what is the better design?|||Một Deployment đặt livenessProbe httpGet path /readyz, và /readyz còn kiểm cả cơ sở dữ liệu. CSDL đứng một phút (60 giây). Với failureThreshold mặc định 3 và chu kỳ 10 giây, chuyện gì xảy ra và thiết kế nào tốt hơn?",
            "options": [
              "Only the failing Pod is removed from the Service; nothing restarts, so the design is fine as it is|||Chỉ Pod đang lỗi bị gỡ khỏi Service; không gì khởi động lại, nên thiết kế này ổn như hiện tại",
              "The Pods are restarted one at a time and the database recovers faster; keep the check in liveness|||Các Pod được khởi động lại từng cái và CSDL hồi phục nhanh hơn; cứ giữ phép kiểm ở liveness",
              "Nothing happens until a startup probe is added, because liveness only runs once at start|||Không có gì xảy ra cho tới khi thêm startup probe, vì liveness chỉ chạy một lần lúc khởi động",
              "The kubelet restarts every Pod; keep liveness shallow and move the database check to readiness|||Kubelet khởi động lại mọi Pod; giữ liveness nông và chuyển phép kiểm CSDL sang readiness"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The kubelet restarts the container after three consecutive failed probes, 10 seconds apart, so after about 30 seconds of continuous failure. A stall of exactly 30 seconds sits right on the edge (it depends on when the probes fall and on timeouts), so it is not guaranteed to produce three failures in a row; that is why the stall here lasts a minute, which always covers at least six probes. Since every Pod depends on the same database, they all fail together and a small database blip becomes a restart storm. Readiness is the right place for dependency checks: a failing readiness only removes the Pod from the Service endpoints, with no restart. Option A describes readiness, not liveness, and is the tempting mix-up. Restarting Pods does not heal a database (B), and liveness runs periodically, not once (C). The 5.3 simulation shows both outcomes.|||Kubelet khởi động lại container sau ba lần probe trượt liên tiếp, cách nhau 10 giây, tức sau khoảng 30 giây trượt liên tục. Nếu CSDL chỉ đứng đúng 30 giây thì nằm đúng mép, chưa chắc đủ ba lần trượt liên tiếp (tuỳ lúc probe rơi vào và timeout), nên đề cho đứng một phút: luôn có ít nhất sáu lần probe rơi vào khoảng đó. Vì mọi Pod phụ thuộc cùng một CSDL nên chúng cùng trượt, và một cú chập chờn nhỏ của CSDL thành cơn bão khởi động lại. Readiness mới là chỗ kiểm phụ thuộc: readiness trượt chỉ gỡ Pod khỏi danh sách endpoint của Service, không khởi động lại. Phương án A tả readiness chứ không phải liveness, là chỗ lẫn hấp dẫn nhất. Khởi động lại Pod không chữa được CSDL (B), và liveness chạy định kỳ chứ không chỉ một lần (C). Mô phỏng ở bài 5.3 cho thấy cả hai kết cục."
          },
          {
            "question": "Secret rotation is on for the Secrets Store CSI driver. You change the database password in Key Vault and wait ten minutes. The mounted file has the new value, but the API still connects with the old one until a manual restart. The API reads DATABASE_URL from an environment variable fed by secretKeyRef. Why?|||Rotation của Secrets Store CSI driver đã bật. Bạn đổi mật khẩu CSDL trong Key Vault rồi đợi mười phút. Tệp gắn vào Pod đã có giá trị mới, nhưng API vẫn nối bằng giá trị cũ cho tới khi khởi động lại tay. API đọc DATABASE_URL từ biến môi trường lấy qua secretKeyRef. Vì sao?",
            "options": [
              "The driver polls Key Vault only once a day, so ten minutes is too short for the mounted file to change|||Driver chỉ hỏi Key Vault mỗi ngày một lần, nên mười phút là quá ngắn để tệp đã gắn đổi theo",
              "An environment variable is fixed when the container starts, so the app sees a new value only after a restart|||Biến môi trường được chốt lúc container khởi động, nên ứng dụng chỉ thấy giá trị mới sau khi khởi động lại",
              "Key Vault keeps serving the old version of a secret until that secret is deleted and then purged|||Key Vault cứ trả phiên bản cũ của bí mật cho tới khi bí mật đó bị xoá rồi purge",
              "Workload identity tokens are cached for the whole life of the cluster and only an upgrade refreshes them|||Token của workload identity được lưu đệm suốt vòng đời cụm và chỉ một lần nâng cấp mới làm mới được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The driver rewrites the file in the volume (the page gives a 2-minute default poll once rotation is enabled) and updates the synced Kubernetes Secret, but a container environment variable is fixed at container start, and a volume mounted with subPath does not receive updates either. So either read the file when opening each connection, or plan kubectl rollout restart after every rotation. Option A is the tempting one: it blames the poll interval, yet the file already changed. Key Vault serves the new version as the latest (C), and the token does not live that long (D).|||Driver ghi lại tệp trong volume (trang tài liệu ghi chu kỳ hỏi mặc định 2 phút khi bật rotation) và cập nhật Secret đồng bộ của Kubernetes, nhưng biến môi trường của container bị chốt lúc container khởi động, còn volume gắn bằng subPath cũng không nhận cập nhật. Vì vậy hoặc đọc tệp mỗi lần mở kết nối, hoặc lên kế hoạch kubectl rollout restart sau mỗi lần xoay. Phương án A hấp dẫn nhất: nó đổ cho chu kỳ hỏi, nhưng tệp đã đổi rồi. Key Vault trả bản mới làm bản mới nhất (C), và token không sống lâu đến thế (D)."
          }
        ]
      },
    },
  ],
};
