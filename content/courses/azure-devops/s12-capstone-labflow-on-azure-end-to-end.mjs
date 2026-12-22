/**
 * azure-devops — Chapter 12 — Capstone: LabFlow on Azure, end to end / Chương 12 — Dự án cuối khoá: LabFlow trên Azure từ đầu tới cuối
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T11:05. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — Capstone: LabFlow on Azure, end to end|||Chương 12 — Dự án cuối khoá: LabFlow trên Azure từ đầu tới cuối",
  description: "Từ work item tới production trên Azure, dựng lại được bằng code.",
  lessons: [
    {
      title: "12.1 — Infrastructure in Bicep or Terraform: resource groups, App Service or AKS, PostgreSQL, Storage, Key Vault, Monitor|||12.1 — Hạ tầng bằng Bicep hoặc Terraform: resource group, App Service hoặc AKS, PostgreSQL, Storage, Key Vault, Monitor",
      slug: "azd-12-1-ha-tang",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép cả hạ tầng LabFlow (danh tính, App Service, PostgreSQL, Storage, Key Vault, Monitor, ngân sách) thành một bản vẽ Bicep/Terraform không có khoá trong cấu hình, có tag và có một lệnh xoá sạch.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.1 — Infrastructure in Bicep or Terraform: App Service/AKS, PostgreSQL, Key Vault, Monitor|||12.1 — Hạ tầng bằng Bicep/Terraform: App Service/AKS, PostgreSQL, Key Vault, Monitor
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Capstone: LabFlow on Azure</span>
<h2>Build the whole LabFlow infrastructure from one file of code: identities instead of keys, budget and tags built in, and one command to wipe it</h2>
<p class="lead">Over eleven chapters you built the pieces by hand: resource group, App Service, PostgreSQL, Storage, Key Vault, Monitor. This lesson assembles them into <strong>a single blueprint</strong> in Bicep (with a parallel Terraform version), so you can rebuild the whole environment with one command and <strong>wipe it</strong> with another. By the end you have infrastructure running in your own account with no password or key in the configuration, every resource tagged, and a budget watching the bill. That is exactly what an intern DevOps gets handed in the first week of a real project.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-12-1-ha-tang/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-12-1-ha-tang/</code>. The program text is in Vietnamese.</p></div>

<h3>Scenario: "build me a staging that matches production" (hypothetical)</h3>
<p>On Monday of your second OJT week, the team lead messages you: "Build me a staging environment like production, I demo it to the client this afternoon." If production was clicked together in the portal over many months, you have to guess: who enabled what, where the password sign-in was turned off, how the tags were written. If production is described in an <code>infra/</code> folder in the repo, you change one parameter, <code>env</code>, from <code>prod</code> to <code>staging</code> and run it. That is the difference between guessing and re-running. This whole lesson puts you on the second side.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Terraform basics on AWS</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">State: S3 backend, locks and drift</a>: you declared resources in code, ran <code>plan</code> → <code>apply</code> → <code>destroy</code>, and know that Terraform remembers what it built in a <em>state</em> file. This lesson does <strong>not</strong> re-teach that concept.</p></div>
<p>Bicep and Terraform syntax on Azure is in <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">lesson 10.1</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">lesson 10.2</a>; each service is in earlier chapters. This lesson is where you <strong>assemble</strong> them for a real application and add the rules that only exist when everything lives in one blueprint.</p>

<h3>Analogy: a crate with a packing list</h3>
<p>Recall: a <strong>resource group</strong> is a project's crate: throw the crate away and everything goes. Infrastructure as code is the <em>packing list taped to the lid</em>: whoever opens it knows what must be inside, and if the crate burns there is a list to pack a new one. A "managed identity" is an access badge tied to each machine: nobody keeps a key in a pocket. By the end you will see all three ideas (crate, list, badge) in the same file.</p>

<h3>The big picture: what LabFlow consists of</h3>
<p>Before writing a line of code, look at everything that goes in the crate. Each box is a resource; every "who uses whom" arrow is a place where a permission must be granted.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Resource group <code>rg-labflow-lab</code></div><div class="lz-nsub">The crate: owner tags, its own budget, delete the crate and everything goes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">User-assigned managed identity <code>id-labflow-lab</code></div><div class="lz-nsub">The application's badge. Created first so permissions can be granted in the same deployment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App Service plan + web app (or AKS)</div><div class="lz-nsub">Where Express/Next.js runs; wears the badge from item 2; no connection string with a key.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL Flexible Server</div><div class="lz-nsub">Entra sign-in only (the badge from item 2), password sign-in disabled.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Storage account + <code>uploads</code> container</div><div class="lz-nsub">User images/files; no public access, shared key disabled.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Key Vault</div><div class="lz-nsub">For the secrets you cannot avoid (third-party API keys); access controlled by RBAC.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Log Analytics + Application Insights</div><div class="lz-nsub">Where the app and platform send logs and metrics; lesson 12.3 builds dashboards and alerts on top.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Budget for this resource group only</div><div class="lz-nsub">Watches money per crate: emails at 50% and 90% spent, and when the forecast reaches 100%.</div></div></div>
</div>

<h3>Mapping to AWS: the same blueprint, different names</h3>
<p>You built this very blueprint on AWS in the cloud-aws course. The table below follows Microsoft's official comparison; what to remember is in the last column, where Azure actually <strong>differs</strong> and not just in name.</p>
<table><thead><tr><th>Job</th><th>AWS</th><th>Azure (this lesson)</th><th>What differs</th></tr></thead><tbody>
<tr><td>Group resources + delete with one command</td><td>CloudFormation stack / tags + manual cleanup</td><td>Resource group + <code>az group delete</code></td><td>The resource group is built into the model, not an extra tool</td></tr>
<tr><td>Identity for an application</td><td>IAM role on an instance profile</td><td>Managed identity (user-assigned)</td><td>Permissions are granted by Azure RBAC at the exact resource scope</td></tr>
<tr><td>Run the web app</td><td>Elastic Beanstalk / App Runner</td><td>App Service</td><td>The plan is the bill; the web app just lives inside a plan</td></tr>
<tr><td>Run containers / Kubernetes (when the client asks)</td><td>EKS / ECS</td><td>AKS (or Container Apps)</td><td>AKS is real Kubernetes like EKS; ECS is not Kubernetes, so for containers without managing a cluster it is closer to Container Apps than to App Service</td></tr>
<tr><td>Database</td><td>RDS PostgreSQL</td><td>Azure Database for PostgreSQL – Flexible Server</td><td>Sign in with Entra instead of a password</td></tr>
<tr><td>Files</td><td>S3</td><td>Storage account + Blob container</td><td>A storage account name is globally unique and only 3–24 characters</td></tr>
<tr><td>Secrets</td><td>Secrets Manager</td><td>Key Vault</td><td>Soft delete: the name stays reserved after deletion</td></tr>
<tr><td>Logs, metrics</td><td>CloudWatch</td><td>Log Analytics + Application Insights</td><td>App Insights writes into a Log Analytics workspace</td></tr>
<tr><td>Watch spending</td><td>AWS Budgets</td><td>Budget in Cost Management</td><td>Can be set directly at resource group scope</td></tr>
</tbody></table>

<h3>Two first decisions: which tool, where to run</h3>
<p><strong>Bicep or Terraform?</strong> Either does this job; the lesson gives both and writes them with the same structure block by block so you can compare. Bicep is Azure-only and has no state file (Azure is the source of truth). Terraform works on every cloud (you know it from AWS) but has state that must be stored properly. Client projects usually pick one already; the intern's job is to read both.</p>
<p><strong>App Service or AKS?</strong> This choice decides both the bill and the amount of operations work:</p>
<table><thead><tr><th></th><th>App Service</th><th>AKS</th></tr></thead><tbody>
<tr><td>What you hand over</td><td>Code (or an image) and settings</td><td>A container image + Kubernetes manifests</td></tr>
<tr><td>Who patches the OS and runtime</td><td>Azure</td><td>Azure runs the control plane; you own node pools, upgrades, manifests</td></tr>
<tr><td>Zero-downtime deploy</td><td>Deployment slot + swap</td><td>Kubernetes rolling update</td></tr>
<tr><td>Fits when</td><td>One web app/API, a small team</td><td>Many services, or the client requires Kubernetes</td></tr>
</tbody></table>
<p>This lesson takes <strong>App Service as the main path</strong> because it is enough for LabFlow and costs less operating effort; AKS is a replacement snippet at the end of the Terraform part. For the cluster itself see <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">lesson 5.2</a> and the <a href="/courses/kubernetes">kubernetes</a> course.</p>

<h3>Folder layout: anyone can find their way</h3>
<pre><code class="language-text">chay/azd-12-1-ha-tang/
├── infra/
│   ├── main.bicep            # cả hạ tầng LabFlow
│   ├── main.bicepparam       # tham số của môi trường (env, owner, email)
│   └── modules/pg-admin.bicep
├── terraform/
│   ├── labflow/              # cùng bản vẽ bằng azurerm
│   ├── aks-thay-the.tf       # đoạn thay App Service bằng AKS
│   └── ten-tag/              # chỉ tính tên và tag, chạy không cần Azure
├── app-doc-bi-mat.mjs        # app đọc Key Vault bằng danh tính
├── app-entra-pg-blob.mjs     # app nối PostgreSQL + Blob bằng token Entra
├── xau/main-xau.bicep        # tệp sai cố ý cho máy kiểm
└── lab-1-dung.sh  lab-2-kiem.sh  lab-3-don.sh</code></pre>
<p>Convention: <code>infra/</code> lives in the same repo as the application code; <code>xau/</code> (Vietnamese for "bad") holds a deliberately wrong file for the checker. Environments differ only in the <strong>parameter file</strong>, never in the code.</p>

<h3>Names and tags: the two cheapest ways to avoid a mess later</h3>
<p>Tags are sub-meters: later, "who pays for this" can only be answered if resources carry owner and environment tags (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5</a> teaches Azure Policy that enforces tags). Names have their own rules per resource type, and there are <strong>two length limits that bite</strong>. According to Microsoft's naming rules page (read 10 Dec 2026): storage account and Key Vault names are at most 24 characters and globally unique; web apps 2–60; resource groups 1–90. The lesson uses one shared formula: <code>type-labflow-environment-suffix</code>. Because Terraform runs without Azure, we test the formula with a real program right now (this version only computes names and tags, it creates nothing on Azure):</p>
<pre><code class="language-hcl"># Chạy được KHÔNG cần Azure: chỉ tính tên và tag bằng locals, cùng công thức với terraform/labflow/main.tf
variable "env" {
  type    = string
  default = "prod"
}

variable "suffix" {
  type    = string
  default = "k3x9q"
}

variable "owner" {
  type    = string
  default = "cuong"
}

locals {
  tags = {
    project = "labflow"
    env     = var.env
    owner   = var.owner
  }

  storage_raw = "stlabflow&#36;{var.env}&#36;{var.suffix}"
  kv_raw      = "kv-labflow-&#36;{var.env}-&#36;{var.suffix}"

  names = {
    resource_group = "rg-labflow-&#36;{var.env}"
    storage        = substr(local.storage_raw, 0, 24)
    key_vault      = substr(local.kv_raw, 0, 24)
    postgres       = "psql-labflow-&#36;{var.env}-&#36;{var.suffix}"
    web_app        = "app-labflow-&#36;{var.env}-&#36;{var.suffix}"
  }

  limits = {
    storage        = 24
    key_vault      = 24
    web_app        = 60
    resource_group = 90
  }
}

output "names" {
  value = local.names
}

output "do_dai" {
  value = { for k, v in local.names : k =&gt; "&#36;{length(v)}/&#36;{local.limits[k]}" if contains(keys(local.limits), k) }
}

output "storage_bi_cat" {
  value = length(local.storage_raw) &gt; 24
}

output "tags" {
  value = local.tags
}</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7

$ terraform apply -var env=prod -var suffix=k3x9q
{
  "names": {
    "key_vault": "kv-labflow-prod-k3x9q",
    "postgres": "psql-labflow-prod-k3x9q",
    "resource_group": "rg-labflow-prod",
    "storage": "stlabflowprodk3x9q",
    "web_app": "app-labflow-prod-k3x9q"
  },
  "do_dai": {
    "key_vault": "21/24",
    "resource_group": "15/90",
    "storage": "18/24",
    "web_app": "22/60"
  },
  "storage_bi_cat": false
}
tags: {"env":"prod","owner":"cuong","project":"labflow"}

$ terraform apply -var env=staging -var suffix=k3x9q2m7p1z4a
{
  "names": {
    "key_vault": "kv-labflow-staging-k3x9q",
    "postgres": "psql-labflow-staging-k3x9q2m7p1z4a",
    "resource_group": "rg-labflow-staging",
    "storage": "stlabflowstagingk3x9q2m7",
    "web_app": "app-labflow-staging-k3x9q2m7p1z4a"
  },
  "do_dai": {
    "key_vault": "24/24",
    "resource_group": "18/90",
    "storage": "24/24",
    "web_app": "33/60"
  },
  "storage_bi_cat": true
}

$ terraform apply -var env=staging -var suffix=k3x9q
{
  "names": {
    "key_vault": "kv-labflow-staging-k3x9q",
    "postgres": "psql-labflow-staging-k3x9q",
    "resource_group": "rg-labflow-staging",
    "storage": "stlabflowstagingk3x9q",
    "web_app": "app-labflow-staging-k3x9q"
  },
  "do_dai": {
    "key_vault": "24/24",
    "resource_group": "18/90",
    "storage": "21/24",
    "web_app": "25/60"
  },
  "storage_bi_cat": false
}</div>
<p>Look at the two <code>staging</code> runs. With a 13-character suffix (the length <code>uniqueString()</code> <strong>always</strong> returns; the string in the demo is just a stand-in), <code>key_vault</code> becomes <code>kv-labflow-staging-k3x9q</code>: the name hit 24/24 so the suffix <strong>keeps only 5 of its 13 characters</strong>, and storage is trimmed too (<code>storage_bi_cat: true</code>). The suffix exists so the name is unique worldwide; trimming it trims exactly what protects uniqueness. With a 5-character suffix all four names fit. That is why the lesson's Bicep does <strong>not</strong> let <code>take(…, 24)</code> trim for it, and trims the suffix first: <code>take(uniqueString(resourceGroup().id), 5)</code>. The 5 comes from the longest name: <code>kv-labflow-staging-</code> is already 19 characters, so the Key Vault has room for only 5 suffix characters (<code>take(…, 24)</code> stays as a safety net). If you add a longer environment name, redo this arithmetic first. (Measured on the authoring machine, macOS arm64, Terraform 1.5.7.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — a name is silently trimmed and two environments collide.</strong> Trimming with <code>take()</code>/<code>substr()</code> raises no error. Two environments sharing the same first 24 characters get the same name, and the second deployment is rejected ("name already exists") or, worse, touches someone else's resource. How to avoid it: put the suffix in <em>before</em> trimming the long part, test names for every environment with a program like the demo above, and read the real names in the <code>what-if</code> output before deploying.</p></div>

<h3>Managed identity everywhere: no keys in the configuration</h3>
<p>This is the most important idea in the lesson. In cuongthai.com's <code>deploy-nha.sh</code>, secrets live in <code>.env</code> on the VPS, which is reasonable at that scale. On Azure we drop the habit of "create a key, paste it into config" entirely: the application has an <strong>identity</strong>, and every service <strong>lets that identity in</strong> with one permission line. The flow:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The app calls credential</span><span class="lz-d">Code uses <code>DefaultAzureCredential</code>; the <code>AZURE_CLIENT_ID</code> variable says which identity.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask Entra ID for a token</span><span class="lz-d">The platform proves "this really is this app" without a password in your hands.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Present the token to the service</span><span class="lz-d">Key Vault, Blob and PostgreSQL all accept Entra tokens.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The service checks RBAC</span><span class="lz-d">Is there a role assignment for this identity at the right scope? Yes → allowed; no → denied.</span></div>
</div>
<p>At the infrastructure level, "no keys" is four small things, all in the file. One: the identity is created first and attached to the web app. Two: every data service <strong>closes the door for keys/passwords</strong>. Three: each permission is a narrow role on the exact resource. Four: app settings hold only <em>addresses</em> (endpoints), never secrets.</p>
<pre><code class="language-bicep">// uniqueString() LUÔN trả 13 ký tự. Tên Key Vault tối đa 24: 'kv-labflow-staging-' đã 19 ký tự,
// nên chỉ còn chỗ cho 5 ký tự hậu tố. Cắt hậu tố NGAY TẠI ĐÂY (không để take(..., 24) cắt hộ).
var suffix = take(uniqueString(resourceGroup().id), 5)
var tags = {
  project: 'labflow'
  env: env
  owner: owner
}

// Role built-in (GUID cố định của Azure; tự kiểm bằng: az role definition list --name "&lt;tên&gt;")
var roleKvSecretsUser = '4633458b-17de-408a-b874-0445c86b69e6'
var roleBlobDataContributor = 'ba92f5b4-2d11-453d-a403-e96b0029c9fe'

// 1) Danh tính của ứng dụng: tạo TRƯỚC, nên gán quyền được ngay trong cùng lần triển khai
resource appId 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-labflow-&#36;{env}'
  location: location
  tags: tags
}
</code></pre>
<p>The two constants <code>roleKvSecretsUser</code> and <code>roleBlobDataContributor</code> are identifiers of built-in roles; verify them yourself with <code>az role definition list --name "Key Vault Secrets User"</code> on your machine. Why <strong>user-assigned</strong> and not system-assigned? A system-assigned identity only exists after the web app is created, so you cannot grant it permissions beforehand; a user-assigned identity has its own lifecycle: create it first, grant permissions, then attach it to the app, and reuse it across apps (lesson 2.3 compared the two).</p>
<p><strong>The application side: using the permissions you granted.</strong> Granting access is useless if the app does not know how to ask for a token. For PostgreSQL, the "password" is an <strong>Entra token</strong> requested for the scope <code>https://ossrdbms-aad.database.windows.net/.default</code>; it expires after about an hour, so give <code>pg</code> a <em>function</em> so every new connection fetches a fresh token. For Blob you only need <code>BlobServiceClient</code> with the same credential: no connection string, no account key:</p>
<pre><code class="language-javascript">// Mã ứng dụng LabFlow (KHÔNG chạy trong bài: cần gói pg, @azure/identity, @azure/storage-blob và Azure thật).
// PGHOST, PGUSER, PGDATABASE, BLOB_ENDPOINT, AZURE_CLIENT_ID do main.bicep đặt; không có mật khẩu nào.
import pg from 'pg';
import { DefaultAzureCredential } from '@azure/identity';
import { BlobServiceClient } from '@azure/storage-blob';

const credential = new DefaultAzureCredential({ managedIdentityClientId: process.env.AZURE_CLIENT_ID });

// PostgreSQL: "mật khẩu" là một token Entra (hết hạn sau khoảng một giờ), nên lấy mới cho MỖI kết nối.
export const pool = new pg.Pool({
  host: process.env.PGHOST,
  user: process.env.PGUSER, // tên danh tính, ví dụ id-labflow-lab
  database: process.env.PGDATABASE,
  ssl: true,
  password: async () =&gt; (await credential.getToken('https://ossrdbms-aad.database.windows.net/.default')).token,
});

// Blob: cùng một credential, không có chuỗi kết nối và không có khoá tài khoản.
export const blobs = new BlobServiceClient(process.env.BLOB_ENDPOINT, credential);
export const uploads = blobs.getContainerClient('uploads');</code></pre>
<p>(Not run in the lesson: it needs the <code>pg</code>, <code>@azure/identity</code>, <code>@azure/storage-blob</code> packages and real Azure; <code>node --check</code> confirms the syntax is valid. Requesting a token is in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>; the database side is in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">lesson 6.3</a>.)</p>

<h3>The main Bicep file, block by block</h3>
<p><strong>Data and secrets.</strong> These two blocks carry most of the security decisions. Storage turns the shared key off (<code>allowSharedKeyAccess: false</code>) so only Entra access remains. Key Vault enables <code>enableRbacAuthorization</code> (permissions by RBAC instead of the old access policies) and keeps soft delete for 7 days (the allowed range is 7–90 days, per Microsoft's template page). The <code>enablePurgeProtection</code> line has its own trap: the API <strong>only accepts <code>true</code></strong>, never <code>false</code>, so the off case must be left empty (<code>null</code>). That is why there is a <code>purgeProtection ? true : null</code> expression.</p>
<pre><code class="language-bicep">// 3) Storage: không khoá chung, không truy cập công khai
resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: take('stlabflow&#36;{env}&#36;{suffix}', 24)
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    allowSharedKeyAccess: false
    supportsHttpsTrafficOnly: true
  }
}

resource blobSvc 'Microsoft.Storage/storageAccounts/blobServices@2023-05-01' = {
  parent: sa
  name: 'default'
}

resource uploads 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: blobSvc
  name: 'uploads'
  properties: {
    publicAccess: 'None'
  }
}

// 4) Key Vault: phân quyền bằng RBAC, xoá mềm 7 ngày
resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: take('kv-labflow-&#36;{env}-&#36;{suffix}', 24)
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    softDeleteRetentionInDays: 7
    // enablePurgeProtection chỉ nhận true; không bật thì phải BỎ trống (null), không được ghi false
    enablePurgeProtection: purgeProtection ? true : null
  }
}
</code></pre>
<p><strong>PostgreSQL without a password.</strong> <code>passwordAuth: 'Disabled'</code> and <code>activeDirectoryAuth: 'Enabled'</code> make the server accept Entra sign-in only. The app's identity is set as the server's <em>Entra administrator</em>, and this is the confusing part. The rule: <strong>a resource's name must be known before the deployment starts</strong>, while <code>principalId</code> only exists after the identity is created; and the child resource "administrator" is named with the <code>principalId</code>. So it cannot be declared directly in <code>main.bicep</code>; we move it into a small module that receives <code>principalId</code> <em>as a parameter</em>, which is allowed because module parameters are evaluated when the module runs (file <code>infra/modules/pg-admin.bicep</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create the identity</span><span class="lz-d"><code>appId</code> is created; Azure generates the <code>principalId</code> now, nobody knew the value before.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pass it to the module</span><span class="lz-d"><code>main.bicep</code> calls the module with <code>principalId: appId.properties.principalId</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The module names the child</span><span class="lz-d">Inside the module, <code>principalId</code> is already a concrete value, so <code>name: principalId</code> is valid.</span></div>
</div>
<pre><code class="language-bicep">// 5) CSDL: chỉ đăng nhập bằng Entra, tắt mật khẩu
resource pg 'Microsoft.DBforPostgreSQL/flexibleServers@2026-10-01' = {
  name: 'psql-labflow-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '16'
    storage: {
      storageSizeGB: 32
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    authConfig: {
      activeDirectoryAuth: 'Enabled'
      passwordAuth: 'Disabled'
      tenantId: subscription().tenantId
    }
  }
}

module pgAdmin 'modules/pg-admin.bicep' = {
  name: 'pg-admin-&#36;{env}'
  params: {
    serverName: pg.name
    principalId: appId.properties.principalId
    principalName: appId.name
  }
}

resource db 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2026-10-01' = {
  parent: pg
  name: 'labflow'
  dependsOn: [
    pgAdmin
  ]
}

// CHỈ CHO LAB: cho dịch vụ Azure vào qua firewall. Bản thật dùng private endpoint (bài 3.2).
resource pgFw 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2026-10-01' = {
  parent: pg
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
  dependsOn: [
    db
  ]
}
</code></pre>
<p>The final firewall block is for the lab only (it lets Azure services in). Real deployments use a private endpoint, covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">lesson 6.3</a>.</p>
<p><strong>Permissions, line by line.</strong> This is where the app's "badge" is allowed to open exactly two doors. A role assignment's name is <code>guid(scope, identity, role)</code> so re-running does not create duplicates.</p>
<pre><code class="language-bicep">// 6) Quyền: mỗi dòng một cặp (ai, role, trên cái gì)
resource kvRead 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  scope: kv
  name: guid(kv.id, appId.id, roleKvSecretsUser)
  properties: {
    principalId: appId.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roleKvSecretsUser)
  }
}

resource blobWrite 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  scope: sa
  name: guid(sa.id, appId.id, roleBlobDataContributor)
  properties: {
    principalId: appId.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roleBlobDataContributor)
  }
}
</code></pre>
<p><strong>The application.</strong> Notice that no string holds a password or a key; every app setting is an address or an identifier. The web app can only work once the two permission lines above exist (<code>dependsOn</code>); otherwise the first startup is denied.</p>
<pre><code class="language-bicep">resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: 'app-labflow-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '&#36;{appId.id}': {}
    }
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    keyVaultReferenceIdentity: appId.id
    siteConfig: {
      linuxFxVersion: 'NODE|22-lts'
      ftpsState: 'Disabled'
      minTlsVersion: '1.2'
      healthCheckPath: '/healthz'
      appSettings: [
        {
          name: 'AZURE_CLIENT_ID'
          value: appId.properties.clientId
        }
        {
          name: 'KEY_VAULT_URI'
          value: kv.properties.vaultUri
        }
        {
          name: 'BLOB_ENDPOINT'
          value: sa.properties.primaryEndpoints.blob
        }
        {
          name: 'PGHOST'
          value: pg.properties.fullyQualifiedDomainName
        }
        {
          name: 'PGUSER'
          value: appId.name
        }
        {
          name: 'PGDATABASE'
          value: 'labflow'
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: insights.properties.ConnectionString
        }
      ]
    }
  }
  dependsOn: [
    kvRead
    blobWrite
  ]
}
</code></pre>
<p>The budget part (item 8 in the file) uses the declaration style from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>, but placed next to the resources it <strong>is born with the crate and dies with the crate</strong>: no orphan budget watching a crate that is already gone. Three thresholds: 50% and 90% of actual spend, and 100% of forecast.</p>

<div class="callout warn"><p><strong>Compiled, not deployed:</strong> on the authoring machine, Bicep CLI 0.49.2 compiled <code>infra/main.bicep</code> and <code>infra/modules/pg-admin.bicep</code> with no errors or warnings (10 Dec 2026); the compiler checks syntax, types and references, including property names against each resource's type definition. But <strong><code>what-if</code> and <code>create</code> were not run</strong> (no Azure account), so what only Azure knows — whether a name is taken, whether your region supports the SKU, quota — was not checked. On your machine run <code>az bicep build --file infra/main.bicep</code> (the CLI downloads Bicep the first time). <strong>Done when:</strong> there is no <code>Error</code> line and <code>main.json</code> exists; any warning you can read and understand.</p></div>

<h3>Build order: Azure infers it from the references</h3>
<p>You do not write the order. Whenever a resource mentions another resource's name (<code>plan.id</code>, <code>kv.properties.vaultUri</code>…), Bicep records "this one needs that one first" and builds the unrelated parts in parallel. The program below reads the real <code>infra/main.bicep</code> and arranges it in waves so you can see the order beforehand (a simulation of the rules on the <em>resource-dependencies</em> page, not the real deployment engine):</p>
<div class="out">MÔ PHỎNG (không phải Bicep/ARM thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/bicep/resource-dependencies
đọc được 16 khối resource/module trong infra/main.bicep
đợt 1 (chạy song song): appId, logs, sa, kv, pg, plan, budget
đợt 2 (chạy song song): insights, blobSvc, pgAdmin, kvRead, blobWrite
đợt 3 (chạy song song): uploads, db, web
đợt 4 (chạy song song): pgFw

tổng 4 đợt; xoá chạy theo chiều ngược lại (đợt 4 → 1) nếu xoá từng cái một
web phụ thuộc: appId, insights, sa, kv, pg, kvRead, blobWrite, plan</div>
<p>Two things to inspect: <code>web</code> lands in wave 3 because it depends on the identity, Key Vault, permissions, database and storage; and <code>pgFw</code> (the firewall rule) is pushed to wave 4 because we deliberately wrote <code>dependsOn: [db]</code>. That is a cautious choice of this lesson (serialise the operations on the same database server), not a requirement stated in the documentation; you can drop it if you see no conflict. The infrastructure still builds fast because wave 1 runs in parallel.</p>

<h3>The parallel Terraform version</h3>
<p>The same blueprint in Terraform with the <code>azurerm</code> provider (pinned <code>~&gt; 4.0</code>). The snippet below corresponds to the storage and Key Vault blocks above; put the two side by side and see they say the same thing:</p>
<pre><code class="language-hcl"># 3) Storage: không khoá chung, không truy cập công khai
resource "azurerm_storage_account" "uploads" {
  name                     = substr("stlabflow&#36;{var.env}&#36;{var.suffix}", 0, 24)
  location                 = azurerm_resource_group.app.location
  resource_group_name      = azurerm_resource_group.app.name
  account_tier             = "Standard"
  account_replication_type = "LRS"
  min_tls_version          = "TLS1_2"

  allow_nested_items_to_be_public = false
  shared_access_key_enabled       = false

  tags = local.tags
}

# 4) Key Vault: RBAC, xoá mềm 7 ngày
resource "azurerm_key_vault" "main" {
  name                       = substr("kv-labflow-&#36;{var.env}-&#36;{var.suffix}", 0, 24)
  location                   = azurerm_resource_group.app.location
  resource_group_name        = azurerm_resource_group.app.name
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  rbac_authorization_enabled = true
  soft_delete_retention_days = 7
  purge_protection_enabled   = false
  tags                       = local.tags
}
</code></pre>
<p>Three Terraform-specific points: (1) in <code>versions.tf</code>, the <code>provider "azurerm"</code> block has <code>storage_use_azuread = true</code> so the provider uses Entra (instead of keys) for the storage data plane; <code>terraform validate</code> accepted it on version 4.81.0, see below; (2) the block <code>features { resource_group { prevent_deletion_if_contains_resources = false } }</code>: by default the provider <strong>refuses to delete</strong> a resource group that still holds resources, and a lab built with Terraform turns that off; (3) Terraform needs <strong>state</strong>: the lab keeps it locally, real projects keep it in Blob storage with locking (lesson 10.2).</p>
<p>If the client insists on AKS, the replacement snippet enables the OIDC issuer and workload identity (so pods receive an identity the way the web app receives one above), disables the local admin account and uses Azure RBAC for Kubernetes:</p>
<pre><code class="language-hcl"># Đoạn THAY CHO App Service khi khách bắt dùng AKS (chi tiết cụm ở bài 5.2/5.3 và khoá kubernetes).
# Đặt cùng thư mục labflow/ thì dùng chung resource group và biến.
resource "azurerm_kubernetes_cluster" "app" {
  name                = "aks-labflow-&#36;{var.env}"
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name
  dns_prefix          = "labflow&#36;{var.env}"
  sku_tier            = "Free"

  oidc_issuer_enabled       = true
  workload_identity_enabled = true
  local_account_disabled    = true

  azure_active_directory_role_based_access_control {
    azure_rbac_enabled = true
    # azurerm 4.x đòi tenant_id hoặc admin_group_object_ids (validate đã báo thiếu)
    tenant_id = data.azurerm_client_config.current.tenant_id
  }

  default_node_pool {
    name       = "system"
    node_count = 1
    # Node pool hệ thống: tối thiểu 4 vCPU và 4 GB RAM, và dòng B (burstable) không được hỗ trợ.
    # Báo lỗi SKU/quota ở vùng của bạn? Kiểm: az vm list-skus --location southeastasia --size Standard_D4s --resource-type virtualMachines
    # rồi chọn size khác còn trống. Size này tốn tiền hơn B2s: chỉ dựng khi cần và xoá ngay.
    vm_size = "Standard_D4s_v5"
  }

  identity {
    type = "SystemAssigned"
  }

  tags = local.tags
}</code></pre>
<p>Note <code>vm_size</code>: per Microsoft's page on AKS system node pools (updated 20 Oct 2026), system node pools need a SKU of <strong>at least 4 vCPUs and 4 GB of memory</strong> and <strong>do not support the B series</strong> (burstable, such as <code>Standard_B2s</code>), so the snippet uses <code>Standard_D4s_v5</code>; it costs more than App Service, so delete it as soon as you are done. If <code>apply</code> reports the SKU is unavailable or you are out of quota in your region, check with <code>az vm list-skus --location southeastasia --size Standard_D4s --resource-type virtualMachines</code> and pick another size that is free, still with 4+ vCPUs and not from the B series.</p>
<p>The authoring machine has Terraform 1.5.7, so it can run <code>terraform fmt</code> on every <code>.tf</code> file in the lesson (a formatting check, not proof the resources are right). It also downloaded the <code>azurerm</code> provider <strong>4.81.0</strong> (matching the <code>~&gt; 4.0</code> pin) and ran <code>terraform init</code> then <code>terraform validate</code> on <code>terraform/labflow</code> and on the <code>aks-thay-the.tf</code> snippet; both end with <code>Success! The configuration is valid.</code>. The first <code>validate</code> caught two real errors that reading the docs had missed: the web app lacked <code>health_check_eviction_time_in_min</code> (provider 4.x requires it together with <code>health_check_path</code>) and the AKS Entra RBAC block lacked <code>tenant_id</code>; both are fixed. <code>validate</code> only checks the provider schema, not permissions, quota or whether a name is taken:</p>
<div class="out">$ terraform fmt -check -diff -recursive terraform
(không có khác biệt)
mã thoát: 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account):</strong> <code>terraform plan/apply</code> for the <code>terraform/labflow</code> folder. <code>init</code> and <code>validate</code> were green with azurerm 4.81.0 on 10 Dec 2026; the pin <code>~&gt; 4.0</code> takes the newest 4.x when you <code>init</code>, so if an argument is reported as "unsupported" or "missing", open the provider page for that exact version and fix it. <strong>Done when:</strong> <code>init</code> and <code>validate</code> are green on your machine and <code>plan</code> lists about fifteen resources to create.</p></div>

<h3>A checker on your machine: catch mistakes before the commit</h3>
<p>Azure Policy (lesson 1.5) blocks wrong configuration <em>after</em> you submit it. Cheaper is to block it <em>before the commit</em>. The small program below applies the lesson's nine rules to <code>infra/main.bicep</code> (the right one) and <code>xau/main-xau.bicep</code> (deliberately wrong: no tags, public storage, Key Vault using access policies, a database password typed in, <code>listKeys()</code> putting keys in settings, web not forcing HTTPS), then applies equivalent rules to the Terraform files. This is a <strong>simulation written for this lesson</strong>, reading files with regular expressions; it is <strong>not</strong> the Bicep compiler or Azure Policy, and it ignores everything outside the nine rules.</p>
<div class="out">MÔ PHỎNG (không phải Bicep/Terraform/Azure Policy thật) — quy tắc do bài này đặt, theo các khuyến nghị đã nêu trong bài
infra/main.bicep: 15 resource đọc được, 0 lỗi
  ✓ đạt cả 9 quy tắc
xau/main-xau.bicep: 4 resource đọc được, 12 lỗi
  ✗ R1 sa (Microsoft.Storage/storageAccounts): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R2 sa (Microsoft.Storage/storageAccounts): vi phạm "storage: allowSharedKeyAccess false"
  ✗ R3 sa (Microsoft.Storage/storageAccounts): vi phạm "storage: allowBlobPublicAccess false"
  ✗ R1 kv (Microsoft.KeyVault/vaults): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R4 kv (Microsoft.KeyVault/vaults): vi phạm "key vault: enableRbacAuthorization true"
  ✗ R5 kv (Microsoft.KeyVault/vaults): vi phạm "key vault: không ghi &#96;enablePurgeProtection: false&#96; (API chỉ nhận true)"
  ✗ R1 pg (Microsoft.DBforPostgreSQL/flexibleServers): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R6 pg (Microsoft.DBforPostgreSQL/flexibleServers): vi phạm "postgres: passwordAuth Disabled và không có mật khẩu quản trị"
  ✗ R1 web (Microsoft.Web/sites): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R7 web (Microsoft.Web/sites): vi phạm "web app: httpsOnly true"
  ✗ R8 toàn tệp: gọi listKeys() — khoá chạy vào cấu hình
  ✗ R9 toàn tệp: có giá trị bí mật gõ thẳng trong tệp
terraform/labflow: 15 resource, 9 dòng tags = local.tags, 0 lỗi
  ✓ đạt T1–T5
tổng: tệp của bài 0 lỗi; tệp sai cố ý 12 lỗi</div>
<p>Notice it counts "15 resources read" in <code>main.bicep</code> without counting the <code>pgAdmin</code> module (a module is not a <code>resource</code> block); a spot your rules do not cover can still be wrong. In a real project, turn these rules into Azure Policy at subscription scope or run them in the PR step of the pipeline (lesson 12.2).</p>

<h3>Run it step by step: build for real on your account</h3>
<p>Prerequisites: the budget and alerts from lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> exist, you ran <code>az login</code>, and you changed <code>contactEmail</code> in <code>infra/main.bicepparam</code> to your own email. <strong>This lab costs real money</strong> (the App Service plan and the PostgreSQL server bill by the time they exist), so do it in one sitting and delete in step 3. Read prices on the official pricing page, do not memorise them.</p>
<p><strong>Step 1 — build.</strong> Step 0 in the file is only needed if you rebuild the lab within 7 days of deleting it (the reason is in the note below); the <code>what-if</code> in the middle shows what Azure will create before creating it:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy từ thư mục chứa infra/ . Cần: az đã đăng nhập (az login), ngân sách tháng đã đặt ở bài 0.1.
set -euo pipefail

RG=rg-labflow-lab
LOC=southeastasia

# 0) Dựng lại rg-labflow-lab trong vòng 7 ngày sau khi xoá? Hậu tố tên lấy từ id của resource group nên LẶP LẠI,
#    và vault cũ còn nằm trong thùng rác xoá mềm giữ tên =&gt; lần dựng này sẽ báo trùng tên. Kiểm:
az keyvault list-deleted --query "[?starts_with(name, 'kv-labflow-lab-')].name" --output tsv
#    Có tên hiện ra thì xoá hẳn nó (chỉ làm được khi KHÔNG bật purge protection):
#      az keyvault purge --name &lt;tên-vault&gt;

# 1) Resource group riêng cho lab, có tag ngay từ đầu
az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow env=lab owner=cuong

# 2) Xem trước: Azure báo sẽ tạo gì (chưa tạo gì cả)
az deployment group what-if --resource-group "$RG" &#92;
  --parameters infra/main.bicepparam

# 3) Dựng thật (mất vài phút; máy chủ CSDL thường lâu nhất)
az deployment group create --resource-group "$RG" &#92;
  --name labflow-lab --parameters infra/main.bicepparam &#92;
  --query properties.outputs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account):</strong> <strong>you should see</strong> — <code>what-if</code> lists resources with the create symbol (<code>+</code>) and no delete lines; <code>create</code> prints an <code>outputs</code> block with <code>webHostName</code>, <code>appIdentityClientId</code> and <code>keyVaultName</code>. <strong>Done when:</strong> in the portal, resource group <code>rg-labflow-lab</code> has all the resources and the <code>owner</code> tag shows on each. If <code>create</code> reports that a name already exists: when you deleted the lab within the last 7 days, it is almost certainly the soft-deleted Key Vault. The suffix comes from the resource group's id, and a rebuilt <code>rg-labflow-lab</code> gets the same id, so the vault name collides with the one in the recycle bin. Run step 0 to see the name, then <code>az keyvault purge --name &lt;vault-name&gt;</code> (only possible when the vault does <em>not</em> have purge protection; if it does, you must wait for the retention period). If it collides on the very first build, revisit "Trap — a name is silently trimmed".</p></div>
<p><strong>Step 2 — check "no keys".</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
RG=rg-labflow-lab

# Liệt kê mọi thứ vừa dựng, kèm tag
az resource list --resource-group "$RG" &#92;
  --query "[].{ten:name, loai:type, tag:tags.owner}" --output table

# Web app đang dùng danh tính nào? (kỳ vọng: UserAssigned, không có SystemAssigned)
WEB=$(az webapp list --resource-group "$RG" --query "[0].name" --output tsv)
az webapp identity show --resource-group "$RG" --name "$WEB" --query type --output tsv

# Cấu hình có chứa khoá không? Liệt kê TÊN biến, không in giá trị
az webapp config appsettings list --resource-group "$RG" --name "$WEB" &#92;
  --query "[].name" --output tsv

# Storage có tắt khoá chung không? (kỳ vọng: false)
SA=$(az storage account list --resource-group "$RG" --query "[0].name" --output tsv)
az storage account show --resource-group "$RG" --name "$SA" &#92;
  --query allowSharedKeyAccess --output tsv

# PostgreSQL còn đăng nhập bằng mật khẩu không? (kỳ vọng: passwordAuth "Disabled", activeDirectoryAuth "Enabled")
PG=$(az postgres flexible-server list --resource-group "$RG" --query "[0].name" --output tsv)
az postgres flexible-server show --resource-group "$RG" --name "$PG" --query authConfig

# Danh tính đã được gán quyền thật chưa? (kỳ vọng: Key Vault Secrets User trên vault, Storage Blob Data Contributor trên storage)
PRINCIPAL=$(az identity show --resource-group "$RG" --name id-labflow-lab --query principalId --output tsv)
KV_ID=$(az keyvault list --resource-group "$RG" --query "[0].id" --output tsv)
SA_ID=$(az storage account list --resource-group "$RG" --query "[0].id" --output tsv)
az role assignment list --scope "$KV_ID" --assignee "$PRINCIPAL" --query "[].roleDefinitionName" --output tsv
az role assignment list --scope "$SA_ID" --assignee "$PRINCIPAL" --query "[].roleDefinitionName" --output tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account):</strong> <strong>you should see</strong> — a table of resources with a non-empty <code>tag</code> column; the web app identity is <code>UserAssigned</code>; the app settings name list contains <code>AZURE_CLIENT_ID</code>, <code>KEY_VAULT_URI</code>, <code>BLOB_ENDPOINT</code>, <code>PGHOST</code>, <code>PGUSER</code>, <code>PGDATABASE</code>, <code>APPLICATIONINSIGHTS_CONNECTION_STRING</code> and <strong>no</strong> password or key; storage prints <code>false</code> for <code>allowSharedKeyAccess</code>; the PostgreSQL <code>authConfig</code> has <code>passwordAuth</code> set to <code>Disabled</code> (and <code>activeDirectoryAuth</code> <code>Enabled</code>); <code>role assignment list</code> on the Key Vault prints <code>Key Vault Secrets User</code>, and on the storage account prints <code>Storage Blob Data Contributor</code>. <strong>Done when:</strong> all six hold. The application code that reads a secret from Key Vault with the identity is in <code>app-doc-bi-mat.mjs</code>:</p></div>
<pre><code class="language-javascript">// Mã ứng dụng LabFlow (KHÔNG chạy trong bài: cần gói @azure/identity, @azure/keyvault-secrets và Azure thật).
// Trên App Service, biến AZURE_CLIENT_ID (do main.bicep đặt) chọn đúng danh tính gắn vào app.
import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const credential = new DefaultAzureCredential();
const vault = new SecretClient(process.env.KEY_VAULT_URI, credential);

// Không có khoá nào trong mã hay trong cấu hình: credential tự xin token cho danh tính của app.
export async function layBiMat(ten) {
  const secret = await vault.getSecret(ten);
  return secret.value;
}</code></pre>
<p>(This snippet is not run in the lesson: it needs the <code>@azure/identity</code> and <code>@azure/keyvault-secrets</code> packages and real Azure; requesting a token from an identity is taught in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>. The real LabFlow application is deployed into this crate in lesson 12.2.)</p>

<h3>One command to wipe it — and what does not go with it</h3>
<p>This is the reward for putting everything in one crate. But a powerful delete command is also a dangerous one, so we need to know exactly what it does. According to Microsoft's page on deleting a resource group: deleting the crate deletes every resource inside (children first) and the whole crate cannot be recovered; only some types have soft delete, and Key Vault is one of them. If the crate has a <strong>lock</strong> (<code>CanNotDelete</code>), the delete fails, a fence you should raise on production. The program below (a simulation reading the resource list from <code>main.bicep</code>) shows three situations:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang delete-resource-group và soft-delete-overview

$ az group delete --name rg-labflow-lab --yes   (khoá: true, purge protection: false)
✗ thất bại: resource group có khoá CanNotDelete; gỡ khoá rồi chạy lại

$ az group delete --name rg-labflow-lab --yes   (khoá: false, purge protection: false)
  xoá con   Microsoft.Storage/storageAccounts/blobServices (blobSvc) ← con của sa
  xoá con   Microsoft.Storage/storageAccounts/blobServices/containers (uploads) ← con của blobSvc
  xoá con   Microsoft.DBforPostgreSQL/flexibleServers/databases (db) ← con của pg
  xoá con   Microsoft.DBforPostgreSQL/flexibleServers/firewallRules (pgFw) ← con của pg
  xoá       Microsoft.ManagedIdentity/userAssignedIdentities (appId)
  xoá       Microsoft.OperationalInsights/workspaces (logs)
  xoá       Microsoft.Insights/components (insights)
  xoá       Microsoft.Storage/storageAccounts (sa)
  xoá mềm   Microsoft.KeyVault/vaults (kv) → vào "thùng rác" 7 ngày; tên bị giữ, purge sớm được bằng az keyvault purge
  xoá       Microsoft.DBforPostgreSQL/flexibleServers (pg)
  xoá       Microsoft.Authorization/roleAssignments (kvRead) ← gán quyền trên tài nguyên đã mất
  xoá       Microsoft.Authorization/roleAssignments (blobWrite) ← gán quyền trên tài nguyên đã mất
  xoá       Microsoft.Web/serverfarms (plan)
  xoá       Microsoft.Web/sites (web)
  xoá       Microsoft.Consumption/budgets (budget)
→ 15 tài nguyên đã xử lý trong một lệnh; còn lại ngoài resource group: 0 (trừ vault ở thùng rác)
</div>
<p>What this simulation <strong>ignores</strong>: real running time, retries on transient errors, cross-resource-group dependencies (the delete fails if there are any), and money. The core point is right per the two documentation pages though: one command removes everything, <em>except the Key Vault that goes to the recycle bin</em>. Per the soft-delete page, you <strong>cannot reuse the name</strong> of a soft-deleted vault until the retention period ends, and when a vault is soft-deleted, role assignments attached to it are lost too (recovering the vault does not recover them). With purge protection on, the vault <strong>cannot be purged early</strong>; that is the whole point of it, but for a lab you should leave it off, or the name stays reserved for days.</p>
<p>On your machine, the end-of-session cleanup:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
RG=rg-labflow-lab

# MỘT lệnh xoá sạch (nếu resource group có khoá, gỡ khoá trước)
az group delete --name "$RG" --yes --no-wait

# Một lúc sau: đã mất chưa? (kỳ vọng: false)
az group exists --name "$RG"

# Key Vault xoá mềm vẫn nằm trong "thùng rác" tới hết hạn giữ
az keyvault list-deleted --output table
# Dựng lại lab trong 7 ngày tới thì PHẢI xoá hẳn vault, vì hậu tố tên lặp lại (chỉ khi KHÔNG bật purge protection):
#   az keyvault purge --name &lt;tên-vault&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account):</strong> <strong>you should see</strong> — <code>az group delete</code> returns immediately because of <code>--no-wait</code>; a little later <code>az group exists</code> prints <code>false</code>; <code>az keyvault list-deleted</code> lists the lab's vault (if any) with its scheduled purge date. <strong>Done when:</strong> the portal shows no lab resource group and the subscription's Cost view stops growing. The flags <code>--yes</code> and <code>--no-wait</code> exist in Azure CLI 2.93.0 (see the <code>az group delete --help</code> output below).</p></div>
<div class="out">azure-cli 2.93.0
$ az group delete --help
Command
    az group delete : Delete a resource group.

$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.

$ az group delete --help
    --yes -y                                 : Do not prompt for confirmation.

$ az deployment group what-if --help
    --result-format -r             : The format of What-If results.  Allowed values:
                                     FullResourcePayloads, ResourceIdOnly.  Default:
                                     FullResourcePayloads.
$ az deployment group create --help
    --parameters -p                               : Supply deployment parameter values.
        Parameters may be supplied from a file using the &#96;@{path}&#96; syntax, a JSON string, or as
$ az keyvault purge --help
Command
    az keyvault purge : Permanently delete the specified Vault or HSM. Aka Purges the deleted Vault
    or HSM.
$ az keyvault list-deleted --help
Command
    az keyvault list-deleted : Get information about the deleted Vaults or HSMs in a subscription.
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — you clean this crate but the orphans live outside it.</strong> Some things you created for the lab are not inside <code>rg-labflow-lab</code>: for example a budget at subscription scope (lesson 0.1), a permission group in Entra, or a service connection on the Azure DevOps side. Deleting the crate does not touch them. How to avoid it: write the "things outside the crate" list in the <code>infra/</code> README and review it at the end of every lab; check the bill after 24 hours.</p></div>

<h3>The attacker's angle and real incidents</h3>
<p><strong>The forgotten test account.</strong> According to MSRC's January 2024 post about Midnight Blizzard, the attacker got into Microsoft's systems through a <em>test account</em> (not in the production environment) that did not have multi-factor authentication (MFA). You can read the details in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a>. What it means for this lesson: lab and staging are <em>real resources too</em>; a forgotten lab resource group, an identity with broad permissions, a firewall opened "temporarily" are entry points nobody watches. "One command to wipe it" plus <code>env</code>/<code>owner</code> labels is how you make temporary things truly temporary.</p>
<p><strong>Wrong delete and backups.</strong> The GitLab.com incident of 31 Jan 2017 (GitLab's official postmortem) happened when someone deleted data on the primary database machine by mistake; the usable snapshot turned out to be one an engineer had taken by hand about six hours earlier, and several other backup mechanisms did not work as everyone assumed. The lesson: <em>a backup is only worth something once you have rehearsed restoring it</em>. For this lesson it answers two practical questions: (1) is there a <strong>lock</strong> blocking this wipe command in production; (2) before deleting a database with real data, have you tried restoring a backup (see <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">lesson 7.4</a>).</p>
<p><strong>The surprise bill (hypothetical).</strong> You do the lab on Friday evening and forget to delete the App Service plan and the PostgreSQL server. Both bill by how long they exist, not by traffic, so the bill arrives at month's end though nobody used them. The crate's own budget (item 8) emails you at the thresholds but <strong>shuts nothing down</strong> (lesson 1.4); the real defence is the delete command and the habit of running it.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> you run <code>az deployment group create</code> a second time? Bicep declares the desired state and defaults to Incremental mode, so resources already right are kept, drifted ones are corrected, and it does <em>not delete</em> things missing from the file. Only <code>Complete</code> mode deletes (lesson 10.1 warns about it at length).</li>
<li><strong>What if</strong> the app gets 403 reading Key Vault right after the build? RBAC assignments usually need a while to take effect; retry after a few minutes before hunting for a bug. Also check that the role assignment is at the right scope (the vault, not another subscription).</li>
<li><strong>What if</strong> the client insists on a database password? Change the two password-related properties, but the password must come from a <code>@secure()</code> parameter or from Key Vault at deployment time, never written into a file.</li>
<li><strong>What if</strong> two people run <code>create</code> against the same crate? With Terraform, state locking prevents it. Bicep has no state lock: two concurrent deployments can conflict (typically a 409 or <code>DeploymentActive</code> error) or overwrite each other, so let only the <em>pipeline</em> run against production (lesson 12.2).</li>
<li><strong>What if</strong> you rebuild <code>rg-labflow-lab</code> right after deleting it and <code>create</code> says the Key Vault name already exists? That is the soft-deleted vault still holding the name: run <code>az keyvault list-deleted</code>, then <code>az keyvault purge --name &lt;name&gt;</code> before rebuilding (only without purge protection). Changing the environment name does not help because the suffix depends only on the resource group id.</li>
</ul>

<h3>With cuongthai.com (one VPS + Compose + script), what then?</h3>
<p>cuongthai.com is built by hand once and then operated with <code>deploy-nha.sh</code>: Cloudflare → nginx → Docker Compose on one VPS, secrets in <code>/opt/…/.env</code>. That is "hand-built infrastructure plus a script", and for <em>one</em> VPS with one maintainer it is enough. What infrastructure as code adds is mostly the <strong>ability to rebuild</strong> when the machine dies and <strong>evidence of who changed what</strong>. What this lesson replaces: the list of "what the VPS has" (today it lives in your head and operations notes), handing out keys by hand (<code>.env</code> → identities), and the wipe (deleting a VPS does not clean DNS, R2 or GitHub secrets; you already saw a real R2 key used on a personal machine on 10 Oct 2026). When is it worth it? When you need more than one identical environment (staging), when several people operate it, or when a client asks for traceability of infrastructure changes. One VPS for one person: a <code>docker-compose.yml</code> and a snapshot of the configuration is already enough.</p>

<h3>How it is done at a company</h3>
<ul>
<li>A separate infrastructure repo (or an <code>infra/</code> folder) with <strong>mandatory pull requests</strong>; the PR runs <code>what-if</code> or <code>terraform plan</code> and attaches the result for the reviewer.</li>
<li>Every resource has owner, environment and cost-centre tags; <strong>Azure Policy</strong> requires them and blocks untagged resources.</li>
<li>Permissions are granted to <strong>groups</strong> (Entra groups), not individuals; production uses a <code>CanNotDelete</code> <strong>resource lock</strong>.</li>
<li>Infrastructure is deployed by a <strong>pipeline</strong> whose service connection uses workload identity federation, no long-lived secret (lessons 9.4 and 12.2); people do not run <code>create</code> against production.</li>
<li>Budgets and alerts at subscription level and on key resource groups; a monthly cost report.</li>
<li>Interns are typically granted <strong>Reader</strong> or <strong>Contributor</strong> on one client resource group. Reader can read the code and the what-if results the pipeline attached to the PR; running <code>what-if</code> or deploying yourself needs Contributor or deployments permissions (what-if requires <code>Microsoft.Resources/deployments/whatIf/action</code>, which Reader lacks). Ask before trying.</li>
<li><strong>Terraform state on Azure</strong> lives in the <code>azurerm</code> backend: a dedicated storage account + container (separate from the app infrastructure), the state is one blob, and the blob is <em>leased</em> as a lock while <code>plan</code>/<code>apply</code> runs (configuration right below the list; lesson 10.2).</li>
<li><strong>Drift detection</strong> (someone clicked in the portal): run <code>what-if</code> (Bicep) or <code>terraform plan -detailed-exitcode</code> (exit code 2 = drift) on a schedule in the pipeline and post the result to the team channel. Note for Bicep in Incremental mode: resources created by hand that are <em>not in the file</em> do not show up in what-if; catch those with Azure Policy and tag reviews.</li>
<li>Clients often require traceability: every infrastructure change is tied to an Azure Boards work item through commits/PRs.</li>
</ul>
<p>Backend configuration (passed <code>terraform init -backend=false</code> and <code>validate</code>; not connected to a real storage account):</p>
<pre><code class="language-hcl">terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatelabflow01"
    container_name       = "tfstate"
    key                  = "labflow-lab.tfstate"
    use_azuread_auth     = true
  }
}</code></pre>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How would you delete the whole lab environment, and what does that command delete?"</strong> — Sample: "I delete the resource group with <code>az group delete</code>; it deletes every resource in the crate. Key Vault goes into soft delete so its name stays reserved. If the group has a lock, the lock must be removed first." Follow-up: "Why not delete the resources one by one?" — because of child/dependent resources, it is easy to miss one that is still billing. Common mistakes: saying "delete everything and it is all gone", forgetting soft delete, and forgetting that things outside the crate are untouched.</p>
<p><strong>2. (Fresher) "How can an application read a password without storing a password in its configuration?"</strong> — Sample: "Attach a managed identity to the app, grant the <em>Key Vault Secrets User</em> role on exactly that vault; the app requests an Entra token and reads the secret. For the database and Blob, turn off passwords/shared keys completely and use Entra." Follow-up: "User-assigned or system-assigned?" — user-assigned when permissions must be granted in advance or shared. Mistake: confusing a managed identity with a service principal that has a client secret.</p>
<p><strong>3. (1–2 years) "Why does Bicep not need state while Terraform does? When do you pick which?"</strong> — Sample: "Bicep compiles to an ARM template and Azure is the source of truth; Terraform uses state to know what it created and supports many providers. An Azure-only project can use Bicep; multi-cloud or an existing Terraform codebase uses Terraform." Follow-up: "What if state leaks?" — state can contain sensitive values, so keep it in Blob storage with locking and restricted access. Mistake: saying "Terraform is better" with no context.</p>
<p><strong>4. (3+ years) "Design it so production cannot be deleted by mistake, but a lab can be wiped with one command."</strong> — Sample: "A <code>CanNotDelete</code> lock in production, delete rights only for the pipeline through a service connection with approvals; purge protection on the production Key Vault; database backups that have been restore-tested. Lab: its own resource group tagged <code>env=lab</code>, no lock, deleted automatically on a schedule." Follow-up: "Does a lock stop the pipeline from updating?" — <code>CanNotDelete</code> still allows edits; <code>ReadOnly</code> blocks edits too. Mistake: believing a lock replaces access control.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open <code>chay/azd-12-1-ha-tang/xau/main-xau.bicep</code> (the deliberately wrong file) and count its mistakes yourself for 3 minutes before running the checker; write down your list.</li>
<li>Run <code>node chay/azd-12-1-ha-tang/02-kiem-ha-tang.mjs</code> and compare with your list: which did you miss?</li>
<li>Run <code>node chay/azd-12-1-ha-tang/03-ten-va-tag.mjs</code>; change the default <code>env</code> to a long name (for example <code>development</code>) and see which names get trimmed and whether the suffix survives.</li>
<li>Read <code>infra/main.bicep</code> and add a <code>costCenter</code> tag to the <code>tags</code> variable, then run the checker again.</li>
<li>If you have an Azure account: do all of <code>lab-1-dung.sh</code> → <code>lab-2-kiem.sh</code> → <code>lab-3-don.sh</code> (budget first).</li>
</ol><p><strong>Done when:</strong> the checker reports 0 errors for <code>infra/main.bicep</code> after you add the tag, prints exactly 12 errors for the deliberately wrong file, and (if you did step 5) <code>az group exists --name rg-labflow-lab</code> prints <code>false</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Infrastructure as Code</span><span class="v">Describing infrastructure in files so it can be rebuilt, reviewed and approved like code.</span></div>
<div class="kv"><span class="k">Bicep</span><span class="v">A declarative language for Azure infrastructure that compiles to an ARM template; it has no state.</span></div>
<div class="kv"><span class="k">Managed identity</span><span class="v">An identity issued and managed by Azure for a resource, with no password for you to keep.</span></div>
<div class="kv"><span class="k">User-assigned</span><span class="v">An identity that is its own resource, created first and attachable to many places.</span></div>
<div class="kv"><span class="k">Role assignment</span><span class="v">The "who – which role – at which scope" line of Azure RBAC.</span></div>
<div class="kv"><span class="k">Soft delete</span><span class="v">A deleted vault goes to a recycle bin, keeping its name and recoverable until it expires.</span></div>
<div class="kv"><span class="k">Purge protection</span><span class="v">Forbids permanent deletion before expiry; once on it cannot be turned off.</span></div>
<div class="kv"><span class="k">Resource lock</span><span class="v">Blocks delete (CanNotDelete) or edit (ReadOnly) regardless of permissions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The whole LabFlow infrastructure (identity, App Service, PostgreSQL, Storage, Key Vault, Monitor, budget) fits in one blueprint that can be re-run with different parameters.</li>
<li>"No keys in the configuration" means: create the identity first, close the key/password door on the data services, grant narrow roles at the exact scope, and keep only addresses in app settings.</li>
<li>Tags and naming are inputs, not afterthoughts; silent trimming can eat the unique suffix.</li>
<li>One <code>az group delete</code> removes everything except soft-deleted items (Key Vault) and anything outside the crate; production needs a lock against this command.</li>
<li>Bicep and Terraform say the same thing; choose by the client's project, and remember Terraform needs state.</li>
<li>The blueprint in this lesson passed the rule checker, <code>az bicep build</code>, <code>terraform fmt</code> and <code>terraform validate</code> (azurerm 4.81.0); the parts that touch real Azure you must verify with <code>what-if</code>/<code>plan</code> on your own account.</li>
</ul>
<p>The next lesson (<a href="/courses/azure-devops/learn?lessonSlug=azd-12-2-pipeline">12.2</a>) puts the LabFlow code onto this infrastructure with Azure Pipelines; lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-12-3-van-hanh">12.3</a> operates and hands it over.</p>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Bicep overview (Microsoft Learn)</span><span class="lc-sub">The primary page on Bicep: syntax, no state, compared with ARM templates.</span></span></a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Terraform provider azurerm</span><span class="lc-sub">Per-resource docs; pick the version you pin before reading arguments.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Azure Key Vault documentation</span><span class="lc-sub">Soft delete, purge protection, RBAC on the data plane.</span></span></a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">GitLab postmortem, 31 Jan 2017</span><span class="lc-sub">The lesson that a backup is only worth something once restoring has been rehearsed.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Dự án cuối khoá: LabFlow trên Azure</span>
<h2>Dựng cả hạ tầng LabFlow bằng một tệp mã: danh tính thay khoá, ngân sách và tag đi kèm, và một lệnh để xoá sạch</h2>
<p class="lead">Mười một chương qua, bạn đã dựng từng mảnh bằng tay: resource group, App Service, PostgreSQL, Storage, Key Vault, Monitor. Bài này ghép chúng thành <strong>một bản vẽ duy nhất</strong> bằng Bicep (kèm bản Terraform song song), để dựng lại cả môi trường bằng một lệnh và <strong>xoá sạch</strong> bằng một lệnh khác. Học xong bạn có bộ hạ tầng chạy được trên tài khoản của mình, không có mật khẩu hay khoá nào trong cấu hình, mọi thứ có tag và có ngân sách canh chừng — đúng thứ intern DevOps được giao trong tuần đầu ở dự án thật.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-12-1-ha-tang/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-12-1-ha-tang/</code> rồi gõ.</p></div>

<h3>Tình huống: "dựng giúp anh một staging giống production" (giả định)</h3>
<p>Thứ Hai tuần thứ hai ở OJT, anh trưởng nhóm nhắn: "Em dựng giúp anh môi trường staging giống production, chiều nay anh demo cho khách." Nếu production được bấm tay trong portal qua nhiều tháng, bạn sẽ phải đoán: ai bật cái gì, tắt mật khẩu chỗ nào, tag ghi ra sao. Nếu production được mô tả trong một thư mục <code>infra/</code> trong repo, bạn chỉ đổi một tham số <code>env</code> từ <code>prod</code> sang <code>staging</code> rồi chạy. Đó là chênh lệch giữa "đoán" và "chạy lại". Cả bài này là để bạn đứng ở vế thứ hai.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Terraform cơ bản trên AWS</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">State: backend S3, khoá và lệch cấu hình</a>: bạn đã khai báo tài nguyên bằng mã, chạy <code>plan</code> → <code>apply</code> → <code>destroy</code>, và biết Terraform nhớ những gì nó đã dựng trong tệp <em>state</em>. Bài này <strong>không dạy lại</strong> khái niệm đó.</p></div>
<p>Cú pháp Bicep và Terraform trên Azure nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">bài 10.1</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">bài 10.2</a>; từng dịch vụ nằm ở các chương trước. Bài này là chỗ <strong>ghép</strong> chúng lại cho một ứng dụng thật và thêm những quy tắc chỉ có khi mọi thứ nằm chung một bản vẽ.</p>

<h3>Liên tưởng: một thùng đồ có danh sách đóng gói</h3>
<p>Nhớ lại: <strong>resource group</strong> là thùng đồ của một dự án — vứt thùng là vứt hết. Hạ tầng bằng mã là <em>danh sách đóng gói dán trên nắp thùng</em>: ai mở ra cũng biết bên trong phải có gì, và nếu thùng cháy thì có danh sách để xếp lại thùng mới. Còn "managed identity" là thẻ ra vào gắn liền với từng chiếc máy: không ai bỏ chìa khoá trong túi áo. Cuối bài bạn sẽ thấy cả ba ý này (thùng, danh sách, thẻ) nằm trong cùng một tệp.</p>

<h3>Bản vẽ tổng: LabFlow gồm những gì</h3>
<p>Trước khi viết một dòng mã, hãy nhìn toàn bộ những gì sẽ có trong thùng. Mỗi ô là một tài nguyên; mũi tên "ai dùng ai" chính là chỗ phải cấp quyền.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Resource group <code>rg-labflow-lab</code></div><div class="lz-nsub">Cái thùng: có tag chủ sở hữu, có ngân sách riêng, xoá thùng là xoá hết.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">User-assigned managed identity <code>id-labflow-lab</code></div><div class="lz-nsub">Thẻ ra vào của ứng dụng. Tạo trước mọi thứ để cấp quyền được ngay trong cùng lần dựng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App Service plan + web app (hoặc AKS)</div><div class="lz-nsub">Nơi chạy Express/Next.js; gắn thẻ ở mục 2; không có chuỗi kết nối chứa khoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL Flexible Server</div><div class="lz-nsub">Chỉ đăng nhập bằng Entra (thẻ ở mục 2), tắt đăng nhập mật khẩu.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Storage account + container <code>uploads</code></div><div class="lz-nsub">Ảnh/tệp người dùng; không truy cập công khai, tắt khoá chung.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Key Vault</div><div class="lz-nsub">Chỗ cho những bí mật không thể tránh (khoá API của bên thứ ba); phân quyền bằng RBAC.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Log Analytics + Application Insights</div><div class="lz-nsub">Nơi app và nền tảng gửi log, số đo; bài 12.3 dựng dashboard và cảnh báo lên trên nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Budget của riêng resource group</div><div class="lz-nsub">Canh tiền theo từng thùng, báo email ở 50% và 90% đã dùng, và khi dự báo chạm 100%.</div></div></div>
</div>

<h3>Đối chiếu với AWS: cùng bản vẽ, tên gọi khác</h3>
<p>Bạn đã làm đúng bản vẽ này trên AWS ở khoá cloud-aws. Bảng dưới là phần đối chiếu theo trang chính thức của Microsoft; điều đáng nhớ nằm ở cột cuối, nơi Azure <strong>khác</strong> chứ không chỉ khác tên.</p>
<table><thead><tr><th>Việc</th><th>AWS</th><th>Azure (bài này)</th><th>Khác gì đáng nhớ</th></tr></thead><tbody>
<tr><td>Gom tài nguyên + xoá một lệnh</td><td>CloudFormation stack / tag + dọn tay</td><td>Resource group + <code>az group delete</code></td><td>Resource group có sẵn trong mô hình, không phải công cụ thêm</td></tr>
<tr><td>Danh tính cho ứng dụng</td><td>IAM role gắn instance profile</td><td>Managed identity (user-assigned)</td><td>Gán quyền bằng Azure RBAC ở đúng phạm vi tài nguyên</td></tr>
<tr><td>Chạy web</td><td>Elastic Beanstalk / App Runner</td><td>App Service</td><td>Plan là hoá đơn, web app chỉ là chỗ ở trong plan</td></tr>
<tr><td>Chạy container / Kubernetes (khi khách yêu cầu)</td><td>EKS / ECS</td><td>AKS (hoặc Container Apps)</td><td>AKS là Kubernetes thật như EKS; ECS không phải Kubernetes, nên cho container mà không tự lo cụm thì gần Container Apps hơn là App Service</td></tr>
<tr><td>CSDL</td><td>RDS PostgreSQL</td><td>Azure Database for PostgreSQL – Flexible Server</td><td>Đăng nhập bằng Entra thay mật khẩu</td></tr>
<tr><td>Tệp</td><td>S3</td><td>Storage account + Blob container</td><td>Tên storage account duy nhất toàn cầu, chỉ 3–24 ký tự</td></tr>
<tr><td>Bí mật</td><td>Secrets Manager</td><td>Key Vault</td><td>Xoá mềm: tên bị giữ sau khi xoá</td></tr>
<tr><td>Log, số đo</td><td>CloudWatch</td><td>Log Analytics + Application Insights</td><td>App Insights ghi vào workspace Log Analytics</td></tr>
<tr><td>Canh tiền</td><td>AWS Budgets</td><td>Budget ở Cost Management</td><td>Đặt được ngay ở phạm vi resource group</td></tr>
</tbody></table>

<h3>Hai quyết định đầu tiên: công cụ nào, chạy ở đâu</h3>
<p><strong>Bicep hay Terraform?</strong> Cả hai làm được bài này; bài đưa cả hai bản và chúng được viết cùng cấu trúc từng khối để bạn so sánh. Bicep chỉ dành cho Azure, không có tệp state (Azure là nguồn sự thật). Terraform dùng được cho mọi cloud (bạn đã biết từ AWS) nhưng có state phải cất cho tử tế. Dự án khách hàng thường đã chọn sẵn một trong hai; việc của intern là đọc được cả hai.</p>
<p><strong>App Service hay AKS?</strong> Phần này quyết định cả hoá đơn lẫn khối lượng việc vận hành:</p>
<table><thead><tr><th></th><th>App Service</th><th>AKS</th></tr></thead><tbody>
<tr><td>Bạn đưa gì</td><td>Mã (hoặc một ảnh) và cấu hình</td><td>Ảnh container + manifest Kubernetes</td></tr>
<tr><td>Ai vá hệ điều hành, nền chạy</td><td>Azure</td><td>Azure lo control plane; bạn lo node pool, nâng cấp, manifest</td></tr>
<tr><td>Triển khai không downtime</td><td>Deployment slot + swap</td><td>Rolling update của Kubernetes</td></tr>
<tr><td>Hợp khi</td><td>Một ứng dụng web/API, đội nhỏ</td><td>Nhiều dịch vụ, khách yêu cầu Kubernetes</td></tr>
</tbody></table>
<p>Bài này lấy <strong>App Service làm đường chính</strong> vì đủ cho LabFlow và rẻ hơn về công sức; AKS là một đoạn thay thế ở cuối phần Terraform. Chi tiết cụm xem <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">bài 5.2</a> và khoá <a href="/courses/kubernetes">kubernetes</a>.</p>

<h3>Cấu trúc thư mục: ai đọc cũng tìm được</h3>
<pre><code class="language-text">chay/azd-12-1-ha-tang/
├── infra/
│   ├── main.bicep            # cả hạ tầng LabFlow
│   ├── main.bicepparam       # tham số của môi trường (env, owner, email)
│   └── modules/pg-admin.bicep
├── terraform/
│   ├── labflow/              # cùng bản vẽ bằng azurerm
│   ├── aks-thay-the.tf       # đoạn thay App Service bằng AKS
│   └── ten-tag/              # chỉ tính tên và tag, chạy không cần Azure
├── app-doc-bi-mat.mjs        # app đọc Key Vault bằng danh tính
├── app-entra-pg-blob.mjs     # app nối PostgreSQL + Blob bằng token Entra
├── xau/main-xau.bicep        # tệp sai cố ý cho máy kiểm
└── lab-1-dung.sh  lab-2-kiem.sh  lab-3-don.sh</code></pre>
<p>Quy ước: <code>infra/</code> nằm chung repo với mã ứng dụng; <code>xau/</code> chỉ là tệp sai cố ý để chạy bộ kiểm. Mỗi môi trường chỉ khác nhau ở <strong>tệp tham số</strong>, không khác mã.</p>

<h3>Tên và tag: hai thứ rẻ nhất để tránh rối sau này</h3>
<p>Tag là công tơ phụ: về sau, "ai trả tiền cho cái này" chỉ trả lời được nếu tài nguyên có tag chủ sở hữu và môi trường (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5</a> dạy Azure Policy bắt buộc tag). Tên thì có luật riêng cho từng loại tài nguyên, và có <strong>hai độ dài giới hạn dễ cắn</strong>. Theo trang quy tắc đặt tên của Microsoft (đọc 10/12/2026): tên storage account và Key Vault đều dài tối đa 24 ký tự, duy nhất toàn cầu; web app 2–60; resource group 1–90. Bài này dùng một công thức chung: <code>loại-labflow-môi trường-hậu tố</code>. Vì Terraform chạy được không cần Azure, ta kiểm công thức bằng chương trình thật ngay bây giờ (bản này chỉ tính tên và tag, không tạo gì trên Azure):</p>
<pre><code class="language-hcl"># Chạy được KHÔNG cần Azure: chỉ tính tên và tag bằng locals, cùng công thức với terraform/labflow/main.tf
variable "env" {
  type    = string
  default = "prod"
}

variable "suffix" {
  type    = string
  default = "k3x9q"
}

variable "owner" {
  type    = string
  default = "cuong"
}

locals {
  tags = {
    project = "labflow"
    env     = var.env
    owner   = var.owner
  }

  storage_raw = "stlabflow&#36;{var.env}&#36;{var.suffix}"
  kv_raw      = "kv-labflow-&#36;{var.env}-&#36;{var.suffix}"

  names = {
    resource_group = "rg-labflow-&#36;{var.env}"
    storage        = substr(local.storage_raw, 0, 24)
    key_vault      = substr(local.kv_raw, 0, 24)
    postgres       = "psql-labflow-&#36;{var.env}-&#36;{var.suffix}"
    web_app        = "app-labflow-&#36;{var.env}-&#36;{var.suffix}"
  }

  limits = {
    storage        = 24
    key_vault      = 24
    web_app        = 60
    resource_group = 90
  }
}

output "names" {
  value = local.names
}

output "do_dai" {
  value = { for k, v in local.names : k =&gt; "&#36;{length(v)}/&#36;{local.limits[k]}" if contains(keys(local.limits), k) }
}

output "storage_bi_cat" {
  value = length(local.storage_raw) &gt; 24
}

output "tags" {
  value = local.tags
}</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7

$ terraform apply -var env=prod -var suffix=k3x9q
{
  "names": {
    "key_vault": "kv-labflow-prod-k3x9q",
    "postgres": "psql-labflow-prod-k3x9q",
    "resource_group": "rg-labflow-prod",
    "storage": "stlabflowprodk3x9q",
    "web_app": "app-labflow-prod-k3x9q"
  },
  "do_dai": {
    "key_vault": "21/24",
    "resource_group": "15/90",
    "storage": "18/24",
    "web_app": "22/60"
  },
  "storage_bi_cat": false
}
tags: {"env":"prod","owner":"cuong","project":"labflow"}

$ terraform apply -var env=staging -var suffix=k3x9q2m7p1z4a
{
  "names": {
    "key_vault": "kv-labflow-staging-k3x9q",
    "postgres": "psql-labflow-staging-k3x9q2m7p1z4a",
    "resource_group": "rg-labflow-staging",
    "storage": "stlabflowstagingk3x9q2m7",
    "web_app": "app-labflow-staging-k3x9q2m7p1z4a"
  },
  "do_dai": {
    "key_vault": "24/24",
    "resource_group": "18/90",
    "storage": "24/24",
    "web_app": "33/60"
  },
  "storage_bi_cat": true
}

$ terraform apply -var env=staging -var suffix=k3x9q
{
  "names": {
    "key_vault": "kv-labflow-staging-k3x9q",
    "postgres": "psql-labflow-staging-k3x9q",
    "resource_group": "rg-labflow-staging",
    "storage": "stlabflowstagingk3x9q",
    "web_app": "app-labflow-staging-k3x9q"
  },
  "do_dai": {
    "key_vault": "24/24",
    "resource_group": "18/90",
    "storage": "21/24",
    "web_app": "25/60"
  },
  "storage_bi_cat": false
}</div>
<p>Hãy nhìn hai lần chạy <code>staging</code>. Với hậu tố 13 ký tự (đúng độ dài mà <code>uniqueString()</code> <strong>luôn</strong> trả về; chuỗi trong demo chỉ là ví dụ thay thế), <code>key_vault</code> thành <code>kv-labflow-staging-k3x9q</code>: tên chạm 24/24 nên hậu tố <strong>chỉ còn 5 trong 13 ký tự</strong>, và storage cũng bị cắt (<code>storage_bi_cat: true</code>). Hậu tố sinh ra để tên không trùng ai trên toàn cầu; cắt nó là cắt đúng thứ bảo vệ tính duy nhất. Với hậu tố 5 ký tự thì cả bốn tên đều vừa. Vì vậy mã Bicep của bài <strong>không</strong> để <code>take(…, 24)</code> cắt hộ mà tự cắt hậu tố trước: <code>take(uniqueString(resourceGroup().id), 5)</code>. Con số 5 được tính từ tên dài nhất: <code>kv-labflow-staging-</code> đã 19 ký tự, nên Key Vault chỉ còn chỗ cho 5 ký tự hậu tố (<code>take(…, 24)</code> vẫn giữ làm lưới an toàn). Thêm môi trường tên dài hơn thì tính lại phép này trước. (Đo trên máy soạn macOS arm64, Terraform 1.5.7.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tên bị cắt lặng lẽ, hai môi trường va nhau.</strong> Cắt tên bằng <code>take()</code>/<code>substr()</code> không báo lỗi. Hai môi trường có cùng 24 ký tự đầu sẽ cùng một tên và lần dựng thứ hai bị từ chối ("tên đã tồn tại") hoặc tệ hơn, chạm vào tài nguyên của người khác. Cách tránh: đặt hậu tố <em>trước</em> khi cắt phần dài, đặt thử tên ở mọi môi trường bằng một chương trình như demo trên, và xem tên thật trong kết quả <code>what-if</code> trước khi dựng.</p></div>

<h3>Managed identity mọi nơi: không có khoá nào trong cấu hình</h3>
<p>Đây là ý quan trọng nhất của bài. Trong <code>deploy-nha.sh</code> của cuongthai.com, bí mật nằm ở <code>.env</code> trên VPS — hợp lý ở quy mô đó. Trên Azure, ta bỏ hẳn thói quen "tạo khoá, dán vào cấu hình": ứng dụng có <strong>danh tính</strong>, và mỗi dịch vụ <strong>cho phép danh tính đó vào</strong> bằng một dòng gán quyền. Luồng như sau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">App gọi credential</span><span class="lz-d">Mã dùng <code>DefaultAzureCredential</code>; biến <code>AZURE_CLIENT_ID</code> chỉ ra danh tính nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xin token từ Entra ID</span><span class="lz-d">Nền tảng chứng minh "đây đúng là app này" mà không cần mật khẩu trong tay bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đưa token cho dịch vụ</span><span class="lz-d">Key Vault, Blob, PostgreSQL đều nhận token Entra.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dịch vụ kiểm RBAC</span><span class="lz-d">Có dòng gán quyền cho danh tính này ở đúng phạm vi không? Có → cho vào; không → từ chối.</span></div>
</div>
<p>Ở cấp hạ tầng, "không khoá" gồm bốn việc nhỏ, đều nằm trong tệp. Một: danh tính tạo trước và gán cho web app. Hai: mỗi dịch vụ dữ liệu <strong>tắt đường vào bằng khoá/mật khẩu</strong>. Ba: mỗi quyền gán đúng role hẹp trên đúng tài nguyên. Bốn: app settings chỉ chứa <em>địa chỉ</em> (endpoint), không chứa bí mật.</p>
<pre><code class="language-bicep">// uniqueString() LUÔN trả 13 ký tự. Tên Key Vault tối đa 24: 'kv-labflow-staging-' đã 19 ký tự,
// nên chỉ còn chỗ cho 5 ký tự hậu tố. Cắt hậu tố NGAY TẠI ĐÂY (không để take(..., 24) cắt hộ).
var suffix = take(uniqueString(resourceGroup().id), 5)
var tags = {
  project: 'labflow'
  env: env
  owner: owner
}

// Role built-in (GUID cố định của Azure; tự kiểm bằng: az role definition list --name "&lt;tên&gt;")
var roleKvSecretsUser = '4633458b-17de-408a-b874-0445c86b69e6'
var roleBlobDataContributor = 'ba92f5b4-2d11-453d-a403-e96b0029c9fe'

// 1) Danh tính của ứng dụng: tạo TRƯỚC, nên gán quyền được ngay trong cùng lần triển khai
resource appId 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-labflow-&#36;{env}'
  location: location
  tags: tags
}
</code></pre>
<p>Hai hằng <code>roleKvSecretsUser</code> và <code>roleBlobDataContributor</code> là mã định danh của role dựng sẵn (built-in); hãy tự kiểm bằng <code>az role definition list --name "Key Vault Secrets User"</code> trên máy bạn. Vì sao dùng <strong>user-assigned</strong> chứ không phải system-assigned? System-assigned chỉ sinh ra sau khi web app được tạo, nên không gán quyền cho nó trước được; còn user-assigned có vòng đời riêng, tạo trước, gán quyền xong rồi mới gắn vào app, và dùng lại được cho nhiều app (bài 2.3 đã so hai loại).</p>
<p><strong>Phía ứng dụng: dùng được quyền đã cấp.</strong> Cấp quyền xong mà app không biết xin token thì vẫn vô ích. Với PostgreSQL, "mật khẩu" là một <strong>token Entra</strong> xin cho phạm vi <code>https://ossrdbms-aad.database.windows.net/.default</code>; token hết hạn sau khoảng một giờ nên đưa cho <code>pg</code> một <em>hàm</em> để mỗi kết nối mới lấy token mới. Với Blob thì chỉ cần <code>BlobServiceClient</code> và cùng credential, không có chuỗi kết nối hay khoá tài khoản:</p>
<pre><code class="language-javascript">// Mã ứng dụng LabFlow (KHÔNG chạy trong bài: cần gói pg, @azure/identity, @azure/storage-blob và Azure thật).
// PGHOST, PGUSER, PGDATABASE, BLOB_ENDPOINT, AZURE_CLIENT_ID do main.bicep đặt; không có mật khẩu nào.
import pg from 'pg';
import { DefaultAzureCredential } from '@azure/identity';
import { BlobServiceClient } from '@azure/storage-blob';

const credential = new DefaultAzureCredential({ managedIdentityClientId: process.env.AZURE_CLIENT_ID });

// PostgreSQL: "mật khẩu" là một token Entra (hết hạn sau khoảng một giờ), nên lấy mới cho MỖI kết nối.
export const pool = new pg.Pool({
  host: process.env.PGHOST,
  user: process.env.PGUSER, // tên danh tính, ví dụ id-labflow-lab
  database: process.env.PGDATABASE,
  ssl: true,
  password: async () =&gt; (await credential.getToken('https://ossrdbms-aad.database.windows.net/.default')).token,
});

// Blob: cùng một credential, không có chuỗi kết nối và không có khoá tài khoản.
export const blobs = new BlobServiceClient(process.env.BLOB_ENDPOINT, credential);
export const uploads = blobs.getContainerClient('uploads');</code></pre>
<p>(Không chạy trong bài: cần gói <code>pg</code>, <code>@azure/identity</code>, <code>@azure/storage-blob</code> và Azure thật; <code>node --check</code> báo cú pháp hợp lệ. Cách xin token xem <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>; phía CSDL xem <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">bài 6.3</a>.)</p>

<h3>Bộ Bicep chính, đọc từng khối</h3>
<p><strong>Dữ liệu và bí mật.</strong> Hai khối này mang nhiều quyết định bảo mật nhất. Storage tắt khoá chung (<code>allowSharedKeyAccess: false</code>) nên chỉ còn đường vào bằng Entra. Key Vault bật <code>enableRbacAuthorization</code> (quyền theo RBAC, không dùng access policy cũ), giữ xoá mềm 7 ngày (khoảng cho phép 7–90 ngày, theo trang template của Microsoft). Dòng <code>enablePurgeProtection</code> có một bẫy riêng: API <strong>chỉ nhận <code>true</code></strong>, không nhận <code>false</code>, nên bản không bật phải để trống (<code>null</code>) — vì vậy có phép <code>purgeProtection ? true : null</code>.</p>
<pre><code class="language-bicep">// 3) Storage: không khoá chung, không truy cập công khai
resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: take('stlabflow&#36;{env}&#36;{suffix}', 24)
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    allowSharedKeyAccess: false
    supportsHttpsTrafficOnly: true
  }
}

resource blobSvc 'Microsoft.Storage/storageAccounts/blobServices@2023-05-01' = {
  parent: sa
  name: 'default'
}

resource uploads 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: blobSvc
  name: 'uploads'
  properties: {
    publicAccess: 'None'
  }
}

// 4) Key Vault: phân quyền bằng RBAC, xoá mềm 7 ngày
resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: take('kv-labflow-&#36;{env}-&#36;{suffix}', 24)
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    softDeleteRetentionInDays: 7
    // enablePurgeProtection chỉ nhận true; không bật thì phải BỎ trống (null), không được ghi false
    enablePurgeProtection: purgeProtection ? true : null
  }
}
</code></pre>
<p><strong>PostgreSQL không mật khẩu.</strong> <code>passwordAuth: 'Disabled'</code> và <code>activeDirectoryAuth: 'Enabled'</code> làm cho server chỉ nhận đăng nhập Entra. Danh tính của app được đặt làm <em>quản trị viên Entra</em> của server, và đây là chỗ dễ rối. Quy tắc: <strong>tên của một resource phải biết trước khi triển khai bắt đầu</strong>, còn <code>principalId</code> chỉ có sau khi danh tính được tạo; tên của tài nguyên con "quản trị viên" lại chính là <code>principalId</code>. Vì thế không đặt nó thẳng trong <code>main.bicep</code>; ta đưa nó vào một module nhỏ nhận <code>principalId</code> <em>qua tham số</em>, và module được phép vì tham số được tính lúc module chạy (tệp <code>infra/modules/pg-admin.bicep</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo danh tính</span><span class="lz-d"><code>appId</code> được tạo; Azure sinh <code>principalId</code> lúc này, trước đó chưa ai biết giá trị.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Truyền xuống module</span><span class="lz-d"><code>main.bicep</code> gọi module với <code>principalId: appId.properties.principalId</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Module đặt tên con</span><span class="lz-d">Trong module, <code>principalId</code> đã là giá trị cụ thể nên <code>name: principalId</code> hợp lệ.</span></div>
</div>
<pre><code class="language-bicep">// 5) CSDL: chỉ đăng nhập bằng Entra, tắt mật khẩu
resource pg 'Microsoft.DBforPostgreSQL/flexibleServers@2026-10-01' = {
  name: 'psql-labflow-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '16'
    storage: {
      storageSizeGB: 32
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    authConfig: {
      activeDirectoryAuth: 'Enabled'
      passwordAuth: 'Disabled'
      tenantId: subscription().tenantId
    }
  }
}

module pgAdmin 'modules/pg-admin.bicep' = {
  name: 'pg-admin-&#36;{env}'
  params: {
    serverName: pg.name
    principalId: appId.properties.principalId
    principalName: appId.name
  }
}

resource db 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2026-10-01' = {
  parent: pg
  name: 'labflow'
  dependsOn: [
    pgAdmin
  ]
}

// CHỈ CHO LAB: cho dịch vụ Azure vào qua firewall. Bản thật dùng private endpoint (bài 3.2).
resource pgFw 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2026-10-01' = {
  parent: pg
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
  dependsOn: [
    db
  ]
}
</code></pre>
<p>Khối cuối cùng của firewall chỉ dành cho lab (cho dịch vụ Azure đi vào). Bản thật dùng private endpoint, đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">bài 6.3</a>.</p>
<p><strong>Quyền, từng dòng một.</strong> Đây là nơi "thẻ" của app được cấp quyền mở đúng hai cánh cửa. Tên của role assignment là <code>guid(phạm vi, danh tính, role)</code> để chạy lại không sinh bản sao.</p>
<pre><code class="language-bicep">// 6) Quyền: mỗi dòng một cặp (ai, role, trên cái gì)
resource kvRead 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  scope: kv
  name: guid(kv.id, appId.id, roleKvSecretsUser)
  properties: {
    principalId: appId.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roleKvSecretsUser)
  }
}

resource blobWrite 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  scope: sa
  name: guid(sa.id, appId.id, roleBlobDataContributor)
  properties: {
    principalId: appId.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', roleBlobDataContributor)
  }
}
</code></pre>
<p><strong>Ứng dụng.</strong> Chú ý không có chuỗi nào chứa mật khẩu hay khoá; toàn bộ app settings là địa chỉ và mã định danh. Web app chỉ chạy được khi hai dòng quyền ở trên đã có (<code>dependsOn</code>), nếu không lần đầu app khởi động sẽ bị từ chối.</p>
<pre><code class="language-bicep">resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: 'app-labflow-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '&#36;{appId.id}': {}
    }
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    keyVaultReferenceIdentity: appId.id
    siteConfig: {
      linuxFxVersion: 'NODE|22-lts'
      ftpsState: 'Disabled'
      minTlsVersion: '1.2'
      healthCheckPath: '/healthz'
      appSettings: [
        {
          name: 'AZURE_CLIENT_ID'
          value: appId.properties.clientId
        }
        {
          name: 'KEY_VAULT_URI'
          value: kv.properties.vaultUri
        }
        {
          name: 'BLOB_ENDPOINT'
          value: sa.properties.primaryEndpoints.blob
        }
        {
          name: 'PGHOST'
          value: pg.properties.fullyQualifiedDomainName
        }
        {
          name: 'PGUSER'
          value: appId.name
        }
        {
          name: 'PGDATABASE'
          value: 'labflow'
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: insights.properties.ConnectionString
        }
      ]
    }
  }
  dependsOn: [
    kvRead
    blobWrite
  ]
}
</code></pre>
<p>Phần ngân sách (mục 8 trong tệp) dùng đúng kiểu khai báo đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>, nhưng đặt ngay cạnh tài nguyên nên nó <strong>sinh ra cùng thùng và mất đi cùng thùng</strong>: không còn ngân sách mồ côi canh một thùng đã xoá. Ba ngưỡng: 50% và 90% tiền thực dùng, và 100% theo dự báo.</p>

<div class="callout warn"><p><strong>Đã biên dịch, chưa triển khai:</strong> trên máy soạn, Bicep CLI 0.49.2 biên dịch <code>infra/main.bicep</code> và <code>infra/modules/pg-admin.bicep</code> mà không có lỗi hay cảnh báo (10/12/2026); trình biên dịch kiểm cú pháp, kiểu và tham chiếu, kể cả tên thuộc tính theo định nghĩa kiểu của từng resource. Nhưng <strong>chưa chạy <code>what-if</code> hay <code>create</code></strong> (máy soạn không có tài khoản Azure), nên những thứ chỉ Azure biết — tên đã bị dùng chưa, vùng của bạn có hỗ trợ SKU không, quota — chưa được kiểm. Trên máy bạn, chạy <code>az bicep build --file infra/main.bicep</code> (CLI tự tải Bicep lần đầu). <strong>Đạt khi:</strong> không có dòng <code>Error</code> và có <code>main.json</code>; cảnh báo (nếu có) bạn đọc được và hiểu.</p></div>

<h3>Thứ tự dựng: Azure tự suy ra từ các tham chiếu</h3>
<p>Bạn không viết thứ tự. Mỗi lần một tài nguyên nhắc đến tên một tài nguyên khác (<code>plan.id</code>, <code>kv.properties.vaultUri</code>…) là Bicep ghi nhận "cái này cần cái kia trước", rồi dựng song song những phần không dính nhau. Chương trình dưới đây đọc đúng <code>infra/main.bicep</code> và xếp thành các đợt, để bạn thấy trước thứ tự (mô phỏng quy tắc của trang <em>resource-dependencies</em>, không phải trình triển khai thật):</p>
<div class="out">MÔ PHỎNG (không phải Bicep/ARM thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/bicep/resource-dependencies
đọc được 16 khối resource/module trong infra/main.bicep
đợt 1 (chạy song song): appId, logs, sa, kv, pg, plan, budget
đợt 2 (chạy song song): insights, blobSvc, pgAdmin, kvRead, blobWrite
đợt 3 (chạy song song): uploads, db, web
đợt 4 (chạy song song): pgFw

tổng 4 đợt; xoá chạy theo chiều ngược lại (đợt 4 → 1) nếu xoá từng cái một
web phụ thuộc: appId, insights, sa, kv, pg, kvRead, blobWrite, plan</div>
<p>Hai chỗ đáng soi: <code>web</code> nằm ở đợt 3 vì phụ thuộc cả danh tính, Key Vault, quyền, CSDL và storage; còn <code>pgFw</code> (firewall) bị đẩy xuống đợt 4 vì ta cố ý ghi <code>dependsOn: [db]</code>. Đây là lựa chọn thận trọng của bài (xếp tuần tự các thao tác lên cùng một máy chủ CSDL), không phải yêu cầu do tài liệu nêu; bạn bỏ được nếu không gặp xung đột. Hạ tầng vẫn dựng nhanh vì đợt 1 chạy song song.</p>

<h3>Bản Terraform song song</h3>
<p>Cùng một bản vẽ bằng Terraform provider <code>azurerm</code> (ghim <code>~&gt; 4.0</code>). Đoạn dưới là hai khối tương ứng với phần storage và Key Vault ở trên; hãy đặt hai bản cạnh nhau và thấy chúng nói cùng một ý:</p>
<pre><code class="language-hcl"># 3) Storage: không khoá chung, không truy cập công khai
resource "azurerm_storage_account" "uploads" {
  name                     = substr("stlabflow&#36;{var.env}&#36;{var.suffix}", 0, 24)
  location                 = azurerm_resource_group.app.location
  resource_group_name      = azurerm_resource_group.app.name
  account_tier             = "Standard"
  account_replication_type = "LRS"
  min_tls_version          = "TLS1_2"

  allow_nested_items_to_be_public = false
  shared_access_key_enabled       = false

  tags = local.tags
}

# 4) Key Vault: RBAC, xoá mềm 7 ngày
resource "azurerm_key_vault" "main" {
  name                       = substr("kv-labflow-&#36;{var.env}-&#36;{var.suffix}", 0, 24)
  location                   = azurerm_resource_group.app.location
  resource_group_name        = azurerm_resource_group.app.name
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  rbac_authorization_enabled = true
  soft_delete_retention_days = 7
  purge_protection_enabled   = false
  tags                       = local.tags
}
</code></pre>
<p>Ba chỗ riêng của Terraform: (1) ở <code>versions.tf</code>, khối <code>provider "azurerm"</code> có <code>storage_use_azuread = true</code> để provider dùng Entra (thay vì khoá) khi gọi phần dữ liệu của storage — đã được <code>terraform validate</code> chấp nhận ở bản 4.81.0, xem bên dưới; (2) khối <code>features { resource_group { prevent_deletion_if_contains_resources = false } }</code> — mặc định provider <strong>không cho xoá</strong> resource group còn tài nguyên, lab dựng bằng Terraform mới tắt đi; (3) Terraform cần <strong>state</strong>: lab cất cục bộ, dự án thật cất trên Blob có khoá (bài 10.2).</p>
<p>Còn nếu khách bắt dùng AKS, đoạn thay thế bật OIDC issuer và workload identity (để pod nhận danh tính như web app nhận ở trên), tắt tài khoản quản trị cục bộ và dùng Azure RBAC cho Kubernetes:</p>
<pre><code class="language-hcl"># Đoạn THAY CHO App Service khi khách bắt dùng AKS (chi tiết cụm ở bài 5.2/5.3 và khoá kubernetes).
# Đặt cùng thư mục labflow/ thì dùng chung resource group và biến.
resource "azurerm_kubernetes_cluster" "app" {
  name                = "aks-labflow-&#36;{var.env}"
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name
  dns_prefix          = "labflow&#36;{var.env}"
  sku_tier            = "Free"

  oidc_issuer_enabled       = true
  workload_identity_enabled = true
  local_account_disabled    = true

  azure_active_directory_role_based_access_control {
    azure_rbac_enabled = true
    # azurerm 4.x đòi tenant_id hoặc admin_group_object_ids (validate đã báo thiếu)
    tenant_id = data.azurerm_client_config.current.tenant_id
  }

  default_node_pool {
    name       = "system"
    node_count = 1
    # Node pool hệ thống: tối thiểu 4 vCPU và 4 GB RAM, và dòng B (burstable) không được hỗ trợ.
    # Báo lỗi SKU/quota ở vùng của bạn? Kiểm: az vm list-skus --location southeastasia --size Standard_D4s --resource-type virtualMachines
    # rồi chọn size khác còn trống. Size này tốn tiền hơn B2s: chỉ dựng khi cần và xoá ngay.
    vm_size = "Standard_D4s_v5"
  }

  identity {
    type = "SystemAssigned"
  }

  tags = local.tags
}</code></pre>
<p>Chú ý <code>vm_size</code>: theo trang Microsoft về node pool hệ thống AKS (cập nhật 20/10/2026), node pool hệ thống cần SKU <strong>tối thiểu 4 vCPU và 4 GB RAM</strong> và <strong>không hỗ trợ dòng B</strong> (burstable, như <code>Standard_B2s</code>), nên đoạn dùng <code>Standard_D4s_v5</code>; size này đắt hơn App Service, dựng xong thì xoá ngay. Nếu <code>apply</code> báo SKU không có hoặc hết quota ở vùng của bạn, kiểm bằng <code>az vm list-skus --location southeastasia --size Standard_D4s --resource-type virtualMachines</code> rồi chọn size khác còn trống, vẫn từ 4 vCPU trở lên và không thuộc dòng B.</p>
<p>Máy soạn có Terraform 1.5.7 nên chạy được <code>terraform fmt</code> cho mọi tệp <code>.tf</code> của bài (kiểm định dạng, không phải kiểm tính đúng của tài nguyên). Ngoài ra, máy soạn tải được provider <code>azurerm</code> <strong>4.81.0</strong> (khớp ghim <code>~&gt; 4.0</code>) và chạy <code>terraform init</code> rồi <code>terraform validate</code> cho <code>terraform/labflow</code> và cho đoạn <code>aks-thay-the.tf</code>; cả hai kết thúc bằng <code>Success! The configuration is valid.</code>. Lần <code>validate</code> đầu đã bắt được hai lỗi thật mà việc đối chiếu tài liệu bỏ sót: web app thiếu <code>health_check_eviction_time_in_min</code> (provider 4.x đòi khai báo cùng <code>health_check_path</code>) và khối Entra RBAC của AKS thiếu <code>tenant_id</code>; cả hai đã sửa. <code>validate</code> chỉ kiểm lược đồ của provider, không kiểm quyền, quota hay tên đã dùng:</p>
<div class="out">$ terraform fmt -check -diff -recursive terraform
(không có khác biệt)
mã thoát: 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure):</strong> <code>terraform plan/apply</code> cho thư mục <code>terraform/labflow</code>. <code>init</code> và <code>validate</code> đã xanh với azurerm 4.81.0 ngày 10/12/2026; ghim <code>~&gt; 4.0</code> sẽ lấy bản 4.x mới nhất lúc bạn <code>init</code>, nên nếu một đối số bị báo "unsupported" hoặc "missing", mở trang provider đúng phiên bản đó và sửa. <strong>Đạt khi:</strong> <code>init</code> và <code>validate</code> xanh trên máy bạn và <code>plan</code> liệt kê khoảng mười lăm tài nguyên sẽ tạo.</p></div>

<h3>Máy kiểm ở máy bạn: bắt lỗi trước khi commit</h3>
<p>Azure Policy (bài 1.5) chặn cấu hình sai <em>sau khi</em> bạn gửi lên. Rẻ hơn là chặn <em>trước khi commit</em>. Chương trình nhỏ dưới đây áp chín quy tắc của bài lên <code>infra/main.bicep</code> (bản đúng) và <code>xau/main-xau.bicep</code> (bản sai cố ý: không tag, storage mở công khai, Key Vault dùng access policy, CSDL có mật khẩu viết thẳng, <code>listKeys()</code> đưa khoá vào cấu hình, web không ép HTTPS), rồi áp các quy tắc tương đương lên các tệp Terraform. Đây là <strong>mô phỏng do bài viết</strong>, đọc tệp bằng biểu thức chính quy, <strong>không phải</strong> trình biên dịch Bicep hay Azure Policy; bỏ qua mọi thứ ngoài chín quy tắc.</p>
<div class="out">MÔ PHỎNG (không phải Bicep/Terraform/Azure Policy thật) — quy tắc do bài này đặt, theo các khuyến nghị đã nêu trong bài
infra/main.bicep: 15 resource đọc được, 0 lỗi
  ✓ đạt cả 9 quy tắc
xau/main-xau.bicep: 4 resource đọc được, 12 lỗi
  ✗ R1 sa (Microsoft.Storage/storageAccounts): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R2 sa (Microsoft.Storage/storageAccounts): vi phạm "storage: allowSharedKeyAccess false"
  ✗ R3 sa (Microsoft.Storage/storageAccounts): vi phạm "storage: allowBlobPublicAccess false"
  ✗ R1 kv (Microsoft.KeyVault/vaults): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R4 kv (Microsoft.KeyVault/vaults): vi phạm "key vault: enableRbacAuthorization true"
  ✗ R5 kv (Microsoft.KeyVault/vaults): vi phạm "key vault: không ghi &#96;enablePurgeProtection: false&#96; (API chỉ nhận true)"
  ✗ R1 pg (Microsoft.DBforPostgreSQL/flexibleServers): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R6 pg (Microsoft.DBforPostgreSQL/flexibleServers): vi phạm "postgres: passwordAuth Disabled và không có mật khẩu quản trị"
  ✗ R1 web (Microsoft.Web/sites): vi phạm "tài nguyên cấp trên có &#96;tags&#96;"
  ✗ R7 web (Microsoft.Web/sites): vi phạm "web app: httpsOnly true"
  ✗ R8 toàn tệp: gọi listKeys() — khoá chạy vào cấu hình
  ✗ R9 toàn tệp: có giá trị bí mật gõ thẳng trong tệp
terraform/labflow: 15 resource, 9 dòng tags = local.tags, 0 lỗi
  ✓ đạt T1–T5
tổng: tệp của bài 0 lỗi; tệp sai cố ý 12 lỗi</div>
<p>Hãy để ý nó đếm "15 resource đọc được" ở <code>main.bicep</code> mà không đếm module <code>pgAdmin</code> (module không phải khối <code>resource</code>); quy tắc nào của bạn không phủ một chỗ thì chỗ đó vẫn có thể sai. Trong dự án thật, chuyển quy tắc này thành Azure Policy ở phạm vi subscription hoặc chạy trong bước PR của pipeline (bài 12.2).</p>

<h3>Chạy thử từng bước: dựng thật trên tài khoản của bạn</h3>
<p>Điều kiện: đã có ngân sách và cảnh báo ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>, đã <code>az login</code>, đã đổi <code>contactEmail</code> trong <code>infra/main.bicepparam</code> thành email của bạn. <strong>Lab này tốn tiền thật</strong> (App Service plan và máy chủ PostgreSQL tính theo thời gian chạy), nên làm trong một buổi rồi xoá ngay ở bước 3. Giá xem ở trang giá chính thức, không học thuộc.</p>
<p><strong>Bước 1 — dựng.</strong> Bước 0 trong tệp chỉ cần khi bạn dựng lại lab trong vòng 7 ngày sau khi xoá (xem lý do ở ô lưu ý bên dưới); lệnh <code>what-if</code> ở giữa cho bạn thấy Azure sẽ tạo gì mà chưa tạo:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy từ thư mục chứa infra/ . Cần: az đã đăng nhập (az login), ngân sách tháng đã đặt ở bài 0.1.
set -euo pipefail

RG=rg-labflow-lab
LOC=southeastasia

# 0) Dựng lại rg-labflow-lab trong vòng 7 ngày sau khi xoá? Hậu tố tên lấy từ id của resource group nên LẶP LẠI,
#    và vault cũ còn nằm trong thùng rác xoá mềm giữ tên =&gt; lần dựng này sẽ báo trùng tên. Kiểm:
az keyvault list-deleted --query "[?starts_with(name, 'kv-labflow-lab-')].name" --output tsv
#    Có tên hiện ra thì xoá hẳn nó (chỉ làm được khi KHÔNG bật purge protection):
#      az keyvault purge --name &lt;tên-vault&gt;

# 1) Resource group riêng cho lab, có tag ngay từ đầu
az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow env=lab owner=cuong

# 2) Xem trước: Azure báo sẽ tạo gì (chưa tạo gì cả)
az deployment group what-if --resource-group "$RG" &#92;
  --parameters infra/main.bicepparam

# 3) Dựng thật (mất vài phút; máy chủ CSDL thường lâu nhất)
az deployment group create --resource-group "$RG" &#92;
  --name labflow-lab --parameters infra/main.bicepparam &#92;
  --query properties.outputs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure):</strong> <strong>cần thấy</strong> — <code>what-if</code> liệt kê các tài nguyên với ký hiệu tạo mới (dấu <code>+</code>), không có dòng xoá; lệnh <code>create</code> in ra khối <code>outputs</code> chứa <code>webHostName</code>, <code>appIdentityClientId</code> và <code>keyVaultName</code>. <strong>Đạt khi:</strong> trong portal, resource group <code>rg-labflow-lab</code> có đủ tài nguyên và tag <code>owner</code> hiện ở từng cái. Nếu <code>create</code> báo tên đã tồn tại: khi bạn vừa xoá lab trong 7 ngày qua, gần như chắc chắn đó là Key Vault xoá mềm. Hậu tố tên lấy từ id của resource group, mà <code>rg-labflow-lab</code> dựng lại cho ra đúng id cũ, nên tên vault trùng đúng cái đang nằm trong thùng rác. Chạy bước 0 để thấy tên rồi <code>az keyvault purge --name &lt;tên-vault&gt;</code> (chỉ làm được khi vault <em>không</em> bật purge protection; nếu đã bật thì phải chờ hết hạn giữ). Còn nếu lần đầu cũng trùng, xem lại "Bẫy — tên bị cắt".</p></div>
<p><strong>Bước 2 — kiểm "không khoá".</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
RG=rg-labflow-lab

# Liệt kê mọi thứ vừa dựng, kèm tag
az resource list --resource-group "$RG" &#92;
  --query "[].{ten:name, loai:type, tag:tags.owner}" --output table

# Web app đang dùng danh tính nào? (kỳ vọng: UserAssigned, không có SystemAssigned)
WEB=$(az webapp list --resource-group "$RG" --query "[0].name" --output tsv)
az webapp identity show --resource-group "$RG" --name "$WEB" --query type --output tsv

# Cấu hình có chứa khoá không? Liệt kê TÊN biến, không in giá trị
az webapp config appsettings list --resource-group "$RG" --name "$WEB" &#92;
  --query "[].name" --output tsv

# Storage có tắt khoá chung không? (kỳ vọng: false)
SA=$(az storage account list --resource-group "$RG" --query "[0].name" --output tsv)
az storage account show --resource-group "$RG" --name "$SA" &#92;
  --query allowSharedKeyAccess --output tsv

# PostgreSQL còn đăng nhập bằng mật khẩu không? (kỳ vọng: passwordAuth "Disabled", activeDirectoryAuth "Enabled")
PG=$(az postgres flexible-server list --resource-group "$RG" --query "[0].name" --output tsv)
az postgres flexible-server show --resource-group "$RG" --name "$PG" --query authConfig

# Danh tính đã được gán quyền thật chưa? (kỳ vọng: Key Vault Secrets User trên vault, Storage Blob Data Contributor trên storage)
PRINCIPAL=$(az identity show --resource-group "$RG" --name id-labflow-lab --query principalId --output tsv)
KV_ID=$(az keyvault list --resource-group "$RG" --query "[0].id" --output tsv)
SA_ID=$(az storage account list --resource-group "$RG" --query "[0].id" --output tsv)
az role assignment list --scope "$KV_ID" --assignee "$PRINCIPAL" --query "[].roleDefinitionName" --output tsv
az role assignment list --scope "$SA_ID" --assignee "$PRINCIPAL" --query "[].roleDefinitionName" --output tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure):</strong> <strong>cần thấy</strong> — bảng liệt kê các tài nguyên kèm cột <code>tag</code> không rỗng; danh tính web app là <code>UserAssigned</code>; danh sách tên app settings gồm <code>AZURE_CLIENT_ID</code>, <code>KEY_VAULT_URI</code>, <code>BLOB_ENDPOINT</code>, <code>PGHOST</code>, <code>PGUSER</code>, <code>PGDATABASE</code>, <code>APPLICATIONINSIGHTS_CONNECTION_STRING</code> và <strong>không có</strong> mật khẩu hay khoá; storage báo <code>false</code> cho <code>allowSharedKeyAccess</code>; <code>authConfig</code> của PostgreSQL có <code>passwordAuth</code> là <code>Disabled</code> (và <code>activeDirectoryAuth</code> là <code>Enabled</code>); lệnh <code>role assignment list</code> trên Key Vault in <code>Key Vault Secrets User</code>, trên storage in <code>Storage Blob Data Contributor</code>. <strong>Đạt khi:</strong> cả sáu điều kiện đúng. Mã ứng dụng đọc bí mật từ Key Vault bằng danh tính nằm ở <code>app-doc-bi-mat.mjs</code>:</p></div>
<pre><code class="language-javascript">// Mã ứng dụng LabFlow (KHÔNG chạy trong bài: cần gói @azure/identity, @azure/keyvault-secrets và Azure thật).
// Trên App Service, biến AZURE_CLIENT_ID (do main.bicep đặt) chọn đúng danh tính gắn vào app.
import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const credential = new DefaultAzureCredential();
const vault = new SecretClient(process.env.KEY_VAULT_URI, credential);

// Không có khoá nào trong mã hay trong cấu hình: credential tự xin token cho danh tính của app.
export async function layBiMat(ten) {
  const secret = await vault.getSecret(ten);
  return secret.value;
}</code></pre>
<p>(Đoạn này không chạy trong bài — cần gói <code>@azure/identity</code>, <code>@azure/keyvault-secrets</code> và Azure thật; việc xin token từ danh tính được dạy ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>. Mã ứng dụng LabFlow thật được triển khai lên thùng này ở bài 12.2.)</p>

<h3>Một lệnh xoá sạch — và những thứ không sạch theo</h3>
<p>Đây là phần thưởng của việc gom mọi thứ vào một thùng. Nhưng một lệnh xoá mạnh cũng là một lệnh nguy hiểm, nên ta cần biết chính xác nó làm gì. Theo trang Microsoft về xoá resource group: xoá thùng sẽ xoá mọi tài nguyên bên trong (tài nguyên con trước), không khôi phục được cả thùng; riêng vài loại có xoá mềm — Key Vault nằm trong số đó. Còn nếu thùng bị <strong>khoá</strong> (<code>CanNotDelete</code>) thì lệnh xoá thất bại — một hàng rào bạn nên bật ở môi trường production. Chương trình dưới đây (mô phỏng, đọc danh sách tài nguyên từ <code>main.bicep</code>) cho thấy ba tình huống:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang delete-resource-group và soft-delete-overview

$ az group delete --name rg-labflow-lab --yes   (khoá: true, purge protection: false)
✗ thất bại: resource group có khoá CanNotDelete; gỡ khoá rồi chạy lại

$ az group delete --name rg-labflow-lab --yes   (khoá: false, purge protection: false)
  xoá con   Microsoft.Storage/storageAccounts/blobServices (blobSvc) ← con của sa
  xoá con   Microsoft.Storage/storageAccounts/blobServices/containers (uploads) ← con của blobSvc
  xoá con   Microsoft.DBforPostgreSQL/flexibleServers/databases (db) ← con của pg
  xoá con   Microsoft.DBforPostgreSQL/flexibleServers/firewallRules (pgFw) ← con của pg
  xoá       Microsoft.ManagedIdentity/userAssignedIdentities (appId)
  xoá       Microsoft.OperationalInsights/workspaces (logs)
  xoá       Microsoft.Insights/components (insights)
  xoá       Microsoft.Storage/storageAccounts (sa)
  xoá mềm   Microsoft.KeyVault/vaults (kv) → vào "thùng rác" 7 ngày; tên bị giữ, purge sớm được bằng az keyvault purge
  xoá       Microsoft.DBforPostgreSQL/flexibleServers (pg)
  xoá       Microsoft.Authorization/roleAssignments (kvRead) ← gán quyền trên tài nguyên đã mất
  xoá       Microsoft.Authorization/roleAssignments (blobWrite) ← gán quyền trên tài nguyên đã mất
  xoá       Microsoft.Web/serverfarms (plan)
  xoá       Microsoft.Web/sites (web)
  xoá       Microsoft.Consumption/budgets (budget)
→ 15 tài nguyên đã xử lý trong một lệnh; còn lại ngoài resource group: 0 (trừ vault ở thùng rác)
</div>
<p>Điều mô phỏng này <strong>bỏ qua</strong>: thời gian chạy thật, việc thử lại khi gặp lỗi tạm, các tài nguyên phụ thuộc chéo giữa resource group (xoá sẽ thất bại nếu có), và tiền. Nhưng điểm cốt lõi đúng theo hai trang tài liệu: một lệnh xoá hết, <em>trừ Key Vault vào thùng rác</em>. Theo trang soft-delete: bạn <strong>không dùng lại được tên</strong> của vault đã xoá mềm cho tới khi hết thời gian giữ; và khi vault bị xoá mềm, các role assignment gắn với nó cũng mất (khôi phục vault không khôi phục chúng). Với purge protection bật, vault <strong>không thể purge sớm</strong> — đó chính là mục đích của nó, nhưng với lab thì bạn nên để tắt, kẻo tên bị giữ nhiều ngày.</p>
<p>Trên máy bạn, bước dọn cuối buổi:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
RG=rg-labflow-lab

# MỘT lệnh xoá sạch (nếu resource group có khoá, gỡ khoá trước)
az group delete --name "$RG" --yes --no-wait

# Một lúc sau: đã mất chưa? (kỳ vọng: false)
az group exists --name "$RG"

# Key Vault xoá mềm vẫn nằm trong "thùng rác" tới hết hạn giữ
az keyvault list-deleted --output table
# Dựng lại lab trong 7 ngày tới thì PHẢI xoá hẳn vault, vì hậu tố tên lặp lại (chỉ khi KHÔNG bật purge protection):
#   az keyvault purge --name &lt;tên-vault&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure):</strong> <strong>cần thấy</strong> — <code>az group delete</code> trả về ngay vì có <code>--no-wait</code>; một lúc sau <code>az group exists</code> in <code>false</code>; <code>az keyvault list-deleted</code> liệt kê vault của lab (nếu có) cùng ngày dự kiến xoá hẳn. <strong>Đạt khi:</strong> portal không còn resource group lab và mục Cost của subscription không tăng thêm nữa. Cờ <code>--yes</code> và <code>--no-wait</code> có thật ở Azure CLI 2.93.0 (xem đầu ra <code>az group delete --help</code> bên dưới).</p></div>
<div class="out">azure-cli 2.93.0
$ az group delete --help
Command
    az group delete : Delete a resource group.

$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.

$ az group delete --help
    --yes -y                                 : Do not prompt for confirmation.

$ az deployment group what-if --help
    --result-format -r             : The format of What-If results.  Allowed values:
                                     FullResourcePayloads, ResourceIdOnly.  Default:
                                     FullResourcePayloads.
$ az deployment group create --help
    --parameters -p                               : Supply deployment parameter values.
        Parameters may be supplied from a file using the &#96;@{path}&#96; syntax, a JSON string, or as
$ az keyvault purge --help
Command
    az keyvault purge : Permanently delete the specified Vault or HSM. Aka Purges the deleted Vault
    or HSM.
$ az keyvault list-deleted --help
Command
    az keyvault list-deleted : Get information about the deleted Vaults or HSMs in a subscription.
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn sạch ở thùng này nhưng thứ mồ côi nằm ngoài thùng.</strong> Một số thứ bạn tạo cho lab không nằm trong <code>rg-labflow-lab</code>: ví dụ ngân sách đặt ở phạm vi subscription (bài 0.1), nhóm gán quyền ở Entra, hay một service connection bên Azure DevOps. Xoá thùng không đụng tới chúng. Cách tránh: ghi danh sách "những thứ ngoài thùng" vào README của <code>infra/</code> và soát cuối mỗi lab; xem hoá đơn sau 24 giờ.</p></div>

<h3>Góc kẻ xấu và sự cố thật</h3>
<p><strong>Tài khoản thử nghiệm bị bỏ quên.</strong> Theo bài viết của MSRC tháng 01/2024 về Midnight Blizzard, kẻ tấn công vào được hệ thống của Microsoft qua một <em>tài khoản thử nghiệm</em> (không thuộc môi trường production) không bật xác thực nhiều lớp (MFA). Bạn có thể đọc chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>. Điều liên quan tới bài này: lab và staging <em>cũng là tài nguyên thật</em>; một resource group lab quên xoá, một danh tính còn quyền rộng, một firewall mở "tạm" là điểm vào mà không ai theo dõi. "Một lệnh xoá sạch" cùng nhãn <code>env</code>/<code>owner</code> là cách để thứ tạm thời thật sự tạm thời.</p>
<p><strong>Xoá nhầm và sao lưu.</strong> Sự cố GitLab.com ngày 31/01/2017 (postmortem chính thức của GitLab) xảy ra khi một người xoá nhầm dữ liệu trên máy CSDL chính; bản snapshot dùng được hoá ra là bản một kỹ sư tạo tay khoảng sáu giờ trước, và nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng. Bài học rút ra: <em>sao lưu chỉ có giá trị khi bạn đã diễn tập khôi phục</em>. Với bài này, nó trả lời hai câu hỏi thực tế: (1) lệnh xoá sạch có <strong>khoá</strong> chặn ở production chưa; (2) trước khi xoá một CSDL có dữ liệu thật, bạn đã thử khôi phục một bản sao lưu chưa (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">bài 7.4</a>).</p>
<p><strong>Hoá đơn bất ngờ (tình huống giả định).</strong> Bạn làm lab vào tối thứ Sáu, quên xoá plan App Service và máy chủ PostgreSQL. Hai thứ này tính tiền theo thời gian tồn tại, không theo lượng truy cập, nên cuối tháng hoá đơn tới dù không ai dùng. Ngân sách của riêng thùng (mục 8) sẽ gửi email khi đạt ngưỡng nhưng <strong>không tự tắt gì</strong> (bài 1.4); phòng thủ thật là lệnh xoá và thói quen chạy nó.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> chạy lại <code>az deployment group create</code> lần hai? Vì Bicep khai báo trạng thái mong muốn và dùng chế độ Incremental mặc định, tài nguyên đã đúng thì giữ nguyên, thứ lệch được sửa; nó <em>không xoá</em> thứ không có trong tệp. Chế độ <code>Complete</code> mới xoá (bài 10.1 cảnh báo kỹ).</li>
<li><strong>Nếu</strong> app báo 403 khi đọc Key Vault ngay sau khi dựng? Gán quyền RBAC thường cần một lúc để có hiệu lực; thử lại sau ít phút trước khi đi tìm lỗi. Kiểm thêm role assignment đúng phạm vi (vault chứ không phải subscription khác).</li>
<li><strong>Nếu</strong> khách bắt dùng mật khẩu CSDL? Đổi hai thuộc tính về mật khẩu, nhưng mật khẩu phải sinh bằng <code>@secure()</code> param hoặc lấy từ Key Vault lúc triển khai, không bao giờ viết vào tệp.</li>
<li><strong>Nếu</strong> hai người cùng chạy <code>create</code> lên một thùng? Với Terraform, khoá state ngăn việc đó. Bicep không có khoá state: hai lần triển khai đồng thời có thể xung đột (thường là lỗi 409 hoặc <code>DeploymentActive</code>) hoặc ghi đè lên nhau, nên chỉ cho <em>pipeline</em> chạy lên production (bài 12.2).</li>
<li><strong>Nếu</strong> dựng lại <code>rg-labflow-lab</code> ngay sau khi xoá và <code>create</code> báo tên Key Vault đã tồn tại? Đó là vault xoá mềm vẫn giữ tên: chạy <code>az keyvault list-deleted</code>, rồi <code>az keyvault purge --name &lt;tên&gt;</code> trước khi dựng lại (chỉ khi không bật purge protection). Đổi tên môi trường không giúp vì hậu tố chỉ phụ thuộc id của resource group.</li>
</ul>

<h3>Với cuongthai.com (một VPS + Compose + script) thì sao?</h3>
<p>cuongthai.com đang dựng bằng tay một lần rồi vận hành bằng <code>deploy-nha.sh</code>: Cloudflare → nginx → Docker Compose trên một VPS, bí mật ở <code>/opt/…/.env</code>. Đó là "hạ tầng dựng tay + script", và với <em>một</em> VPS, một người duy trì, nó đủ — cái mà hạ tầng bằng mã thêm vào chủ yếu là <strong>khả năng dựng lại</strong> khi máy chết và <strong>bằng chứng ai đổi gì</strong>. Việc bài này thay thế: danh sách "VPS có những gì" (hiện nằm trong đầu bạn và trong tài liệu vận hành), việc cấp khoá bằng tay (<code>.env</code> → danh tính), và việc xoá sạch (xoá VPS không dọn được DNS, R2, GitHub secret — bạn đã từng gặp vụ khoá R2 thật bị dùng ở máy cá nhân hồi 10/10/2026). Khi nào mới đáng? Khi bạn cần hơn một môi trường giống nhau (staging), khi nhiều người cùng vận hành, hoặc khi khách yêu cầu truy vết thay đổi hạ tầng. Một VPS cho một người: viết <code>docker-compose.yml</code> và một bản chụp cấu hình đã là đủ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Repo hạ tầng riêng (hoặc thư mục <code>infra/</code>) có <strong>pull request bắt buộc</strong>; PR chạy <code>what-if</code> hoặc <code>terraform plan</code> và đính kết quả để người duyệt đọc.</li>
<li>Mọi tài nguyên có tag chủ sở hữu, môi trường, trung tâm chi phí; <strong>Azure Policy</strong> bắt buộc và chặn tài nguyên thiếu tag.</li>
<li>Quyền gán cho <strong>nhóm</strong> (Entra group), không gán cho từng người; production dùng <strong>resource lock</strong> <code>CanNotDelete</code>.</li>
<li>Hạ tầng triển khai bằng <strong>pipeline</strong> với service connection dùng workload identity federation, không bí mật sống lâu (bài 9.4 và 12.2); người thật không chạy <code>create</code> lên production.</li>
<li>Ngân sách + cảnh báo theo subscription và theo resource group quan trọng; báo cáo chi phí hàng tháng.</li>
<li>Intern thường được cấp <strong>Reader</strong> hoặc <strong>Contributor</strong> trên một resource group của khách. Reader đọc được mã và kết quả what-if mà pipeline đã đính vào PR; tự chạy <code>what-if</code> hay deploy cần Contributor hoặc quyền deployments (what-if đòi <code>Microsoft.Resources/deployments/whatIf/action</code>, Reader không có). Hỏi trước khi thử.</li>
<li><strong>State của Terraform trên Azure</strong> nằm ở backend <code>azurerm</code>: một storage account + container riêng (tách khỏi hạ tầng ứng dụng), state là một blob, và blob bị <em>lease</em> làm khoá khi <code>plan</code>/<code>apply</code> chạy (cấu hình ngay dưới danh sách; bài 10.2).</li>
<li><strong>Phát hiện drift</strong> (có người bấm tay trong portal): chạy <code>what-if</code> (Bicep) hoặc <code>terraform plan -detailed-exitcode</code> (mã thoát 2 = có lệch) theo lịch trong pipeline và báo ra kênh nhóm. Lưu ý với Bicep ở chế độ Incremental: tài nguyên tạo tay <em>không có trong tệp</em> thì what-if không hiện ra; loại này bắt bằng Azure Policy và rà soát tag.</li>
<li>Khách hàng hay yêu cầu truy vết: mỗi thay đổi hạ tầng gắn một work item trên Azure Boards qua commit/PR.</li>
</ul>
<p>Cấu hình backend (đã qua <code>terraform init -backend=false</code> và <code>validate</code>; chưa nối vào storage thật):</p>
<pre><code class="language-hcl">terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatelabflow01"
    container_name       = "tfstate"
    key                  = "labflow-lab.tfstate"
    use_azuread_auth     = true
  }
}</code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Em muốn xoá cả môi trường lab thì làm thế nào, và lệnh đó xoá những gì?"</strong> — Mẫu: "Em xoá resource group bằng <code>az group delete</code>; nó xoá mọi tài nguyên trong thùng. Key Vault vào trạng thái xoá mềm nên tên bị giữ. Nếu thùng có khoá thì phải gỡ khoá." Đào sâu: "Vì sao không xoá từng tài nguyên?" — vì tài nguyên con/phụ thuộc, dễ sót và quên một thứ đang tính tiền. Lỗi hay gặp: nói "xoá hết là hết", quên xoá mềm và quên rằng thứ ngoài thùng không bị đụng.</p>
<p><strong>2. (Fresher) "Làm sao để ứng dụng đọc được mật khẩu mà không lưu mật khẩu trong cấu hình?"</strong> — Mẫu: "Gắn managed identity cho app, gán role <em>Key Vault Secrets User</em> trên đúng vault; app xin token Entra và đọc bí mật. Với CSDL và Blob thì tắt hẳn mật khẩu/khoá chung và dùng Entra." Đào sâu: "User-assigned hay system-assigned?" — user-assigned khi cần gán quyền trước hoặc dùng chung. Lỗi: nhầm managed identity với service principal có client secret.</p>
<p><strong>3. (1–2 năm) "Vì sao Bicep không cần state còn Terraform thì cần? Khi nào chọn cái nào?"</strong> — Mẫu: "Bicep biên dịch thành ARM template và Azure là nguồn sự thật; Terraform dùng state để biết đã tạo gì và hỗ trợ nhiều nhà cung cấp. Dự án chỉ Azure có thể dùng Bicep; đa cloud hoặc đã có Terraform thì dùng Terraform." Đào sâu: "State lộ thì sao?" — state có thể chứa giá trị nhạy cảm, nên cất ở Blob có khoá, giới hạn quyền. Lỗi: nói "Terraform tốt hơn" không kèm bối cảnh.</p>
<p><strong>4. (3+ năm) "Thiết kế để production không thể bị xoá nhầm, nhưng lab xoá được một lệnh."</strong> — Mẫu: "Khoá <code>CanNotDelete</code> ở production, quyền xoá chỉ cho pipeline qua service connection có duyệt; purge protection ở Key Vault production; sao lưu CSDL đã diễn tập khôi phục. Lab: resource group riêng có tag <code>env=lab</code>, không khoá, xoá tự động theo lịch." Đào sâu: "Khoá có chặn được pipeline cập nhật không?" — <code>CanNotDelete</code> vẫn cho sửa; <code>ReadOnly</code> mới chặn cả sửa. Lỗi: tin khoá thay thế được phân quyền.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở <code>chay/azd-12-1-ha-tang/xau/main-xau.bicep</code> (tệp sai cố ý) và tự đếm các lỗi trong 3 phút trước khi chạy máy kiểm; ghi lại danh sách của bạn.</li>
<li>Chạy <code>node chay/azd-12-1-ha-tang/02-kiem-ha-tang.mjs</code> và so với danh sách của bạn: lỗi nào bạn bỏ sót?</li>
<li>Chạy <code>node chay/azd-12-1-ha-tang/03-ten-va-tag.mjs</code>; sửa biến <code>env</code> mặc định thành một tên dài (ví dụ <code>development</code>) và xem tên nào bị cắt, hậu tố có còn nguyên không.</li>
<li>Đọc <code>infra/main.bicep</code> và thêm một tag <code>costCenter</code> vào biến <code>tags</code>, rồi chạy lại máy kiểm.</li>
<li>Nếu có tài khoản Azure: làm đủ <code>lab-1-dung.sh</code> → <code>lab-2-kiem.sh</code> → <code>lab-3-don.sh</code> (nhớ ngân sách trước).</li>
</ol><p><strong>Đạt khi:</strong> máy kiểm báo 0 lỗi cho <code>infra/main.bicep</code> sau khi bạn thêm tag, in đúng 12 lỗi cho tệp sai cố ý, và (nếu làm bước 5) <code>az group exists --name rg-labflow-lab</code> in <code>false</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Infrastructure as Code (hạ tầng bằng mã)</span><span class="v">Mô tả hạ tầng trong tệp để dựng lại, xem lại và duyệt như mã.</span></div>
<div class="kv"><span class="k">Bicep</span><span class="v">Ngôn ngữ khai báo hạ tầng Azure, biên dịch ra ARM template; không có state.</span></div>
<div class="kv"><span class="k">Managed identity (danh tính được quản lý)</span><span class="v">Danh tính do Azure cấp và quản lý cho tài nguyên, không có mật khẩu bạn phải giữ.</span></div>
<div class="kv"><span class="k">User-assigned (do người dùng tạo)</span><span class="v">Danh tính là tài nguyên riêng, tạo trước và gắn được vào nhiều nơi.</span></div>
<div class="kv"><span class="k">Role assignment (gán quyền)</span><span class="v">Dòng "ai – role gì – trên phạm vi nào" của Azure RBAC.</span></div>
<div class="kv"><span class="k">Soft delete (xoá mềm)</span><span class="v">Vault bị xoá vào thùng rác, giữ tên và khôi phục được tới hết hạn.</span></div>
<div class="kv"><span class="k">Purge protection (chống xoá hẳn)</span><span class="v">Cấm xoá vĩnh viễn trước hạn; bật rồi không tắt được.</span></div>
<div class="kv"><span class="k">Resource lock (khoá tài nguyên)</span><span class="v">Chặn xoá (CanNotDelete) hoặc sửa (ReadOnly) bất kể quyền.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cả hạ tầng LabFlow — danh tính, App Service, PostgreSQL, Storage, Key Vault, Monitor, ngân sách — nằm trong một bản vẽ, chạy lại được với tham số khác.</li>
<li>"Không khoá trong cấu hình" nghĩa là: tạo danh tính trước, tắt đường vào bằng khoá/mật khẩu ở dịch vụ dữ liệu, gán role hẹp đúng phạm vi, và app settings chỉ chứa địa chỉ.</li>
<li>Tag và đặt tên làm đầu vào, không làm sau; cắt tên lặng lẽ có thể ăn mất hậu tố duy nhất.</li>
<li>Một <code>az group delete</code> xoá hết trừ phần xoá mềm (Key Vault) và mọi thứ ngoài thùng; production cần khoá chặn lệnh này.</li>
<li>Bicep và Terraform nói cùng ý; chọn theo dự án khách hàng, và nhớ Terraform cần state.</li>
<li>Bản vẽ trong bài đã qua máy kiểm quy tắc, <code>az bicep build</code>, <code>terraform fmt</code> và <code>terraform validate</code> (azurerm 4.81.0); phần chạm Azure thật bạn phải tự kiểm bằng <code>what-if</code>/<code>plan</code> trên tài khoản của mình.</li>
</ul>
<p>Bài kế tiếp (<a href="/courses/azure-devops/learn?lessonSlug=azd-12-2-pipeline">12.2</a>) đưa mã LabFlow lên hạ tầng này bằng Azure Pipelines; bài <a href="/courses/azure-devops/learn?lessonSlug=azd-12-3-van-hanh">12.3</a> vận hành và bàn giao nó.</p>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Bicep overview (Microsoft Learn)</span><span class="lc-sub">Trang gốc về Bicep: cú pháp, không có state, so với ARM template.</span></span></a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Terraform provider azurerm</span><span class="lc-sub">Tài liệu từng resource; chọn đúng phiên bản bạn ghim trước khi đọc đối số.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Azure Key Vault documentation</span><span class="lc-sub">Xoá mềm, purge protection, RBAC trên mặt phẳng dữ liệu.</span></span></a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">GitLab postmortem 31/01/2017</span><span class="lc-sub">Bài học sao lưu chỉ có giá trị khi đã diễn tập khôi phục.</span></span></a>
</div>
`,
    },
    {
      title: "12.2 — Azure Pipelines: build, test, scan, deploy staging, approve production|||12.2 — Azure Pipelines: build, test, quét, deploy staging, duyệt production",
      slug: "azd-12-2-pipeline",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép một pipeline LabFlow trọn vẹn: build một lần, quét, smoke test tự viết ở staging, duyệt, swap lên production và job quay lui khi smoke production đỏ, kèm biến thể AKS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Capstone: LabFlow on Azure</span>
<h2>One pipeline from commit to production for LabFlow: build once, scan, try it on staging, wait for a human, swap the sign — and know how to go back</h2>
<p class="lead">Lesson 12.1 built the crate of infrastructure. This lesson adds the <strong>assembly line</strong> that carries code into the crate: build and test, scan for secrets and vulnerabilities, deploy to a staging slot, run a smoke test, wait for approval, swap to production, check again, and <strong>roll back by itself</strong> if production breaks. You will be able to read and write a multi-stage <code>azure-pipelines.yml</code>, run your own smoke-test script for real, and answer the question every DevOps intern meets: "what if the deploy breaks?"</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-12-2-pipeline/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-12-2-pipeline/</code>. The program text is in Vietnamese.</p></div>

<h3>Scenario: Friday afternoon, merged — who presses deploy? (hypothetical)</h3>
<p>In your second week of the internship you merge a Pull Request. Your team lead writes: "Watch the pipeline; if it is green I will approve production." You open it and see three words: <em>Build</em>, <em>Staging</em>, <em>Production</em>. Two questions appear at once: <strong>is what runs in production really what was tried on staging</strong>, and <strong>if it breaks, who goes back, and with what</strong>? If you cannot answer, "green" is only a feeling.</p>
<p>cuongthai.com has paid for these two questions. On 18/08/2026 a backend image was built from the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine): build green, push green, swap green, then the backend restarted forever and the API returned 502 for about seven minutes. On 23/09/2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the commit that was deployed, so 26 undeployed commits reached GitHub. Two incidents, one lesson: <strong>check what is RUNNING, and know EXACTLY which version is running</strong>. This lesson's pipeline turns both lessons into automatic steps.</p>

<h3>Analogy: a factory's shipping line</h3>
<p>A batch passes through: <strong>inspection at the factory</strong> (build, test, scan), a <strong>trial warehouse</strong> (staging: display it like the real thing), the <strong>director's gate</strong> (production approval), <strong>delivery</strong> by swapping the room sign (slot swap: a waiting room already furnished, only the sign changes), then a <strong>check where the customer stands</strong>. If the customer complains, staff <strong>swap the sign back</strong>: the old room still holds the old furniture. Note that the batch is <em>boxed once</em> at the factory; the trial warehouse and the delivery point do not open the box and repack it.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">github-actions 9.4 (environments, and people as a control)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">deploy-vps 1.4 (naming a release and making the server say which one it is)</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">deploy-vps 6.1 (a rollback that works)</a>: a manual approval gate before production, "the server must report its own version", and rolling back on a VPS. This lesson does <strong>not re-teach</strong> those ideas; it uses them on Azure.</p></div>
<p>Within this course the pieces were taught in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2 (YAML pipelines)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4 (secret-free service connections)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5 (environments, approvals, slot swap in a pipeline)</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 (slots and swap)</a>: stage/job/step, a <code>deployment</code> job with an <code>environment</code>, the approval gate living on the environment rather than in YAML, swap exchanging the contents of two slots. This lesson <strong>assembles</strong> them into one complete pipeline and adds two things taught nowhere else: a <strong>self-written smoke test</strong> and a <strong>rollback path</strong>.</p>

<h3>AWS ↔ Azure side by side: same line, different names</h3>
<p>The table below is an "approximately equal" map to orient you; AWS service details live in the cloud-aws course and Azure service details in the earlier lessons.</p>
<table><thead><tr><th>Job</th><th>AWS</th><th>Azure DevOps / Azure</th><th>Difference worth remembering</th></tr></thead><tbody>
<tr><td>The line</td><td>CodePipeline</td><td>Azure Pipelines (stages)</td><td>One YAML file in the repo describes the whole line</td></tr>
<tr><td>Where build/test runs</td><td>CodeBuild</td><td>A job on an agent (Microsoft-hosted or self-hosted)</td><td>Same YAML, not a separate service</td></tr>
<tr><td>Put the package where it runs</td><td>CodeDeploy, Elastic Beanstalk</td><td><code>deployment</code> job + the <code>AzureWebApp@1</code> task</td><td>A deploy is tied to an <em>environment</em> with history and approval gates</td></tr>
<tr><td>Human approval before production</td><td>Manual approval action in CodePipeline</td><td>Environment approval check</td><td>The gate lives on the environment, not in the YAML; to hold it you also need Pipeline permissions, a Required template and a branch policy (section "The approval gate")</td></tr>
<tr><td>Zero-downtime release</td><td>CodeDeploy blue/green; Beanstalk URL swap</td><td>Slot swap (App Service) or rolling update (AKS)</td><td>A slot lives in the same App Service plan as production</td></tr>
<tr><td>Rollback</td><td>CodeDeploy supports automatic rollback when a deployment fails or a monitoring threshold you set is met; configured on the deployment group (AWS CodeDeploy page, read 10/12/2026)</td><td>You write it: swap again, or <code>kubectl rollout undo</code></td><td>In this lesson's pipeline, rollback is a job you write yourself</td></tr>
</tbody></table>

<h3>The map: from work item to production</h3>
<p>This is the path of <strong>one change</strong>. Each box proves something different, and a box runs only when the one before it has finished proving.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Boards</span><span class="lz-t">Work item</span><span class="lz-d">A numbered piece of work; the PR links to it (lessons 8.2–8.3).</span></div>
<div class="lz-step"><span class="lz-k">2 · Repos</span><span class="lz-t">PR + build validation</span><span class="lz-d">A branch enters main only when build/test is green.</span></div>
<div class="lz-step"><span class="lz-k">3 · Build</span><span class="lz-t">Test, scan, package</span><span class="lz-d">Make ONE package with the SHA written into <code>version.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">4 · Staging</span><span class="lz-t">Slot + smoke test</span><span class="lz-d">Run that exact package; wrong version or a 404 route stops here.</span></div>
<div class="lz-step"><span class="lz-k">5 · Approval</span><span class="lz-t">A human presses</span><span class="lz-d">The production environment's gate.</span></div>
<div class="lz-step"><span class="lz-k">6 · Production</span><span class="lz-t">Swap + smoke</span><span class="lz-d">Swap the sign, then check at the address customers use.</span></div>
<div class="lz-step"><span class="lz-k">7 · Back</span><span class="lz-t">Swap again</span><span class="lz-d">Runs only when the swap finished but the smoke test is red.</span></div>
</div>

<h3>Three rules for assembling the line</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Build once</span><span class="lz-v">The package made in the Build stage is the only one that travels on; staging and production do NOT rebuild. If you rebuild, what you tested is not what you ship.</span></div>
<div class="lz-layer"><span class="lz-k">Each stage proves one thing</span><span class="lz-v">Build proves "the code is right"; staging proves "it runs on Azure"; approval proves "a human agrees"; the production smoke test proves "customers can use it".</span></div>
<div class="lz-layer"><span class="lz-k">Know which version runs</span><span class="lz-v">The app reports its SHA at <code>/version</code>; the smoke test compares it with the run's SHA. This is the guard against "old image, half-built" and against pushing the wrong version.</span></div>
</div>
<p>Rules 1 and 3 connect straight to cuongthai.com: your script fixes the SHA at the start so it never pushes a stray <code>HEAD</code> (the 23/09/2026 incident), and your smoke test blocks 404s because on 02/07/2026 production ran a half-built version without the <code>/api/v1/gifs</code> route. The Azure pipeline does the same thing, but for <em>every run and every person</em>.</p>

<h3>The full pipeline, read block by block</h3>
<p>This is LabFlow's <code>azure-pipelines.yml</code>. Read it in three stages; the bullets below point at what is <strong>different</strong> from what chapter 9 already taught.</p>
<pre><code class="language-yaml"># LabFlow trên Azure: build một lần -&gt; staging (slot) -&gt; smoke -&gt; duyệt -&gt; swap -&gt; smoke -&gt; quay lui nếu hỏng.
# Repo Azure Repos Git: kiểm tra PR dùng branch policy "Build validation" (không dùng khoá pr: trong YAML).
name: $(Date:yyyyMMdd).$(Rev:r)

# Chỉ main tự chạy pipeline này. Nhánh khác chỉ chạy khi chạy tay hoặc khi branch policy "Build validation" gọi (Azure Repos không dùng khoá pr:).
trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-latest

parameters:
  - name: forceProdFail
    displayName: Cố ý làm smoke test production đỏ (để diễn tập quay lui)
    type: boolean
    default: false

variables:
  - name: webAppName
    value: app-labflow-lab-HAUTO # thay HAUTO bằng hậu tố thật trong tên web app của bạn
  - name: stagingConnection
    value: sc-labflow-staging
  - name: prodConnection
    value: sc-labflow-prod
  - name: resourceGroup
    value: rg-labflow-lab
  - &#36;{{ if eq(parameters.forceProdFail, true) }}:
      - name: prodExpectedSha
        value: deadbeef
  - &#36;{{ if eq(parameters.forceProdFail, false) }}:
      - name: prodExpectedSha
        value: $(Build.SourceVersion)

stages:
  - stage: Build
    displayName: Build, test, quét
    jobs:
      - job: build
        steps:
          - checkout: self
            fetchDepth: 0 # mặc định pipeline mới chỉ lấy 1 commit; gitleaks cần đủ lịch sử mới "quét cả lịch sử"
          - task: NodeTool@0
            inputs:
              versionSpec: 22.x # khớp phiên bản Node của web app (vd NODE|22-lts)
          - script: npm ci
            displayName: Cài phụ thuộc (đúng theo lockfile)
          - script: npm test
            displayName: Chạy test
          - script: npm audit --audit-level=high --omit=dev
            displayName: Quét phụ thuộc có lỗ hổng
          - script: |
              set -euo pipefail
              curl -sSfL -o gitleaks.tgz https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz
              [[ "$GITLEAKS_SHA256" =~ ^[0-9a-f]{64}$ ]] || { echo "Biến GITLEAKS_SHA256 chưa tạo hoặc không phải 64 ký tự hex"; exit 1; }
              echo "$GITLEAKS_SHA256  gitleaks.tgz" | sha256sum -c -
              tar -xzf gitleaks.tgz gitleaks
              ./gitleaks git --redact --exit-code 1
            env:
              GITLEAKS_SHA256: $(GITLEAKS_SHA256) # đưa biến pipeline vào môi trường bash; đừng viết $(...) trong thân script
            displayName: Quét bí mật lọt vào lịch sử git (kiểm sha256 trước khi chạy)
          - script: |
              set -euo pipefail
              npm ci --omit=dev # chỉ phụ thuộc chạy thật; node_modules này đi vào gói, App Service không build lại
              mkdir -p $(Build.ArtifactStagingDirectory)/drop
              printf '{"sha":"%s","build":"%s"}' "$(Build.SourceVersion)" "$(Build.BuildNumber)" &gt; version.json
              zip -qr $(Build.ArtifactStagingDirectory)/drop/labflow.zip . -x '.git/*' gitleaks gitleaks.tgz
              cp scripts/smoke.sh $(Build.ArtifactStagingDirectory)/drop/smoke.sh
            displayName: Đóng gói MỘT lần (kèm version.json và smoke.sh)
          - publish: $(Build.ArtifactStagingDirectory)/drop
            artifact: drop

  - stage: DeployStaging
    displayName: Deploy staging + smoke
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: deploy_staging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  displayName: Đưa gói vào slot staging
                  inputs:
                    azureSubscription: $(stagingConnection)
                    appType: webAppLinux
                    appName: $(webAppName)
                    deployToSlotOrASE: true
                    resourceGroupName: $(resourceGroup)
                    slotName: staging
                    package: $(Pipeline.Workspace)/drop/labflow.zip
                - task: AzureCLI@2
                  displayName: Lấy hostname thật của slot staging
                  inputs:
                    azureSubscription: $(stagingConnection)
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      set -euo pipefail
                      host="$(az webapp show -g "$(resourceGroup)" -n "$(webAppName)" --slot staging --query defaultHostName -o tsv)"
                      test -n "$host"
                      echo "##vso[task.setvariable variable=stagingHost]$host"
                - script: |
                    chmod +x $(Pipeline.Workspace)/drop/smoke.sh
                    $(Pipeline.Workspace)/drop/smoke.sh https://$(stagingHost) $(Build.SourceVersion) 12 10
                  displayName: Smoke test slot staging

  - stage: DeployProd
    displayName: Duyệt, swap, smoke, quay lui
    dependsOn: DeployStaging
    jobs:
      - deployment: swap
        environment: labflow-production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureAppServiceManage@0
                  displayName: Swap staging sang production
                  inputs:
                    azureSubscription: $(prodConnection)
                    Action: Swap Slots
                    WebAppName: $(webAppName)
                    ResourceGroupName: $(resourceGroup)
                    SourceSlot: staging
                    SwapWithProduction: true
      - job: verify
        dependsOn: swap
        steps:
          - checkout: none
          - download: current
            artifact: drop
          - task: AzureCLI@2
            displayName: Lấy hostname thật của production
            inputs:
              azureSubscription: $(prodConnection)
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                host="$(az webapp show -g "$(resourceGroup)" -n "$(webAppName)" --query defaultHostName -o tsv)"
                test -n "$host"
                echo "##vso[task.setvariable variable=prodHost]$host"
          - script: |
              chmod +x $(Pipeline.Workspace)/drop/smoke.sh
              $(Pipeline.Workspace)/drop/smoke.sh https://$(prodHost) $(prodExpectedSha) 12 10
            displayName: Smoke test production
      - job: rollback
        dependsOn:
          - swap
          - verify
        condition: and(eq(dependencies.swap.result, 'Succeeded'), eq(dependencies.verify.result, 'Failed'))
        steps:
          - task: AzureAppServiceManage@0
            displayName: Quay lui = swap lần nữa
            inputs:
              azureSubscription: $(prodConnection)
              Action: Swap Slots
              WebAppName: $(webAppName)
              ResourceGroupName: $(resourceGroup)
              SourceSlot: staging
              SwapWithProduction: true</code></pre>
<ul>
<li><strong>No <code>pr:</code> key</strong>: according to Microsoft's YAML schema page (read 10/12/2026), YAML PR triggers are supported only for GitHub and Bitbucket Cloud; with Azure Repos Git you set a <em>branch policy → Build validation</em> so a PR must build green before entering main (lesson 8.2).</li>
<li><strong><code>name: $(Date:yyyyMMdd).$(Rev:r)</code></strong>: the run number looks like <code>20261210.3</code>. It appears in <code>version.json</code> so you can trace a running version back to the exact pipeline run.</li>
<li><strong><code>trigger: main</code> and the <code>condition</code> on the DeployStaging stage</strong>: the YAML has a <code>trigger</code> for <code>main</code> only and no <code>pr:</code>, so <strong>a feature branch does not start this pipeline by itself</strong>. It runs only when you press <em>Run pipeline</em> and pick it, or when a <em>Build validation</em> branch policy calls it. Once it runs, the <code>condition</code> ensures only <code>main</code> gets through the deploy stage: other branches only build and test and never touch Azure. To make a branch run on every push, add it to <code>trigger.branches.include</code> (the deploy stage is still blocked by the condition).</li>
<li><strong>Two different service connections</strong> (<code>sc-labflow-staging</code>, <code>sc-labflow-prod</code>): so each environment can have its own permissions and gates. Separate names are not yet separate permissions: in this lab both have Contributor on <code>rg-labflow-lab</code>, so the staging connection can still touch production (the slot lives inside that same web app); to really block it, production needs its own resource group where the staging connection has no role. Creating them without secrets was taught in 9.4.</li>
<li><strong>Three jobs in DeployProd</strong>: <code>swap</code> (bound to the environment, has the approval gate), <code>verify</code> (production smoke test), <code>rollback</code> (runs only when <code>swap</code> succeeded but <code>verify</code> failed).</li>
<li><strong>The <code>forceProdFail</code> parameter</strong>: a switch to <em>rehearse</em> rollback in the lab without breaking the real app.</li>
<li><strong><code>checkout: self</code> with <code>fetchDepth: 0</code></strong>: a new pipeline checks out shallowly by default (one commit). Left like that, <code>gitleaks git</code> sees exactly one commit and the claim "scans the whole history" becomes a lie; the Build stage section has real output showing it.</li>
<li><strong>Packaging with <code>node_modules</code></strong>: after tests pass, <code>npm ci --omit=dev</code> reinstalls only runtime dependencies, then <code>zip</code> puts <code>node_modules</code> into the package. Reason: <code>AzureWebApp@1</code> only uploads the zip. If the package lacks dependencies, Linux App Service has to install them itself (by enabling <code>SCM_DO_BUILD_DURING_DEPLOYMENT</code>), which is a server-side rebuild and breaks the "build once" rule: what runs on Azure is no longer what you tested. Two notes: the Node version on the agent (<code>22.x</code>) must match the web app's runtime, and do not enable <code>SCM_DO_BUILD_DURING_DEPLOYMENT</code>. Dependencies with precompiled native code need the same OS and CPU architecture; the <code>ubuntu-latest</code> agent and Linux App Service are both Linux x64, so they match, otherwise move to containers (the AKS variant below). The <code>gitleaks</code> and <code>gitleaks.tgz</code> files are excluded from the package.</li>
<li><strong>Hostnames come from Azure, not from string concatenation</strong>: newly created App Service apps usually have "unique default hostname" enabled (shape <code>app-xxxx.region-01.azurewebsites.net</code>), so a hand-built <code>https://&lt;app-name&gt;-staging.azurewebsites.net</code> may not exist. The pipeline asks Azure with <code>az webapp show … --query defaultHostName</code> (the <code>AzureCLI@2</code> task), stores it in the variables <code>stagingHost</code> / <code>prodHost</code> with a <code>##vso[task.setvariable …]</code> command, and the smoke test uses those variables.</li>
<li><strong>The gitleaks step receives the hash through <code>env:</code></strong>: see the macro trap in the Build stage section.</li>
</ul>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization, Azure account, or agent):</strong> the file above has not been run by Azure Pipelines. The lesson checked the two things that can be checked here: js-yaml reads it (syntax and indentation are valid) and the simulator below. On your machine, when you paste it into a pipeline, Azure DevOps's YAML editor will report syntax or variable-name errors if any. <strong>Done when</strong> the pipeline shows three stages <code>Build → DeployStaging → DeployProd</code>.</p></div>
<div class="out">azure-pipelines.yml: khoá cấp cao = name, trigger, pool, parameters, variables, stages
  stage Build: build
  stage DeployStaging: deploy_staging (deployment)
  stage DeployProd: swap (deployment), verify, rollback</div>

<h3>The Build stage: test and scan before spending a cent</h3>
<p>Scanning in the Build stage is the cheapest place to stop a defect, because nothing has touched Azure yet. This pipeline has three layers: <code>npm test</code> (the code is right), <code>npm audit --audit-level=high --omit=dev</code> (dependencies with high-severity or worse vulnerabilities; it needs the network so the lesson does not run it) and <strong>gitleaks</strong> (secrets that slipped into git history). Deeper scanning (SAST, container image scanning) belongs to the <a href="/courses/devsecops">devsecops</a> course (in progress; you will learn it properly there).</p>
<p>A real demo: gitleaks 8.30.1 on a temporary git repo. The "fake key" is <strong>assembled at run time</strong>, so this lesson contains no token. Notice: the key was <em>removed from the file in a later commit</em>, yet gitleaks still catches it because it scans the whole history.</p>
<pre><code class="language-javascript">// CHẠY THẬT: gitleaks 8.30.1 trên một kho git tạm trong tmp/. Chuỗi "khoá giả" được GHÉP LÚC CHẠY (không nằm sẵn trong tệp bài).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.join(here, '../../tmp/gl-azd-12-2');
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(repo, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=Demo', '-c', 'user.email=demo@example.invalid', ...a], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
git('init', '-q');
fs.writeFileSync(path.join(repo, 'deploy.sh'), '#!/usr/bin/env bash&#92;necho deploy&#92;n');
git('add', '.'); git('commit', '-q', '-m', 'ban dau');
console.log('$ gitleaks git --redact   # kho sạch');
let r = spawnSync('gitleaks', ['git', '--redact', '--no-banner', repo], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
console.log((r.stdout + r.stderr).trim() || '(không in gì)', '| mã thoát', r.status);
// ghép chuỗi giả có định dạng khoá truy cập AWS (tiền tố + 16 ký tự) ngay lúc chạy
import crypto from 'node:crypto';
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const fake = ['AK', 'IA'].join('') + Array.from(crypto.randomBytes(16), (b) =&gt; alphabet[b % 32]).join('');
fs.writeFileSync(path.join(repo, 'deploy.sh'), &#96;#!/usr/bin/env bash&#92;nexport AWS_ACCESS_KEY_ID=&#36;{fake}&#92;necho deploy&#92;n&#96;);
git('add', '.'); git('commit', '-q', '-m', 'them bien moi truong');
fs.writeFileSync(path.join(repo, 'deploy.sh'), '#!/usr/bin/env bash&#92;necho deploy&#92;n');
git('add', '.'); git('commit', '-q', '-m', 'xoa khoi tep (nhung lich su van con)');
console.log('&#92;n$ gitleaks git --redact   # khoá đã bị xoá khỏi tệp ở commit sau');
r = spawnSync('gitleaks', ['git', '-v', '--redact', '--no-banner', '--exit-code', '1', repo], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
const out = (r.stdout + r.stderr).replace(/&#92;x1b&#92;[[0-9;]*m/g, '').replace(/^(Date|Author|Email|Fingerprint):.*&#92;n/gm, '').trim();
console.log(out, '| mã thoát', r.status);
// checkout nông (fetchDepth: 1) như mặc định của pipeline mới: chỉ còn commit cuối, khoá nằm ở commit giữa nên biến mất
const shallow = path.join(here, '../../tmp/gl-azd-12-2-shallow');
fs.rmSync(shallow, { recursive: true, force: true });
execFileSync('git', ['clone', '-q', '--depth', '1', 'file://' + repo, shallow]);
console.log('&#92;n$ git clone --depth 1 ... &amp;&amp; gitleaks git --redact   # checkout nông, giống fetchDepth: 1');
r = spawnSync('gitleaks', ['git', '--redact', '--no-banner', '--exit-code', '1', shallow], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
console.log((r.stdout + r.stderr).trim() || '(không in gì)', '| mã thoát', r.status);
console.log('&#92;n$ gitleaks dir azure-pipelines.yml   # chính pipeline của bài');
r = spawnSync('gitleaks', ['dir', '--redact', '--no-banner', path.join(here, 'azure-pipelines.yml')], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
console.log((r.stdout + r.stderr).trim() || '(không in gì)', '| mã thoát', r.status);</code></pre>
<div class="out">$ gitleaks git --redact   # kho sạch
5:43PM INF 1 commits scanned.
5:43PM INF scanned ~32 bytes (32 bytes) in 31.9ms
5:43PM INF no leaks found | mã thoát 0

$ gitleaks git --redact   # khoá đã bị xoá khỏi tệp ở commit sau
Finding:     ...t AWS_ACCESS_KEY_ID=REDACTED
Secret:      REDACTED
RuleID:      aws-access-token
Entropy:     3.584184
File:        deploy.sh
Line:        2
Commit:      6eeaae0fa4003df6235901233136ff2d28b0f577

5:43PM INF 3 commits scanned.
5:43PM INF scanned ~78 bytes (78 bytes) in 32.3ms
5:43PM WRN leaks found: 1 | mã thoát 1

$ git clone --depth 1 ... &amp;&amp; gitleaks git --redact   # checkout nông, giống fetchDepth: 1
5:43PM INF Unknown SCM platform. Use --platform to include links in findings. host=
5:43PM INF 1 commits scanned.
5:43PM INF scanned ~32 bytes (32 bytes) in 31.8ms
5:43PM INF no leaks found | mã thoát 0

$ gitleaks dir azure-pipelines.yml   # chính pipeline của bài
5:43PM INF scanned ~7171 bytes (7.17 KB) in 2.73ms
5:43PM INF no leaks found | mã thoát 0</div>
<p>The third block of the output is what people rarely notice. <code>git clone --depth 1</code> (like the default <code>fetchDepth: 1</code> checkout of a new pipeline) keeps only the last commit, where the key was already removed. Result: <code>1 commits scanned</code>, <code>no leaks found</code>, exit code 0 — a <strong>"false green"</strong> on the very repo that was caught in the previous block. That is why the pipeline has <code>checkout: self</code> with <code>fetchDepth: 0</code> before the scan; in the real log, the commit count gitleaks reports must equal the whole history (3 in the demo), not 1.</p>
<p>Two takeaways. One: a secret that entered git history is <strong>already exposed</strong> even if you delete it in a later commit (the <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a> lesson covers this in detail); the right move is to rotate the key. Two: the last block shows that this lesson's own <code>azure-pipelines.yml</code> is clean, because every sensitive value goes through a service connection instead of being typed into YAML.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — downloading a scanning tool from the internet and running it at once.</strong> In 2021 Codecov disclosed that its Bash Uploader script had been modified to send CI environment variables (which hold secrets) elsewhere; customers had to rotate every CI secret (Codecov's official security-update page, updated 15/04/2021). That is why the gitleaks download step has a <code>sha256sum -c</code> line against a hash you pin in advance, and a specific pinned version (<code>v8.30.1</code>), not "latest". The real demo below shows that inserting just <em>one line</em> changes the hash and the check refuses.</p></div>
<div class="out">Tệp nguyên bản:
uploader.sh: OK  | mã thoát 0

Sau khi bị chèn thêm MỘT dòng:
uploader.sh: FAILED
shasum: WARNING: 1 computed checksum did NOT match  | mã thoát 1</div>
<div class="callout warn"><p><strong>The macro trap: <code>$(…)</code> inside bash.</strong> Azure Pipelines replaces <code>$(NAME)</code> with a value only when the variable <em>exists</em>. If you forget to create <code>GITLEAKS_SHA256</code>, the text <code>$(GITLEAKS_SHA256)</code> is left as it is, and bash reads it as a <em>command substitution</em> (it tries to run a command named <code>GITLEAKS_SHA256</code>): the error <code>GITLEAKS_SHA256: command not found</code>, very hard for a newcomer to read because it never says "variable not created". This lesson's approach: map the variable into the environment with <code>env: GITLEAKS_SHA256: $(GITLEAKS_SHA256)</code>, then use only <code>"$GITLEAKS_SHA256"</code> in the script, plus a line checking "exactly 64 hex characters"; if the variable was never created, the step stops with a readable message. When the lab shows a strange error at this step, suspect the missing variable first.</p></div>

<h3>The smoke test: write it and run it for real</h3>
<p>A <strong>smoke test</strong> (switch it on and see whether smoke comes out) is a few quick calls to the version you just deployed to learn "is it alive and is it the right version". It does not replace full tests; it answers the cheapest question before you invite customers in. The script below does three things: (1) waits for <code>/healthz</code> to reach 200, with retries because a Node app needs a few seconds to start; (2) <code>/version</code> must report <strong>the run's exact SHA</strong>; (3) core routes must return 200, because a 404 means the route was never mounted.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Smoke test sau deploy: dùng được ở staging lẫn production.
# Cách dùng: ./smoke.sh &lt;BASE_URL&gt; &lt;SHA_MONG_ĐỢI&gt; [SỐ_LẦN_THỬ] [GIÂY_NGHỈ]
# Thoát 0 = đạt; thoát 1 = KHÔNG đạt (pipeline đỏ, dừng hoặc quay lui).
set -euo pipefail

base="&#36;{1:?thiếu BASE_URL}"
want_sha="&#36;{2:?thiếu SHA mong đợi}"
tries="&#36;{3:-6}"
pause="&#36;{4:-1}"

code=""
body=""
fetch() { # gán code (000 = không kết nối được) và body cho đường dẫn $1
  local out
  out="$(curl -s --max-time 5 -w '&#92;n%{http_code}' "$base$1" 2&gt;/dev/null || true)"
  code="&#36;{out##*$'&#92;n'}"
  body="&#36;{out%$'&#92;n'*}"
  [[ -n "$code" ]] || code="000"
}

# 1) Chờ sống: /healthz phải trả 200 trong vài lần thử (app Node cần vài giây khởi động).
ok=0
for ((i = 1; i &lt;= tries; i++)); do
  fetch /healthz
  echo "thử $i/$tries: /healthz -&gt; $code"
  if [[ "$code" == "200" ]]; then ok=1; break; fi
  sleep "$pause"
done
if [[ "$ok" -ne 1 ]]; then echo "KHÔNG ĐẠT: /healthz không lên 200"; exit 1; fi

# 2) Đúng bản: /version phải khai đúng SHA vừa deploy (bắt "ảnh cũ / dựng dở").
fetch /version
got_sha="$(printf '%s' "$body" | sed -n 's/.*"sha":"&#92;([^"]*&#92;)".*/&#92;1/p')"
echo "/version -&gt; $code, sha=$got_sha (mong đợi $want_sha)"
if [[ "$code" != "200" || "$got_sha" != "$want_sha" ]]; then echo "KHÔNG ĐẠT: sai bản"; exit 1; fi

# 3) Các route cốt lõi: 404 nghĩa là route chưa được gắn.
for path in /api/v1/rooms /api/v1/gifs; do
  fetch "$path"
  echo "$path -&gt; $code"
  if [[ "$code" != "200" ]]; then echo "KHÔNG ĐẠT: $path trả $code"; exit 1; fi
done

echo "ĐẠT: smoke test xanh"</code></pre>
<p>To try it on your machine without Azure, the lesson includes a Node server that pretends to be LabFlow with five "personalities": correct version, slow start, old image, missing route, broken engine.</p>
<pre><code class="language-javascript">// Server giả làm LabFlow cho demo smoke test (127.0.0.1, cổng trong dải 20450–20499, tự đóng sau hẹn giờ).
// Cách chạy: node app/server.mjs &lt;cổng&gt; &lt;chế-độ&gt; &lt;sha&gt; [giây-sống]
//   chế-độ: ok | slow-start | wrong-version | broken | missing-route
import http from 'node:http';

const port = Number(process.argv[2] ?? 20450);
const mode = process.argv[3] ?? 'ok';
const sha = process.argv[4] ?? 'abc1234';
const lifeSec = Number(process.argv[5] ?? 15);
const bornAt = Date.now();

const server = http.createServer((req, res) =&gt; {
  const send = (code, body) =&gt; {
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  const warm = mode !== 'slow-start' || Date.now() - bornAt &gt; 2500; // slow-start: 2,5 giây đầu trả 503
  if (!warm) return send(503, { status: 'starting' });
  if (mode === 'broken') return send(502, { error: 'engine mismatch' });
  if (req.url === '/healthz') return send(200, { status: 'ok' });
  if (req.url === '/version') return send(200, { sha: mode === 'wrong-version' ? 'old0000' : sha });
  if (req.url === '/api/v1/rooms') return send(200, { rooms: [{ id: 1, name: 'Lab A1' }] });
  if (req.url === '/api/v1/gifs') return mode === 'missing-route' ? send(404, { error: 'not found' }) : send(200, { gifs: [] });
  return send(404, { error: 'not found' });
});

server.listen(port, '127.0.0.1');
setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), lifeSec * 1000).unref?.();
setTimeout(() =&gt; process.exit(0), lifeSec * 1000 + 1000);</code></pre>
<p>Here is the result of a <strong>real run</strong> on the authoring machine (measured on the authoring machine, macOS arm64, Node 26.8.1, a single run — your timings will differ but the exit codes match). All five cases run the same script:</p>
<div class="out">=== Bản đúng, khởi động ngay [chế độ ok, cổng 20450]
thử 1/5: /healthz -&gt; 200
/version -&gt; 200, sha=a1b2c3d (mong đợi a1b2c3d)
/api/v1/rooms -&gt; 200
/api/v1/gifs -&gt; 200
ĐẠT: smoke test xanh
mã thoát: 0
=== Bản đúng nhưng khởi động chậm (2,5 giây đầu trả 503) [chế độ slow-start, cổng 20451]
thử 1/5: /healthz -&gt; 503
thử 2/5: /healthz -&gt; 503
thử 3/5: /healthz -&gt; 503
thử 4/5: /healthz -&gt; 200
/version -&gt; 200, sha=a1b2c3d (mong đợi a1b2c3d)
/api/v1/rooms -&gt; 200
/api/v1/gifs -&gt; 200
ĐẠT: smoke test xanh
mã thoát: 0</div>
<p>The "slow start" case shows why retries matter: the first three attempts get 503, the fourth reaches 200, and the smoke test is still green. Without retries the pipeline goes red for nothing; with infinite retries it hangs. The <code>12 10</code> in the pipeline (12 tries, 10 seconds apart) is this lesson's choice; tune it to your app's real start-up time.</p>
<div class="out">=== Ảnh cũ: /version khai sai SHA [chế độ wrong-version, cổng 20452]
thử 1/5: /healthz -&gt; 200
/version -&gt; 200, sha=old0000 (mong đợi a1b2c3d)
KHÔNG ĐẠT: sai bản
mã thoát: 1
=== Dựng dở: route /api/v1/gifs trả 404 [chế độ missing-route, cổng 20453]
thử 1/5: /healthz -&gt; 200
/version -&gt; 200, sha=a1b2c3d (mong đợi a1b2c3d)
/api/v1/rooms -&gt; 200
/api/v1/gifs -&gt; 404
KHÔNG ĐẠT: /api/v1/gifs trả 404
mã thoát: 1
=== Engine lỗi: mọi route trả 502 [chế độ broken, cổng 20454]
thử 1/5: /healthz -&gt; 502
thử 2/5: /healthz -&gt; 502
thử 3/5: /healthz -&gt; 502
thử 4/5: /healthz -&gt; 502
thử 5/5: /healthz -&gt; 502
KHÔNG ĐẠT: /healthz không lên 200
mã thoát: 1</div>
<p>The three red cases match three real kinds of failure. <strong>Old image</strong> (<code>/version</code> reports the wrong SHA): healthz is green while the running version is not the one you just deployed. <strong>Missing route</strong> (404): exactly the 02/07/2026 incident on cuongthai.com. <strong>Broken engine</strong> (502): the shape of the 18/08/2026 incident, where "build green" did not mean the image could run. If you only check <code>/healthz</code>, depending on how the app is written you may miss the second and third.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps agent):</strong> running <code>smoke.sh</code> on an <code>ubuntu-latest</code> agent against a real <code>*.azurewebsites.net</code> address. On your machine, the log of the "Smoke test slot staging" step should show <code>/healthz -&gt; 200</code>, <code>/version -&gt; 200, sha=…</code> matching the commit, and a final <code>ĐẠT</code> line (the script prints Vietnamese messages; "ĐẠT" means passed). <strong>Done when</strong> the step is green; if the app restricts access by IP the agent cannot reach it, and you must open it to the agent or use a self-hosted agent inside the network (lesson 9.3).</p></div>
<div class="callout ok"><p>The bash script was checked with <strong>shellcheck 0.11.0</strong>: no warnings. On Windows run it with WSL or Git Bash; the <code>ubuntu-latest</code> agent already has bash and curl.</p></div>

<h3>Real run 2: which forks does the pipeline take?</h3>
<p>The hardest thing to see when reading YAML is <strong>which stage runs and which is skipped</strong> when something goes wrong. I wrote a small simulator: js-yaml reads this lesson's own <code>azure-pipelines.yml</code>, then applies the rules from Microsoft's "Specify conditions" page (with no <code>condition</code>, a stage or job runs when every dependency succeeded; <code>failed()</code> means some dependency failed; <code>dependencies.&lt;job&gt;.result</code> works at job level).</p>
<div class="callout warn"><p><strong>This is a SIMULATION, not real Azure Pipelines.</strong> It keeps the condition rules above; it <strong>ignores</strong> agents, the environment's approval gate, the <code>SucceededWithIssues</code>/<code>Canceled</code> states and step-level conditions. Use it to understand the logic, then check it against your own real run (step 8 of the lab).</p></div>
<div class="out">Stage trong tệp: Build -&gt; DeployStaging -&gt; DeployProd
--- 1. Hợp nhất vào main, mọi thứ xanh
  Build          Succeeded  build=Succeeded
  DeployStaging  Succeeded  deploy_staging=Succeeded
  DeployProd     Succeeded  swap=Succeeded  verify=Succeeded  rollback=Skipped
--- 2. Nhánh tính năng chạy tay hoặc qua Build validation (không phải main)
  Build          Succeeded  build=Succeeded
  DeployStaging  Skipped    deploy_staging=Skipped
  DeployProd     Skipped    swap=Skipped  verify=Skipped  rollback=Skipped
--- 3. npm test đỏ ở stage Build
  Build          Failed     build=Failed
  DeployStaging  Skipped    deploy_staging=Skipped
  DeployProd     Skipped    swap=Skipped  verify=Skipped  rollback=Skipped
--- 4. Smoke test staging đỏ
  Build          Succeeded  build=Succeeded
  DeployStaging  Failed     deploy_staging=Failed
  DeployProd     Skipped    swap=Skipped  verify=Skipped  rollback=Skipped
--- 5. Swap xong, smoke production đỏ =&gt; quay lui
  Build          Succeeded  build=Succeeded
  DeployStaging  Succeeded  deploy_staging=Succeeded
  DeployProd     Failed     swap=Succeeded  verify=Failed  rollback=Succeeded
--- 6. Swap lỗi, chưa đổi gì =&gt; KHÔNG quay lui
  Build          Succeeded  build=Succeeded
  DeployStaging  Succeeded  deploy_staging=Succeeded
  DeployProd     Failed     swap=Failed  verify=Skipped  rollback=Skipped</div>
<p>Read the last two cases closely. Case 5 (swap done, production smoke red): <code>rollback=Succeeded</code> and the stage is <code>Failed</code> — the run stays red so people know something happened, even though production was restored. Case 6 (<strong>the swap itself failed</strong>): <code>rollback=Skipped</code> because the condition requires <code>swap</code> to be <em>Succeeded</em>. If the swap never happened and you still "swap again", you put the <em>old</em> version in place of keeping things as they were — a self-inflicted wound. The exact condition here is the whole lesson.</p>
<p>Read case 2 correctly. With this lesson's YAML (only <code>trigger: main</code>, no <code>pr:</code>), a feature branch <strong>does not start</strong> this pipeline by itself. Case 2 describes a <em>manual</em> run, or a run called by Build validation, on that branch: Build runs and both deploy stages are skipped thanks to the <code>condition</code>.</p>

<h3>The approval gate and a pipeline rule checker</h3>
<p>The approval gate lives on the <code>labflow-production</code> environment (approvers, allowed branches, working hours…) — taught in 9.5. That configuration is <strong>not in the YAML</strong>: Microsoft's documentation says people who edit the YAML file cannot change the checks that run before a stage starts. But do not read this as "the YAML author cannot get around it". Someone editing the YAML can still <strong>point the job at another environment that has no approval</strong>, or <strong>at another service connection</strong>. The gate is only strong together with three layers:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pipeline permissions (on the environment and the connection)</span><span class="lz-v">Only pipelines explicitly granted access can use that resource; YAML pointing at an environment or connection not granted to this pipeline is blocked. Do not turn on "Open access" for all pipelines.</span></div>
<div class="lz-layer"><span class="lz-k">Required template (a check on the environment/connection)</span><span class="lz-v">Forces the pipeline to <code>extends</code> a standard template from a separate repo; a run that does not extend it fails. The mandatory steps (scan, smoke) live inside the template.</span></div>
<div class="lz-layer"><span class="lz-k">Branch policy for the YAML file and for main</span><span class="lz-v">Changing the YAML must go through a PR with a second reviewer and Build validation; nobody pushes directly to remove the layers above.</span></div>
</div>
<p>How to remember it: the environment/connection is the <em>gate</em>; Pipeline permissions is <em>the list of who may reach the gate</em>; the Required template makes everyone <em>take the right path</em>; branch policy makes any change to <em>the path</em> be seen by a second person.</p>
<p>And the configuration steps in the UI (menu names may differ slightly between UI versions):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open the environment</span><span class="lz-d">Pipelines → Environments → <code>labflow-production</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add Approvals</span><span class="lz-d">Approvals and checks → Approvals: choose an approver group and set a <strong>Timeout</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add other checks</span><span class="lz-d">Branch control (only <code>refs/heads/main</code>) and Required template.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Limit pipelines</span><span class="lz-d">Security → Pipeline permissions: only the LabFlow pipeline; do the same on the production service connection.</span></div>
</div>
<p>Two things about the wait for approval. <strong>One</strong>, a <code>swap</code> job that is waiting does not hold an agent: the approvals documentation (updated 03/12/2026) describes the pipeline "pausing before each stage and waiting for all checks to complete", so no agent has been assigned yet. The page does not talk about parallel jobs directly, so treat this as inference and check it in your own organization (while waiting, look at Organization settings → Parallel jobs). <strong>Two</strong>, you must set a <strong>Timeout</strong> on the approval: the documentation says that if nobody approves within it, the stage is marked <em>skipped</em>; the page gives no default value, so set one explicitly (for example one or two working days) so an abandoned run does not hang forever.</p>
<div class="callout warn"><p><strong>Not verified in this lesson:</strong> the authoring machine has no Azure DevOps organization, so the lesson has <strong>no</strong> screenshot of the Approval screen and no real log of the "Smoke test slot staging" step or of the approval wait. What is real is the <code>smoke.sh</code> output run on the authoring machine above (same script, same <code>/healthz -&gt; …</code> and <code>ĐẠT</code> lines) and the diagrams. <strong>Done when</strong> on your machine: the Approval screen shows the approver group and the Timeout you set, and the smoke step's log has the lines described in the smoke test section.</p></div>
<p>A habit worth having before you press approve: open the staging slot's URL, read the smoke result, and look at the work item. An approver who is blind makes the gate a ritual.</p>
<p>So that pipelines do not drift toward the wrong shape over time, many teams add a rule checker that runs on the PR. Here is this lesson's small version, written in Node, reading YAML with js-yaml and applying seven self-set rules. Run it on the good file and on a deliberately bad one:</p>
<div class="callout warn"><p><strong>A SIMULATION of a self-written checker, not an Azure DevOps tool.</strong> It checks only YAML syntax and the seven rules below; it does <strong>not</strong> check that tasks exist, that variables are defined, or what permissions a service connection has. Rule R2 compares the connections' <em>variable names</em> and does not resolve variables to values.</p></div>
<div class="out">## azure-pipelines.yml
ĐẠT   R1 job đưa gói lên web app là deployment job có environment
ĐẠT   R2 staging và production không chung service connection
ĐẠT   R3 task ghim @N và không có :latest
ĐẠT   R4 không có bí mật gõ thẳng vào YAML
ĐẠT   R5 stage deploy không dựng lại gói
ĐẠT   R6 có smoke test ở staging và production
ĐẠT   R7 stage production có đường quay lui
Kết quả: 7/7 quy tắc đạt
## xau/azure-pipelines-xau.yml
LỖI   R1 job đưa gói lên web app là deployment job có environment  &lt;- DeployStaging/staging
LỖI   R2 staging và production không chung service connection  &lt;- sc-labflow-all
LỖI   R3 task ghim @N và không có :latest  &lt;- SomeVendorTask, có :latest
LỖI   R4 không có bí mật gõ thẳng vào YAML  &lt;- clientSecret
LỖI   R5 stage deploy không dựng lại gói  &lt;- 1 bước build trong stage deploy
LỖI   R6 có smoke test ở staging và production  &lt;- staging, prod
LỖI   R7 stage production có đường quay lui  &lt;- không thấy
Kết quả: 0/7 quy tắc đạt</div>
<p>The bad file fails all seven rules: deploying with an ordinary job (no environment ⇒ no gate), one shared connection for staging and production, unpinned task versions, a <code>:latest</code> image, a <code>clientSecret</code> typed straight into YAML, rebuilding inside the deploy stage, no smoke test, no rollback. Each line is a real incident story somewhere.</p>

<h3>Rollback on App Service: swap again, and what swap cannot undo</h3>
<p>According to the App Service staging-slot page, swap <strong>exchanges</strong> the contents of two slots; after the swap the old version sits in the staging slot. So rolling back is one more swap — that is what the <code>rollback</code> job does, and it is fast because nothing is rebuilt or re-uploaded.</p>
<p>But swap cannot undo everything. Code and ordinary settings (app settings, connection strings) <strong>travel with the contents</strong> of the two slots; only settings marked as a <strong>slot setting</strong> stay in their slot (see just below). And the database does not live in a slot. If the new version has already <em>migrated</em> (changed table structure), rolling the code back may meet a database the old code does not understand. The simulation below shows two kinds of migration:</p>
<div class="callout warn"><p><strong>A SIMULATION, not real App Service.</strong> It keeps exactly one rule: swap exchanges the contents of two slots; part C also models "slot settings" (sticky settings). It <strong>ignores</strong> warm-up and traffic routing. Parts A/B assume the two slots share one database for simplicity; the schema part is a simple model of the "expand then contract" technique.</p></div>
<div class="out">
### A. migration chỉ thêm cột mới (tương thích hai chiều)
0. trước deploy                                production=v1  staging=null  schema=1
1. deploy v2 vào staging + migrate schema 2    production=v1  staging=v2  schema=2
2. swap: v2 lên production                     production=v2  staging=v1  schema=2
   smoke production: ĐỎ -&gt; quay lui
3. swap lần nữa: v1 trở lại production         production=v1  staging=v2  schema=2
   v1 + schema 2: v1 chạy được (migration chỉ THÊM cột/bảng)

### B. migration đổi tên cột (v1 không biết tên mới)
0. trước deploy                                production=v1  staging=null  schema=1
1. deploy v2 vào staging + migrate schema 2    production=v1  staging=v2  schema=2
2. swap: v2 lên production                     production=v2  staging=v1  schema=2
   smoke production: ĐỎ -&gt; quay lui
3. swap lần nữa: v1 trở lại production         production=v1  staging=v2  schema=2
   v1 + schema 2: v1 LỖI: cột nó cần đã bị đổi tên/xoá ở schema 2

### C1. chuỗi kết nối được đánh dấu slot setting (ở lại slot)
   trước swap:
   production = v1 + DB-prod   staging = v2 + DB-staging
   sau swap:
   production = v2 + DB-prod   staging = v1 + DB-staging
   =&gt; production vẫn trỏ DB production

### C2. chuỗi kết nối KHÔNG đánh dấu (đi theo nội dung)
   trước swap:
   production = v1 + DB-prod   staging = v2 + DB-staging
   sau swap:
   production = v2 + DB-staging   staging = v1 + DB-prod
   =&gt; production đang trỏ DB STAGING (cài đặt đi theo mã)</div>
<p>Kind A (only <strong>adding</strong> a column) rolls back fine. Kind B (<strong>renaming</strong> a column) breaks the old code right after the rollback. The remedy: split the migration across two releases (add the new column and write both, and only in a later release drop the old one) — you learned it in full in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">deploy-vps 5.2</a>, and why a "lying rollback" exists in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-2-lui-noi-doi">6.2</a>. On 03/07/2026 cuongthai.com saw its feed return 500 because the schema lagged behind the new image: the same family of failure.</p>
<h4>Slot settings (sticky) and warm-up during a swap</h4>
<p>According to the App Service staging-slot page (updated 25/11/2026): by default app settings and connection strings <em>travel with the contents</em> during a swap. To keep a value in its slot you mark it as a <strong>slot setting</strong> (the "Deployment slot setting" checkbox when editing the setting). Some things never move with a swap, for example custom domains, scale settings, managed identities and virtual network integration. The working rule: database connection strings and variables like <code>APP_ENV</code> must be slot settings, <strong>one value per slot</strong>. Then v2 code arriving in the production slot receives production's values. Part C of the simulation above shows both ways:</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — staging pointing at the production DB (or production at the staging DB).</strong> It can go wrong in two directions. (1) The staging slot was built by copying configuration from production, or someone typed the production connection string into staging: then <em>the staging smoke test is poking real data</em>, and any migration run when deploying to staging changes production's schema before anyone approved. (2) The staging connection string is <em>not</em> marked as a slot setting: after the swap it travels with the code into production, and production points at the staging DB (case C2); swapping again to roll back reverses it, so the symptom "data sometimes there, sometimes not" is confusing. Avoid it: one connection string per slot, each marked as a slot setting; and let smoke tests use only read routes (GET) like <code>smoke.sh</code>. The documentation page says nothing specific about staging sharing the production DB, so this is something you verify in your own configuration.</p></div>
<p><strong>Warm-up during a swap.</strong> A swap does not flip the sign instantly. According to the same page, App Service applies the target slot's slot settings to the source slot (which restarts its instances), waits for the restart to finish, then warms up: it runs <code>applicationInitialization</code> if you declared it, otherwise it sends an HTTP request to the application root; it waits for the warm-up to finish before switching routing. If any instance fails to restart, the swap is cancelled. Consequences: a swap takes time rather than being instant (there is an extra start with production's settings), a red <code>swap</code> job means production has not been touched, and a green staging does not prove production will be green because during the swap the app runs with different slot settings. That is why a production smoke test still follows the swap. The warm-up path can be tuned with app settings such as <code>WEBSITE_SWAP_WARMUP_PING_PATH</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing "we have rollback" means we are safe.</strong> Rolling back code does not roll back data. On 31/01/2017 GitLab.com deleted data by mistake on the primary database machine while handling a replication problem, permanently losing data changes in roughly 17:20–00:00 UTC; the usable snapshot was one an engineer had made by hand about six hours earlier, and several other backup mechanisms did not work as people assumed (GitLab's official postmortem). Lesson: a backup is only worth something once you have rehearsed restoring it. Treat "roll back code" and "restore data" in your pipeline as two jobs with two runbooks (lesson 12.3).</p></div>

<h3>The AKS variant: rollout, wait, and undo</h3>
<p>If the client asks for Kubernetes instead of App Service, there are no slots. Kubernetes uses a <strong>rolling update</strong>: it replaces old Pods with new ones a few at a time, and treats a new Pod as ready only after its <em>readiness probe</em> (a "ready to receive customers yet?" check) passes. The cluster, ingress and workload identity were taught in 5.2–5.3 and the <a href="/courses/kubernetes">kubernetes</a> course (in progress); here only the pipeline part.</p>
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
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: labflow-api
          image: acrlabflowlab.azurecr.io/labflow-api:0000000
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /healthz
              port: 3000
            periodSeconds: 5
            failureThreshold: 3</code></pre>
<p>Two lines matter: <code>maxUnavailable: 0</code> (never take an old Pod down before a new one is ready) and <code>maxSurge: 1</code> (allow one extra Pod while swapping). Together with a <code>readinessProbe</code> pointing at <code>/healthz</code>, a broken version <strong>gets stuck</strong> on the new Pod instead of spreading across all Pods. The pipeline part: set the image to the exact SHA, wait for the rollout, and if it fails run <code>undo</code> in the deployment job's <code>on: failure</code> hook (the hook is in the "deployment jobs" documentation, read 10/12/2026).</p>
<pre><code class="language-yaml"># Đoạn thay thế stage DeployStaging/DeployProd khi chạy trên AKS (xem bài 5.3 cho cụm, ingress, workload identity).
stages:
  - stage: DeployAks
    displayName: Rollout lên AKS, quay lui nếu hỏng
    jobs:
      - deployment: rollout
        environment: labflow-aks-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: Kubernetes@1
                  displayName: Đổi ảnh sang đúng commit vừa build
                  inputs:
                    connectionType: Azure Resource Manager
                    azureSubscriptionEndpoint: sc-labflow-staging
                    azureResourceGroup: rg-labflow-lab
                    kubernetesCluster: aks-labflow-lab
                    namespace: labflow
                    command: set
                    arguments: image deployment/labflow-api labflow-api=acrlabflowlab.azurecr.io/labflow-api:$(Build.SourceVersion)
                - task: Kubernetes@1
                  displayName: Chờ rollout xong (hết hạn thì lỗi)
                  inputs:
                    connectionType: Azure Resource Manager
                    azureSubscriptionEndpoint: sc-labflow-staging
                    azureResourceGroup: rg-labflow-lab
                    kubernetesCluster: aks-labflow-lab
                    namespace: labflow
                    command: rollout
                    arguments: status deployment/labflow-api --timeout=180s
            on:
              failure:
                steps:
                  - task: Kubernetes@1
                    displayName: Quay lui về bản trước
                    inputs:
                      connectionType: Azure Resource Manager
                      azureSubscriptionEndpoint: sc-labflow-staging
                      azureResourceGroup: rg-labflow-lab
                      kubernetesCluster: aks-labflow-lab
                      namespace: labflow
                      command: rollout
                      arguments: undo deployment/labflow-api</code></pre>
<div class="out">$ kubectl rollout undo --help (đầu)
Roll back to a previous rollout.

Examples:
  # Roll back to the previous deployment
  kubectl rollout undo deployment/abc
  
  # Roll back to daemonset revision 3
  kubectl rollout undo daemonset/abc --to-revision=3
  

$ kubectl rollout status --help (dòng --timeout)
    --timeout=0s:
	The length of time to wait before ending watch, zero means never. Any other values should contain a corresponding time unit (e.g. 1s, 2m, 3h).</div>
<p>The block above is the real output of the <code>kubectl</code> client on the authoring machine: <code>rollout undo</code> returns to the previous revision, and <code>rollout status --timeout</code> is what makes the pipeline step <strong>not wait forever</strong> (the default <code>0s</code> means wait indefinitely). When time runs out before it finishes the step fails and the <code>on: failure</code> hook runs.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no AKS cluster):</strong> <code>kubectl set image</code>, <code>rollout status</code> and <code>rollout undo</code> against a real cluster; even <code>kubectl create --dry-run=client</code> still has to talk to an API server to recognise resource kinds, so the lesson only re-read the file with js-yaml (printed above). On your machine you should see <code>deployment "labflow-api" successfully rolled out</code> when green; if you deliberately set a bad image the new Pod stays not ready, the wait step times out and the "Roll back to the previous version" step runs. <strong>Done when</strong> <code>kubectl rollout history deployment/labflow-api -n labflow</code> shows you rolled back and the old Pods still serve.</p></div>
<table><thead><tr><th></th><th>App Service slot swap</th><th>AKS rolling update</th></tr></thead><tbody>
<tr><td>Try the new version before customers see it</td><td>Yes: the staging slot has its own hostname</td><td>Not built in; needs a namespace/canary (lesson 9.5 covers canary)</td></tr>
<tr><td>How to go back</td><td>Swap again (swap the sign back)</td><td><code>kubectl rollout undo</code> (replace Pods in reverse)</td></tr>
<tr><td>Safety guard</td><td>Smoke test on the slot + warm-up</td><td>Readiness probe + <code>maxUnavailable: 0</code></td></tr>
<tr><td>Operational weight</td><td>Low</td><td>Higher (cluster, nodes, manifests)</td></tr>
</tbody></table>

<h3>Run it step by step on your own account</h3>
<p><strong>You need:</strong> an Azure DevOps organization and a budget (lesson 0.1), the LabFlow infrastructure in <code>rg-labflow-lab</code> from <a href="/courses/azure-devops/learn?lessonSlug=azd-12-1-ha-tang">lesson 12.1</a>, and two secret-free service connections <code>sc-labflow-staging</code>, <code>sc-labflow-prod</code> created as in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a> (Contributor on <code>rg-labflow-lab</code> for each is enough for the lab). <strong>This costs real money:</strong> slots need a Standard-tier plan or higher; read the official App Service pricing page before you start, and remember the cleanup step at the end.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB trên tài khoản Azure của BẠN (tốn tiền thật: plan bậc Standard có slot). Cần: lab dựng ở bài 12.1 (rg-labflow-lab), service connection ở bài 9.4.
set -euo pipefail

RG=rg-labflow-lab
APP=app-labflow-lab-HAUTO   # thay bằng tên web app thật (az webapp list -g "$RG" --query "[].name" -o tsv)
PLAN=plan-labflow-lab

# 1) Slot cần plan bậc Standard trở lên: nâng plan, rồi tạo slot staging
az appservice plan update -g "$RG" -n "$PLAN" --sku S1
az webapp deployment slot create -g "$RG" -n "$APP" --slot staging

# 2) Hostname KHÔNG ghép tay: App Service mới thường bật "unique default hostname" (dạng app-xxxx.region-01.azurewebsites.net). Hỏi Azure.
STG_HOST="$(az webapp show -g "$RG" -n "$APP" --slot staging --query defaultHostName -o tsv)"
PRD_HOST="$(az webapp show -g "$RG" -n "$APP" --query defaultHostName -o tsv)"
# Sau khi pipeline chạy xong lần đầu: xem bản nào đang ở đâu
curl -s "https://$STG_HOST/version"; echo
curl -s "https://$PRD_HOST/version"; echo

# 3) Quay lui bằng tay (đúng điều job rollback làm): swap lần nữa
az webapp deployment slot swap -g "$RG" -n "$APP" --slot staging --target-slot production</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine, you should see:</strong> <code>az appservice plan update</code> returns JSON whose SKU has changed to <code>S1</code>; <code>az webapp deployment slot create</code> returns a slot named <code>staging</code> with the slot's default hostname. Do not assemble something like <code>&lt;app-name&gt;-staging.azurewebsites.net</code> yourself: newly created apps usually have "unique default hostname" enabled, so Azure may add a random suffix and a region. The command <code>az webapp show … --slot staging --query defaultHostName</code> (already in <code>lab.sh</code>) returns the real value. The two <code>curl</code> calls after the first pipeline run show two different <code>version.json</code> payloads (staging and production) until the swap. <strong>Done when</strong> after the swap, <code>/version</code> in production reports the SHA of the commit on main.</p></div>
<ol>
<li>Run the first two commands of <code>lab.sh</code> (upgrade the plan, create the slot), replacing <code>HAUTO</code> with the real suffix.</li>
<li>Put into the repo: <code>azure-pipelines.yml</code> at the root; <code>smoke.sh</code> as <code>scripts/smoke.sh</code>; the app exposes <code>/healthz</code>, <code>/version</code> (reading <code>version.json</code>) and your two core routes (edit the list in <code>smoke.sh</code>).</li>
<li>Create the pipeline variable <code>GITLEAKS_SHA256</code> with the value from the checksum file on the gitleaks v8.30.1 release page (do not copy it from this lesson), and compare the file name <code>gitleaks_8.30.1_linux_x64.tar.gz</code> in the download step with the exact name on that release page. If you skip this step, the gitleaks step stops with a message "GITLEAKS_SHA256 variable not created…" (in Vietnamese); if you write <code>$(GITLEAKS_SHA256)</code> directly in the script body you get the hard-to-read <code>command not found</code> error (see the macro trap in the Build stage section).</li>
<li>Create two environments <code>labflow-staging</code>, <code>labflow-production</code>; add an Approval to production (lesson 9.5).</li>
<li>Create the pipeline from the YAML and run it from <code>main</code>. Watch Build go green (the gitleaks log must report the whole history's commit count, not 1), Staging go green (read the log of the "Lấy hostname thật của slot staging" step, which fetches the real slot hostname, and of the smoke step), then <em>pause waiting for approval</em>.</li>
<li>Approve. Watch the <code>swap</code> and <code>verify</code> jobs go green and <code>rollback</code> stay dim (Skipped).</li>
<li><strong>Rehearse the rollback:</strong> run again with the parameter <code>forceProdFail = true</code>. Staging stays green; after approval <code>verify</code> turns red because the SHA does not match <code>deadbeef</code>, <code>rollback</code> runs and production returns to the previous version. Confirm with <code>/version</code>.</li>
<li>Run again from a feature branch using <em>Run pipeline</em> (it does not start by itself because the YAML only has <code>trigger: main</code>): compare with case 2 of the simulator (deploy stages skipped). To make the branch run on push, add it to <code>trigger.branches.include</code>; to run on PRs, set up Build validation. If reality differs from the simulation, <strong>reality is right</strong>; write down where they differ.</li>
</ol>
<p><strong>Clean up (mandatory):</strong> everything is in its own crate, so one command removes it all.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# DỌN LAB: xoá cả resource group (web app, slot, plan, mọi thứ trong thùng). Không hoàn tác được.
set -euo pipefail
az group delete --name rg-labflow-lab --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine, you should see:</strong> the command returns control immediately (because <code>--no-wait</code> runs the deletion in the background); a few minutes later <code>az group exists --name rg-labflow-lab</code> returns <code>false</code>. <strong>Done when</strong> Cost Management shows no new charges from those resources. The slot and the S1 plan are billed through the plan, so do not leave them overnight.</p></div>

<h3>With cuongthai.com (one VPS + Compose + a script): how it works now, and when is it worth it?</h3>
<p>You already have a hand-made version of <strong>all three</strong> jobs: building the image on the home machine (the Build stage), the VPS pulling the image and swapping containers (deploy), and a smoke test that calls the core GET routes and treats a 404 as broken (smoke). After the 03/07 and 06/07/2026 incidents you dropped deploy-on-push and run the script by hand in a fixed order, and after the 23/09 incident you fix the SHA at the start. For <strong>one person, one VPS, one environment</strong> that is enough and cheaper than anything in this lesson; do not drag in a multi-stage pipeline just because it looks "professional".</p>
<p>An Azure pipeline starts to pay off when at least one of these holds: <strong>several people</strong> may release (you need a lock so they do not race), the <strong>client demands a trail</strong> of "who approved production, when, which version" (environments keep history), <strong>separation of duties</strong> (whoever writes the code may not push production alone), or <strong>many similar environments</strong>. What you can take back to cuongthai.com today, without Azure: add a <code>/version</code> endpoint to the backend and compare the SHA in your existing smoke test.</p>

<h3>The attacker's corner: a pipeline is a key with legs</h3>
<p>Whoever can edit the pipeline can push code to production. Three common routes: <strong>editing the YAML in a PR</strong> to drop a check stage or point at another connection (block it with branch policy + the environment gate + Pipeline permissions + a required template, not with trust); <strong>downloading a tool and running it at once</strong>, like the Codecov case above (block it with pinned versions + hash checks); <strong>secrets typed into YAML or leaked into logs</strong> (block them with secret-free service connections and gitleaks). Lesson 9.7 goes deep on each layer; here you see them sitting together in one pipeline.</p>

<h3>What if…?</h3>
<ul>
<li><strong>The staging smoke test is red?</strong> The DeployProd stage is skipped (case 4), production is untouched. Fix, merge again, a new run.</li>
<li><strong>The approver never presses?</strong> The <code>swap</code> job does not run without approval, so production is not touched; when the approval <strong>Timeout</strong> expires the stage is marked skipped (approvals page); the page gives no default so you set one yourself, and check how the run displays it on your own real run (lesson 9.5).</li>
<li><strong>Two merges close together?</strong> Two runs race for the same staging slot. Use <code>lockBehavior</code> on the stage (lesson 9.5) to queue them; this is exactly the deploy-race family of the 03/07/2026 incident.</li>
<li><strong>The rollback job itself fails?</strong> There is no automatic third net: the on-call person does <code>az webapp deployment slot swap</code> by hand (it is in <code>lab.sh</code>) following the runbook. Lesson 12.3 rehearses exactly this.</li>
<li><strong>Running a load test against the staging slot?</strong> The slot shares the App Service plan with production so it can take resources from production; do not fire heavy load at staging while they share a plan.</li>
<li><strong>You want to stop at staging for the client to look?</strong> The production environment has an approval gate: just leave it waiting, or reject.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li>The pipeline YAML <strong>lives in the repo</strong> and changes through a reviewed PR; shared parts become <strong>templates</strong> in a separate repo (lesson 9.2) so 20 services use one mould.</li>
<li>The production environment has <strong>approval</strong> (with a Timeout) and <strong>branch limits</strong>, plus Pipeline permissions for that pipeline only; the approver is a group, not one individual.</li>
<li>Service connections are <strong>secret-free</strong> (workload identity federation), one per environment, least privilege on the exact resource group.</li>
<li>Every resource has <strong>tags</strong> for owner/environment/cost; <strong>budgets and alerts</strong> per subscription; Azure Policy blocks bad configuration.</li>
<li>From a running version you trace backwards: <code>/version</code> → SHA → commit → PR → work item. Outsourcing clients often require this kind of traceability (Boards, lessons 8.2–8.3).</li>
<li>In the first week, an intern usually has <strong>Reader</strong> or <strong>Contributor</strong> on one of the client's resource groups plus permission to view pipelines; the first job is often to read the log of a red run and say "which stage broke and why" — this lesson teaches you to do that immediately.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher) — "How does CI differ from CD, and why build once?"</strong><br>Model answer: CI automatically builds and tests whenever code changes to see whether anything broke; CD automatically moves a checked build to an environment, possibly with a manual approval. Build once so that what was tried on staging <em>is</em> what goes to production; rebuilding in each place may produce two different builds.<br>Follow-up: "so how do you know which version production is running?" → the app reports its SHA at <code>/version</code>.<br>Common mistake: saying "CD is automatic deploy" while forgetting the approval gate and smoke test; or rebuilding in every stage.</p>
<p><strong>2 (fresher) — "How does a pipeline deploy to Azure without storing secrets?"</strong><br>Model answer: the service connection uses workload identity federation: the pipeline asks Entra ID for a short-lived token based on a federated credential, so there is no long-lived client secret to leak (lesson 9.4).<br>Follow-up: "which fields must the federated credential match?" → issuer, subject and audience must match exactly.<br>Common mistake: "keep the secret in a pipeline variable marked secret" — that is still a long-lived secret.</p>
<p><strong>3 (1–2 years) — "Production breaks after a deploy; what do you do?"</strong><br>Model answer: go back the way you prepared in advance: on App Service swap again, on AKS <code>rollout undo</code>; then investigate on staging. The production smoke test detects it and runs the rollback job by itself.<br>Follow-up: "what if the new version renamed a database column?" → the code rolls back but the schema does not, so you release in an expand-then-contract style, in two releases.<br>Common mistake: treating rollback as a cure-all and forgetting the data.</p>
<p><strong>4 (3+ years) — "Design a pipeline for 15 services; how do you control production?"</strong><br>Model answer: shared templates in a separate repo; control through things <em>outside the YAML</em>: branch policy, environment/service-connection checks (including a required template), separation of duties, pinned task versions, secret scanning; each service has its own smoke test and rollback path.<br>Follow-up: "how do you stop a YAML author from skipping the gate?" → the gate sits on the environment so deleting it from the YAML does not turn it off, but whoever edits the YAML can point at another environment or connection; so it must come with Pipeline permissions (only pipelines granted access can use the resource), a Required template, and a branch policy on the YAML file itself.<br>Common mistake: answering only "add more check steps in the YAML" — a check inside the YAML can be deleted by the same person.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>labflow-smoke/app</code>, save <code>smoke.sh</code> and <code>app/server.mjs</code> from the lesson; run <code>chmod +x smoke.sh</code>.</li>
<li>Terminal 1: <code>node app/server.mjs 20450 ok a1b2c3d 60</code>. Terminal 2: <code>./smoke.sh http://127.0.0.1:20450 a1b2c3d 5 1</code>. You should get a passing final line and exit code 0 (<code>echo $?</code>).</li>
<li>Stop the server and rerun with the modes <code>wrong-version</code>, then <code>missing-route</code>, then <code>broken</code>; each time note the exit code and the failing line.</li>
<li>Edit <code>smoke.sh</code>: add a third route the server does not have (for example <code>/api/v1/devices</code>) to the <code>for path</code> loop, run with mode <code>ok</code> and explain why the smoke test is red although everything else is green.</li>
<li>If you have <code>shellcheck</code> (<code>brew install shellcheck</code> or download it from the official site), run <code>shellcheck smoke.sh</code>.</li>
</ol><p><strong>Done when:</strong> you have four matching exit codes (0 for <code>ok</code>, 1 for the three failing modes) and can explain which three kinds of failure a <code>/healthz</code>-only check would miss.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Smoke test</span><span class="v">A few quick calls to the just-deployed version to learn it is alive and the right version.</span></div>
<div class="kv"><span class="k">Build once</span><span class="v">Create a single package and push that same package through every environment.</span></div>
<div class="kv"><span class="k">Deployment slot</span><span class="v">A second running copy of a web app with its own hostname, used to try a version and then swap the sign.</span></div>
<div class="kv"><span class="k">Swap</span><span class="v">Exchange the contents of two slots; swapping again is the rollback.</span></div>
<div class="kv"><span class="k">Rollback</span><span class="v">Return production to the previous version; rolling back code does not roll back data.</span></div>
<div class="kv"><span class="k">Readiness probe</span><span class="v">A Kubernetes check of whether a Pod can take customers yet; it stops a broken version from spreading.</span></div>
<div class="kv"><span class="k">Condition</span><span class="v">An expression deciding whether a stage/job runs; the default is that every dependency succeeded.</span></div>
<div class="kv"><span class="k">Expand/contract</span><span class="v">Release a migration in two steps so the old code still works with the new schema.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good pipeline is a chain of evidence: Build proves the code is right, staging proves it runs, approval proves a human agrees, and the production smoke test proves customers can use it.</li>
<li>Build once and have the app report its SHA at <code>/version</code>: that is how you know for certain which version is running.</li>
<li>A smoke test must check what is running (the right version, the core routes), not just <code>/healthz</code>; it retries so it does not go red for nothing.</li>
<li>Rollback on App Service is swapping again, on AKS it is <code>rollout undo</code>; the rollback job's condition must require the swap to have succeeded first.</li>
<li>Rolling back code does not roll back data: migrations must be compatible in both directions, and backups must have been rehearsed.</li>
<li>For one person and one VPS, a script + smoke test + SHA is enough; a multi-stage pipeline pays off with several people, a need for an approval trail, or separation of duties.</li>
</ul>
<p>📌 Further reading:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/conditions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Specify conditions (Azure Pipelines)</span><span class="lc-sub">The rules for <code>succeeded()</code>, <code>failed()</code>, <code>dependencies.…result</code> that the simulator follows.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/deployment-jobs" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Deployment jobs</span><span class="lc-sub">The runOnce/rolling/canary strategies and the hooks, including <code>on: failure</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Staging environments in App Service</span><span class="lc-sub">Slots, swap and rolling back by swapping again — the source of the "swap the sign" part.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/library/connect-to-azure" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Connect to Azure with a service connection</span><span class="lc-sub">Workload identity federation: deploy without holding a long-lived secret.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem 31/01/2017</span><span class="lc-sub">Why backups must be restore-tested: rolling back code cannot save data.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">A script downloaded in CI was tampered with: the lesson on pinning versions and checking hashes.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The secret scanner for git history used in the Build stage.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Dự án cuối khoá: LabFlow trên Azure</span>
<h2>Một pipeline đưa LabFlow từ commit tới production: build một lần, quét, thử ở staging, chờ người duyệt, rồi đổi biển — và biết lùi</h2>
<p class="lead">Bài 12.1 dựng xong cái thùng hạ tầng. Bài này thêm <strong>dây chuyền</strong> chở mã vào thùng: build và test, quét bí mật và lỗ hổng, đưa lên slot staging, kiểm tra nhanh (smoke test), chờ người duyệt, swap lên production, kiểm lại, và <strong>tự lùi</strong> nếu production hỏng. Học xong bạn đọc được và viết được một <code>azure-pipelines.yml</code> nhiều stage, chạy thật bộ smoke test của chính mình, và trả lời được câu intern DevOps nào cũng gặp: "deploy hỏng thì sao?"</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-12-2-pipeline/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-12-2-pipeline/</code> rồi gõ.</p></div>

<h3>Tình huống: chiều thứ Sáu, merge xong, ai bấm deploy? (giả định)</h3>
<p>Tuần thứ hai ở OJT, bạn merge một Pull Request. Anh trưởng nhóm nhắn: "Em xem pipeline, xanh thì anh duyệt production nhé." Bạn mở pipeline và thấy ba chữ <em>Build</em>, <em>Staging</em>, <em>Production</em>. Hai câu hỏi hiện ra ngay: <strong>cái gì được chạy ở production có đúng là cái đã thử ở staging không</strong>, và <strong>nếu nó hỏng thì ai lùi, lùi bằng gì</strong>? Nếu chưa trả lời được, "xanh" chỉ là cảm giác.</p>
<p>Chính cuongthai.com từng trả giá cho hai câu hỏi này. Ngày 18/08/2026 một ảnh backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Ngày 23/09/2026 script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy nên 26 commit chưa deploy lọt lên GitHub. Hai sự cố, cùng một bài học: <strong>phải kiểm cái đang CHẠY, và phải biết CHÍNH XÁC bản nào đang chạy</strong>. Pipeline của bài này biến hai bài học đó thành các bước tự động.</p>

<h3>Liên tưởng: dây chuyền xuất xưởng của nhà máy</h3>
<p>Một lô hàng đi qua: <strong>kiểm tra tại xưởng</strong> (build, test, quét), <strong>kho thử</strong> (staging: bày thử như thật), <strong>cổng của giám đốc</strong> (duyệt production), <strong>giao hàng</strong> bằng cách đổi biển phòng (swap slot: phòng chờ đã dựng sẵn đồ, chỉ đổi biển), rồi <strong>kiểm lại ở nơi khách đứng</strong>. Nếu khách chê, nhân viên <strong>đổi biển lại</strong>: phòng cũ vẫn còn nguyên đồ đạc cũ đó. Chú ý: lô hàng được <em>đóng thùng một lần</em> ở xưởng; kho thử và nơi giao không mở thùng ra đóng lại.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">github-actions 9.4 (environment và con người như một biện pháp kiểm soát)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">deploy-vps 1.4 (đặt tên bản phát hành, bắt máy chủ khai nó là bản nào)</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">deploy-vps 6.1 (cú lùi chạy được)</a>: cổng duyệt tay trước production, "máy chủ phải tự khai bản của mình", và lùi bản trên VPS. Bài này <strong>không dạy lại</strong> các ý đó; nó dùng chúng trong Azure.</p></div>
<p>Trong chính khoá này, các mảnh đã được dạy ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2 (YAML pipeline)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4 (service connection không bí mật)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5 (environment, duyệt, slot swap trong pipeline)</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3 (slot và swap)</a>: stage/job/step, <code>deployment</code> job có <code>environment</code>, cổng duyệt nằm ở environment chứ không ở YAML, swap hoán đổi nội dung hai slot. Bài này <strong>ghép</strong> chúng thành một pipeline hoàn chỉnh và thêm hai thứ chưa nơi nào dạy: <strong>smoke test tự viết</strong> và <strong>đường quay lui</strong>.</p>

<h3>Đối chiếu AWS ↔ Azure: cùng dây chuyền, tên khác</h3>
<p>Bảng dưới là phần "gần đúng" để bạn định vị; chi tiết từng dịch vụ AWS nằm ở khoá cloud-aws, từng dịch vụ Azure ở các bài trước.</p>
<table><thead><tr><th>Việc</th><th>AWS</th><th>Azure DevOps / Azure</th><th>Khác gì đáng nhớ</th></tr></thead><tbody>
<tr><td>Dây chuyền</td><td>CodePipeline</td><td>Azure Pipelines (stage)</td><td>Một tệp YAML trong repo mô tả cả dây chuyền</td></tr>
<tr><td>Nơi build/test</td><td>CodeBuild</td><td>Job chạy trên agent (Microsoft-hosted hoặc tự host)</td><td>Cùng một YAML, không phải dịch vụ riêng</td></tr>
<tr><td>Đưa gói lên chỗ chạy</td><td>CodeDeploy, Elastic Beanstalk</td><td><code>deployment</code> job + task <code>AzureWebApp@1</code></td><td>Deploy gắn với một <em>environment</em> có lịch sử và cổng duyệt</td></tr>
<tr><td>Duyệt tay trước production</td><td>Manual approval action trong CodePipeline</td><td>Approval check của environment</td><td>Cổng nằm ở environment, không trong YAML; muốn giữ được cần thêm Pipeline permissions, Required template và branch policy (mục "Cổng duyệt")</td></tr>
<tr><td>Triển khai không downtime</td><td>CodeDeploy blue/green; Beanstalk đổi URL</td><td>Slot swap (App Service) hoặc rolling update (AKS)</td><td>Slot nằm trong cùng App Service plan với production</td></tr>
<tr><td>Quay lui</td><td>CodeDeploy hỗ trợ tự quay lui khi deploy lỗi hoặc khi vượt ngưỡng giám sát đã đặt; cấu hình ở deployment group (trang CodeDeploy của AWS, đọc 10/12/2026)</td><td>Bạn tự viết: swap lần nữa, hoặc <code>kubectl rollout undo</code></td><td>Trong pipeline của bài này, quay lui là một job do bạn viết ra</td></tr>
</tbody></table>

<h3>Bản đồ: từ work item tới production</h3>
<p>Đây là đường đi của <strong>một thay đổi</strong>. Mỗi ô chứng minh một điều khác nhau, và ô sau chỉ chạy khi ô trước đã chứng minh xong.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Boards</span><span class="lz-t">Work item</span><span class="lz-d">Việc có số hiệu; PR gắn vào nó (bài 8.2–8.3).</span></div>
<div class="lz-step"><span class="lz-k">2 · Repos</span><span class="lz-t">PR + build validation</span><span class="lz-d">Nhánh chỉ được vào main khi build/test xanh.</span></div>
<div class="lz-step"><span class="lz-k">3 · Build</span><span class="lz-t">Test, quét, đóng gói</span><span class="lz-d">Tạo MỘT gói, ghi sẵn SHA vào <code>version.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">4 · Staging</span><span class="lz-t">Slot + smoke test</span><span class="lz-d">Chạy thử đúng gói đó; sai bản hoặc route 404 là dừng.</span></div>
<div class="lz-step"><span class="lz-k">5 · Duyệt</span><span class="lz-t">Người bấm</span><span class="lz-d">Cổng của environment production.</span></div>
<div class="lz-step"><span class="lz-k">6 · Production</span><span class="lz-t">Swap + smoke</span><span class="lz-d">Đổi biển, rồi kiểm ở địa chỉ khách dùng.</span></div>
<div class="lz-step"><span class="lz-k">7 · Lùi</span><span class="lz-t">Swap lần nữa</span><span class="lz-d">Chỉ chạy khi swap xong mà smoke đỏ.</span></div>
</div>

<h3>Ba nguyên tắc ghép dây chuyền</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Build một lần</span><span class="lz-v">Gói tạo ở stage Build là gói duy nhất đi tiếp; staging và production KHÔNG build lại. Nếu build lại, thứ bạn thử không phải thứ bạn giao.</span></div>
<div class="lz-layer"><span class="lz-k">Mỗi stage chứng minh một điều</span><span class="lz-v">Build chứng minh "mã đúng"; staging chứng minh "chạy được trên Azure"; duyệt chứng minh "con người đồng ý"; smoke production chứng minh "khách dùng được".</span></div>
<div class="lz-layer"><span class="lz-k">Biết bản nào đang chạy</span><span class="lz-v">App tự khai SHA qua <code>/version</code>; smoke test so với SHA của lần chạy. Đây là chốt chống "ảnh cũ, dựng dở" và chống đẩy nhầm bản.</span></div>
</div>
<p>Nguyên tắc 1 và 3 nối thẳng với cuongthai.com: script của bạn chốt SHA lúc bắt đầu để không đẩy nhầm <code>HEAD</code> (sự cố 23/09/2026), và smoke test chặn 404 vì ngày 02/07/2026 production từng chạy bản dựng dở không gắn route <code>/api/v1/gifs</code>. Pipeline Azure làm cùng việc đó, nhưng <em>mọi lần chạy, mọi người</em>.</p>

<h3>Pipeline đầy đủ, đọc từng khối</h3>
<p>Đây là tệp <code>azure-pipelines.yml</code> của LabFlow. Đọc theo ba stage; những chỗ in đậm bên dưới là chỗ <strong>khác</strong> với những gì bài 9.x đã dạy.</p>
<pre><code class="language-yaml"># LabFlow trên Azure: build một lần -&gt; staging (slot) -&gt; smoke -&gt; duyệt -&gt; swap -&gt; smoke -&gt; quay lui nếu hỏng.
# Repo Azure Repos Git: kiểm tra PR dùng branch policy "Build validation" (không dùng khoá pr: trong YAML).
name: $(Date:yyyyMMdd).$(Rev:r)

# Chỉ main tự chạy pipeline này. Nhánh khác chỉ chạy khi chạy tay hoặc khi branch policy "Build validation" gọi (Azure Repos không dùng khoá pr:).
trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-latest

parameters:
  - name: forceProdFail
    displayName: Cố ý làm smoke test production đỏ (để diễn tập quay lui)
    type: boolean
    default: false

variables:
  - name: webAppName
    value: app-labflow-lab-HAUTO # thay HAUTO bằng hậu tố thật trong tên web app của bạn
  - name: stagingConnection
    value: sc-labflow-staging
  - name: prodConnection
    value: sc-labflow-prod
  - name: resourceGroup
    value: rg-labflow-lab
  - &#36;{{ if eq(parameters.forceProdFail, true) }}:
      - name: prodExpectedSha
        value: deadbeef
  - &#36;{{ if eq(parameters.forceProdFail, false) }}:
      - name: prodExpectedSha
        value: $(Build.SourceVersion)

stages:
  - stage: Build
    displayName: Build, test, quét
    jobs:
      - job: build
        steps:
          - checkout: self
            fetchDepth: 0 # mặc định pipeline mới chỉ lấy 1 commit; gitleaks cần đủ lịch sử mới "quét cả lịch sử"
          - task: NodeTool@0
            inputs:
              versionSpec: 22.x # khớp phiên bản Node của web app (vd NODE|22-lts)
          - script: npm ci
            displayName: Cài phụ thuộc (đúng theo lockfile)
          - script: npm test
            displayName: Chạy test
          - script: npm audit --audit-level=high --omit=dev
            displayName: Quét phụ thuộc có lỗ hổng
          - script: |
              set -euo pipefail
              curl -sSfL -o gitleaks.tgz https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz
              [[ "$GITLEAKS_SHA256" =~ ^[0-9a-f]{64}$ ]] || { echo "Biến GITLEAKS_SHA256 chưa tạo hoặc không phải 64 ký tự hex"; exit 1; }
              echo "$GITLEAKS_SHA256  gitleaks.tgz" | sha256sum -c -
              tar -xzf gitleaks.tgz gitleaks
              ./gitleaks git --redact --exit-code 1
            env:
              GITLEAKS_SHA256: $(GITLEAKS_SHA256) # đưa biến pipeline vào môi trường bash; đừng viết $(...) trong thân script
            displayName: Quét bí mật lọt vào lịch sử git (kiểm sha256 trước khi chạy)
          - script: |
              set -euo pipefail
              npm ci --omit=dev # chỉ phụ thuộc chạy thật; node_modules này đi vào gói, App Service không build lại
              mkdir -p $(Build.ArtifactStagingDirectory)/drop
              printf '{"sha":"%s","build":"%s"}' "$(Build.SourceVersion)" "$(Build.BuildNumber)" &gt; version.json
              zip -qr $(Build.ArtifactStagingDirectory)/drop/labflow.zip . -x '.git/*' gitleaks gitleaks.tgz
              cp scripts/smoke.sh $(Build.ArtifactStagingDirectory)/drop/smoke.sh
            displayName: Đóng gói MỘT lần (kèm version.json và smoke.sh)
          - publish: $(Build.ArtifactStagingDirectory)/drop
            artifact: drop

  - stage: DeployStaging
    displayName: Deploy staging + smoke
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: deploy_staging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  displayName: Đưa gói vào slot staging
                  inputs:
                    azureSubscription: $(stagingConnection)
                    appType: webAppLinux
                    appName: $(webAppName)
                    deployToSlotOrASE: true
                    resourceGroupName: $(resourceGroup)
                    slotName: staging
                    package: $(Pipeline.Workspace)/drop/labflow.zip
                - task: AzureCLI@2
                  displayName: Lấy hostname thật của slot staging
                  inputs:
                    azureSubscription: $(stagingConnection)
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      set -euo pipefail
                      host="$(az webapp show -g "$(resourceGroup)" -n "$(webAppName)" --slot staging --query defaultHostName -o tsv)"
                      test -n "$host"
                      echo "##vso[task.setvariable variable=stagingHost]$host"
                - script: |
                    chmod +x $(Pipeline.Workspace)/drop/smoke.sh
                    $(Pipeline.Workspace)/drop/smoke.sh https://$(stagingHost) $(Build.SourceVersion) 12 10
                  displayName: Smoke test slot staging

  - stage: DeployProd
    displayName: Duyệt, swap, smoke, quay lui
    dependsOn: DeployStaging
    jobs:
      - deployment: swap
        environment: labflow-production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureAppServiceManage@0
                  displayName: Swap staging sang production
                  inputs:
                    azureSubscription: $(prodConnection)
                    Action: Swap Slots
                    WebAppName: $(webAppName)
                    ResourceGroupName: $(resourceGroup)
                    SourceSlot: staging
                    SwapWithProduction: true
      - job: verify
        dependsOn: swap
        steps:
          - checkout: none
          - download: current
            artifact: drop
          - task: AzureCLI@2
            displayName: Lấy hostname thật của production
            inputs:
              azureSubscription: $(prodConnection)
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                host="$(az webapp show -g "$(resourceGroup)" -n "$(webAppName)" --query defaultHostName -o tsv)"
                test -n "$host"
                echo "##vso[task.setvariable variable=prodHost]$host"
          - script: |
              chmod +x $(Pipeline.Workspace)/drop/smoke.sh
              $(Pipeline.Workspace)/drop/smoke.sh https://$(prodHost) $(prodExpectedSha) 12 10
            displayName: Smoke test production
      - job: rollback
        dependsOn:
          - swap
          - verify
        condition: and(eq(dependencies.swap.result, 'Succeeded'), eq(dependencies.verify.result, 'Failed'))
        steps:
          - task: AzureAppServiceManage@0
            displayName: Quay lui = swap lần nữa
            inputs:
              azureSubscription: $(prodConnection)
              Action: Swap Slots
              WebAppName: $(webAppName)
              ResourceGroupName: $(resourceGroup)
              SourceSlot: staging
              SwapWithProduction: true</code></pre>
<ul>
<li><strong>Không có khoá <code>pr:</code></strong>: theo trang tài liệu YAML schema của Microsoft (đọc 10/12/2026), trigger PR trong YAML chỉ hỗ trợ GitHub và Bitbucket Cloud; với Azure Repos Git bạn đặt <em>branch policy → Build validation</em> để PR phải build xanh mới vào main (bài 8.2).</li>
<li><strong><code>name: $(Date:yyyyMMdd).$(Rev:r)</code></strong>: số hiệu lần chạy dạng <code>20261210.3</code>. Số này hiện trong <code>version.json</code> để bạn lần ngược từ bản đang chạy về đúng lần chạy pipeline.</li>
<li><strong><code>trigger: main</code> và <code>condition</code> ở stage DeployStaging</strong>: YAML chỉ có <code>trigger</code> cho <code>main</code> và không có <code>pr:</code>, nên <strong>nhánh tính năng không tự chạy pipeline này</strong>. Nhánh đó chỉ chạy khi bạn bấm <em>Run pipeline</em> và chọn nó, hoặc khi branch policy <em>Build validation</em> gọi tới. Khi đã chạy, <code>condition</code> bảo đảm chỉ <code>main</code> qua được stage deploy: nhánh khác chỉ build + test, không đụng tới Azure. Muốn nhánh tự chạy mỗi lần push, thêm nó vào <code>trigger.branches.include</code> (stage deploy vẫn bị condition chặn).</li>
<li><strong>Hai service connection khác nhau</strong> (<code>sc-labflow-staging</code>, <code>sc-labflow-prod</code>): để mỗi môi trường có quyền và cổng riêng. Tách tên chưa phải tách quyền: trong lab cả hai đều có Contributor ở <code>rg-labflow-lab</code>, nên connection staging vẫn đụng được production (slot nằm trong chính web app đó); muốn chặn thật thì production phải ở resource group riêng và connection staging không có role ở đó. Cách tạo chúng không bí mật đã dạy ở 9.4.</li>
<li><strong>Ba job trong DeployProd</strong>: <code>swap</code> (gắn environment, có cổng duyệt), <code>verify</code> (smoke test production), <code>rollback</code> (chỉ chạy khi <code>swap</code> thành công mà <code>verify</code> hỏng).</li>
<li><strong>Tham số <code>forceProdFail</code></strong>: công tắc để <em>diễn tập</em> quay lui trong lab mà không phải phá app thật.</li>
<li><strong><code>checkout: self</code> với <code>fetchDepth: 0</code></strong>: pipeline mới mặc định checkout nông (một commit). Để vậy thì <code>gitleaks git</code> chỉ thấy đúng một commit và câu "quét cả lịch sử" thành nói dối; mục Stage Build có output thật cho thấy điều đó.</li>
<li><strong>Đóng gói kèm <code>node_modules</code></strong>: sau khi test xong, <code>npm ci --omit=dev</code> cài lại chỉ phụ thuộc chạy thật, rồi <code>zip</code> đưa cả <code>node_modules</code> vào gói. Lý do: <code>AzureWebApp@1</code> chỉ đẩy tệp zip lên. Gói thiếu phụ thuộc thì App Service Linux phải tự cài (bật <code>SCM_DO_BUILD_DURING_DEPLOYMENT</code>), tức là build lại phía server và phạm nguyên tắc "build một lần": thứ chạy trên Azure không còn là thứ bạn đã thử. Hai lưu ý: bản Node trên agent (<code>22.x</code>) phải khớp runtime của web app, và đừng bật <code>SCM_DO_BUILD_DURING_DEPLOYMENT</code>. Phụ thuộc có mã biên dịch sẵn (native) cần cùng hệ điều hành và kiến trúc CPU; agent <code>ubuntu-latest</code> và App Service Linux đều là Linux x64 nên khớp, còn nếu không thì chuyển sang container (biến thể AKS bên dưới). Hai tệp <code>gitleaks</code>, <code>gitleaks.tgz</code> bị loại khỏi gói.</li>
<li><strong>Hostname lấy từ Azure, không ghép tay</strong>: App Service tạo mới thường bật "unique default hostname" (dạng <code>app-xxxx.region-01.azurewebsites.net</code>), nên địa chỉ tự ghép <code>https://&lt;tên-app&gt;-staging.azurewebsites.net</code> có thể không tồn tại. Pipeline hỏi Azure bằng <code>az webapp show … --query defaultHostName</code> (task <code>AzureCLI@2</code>), lưu thành biến <code>stagingHost</code> / <code>prodHost</code> bằng lệnh <code>##vso[task.setvariable …]</code>, và smoke test dùng biến đó.</li>
<li><strong>Bước gitleaks nhận băm qua <code>env:</code></strong>: xem bẫy macro ở mục Stage Build.</li>
</ul>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps, tài khoản Azure, hay agent):</strong> tệp trên chưa được Azure Pipelines chạy thật. Bài đã kiểm hai thứ có thể kiểm ở đây: js-yaml đọc được (cú pháp, thụt lề đúng) và bộ mô phỏng bên dưới. Trên máy bạn, khi dán vào pipeline, trình soạn YAML của Azure DevOps sẽ báo lỗi cú pháp/tên biến nếu có. <strong>Đạt khi</strong> pipeline mở ra thấy đủ ba stage <code>Build → DeployStaging → DeployProd</code>.</p></div>
<div class="out">azure-pipelines.yml: khoá cấp cao = name, trigger, pool, parameters, variables, stages
  stage Build: build
  stage DeployStaging: deploy_staging (deployment)
  stage DeployProd: swap (deployment), verify, rollback</div>

<h3>Stage Build: test và quét trước khi tốn một đồng nào</h3>
<p>Quét ở stage Build là chỗ rẻ nhất để chặn lỗi, vì chưa có gì chạm tới Azure. Pipeline này có ba lớp: <code>npm test</code> (mã đúng), <code>npm audit --audit-level=high --omit=dev</code> (phụ thuộc có lỗ hổng mức cao trở lên; lệnh này cần mạng nên bài không chạy) và <strong>gitleaks</strong> (bí mật lỡ vào lịch sử git). Chi tiết quét sâu hơn (SAST, quét ảnh container) thuộc khoá <a href="/courses/devsecops">devsecops</a> (đang soạn, sẽ học kỹ ở đó).</p>
<p>Demo thật: gitleaks 8.30.1 trên một kho git tạm. Chuỗi "khoá giả" được <strong>ghép lúc chạy</strong>, nên bài này không chứa token nào. Để ý: khoá bị <em>xoá khỏi tệp ở commit sau</em>, vậy mà gitleaks vẫn bắt vì nó quét cả lịch sử.</p>
<pre><code class="language-javascript">// CHẠY THẬT: gitleaks 8.30.1 trên một kho git tạm trong tmp/. Chuỗi "khoá giả" được GHÉP LÚC CHẠY (không nằm sẵn trong tệp bài).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.join(here, '../../tmp/gl-azd-12-2');
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(repo, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=Demo', '-c', 'user.email=demo@example.invalid', ...a], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
git('init', '-q');
fs.writeFileSync(path.join(repo, 'deploy.sh'), '#!/usr/bin/env bash&#92;necho deploy&#92;n');
git('add', '.'); git('commit', '-q', '-m', 'ban dau');
console.log('$ gitleaks git --redact   # kho sạch');
let r = spawnSync('gitleaks', ['git', '--redact', '--no-banner', repo], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
console.log((r.stdout + r.stderr).trim() || '(không in gì)', '| mã thoát', r.status);
// ghép chuỗi giả có định dạng khoá truy cập AWS (tiền tố + 16 ký tự) ngay lúc chạy
import crypto from 'node:crypto';
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const fake = ['AK', 'IA'].join('') + Array.from(crypto.randomBytes(16), (b) =&gt; alphabet[b % 32]).join('');
fs.writeFileSync(path.join(repo, 'deploy.sh'), &#96;#!/usr/bin/env bash&#92;nexport AWS_ACCESS_KEY_ID=&#36;{fake}&#92;necho deploy&#92;n&#96;);
git('add', '.'); git('commit', '-q', '-m', 'them bien moi truong');
fs.writeFileSync(path.join(repo, 'deploy.sh'), '#!/usr/bin/env bash&#92;necho deploy&#92;n');
git('add', '.'); git('commit', '-q', '-m', 'xoa khoi tep (nhung lich su van con)');
console.log('&#92;n$ gitleaks git --redact   # khoá đã bị xoá khỏi tệp ở commit sau');
r = spawnSync('gitleaks', ['git', '-v', '--redact', '--no-banner', '--exit-code', '1', repo], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
const out = (r.stdout + r.stderr).replace(/&#92;x1b&#92;[[0-9;]*m/g, '').replace(/^(Date|Author|Email|Fingerprint):.*&#92;n/gm, '').trim();
console.log(out, '| mã thoát', r.status);
// checkout nông (fetchDepth: 1) như mặc định của pipeline mới: chỉ còn commit cuối, khoá nằm ở commit giữa nên biến mất
const shallow = path.join(here, '../../tmp/gl-azd-12-2-shallow');
fs.rmSync(shallow, { recursive: true, force: true });
execFileSync('git', ['clone', '-q', '--depth', '1', 'file://' + repo, shallow]);
console.log('&#92;n$ git clone --depth 1 ... &amp;&amp; gitleaks git --redact   # checkout nông, giống fetchDepth: 1');
r = spawnSync('gitleaks', ['git', '--redact', '--no-banner', '--exit-code', '1', shallow], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
console.log((r.stdout + r.stderr).trim() || '(không in gì)', '| mã thoát', r.status);
console.log('&#92;n$ gitleaks dir azure-pipelines.yml   # chính pipeline của bài');
r = spawnSync('gitleaks', ['dir', '--redact', '--no-banner', path.join(here, 'azure-pipelines.yml')], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
console.log((r.stdout + r.stderr).trim() || '(không in gì)', '| mã thoát', r.status);</code></pre>
<div class="out">$ gitleaks git --redact   # kho sạch
5:43PM INF 1 commits scanned.
5:43PM INF scanned ~32 bytes (32 bytes) in 31.9ms
5:43PM INF no leaks found | mã thoát 0

$ gitleaks git --redact   # khoá đã bị xoá khỏi tệp ở commit sau
Finding:     ...t AWS_ACCESS_KEY_ID=REDACTED
Secret:      REDACTED
RuleID:      aws-access-token
Entropy:     3.584184
File:        deploy.sh
Line:        2
Commit:      6eeaae0fa4003df6235901233136ff2d28b0f577

5:43PM INF 3 commits scanned.
5:43PM INF scanned ~78 bytes (78 bytes) in 32.3ms
5:43PM WRN leaks found: 1 | mã thoát 1

$ git clone --depth 1 ... &amp;&amp; gitleaks git --redact   # checkout nông, giống fetchDepth: 1
5:43PM INF Unknown SCM platform. Use --platform to include links in findings. host=
5:43PM INF 1 commits scanned.
5:43PM INF scanned ~32 bytes (32 bytes) in 31.8ms
5:43PM INF no leaks found | mã thoát 0

$ gitleaks dir azure-pipelines.yml   # chính pipeline của bài
5:43PM INF scanned ~7171 bytes (7.17 KB) in 2.73ms
5:43PM INF no leaks found | mã thoát 0</div>
<p>Khối thứ ba của output là điều ít người để ý. <code>git clone --depth 1</code> (giống checkout mặc định <code>fetchDepth: 1</code> của pipeline mới) chỉ giữ commit cuối, nơi khoá đã bị xoá. Kết quả: <code>1 commits scanned</code>, <code>no leaks found</code>, mã thoát 0 — một <strong>"xanh giả"</strong> trên đúng kho vừa bị bắt ở khối trước. Vì vậy pipeline có <code>checkout: self</code> với <code>fetchDepth: 0</code> trước bước quét; trong log thật, số commit gitleaks báo phải bằng cả lịch sử (ở demo là 3), không phải 1.</p>
<p>Hai điều rút ra. Một: bí mật đã vào lịch sử git là <strong>đã lộ</strong> dù bạn xoá ở commit sau (khoá <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">deploy-vps 4.4</a> nói kỹ); việc đúng là xoay khoá. Hai: khối cuối cho thấy chính <code>azure-pipelines.yml</code> của bài sạch, vì mọi giá trị nhạy cảm đi qua service connection chứ không gõ vào YAML.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tải công cụ quét từ internet rồi chạy luôn.</strong> Năm 2021 Codecov công bố script Bash Uploader của họ bị sửa để gửi biến môi trường của CI (chứa bí mật) ra ngoài; khách hàng phải xoay toàn bộ bí mật CI (trang security-update chính thức của Codecov, cập nhật 15/04/2021). Vì vậy bước tải gitleaks trong pipeline có dòng <code>sha256sum -c</code> với băm bạn ghim sẵn, và phiên bản ghim cụ thể (<code>v8.30.1</code>), không phải "mới nhất". Demo thật bên dưới cho thấy chỉ cần chèn <em>một dòng</em> là băm đổi và lệnh kiểm từ chối.</p></div>
<div class="out">Tệp nguyên bản:
uploader.sh: OK  | mã thoát 0

Sau khi bị chèn thêm MỘT dòng:
uploader.sh: FAILED
shasum: WARNING: 1 computed checksum did NOT match  | mã thoát 1</div>
<div class="callout warn"><p><strong>Bẫy macro <code>$(…)</code> trong bash.</strong> Azure Pipelines chỉ thay <code>$(TÊN)</code> bằng giá trị khi biến <em>tồn tại</em>. Nếu bạn quên tạo <code>GITLEAKS_SHA256</code>, chuỗi <code>$(GITLEAKS_SHA256)</code> được giữ nguyên, và bash hiểu nó là <em>command substitution</em> (chạy lệnh tên <code>GITLEAKS_SHA256</code>): lỗi <code>GITLEAKS_SHA256: command not found</code>, rất khó đọc với người mới vì không liên quan gì tới chữ "biến chưa tạo". Cách làm của bài: ánh xạ biến sang môi trường bằng <code>env: GITLEAKS_SHA256: $(GITLEAKS_SHA256)</code>, rồi trong script chỉ dùng <code>"$GITLEAKS_SHA256"</code> kèm một dòng kiểm "đúng 64 ký tự hex"; biến chưa tạo thì bước dừng với thông báo tiếng người. Khi lab báo lỗi lạ ở bước này, hãy nghĩ tới biến chưa tạo trước.</p></div>

<h3>Smoke test: viết và chạy thật</h3>
<p><strong>Smoke test</strong> (kiểm tra khói: bật lên xem có khói không) là vài lệnh gọi nhanh vào bản vừa deploy để biết "nó sống và đúng bản chưa". Không thay test đầy đủ; nó chỉ trả lời câu hỏi rẻ nhất trước khi mời khách vào. Script dưới làm ba việc: (1) chờ <code>/healthz</code> lên 200, có thử lại vì app Node khởi động cần vài giây; (2) <code>/version</code> phải khai <strong>đúng SHA</strong> của lần chạy; (3) các route cốt lõi phải 200, vì 404 nghĩa là route chưa được gắn.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Smoke test sau deploy: dùng được ở staging lẫn production.
# Cách dùng: ./smoke.sh &lt;BASE_URL&gt; &lt;SHA_MONG_ĐỢI&gt; [SỐ_LẦN_THỬ] [GIÂY_NGHỈ]
# Thoát 0 = đạt; thoát 1 = KHÔNG đạt (pipeline đỏ, dừng hoặc quay lui).
set -euo pipefail

base="&#36;{1:?thiếu BASE_URL}"
want_sha="&#36;{2:?thiếu SHA mong đợi}"
tries="&#36;{3:-6}"
pause="&#36;{4:-1}"

code=""
body=""
fetch() { # gán code (000 = không kết nối được) và body cho đường dẫn $1
  local out
  out="$(curl -s --max-time 5 -w '&#92;n%{http_code}' "$base$1" 2&gt;/dev/null || true)"
  code="&#36;{out##*$'&#92;n'}"
  body="&#36;{out%$'&#92;n'*}"
  [[ -n "$code" ]] || code="000"
}

# 1) Chờ sống: /healthz phải trả 200 trong vài lần thử (app Node cần vài giây khởi động).
ok=0
for ((i = 1; i &lt;= tries; i++)); do
  fetch /healthz
  echo "thử $i/$tries: /healthz -&gt; $code"
  if [[ "$code" == "200" ]]; then ok=1; break; fi
  sleep "$pause"
done
if [[ "$ok" -ne 1 ]]; then echo "KHÔNG ĐẠT: /healthz không lên 200"; exit 1; fi

# 2) Đúng bản: /version phải khai đúng SHA vừa deploy (bắt "ảnh cũ / dựng dở").
fetch /version
got_sha="$(printf '%s' "$body" | sed -n 's/.*"sha":"&#92;([^"]*&#92;)".*/&#92;1/p')"
echo "/version -&gt; $code, sha=$got_sha (mong đợi $want_sha)"
if [[ "$code" != "200" || "$got_sha" != "$want_sha" ]]; then echo "KHÔNG ĐẠT: sai bản"; exit 1; fi

# 3) Các route cốt lõi: 404 nghĩa là route chưa được gắn.
for path in /api/v1/rooms /api/v1/gifs; do
  fetch "$path"
  echo "$path -&gt; $code"
  if [[ "$code" != "200" ]]; then echo "KHÔNG ĐẠT: $path trả $code"; exit 1; fi
done

echo "ĐẠT: smoke test xanh"</code></pre>
<p>Để chạy thử trên máy bạn mà không cần Azure, bài kèm một server Node giả làm LabFlow với năm "tính cách": đúng bản, khởi động chậm, ảnh cũ, route thiếu, engine hỏng.</p>
<pre><code class="language-javascript">// Server giả làm LabFlow cho demo smoke test (127.0.0.1, cổng trong dải 20450–20499, tự đóng sau hẹn giờ).
// Cách chạy: node app/server.mjs &lt;cổng&gt; &lt;chế-độ&gt; &lt;sha&gt; [giây-sống]
//   chế-độ: ok | slow-start | wrong-version | broken | missing-route
import http from 'node:http';

const port = Number(process.argv[2] ?? 20450);
const mode = process.argv[3] ?? 'ok';
const sha = process.argv[4] ?? 'abc1234';
const lifeSec = Number(process.argv[5] ?? 15);
const bornAt = Date.now();

const server = http.createServer((req, res) =&gt; {
  const send = (code, body) =&gt; {
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  const warm = mode !== 'slow-start' || Date.now() - bornAt &gt; 2500; // slow-start: 2,5 giây đầu trả 503
  if (!warm) return send(503, { status: 'starting' });
  if (mode === 'broken') return send(502, { error: 'engine mismatch' });
  if (req.url === '/healthz') return send(200, { status: 'ok' });
  if (req.url === '/version') return send(200, { sha: mode === 'wrong-version' ? 'old0000' : sha });
  if (req.url === '/api/v1/rooms') return send(200, { rooms: [{ id: 1, name: 'Lab A1' }] });
  if (req.url === '/api/v1/gifs') return mode === 'missing-route' ? send(404, { error: 'not found' }) : send(200, { gifs: [] });
  return send(404, { error: 'not found' });
});

server.listen(port, '127.0.0.1');
setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), lifeSec * 1000).unref?.();
setTimeout(() =&gt; process.exit(0), lifeSec * 1000 + 1000);</code></pre>
<p>Đây là kết quả <strong>chạy thật</strong> trên máy soạn (đo trên máy soạn macOS arm64, Node 26.8.1, một lần chạy — máy bạn sẽ cho thời gian khác nhưng cùng mã thoát). Cả năm ca đều chạy cùng một script:</p>
<div class="out">=== Bản đúng, khởi động ngay [chế độ ok, cổng 20450]
thử 1/5: /healthz -&gt; 200
/version -&gt; 200, sha=a1b2c3d (mong đợi a1b2c3d)
/api/v1/rooms -&gt; 200
/api/v1/gifs -&gt; 200
ĐẠT: smoke test xanh
mã thoát: 0
=== Bản đúng nhưng khởi động chậm (2,5 giây đầu trả 503) [chế độ slow-start, cổng 20451]
thử 1/5: /healthz -&gt; 503
thử 2/5: /healthz -&gt; 503
thử 3/5: /healthz -&gt; 503
thử 4/5: /healthz -&gt; 200
/version -&gt; 200, sha=a1b2c3d (mong đợi a1b2c3d)
/api/v1/rooms -&gt; 200
/api/v1/gifs -&gt; 200
ĐẠT: smoke test xanh
mã thoát: 0</div>
<p>Ca "khởi động chậm" cho thấy vì sao cần thử lại: ba lần đầu là 503, lần thứ tư lên 200, smoke vẫn xanh. Không thử lại thì pipeline đỏ oan; thử lại vô hạn thì treo. Con số <code>12 10</code> trong pipeline (12 lần, nghỉ 10 giây) là lựa chọn của bài; hãy chỉnh theo thời gian khởi động thật của app bạn.</p>
<div class="out">=== Ảnh cũ: /version khai sai SHA [chế độ wrong-version, cổng 20452]
thử 1/5: /healthz -&gt; 200
/version -&gt; 200, sha=old0000 (mong đợi a1b2c3d)
KHÔNG ĐẠT: sai bản
mã thoát: 1
=== Dựng dở: route /api/v1/gifs trả 404 [chế độ missing-route, cổng 20453]
thử 1/5: /healthz -&gt; 200
/version -&gt; 200, sha=a1b2c3d (mong đợi a1b2c3d)
/api/v1/rooms -&gt; 200
/api/v1/gifs -&gt; 404
KHÔNG ĐẠT: /api/v1/gifs trả 404
mã thoát: 1
=== Engine lỗi: mọi route trả 502 [chế độ broken, cổng 20454]
thử 1/5: /healthz -&gt; 502
thử 2/5: /healthz -&gt; 502
thử 3/5: /healthz -&gt; 502
thử 4/5: /healthz -&gt; 502
thử 5/5: /healthz -&gt; 502
KHÔNG ĐẠT: /healthz không lên 200
mã thoát: 1</div>
<p>Ba ca đỏ khớp ba kiểu hỏng có thật. <strong>Ảnh cũ</strong> (<code>/version</code> sai SHA): healthz xanh mà bản chạy không phải bản vừa deploy. <strong>Route thiếu</strong> (404): đúng sự cố 02/07/2026 của cuongthai.com. <strong>Engine hỏng</strong> (502): đúng dạng sự cố 18/08/2026, nơi "build xanh" không có nghĩa là ảnh chạy được. Nếu chỉ kiểm <code>/healthz</code> bạn sẽ bỏ lọt ca thứ hai và thứ ba tuỳ cách app viết.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có agent Azure DevOps):</strong> việc chạy <code>smoke.sh</code> trên agent <code>ubuntu-latest</code> với địa chỉ <code>*.azurewebsites.net</code> thật. Trên máy bạn cần thấy trong log của bước "Smoke test slot staging" các dòng <code>/healthz -&gt; 200</code>, <code>/version -&gt; 200, sha=…</code> khớp commit, và dòng cuối <code>ĐẠT</code>. <strong>Đạt khi</strong> bước xanh; nếu app có hạn chế truy cập theo IP thì agent không gọi tới được và bạn phải mở cho agent hoặc dùng agent tự host trong mạng (bài 9.3).</p></div>
<div class="callout ok"><p>Script bash được kiểm bằng <strong>shellcheck 0.11.0</strong>: không có cảnh báo. Trên Windows hãy chạy bằng WSL hoặc Git Bash; agent <code>ubuntu-latest</code> có sẵn bash và curl.</p></div>

<h3>Chạy thật 2: pipeline đi qua những ngã rẽ nào?</h3>
<p>Điều khó thấy nhất khi đọc YAML là <strong>stage nào chạy, stage nào bị bỏ qua</strong> khi có chuyện. Tôi viết một bộ mô phỏng nhỏ: js-yaml đọc chính <code>azure-pipelines.yml</code> ở trên, rồi áp quy tắc của trang tài liệu "Specify conditions" của Microsoft (không khai <code>condition</code> thì chạy khi mọi phụ thuộc thành công; <code>failed()</code> là có phụ thuộc hỏng; <code>dependencies.&lt;job&gt;.result</code> dùng ở cấp job).</p>
<div class="callout warn"><p><strong>Đây là MÔ PHỎNG, không phải Azure Pipelines thật.</strong> Nó giữ đúng các quy tắc điều kiện nêu trên; nó <strong>bỏ qua</strong> agent, cổng duyệt của environment, trạng thái <code>SucceededWithIssues</code>/<code>Canceled</code> và điều kiện ở cấp step. Dùng nó để hiểu logic, rồi kiểm lại trên lần chạy thật của bạn (bước 8 trong phần lab).</p></div>
<div class="out">Stage trong tệp: Build -&gt; DeployStaging -&gt; DeployProd
--- 1. Hợp nhất vào main, mọi thứ xanh
  Build          Succeeded  build=Succeeded
  DeployStaging  Succeeded  deploy_staging=Succeeded
  DeployProd     Succeeded  swap=Succeeded  verify=Succeeded  rollback=Skipped
--- 2. Nhánh tính năng chạy tay hoặc qua Build validation (không phải main)
  Build          Succeeded  build=Succeeded
  DeployStaging  Skipped    deploy_staging=Skipped
  DeployProd     Skipped    swap=Skipped  verify=Skipped  rollback=Skipped
--- 3. npm test đỏ ở stage Build
  Build          Failed     build=Failed
  DeployStaging  Skipped    deploy_staging=Skipped
  DeployProd     Skipped    swap=Skipped  verify=Skipped  rollback=Skipped
--- 4. Smoke test staging đỏ
  Build          Succeeded  build=Succeeded
  DeployStaging  Failed     deploy_staging=Failed
  DeployProd     Skipped    swap=Skipped  verify=Skipped  rollback=Skipped
--- 5. Swap xong, smoke production đỏ =&gt; quay lui
  Build          Succeeded  build=Succeeded
  DeployStaging  Succeeded  deploy_staging=Succeeded
  DeployProd     Failed     swap=Succeeded  verify=Failed  rollback=Succeeded
--- 6. Swap lỗi, chưa đổi gì =&gt; KHÔNG quay lui
  Build          Succeeded  build=Succeeded
  DeployStaging  Succeeded  deploy_staging=Succeeded
  DeployProd     Failed     swap=Failed  verify=Skipped  rollback=Skipped</div>
<p>Đọc kỹ hai ca cuối. Ca 5 (swap xong, smoke production đỏ): <code>rollback=Succeeded</code>, cả stage <code>Failed</code> — run vẫn đỏ để người ta biết có chuyện, dù production đã được lùi. Ca 6 (<strong>swap lỗi</strong>): <code>rollback=Skipped</code> vì điều kiện đòi <code>swap</code> phải <em>Succeeded</em>. Nếu swap chưa xảy ra mà vẫn "swap lần nữa" thì bạn lại đưa bản <em>cũ</em> lên thay vì giữ nguyên — một cú tự làm hỏng. Điều kiện chính xác ở đây là cả bài học.</p>
<p>Ca 2 cần đọc đúng nghĩa. Với YAML của bài (chỉ <code>trigger: main</code>, không có <code>pr:</code>), nhánh tính năng <strong>không tự chạy</strong> pipeline này. Ca 2 mô tả lần chạy <em>tay</em>, hoặc lần chạy do Build validation gọi, trên nhánh đó: Build chạy, hai stage deploy bị bỏ qua nhờ <code>condition</code>.</p>

<h3>Cổng duyệt và bộ kiểm quy tắc pipeline</h3>
<p>Cổng duyệt nằm ở environment <code>labflow-production</code> (người duyệt, nhánh được phép, giờ làm việc…) — đã dạy ở 9.5. Cấu hình đó <strong>không nằm trong YAML</strong>: tài liệu của Microsoft nói người sửa tệp YAML không sửa được các check chạy trước khi stage bắt đầu. Nhưng đừng đọc thành "người viết YAML không thể qua mặt". Người sửa YAML vẫn có thể <strong>trỏ job sang một environment khác không có cổng duyệt</strong>, hoặc <strong>sang một service connection khác</strong>. Cổng chỉ có sức khi đi cùng ba lớp:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pipeline permissions (trên environment và connection)</span><span class="lz-v">Chỉ pipeline được cấp quyền rõ ràng mới dùng được tài nguyên đó; YAML trỏ sang environment hay connection chưa cấp quyền cho pipeline này thì bị chặn. Đừng bật "Open access" cho mọi pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">Required template (check ở environment/connection)</span><span class="lz-v">Bắt pipeline phải <code>extends</code> một template chuẩn ở repo riêng; không extends thì lần chạy thất bại. Các bước bắt buộc (quét, smoke) được gài trong template.</span></div>
<div class="lz-layer"><span class="lz-k">Branch policy cho tệp YAML và cho main</span><span class="lz-v">Sửa YAML phải qua PR có người thứ hai duyệt và Build validation; không ai đẩy thẳng để gỡ lớp bên trên.</span></div>
</div>
<p>Cách nhớ: environment/connection là <em>cổng</em>; Pipeline permissions là <em>danh sách ai được tới cổng</em>; Required template bắt mọi người <em>đi đúng lối</em>; branch policy bắt mọi thay đổi <em>lối đi</em> phải có người thứ hai nhìn.</p>
<p>Còn các bước cấu hình ở giao diện (tên mục có thể lệch nhẹ theo phiên bản giao diện):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở environment</span><span class="lz-d">Pipelines → Environments → <code>labflow-production</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thêm Approvals</span><span class="lz-d">Approvals and checks → Approvals: chọn một nhóm người duyệt, đặt <strong>Timeout</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thêm check khác</span><span class="lz-d">Branch control (chỉ <code>refs/heads/main</code>) và Required template.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giới hạn pipeline</span><span class="lz-d">Security → Pipeline permissions: chỉ pipeline LabFlow; làm tương tự ở service connection production.</span></div>
</div>
<p>Hai điều về lúc chờ duyệt. <strong>Một</strong>, job <code>swap</code> đang chờ không giữ agent: tài liệu approvals (cập nhật 03/12/2026) mô tả pipeline "tạm dừng trước mỗi stage và chờ mọi check xong", nên lúc đó chưa có agent nào được giao. Trang không nói thẳng về parallel job, vì vậy coi đây là suy luận và kiểm trên tổ chức của bạn (lúc đang chờ, xem Organization settings → Parallel jobs). <strong>Hai</strong>, phải đặt <strong>Timeout</strong> cho approval: tài liệu nói nếu không ai duyệt trong thời hạn đó, stage bị đánh dấu <em>skipped</em>; trang không nêu giá trị mặc định, nên hãy đặt rõ (ví dụ một hai ngày làm việc) để một lần chạy bị bỏ quên không nằm treo mãi.</p>
<div class="callout warn"><p><strong>Chưa kiểm trong bài:</strong> máy soạn không có tổ chức Azure DevOps nên bài <strong>không có</strong> ảnh chụp màn hình Approval, cũng không có log thật của bước "Smoke test slot staging" hay của lần chờ duyệt. Thứ có thật là output <code>smoke.sh</code> chạy trên máy soạn ở trên (cùng script, cùng các dòng <code>/healthz -&gt; …</code>, <code>ĐẠT</code>) và các sơ đồ. <strong>Đạt khi</strong> trên máy bạn: màn hình Approval hiện đúng nhóm người duyệt và Timeout bạn đặt, và log bước smoke có các dòng nêu ở mục smoke test.</p></div>
<p>Một thói quen đáng có trước khi bấm duyệt: mở URL slot staging, đọc kết quả smoke, và nhìn work item. Người duyệt mù thì cổng chỉ là nghi thức.</p>
<p>Để pipeline không "trôi" về kiểu sai theo thời gian, nhiều đội đặt thêm một bộ kiểm quy tắc chạy ở PR. Đây là bản nhỏ của bài, viết bằng Node, đọc YAML bằng js-yaml và áp bảy quy tắc tự đặt. Chạy nó trên tệp tốt và tệp sai cố ý:</p>
<div class="callout warn"><p><strong>MÔ PHỎNG bộ kiểm tự viết, không phải công cụ của Azure DevOps.</strong> Nó chỉ kiểm cú pháp YAML và bảy quy tắc dưới; <strong>không</strong> kiểm task có tồn tại, biến có được định nghĩa, hay service connection có quyền gì. Quy tắc R2 so <em>tên biến</em> của connection, không giải biến ra giá trị.</p></div>
<div class="out">## azure-pipelines.yml
ĐẠT   R1 job đưa gói lên web app là deployment job có environment
ĐẠT   R2 staging và production không chung service connection
ĐẠT   R3 task ghim @N và không có :latest
ĐẠT   R4 không có bí mật gõ thẳng vào YAML
ĐẠT   R5 stage deploy không dựng lại gói
ĐẠT   R6 có smoke test ở staging và production
ĐẠT   R7 stage production có đường quay lui
Kết quả: 7/7 quy tắc đạt
## xau/azure-pipelines-xau.yml
LỖI   R1 job đưa gói lên web app là deployment job có environment  &lt;- DeployStaging/staging
LỖI   R2 staging và production không chung service connection  &lt;- sc-labflow-all
LỖI   R3 task ghim @N và không có :latest  &lt;- SomeVendorTask, có :latest
LỖI   R4 không có bí mật gõ thẳng vào YAML  &lt;- clientSecret
LỖI   R5 stage deploy không dựng lại gói  &lt;- 1 bước build trong stage deploy
LỖI   R6 có smoke test ở staging và production  &lt;- staging, prod
LỖI   R7 stage production có đường quay lui  &lt;- không thấy
Kết quả: 0/7 quy tắc đạt</div>
<p>Thấy tệp sai đỏ cả bảy quy tắc: deploy bằng job thường (không environment ⇒ không có cổng), dùng chung một connection cho staging và production, task không ghim phiên bản, ảnh <code>:latest</code>, <code>clientSecret</code> gõ thẳng vào YAML, build lại trong stage deploy, không smoke, không quay lui. Mỗi dòng là một câu chuyện sự cố có thật ở đâu đó.</p>

<h3>Quay lui trên App Service: swap lần nữa, và thứ swap không lùi được</h3>
<p>Theo trang tài liệu staging slot của App Service, swap <strong>hoán đổi</strong> nội dung hai slot; sau swap, bản cũ nằm ở slot staging. Nên quay lui chỉ là swap thêm một lần — đó là việc job <code>rollback</code> làm, và nó nhanh vì không build lại, không tải lại.</p>
<p>Nhưng swap không lùi được mọi thứ. Mã và các cài đặt thông thường (app settings, connection strings) <strong>đi theo nội dung</strong> hai slot; riêng cài đặt được đánh dấu <strong>slot setting</strong> thì ở lại slot (xem ngay dưới). Còn cơ sở dữ liệu thì không nằm trong slot. Nếu bản mới đã <em>migrate</em> (đổi cấu trúc bảng) rồi, lùi mã về bản cũ có thể gặp CSDL mà bản cũ không hiểu. Mô phỏng dưới đây cho thấy hai kiểu migration:</p>
<div class="callout warn"><p><strong>MÔ PHỎNG, không phải App Service thật.</strong> Giữ đúng một quy tắc: swap hoán đổi nội dung hai slot; phần C mô phỏng thêm "slot setting" (cài đặt dính slot). <strong>Bỏ qua</strong> warm-up và traffic routing. Phần A/B giả định hai slot dùng chung một CSDL cho gọn; phần schema là mô hình đơn giản của kỹ thuật "mở rộng rồi mới thu hẹp" (expand/contract).</p></div>
<div class="out">
### A. migration chỉ thêm cột mới (tương thích hai chiều)
0. trước deploy                                production=v1  staging=null  schema=1
1. deploy v2 vào staging + migrate schema 2    production=v1  staging=v2  schema=2
2. swap: v2 lên production                     production=v2  staging=v1  schema=2
   smoke production: ĐỎ -&gt; quay lui
3. swap lần nữa: v1 trở lại production         production=v1  staging=v2  schema=2
   v1 + schema 2: v1 chạy được (migration chỉ THÊM cột/bảng)

### B. migration đổi tên cột (v1 không biết tên mới)
0. trước deploy                                production=v1  staging=null  schema=1
1. deploy v2 vào staging + migrate schema 2    production=v1  staging=v2  schema=2
2. swap: v2 lên production                     production=v2  staging=v1  schema=2
   smoke production: ĐỎ -&gt; quay lui
3. swap lần nữa: v1 trở lại production         production=v1  staging=v2  schema=2
   v1 + schema 2: v1 LỖI: cột nó cần đã bị đổi tên/xoá ở schema 2

### C1. chuỗi kết nối được đánh dấu slot setting (ở lại slot)
   trước swap:
   production = v1 + DB-prod   staging = v2 + DB-staging
   sau swap:
   production = v2 + DB-prod   staging = v1 + DB-staging
   =&gt; production vẫn trỏ DB production

### C2. chuỗi kết nối KHÔNG đánh dấu (đi theo nội dung)
   trước swap:
   production = v1 + DB-prod   staging = v2 + DB-staging
   sau swap:
   production = v2 + DB-staging   staging = v1 + DB-prod
   =&gt; production đang trỏ DB STAGING (cài đặt đi theo mã)</div>
<p>Kiểu A (chỉ <strong>thêm</strong> cột mới) lùi được. Kiểu B (<strong>đổi tên</strong> cột) thì mã cũ vỡ ngay sau khi lùi. Cách phòng: tách migration thành hai lần phát hành (thêm cột mới và ghi cả hai, rồi lần sau mới bỏ cột cũ) — bạn đã học trọn ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">deploy-vps 5.2</a> và vì sao có "cú lùi nói dối" ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-2-lui-noi-doi">6.2</a>. Ngày 03/07/2026 cuongthai.com từng thấy feed trả 500 vì schema đi sau ảnh mới: cùng họ lỗi.</p>
<h4>Cài đặt dính slot (slot setting) và warm-up khi swap</h4>
<p>Theo trang staging slot của App Service (cập nhật 25/11/2026): mặc định app settings và connection strings <em>đi theo nội dung</em> khi swap. Muốn một giá trị ở lại slot, bạn đánh dấu nó là <strong>slot setting</strong> (ô "Deployment slot setting" khi sửa cài đặt). Một số thứ không bao giờ đi theo swap, ví dụ custom domain, scale settings, managed identity, virtual network integration. Quy tắc thực hành: chuỗi kết nối CSDL và biến kiểu <code>APP_ENV</code> phải là slot setting, <strong>mỗi slot một giá trị</strong>. Khi đó mã v2 sang slot production sẽ nhận giá trị của production. Phần C của mô phỏng ở trên cho thấy cả hai cách:</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — staging trỏ DB production (hoặc production trỏ DB staging).</strong> Có hai chiều sai. (1) Slot staging được dựng bằng cách sao chép cấu hình từ production, hoặc ai đó điền chuỗi kết nối production vào staging: khi đó <em>smoke test staging đang chọc vào dữ liệu thật</em>, và mọi migration chạy lúc deploy staging đổi luôn schema của production trước cả khi duyệt. (2) Chuỗi kết nối staging <em>không</em> được đánh dấu slot setting: sau swap nó đi theo mã sang production, và production trỏ DB staging (ca C2); swap lần nữa để quay lui lại đảo ngược, nên triệu chứng "lúc có dữ liệu lúc không" khó hiểu. Cách tránh: mỗi slot một chuỗi kết nối riêng, đều đánh dấu slot setting; và smoke test chỉ dùng route đọc (GET) như <code>smoke.sh</code>. Trang tài liệu không nói gì riêng về việc staging dùng chung DB production, nên đây là điều bạn tự kiểm trong cấu hình của mình.</p></div>
<p><strong>Warm-up khi swap.</strong> Swap không đổi biển ngay lập tức. Theo cùng trang tài liệu, App Service áp các slot setting của slot đích lên slot nguồn (việc này làm các instance khởi động lại), chờ khởi động xong, rồi warm-up: chạy <code>applicationInitialization</code> nếu bạn khai, nếu không thì gửi một request HTTP tới gốc của ứng dụng; nó chờ warm-up xong rồi mới đổi routing. Nếu một instance không khởi động lại được thì swap bị huỷ. Hệ quả: swap tốn thời gian chứ không tức thì (có thêm một lần khởi động với cài đặt của production), job <code>swap</code> đỏ thì production chưa bị chạm, và staging xanh chưa chứng minh production xanh vì lúc swap app chạy với slot setting khác. Đó là lý do vẫn có smoke test production sau swap. Đường warm-up có thể chỉnh bằng các app setting như <code>WEBSITE_SWAP_WARMUP_PING_PATH</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng "có rollback" là đã an toàn.</strong> Lùi mã không lùi dữ liệu. Ngày 31/01/2017, GitLab.com xoá nhầm dữ liệu trên máy CSDL chính khi xử lý một sự cố nhân bản, mất vĩnh viễn thay đổi dữ liệu trong khoảng 17:20–00:00 UTC; bản snapshot dùng được là bản một kỹ sư tạo tay khoảng sáu giờ trước, còn nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng (postmortem chính thức của GitLab). Bài học: sao lưu chỉ có giá trị khi đã diễn tập phục hồi. Pipeline của bạn nên coi "lùi mã" và "phục hồi dữ liệu" là hai việc, hai runbook (bài 12.3).</p></div>

<h3>Biến thể AKS: rollout, chờ, và undo</h3>
<p>Nếu khách yêu cầu Kubernetes thay vì App Service, không có slot. Kubernetes dùng <strong>rolling update</strong>: thay Pod cũ bằng Pod mới từng chút một, và chỉ coi Pod mới là sẵn sàng khi <em>readiness probe</em> (phép thử "đã sẵn sàng nhận khách chưa") qua. Cụm, ingress và workload identity đã dạy ở 5.2–5.3 và khoá <a href="/courses/kubernetes">kubernetes</a> (đang soạn); ở đây chỉ phần pipeline.</p>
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
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: labflow-api
          image: acrlabflowlab.azurecr.io/labflow-api:0000000
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /healthz
              port: 3000
            periodSeconds: 5
            failureThreshold: 3</code></pre>
<p>Hai dòng quan trọng: <code>maxUnavailable: 0</code> (không hạ Pod cũ khi Pod mới chưa sẵn sàng) và <code>maxSurge: 1</code> (cho phép dư một Pod khi đang đổi). Cộng với <code>readinessProbe</code> trỏ <code>/healthz</code>, một bản hỏng sẽ <strong>kẹt</strong> ở Pod mới thay vì tràn ra hết các Pod. Phần pipeline: đổi ảnh sang đúng SHA, chờ rollout, và nếu hỏng thì <code>undo</code> trong hook <code>on: failure</code> của deployment job (hook có trong tài liệu "deployment jobs", đọc 10/12/2026).</p>
<pre><code class="language-yaml"># Đoạn thay thế stage DeployStaging/DeployProd khi chạy trên AKS (xem bài 5.3 cho cụm, ingress, workload identity).
stages:
  - stage: DeployAks
    displayName: Rollout lên AKS, quay lui nếu hỏng
    jobs:
      - deployment: rollout
        environment: labflow-aks-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: Kubernetes@1
                  displayName: Đổi ảnh sang đúng commit vừa build
                  inputs:
                    connectionType: Azure Resource Manager
                    azureSubscriptionEndpoint: sc-labflow-staging
                    azureResourceGroup: rg-labflow-lab
                    kubernetesCluster: aks-labflow-lab
                    namespace: labflow
                    command: set
                    arguments: image deployment/labflow-api labflow-api=acrlabflowlab.azurecr.io/labflow-api:$(Build.SourceVersion)
                - task: Kubernetes@1
                  displayName: Chờ rollout xong (hết hạn thì lỗi)
                  inputs:
                    connectionType: Azure Resource Manager
                    azureSubscriptionEndpoint: sc-labflow-staging
                    azureResourceGroup: rg-labflow-lab
                    kubernetesCluster: aks-labflow-lab
                    namespace: labflow
                    command: rollout
                    arguments: status deployment/labflow-api --timeout=180s
            on:
              failure:
                steps:
                  - task: Kubernetes@1
                    displayName: Quay lui về bản trước
                    inputs:
                      connectionType: Azure Resource Manager
                      azureSubscriptionEndpoint: sc-labflow-staging
                      azureResourceGroup: rg-labflow-lab
                      kubernetesCluster: aks-labflow-lab
                      namespace: labflow
                      command: rollout
                      arguments: undo deployment/labflow-api</code></pre>
<div class="out">$ kubectl rollout undo --help (đầu)
Roll back to a previous rollout.

Examples:
  # Roll back to the previous deployment
  kubectl rollout undo deployment/abc
  
  # Roll back to daemonset revision 3
  kubectl rollout undo daemonset/abc --to-revision=3
  

$ kubectl rollout status --help (dòng --timeout)
    --timeout=0s:
	The length of time to wait before ending watch, zero means never. Any other values should contain a corresponding time unit (e.g. 1s, 2m, 3h).</div>
<p>Phần trên là output thật của <code>kubectl</code> client trên máy soạn: <code>rollout undo</code> quay về bản trước, và <code>rollout status --timeout</code> là thứ khiến bước pipeline <strong>không chờ vô hạn</strong> (mặc định <code>0s</code> nghĩa là chờ mãi). Hết hạn mà chưa xong thì bước lỗi, hook <code>on: failure</code> chạy.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm AKS):</strong> <code>kubectl set image</code>, <code>rollout status</code> và <code>rollout undo</code> với cụm thật; ngay cả <code>kubectl create --dry-run=client</code> vẫn cần nói chuyện với một API server để nhận diện kiểu tài nguyên nên bài chỉ dùng js-yaml đọc lại tệp (đã in ở trên). Trên máy bạn cần thấy <code>deployment "labflow-api" successfully rolled out</code> khi xanh; khi cố tình đặt ảnh sai, Pod mới ở trạng thái chưa sẵn sàng, bước chờ hết hạn và bước "Quay lui về bản trước" chạy. <strong>Đạt khi</strong> <code>kubectl rollout history deployment/labflow-api -n labflow</code> cho thấy bạn đã lùi và Pod cũ vẫn phục vụ.</p></div>
<table><thead><tr><th></th><th>App Service slot swap</th><th>AKS rolling update</th></tr></thead><tbody>
<tr><td>Thử bản mới trước khi khách thấy</td><td>Có: slot staging có hostname riêng</td><td>Không sẵn; cần thêm namespace/canary (bài 9.5 nói canary)</td></tr>
<tr><td>Cách lùi</td><td>Swap lần nữa (đổi biển lại)</td><td><code>kubectl rollout undo</code> (thay Pod ngược lại)</td></tr>
<tr><td>Chốt an toàn</td><td>Smoke test trên slot + warm-up</td><td>Readiness probe + <code>maxUnavailable: 0</code></td></tr>
<tr><td>Độ nặng vận hành</td><td>Thấp</td><td>Cao hơn (cụm, node, manifest)</td></tr>
</tbody></table>

<h3>Chạy thử từng bước trên tài khoản của bạn</h3>
<p><strong>Cần có:</strong> tổ chức Azure DevOps và ngân sách (bài 0.1), hạ tầng LabFlow ở <code>rg-labflow-lab</code> từ <a href="/courses/azure-devops/learn?lessonSlug=azd-12-1-ha-tang">bài 12.1</a>, và hai service connection không bí mật <code>sc-labflow-staging</code>, <code>sc-labflow-prod</code> tạo theo <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a> (mỗi cái có quyền Contributor ở <code>rg-labflow-lab</code> là đủ cho lab). <strong>Tốn tiền thật:</strong> slot cần plan bậc Standard trở lên; xem giá ở trang giá chính thức của App Service trước khi làm, và nhớ bước dọn ở cuối.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB trên tài khoản Azure của BẠN (tốn tiền thật: plan bậc Standard có slot). Cần: lab dựng ở bài 12.1 (rg-labflow-lab), service connection ở bài 9.4.
set -euo pipefail

RG=rg-labflow-lab
APP=app-labflow-lab-HAUTO   # thay bằng tên web app thật (az webapp list -g "$RG" --query "[].name" -o tsv)
PLAN=plan-labflow-lab

# 1) Slot cần plan bậc Standard trở lên: nâng plan, rồi tạo slot staging
az appservice plan update -g "$RG" -n "$PLAN" --sku S1
az webapp deployment slot create -g "$RG" -n "$APP" --slot staging

# 2) Hostname KHÔNG ghép tay: App Service mới thường bật "unique default hostname" (dạng app-xxxx.region-01.azurewebsites.net). Hỏi Azure.
STG_HOST="$(az webapp show -g "$RG" -n "$APP" --slot staging --query defaultHostName -o tsv)"
PRD_HOST="$(az webapp show -g "$RG" -n "$APP" --query defaultHostName -o tsv)"
# Sau khi pipeline chạy xong lần đầu: xem bản nào đang ở đâu
curl -s "https://$STG_HOST/version"; echo
curl -s "https://$PRD_HOST/version"; echo

# 3) Quay lui bằng tay (đúng điều job rollback làm): swap lần nữa
az webapp deployment slot swap -g "$RG" -n "$APP" --slot staging --target-slot production</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az appservice plan update</code> trả về JSON có SKU đã đổi sang <code>S1</code>; <code>az webapp deployment slot create</code> trả về một slot tên <code>staging</code> với hostname mặc định của slot. Đừng tự ghép dạng <code>&lt;tên-app&gt;-staging.azurewebsites.net</code>: app tạo mới thường bật "unique default hostname" nên Azure có thể thêm hậu tố ngẫu nhiên và vùng. Lệnh <code>az webapp show … --slot staging --query defaultHostName</code> (đã có trong <code>lab.sh</code>) trả giá trị thật. Hai lệnh <code>curl</code> sau lần chạy pipeline đầu tiên cho thấy hai JSON <code>version.json</code> khác nhau (staging và production) cho tới khi swap. <strong>Đạt khi</strong> sau swap, <code>/version</code> ở production khai đúng SHA của commit trên main.</p></div>
<ol>
<li>Chạy hai lệnh đầu của <code>lab.sh</code> (nâng plan, tạo slot), thay <code>HAUTO</code> bằng hậu tố thật.</li>
<li>Đưa vào repo: <code>azure-pipelines.yml</code> ở gốc; <code>smoke.sh</code> thành <code>scripts/smoke.sh</code>; app có endpoint <code>/healthz</code>, <code>/version</code> (đọc <code>version.json</code>) và hai route cốt lõi của bạn (sửa danh sách trong <code>smoke.sh</code>).</li>
<li>Tạo biến pipeline <code>GITLEAKS_SHA256</code> bằng giá trị lấy từ tệp checksum trên trang release của gitleaks v8.30.1 (không chép từ bài này), và đối chiếu tên tệp <code>gitleaks_8.30.1_linux_x64.tar.gz</code> trong bước tải với đúng tên trên trang release đó. Quên bước này thì bước gitleaks dừng với thông báo "Biến GITLEAKS_SHA256 chưa tạo…"; nếu bạn tự viết <code>$(GITLEAKS_SHA256)</code> thẳng trong thân script thì sẽ gặp lỗi khó đọc <code>command not found</code> (xem bẫy macro ở mục Stage Build).</li>
<li>Tạo hai environment <code>labflow-staging</code>, <code>labflow-production</code>; thêm Approval cho production (bài 9.5).</li>
<li>Tạo pipeline từ YAML, chạy từ <code>main</code>. Xem Build xanh (log gitleaks phải báo số commit bằng cả lịch sử, không phải 1), Staging xanh (đọc log bước "Lấy hostname thật của slot staging" và bước smoke), rồi <em>dừng chờ duyệt</em>.</li>
<li>Bấm duyệt. Xem job <code>swap</code>, <code>verify</code> xanh, <code>rollback</code> mờ (Skipped).</li>
<li><strong>Diễn tập quay lui:</strong> chạy lại với tham số <code>forceProdFail = true</code>. Staging vẫn xanh, sau duyệt <code>verify</code> đỏ vì SHA không khớp <code>deadbeef</code>, <code>rollback</code> chạy, production trở về bản trước. Kiểm bằng <code>/version</code>.</li>
<li>Chạy lại từ một nhánh tính năng bằng <em>Run pipeline</em> (nhánh này không tự chạy vì YAML chỉ có <code>trigger: main</code>): đối chiếu với ca 2 của bộ mô phỏng (stage deploy bị bỏ qua). Muốn nhánh tự chạy khi push, thêm nó vào <code>trigger.branches.include</code>; muốn chạy khi mở PR, đặt Build validation. Nếu thực tế khác mô phỏng, <strong>thực tế đúng</strong>; hãy ghi lại chỗ lệch.</li>
</ol>
<p><strong>Dọn lab (bắt buộc):</strong> thùng riêng nên một lệnh xoá hết.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# DỌN LAB: xoá cả resource group (web app, slot, plan, mọi thứ trong thùng). Không hoàn tác được.
set -euo pipefail
az group delete --name rg-labflow-lab --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> lệnh trả quyền điều khiển ngay (vì <code>--no-wait</code> cho việc xoá chạy nền); sau ít phút <code>az group exists --name rg-labflow-lab</code> trả <code>false</code>. <strong>Đạt khi</strong> mục Cost Management không còn tài nguyên mới phát sinh. Slot và plan bậc S1 tính tiền theo plan nên đừng để qua đêm.</p></div>

<h3>Với cuongthai.com (một VPS + Compose + script): đang làm thế nào, khi nào mới đáng dùng?</h3>
<p>Bạn đã có bản làm tay của <strong>cả ba</strong> việc: build ảnh ở máy nhà (stage Build), VPS kéo ảnh rồi tráo container (deploy), smoke-test gọi các route GET cốt lõi và coi 404 là hỏng (smoke). Sau các sự cố 03/07 và 06/07/2026 bạn bỏ deploy-khi-push, chỉ chạy script bằng tay theo trình tự cố định, và chốt SHA lúc bắt đầu sau sự cố 23/09. Với <strong>một người, một VPS, một môi trường</strong>, thế là đủ và rẻ hơn mọi thứ trong bài này; đừng kéo pipeline nhiều stage vào chỉ vì nó "chuyên nghiệp".</p>
<p>Pipeline Azure bắt đầu đáng khi có ít nhất một trong: <strong>nhiều người</strong> cùng được phép phát hành (cần khoá để không đua nhau), <strong>khách hàng đòi dấu vết</strong> "ai duyệt production lúc nào, bản nào" (environment ghi lịch sử), <strong>tách quyền</strong> (người viết mã không được tự đẩy production), hoặc <strong>nhiều môi trường</strong> giống nhau. Cái bạn lấy từ bài này về cuongthai.com ngay hôm nay, không cần Azure: thêm endpoint <code>/version</code> vào backend và so SHA trong smoke-test hiện có.</p>

<h3>Góc kẻ xấu: pipeline là một cái chìa khoá có chân</h3>
<p>Ai sửa được pipeline thì đẩy được mã vào production. Ba đường hay gặp: <strong>sửa YAML trong một PR</strong> để bỏ stage kiểm hoặc trỏ sang connection khác (chặn bằng branch policy + cổng ở environment + Pipeline permissions + required template, không bằng niềm tin); <strong>tải công cụ rồi chạy luôn</strong> như vụ Codecov ở trên (chặn bằng ghim phiên bản + kiểm băm); <strong>bí mật gõ vào YAML hoặc lọt log</strong> (chặn bằng service connection không bí mật và gitleaks). Bài 9.7 đã đi sâu từng lớp; ở đây bạn thấy chúng cùng nằm trong một pipeline.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Smoke test staging đỏ?</strong> Stage DeployProd bị bỏ qua (ca 4), production không bị chạm. Sửa, merge lại, lần chạy mới.</li>
<li><strong>Người duyệt không bấm?</strong> Job <code>swap</code> không chạy khi chưa có duyệt nên production không bị chạm; khi hết <strong>Timeout</strong> của approval thì stage bị đánh dấu skipped (trang approvals); trang không nêu mặc định nên bạn tự đặt, và kiểm cách lần chạy hiển thị trên lần chạy thật của bạn (bài 9.5).</li>
<li><strong>Hai lần merge sát nhau?</strong> Hai run đua cùng slot staging. Dùng <code>lockBehavior</code> ở stage (bài 9.5) để xếp hàng; đây đúng là họ lỗi đua deploy của 03/07/2026.</li>
<li><strong>Chính job rollback cũng hỏng?</strong> Không có lưới thứ ba tự động: người trực làm bằng tay <code>az webapp deployment slot swap</code> (có trong <code>lab.sh</code>) theo runbook. Bài 12.3 diễn tập đúng việc này.</li>
<li><strong>Chạy test tải vào slot staging?</strong> Slot nằm cùng App Service plan với production nên có thể chiếm tài nguyên của production; đừng bắn tải mạnh vào staging khi chung plan.</li>
<li><strong>Muốn dừng ở staging cho khách xem?</strong> Environment production có cổng duyệt: cứ để chờ, hoặc từ chối.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Pipeline YAML <strong>nằm trong repo</strong>, đổi qua PR có người review; phần dùng chung viết thành <strong>template</strong> trong repo riêng (bài 9.2), để 20 dịch vụ cùng một khuôn.</li>
<li>Environment production có <strong>duyệt</strong> (kèm Timeout) và <strong>giới hạn nhánh</strong>, cùng Pipeline permissions chỉ cho đúng pipeline; người duyệt là nhóm (group), không phải một cá nhân.</li>
<li>Service connection <strong>không bí mật</strong> (workload identity federation), mỗi môi trường một cái, quyền tối thiểu ở đúng resource group.</li>
<li>Mọi tài nguyên có <strong>tag</strong> chủ sở hữu/môi trường/chi phí; <strong>ngân sách + cảnh báo</strong> theo subscription; policy Azure chặn cấu hình sai.</li>
<li>Từ bản đang chạy lần ngược: <code>/version</code> → SHA → commit → PR → work item. Khách outsourcing hay yêu cầu truy vết kiểu này (Boards, bài 8.2–8.3).</li>
<li>Tuần đầu, intern thường chỉ có quyền <strong>Reader</strong> hoặc <strong>Contributor</strong> ở một resource group của khách và quyền xem pipeline; việc đầu tiên thường là đọc log một lần chạy đỏ và nói "vỡ ở stage nào, vì sao" — bài này dạy bạn đọc ngay được.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher) — "CI khác CD thế nào, và vì sao build một lần?"</strong><br>Mẫu: CI là tự động build và test mỗi khi mã đổi để biết có vỡ không; CD là tự động đưa bản đã qua kiểm lên môi trường, có thể kèm duyệt tay. Build một lần để thứ đã thử ở staging <em>chính là</em> thứ lên production; build lại mỗi nơi thì có thể ra hai bản khác nhau.<br>Đào sâu: "vậy làm sao biết production đang chạy bản nào?" → app khai SHA qua <code>/version</code>. <br>Lỗi hay gặp: nói "CD là deploy tự động" mà quên cổng duyệt và smoke; hoặc build lại ở từng stage.</p>
<p><strong>2 (fresher) — "Pipeline deploy lên Azure mà không lưu bí mật thế nào?"</strong><br>Mẫu: service connection dùng workload identity federation: pipeline xin token ngắn hạn từ Entra ID dựa trên một federated credential, không có client secret sống lâu để lộ (bài 9.4).<br>Đào sâu: "federated credential khớp những trường nào?" → issuer, subject, audience phải khớp đúng.<br>Lỗi hay gặp: nói "để secret trong biến pipeline đánh dấu bí mật" — vẫn là bí mật sống lâu.</p>
<p><strong>3 (1–2 năm) — "Production hỏng sau deploy, bạn làm gì?"</strong><br>Mẫu: lùi bằng cách đã chuẩn bị sẵn: với App Service là swap lần nữa, với AKS là <code>rollout undo</code>; rồi xem lỗi ở staging. Smoke production tự phát hiện và chạy job lùi.<br>Đào sâu: "nếu bản mới đã đổi tên cột CSDL?" → mã lùi nhưng schema không lùi nên phải phát hành theo kiểu mở rộng rồi thu hẹp, hai lần.<br>Lỗi hay gặp: coi rollback là thuốc tiên, quên dữ liệu.</p>
<p><strong>4 (3+ năm) — "Thiết kế pipeline cho 15 dịch vụ, kiểm soát production thế nào?"</strong><br>Mẫu: template dùng chung đặt ở repo riêng; kiểm soát bằng thứ <em>nằm ngoài YAML</em>: branch policy, check của environment/service connection (kể cả required template), tách quyền, ghim phiên bản task, quét bí mật; mỗi dịch vụ có smoke và đường lùi riêng.<br>Đào sâu: "làm sao ngăn người viết YAML bỏ cổng?" → cổng nằm ở environment nên xoá khỏi YAML không tắt được nó, nhưng người sửa YAML có thể trỏ sang environment hoặc connection khác; vì vậy phải kèm Pipeline permissions (chỉ pipeline được cấp quyền mới dùng được), Required template, và branch policy cho chính tệp YAML.<br>Lỗi hay gặp: chỉ nói "viết thêm bước kiểm trong YAML" — kiểm trong YAML thì chính người đó xoá được.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>labflow-smoke/app</code>, lưu <code>smoke.sh</code> và <code>app/server.mjs</code> từ bài; <code>chmod +x smoke.sh</code>.</li>
<li>Terminal 1: <code>node app/server.mjs 20450 ok a1b2c3d 60</code>. Terminal 2: <code>./smoke.sh http://127.0.0.1:20450 a1b2c3d 5 1</code>. Phải ra <code>ĐẠT</code> và mã thoát 0 (<code>echo $?</code>).</li>
<li>Tắt server, chạy lại với chế độ <code>wrong-version</code> rồi <code>missing-route</code> rồi <code>broken</code>; mỗi lần ghi mã thoát và dòng <code>KHÔNG ĐẠT</code>.</li>
<li>Sửa <code>smoke.sh</code>: thêm một route thứ ba mà server không có (ví dụ <code>/api/v1/devices</code>) vào vòng <code>for path</code>, chạy với chế độ <code>ok</code> và giải thích vì sao smoke đỏ dù mọi thứ khác xanh.</li>
<li>Nếu có <code>shellcheck</code> (<code>brew install shellcheck</code> hoặc tải từ trang chính thức), chạy <code>shellcheck smoke.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn có bốn mã thoát khớp (0 cho <code>ok</code>, 1 cho ba chế độ lỗi) và giải thích được ba kiểu hỏng nào mà chỉ kiểm <code>/healthz</code> sẽ bỏ lọt.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Smoke test (kiểm tra khói)</span><span class="v">Vài lệnh gọi nhanh vào bản vừa deploy để biết nó sống và đúng bản.</span></div>
<div class="kv"><span class="k">Build once (build một lần)</span><span class="v">Tạo một gói duy nhất và đưa chính nó qua mọi môi trường.</span></div>
<div class="kv"><span class="k">Deployment slot (phòng chờ)</span><span class="v">Bản chạy thứ hai của web app với hostname riêng, dùng để thử rồi đổi biển.</span></div>
<div class="kv"><span class="k">Swap (đổi biển)</span><span class="v">Hoán đổi nội dung hai slot; swap lần nữa là quay lui.</span></div>
<div class="kv"><span class="k">Rollback (quay lui)</span><span class="v">Đưa production về bản trước; lùi mã không lùi dữ liệu.</span></div>
<div class="kv"><span class="k">Readiness probe (phép thử sẵn sàng)</span><span class="v">Kiểm của Kubernetes: Pod đã nhận khách được chưa; chặn bản hỏng lan ra.</span></div>
<div class="kv"><span class="k">Condition (điều kiện chạy)</span><span class="v">Biểu thức quyết định stage/job có chạy; mặc định là mọi phụ thuộc thành công.</span></div>
<div class="kv"><span class="k">Expand/contract (mở rộng rồi thu hẹp)</span><span class="v">Phát hành migration hai lần để mã cũ vẫn chạy được với schema mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Pipeline tốt là chuỗi bằng chứng: Build chứng minh mã đúng, staging chứng minh chạy được, duyệt chứng minh con người đồng ý, smoke production chứng minh khách dùng được.</li>
<li>Build một lần và để app khai SHA qua <code>/version</code>: nhờ vậy biết chắc bản nào đang chạy.</li>
<li>Smoke test phải kiểm cái đang chạy (đúng bản, route cốt lõi), không chỉ <code>/healthz</code>; có thử lại để khỏi đỏ oan.</li>
<li>Quay lui trên App Service là swap lần nữa, trên AKS là <code>rollout undo</code>; điều kiện job rollback phải đòi swap thành công trước.</li>
<li>Lùi mã không lùi dữ liệu: migration phải tương thích hai chiều, và sao lưu phải đã diễn tập phục hồi.</li>
<li>Với một VPS và một người, script + smoke-test + SHA là đủ; pipeline nhiều stage đáng khi có nhiều người, cần dấu vết duyệt hoặc tách quyền.</li>
</ul>
<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/conditions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Specify conditions (Azure Pipelines)</span><span class="lc-sub">Quy tắc <code>succeeded()</code>, <code>failed()</code>, <code>dependencies.…result</code> mà bộ mô phỏng bám theo.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/deployment-jobs" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Deployment jobs</span><span class="lc-sub">Chiến lược runOnce/rolling/canary và các hook, trong đó có <code>on: failure</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Staging environments in App Service</span><span class="lc-sub">Slot, swap và quay lui bằng swap lần nữa — nguồn của phần "đổi biển".</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/library/connect-to-azure" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Connect to Azure with a service connection</span><span class="lc-sub">Workload identity federation: deploy mà không giữ bí mật sống lâu.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem 31/01/2017</span><span class="lc-sub">Vì sao sao lưu phải diễn tập phục hồi: lùi mã không cứu được dữ liệu.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Script tải từ internet trong CI bị sửa: bài học ghim phiên bản và kiểm băm.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ quét bí mật trong lịch sử git dùng trong stage Build.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Operate and hand over: dashboards, alerts, runbook, cost report|||12.3 — Vận hành và bàn giao: dashboard, cảnh báo, runbook, báo cáo chi phí",
      slug: "azd-12-3-van-hanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Diễn tập một sự cố và đo bốn con số của nó, đọc báo cáo chi phí của lab, rồi đóng gói bàn giao LabFlow sao cho người nhận không phải hỏi lại và máy kiểm được.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Capstone: LabFlow on Azure</span>
<h2>A system that runs is not finished: rehearse an incident, read the lab's real bill, and hand over as if to a client</h2>
<p class="lead">Lesson 12.1 built the infrastructure and lesson 12.2 built the deploy line. This lesson does the part newcomers skip: <strong>operating</strong> (a dashboard that shows how the system is doing, alerts that call the right person, a runbook that tells that person what to do) and <strong>handing over</strong> (a package of documents a stranger can pick up and run). By the end you can build a purposeful dashboard catalog, rehearse an incident and measure its four numbers, produce a cost report you can send to a client, and assemble a handover package that a machine can check.</p>

<h3>Scenario: your team lead goes on leave for two weeks (hypothetical)</h3>
<p>In your third week of OJT (the Vietnamese university internship), your team lead says: "I'm away for two weeks. You look after LabFlow." That afternoon the client's representative sends three questions: <strong>"If the system goes down tonight, who gets called, and what do they do?"</strong>, <strong>"How much have we spent this month, and what will the month-end figure be?"</strong>, and <strong>"If you are moved to another project next week, who can take over without asking you?"</strong></p>
<p>Those three questions are the three parts of this lesson: incident rehearsal, cost report, handover documents. If you cannot answer them, the system "runs" but cannot yet be "operated".</p>

<h3>Analogy: a nursing shift handover</h3>
<p>The night nurse does not say "patients are fine" and leave. They hand over a <strong>handover sheet</strong>: who is in which bed, which medicine was given at what time, which tasks are unfinished, the on-call doctor's phone number, and what to do if an alarm sounds. The incoming nurse reads the sheet <em>without calling the previous nurse back</em>. That is the standard for a handover package too: <strong>the receiver can do the job without asking you again</strong>. An incident rehearsal is like a fire drill: practise before there is a real fire, and time how long everyone takes to get out.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">agile-teamwork 5.4 (the post-incident report — postmortem)</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-4-ra-mat-tuan-dau">deploy-vps 15.4 (a one-page runbook for a single VPS)</a>: how to write a post-incident report and a short handling sheet. This lesson does <strong>not</strong> reteach those two skills; it moves them onto Azure and adds timing, cost and machine-checked handover.</p></div>
<p>Within this course the pieces were laid in <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 (alerts, action groups, a first runbook)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 (backups you have actually restored)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 (budgets and cost analysis)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-12-1-ha-tang">12.1 (infrastructure as code)</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-12-2-pipeline">12.2 (the pipeline)</a>. This lesson joins them into one job with a beginning and an end. General background on logs, metrics and alerting lives in the <a href="/courses/observability-monitoring">observability-monitoring</a> course; proper incident handling will be studied in depth in <a href="/courses/incident-response">incident-response</a> (in preparation).</p>

<h3>Map: from "it runs" to "it can be handed over"</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">See it</span><span class="lz-d">A dashboard answers "how is the system right now?" in five seconds.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Be told</span><span class="lz-d">An alert calls the right person; every alert has a runbook.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rehearse</span><span class="lz-d">Cause a controlled failure, start the clock, follow the runbook.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Learn</span><span class="lz-d">Post-incident report; fix the runbook; fix the alert thresholds.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Read the bill</span><span class="lz-d">Cost report by environment, tag and unusual day.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Hand over</span><span class="lz-d">Documents plus a checker: the receiver does not have to ask.</span></div>
</div>

<h3>AWS ↔ Azure: the same operating jobs, different names</h3>
<table>
<thead><tr><th>Job</th><th>AWS (already learned)</th><th>Azure</th><th>Covered in</th></tr></thead>
<tbody>
<tr><td>Monitoring board</td><td>CloudWatch dashboards</td><td>Azure dashboards, Azure Workbooks</td><td>section A</td></tr>
<tr><td>Alert that calls a person</td><td>CloudWatch alarm + SNS</td><td>Alert rule + action group</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a></td></tr>
<tr><td>"Who changed what, when?"</td><td>CloudTrail</td><td>Activity log</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3</a></td></tr>
<tr><td>Bill and budget</td><td>Cost Explorer, Budgets</td><td>Cost analysis, Budgets, Exports</td><td>section C; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a></td></tr>
<tr><td>The provider's own status</td><td>AWS Health Dashboard</td><td>Azure Service Health, Azure status history</td><td>"Incident corner"</td></tr>
<tr><td>Automating operational steps</td><td>Systems Manager Automation</td><td>Azure Automation (runbooks that run themselves)</td><td>name only</td></tr>
<tr><td>Fault injection as a service</td><td>AWS Fault Injection Service</td><td>Azure Chaos Studio</td><td>name only</td></tr>
</tbody></table>
<p>This table was compiled from service names; for finer detail, cross-check Microsoft's <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services</a> page. This lesson does <em>not</em> use Automation or Chaos Studio: at lab scale, a one-page runbook and one <code>az webapp stop</code> command are enough to learn the thing worth learning.</p>

<h3>A. Dashboard: every tile answers one question</h3>
<p>An <strong>Azure dashboard</strong> is a screen in the Azure portal that gathers several monitoring tiles. According to Microsoft's documentation page (updated 27 May 2026, read on 10 Dec 2026), a new dashboard is <em>private</em>; when you publish it for sharing it is "implemented as an Azure resource in your subscription" — which means who may view or edit it goes through Azure RBAC like any other resource. Next to it sits <strong>Azure Workbooks</strong>: per its overview page (updated 2 Apr 2026), a flexible canvas that combines text, log queries, metrics and parameters into interactive reports; viewers need permissions on the resources the workbook uses (roles named on the page: Monitoring Reader, Monitoring Contributor, Workbooks Contributor). Neither page says how to build them with Bicep/Terraform or the CLI, so this lesson promises nothing there; check each tool's own docs when you need it.</p>
<p>Because dashboards get edited by hand and forgotten, I recommend keeping a <strong>panel catalog</strong> in a YAML file inside the repo: each tile records <em>the question it answers</em>, its data source, its query and its owner. The dashboard is the "drawn" version; the catalog is the "written rule". A successor who reads the catalog can rebuild the dashboard even if someone deleted it.</p>
<pre><code class="language-yaml"># Danh mục ô dashboard: mỗi ô trả lời MỘT câu hỏi, có truy vấn, người sở hữu, và việc/quyết định mà nó phục vụ
# Sáu ô dưới đây là VÍ DỤ cho bốn tầng của bài; đội của bạn thay bằng ô của mình (nguyên tắc: ô nào không phục vụ quyết định thì bỏ).
panels:
  # Tầng 1 — Còn sống không?
  - id: p-healthz
    question: /healthz từ bên ngoài có trả 200 không trong 30 phút qua?
    source: Application Insights (availability test)
    query: AppAvailabilityResults | where TimeGenerated &gt; ago(30m) | summarize ok=countif(Success == true), fail=countif(Success == false) by bin(TimeGenerated, 5m)
    decision: có fail liên tiếp thì mở runbook 5xx; cùng tín hiệu với probe.mjs của bài
    owner: nhom-van-hanh-labflow
  # Tầng 2 — Đang lỗi không?
  - id: p-5xx
    question: Có bao nhiêu yêu cầu lỗi 5xx trong 30 phút qua?
    source: Log Analytics
    query: AppRequests | where TimeGenerated &gt; ago(30m) and ResultCode startswith "5" | summarize n=count() by bin(TimeGenerated, 1m)
    decision: khớp alert-labflow-5xx
    owner: nhom-van-hanh-labflow
  # Tầng 3 — Có chậm không?
  - id: p-latency
    question: Thời gian trả lời chậm nhất của 5% yêu cầu (p95) là bao nhiêu?
    source: Log Analytics
    query: AppRequests | where TimeGenerated &gt; ago(30m) | summarize p95=percentile(DurationMs, 95) by bin(TimeGenerated, 5m)
    decision: khớp alert-labflow-latency
    owner: nhom-van-hanh-labflow
  # Tầng 4 — Sắp hết sức không? Tốn bao nhiêu?
  - id: p-cpu
    question: CPU của App Service plan có gần chạm trần không?
    source: Azure Monitor metrics
    query: "metric CpuPercentage của plan-labflow-lab (Microsoft.Web/serverfarms), trung bình 5 phút, 24 giờ"
    decision: liên tục trên 80% thì cân nhắc nâng gói hoặc tìm nguyên nhân
    owner: nhom-van-hanh-labflow
  - id: p-db-storage
    question: CSDL PostgreSQL đã dùng bao nhiêu phần trăm dung lượng?
    source: Azure Monitor metrics
    query: "metric storage_percent của pg-labflow-lab (Microsoft.DBforPostgreSQL/flexibleServers), tối đa, 7 ngày"
    decision: tăng đều về phía 80% thì lên kế hoạch mở rộng trước khi đầy
    owner: nhom-van-hanh-labflow
  - id: p-cost
    question: Chi phí tháng này so với ngân sách ra sao?
    source: Cost Management (cost analysis)
    query: "Cost analysis, phạm vi rg-labflow-lab và rg-labflow-stg, nhóm theo tag env, theo ngày"
    decision: dự báo vượt ngân sách thì xem báo cáo chi phí (mục C)
    owner: nhom-van-hanh-labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Log Analytics workspace or Azure account) — on your machine you should see:</strong> paste each KQL query (p-healthz, p-5xx, p-latency) into the <em>Logs</em> blade of your workspace (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a>); view the other three tiles (p-cpu, p-db-storage, p-cost) in Metrics or Cost analysis. The <code>AppRequests</code> table has data once App Insights is attached to the app (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2</a>). <strong>Done when:</strong> each KQL query returns a table (empty is fine when the system is healthy) with no syntax error, and each metric tile draws a line.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 — Is it alive?</span><span class="lz-v">One tile only: does /healthz answer 200 from outside (active probe; tile p-healthz)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — Is it failing?</span><span class="lz-v">5xx count per minute (tile p-5xx); pairs with alert-labflow-5xx</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 — Is it slow?</span><span class="lz-v">p95 response time (tile p-latency); pairs with alert-labflow-latency</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 — Running out? What does it cost?</span><span class="lz-v">Plan CPU (tile p-cpu), database size (tile p-db-storage), monthly cost against budget (tile p-cost)</span></div>
</div>
<p>The six tiles in <code>panels.yml</code> above are only <strong>examples</strong> of these four layers (at least one tile per layer; layer 4 has three); your team replaces them with its own. The table name <code>AppAvailabilityResults</code> and the metric names <code>CpuPercentage</code> and <code>storage_percent</code> are commonly seen names — check them in the <em>Metrics</em>/<em>Logs</em> blade of your own resources. The cost and metric tiles are not KQL queries: look at them in Metrics or Cost analysis.</p>
<p>The four layers are this lesson's convention (not an Azure rule): they run from the most urgent question down to the slowest one. A small rule keeps a dashboard from becoming a "wall of gauges nobody watches": <strong>drop any tile that is tied to neither an alert nor a decision</strong>. The handover check in section D enforces exactly this: every alert must have a tile.</p>

<h3>B. Incident rehearsal: cause a controlled failure and start the clock</h3>
<p>A real incident always arrives when you are unprepared. A rehearsal (called a <em>game day</em>) lets you prepare: cause one small failure, in a safe place, with someone holding the stopwatch, and follow the runbook exactly. The goal is <em>not</em> "nobody makes a mistake"; it is <strong>to find the missing runbook step or the slow alert while no customer is affected</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pick a scenario</span><span class="lz-d">One failure, one safe place (lab/staging), one person with the stopwatch.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Start the clock</span><span class="lz-d">Probe /healthz from outside; record each state change.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cause the failure</span><span class="lz-d">Change one setting, or stop the app; note the time.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Follow the runbook</span><span class="lz-d">Confirm, narrow down, "who changed what", roll back, verify.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Write it up</span><span class="lz-d">Timeline + four numbers + action items with owners.</span></div>
</div>
<p>The clock is a small Node program, <code>probe.mjs</code>: every few seconds it calls an address and records only <em>when the state changes</em> (up to down, down to up). It is a real tool; you use it both on the authoring machine and on your own real app.</p>
<pre><code class="language-javascript">// probe.mjs — "đồng hồ bấm giờ" cho buổi diễn tập sự cố.
// Thăm dò một URL theo chu kỳ, ghi lại LÚC trạng thái đổi (tốt &lt;-&gt; hỏng) và in tóm tắt khi dừng.
// Dùng như thư viện (import { createProbe }) hoặc chạy thẳng:
//   node probe.mjs &lt;URL&gt; [chu-kỳ-giây=2] [tối-đa-giây=600]
// Dừng sớm bằng Ctrl+C: bản tóm tắt vẫn được in.
import { pathToFileURL } from 'node:url';

export function createProbe({ url, everyMs = 2000, timeoutMs = 3000, log = () =&gt; {} }) {
  const events = []; // { at, state: 'up' | 'down', detail }
  let state = null;
  let timer = null;
  const t0 = Date.now();
  const one = async () =&gt; {
    let up = false;
    let detail = '';
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      up = res.status === 200;
      detail = &#96;HTTP &#36;{res.status}&#96;;
    } catch (e) {
      detail = &#96;không kết nối được (&#36;{e.name})&#96;;
    }
    const now = up ? 'up' : 'down';
    if (now !== state) {
      state = now;
      const ev = { at: Date.now(), state: now, detail };
      events.push(ev);
      log(ev, t0);
    }
  };
  return {
    start() { timer = setInterval(one, everyMs); return one(); },
    stop() { clearInterval(timer); },
    events,
    t0,
  };
}

export function summarize(events) {
  // Trả về các "đợt hỏng": từ lần đầu thấy down tới lần up kế tiếp.
  const outages = [];
  let open = null;
  for (const ev of events) {
    if (ev.state === 'down' &amp;&amp; !open) open = { from: ev.at, to: null };
    if (ev.state === 'up' &amp;&amp; open) { open.to = ev.at; outages.push(open); open = null; }
  }
  if (open) outages.push(open);
  return outages;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [url, every = '2', max = '600'] = process.argv.slice(2);
  if (!url) { console.error('Cách dùng: node probe.mjs &lt;URL&gt; [chu-kỳ-giây] [tối-đa-giây]'); process.exit(2); }
  const hhmmss = (ms) =&gt; new Date(ms).toISOString().slice(11, 19);
  const p = createProbe({
    url, everyMs: Number(every) * 1000,
    log: (ev) =&gt; console.log(&#96;&#36;{hhmmss(ev.at)}  &#36;{ev.state === 'up' ? 'TỐT ' : 'HỎNG'}  &#36;{ev.detail}&#96;),
  });
  const done = () =&gt; {
    p.stop();
    const outs = summarize(p.events);
    console.log(&#96;&#92;nSố đợt hỏng: &#36;{outs.length}&#96;);
    outs.forEach((o, i) =&gt; console.log(&#96;  đợt &#36;{i + 1}: &#36;{hhmmss(o.from)} → &#36;{o.to ? hhmmss(o.to) + &#96; (&#36;{Math.round((o.to - o.from) / 1000)} giây)&#96; : 'CHƯA PHỤC HỒI'}&#96;));
    process.exit(0);
  };
  process.on('SIGINT', done);
  setTimeout(done, Number(max) * 1000);
  p.start();
}</code></pre>
<p>Run it for real against a local server that is healthy, then fails for 2 seconds, then recovers (port 20451; times are printed in UTC, so your machine will show other times):</p>
<div class="out">$ node probe.mjs http://127.0.0.1:20451/healthz 0.3 5   # chu kỳ 0,3 giây, dừng sau 5 giây
10:56:02  TỐT   HTTP 200
10:56:04  HỎNG  HTTP 503
10:56:06  TỐT   HTTP 200

Số đợt hỏng: 1
  đợt 1: 10:56:04 → 10:56:06 (2 giây)</div>
<p>Now the full rehearsal. The program <code>02-dien-tap.mjs</code> starts a "fake LabFlow" (a real server on 127.0.0.1:20450), causes the failure, lets a home-made alert detector notice it, then runs runbook steps <em>like</em> the 5xx runbook from lesson 7.3: confirm, find "who changed what" in a fake activity log, roll back, verify. The alert decision lives in this part:</p>
<pre><code class="language-javascript">  const probe = createProbe({ url: &#96;http://127.0.0.1:&#36;{PORT}/healthz&#96;, everyMs: 100, timeoutMs: 500 });
  let consecutiveBad = 0, consecutiveGood = 0, alert = 'Resolved';
  // bộ đánh giá cảnh báo chạy riêng, đọc kết quả từ probe mỗi 100 ms
  const evalTimer = setInterval(() =&gt; {
    const last = probe.events.at(-1);
    if (!last) return;
    if (last.state === 'down') { consecutiveBad++; consecutiveGood = 0; } else { consecutiveGood++; consecutiveBad = 0; }
    if (alert === 'Resolved' &amp;&amp; consecutiveBad &gt;= 3) { alert = 'Fired'; stamp('fired'); }
    if (alert === 'Fired' &amp;&amp; consecutiveGood &gt;= 3) { alert = 'Resolved'; stamp('resolved'); }
  }, 100);</code></pre>
<div class="callout warn"><p><strong>This is a simulation, not real Azure Monitor.</strong> Real: the HTTP server, the calls, and the clock measured on the machine. Simulated: the rule "3 consecutive failed probes means firing, 3 good ones means resolved" (it imitates the window and frequency idea of the <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">alerts in 7.3</a>); it ignores action groups, notification delay and the real activity log. The time scale is shrunk: a few hundred milliseconds stand in for a few minutes.</p></div>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — quy tắc cảnh báo tự dựng: 3 thăm dò liên tiếp lỗi =&gt; firing; 3 tốt =&gt; resolved
+   0 ms  bắt đầu thăm dò /healthz — hệ thống bình thường
+ 410 ms  GÂY SỰ CỐ: ai đó đổi app setting FAIL_MODE=on (ghi vào activity log giả)
+ 714 ms  CẢNH BÁO firing (3 thăm dò hỏng liên tiếp)
+ 867 ms  người trực ACK cảnh báo, mở runbook
+ 931 ms  runbook bước 1 (xác nhận): /healthz trả 500 — lỗi có thật
+ 994 ms  runbook bước 2 (ai đổi gì?): dev-b@labflow.example ghi Microsoft.Web/sites/config/write ngay trước lỗi
+1055 ms  runbook bước 3 (hoàn tác): đặt lại FAIL_MODE=off
+1418 ms  cảnh báo Resolved (3 thăm dò tốt liên tiếp)

Bốn con số của một buổi diễn tập (một lần chạy, máy soạn):
  phát hiện (inject → firing)          304 ms
  nhận việc (firing → ack)             153 ms
  giảm thiệt hại (inject → thăm dò tốt)   708 ms
  đóng sự cố (inject → resolved)      1008 ms
  người dùng thấy hỏng thật sự: 708 ms (đợt hỏng đầu tiên theo probe)

Đã ghi postmortem-nhap.md (19 dòng) từ chính dòng thời gian trên.</div>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), <strong>one run</strong> — your machine will give other numbers. Four numbers worth remembering, each pointing at one thing to fix:</p>
<table>
<thead><tr><th>Number</th><th>Meaning</th><th>Industry name</th><th>If too large, fix here</th></tr></thead>
<tbody>
<tr><td>Detection (inject → firing)</td><td>From failure to the alert sounding</td><td>Time to Detect (TTD); averaged over many incidents = <strong>MTTD</strong></td><td>The alert rule's evaluation frequency and window</td></tr>
<tr><td>Pick-up (firing → ack)</td><td>From the alert sounding to a person taking it</td><td>Time to Acknowledge (TTA); averaged = <strong>MTTA</strong></td><td>The action group: who it calls, whether anyone is really on call</td></tr>
<tr><td>Mitigation (inject → probe up)</td><td>From failure to customers being able to use it again</td><td>Time to Recover/Restore; averaged = <strong>MTTR</strong> (the meaning this lesson uses)</td><td>The runbook: is the rollback step clear and permitted</td></tr>
<tr><td>Closure (inject → resolved)</td><td>From failure to the alert clearing itself</td><td>Time to Resolve; some teams also call it MTTR</td><td>The alert rule's resolve condition</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>The "M" is Mean (average), and the "R" has at least three meanings.</strong> One rehearsal gives <em>one sample</em> (one TTD, one TTA…); to get MTTD, MTTA and MTTR, average over several rehearsals or incidents — for example, four rehearsals with a TTD of 3, 5, 4 and 4 minutes give an MTTD of 4 minutes. The R in MTTR can be Recover (customers can use it again), Repair (the root cause is fixed) or Resolve (the incident is closed); if two teams use two meanings, their numbers cannot be compared. So this lesson calls the "mitigation" number MTTR in the Recover sense and says so in the report.</p></div>
<p>Two more terms often travel with these and are easy to confuse with the four numbers, because they are <strong>targets set in advance</strong>, whereas the four numbers are <strong>measured results</strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RTO — Recovery Time Objective</span><span class="v">How long the system may be down at most. The product owner/client decides; compare it with the measured MTTR.</span></div>
<div class="kv"><span class="k">RPO — Recovery Point Objective</span><span class="v">How much data you may lose at most, expressed as time ("at most 15 minutes of transactions"). It decides how often you back up.</span></div>
</div>
<p>Using them together: suppose the client sets <strong>RTO = 30 minutes</strong>. The rehearsal measures "mitigation" at 12 minutes ⇒ met, with 18 minutes to spare; if it measures 45 minutes ⇒ the RTO is missed, so fix the runbook (usually a rollback step that is unclear or that nobody is permitted to run) and rehearse again. The rehearsal in this lesson measures <em>time</em> and <strong>does not measure data lost</strong>, so it cannot check the RPO; the RPO is checked by the database restore test of lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4</a> (compare the time of the backup you restored from with the time of the incident), and the date of the latest test is recorded in <code>handover.yml</code> (<code>restore_test</code>).</p>
<p>The program also writes a draft post-incident report from the very timeline it measured (the real file <code>postmortem-nhap.md</code>). Write it <em>blamelessly</em>: ask "how did the system allow this to happen" rather than "who broke it". The action-items section must have an owner and a deadline, otherwise it is only a promise.</p>
<pre><code class="language-text"># Review sau sự cố (bản nháp, viết không đổ lỗi cho ai)

## Tóm tắt
Một thay đổi app setting làm /healthz trả 500; cảnh báo kêu; người trực hoàn tác theo runbook.

## Dòng thời gian (thang thu nhỏ, mili-giây tính từ lúc bắt đầu)
- +   0 ms: bắt đầu thăm dò /healthz — hệ thống bình thường
- + 410 ms: GÂY SỰ CỐ: ai đó đổi app setting FAIL_MODE=on (ghi vào activity log giả)
- + 714 ms: CẢNH BÁO firing (3 thăm dò hỏng liên tiếp)
- + 867 ms: người trực ACK cảnh báo, mở runbook
- + 931 ms: runbook bước 1 (xác nhận): /healthz trả 500 — lỗi có thật
- + 994 ms: runbook bước 2 (ai đổi gì?): dev-b@labflow.example ghi Microsoft.Web/sites/config/write ngay trước lỗi
- +1055 ms: runbook bước 3 (hoàn tác): đặt lại FAIL_MODE=off
- +1418 ms: cảnh báo Resolved (3 thăm dò tốt liên tiếp)

## Việc cần làm (mỗi việc: một người chịu trách nhiệm + hạn)
- [ ] Thêm kiểm tra trước khi đổi app setting production (người: ?, hạn: ?)
- [ ] Cập nhật runbook nếu bước nào thừa/thiếu (người: ?, hạn: ?)</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — rehearsing straight on production without telling anyone.</strong> An unannounced "rehearsal" is, for the client, a real incident. Rehearse in lab or staging; if you must do it in production, have a schedule, an agreement, a person next to you with the rollback command ready, and a hard stop time.</p></div>
<p>On your own account, the same rehearsal uses the real app in <code>rg-labflow-lab</code> (built in 12.1, with the LabFlow code deployed in 12.2). If you have not deployed any code, <code>/healthz</code> does not exist and the probe never shows TỐT; in that case probe <code>https://$HOST/</code> (App Service's default page) instead. Cause the failure by <em>stopping</em> the web app and starting it again; <code>probe.mjs</code> runs in another terminal as the stopwatch. The script below only collects the <code>az</code> commands for you; it passed a real <code>shellcheck</code> (result right after it):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 12.3 trên tài khoản Azure của BẠN. Cần: rg-labflow-lab đã dựng ở bài 12.1, probe.mjs đã lưu cạnh tệp này, Node 22+.
# Cách dùng: ./lab-van-hanh.sh &lt;tên-web-app&gt;
set -euo pipefail
RG=rg-labflow-lab
APP="&#36;{1:?cách dùng: ./lab-van-hanh.sh &lt;tên-web-app&gt;}"

HOST="$(az webapp show --resource-group "$RG" --name "$APP" --query defaultHostName --output tsv)"
echo "địa chỉ: https://$HOST"

# 1) Tag của resource group, và tài nguyên nào chưa có tag owner
az group show --name "$RG" --query tags --output json
az resource list --resource-group "$RG" --query "[?tags.owner==null].{ten:name,loai:type}" --output table

# 2) Diễn tập: mở terminal thứ hai chạy đồng hồ, rồi quay lại đây
echo "Terminal 2: node probe.mjs https://$HOST/healthz 5 900"
read -r -p "Đồng hồ đã chạy? Enter để DỪNG web app (gây sự cố có kiểm soát)... " _
az webapp stop --resource-group "$RG" --name "$APP"
read -r -p "Làm theo runbook của bạn. Xong thì Enter để KHỞI ĐỘNG lại web app... " _
az webapp start --resource-group "$RG" --name "$APP"

# 3) Ai đã làm gì trong giờ vừa qua (dòng thời gian cho bản review sau sự cố)
# Activity log có độ trễ vài phút: chạy ngay sau lệnh start có thể ra BẢNG RỖNG. Chờ rồi mới truy vấn.
read -r -p "Chờ khoảng 3-5 phút cho activity log cập nhật, rồi Enter để xem... " _
az monitor activity-log list --resource-group "$RG" --offset 1h &#92;
  --query "[?contains(operationName.value, 'Microsoft.Web/sites')].{khi:eventTimestamp,ai:caller,viec:operationName.value}" --output table</code></pre>
<div class="out">ShellCheck - shell script analysis tool | version: 0.11.0
$ shellcheck lab-van-hanh.sh
(không có cảnh báo) | mã thoát 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to Azure and runs no command that touches an account) — on your machine you should see:</strong> (1) <code>az group show … --query tags</code> prints the resource group's tags; (2) a table of resources that lack an <code>owner</code> tag (it may be empty if 12.1 tagged everything); (3) after <code>az webapp stop</code>, the terminal running <code>probe.mjs</code> prints one DOWN line, and after <code>az webapp start</code> it prints one UP line (the app needs a few tens of seconds to start, so the UP line is not instant); (4) the activity-log table has at least two <code>Microsoft.Web/sites</code> operations matching the stop and the start, with the caller's name — <strong>the activity log lags by a few minutes</strong>, so running <code>az monitor activity-log list</code> right after <code>az webapp start</code> may print an empty table; the script pauses so you wait 3–5 minutes (and only then press Enter), and if the table is still empty, wait longer and re-run that same command. The status code of a stopped app depends on the platform and this lesson does not claim a specific number — the probe only needs to see "not 200". <strong>Done when:</strong> you can compute the four numbers of your rehearsal from the times on screen. A note on money: App Service bills by the plan, so stopping just the web app may not stop the bill — check the official pricing page; the sure way is to delete the whole resource group at the end of the lab.</p></div>

<h3>C. The lab's real cost report</h3>
<p>The budget and alert (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>) answer "have we gone over yet". A cost report answers harder questions: <strong>where did the money go, who owns it, and what will the month end at</strong>. Clients and managers ask exactly those three.</p>
<p>Where to get the data: <em>Cost analysis</em> in the Azure portal (filter by resource group or tag) gives a fast view. To process it yourself, use <strong>Exports</strong> in Cost Management: per the tutorial page (read 10 Dec 2026; the page metadata says updated 26 Sep 2025), a scheduled export writes files into a storage account as CSV or Parquet, with data types such as "Cost and usage details (actual)", "(amortized)" and "(usage only)". The page does <strong>not</strong> list column names and gives no <code>az</code> command for this, so the lesson does not invent them: the lesson's program reads a CSV through a <em>column-name mapping table</em> at the top of the file; open your own export, look at its header row, and edit the table to match.</p>
<div class="callout danger"><p><strong>The data below is SAMPLE data made up for this lesson, in imaginary units "đv" — not Azure prices or a real bill.</strong> I use fake data so you can see how to read the report; your real numbers will differ. Do not copy prices from this lesson; see the official pricing page.</p></div>
<p>Step 1 — generate the sample file (10 days, 1 Dec up to and including today, 10 Dec 2026 — "spent so far" cannot include days that have not happened yet; run it again tomorrow and one more day appears; with three "decoys" to catch: a day when logs spike, a public IP address, and an orphan disk with no tags):</p>
<div class="out">đã ghi chi-phi-mau.csv: 67 dòng dữ liệu (10 ngày, 01 → 10/12/2026, đơn vị giả định)
date,resourceGroup,serviceName,resourceName,env,owner,cost
2026-12-01,rg-labflow-lab,App Service,plan-labflow-lab,lab,cuong,6.00
2026-12-01,rg-labflow-lab,PostgreSQL,pg-labflow-lab,lab,cuong,5.00
2026-12-01,rg-labflow-lab,Log Analytics,log-labflow-lab,lab,cuong,1.00</div>
<p>Step 2 — run the report tool (the tool is real; only the data is fake):</p>
<pre><code class="language-javascript">// Tên cột có thể gặp, không phân biệt hoa thường (ĐOÁN — kiểm tên cột trong tệp xuất của bạn rồi sửa danh sách này).
const CANDIDATES = {
  date: ['date', 'usagedate', 'datekey'],
  rg: ['resourcegroup', 'resourcegroupname'],
  service: ['servicename', 'metercategory', 'consumedservice'],
  resource: ['resourcename', 'instancename', 'resourceid'],
  env: ['env', 'tag_env'],
  owner: ['owner', 'tag_owner'],
  cost: ['cost', 'costinbillingcurrency', 'pretaxcost'],
};
const text = readFileSync(file, 'utf8').trim().split('&#92;n');
const header = text[0].split(',').map((h) =&gt; h.trim());
const col = {};
for (const [key, names] of Object.entries(CANDIDATES)) {
  const i = header.findIndex((h) =&gt; names.includes(h.toLowerCase()));
  col[key] = i;
}
console.log('cột đọc được:', Object.entries(col).map(([k, i]) =&gt; &#96;&#36;{k}=&#36;{i &lt; 0 ? '(THIẾU)' : header[i]}&#96;).join('  '));
if (col.date &lt; 0 || col.cost &lt; 0 || col.resource &lt; 0) { console.error('thiếu cột bắt buộc (date, cost, resource) — sửa CANDIDATES'); process.exit(1); }</code></pre>
<div class="out">cột đọc được: date=date  rg=resourceGroup  service=serviceName  resource=resourceName  env=env  owner=owner  cost=cost
# Báo cáo chi phí lab (2026-12-01 → 2026-12-10, 10 ngày) — đơn vị: đv

- Tổng đã tiêu: 183.40 đv
- Trung bình 7 ngày gần nhất: 20.69 đv/ngày
- Dự báo cả tháng (giả định: 31 ngày × mức trung bình 7 ngày gần nhất): 641.26 đv
- Dự báo nếu bỏ ngày bất thường khỏi 7 ngày gần nhất: 516.15 đv (một ngày đột biến kéo dự báo lên — nêu cả hai con số)
- Ngân sách tháng: 400.00 đv → VƯỢT dự báo 241.26

## Theo môi trường (tag env)
- lab            150.00  (81.8%)
- staging         18.00  (9.8%)
- (không tag)     15.40  (8.4%)

## Theo resource group
- rg-labflow-lab     165.40
- rg-labflow-stg      18.00

## Năm tài nguyên đắt nhất
- plan-labflow-lab [App Service]              60.00
- pg-labflow-lab [PostgreSQL]                 50.00
- log-labflow-lab [Log Analytics]             34.00
- plan-labflow-stg [App Service]              18.00
- disk-vm-da-xoa [Disk]                        9.00

## Ngày bất thường (&gt; 1,5 × trung vị theo ngày)
- 2026-12-09: 44.90 (trung vị 14.90)

## Tài nguyên thiếu tag env/owner — nghi mồ côi
- disk-vm-da-xoa           9.00 đã tiêu; nếu để nguyên tới hết tháng: thêm khoảng 31.50
- pip-thu-nghiem           6.40 đã tiêu; nếu để nguyên tới hết tháng: thêm khoảng 16.80

## Việc nên làm
- Hỏi chủ của pip-thu-nghiem, disk-vm-da-xoa rồi gắn tag hoặc xoá.
- Xem nhật ký ngày 2026-12-09: cái gì tăng đột biến (log nạp nhiều? vòng lặp lỗi?).</div>
<p>Read this report as an operator would:</p>
<ul>
<li><strong>The forecast has two numbers</strong> (641.26 and 516.15 đv): one unusual day (12-09, yesterday) pulls the 7-day average up, so report both and state the assumption ("last 7 days' level × days in the month"). A linear forecast is only an estimate; a newly added resource (staging from day 8) shifts it.</li>
<li><strong>The untagged line at 8.4%</strong>: money nobody owns easily turns into orphans. The disk and public IP left behind after deleting a VM are the classic example (met in 1.4).</li>
<li><strong>The unusual day</strong> is a lead to investigate: did log ingestion rise, did an error loop run, or did someone turn on detailed diagnostics?</li>
<li><strong>The "things to do" section</strong> always names a resource and an action; a report without actions is just numbers.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating a linear forecast as a promise.</strong> "Average × days" is wrong as soon as you add resources, remove some, or have one unusual day. Use it to learn the <em>direction</em> and to have a reason to ask questions, not to commit to a client. The real budget and alerts still live in Azure (lesson 1.4); this report is the explanation layer.</p></div>
<p>A report you can send to a client usually has five parts, matching the five blocks of the output above: <strong>total and forecast</strong> (with assumptions), <strong>by environment/tag</strong>, <strong>most expensive resources</strong>, <strong>anomalies</strong>, <strong>planned actions and owners</strong>.</p>

<h3>D. The handover package: the receiver does not have to ask you</h3>
<p>A good handover package has two halves: <strong>documents for people</strong> (the README) and <strong>an index for machines</strong> (<code>handover.yml</code> and its child files). The second half lets a program check that the documents <em>agree with each other</em>: every alert has a runbook, every runbook has an owner, the backup was test-restored recently, every secret has a rotation date.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Architecture + Environments</div><div class="lz-nsub">Diagram, list of environments, resource groups, purposes; link to the infrastructure code (12.1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Access</div><div class="lz-nsub">Who has which role at which scope; assign to groups, not individuals; plus a table of accounts and their MFA/Conditional Access status taken from Entra ID.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Deploy and roll back</div><div class="lz-nsub">The pipeline (12.2), how to roll back, who approves production.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Monitoring and alerts</div><div class="lz-nsub">alerts.yml, panels.yml, the runbooks/ folder — matching pair by pair.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Backup and restore</div><div class="lz-nsub">Date of the latest restore test and its evidence (7.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Cost + Secrets</div><div class="lz-nsub">Budget and forecast; a secrets inventory (name, store, rotation date) — never the values.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Known issues + Contacts + Tear-down</div><div class="lz-nsub">Technical debt with owners; who to call and when; how to delete everything.</div></div></div>
</div>
<p>The machine-readable index and the alert catalog of the sample package (all files live in the <code>ban-giao/</code> folder; <code>access.yml</code>, <code>secrets.yml</code> and <code>runbooks/</code> come with them):</p>
<pre><code class="language-yaml"># handover.yml — mục lục máy đọc được của gói bàn giao LabFlow (không chứa giá trị bí mật)
project: labflow
owner_team: nhom-van-hanh-labflow
escalation: quan-ly-ca-truc
environments:
  - name: lab
    resource_group: rg-labflow-lab
    purpose: học và diễn tập, xoá được bằng một lệnh
  - name: staging
    resource_group: rg-labflow-stg
    purpose: thử bản mới trước khi đổi sang production
restore_test:
  last_done: 2026-11-20
  max_age_days: 90
  evidence: docs/restore-2026-11-20.md
budget:
  monthly: 400
  forecast: 380
  unit: đv</code></pre>
<pre><code class="language-yaml"># Mỗi cảnh báo PHẢI có runbook (tệp có thật) và một ô trên dashboard
alerts:
  - name: alert-labflow-5xx
    severity: Sev1
    runbook: runbooks/5xx.yml
    panel: p-5xx
    action_group: ag-labflow-oncall
  - name: alert-labflow-latency
    severity: Sev2
    runbook: runbooks/latency.yml
    panel: p-latency
    action_group: ag-labflow-oncall</code></pre>
<pre><code class="language-yaml"># Danh mục bí mật: TÊN, nơi cất, chủ, ngày xoay gần nhất — TUYỆT ĐỐI không có giá trị
secrets:
  - name: pg-admin-password
    store: kv-labflow-lab
    owner: nhom-van-hanh-labflow
    rotated_on: 2026-11-15
    rotate_every_days: 90
  - name: smtp-api-key
    store: kv-labflow-lab
    owner: nhom-van-hanh-labflow
    rotated_on: 2026-10-20
    rotate_every_days: 90</code></pre>
<p>The handover checker reads those files with <code>js-yaml</code> and applies eight rules. The "90 days" threshold is <strong>the sample team's choice</strong>, not an Azure rule — your team sets thresholds by risk.</p>
<pre><code class="language-javascript">// Bộ kiểm gói bàn giao. Chạy: node 05-kiem-ban-giao.mjs &lt;thư-mục&gt; &lt;hôm-nay YYYY-MM-DD&gt;
// CÔNG CỤ THẬT (đọc YAML bằng js-yaml, tính ngày, in kết quả). Ngưỡng 90 ngày/ quy tắc là LỰA CHỌN của đội mẫu, không phải quy định của Azure.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const [dir = 'ban-giao', today = '2026-12-10'] = process.argv.slice(2);
const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, dir);
const load = (f) =&gt; yaml.load(readFileSync(path.join(root, f), 'utf8'));
const days = (a, b) =&gt; Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const iso = (v) =&gt; (v instanceof Date ? v.toISOString().slice(0, 10) : String(v));

const h = load('handover.yml'), alerts = load('alerts.yml').alerts, panels = load('panels.yml').panels;
const secrets = load('secrets.yml').secrets, access = load('access.yml').assignments;
const readme = readFileSync(path.join(root, 'README.md'), 'utf8');
const fails = [];
const check = (id, ok, okMsg, badMsg) =&gt; { console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'LỖI '} &#36;{id}  &#36;{ok ? okMsg : badMsg}&#96;); if (!ok) fails.push(id); };

console.log(&#96;Kiểm gói bàn giao: &#36;{dir}  (hôm nay: &#36;{today})&#96;);
const MUC = ['Kiến trúc', 'Môi trường', 'Truy cập', 'Triển khai và quay lui', 'Giám sát và cảnh báo', 'Sao lưu và khôi phục', 'Chi phí', 'Bí mật', 'Vấn đề đã biết', 'Liên hệ', 'Gỡ bỏ'];
const thieu = MUC.filter((m) =&gt; !readme.includes(&#96;## &#36;{m}&#96;));
check('B1', thieu.length === 0, &#96;README có đủ &#36;{MUC.length} mục&#96;, &#96;README thiếu mục: &#36;{thieu.join(', ')}&#96;);

for (const a of alerts) {
  const rb = path.join(root, a.runbook);
  const co = existsSync(rb);
  check('B2', co, &#96;&#36;{a.name} → &#36;{a.runbook} có thật&#96;, &#96;&#36;{a.name} trỏ &#36;{a.runbook} nhưng tệp không tồn tại&#96;);
  if (co) {
    const r = yaml.load(readFileSync(rb, 'utf8'));
    const du = r.owner &amp;&amp; r.escalate_to &amp;&amp; r.steps?.length &amp;&amp; r.steps.at(-1).id === 'verify';
    check('B3', !!du, &#96;&#36;{a.runbook}: có owner, escalate_to, và bước cuối là verify&#96;, &#96;&#36;{a.runbook}: thiếu owner/escalate_to hoặc bước cuối không phải verify&#96;);
  }
  const p = panels.find((x) =&gt; x.id === a.panel);
  check('B4', !!p, &#96;&#36;{a.name} → ô &#36;{a.panel} có trên dashboard&#96;, &#96;&#36;{a.name} trỏ ô &#36;{a.panel} nhưng panels.yml không có&#96;);
}

const age = days(iso(h.restore_test.last_done), today);
check('B5', age &lt;= h.restore_test.max_age_days, &#96;lần thử khôi phục cách đây &#36;{age} ngày (ngưỡng &#36;{h.restore_test.max_age_days})&#96;, &#96;lần thử khôi phục cách đây &#36;{age} ngày — quá ngưỡng &#36;{h.restore_test.max_age_days}&#96;);

for (const s of secrets) {
  const due = days(iso(s.rotated_on), today);
  check('B6', due &lt;= s.rotate_every_days &amp;&amp; !('value' in s), &#96;bí mật &#36;{s.name}: xoay &#36;{due} ngày trước (chu kỳ &#36;{s.rotate_every_days}), không có giá trị&#96;, &#96;bí mật &#36;{s.name}: xoay &#36;{due} ngày trước, chu kỳ &#36;{s.rotate_every_days} — quá hạn (hoặc có trường value)&#96;);
}

for (const a of access) {
  const xau = a.type === 'User' || (a.role === 'Owner' &amp;&amp; /^&#92;/subscriptions&#92;//.test(a.scope));
  check('B7', !xau, &#96;&#36;{a.principal} (&#36;{a.type}) &#36;{a.role} @ &#36;{a.scope}&#96;, &#96;&#36;{a.principal} (&#36;{a.type}) &#36;{a.role} @ &#36;{a.scope} — quyền gán cho người hoặc Owner ở cấp subscription&#96;);
}

check('B8', h.budget.forecast &lt;= h.budget.monthly, &#96;dự báo &#36;{h.budget.forecast} ≤ ngân sách &#36;{h.budget.monthly} &#36;{h.budget.unit}&#96;, &#96;dự báo &#36;{h.budget.forecast} &gt; ngân sách &#36;{h.budget.monthly} &#36;{h.budget.unit}&#96;);
console.log(fails.length ? &#96;&#92;nKẾT QUẢ: KHÔNG ĐẠT (&#36;{fails.length} lỗi)&#96; : '&#92;nKẾT QUẢ: ĐẠT');
process.exitCode = fails.length ? 1 : 0;</code></pre>
<p>Run 1: against the <em>draft</em> (<code>ban-giao-nhap/</code>, deliberately broken in eight places; today is 10 Dec 2026):</p>
<div class="out">Kiểm gói bàn giao: ban-giao-nhap  (hôm nay: 2026-12-10)
LỖI  B1  README thiếu mục: Gỡ bỏ
ĐẠT  B2  alert-labflow-5xx → runbooks/5xx.yml có thật
LỖI  B3  runbooks/5xx.yml: thiếu owner/escalate_to hoặc bước cuối không phải verify
ĐẠT  B4  alert-labflow-5xx → ô p-5xx có trên dashboard
LỖI  B2  alert-labflow-latency trỏ runbooks/latency.yml nhưng tệp không tồn tại
LỖI  B4  alert-labflow-latency trỏ ô p-do-tre nhưng panels.yml không có
LỖI  B5  lần thử khôi phục cách đây 191 ngày — quá ngưỡng 90
ĐẠT  B6  bí mật pg-admin-password: xoay 25 ngày trước (chu kỳ 90), không có giá trị
LỖI  B6  bí mật smtp-api-key: xoay 162 ngày trước, chu kỳ 90 — quá hạn (hoặc có trường value)
ĐẠT  B7  grp-labflow-operators (Group) Contributor @ /resourceGroups/rg-labflow-lab
ĐẠT  B7  grp-labflow-readers (Group) Reader @ /resourceGroups/rg-labflow-lab
LỖI  B7  dev-b@labflow.example (User) Owner @ /subscriptions/SUB — quyền gán cho người hoặc Owner ở cấp subscription
LỖI  B8  dự báo 455 &gt; ngân sách 400 đv

KẾT QUẢ: KHÔNG ĐẠT (8 lỗi)</div>
<p>Run 2: after fixing each error, run again on <code>ban-giao/</code>:</p>
<div class="out">Kiểm gói bàn giao: ban-giao  (hôm nay: 2026-12-10)
ĐẠT  B1  README có đủ 11 mục
ĐẠT  B2  alert-labflow-5xx → runbooks/5xx.yml có thật
ĐẠT  B3  runbooks/5xx.yml: có owner, escalate_to, và bước cuối là verify
ĐẠT  B4  alert-labflow-5xx → ô p-5xx có trên dashboard
ĐẠT  B2  alert-labflow-latency → runbooks/latency.yml có thật
ĐẠT  B3  runbooks/latency.yml: có owner, escalate_to, và bước cuối là verify
ĐẠT  B4  alert-labflow-latency → ô p-latency có trên dashboard
ĐẠT  B5  lần thử khôi phục cách đây 20 ngày (ngưỡng 90)
ĐẠT  B6  bí mật pg-admin-password: xoay 25 ngày trước (chu kỳ 90), không có giá trị
ĐẠT  B6  bí mật smtp-api-key: xoay 51 ngày trước (chu kỳ 90), không có giá trị
ĐẠT  B7  grp-labflow-operators (Group) Contributor @ /resourceGroups/rg-labflow-lab
ĐẠT  B7  grp-labflow-readers (Group) Reader @ /resourceGroups/rg-labflow-lab
ĐẠT  B7  grp-labflow-admins (Group) Owner @ /resourceGroups/rg-labflow-stg
ĐẠT  B8  dự báo 380 ≤ ngân sách 400 đv

KẾT QUẢ: ĐẠT</div>
<p>The machine also re-reads all the YAML to catch indentation mistakes (real):</p>
<div class="out">handover.yml         khoá cấp cao: project, owner_team, escalation, environments, restore_test, budget
alerts.yml           khoá cấp cao: alerts
panels.yml           khoá cấp cao: panels
secrets.yml          khoá cấp cao: secrets
access.yml           khoá cấp cao: assignments
runbooks/5xx.yml     khoá cấp cao: name, alert, owner, escalate_to, budget_minutes, steps
runbooks/latency.yml khoá cấp cao: name, alert, owner, escalate_to, budget_minutes, steps</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting a secret into the README "for convenience".</strong> A handover package gets emailed, pushed to a wiki and copied to other machines; a client secret in the README travels with it. The secrets inventory holds only <em>name, store, owner, rotation date</em>. Add a machine layer of defence: scan the handover folder with gitleaks before sending. Below is gitleaks 8.30.1 run for real; the "fake client secret" is assembled at run time (the lesson prints only the masked form):</p></div>
<div class="out">$ gitleaks dir -v --redact ban-giao/   # gói bàn giao sạch
INF scanned ~5061 bytes (5.06 KB) in 1.87ms
INF no leaks found | mã thoát 0 

$ gitleaks dir -v --redact ban-giao/   # sau khi ai đó dán secret vào README "cho tiện"
Finding:     ... của pipeline là REDACTED (dùng cho service ...
Secret:      REDACTED
RuleID:      azure-ad-client-secret
Entropy:     4.734184
File:        README.md
Line:        37

INF scanned ~5219 bytes (5.22 KB) in 2.03ms
WRN leaks found: 1 | mã thoát 1 
</div>
<p>The "Access" section is the easiest to get wrong at handover, because old permissions remain after the person has gone. On your own account, take the real inventory with (the flags <code>--all</code> and <code>--include-inherited</code> appear in <code>az role assignment list --help</code> for version 2.93.0):</p>
<pre><code class="language-bash">az role assignment list --all --include-inherited --output table
az role assignment list --assignee &lt;email-người-rời-dự-án&gt; --all --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to Azure) — on your machine you should see:</strong> a table of role assignments with the user/group/service principal name, the role and the scope. A row that is assigned directly to a person, or is Owner/Contributor at whole-subscription level, or belongs to someone who left the project, needs a second look. <strong>Done when:</strong> you can point to at least one row of each kind (or confirm there is none).</p></div>
<p>To see how to read it, the part below is a simulation over a <em>sample</em> JSON file shaped like that command's output (fields <code>principalName</code>, <code>principalType</code>, <code>roleDefinitionName</code>, <code>scope</code>):</p>
<div class="callout warn"><p><strong>Simulation, not the real <code>az</code>:</strong> the three inventory rules are the sample team's; it ignores recognising departed people from real Entra ID, custom roles and permissions inherited from a management group. It also <strong>does not check MFA</strong>: a role inventory cannot see which account lacks MFA — see "Incident corner" below.</p></div>
<div class="out">MÔ PHỎNG (không phải az thật) — dữ liệu mẫu hình dạng &#96;az role assignment list --all&#96;
6 phép gán:
  ổn   grp-labflow-operators      Contributor            …/resourceGroups/rg-labflow-lab
  ổn   grp-labflow-readers        Reader                 …/resourceGroups/rg-labflow-lab
  XEM  dev-b@labflow.example      Owner                  …  ← gán thẳng cho người, nên gán cho nhóm; Owner ở cả subscription
  XEM  intern-c@labflow.example   Contributor            …/resourceGroups/rg-labflow-lab  ← gán thẳng cho người, nên gán cho nhóm; người này đã rời dự án — thu hồi
  XEM  pipeline-labflow-prod      Contributor            …  ← Contributor ở cả subscription
  ổn   app-labflow-lab            Key Vault Secrets User …/resourceGroups/rg-labflow-lab/providers/Mi

3/6 phép gán cần xem lại trước khi bàn giao</div>

<h3>Incident corner: the account nobody remembered, and how a provider tells its own incidents</h3>
<p><strong>Midnight Blizzard (MSRC, January 2024).</strong> According to the Microsoft Security Response Center post, this was an identity incident aimed at Microsoft itself, and the entry point was a <em>test account without multi-factor authentication (MFA)</em>. Read the details on the <a href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">MSRC page</a>; this lesson draws only one operational lesson: <strong>an account that is not in the inventory is an account nobody protects</strong>, and test accounts are the kind most easily forgotten.</p>
<p>Keep two inventories apart, because they answer two different questions: the <em>role assignment</em> inventory in section D (<code>az role assignment list</code>) tells you <strong>who has which access where</strong>, but it does <strong>not</strong> tell you which account lacks MFA — so on its own it would not stop this kind of incident. To stop it you also need an <strong>account inventory with MFA/Conditional Access status</strong> in Entra ID: list every account (people, test, service); every account has an owner; every user account is covered by a Conditional Access policy that requires MFA (or has an MFA method registered); a test account that is no longer used is disabled or deleted. The role inventory in section D is still needed, but for another job: finding over-broad access and the access of people who left the project. Use both.</p>
<p><strong>Azure status history.</strong> The <a href="https://azure.status.microsoft/en-us/status/history/" target="_blank" rel="noopener">Azure status history</a> page (read 10 Dec 2026) says it contains the <em>Post Incident Reviews</em> (PIRs) of previous service issues, each retained for 5 years. Use it two ways: when something odd happens, check whether it is on Azure's side before blaming yourself; and study how a large provider writes a report (timeline, cause, follow-up) so your template is less thin. The page does not say how soon after an incident a PIR is published.</p>

<h3>With cuongthai.com (one VPS + Compose + scripts): how is it done now, and when is this mechanism worth it?</h3>
<p>cuongthai.com today already has the <em>seeds</em> of operations: a smoke test that blocks 404s after deploy, a weekly scheduled disk-cleanup job, a <code>deploy-nha.sh</code> script that fixes the order of steps, and cost guards for the AI features (a per-user daily token cap, a two-level soft/hard daily money cap, background AI jobs off by default; the recorded cost is an estimate, used only to catch anomalies). The incident of 18 Aug 2026 (an image built from the wrong Dockerfile, the API down with 502 for about seven minutes) was a "rehearsal nobody wanted": only afterwards was a pre-push check added. So the lessons exist; they were just not <em>rehearsed in advance</em>.</p>
<p>With a single operator, the "handover package" is really a package to <em>yourself six months later</em>: a README and a one-page runbook are already enough. <strong>A separate dashboard, alert rules with action groups, tag-based cost reports and machine-checked handover</strong> start to pay off when: a second person must be on call or take over, the client demands traceability or a recovery-time commitment, or the bill is big enough that someone asks "where did the money go". Below that line, do not build a "control room" nobody looks at.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if runbook step 1 is wrong?</strong> That is exactly what a rehearsal finds. Fix the runbook by Pull Request, note it in the report, and rehearse again until someone who has <em>never done it</em> can follow it.</li>
<li><strong>What if the alert sounds and nobody picks up?</strong> The "pick-up" number will be large. Look at the action group: who it calls, over which channel, whether there is a backup; in a small team, write "who is on call this week" in handover.yml.</li>
<li><strong>What if the cost report shows a large untagged item?</strong> Ask its creator the same day; if the owner cannot be found, put a temporary tag <code>owner=unknown</code> and set a deletion deadline. Do not let an ownerless item live into next month.</li>
<li><strong>What if the handover package is consistent but the app still cannot be rebuilt?</strong> The machine checks that documents agree with each other, not that they are <em>correct</em>. The only way is to ask someone else to follow the package from a clean machine. That is the final exercise of the lesson.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li>Interns are usually given <strong>Reader or Contributor on one resource group</strong> of the client; the first jobs are often reading dashboards, reading logs, and following the runbook when given a shift. Ask the person in charge before causing a failure anywhere.</li>
<li>Every resource has <strong>owner, environment and cost-centre tags</strong>; a tag-based cost report goes to the client monthly. Budgets and alerts are set per subscription/resource group.</li>
<li>Permissions are assigned to <strong>Entra ID groups</strong>, not to individuals; someone leaving the project is removed from the groups the same day.</li>
<li>Runbooks and the dashboard catalog live <strong>in the repo</strong>, changed by Pull Request tied to a work item (outsourcing clients often require traceability, see <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3</a>).</li>
<li>A post-incident report is written for <em>every incident that affected a client</em>, and the action items are tracked as work items with owners.</li>
<li>A handover includes a <strong>walkthrough session</strong> with the receiver, not just sending files; the receiver signs off or confirms they ran the runbook.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1 (intern/fresher) — "What is a runbook, and what does a good one contain?"</strong><br>Model answer: a runbook is a step-by-step sheet for handling one kind of incident, so the on-call person does the right thing even when tired or new to it. It has: the alert name, the owner, a time budget, the steps (what to do, what you should see, what to do if you do not), a final verification step, and who to escalate to when time runs out.<br>Follow-up: "which runbook step may change the system?" → the rollback step, and it must say who is allowed to run it.<br>Common mistake: answering "a documentation file" without saying what it contains.</p>
<p><strong>2 (fresher) — "How do you hand a system over to someone else?"</strong><br>Model answer: a README for people and a machine-readable index: architecture, environments, who has which access, how to deploy and roll back, alerts plus runbooks, the result of the restore test, cost, a secrets inventory (without values), known issues, contacts, how to tear it down. Then walk through it with the receiver and have them try it.<br>Follow-up: "how do you know the documents are not out of date?" → check what can be checked by machine (that they agree with each other), and ask someone else to rebuild from a clean machine.<br>Common mistake: just saying "write documentation", or forgetting to remove your own access.</p>
<p><strong>3 (1–2 years) — "How do you know your alerts are good?"</strong><br>Model answer: measure by rehearsal: time to detect, time to pick up, time to mitigate; averaged over several runs they become MTTD, MTTA and MTTR, and you compare MTTR with the RTO the client set (the RPO is checked by a data restore test, not by this rehearsal). A good alert sounds early enough without crying wolf, and each has a runbook and an owner.<br>Follow-up: "what if it cries wolf a lot?" → people get used to it and ignore it; tune the threshold/window or remove alerts that lead to no action.<br>Common mistake: "the more alerts the safer"; or confusing the RTO (a target set in advance) with the MTTR (a measured number).</p>
<p><strong>4 (3+ years) — "Design a rehearsal programme and cost control for 15 services."</strong><br>Model answer: a service catalog with owners, each service having a mandatory runbook and dashboard tile (checked in CI); a rotating rehearsal schedule in staging; a shared post-incident template with action items tracked as work items; mandatory cost tags enforced by Azure Policy, a monthly report per service, budgets and alerts per subscription.<br>Follow-up: "how do you enforce tags without blocking people's work?" → start in audit mode, fix gradually, and only then deny for the formal environments.<br>Common mistake: thinking a monitoring tool can replace a process with accountable people.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>van-hanh/</code> and save <code>probe.mjs</code> from the lesson. Run it against an address you have (your lab app or a small Node server you write) and watch it print the UP line.</li>
<li>Cause a controlled failure: stop that app (or the server), wait for the DOWN line, start it again, wait for the UP line. Note three timestamps and compute the "downtime" in seconds.</li>
<li>Write a one-page <code>runbook.yml</code> for the incident you just caused (name, owner, who to escalate to, steps with "what you should see", a final verification step). Ask a friend to follow it without asking you.</li>
<li>Take your own exported cost file (or the lesson's sample), run <code>04-bao-cao-chi-phi.mjs</code>, fix the column-mapping table if needed, and write 3 lines of "what we will do, who does it".</li>
<li>Build the <code>ban-giao/</code> folder as in the lesson, run <code>05-kiem-ban-giao.mjs</code> until it passes, then run gitleaks (if installed) on that folder.</li>
<li>Clean up the lab: <code>az group delete --name rg-labflow-lab --yes --no-wait</code> when you no longer need it (this deletes <strong>everything</strong> in the group; make sure the group name is right before running it).</li>
</ol><p><strong>Done when:</strong> you have a real timeline (three timestamps) from <code>probe.mjs</code>, a runbook someone else can follow, and a PASS result line from the handover checker (it prints the Vietnamese word for pass).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Runbook</span><span class="v">A step-by-step sheet for handling one kind of incident that anyone can follow.</span></div>
<div class="kv"><span class="k">Game day</span><span class="v">A controlled-failure session that tests alerts and runbooks before a real incident arrives.</span></div>
<div class="kv"><span class="k">Postmortem / PIR (Post Incident Review)</span><span class="v">A record of timeline, cause and follow-ups after an incident, written without blame.</span></div>
<div class="kv"><span class="k">Dashboard / Workbook</span><span class="v">A dashboard gathers monitoring tiles (a shared one is an Azure resource); a workbook combines text, log queries, metrics and parameters into a report.</span></div>
<div class="kv"><span class="k">MTTD / MTTA / MTTR</span><span class="v">The average time from failure to detection, to someone picking it up, and to customers using it again; say which meaning the R has.</span></div>
<div class="kv"><span class="k">RTO / RPO</span><span class="v">Targets set in advance: how long it may be down and how much data it may lose; compared with the measured numbers.</span></div>
<div class="kv"><span class="k">Cost Management Exports</span><span class="v">A feature that writes cost data on a schedule to CSV/Parquet files in a storage account.</span></div>
<div class="kv"><span class="k">Orphan resource</span><span class="v">A resource that still costs money but nobody uses or claims as owner.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A system that runs is not finished: it must also be visible (dashboard), announced (alert + runbook) and hand-over-able.</li>
<li>An incident rehearsal yields four numbers (detect, pick up, mitigate, close — averaged over many runs they are MTTD, MTTA and MTTR, and MTTR is compared with the RTO); each points to one thing to fix, and it belongs in lab/staging with someone holding the stopwatch.</li>
<li>A cost report answers "where did the money go, who owns it, what will the month end at": state the forecast's assumptions, catch untagged items and unusual days, and end with actions that have owners.</li>
<li>A handover package has a README for people and an index for machines; a machine can check that things agree, but only another person rebuilding from a clean machine proves it is right.</li>
<li>Never put secret values in the package; assign permissions to groups, and remove people who leave the project the same day.</li>
<li>For one VPS and one person, a README plus a one-page runbook is enough; machine checks and tag-based reports pay off once there is a second person or a client demanding traceability.</li>
</ul>
<p>📌 Further reading:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-portal/azure-portal-dashboards" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Create a dashboard in the Azure portal</span><span class="lc-sub">Private and shared dashboards (a shared one is an Azure resource); the source for section A.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/visualize/workbooks-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Azure Workbooks overview</span><span class="lc-sub">Interactive reports combining logs, metrics and parameters, and the permissions needed to view them.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-export-acm-data" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Create and manage exported data (Cost Management)</span><span class="lc-sub">Scheduled cost exports to CSV/Parquet and the data types you can export.</span></span>
</a>
<a class="link-card" href="https://azure.status.microsoft/en-us/status/history/" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">Azure status history</span><span class="lc-sub">Azure's Post Incident Reviews: a model of how a large provider writes its post-incident reports.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">An identity incident whose entry point was a test account without MFA: why you inventory accounts together with their MFA status.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">A secret scanner for folders and git history, to run before sending a handover package.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Dự án cuối khoá: LabFlow trên Azure</span>
<h2>Hệ thống chạy được chưa phải là xong: diễn tập sự cố, đọc hoá đơn thật của lab, và bàn giao như cho khách hàng</h2>
<p class="lead">Bài 12.1 dựng hạ tầng, bài 12.2 dựng dây chuyền deploy. Bài này làm phần mà người mới hay bỏ qua: <strong>vận hành</strong> (dashboard cho biết hệ thống đang thế nào, cảnh báo gọi đúng người, runbook nói người ấy làm gì) và <strong>bàn giao</strong> (một gói tài liệu mà người lạ cầm lên là chạy được). Học xong bạn làm được bốn việc: dựng danh mục ô dashboard có mục đích, diễn tập một sự cố và đo bốn con số của nó, lập báo cáo chi phí gửi được cho khách, và đóng một gói bàn giao mà máy kiểm tra được.</p>

<h3>Tình huống: anh trưởng nhóm nghỉ phép hai tuần (giả định)</h3>
<p>Tuần thứ ba ở OJT, anh trưởng nhóm báo: "Anh nghỉ hai tuần. Em giữ LabFlow nhé." Chiều đó người đại diện khách hàng nhắn ba câu: <strong>"Hệ thống đêm nay sập thì ai được gọi, và người đó làm gì?"</strong>, <strong>"Tháng này đã tiêu bao nhiêu, cuối tháng sẽ là bao nhiêu?"</strong>, và <strong>"Nếu tuần sau em được chuyển sang dự án khác, ai tiếp quản được mà không phải hỏi em?"</strong></p>
<p>Ba câu hỏi ấy chính là ba phần của bài: diễn tập sự cố, báo cáo chi phí, tài liệu bàn giao. Nếu chưa trả lời được, hệ thống "chạy" nhưng chưa "vận hành được".</p>

<h3>Liên tưởng: bàn giao ca trực ở bệnh viện</h3>
<p>Y tá ca đêm không nói "bệnh nhân vẫn ổn" rồi đi về. Họ đưa <strong>sổ bàn giao</strong>: ai đang nằm giường nào, thuốc đã cho lúc mấy giờ, việc nào dang dở, số điện thoại bác sĩ trực, và việc cần làm nếu báo động kêu. Người nhận ca đọc sổ <em>không cần gọi lại</em> người cũ. Đó cũng là tiêu chuẩn của gói bàn giao: <strong>người nhận làm được việc mà không cần hỏi lại bạn</strong>. Còn diễn tập sự cố giống buổi tập chữa cháy: tập khi chưa có cháy thật, bấm giờ xem mất bao lâu để mọi người ra hết.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">agile-teamwork 5.4 (báo cáo sau sự cố — postmortem)</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-4-ra-mat-tuan-dau">deploy-vps 15.4 (runbook một trang cho một VPS)</a>: cách viết báo cáo sau sự cố và một tờ hướng dẫn xử lý ngắn gọn. Bài này <strong>không dạy lại</strong> hai kỹ năng ấy; nó đưa chúng lên Azure và thêm phần đo thời gian, chi phí và kiểm bàn giao bằng máy.</p></div>
<p>Trong chính khoá này, các mảnh đã đặt ở <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 (cảnh báo, action group, runbook đầu tiên)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 (sao lưu đã diễn tập khôi phục)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 (ngân sách và phân tích chi phí)</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-12-1-ha-tang">12.1 (hạ tầng bằng mã)</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-12-2-pipeline">12.2 (pipeline)</a>. Bài này ghép chúng thành một việc có đầu có cuối. Kiến thức nền về log, metric và cảnh báo nói chung nằm ở khoá <a href="/courses/observability-monitoring">observability-monitoring</a>; về xử lý sự cố bài bản, khoá <a href="/courses/incident-response">incident-response</a> (đang soạn) sẽ học kỹ.</p>

<h3>Bản đồ: từ "chạy được" tới "bàn giao được"</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhìn thấy</span><span class="lz-d">Dashboard trả lời "bây giờ hệ thống thế nào?" trong năm giây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Được báo</span><span class="lz-d">Alert gọi đúng người; mỗi alert có runbook.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Diễn tập</span><span class="lz-d">Gây lỗi có kiểm soát, bấm giờ, làm theo runbook.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rút bài học</span><span class="lz-d">Báo cáo sau sự cố, sửa runbook, sửa ngưỡng cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đọc hoá đơn</span><span class="lz-d">Báo cáo chi phí theo môi trường, tag, ngày bất thường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Bàn giao</span><span class="lz-d">Gói tài liệu + máy kiểm: người nhận không phải hỏi lại.</span></div>
</div>

<h3>Đối chiếu AWS ↔ Azure: cùng việc vận hành, tên khác</h3>
<table>
<thead><tr><th>Việc</th><th>AWS (đã học)</th><th>Azure</th><th>Nói ở</th></tr></thead>
<tbody>
<tr><td>Bảng theo dõi</td><td>CloudWatch dashboards</td><td>Azure dashboards, Azure Workbooks</td><td>mục A của bài</td></tr>
<tr><td>Cảnh báo gọi người</td><td>CloudWatch alarm + SNS</td><td>Alert rule + action group</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a></td></tr>
<tr><td>"Ai đổi gì, lúc nào?"</td><td>CloudTrail</td><td>Activity log</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3</a></td></tr>
<tr><td>Hoá đơn và ngân sách</td><td>Cost Explorer, Budgets</td><td>Cost analysis, Budgets, Exports</td><td>mục C; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a></td></tr>
<tr><td>Tình trạng của chính nhà cung cấp</td><td>AWS Health Dashboard</td><td>Azure Service Health, lịch sử trạng thái Azure</td><td>mục "Góc sự cố"</td></tr>
<tr><td>Quy trình tự động hoá thao tác</td><td>Systems Manager Automation</td><td>Azure Automation (runbook tự chạy)</td><td>chỉ nhắc tên</td></tr>
<tr><td>Gây lỗi có kiểm soát bằng dịch vụ</td><td>AWS Fault Injection Service</td><td>Azure Chaos Studio</td><td>chỉ nhắc tên</td></tr>
</tbody></table>
<p>Bảng này tự lập từ tên dịch vụ; khi cần chi tiết tương ứng, đối chiếu trang <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services</a> của Microsoft. Bài này <em>không</em> dùng Automation hay Chaos Studio: ở quy mô lab, một tờ runbook và một lệnh <code>az webapp stop</code> là đủ để học đúng thứ cần học.</p>

<h3>A. Dashboard: mỗi ô trả lời một câu hỏi</h3>
<p><strong>Azure dashboard</strong> (bảng điều khiển trên cổng Azure) là một màn hình gom nhiều ô theo dõi. Theo trang tài liệu của Microsoft (cập nhật 27/05/2026, đọc 10/12/2026): dashboard mới tạo là <em>riêng tư</em>; khi xuất bản để chia sẻ thì nó "được triển khai như một tài nguyên Azure trong subscription của bạn" — nghĩa là quyền xem/sửa đi qua Azure RBAC như mọi tài nguyên khác. Cạnh đó có <strong>Azure Workbooks</strong>: theo trang giới thiệu (cập nhật 02/04/2026), đó là "tấm vải linh hoạt" gộp chữ, truy vấn log, metric và tham số thành báo cáo tương tác; người xem cần quyền trên các tài nguyên có trong workbook (các role được nhắc tên: Monitoring Reader, Monitoring Contributor, Workbooks Contributor). Hai trang <strong>không</strong> nói cách dựng chúng bằng Bicep/Terraform hay CLI, nên bài không hứa điều đó; kiểm tài liệu của từng công cụ khi cần.</p>
<p>Vì dashboard dễ bị sửa tay rồi quên, tôi khuyên giữ <strong>danh mục ô</strong> (panel catalog) bằng một tệp YAML nằm trong repo: mỗi ô ghi <em>câu hỏi nó trả lời</em>, nguồn dữ liệu, truy vấn, người sở hữu. Dashboard là bản "vẽ ra"; danh mục là bản "ghi luật". Người tiếp quản đọc danh mục là dựng lại được dashboard, kể cả khi ai đó lỡ xoá nó.</p>
<pre><code class="language-yaml"># Danh mục ô dashboard: mỗi ô trả lời MỘT câu hỏi, có truy vấn, người sở hữu, và việc/quyết định mà nó phục vụ
# Sáu ô dưới đây là VÍ DỤ cho bốn tầng của bài; đội của bạn thay bằng ô của mình (nguyên tắc: ô nào không phục vụ quyết định thì bỏ).
panels:
  # Tầng 1 — Còn sống không?
  - id: p-healthz
    question: /healthz từ bên ngoài có trả 200 không trong 30 phút qua?
    source: Application Insights (availability test)
    query: AppAvailabilityResults | where TimeGenerated &gt; ago(30m) | summarize ok=countif(Success == true), fail=countif(Success == false) by bin(TimeGenerated, 5m)
    decision: có fail liên tiếp thì mở runbook 5xx; cùng tín hiệu với probe.mjs của bài
    owner: nhom-van-hanh-labflow
  # Tầng 2 — Đang lỗi không?
  - id: p-5xx
    question: Có bao nhiêu yêu cầu lỗi 5xx trong 30 phút qua?
    source: Log Analytics
    query: AppRequests | where TimeGenerated &gt; ago(30m) and ResultCode startswith "5" | summarize n=count() by bin(TimeGenerated, 1m)
    decision: khớp alert-labflow-5xx
    owner: nhom-van-hanh-labflow
  # Tầng 3 — Có chậm không?
  - id: p-latency
    question: Thời gian trả lời chậm nhất của 5% yêu cầu (p95) là bao nhiêu?
    source: Log Analytics
    query: AppRequests | where TimeGenerated &gt; ago(30m) | summarize p95=percentile(DurationMs, 95) by bin(TimeGenerated, 5m)
    decision: khớp alert-labflow-latency
    owner: nhom-van-hanh-labflow
  # Tầng 4 — Sắp hết sức không? Tốn bao nhiêu?
  - id: p-cpu
    question: CPU của App Service plan có gần chạm trần không?
    source: Azure Monitor metrics
    query: "metric CpuPercentage của plan-labflow-lab (Microsoft.Web/serverfarms), trung bình 5 phút, 24 giờ"
    decision: liên tục trên 80% thì cân nhắc nâng gói hoặc tìm nguyên nhân
    owner: nhom-van-hanh-labflow
  - id: p-db-storage
    question: CSDL PostgreSQL đã dùng bao nhiêu phần trăm dung lượng?
    source: Azure Monitor metrics
    query: "metric storage_percent của pg-labflow-lab (Microsoft.DBforPostgreSQL/flexibleServers), tối đa, 7 ngày"
    decision: tăng đều về phía 80% thì lên kế hoạch mở rộng trước khi đầy
    owner: nhom-van-hanh-labflow
  - id: p-cost
    question: Chi phí tháng này so với ngân sách ra sao?
    source: Cost Management (cost analysis)
    query: "Cost analysis, phạm vi rg-labflow-lab và rg-labflow-stg, nhóm theo tag env, theo ngày"
    decision: dự báo vượt ngân sách thì xem báo cáo chi phí (mục C)
    owner: nhom-van-hanh-labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có workspace Log Analytics hay tài khoản Azure) — trên máy bạn, cần thấy:</strong> dán từng truy vấn KQL (p-healthz, p-5xx, p-latency) vào mục <em>Logs</em> của workspace (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a>); ba ô còn lại (p-cpu, p-db-storage, p-cost) xem ở Metrics hoặc Cost analysis. Bảng <code>AppRequests</code> có dữ liệu khi App Insights đã gắn vào ứng dụng (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2</a>). <strong>Đạt khi:</strong> mỗi truy vấn KQL trả ra một bảng (kể cả bảng rỗng khi hệ thống khoẻ), không báo lỗi cú pháp; mỗi ô metric hiện một đường biểu đồ.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 — Còn sống không?</span><span class="lz-v">Một ô duy nhất: /healthz từ bên ngoài trả 200 hay không (thăm dò chủ động; ô p-healthz)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — Đang lỗi không?</span><span class="lz-v">Số lỗi 5xx theo phút (ô p-5xx); khớp với alert-labflow-5xx</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — Có chậm không?</span><span class="lz-v">p95 thời gian trả lời (ô p-latency); khớp với alert-labflow-latency</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 — Sắp hết sức không? Tốn bao nhiêu?</span><span class="lz-v">CPU của plan (ô p-cpu), dung lượng CSDL (ô p-db-storage), chi phí tháng so với ngân sách (ô p-cost)</span></div>
</div>
<p>Sáu ô trong <code>panels.yml</code> ở trên chỉ là <strong>ví dụ</strong> cho bốn tầng này (mỗi tầng ít nhất một ô; tầng 4 có ba ô); đội của bạn thay bằng ô của mình. Tên bảng <code>AppAvailabilityResults</code> và tên metric <code>CpuPercentage</code>, <code>storage_percent</code> là tên thường gặp — kiểm lại trong mục <em>Metrics</em>/<em>Logs</em> của tài nguyên bạn. Hai ô chi phí và metric không phải truy vấn KQL: xem chúng ở Metrics hoặc Cost analysis.</p>
<p>Bốn tầng trên là quy ước của bài (không phải quy định của Azure): đi từ câu hỏi gấp nhất xuống câu hỏi chậm nhất. Quy tắc nhỏ giúp dashboard khỏi thành "tường đồng hồ không ai nhìn": <strong>ô nào không gắn với một cảnh báo hoặc một quyết định thì bỏ</strong>. Phần kiểm bàn giao ở mục D bắt đúng điều này: mỗi cảnh báo phải có một ô.</p>

<h3>B. Diễn tập sự cố: gây lỗi có kiểm soát và bấm giờ</h3>
<p>Một sự cố thật luôn xảy ra vào lúc bạn không chuẩn bị. Diễn tập (người ta gọi là <em>game day</em> — ngày chơi trận giả) cho bạn chuẩn bị trước: gây một lỗi nhỏ, ở nơi an toàn, có người cầm đồng hồ, rồi làm đúng theo runbook. Mục tiêu <em>không</em> phải "không ai sai", mà là <strong>tìm chỗ runbook thiếu hoặc cảnh báo chậm khi chưa có khách nào bị ảnh hưởng</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chọn kịch bản</span><span class="lz-d">Một lỗi, một nơi an toàn (lab/staging), một người giữ đồng hồ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Mở đồng hồ</span><span class="lz-d">Thăm dò /healthz từ ngoài, ghi lúc đổi trạng thái.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Gây lỗi</span><span class="lz-d">Đổi một cấu hình, hoặc dừng ứng dụng; ghi giờ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xử lý theo runbook</span><span class="lz-d">Xác nhận, khoanh vùng, "ai đổi gì", hoàn tác, kiểm lại.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Viết báo cáo</span><span class="lz-d">Dòng thời gian + bốn con số + việc cần làm có chủ.</span></div>
</div>
<p>Đồng hồ ở đây là một chương trình Node nhỏ, <code>probe.mjs</code>: cứ vài giây gọi một địa chỉ, và chỉ ghi lại <em>lúc trạng thái đổi</em> (tốt thành hỏng, hỏng thành tốt). Đây là công cụ thật; bạn dùng nó cả ở máy soạn lẫn trên ứng dụng thật của mình.</p>
<pre><code class="language-javascript">// probe.mjs — "đồng hồ bấm giờ" cho buổi diễn tập sự cố.
// Thăm dò một URL theo chu kỳ, ghi lại LÚC trạng thái đổi (tốt &lt;-&gt; hỏng) và in tóm tắt khi dừng.
// Dùng như thư viện (import { createProbe }) hoặc chạy thẳng:
//   node probe.mjs &lt;URL&gt; [chu-kỳ-giây=2] [tối-đa-giây=600]
// Dừng sớm bằng Ctrl+C: bản tóm tắt vẫn được in.
import { pathToFileURL } from 'node:url';

export function createProbe({ url, everyMs = 2000, timeoutMs = 3000, log = () =&gt; {} }) {
  const events = []; // { at, state: 'up' | 'down', detail }
  let state = null;
  let timer = null;
  const t0 = Date.now();
  const one = async () =&gt; {
    let up = false;
    let detail = '';
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      up = res.status === 200;
      detail = &#96;HTTP &#36;{res.status}&#96;;
    } catch (e) {
      detail = &#96;không kết nối được (&#36;{e.name})&#96;;
    }
    const now = up ? 'up' : 'down';
    if (now !== state) {
      state = now;
      const ev = { at: Date.now(), state: now, detail };
      events.push(ev);
      log(ev, t0);
    }
  };
  return {
    start() { timer = setInterval(one, everyMs); return one(); },
    stop() { clearInterval(timer); },
    events,
    t0,
  };
}

export function summarize(events) {
  // Trả về các "đợt hỏng": từ lần đầu thấy down tới lần up kế tiếp.
  const outages = [];
  let open = null;
  for (const ev of events) {
    if (ev.state === 'down' &amp;&amp; !open) open = { from: ev.at, to: null };
    if (ev.state === 'up' &amp;&amp; open) { open.to = ev.at; outages.push(open); open = null; }
  }
  if (open) outages.push(open);
  return outages;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [url, every = '2', max = '600'] = process.argv.slice(2);
  if (!url) { console.error('Cách dùng: node probe.mjs &lt;URL&gt; [chu-kỳ-giây] [tối-đa-giây]'); process.exit(2); }
  const hhmmss = (ms) =&gt; new Date(ms).toISOString().slice(11, 19);
  const p = createProbe({
    url, everyMs: Number(every) * 1000,
    log: (ev) =&gt; console.log(&#96;&#36;{hhmmss(ev.at)}  &#36;{ev.state === 'up' ? 'TỐT ' : 'HỎNG'}  &#36;{ev.detail}&#96;),
  });
  const done = () =&gt; {
    p.stop();
    const outs = summarize(p.events);
    console.log(&#96;&#92;nSố đợt hỏng: &#36;{outs.length}&#96;);
    outs.forEach((o, i) =&gt; console.log(&#96;  đợt &#36;{i + 1}: &#36;{hhmmss(o.from)} → &#36;{o.to ? hhmmss(o.to) + &#96; (&#36;{Math.round((o.to - o.from) / 1000)} giây)&#96; : 'CHƯA PHỤC HỒI'}&#96;));
    process.exit(0);
  };
  process.on('SIGINT', done);
  setTimeout(done, Number(max) * 1000);
  p.start();
}</code></pre>
<p>Chạy thử nó thật vào một server cục bộ tự tốt, rồi hỏng 2 giây, rồi tốt lại (cổng 20451; giờ in theo UTC, nên máy bạn sẽ ra giờ khác):</p>
<div class="out">$ node probe.mjs http://127.0.0.1:20451/healthz 0.3 5   # chu kỳ 0,3 giây, dừng sau 5 giây
10:56:02  TỐT   HTTP 200
10:56:04  HỎNG  HTTP 503
10:56:06  TỐT   HTTP 200

Số đợt hỏng: 1
  đợt 1: 10:56:04 → 10:56:06 (2 giây)</div>
<p>Giờ tới buổi diễn tập đầy đủ. Chương trình <code>02-dien-tap.mjs</code> bật một "LabFlow giả" (server thật ở 127.0.0.1:20450), gây lỗi, để một bộ cảnh báo tự dựng phát hiện, rồi chạy các bước runbook <em>giống</em> runbook 5xx của bài 7.3: xác nhận, tìm "ai đổi gì" trong activity log giả, hoàn tác, kiểm lại. Phần quyết định cảnh báo nằm ở đoạn này:</p>
<pre><code class="language-javascript">  const probe = createProbe({ url: &#96;http://127.0.0.1:&#36;{PORT}/healthz&#96;, everyMs: 100, timeoutMs: 500 });
  let consecutiveBad = 0, consecutiveGood = 0, alert = 'Resolved';
  // bộ đánh giá cảnh báo chạy riêng, đọc kết quả từ probe mỗi 100 ms
  const evalTimer = setInterval(() =&gt; {
    const last = probe.events.at(-1);
    if (!last) return;
    if (last.state === 'down') { consecutiveBad++; consecutiveGood = 0; } else { consecutiveGood++; consecutiveBad = 0; }
    if (alert === 'Resolved' &amp;&amp; consecutiveBad &gt;= 3) { alert = 'Fired'; stamp('fired'); }
    if (alert === 'Fired' &amp;&amp; consecutiveGood &gt;= 3) { alert = 'Resolved'; stamp('resolved'); }
  }, 100);</code></pre>
<div class="callout warn"><p><strong>Đây là mô phỏng, không phải Azure Monitor thật.</strong> Thật: server HTTP, các lần gọi, và đồng hồ đo bằng giờ máy. Mô phỏng: quy tắc "3 lần thăm dò liên tiếp lỗi thì firing, 3 lần tốt thì resolved" (mô phỏng ý tưởng cửa sổ và tần suất của <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">cảnh báo ở 7.3</a>); bỏ qua action group, độ trễ gửi thông báo và activity log thật. Thang thời gian thu nhỏ: vài trăm mili-giây thay cho vài phút.</p></div>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — quy tắc cảnh báo tự dựng: 3 thăm dò liên tiếp lỗi =&gt; firing; 3 tốt =&gt; resolved
+   0 ms  bắt đầu thăm dò /healthz — hệ thống bình thường
+ 410 ms  GÂY SỰ CỐ: ai đó đổi app setting FAIL_MODE=on (ghi vào activity log giả)
+ 714 ms  CẢNH BÁO firing (3 thăm dò hỏng liên tiếp)
+ 867 ms  người trực ACK cảnh báo, mở runbook
+ 931 ms  runbook bước 1 (xác nhận): /healthz trả 500 — lỗi có thật
+ 994 ms  runbook bước 2 (ai đổi gì?): dev-b@labflow.example ghi Microsoft.Web/sites/config/write ngay trước lỗi
+1055 ms  runbook bước 3 (hoàn tác): đặt lại FAIL_MODE=off
+1418 ms  cảnh báo Resolved (3 thăm dò tốt liên tiếp)

Bốn con số của một buổi diễn tập (một lần chạy, máy soạn):
  phát hiện (inject → firing)          304 ms
  nhận việc (firing → ack)             153 ms
  giảm thiệt hại (inject → thăm dò tốt)   708 ms
  đóng sự cố (inject → resolved)      1008 ms
  người dùng thấy hỏng thật sự: 708 ms (đợt hỏng đầu tiên theo probe)

Đã ghi postmortem-nhap.md (19 dòng) từ chính dòng thời gian trên.</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1), <strong>một lần chạy</strong> — máy bạn sẽ ra số khác. Bốn con số đáng nhớ, mỗi con chỉ ra một chỗ cần sửa:</p>
<table>
<thead><tr><th>Con số</th><th>Nghĩa</th><th>Tên trong nghề</th><th>Nếu quá lớn, sửa ở đâu</th></tr></thead>
<tbody>
<tr><td>Phát hiện (inject → firing)</td><td>Từ lúc hỏng tới lúc cảnh báo kêu</td><td>Time to Detect (TTD); trung bình nhiều sự cố = <strong>MTTD</strong></td><td>Chu kỳ và cửa sổ đánh giá của alert rule</td></tr>
<tr><td>Nhận việc (firing → ack)</td><td>Từ lúc kêu tới lúc có người nhận</td><td>Time to Acknowledge (TTA); trung bình = <strong>MTTA</strong></td><td>Action group gọi ai, có người trực thật không</td></tr>
<tr><td>Giảm thiệt hại (inject → thăm dò tốt)</td><td>Từ lúc hỏng tới lúc khách dùng lại được</td><td>Time to Recover/Restore; trung bình = <strong>MTTR</strong> (cách hiểu bài này dùng)</td><td>Runbook: bước hoàn tác có rõ và có quyền chạy không</td></tr>
<tr><td>Đóng sự cố (inject → resolved)</td><td>Từ lúc hỏng tới lúc cảnh báo tự tắt</td><td>Time to Resolve; một số đội cũng gọi là MTTR</td><td>Điều kiện giải quyết của alert rule</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chữ "M" là Mean (trung bình), và chữ "R" có ít nhất ba nghĩa.</strong> Một buổi diễn tập chỉ cho <em>một mẫu</em> (một TTD, một TTA…); muốn có MTTD, MTTA, MTTR thì lấy trung bình qua nhiều buổi hoặc nhiều sự cố — ví dụ bốn buổi cho TTD là 3, 5, 4, 4 phút thì MTTD = 4 phút. Chữ R trong MTTR có thể là Recover (khách dùng lại được), Repair (sửa xong nguyên nhân) hoặc Resolve (đóng sự cố); hai đội dùng hai nghĩa thì số không so sánh được. Vì thế bài gọi con số "giảm thiệt hại" là MTTR theo nghĩa Recover và ghi rõ như thế trong báo cáo.</p></div>
<p>Hai thuật ngữ nữa hay đi cùng, và dễ nhầm với bốn con số trên vì chúng là <strong>mục tiêu đặt trước</strong>, còn bốn con số là <strong>kết quả đo</strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RTO — Recovery Time Objective (thời gian khôi phục mục tiêu)</span><span class="v">Hệ thống được phép hỏng tối đa bao lâu. Chủ sản phẩm/khách hàng quyết định; đem so với con số MTTR đo được.</span></div>
<div class="kv"><span class="k">RPO — Recovery Point Objective (điểm khôi phục mục tiêu)</span><span class="v">Được phép mất tối đa bao nhiêu dữ liệu, tính bằng thời gian ("mất tối đa 15 phút giao dịch"). Quyết định tần suất sao lưu.</span></div>
</div>
<p>Cách dùng cùng nhau: giả sử khách đặt <strong>RTO = 30 phút</strong>. Buổi diễn tập đo "giảm thiệt hại" là 12 phút ⇒ đạt, còn dư 18 phút; nếu đo 45 phút ⇒ vượt RTO, phải sửa runbook (thường là bước hoàn tác chưa rõ hoặc chưa ai có quyền chạy) rồi tập lại. Buổi diễn tập trong bài đo <em>thời gian</em>, <strong>không đo dữ liệu mất</strong>, nên không kiểm được RPO; RPO được kiểm bằng buổi thử khôi phục cơ sở dữ liệu ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4</a> (so thời điểm của bản sao lưu dùng để khôi phục với thời điểm sự cố), và ngày thử gần nhất được ghi trong <code>handover.yml</code> (<code>restore_test</code>).</p>
<p>Chương trình cũng sinh bản nháp báo cáo sau sự cố từ chính dòng thời gian đo được (tệp thật <code>postmortem-nhap.md</code>). Viết kiểu <em>không đổ lỗi</em>: hỏi "hệ thống cho phép điều đó xảy ra như thế nào" thay vì "ai làm hỏng". Phần "việc cần làm" bắt buộc có người nhận và hạn, nếu không nó chỉ là lời hứa.</p>
<pre><code class="language-text"># Review sau sự cố (bản nháp, viết không đổ lỗi cho ai)

## Tóm tắt
Một thay đổi app setting làm /healthz trả 500; cảnh báo kêu; người trực hoàn tác theo runbook.

## Dòng thời gian (thang thu nhỏ, mili-giây tính từ lúc bắt đầu)
- +   0 ms: bắt đầu thăm dò /healthz — hệ thống bình thường
- + 410 ms: GÂY SỰ CỐ: ai đó đổi app setting FAIL_MODE=on (ghi vào activity log giả)
- + 714 ms: CẢNH BÁO firing (3 thăm dò hỏng liên tiếp)
- + 867 ms: người trực ACK cảnh báo, mở runbook
- + 931 ms: runbook bước 1 (xác nhận): /healthz trả 500 — lỗi có thật
- + 994 ms: runbook bước 2 (ai đổi gì?): dev-b@labflow.example ghi Microsoft.Web/sites/config/write ngay trước lỗi
- +1055 ms: runbook bước 3 (hoàn tác): đặt lại FAIL_MODE=off
- +1418 ms: cảnh báo Resolved (3 thăm dò tốt liên tiếp)

## Việc cần làm (mỗi việc: một người chịu trách nhiệm + hạn)
- [ ] Thêm kiểm tra trước khi đổi app setting production (người: ?, hạn: ?)
- [ ] Cập nhật runbook nếu bước nào thừa/thiếu (người: ?, hạn: ?)</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — diễn tập thẳng trên production mà không báo ai.</strong> Một buổi "diễn tập" không báo trước với khách thì với họ chính là sự cố thật. Diễn tập ở lab hoặc staging; nếu bắt buộc phải làm ở production thì có lịch, có người đồng ý, có người ngồi cạnh tay đặt sẵn lệnh hoàn tác, và có giờ dừng cứng.</p></div>
<p>Trên tài khoản của bạn, cùng buổi diễn tập đó dùng ứng dụng thật ở <code>rg-labflow-lab</code> (dựng từ 12.1, mã LabFlow đã deploy ở 12.2). Nếu chưa deploy mã nào thì không có <code>/healthz</code> và đồng hồ không bao giờ in TỐT; khi đó hãy thăm dò <code>https://$HOST/</code> (trang mặc định của App Service). Gây lỗi bằng cách <em>dừng</em> web app rồi bật lại; <code>probe.mjs</code> chạy ở một terminal khác để bấm giờ. Script dưới đây chỉ gom các lệnh <code>az</code> cho bạn; nó đã qua <code>shellcheck</code> thật (kết quả ngay sau):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 12.3 trên tài khoản Azure của BẠN. Cần: rg-labflow-lab đã dựng ở bài 12.1, probe.mjs đã lưu cạnh tệp này, Node 22+.
# Cách dùng: ./lab-van-hanh.sh &lt;tên-web-app&gt;
set -euo pipefail
RG=rg-labflow-lab
APP="&#36;{1:?cách dùng: ./lab-van-hanh.sh &lt;tên-web-app&gt;}"

HOST="$(az webapp show --resource-group "$RG" --name "$APP" --query defaultHostName --output tsv)"
echo "địa chỉ: https://$HOST"

# 1) Tag của resource group, và tài nguyên nào chưa có tag owner
az group show --name "$RG" --query tags --output json
az resource list --resource-group "$RG" --query "[?tags.owner==null].{ten:name,loai:type}" --output table

# 2) Diễn tập: mở terminal thứ hai chạy đồng hồ, rồi quay lại đây
echo "Terminal 2: node probe.mjs https://$HOST/healthz 5 900"
read -r -p "Đồng hồ đã chạy? Enter để DỪNG web app (gây sự cố có kiểm soát)... " _
az webapp stop --resource-group "$RG" --name "$APP"
read -r -p "Làm theo runbook của bạn. Xong thì Enter để KHỞI ĐỘNG lại web app... " _
az webapp start --resource-group "$RG" --name "$APP"

# 3) Ai đã làm gì trong giờ vừa qua (dòng thời gian cho bản review sau sự cố)
# Activity log có độ trễ vài phút: chạy ngay sau lệnh start có thể ra BẢNG RỖNG. Chờ rồi mới truy vấn.
read -r -p "Chờ khoảng 3-5 phút cho activity log cập nhật, rồi Enter để xem... " _
az monitor activity-log list --resource-group "$RG" --offset 1h &#92;
  --query "[?contains(operationName.value, 'Microsoft.Web/sites')].{khi:eventTimestamp,ai:caller,viec:operationName.value}" --output table</code></pre>
<div class="out">ShellCheck - shell script analysis tool | version: 0.11.0
$ shellcheck lab-van-hanh.sh
(không có cảnh báo) | mã thoát 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure, không gọi lệnh chạm tài khoản) — trên máy bạn, cần thấy:</strong> (1) <code>az group show … --query tags</code> in ra các tag của resource group; (2) bảng tài nguyên chưa có tag <code>owner</code> (có thể rỗng nếu 12.1 gắn đủ); (3) sau <code>az webapp stop</code>, terminal chạy <code>probe.mjs</code> in một dòng HỎNG, sau <code>az webapp start</code> in một dòng TỐT (app cần vài chục giây khởi động, nên dòng TỐT không tới ngay); (4) bảng activity log có ít nhất hai dòng thao tác <code>Microsoft.Web/sites</code> ứng với lúc dừng và bật, kèm tên người gọi — <strong>activity log có độ trễ vài phút</strong>, nên chạy <code>az monitor activity-log list</code> ngay sau <code>az webapp start</code> có thể ra bảng rỗng; script dừng lại bắt bạn chờ 3–5 phút (rồi mới Enter), và nếu bảng vẫn rỗng thì chờ thêm rồi chạy lại đúng lệnh đó. Mã trạng thái khi app bị dừng tuỳ nền tảng, bài không khẳng định số cụ thể — probe chỉ cần thấy "không phải 200". <strong>Đạt khi:</strong> bạn tính ra được bốn con số của buổi tập, bằng giờ trên màn hình. Lưu ý về tiền: App Service tính theo gói (plan), nên dừng riêng web app chưa chắc làm hoá đơn dừng — kiểm trang giá chính thức; cách chắc chắn là xoá cả resource group ở cuối lab.</p></div>

<h3>C. Báo cáo chi phí thật của lab</h3>
<p>Ngân sách và cảnh báo (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>) trả lời câu "đã vượt chưa". Báo cáo chi phí trả lời câu khác, khó hơn: <strong>tiền đi đâu, ai chịu, và cuối tháng sẽ bao nhiêu</strong>. Khách hàng và quản lý hỏi đúng ba điều đó.</p>
<p>Lấy dữ liệu ở đâu: <em>Cost analysis</em> trên cổng Azure (lọc theo resource group hoặc tag) cho cái nhìn nhanh. Muốn tự xử lý, dùng <strong>Exports</strong> trong Cost Management: theo trang hướng dẫn (đọc 10/12/2026; trang có siêu dữ liệu cập nhật 26/09/2025), export định kỳ ghi tệp vào một storage account ở dạng CSV hoặc Parquet, và có các loại dữ liệu như "Cost and usage details (actual)", "(amortized)" và "(usage only)". Trang <strong>không</strong> liệt kê tên cột và không nêu lệnh <code>az</code> cho việc này, nên bài không bịa chúng: chương trình của bài đọc một tệp CSV với <em>bảng ánh xạ tên cột</em> ở đầu tệp, bạn mở tệp xuất của mình, xem dòng tiêu đề, rồi sửa bảng cho khớp.</p>
<div class="callout danger"><p><strong>Dữ liệu dưới đây là MẪU tự dựng, đơn vị giả định "đv" — không phải giá hay hoá đơn Azure.</strong> Tôi dùng dữ liệu giả để bạn thấy được cách đọc báo cáo; số thật của bạn sẽ khác. Không chép giá dịch vụ từ bài này; xem trang giá chính thức.</p></div>
<p>Bước 1 — sinh tệp mẫu (10 ngày, từ 01/12 đến hết hôm nay 10/12/2026 — "đã tiêu" không thể gồm ngày chưa tới; mai chạy lại thì có thêm một ngày; có sẵn ba "mồi" để bắt: một ngày log tăng vọt, một địa chỉ IP công khai và một đĩa mồ côi không có tag):</p>
<div class="out">đã ghi chi-phi-mau.csv: 67 dòng dữ liệu (10 ngày, 01 → 10/12/2026, đơn vị giả định)
date,resourceGroup,serviceName,resourceName,env,owner,cost
2026-12-01,rg-labflow-lab,App Service,plan-labflow-lab,lab,cuong,6.00
2026-12-01,rg-labflow-lab,PostgreSQL,pg-labflow-lab,lab,cuong,5.00
2026-12-01,rg-labflow-lab,Log Analytics,log-labflow-lab,lab,cuong,1.00</div>
<p>Bước 2 — chạy công cụ báo cáo (đây là công cụ thật, chỉ có dữ liệu là giả):</p>
<pre><code class="language-javascript">// Tên cột có thể gặp, không phân biệt hoa thường (ĐOÁN — kiểm tên cột trong tệp xuất của bạn rồi sửa danh sách này).
const CANDIDATES = {
  date: ['date', 'usagedate', 'datekey'],
  rg: ['resourcegroup', 'resourcegroupname'],
  service: ['servicename', 'metercategory', 'consumedservice'],
  resource: ['resourcename', 'instancename', 'resourceid'],
  env: ['env', 'tag_env'],
  owner: ['owner', 'tag_owner'],
  cost: ['cost', 'costinbillingcurrency', 'pretaxcost'],
};
const text = readFileSync(file, 'utf8').trim().split('&#92;n');
const header = text[0].split(',').map((h) =&gt; h.trim());
const col = {};
for (const [key, names] of Object.entries(CANDIDATES)) {
  const i = header.findIndex((h) =&gt; names.includes(h.toLowerCase()));
  col[key] = i;
}
console.log('cột đọc được:', Object.entries(col).map(([k, i]) =&gt; &#96;&#36;{k}=&#36;{i &lt; 0 ? '(THIẾU)' : header[i]}&#96;).join('  '));
if (col.date &lt; 0 || col.cost &lt; 0 || col.resource &lt; 0) { console.error('thiếu cột bắt buộc (date, cost, resource) — sửa CANDIDATES'); process.exit(1); }</code></pre>
<div class="out">cột đọc được: date=date  rg=resourceGroup  service=serviceName  resource=resourceName  env=env  owner=owner  cost=cost
# Báo cáo chi phí lab (2026-12-01 → 2026-12-10, 10 ngày) — đơn vị: đv

- Tổng đã tiêu: 183.40 đv
- Trung bình 7 ngày gần nhất: 20.69 đv/ngày
- Dự báo cả tháng (giả định: 31 ngày × mức trung bình 7 ngày gần nhất): 641.26 đv
- Dự báo nếu bỏ ngày bất thường khỏi 7 ngày gần nhất: 516.15 đv (một ngày đột biến kéo dự báo lên — nêu cả hai con số)
- Ngân sách tháng: 400.00 đv → VƯỢT dự báo 241.26

## Theo môi trường (tag env)
- lab            150.00  (81.8%)
- staging         18.00  (9.8%)
- (không tag)     15.40  (8.4%)

## Theo resource group
- rg-labflow-lab     165.40
- rg-labflow-stg      18.00

## Năm tài nguyên đắt nhất
- plan-labflow-lab [App Service]              60.00
- pg-labflow-lab [PostgreSQL]                 50.00
- log-labflow-lab [Log Analytics]             34.00
- plan-labflow-stg [App Service]              18.00
- disk-vm-da-xoa [Disk]                        9.00

## Ngày bất thường (&gt; 1,5 × trung vị theo ngày)
- 2026-12-09: 44.90 (trung vị 14.90)

## Tài nguyên thiếu tag env/owner — nghi mồ côi
- disk-vm-da-xoa           9.00 đã tiêu; nếu để nguyên tới hết tháng: thêm khoảng 31.50
- pip-thu-nghiem           6.40 đã tiêu; nếu để nguyên tới hết tháng: thêm khoảng 16.80

## Việc nên làm
- Hỏi chủ của pip-thu-nghiem, disk-vm-da-xoa rồi gắn tag hoặc xoá.
- Xem nhật ký ngày 2026-12-09: cái gì tăng đột biến (log nạp nhiều? vòng lặp lỗi?).</div>
<p>Đọc báo cáo này như người vận hành:</p>
<ul>
<li><strong>Dự báo có hai con số</strong> (641,26 và 516,15 đv): một ngày đột biến (12-09, hôm qua) kéo mức trung bình 7 ngày lên, nên báo cả hai và nói giả định ("mức 7 ngày gần nhất × số ngày trong tháng"). Dự báo tuyến tính chỉ là ước lượng; tài nguyên mới thêm (staging từ ngày 8) làm nó trượt.</li>
<li><strong>"(không tag)" 8,4%</strong>: khoản không ai nhận là khoản dễ thành mồ côi. Đĩa và IP công khai còn lại sau khi xoá VM là ví dụ kinh điển (đã gặp ở 1.4).</li>
<li><strong>Ngày bất thường</strong> là đầu mối điều tra: log nạp tăng, vòng lặp lỗi, hay ai đó bật chẩn đoán chi tiết?</li>
<li><strong>Việc nên làm</strong> luôn nêu tên tài nguyên và hành động; báo cáo không có hành động chỉ là con số.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin dự báo tuyến tính như lời hứa.</strong> Dự báo "bình quân × số ngày" sai ngay khi bạn bật thêm tài nguyên, tắt bớt, hoặc có một ngày đột biến. Dùng nó để biết <em>hướng đi</em> và có cớ để hỏi, không để cam kết với khách. Ngân sách + cảnh báo thật vẫn đặt ở Azure (bài 1.4); báo cáo này là lớp giải thích.</p></div>
<p>Một báo cáo gửi được cho khách thường có năm phần, đúng bằng năm khối ở đầu ra trên: <strong>tổng và dự báo</strong> (kèm giả định), <strong>theo môi trường/tag</strong>, <strong>tài nguyên đắt nhất</strong>, <strong>bất thường</strong>, <strong>việc sẽ làm và người nhận</strong>.</p>

<h3>D. Gói bàn giao: người nhận không phải hỏi lại bạn</h3>
<p>Một gói bàn giao tốt có hai nửa: <strong>tài liệu cho người đọc</strong> (README) và <strong>mục lục cho máy đọc</strong> (<code>handover.yml</code> cùng các tệp con). Nửa thứ hai cho phép một chương trình kiểm tra rằng tài liệu <em>khớp với nhau</em>: cảnh báo nào cũng có runbook, runbook nào cũng có người nhận, bản sao lưu đã thử khôi phục gần đây, bí mật nào cũng có ngày xoay.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc + Môi trường</div><div class="lz-nsub">Sơ đồ, danh sách môi trường, resource group, mục đích; link tới mã hạ tầng (12.1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Truy cập</div><div class="lz-nsub">Ai có quyền gì ở phạm vi nào; gán cho nhóm, không cho từng người; kèm bảng tài khoản và trạng thái MFA/Conditional Access lấy từ Entra ID.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Triển khai và quay lui</div><div class="lz-nsub">Pipeline (12.2), cách lùi, ai được duyệt production.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giám sát và cảnh báo</div><div class="lz-nsub">alerts.yml, panels.yml, thư mục runbooks/ — khớp nhau từng cặp.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu và khôi phục</div><div class="lz-nsub">Ngày thử khôi phục gần nhất và bằng chứng (7.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Chi phí + Bí mật</div><div class="lz-nsub">Ngân sách, dự báo; danh mục bí mật (tên, nơi cất, ngày xoay) — không bao giờ giá trị.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Vấn đề đã biết + Liên hệ + Gỡ bỏ</div><div class="lz-nsub">Nợ kỹ thuật có người nhận; ai gọi khi nào; cách xoá sạch mọi thứ.</div></div></div>
</div>
<p>Mục lục máy đọc và danh mục cảnh báo của gói mẫu (các tệp đều nằm trong thư mục <code>ban-giao/</code>; <code>access.yml</code>, <code>secrets.yml</code>, <code>runbooks/</code> đi kèm):</p>
<pre><code class="language-yaml"># handover.yml — mục lục máy đọc được của gói bàn giao LabFlow (không chứa giá trị bí mật)
project: labflow
owner_team: nhom-van-hanh-labflow
escalation: quan-ly-ca-truc
environments:
  - name: lab
    resource_group: rg-labflow-lab
    purpose: học và diễn tập, xoá được bằng một lệnh
  - name: staging
    resource_group: rg-labflow-stg
    purpose: thử bản mới trước khi đổi sang production
restore_test:
  last_done: 2026-11-20
  max_age_days: 90
  evidence: docs/restore-2026-11-20.md
budget:
  monthly: 400
  forecast: 380
  unit: đv</code></pre>
<pre><code class="language-yaml"># Mỗi cảnh báo PHẢI có runbook (tệp có thật) và một ô trên dashboard
alerts:
  - name: alert-labflow-5xx
    severity: Sev1
    runbook: runbooks/5xx.yml
    panel: p-5xx
    action_group: ag-labflow-oncall
  - name: alert-labflow-latency
    severity: Sev2
    runbook: runbooks/latency.yml
    panel: p-latency
    action_group: ag-labflow-oncall</code></pre>
<pre><code class="language-yaml"># Danh mục bí mật: TÊN, nơi cất, chủ, ngày xoay gần nhất — TUYỆT ĐỐI không có giá trị
secrets:
  - name: pg-admin-password
    store: kv-labflow-lab
    owner: nhom-van-hanh-labflow
    rotated_on: 2026-11-15
    rotate_every_days: 90
  - name: smtp-api-key
    store: kv-labflow-lab
    owner: nhom-van-hanh-labflow
    rotated_on: 2026-10-20
    rotate_every_days: 90</code></pre>
<p>Công cụ kiểm bàn giao đọc các tệp ấy bằng <code>js-yaml</code> và áp tám quy tắc. Ngưỡng "90 ngày" là <strong>lựa chọn của đội mẫu</strong>, không phải quy định của Azure — đội của bạn đặt ngưỡng theo rủi ro.</p>
<pre><code class="language-javascript">// Bộ kiểm gói bàn giao. Chạy: node 05-kiem-ban-giao.mjs &lt;thư-mục&gt; &lt;hôm-nay YYYY-MM-DD&gt;
// CÔNG CỤ THẬT (đọc YAML bằng js-yaml, tính ngày, in kết quả). Ngưỡng 90 ngày/ quy tắc là LỰA CHỌN của đội mẫu, không phải quy định của Azure.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const [dir = 'ban-giao', today = '2026-12-10'] = process.argv.slice(2);
const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, dir);
const load = (f) =&gt; yaml.load(readFileSync(path.join(root, f), 'utf8'));
const days = (a, b) =&gt; Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const iso = (v) =&gt; (v instanceof Date ? v.toISOString().slice(0, 10) : String(v));

const h = load('handover.yml'), alerts = load('alerts.yml').alerts, panels = load('panels.yml').panels;
const secrets = load('secrets.yml').secrets, access = load('access.yml').assignments;
const readme = readFileSync(path.join(root, 'README.md'), 'utf8');
const fails = [];
const check = (id, ok, okMsg, badMsg) =&gt; { console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'LỖI '} &#36;{id}  &#36;{ok ? okMsg : badMsg}&#96;); if (!ok) fails.push(id); };

console.log(&#96;Kiểm gói bàn giao: &#36;{dir}  (hôm nay: &#36;{today})&#96;);
const MUC = ['Kiến trúc', 'Môi trường', 'Truy cập', 'Triển khai và quay lui', 'Giám sát và cảnh báo', 'Sao lưu và khôi phục', 'Chi phí', 'Bí mật', 'Vấn đề đã biết', 'Liên hệ', 'Gỡ bỏ'];
const thieu = MUC.filter((m) =&gt; !readme.includes(&#96;## &#36;{m}&#96;));
check('B1', thieu.length === 0, &#96;README có đủ &#36;{MUC.length} mục&#96;, &#96;README thiếu mục: &#36;{thieu.join(', ')}&#96;);

for (const a of alerts) {
  const rb = path.join(root, a.runbook);
  const co = existsSync(rb);
  check('B2', co, &#96;&#36;{a.name} → &#36;{a.runbook} có thật&#96;, &#96;&#36;{a.name} trỏ &#36;{a.runbook} nhưng tệp không tồn tại&#96;);
  if (co) {
    const r = yaml.load(readFileSync(rb, 'utf8'));
    const du = r.owner &amp;&amp; r.escalate_to &amp;&amp; r.steps?.length &amp;&amp; r.steps.at(-1).id === 'verify';
    check('B3', !!du, &#96;&#36;{a.runbook}: có owner, escalate_to, và bước cuối là verify&#96;, &#96;&#36;{a.runbook}: thiếu owner/escalate_to hoặc bước cuối không phải verify&#96;);
  }
  const p = panels.find((x) =&gt; x.id === a.panel);
  check('B4', !!p, &#96;&#36;{a.name} → ô &#36;{a.panel} có trên dashboard&#96;, &#96;&#36;{a.name} trỏ ô &#36;{a.panel} nhưng panels.yml không có&#96;);
}

const age = days(iso(h.restore_test.last_done), today);
check('B5', age &lt;= h.restore_test.max_age_days, &#96;lần thử khôi phục cách đây &#36;{age} ngày (ngưỡng &#36;{h.restore_test.max_age_days})&#96;, &#96;lần thử khôi phục cách đây &#36;{age} ngày — quá ngưỡng &#36;{h.restore_test.max_age_days}&#96;);

for (const s of secrets) {
  const due = days(iso(s.rotated_on), today);
  check('B6', due &lt;= s.rotate_every_days &amp;&amp; !('value' in s), &#96;bí mật &#36;{s.name}: xoay &#36;{due} ngày trước (chu kỳ &#36;{s.rotate_every_days}), không có giá trị&#96;, &#96;bí mật &#36;{s.name}: xoay &#36;{due} ngày trước, chu kỳ &#36;{s.rotate_every_days} — quá hạn (hoặc có trường value)&#96;);
}

for (const a of access) {
  const xau = a.type === 'User' || (a.role === 'Owner' &amp;&amp; /^&#92;/subscriptions&#92;//.test(a.scope));
  check('B7', !xau, &#96;&#36;{a.principal} (&#36;{a.type}) &#36;{a.role} @ &#36;{a.scope}&#96;, &#96;&#36;{a.principal} (&#36;{a.type}) &#36;{a.role} @ &#36;{a.scope} — quyền gán cho người hoặc Owner ở cấp subscription&#96;);
}

check('B8', h.budget.forecast &lt;= h.budget.monthly, &#96;dự báo &#36;{h.budget.forecast} ≤ ngân sách &#36;{h.budget.monthly} &#36;{h.budget.unit}&#96;, &#96;dự báo &#36;{h.budget.forecast} &gt; ngân sách &#36;{h.budget.monthly} &#36;{h.budget.unit}&#96;);
console.log(fails.length ? &#96;&#92;nKẾT QUẢ: KHÔNG ĐẠT (&#36;{fails.length} lỗi)&#96; : '&#92;nKẾT QUẢ: ĐẠT');
process.exitCode = fails.length ? 1 : 0;</code></pre>
<p>Lần 1: chạy trên bản <em>nháp</em> (<code>ban-giao-nhap/</code>, được cố ý làm hỏng tám chỗ, hôm nay là 10/12/2026):</p>
<div class="out">Kiểm gói bàn giao: ban-giao-nhap  (hôm nay: 2026-12-10)
LỖI  B1  README thiếu mục: Gỡ bỏ
ĐẠT  B2  alert-labflow-5xx → runbooks/5xx.yml có thật
LỖI  B3  runbooks/5xx.yml: thiếu owner/escalate_to hoặc bước cuối không phải verify
ĐẠT  B4  alert-labflow-5xx → ô p-5xx có trên dashboard
LỖI  B2  alert-labflow-latency trỏ runbooks/latency.yml nhưng tệp không tồn tại
LỖI  B4  alert-labflow-latency trỏ ô p-do-tre nhưng panels.yml không có
LỖI  B5  lần thử khôi phục cách đây 191 ngày — quá ngưỡng 90
ĐẠT  B6  bí mật pg-admin-password: xoay 25 ngày trước (chu kỳ 90), không có giá trị
LỖI  B6  bí mật smtp-api-key: xoay 162 ngày trước, chu kỳ 90 — quá hạn (hoặc có trường value)
ĐẠT  B7  grp-labflow-operators (Group) Contributor @ /resourceGroups/rg-labflow-lab
ĐẠT  B7  grp-labflow-readers (Group) Reader @ /resourceGroups/rg-labflow-lab
LỖI  B7  dev-b@labflow.example (User) Owner @ /subscriptions/SUB — quyền gán cho người hoặc Owner ở cấp subscription
LỖI  B8  dự báo 455 &gt; ngân sách 400 đv

KẾT QUẢ: KHÔNG ĐẠT (8 lỗi)</div>
<p>Lần 2: sau khi sửa từng lỗi, chạy lại trên <code>ban-giao/</code>:</p>
<div class="out">Kiểm gói bàn giao: ban-giao  (hôm nay: 2026-12-10)
ĐẠT  B1  README có đủ 11 mục
ĐẠT  B2  alert-labflow-5xx → runbooks/5xx.yml có thật
ĐẠT  B3  runbooks/5xx.yml: có owner, escalate_to, và bước cuối là verify
ĐẠT  B4  alert-labflow-5xx → ô p-5xx có trên dashboard
ĐẠT  B2  alert-labflow-latency → runbooks/latency.yml có thật
ĐẠT  B3  runbooks/latency.yml: có owner, escalate_to, và bước cuối là verify
ĐẠT  B4  alert-labflow-latency → ô p-latency có trên dashboard
ĐẠT  B5  lần thử khôi phục cách đây 20 ngày (ngưỡng 90)
ĐẠT  B6  bí mật pg-admin-password: xoay 25 ngày trước (chu kỳ 90), không có giá trị
ĐẠT  B6  bí mật smtp-api-key: xoay 51 ngày trước (chu kỳ 90), không có giá trị
ĐẠT  B7  grp-labflow-operators (Group) Contributor @ /resourceGroups/rg-labflow-lab
ĐẠT  B7  grp-labflow-readers (Group) Reader @ /resourceGroups/rg-labflow-lab
ĐẠT  B7  grp-labflow-admins (Group) Owner @ /resourceGroups/rg-labflow-stg
ĐẠT  B8  dự báo 380 ≤ ngân sách 400 đv

KẾT QUẢ: ĐẠT</div>
<p>Máy cũng đọc lại toàn bộ YAML để bắt lỗi thụt lề (thật):</p>
<div class="out">handover.yml         khoá cấp cao: project, owner_team, escalation, environments, restore_test, budget
alerts.yml           khoá cấp cao: alerts
panels.yml           khoá cấp cao: panels
secrets.yml          khoá cấp cao: secrets
access.yml           khoá cấp cao: assignments
runbooks/5xx.yml     khoá cấp cao: name, alert, owner, escalate_to, budget_minutes, steps
runbooks/latency.yml khoá cấp cao: name, alert, owner, escalate_to, budget_minutes, steps</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán bí mật vào README "cho tiện".</strong> Gói bàn giao bị gửi qua email, đẩy lên wiki, sao chép sang máy người khác; một client secret nằm trong README sẽ đi theo. Danh mục bí mật chỉ có <em>tên, nơi cất, chủ, ngày xoay</em>. Thêm một lớp phòng thủ máy: quét thư mục bàn giao bằng gitleaks trước khi gửi. Dưới đây là gitleaks 8.30.1 chạy thật; chuỗi "client secret giả" được ghép lúc chạy (bài chỉ in dạng đã che):</p></div>
<div class="out">$ gitleaks dir -v --redact ban-giao/   # gói bàn giao sạch
INF scanned ~5061 bytes (5.06 KB) in 1.87ms
INF no leaks found | mã thoát 0 

$ gitleaks dir -v --redact ban-giao/   # sau khi ai đó dán secret vào README "cho tiện"
Finding:     ... của pipeline là REDACTED (dùng cho service ...
Secret:      REDACTED
RuleID:      azure-ad-client-secret
Entropy:     4.734184
File:        README.md
Line:        37

INF scanned ~5219 bytes (5.22 KB) in 2.03ms
WRN leaks found: 1 | mã thoát 1 
</div>
<p>Phần "Truy cập" là phần dễ sai nhất khi bàn giao, vì quyền cũ còn đó sau khi người cũ đã đi. Trên tài khoản của bạn, lấy bản kiểm kê thật bằng (cờ <code>--all</code> và <code>--include-inherited</code> có trong <code>az role assignment list --help</code> bản 2.93.0):</p>
<pre><code class="language-bash">az role assignment list --all --include-inherited --output table
az role assignment list --assignee &lt;email-người-rời-dự-án&gt; --all --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> một bảng các phép gán gồm tên người/nhóm/service principal, role và phạm vi (scope). Dòng nào gán thẳng cho một người, hoặc là Owner/Contributor ở cấp cả subscription, hoặc thuộc người đã rời dự án, là dòng cần xem lại. <strong>Đạt khi:</strong> bạn khoanh được mỗi loại ít nhất một dòng (hoặc xác nhận không có).</p></div>
<p>Để thấy cách đọc, đoạn dưới là mô phỏng trên một tệp JSON <em>mẫu</em> có hình dạng như kết quả của lệnh trên (các trường <code>principalName</code>, <code>principalType</code>, <code>roleDefinitionName</code>, <code>scope</code>):</p>
<div class="callout warn"><p><strong>Mô phỏng, không phải <code>az</code> thật:</strong> ba quy tắc kiểm kê là của đội mẫu; bỏ qua việc nhận ra người đã rời tổ chức từ Entra ID thật, role tuỳ chỉnh và quyền thừa kế từ management group. Và nó <strong>không kiểm MFA</strong>: bản kiểm kê role không thấy tài khoản nào thiếu MFA — xem mục "Góc sự cố" bên dưới.</p></div>
<div class="out">MÔ PHỎNG (không phải az thật) — dữ liệu mẫu hình dạng &#96;az role assignment list --all&#96;
6 phép gán:
  ổn   grp-labflow-operators      Contributor            …/resourceGroups/rg-labflow-lab
  ổn   grp-labflow-readers        Reader                 …/resourceGroups/rg-labflow-lab
  XEM  dev-b@labflow.example      Owner                  …  ← gán thẳng cho người, nên gán cho nhóm; Owner ở cả subscription
  XEM  intern-c@labflow.example   Contributor            …/resourceGroups/rg-labflow-lab  ← gán thẳng cho người, nên gán cho nhóm; người này đã rời dự án — thu hồi
  XEM  pipeline-labflow-prod      Contributor            …  ← Contributor ở cả subscription
  ổn   app-labflow-lab            Key Vault Secrets User …/resourceGroups/rg-labflow-lab/providers/Mi

3/6 phép gán cần xem lại trước khi bàn giao</div>

<h3>Góc sự cố: tài khoản không ai nhớ, và cách nhà cung cấp tự kể lại sự cố</h3>
<p><strong>Midnight Blizzard (MSRC, tháng 01/2024).</strong> Theo bài viết của Microsoft Security Response Center, đây là một sự cố danh tính nhắm vào chính Microsoft, và điểm vào là một <em>tài khoản thử nghiệm không bật xác thực nhiều lớp (MFA)</em>. Đọc chi tiết ở <a href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">trang MSRC</a>; bài này chỉ rút một bài học vận hành: <strong>tài khoản nào không nằm trong bản kiểm kê thì không ai bảo vệ nó</strong>, và tài khoản thử nghiệm là loại dễ bị quên nhất.</p>
<p>Phân biệt hai bản kiểm kê, vì chúng trả lời hai câu khác nhau: bản <em>role assignment</em> ở mục D (<code>az role assignment list</code>) cho biết <strong>ai có quyền gì ở đâu</strong>, nhưng <strong>không</strong> cho biết tài khoản nào thiếu MFA — nên bản đó một mình không chặn được kiểu sự cố này. Muốn chặn, cần thêm <strong>kiểm kê tài khoản kèm MFA/Conditional Access</strong> trong Entra ID: liệt kê mọi tài khoản (người, thử nghiệm, dịch vụ); mỗi tài khoản có chủ; tài khoản người dùng bị một chính sách Conditional Access đòi MFA bao phủ (hoặc đã đăng ký phương thức MFA); tài khoản thử nghiệm không còn dùng thì tắt hoặc xoá. Bản kiểm kê role ở mục D vẫn cần, nhưng cho việc khác: phát hiện quyền quá rộng và quyền của người đã rời dự án. Dùng cả hai bản.</p>
<p><strong>Lịch sử trạng thái Azure.</strong> Trang <a href="https://azure.status.microsoft/en-us/status/history/" target="_blank" rel="noopener">Azure status history</a> (đọc 10/12/2026) ghi rằng nó chứa các <em>Post Incident Review</em> (PIR — báo cáo sau sự cố) của các sự cố dịch vụ trước đó, mỗi báo cáo được giữ 5 năm. Dùng nó theo hai cách: khi có sự cố lạ, kiểm xem có phải phía Azure không trước khi đổ lỗi cho mình; và học cách một nhà cung cấp lớn viết báo cáo (dòng thời gian, nguyên nhân, việc sẽ làm) để mẫu của bạn bớt sơ sài. Trang không nói báo cáo được công bố sau bao lâu.</p>

<h3>Với cuongthai.com (một VPS + Compose + script): đang làm thế nào, và khi nào mới đáng dùng cơ chế này?</h3>
<p>cuongthai.com hôm nay đã có <em>mầm</em> của vận hành: cửa smoke-test chặn 404 sau deploy, job dọn đĩa chạy theo lịch hằng tuần, script <code>deploy-nha.sh</code> làm trình tự cố định, và các chốt chi phí cho tính năng AI (trần token theo người/ngày, trần tiền hai mức mềm/cứng, việc AI chạy nền mặc định tắt; chi phí ghi sổ là ước lượng, chỉ để bắt bất thường). Sự cố 18/08/2026 (ảnh dựng nhầm Dockerfile, API chết 502 khoảng bảy phút) là một "diễn tập không ai muốn": sau nó mới thêm chốt kiểm trước khi đẩy. Nghĩa là bài học đã có, chỉ chưa được <em>diễn tập trước</em>.</p>
<p>Khi chỉ một người vận hành, "gói bàn giao" chính là gói gửi cho <em>bản thân sáu tháng sau</em>: một README và một runbook một trang đã đủ. <strong>Dashboard riêng, alert rule có action group, báo cáo chi phí theo tag, kiểm bàn giao bằng máy</strong> bắt đầu đáng giá khi: có người thứ hai phải trực hoặc tiếp quản, khách hàng yêu cầu truy vết hoặc cam kết thời gian phục hồi, hoặc hoá đơn đủ lớn để có người hỏi "tiền đi đâu". Dưới ngưỡng đó, đừng dựng một "trung tâm điều hành" mà không ai nhìn.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu runbook bước 1 sai?</strong> Đó chính là thứ diễn tập tìm ra. Sửa runbook bằng Pull Request, ghi vào báo cáo, và tập lại cho tới khi một người <em>chưa từng làm</em> làm theo được.</li>
<li><strong>Nếu cảnh báo kêu mà không ai nhận?</strong> Con số "nhận việc" sẽ lớn. Xem action group: gọi ai, kênh nào, có người dự phòng không; ở đội nhỏ, ghi rõ "ai trực tuần này" trong handover.yml.</li>
<li><strong>Nếu báo cáo chi phí có khoản lớn mà không tag?</strong> Hỏi người tạo trong cùng ngày; chưa tìm ra chủ thì gắn tag tạm <code>owner=chua-ro</code> và đặt hạn xoá. Đừng để khoản không-chủ sống qua tháng sau.</li>
<li><strong>Nếu gói bàn giao khớp mà ứng dụng vẫn không dựng lại được?</strong> Máy chỉ kiểm tài liệu khớp nhau, không kiểm tài liệu <em>đúng</em>. Cách duy nhất: nhờ một người khác làm theo gói, từ máy trắng. Đó là bài thực hành cuối của bài.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường được cấp <strong>Reader hoặc Contributor ở một resource group</strong> của khách; việc đầu tiên hay là đọc dashboard, xem log, và làm theo runbook khi được giao ca. Hỏi trước người phụ trách trước khi gây lỗi ở bất cứ đâu.</li>
<li>Mọi tài nguyên có <strong>tag chủ sở hữu, môi trường, trung tâm chi phí</strong>; báo cáo chi phí theo tag gửi khách hằng tháng. Ngân sách và cảnh báo đặt theo subscription/resource group.</li>
<li>Quyền gán cho <strong>nhóm Entra ID</strong>, không gán cho từng người; người rời dự án được gỡ khỏi nhóm trong cùng ngày.</li>
<li>Runbook và danh mục dashboard nằm <strong>trong repo</strong>, sửa bằng Pull Request, gắn work item (khách hàng outsourcing hay yêu cầu truy vết, xem <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3</a>).</li>
<li>Báo cáo sau sự cố được viết cho <em>mọi sự cố có ảnh hưởng khách</em>, và việc cần làm được theo dõi như work item có người nhận.</li>
<li>Bàn giao có <strong>buổi đi qua tài liệu</strong> với người nhận, không chỉ gửi tệp; người nhận ký nhận hoặc xác nhận đã chạy thử runbook.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher) — "Runbook là gì, và một runbook tốt có gì?"</strong><br>Mẫu: runbook là tờ hướng dẫn xử lý một loại sự cố từng bước, để người trực làm đúng ngay cả lúc mệt hoặc chưa từng gặp. Có: tên cảnh báo, người sở hữu, thời gian tối đa, các bước (làm gì, thấy gì thì đúng, không thấy thì sao), bước kiểm lại cuối, và người để báo lên khi hết giờ.<br>Đào sâu: "bước nào trong runbook được phép thay đổi hệ thống?" → bước hoàn tác, phải ghi rõ ai được chạy.<br>Lỗi hay gặp: trả lời "là tài liệu hướng dẫn" mà không nói được gồm những gì.</p>
<p><strong>2 (fresher) — "Bạn bàn giao một hệ thống cho người khác thế nào?"</strong><br>Mẫu: một README cho người đọc và một mục lục máy đọc: kiến trúc, môi trường, ai có quyền gì, cách deploy và lùi, cảnh báo + runbook, kết quả thử khôi phục, chi phí, danh mục bí mật (không có giá trị), vấn đề đã biết, liên hệ, cách gỡ bỏ. Rồi ngồi đi qua với người nhận và nhờ họ chạy thử.<br>Đào sâu: "làm sao biết tài liệu không lỗi thời?" → kiểm bằng máy phần khớp nhau, và nhờ người khác dựng lại từ máy trắng.<br>Lỗi hay gặp: chỉ nói "viết tài liệu"; hoặc quên gỡ quyền của mình.</p>
<p><strong>3 (1–2 năm) — "Làm sao biết cảnh báo của bạn tốt?"</strong><br>Mẫu: đo bằng diễn tập: thời gian phát hiện, nhận việc, giảm thiệt hại; lấy trung bình qua nhiều lần thì thành MTTD, MTTA, MTTR, rồi đem MTTR so với RTO khách đặt (RPO thì kiểm bằng buổi thử khôi phục dữ liệu, không phải bằng diễn tập này). Cảnh báo tốt kêu sớm đủ mà không kêu oan, mỗi cái có runbook và người nhận.<br>Đào sâu: "kêu oan nhiều thì sao?" → người trực quen và bỏ qua; chỉnh ngưỡng/cửa sổ hoặc bỏ cảnh báo không dẫn tới hành động.<br>Lỗi hay gặp: nói "đặt càng nhiều cảnh báo càng an toàn"; hoặc nhầm RTO (mục tiêu đặt trước) với MTTR (số đo được).</p>
<p><strong>4 (3+ năm) — "Thiết kế chương trình diễn tập và kiểm soát chi phí cho 15 dịch vụ."</strong><br>Mẫu: danh mục dịch vụ có chủ, mỗi dịch vụ có runbook và ô dashboard bắt buộc (bộ kiểm trong CI); lịch diễn tập luân phiên ở staging; báo cáo sau sự cố theo mẫu chung, việc cần làm theo dõi như work item; chi phí theo tag bắt buộc ép bằng Azure Policy, báo cáo hằng tháng theo dịch vụ, ngân sách + cảnh báo theo subscription.<br>Đào sâu: "ép tag bằng cách nào mà không chặn người ta làm việc?" → chế độ kiểm trước (audit), sửa dần, rồi mới chặn (deny) cho môi trường chính thức.<br>Lỗi hay gặp: nghĩ rằng một công cụ giám sát thay được quy trình có người chịu trách nhiệm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>van-hanh/</code>, lưu <code>probe.mjs</code> từ bài. Chạy nó vào một địa chỉ bạn có (ứng dụng lab của bạn hoặc một server Node nhỏ tự dựng) và xem nó in dòng TỐT.</li>
<li>Gây lỗi có kiểm soát: dừng ứng dụng đó (hoặc tắt server), chờ dòng HỎNG, bật lại, chờ dòng TỐT. Ghi ba mốc giờ và tính "thời gian hỏng" bằng giây.</li>
<li>Viết <code>runbook.yml</code> một trang cho sự cố vừa gây (tên, người sở hữu, người báo lên, các bước có "thấy gì thì đúng", bước kiểm lại cuối). Nhờ một bạn làm theo mà không hỏi bạn.</li>
<li>Lấy tệp chi phí xuất của bạn (hoặc dùng tệp mẫu của bài), chạy <code>04-bao-cao-chi-phi.mjs</code>, sửa bảng ánh xạ cột nếu cần, và viết 3 dòng "việc sẽ làm, ai làm".</li>
<li>Dựng thư mục <code>ban-giao/</code> như bài, chạy <code>05-kiem-ban-giao.mjs</code> cho tới khi ĐẠT, rồi chạy gitleaks (nếu bạn đã cài) trên thư mục đó.</li>
<li>Dọn dẹp lab: <code>az group delete --name rg-labflow-lab --yes --no-wait</code> khi bạn không cần nữa (lệnh này xoá <strong>mọi</strong> tài nguyên trong nhóm; chắc chắn đúng tên nhóm trước khi chạy).</li>
</ol><p><strong>Đạt khi:</strong> có một dòng thời gian thật (ba mốc giờ) từ <code>probe.mjs</code>, một runbook mà người khác làm theo được, và kết quả "KẾT QUẢ: ĐẠT" từ bộ kiểm bàn giao.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Tờ hướng dẫn từng bước để xử lý một loại sự cố, ai cũng làm theo được.</span></div>
<div class="kv"><span class="k">Game day (ngày diễn tập sự cố)</span><span class="v">Buổi gây lỗi có kiểm soát để kiểm cảnh báo và runbook trước khi sự cố thật đến.</span></div>
<div class="kv"><span class="k">Postmortem / PIR (báo cáo sau sự cố)</span><span class="v">Bản ghi dòng thời gian, nguyên nhân và việc cần làm sau một sự cố, viết không đổ lỗi.</span></div>
<div class="kv"><span class="k">Dashboard / Workbook (bảng điều khiển / báo cáo tương tác)</span><span class="v">Dashboard gom các ô theo dõi (bản chia sẻ là một tài nguyên Azure); Workbook gộp chữ, truy vấn log, metric và tham số thành báo cáo.</span></div>
<div class="kv"><span class="k">MTTD / MTTA / MTTR (thời gian trung bình phát hiện / nhận việc / khôi phục)</span><span class="v">Trung bình của thời gian từ lúc hỏng tới lúc phát hiện, có người nhận, và khách dùng lại được; chữ R cần ghi rõ nghĩa.</span></div>
<div class="kv"><span class="k">RTO / RPO (thời gian / dữ liệu mất tối đa chấp nhận)</span><span class="v">Mục tiêu đặt trước: hỏng tối đa bao lâu và mất tối đa bao nhiêu dữ liệu; đem so với số đo thật.</span></div>
<div class="kv"><span class="k">Cost Management Exports (xuất dữ liệu chi phí)</span><span class="v">Tính năng ghi dữ liệu chi phí định kỳ ra tệp CSV/Parquet trong storage account.</span></div>
<div class="kv"><span class="k">Orphan resource (tài nguyên mồ côi)</span><span class="v">Tài nguyên còn tính tiền mà không còn ai dùng hay nhận làm chủ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hệ thống chạy được chưa phải xong: còn phải nhìn thấy (dashboard), được báo (alert + runbook), và bàn giao được.</li>
<li>Diễn tập sự cố cho bốn con số (phát hiện, nhận việc, giảm thiệt hại, đóng — lấy trung bình nhiều lần là MTTD, MTTA, MTTR, và so MTTR với RTO); mỗi con số chỉ ra một chỗ cần sửa, và phải làm ở lab/staging có người giữ đồng hồ.</li>
<li>Báo cáo chi phí trả lời "tiền đi đâu, ai chịu, cuối tháng bao nhiêu": nêu giả định của dự báo, bắt khoản không tag và ngày bất thường, và kết bằng việc có người nhận.</li>
<li>Gói bàn giao có README cho người và mục lục cho máy; máy kiểm được các thứ khớp nhau, nhưng chỉ người khác dựng lại từ máy trắng mới chứng minh nó đúng.</li>
<li>Không bao giờ để giá trị bí mật trong gói; quyền gán cho nhóm, và gỡ quyền người rời dự án cùng ngày.</li>
<li>Với một VPS và một người, README + runbook một trang là đủ; kiểm bằng máy và báo cáo theo tag đáng khi có người thứ hai hoặc khách hàng đòi truy vết.</li>
</ul>
<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-portal/azure-portal-dashboards" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Create a dashboard in the Azure portal</span><span class="lc-sub">Dashboard riêng tư và chia sẻ (tài nguyên Azure); nguồn của mục A.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/visualize/workbooks-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Azure Workbooks overview</span><span class="lc-sub">Báo cáo tương tác gộp log, metric và tham số, và quyền cần có để xem.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-export-acm-data" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Create and manage exported data (Cost Management)</span><span class="lc-sub">Export chi phí định kỳ ra CSV/Parquet và các loại dữ liệu có thể xuất.</span></span>
</a>
<a class="link-card" href="https://azure.status.microsoft/en-us/status/history/" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">Azure status history</span><span class="lc-sub">Các Post Incident Review của Azure: mẫu báo cáo sau sự cố của nhà cung cấp lớn.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Sự cố danh tính có tài khoản thử nghiệm không MFA: vì sao phải kiểm kê tài khoản cùng trạng thái MFA.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ quét bí mật trong thư mục và lịch sử git, dùng trước khi gửi gói bàn giao.</span></span>
</a>
</div>
`,
    },
  ],
};
