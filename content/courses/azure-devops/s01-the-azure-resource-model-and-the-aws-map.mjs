/**
 * azure-devops — Chapter 1 — The Azure resource model and the AWS map / Chương 1 — Mô hình tài nguyên Azure và bản đồ AWS
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T10:49. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — The Azure resource model and the AWS map|||Chương 1 — Mô hình tài nguyên Azure và bản đồ AWS",
  description: "Tenant, subscription, resource group — và bảng đối chiếu cả khoá.",
  lessons: [
    {
      title: "1.1 — If you took Cloud AWS: the service map in one table|||1.1 — Nếu đã học Cloud AWS: bản đồ dịch vụ trong một bảng",
      slug: "azd-1-1-neu-da-hoc-aws",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ dịch vụ AWS ↔ Azure trong một bảng: chỗ gần 1–1, chỗ chia lại việc, chỗ chỉ giống tên, kèm demo chạy được và lab trên tài khoản của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · The AWS to Azure map</span>
<h2>A comparison table gets you to the right door, but the same name does not mean the same job</h2>
<p class="lead">You already know AWS, so you do not need to relearn what a virtual machine or an object store is. This lesson gives you the service map in one table, shows where your old knowledge carries over and where it misleads you, and how to look up a service you have never met.</p>

<h3>A first-week question (hypothetical scene)</h3>
<p>On day two of your internship, a teammate asks: "You learned AWS, right? This project has no ECR, no S3 and no IAM roles. Guess what we use instead, then tell me what is inside the dev <strong>resource group</strong>."</p>
<p>Guessing names is easy. The hard part is knowing <em>how far the guess holds</em>. After this lesson you can answer three questions about any service: what it is called on Azure, how close it is to AWS, and which difference is likely to cause an incident.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">AWS 1.1 — Users, groups, roles and policies</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">2.1 — S3 buckets and objects</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">3.1 — VPC, CIDR and subnets</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-1-ec2">4.1 — Launching and connecting to EC2</a>: identity and permissions, object storage, private networks, rented virtual machines. This lesson does <strong>not</strong> teach them again; it connects them to Azure.</p></div>
<p>The tree tenant → management group → subscription → resource group was introduced in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Start here</a> and is covered in depth in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>. A quick picture: the <strong>tenant</strong> (an organization's identity space) is the company building, a <strong>subscription</strong> (the billing unit) is one department's own utility contract, and a resource group is the box of things for one project.</p>

<h3>Microsoft's official comparison — how to read it</h3>
<p>Microsoft publishes a set of articles called "Azure for AWS professionals". The landing page introduces the platform, then splits into category pages: accounts, compute, networking, storage, databases, messaging, security and identity, regions. When read on 08/12/2026, the address <code>…/aws-professional/services</code> returned the same content as the landing page, so use the category pages for service-by-service tables.</p>
<p>The most important sentence is their own warning: <em>"not every matched service has exact feature-for-feature parity"</em>. They also say that some services exist on only one platform.</p>
<p><strong>Analogy:</strong> the table is like a bilingual dictionary. It tells you where to look. It does not promise that two words work in the same sentence.</p>

<h3>Four kinds of correspondence</h3>
<p>To learn faster, this lesson puts each pair into one of four kinds. <strong>The classification is this lesson's, not Microsoft's.</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Close to one-to-one</div><div class="lz-nsub">Same kind of job, one service replaces one service. Old ideas apply; command names, pricing and defaults must be looked up again. Example: EC2 → Virtual Machines.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">The job is re-split</div><div class="lz-nsub">One AWS thing becomes several on Azure, or the other way round. Example: IAM → Entra ID + Azure RBAC.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Only the name matches</div><div class="lz-nsub">Sounds familiar, does something else. This is the most dangerous kind. Example: "resource group".</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">No clear pair</div><div class="lz-nsub">The official table gives no match, or says there is no single equivalent. Example: Amazon SES (sending email).</div></div></div>
</div>

<h3>The service map in one table</h3>
<p>The "Azure" column follows Microsoft's comparison pages (read 08/12/2026). A <strong>*</strong> marks a pairing added by this lesson because those pages did not pair it. The last column says where you will study it.</p>
<table>
<thead><tr><th>AWS you know</th><th>Azure</th><th>Kind</th><th>Watch out for</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td>Account</td><td>Subscription</td><td>A</td><td>Users live in the tenant, not inside a subscription</td><td>1.2</td></tr>
<tr><td>Organizations (OU)</td><td>Management group</td><td>B</td><td>It is only a position in the tree; permissions and rules are attached separately</td><td>1.2, 1.5</td></tr>
<tr><td>Resource Groups</td><td>resource group</td><td>C</td><td>Deleting the group deletes the resources inside</td><td>1.2</td></tr>
<tr><td>IAM</td><td>Microsoft Entra ID + Azure RBAC</td><td>B</td><td>"Who you are" and "what you may do" are two systems</td><td>2.1, 2.2</td></tr>
<tr><td>IAM role for an application</td><td>Managed identity</td><td>B</td><td>The identity sits on the resource, permissions are assigned separately</td><td>2.3</td></tr>
<tr><td>STS</td><td>Microsoft identity platform (issues tokens)</td><td>B</td><td>A token is an entry ticket with an expiry</td><td>2.3</td></tr>
<tr><td>EC2 · EBS</td><td>Virtual Machines · managed disks</td><td>A</td><td>"Powering off" has two different billing outcomes</td><td>4.1</td></tr>
<tr><td>EC2 Auto Scaling</td><td>Virtual Machine Scale Sets</td><td>A</td><td>App Service has its own autoscaling</td><td>4.2</td></tr>
<tr><td>Elastic Beanstalk · App Runner</td><td>App Service (App Runner is also paired with Container Apps)</td><td>A</td><td>You pay for the App Service plan (the set of machines)</td><td>4.3</td></tr>
<tr><td>Lambda</td><td>Azure Functions</td><td>A</td><td>Triggers and packaging differ</td><td>4.4</td></tr>
<tr><td>ECS · Fargate</td><td>Container Apps · Container Instances</td><td>B</td><td>Two services share the job of running containers without a cluster</td><td>4.4, 4.5</td></tr>
<tr><td>ECR · EKS</td><td>Container Registry (ACR) · Azure Kubernetes Service (AKS)</td><td>A</td><td>Kubernetes is still Kubernetes; identity wiring differs</td><td>5.1, 5.2</td></tr>
<tr><td>VPC · NAT gateway</td><td>Virtual Network (VNet) · Azure NAT Gateway</td><td>A</td><td>An Azure subnet spans several zones</td><td>3.1</td></tr>
<tr><td>Security group (+ network ACL*)</td><td>Network security group (NSG)</td><td>B</td><td>Has deny rules, priority numbers and default rules</td><td>3.1</td></tr>
<tr><td>VPC endpoint · PrivateLink</td><td>Private Endpoint · Private Link</td><td>A</td><td>Azure also has service endpoints — a different mechanism, do not merge them</td><td>3.2</td></tr>
<tr><td>NLB · ALB · CloudFront</td><td>Load Balancer · Application Gateway · Front Door</td><td>A</td><td>Layer 4 and layer 7 are two services</td><td>3.3</td></tr>
<tr><td>WAF</td><td>Web application firewall on Application Gateway or Front Door</td><td>B</td><td>Which entry point it protects is a decision</td><td>3.3</td></tr>
<tr><td>Route 53 · Direct Connect</td><td>Azure DNS (+ Traffic Manager) · ExpressRoute</td><td>B</td><td>DNS-based routing moves to Traffic Manager</td><td>3.4</td></tr>
<tr><td>S3 · S3 Glacier</td><td>Blob Storage · Cool, Cold and Archive tiers</td><td>B</td><td>A bucket becomes storage account + container</td><td>6.1, 6.2</td></tr>
<tr><td>EFS</td><td>Azure Files</td><td>A</td><td>File shares over the network</td><td>6.2</td></tr>
<tr><td>RDS</td><td>Azure Database for PostgreSQL / MySQL · Azure SQL Database</td><td>B</td><td>Each database engine is its own service</td><td>6.3</td></tr>
<tr><td>DynamoDB · ElastiCache</td><td>Cosmos DB · Azure Managed Redis</td><td>B · A</td><td>Cosmos DB has its own model; do not copy your key design blindly</td><td>—</td></tr>
<tr><td>KMS · Certificate Manager · Secrets Manager*</td><td>Key Vault (keys, certificates, secrets)</td><td>B</td><td>Three jobs in one kind of vault</td><td>6.4</td></tr>
<tr><td>CloudWatch · X-Ray</td><td>Azure Monitor (including Application Insights)</td><td>B</td><td>Two become one family</td><td>7.1, 7.2</td></tr>
<tr><td>CloudTrail · Config</td><td>Activity log · Azure Policy + Change Analysis</td><td>B</td><td>Policy can also <em>block</em>, not only record</td><td>1.3, 1.5</td></tr>
<tr><td>CloudFormation</td><td>Azure Resource Manager, Bicep, deployment stacks</td><td>B</td><td>A deployment stack is the closest thing to a "stack"</td><td>10.1</td></tr>
<tr><td>SQS · SNS · EventBridge</td><td>Queue Storage / Service Bus · Service Bus topics / Event Grid · Event Grid</td><td>B</td><td>Choose by message type; there is no one-to-one rename</td><td>—</td></tr>
<tr><td>API Gateway</td><td>API Management</td><td>A</td><td>Not "Application Gateway"</td><td>—</td></tr>
<tr><td>CodePipeline, CodeBuild, CodeDeploy, CodeCommit</td><td>Azure DevOps, GitHub, GitHub Actions</td><td>B</td><td>Azure DevOps also has work boards and package feeds</td><td>8, 9</td></tr>
<tr><td>SES</td><td>No single equivalent</td><td>D</td><td>The docs point to other mail services or outside providers</td><td>—</td></tr>
</tbody>
</table>
<p>Do not memorize the whole table. Know the <em>kind</em> of the rows you actually use, because the kind tells you how careful to be. "—" means this course has no dedicated lesson.</p>
<p>In this table only the Resource Groups row is kind C. The other "only the name matches" pairs (role, policy, security group, gateway, availability) are about <em>words</em>, so they have their own table in the "Kind C" section below.</p>

<h3>Kind A — your knowledge carries over, but re-check the defaults</h3>
<p>For a Linux virtual machine your job is still: pick a size and an OS image, attach disks, open the right ports, log in with SSH (secure shell, encrypted remote login). With ACR you still build, tag, push and pull images as in the <a href="/courses/docker">Docker course</a>. With AKS, most Kubernetes manifests are what you already know.</p>
<p>What does <em>not</em> carry over as is: command parameter names, billing, default values, how permissions are attached. Working rule: <strong>trust your memory for ideas, trust the documentation for numbers and defaults</strong>.</p>

<h3>Kind B — the job is split differently</h3>
<p><strong>Example 1: IAM splits in two.</strong> <strong>Entra ID</strong> (formerly Azure Active Directory) is like the HR office issuing staff badges: it knows who you are. <strong>Azure RBAC</strong> (role-based access control) is like the card that opens the right rooms: it decides what you may do, and at which scope.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Entra ID — "who you are"</span><span class="lz-v">Users, groups, applications, managed identities. Belongs to the tenant.</span></div>
<div class="lz-layer"><span class="lz-k">Role assignment — the link</span><span class="lz-v">Records all three: who + which role + which scope.</span></div>
<div class="lz-layer"><span class="lz-k">Azure RBAC — "what you may do"</span><span class="lz-v">A role is a list of permissions; assigned higher up, it is inherited below.</span></div>
</div>
<p><strong>Example 2: one bucket becomes two levels.</strong> On S3 you create a bucket and put objects in it. On Azure you create a <strong>storage account</strong> first, then a <strong>container</strong> inside it (nothing to do with a Docker container), and only then a <strong>blob</strong> (the stored file). Analogy: S3 hands you a cabinet; Azure hands you a storeroom with its own door, and you place cabinets inside.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Level 1</span><span class="lz-t">Storage account</span><span class="lz-d">Name unique across Azure; redundancy, network and security settings. Can hold blobs, files, queues and tables.</span></div>
<div class="lz-step"><span class="lz-k">Level 2</span><span class="lz-t">Container</span><span class="lz-d">A group of blobs, for example <code>uploads</code>. In daily use this is the closest to a "bucket".</span></div>
<div class="lz-step"><span class="lz-k">Level 3</span><span class="lz-t">Blob</span><span class="lz-d">The actual file, the counterpart of an object.</span></div>
</div>
<p><strong>Example 3: several become one.</strong> Encryption keys, TLS certificates (the certificates behind HTTPS) and application secrets all live in <strong>Key Vault</strong>, a bank vault that can log who opened it. One place is convenient, but permissions must be divided carefully: someone who reads a secret may not need to manage keys (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>).</p>

<h3>Kind C — only the name matches</h3>
<table>
<thead><tr><th>The word you hear</th><th>On AWS it means</th><th>On Azure it means</th><th>If you get it wrong</th></tr></thead>
<tbody>
<tr><td><strong>Resource group</strong></td><td>A query-based collection (tags or a stack); deleting the group leaves resources alone</td><td>A mandatory container: a resource is in exactly one group; deleting the group deletes everything in it</td><td>You lose a whole environment</td></tr>
<tr><td><strong>Role</strong></td><td>An IAM role: an identity you assume</td><td>A role definition: a list of permissions (closer to an IAM <em>policy</em>)</td><td>You look for "the role the machine assumes" in the wrong place</td></tr>
<tr><td><strong>Policy</strong></td><td>An IAM policy: allows or denies permissions</td><td>Azure Policy: rules about resource <em>configuration</em>, whoever creates it</td><td>You write a policy and nobody gains any permission</td></tr>
<tr><td><strong>… security group</strong></td><td>Allow rules only</td><td>NSG: allow and deny, evaluated by priority number, with built-in default rules</td><td>More is open than you think (demo 3)</td></tr>
<tr><td><strong>… Gateway</strong></td><td>API Gateway: the front door for APIs</td><td>Application Gateway: a layer 7 load balancer, close to ALB; API Gateway pairs with API Management</td><td>You create the wrong service and pay for it</td></tr>
<tr><td><strong>Availability …</strong></td><td>Availability Zone: an isolated datacenter area</td><td>Has availability zones <em>and</em> availability sets (the older way, spreading VMs over fault domains)</td><td>You think you span zones when you do not</td></tr>
</tbody>
</table>
<p><strong>Analogy:</strong> a drawer at home is a real thing; an "album" in a photo app is only a filter. Deleting an album keeps the photos, emptying a drawer into the bin does not. AWS Resource Groups are like albums, an Azure resource group is like a drawer.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "let me tidy up that group".</strong> Someone used to AWS Resource Groups thinks a group is just a grouping label. On Azure, <code>az group delete</code> removes <em>every resource</em> in the group, including another person's database parked there. Avoid it: before deleting, run <code>az resource list --resource-group &lt;name&gt; --output table</code>, check which subscription you are in, and do not use <code>--yes</code> when typing by hand.</p></div>

<h3>Try it 1 — let the Azure CLI introduce the map itself</h3>
<p>The <strong>Azure CLI</strong> (command-line tool, command <code>az</code>) splits commands into groups, each with a one-line description. The program below really ran on the authoring machine (macOS arm64) with an empty configuration folder and no extensions, so nothing signs in and nothing is created:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

// 1) the first sentence of each command group = Azure's own one-line description
console.log('$ az &lt;group&gt; --help   (CLI ' + JSON.parse(az('version'))['azure-cli'] + ')');
for (const g of ['vm', 'webapp', 'acr', 'aks', 'storage', 'role', 'ad', 'identity', 'network', 'monitor']) {
  const lines = az(g, '--help').split('&#92;n');
  const i = lines.findIndex((l) =&gt; l.trim().startsWith('az ' + g + ' :'));
  let text = lines[i].trim();
  for (let j = i + 1; lines[j].startsWith('    '); j++) text += ' ' + lines[j].trim();
  console.log(text);
}

// 2) defaults you only see if you read the help before typing
const help = az('storage', 'account', 'create', '--help').split('&#92;n');
const block = (start) =&gt; {
  const i = help.findIndex((l) =&gt; l.startsWith(start));
  const out = [help[i]];
  for (let j = i + 1; help[j].startsWith('      '); j++) out.push(help[j]);
  return out.join('&#92;n');
};
console.log('&#92;n$ az storage account create --help');
console.log(block('    az storage account create :'));
console.log(block('    --allow-blob-public-access '));
console.log(block('    --min-tls-version '));</code></pre>
<div class="out">$ az &lt;group&gt; --help   (CLI 2.93.0)
az vm : Manage Linux or Windows virtual machines.
az webapp : Manage web apps.
az acr : Manage private registries with Azure Container Registries.
az aks : Azure Kubernetes Service.
az storage : Manage Azure Cloud Storage resources.
az role : Manage Azure role-based access control (Azure RBAC).
az ad : Manage Microsoft Entra ID (formerly known as Azure Active Directory, Azure AD, AAD) entities needed for Azure role-based access control (Azure RBAC) through Microsoft Graph API.
az identity : Manage Managed Identity.
az network : Manage Azure Network resources.
az monitor : Manage the Azure Monitor Service.

$ az storage account create --help
    az storage account create : Create a storage account.
        The SKU of the storage account defaults to 'Standard_RAGRS'.
    --allow-blob-public-access                                          : Allow or disallow public
                                                                          access to all blobs or
                                                                          containers in the storage
                                                                          account. If not specified,
                                                                          the default value is false
                                                                          for new accounts to follow
                                                                          best security practices.
                                                                          When true, containers in
                                                                          the account may be
                                                                          configured for public
                                                                          access. Note that setting
                                                                          this property to true does
                                                                          not enable anonymous
                                                                          access to any data in the
                                                                          account. The additional
                                                                          step of configuring the
                                                                          public access setting for
                                                                          a container is required to
                                                                          enable anonymous access.
                                                                          Allowed values: false,
                                                                          true.
    --min-tls-version                                                   : The minimum TLS version to
                                                                          be permitted on requests
                                                                          to storage. TLS1_3 is not
                                                                          yet supported. Microsoft
                                                                          recommends setting
                                                                          MinimumTlsVersion to
                                                                          TLS1_2.  Allowed values:
                                                                          TLS1_0, TLS1_1, TLS1_2,
                                                                          TLS1_3.</div>
<p>Three things to read from it:</p>
<ul>
<li>The map shows on the command line: <code>aws ec2</code> → <code>az vm</code>, <code>aws ecr</code> → <code>az acr</code>, <code>aws eks</code> → <code>az aks</code>. But <code>aws iam</code> splits into <code>az ad</code> (identities), <code>az role</code> (permissions) and <code>az identity</code> (managed identities).</li>
<li><code>az storage account create</code> without <code>--sku</code> gets <code>Standard_RAGRS</code> — redundancy that also copies to another region and lets you read that copy. A lab does not need it; write <code>Standard_LRS</code> (copies within one place) explicitly. Check prices on the official page.</li>
<li>The public access flag: this help text says it defaults to <code>false</code> for new accounts, and even <code>true</code> exposes nothing until a container is configured for public access.</li>
</ul>
<div class="callout warn"><p><strong>The help on your machine may differ.</strong> When the authoring machine also loaded an extension (<code>storage-preview</code>), the CLI warned that the command's behaviour had been altered and the help text said something else about the default. So never rely on a default for anything security related: <strong>write it out</strong> in the command.</p></div>

<h3>Try it 2 — an old bucket name may not work as a storage account name</h3>
<p>Your team wants to "move the bucket <code>labflow-uploads</code> to Azure and keep the name". The program checks part of both naming rules. Save it as <code>02-names.mjs</code> and run <code>node 02-names.mjs</code>:</p>
<pre><code class="language-javascript">// Naming rules only (a subset): S3 general purpose bucket vs Azure storage account
const s3 = (n) =&gt;
  n.length &lt; 3 || n.length &gt; 63 ? 'length must be 3-63'
  : !/^[a-z0-9.-]+$/.test(n) ? 'only a-z, 0-9, dot, hyphen'
  : !/^[a-z0-9].*[a-z0-9]$/.test(n) ? 'must start and end with a letter or digit'
  : n.includes('..') ? 'no two dots in a row'
  : 'ok';
const storageAccount = (n) =&gt;
  n.length &lt; 3 || n.length &gt; 24 ? 'length must be 3-24'
  : !/^[a-z0-9]+$/.test(n) ? 'only a-z and 0-9'
  : 'ok';

console.log('MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo trang đặt tên bucket S3 và storage-account-overview');
for (const name of ['labflow-uploads', 'labflow.reports.2026', 'stlabflowdev01', 'labflowdevicephotosarchive', 'LabFlow']) {
  console.log(name);
  console.log('  S3 bucket       : ' + s3(name));
  console.log('  storage account : ' + storageAccount(name));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo trang đặt tên bucket S3 và storage-account-overview
labflow-uploads
  S3 bucket       : ok
  storage account : only a-z and 0-9
labflow.reports.2026
  S3 bucket       : ok
  storage account : only a-z and 0-9
stlabflowdev01
  S3 bucket       : ok
  storage account : ok
labflowdevicephotosarchive
  S3 bucket       : ok
  storage account : length must be 3-24
LabFlow
  S3 bucket       : only a-z, 0-9, dot, hyphen
  storage account : only a-z and 0-9</div>
<p>A storage account accepts only lowercase letters and digits, 3–24 characters: no hyphens, no dots. The container inside can be called <code>uploads</code>, so the meaning is usually split in two: the account name says project and environment (<code>stlabflowdev01</code>), the container name says what data it is. The simulation checks only a few rules; it <strong>skips</strong> S3's forbidden prefixes and suffixes and whether the name is already taken.</p>

<h3>Try it 3 — "security group" and "network security group" answer differently</h3>
<p>Situation: LabFlow's database machine. You write exactly one rule on each side (allow HTTPS 443 from the internet) and nothing about PostgreSQL port 5432. Compare a <em>custom</em> AWS security group with an Azure NSG. Save both files in one folder:</p>
<pre><code class="language-json">{
  "awsSecurityGroup": [
    { "name": "app-https", "port": 443, "from": "Internet" }
  ],
  "azureNsgCustom": [
    { "name": "allow-https", "priority": 200, "access": "Allow", "port": 443, "from": "Internet" }
  ],
  "azureNsgDefaultInbound": [
    { "name": "AllowVNetInBound", "priority": 65000, "access": "Allow", "port": "*", "from": "VirtualNetwork" },
    { "name": "AllowAzureLoadBalancerInBound", "priority": 65001, "access": "Allow", "port": "*", "from": "AzureLoadBalancer" },
    { "name": "DenyAllInbound", "priority": 65500, "access": "Deny", "port": "*", "from": "*" }
  ]
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const hit = (rule, port, from) =&gt;
  (rule.port === '*' || rule.port === port) &amp;&amp; (rule.from === '*' || rule.from === from);

// AWS security group: allow rules only; no matching rule means denied
const sg = (port, from) =&gt; {
  const m = r.awsSecurityGroup.find((x) =&gt; hit(x, port, from));
  return m ? 'ALLOW (' + m.name + ')' : 'DENY  (no rule)';
};
// Azure NSG: lowest priority number first, first match wins, default rules included
const nsg = (port, from, extra = []) =&gt; {
  const all = [...r.azureNsgCustom, ...extra, ...r.azureNsgDefaultInbound].sort((a, b) =&gt; a.priority - b.priority);
  const m = all.find((x) =&gt; hit(x, port, from));
  return m.access.toUpperCase().padEnd(5) + ' (' + m.name + ' ' + m.priority + ')';
};

console.log('MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-groups-overview');
console.log('Inbound to the database VM. The only custom rule on each side: HTTPS 443 from Internet.&#92;n');
for (const [port, from] of [[443, 'Internet'], [5432, 'Internet'], [5432, 'VirtualNetwork']]) {
  console.log('port ' + port + ' from ' + from);
  console.log('  AWS security group : ' + sg(port, from));
  console.log('  Azure NSG          : ' + nsg(port, from));
}
console.log('&#92;nAdd to the NSG: deny-db-from-vnet, priority 300, Deny, 5432, VirtualNetwork');
const deny = { name: 'deny-db-from-vnet', priority: 300, access: 'Deny', port: 5432, from: 'VirtualNetwork' };
console.log('  Azure NSG          : ' + nsg(5432, 'VirtualNetwork', [deny]));</code></pre>
<div class="out">MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-groups-overview
Inbound to the database VM. The only custom rule on each side: HTTPS 443 from Internet.

port 443 from Internet
  AWS security group : ALLOW (app-https)
  Azure NSG          : ALLOW (allow-https 200)
port 5432 from Internet
  AWS security group : DENY  (no rule)
  Azure NSG          : DENY  (DenyAllInbound 65500)
port 5432 from VirtualNetwork
  AWS security group : DENY  (no rule)
  Azure NSG          : ALLOW (AllowVNetInBound 65000)

Add to the NSG: deny-db-from-vnet, priority 300, Deny, 5432, VirtualNetwork
  Azure NSG          : DENY  (deny-db-from-vnet 300)</div>
<p>Stop at port 5432 from <code>VirtualNetwork</code> (a tag standing for the virtual network's address space and the networks connected to it). AWS: no rule, no entry. Azure: an NSG already contains <code>AllowVNetInBound</code>, so <strong>another machine in the same network can reach the database directly</strong>. To block it you must write a deny rule with a priority number below 65000 (lower numbers are evaluated first). Your own rules use numbers from 100 to 4096.</p>
<p><strong>The condition the demo silently assumes: an NSG is attached.</strong> On Azure an NSG is <em>optional</em>. The default rules exist only when an NSG exists and is attached to the subnet or the NIC (network interface card); check that the data machine really has an NSG attached (a Standard public IP is closed to inbound by default, but inside the VNet traffic still flows). If neither the subnet nor the network card has an NSG, no NSG filters anything, not even through <code>DenyAllInbound</code>. An EC2 instance, by contrast, always has at least one security group.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">An NSG is attached to the subnet or the NIC</div><div class="lz-nsub">Your rules and the default rules are evaluated. Internet to 5432: blocked by <code>DenyAllInbound</code>. From inside the VNet: let through by <code>AllowVNetInBound</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">No NSG on either, machine has a Standard public IP</div><div class="lz-nsub">Inbound from the internet: closed, a property of the Standard IP. From another machine in the VNet: open, no NSG blocks it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No NSG, machine has only a private IP</div><div class="lz-nsub">From inside the VNet: every port the machine listens on is reachable, unless the operating system firewall blocks it.</div></div></div>
</div>
<p>Read the documentation carefully: the page "How network security groups filter network traffic" says "All network traffic is blocked…" for a machine with no NSG, right next to the point about the Standard public IP. Do not conclude that leaving out the NSG is safe inside the virtual network.</p>
<p>The simulation keeps: the inbound default rules, priority order, first match stops; on the AWS side, allow only. It <strong>skips</strong> network ACLs, NSGs attached to both subnet and network card, outbound traffic and real IP addresses. Those are in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">lesson 3.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I opened no port, so nobody gets in".</strong> True for a custom AWS security group, not enough for an NSG: inside the virtual network the default rule is open, and with no NSG attached there is no rule to block anything. Avoid it: check that an NSG is attached to the subnet or NIC; on machines holding data, write a rule <em>allowing exactly the sources you need</em> (low priority number), then a rule denying the rest of the virtual network (higher number), and verify by trying to connect from a machine that must not be allowed.</p></div>

<h3>Three things the table does not shout, which you will trip over</h3>
<p><strong>1. Resource providers must be registered.</strong> A <strong>resource provider</strong> is the API behind one service, named like <code>Microsoft.Storage</code> or <code>Microsoft.Web</code>. The subscription must <em>register</em> a provider before using it, like subscribing to a channel package before you can watch. Creating through the portal (the web console) or a template registers the providers involved automatically, but sometimes you have to do it yourself. The register permission is part of Contributor and Owner, and it is a subscription-wide action: an intern with rights on one resource group only should ask an administrator.</p>
<p><strong>2. A subnet is not tied to one zone.</strong> On AWS each subnet sits in exactly one availability zone. On Azure, virtual networks and subnets span all zones of a region, so do not copy a "three subnets for three zones" drawing without asking why.</p>
<p><strong>3. Tags do not flow down.</strong> A <strong>tag</strong> (key=value label) on a resource group is not inherited by the resources inside. Permissions are inherited, tags are not.</p>

<h3>Try it 4 — see with your own hands that the "bucket" has two levels (your account)</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: signed in with <code>az login</code>, with a <strong>budget and cost alerts</strong> in place. A storage account can cost money for capacity and operations; clean up as soon as you finish.</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Which subscription am I in?</span>
az account show --output table

<span class="tok-comment"># 1. Is the storage provider registered?</span>
az provider show --namespace Microsoft.Storage --query registrationState --output tsv
<span class="tok-comment"># run only if the answer is NotRegistered</span>
az provider register --namespace Microsoft.Storage --wait

<span class="tok-comment"># 2. A separate box for this lesson, removable with one command</span>
az group create --name rg-labflow-map --location southeastasia --tags owner=cuong environment=dev

<span class="tok-comment"># 3. Level 1: storage account (the name must be unique across Azure)</span>
ACC="stlabflow$RANDOM$RANDOM"
az storage account check-name --name "$ACC"
az storage account create --name "$ACC" --resource-group rg-labflow-map --location southeastasia --sku Standard_LRS --kind StorageV2 --allow-blob-public-access false --min-tls-version TLS1_2

<span class="tok-comment"># 4. Level 2: a container, created through the resource management layer</span>
az storage container-rm create --storage-account "$ACC" --resource-group rg-labflow-map --name uploads --public-access off

<span class="tok-comment"># 5. Look at what now exists</span>
az resource list --resource-group rg-labflow-map --output table
az storage container-rm list --storage-account "$ACC" --resource-group rg-labflow-map --output table

<span class="tok-comment"># 6. CLEAN UP — read the name before you confirm</span>
az group delete --name rg-labflow-map
az group exists --name rg-labflow-map</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> step 1 prints the registration state; <code>check-name</code> says the name is available (if not, set <code>ACC</code> again); step 5 shows one row for the storage account, while the container <code>uploads</code> appears in its own list command; <code>group delete</code> asks for confirmation. <strong>Done when:</strong> you can point at level 1 and level 2, and the last command returns <code>false</code>.</p></div>

<h3>What if — the attacker's view of "it looks the same" (hypothetical)</h3>
<p>A team moves an application from AWS to Azure in one week and brings its old habits. They write no NSG rule for the database machine because "not opened means closed". Later a web machine in the same virtual network is taken over through a vulnerability. The attacker does not need internet access to port 5432: they move <em>sideways</em> (lateral movement, from a captured machine to its neighbour), and that path is open by default. If the database password is weak or sits in a <code>.env</code> file on the web machine, the data is gone.</p>
<p><strong>Defence:</strong> filter by source even inside the network; no shared password; no public IP on the database; after a migration, <em>test</em> a connection from somewhere that must be refused instead of trusting the diagram. One more point: the storage account name is part of the address <code>https://&lt;name&gt;.blob.core.windows.net</code>, so outsiders can guess names. Guessing a name does not read data, but never count "a hard-to-guess name" as a protection layer. For more on separating networks, see the <a href="/courses/web-security">Web Security course</a>.</p>

<h3>cuongthai.com on the map — and when one VPS is still enough</h3>
<table>
<thead><tr><th>Running today</th><th>Closest candidate if built on Azure</th><th>What does not swap directly</th></tr></thead>
<tbody>
<tr><td>Cloudflare (DNS + proxy)</td><td>Keep it, or Azure DNS + Front Door</td><td>No need to change: Cloudflare can sit in front of machines on Azure</td></tr>
<tr><td>nginx + Docker Compose on one VPS</td><td>Virtual Machine (move as is) · App Service · Container Apps · AKS</td><td>Four routes with four levels of self-management</td></tr>
<tr><td>PostgreSQL and Redis in containers</td><td>Azure Database for PostgreSQL · Azure Managed Redis</td><td>Data migration needs a plan</td></tr>
<tr><td>Images and video on Cloudflare R2</td><td>Blob Storage</td><td>R2 speaks the S3 protocol. The two Microsoft pages read list access through the Azure Storage REST API, tools and libraries and do not mention S3: <strong>do not assume</strong> code using <code>@aws-sdk/client-s3</code> will work</td></tr>
<tr><td>Secrets in <code>.env</code></td><td>Key Vault + managed identity</td><td>Code must fetch secrets differently, or the platform must be configured to inject them</td></tr>
<tr><td><code>deploy-nha.sh</code></td><td>Azure Pipelines (or GitHub Actions)</td><td>The step order and the smoke-test gate must be kept</td></tr>
</tbody>
</table>
<p>R2 charges no egress fee; moving to Blob means reading the price list, data transfer included. With one person, one VPS and moderate traffic, <strong>Compose plus a script is still enough</strong>. This map pays off when a project's client runs on Azure, when you need several environments with clear permissions, or when you no longer want to patch machines and manage backups yourself.</p>

<h3>A real incident, 10/10/2026 — real keys on a personal machine</h3>
<div class="note-ct"><p><strong>cuongthai.com, 10 October 2026:</strong> tests/dev ran on a personal machine with the real R2 keys, test junk landed in the production bucket, and 98 files had to be cleaned up by hand. The fix that was made: a "sandbox" (a place to try things, separate from real data) whenever the environment is not production; for tests it is mandatory and switches on by itself.</p></div>
<p>Moving to Azure and swapping R2 for Blob Storage does not cure this by itself: a dev machine holding production keys or permissions still writes to production. How to prevent it:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Separate containers for things</span><span class="lz-d">Dev and prod use their own storage accounts and resource groups, for example <code>stlabflowdev01</code> in the dev group.</span></div>
<div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Separate permissions</span><span class="lz-d">The identity used for development gets roles on dev resources only. Never copy the prod account key to a personal machine.</span></div>
<div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Sandbox by default</span><span class="lz-d">Nobody has to remember to switch it on for tests: with configuration missing, writes go to the sandbox and never fall back to prod.</span></div>
</div>

<h3>How to look up an unfamiliar service</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">State the job</span><span class="lz-d">"I need a queue to send email later", not "I need SQS".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Open the category comparison page</span><span class="lz-d">Get one or a few candidate names on Azure.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read the service overview</span><span class="lz-d">Find the scope (regional or global), the billing unit, the limits.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Ask four questions about defaults</span><span class="lz-d">Open to the internet? Who can read? What redundancy? Recoverable after delete?</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Try it in its own resource group</span><span class="lz-d">Create, observe, delete. Write one line about "what differs".</span></div>
</div>
<p>The architecture-level map across three clouds (AWS, Azure, Google Cloud) is something you will study in <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-11-1-bang-doi-chieu">Cloud Architecture 11.1</a> (that lesson is still being written). You met Terraform on AWS in <a href="/courses/cloud-aws">Cloud AWS chapter 11</a>: the workflow stays the same, but every resource name changes with the <code>azurerm</code> provider.</p>

<h3>How it is done at work</h3>
<ul>
<li><strong>In the first week you read before you change.</strong> An intern is usually given Reader (view only) or Contributor (create, change, delete resources) on one resource group in the client's tenant. First task: list the resources and fill in the "AWS counterpart" column yourself.</li>
<li><strong>Migration teams keep their own mapping sheet</strong>, each row with: component, target service, kind, difference, how to verify, owner. It is the file you build in the practice section.</li>
<li><strong>Tags</strong> for owner, environment and cost centre on every resource, since tags are not inherited.</li>
<li><strong>Permissions go to groups</strong>, not individuals; applications and pipelines use managed identities or workload identity federation (trusting an identity without storing a password) instead of keys.</li>
<li><strong>Defaults are written as code</strong> (Bicep or Terraform) and Azure Policy blocks wrong configuration, so nobody has to remember.</li>
<li><strong>Budgets and alerts per subscription</strong> before any resource is created.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "You know AWS. What is S3 on Azure?"</strong><br>Sample answer: Blob Storage. The structure differs: you create a storage account first, it holds containers, containers hold blobs. The account name is unique across Azure, lowercase letters and digits only.<br><em>Follow-up — why does the two-level detail matter?</em> Because some settings such as redundancy and networking sit on the account, so sharing an account means sharing a fate.<br><em>Common mistake:</em> "Blob is exactly like S3", or promising that S3 SDK code will run unchanged.</p>
<p><strong>Question 2 (intern/fresher): "What is a resource group?"</strong><br>Sample answer: a logical container every Azure resource must belong to; each resource is in exactly one group; permissions can be assigned at group level; deleting the group deletes its resources.<br><em>Follow-up — why not put the whole company in one group?</em> Because lifecycle, permissions and blast radius would be tied together.<br><em>Common mistake:</em> comparing it with AWS Resource Groups and saying deletion loses nothing.</p>
<p><strong>Question 3 (1–2 years): "On AWS an EC2 instance uses an IAM role to read S3. How do you do that on Azure?"</strong><br>Sample answer: enable a managed identity on the machine, then give that identity a blob data role (for example Storage Blob Data Reader) at a narrow scope. The application requests a token and holds no key.<br><em>Follow-up — if you assign Contributor on the storage account, can that identity already read blobs with Entra ID? Why?</em> No. Contributor has no data permissions (<code>DataActions</code> — operations on the content, such as reading a blob); it only manages the resource. To read with Entra ID, also assign a data role such as Storage Blob Data Reader. But Contributor can still get the account keys, and while the account allows key access, a key reads the data, so the role is not harmless.<br><em>Common mistake:</em> "assign an Azure role to the machine" without mentioning an identity.</p>
<p><strong>Question 4 (3+ years): "Moving a system from AWS to Azure, what is the biggest risk you check?"</strong><br>Sample answer: things that look alike but default differently (rules inside the virtual network, redundancy, public access), the permission model, code tied to one vendor's SDK, and data. Build a mapping sheet, verify with negative tests (try what must <em>not</em> be allowed), keep a way back.<br><em>Follow-up — why not translate the Terraform automatically?</em> Resources and permission models do not map one-to-one; translating syntax does not translate intent.<br><em>Common mistake:</em> naming counterpart services without saying how to verify.</p>

<h3>🧪 Practice (15–20 min)</h3>
<p>Build your LabFlow map and let a program catch the "looks the same" mistakes. Save the two files below in one folder (Node 22 or newer, no Azure account needed):</p>
<pre><code class="language-json">[
  { "part": "web + API", "now": "Docker Compose on one VPS", "aws": "Elastic Beanstalk", "azure": "App Service", "kind": "close", "differs": "App Service plan is what you pay for" },
  { "part": "database", "now": "PostgreSQL container", "aws": "RDS for PostgreSQL", "azure": "Azure Database for PostgreSQL", "kind": "close", "differs": "" },
  { "part": "uploads", "now": "Cloudflare R2", "aws": "S3", "azure": "Blob Storage", "kind": "close", "differs": "same thing" },
  { "part": "app identity", "now": "keys in .env", "aws": "IAM role", "azure": "Azure role", "kind": "close", "differs": "same word, same idea" },
  { "part": "grouping", "now": "one folder on the server", "aws": "Resource Groups", "azure": "resource group", "kind": "close", "differs": "same name" }
]</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const file = process.argv[2] ?? 'labflow-map.json';
const rows = JSON.parse(readFileSync(file, 'utf8'));
const kinds = ['close', 'split', 'name-only', 'none'];
// pairs that this lesson says must NOT be treated as "close"
const traps = [
  { aws: 'IAM role', not: /role/i, say: 'an AWS role is an identity; an Azure role is a list of permissions. For an app use a managed identity' },
  { aws: 'Resource Groups', kind: 'name-only', say: 'deleting an Azure resource group deletes what is inside' },
  { aws: 'S3', kind: 'split', say: 'one S3 bucket becomes storage account + container' },
  { aws: 'IAM', kind: 'split', say: 'Entra ID (who) + Azure RBAC (what)' },
];
let bad = 0;
for (const row of rows) {
  const errors = [];
  if (!kinds.includes(row.kind)) errors.push('kind must be one of ' + kinds.join('/'));
  if ((row.differs ?? '').trim().length &lt; 20) errors.push('"differs" is too short: write a concrete difference');
  for (const t of traps.filter((t) =&gt; t.aws === row.aws)) {
    if (t.kind &amp;&amp; row.kind !== t.kind) errors.push('kind should be "' + t.kind + '": ' + t.say);
    if (t.not &amp;&amp; t.not.test(row.azure)) errors.push('false friend: ' + t.say);
  }
  if (errors.length) bad++;
  console.log((errors.length ? 'FAIL ' : 'PASS ') + row.part + ': ' + row.aws + ' -&gt; ' + row.azure);
  for (const e of errors) console.log('     - ' + e);
}
console.log(rows.length - bad + '/' + rows.length + ' rows pass');
process.exitCode = bad ? 1 : 0;</code></pre>
<p>Run <code>node check-map.mjs labflow-map.json</code>. Real result for the starting file (wrong on purpose):</p>
<div class="out">PASS web + API: Elastic Beanstalk -&gt; App Service
FAIL database: RDS for PostgreSQL -&gt; Azure Database for PostgreSQL
     - "differs" is too short: write a concrete difference
FAIL uploads: S3 -&gt; Blob Storage
     - "differs" is too short: write a concrete difference
     - kind should be "split": one S3 bucket becomes storage account + container
FAIL app identity: IAM role -&gt; Azure role
     - false friend: an AWS role is an identity; an Azure role is a list of permissions. For an app use a managed identity
FAIL grouping: Resource Groups -&gt; resource group
     - "differs" is too short: write a concrete difference
     - kind should be "name-only": deleting an Azure resource group deletes what is inside
1/5 rows pass
exit code: 1</div>
<div class="callout ok"><ol>
<li>Run the command, read each FAIL line and say aloud why it is wrong.</li>
<li>Fix <code>kind</code> (one of <code>close</code>, <code>split</code>, <code>name-only</code>, <code>none</code> — kinds A, B, C, D), <code>azure</code> and <code>differs</code> for the four wrong rows.</li>
<li>Add three rows: Redis, viewing logs and metrics, the application's email sending. Give each one concrete difference taken from the table or an official page.</li>
<li>Run again. Read the <code>differs</code> column aloud to a classmate as if answering an interview.</li>
</ol><p><strong>Done when:</strong> the program prints <code>8/8 rows pass</code>, exits with code 0, and the email row has <code>kind</code> set to <code>none</code>.</p></div>
<p>The program checks only a few traps (the four AWS names in the <code>traps</code> array) and the length of the explanation. It cannot tell whether your sentence is true; compare that with the documentation yourself. The five original rows, once fixed, gave this on the authoring machine:</p>
<div class="out">PASS web + API: Elastic Beanstalk -&gt; App Service
PASS database: RDS for PostgreSQL -&gt; Azure Database for PostgreSQL
PASS uploads: S3 -&gt; Blob Storage
PASS app identity: IAM role -&gt; managed identity
PASS grouping: Resource Groups -&gt; resource group
5/5 rows pass
exit code: 0</div>
<h4>✅ The full 8-row solution (read after you have tried)</h4>
<div class="callout warn"><p>Stop here if you have not tried yet. This is one sample answer; your <code>differs</code> sentences do not need to match word for word.</p></div>
<p>The first five rows are the corrected ones. The last three are the rows you had to add. Save it as <code>labflow-map.solution.json</code>:</p>
<pre><code class="language-json">[
  { "part": "web + API", "now": "Docker Compose on one VPS", "aws": "Elastic Beanstalk", "azure": "App Service", "kind": "close", "differs": "you pay for the App Service plan; apps in one plan share its VMs" },
  { "part": "database", "now": "PostgreSQL container", "aws": "RDS for PostgreSQL", "azure": "Azure Database for PostgreSQL", "kind": "close", "differs": "flexible server: network, backup and server settings are set up the Azure way" },
  { "part": "uploads", "now": "Cloudflare R2", "aws": "S3", "azure": "Blob Storage", "kind": "split", "differs": "storage account holds containers; do not assume S3 SDK code will work" },
  { "part": "app identity", "now": "keys in .env", "aws": "IAM role", "azure": "managed identity", "kind": "split", "differs": "identity is on the resource; permissions are separate role assignments" },
  { "part": "grouping", "now": "one folder on the server", "aws": "Resource Groups", "azure": "resource group", "kind": "name-only", "differs": "every resource lives in one group; deleting the group deletes them all" },
  { "part": "cache", "now": "Redis container", "aws": "ElastiCache", "azure": "Azure Managed Redis", "kind": "close", "differs": "still Redis; re-check endpoint, port, TLS, sign-in and clustering settings" },
  { "part": "logs + metrics", "now": "docker logs on the server", "aws": "CloudWatch", "azure": "Azure Monitor", "kind": "split", "differs": "logs go to a Log Analytics workspace; app tracing is Application Insights" },
  { "part": "app email", "now": "outside mail service", "aws": "SES", "azure": "no single equivalent", "kind": "none", "differs": "pick an email service or an outside provider; check limits and sender domain" }
]</code></pre>
<table>
<thead><tr><th>Added row</th><th><code>azure</code> · <code>kind</code></th><th>Why, in plain words</th></tr></thead>
<tbody>
<tr><td>ElastiCache</td><td>Azure Managed Redis · <code>close</code></td><td>It is still Redis; re-check the address, port, TLS, sign-in method and clustering mode.</td></tr>
<tr><td>CloudWatch</td><td>Azure Monitor · <code>split</code></td><td>One family with several parts: logs go to a Log Analytics workspace (a queryable log store), application tracing is Application Insights.</td></tr>
<tr><td>SES</td><td>no single equivalent · <code>none</code></td><td>There is no single equivalent; pick an email service or an outside provider, then check sending limits and the sender domain.</td></tr>
</tbody>
</table>
<p>Run <code>node check-map.mjs labflow-map.solution.json</code>; real result on the authoring machine:</p>
<div class="out">PASS web + API: Elastic Beanstalk -&gt; App Service
PASS database: RDS for PostgreSQL -&gt; Azure Database for PostgreSQL
PASS uploads: S3 -&gt; Blob Storage
PASS app identity: IAM role -&gt; managed identity
PASS grouping: Resource Groups -&gt; resource group
PASS cache: ElastiCache -&gt; Azure Managed Redis
PASS logs + metrics: CloudWatch -&gt; Azure Monitor
PASS app email: SES -&gt; no single equivalent
8/8 rows pass
exit code: 0</div>
<p>Keep this file: it feeds project milestone 1 in the <a href="/courses/azure-devops/learn?lessonSlug=azd-1-6-lab">chapter 1 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service mapping</span><span class="v">A table pairing two vendors' services by kind of job, with no promise of identical features.</span></div>
<div class="kv"><span class="k">Storage account</span><span class="v">The outer level holding blobs, files, queues and tables; name unique across Azure.</span></div>
<div class="kv"><span class="k">Resource group</span><span class="v">A container for resources; delete the box and you delete what is in it.</span></div>
<div class="kv"><span class="k">Role definition</span><span class="v">A list of permissions; it does nothing until assigned to someone at a scope.</span></div>
<div class="kv"><span class="k">NSG — network security group</span><span class="v">Allow and deny traffic rules evaluated by priority number.</span></div>
<div class="kv"><span class="k">Resource provider</span><span class="v">The API of one Azure service; the subscription must register it before use.</span></div>
<div class="kv"><span class="k">Default</span><span class="v">What happens when you say nothing; the thing that differs most between clouds.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Microsoft's comparison points the way, and itself warns that pairs are not feature-for-feature equal.</li>
<li>Put each pair into one of four kinds: close, re-split, name only, no clear pair.</li>
<li>IAM becomes Entra ID plus Azure RBAC; a bucket becomes a storage account plus a container.</li>
<li>Resource group, role and policy are familiar words with different meanings.</li>
<li>By default an NSG allows inbound traffic from inside the virtual network; do not carry security group assumptions over.</li>
<li>Carry the ideas with you; re-check the defaults and write them out in your commands.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals — Microsoft Learn</span><span class="lc-sub">The root of the comparison set, with the caveats and links to category pages.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/compute" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Compute comparison</span><span class="lc-sub">What EC2, Lambda, ECS, EKS and Elastic Beanstalk pair with on Azure.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/networking" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Networking comparison</span><span class="lc-sub">VPC and VNet, subnets across zones, security groups and NSGs, load balancing.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/storage" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Storage comparison</span><span class="lc-sub">S3, EBS, EFS, Glacier and storage accounts.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Security and identity comparison</span><span class="lc-sub">IAM, Organizations and STS beside Entra ID and Azure RBAC.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/resources" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Resource management comparison</span><span class="lc-sub">Why the two kinds of resource group differ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Network security groups</span><span class="lc-sub">The default rules and priority evaluation that demo 3 simulates.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/common/storage-account-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Storage account overview</span><span class="lc-sub">Naming rules and what a storage account contains.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Bản đồ AWS ↔ Azure</span>
<h2>Một bảng đối chiếu giúp bạn tìm đúng cửa, nhưng cùng tên chưa chắc cùng việc</h2>
<p class="lead">Bạn đã biết AWS, nên không cần học lại máy ảo hay kho đối tượng là gì. Bài này cho bạn bản đồ dịch vụ trong một bảng, chỉ ra chỗ nào mang kiến thức cũ sang được, chỗ nào mang sang là sai, và cách tự tra một dịch vụ chưa gặp.</p>

<h3>Một câu hỏi tuần đầu đi làm (tình huống giả định)</h3>
<p>Ngày thứ hai OJT (thực tập tại doanh nghiệp), một anh trong đội hỏi: "Em học AWS rồi hả? Dự án này không có ECR, S3 với IAM role đâu. Em đoán xem bên mình dùng gì, rồi xem giúp anh cái <strong>resource group</strong> (nhóm tài nguyên) dev đang có gì."</p>
<p>Đoán tên thì dễ. Cái khó là biết <em>đoán đúng tới đâu</em>. Học xong bài này bạn trả lời được ba câu cho mọi dịch vụ: bên Azure nó tên gì, giống AWS tới mức nào, và khác ở đâu thì dễ gây sự cố.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">AWS 1.1 — User, group, role và policy</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">2.1 — Bucket và object S3</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">3.1 — VPC, CIDR và subnet</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-1-ec2">4.1 — Tạo và kết nối EC2</a>: danh tính và quyền, kho đối tượng, mạng riêng, máy ảo thuê theo mức dùng. Bài này <strong>không</strong> giảng lại các ý đó, chỉ nối chúng sang Azure.</p></div>
<p>Cây tenant → management group → subscription → resource group đã được giới thiệu ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">bài Bắt đầu tại đây</a> và sẽ học kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>. Nhắc nhanh bằng hình ảnh: <strong>tenant</strong> (không gian danh tính của một tổ chức) là toà nhà công ty, <strong>subscription</strong> (gói đăng ký, đơn vị tính tiền) là hợp đồng điện nước riêng của một phòng, resource group là thùng đồ của một dự án.</p>

<h3>Bảng đối chiếu chính thức của Microsoft — đọc thế nào cho đúng</h3>
<p>Microsoft có bộ tài liệu "Azure for AWS professionals" (Azure cho người đã làm AWS). Trang mở đầu giới thiệu chung, rồi tách thành các trang theo nhóm: tài khoản, tính toán, mạng, lưu trữ, cơ sở dữ liệu, nhắn tin, bảo mật và danh tính, vùng địa lý. Đọc ngày 08/12/2026, địa chỉ <code>…/aws-professional/services</code> trả về cùng nội dung với trang mở đầu, nên muốn xem bảng từng dịch vụ thì vào các trang theo nhóm.</p>
<p>Câu quan trọng nhất của bộ tài liệu là lời dặn của chính họ: <em>"not every matched service has exact feature-for-feature parity"</em> — không phải cặp dịch vụ nào được ghép cũng giống nhau từng tính năng. Họ còn ghi: có dịch vụ chỉ một bên có.</p>
<p><strong>Liên tưởng:</strong> bảng này giống từ điển Anh–Việt. Nó cho bạn biết nên nhìn vào đâu. Nó không bảo đảm hai từ dùng được trong cùng một câu.</p>

<h3>Bốn kiểu tương ứng</h3>
<p>Để học nhanh, bài này xếp mỗi cặp vào một trong bốn kiểu. <strong>Cách xếp là của bài học, không phải của Microsoft.</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Gần 1–1</div><div class="lz-nsub">Cùng một loại việc, một dịch vụ đổi một dịch vụ. Ý tưởng cũ dùng được; tên lệnh, giá, mặc định thì phải tra lại. Ví dụ: EC2 → Virtual Machines.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chia lại việc</div><div class="lz-nsub">Một bên AWS thành nhiều thứ bên Azure, hoặc ngược lại. Ví dụ: IAM → Entra ID + Azure RBAC.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ giống tên</div><div class="lz-nsub">Nghe quen nhưng làm việc khác. Đây là kiểu nguy hiểm nhất. Ví dụ: "resource group".</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Không có cặp rõ ràng</div><div class="lz-nsub">Bảng chính thức không ghép, hoặc nói thẳng là không có một thứ tương đương. Ví dụ: Amazon SES (gửi email).</div></div></div>
</div>

<h3>Bản đồ dịch vụ trong một bảng</h3>
<p>Cột "Azure" lấy theo các trang đối chiếu của Microsoft (đọc 08/12/2026). Dấu <strong>*</strong> đánh vào phần bài học tự ghép vì không thấy các trang đó ghép cặp. Cột cuối cho biết bạn sẽ học kỹ ở đâu.</p>
<table>
<thead><tr><th>AWS bạn đã biết</th><th>Azure</th><th>Kiểu</th><th>Chỗ phải để ý</th><th>Bài</th></tr></thead>
<tbody>
<tr><td>Account</td><td>Subscription</td><td>A</td><td>Người dùng nằm ở tenant, không nằm trong subscription</td><td>1.2</td></tr>
<tr><td>Organizations (OU)</td><td>Management group (nhóm quản lý)</td><td>B</td><td>Chỉ là vị trí trên cây; quyền và luật gắn riêng</td><td>1.2, 1.5</td></tr>
<tr><td>Resource Groups</td><td>resource group</td><td>C</td><td>Xoá nhóm là xoá tài nguyên bên trong</td><td>1.2</td></tr>
<tr><td>IAM</td><td>Microsoft Entra ID + Azure RBAC</td><td>B</td><td>"Bạn là ai" và "được làm gì" tách hai hệ</td><td>2.1, 2.2</td></tr>
<tr><td>IAM role cho ứng dụng</td><td>Managed identity (danh tính do Azure quản)</td><td>B</td><td>Danh tính gắn vào tài nguyên, quyền gán riêng</td><td>2.3</td></tr>
<tr><td>STS</td><td>Microsoft identity platform (cấp token)</td><td>B</td><td>Token là vé vào cửa có hạn</td><td>2.3</td></tr>
<tr><td>EC2 · EBS</td><td>Virtual Machines · managed disks (đĩa do Azure quản)</td><td>A</td><td>"Tắt máy" có hai kiểu tính tiền khác nhau</td><td>4.1</td></tr>
<tr><td>EC2 Auto Scaling</td><td>Virtual Machine Scale Sets</td><td>A</td><td>App Service có cơ chế co giãn riêng</td><td>4.2</td></tr>
<tr><td>Elastic Beanstalk · App Runner</td><td>App Service (App Runner còn ghép với Container Apps)</td><td>A</td><td>Trả tiền theo App Service plan (gói máy)</td><td>4.3</td></tr>
<tr><td>Lambda</td><td>Azure Functions</td><td>A</td><td>Trigger (sự kiện kích hoạt) và cách đóng gói khác</td><td>4.4</td></tr>
<tr><td>ECS · Fargate</td><td>Container Apps · Container Instances</td><td>B</td><td>Hai dịch vụ chia nhau việc chạy container không cần cụm</td><td>4.4, 4.5</td></tr>
<tr><td>ECR · EKS</td><td>Container Registry (ACR) · Azure Kubernetes Service (AKS)</td><td>A</td><td>Kubernetes vẫn là Kubernetes; phần gắn danh tính thì khác</td><td>5.1, 5.2</td></tr>
<tr><td>VPC · NAT gateway</td><td>Virtual Network (VNet) · Azure NAT Gateway</td><td>A</td><td>Subnet của Azure trải qua nhiều zone</td><td>3.1</td></tr>
<tr><td>Security group (+ network ACL*)</td><td>Network security group (NSG)</td><td>B</td><td>Có luật cấm, có số ưu tiên, có luật mặc định</td><td>3.1</td></tr>
<tr><td>VPC endpoint · PrivateLink</td><td>Private Endpoint · Private Link</td><td>A</td><td>Azure còn có service endpoint — cơ chế khác, đừng gộp</td><td>3.2</td></tr>
<tr><td>NLB · ALB · CloudFront</td><td>Load Balancer · Application Gateway · Front Door</td><td>A</td><td>Tầng 4 và tầng 7 là hai dịch vụ</td><td>3.3</td></tr>
<tr><td>WAF</td><td>Web application firewall trên Application Gateway hoặc Front Door</td><td>B</td><td>Gắn vào cửa vào nào là một quyết định</td><td>3.3</td></tr>
<tr><td>Route 53 · Direct Connect</td><td>Azure DNS (+ Traffic Manager) · ExpressRoute</td><td>B</td><td>Định tuyến theo DNS tách sang Traffic Manager</td><td>3.4</td></tr>
<tr><td>S3 · S3 Glacier</td><td>Blob Storage · tầng Cool, Cold, Archive</td><td>B</td><td>Bucket thành storage account + container</td><td>6.1, 6.2</td></tr>
<tr><td>EFS</td><td>Azure Files</td><td>A</td><td>Chia sẻ tệp qua mạng</td><td>6.2</td></tr>
<tr><td>RDS</td><td>Azure Database for PostgreSQL / MySQL · Azure SQL Database</td><td>B</td><td>Mỗi hệ CSDL là một dịch vụ riêng</td><td>6.3</td></tr>
<tr><td>DynamoDB · ElastiCache</td><td>Cosmos DB · Azure Managed Redis</td><td>B · A</td><td>Cosmos DB có mô hình riêng, đừng mang thiết kế khoá sang nguyên xi</td><td>—</td></tr>
<tr><td>KMS · Certificate Manager · Secrets Manager*</td><td>Key Vault (khoá, chứng chỉ, bí mật)</td><td>B</td><td>Ba việc gom vào một loại két</td><td>6.4</td></tr>
<tr><td>CloudWatch · X-Ray</td><td>Azure Monitor (trong đó có Application Insights)</td><td>B</td><td>Hai thành một họ</td><td>7.1, 7.2</td></tr>
<tr><td>CloudTrail · Config</td><td>Activity log · Azure Policy + Change Analysis</td><td>B</td><td>Policy còn <em>chặn</em> được, không chỉ ghi nhận</td><td>1.3, 1.5</td></tr>
<tr><td>CloudFormation</td><td>Azure Resource Manager, Bicep, deployment stacks</td><td>B</td><td>Deployment stack gần với "stack" nhất</td><td>10.1</td></tr>
<tr><td>SQS · SNS · EventBridge</td><td>Queue Storage / Service Bus · Service Bus topics / Event Grid · Event Grid</td><td>B</td><td>Phải chọn theo kiểu thông điệp, không đổi tên 1–1</td><td>—</td></tr>
<tr><td>API Gateway</td><td>API Management</td><td>A</td><td>Không phải "Application Gateway"</td><td>—</td></tr>
<tr><td>CodePipeline, CodeBuild, CodeDeploy, CodeCommit</td><td>Azure DevOps, GitHub, GitHub Actions</td><td>B</td><td>Azure DevOps có cả bảng việc và kho gói</td><td>8, 9</td></tr>
<tr><td>SES</td><td>Không có một thứ tương đương duy nhất</td><td>D</td><td>Tài liệu gợi ý dịch vụ gửi thư khác hoặc nhà cung cấp ngoài</td><td>—</td></tr>
</tbody>
</table>
<p>Đừng học thuộc cả bảng. Hãy thuộc <em>kiểu</em> của những dòng bạn đang dùng, vì kiểu quyết định bạn phải cẩn thận tới đâu. Dấu "—" nghĩa là khoá này không có bài riêng.</p>
<p>Trong bảng này chỉ dòng Resource Groups là kiểu C. Các cặp "chỉ giống tên" khác (role, policy, security group, gateway, availability) là chuyện của <em>từ ngữ</em>, nên nằm ở bảng riêng trong mục "Kiểu C" phía dưới.</p>

<h3>Kiểu A — mang kiến thức sang được, nhưng tra lại mặc định</h3>
<p>Với một máy ảo Linux, việc của bạn vẫn là: chọn cỡ, chọn ảnh hệ điều hành, gắn đĩa, mở đúng cổng, vào bằng SSH (secure shell — đăng nhập máy từ xa có mã hoá). Với ACR, bạn vẫn build ảnh, gắn thẻ, đẩy lên, kéo về như đã làm ở <a href="/courses/docker">khoá Docker</a>. Với AKS, tệp manifest (tệp mô tả cần chạy gì) của Kubernetes phần lớn vẫn là thứ bạn biết.</p>
<p>Thứ <em>không</em> mang sang nguyên được: tên tham số lệnh, cách tính tiền, giá trị mặc định, cách gắn quyền. Quy tắc làm việc: <strong>ý tưởng thì tin trí nhớ, con số và mặc định thì tin tài liệu</strong>.</p>

<h3>Kiểu B — việc được chia lại</h3>
<p><strong>Ví dụ 1: IAM tách làm hai.</strong> <strong>Entra ID</strong> (tên cũ Azure Active Directory) giống phòng nhân sự cấp thẻ nhân viên: nó biết bạn là ai. <strong>Azure RBAC</strong> (role-based access control — phân quyền theo vai trò) giống thẻ từ mở đúng phòng: nó quyết bạn được làm gì, ở phạm vi nào.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Entra ID — "bạn là ai"</span><span class="lz-v">User, group, ứng dụng, managed identity. Thuộc tenant.</span></div>
<div class="lz-layer"><span class="lz-k">Role assignment — sợi dây nối</span><span class="lz-v">Ghi đủ ba thứ: ai + role nào + phạm vi nào.</span></div>
<div class="lz-layer"><span class="lz-k">Azure RBAC — "được làm gì"</span><span class="lz-v">Role là danh sách quyền; gán ở tầng trên thì tầng dưới thừa hưởng.</span></div>
</div>
<p><strong>Ví dụ 2: một bucket thành hai tầng.</strong> Ở S3, bạn tạo bucket rồi bỏ object vào. Ở Azure, bạn tạo <strong>storage account</strong> (tài khoản lưu trữ) trước, rồi tạo <strong>container</strong> (ngăn chứa — không liên quan container Docker) bên trong, rồi mới tới <strong>blob</strong> (tệp được lưu). Liên tưởng: S3 đưa bạn một cái tủ; Azure đưa bạn một phòng kho có cửa riêng, trong phòng mới kê các tủ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Storage account</span><span class="lz-d">Tên duy nhất trên toàn Azure; chọn mức dự phòng, cài đặt mạng và bảo mật. Chứa được cả blob, files, queues, tables.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Container</span><span class="lz-d">Ngăn gom blob, ví dụ <code>uploads</code>. Đây là chỗ gần với "bucket" nhất về cách dùng.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">Blob</span><span class="lz-d">Tệp thật, tương ứng object.</span></div>
</div>
<p><strong>Ví dụ 3: nhiều thành một.</strong> Khoá mã hoá, chứng chỉ TLS (giấy chứng nhận cho HTTPS) và bí mật ứng dụng cùng nằm trong <strong>Key Vault</strong> — két sắt ngân hàng có thể ghi sổ ai mở. Gom vào một chỗ thì tiện, nhưng quyền phải chia kỹ: người được đọc bí mật chưa chắc cần quản khoá (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>).</p>

<h3>Kiểu C — chỉ giống tên</h3>
<table>
<thead><tr><th>Từ bạn nghe</th><th>Ở AWS nghĩa là</th><th>Ở Azure nghĩa là</th><th>Hiểu sai thì</th></tr></thead>
<tbody>
<tr><td><strong>Resource group</strong></td><td>Bộ sưu tập tài nguyên theo câu truy vấn (tag hoặc stack); xoá nhóm không đụng tài nguyên</td><td>Thùng chứa bắt buộc: tài nguyên nằm trong đúng một nhóm; xoá nhóm là xoá hết bên trong</td><td>Mất cả môi trường</td></tr>
<tr><td><strong>Role</strong></td><td>IAM role: một danh tính để "nhận vai"</td><td>Role definition: một danh sách quyền (gần với <em>policy</em> của IAM hơn)</td><td>Đi tìm "role để máy nhận" ở sai chỗ</td></tr>
<tr><td><strong>Policy</strong></td><td>IAM policy: cấp hoặc cấm quyền</td><td>Azure Policy: luật về <em>cấu hình</em> tài nguyên, bất kể ai tạo</td><td>Viết policy mà chẳng ai được thêm quyền</td></tr>
<tr><td><strong>… security group</strong></td><td>Chỉ có luật cho phép</td><td>NSG: có cho phép và cấm, xét theo số ưu tiên, có sẵn luật mặc định</td><td>Mở rộng hơn bạn tưởng (demo 3)</td></tr>
<tr><td><strong>… Gateway</strong></td><td>API Gateway: cửa trước cho API</td><td>Application Gateway: bộ cân bằng tải tầng 7, gần ALB; API Gateway ghép với API Management</td><td>Tạo nhầm dịch vụ và trả tiền cho nó</td></tr>
<tr><td><strong>Availability …</strong></td><td>Availability Zone: khu trung tâm dữ liệu tách biệt</td><td>Có cả availability zone <em>và</em> availability set (cách cũ hơn, trải máy ảo qua các nhóm lỗi)</td><td>Tưởng đã trải qua nhiều zone mà chưa</td></tr>
</tbody>
</table>
<p><strong>Liên tưởng:</strong> ở nhà bạn, "ngăn kéo" là đồ vật thật; trong ứng dụng ảnh, "album" chỉ là một bộ lọc. Xoá album không mất ảnh, đổ ngăn kéo thì mất đồ. AWS Resource Groups giống album, resource group của Azure giống ngăn kéo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "dọn cái group cho gọn".</strong> Người quen AWS Resource Groups nghĩ group chỉ là nhãn nhóm. Ở Azure, <code>az group delete</code> xoá <em>mọi tài nguyên</em> trong nhóm, kể cả cơ sở dữ liệu của người khác nằm ké. Tránh: trước khi xoá luôn chạy <code>az resource list --resource-group &lt;tên&gt; --output table</code>, kiểm tên subscription đang đứng, và không dùng <code>--yes</code> khi gõ tay.</p></div>

<h3>Chạy thử 1 — để Azure CLI tự giới thiệu bản đồ</h3>
<p><strong>Azure CLI</strong> (công cụ dòng lệnh, tên lệnh <code>az</code>) chia lệnh theo nhóm. Mỗi nhóm có một câu tự mô tả. Chương trình dưới chạy thật trên máy soạn (macOS arm64), với thư mục cấu hình rỗng và không nạp extension (phần mở rộng), nên không đăng nhập, không tạo gì:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

// 1) the first sentence of each command group = Azure's own one-line description
console.log('$ az &lt;group&gt; --help   (CLI ' + JSON.parse(az('version'))['azure-cli'] + ')');
for (const g of ['vm', 'webapp', 'acr', 'aks', 'storage', 'role', 'ad', 'identity', 'network', 'monitor']) {
  const lines = az(g, '--help').split('&#92;n');
  const i = lines.findIndex((l) =&gt; l.trim().startsWith('az ' + g + ' :'));
  let text = lines[i].trim();
  for (let j = i + 1; lines[j].startsWith('    '); j++) text += ' ' + lines[j].trim();
  console.log(text);
}

// 2) defaults you only see if you read the help before typing
const help = az('storage', 'account', 'create', '--help').split('&#92;n');
const block = (start) =&gt; {
  const i = help.findIndex((l) =&gt; l.startsWith(start));
  const out = [help[i]];
  for (let j = i + 1; help[j].startsWith('      '); j++) out.push(help[j]);
  return out.join('&#92;n');
};
console.log('&#92;n$ az storage account create --help');
console.log(block('    az storage account create :'));
console.log(block('    --allow-blob-public-access '));
console.log(block('    --min-tls-version '));</code></pre>
<div class="out">$ az &lt;group&gt; --help   (CLI 2.93.0)
az vm : Manage Linux or Windows virtual machines.
az webapp : Manage web apps.
az acr : Manage private registries with Azure Container Registries.
az aks : Azure Kubernetes Service.
az storage : Manage Azure Cloud Storage resources.
az role : Manage Azure role-based access control (Azure RBAC).
az ad : Manage Microsoft Entra ID (formerly known as Azure Active Directory, Azure AD, AAD) entities needed for Azure role-based access control (Azure RBAC) through Microsoft Graph API.
az identity : Manage Managed Identity.
az network : Manage Azure Network resources.
az monitor : Manage the Azure Monitor Service.

$ az storage account create --help
    az storage account create : Create a storage account.
        The SKU of the storage account defaults to 'Standard_RAGRS'.
    --allow-blob-public-access                                          : Allow or disallow public
                                                                          access to all blobs or
                                                                          containers in the storage
                                                                          account. If not specified,
                                                                          the default value is false
                                                                          for new accounts to follow
                                                                          best security practices.
                                                                          When true, containers in
                                                                          the account may be
                                                                          configured for public
                                                                          access. Note that setting
                                                                          this property to true does
                                                                          not enable anonymous
                                                                          access to any data in the
                                                                          account. The additional
                                                                          step of configuring the
                                                                          public access setting for
                                                                          a container is required to
                                                                          enable anonymous access.
                                                                          Allowed values: false,
                                                                          true.
    --min-tls-version                                                   : The minimum TLS version to
                                                                          be permitted on requests
                                                                          to storage. TLS1_3 is not
                                                                          yet supported. Microsoft
                                                                          recommends setting
                                                                          MinimumTlsVersion to
                                                                          TLS1_2.  Allowed values:
                                                                          TLS1_0, TLS1_1, TLS1_2,
                                                                          TLS1_3.</div>
<p>Ba điều đọc ra được:</p>
<ul>
<li>Bản đồ hiện ngay trên dòng lệnh: <code>aws ec2</code> → <code>az vm</code>, <code>aws ecr</code> → <code>az acr</code>, <code>aws eks</code> → <code>az aks</code>. Còn <code>aws iam</code> tách thành <code>az ad</code> (danh tính), <code>az role</code> (quyền) và <code>az identity</code> (managed identity).</li>
<li><code>az storage account create</code> không ghi <code>--sku</code> thì nhận <code>Standard_RAGRS</code> — mức dự phòng có bản sao sang vùng khác và cho đọc bản sao đó. Với bài lab bạn không cần; hãy ghi rõ <code>Standard_LRS</code> (sao chép trong một nơi). Giá xem ở trang chính thức.</li>
<li>Cờ truy cập công khai: bản trợ giúp này ghi mặc định <code>false</code> cho tài khoản mới, và bật <code>true</code> cũng chưa làm dữ liệu công khai cho tới khi container được cấu hình công khai.</li>
</ul>
<div class="callout warn"><p><strong>Trợ giúp trên máy bạn có thể khác.</strong> Khi máy soạn nạp thêm một extension (<code>storage-preview</code>), CLI cảnh báo hành vi lệnh đã bị đổi và đoạn trợ giúp hiện câu khác về mặc định. Vì vậy: đừng dựa vào mặc định cho thứ liên quan bảo mật, hãy <strong>ghi rõ</strong> trong lệnh.</p></div>

<h3>Chạy thử 2 — tên bucket cũ không chắc làm được tên storage account</h3>
<p>Đội của bạn muốn "chuyển bucket <code>labflow-uploads</code> sang Azure, giữ nguyên tên". Chương trình kiểm một phần luật đặt tên của hai bên. Lưu thành <code>02-names.mjs</code> rồi chạy <code>node 02-names.mjs</code>:</p>
<pre><code class="language-javascript">// Naming rules only (a subset): S3 general purpose bucket vs Azure storage account
const s3 = (n) =&gt;
  n.length &lt; 3 || n.length &gt; 63 ? 'length must be 3-63'
  : !/^[a-z0-9.-]+$/.test(n) ? 'only a-z, 0-9, dot, hyphen'
  : !/^[a-z0-9].*[a-z0-9]$/.test(n) ? 'must start and end with a letter or digit'
  : n.includes('..') ? 'no two dots in a row'
  : 'ok';
const storageAccount = (n) =&gt;
  n.length &lt; 3 || n.length &gt; 24 ? 'length must be 3-24'
  : !/^[a-z0-9]+$/.test(n) ? 'only a-z and 0-9'
  : 'ok';

console.log('MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo trang đặt tên bucket S3 và storage-account-overview');
for (const name of ['labflow-uploads', 'labflow.reports.2026', 'stlabflowdev01', 'labflowdevicephotosarchive', 'LabFlow']) {
  console.log(name);
  console.log('  S3 bucket       : ' + s3(name));
  console.log('  storage account : ' + storageAccount(name));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo trang đặt tên bucket S3 và storage-account-overview
labflow-uploads
  S3 bucket       : ok
  storage account : only a-z and 0-9
labflow.reports.2026
  S3 bucket       : ok
  storage account : only a-z and 0-9
stlabflowdev01
  S3 bucket       : ok
  storage account : ok
labflowdevicephotosarchive
  S3 bucket       : ok
  storage account : length must be 3-24
LabFlow
  S3 bucket       : only a-z, 0-9, dot, hyphen
  storage account : only a-z and 0-9</div>
<p>Storage account chỉ nhận chữ thường và số, dài 3–24 ký tự: không gạch nối, không dấu chấm. Container bên trong thì đặt tên <code>uploads</code> được, nên thông tin "đây là gì" thường chia ra hai nơi: tên account nói dự án và môi trường (<code>stlabflowdev01</code>), tên container nói loại dữ liệu. Mô phỏng chỉ kiểm vài luật; nó <strong>bỏ qua</strong> các tiền tố, hậu tố bị cấm của S3 và việc tên đã có người dùng hay chưa.</p>

<h3>Chạy thử 3 — "security group" và "network security group" trả lời khác nhau</h3>
<p>Tình huống: máy cơ sở dữ liệu của LabFlow. Bạn chỉ viết đúng một luật cho mỗi bên (cho HTTPS 443 từ internet) và không viết gì về cổng PostgreSQL 5432. So một security group <em>tự tạo</em> của AWS với một NSG của Azure. Lưu hai tệp cùng thư mục:</p>
<pre><code class="language-json">{
  "awsSecurityGroup": [
    { "name": "app-https", "port": 443, "from": "Internet" }
  ],
  "azureNsgCustom": [
    { "name": "allow-https", "priority": 200, "access": "Allow", "port": 443, "from": "Internet" }
  ],
  "azureNsgDefaultInbound": [
    { "name": "AllowVNetInBound", "priority": 65000, "access": "Allow", "port": "*", "from": "VirtualNetwork" },
    { "name": "AllowAzureLoadBalancerInBound", "priority": 65001, "access": "Allow", "port": "*", "from": "AzureLoadBalancer" },
    { "name": "DenyAllInbound", "priority": 65500, "access": "Deny", "port": "*", "from": "*" }
  ]
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const hit = (rule, port, from) =&gt;
  (rule.port === '*' || rule.port === port) &amp;&amp; (rule.from === '*' || rule.from === from);

// AWS security group: allow rules only; no matching rule means denied
const sg = (port, from) =&gt; {
  const m = r.awsSecurityGroup.find((x) =&gt; hit(x, port, from));
  return m ? 'ALLOW (' + m.name + ')' : 'DENY  (no rule)';
};
// Azure NSG: lowest priority number first, first match wins, default rules included
const nsg = (port, from, extra = []) =&gt; {
  const all = [...r.azureNsgCustom, ...extra, ...r.azureNsgDefaultInbound].sort((a, b) =&gt; a.priority - b.priority);
  const m = all.find((x) =&gt; hit(x, port, from));
  return m.access.toUpperCase().padEnd(5) + ' (' + m.name + ' ' + m.priority + ')';
};

console.log('MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-groups-overview');
console.log('Inbound to the database VM. The only custom rule on each side: HTTPS 443 from Internet.&#92;n');
for (const [port, from] of [[443, 'Internet'], [5432, 'Internet'], [5432, 'VirtualNetwork']]) {
  console.log('port ' + port + ' from ' + from);
  console.log('  AWS security group : ' + sg(port, from));
  console.log('  Azure NSG          : ' + nsg(port, from));
}
console.log('&#92;nAdd to the NSG: deny-db-from-vnet, priority 300, Deny, 5432, VirtualNetwork');
const deny = { name: 'deny-db-from-vnet', priority: 300, access: 'Deny', port: 5432, from: 'VirtualNetwork' };
console.log('  Azure NSG          : ' + nsg(5432, 'VirtualNetwork', [deny]));</code></pre>
<div class="out">MÔ PHỎNG (không phải AWS/Azure thật) — quy tắc theo learn.microsoft.com/azure/virtual-network/network-security-groups-overview
Inbound to the database VM. The only custom rule on each side: HTTPS 443 from Internet.

port 443 from Internet
  AWS security group : ALLOW (app-https)
  Azure NSG          : ALLOW (allow-https 200)
port 5432 from Internet
  AWS security group : DENY  (no rule)
  Azure NSG          : DENY  (DenyAllInbound 65500)
port 5432 from VirtualNetwork
  AWS security group : DENY  (no rule)
  Azure NSG          : ALLOW (AllowVNetInBound 65000)

Add to the NSG: deny-db-from-vnet, priority 300, Deny, 5432, VirtualNetwork
  Azure NSG          : DENY  (deny-db-from-vnet 300)</div>
<p>Dòng đáng dừng lại là cổng 5432 từ <code>VirtualNetwork</code> (nhãn đại diện cho dải địa chỉ của mạng ảo và các mạng nối với nó). AWS: không có luật thì không vào được. Azure: NSG có sẵn luật <code>AllowVNetInBound</code>, nên <strong>máy khác trong cùng mạng gọi thẳng tới cơ sở dữ liệu được</strong>. Muốn chặn, bạn phải viết luật cấm với số ưu tiên nhỏ hơn 65000 (số càng nhỏ càng được xét trước). Luật của bạn nhận số từ 100 tới 4096.</p>
<p><strong>Điều kiện mà demo ngầm giả định: NSG đã được gắn.</strong> Ở Azure, NSG là <em>tuỳ chọn</em>. Luật mặc định chỉ có khi NSG tồn tại và được gắn vào subnet hoặc NIC (network interface card — card mạng của máy); hãy kiểm máy dữ liệu đã gắn NSG chưa (IP công khai Standard mặc định đóng chiều vào, nhưng trong VNet vẫn thông). Subnet và card mạng đều không gắn NSG nào thì không có NSG nào lọc cả, kể cả luật <code>DenyAllInbound</code>. Còn một máy EC2 luôn có ít nhất một security group.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có NSG gắn ở subnet hoặc NIC</div><div class="lz-nsub">Luật của bạn và luật mặc định được xét. Từ internet vào 5432: bị <code>DenyAllInbound</code> chặn. Từ trong VNet: được <code>AllowVNetInBound</code> cho qua.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Không gắn NSG ở cả hai, máy có IP công khai Standard</div><div class="lz-nsub">Từ internet vào: đóng, do tính chất của IP Standard. Từ máy khác trong VNet: thông, không có NSG nào chặn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không gắn NSG, máy chỉ có IP riêng</div><div class="lz-nsub">Từ trong VNet: mọi cổng mà máy đang lắng nghe đều tới được, trừ khi tường lửa trong hệ điều hành chặn.</div></div></div>
</div>
<p>Đọc tài liệu cần để ý: trang "How network security groups filter network traffic" có câu "All network traffic is blocked…" cho máy không gắn NSG, ngay cạnh ý về IP công khai Standard. Đừng suy ra rằng bỏ NSG là an toàn trong mạng ảo.</p>
<p>Mô phỏng giữ: luật mặc định chiều vào, thứ tự ưu tiên, khớp đầu tiên thì dừng; phía AWS chỉ có cho phép. Nó <strong>bỏ qua</strong> network ACL, việc NSG gắn đồng thời ở subnet và card mạng, chiều ra và địa chỉ IP thật. Phần đó ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-1-vnet">bài 3.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi không mở cổng nên không ai vào được".</strong> Đúng với security group tự tạo của AWS, chưa đủ với NSG: bên trong mạng ảo, luật mặc định đang mở, và nếu chưa gắn NSG nào thì chẳng có luật nào để chặn. Tránh: kiểm NSG đã gắn vào subnet hoặc NIC chưa; với máy chứa dữ liệu, viết luật <em>cho đúng nguồn cần dùng</em> (số ưu tiên nhỏ) rồi một luật cấm phần còn lại của mạng ảo (số lớn hơn), và kiểm lại bằng cách thử kết nối từ một máy không được phép.</p></div>

<h3>Ba thứ bảng không nói to, mà bạn sẽ vấp</h3>
<p><strong>1. Resource provider phải được đăng ký.</strong> <strong>Resource provider</strong> (nhà cung cấp tài nguyên) là phần API phục vụ một dịch vụ, tên dạng <code>Microsoft.Storage</code>, <code>Microsoft.Web</code>. Subscription cần <em>đăng ký</em> provider trước khi dùng, giống đăng ký gói kênh rồi mới xem được. Tạo tài nguyên qua portal (trang web quản lý) hoặc bằng template (tệp mẫu mô tả hạ tầng) thì Azure tự đăng ký các provider có trong đó, nhưng có trường hợp bạn phải tự làm. Quyền đăng ký nằm trong role Contributor và Owner, và đây là việc của cả subscription: intern chỉ có quyền trên một resource group nên nhờ người quản trị.</p>
<p><strong>2. Subnet không buộc vào một zone.</strong> Ở AWS mỗi subnet nằm trong đúng một availability zone. Ở Azure, mạng ảo và subnet trải qua mọi zone của region (vùng địa lý), nên đừng chép nguyên sơ đồ "ba subnet cho ba zone" mà không hỏi vì sao.</p>
<p><strong>3. Tag không tự chảy xuống.</strong> <strong>Tag</strong> (nhãn khoá=giá trị) gắn trên resource group không được tài nguyên bên trong thừa hưởng. Quyền thì thừa hưởng, nhãn thì không.</p>

<h3>Chạy thử 4 — tự tay thấy "bucket" có hai tầng (trên tài khoản của bạn)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: đã <code>az login</code>, đã có <strong>ngân sách và cảnh báo chi phí</strong>. Storage account có thể tốn tiền theo dung lượng và số thao tác; làm xong thì dọn ngay.</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Mình đang đứng ở subscription nào?</span>
az account show --output table

<span class="tok-comment"># 1. Provider cho lưu trữ đã đăng ký chưa?</span>
az provider show --namespace Microsoft.Storage --query registrationState --output tsv
<span class="tok-comment"># chỉ chạy khi kết quả là NotRegistered</span>
az provider register --namespace Microsoft.Storage --wait

<span class="tok-comment"># 2. Thùng riêng cho bài này, để xoá một lệnh</span>
az group create --name rg-labflow-map --location southeastasia --tags owner=cuong environment=dev

<span class="tok-comment"># 3. Tầng 1: storage account (tên phải duy nhất trên toàn Azure)</span>
ACC="stlabflow$RANDOM$RANDOM"
az storage account check-name --name "$ACC"
az storage account create --name "$ACC" --resource-group rg-labflow-map --location southeastasia --sku Standard_LRS --kind StorageV2 --allow-blob-public-access false --min-tls-version TLS1_2

<span class="tok-comment"># 4. Tầng 2: container, tạo qua lớp quản lý tài nguyên</span>
az storage container-rm create --storage-account "$ACC" --resource-group rg-labflow-map --name uploads --public-access off

<span class="tok-comment"># 5. Nhìn lại những gì đang có</span>
az resource list --resource-group rg-labflow-map --output table
az storage container-rm list --storage-account "$ACC" --resource-group rg-labflow-map --output table

<span class="tok-comment"># 6. DỌN — xem kỹ tên rồi mới đồng ý</span>
az group delete --name rg-labflow-map
az group exists --name rg-labflow-map</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> bước 1 in trạng thái đăng ký; <code>check-name</code> báo tên dùng được (nếu không, đặt lại <code>ACC</code>); bước 5 có một dòng cho storage account, còn container <code>uploads</code> hiện ở lệnh liệt kê riêng của nó; <code>group delete</code> hỏi xác nhận. <strong>Đạt khi:</strong> bạn chỉ ra được đâu là tầng 1, đâu là tầng 2, và lệnh cuối trả <code>false</code>.</p></div>

<h3>Nếu… thì sao — góc kẻ xấu của "tưởng giống nhau" (tình huống giả định)</h3>
<p>Một đội chuyển ứng dụng từ AWS sang Azure trong một tuần, mang theo thói quen cũ. Họ không viết luật NSG cho máy cơ sở dữ liệu vì "không mở thì đóng". Sau đó một máy web trong cùng mạng ảo bị chiếm qua một lỗ hổng. Kẻ tấn công không cần internet tới cổng 5432: hắn đi <em>ngang</em> (lateral movement — từ máy đã chiếm sang máy bên cạnh), và đường đó đang mở theo mặc định. Mật khẩu cơ sở dữ liệu yếu hoặc nằm trong <code>.env</code> trên máy web thì dữ liệu mất.</p>
<p><strong>Phòng:</strong> chặn theo nguồn ngay cả bên trong mạng; không để một mật khẩu dùng chung; cơ sở dữ liệu không có IP công khai; sau khi chuyển hệ, <em>thử</em> kết nối từ chỗ không được phép thay vì tin sơ đồ. Một điểm nữa: tên storage account là một phần của địa chỉ <code>https://&lt;tên&gt;.blob.core.windows.net</code>, nên người ngoài đoán tên được. Đoán được tên chưa đọc được dữ liệu, nhưng đừng coi "tên khó đoán" là lớp bảo vệ. Về phân tách mạng, đọc thêm <a href="/courses/web-security">khoá Web Security</a>.</p>

<h3>cuongthai.com trên bản đồ — và khi nào một VPS vẫn đủ</h3>
<table>
<thead><tr><th>Đang chạy</th><th>Nếu dựng trên Azure, ứng viên gần nhất</th><th>Chỗ không đổi thẳng được</th></tr></thead>
<tbody>
<tr><td>Cloudflare (DNS + proxy)</td><td>Giữ nguyên, hoặc Azure DNS + Front Door</td><td>Không bắt buộc đổi: Cloudflare đứng trước máy ở Azure vẫn được</td></tr>
<tr><td>nginx + Docker Compose trên một VPS</td><td>Virtual Machine (bê nguyên) · App Service · Container Apps · AKS</td><td>Bốn đường với bốn mức tự quản khác nhau</td></tr>
<tr><td>PostgreSQL, Redis trong container</td><td>Azure Database for PostgreSQL · Azure Managed Redis</td><td>Phải lên kế hoạch di chuyển dữ liệu</td></tr>
<tr><td>Ảnh/video trên Cloudflare R2</td><td>Blob Storage</td><td>R2 nói giao thức S3. Hai trang Microsoft đã đọc liệt kê cách truy cập Blob bằng REST API, công cụ và thư viện của Azure Storage, không nhắc S3: <strong>đừng giả định</strong> mã dùng <code>@aws-sdk/client-s3</code> chạy được</td></tr>
<tr><td>Bí mật trong <code>.env</code></td><td>Key Vault + managed identity</td><td>Mã phải đổi cách lấy bí mật hoặc cấu hình để nền tảng bơm vào</td></tr>
<tr><td><code>deploy-nha.sh</code></td><td>Azure Pipelines (hoặc GitHub Actions)</td><td>Thứ tự bước và cửa kiểm smoke-test (kiểm nhanh sau deploy) vẫn phải giữ</td></tr>
</tbody>
</table>
<p>R2 không tính phí băng thông ra (dữ liệu tải từ kho ra ngoài); chuyển sang Blob thì phải đọc bảng giá, trong đó có phí truyền dữ liệu. Với một người, một VPS, lưu lượng vừa phải: <strong>Compose + script vẫn đủ</strong>. Bản đồ này đáng dùng khi khách hàng của dự án chạy Azure, khi cần nhiều môi trường có phân quyền rõ, hoặc khi bạn không còn muốn tự lo vá máy và sao lưu.</p>

<h3>Sự cố thật 10/10/2026 — khoá thật trên máy cá nhân</h3>
<div class="note-ct"><p><strong>cuongthai.com, ngày 10/10/2026:</strong> chạy test/dev ở máy cá nhân bằng khoá R2 thật, rác test nằm trên bucket production, phải dọn tay 98 tệp. Cách sửa đã làm: "hộp cát" (chỗ chạy thử tách khỏi dữ liệu thật) khi không phải production; khi chạy test thì bắt buộc và tự bật.</p></div>
<p>Sang Azure, đổi R2 thành Blob Storage không tự chữa được lỗi này: máy dev cầm khoá hoặc quyền của production thì vẫn ghi vào production. Cách phòng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">Chỗ chứa riêng</span><span class="lz-d">Dev và prod dùng storage account và resource group riêng, ví dụ <code>stlabflowdev01</code> trong nhóm dev.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Quyền riêng</span><span class="lz-d">Danh tính dùng để dev chỉ được gán quyền trên tài nguyên dev. Không chép khoá account của prod về máy cá nhân.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 3</span><span class="lz-t">Mặc định vào hộp cát</span><span class="lz-d">Test không cần ai nhớ bật: thiếu cấu hình thì ghi vào hộp cát, không bao giờ rơi về prod.</span></div>
</div>

<h3>Gặp một dịch vụ lạ thì tra thế nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nói ra việc cần làm</span><span class="lz-d">"Cần hàng đợi để gửi email sau", không phải "cần SQS".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở trang đối chiếu theo nhóm</span><span class="lz-d">Lấy một hoặc vài tên ứng viên bên Azure.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc trang tổng quan của dịch vụ</span><span class="lz-d">Tìm phạm vi (region hay toàn cầu), đơn vị tính tiền, giới hạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hỏi bốn câu về mặc định</span><span class="lz-d">Mở ra internet không? Ai đọc được? Dự phòng mức nào? Xoá rồi lấy lại được không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thử trong resource group riêng</span><span class="lz-d">Tạo, quan sát, xoá. Ghi lại một dòng "khác ở đâu".</span></div>
</div>
<p>Muốn nhìn bản đồ ba đám mây (AWS, Azure, Google Cloud) ở mức kiến trúc, bạn sẽ học kỹ ở <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-11-1-bang-doi-chieu">Cloud Architecture 11.1</a> (bài đó đang soạn). Terraform trên AWS bạn đã gặp ở <a href="/courses/cloud-aws">Cloud AWS chương 11</a>: cách làm giữ nguyên, nhưng tên tài nguyên đổi hết khi sang provider <code>azurerm</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu, bạn đọc trước khi sửa.</strong> Intern thường được cấp Reader (chỉ đọc) hoặc Contributor (tạo, sửa, xoá tài nguyên) trên một resource group trong tenant của khách. Việc đầu tiên: liệt kê tài nguyên và tự điền cột "AWS tương ứng".</li>
<li><strong>Đội chuyển đổi hệ thống lập bảng ánh xạ riêng</strong>, mỗi dòng có: thành phần, dịch vụ đích, kiểu tương ứng, khác biệt, cách kiểm, người chịu trách nhiệm. Chính là tệp bạn sẽ làm ở mục Thực hành.</li>
<li><strong>Tag</strong> chủ sở hữu, môi trường, trung tâm chi phí trên từng tài nguyên, vì tag không tự thừa hưởng.</li>
<li><strong>Quyền gán cho group</strong>, không gán cho từng người; ứng dụng và pipeline dùng managed identity hoặc workload identity federation (liên kết danh tính, không lưu mật khẩu) thay cho khoá.</li>
<li><strong>Mặc định được ghi thành mã</strong> (Bicep hoặc Terraform) và có Azure Policy chặn cấu hình sai, để không ai phải nhớ.</li>
<li><strong>Ngân sách và cảnh báo theo subscription</strong> trước khi tạo tài nguyên.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Bạn biết AWS. S3 bên Azure là gì?"</strong><br>Trả lời mẫu: Blob Storage. Khác ở cấu trúc: tạo storage account trước, trong đó có container, trong container là blob. Tên storage account duy nhất toàn Azure, chỉ chữ thường và số.<br><em>Hỏi tiếp — vì sao cần biết chuyện hai tầng?</em> Vì một số cài đặt như mức dự phòng, mạng nằm ở account, nên chung account là chung số phận.<br><em>Lỗi hay gặp:</em> đáp "Blob giống hệt S3" hoặc hứa mã S3 SDK chạy nguyên.</p>
<p><strong>Câu 2 (intern/fresher): "Resource group là gì?"</strong><br>Trả lời mẫu: thùng chứa logic mà tài nguyên Azure phải nằm trong; mỗi tài nguyên ở đúng một nhóm; gán quyền được ở mức nhóm; xoá nhóm là xoá tài nguyên bên trong.<br><em>Hỏi tiếp — vì sao không gom cả công ty vào một nhóm?</em> Vì vòng đời, quyền và bán kính thiệt hại (phạm vi bị ảnh hưởng khi có sự cố) sẽ dính vào nhau.<br><em>Lỗi hay gặp:</em> ví với AWS Resource Groups rồi bảo xoá nhóm không mất gì.</p>
<p><strong>Câu 3 (1–2 năm): "EC2 dùng IAM role để đọc S3. Bên Azure làm thế nào?"</strong><br>Trả lời mẫu: bật managed identity cho máy, rồi gán cho danh tính đó một role về dữ liệu blob (ví dụ Storage Blob Data Reader) ở phạm vi hẹp. Ứng dụng xin token, không giữ khoá.<br><em>Hỏi tiếp — Gán Contributor trên storage account thì danh tính đó đã đọc được blob bằng Entra ID chưa? Vì sao?</em> Chưa. Contributor không có quyền dữ liệu (<code>DataActions</code> — các thao tác trên nội dung, như đọc blob); nó chỉ quản lý tài nguyên. Muốn đọc bằng Entra ID thì gán thêm role dữ liệu như Storage Blob Data Reader. Nhưng Contributor vẫn lấy được khoá account, và khi account còn cho dùng khoá thì có khoá là đọc được dữ liệu, nên role này không vô hại.<br><em>Lỗi hay gặp:</em> "gán Azure role cho máy" mà không nói tới danh tính.</p>
<p><strong>Câu 4 (3+ năm): "Chuyển một hệ AWS sang Azure, rủi ro lớn nhất bạn kiểm là gì?"</strong><br>Trả lời mẫu: những chỗ trông giống nhưng mặc định khác (luật mạng trong mạng ảo, mức dự phòng, truy cập công khai), mô hình quyền, mã gắn chặt SDK của một nhà cung cấp, và dữ liệu. Làm bảng ánh xạ, kiểm bằng test phủ định (thử điều <em>không được phép</em>), có đường quay lui.<br><em>Hỏi tiếp — vì sao không dịch Terraform tự động?</em> Vì tài nguyên và mô hình quyền không khớp 1–1; dịch cú pháp không dịch được ý định.<br><em>Lỗi hay gặp:</em> chỉ nói tên dịch vụ tương ứng, không nói cách kiểm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Làm bản đồ LabFlow của bạn và để máy bắt lỗi "tưởng giống nhau". Lưu hai tệp dưới vào cùng một thư mục (cần Node 22 trở lên, không cần tài khoản Azure):</p>
<pre><code class="language-json">[
  { "part": "web + API", "now": "Docker Compose on one VPS", "aws": "Elastic Beanstalk", "azure": "App Service", "kind": "close", "differs": "App Service plan is what you pay for" },
  { "part": "database", "now": "PostgreSQL container", "aws": "RDS for PostgreSQL", "azure": "Azure Database for PostgreSQL", "kind": "close", "differs": "" },
  { "part": "uploads", "now": "Cloudflare R2", "aws": "S3", "azure": "Blob Storage", "kind": "close", "differs": "same thing" },
  { "part": "app identity", "now": "keys in .env", "aws": "IAM role", "azure": "Azure role", "kind": "close", "differs": "same word, same idea" },
  { "part": "grouping", "now": "one folder on the server", "aws": "Resource Groups", "azure": "resource group", "kind": "close", "differs": "same name" }
]</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const file = process.argv[2] ?? 'labflow-map.json';
const rows = JSON.parse(readFileSync(file, 'utf8'));
const kinds = ['close', 'split', 'name-only', 'none'];
// pairs that this lesson says must NOT be treated as "close"
const traps = [
  { aws: 'IAM role', not: /role/i, say: 'an AWS role is an identity; an Azure role is a list of permissions. For an app use a managed identity' },
  { aws: 'Resource Groups', kind: 'name-only', say: 'deleting an Azure resource group deletes what is inside' },
  { aws: 'S3', kind: 'split', say: 'one S3 bucket becomes storage account + container' },
  { aws: 'IAM', kind: 'split', say: 'Entra ID (who) + Azure RBAC (what)' },
];
let bad = 0;
for (const row of rows) {
  const errors = [];
  if (!kinds.includes(row.kind)) errors.push('kind must be one of ' + kinds.join('/'));
  if ((row.differs ?? '').trim().length &lt; 20) errors.push('"differs" is too short: write a concrete difference');
  for (const t of traps.filter((t) =&gt; t.aws === row.aws)) {
    if (t.kind &amp;&amp; row.kind !== t.kind) errors.push('kind should be "' + t.kind + '": ' + t.say);
    if (t.not &amp;&amp; t.not.test(row.azure)) errors.push('false friend: ' + t.say);
  }
  if (errors.length) bad++;
  console.log((errors.length ? 'FAIL ' : 'PASS ') + row.part + ': ' + row.aws + ' -&gt; ' + row.azure);
  for (const e of errors) console.log('     - ' + e);
}
console.log(rows.length - bad + '/' + rows.length + ' rows pass');
process.exitCode = bad ? 1 : 0;</code></pre>
<p>Chạy <code>node check-map.mjs labflow-map.json</code>. Kết quả thật với tệp ban đầu (cố ý sai):</p>
<div class="out">PASS web + API: Elastic Beanstalk -&gt; App Service
FAIL database: RDS for PostgreSQL -&gt; Azure Database for PostgreSQL
     - "differs" is too short: write a concrete difference
FAIL uploads: S3 -&gt; Blob Storage
     - "differs" is too short: write a concrete difference
     - kind should be "split": one S3 bucket becomes storage account + container
FAIL app identity: IAM role -&gt; Azure role
     - false friend: an AWS role is an identity; an Azure role is a list of permissions. For an app use a managed identity
FAIL grouping: Resource Groups -&gt; resource group
     - "differs" is too short: write a concrete difference
     - kind should be "name-only": deleting an Azure resource group deletes what is inside
1/5 rows pass
exit code: 1</div>
<div class="callout ok"><ol>
<li>Chạy lệnh trên, đọc từng dòng FAIL và nói thành lời vì sao sai.</li>
<li>Sửa <code>kind</code> (một trong <code>close</code>, <code>split</code>, <code>name-only</code>, <code>none</code> — ứng với kiểu A, B, C, D), <code>azure</code> và <code>differs</code> cho bốn dòng sai.</li>
<li>Thêm ba dòng: Redis, xem log/metric, gửi email của ứng dụng. Mỗi dòng ghi một khác biệt cụ thể lấy từ bảng trong bài hoặc trang chính thức.</li>
<li>Chạy lại. Đọc to cột <code>differs</code> cho một bạn khác như đang trả lời phỏng vấn.</li>
</ol><p><strong>Đạt khi:</strong> chương trình in <code>8/8 rows pass</code>, mã thoát 0, và dòng gửi email có <code>kind</code> là <code>none</code>.</p></div>
<p>Máy chỉ kiểm vài bẫy (bốn tên AWS trong mảng <code>traps</code>) và độ dài câu giải thích. Nó không biết câu bạn viết đúng hay sai; phần đó bạn đối chiếu với tài liệu. Năm dòng gốc sau khi sửa đạt như sau trên máy soạn:</p>
<div class="out">PASS web + API: Elastic Beanstalk -&gt; App Service
PASS database: RDS for PostgreSQL -&gt; Azure Database for PostgreSQL
PASS uploads: S3 -&gt; Blob Storage
PASS app identity: IAM role -&gt; managed identity
PASS grouping: Resource Groups -&gt; resource group
5/5 rows pass
exit code: 0</div>
<h4>✅ Lời giải đủ 8 dòng (làm xong mới đọc)</h4>
<div class="callout warn"><p>Dừng ở đây nếu bạn chưa tự thử. Dưới đây là một đáp án mẫu; câu <code>differs</code> của bạn không cần giống từng chữ.</p></div>
<p>Năm dòng đầu là năm dòng đã sửa. Ba dòng cuối là ba dòng phải thêm. Lưu thành <code>labflow-map.solution.json</code>:</p>
<pre><code class="language-json">[
  { "part": "web + API", "now": "Docker Compose on one VPS", "aws": "Elastic Beanstalk", "azure": "App Service", "kind": "close", "differs": "you pay for the App Service plan; apps in one plan share its VMs" },
  { "part": "database", "now": "PostgreSQL container", "aws": "RDS for PostgreSQL", "azure": "Azure Database for PostgreSQL", "kind": "close", "differs": "flexible server: network, backup and server settings are set up the Azure way" },
  { "part": "uploads", "now": "Cloudflare R2", "aws": "S3", "azure": "Blob Storage", "kind": "split", "differs": "storage account holds containers; do not assume S3 SDK code will work" },
  { "part": "app identity", "now": "keys in .env", "aws": "IAM role", "azure": "managed identity", "kind": "split", "differs": "identity is on the resource; permissions are separate role assignments" },
  { "part": "grouping", "now": "one folder on the server", "aws": "Resource Groups", "azure": "resource group", "kind": "name-only", "differs": "every resource lives in one group; deleting the group deletes them all" },
  { "part": "cache", "now": "Redis container", "aws": "ElastiCache", "azure": "Azure Managed Redis", "kind": "close", "differs": "still Redis; re-check endpoint, port, TLS, sign-in and clustering settings" },
  { "part": "logs + metrics", "now": "docker logs on the server", "aws": "CloudWatch", "azure": "Azure Monitor", "kind": "split", "differs": "logs go to a Log Analytics workspace; app tracing is Application Insights" },
  { "part": "app email", "now": "outside mail service", "aws": "SES", "azure": "no single equivalent", "kind": "none", "differs": "pick an email service or an outside provider; check limits and sender domain" }
]</code></pre>
<table>
<thead><tr><th>Dòng thêm</th><th><code>azure</code> · <code>kind</code></th><th>Vì sao, nói bằng tiếng Việt</th></tr></thead>
<tbody>
<tr><td>ElastiCache</td><td>Azure Managed Redis · <code>close</code></td><td>Vẫn là Redis; phải tra lại địa chỉ, cổng, TLS, cách đăng nhập và chế độ cụm.</td></tr>
<tr><td>CloudWatch</td><td>Azure Monitor · <code>split</code></td><td>Một họ nhiều phần: log vào Log Analytics workspace (kho log để truy vấn), theo dõi ứng dụng là Application Insights.</td></tr>
<tr><td>SES</td><td>no single equivalent · <code>none</code></td><td>Không có một thứ tương đương duy nhất; phải chọn dịch vụ gửi thư hoặc nhà cung cấp ngoài, rồi kiểm giới hạn gửi và tên miền người gửi.</td></tr>
</tbody>
</table>
<p>Chạy <code>node check-map.mjs labflow-map.solution.json</code>, kết quả thật trên máy soạn:</p>
<div class="out">PASS web + API: Elastic Beanstalk -&gt; App Service
PASS database: RDS for PostgreSQL -&gt; Azure Database for PostgreSQL
PASS uploads: S3 -&gt; Blob Storage
PASS app identity: IAM role -&gt; managed identity
PASS grouping: Resource Groups -&gt; resource group
PASS cache: ElastiCache -&gt; Azure Managed Redis
PASS logs + metrics: CloudWatch -&gt; Azure Monitor
PASS app email: SES -&gt; no single equivalent
8/8 rows pass
exit code: 0</div>
<p>Giữ tệp này lại: nó là đầu vào cho Mốc dự án 1 ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-6-lab">bài lab chương 1</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service mapping (bản đồ đối chiếu dịch vụ)</span><span class="v">Bảng ghép dịch vụ hai nhà cung cấp theo loại việc, không cam kết giống từng tính năng.</span></div>
<div class="kv"><span class="k">Storage account (tài khoản lưu trữ)</span><span class="v">Tầng ngoài chứa blob, files, queues, tables; tên duy nhất toàn Azure.</span></div>
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Thùng chứa tài nguyên; xoá thùng là xoá đồ trong thùng.</span></div>
<div class="kv"><span class="k">Role definition (định nghĩa vai trò)</span><span class="v">Danh sách quyền; chỉ có tác dụng khi được gán cho ai đó ở một phạm vi.</span></div>
<div class="kv"><span class="k">NSG — network security group (nhóm bảo mật mạng)</span><span class="v">Luật cho phép và cấm lưu lượng, xét theo số ưu tiên.</span></div>
<div class="kv"><span class="k">Resource provider (nhà cung cấp tài nguyên)</span><span class="v">Phần API của một dịch vụ Azure; subscription phải đăng ký trước khi dùng.</span></div>
<div class="kv"><span class="k">Default (giá trị mặc định)</span><span class="v">Điều xảy ra khi bạn không nói gì; thứ hay khác nhất giữa hai đám mây.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bảng đối chiếu của Microsoft chỉ đường, và chính nó dặn rằng các cặp không giống nhau từng tính năng.</li>
<li>Xếp mỗi cặp vào bốn kiểu: gần 1–1, chia lại việc, chỉ giống tên, không có cặp rõ.</li>
<li>IAM thành Entra ID cộng Azure RBAC; bucket thành storage account cộng container.</li>
<li>Resource group, role, policy là ba từ quen tai nhưng nghĩa khác.</li>
<li>NSG mặc định cho phép lưu lượng vào từ trong mạng ảo; đừng mang giả định của security group sang.</li>
<li>Ý tưởng thì mang theo, mặc định thì tra lại và ghi rõ trong lệnh.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals — Microsoft Learn</span><span class="lc-sub">Trang gốc của bộ đối chiếu, kèm lời dặn và đường vào các trang theo nhóm.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/compute" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">So sánh dịch vụ tính toán</span><span class="lc-sub">EC2, Lambda, ECS, EKS, Elastic Beanstalk ghép với gì bên Azure.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/networking" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">So sánh mạng</span><span class="lc-sub">VPC và VNet, subnet qua zone, security group và NSG, cân bằng tải.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/storage" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">So sánh lưu trữ</span><span class="lc-sub">S3, EBS, EFS, Glacier và storage account.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">So sánh bảo mật và danh tính</span><span class="lc-sub">IAM, Organizations, STS bên cạnh Entra ID và Azure RBAC.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/resources" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">So sánh cách quản tài nguyên</span><span class="lc-sub">Vì sao resource group hai bên khác nhau.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Network security groups</span><span class="lc-sub">Danh sách luật mặc định và cách xét ưu tiên mà demo 3 mô phỏng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/common/storage-account-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Storage account overview</span><span class="lc-sub">Luật đặt tên và những gì một storage account chứa.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Tenant, management groups, subscriptions, resource groups|||1.2 — Tenant, management group, subscription, resource group",
      slug: "azd-1-2-phan-cap",
      type: "LESSON",
      isFreePreview: true,
      description: "Cây phân cấp Azure so với AWS Organizations: resource group theo vòng đời, đặt tên và tag, region và availability zone, có mô phỏng chạy được và lab xoá một lệnh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · The resource hierarchy</span>
<h2>On Azure, where you put a resource decides who can touch it, who pays for it and when it gets deleted</h2>
<p class="lead">This lesson answers four questions: what tenant, management group, subscription and resource group are and how they differ from AWS; how to split resource groups; how to name and tag; how to choose regions and availability zones. Afterwards you can read a resource path and know where it belongs, and know what a delete command will take with it.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-1-2-phan-cap/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-1-2-phan-cap/</code>. The program text is in Vietnamese.</p></div>

<h3>A message in your first week (hypothetical)</h3>
<p>Your mentor writes: "You are in the client's tenant now. You have Reader on the non-prod (not the live environment) subscription and Contributor on <code>rg-labflow-dev</code>. Please set up a test web app, tag it, and do not touch prod."</p>
<p>That message has five words you must get right before the first command: tenant, subscription, resource group, Reader/Contributor and tag. Misread one and you are either denied without knowing why, or worse: you delete somebody else's things.</p>
<p>First, the words about permissions. <strong>RBAC</strong> (Role-Based Access Control) grants access by assigning a <strong>role</strong> (a set of permissions) to a person or group at a <strong>scope</strong> (a particular place, for example one resource group). Three roles you will meet often (details in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>):</p>
<table>
<thead><tr><th>Role</th><th>View</th><th>Create / change / delete resources</th><th>Grant access to others</th></tr></thead>
<tbody>
<tr><td><strong>Reader</strong></td><td>Yes</td><td>No</td><td>No</td></tr>
<tr><td><strong>Contributor</strong></td><td>Yes</td><td>Yes</td><td>No</td></tr>
<tr><td><strong>Owner</strong></td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
</tbody>
</table>
<p>Applied to the message above: on the non-prod subscription you can only look; inside <code>rg-labflow-dev</code> you can create and delete resources, but you cannot add a teammate.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">AWS 0.3 — region, Availability Zone, edge location</a>: a region is a geographic area, a zone is a separate cluster of datacenters inside it, and spreading an application over zones stops one failure from taking everything down. This lesson does not repeat that; it shows where Azure differs.</p></div>
<p>You glimpsed this tree in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Start here</a> and in the "Account → Subscription" row of the <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">lesson 1.1 map</a>. Now we study each level properly.</p>

<h3>Compared with AWS Organizations and accounts</h3>
<table>
<thead><tr><th>The AWS idea you know</th><th>Azure</th><th>The difference to remember</th></tr></thead>
<tbody>
<tr><td>Management account</td><td>Split in two: identities and the organisation tree are administered at the <strong>tenant</strong>; consolidated billing sits in the <strong>billing account</strong></td><td>No subscription is "the boss". Identities live in the tenant; invoices are managed by the billing account</td></tr>
<tr><td>Organizational unit (OU)</td><td><strong>Management group</strong></td><td>Both permissions (RBAC) and configuration rules (Azure Policy) can be assigned, and both flow down</td></tr>
<tr><td>Account</td><td><strong>Subscription</strong></td><td>The boundary where resources are created, managed and billed; many subscriptions trust one tenant</td></tr>
<tr><td>AWS Resource Groups (query-based)</td><td><strong>Resource group</strong></td><td>Mandatory, a real container; deleting it deletes what is inside</td></tr>
<tr><td>SCP (service control policy, a permission ceiling)</td><td>No identical twin; use Azure RBAC together with Azure Policy</td><td>A role assigned high up <em>grants</em> permission, the opposite of an SCP ceiling</td></tr>
</tbody>
</table>
<p><strong>Who pays?</strong> In AWS the management account receives the consolidated bill for the whole organisation. In Azure that job belongs to the <strong>billing account</strong>, found under <em>Cost Management + Billing</em> in the portal. It is separate from the tenant and the management group tree, and one billing account can pay for many subscriptions.</p>
<p>Microsoft's "Azure for AWS professionals" page matches account with subscription and OU with management group. SCPs and OUs in depth will be covered in <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-2-2-organizations-scp">Cloud Architecture 2.2</a> (still being written).</p>

<h3>Four levels, four everyday pictures</h3>
<p>Picture a large company renting a building.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tenant — the company building</span><span class="lz-v">One identity space in Microsoft Entra ID (formerly Azure Active Directory): users, groups, applications. Entra ID is the HR office that issues badges.</span></div>
<div class="lz-layer"><span class="lz-k">Management group — a division of departments</span><span class="lz-v">Groups several subscriptions so permissions and rules are assigned once. Holds no resources directly.</span></div>
<div class="lz-layer"><span class="lz-k">Subscription — a department's own utility contract</span><span class="lz-v">Costs and many quotas are separated per subscription; the payer is the billing account.</span></div>
<div class="lz-layer"><span class="lz-k">Resource group — a project's box of things</span><span class="lz-v">Holds resources that share a lifecycle. Throw the box away and everything goes.</span></div>
<div class="lz-layer"><span class="lz-k">Resource — each item</span><span class="lz-v">Web app, storage account, virtual machine, database…</span></div>
</div>
<p>A <strong>scope</strong> is "where you stand on the tree". Everything has a path-like address, and reading it tells you its ancestors:</p>
<pre><code class="language-text">/providers/Microsoft.Management/managementGroups/{mgName}
/subscriptions/{subscriptionId}
/subscriptions/{subscriptionId}/resourceGroups/{rgName}
/subscriptions/{subscriptionId}/resourceGroups/{rgName}/providers/{namespace}/{type}/{name}</code></pre>
<p>Braces are placeholders. Note that a subscription path does <em>not</em> contain the management group name. Move a subscription to another management group and resource IDs stay the same, but inherited permissions and rules change.</p>

<h3>Tenant and subscription: a one-way trust</h3>
<p>Each subscription <strong>trusts exactly one tenant</strong> to authenticate people. One tenant can be trusted by many subscriptions, like several utility contracts accepting the same staff badge.</p>
<p><strong>What if a subscription is moved to another tenant?</strong> According to the documentation, people with Azure RBAC role assignments <em>lose access</em>, because assignments from the old tenant do not come along. It is not a rename; it is a house move that needs a plan.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I signed in but I see nothing".</strong> One email address can be invited into several tenants. After <code>az login</code> you may be standing in your own tenant rather than the client's, so the subscription list is empty or unfamiliar. Avoid it: check <code>az account show</code> before any create or delete; to switch, run <code>az login --tenant &lt;tenant-id&gt;</code> and then <code>az account set --subscription &lt;name&gt;</code>.</p></div>

<h3>Management groups: assign once, flow down the whole tree</h3>
<p>Every tenant has a root group whose default name is <strong>Tenant root group</strong>. Rules worth remembering (official page read on 2026-12-08):</p>
<ul>
<li>The root group cannot be moved or deleted. New subscriptions land under it by default.</li>
<li>Each management group and subscription has only <strong>one</strong> parent.</li>
<li>The tree can be six levels deep, not counting the root level or the subscription level. One directory (the tenant) holds up to 10,000 management groups.</li>
<li>Nobody has access to the root group by default; a Global Administrator (the top Entra ID administrator) has to "elevate access" first.</li>
</ul>
<p>The last point exposes two things people often merge: <strong>permission to manage users</strong> (Entra ID roles) and <strong>permission to manage resources</strong> (Azure RBAC) are separate systems. <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">Lesson 2.2</a> studies roles; here just remember the direction of flow: <em>downwards</em>.</p>

<h3>Step-by-step run 1 — let the CLI tell you the rules</h3>
<p>The program below calls real <code>az … --help</code> on the authoring machine with an empty configuration folder: no sign-in, nothing created. Save it as <code>01-az-help.mjs</code>; you need the Azure CLI (<a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>). It is written for macOS/Linux; on Windows, Node cannot launch <code>az</code> this way, so type the <code>$</code> commands from the output directly:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

// print one block of the help text: the line that starts it + its indented continuation lines
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const start of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(start));
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]); j++) console.log(lines[j]);
  }
  console.log('');
}

console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
show('group create', '    --location', '    --tags');
show('group delete', '    --name', '    --no-wait', '    --yes');
show('tag update', '    --operation', '    --resource-id');
show('account management-group create', '    --parent');
show('resource move', '    --destination-group', '    --ids', '    --destination-subscription-id');</code></pre>
<div class="out">azure-cli 2.93.0

$ az group create --help
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
                                               You can configure the default location using &#96;az
                                               configure --defaults location=&lt;location&gt;&#96;.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
                                               Use '' to clear existing tags.

$ az group delete --help
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.

$ az tag update --help
    --operation   [Required] : The update operation. Options are Merge, Replace and Delete.  Allowed
                               values: Delete, Merge, Replace.
    --resource-id [Required] : The resource identifier for the entity being tagged. A resource, a
                               resource group or a subscription may be tagged.

$ az account management-group create --help
    --parent -p            : Sets the parent of the management group. Can be the fully qualified id
                             or the name of the management group. If null, the root tenant group is
                             set as the parent.

$ az resource move --help
    --destination-group [Required] : The destination resource group name.
    --ids               [Required] : The space-separated resource ids to be moved.
    --destination-subscription-id  : The destination subscription identifier.</div>
<p>Four things to read from it. <code>group create</code> requires <code>--location</code>. <code>group delete</code> has <code>--yes</code> to skip the confirmation (do not use it when typing by hand). <code>tag update</code> has Merge, Replace and Delete. And without <code>--parent</code>, <code>management-group create</code> puts the new group directly under the root.</p>

<h3>Step-by-step run 2 — build the LabFlow tree and watch permissions flow (simulation)</h3>
<p>No Azure account needed. Save this imaginary LabFlow tree as <code>hierarchy.json</code>:</p>
<pre><code class="language-json">{
  "tenant": "fptu-lab",
  "nodes": [
    { "id": "mg-root", "type": "managementGroup", "parent": null },
    { "id": "mg-labflow", "type": "managementGroup", "parent": "mg-root" },
    { "id": "sub-labflow-nonprod", "type": "subscription", "parent": "mg-labflow" },
    { "id": "sub-labflow-prod", "type": "subscription", "parent": "mg-labflow" },
    { "id": "rg-labflow-dev", "type": "resourceGroup", "parent": "sub-labflow-nonprod" },
    { "id": "rg-labflow-prod", "type": "resourceGroup", "parent": "sub-labflow-prod" },
    { "id": "app-labflow-dev", "type": "resource", "parent": "rg-labflow-dev",
      "region": "southeastasia", "tags": {} },
    { "id": "stlabflowdev01", "type": "resource", "parent": "rg-labflow-dev",
      "region": "eastasia", "tags": { "owner": "minh" } },
    { "id": "pgsql-labflow-prod", "type": "resource", "parent": "rg-labflow-prod",
      "region": "southeastasia", "tags": { "environment": "prod" } }
  ],
  "groupTags": {
    "rg-labflow-dev": { "owner": "cuong", "environment": "dev" },
    "rg-labflow-prod": { "owner": "an", "environment": "prod", "costCenter": "lab-01" }
  },
  "assignments": [
    { "who": "grp-platform", "role": "Contributor", "scope": "mg-labflow" },
    { "who": "grp-interns", "role": "Reader", "scope": "sub-labflow-nonprod" },
    { "who": "grp-interns", "role": "Contributor", "scope": "rg-labflow-dev" }
  ]
}</code></pre>
<p>Save the drawing program as <code>02-tree.mjs</code> and run <code>node 02-tree.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./hierarchy.json', import.meta.url), 'utf8'));
const byId = new Map(db.nodes.map((n) =&gt; [n.id, n]));
const children = (id) =&gt; db.nodes.filter((n) =&gt; n.parent === id);
// path from a node up to the root
const chain = (id) =&gt; (id ? [id, ...chain(byId.get(id).parent)] : []);

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/scope-overview');
function draw(id, depth) {
  const n = byId.get(id);
  const here = db.assignments.filter((a) =&gt; a.scope === id).map((a) =&gt; &#96;&#36;{a.who}=&#36;{a.role}&#96;);
  console.log(&#96;&#36;{'  '.repeat(depth)}&#36;{id} [&#36;{n.type}]&#36;{here.length ? '  &lt;- ' + here.join(', ') : ''}&#96;);
  for (const c of children(id)) draw(c.id, depth + 1);
}
draw('mg-root', 0);

for (const target of ['app-labflow-dev', 'pgsql-labflow-prod']) {
  console.log(&#96;&#92;neffective roles on &#36;{target}:&#96;);
  for (const a of db.assignments.filter((x) =&gt; chain(target).includes(x.scope)))
    console.log(&#96;  &#36;{a.who.padEnd(13)} &#36;{a.role.padEnd(12)} inherited from &#36;{a.scope}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/scope-overview
mg-root [managementGroup]
  mg-labflow [managementGroup]  &lt;- grp-platform=Contributor
    sub-labflow-nonprod [subscription]  &lt;- grp-interns=Reader
      rg-labflow-dev [resourceGroup]  &lt;- grp-interns=Contributor
        app-labflow-dev [resource]
        stlabflowdev01 [resource]
    sub-labflow-prod [subscription]
      rg-labflow-prod [resourceGroup]
        pgsql-labflow-prod [resource]

effective roles on app-labflow-dev:
  grp-platform  Contributor  inherited from mg-labflow
  grp-interns   Reader       inherited from sub-labflow-nonprod
  grp-interns   Contributor  inherited from rg-labflow-dev

effective roles on pgsql-labflow-prod:
  grp-platform  Contributor  inherited from mg-labflow</div>
<p>Look at the last two blocks. On the dev web app the intern group has Reader (from the subscription) and Contributor (from the resource group): permissions <strong>add up</strong>. On the prod database interns have nothing. The platform group, however, has Contributor on the management group, so it reaches <em>both</em>. The higher the assignment, the longer the reach.</p>
<p>The simulation keeps one rule: an assignment at a scope applies to everything below it (<a href="https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview">scope page</a>). It <strong>ignores</strong> each role's action list, deny assignments, group membership and conditions.</p>

<h3>A resource group is a unit of lifecycle</h3>
<p><strong>Lifecycle</strong> means: born together, updated together, retired together. The Azure Resource Manager documentation says everything in a group should share one. The rules:</p>
<ul>
<li>Each resource is in <strong>exactly one</strong> group. Groups do not nest.</li>
<li>Resources in one group can still connect to resources in another, for example an app in <code>rg-labflow-dev</code> using a network from a shared network group.</li>
<li>Resources may be in a <strong>different region</strong> from their group. The group's region is where <strong>metadata</strong> (data describing the resources) is stored. Keeping them together is recommended.</li>
<li>Deleting a group deletes everything in it. <strong>A deleted resource group cannot be recovered.</strong> Some resource types have soft delete (kept for a while) and may be restorable, but do not count on it.</li>
<li>To delete a group you only need permission to delete the <em>group</em>, not each resource inside.</li>
<li>A group can hold up to 800 instances of one resource type (same overview page; some resource types are exempt from this limit).</li>
</ul>
<p>Azure deletes a group in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Child resources</span><span class="lz-d">Things nested inside other resources go first.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Resources that manage others</span><span class="lz-d">Identified by the <code>managedBy</code> property.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Everything left</span><span class="lz-d">Once all are gone, the group disappears.</span></div>
<div class="lz-step"><span class="lz-k">If blocked</span><span class="lz-t">A lock, or use by another group</span><span class="lz-d">A resource lock (delete protection) must be removed first (lessons 1.3 and 1.5). A resource that another group is using can also make the delete fail.</span></div>
</div>
<p><strong>A cross-group connection can block a delete.</strong> The example on the <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group">delete-resource-group page</a>: you cannot delete a virtual network with subnets that a virtual machine uses. Say the network is in <code>rg-network</code> and the machine is in <code>rg-app</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">rg-app (kept)</span><span class="lz-t">Virtual machine</span><span class="lz-d">Plugged into a subnet of the other group's network.</span></div>
<div class="lz-step"><span class="lz-k">rg-network (to delete)</span><span class="lz-t">Virtual network + subnet</span><span class="lz-d">Deleting this group can fail because the subnet is still in use.</span></div>
<div class="lz-step"><span class="lz-k">The way out</span><span class="lz-t">Remove the use first</span><span class="lz-d">Delete the machine or move it off that network, then delete the network group.</span></div>
</div>

<h3>Step-by-step run 3 — preview what a delete would take</h3>
<p>Save as <code>03-delete-plan.mjs</code> next to <code>hierarchy.json</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./hierarchy.json', import.meta.url), 'utf8'));
const group = process.argv[2] ?? 'rg-labflow-dev';
const inside = db.nodes.filter((n) =&gt; n.type === 'resource' &amp;&amp; n.parent === group);

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview');
console.log(&#96;az group delete --name &#36;{group}   would delete &#36;{inside.length} resource(s) and the group:&#96;);
for (const r of inside) console.log(&#96;  DELETE &#36;{r.id.padEnd(18)} region=&#36;{r.region}&#96;);
const regions = new Set(inside.map((r) =&gt; r.region));
if (regions.size &gt; 1) console.log(&#96;note: &#36;{regions.size} different regions, still one group, still deleted together&#96;);
const outside = db.nodes.filter((n) =&gt; n.type === 'resource' &amp;&amp; n.parent !== group);
for (const r of outside) console.log(&#96;  keep   &#36;{r.id.padEnd(18)} (in &#36;{r.parent})&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview
az group delete --name rg-labflow-dev   would delete 2 resource(s) and the group:
  DELETE app-labflow-dev    region=southeastasia
  DELETE stlabflowdev01     region=eastasia
note: 2 different regions, still one group, still deleted together
  keep   pgsql-labflow-prod (in rg-labflow-prod)</div>
<p>The storage account is in East Asia and the web app in Southeast Asia, yet they die together because they share a group. A region is not a protective fence. On a real account the preview is <code>az resource list --resource-group &lt;name&gt; --output table</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "put the database in the app's group, it is handy".</strong> A dev app is deleted and rebuilt daily; data has to live for years. One group means one clean-up command takes the database too. Avoid it: split by lifecycle, for example <code>rg-labflow-prod-app</code> and <code>rg-labflow-prod-data</code>, and lock the data group.</p></div>

<h3>How to split resource groups — four questions</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Are they deleted at the same time?</div><div class="lz-nsub">No ⇒ split. This is the most important question.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Do the same people change them?</div><div class="lz-nsub">Different teams ⇒ split, because permissions are often assigned per group.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Same environment?</div><div class="lz-nsub">Dev and prod always get separate groups; larger organisations separate subscriptions too.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Shared by several projects?</div><div class="lz-nsub">Shared network, DNS, image store ⇒ own group, so cleaning one project cannot delete it.</div></div></div>
</div>
<p>Picture moving out of a rented room: you do not put your birth certificate in the box going to the bin, although both are "yours".</p>
<h4>Changed your mind — can you move?</h4>
<p>Yes, with <code>az resource move</code>, but it is not a small operation:</p>
<ul>
<li>Moving <strong>changes the resource ID</strong> (the path), so scripts and settings holding the old ID break.</li>
<li>Roles assigned directly on the resource do not follow; assign them again.</li>
<li>During the move both source and target groups are locked against create, update and delete; the documentation says this can last up to four hours.</li>
<li>Not every resource type can move; across subscriptions both must be in the same tenant.</li>
<li>Moving groups does <em>not</em> change a resource's region.</li>
</ul>
<p>So think about the split <em>before</em> creating.</p>

<h3>Naming: one formula, plus each type's rules</h3>
<p>The Cloud Adoption Framework (Microsoft's guidance for moving organisations to the cloud) suggests an abbreviation per type. The formula below is <strong>this course's convention</strong>, built from those abbreviations:</p>
<pre><code class="language-text">{type}-{project}-{environment}-{short region}-{number}
rg-labflow-dev-sea
kv-labflow-dev-sea
stlabflowdevsea01      (a storage account does not accept hyphens)</code></pre>
<table>
<thead><tr><th>Type</th><th>Abbr.</th><th>Length · characters</th><th>Unique within</th></tr></thead>
<tbody>
<tr><td>Resource group</td><td><code>rg</code></td><td>1–90 · letters, digits, <code>_ - . ( )</code>, cannot end with a period</td><td>Subscription</td></tr>
<tr><td>Storage account</td><td><code>st</code></td><td>3–24 · lowercase letters and digits only</td><td>All of Azure</td></tr>
<tr><td>Key Vault</td><td><code>kv</code></td><td>3–24 · letters, digits, hyphens; starts with a letter; no double hyphen</td><td>All of Azure</td></tr>
<tr><td>Container registry</td><td><code>cr</code></td><td>5–50 · letters and digits only</td><td>All of Azure</td></tr>
<tr><td>Web app · App Service plan</td><td><code>app</code> · <code>asp</code></td><td>Web app: 2–60, no leading or trailing hyphen</td><td>Web app names are unique across Azure</td></tr>
<tr><td>Virtual network · AKS · PostgreSQL flexible server</td><td><code>vnet</code> · <code>aks</code> · <code>pgsql</code></td><td>Each has its own rule — check the official page</td><td>—</td></tr>
</tbody>
</table>
<p><strong>"Unique across Azure"</strong> is like a social network username: once taken you cannot have it, because it becomes part of a public address.</p>

<h3>Step-by-step run 4 — check names before typing commands</h3>
<p>Save as <code>05-names.mjs</code>:</p>
<pre><code class="language-javascript">// A SUBSET of the rules on learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules
const RULES = {
  resourceGroup: { min: 1, max: 90, re: /^[&#92;p{L}&#92;p{N}_().-]*[&#92;p{L}&#92;p{N}_()-]$/u, scope: 'subscription' },
  storageAccount: { min: 3, max: 24, re: /^[a-z0-9]+$/, scope: 'global' },
  keyVault: { min: 3, max: 24, re: /^[a-zA-Z](?!.*--)[a-zA-Z0-9-]*[a-zA-Z0-9]$/, scope: 'global' },
  containerRegistry: { min: 5, max: 50, re: /^[a-zA-Z0-9]+$/, scope: 'global' },
};

function check(type, name) {
  const r = RULES[type];
  const problems = [];
  if (name.length &lt; r.min || name.length &gt; r.max) problems.push(&#96;length &#36;{name.length}, allowed &#36;{r.min}-&#36;{r.max}&#96;);
  if (!r.re.test(name)) problems.push('characters or shape not allowed');
  console.log(&#96;&#36;{problems.length ? 'NO ' : 'OK '} &#36;{type.padEnd(18)}&#36;{name.padEnd(30)}&#36;{problems.join('; ') || 'unique within: ' + r.scope}&#96;);
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules');
check('resourceGroup', 'rg-labflow-dev-sea');
check('resourceGroup', 'rg-labflow-dev.');
check('storageAccount', 'st-labflow-dev');
check('storageAccount', 'stlabflowdevsea01');
check('keyVault', 'kv-labflow-dev-southeastasia');
check('keyVault', 'kv-labflow-dev-sea');
check('containerRegistry', 'cr-labflow');
check('containerRegistry', 'crlabflow01');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules
OK  resourceGroup     rg-labflow-dev-sea            unique within: subscription
NO  resourceGroup     rg-labflow-dev.               characters or shape not allowed
NO  storageAccount    st-labflow-dev                characters or shape not allowed
OK  storageAccount    stlabflowdevsea01             unique within: global
NO  keyVault          kv-labflow-dev-southeastasia  length 28, allowed 3-24
OK  keyVault          kv-labflow-dev-sea            unique within: global
NO  containerRegistry cr-labflow                    characters or shape not allowed
OK  containerRegistry crlabflow01                   unique within: global</div>
<p>Note the Key Vault line: the name follows the formula, but spelling out <code>southeastasia</code> makes it 28 characters, over 24. That is why teams keep a table of short region codes. The simulation checks only length and characters for four types; it does <strong>not</strong> know whether a name is taken, and Azure has more rules. Most resource names <em>cannot be changed after creation</em> (you usually create a new one), so check first.</p>

<h3>Tags: labels for finding, billing and ownership</h3>
<p>A <strong>tag</strong> (a name=value label) is the sticker on a box: "whose, which environment, who pays". Rules from the official page:</p>
<ul>
<li>At most 50 pairs per resource, resource group or subscription (some types allow fewer).</li>
<li>Tag names up to 512 characters, values up to 256; on storage accounts the name limit is 128.</li>
<li>Tag names are <strong>case-insensitive</strong> for operations; values are <strong>case-sensitive</strong>. <code>Prod</code> and <code>prod</code> are two different values in a report.</li>
<li>Tag names cannot contain <code>&lt; &gt; % &amp; &#92; ? /</code>.</li>
<li>Resources <strong>do not inherit</strong> tags from their resource group or subscription. To propagate them use Azure Policy (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>). For cost reports there is also Cost Management tag inheritance (see interview question 3).</li>
</ul>
<table>
<thead><tr><th></th><th>Role assignment (RBAC)</th><th>Tag</th></tr></thead>
<tbody>
<tr><td>Set on a resource group</td><td>Flows down to every resource</td><td>Stays on the group</td></tr>
<tr><td>Not set on the child</td><td>Permission still applies from above</td><td>The resource has no label</td></tr>
</tbody>
</table>

<h3>Step-by-step run 5 — audit the tags</h3>
<p>The team requires three tags: <code>owner</code>, <code>environment</code>, <code>costCenter</code> (the code that bears the cost). Save as <code>04-tag-audit.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./hierarchy.json', import.meta.url), 'utf8'));
const REQUIRED = ['owner', 'environment', 'costCenter'];

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/tag-resources');
let bad = 0;
for (const r of db.nodes.filter((n) =&gt; n.type === 'resource')) {
  const own = r.tags;
  const missing = REQUIRED.filter((k) =&gt; !(k in own));
  const onGroup = missing.filter((k) =&gt; k in (db.groupTags[r.parent] ?? {}));
  if (missing.length) bad++;
  console.log(&#96;&#36;{r.id.padEnd(18)} missing: &#36;{missing.join(', ') || '-'}&#96;);
  if (onGroup.length) console.log(&#96;&#36;{''.padEnd(18)} (the group has &#36;{onGroup.join(', ')} - that does not count)&#96;);
}
console.log(&#96;&#36;{bad} resource(s) fail the tag rule&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/tag-resources
app-labflow-dev    missing: owner, environment, costCenter
                   (the group has owner, environment - that does not count)
stlabflowdev01     missing: environment, costCenter
                   (the group has environment - that does not count)
pgsql-labflow-prod missing: owner, costCenter
                   (the group has owner, costCenter - that does not count)
3 resource(s) fail the tag rule</div>
<p>All three resources fail although their groups look "already tagged". The program sets exit code 1 when something fails, so it can go in a pipeline: failure stops it.</p>
<div class="callout danger"><p><strong>The attacker's angle (hypothetical).</strong> Someone writes the tag <code>db=postgres://admin:password@…</code> "so the team stops asking". Tags are stored as <strong>plain text</strong> and the documentation says not to put sensitive values there. A leaked account that only has Reader can read labels, so an attacker gets the password without any write permission. Defence: keep secrets in Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>), keep tags for management data, and if one slipped in, change the password instead of only deleting the tag.</p></div>

<h3>Regions and availability zones: where Azure differs</h3>
<p>A <strong>region</strong> is the name you pass to <code>--location</code>. An <strong>availability zone</strong> is a logical grouping of one or more physically separate datacenters within a region. Some regions you will meet (region list read on 2026-12-08):</p>
<table>
<thead><tr><th>Name in commands</th><th>Zones</th><th>Paired region</th></tr></thead>
<tbody>
<tr><td><code>southeastasia</code></td><td>3</td><td>East Asia</td></tr>
<tr><td><code>eastasia</code></td><td>3</td><td>Southeast Asia</td></tr>
<tr><td><code>japaneast</code></td><td>3</td><td>Japan West</td></tr>
<tr><td><code>malaysiawest</code></td><td>3</td><td>None</td></tr>
</tbody>
</table>
<p>There are <em>three ways</em> to place a resource with respect to zones:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Regional / nonzonal (no zone chosen)</div><div class="lz-nsub">Azure may use any zone in the region. You do not know which, and surviving a zone failure is not promised.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Zonal (pinned to one zone)</div><div class="lz-nsub">You pick one zone, for example a VM created with <code>--zone 1</code>. If that zone fails, so does the resource.</div></div></div>
<div class="lz-node"><span class="lz-badge">Z</span><div class="lz-nbody"><div class="lz-ntitle">Zone-redundant (spread over zones)</div><div class="lz-nsub">The service itself replicates or distributes across zones. Availability depends on service, tier and region.</div></div></div>
</div>
<p>Two things AWS learners often miss:</p>
<ul>
<li><strong>Zone numbers are logical.</strong> "Zone 1" in one subscription may not be the same building as "zone 1" in another.</li>
<li><strong>A paired region does not back you up by itself.</strong> Only a small number of services use pairs (for example GRS storage, which replicates to another region, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">lesson 6.2</a>). Many regions have no pair.</li>
</ul>

<h3>Step-by-step run 6 — three placements, one failed zone</h3>
<p>A tiny calculation with its assumptions on the first line. Save as <code>06-zones.mjs</code>:</p>
<pre><code class="language-javascript">// Back-of-the-envelope: which instances survive when ONE zone fails?
const plans = [
  { name: 'regional (no zone chosen)', zones: [null, null, null] },
  { name: 'zonal, all in zone 1', zones: [1, 1, 1] },
  { name: 'spread over zones 1,2,3', zones: [1, 2, 3] },
];

console.log('MÔ PHỎNG (không phải Azure thật) — giả định: 3 bản chạy thay nhau được, zone 1 hỏng');
for (const p of plans) {
  if (p.zones.includes(null)) {
    console.log(&#96;&#36;{p.name.padEnd(27)} survivors: unknown - Azure may put them in any zone&#96;);
    continue;
  }
  const alive = p.zones.filter((z) =&gt; z !== 1).length;
  console.log(&#96;&#36;{p.name.padEnd(27)} survivors: &#36;{alive}/&#36;{p.zones.length}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — giả định: 3 bản chạy thay nhau được, zone 1 hỏng
regional (no zone chosen)   survivors: unknown - Azure may put them in any zone
zonal, all in zone 1        survivors: 0/3
spread over zones 1,2,3     survivors: 2/3</div>
<p>Three machines all in zone 1 are as fragile as one. Spread over three zones leaves two — <em>if</em> something routes requests to the survivors and the database is not only in the dead zone. Scaling and SLA (promised availability level) details are in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">lesson 4.2</a>.</p>

<h3>Lab on your own account — one group, two regions, then delete</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: a <strong>budget with cost alerts</strong> already set, and <code>az login</code> done. It creates only a managed identity (an identity Azure manages) and a virtual network; still check the pricing page first and clean up right away. Type one line at a time and read the result before the next:</p>
<p>The commands are written for a bash-style shell (macOS, Linux, or Git Bash/WSL on Windows).</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Which tenant and subscription am I in?</span>
az account show --query "{subscription:name, tenantId:tenantId, user:user.name}" --output table
az account list --output table

<span class="tok-comment"># 1. (optional, read only) the management group tree — being denied is normal</span>
az account management-group list --output table

<span class="tok-comment"># 2. A box of its own for this lesson, with all three tags</span>
az group create --name rg-labflow-tree --location southeastasia --tags owner=cuong environment=lab costCenter=learning

<span class="tok-comment"># 3. Register two resource providers (a service's API) if needed</span>
az provider register --namespace Microsoft.ManagedIdentity --wait
az provider register --namespace Microsoft.Network --wait

<span class="tok-comment"># 4. Two resources in TWO regions, one group, deliberately untagged</span>
az identity create --name id-labflow-tree --resource-group rg-labflow-tree --location southeastasia
az network vnet create --name vnet-labflow-tree --resource-group rg-labflow-tree --location eastasia --address-prefixes 10.20.0.0/16

<span class="tok-comment"># 5. Did the group's tags flow down?</span>
az resource list --resource-group rg-labflow-tree --query "[].{name:name, location:location, tags:tags}" --output json

<span class="tok-comment"># 6. Tag one resource with Merge (keeps existing tags)</span>
ID=$(az network vnet show --name vnet-labflow-tree --resource-group rg-labflow-tree --query id --output tsv)
echo "$ID"
az tag update --resource-id "$ID" --operation Merge --tags owner=cuong environment=lab costCenter=learning

<span class="tok-comment"># 7. Which physical zone each logical zone number means for you</span>
az account list-locations --query "[?name=='southeastasia'].availabilityZoneMappings" --output json

<span class="tok-comment"># 8. CLEAN UP: look inside the box, then delete</span>
az resource list --resource-group rg-labflow-tree --output table
az group delete --name rg-labflow-tree
az group exists --name rg-labflow-tree</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> step 0 shows your learning subscription; step 5 lists two resources in two regions <em>without</em> the group's three tags (if they have tags, your organisation has an Azure Policy adding them); step 6 prints a path starting with <code>/subscriptions/</code>; step 7 lists <code>logicalZone</code> / <code>physicalZone</code> pairs; step 8 asks for confirmation and the last command returns <code>false</code>. <strong>Done when:</strong> you can point at the subscription, group and resource parts of the path from step 6, and the group is gone.</p></div>

<h3>cuongthai.com today — and when you do not need this tree yet</h3>
<p>cuongthai.com runs frontend, backend, PostgreSQL and Redis with Docker Compose on <strong>one</strong> VPS. In this lesson's language: everything is in one "box", with one access and one lifecycle.</p>
<div class="note-ct"><p><strong>Something that happened:</strong> the build cache once grew to 7.6 GB on the same disk that held PostgreSQL. A throwaway thing (cache) and a precious thing (data) in one place share one fate. Current practice: images are built on a home machine and the VPS only pulls them and swaps containers.</p></div>
<p>That is also question 1 for splitting resource groups: should these two things share a fate? With one person, one VPS and one environment you <strong>do not need</strong> management groups or several subscriptions yet; one script and a tidy folder are enough. The hierarchy pays off when people have different permissions, environments must be separated, or different parties pay separately.</p>

<h3>How companies do it</h3>
<ul>
<li><strong>Separate subscriptions</strong> for production and non-production; a management group gathers them for shared rules.</li>
<li><strong>Permissions go to Entra ID groups</strong>, not individuals. Joining or leaving a team changes only membership.</li>
<li><strong>An intern</strong> typically gets Reader or Contributor on one resource group in the client's tenant. Being denied elsewhere is the design, not a bug.</li>
<li><strong>Every resource is tagged</strong> with owner, environment and cost; Azure Policy blocks or fills in what is missing.</li>
<li><strong>Cost reports also use <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">tag inheritance</a></strong> when the billing account is EA, MCA or MPA (Azure plan): billing, subscription and resource group tags are applied to <em>cost records</em>, while tags on the resources do not change.</li>
<li><strong>The naming convention is written down</strong> in the repository, and infrastructure is code (<a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">Terraform azurerm</a> or Bicep) so names and tags do not depend on memory.</li>
<li><strong>Budgets and alerts per subscription</strong> (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>).</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "What is a resource group for?"</strong><br>Model answer: a mandatory container for resources that share a lifecycle; permissions can be assigned and costs viewed per group; deleting it deletes everything inside.<br><em>Follow-up — why not keep the database with the web app?</em> Different lifecycles: cleaning up the app must not touch data.<br><em>Common mistake:</em> "it is like a folder to keep things tidy", with nothing about deletion or permissions.</p>
<p><strong>Question 2 (intern/fresher): "How does a tenant differ from a subscription?"</strong><br>Model answer: a tenant is an identity space in Entra ID; a subscription is the boundary where resources are created, managed and billed, and it trusts exactly one tenant. A tenant can have many subscriptions.<br><em>Follow-up — why is moving a subscription to another tenant risky?</em> Old role assignments do not follow, so people lose access.<br><em>Common mistake:</em> "the tenant is the billing account". Invoices are managed by the <strong>billing account</strong> (under Cost Management + Billing), separate from the tenant and the management group tree; one billing account can pay for many subscriptions.</p>
<p><strong>Question 3 (1–2 years): "You tagged the resource group but the cost report still misses the tag. Why?"</strong><br>Model answer: resources do not inherit tags; there are three routes. (1) Tag each resource. (2) Use Azure Policy to inherit or require tags, so the tag really is written on the resource. (3) If only cost reporting is needed and the billing account is EA, MCA or MPA (Azure plan), turn on <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">Tag inheritance</a> in Cost Management: billing, subscription and resource group tags are applied to <em>cost records</em>, without editing tags on resources. Resources still do not inherit tags.<br><em>Follow-up — why are permissions inherited but tags not?</em> Permissions are evaluated along parent–child scopes; a tag is a property stored on the object itself. They are two separate mechanisms.<br><em>Common mistake:</em> claiming "tags flow down automatically".</p>
<p><strong>Question 4 (3+ years): "Design a hierarchy for a client with three products, each with dev and prod."</strong><br>Model answer: first ask who pays, who changes what, and compliance needs. One direction: management groups by environment level or business unit; separate prod and non-prod subscriptions; resource groups by product and lifecycle; permissions to groups at the lowest sufficient scope.<br><em>Follow-up — why not give the DevOps team Owner on a management group to move fast?</em> It flows to every subscription; one hijacked account loses the whole tree.<br><em>Common mistake:</em> drawing a diagram without asking for requirements.</p>

<h3>🧪 Practice (15–20 min)</h3>
<p>No Azure account needed. Put <code>hierarchy.json</code>, <code>02-tree.mjs</code>, <code>03-delete-plan.mjs</code> and <code>04-tag-audit.mjs</code> from above in one folder (Node 22 or newer).</p>
<div class="callout ok"><ol>
<li>Run <code>node 04-tag-audit.mjs</code>. For each <code>missing</code> line, say aloud why the group's tag does not help.</li>
<li>Edit the <code>tags</code> of the three resources in <code>hierarchy.json</code> so each has <code>owner</code>, <code>environment</code>, <code>costCenter</code>.</li>
<li>Add a Key Vault <code>kv-labflow-dev</code> to <code>rg-labflow-dev</code> (fully tagged) and run <code>node 03-delete-plan.mjs</code>. Decide: should it die with the web app?</li>
<li>Run <code>node 03-delete-plan.mjs rg-labflow-prod</code> and write one sentence: who in <code>assignments</code> reaches this group, and from where (check with <code>02-tree.mjs</code>).</li>
</ol><p><strong>Done when:</strong> <code>04-tag-audit.mjs</code> prints <code>0 resource(s) fail the tag rule</code> with exit code 0, and the dev delete plan lists three resources.</p></div>
<h4>✅ Solution for steps 1, 3 and 4 (read after you finish)</h4>
<p>The output below was run on a copy with step 2 done and the Key Vault added; your tag values may differ.</p>
<div class="out">$ node 04-tag-audit.mjs
MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/tag-resources
app-labflow-dev    missing: -
stlabflowdev01     missing: -
pgsql-labflow-prod missing: -
kv-labflow-dev     missing: -
0 resource(s) fail the tag rule
exit code: 0

$ node 03-delete-plan.mjs
MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview
az group delete --name rg-labflow-dev   would delete 3 resource(s) and the group:
  DELETE app-labflow-dev    region=southeastasia
  DELETE stlabflowdev01     region=eastasia
  DELETE kv-labflow-dev     region=southeastasia
note: 2 different regions, still one group, still deleted together
  keep   pgsql-labflow-prod (in rg-labflow-prod)

$ node 03-delete-plan.mjs rg-labflow-prod
MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview
az group delete --name rg-labflow-prod   would delete 1 resource(s) and the group:
  DELETE pgsql-labflow-prod region=southeastasia
  keep   app-labflow-dev    (in rg-labflow-dev)
  keep   stlabflowdev01     (in rg-labflow-dev)
  keep   kv-labflow-dev     (in rg-labflow-dev)</div>
<ul>
<li><strong>Step 1:</strong> the tags in <code>groupTags</code> sit on the resource group and do not pass to resources by themselves. The program counts only tags written on the resource, as Azure does, so the <code>missing</code> line appears even when the group has that tag. (The output for step 1 is the run before any edit, in "Step-by-step run 5".)</li>
<li><strong>Step 3:</strong> the dev delete plan now has 3 resources. Should the Key Vault die with the web app? If it holds secrets that must outlive the app, move it to another group. If it only serves the dev environment and can be rebuilt, sharing the group is fine.</li>
<li><strong>Step 4:</strong> in the simulation only <code>grp-platform</code> reaches <code>rg-labflow-prod</code>, with Contributor inherited from <code>mg-labflow</code>. <code>grp-interns</code> is assigned only on the non-prod branch. Check the <code>effective roles on pgsql-labflow-prod</code> block of <code>02-tree.mjs</code>.</li>
</ul>
<p>Keep this tree: it feeds Project milestone 1 in the <a href="/courses/azure-devops/learn?lessonSlug=azd-1-6-lab">chapter 1 lab</a>. Replace LabFlow with your own topic.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Tenant</span><span class="v">Where Entra ID keeps an organisation's users, groups and applications.</span></div>
<div class="kv"><span class="k">Management group</span><span class="v">A level that gathers subscriptions so permissions and rules are assigned once.</span></div>
<div class="kv"><span class="k">Subscription</span><span class="v">The boundary for creating, managing and billing resources.</span></div>
<div class="kv"><span class="k">Resource group</span><span class="v">A container by lifecycle; deleting the box deletes its contents.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">The point on the tree where an assignment or rule applies.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">Management data on an object, not inherited automatically.</span></div>
<div class="kv"><span class="k">Availability zone</span><span class="v">A physically separate group of datacenters inside a region.</span></div>
<div class="kv"><span class="k">Zone-redundant</span><span class="v">The service replicates or distributes across several zones itself.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The tree is tenant → management group → subscription → resource group → resource.</li>
<li>Permissions assigned above flow down; tags do not.</li>
<li>A subscription is closest to an AWS account; it trusts exactly one tenant.</li>
<li>Split resource groups by lifecycle, because deleting a group deletes everything and the group cannot be recovered.</li>
<li>Check naming rules before creating; never put a secret in a tag.</li>
<li>To survive a zone failure you must choose how to use zones; a paired region does not do it for you.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/management-groups/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Management groups overview</span><span class="lc-sub">Root group, depth limits, single parent, moving subscriptions.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Azure Resource Manager overview</span><span class="lc-sub">The four scopes and the resource group rules.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete resource groups and resources</span><span class="lc-sub">Delete order, locks, and what can be recovered.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/move-resource-group-and-subscription" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Move resources</span><span class="lc-sub">What changes and what breaks when you move a resource.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Tag resources</span><span class="lc-sub">Limits, case rules, and the warning about sensitive data.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Group and allocate costs using tag inheritance</span><span class="lc-sub">How billing, subscription and resource group tags are applied to cost records.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Resource name rules</span><span class="lc-sub">Length, characters and uniqueness scope per type.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/azure-best-practices/resource-abbreviations" target="_blank" rel="noopener">
  <span class="lc-ico">✂️</span>
  <span class="lc-body"><span class="lc-title">Abbreviation recommendations</span><span class="lc-sub">Suggested abbreviations per resource type.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Availability zones overview</span><span class="lc-sub">Zonal, zone-redundant, nonzonal and logical zone mapping.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/reliability/regions-list" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure regions list</span><span class="lc-sub">Which regions have zones and a pair.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/accounts" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS and Azure accounts compared</span><span class="lc-sub">Account, OU and Organizations next to subscription, management group and tenant.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Cây phân cấp tài nguyên</span>
<h2>Trên Azure, chỗ bạn đặt một tài nguyên quyết định ai chạm được nó, ai trả tiền và khi nào nó bị xoá</h2>
<p class="lead">Bài này trả lời bốn câu: tenant, management group, subscription, resource group là gì và khác AWS ở đâu; chia resource group thế nào; đặt tên và gắn tag ra sao; chọn region và availability zone thế nào. Học xong, bạn nhìn một đường dẫn tài nguyên là biết nó thuộc về đâu, và biết lệnh xoá nào sẽ cuốn theo những gì.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-1-2-phan-cap/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-1-2-phan-cap/</code> rồi gõ.</p></div>

<h3>Một tin nhắn tuần đầu đi làm (tình huống giả định)</h3>
<p>Mentor nhắn: "Em được thêm vào tenant của khách rồi. Em có Reader ở subscription non-prod (không phải môi trường thật), Contributor ở <code>rg-labflow-dev</code>. Dựng giúp anh một web app thử, nhớ gắn tag, đừng đụng prod."</p>
<p>Câu đó có năm từ bạn phải hiểu đúng trước khi gõ lệnh đầu tiên: tenant, subscription, resource group, Reader/Contributor và tag. Hiểu sai một từ thì hoặc bạn bị từ chối quyền và không biết vì sao, hoặc tệ hơn: bạn xoá nhầm thứ của người khác.</p>
<p>Giải nghĩa ngay mấy chữ về quyền. <strong>RBAC</strong> (Role-Based Access Control, kiểm soát truy cập theo vai trò) là cấp quyền bằng cách gán một <strong>role</strong> (vai trò, tức một bộ quyền) cho một người hoặc nhóm tại một <strong>phạm vi</strong> (một chỗ cụ thể, ví dụ một resource group). Ba role hay gặp (chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>):</p>
<table>
<thead><tr><th>Role</th><th>Xem</th><th>Tạo / sửa / xoá tài nguyên</th><th>Gán quyền cho người khác</th></tr></thead>
<tbody>
<tr><td><strong>Reader</strong></td><td>Được</td><td>Không</td><td>Không</td></tr>
<tr><td><strong>Contributor</strong></td><td>Được</td><td>Được</td><td>Không</td></tr>
<tr><td><strong>Owner</strong></td><td>Được</td><td>Được</td><td>Được</td></tr>
</tbody>
</table>
<p>Áp vào tin nhắn trên: ở subscription non-prod bạn chỉ nhìn được; riêng trong <code>rg-labflow-dev</code> bạn dựng và xoá được tài nguyên, nhưng không thêm được đồng đội vào.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">AWS 0.3 — region, Availability Zone, edge location</a>: region là một vùng địa lý, zone là cụm trung tâm dữ liệu tách biệt trong vùng đó, trải ứng dụng qua nhiều zone để một zone hỏng không kéo sập tất cả. Bài này không giảng lại, chỉ chỉ ra chỗ Azure làm khác.</p></div>
<p>Cây này bạn đã thấy thoáng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">bài Bắt đầu tại đây</a> và ở dòng "Account → Subscription" trong <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">bản đồ bài 1.1</a>. Bây giờ ta học kỹ từng tầng.</p>

<h3>So với AWS Organizations và account — bảng đối chiếu</h3>
<table>
<thead><tr><th>AWS bạn đã biết</th><th>Azure</th><th>Chỗ khác phải nhớ</th></tr></thead>
<tbody>
<tr><td>Management account (tài khoản quản trị tổ chức)</td><td>Tách làm hai: quản trị danh tính và cây tổ chức ở mức <strong>tenant</strong>; thanh toán gộp ở <strong>billing account</strong> (tài khoản thanh toán)</td><td>Không có subscription nào "làm chủ". Danh tính sống ở tenant; hoá đơn do billing account quản</td></tr>
<tr><td>Organizational unit — OU (đơn vị tổ chức)</td><td><strong>Management group</strong> (nhóm quản lý)</td><td>Gán được cả quyền (RBAC) lẫn luật cấu hình (Azure Policy); cả hai chảy xuống</td></tr>
<tr><td>Account</td><td><strong>Subscription</strong> (gói đăng ký)</td><td>Ranh giới tạo, quản lý và tính tiền tài nguyên; nhiều subscription tin chung một tenant</td></tr>
<tr><td>AWS Resource Groups (nhóm theo truy vấn)</td><td><strong>Resource group</strong> (nhóm tài nguyên)</td><td>Bắt buộc, là thùng chứa thật; xoá nhóm là xoá hết bên trong</td></tr>
<tr><td>SCP (service control policy — trần quyền cho account)</td><td>Không có bản sao y hệt; dùng Azure RBAC cùng Azure Policy</td><td>Gán role ở trên là <em>cấp thêm</em> quyền, ngược với trần của SCP</td></tr>
</tbody>
</table>
<p><strong>Ai trả tiền?</strong> Ở AWS, management account nhận hoá đơn gộp của cả tổ chức. Ở Azure, việc đó thuộc về <strong>billing account</strong>, xem trong mục <em>Cost Management + Billing</em> của portal. Nó tách với tenant và cây management group, và một billing account có thể trả cho nhiều subscription.</p>
<p>Trang "Azure for AWS professionals" của Microsoft ghép account với subscription, OU với management group. Muốn học kỹ SCP và OU, bạn sẽ học ở <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-2-2-organizations-scp">Cloud Architecture 2.2</a> (đang soạn).</p>

<h3>Bốn tầng, bốn hình ảnh đời thường</h3>
<p>Hãy tưởng tượng một công ty lớn thuê một toà nhà.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tenant — toà nhà công ty</span><span class="lz-v">Một không gian danh tính trong Microsoft Entra ID (tên cũ Azure Active Directory): user, group, ứng dụng. Entra ID giống phòng nhân sự cấp thẻ.</span></div>
<div class="lz-layer"><span class="lz-k">Management group — khối phòng ban</span><span class="lz-v">Gom nhiều subscription để gán quyền và luật một lần. Không chứa tài nguyên trực tiếp.</span></div>
<div class="lz-layer"><span class="lz-k">Subscription — hợp đồng điện nước riêng của một phòng</span><span class="lz-v">Chi phí và nhiều hạn mức được tách theo từng subscription; người trả tiền là billing account.</span></div>
<div class="lz-layer"><span class="lz-k">Resource group — thùng đồ của một dự án</span><span class="lz-v">Chứa tài nguyên có chung vòng đời. Vứt thùng là vứt hết.</span></div>
<div class="lz-layer"><span class="lz-k">Resource — từng món đồ</span><span class="lz-v">Web app, storage account, máy ảo, cơ sở dữ liệu…</span></div>
</div>
<p><strong>Scope</strong> (phạm vi) là "đứng ở chỗ nào trên cây". Mỗi thứ trên cây có một địa chỉ dạng đường dẫn. Đọc được địa chỉ là biết cha ông của nó:</p>
<pre><code class="language-text">/providers/Microsoft.Management/managementGroups/{mgName}
/subscriptions/{subscriptionId}
/subscriptions/{subscriptionId}/resourceGroups/{rgName}
/subscriptions/{subscriptionId}/resourceGroups/{rgName}/providers/{namespace}/{type}/{name}</code></pre>
<p>Chữ trong ngoặc nhọn là chỗ trống. Chú ý: đường dẫn của subscription <em>không</em> chứa tên management group. Chuyển subscription sang management group khác thì ID tài nguyên giữ nguyên, nhưng quyền và luật thừa hưởng từ trên sẽ đổi.</p>

<h3>Tenant và subscription: tin nhau một chiều</h3>
<p>Mỗi subscription <strong>tin đúng một tenant</strong> để xác thực người dùng. Một tenant thì được nhiều subscription tin. Giống nhiều hợp đồng điện nước cùng nhận một loại thẻ nhân viên.</p>
<p><strong>Nếu… thì sao: chuyển subscription sang tenant khác?</strong> Theo tài liệu, người được gán quyền bằng Azure RBAC sẽ <em>mất quyền truy cập</em>, vì các phép gán của tenant cũ không đi theo. Đây không phải thao tác đổi tên; nó là một cuộc dọn nhà phải lên kế hoạch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đăng nhập được rồi mà không thấy gì".</strong> Một email có thể được mời vào nhiều tenant. <code>az login</code> xong, bạn có thể đang đứng ở tenant của riêng mình chứ không phải của khách, nên danh sách subscription trống hoặc lạ. Tránh: kiểm <code>az account show</code> trước mọi lệnh tạo/xoá; cần đổi thì <code>az login --tenant &lt;tenant-id&gt;</code> rồi <code>az account set --subscription &lt;tên&gt;</code>.</p></div>

<h3>Management group: gán một lần, chảy xuống cả cây</h3>
<p>Mỗi tenant có một nhóm gốc tên mặc định <strong>Tenant root group</strong>. Vài luật đáng nhớ (đọc trang chính thức ngày 08/12/2026):</p>
<ul>
<li>Nhóm gốc không chuyển, không xoá được. Subscription mới tạo mặc định nằm dưới nó.</li>
<li>Mỗi management group và mỗi subscription chỉ có <strong>một</strong> cha.</li>
<li>Cây sâu tối đa sáu cấp, không tính cấp gốc và cấp subscription. Một directory (danh bạ, tức tenant) chứa tối đa 10.000 management group.</li>
<li>Mặc định không ai có sẵn quyền trên nhóm gốc; Global Administrator (quản trị cao nhất của Entra ID) phải tự "nâng quyền" mới vào được.</li>
</ul>
<p>Điểm cuối cho thấy một chuyện hay bị gộp: <strong>quyền quản người dùng</strong> (role của Entra ID) và <strong>quyền quản tài nguyên</strong> (Azure RBAC) là hai hệ. <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">Bài 2.2</a> học kỹ role; ở đây chỉ cần nhớ chiều chảy: <em>từ trên xuống</em>.</p>

<h3>Chạy thử từng bước 1 — để CLI nói luật cho bạn</h3>
<p>Chương trình dưới gọi <code>az … --help</code> thật trên máy soạn, với thư mục cấu hình rỗng: không đăng nhập, không tạo gì. Lưu thành <code>01-az-help.mjs</code>; máy bạn cần có Azure CLI (<a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>). Chương trình này viết cho macOS/Linux; trên Windows, Node không gọi thẳng được <code>az</code> theo cách này, bạn gõ trực tiếp các lệnh có dấu <code>$</code> trong kết quả:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

// print one block of the help text: the line that starts it + its indented continuation lines
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const start of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(start));
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]); j++) console.log(lines[j]);
  }
  console.log('');
}

console.log('azure-cli ' + JSON.parse(az('version'))['azure-cli'] + '&#92;n');
show('group create', '    --location', '    --tags');
show('group delete', '    --name', '    --no-wait', '    --yes');
show('tag update', '    --operation', '    --resource-id');
show('account management-group create', '    --parent');
show('resource move', '    --destination-group', '    --ids', '    --destination-subscription-id');</code></pre>
<div class="out">azure-cli 2.93.0

$ az group create --help
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
                                               You can configure the default location using &#96;az
                                               configure --defaults location=&lt;location&gt;&#96;.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
                                               Use '' to clear existing tags.

$ az group delete --help
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.

$ az tag update --help
    --operation   [Required] : The update operation. Options are Merge, Replace and Delete.  Allowed
                               values: Delete, Merge, Replace.
    --resource-id [Required] : The resource identifier for the entity being tagged. A resource, a
                               resource group or a subscription may be tagged.

$ az account management-group create --help
    --parent -p            : Sets the parent of the management group. Can be the fully qualified id
                             or the name of the management group. If null, the root tenant group is
                             set as the parent.

$ az resource move --help
    --destination-group [Required] : The destination resource group name.
    --ids               [Required] : The space-separated resource ids to be moved.
    --destination-subscription-id  : The destination subscription identifier.</div>
<p>Đọc ra bốn điều. <code>group create</code> bắt buộc <code>--location</code>. <code>group delete</code> có <code>--yes</code> để bỏ câu hỏi xác nhận (đừng dùng khi gõ tay). <code>tag update</code> có ba kiểu Merge, Replace, Delete. Còn <code>management-group create</code> không ghi <code>--parent</code> thì nhóm mới nằm ngay dưới nhóm gốc.</p>

<h3>Chạy thử từng bước 2 — dựng cây LabFlow và xem quyền chảy (mô phỏng)</h3>
<p>Không cần tài khoản Azure. Lưu cây giả định của LabFlow thành <code>hierarchy.json</code>:</p>
<pre><code class="language-json">{
  "tenant": "fptu-lab",
  "nodes": [
    { "id": "mg-root", "type": "managementGroup", "parent": null },
    { "id": "mg-labflow", "type": "managementGroup", "parent": "mg-root" },
    { "id": "sub-labflow-nonprod", "type": "subscription", "parent": "mg-labflow" },
    { "id": "sub-labflow-prod", "type": "subscription", "parent": "mg-labflow" },
    { "id": "rg-labflow-dev", "type": "resourceGroup", "parent": "sub-labflow-nonprod" },
    { "id": "rg-labflow-prod", "type": "resourceGroup", "parent": "sub-labflow-prod" },
    { "id": "app-labflow-dev", "type": "resource", "parent": "rg-labflow-dev",
      "region": "southeastasia", "tags": {} },
    { "id": "stlabflowdev01", "type": "resource", "parent": "rg-labflow-dev",
      "region": "eastasia", "tags": { "owner": "minh" } },
    { "id": "pgsql-labflow-prod", "type": "resource", "parent": "rg-labflow-prod",
      "region": "southeastasia", "tags": { "environment": "prod" } }
  ],
  "groupTags": {
    "rg-labflow-dev": { "owner": "cuong", "environment": "dev" },
    "rg-labflow-prod": { "owner": "an", "environment": "prod", "costCenter": "lab-01" }
  },
  "assignments": [
    { "who": "grp-platform", "role": "Contributor", "scope": "mg-labflow" },
    { "who": "grp-interns", "role": "Reader", "scope": "sub-labflow-nonprod" },
    { "who": "grp-interns", "role": "Contributor", "scope": "rg-labflow-dev" }
  ]
}</code></pre>
<p>Và chương trình vẽ cây, thành <code>02-tree.mjs</code>, rồi chạy <code>node 02-tree.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./hierarchy.json', import.meta.url), 'utf8'));
const byId = new Map(db.nodes.map((n) =&gt; [n.id, n]));
const children = (id) =&gt; db.nodes.filter((n) =&gt; n.parent === id);
// path from a node up to the root
const chain = (id) =&gt; (id ? [id, ...chain(byId.get(id).parent)] : []);

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/scope-overview');
function draw(id, depth) {
  const n = byId.get(id);
  const here = db.assignments.filter((a) =&gt; a.scope === id).map((a) =&gt; &#96;&#36;{a.who}=&#36;{a.role}&#96;);
  console.log(&#96;&#36;{'  '.repeat(depth)}&#36;{id} [&#36;{n.type}]&#36;{here.length ? '  &lt;- ' + here.join(', ') : ''}&#96;);
  for (const c of children(id)) draw(c.id, depth + 1);
}
draw('mg-root', 0);

for (const target of ['app-labflow-dev', 'pgsql-labflow-prod']) {
  console.log(&#96;&#92;neffective roles on &#36;{target}:&#96;);
  for (const a of db.assignments.filter((x) =&gt; chain(target).includes(x.scope)))
    console.log(&#96;  &#36;{a.who.padEnd(13)} &#36;{a.role.padEnd(12)} inherited from &#36;{a.scope}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/scope-overview
mg-root [managementGroup]
  mg-labflow [managementGroup]  &lt;- grp-platform=Contributor
    sub-labflow-nonprod [subscription]  &lt;- grp-interns=Reader
      rg-labflow-dev [resourceGroup]  &lt;- grp-interns=Contributor
        app-labflow-dev [resource]
        stlabflowdev01 [resource]
    sub-labflow-prod [subscription]
      rg-labflow-prod [resourceGroup]
        pgsql-labflow-prod [resource]

effective roles on app-labflow-dev:
  grp-platform  Contributor  inherited from mg-labflow
  grp-interns   Reader       inherited from sub-labflow-nonprod
  grp-interns   Contributor  inherited from rg-labflow-dev

effective roles on pgsql-labflow-prod:
  grp-platform  Contributor  inherited from mg-labflow</div>
<p>Nhìn hai khối cuối. Trên web app dev, nhóm intern có cả Reader (từ subscription) lẫn Contributor (từ resource group): quyền <strong>cộng dồn</strong>. Trên cơ sở dữ liệu prod, intern không có gì. Nhưng nhóm nền tảng có Contributor ở management group nên chạm được <em>cả hai</em>. Gán càng cao, tầm với càng rộng.</p>
<p>Mô phỏng chỉ giữ một luật: phép gán ở một phạm vi có hiệu lực cho mọi thứ bên dưới (<a href="https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview">trang scope</a>). Nó <strong>bỏ qua</strong> danh sách action của từng role, deny assignment (phép cấm), thành viên của group và điều kiện đi kèm.</p>

<h3>Resource group là đơn vị vòng đời</h3>
<p><strong>Vòng đời</strong> (lifecycle) nghĩa là: sinh ra cùng lúc, cập nhật cùng nhau, chết cùng lúc. Tài liệu Azure Resource Manager khuyên mọi tài nguyên trong một nhóm nên chung vòng đời. Các luật:</p>
<ul>
<li>Mỗi tài nguyên nằm trong <strong>đúng một</strong> nhóm. Nhóm không lồng trong nhóm.</li>
<li>Tài nguyên ở nhóm này vẫn nối được với tài nguyên ở nhóm khác. Ví dụ app ở <code>rg-labflow-dev</code> dùng mạng ở một nhóm mạng chung.</li>
<li>Tài nguyên trong một nhóm có thể ở <strong>region khác</strong> region của nhóm. Region của nhóm là nơi lưu <strong>metadata</strong> (dữ liệu mô tả về tài nguyên). Tài liệu khuyên để cùng nơi.</li>
<li>Xoá nhóm là xoá mọi tài nguyên bên trong. <strong>Không khôi phục được nhóm đã xoá.</strong> Một số loại tài nguyên có soft delete (xoá mềm, còn giữ một thời gian) nên có thể lấy lại, nhưng đừng trông chờ.</li>
<li>Muốn xoá nhóm chỉ cần quyền xoá <em>nhóm</em>, không cần quyền xoá từng tài nguyên trong đó.</li>
<li>Mỗi nhóm chứa tối đa 800 bản của một loại tài nguyên (theo cùng trang tổng quan; một số loại tài nguyên được miễn giới hạn này).</li>
</ul>
<p>Azure xoá một nhóm theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tài nguyên con</span><span class="lz-d">Những thứ nằm lồng bên trong tài nguyên khác bị xoá trước.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tài nguyên quản tài nguyên khác</span><span class="lz-d">Nhận ra qua thuộc tính <code>managedBy</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần còn lại</span><span class="lz-d">Xoá hết rồi nhóm mới biến mất.</span></div>
<div class="lz-step"><span class="lz-k">Nếu vướng</span><span class="lz-t">Lock, hoặc nhóm khác đang dùng</span><span class="lz-d">Resource lock (khoá chống xoá) phải gỡ trước (bài 1.3 và 1.5). Tài nguyên đang được nhóm khác dùng cũng làm lệnh xoá thất bại.</span></div>
</div>
<p><strong>Nối chéo nhóm có thể chặn lệnh xoá.</strong> Ví dụ trên <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group">trang delete-resource-group</a>: bạn không xoá được một virtual network có subnet (mạng con) đang được một máy ảo dùng. Giả sử mạng nằm ở <code>rg-network</code>, máy ảo nằm ở <code>rg-app</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">rg-app (giữ lại)</span><span class="lz-t">Máy ảo</span><span class="lz-d">Đang cắm vào subnet của mạng bên kia.</span></div>
<div class="lz-step"><span class="lz-k">rg-network (muốn xoá)</span><span class="lz-t">Virtual network + subnet</span><span class="lz-d">Xoá nhóm này có thể thất bại vì subnet còn người dùng.</span></div>
<div class="lz-step"><span class="lz-k">Cách gỡ</span><span class="lz-t">Bỏ chỗ dùng trước</span><span class="lz-d">Xoá máy ảo hoặc chuyển nó khỏi mạng đó, rồi mới xoá nhóm mạng.</span></div>
</div>

<h3>Chạy thử từng bước 3 — xem trước một lệnh xoá sẽ cuốn theo gì</h3>
<p>Lưu thành <code>03-delete-plan.mjs</code> cạnh <code>hierarchy.json</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./hierarchy.json', import.meta.url), 'utf8'));
const group = process.argv[2] ?? 'rg-labflow-dev';
const inside = db.nodes.filter((n) =&gt; n.type === 'resource' &amp;&amp; n.parent === group);

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview');
console.log(&#96;az group delete --name &#36;{group}   would delete &#36;{inside.length} resource(s) and the group:&#96;);
for (const r of inside) console.log(&#96;  DELETE &#36;{r.id.padEnd(18)} region=&#36;{r.region}&#96;);
const regions = new Set(inside.map((r) =&gt; r.region));
if (regions.size &gt; 1) console.log(&#96;note: &#36;{regions.size} different regions, still one group, still deleted together&#96;);
const outside = db.nodes.filter((n) =&gt; n.type === 'resource' &amp;&amp; n.parent !== group);
for (const r of outside) console.log(&#96;  keep   &#36;{r.id.padEnd(18)} (in &#36;{r.parent})&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview
az group delete --name rg-labflow-dev   would delete 2 resource(s) and the group:
  DELETE app-labflow-dev    region=southeastasia
  DELETE stlabflowdev01     region=eastasia
note: 2 different regions, still one group, still deleted together
  keep   pgsql-labflow-prod (in rg-labflow-prod)</div>
<p>Storage account nằm ở East Asia, web app ở Southeast Asia, vẫn chết cùng nhau vì chung nhóm. Region không phải hàng rào bảo vệ. Trên tài khoản thật, bước "xem trước" này là <code>az resource list --resource-group &lt;tên&gt; --output table</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cho database vào chung nhóm với app cho tiện".</strong> App dev bị xoá và dựng lại hằng ngày; dữ liệu thì phải sống nhiều năm. Chung nhóm nghĩa là một lệnh dọn app cuốn luôn database. Tránh: tách nhóm theo vòng đời, ví dụ <code>rg-labflow-prod-app</code> và <code>rg-labflow-prod-data</code>, và đặt lock cho nhóm dữ liệu.</p></div>

<h3>Chia resource group thế nào — bốn câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có xoá cùng lúc không?</div><div class="lz-nsub">Không ⇒ tách. Đây là câu quan trọng nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cùng người được sửa không?</div><div class="lz-nsub">Khác đội ⇒ tách, vì quyền hay được gán ở mức nhóm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cùng môi trường không?</div><div class="lz-nsub">Dev và prod luôn tách nhóm; tổ chức lớn tách cả subscription.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dùng chung cho nhiều dự án không?</div><div class="lz-nsub">Mạng, DNS, kho ảnh dùng chung ⇒ nhóm riêng, không ai dọn dự án mà xoá nhầm.</div></div></div>
</div>
<p>Liên tưởng: dọn phòng trọ, bạn không bỏ giấy khai sinh chung thùng với đồ sắp vứt, dù cả hai đều "của mình".</p>
<h4>Đổi ý thì chuyển được không?</h4>
<p>Được, bằng <code>az resource move</code>, nhưng không phải thao tác nhỏ:</p>
<ul>
<li>Chuyển làm <strong>đổi resource ID</strong> (địa chỉ đường dẫn), nên script và cấu hình ghi cứng ID cũ sẽ gãy.</li>
<li>Role gán trực tiếp trên tài nguyên không đi theo; phải gán lại.</li>
<li>Trong lúc chuyển, cả nhóm nguồn lẫn nhóm đích bị khoá tạo/sửa/xoá; tài liệu nói có thể tới bốn giờ.</li>
<li>Không phải loại tài nguyên nào cũng chuyển được; sang subscription khác thì hai bên phải cùng tenant.</li>
<li>Chuyển nhóm <em>không</em> đổi region của tài nguyên.</li>
</ul>
<p>Vì thế hãy nghĩ cách chia <em>trước</em> khi tạo.</p>

<h3>Đặt tên: một công thức, kèm luật của từng loại</h3>
<p>Cloud Adoption Framework (khung hướng dẫn đưa tổ chức lên cloud của Microsoft) gợi ý chữ viết tắt cho từng loại. Công thức dưới là <strong>quy ước của khoá này</strong>, ghép từ chữ viết tắt đó:</p>
<pre><code class="language-text">{loại}-{dự án}-{môi trường}-{region viết ngắn}-{số}
rg-labflow-dev-sea
kv-labflow-dev-sea
stlabflowdevsea01      (storage account không nhận gạch nối)</code></pre>
<table>
<thead><tr><th>Loại</th><th>Viết tắt</th><th>Độ dài · ký tự</th><th>Duy nhất trong</th></tr></thead>
<tbody>
<tr><td>Resource group</td><td><code>rg</code></td><td>1–90 · chữ, số, <code>_ - . ( )</code>, không kết thúc bằng dấu chấm</td><td>Subscription</td></tr>
<tr><td>Storage account</td><td><code>st</code></td><td>3–24 · chỉ chữ thường và số</td><td>Toàn Azure</td></tr>
<tr><td>Key Vault</td><td><code>kv</code></td><td>3–24 · chữ, số, gạch nối; bắt đầu bằng chữ; không hai gạch liền</td><td>Toàn Azure</td></tr>
<tr><td>Container registry</td><td><code>cr</code></td><td>5–50 · chỉ chữ và số</td><td>Toàn Azure</td></tr>
<tr><td>Web app · App Service plan</td><td><code>app</code> · <code>asp</code></td><td>Web app: 2–60, không bắt đầu/kết thúc bằng gạch nối</td><td>Tên web app duy nhất toàn Azure</td></tr>
<tr><td>Virtual network · AKS · PostgreSQL flexible server</td><td><code>vnet</code> · <code>aks</code> · <code>pgsql</code></td><td>Mỗi loại một luật — tra trang chính thức</td><td>—</td></tr>
</tbody>
</table>
<p><strong>"Duy nhất toàn Azure"</strong> giống tên đăng nhập trên mạng xã hội: người khác lấy rồi thì bạn không lấy được, vì tên đó thành một phần địa chỉ công khai.</p>

<h3>Chạy thử từng bước 4 — kiểm tên trước khi gõ lệnh</h3>
<p>Lưu thành <code>05-names.mjs</code>:</p>
<pre><code class="language-javascript">// A SUBSET of the rules on learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules
const RULES = {
  resourceGroup: { min: 1, max: 90, re: /^[&#92;p{L}&#92;p{N}_().-]*[&#92;p{L}&#92;p{N}_()-]$/u, scope: 'subscription' },
  storageAccount: { min: 3, max: 24, re: /^[a-z0-9]+$/, scope: 'global' },
  keyVault: { min: 3, max: 24, re: /^[a-zA-Z](?!.*--)[a-zA-Z0-9-]*[a-zA-Z0-9]$/, scope: 'global' },
  containerRegistry: { min: 5, max: 50, re: /^[a-zA-Z0-9]+$/, scope: 'global' },
};

function check(type, name) {
  const r = RULES[type];
  const problems = [];
  if (name.length &lt; r.min || name.length &gt; r.max) problems.push(&#96;length &#36;{name.length}, allowed &#36;{r.min}-&#36;{r.max}&#96;);
  if (!r.re.test(name)) problems.push('characters or shape not allowed');
  console.log(&#96;&#36;{problems.length ? 'NO ' : 'OK '} &#36;{type.padEnd(18)}&#36;{name.padEnd(30)}&#36;{problems.join('; ') || 'unique within: ' + r.scope}&#96;);
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules');
check('resourceGroup', 'rg-labflow-dev-sea');
check('resourceGroup', 'rg-labflow-dev.');
check('storageAccount', 'st-labflow-dev');
check('storageAccount', 'stlabflowdevsea01');
check('keyVault', 'kv-labflow-dev-southeastasia');
check('keyVault', 'kv-labflow-dev-sea');
check('containerRegistry', 'cr-labflow');
check('containerRegistry', 'crlabflow01');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules
OK  resourceGroup     rg-labflow-dev-sea            unique within: subscription
NO  resourceGroup     rg-labflow-dev.               characters or shape not allowed
NO  storageAccount    st-labflow-dev                characters or shape not allowed
OK  storageAccount    stlabflowdevsea01             unique within: global
NO  keyVault          kv-labflow-dev-southeastasia  length 28, allowed 3-24
OK  keyVault          kv-labflow-dev-sea            unique within: global
NO  containerRegistry cr-labflow                    characters or shape not allowed
OK  containerRegistry crlabflow01                   unique within: global</div>
<p>Dòng Key Vault đáng chú ý: tên đúng công thức nhưng viết đủ chữ <code>southeastasia</code> thì dài 28 ký tự, quá 24. Vì vậy đội nào cũng có bảng viết tắt region. Mô phỏng chỉ kiểm độ dài và ký tự của bốn loại; nó <strong>không</strong> biết tên đã có người dùng chưa, và Azure còn có luật khác. Tên tài nguyên phần lớn <em>không đổi được sau khi tạo</em> (muốn đổi thường phải tạo mới), nên kiểm trước.</p>

<h3>Tag: nhãn để tìm, tính tiền và chịu trách nhiệm</h3>
<p><strong>Tag</strong> (nhãn khoá=giá trị) giống miếng dán trên thùng đồ: "của ai, môi trường nào, tiền tính cho đâu". Luật theo trang chính thức:</p>
<ul>
<li>Tối đa 50 cặp trên mỗi tài nguyên, resource group hoặc subscription (một số loại ít hơn).</li>
<li>Tên tag tối đa 512 ký tự, giá trị 256; riêng storage account tên tag tối đa 128.</li>
<li>Tên tag <strong>không</strong> phân biệt hoa thường khi thao tác; giá trị <strong>có</strong> phân biệt. <code>Prod</code> và <code>prod</code> là hai giá trị khác nhau trong báo cáo.</li>
<li>Tên tag không chứa <code>&lt; &gt; % &amp; &#92; ? /</code>.</li>
<li>Tài nguyên <strong>không thừa hưởng</strong> tag của resource group hay subscription. Muốn tự lan xuống thì dùng Azure Policy (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>). Riêng báo cáo chi phí còn có tag inheritance của Cost Management (xem câu phỏng vấn 3).</li>
</ul>
<table>
<thead><tr><th></th><th>Phép gán quyền (RBAC)</th><th>Tag</th></tr></thead>
<tbody>
<tr><td>Đặt ở resource group</td><td>Chảy xuống mọi tài nguyên</td><td>Chỉ nằm trên nhóm</td></tr>
<tr><td>Quên đặt ở tài nguyên con</td><td>Vẫn có quyền từ trên</td><td>Tài nguyên không có nhãn</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 5 — soát tag</h3>
<p>Đội quy định ba tag bắt buộc: <code>owner</code>, <code>environment</code>, <code>costCenter</code> (mã nơi chịu chi phí). Lưu thành <code>04-tag-audit.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./hierarchy.json', import.meta.url), 'utf8'));
const REQUIRED = ['owner', 'environment', 'costCenter'];

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/tag-resources');
let bad = 0;
for (const r of db.nodes.filter((n) =&gt; n.type === 'resource')) {
  const own = r.tags;
  const missing = REQUIRED.filter((k) =&gt; !(k in own));
  const onGroup = missing.filter((k) =&gt; k in (db.groupTags[r.parent] ?? {}));
  if (missing.length) bad++;
  console.log(&#96;&#36;{r.id.padEnd(18)} missing: &#36;{missing.join(', ') || '-'}&#96;);
  if (onGroup.length) console.log(&#96;&#36;{''.padEnd(18)} (the group has &#36;{onGroup.join(', ')} - that does not count)&#96;);
}
console.log(&#96;&#36;{bad} resource(s) fail the tag rule&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/tag-resources
app-labflow-dev    missing: owner, environment, costCenter
                   (the group has owner, environment - that does not count)
stlabflowdev01     missing: environment, costCenter
                   (the group has environment - that does not count)
pgsql-labflow-prod missing: owner, costCenter
                   (the group has owner, costCenter - that does not count)
3 resource(s) fail the tag rule</div>
<p>Cả ba tài nguyên đều trượt, dù nhóm của chúng trông "đã gắn tag rồi". Chương trình đặt mã thoát 1 khi có lỗi, nên bỏ vào pipeline được: có lỗi thì dừng.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu (tình huống giả định).</strong> Một người ghi tag <code>db=postgres://admin:matkhau@…</code> "để đội khỏi hỏi". Tag được lưu <strong>dạng văn bản thuần (plain text)</strong>, không được che hay bảo vệ như bí mật, và tài liệu dặn không đặt giá trị nhạy cảm vào đó. Một tài khoản chỉ có Reader bị lộ là đủ đọc nhãn, nên kẻ xấu lấy được mật khẩu mà không cần quyền ghi. Phòng: bí mật để trong Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>), tag chỉ chứa thông tin quản lý, và đã lỡ ghi thì đổi mật khẩu chứ không chỉ xoá tag.</p></div>

<h3>Region và availability zone: chỗ Azure khác</h3>
<p><strong>Region</strong> là tên bạn gõ vào <code>--location</code>. <strong>Availability zone</strong> (vùng sẵn sàng) là một nhóm logic gồm một hay nhiều trung tâm dữ liệu tách biệt vật lý trong region. Một vài region bạn hay gặp (đọc trang danh sách ngày 08/12/2026):</p>
<table>
<thead><tr><th>Tên gõ lệnh</th><th>Số zone</th><th>Region cặp</th></tr></thead>
<tbody>
<tr><td><code>southeastasia</code></td><td>3</td><td>East Asia</td></tr>
<tr><td><code>eastasia</code></td><td>3</td><td>Southeast Asia</td></tr>
<tr><td><code>japaneast</code></td><td>3</td><td>Japan West</td></tr>
<tr><td><code>malaysiawest</code></td><td>3</td><td>Không có</td></tr>
</tbody>
</table>
<p>Có <em>ba kiểu đặt</em> một tài nguyên với zone:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Regional / nonzonal (không chọn zone)</div><div class="lz-nsub">Azure đặt ở zone nào trong region cũng được. Bạn không biết, và không được hứa là chịu được hỏng zone.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Zonal (ghim một zone)</div><div class="lz-nsub">Bạn chọn đúng một zone, ví dụ máy ảo tạo với <code>--zone 1</code>. Zone đó hỏng thì tài nguyên đó hỏng.</div></div></div>
<div class="lz-node"><span class="lz-badge">Z</span><div class="lz-nbody"><div class="lz-ntitle">Zone-redundant (trải nhiều zone)</div><div class="lz-nsub">Chính dịch vụ nhân bản hoặc chia qua nhiều zone. Có hay không tuỳ dịch vụ, gói và region.</div></div></div>
</div>
<p>Hai điều người học AWS hay bỏ sót:</p>
<ul>
<li><strong>Số zone là số logic.</strong> "Zone 1" của subscription này có thể không phải cùng toà nhà với "zone 1" của subscription khác.</li>
<li><strong>Region cặp không tự sao lưu giùm bạn.</strong> Chỉ một số ít dịch vụ dùng cặp region (ví dụ lưu trữ kiểu GRS — nhân bản sang region khác, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">bài 6.2</a>). Nhiều region không có cặp.</li>
</ul>

<h3>Chạy thử từng bước 6 — ba cách đặt, một zone hỏng</h3>
<p>Phép tính nhỏ, giả định ghi ngay dòng đầu. Lưu thành <code>06-zones.mjs</code>:</p>
<pre><code class="language-javascript">// Back-of-the-envelope: which instances survive when ONE zone fails?
const plans = [
  { name: 'regional (no zone chosen)', zones: [null, null, null] },
  { name: 'zonal, all in zone 1', zones: [1, 1, 1] },
  { name: 'spread over zones 1,2,3', zones: [1, 2, 3] },
];

console.log('MÔ PHỎNG (không phải Azure thật) — giả định: 3 bản chạy thay nhau được, zone 1 hỏng');
for (const p of plans) {
  if (p.zones.includes(null)) {
    console.log(&#96;&#36;{p.name.padEnd(27)} survivors: unknown - Azure may put them in any zone&#96;);
    continue;
  }
  const alive = p.zones.filter((z) =&gt; z !== 1).length;
  console.log(&#96;&#36;{p.name.padEnd(27)} survivors: &#36;{alive}/&#36;{p.zones.length}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — giả định: 3 bản chạy thay nhau được, zone 1 hỏng
regional (no zone chosen)   survivors: unknown - Azure may put them in any zone
zonal, all in zone 1        survivors: 0/3
spread over zones 1,2,3     survivors: 2/3</div>
<p>Ba máy cùng zone 1 thì "có ba máy" cũng như một. Trải ba zone thì còn hai — <em>nếu</em> có thứ chia request sang máy sống, và database không nằm riêng ở zone chết. Chi tiết co giãn và SLA (cam kết mức sẵn sàng) ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-2-vmss">bài 4.2</a>.</p>

<h3>Lab trên tài khoản của bạn — một nhóm, hai region, rồi xoá</h3>
<p>Cần lab ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: đã có <strong>ngân sách và cảnh báo chi phí</strong>, đã <code>az login</code>. Lab chỉ tạo một managed identity (danh tính do Azure quản) và một mạng ảo; vẫn kiểm trang giá trước, và dọn ngay khi xong. Gõ từng dòng, đọc kết quả rồi mới gõ tiếp:</p>
<p>Các lệnh viết cho shell kiểu bash (macOS, Linux, hoặc Git Bash/WSL trên Windows).</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Mình đang ở tenant và subscription nào?</span>
az account show --query "{subscription:name, tenantId:tenantId, user:user.name}" --output table
az account list --output table

<span class="tok-comment"># 1. (tuỳ chọn, chỉ đọc) cây management group — có thể bị từ chối quyền, đó là bình thường</span>
az account management-group list --output table

<span class="tok-comment"># 2. Thùng riêng cho bài, đủ ba tag</span>
az group create --name rg-labflow-tree --location southeastasia --tags owner=cuong environment=lab costCenter=learning

<span class="tok-comment"># 3. Đăng ký hai resource provider (phần API của dịch vụ) nếu chưa có</span>
az provider register --namespace Microsoft.ManagedIdentity --wait
az provider register --namespace Microsoft.Network --wait

<span class="tok-comment"># 4. Hai tài nguyên ở HAI region, cùng một nhóm, cố ý không gắn tag</span>
az identity create --name id-labflow-tree --resource-group rg-labflow-tree --location southeastasia
az network vnet create --name vnet-labflow-tree --resource-group rg-labflow-tree --location eastasia --address-prefixes 10.20.0.0/16

<span class="tok-comment"># 5. Tag của nhóm có chảy xuống không?</span>
az resource list --resource-group rg-labflow-tree --query "[].{name:name, location:location, tags:tags}" --output json

<span class="tok-comment"># 6. Gắn tag cho một tài nguyên, kiểu Merge (giữ tag đang có)</span>
ID=$(az network vnet show --name vnet-labflow-tree --resource-group rg-labflow-tree --query id --output tsv)
echo "$ID"
az tag update --resource-id "$ID" --operation Merge --tags owner=cuong environment=lab costCenter=learning

<span class="tok-comment"># 7. Số zone logic của subscription bạn ứng với zone vật lý nào</span>
az account list-locations --query "[?name=='southeastasia'].availabilityZoneMappings" --output json

<span class="tok-comment"># 8. DỌN: xem trong thùng có gì, rồi xoá</span>
az resource list --resource-group rg-labflow-tree --output table
az group delete --name rg-labflow-tree
az group exists --name rg-labflow-tree</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> bước 0 hiện đúng subscription học tập; bước 5 có hai tài nguyên ở hai region và <em>không</em> mang ba tag của nhóm (nếu có tag, tổ chức của bạn đang có Azure Policy tự gắn); bước 6 in ra một đường dẫn bắt đầu bằng <code>/subscriptions/</code>; bước 7 liệt kê các cặp <code>logicalZone</code> / <code>physicalZone</code>; bước 8 hỏi xác nhận rồi lệnh cuối trả <code>false</code>. <strong>Đạt khi:</strong> bạn chỉ được trên đường dẫn ở bước 6 đâu là subscription, đâu là nhóm, đâu là tài nguyên, và nhóm đã biến mất.</p></div>

<h3>cuongthai.com hôm nay — và khi nào chưa cần cây này</h3>
<p>cuongthai.com chạy frontend, backend, PostgreSQL, Redis bằng Docker Compose trên <strong>một</strong> VPS. Nói theo ngôn ngữ bài này: mọi thứ nằm chung một "thùng", một quyền truy cập, một vòng đời.</p>
<div class="note-ct"><p><strong>Chuyện đã xảy ra:</strong> cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Thứ tạm bợ (cache) và thứ quý (dữ liệu) chung một chỗ thì chung số phận. Cách làm hiện tại: build ảnh ở máy nhà, VPS chỉ kéo về và tráo container.</p></div>
<p>Đó cũng là câu hỏi số 1 khi chia resource group: hai thứ này có đáng chung số phận không? Với một người, một VPS, một môi trường: <strong>chưa cần</strong> management group hay nhiều subscription; một script và một thư mục gọn là đủ. Cây phân cấp đáng dùng khi có nhiều người với quyền khác nhau, nhiều môi trường phải tách, hoặc nhiều nơi phải trả tiền riêng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tách subscription</strong> giữa production và non-production; management group gom chúng lại để áp luật chung.</li>
<li><strong>Quyền gán cho group</strong> của Entra ID, không gán cho từng người. Người vào hay ra đội chỉ đổi thành viên group.</li>
<li><strong>Intern</strong> thường nhận Reader hoặc Contributor trên một resource group trong tenant của khách. Bị từ chối ở chỗ khác là đúng thiết kế, không phải lỗi.</li>
<li><strong>Mọi tài nguyên có tag</strong> chủ sở hữu, môi trường, chi phí; Azure Policy chặn hoặc bổ sung khi thiếu.</li>
<li><strong>Báo cáo chi phí dùng thêm <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">tag inheritance</a></strong> khi tài khoản thanh toán là EA, MCA hoặc MPA (Azure plan): tag của billing, subscription, resource group được áp vào <em>bản ghi chi phí</em>, còn tag trên tài nguyên không đổi.</li>
<li><strong>Quy ước tên viết thành tài liệu</strong> trong repo, và hạ tầng viết thành mã (<a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">Terraform azurerm</a> hoặc Bicep) để tên và tag không phụ thuộc trí nhớ.</li>
<li><strong>Ngân sách và cảnh báo theo subscription</strong> (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Resource group dùng để làm gì?"</strong><br>Trả lời mẫu: thùng chứa bắt buộc, gom tài nguyên chung vòng đời; gán quyền và xem chi phí theo nhóm được; xoá nhóm là xoá hết bên trong.<br><em>Hỏi tiếp — vì sao không để database chung nhóm với web app?</em> Vì vòng đời khác nhau: dọn app không được đụng dữ liệu.<br><em>Lỗi hay gặp:</em> "giống thư mục để cho gọn", không nói gì tới xoá và quyền.</p>
<p><strong>Câu 2 (intern/fresher): "Tenant khác subscription thế nào?"</strong><br>Trả lời mẫu: tenant là không gian danh tính trong Entra ID; subscription là ranh giới tạo, quản lý, tính tiền tài nguyên và tin đúng một tenant. Một tenant có thể có nhiều subscription.<br><em>Hỏi tiếp — vì sao chuyển subscription sang tenant khác lại nguy hiểm?</em> Phép gán quyền cũ không đi theo, người dùng mất quyền.<br><em>Lỗi hay gặp:</em> "tenant là tài khoản trả tiền". Hoá đơn do <strong>billing account</strong> (trong Cost Management + Billing) quản, tách với tenant và cây management group; một billing account có thể trả cho nhiều subscription.</p>
<p><strong>Câu 3 (1–2 năm): "Bạn gắn tag ở resource group nhưng báo cáo chi phí vẫn thiếu tag. Vì sao?"</strong><br>Trả lời mẫu: tài nguyên không thừa hưởng tag; có ba hướng. (1) Gắn tag trên từng tài nguyên. (2) Dùng Azure Policy để kế thừa hoặc bắt buộc tag, tức tag trên tài nguyên thật sự được ghi. (3) Nếu chỉ cần báo cáo chi phí và tài khoản thanh toán là EA, MCA hoặc MPA (Azure plan), bật <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">Tag inheritance</a> trong Cost Management: tag của billing, subscription, resource group được áp vào <em>bản ghi chi phí</em>, không sửa tag trên tài nguyên. Tài nguyên vẫn không thừa hưởng tag.<br><em>Hỏi tiếp — vì sao quyền thì thừa hưởng còn tag thì không?</em> Quyền được xét theo phạm vi cha con; tag là thuộc tính lưu trên chính đối tượng. Phải nhớ đó là hai cơ chế riêng.<br><em>Lỗi hay gặp:</em> khẳng định "tag tự chảy xuống".</p>
<p><strong>Câu 4 (3+ năm): "Thiết kế phân cấp cho một khách có ba sản phẩm, mỗi sản phẩm có dev và prod."</strong><br>Trả lời mẫu: hỏi trước về ai trả tiền, ai được sửa, yêu cầu tuân thủ. Một hướng: management group theo mức môi trường hoặc theo đơn vị; subscription tách prod và non-prod; resource group theo sản phẩm và vòng đời; quyền gán cho group ở phạm vi thấp nhất đủ dùng.<br><em>Hỏi tiếp — vì sao không gán Owner ở management group cho đội DevOps cho nhanh?</em> Vì quyền đó chảy xuống mọi subscription; một tài khoản bị chiếm là mất cả cây.<br><em>Lỗi hay gặp:</em> vẽ ngay sơ đồ mà không hỏi yêu cầu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Không cần tài khoản Azure. Dùng <code>hierarchy.json</code>, <code>02-tree.mjs</code>, <code>03-delete-plan.mjs</code>, <code>04-tag-audit.mjs</code> ở trên, để chung một thư mục (Node 22 trở lên).</p>
<div class="callout ok"><ol>
<li>Chạy <code>node 04-tag-audit.mjs</code>. Với mỗi dòng <code>missing</code>, nói thành lời vì sao tag của nhóm không cứu được.</li>
<li>Sửa <code>tags</code> của ba tài nguyên trong <code>hierarchy.json</code> cho đủ <code>owner</code>, <code>environment</code>, <code>costCenter</code>.</li>
<li>Thêm một Key Vault <code>kv-labflow-dev</code> vào <code>rg-labflow-dev</code> (đủ tag), chạy <code>node 03-delete-plan.mjs</code>. Quyết định: nó có nên chết cùng web app không?</li>
<li>Chạy <code>node 03-delete-plan.mjs rg-labflow-prod</code> và viết một câu: ai trong <code>assignments</code> với tới được nhóm này, từ đâu (kiểm bằng <code>02-tree.mjs</code>).</li>
</ol><p><strong>Đạt khi:</strong> <code>04-tag-audit.mjs</code> in <code>0 resource(s) fail the tag rule</code> với mã thoát 0, và kế hoạch xoá nhóm dev liệt kê ba tài nguyên.</p></div>
<h4>✅ Lời giải bước 1, 3, 4 (làm xong mới đọc)</h4>
<p>Output dưới đây chạy trên một bản sao đã làm xong bước 2 và đã thêm Key Vault; giá trị tag của bạn có thể khác.</p>
<div class="out">$ node 04-tag-audit.mjs
MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/tag-resources
app-labflow-dev    missing: -
stlabflowdev01     missing: -
pgsql-labflow-prod missing: -
kv-labflow-dev     missing: -
0 resource(s) fail the tag rule
exit code: 0

$ node 03-delete-plan.mjs
MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview
az group delete --name rg-labflow-dev   would delete 3 resource(s) and the group:
  DELETE app-labflow-dev    region=southeastasia
  DELETE stlabflowdev01     region=eastasia
  DELETE kv-labflow-dev     region=southeastasia
note: 2 different regions, still one group, still deleted together
  keep   pgsql-labflow-prod (in rg-labflow-prod)

$ node 03-delete-plan.mjs rg-labflow-prod
MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/management/overview
az group delete --name rg-labflow-prod   would delete 1 resource(s) and the group:
  DELETE pgsql-labflow-prod region=southeastasia
  keep   app-labflow-dev    (in rg-labflow-dev)
  keep   stlabflowdev01     (in rg-labflow-dev)
  keep   kv-labflow-dev     (in rg-labflow-dev)</div>
<ul>
<li><strong>Bước 1:</strong> tag trong <code>groupTags</code> nằm trên resource group và không tự sang tài nguyên. Chương trình chỉ tính tag ghi trên chính tài nguyên, giống Azure, nên dòng <code>missing</code> vẫn hiện dù nhóm đã có tag đó. (Output của bước 1 là lần chạy trước khi sửa, ở mục "Chạy thử từng bước 5".)</li>
<li><strong>Bước 3:</strong> kế hoạch xoá nhóm dev thành 3 tài nguyên. Key Vault có nên chết cùng web app không? Nếu nó giữ bí mật phải sống lâu hơn app thì tách sang nhóm khác. Nếu nó chỉ phục vụ môi trường dev và dựng lại được thì chung nhóm cũng được.</li>
<li><strong>Bước 4:</strong> trong mô phỏng, chỉ <code>grp-platform</code> với tới <code>rg-labflow-prod</code>, bằng role Contributor thừa hưởng từ <code>mg-labflow</code>. <code>grp-interns</code> chỉ được gán ở nhánh non-prod. Kiểm ở khối <code>effective roles on pgsql-labflow-prod</code> của <code>02-tree.mjs</code>.</li>
</ul>
<p>Giữ lại cây này: nó là nguyên liệu cho Mốc dự án 1 ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-6-lab">bài lab chương 1</a>. Thay LabFlow bằng đề tài của bạn.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Tenant (không gian danh tính của một tổ chức)</span><span class="v">Nơi Entra ID giữ user, group, ứng dụng.</span></div>
<div class="kv"><span class="k">Management group (nhóm quản lý)</span><span class="v">Tầng gom subscription để gán quyền và luật một lần.</span></div>
<div class="kv"><span class="k">Subscription (gói đăng ký)</span><span class="v">Ranh giới tạo, quản lý và tính tiền tài nguyên.</span></div>
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Thùng chứa theo vòng đời; xoá thùng là xoá đồ.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Vị trí trên cây mà một phép gán hay luật áp vào.</span></div>
<div class="kv"><span class="k">Tag (nhãn khoá=giá trị)</span><span class="v">Thông tin quản lý gắn trên đối tượng, không tự thừa hưởng.</span></div>
<div class="kv"><span class="k">Availability zone (vùng sẵn sàng)</span><span class="v">Nhóm trung tâm dữ liệu tách biệt vật lý trong một region.</span></div>
<div class="kv"><span class="k">Zone-redundant (dự phòng qua nhiều zone)</span><span class="v">Dịch vụ tự nhân bản hoặc chia qua nhiều zone.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cây là tenant → management group → subscription → resource group → resource.</li>
<li>Quyền gán ở trên chảy xuống dưới; tag thì không.</li>
<li>Subscription gần với AWS account; nó tin đúng một tenant.</li>
<li>Chia resource group theo vòng đời, vì xoá nhóm là xoá hết và không khôi phục được nhóm.</li>
<li>Kiểm luật tên trước khi tạo; không bao giờ để bí mật trong tag.</li>
<li>Muốn chịu được hỏng zone thì phải chủ động chọn cách trải zone; region cặp không tự lo thay.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/management-groups/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Management groups overview</span><span class="lc-sub">Nhóm gốc, giới hạn độ sâu, một cha, chuyển subscription.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Azure Resource Manager overview</span><span class="lc-sub">Bốn phạm vi và các luật của resource group.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete resource groups and resources</span><span class="lc-sub">Thứ tự xoá, lock, chuyện khôi phục.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/move-resource-group-and-subscription" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Move resources</span><span class="lc-sub">Cái gì đổi, cái gì gãy khi chuyển nhóm hoặc subscription.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Tag resources</span><span class="lc-sub">Giới hạn, hoa thường, cảnh báo không để dữ liệu nhạy cảm.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Group and allocate costs using tag inheritance</span><span class="lc-sub">Tag của billing, subscription, resource group được áp vào bản ghi chi phí như thế nào.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Resource name rules</span><span class="lc-sub">Độ dài, ký tự và phạm vi duy nhất của từng loại.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/azure-best-practices/resource-abbreviations" target="_blank" rel="noopener">
  <span class="lc-ico">✂️</span>
  <span class="lc-body"><span class="lc-title">Abbreviation recommendations</span><span class="lc-sub">Chữ viết tắt gợi ý cho từng loại tài nguyên.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Availability zones overview</span><span class="lc-sub">Zonal, zone-redundant, nonzonal và ánh xạ zone logic.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/reliability/regions-list" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure regions list</span><span class="lc-sub">Region nào có zone, có cặp.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/accounts" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS and Azure accounts compared</span><span class="lc-sub">Account, OU, Organizations bên cạnh subscription, management group, tenant.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Azure Resource Manager: portal, CLI, ARM API — one control plane|||1.3 — Azure Resource Manager: portal, CLI, ARM API — một mặt phẳng điều khiển",
      slug: "azd-1-3-arm",
      type: "LESSON",
      isFreePreview: true,
      description: "Mọi thao tác quản lý Azure đi qua ARM: đọc request, lọc đầu ra az bằng --query, truy ai đã làm gì trong Activity log và chống xoá nhầm bằng resource lock.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Azure Resource Manager</span>
<h2>Portal, CLI and pipeline all knock on the same door: Azure Resource Manager</h2>
<p class="lead">This lesson answers: where a request goes when you click in the portal or type <code>az</code>; how to read JSON results with <code>--query</code>; where to ask "who deleted it?"; and how to stop accidental deletion. Afterwards you can read an ARM request, filter CLI output, trace an operation in the Activity log and place a resource lock without breaking your team's work.</p>

<h3>Two questions in your first week (hypothetical)</h3>
<p>On Tuesday morning your mentor writes: "Last night a LabFlow storage account (a file store) disappeared. Find out who deleted it. Then lock that resource group for me."</p>
<p>Both jobs sound small. To do them you need one fact: every <strong>management</strong> operation on Azure goes through the same service. Because there is one door, there is one place to keep the book (Activity log) and one place to block (locks).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-4-tracing">AWS 10.4 — tracing and auditing: X-Ray, CloudTrail, Config</a>: the cloud records management API calls so you can answer "who did what, and when". This lesson does not repeat that; it shows where Azure differs. You may also have met the name "Azure Activity Log" in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-4-cloud">the cloud logs lesson</a> (awareness level).</p></div>

<table>
<thead><tr><th>What you know from AWS</th><th>On Azure</th><th>The difference to remember</th></tr></thead>
<tbody>
<tr><td>Each service has its own API and endpoint</td><td>Management operations go through <strong>Azure Resource Manager</strong> (ARM) at <code>management.azure.com</code></td><td>One address, one style of resource path, one place where permissions are checked</td></tr>
<tr><td>AWS CLI, <code>--query</code> (JMESPath)</td><td>Azure CLI (<code>az</code>), also <code>--query</code> with JMESPath</td><td>The filter syntax is familiar; the field names are not</td></tr>
<tr><td>CloudTrail</td><td><strong>Activity log</strong></td><td>Same: CloudTrail Event history also keeps 90 days. Different: CloudTrail Event history includes read management events, while the Activity log usually does not record reads</td></tr>
<tr><td>Termination protection switched on per resource type or stack</td><td><strong>Resource lock</strong></td><td>One common mechanism, set on a subscription, resource group or resource, inherited downwards</td></tr>
</tbody>
</table>

<h3>ARM is Azure's single service counter</h3>
<p>Picture a government office with <strong>one counter</strong>. You may file by web, by phone or through a messenger; every request lands at that counter. The clerk checks your ID, checks whether you may ask for this, and only then passes it to the right department.</p>
<p>The official page puts it briefly: ARM is the deployment and management service for Azure; when you send a request through any API, tool or SDK (programming library), ARM receives it, <strong>authenticates</strong> it (who you are) and <strong>authorizes</strong> it (what you may do), then forwards it to the matching Azure service. Everything available in the portal is also available through PowerShell, the Azure CLI, REST APIs and SDKs.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Tool</span><span class="lz-t">portal, az, SDK, pipeline</span><span class="lz-d">All of them build an HTTPS (encrypted web) request.</span></div>
<div class="lz-step"><span class="lz-k">2 · Badge</span><span class="lz-t">An Entra ID token</span><span class="lz-d">A time-limited proof issued by Microsoft Entra ID, sent with the request.</span></div>
<div class="lz-step"><span class="lz-k">3 · Counter</span><span class="lz-t">ARM checks</span><span class="lz-d">Who are you? Does Azure RBAC (role-based access) allow it? Does a lock or Azure Policy (configuration rules) forbid it?</span></div>
<div class="lz-step"><span class="lz-k">4 · Department</span><span class="lz-t">Resource provider</span><span class="lz-d">The service that supplies that resource type, for example Microsoft.Storage, does the work.</span></div>
<div class="lz-step"><span class="lz-k">5 · Book</span><span class="lz-t">Activity log</span><span class="lz-d">Create, update, delete and action operations are recorded with caller and result.</span></div>
</div>
<p>The diagram is simplified. It shows <em>which checkpoints exist</em>; it does not claim an internal order between locks and Policy.</p>
<p>A <strong>resource provider</strong> is the set of REST operations for one service. A resource type reads <code>provider/type</code>, for example <code>Microsoft.Network/virtualNetworks</code>. A subscription must be <strong>registered</strong> for a provider before using it. The portal usually registers for you, ARM template or Bicep deployments register the providers they declare, and supporting resources may need manual registration. (Do not confuse ARM, the service, with an ARM template, a file: an ARM template is a JSON file declaring the resources you want, sent to ARM to carry out; Bicep is a more concise language that is translated into an ARM template — <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">lesson 10.1</a>.) Check and register (needs the <code>/register/action</code> permission, included in Contributor and Owner):</p>
<pre><code class="language-bash">az provider show --namespace Microsoft.Network --query registrationState --output tsv
az provider register --namespace Microsoft.Network</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure sign-in) — on your machine you should see:</strong> the first command prints the provider's registration state. Run the second only if it is not registered yet. <strong>Done when</strong> the first command prints <code>Registered</code>.</p></div>

<h3>Control plane is not data plane</h3>
<p>The <strong>control plane</strong> is where you <em>manage</em> resources: create, reconfigure, delete. The <strong>data plane</strong> is where you <em>use</em> them: read and write files, run SQL, sign in to a virtual machine.</p>
<p>Analogy: the building management allocates, changes and takes back flats (control). Opening the fridge in your flat happens inside it (data) — nobody goes through management for that.</p>
<table>
<thead><tr><th>Action</th><th>Plane</th><th>Where it goes</th></tr></thead>
<tbody>
<tr><td>Create a storage account</td><td>Control</td><td><code>management.azure.com</code> (ARM)</td></tr>
<tr><td>Read or write a blob (file) in the account</td><td>Data</td><td>Its own address, like <code>https://myaccount.blob.core.windows.net</code></td></tr>
<tr><td>Create a database server</td><td>Control</td><td>ARM</td></tr>
<tr><td>Run <code>DELETE FROM</code> in the database</td><td>Data</td><td>Straight to the database server, with a database account</td></tr>
<tr><td>RDP (remote desktop) or SSH into a virtual machine</td><td>Data</td><td>Straight to the machine</td></tr>
</tbody>
</table>
<p>This is the most important border in the lesson. The locks and Activity log below belong to the <strong>control plane</strong>. One interesting line in the documentation: even while the control plane is unavailable, you can still reach the data plane of your resources — the lights stay on when the building office is closed.</p>

<h3>Anatomy of an ARM request</h3>
<p>A <strong>REST API</strong> calls a service over HTTP: a verb plus an address. This is the request that creates (or updates) a resource group according to the REST reference:</p>
<pre><code class="language-text">PUT https://management.azure.com/subscriptions/{subscriptionId}/resourcegroups/{resourceGroupName}?api-version=2021-04-01
Authorization: Bearer &lt;token&gt;
Content-Type: application/json

{ "location": "southeastasia" }</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">PUT / GET / PATCH / POST / DELETE (HTTP verbs)</span><span class="v">PUT creates or replaces; GET reads; PATCH changes part; POST triggers an action (list keys, restart); DELETE removes.</span></div>
<div class="kv"><span class="k">management.azure.com (endpoint)</span><span class="v">The ARM address of public Azure; government and regional clouds use other addresses.</span></div>
<div class="kv"><span class="k">/subscriptions/…/resourcegroups/… (resource path)</span><span class="v">The scope you learnt to read in lesson 1.2.</span></div>
<div class="kv"><span class="k">api-version</span><span class="v">Required. Providers release new versions as they add features; pinning a date keeps behaviour from changing under you.</span></div>
<div class="kv"><span class="k">Authorization: Bearer</span><span class="v">Whoever holds the token can use it until it expires — never paste it into chat or logs.</span></div>
</div>
<p><code>PUT</code> describes the <em>state you want</em>: the first send creates (201), a repeat updates (200). That is why running <code>az group create</code> twice does not give you two groups.</p>
<div class="callout warn"><p>"Sending again is harmless" is only true when the content is the same. A PUT with missing or different configuration can <strong>change</strong> a running resource. Before re-running a create command on an existing resource, look at its current state with <code>show</code>.</p></div>

<h3>Step-by-step run 1 — ask the Azure CLI itself</h3>
<p>This program calls real <code>az … --help</code> on the authoring machine with an empty configuration folder: no sign-in, nothing created. Save it as <code>01-az-help.mjs</code>; you need the Azure CLI (<a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>). It runs on macOS/Linux; on Windows Node cannot launch <code>az</code> this way, so type the three <code>$</code> commands from the output yourself.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const start of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(start));
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]); j++) console.log(lines[j]);
  }
  console.log('');
}

show('rest', '    --uri --url', '    --method');
show('lock create', '    --lock-type', '    --resource-group');
show('monitor activity-log list', '    --max-events', '    --caller', '    --offset');</code></pre>
<div class="out">$ az rest --help
    --uri --url -u         [Required] : Request URL. If it doesn't start with a host, CLI assumes it
                                        as an Azure resource ID and prefixes it with the ARM
                                        endpoint of the current cloud shown by &#96;az cloud show
                                        --query endpoints.resourceManager&#96;. Common token
                                        {subscriptionId} will be replaced with the current
                                        subscription ID specified by &#96;az account set&#96;.
    --method -m                       : HTTP request method.  Allowed values: delete, get, head,
                                        options, patch, post, put.  Default: get.

$ az lock create --help
    --lock-type -t  [Required] : The type of lock restriction.  Allowed values: CanNotDelete,
                                 ReadOnly.
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az monitor activity-log list --help
    --max-events        : Maximum number of records to return.  Default: 50.
    --caller            : Caller to query for, such as an e-mail address or service principal ID.
    --offset            : Time offset of the query range, in ##d##h format.  Default: 6h.</div>
<p>Three things to keep. <code>az rest</code> sends an ARM request directly, and if the address has no host the CLI prefixes the ARM address. There are exactly two lock types: <code>CanNotDelete</code> and <code>ReadOnly</code>. And <code>activity-log list</code> by default looks back only <strong>6 hours</strong> and returns at most <strong>50</strong> records.</p>

<h3>Step-by-step run 2 — a miniature service counter (simulation)</h3>
<p>You cannot see inside ARM, so we build a small Node server on <code>127.0.0.1</code> that acts out the checkpoints. Three imaginary people: <code>an</code> is Reader (view only), <code>binh</code> is Contributor (create/delete resources, no access management), <code>chi</code> is Owner (everything). Save <code>arm-world.json</code>:</p>
<pre><code class="language-json">{
  "tokens": { "token-an": "an", "token-binh": "binh", "token-chi": "chi" },
  "roles": { "an": "Reader", "binh": "Contributor", "chi": "Owner" }
}</code></pre>
<p>And <code>03-arm-server.mjs</code> in the same folder:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { readFileSync } from 'node:fs';

const world = JSON.parse(readFileSync(new URL('arm-world.json', import.meta.url), 'utf8'));
const resources = new Set(['/subscriptions/demo/resourcegroups/rg-arm']);
const locks = new Map();
const activityLog = [];

function operation(method, path) {
  const parts = path.split('/providers/');
  const type = parts.length &gt; 1
    ? parts.at(-1).split('/').filter((_, i) =&gt; i !== 2).join('/')
    : 'Microsoft.Resources/subscriptions/resourceGroups';
  return &#96;&#36;{type}/&#36;{{ GET: 'read', PUT: 'write', DELETE: 'delete' }[method]}&#96;;
}

function allowed(role, method, op) {
  if (method === 'GET' || role === 'Owner') return true;
  return role === 'Contributor' &amp;&amp; !op.startsWith('Microsoft.Authorization/');
}

function arm(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const path = url.pathname;
  const reply = (status, code) =&gt; { res.writeHead(status); res.end(code ?? ''); };

  const user = world.tokens[req.headers.authorization?.replace('Bearer ', '')];
  if (!user) return reply(401, 'no valid token');
  const op = operation(req.method, path);
  if (!allowed(world.roles[user], req.method, op)) return reply(403, 'AuthorizationFailed');
  if (!url.searchParams.has('api-version')) return reply(400, 'api-version is missing');

  const isLock = op.startsWith('Microsoft.Authorization/locks/');
  if (req.method === 'DELETE' &amp;&amp; !isLock) {
    const hit = [...locks.keys()].find((scope) =&gt; path === scope || path.startsWith(scope + '/'));
    if (hit) return reply(409, &#96;blocked by lock "&#36;{locks.get(hit)}"&#96;);
  }

  if (req.method === 'GET') return reply(resources.has(path) ? 200 : 404);

  const existed = resources.has(path);
  if (req.method === 'PUT') resources.add(path); else resources.delete(path);
  if (isLock) {
    const [scope, name] = path.split('/providers/Microsoft.Authorization/locks/');
    if (req.method === 'PUT') locks.set(scope, name); else locks.delete(scope);
  }
  activityLog.push({ caller: user, operationName: op, status: 'Succeeded' });
  reply(req.method === 'PUT' &amp;&amp; !existed ? 201 : 200);
}

const rg = '/subscriptions/demo/resourcegroups/rg-arm';
const store = &#96;&#36;{rg}/providers/Microsoft.Storage/storageAccounts/stlabflow&#96;;
const lock = &#96;&#36;{rg}/providers/Microsoft.Authorization/locks/no-delete&#96;;
const calls = [
  [null, 'GET', rg, 'read the group without a token'],
  ['an', 'GET', rg, 'Reader reads the group'],
  ['an', 'PUT', store, 'Reader creates storage'],
  ['binh', 'PUT', store, 'Contributor creates storage'],
  ['binh', 'PUT', store, 'same PUT again'],
  ['binh', 'PUT', lock, 'Contributor creates a lock'],
  ['chi', 'PUT', lock, 'Owner creates a lock'],
  ['binh', 'DELETE', store, 'Contributor deletes storage'],
  ['chi', 'DELETE', store, 'Owner deletes storage'],
  ['chi', 'DELETE', lock, 'Owner removes the lock'],
  ['binh', 'DELETE', store, 'Contributor deletes storage'],
];

const server = http.createServer(arm);
const timer = setTimeout(() =&gt; process.exit(1), 10_000);
try {
  await new Promise((ok) =&gt; server.listen(20450, '127.0.0.1', ok));
  console.log('MÔ PHỎNG (không phải Azure Resource Manager thật) — quy tắc theo trang ARM overview, lock-resources, activity-log');
  for (const [i, [who, method, path, note]] of calls.entries()) {
    const headers = who ? { authorization: &#96;Bearer token-&#36;{who}&#96; } : {};
    const r = await fetch(&#96;http://127.0.0.1:20450&#36;{path}?api-version=2021-04-01&#96;, { method, headers });
    const who2 = (who ? &#96;&#36;{who} (&#36;{world.roles[who]})&#96; : 'anonymous').padEnd(18);
    const body = await r.text();
    console.log(&#96;&#36;{String(i + 1).padStart(2)}. &#36;{who2} &#36;{method.padEnd(6)} &#36;{r.status} &#36;{body.padEnd(28)} # &#36;{note}&#96;);
  }
  console.log('&#92;nactivity log (writes and deletes that reached a provider):');
  for (const e of activityLog) console.log(&#96;  &#36;{e.caller.padEnd(5)} &#36;{e.operationName.padEnd(48)} &#36;{e.status}&#96;);
} finally {
  clearTimeout(timer);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p>Run <code>node 03-arm-server.mjs</code> (port 20450 must be free):</p>
<div class="out">MÔ PHỎNG (không phải Azure Resource Manager thật) — quy tắc theo trang ARM overview, lock-resources, activity-log
 1. anonymous          GET    401 no valid token               # read the group without a token
 2. an (Reader)        GET    200                              # Reader reads the group
 3. an (Reader)        PUT    403 AuthorizationFailed          # Reader creates storage
 4. binh (Contributor) PUT    201                              # Contributor creates storage
 5. binh (Contributor) PUT    200                              # same PUT again
 6. binh (Contributor) PUT    403 AuthorizationFailed          # Contributor creates a lock
 7. chi (Owner)        PUT    201                              # Owner creates a lock
 8. binh (Contributor) DELETE 409 blocked by lock "no-delete"  # Contributor deletes storage
 9. chi (Owner)        DELETE 409 blocked by lock "no-delete"  # Owner deletes storage
10. chi (Owner)        DELETE 200                              # Owner removes the lock
11. binh (Contributor) DELETE 200                              # Contributor deletes storage

activity log (writes and deletes that reached a provider):
  binh  Microsoft.Storage/storageAccounts/write          Succeeded
  binh  Microsoft.Storage/storageAccounts/write          Succeeded
  chi   Microsoft.Authorization/locks/write              Succeeded
  chi   Microsoft.Authorization/locks/delete             Succeeded
  binh  Microsoft.Storage/storageAccounts/delete         Succeeded</div>
<p>Read line by line (the first output line says: this is a simulation, not the real Azure Resource Manager, with rules taken from those three documentation pages). Line 1: no badge, turned away. Lines 3 and 6: a badge, but the role does not allow it — <code>AuthorizationFailed</code> is a real error code you will meet. Note line 6: <strong>a Contributor cannot create a lock</strong>. Lines 8 and 9: the lock stops both the Contributor and the <strong>Owner</strong>. Lines 10–11: once the Owner removes it, deletion works immediately.</p>
<p>The simulation keeps: authentication first, role-based authorization, a lock overriding permission, and requests rejected at authentication/authorization not entering the book. It <strong>skips</strong>: real tokens, full permission inheritance, Policy, <code>ReadOnly</code> locks. The numbers 401, 403 and 409 are the simulation's choice following HTTP habit; on real Azure read the error message. It also makes no claim about whether Azure records a request blocked by a lock.</p>

<h3>Slow work, colliding work and too many calls</h3>
<ul>
<li><strong>Asynchronous operations</strong> (accepted first, finished later): ARM may answer <code>201</code> or <code>202</code> while work is unfinished, with a header <code>Azure-AsyncOperation</code> or <code>Location</code> for asking about progress, and <code>Retry-After</code> for the seconds to wait. Final states are <code>Succeeded</code>, <code>Failed</code> or <code>Canceled</code>. The CLI usually waits for you; <code>--no-wait</code> makes it return at once.</li>
<li><strong>Two people changing one resource</strong>: according to the documentation one operation succeeds and the other gets a <code>409</code> (conflict) error.</li>
<li><strong>Calling too often</strong>: ARM answers <code>429 Too Many Requests</code> with <code>Retry-After</code>. A script must wait that many seconds before trying again; an earlier request is not processed.</li>
</ul>
<div class="callout warn"><p><strong>What if the command has returned but the resource is not usable yet?</strong> Do not add a guessed <code>sleep</code>. Ask for the state: <code>az … show --query provisioningState</code> (for a resource group it is <code>properties.provisioningState</code>) until it is final, with a limit on the number of attempts.</p></div>

<h3>az CLI returns JSON, and --query is the sieve</h3>
<p>By default the Azure CLI prints <strong>JSON</strong> (name–value data). Two knobs:</p>
<ul>
<li><code>--query</code>: filter and reshape with <strong>JMESPath</strong> (a query language for JSON).</li>
<li><code>--output</code> (<code>-o</code>): choose the format: <code>json</code>, <code>jsonc</code>, <code>table</code>, <code>tsv</code> (tab separated), <code>yaml</code>, <code>yamlc</code>, <code>none</code>.</li>
</ul>
<p><code>az version</code> needs no sign-in, so you can practise right now. This is a real run (on Windows type the <code>$</code> commands from the output directly; quoting rules may differ):</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};

function run(...args) {
  const shown = args.map((a) =&gt; (/[ {}()"]/.test(a) ? &#96;'&#36;{a}'&#96; : a)).join(' ');
  console.log(&#96;$ az &#36;{shown}&#96;);
  console.log(execFileSync('az', args, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd());
  console.log('');
}

run('version');
run('version', '--query', '"azure-cli"', '--output', 'tsv');
run('version', '--query', '{cli: "azure-cli", core: "azure-cli-core"}', '--output', 'table');
run('version', '--query', '["azure-cli", "azure-cli-telemetry"]', '--output', 'tsv');
run('version', '--query', 'length(keys(extensions))');
run('version', '--query', '"Azure-CLI"');</code></pre>
<div class="out">$ az version
{
  "azure-cli": "2.93.0",
  "azure-cli-core": "2.93.0",
  "azure-cli-telemetry": "1.1.0",
  "extensions": {}
}

$ az version --query '"azure-cli"' --output tsv
2.93.0

$ az version --query '{cli: "azure-cli", core: "azure-cli-core"}' --output table
Cli     Core
------  ------
2.93.0  2.93.0

$ az version --query '["azure-cli", "azure-cli-telemetry"]' --output tsv
2.93.0
1.1.0

$ az version --query 'length(keys(extensions))'
0

$ az version --query '"Azure-CLI"'</div>
<p>The last command prints <strong>nothing</strong>: <code>"Azure-CLI"</code> differs in letter case from the real name <code>azure-cli</code>. JMESPath is case sensitive and does not raise an error for a wrong name. The double quotes around <code>"azure-cli"</code> are needed because the name contains a hyphen.</p>
<table>
<thead><tr><th>JMESPath pattern</th><th>Meaning</th><th>Example</th></tr></thead>
<tbody>
<tr><td><code>properties.provisioningState</code></td><td>step into a child field</td><td>state of a resource group</td></tr>
<tr><td><code>[].name</code></td><td>one field from every element</td><td>resource names</td></tr>
<tr><td><code>[?location=='southeastasia']</code></td><td>filter; strings use <em>single</em> quotes</td><td>resources in one region</td></tr>
<tr><td><code>[].{name:name, kind:type}</code></td><td>build objects with your own column names</td><td>a compact table for a report</td></tr>
<tr><td><code>[].[name, location]</code></td><td>build a list that keeps column order</td><td>feed a script with <code>-o tsv</code></td></tr>
<tr><td><code>length(@)</code></td><td>count elements</td><td>how many resources</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — splitting an object's <code>tsv</code> columns by position.</strong> The documentation says <code>tsv</code> does not guarantee ordering; a script that takes "the second column" may take the wrong one. Fix the order with a list such as <code>[].[id, location, name]</code>, or fetch one value at a time. A sibling trap: PowerShell and cmd escape quotes differently from bash — re-check a command copied between shells.</p></div>

<h3>See the real request: --debug and az rest</h3>
<p>To believe that the CLI is only a shell over the REST API, look for yourself. You need a signed-in account and a resource group (created in the lab below):</p>
<pre><code class="language-bash"># what does the CLI send? look for lines with the ARM address
az group show --name rg-labflow-arm --debug 2&gt;&amp;1 | grep -i "management.azure.com"

# send that same request by hand; the CLI fills in {subscriptionId}
az rest --method get &#92;
  --url "https://management.azure.com/subscriptions/{subscriptionId}/resourcegroups/rg-labflow-arm?api-version=2021-04-01"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure sign-in) — on your machine you should see:</strong> the first command prints at least one line with a path ending in the group name and an <code>api-version</code> parameter. The second returns JSON describing the same group. <strong>Done when</strong> you can point to the method, the path and the <code>api-version</code>. <code>--debug</code> output is very long and may contain sensitive information: do not paste it whole into chat or a ticket.</p></div>

<h3>Activity log — the building's duty book</h3>
<p>The Activity log records <strong>control plane</strong> operations of a subscription. Facts checked on the official page (read 2026-12-08):</p>
<ul>
<li>Collected by default, no configuration. Kept for <strong>90 days</strong>, then deleted; no charge during that time.</li>
<li>To keep it longer, create a <strong>diagnostic setting</strong> (a log export rule) to Log Analytics (a queryable log store, table <code>AzureActivity</code>), Storage or Event Hubs. Extra retention can cost money.</li>
<li>It usually does <strong>not</strong> capture read operations.</li>
<li>It is <strong>not</strong> a sign-in or authorization audit log: a request ARM rejects at authentication/authorization before the operation starts leaves no entry.</li>
<li>Data plane work is not here. It belongs to <strong>resource logs</strong> (each resource's own logs), which are not collected until you enable a diagnostic setting.</li>
</ul>
<p>Each entry has the fields you need: <code>caller</code> (who: a person's email or an application identity's ID), <code>operationName.value</code> (what), <code>status.value</code> (result), <code>eventTimestamp</code> (time, UTC — Vietnam is UTC+7), <code>resourceId</code> (on what), <code>correlationId</code> (ties together the entries of one operation).</p>
<p><strong>In the portal:</strong> <strong>Monitor → Activity log</strong>, or open a subscription or resource group and choose its <strong>Activity log</strong> item. The filter follows where you opened it from, so check the scope and the time range.</p>

<h3>Step-by-step run 3 — investigate "who deleted the storage account?"</h3>
<p>The data below is <strong>made up</strong>, using the documented field names (many fields left out). Save it as <code>activity-sample.json</code>:</p>
<pre><code class="language-json">[
  {"eventTimestamp":"2026-12-07T14:05:11Z","caller":"binh@example.com","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Web/sites/write"},"status":{"value":"Succeeded"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Web/sites/app-labflow","correlationId":"corr-a"},
  {"eventTimestamp":"2026-12-07T14:40:02Z","caller":"00000000-0000-0000-0000-0000000000c1","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Authorization/locks/delete"},"status":{"value":"Succeeded"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Authorization/locks/no-delete","correlationId":"corr-b"},
  {"eventTimestamp":"2026-12-07T14:41:30Z","caller":"00000000-0000-0000-0000-0000000000c1","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Storage/storageAccounts/delete"},"status":{"value":"Started"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Storage/storageAccounts/stlabflow","correlationId":"corr-c"},
  {"eventTimestamp":"2026-12-07T14:41:36Z","caller":"00000000-0000-0000-0000-0000000000c1","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Storage/storageAccounts/delete"},"status":{"value":"Succeeded"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Storage/storageAccounts/stlabflow","correlationId":"corr-c"},
  {"eventTimestamp":"2026-12-07T15:10:00Z","caller":"chi@example.com","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Web/sites/restart/action"},"status":{"value":"Failed"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Web/sites/app-labflow","correlationId":"corr-d"}
]</code></pre>
<p><code>jq</code> filters JSON on the command line (↪ already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-4-jq">jq for JSON logs</a>). Save <code>05-activity.sh</code> in the same folder and run <code>bash 05-activity.sh</code> (needs <code>jq</code>; on Windows use Git Bash or WSL):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
file="$(dirname "$0")/activity-sample.json"
echo 'jq THẬT chạy trên dữ liệu GIẢ (activity-sample.json) — không phải log của một subscription nào'
echo
echo '# 1. Ai đã xoá gì (chỉ dòng Succeeded)?'
jq -r '.[]
  | select(.operationName.value | endswith("/delete"))
  | select(.status.value == "Succeeded")
  | [.eventTimestamp, .caller, .operationName.value] | @tsv' "$file"
echo
echo '# 2. Cùng một thao tác (correlationId = corr-c) có mấy dòng?'
jq -r '.[] | select(.correlationId == "corr-c") | [.eventTimestamp, .status.value] | @tsv' "$file"
echo
echo '# 3. Việc nào thất bại?'
jq -r '.[] | select(.status.value == "Failed") | [.caller, .operationName.value] | @tsv' "$file"</code></pre>
<div class="out">jq THẬT chạy trên dữ liệu GIẢ (activity-sample.json) — không phải log của một subscription nào

# 1. Ai đã xoá gì (chỉ dòng Succeeded)?
2026-12-07T14:40:02Z	00000000-0000-0000-0000-0000000000c1	Microsoft.Authorization/locks/delete
2026-12-07T14:41:36Z	00000000-0000-0000-0000-0000000000c1	Microsoft.Storage/storageAccounts/delete

# 2. Cùng một thao tác (correlationId = corr-c) có mấy dòng?
2026-12-07T14:41:30Z	Started
2026-12-07T14:41:36Z	Succeeded

# 3. Việc nào thất bại?
chi@example.com	Microsoft.Web/sites/restart/action</div>
<p>The printed Vietnamese lines say: real <code>jq</code> on fake data; 1) who deleted what (Succeeded only); 2) how many entries one operation has; 3) which actions failed. The story appears: an application identity (a string of digits, not an email) <strong>removed the lock at 14:40:02</strong> and deleted the storage account a little over a minute later. Times are UTC, so 21:40 in Vietnam. The delete has two entries with one <code>correlationId</code>: <code>Started</code> and <code>Succeeded</code> — counting entries is not counting deletions.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fix scope and time</div><div class="lz-nsub">Which subscription, which resource group, which hours (convert to UTC).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Filter successful deletions</div><div class="lz-nsub">operationName ends with /delete, status Succeeded.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Identify the caller</div><div class="lz-nsub">A person or a pipeline identity? Look an ID up in Entra ID or ask an administrator.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Look just before</div><div class="lz-nsub">Did somebody remove a lock or change access?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Report evidence, not blame</div><div class="lz-nsub">Send time, caller, operation, resourceId. If a pipeline did it, still ask who started the pipeline.</div></div></div>
</div>
<p>On a real account, questions 1 and 2 look like this:</p>
<pre><code class="language-bash">az monitor activity-log list --resource-group rg-labflow-arm --offset 7d --max-events 200 &#92;
  --query "[?ends_with(operationName.value, '/delete') &amp;&amp; status.value=='Succeeded'].{time:eventTimestamp, who:caller, what:operationName.value}" &#92;
  --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure sign-in) — on your machine you should see:</strong> a three-column table, or no rows if nothing was deleted in the group in the last 7 days. <strong>Done when</strong> after the lab you see the lock deletion with yourself as <code>who</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the log is empty, so nobody did anything".</strong> Without <code>--offset</code> you only see the last 6 hours; beyond 50 records <code>--max-events</code> cuts the list; the wrong subscription means the wrong book; data plane work never appears here. Check all four before concluding.</p></div>

<h3>Resource locks — a seal against slips of the hand</h3>
<p>A lock is tape over the "delete" button: someone with permission must <em>deliberately peel it off</em> first. Two types:</p>
<table>
<thead><tr><th>Type (CLI / portal)</th><th>Read</th><th>Change</th><th>Delete</th></tr></thead>
<tbody>
<tr><td><code>CanNotDelete</code> / Delete</td><td>yes</td><td>yes</td><td><strong>no</strong></td></tr>
<tr><td><code>ReadOnly</code> / Read-only</td><td>yes</td><td><strong>no</strong></td><td><strong>no</strong></td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">A lock here covers every resource group and resource below. Management groups cannot be locked.</span></div>
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">Resources added <em>later</em> inherit the lock too.</span></div>
<div class="lz-layer"><span class="lz-k">Resource</span><span class="lz-v">When several locks apply along the chain, the most restrictive wins. One resource with a Delete lock blocks deleting the whole group — there is no partial deletion.</span></div>
</div>
<p>Four facts to memorise:</p>
<ul>
<li>A lock applies to <strong>everyone and every role</strong>, Owner included. It overrides permissions.</li>
<li>Creating or removing a lock needs <code>Microsoft.Authorization/locks/*</code>. Owner and User Access Administrator (the role that manages access) have it; Contributor does not.</li>
<li>Locks apply only to the <strong>control plane</strong>. They do not keep blobs, table rows or files inside a virtual machine.</li>
<li>A lock does not block cancelling the whole subscription.</li>
</ul>
<p><strong>Adding a lock in the portal:</strong> open the resource or resource group → <strong>Settings → Locks</strong> → <strong>Add</strong>, give it a name and choose <strong>Delete</strong> or <strong>Read-only</strong>. On a subscription the menu item is called <strong>Resource locks</strong>.</p>

<h3>ReadOnly blocks more than you expect</h3>
<p>Many actions that sound like "just looking" are really <code>POST</code> requests, and <code>ReadOnly</code> blocks them. Some side effects listed in the documentation:</p>
<table>
<thead><tr><th>Lock placed</th><th>Surprising effect</th></tr></thead>
<tbody>
<tr><td><code>ReadOnly</code> on a storage account</td><td>Access keys cannot be listed (list keys is a POST)</td></tr>
<tr><td><code>ReadOnly</code> on a group with a virtual machine</td><td>The machine cannot be started or restarted</td></tr>
<tr><td><code>ReadOnly</code> on a group with an App Service plan (the machines running web apps)</td><td>No scaling up or out</td></tr>
<tr><td><code>CanNotDelete</code> on a resource group</td><td>Role assignments cannot be deleted; deployment history is no longer pruned, and at 800 deployments new ones fail</td></tr>
</tbody>
</table>

<h3>Step-by-step run 4 — predict what a lock blocks (simulation)</h3>
<p>Save <code>locks.json</code> (paths are shortened for reading):</p>
<pre><code class="language-json">{
  "locks": [
    { "scope": "/rg-labflow-prod", "level": "CanNotDelete" },
    { "scope": "/rg-labflow-prod/storage/stlabflow", "level": "ReadOnly" },
    { "scope": "/rg-labflow-dev/postgres/pg-dev", "level": "CanNotDelete" }
  ],
  "requests": [
    { "what": "view the web app", "plane": "control", "method": "GET", "scope": "/rg-labflow-prod/web/app" },
    { "what": "change app settings", "plane": "control", "method": "PUT", "scope": "/rg-labflow-prod/web/app" },
    { "what": "restart the web app", "plane": "control", "method": "POST", "scope": "/rg-labflow-prod/web/app" },
    { "what": "delete the web app", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-prod/web/app" },
    { "what": "list storage account keys", "plane": "control", "method": "POST", "scope": "/rg-labflow-prod/storage/stlabflow" },
    { "what": "delete one blob (a file)", "plane": "data", "method": "DELETE", "scope": "/rg-labflow-prod/storage/stlabflow" },
    { "what": "DROP TABLE inside PostgreSQL", "plane": "data", "method": "SQL", "scope": "/rg-labflow-dev/postgres/pg-dev" },
    { "what": "delete the whole dev group", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-dev" }
  ]
}</code></pre>
<p>And <code>04-locks.mjs</code> in the same folder, run with <code>node 04-locks.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const file = process.argv[2] ?? new URL('locks.json', import.meta.url);
const { locks, requests } = JSON.parse(readFileSync(file, 'utf8'));
const under = (child, parent) =&gt; child === parent || child.startsWith(parent + '/');

function check({ plane, method, scope }) {
  if (plane === 'data') return 'ĐI QUA — lock không áp lên mặt phẳng dữ liệu';
  if (method === 'GET') return 'ĐI QUA — chỉ đọc';
  const hit = locks.filter((l) =&gt; under(scope, l.scope) || (method === 'DELETE' &amp;&amp; under(l.scope, scope)));
  const blocking = method === 'DELETE' ? hit[0] : hit.find((l) =&gt; l.level === 'ReadOnly');
  return blocking ? &#96;BỊ CHẶN — &#36;{blocking.level} tại &#36;{blocking.scope}&#96; : 'ĐI QUA — không lock nào cấm việc này';
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang lock-resources');
console.log('(giả định người gọi đã có đủ quyền RBAC)');
for (const r of requests) console.log(&#96;&#36;{r.what.padEnd(30)} &#36;{r.method.padEnd(6)} &#36;{check(r)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang lock-resources
(giả định người gọi đã có đủ quyền RBAC)
view the web app               GET    ĐI QUA — chỉ đọc
change app settings            PUT    ĐI QUA — không lock nào cấm việc này
restart the web app            POST   ĐI QUA — không lock nào cấm việc này
delete the web app             DELETE BỊ CHẶN — CanNotDelete tại /rg-labflow-prod
list storage account keys      POST   BỊ CHẶN — ReadOnly tại /rg-labflow-prod/storage/stlabflow
delete one blob (a file)       DELETE ĐI QUA — lock không áp lên mặt phẳng dữ liệu
DROP TABLE inside PostgreSQL   SQL    ĐI QUA — lock không áp lên mặt phẳng dữ liệu
delete the whole dev group     DELETE BỊ CHẶN — CanNotDelete tại /rg-labflow-dev/postgres/pg-dev</div>
<p>In the output, <code>ĐI QUA</code> means "passes" and <code>BỊ CHẶN</code> means "blocked"; the two header lines say it is a simulation following the lock page and assumes the caller has enough RBAC permission. Three rows deserve thought. Deleting a blob and <code>DROP TABLE</code> <strong>pass</strong>: data can still be lost while the resource is locked. Last row: the dev group itself has no lock, but one database inside does, so deleting the group is blocked. The simulation skips most service-specific side effects (for example, deleting a file share behaves differently on the two planes).</p>
<p><strong>A real-world lesson:</strong> according to GitLab's official postmortem (after-incident report) about 31 January 2017, data on the primary database machine was removed by mistake while handling a replication problem; GitLab.com was down for many hours and permanently lost some data changes, and several backup mechanisms did not work as expected. That was deletion of <em>data inside a machine</em> — the kind of action an Azure resource lock does not block. A lock is no substitute for a backup you have practised restoring (<a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">lesson 7.4</a>).</p>
<p><strong>The attacker's angle (hypothetical):</strong> someone <em>has already obtained</em> a token of an identity with the Owner role. A lock does not stop them: remove it, then delete. The sample data above shows exactly that sequence, performed by an application identity. <strong>MFA (multi-factor sign-in) does not help at this point</strong>: it does not invalidate a token already issued, and application identities do not use MFA. MFA only helps stop a <em>person's</em> account being taken over to get new tokens.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Prevent</span><span class="lz-t">Less to lose</span><span class="lz-d">Least privilege; grant Owner only for a limited time with PIM (Privileged Identity Management — activate when needed, expires by itself); give pipelines a workload identity (exchanges short-lived tokens, stores no password) or a managed identity (managed by Azure, no secret for you to keep); keep tokens out of logs, chat and code.</span></div>
<div class="lz-step"><span class="lz-k">Detect</span><span class="lz-t">Know early, keep evidence</span><span class="lz-d">Alert on <code>Microsoft.Authorization/locks/delete</code>; export the Activity log somewhere everyday operators cannot edit.</span></div>
<div class="lz-step"><span class="lz-k">Leaked</span><span class="lz-t">Cut off access</span><span class="lz-d">Revoke sessions (for a person's account), disable the identity, or rotate (replace) the leaked secret; also remove that identity's Owner role.</span></div>
</div>
<div class="callout warn"><p>Revoking sessions, disabling an identity or rotating a secret mainly stops <em>new</em> tokens. An access token (the token used to call an API) already issued may keep working until it expires, typically about 60–90 minutes; managed identity tokens are cached for up to around 24 hours. So remove the role assignment too (the change can take a few minutes to apply) and keep watching the Activity log; do not assume it is over.</p></div>

<h3>Lab on your own account (20 minutes)</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: budget and alerts set, <code>az login</code> done. For the lock steps you must be Owner of your learning subscription. Do not do this on a company or client subscription. Check VNet (virtual network) pricing on the official pricing page before creating one. In the group creation command, replace <code>your-name</code> with your own name (one word, no spaces).</p>
<pre><code class="language-bash">az account show --query name --output tsv          # the learning subscription?
az group create --name rg-labflow-arm --location southeastasia --tags owner=your-name environment=lab
az group show --name rg-labflow-arm --query "{name:name, state:properties.provisioningState, tags:tags}"
az network vnet create --resource-group rg-labflow-arm --name vnet-labflow-arm
az resource list --resource-group rg-labflow-arm --query "[].{name:name, type:type}" --output table

az lock create --name lock-no-delete --lock-type CanNotDelete --resource-group rg-labflow-arm
az lock list --resource-group rg-labflow-arm --output table
az group delete --name rg-labflow-arm              # type y: this command MUST fail</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure sign-in) — on your machine you should see:</strong> the group in state <code>Succeeded</code>; one VNet in the resource list; <code>lock-no-delete</code> in the lock list; the group deletion failing with an error saying the scope is locked. <strong>Done when</strong> after the last command <code>az group exists --name rg-labflow-arm</code> still prints <code>true</code>. If the group is gone, creating the lock did not succeed — re-read its message.</p></div>
<p><strong>Clean up</strong> (remove the lock first, then delete):</p>
<pre><code class="language-bash">az lock delete --name lock-no-delete --resource-group rg-labflow-arm
az group delete --name rg-labflow-arm --yes
az group exists --name rg-labflow-arm
az monitor activity-log list --resource-group rg-labflow-arm --offset 1h --max-events 100 &#92;
  --query "[].{time:eventTimestamp, who:caller, what:operationName.value, status:status.value}" --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure sign-in) — on your machine you should see:</strong> <code>az group exists</code> prints <code>false</code>; the log table has the lock creation, lock deletion and group deletion under your name. Entries can appear late — wait a few minutes and run again. <strong>Done when</strong> no group <code>rg-labflow-arm</code> remains and you have read the <code>Microsoft.Authorization/locks/delete</code> row.</p></div>

<h3>cuongthai.com: when one VPS plus a script is still enough</h3>
<div class="note-ct"><p>cuongthai.com runs Docker Compose on one VPS (a rented virtual private server) and is deployed by a script run by hand. There is no ARM-like single counter standing between the operator and the machine: the deployment lives in that script. The incident of 3 July 2026 — two deploy processes triggered by a push to <code>main</code> raced and the feed returned 500 errors — was fixed by keeping a single deploy path with a fixed order.</p></div>
<p>For one person and one machine, a script plus git is reasonable. ARM, access control, locks and the Activity log pay off when several people and pipelines touch one environment, when a client wants proof of "who changed what", and when one mistaken delete costs far more than placing a lock. Note: ARM does not order your deployment process for you — a <code>409</code> only says two operations hit the same resource.</p>

<h3>How it is done at work</h3>
<ul>
<li>Interns often get Reader or Contributor on <em>one</em> resource group in the client's tenant. So you may be unable to create or remove locks: on <code>AuthorizationFailed</code>, send the full message (action + scope) to an administrator instead of asking to be made Owner.</li>
<li>Production (the live environment) and data-holding resources get <code>CanNotDelete</code>, with the reason in <code>--notes</code>. Use <code>ReadOnly</code> only after testing what it breaks.</li>
<li>Declare locks in infrastructure code (<a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">Bicep, lesson 10.1</a>) so a rebuild does not forget them. Managing locks at scale is in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>.</li>
<li>Export the Activity log to Log Analytics to keep more than 90 days and to alert on it.</li>
<li>Pipelines run as their own narrowly-permitted identity, not a personal account, so the <code>caller</code> column separates people from machines.</li>
<li>Do not hand-edit in the portal what code manages; after an urgent fix, record it and bring it back into code.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern). "How do the portal and the Azure CLI differ at heart?"</strong><br>Sample: "Both are clients of the same management API, Azure Resource Manager. ARM authenticates, checks permission and forwards to a resource provider, so permissions and locks apply equally." <em>Follow-up: why want a single door?</em> So that access, locks, rules and logging are done once. <em>Common mistake:</em> "the CLI is not subject to permissions", or saying everything, including reading files in storage, goes through ARM.</p>
<p><strong>2 (intern/fresher). "CanNotDelete versus ReadOnly? Can an Owner delete a locked resource?"</strong><br>Sample: "CanNotDelete allows changes but not deletion; ReadOnly forbids both. An Owner cannot delete while the lock exists, but can remove the lock and then delete." <em>Follow-up: so is a lock a security control?</em> Mainly protection against mistakes; against a privileged attacker you need least privilege, time-limited Owner (PIM) and alerts. MFA helps stop a person's account being taken over to get new tokens, but it does not invalidate a leaked token; then you revoke sessions, disable the identity or rotate the secret. <em>Common mistake:</em> believing a lock protects the data inside.</p>
<p><strong>3 (1–2 years). "A resource vanished last night. How do you investigate?"</strong><br>Sample: "Open the Activity log of the right subscription, widen the time range, filter successful deletes, read caller, resourceId, correlationId and the preceding operations; older than 90 days, search wherever the log was exported." <em>Follow-up: why might you see nothing?</em> Outside retention, wrong scope, the command's default limits, or what vanished was data (data plane). <em>Common mistake:</em> running the default command and concluding at once.</p>
<p><strong>4 (3+ years). "A deploy script sometimes gets 429 and sometimes continues before the resource is ready. Fix it."</strong><br>Sample: "Honour Retry-After on 429; for asynchronous operations follow Azure-AsyncOperation or Location, or poll provisioningState to a final state with a time limit; cut repeated reads." <em>Follow-up: why not just sleep?</em> Duration varies with load; a fixed sleep is both slow and still fails. <em>Common mistake:</em> retrying immediately in a loop.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Situation: the team wants to switch the production group's lock to <code>ReadOnly</code> "to be safe". Predict on paper which rows of run 4 will change.</li>
<li>In <code>locks.json</code> change the lock on <code>/rg-labflow-prod</code> to <code>ReadOnly</code>, run <code>node 04-locks.mjs</code> and compare with your prediction.</li>
<li>Write two sentences to the team: which operational tasks this change would block.</li>
<li>In <code>05-activity.sh</code> add question 4: print time and operation for <code>binh@example.com</code> only.</li>
<li>Type <code>az version --query '"azure-cli-core"' -o tsv</code> and explain why the inner double quotes are needed.</li>
</ol><p><strong>Done when:</strong> exactly four rows change, and all four read <code>BỊ CHẶN — ReadOnly tại /rg-labflow-prod</code> (blocked by ReadOnly at that scope):</p><ul><li><code>change app settings</code> and <code>restart the web app</code>: from <code>ĐI QUA</code> (passes) to blocked.</li><li><code>delete the web app</code>: still blocked, but the reason changes from <code>CanNotDelete</code> to <code>ReadOnly</code>.</li><li><code>list storage account keys</code>: still blocked, but the reported scope changes from <code>/rg-labflow-prod/storage/stlabflow</code> to <code>/rg-labflow-prod</code>. The storage account lock is still there; the simulation prints only the first matching lock.</li></ul><p>Also, question 4 prints exactly one line containing <code>Microsoft.Web/sites/write</code>; the <code>az</code> command prints a version number.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Azure Resource Manager</span><span class="v">The layer that receives, authenticates and authorizes every management request, then forwards it.</span></div>
<div class="kv"><span class="k">Control plane / data plane</span><span class="v">Managing resources / using resources.</span></div>
<div class="kv"><span class="k">Resource provider</span><span class="v">The REST operations of one service, for example Microsoft.Storage.</span></div>
<div class="kv"><span class="k">api-version</span><span class="v">A required parameter that decides how the request behaves.</span></div>
<div class="kv"><span class="k">JMESPath</span><span class="v">What you write after <code>--query</code>; case sensitive.</span></div>
<div class="kv"><span class="k">Activity log</span><span class="v">A subscription's book of control plane operations, kept 90 days.</span></div>
<div class="kv"><span class="k">Resource lock</span><span class="v">CanNotDelete or ReadOnly, inherited downwards, overrides permissions.</span></div>
<div class="kv"><span class="k">correlationId</span><span class="v">Ties together the log entries of one operation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Portal, CLI, SDKs and pipelines all manage Azure through ARM, which authenticates and authorizes before handing over to a resource provider.</li>
<li>Using the data inside a resource is the data plane and does not go through ARM.</li>
<li><code>--query</code> filters JSON with JMESPath; wrong letter case gives an empty result, and with <code>tsv</code> you must fix the column order yourself.</li>
<li>The Activity log answers "who did what" for 90 days; it usually skips reads and never sees data work.</li>
<li>A lock overrides even Owner permission but can be removed; it prevents mistakes and does not replace backups.</li>
<li><code>ReadOnly</code> can block restarts and key listing — test before putting it on production.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Resource Manager overview</span><span class="lc-sub">What ARM does with each request, scopes and resource providers.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/control-plane-and-data-plane" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Control plane and data plane</span><span class="lc-sub">The border that decides how far locks and the Activity log reach.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lock your resources</span><span class="lc-sub">The two lock types and the full list of side effects — read before locking production.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/platform/activity-log" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Azure activity log</span><span class="lc-sub">What is recorded, what is not, for how long, and where to export it.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/use-azure-cli-successfully-query" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Query Azure CLI output with JMESPath</span><span class="lc-sub">Filtering, renaming columns and quoting rules per shell.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem — 31 January 2017</span><span class="lc-sub">How dangerous a mistaken data deletion and untested backups can be.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Azure Resource Manager</span>
<h2>Portal, CLI hay pipeline đều gõ chung một cánh cửa: Azure Resource Manager</h2>
<p class="lead">Bài này trả lời: khi bạn bấm nút trên portal hay gõ <code>az</code>, yêu cầu đi đâu; đọc kết quả JSON bằng <code>--query</code> thế nào; hỏi "ai đã xoá?" ở đâu; và chặn xoá nhầm ra sao. Học xong bạn đọc được một request ARM, lọc được đầu ra CLI, truy được một thao tác trong Activity log và đặt được resource lock mà không tự làm hỏng việc của đội.</p>

<h3>Hai câu hỏi trong tuần đầu (giả định)</h3>
<p>Sáng thứ Ba, mentor nhắn: "Tối qua một storage account (kho lưu tệp) của LabFlow biến mất. Em xem ai xoá. Rồi khoá cái resource group (nhóm tài nguyên) đó lại cho tôi."</p>
<p>Hai việc nghe nhỏ. Nhưng muốn làm được, bạn phải biết một điều: mọi thao tác <strong>quản lý</strong> trên Azure đi qua cùng một dịch vụ. Vì đi chung một cửa nên có chỗ để ghi sổ (Activity log) và có chỗ để chặn (lock).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-4-tracing">AWS 10.4 — truy vết và kiểm toán: X-Ray, CloudTrail, Config</a>: cloud ghi lại các lời gọi API quản lý để trả lời "ai làm gì, lúc nào". Bài này không dạy lại ý đó; nó chỉ ra Azure làm khác chỗ nào. Bạn cũng có thể đã gặp tên "Azure Activity Log" ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-4-cloud">bài log trên cloud</a> (mức nhận biết).</p></div>

<table>
<thead><tr><th>Bạn đã biết ở AWS</th><th>Ở Azure</th><th>Chỗ khác cần nhớ</th></tr></thead>
<tbody>
<tr><td>Mỗi dịch vụ có API và endpoint riêng</td><td>Thao tác quản lý đi qua <strong>Azure Resource Manager</strong> (ARM — trình quản lý tài nguyên Azure), địa chỉ <code>management.azure.com</code></td><td>Một địa chỉ, một kiểu đường dẫn tài nguyên, một chỗ kiểm quyền</td></tr>
<tr><td>AWS CLI, <code>--query</code> (JMESPath)</td><td>Azure CLI (<code>az</code>), cũng <code>--query</code> JMESPath</td><td>Cú pháp lọc quen; tên trường thì khác</td></tr>
<tr><td>CloudTrail</td><td><strong>Activity log</strong> (nhật ký hoạt động)</td><td>Giống: Event history (lịch sử sự kiện) của CloudTrail cũng giữ 90 ngày. Khác: CloudTrail Event history có cả sự kiện quản lý kiểu đọc, còn Activity log thường không ghi thao tác đọc</td></tr>
<tr><td>Termination protection (chống xoá) bật ở từng loại tài nguyên hay stack</td><td><strong>Resource lock</strong> (khoá tài nguyên)</td><td>Một cơ chế chung, đặt ở subscription, resource group hoặc tài nguyên, và kế thừa xuống</td></tr>
</tbody>
</table>

<h3>ARM là quầy một cửa của Azure</h3>
<p>Hình dung một toà nhà hành chính có <strong>quầy một cửa</strong>. Bạn nộp đơn qua web, qua điện thoại hay nhờ người mang tới, đơn nào cũng vào quầy đó. Quầy xem thẻ của bạn, xem bạn có được phép xin việc này không, rồi mới chuyển xuống đúng phòng chuyên môn.</p>
<p>Tài liệu chính thức nói gọn: ARM là dịch vụ triển khai và quản lý của Azure; khi bạn gửi yêu cầu qua bất kỳ API, công cụ hay SDK (bộ thư viện lập trình) nào, ARM nhận, <strong>xác thực</strong> (authentication — bạn là ai) và <strong>phân quyền</strong> (authorization — bạn được làm gì), rồi chuyển cho dịch vụ Azure tương ứng. Mọi khả năng có trên portal cũng có qua PowerShell, Azure CLI, REST API và SDK.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Công cụ</span><span class="lz-t">portal, az, SDK, pipeline</span><span class="lz-d">Tất cả đều dựng thành một request HTTPS (giao thức web có mã hoá).</span></div>
<div class="lz-step"><span class="lz-k">2 · Thẻ</span><span class="lz-t">Token của Entra ID</span><span class="lz-d">Token (chuỗi chứng nhận có hạn) do Microsoft Entra ID cấp, gửi kèm request.</span></div>
<div class="lz-step"><span class="lz-k">3 · Quầy</span><span class="lz-t">ARM kiểm</span><span class="lz-d">Bạn là ai? Azure RBAC (phân quyền theo vai) có cho không? Lock và Azure Policy (luật cấu hình) có cấm không?</span></div>
<div class="lz-step"><span class="lz-k">4 · Phòng chuyên môn</span><span class="lz-t">Resource provider</span><span class="lz-d">Dịch vụ cung cấp loại tài nguyên đó, ví dụ Microsoft.Storage, thực hiện việc.</span></div>
<div class="lz-step"><span class="lz-k">5 · Sổ</span><span class="lz-t">Activity log</span><span class="lz-d">Thao tác tạo, sửa, xoá, hành động được ghi lại với người gọi và kết quả.</span></div>
</div>
<p>Sơ đồ đã giản lược. Nó cho biết <em>có những cửa kiểm nào</em>, không khẳng định thứ tự nội bộ giữa lock và Policy.</p>
<p><strong>Resource provider</strong> (nhà cung cấp tài nguyên) là bộ thao tác REST của một dịch vụ. Loại tài nguyên viết dạng <code>nhà-cung-cấp/loại</code>, ví dụ <code>Microsoft.Network/virtualNetworks</code>. Subscription phải <strong>đăng ký</strong> (register) provider trước khi dùng. Portal thường tự đăng ký, triển khai ARM template hay Bicep đăng ký các provider có khai trong tệp, còn tài nguyên phụ trợ có thể cần đăng ký tay. (Đừng lẫn ARM là dịch vụ với ARM template là tệp: ARM template là tệp JSON khai báo tài nguyên cần có, gửi cho ARM thực hiện; Bicep là ngôn ngữ viết gọn hơn, được dịch ra ARM template — <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">bài 10.1</a>.) Xem và đăng ký (cần quyền <code>/register/action</code>, có sẵn trong Contributor và Owner):</p>
<pre><code class="language-bash">az provider show --namespace Microsoft.Network --query registrationState --output tsv
az provider register --namespace Microsoft.Network</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> lệnh đầu in trạng thái đăng ký của provider. Chỉ chạy lệnh thứ hai khi trạng thái chưa là đã đăng ký. <strong>Đạt khi</strong> lệnh đầu in <code>Registered</code>.</p></div>

<h3>Mặt phẳng điều khiển khác mặt phẳng dữ liệu</h3>
<p><strong>Control plane</strong> (mặt phẳng điều khiển) là nơi bạn <em>quản lý</em> tài nguyên: tạo, đổi cấu hình, xoá. <strong>Data plane</strong> (mặt phẳng dữ liệu) là nơi bạn <em>dùng</em> tài nguyên: đọc ghi tệp, chạy câu SQL, đăng nhập vào máy ảo.</p>
<p>Liên tưởng: ban quản lý chung cư cấp, đổi, thu hồi căn hộ (điều khiển). Còn mở tủ lạnh trong nhà là việc bên trong căn hộ (dữ liệu) — không ai phải qua ban quản lý.</p>
<table>
<thead><tr><th>Việc</th><th>Mặt phẳng</th><th>Đi tới đâu</th></tr></thead>
<tbody>
<tr><td>Tạo storage account</td><td>Điều khiển</td><td><code>management.azure.com</code> (ARM)</td></tr>
<tr><td>Đọc, ghi một blob (tệp) trong storage account</td><td>Dữ liệu</td><td>Địa chỉ riêng, dạng <code>https://myaccount.blob.core.windows.net</code></td></tr>
<tr><td>Tạo máy chủ CSDL</td><td>Điều khiển</td><td>ARM</td></tr>
<tr><td>Chạy <code>DELETE FROM</code> trong CSDL</td><td>Dữ liệu</td><td>Thẳng tới máy chủ CSDL, bằng tài khoản CSDL</td></tr>
<tr><td>RDP (điều khiển màn hình từ xa) hay SSH vào máy ảo</td><td>Dữ liệu</td><td>Thẳng tới máy ảo</td></tr>
</tbody>
</table>
<p>Đây là ranh giới quan trọng nhất của bài. Lock và Activity log nói ở dưới đều là chuyện của <strong>mặt phẳng điều khiển</strong>. Một điểm thú vị trong tài liệu: kể cả lúc mặt phẳng điều khiển không dùng được, bạn vẫn có thể truy cập mặt phẳng dữ liệu của tài nguyên — như ban quản lý nghỉ thì đèn trong nhà vẫn sáng.</p>

<h3>Giải phẫu một request ARM</h3>
<p><strong>REST API</strong> là cách gọi dịch vụ bằng HTTP: một động từ cộng một địa chỉ. Đây là request tạo (hoặc cập nhật) một resource group theo tài liệu REST:</p>
<pre><code class="language-text">PUT https://management.azure.com/subscriptions/{subscriptionId}/resourcegroups/{resourceGroupName}?api-version=2021-04-01
Authorization: Bearer &lt;token&gt;
Content-Type: application/json

{ "location": "southeastasia" }</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">PUT / GET / PATCH / POST / DELETE (động từ HTTP)</span><span class="v">PUT tạo hoặc thay; GET đọc; PATCH sửa một phần; POST gọi một hành động (liệt kê khoá, khởi động lại); DELETE xoá.</span></div>
<div class="kv"><span class="k">management.azure.com (endpoint — địa chỉ nhận)</span><span class="v">Địa chỉ ARM của Azure công cộng; các cloud riêng cho chính phủ hay khu vực có địa chỉ khác.</span></div>
<div class="kv"><span class="k">/subscriptions/…/resourcegroups/… (đường dẫn tài nguyên)</span><span class="v">Chính là phạm vi bạn đã đọc ở bài 1.2.</span></div>
<div class="kv"><span class="k">api-version (phiên bản API)</span><span class="v">Bắt buộc. Mỗi provider phát hành phiên bản mới khi thêm tính năng; ghim một ngày cụ thể để hành vi không tự đổi.</span></div>
<div class="kv"><span class="k">Authorization: Bearer (thẻ mang theo)</span><span class="v">Ai cầm token là dùng được cho tới khi hết hạn — không dán vào chat hay log.</span></div>
</div>
<p><code>PUT</code> mô tả <em>trạng thái muốn có</em>: gửi lần đầu thì tạo (201), gửi lại thì cập nhật (200). Vì thế chạy <code>az group create</code> hai lần không tạo ra hai nhóm.</p>
<div class="callout warn"><p>"Gửi lại thì không sao" chỉ đúng khi nội dung giống nhau. Gửi PUT với cấu hình thiếu hoặc khác có thể <strong>đổi</strong> tài nguyên đang chạy. Trước khi chạy lại một lệnh tạo trên tài nguyên có sẵn, xem trạng thái hiện tại bằng <code>show</code>.</p></div>

<h3>Chạy thử 1 — hỏi chính Azure CLI</h3>
<p>Chương trình sau gọi <code>az … --help</code> thật trên máy soạn với thư mục cấu hình rỗng: không đăng nhập, không tạo gì. Lưu thành <code>01-az-help.mjs</code>, cần Azure CLI (<a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>). Chạy trên macOS/Linux; trên Windows, Node không gọi được <code>az</code> kiểu này nên bạn gõ thẳng ba lệnh <code>$</code> trong phần output.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const start of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(start));
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]); j++) console.log(lines[j]);
  }
  console.log('');
}

show('rest', '    --uri --url', '    --method');
show('lock create', '    --lock-type', '    --resource-group');
show('monitor activity-log list', '    --max-events', '    --caller', '    --offset');</code></pre>
<div class="out">$ az rest --help
    --uri --url -u         [Required] : Request URL. If it doesn't start with a host, CLI assumes it
                                        as an Azure resource ID and prefixes it with the ARM
                                        endpoint of the current cloud shown by &#96;az cloud show
                                        --query endpoints.resourceManager&#96;. Common token
                                        {subscriptionId} will be replaced with the current
                                        subscription ID specified by &#96;az account set&#96;.
    --method -m                       : HTTP request method.  Allowed values: delete, get, head,
                                        options, patch, post, put.  Default: get.

$ az lock create --help
    --lock-type -t  [Required] : The type of lock restriction.  Allowed values: CanNotDelete,
                                 ReadOnly.
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az monitor activity-log list --help
    --max-events        : Maximum number of records to return.  Default: 50.
    --caller            : Caller to query for, such as an e-mail address or service principal ID.
    --offset            : Time offset of the query range, in ##d##h format.  Default: 6h.</div>
<p>Ba điều đáng nhớ. <code>az rest</code> gửi request ARM trực tiếp, và nếu địa chỉ không có tên máy thì CLI tự ghép địa chỉ ARM vào trước. Lock có đúng hai loại: <code>CanNotDelete</code> và <code>ReadOnly</code>. Còn <code>activity-log list</code> mặc định chỉ nhìn lại <strong>6 giờ</strong> và trả tối đa <strong>50</strong> bản ghi.</p>

<h3>Chạy thử 2 — một "quầy một cửa" thu nhỏ (mô phỏng)</h3>
<p>Bạn không nhìn được bên trong ARM, nên ta dựng một server Node nhỏ trên <code>127.0.0.1</code> diễn lại đúng các cửa kiểm. Ba người giả: <code>an</code> là Reader (chỉ xem), <code>binh</code> là Contributor (tạo/xoá tài nguyên, không quản quyền), <code>chi</code> là Owner (toàn quyền). Lưu <code>arm-world.json</code>:</p>
<pre><code class="language-json">{
  "tokens": { "token-an": "an", "token-binh": "binh", "token-chi": "chi" },
  "roles": { "an": "Reader", "binh": "Contributor", "chi": "Owner" }
}</code></pre>
<p>Và <code>03-arm-server.mjs</code> cùng thư mục:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { readFileSync } from 'node:fs';

const world = JSON.parse(readFileSync(new URL('arm-world.json', import.meta.url), 'utf8'));
const resources = new Set(['/subscriptions/demo/resourcegroups/rg-arm']);
const locks = new Map();
const activityLog = [];

function operation(method, path) {
  const parts = path.split('/providers/');
  const type = parts.length &gt; 1
    ? parts.at(-1).split('/').filter((_, i) =&gt; i !== 2).join('/')
    : 'Microsoft.Resources/subscriptions/resourceGroups';
  return &#96;&#36;{type}/&#36;{{ GET: 'read', PUT: 'write', DELETE: 'delete' }[method]}&#96;;
}

function allowed(role, method, op) {
  if (method === 'GET' || role === 'Owner') return true;
  return role === 'Contributor' &amp;&amp; !op.startsWith('Microsoft.Authorization/');
}

function arm(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const path = url.pathname;
  const reply = (status, code) =&gt; { res.writeHead(status); res.end(code ?? ''); };

  const user = world.tokens[req.headers.authorization?.replace('Bearer ', '')];
  if (!user) return reply(401, 'no valid token');
  const op = operation(req.method, path);
  if (!allowed(world.roles[user], req.method, op)) return reply(403, 'AuthorizationFailed');
  if (!url.searchParams.has('api-version')) return reply(400, 'api-version is missing');

  const isLock = op.startsWith('Microsoft.Authorization/locks/');
  if (req.method === 'DELETE' &amp;&amp; !isLock) {
    const hit = [...locks.keys()].find((scope) =&gt; path === scope || path.startsWith(scope + '/'));
    if (hit) return reply(409, &#96;blocked by lock "&#36;{locks.get(hit)}"&#96;);
  }

  if (req.method === 'GET') return reply(resources.has(path) ? 200 : 404);

  const existed = resources.has(path);
  if (req.method === 'PUT') resources.add(path); else resources.delete(path);
  if (isLock) {
    const [scope, name] = path.split('/providers/Microsoft.Authorization/locks/');
    if (req.method === 'PUT') locks.set(scope, name); else locks.delete(scope);
  }
  activityLog.push({ caller: user, operationName: op, status: 'Succeeded' });
  reply(req.method === 'PUT' &amp;&amp; !existed ? 201 : 200);
}

const rg = '/subscriptions/demo/resourcegroups/rg-arm';
const store = &#96;&#36;{rg}/providers/Microsoft.Storage/storageAccounts/stlabflow&#96;;
const lock = &#96;&#36;{rg}/providers/Microsoft.Authorization/locks/no-delete&#96;;
const calls = [
  [null, 'GET', rg, 'read the group without a token'],
  ['an', 'GET', rg, 'Reader reads the group'],
  ['an', 'PUT', store, 'Reader creates storage'],
  ['binh', 'PUT', store, 'Contributor creates storage'],
  ['binh', 'PUT', store, 'same PUT again'],
  ['binh', 'PUT', lock, 'Contributor creates a lock'],
  ['chi', 'PUT', lock, 'Owner creates a lock'],
  ['binh', 'DELETE', store, 'Contributor deletes storage'],
  ['chi', 'DELETE', store, 'Owner deletes storage'],
  ['chi', 'DELETE', lock, 'Owner removes the lock'],
  ['binh', 'DELETE', store, 'Contributor deletes storage'],
];

const server = http.createServer(arm);
const timer = setTimeout(() =&gt; process.exit(1), 10_000);
try {
  await new Promise((ok) =&gt; server.listen(20450, '127.0.0.1', ok));
  console.log('MÔ PHỎNG (không phải Azure Resource Manager thật) — quy tắc theo trang ARM overview, lock-resources, activity-log');
  for (const [i, [who, method, path, note]] of calls.entries()) {
    const headers = who ? { authorization: &#96;Bearer token-&#36;{who}&#96; } : {};
    const r = await fetch(&#96;http://127.0.0.1:20450&#36;{path}?api-version=2021-04-01&#96;, { method, headers });
    const who2 = (who ? &#96;&#36;{who} (&#36;{world.roles[who]})&#96; : 'anonymous').padEnd(18);
    const body = await r.text();
    console.log(&#96;&#36;{String(i + 1).padStart(2)}. &#36;{who2} &#36;{method.padEnd(6)} &#36;{r.status} &#36;{body.padEnd(28)} # &#36;{note}&#96;);
  }
  console.log('&#92;nactivity log (writes and deletes that reached a provider):');
  for (const e of activityLog) console.log(&#96;  &#36;{e.caller.padEnd(5)} &#36;{e.operationName.padEnd(48)} &#36;{e.status}&#96;);
} finally {
  clearTimeout(timer);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p>Chạy <code>node 03-arm-server.mjs</code> (cổng 20450 phải trống):</p>
<div class="out">MÔ PHỎNG (không phải Azure Resource Manager thật) — quy tắc theo trang ARM overview, lock-resources, activity-log
 1. anonymous          GET    401 no valid token               # read the group without a token
 2. an (Reader)        GET    200                              # Reader reads the group
 3. an (Reader)        PUT    403 AuthorizationFailed          # Reader creates storage
 4. binh (Contributor) PUT    201                              # Contributor creates storage
 5. binh (Contributor) PUT    200                              # same PUT again
 6. binh (Contributor) PUT    403 AuthorizationFailed          # Contributor creates a lock
 7. chi (Owner)        PUT    201                              # Owner creates a lock
 8. binh (Contributor) DELETE 409 blocked by lock "no-delete"  # Contributor deletes storage
 9. chi (Owner)        DELETE 409 blocked by lock "no-delete"  # Owner deletes storage
10. chi (Owner)        DELETE 200                              # Owner removes the lock
11. binh (Contributor) DELETE 200                              # Contributor deletes storage

activity log (writes and deletes that reached a provider):
  binh  Microsoft.Storage/storageAccounts/write          Succeeded
  binh  Microsoft.Storage/storageAccounts/write          Succeeded
  chi   Microsoft.Authorization/locks/write              Succeeded
  chi   Microsoft.Authorization/locks/delete             Succeeded
  binh  Microsoft.Storage/storageAccounts/delete         Succeeded</div>
<p>Đọc từng dòng. Dòng 1: không có thẻ thì bị đuổi ngay. Dòng 3 và 6: có thẻ nhưng vai không cho — mã <code>AuthorizationFailed</code> là mã thật bạn sẽ gặp. Lưu ý dòng 6: <strong>Contributor không tạo được lock</strong>. Dòng 8 và 9: lock chặn cả Contributor lẫn <strong>Owner</strong>. Dòng 10–11: Owner gỡ lock thì xoá được ngay.</p>
<p>Mô phỏng giữ đúng: xác thực trước, phân quyền theo vai, lock đè lên quyền, yêu cầu bị từ chối ở khâu xác thực/phân quyền không vào sổ. Nó <strong>bỏ qua</strong>: token thật, kế thừa quyền đầy đủ, Policy, lock <code>ReadOnly</code>. Các số 401, 403, 409 là lựa chọn của mô phỏng theo thói quen HTTP; trên Azure thật hãy đọc thông báo lỗi. Mô phỏng cũng không khẳng định Azure có ghi sổ yêu cầu bị lock chặn hay không.</p>

<h3>Việc lâu, việc trùng và gọi quá nhiều</h3>
<ul>
<li><strong>Thao tác bất đồng bộ</strong> (asynchronous — nhận việc trước, làm xong sau): ARM có thể trả <code>201</code> hoặc <code>202</code> khi việc chưa xong, kèm header (dòng thông tin đầu phản hồi) <code>Azure-AsyncOperation</code> hoặc <code>Location</code> để hỏi tiến độ, và <code>Retry-After</code> là số giây nên chờ. Trạng thái kết thúc là <code>Succeeded</code>, <code>Failed</code> hoặc <code>Canceled</code>. CLI thường tự chờ giùm bạn; thêm <code>--no-wait</code> thì nó trả về ngay.</li>
<li><strong>Hai người sửa cùng một tài nguyên</strong>: theo tài liệu, một thao tác thành công, thao tác kia nhận lỗi <code>409</code> (xung đột).</li>
<li><strong>Gọi quá dày</strong>: ARM trả <code>429 Too Many Requests</code> kèm <code>Retry-After</code>. Script phải chờ đúng số giây đó rồi mới thử lại; gọi sớm hơn thì không được xử lý.</li>
</ul>
<div class="callout warn"><p><strong>Nếu script thấy lệnh trả về rồi mà tài nguyên chưa dùng được thì sao?</strong> Đừng thêm <code>sleep</code> theo cảm tính. Hỏi trạng thái: <code>az … show --query provisioningState</code> (với resource group là <code>properties.provisioningState</code>) cho tới khi ra trạng thái kết thúc, và đặt giới hạn số lần hỏi.</p></div>

<h3>az CLI trả JSON, còn --query là cái rây</h3>
<p>Mặc định Azure CLI in <strong>JSON</strong> (định dạng dữ liệu dạng cặp tên–giá trị). Hai núm vặn:</p>
<ul>
<li><code>--query</code>: lọc và định hình bằng <strong>JMESPath</strong> (ngôn ngữ truy vấn trên JSON).</li>
<li><code>--output</code> (<code>-o</code>): chọn kiểu in: <code>json</code>, <code>jsonc</code>, <code>table</code>, <code>tsv</code> (cách nhau bằng tab), <code>yaml</code>, <code>yamlc</code>, <code>none</code>.</li>
</ul>
<p><code>az version</code> không cần đăng nhập, nên luyện được ngay. Đây là chạy thật (trên Windows, gõ thẳng các lệnh <code>$</code> trong output; quy tắc dấu nháy có thể khác):</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = {
  ...process.env,
  AZURE_CONFIG_DIR: 'tmp/azure-trong',
  AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions',
  AZURE_CORE_COLLECT_TELEMETRY: 'no',
};

function run(...args) {
  const shown = args.map((a) =&gt; (/[ {}()"]/.test(a) ? &#96;'&#36;{a}'&#96; : a)).join(' ');
  console.log(&#96;$ az &#36;{shown}&#96;);
  console.log(execFileSync('az', args, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd());
  console.log('');
}

run('version');
run('version', '--query', '"azure-cli"', '--output', 'tsv');
run('version', '--query', '{cli: "azure-cli", core: "azure-cli-core"}', '--output', 'table');
run('version', '--query', '["azure-cli", "azure-cli-telemetry"]', '--output', 'tsv');
run('version', '--query', 'length(keys(extensions))');
run('version', '--query', '"Azure-CLI"');</code></pre>
<div class="out">$ az version
{
  "azure-cli": "2.93.0",
  "azure-cli-core": "2.93.0",
  "azure-cli-telemetry": "1.1.0",
  "extensions": {}
}

$ az version --query '"azure-cli"' --output tsv
2.93.0

$ az version --query '{cli: "azure-cli", core: "azure-cli-core"}' --output table
Cli     Core
------  ------
2.93.0  2.93.0

$ az version --query '["azure-cli", "azure-cli-telemetry"]' --output tsv
2.93.0
1.1.0

$ az version --query 'length(keys(extensions))'
0

$ az version --query '"Azure-CLI"'</div>
<p>Lệnh cuối in ra <strong>trống</strong>: <code>"Azure-CLI"</code> viết hoa khác tên thật <code>azure-cli</code>. JMESPath phân biệt hoa thường và không báo lỗi khi sai tên. Dấu nháy kép bọc <code>"azure-cli"</code> là vì tên có dấu gạch nối.</p>
<table>
<thead><tr><th>Mẫu JMESPath</th><th>Nghĩa</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td><code>properties.provisioningState</code></td><td>đi vào trường con</td><td>trạng thái của một resource group</td></tr>
<tr><td><code>[].name</code></td><td>lấy một trường của mọi phần tử</td><td>tên các tài nguyên</td></tr>
<tr><td><code>[?location=='southeastasia']</code></td><td>lọc; chuỗi đặt trong nháy <em>đơn</em></td><td>tài nguyên ở một region</td></tr>
<tr><td><code>[].{ten:name, loai:type}</code></td><td>tạo đối tượng với tên cột bạn đặt</td><td>bảng gọn để dán vào báo cáo</td></tr>
<tr><td><code>[].[name, location]</code></td><td>tạo danh sách, giữ đúng thứ tự cột</td><td>đưa vào script với <code>-o tsv</code></td></tr>
<tr><td><code>length(@)</code></td><td>đếm phần tử</td><td>có bao nhiêu tài nguyên</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tách cột <code>tsv</code> của một đối tượng bằng vị trí.</strong> Tài liệu nói <code>tsv</code> không bảo đảm thứ tự; script lấy "cột thứ hai" có thể lấy nhầm. Hãy chọn rõ thứ tự bằng danh sách <code>[].[id, location, name]</code>, hoặc mỗi lần chỉ lấy một giá trị. Bẫy anh em: trong PowerShell và cmd, quy tắc thoát dấu nháy khác bash — chép lệnh giữa các shell thì kiểm lại.</p></div>

<h3>Thấy request thật: --debug và az rest</h3>
<p>Muốn tin rằng CLI chỉ là lớp vỏ của REST API, hãy tự xem. Cần tài khoản đã đăng nhập, và một resource group (tạo ở phần lab phía dưới):</p>
<pre><code class="language-bash"># CLI gửi gì đi? tìm các dòng có địa chỉ ARM
az group show --name rg-labflow-arm --debug 2&gt;&amp;1 | grep -i "management.azure.com"

# gửi đúng request đó bằng tay; {subscriptionId} được CLI tự điền
az rest --method get &#92;
  --url "https://management.azure.com/subscriptions/{subscriptionId}/resourcegroups/rg-labflow-arm?api-version=2021-04-01"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> lệnh đầu in ít nhất một dòng chứa đường dẫn kết thúc bằng tên resource group và tham số <code>api-version</code>. Lệnh sau trả JSON mô tả cùng nhóm đó. <strong>Đạt khi</strong> bạn chỉ ra được phương thức, đường dẫn và <code>api-version</code>. Đầu ra <code>--debug</code> rất dài và có thể chứa thông tin nhạy cảm: đừng dán nguyên vào chat hay ticket.</p></div>

<h3>Activity log — cuốn sổ trực của toà nhà</h3>
<p>Activity log ghi các thao tác trên <strong>mặt phẳng điều khiển</strong> của subscription. Những điều đã kiểm trên trang chính thức (đọc ngày 08/12/2026):</p>
<ul>
<li>Có sẵn, không cần cấu hình. Giữ <strong>90 ngày</strong> rồi xoá; trong thời gian đó không tính phí.</li>
<li>Muốn giữ lâu hơn: tạo <strong>diagnostic setting</strong> (cấu hình xuất log) gửi sang Log Analytics (kho truy vấn log, bảng <code>AzureActivity</code>), Storage hoặc Event Hubs. Phần lưu thêm có thể tính phí.</li>
<li>Thường <strong>không</strong> ghi thao tác đọc.</li>
<li><strong>Không</strong> phải sổ đăng nhập hay sổ kiểm quyền: yêu cầu bị ARM từ chối ở khâu xác thực/phân quyền trước khi thao tác bắt đầu thì không có dòng nào.</li>
<li>Việc trên mặt phẳng dữ liệu không nằm ở đây. Chúng thuộc <strong>resource log</strong> (log của từng tài nguyên), mặc định không thu, phải bật bằng diagnostic setting.</li>
</ul>
<p>Mỗi dòng có các trường bạn cần: <code>caller</code> (ai gọi: email người hoặc ID của danh tính ứng dụng), <code>operationName.value</code> (việc gì), <code>status.value</code> (kết quả), <code>eventTimestamp</code> (giờ, UTC — giờ chuẩn quốc tế; Việt Nam là UTC+7), <code>resourceId</code> (trên cái gì), <code>correlationId</code> (mã nối các dòng thuộc cùng một thao tác).</p>
<p><strong>Xem trên portal:</strong> <strong>Monitor → Activity log</strong>, hoặc mở subscription hay resource group rồi chọn mục <strong>Activity log</strong>. Mở từ đâu thì bộ lọc đặt theo đó, nên nhớ kiểm lại phạm vi và khoảng thời gian.</p>

<h3>Chạy thử 3 — điều tra "ai xoá storage account?"</h3>
<p>Dưới đây là dữ liệu <strong>giả</strong>, viết theo tên trường của tài liệu (đã lược bớt nhiều trường). Lưu thành <code>activity-sample.json</code>:</p>
<pre><code class="language-json">[
  {"eventTimestamp":"2026-12-07T14:05:11Z","caller":"binh@example.com","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Web/sites/write"},"status":{"value":"Succeeded"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Web/sites/app-labflow","correlationId":"corr-a"},
  {"eventTimestamp":"2026-12-07T14:40:02Z","caller":"00000000-0000-0000-0000-0000000000c1","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Authorization/locks/delete"},"status":{"value":"Succeeded"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Authorization/locks/no-delete","correlationId":"corr-b"},
  {"eventTimestamp":"2026-12-07T14:41:30Z","caller":"00000000-0000-0000-0000-0000000000c1","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Storage/storageAccounts/delete"},"status":{"value":"Started"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Storage/storageAccounts/stlabflow","correlationId":"corr-c"},
  {"eventTimestamp":"2026-12-07T14:41:36Z","caller":"00000000-0000-0000-0000-0000000000c1","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Storage/storageAccounts/delete"},"status":{"value":"Succeeded"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Storage/storageAccounts/stlabflow","correlationId":"corr-c"},
  {"eventTimestamp":"2026-12-07T15:10:00Z","caller":"chi@example.com","category":{"value":"Administrative"},"operationName":{"value":"Microsoft.Web/sites/restart/action"},"status":{"value":"Failed"},"resourceId":"/subscriptions/demo/resourceGroups/rg-labflow-prod/providers/Microsoft.Web/sites/app-labflow","correlationId":"corr-d"}
]</code></pre>
<p><code>jq</code> là công cụ lọc JSON trên dòng lệnh (↪ đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-4-jq">jq cho log JSON</a>). Lưu <code>05-activity.sh</code> cùng thư mục rồi chạy <code>bash 05-activity.sh</code> (cần cài <code>jq</code>; Windows dùng Git Bash hoặc WSL):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
file="$(dirname "$0")/activity-sample.json"
echo 'jq THẬT chạy trên dữ liệu GIẢ (activity-sample.json) — không phải log của một subscription nào'
echo
echo '# 1. Ai đã xoá gì (chỉ dòng Succeeded)?'
jq -r '.[]
  | select(.operationName.value | endswith("/delete"))
  | select(.status.value == "Succeeded")
  | [.eventTimestamp, .caller, .operationName.value] | @tsv' "$file"
echo
echo '# 2. Cùng một thao tác (correlationId = corr-c) có mấy dòng?'
jq -r '.[] | select(.correlationId == "corr-c") | [.eventTimestamp, .status.value] | @tsv' "$file"
echo
echo '# 3. Việc nào thất bại?'
jq -r '.[] | select(.status.value == "Failed") | [.caller, .operationName.value] | @tsv' "$file"</code></pre>
<div class="out">jq THẬT chạy trên dữ liệu GIẢ (activity-sample.json) — không phải log của một subscription nào

# 1. Ai đã xoá gì (chỉ dòng Succeeded)?
2026-12-07T14:40:02Z	00000000-0000-0000-0000-0000000000c1	Microsoft.Authorization/locks/delete
2026-12-07T14:41:36Z	00000000-0000-0000-0000-0000000000c1	Microsoft.Storage/storageAccounts/delete

# 2. Cùng một thao tác (correlationId = corr-c) có mấy dòng?
2026-12-07T14:41:30Z	Started
2026-12-07T14:41:36Z	Succeeded

# 3. Việc nào thất bại?
chi@example.com	Microsoft.Web/sites/restart/action</div>
<p>Câu chuyện hiện ra: một danh tính ứng dụng (dãy số, không phải email) <strong>gỡ lock lúc 14:40:02</strong> rồi xoá storage account hơn một phút sau. Giờ UTC, tức 21:40 giờ Việt Nam. Thao tác xoá có hai dòng cùng <code>correlationId</code>: <code>Started</code> và <code>Succeeded</code> — đếm số dòng không phải đếm số lần xoá.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt phạm vi và thời gian</div><div class="lz-nsub">Subscription nào, resource group nào, khoảng giờ nào (đổi sang UTC).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lọc thao tác xoá đã thành công</div><div class="lz-nsub">operationName kết thúc bằng /delete, status Succeeded.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xác định caller</div><div class="lz-nsub">Người thật hay danh tính của pipeline? Dãy ID thì tra trong Entra ID hoặc hỏi người quản trị.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xem việc ngay trước đó</div><div class="lz-nsub">Có ai gỡ lock, đổi quyền không?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Báo cáo bằng chứng, không đổ lỗi</div><div class="lz-nsub">Gửi giờ, caller, thao tác, resourceId. Pipeline chạy thì còn phải hỏi ai bấm pipeline.</div></div></div>
</div>
<p>Trên tài khoản thật, câu hỏi số 1 và 2 viết thế này:</p>
<pre><code class="language-bash">az monitor activity-log list --resource-group rg-labflow-arm --offset 7d --max-events 200 &#92;
  --query "[?ends_with(operationName.value, '/delete') &amp;&amp; status.value=='Succeeded'].{time:eventTimestamp, who:caller, what:operationName.value}" &#92;
  --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> một bảng ba cột, hoặc không có dòng nào nếu 7 ngày qua chưa xoá gì trong nhóm. <strong>Đạt khi</strong> sau phần lab bạn thấy thao tác xoá lock với <code>who</code> là chính bạn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "log trống, vậy là không ai làm gì".</strong> Quên <code>--offset</code> thì bạn chỉ nhìn 6 giờ gần nhất; quá 50 bản ghi thì bị cắt vì <code>--max-events</code>; sai subscription thì nhìn nhầm sổ; việc xảy ra trên mặt phẳng dữ liệu thì không bao giờ có ở đây. Kiểm đủ bốn điều này trước khi kết luận.</p></div>

<h3>Resource lock — tấm niêm phong chống lỡ tay</h3>
<p>Lock giống miếng băng dán đè lên nút "xoá": người có quyền vẫn phải <em>cố ý gỡ băng</em> trước. Hai loại:</p>
<table>
<thead><tr><th>Loại (CLI / portal)</th><th>Đọc</th><th>Sửa</th><th>Xoá</th></tr></thead>
<tbody>
<tr><td><code>CanNotDelete</code> / Delete</td><td>được</td><td>được</td><td><strong>không</strong></td></tr>
<tr><td><code>ReadOnly</code> / Read-only</td><td>được</td><td><strong>không</strong></td><td><strong>không</strong></td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">Lock ở đây phủ mọi resource group và tài nguyên bên dưới. Management group thì không đặt được lock.</span></div>
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">Tài nguyên thêm vào <em>sau này</em> cũng kế thừa lock.</span></div>
<div class="lz-layer"><span class="lz-k">Tài nguyên</span><span class="lz-v">Chuỗi kế thừa có nhiều lock thì cái chặt nhất thắng. Có một tài nguyên mang lock Delete thì xoá cả nhóm bị chặn toàn bộ — không xoá được một phần.</span></div>
</div>
<p>Bốn điều phải thuộc:</p>
<ul>
<li>Lock áp lên <strong>mọi người, mọi vai</strong>, kể cả Owner. Nó đè lên quyền.</li>
<li>Muốn tạo hay gỡ lock cần quyền <code>Microsoft.Authorization/locks/*</code>. Owner và User Access Administrator (vai quản việc cấp quyền) có; Contributor không.</li>
<li>Lock chỉ áp lên <strong>mặt phẳng điều khiển</strong>. Nó không giữ được blob, hàng trong bảng hay tệp trong máy ảo.</li>
<li>Huỷ cả subscription thì lock không chặn.</li>
</ul>
<p><strong>Đặt lock trên portal:</strong> mở tài nguyên hoặc resource group → <strong>Settings → Locks</strong> → <strong>Add</strong>, đặt tên và chọn loại <strong>Delete</strong> hoặc <strong>Read-only</strong>. Ở subscription, mục này tên là <strong>Resource locks</strong>.</p>

<h3>ReadOnly chặn nhiều hơn bạn tưởng</h3>
<p>Nhiều thao tác nghe như "chỉ xem" thật ra là <code>POST</code>, và <code>ReadOnly</code> chặn chúng. Vài tác dụng phụ tài liệu liệt kê:</p>
<table>
<thead><tr><th>Đặt lock</th><th>Hậu quả bất ngờ</th></tr></thead>
<tbody>
<tr><td><code>ReadOnly</code> trên storage account</td><td>Không liệt kê được khoá truy cập (list keys là POST)</td></tr>
<tr><td><code>ReadOnly</code> trên resource group có máy ảo</td><td>Không start/restart được máy</td></tr>
<tr><td><code>ReadOnly</code> trên resource group có App Service plan (gói máy chạy web)</td><td>Không tăng cỡ hay thêm máy được</td></tr>
<tr><td><code>CanNotDelete</code> trên resource group</td><td>Không xoá được gán quyền (role assignment); lịch sử deployment không tự dọn, đầy 800 bản thì deployment mới thất bại</td></tr>
</tbody>
</table>

<h3>Chạy thử 4 — đoán trước lock chặn gì (mô phỏng)</h3>
<p>Lưu <code>locks.json</code> (đường dẫn viết tắt cho dễ đọc):</p>
<pre><code class="language-json">{
  "locks": [
    { "scope": "/rg-labflow-prod", "level": "CanNotDelete" },
    { "scope": "/rg-labflow-prod/storage/stlabflow", "level": "ReadOnly" },
    { "scope": "/rg-labflow-dev/postgres/pg-dev", "level": "CanNotDelete" }
  ],
  "requests": [
    { "what": "view the web app", "plane": "control", "method": "GET", "scope": "/rg-labflow-prod/web/app" },
    { "what": "change app settings", "plane": "control", "method": "PUT", "scope": "/rg-labflow-prod/web/app" },
    { "what": "restart the web app", "plane": "control", "method": "POST", "scope": "/rg-labflow-prod/web/app" },
    { "what": "delete the web app", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-prod/web/app" },
    { "what": "list storage account keys", "plane": "control", "method": "POST", "scope": "/rg-labflow-prod/storage/stlabflow" },
    { "what": "delete one blob (a file)", "plane": "data", "method": "DELETE", "scope": "/rg-labflow-prod/storage/stlabflow" },
    { "what": "DROP TABLE inside PostgreSQL", "plane": "data", "method": "SQL", "scope": "/rg-labflow-dev/postgres/pg-dev" },
    { "what": "delete the whole dev group", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-dev" }
  ]
}</code></pre>
<p>Và <code>04-locks.mjs</code> cùng thư mục, chạy bằng <code>node 04-locks.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const file = process.argv[2] ?? new URL('locks.json', import.meta.url);
const { locks, requests } = JSON.parse(readFileSync(file, 'utf8'));
const under = (child, parent) =&gt; child === parent || child.startsWith(parent + '/');

function check({ plane, method, scope }) {
  if (plane === 'data') return 'ĐI QUA — lock không áp lên mặt phẳng dữ liệu';
  if (method === 'GET') return 'ĐI QUA — chỉ đọc';
  const hit = locks.filter((l) =&gt; under(scope, l.scope) || (method === 'DELETE' &amp;&amp; under(l.scope, scope)));
  const blocking = method === 'DELETE' ? hit[0] : hit.find((l) =&gt; l.level === 'ReadOnly');
  return blocking ? &#96;BỊ CHẶN — &#36;{blocking.level} tại &#36;{blocking.scope}&#96; : 'ĐI QUA — không lock nào cấm việc này';
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang lock-resources');
console.log('(giả định người gọi đã có đủ quyền RBAC)');
for (const r of requests) console.log(&#96;&#36;{r.what.padEnd(30)} &#36;{r.method.padEnd(6)} &#36;{check(r)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang lock-resources
(giả định người gọi đã có đủ quyền RBAC)
view the web app               GET    ĐI QUA — chỉ đọc
change app settings            PUT    ĐI QUA — không lock nào cấm việc này
restart the web app            POST   ĐI QUA — không lock nào cấm việc này
delete the web app             DELETE BỊ CHẶN — CanNotDelete tại /rg-labflow-prod
list storage account keys      POST   BỊ CHẶN — ReadOnly tại /rg-labflow-prod/storage/stlabflow
delete one blob (a file)       DELETE ĐI QUA — lock không áp lên mặt phẳng dữ liệu
DROP TABLE inside PostgreSQL   SQL    ĐI QUA — lock không áp lên mặt phẳng dữ liệu
delete the whole dev group     DELETE BỊ CHẶN — CanNotDelete tại /rg-labflow-dev/postgres/pg-dev</div>
<p>Ba dòng đáng nghĩ. Dòng xoá blob và <code>DROP TABLE</code> <strong>đi qua</strong>: dữ liệu vẫn mất được dù tài nguyên đang khoá. Dòng cuối: dev không khoá cả nhóm, nhưng một CSDL bên trong có lock nên xoá nhóm bị chặn. Mô phỏng bỏ qua phần lớn tác dụng phụ đặc thù của từng dịch vụ (ví dụ xoá file share qua mỗi mặt phẳng cho kết quả khác nhau).</p>
<p><strong>Bài học ngoài đời:</strong> theo postmortem (báo cáo sau sự cố) chính thức của GitLab về ngày 31/01/2017, dữ liệu trên máy CSDL chính bị xoá nhầm khi xử lý sự cố nhân bản; GitLab.com ngừng nhiều giờ và mất vĩnh viễn một phần thay đổi dữ liệu, nhiều cơ chế sao lưu không chạy như tưởng. Đó là việc xoá <em>dữ liệu bên trong máy</em> — loại việc mà một lock trên tài nguyên Azure không chặn. Lock không thay cho sao lưu đã diễn tập khôi phục (<a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">bài 7.4</a>).</p>
<p><strong>Góc kẻ xấu (giả định):</strong> ai đó <em>đã lấy được</em> token của một danh tính có vai Owner. Lock không cản được: gỡ lock rồi xoá. Dữ liệu mẫu ở trên cho thấy đúng chuỗi thao tác đó, do một danh tính ứng dụng thực hiện. <strong>MFA (xác thực nhiều lớp) không cứu được lúc này</strong>: nó không vô hiệu token đã cấp, và danh tính ứng dụng không dùng MFA. MFA chỉ giúp chặn việc chiếm tài khoản <em>người</em> để lấy token mới.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phòng trước</span><span class="lz-t">Ít thứ để mất</span><span class="lz-d">Quyền tối thiểu; Owner chỉ cấp có thời hạn bằng PIM (Privileged Identity Management — bật quyền khi cần, tự hết hạn); pipeline dùng workload identity (đổi token ngắn hạn, không lưu mật khẩu) hoặc managed identity (danh tính do Azure quản, không có bí mật để giữ); không để token lọt vào log, chat, mã.</span></div>
<div class="lz-step"><span class="lz-k">Phát hiện</span><span class="lz-t">Biết sớm, còn bằng chứng</span><span class="lz-d">Cảnh báo khi có thao tác <code>Microsoft.Authorization/locks/delete</code>; xuất Activity log ra nơi người vận hành thường ngày không sửa được.</span></div>
<div class="lz-step"><span class="lz-k">Đã lộ</span><span class="lz-t">Cắt đường vào</span><span class="lz-d">Thu hồi phiên (tài khoản người), vô hiệu danh tính, hoặc xoay (thay mới) bí mật đã lộ; gỡ luôn vai Owner của danh tính đó.</span></div>
</div>
<div class="callout warn"><p>Thu hồi phiên, vô hiệu danh tính hay xoay bí mật chủ yếu chặn việc lấy token <em>mới</em>. Access token (token dùng để gọi API) đã cấp có thể vẫn chạy tới khi hết hạn, thường khoảng 60–90 phút; token của managed identity được lưu đệm tới khoảng 24 giờ. Vì vậy gỡ cả gán vai (thay đổi có thể mất vài phút mới có hiệu lực) rồi theo dõi Activity log, đừng coi như đã xong.</p></div>

<h3>Lab trên tài khoản của bạn (20 phút)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: đã đặt ngân sách và cảnh báo, đã <code>az login</code>. Để làm bước lock bạn cần là Owner của subscription học. Đừng làm trên subscription của công ty hay khách hàng. Kiểm giá VNet (mạng ảo) trên trang giá chính thức trước khi tạo. Trong lệnh tạo nhóm, thay <code>ten-cua-ban</code> bằng tên của bạn (viết liền, không dấu).</p>
<pre><code class="language-bash">az account show --query name --output tsv          # đúng subscription học?
az group create --name rg-labflow-arm --location southeastasia --tags owner=ten-cua-ban environment=lab
az group show --name rg-labflow-arm --query "{name:name, state:properties.provisioningState, tags:tags}"
az network vnet create --resource-group rg-labflow-arm --name vnet-labflow-arm
az resource list --resource-group rg-labflow-arm --query "[].{name:name, type:type}" --output table

az lock create --name lock-no-delete --lock-type CanNotDelete --resource-group rg-labflow-arm
az lock list --resource-group rg-labflow-arm --output table
az group delete --name rg-labflow-arm              # gõ y: lệnh này PHẢI thất bại</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> nhóm ở trạng thái <code>Succeeded</code>; danh sách tài nguyên có một VNet; danh sách lock có <code>lock-no-delete</code>; lệnh xoá nhóm báo lỗi nói phạm vi đang bị khoá. <strong>Đạt khi</strong> sau lệnh cuối, <code>az group exists --name rg-labflow-arm</code> vẫn in <code>true</code>. Nếu nhóm biến mất, bước tạo lock đã không thành công — xem lại thông báo của nó.</p></div>
<p><strong>Dọn dẹp</strong> (gỡ lock trước, rồi xoá):</p>
<pre><code class="language-bash">az lock delete --name lock-no-delete --resource-group rg-labflow-arm
az group delete --name rg-labflow-arm --yes
az group exists --name rg-labflow-arm
az monitor activity-log list --resource-group rg-labflow-arm --offset 1h --max-events 100 &#92;
  --query "[].{time:eventTimestamp, who:caller, what:operationName.value, status:status.value}" --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> <code>az group exists</code> in <code>false</code>; bảng log có thao tác tạo lock, xoá lock và xoá resource group với tên của bạn. Log có thể xuất hiện trễ — đợi vài phút rồi chạy lại. <strong>Đạt khi</strong> không còn nhóm <code>rg-labflow-arm</code> và bạn đọc được dòng <code>Microsoft.Authorization/locks/delete</code>.</p></div>

<h3>cuongthai.com: khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com chạy Docker Compose trên một VPS (máy chủ ảo thuê riêng), deploy bằng một script chạy tay. Ở đó không có một "quầy một cửa" kiểu ARM đứng giữa người vận hành và máy: việc triển khai nằm trong chính script đó. Sự cố ngày 03/07/2026 — hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau làm feed lỗi 500 — được sửa bằng cách chỉ còn một đường deploy với trình tự cố định.</p></div>
<p>Với một người, một máy, thì script cộng git là hợp lý. ARM, phân quyền, lock và Activity log đáng giá khi nhiều người và nhiều pipeline cùng chạm một môi trường, khi khách hàng đòi bằng chứng "ai đổi gì", và khi một lệnh xoá nhầm tốn hơn nhiều so với công đặt lock. Lưu ý: ARM không tự sắp thứ tự cho một quy trình deploy của bạn — lỗi <code>409</code> chỉ nói hai thao tác đụng cùng một tài nguyên.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường nhận vai Reader hoặc Contributor ở <em>một</em> resource group trong tenant của khách. Nghĩa là bạn có thể không tạo/gỡ được lock: thấy <code>AuthorizationFailed</code> thì gửi nguyên thông báo (hành động + phạm vi) cho người quản trị, đừng xin "cho em Owner".</li>
<li>Production (môi trường thật) và tài nguyên giữ dữ liệu đặt <code>CanNotDelete</code>, ghi lý do vào <code>--notes</code>. <code>ReadOnly</code> chỉ dùng sau khi đã thử xem nó làm hỏng gì.</li>
<li>Lock khai trong mã hạ tầng (<a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">Bicep, bài 10.1</a>) để dựng lại không bị quên. Cách quản lock ở quy mô lớn học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>.</li>
<li>Activity log xuất sang Log Analytics để giữ lâu hơn 90 ngày và đặt cảnh báo.</li>
<li>Pipeline chạy bằng danh tính riêng, quyền hẹp; không dùng tài khoản cá nhân, để cột <code>caller</code> phân biệt được người và máy.</li>
<li>Không sửa tay trên portal thứ đã quản bằng mã; sửa gấp thì ghi lại và đưa về mã.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Portal và Azure CLI khác nhau thế nào về bản chất?"</strong><br>Mẫu: "Cả hai là khách của cùng một API quản lý, Azure Resource Manager. ARM xác thực, kiểm quyền rồi chuyển cho resource provider; nên quyền và lock áp như nhau." <em>Hỏi tiếp: vì sao lại muốn một cửa duy nhất?</em> Để quyền, lock, luật và nhật ký chỉ cần làm một chỗ. <em>Lỗi hay gặp:</em> nói "dùng CLI thì không bị chặn quyền", hoặc bảo mọi thứ kể cả đọc tệp trong storage đều đi qua ARM.</p>
<p><strong>2 (intern/fresher). "Lock CanNotDelete khác ReadOnly? Owner có xoá được tài nguyên bị khoá không?"</strong><br>Mẫu: "CanNotDelete cho sửa, cấm xoá; ReadOnly cấm cả sửa. Owner không xoá được khi lock còn, nhưng Owner gỡ được lock rồi xoá." <em>Hỏi tiếp: vậy lock có phải biện pháp bảo mật?</em> Chủ yếu chống lỡ tay; chống kẻ có quyền cao phải dùng quyền tối thiểu, Owner có thời hạn (PIM) và cảnh báo. MFA giúp chặn việc chiếm tài khoản người để lấy token mới, nhưng không vô hiệu token đã lộ; lúc đó phải thu hồi phiên, vô hiệu danh tính hoặc xoay bí mật. <em>Lỗi hay gặp:</em> nghĩ lock bảo vệ được dữ liệu bên trong.</p>
<p><strong>3 (1–2 năm). "Một tài nguyên biến mất tối qua, bạn điều tra thế nào?"</strong><br>Mẫu: "Mở Activity log đúng subscription, nới khoảng thời gian, lọc thao tác delete thành công, xem caller, resourceId, correlationId và các thao tác trước đó; quá 90 ngày thì tìm trong nơi đã xuất log." <em>Hỏi tiếp: vì sao có khi không thấy gì?</em> Ngoài khoảng giữ, sai phạm vi, giới hạn mặc định của lệnh, hoặc thứ bị xoá là dữ liệu (mặt phẳng dữ liệu). <em>Lỗi hay gặp:</em> chạy lệnh mặc định rồi kết luận ngay.</p>
<p><strong>4 (3+ năm). "Script triển khai thỉnh thoảng nhận 429 và có lúc chạy tiếp khi tài nguyên chưa xong. Sửa thế nào?"</strong><br>Mẫu: "Tôn trọng Retry-After khi 429; với thao tác bất đồng bộ thì theo Azure-AsyncOperation hoặc Location, hoặc hỏi provisioningState tới trạng thái kết thúc, có giới hạn thời gian; giảm gọi đọc lặp lại." <em>Hỏi tiếp: vì sao không chỉ thêm sleep?</em> Thời gian thay đổi theo tải; sleep cố định vừa chậm vừa vẫn hỏng. <em>Lỗi hay gặp:</em> thử lại ngay lập tức trong vòng lặp.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống: đội muốn đổi lock của nhóm production sang <code>ReadOnly</code> "cho chắc". Hãy đoán trước (ghi ra giấy) dòng nào của chạy thử 4 sẽ đổi.</li>
<li>Trong <code>locks.json</code>, đổi lock của <code>/rg-labflow-prod</code> thành <code>ReadOnly</code>, chạy <code>node 04-locks.mjs</code>, so với dự đoán.</li>
<li>Viết 2 câu cho đội: đổi như vậy sẽ cản việc vận hành nào.</li>
<li>Trong <code>05-activity.sh</code>, thêm câu hỏi số 4: in giờ và thao tác của riêng <code>binh@example.com</code>.</li>
<li>Gõ <code>az version --query '"azure-cli-core"' -o tsv</code> và giải thích vì sao cần dấu nháy kép bên trong.</li>
</ol><p><strong>Đạt khi:</strong> đúng bốn dòng đổi, cả bốn thành <code>BỊ CHẶN — ReadOnly tại /rg-labflow-prod</code>:</p><ul><li><code>change app settings</code> và <code>restart the web app</code>: từ <code>ĐI QUA</code> thành bị chặn.</li><li><code>delete the web app</code>: vẫn bị chặn, nhưng lý do đổi từ <code>CanNotDelete</code> sang <code>ReadOnly</code>.</li><li><code>list storage account keys</code>: vẫn bị chặn, nhưng phạm vi báo đổi từ <code>/rg-labflow-prod/storage/stlabflow</code> thành <code>/rg-labflow-prod</code>. Lock trên storage account vẫn còn đó; mô phỏng chỉ in lock đầu tiên khớp.</li></ul><p>Ngoài ra, câu hỏi số 4 in đúng một dòng có <code>Microsoft.Web/sites/write</code>; lệnh <code>az</code> in một số phiên bản.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Azure Resource Manager (trình quản lý tài nguyên)</span><span class="v">Lớp nhận, xác thực, kiểm quyền mọi yêu cầu quản lý rồi chuyển cho dịch vụ.</span></div>
<div class="kv"><span class="k">Control plane / data plane (mặt phẳng điều khiển / dữ liệu)</span><span class="v">Quản lý tài nguyên / dùng tài nguyên.</span></div>
<div class="kv"><span class="k">Resource provider (nhà cung cấp tài nguyên)</span><span class="v">Bộ thao tác REST của một dịch vụ, ví dụ Microsoft.Storage.</span></div>
<div class="kv"><span class="k">api-version (phiên bản API)</span><span class="v">Tham số bắt buộc, quyết định hành vi của request.</span></div>
<div class="kv"><span class="k">JMESPath (ngôn ngữ truy vấn JSON)</span><span class="v">Thứ viết sau <code>--query</code>; phân biệt hoa thường.</span></div>
<div class="kv"><span class="k">Activity log (nhật ký hoạt động)</span><span class="v">Sổ thao tác điều khiển của subscription, giữ 90 ngày.</span></div>
<div class="kv"><span class="k">Resource lock (khoá tài nguyên)</span><span class="v">CanNotDelete hoặc ReadOnly, kế thừa xuống, đè lên quyền.</span></div>
<div class="kv"><span class="k">correlationId (mã liên kết)</span><span class="v">Nối các dòng log thuộc cùng một thao tác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Portal, CLI, SDK và pipeline đều quản lý Azure qua ARM, nơi xác thực và phân quyền trước khi giao cho resource provider.</li>
<li>Dùng dữ liệu bên trong tài nguyên là mặt phẳng dữ liệu, không đi qua ARM.</li>
<li><code>--query</code> lọc JSON bằng JMESPath; sai hoa thường cho kết quả trống, còn <code>tsv</code> thì phải tự chốt thứ tự cột.</li>
<li>Activity log trả lời "ai làm gì" trong 90 ngày, thường không ghi đọc và không thấy việc trên dữ liệu.</li>
<li>Lock đè cả quyền Owner nhưng gỡ được; nó chống lỡ tay, không thay sao lưu.</li>
<li><code>ReadOnly</code> có thể chặn cả khởi động lại và liệt kê khoá — thử trước khi đặt lên production.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Resource Manager overview</span><span class="lc-sub">ARM làm gì với mỗi request, phạm vi và resource provider.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/control-plane-and-data-plane" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Control plane and data plane</span><span class="lc-sub">Ranh giới quyết định lock và Activity log với tới đâu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lock your resources</span><span class="lc-sub">Hai loại lock và danh sách đầy đủ tác dụng phụ — đọc trước khi khoá production.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/platform/activity-log" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Azure activity log</span><span class="lc-sub">Ghi gì, không ghi gì, giữ bao lâu, xuất đi đâu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/use-azure-cli-successfully-query" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Query Azure CLI output with JMESPath</span><span class="lc-sub">Lọc, đổi tên cột và quy tắc dấu nháy theo từng shell.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem — 31 January 2017</span><span class="lc-sub">Đọc để thấy xoá nhầm dữ liệu và sao lưu chưa từng thử nguy hiểm ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Pricing, the free tier, budgets and cost analysis|||1.4 — Tính tiền, gói miễn phí, ngân sách và phân tích chi phí",
      slug: "azd-1-4-chi-phi",
      type: "LESSON",
      isFreePreview: true,
      description: "Azure tính tiền theo công tơ nào, ba kiểu miễn phí, đọc Cost analysis, ba lớp cảnh báo, soát tài nguyên bỏ quên và tra giá ở nguồn chính thức.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Cost</span>
<h2>To avoid a surprise bill, you have to know which meters are running</h2>
<p class="lead">This lesson answers: what Azure charges for, which kind of "free" a free thing is, where to see where the money went, and what keeps costing after you think you cleaned up. Afterwards you can break cost down by group, set three layers of alerts, hunt forgotten resources and look up prices at the official source.</p>

<h3>Your lead's question (hypothetical)</h3>
<p>You are on an internship in an outsourcing project. On Monday the lead writes: "The dev subscription costs more this month than last month. Please find out <em>what</em>, <em>whose</em>, and <em>since which day</em>." You do not need to memorise a price list. You need to open the right screen, group the numbers the right way, and know what those numbers <em>leave out</em>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — a safe account</a>: set a budget alert before any resource, and a budget is an alarm, not a brake.</p></div>
<p>In this course, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> created the first budget; <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Start here 2/2</a> showed that a "Stopped" VM is still billed, an empty App Service plan is still billed, and alerts arrive late. This lesson only recalls those and goes further.</p>
<table>
<thead><tr><th>What you know on AWS</th><th>On Azure</th><th>Watch out for</th></tr></thead>
<tbody>
<tr><td>AWS Billing and Cost Management</td><td>Microsoft Cost Management</td><td>Viewable at several scopes: management group, subscription, resource group.</td></tr>
<tr><td>Cost Explorer</td><td>Cost analysis</td><td>Filtering and grouping by resource group is daily work.</td></tr>
<tr><td>Cost and Usage Report</td><td>Exports (scheduled cost data) and the Cost details API</td><td>For raw numbers.</td></tr>
<tr><td>AWS Budgets</td><td>Budgets, inside Cost Management</td><td>By default it only notifies.</td></tr>
<tr><td>Cost Anomaly Detection</td><td>Anomaly alert</td><td>Can only be created at subscription scope.</td></tr>
<tr><td>Trusted Advisor</td><td>Azure Advisor</td><td>Suggestions; it does not do the review for you.</td></tr>
<tr><td>AWS Pricing Calculator</td><td>Azure Pricing Calculator</td><td>Gives an estimate, not an invoice.</td></tr>
</tbody>
</table>
<p>Microsoft's <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services">official comparison table</a> has rows for Billing and Cost Management, Cost Explorer, Cost and Usage Reports and Trusted Advisor. The Budgets, Anomaly and Calculator rows are the author's pairing by function.</p>

<h3>How a bill is computed: many meters, not one price</h3>
<p>Think of a rented room's bill. Electricity, water, internet, parking — each has its own meter and unit price. Azure calls each of these a <strong>meter</strong>. One "virtual machine" that you create usually turns <em>several</em> meters: machine hours, disk size, public IP address, outbound data.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">You create a resource</span><span class="lz-d">Pick the type, size (SKU) and region.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Meters turn</span><span class="lz-d">Each meter records a quantity: hours, GB, requests…</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Free allowance is subtracted</span><span class="lz-d">Only for the right meter and size, within the limit.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Multiply by unit price</span><span class="lz-d">Price depends on size, region and agreement type.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Data reaches Cost Management</span><span class="lz-d">With a delay; the invoice comes after the period.</span></div>
</div>
<p><strong>Try it 1.</strong> Save as <code>02-hoa-don.mjs</code> ("hoá đơn" = bill; the program prints Vietnamese). Every unit price here is <em>made up for the arithmetic</em>, in a unit called "đv"; the ratios between them are not real either. Learn the <em>shape</em> of the calculation.</p>
<pre><code class="language-javascript">const PRICE = { vmHour: 3, diskGbMonth: 2, ipHour: 1 };
const FREE_VM_HOURS = 750;
const HOURS = 31 * 24;

function bill(name, { vms, diskGb, ips }) {
  const vmHours = vms * HOURS;
  const paidHours = Math.max(0, vmHours - FREE_VM_HOURS);
  const lines = [
    ['giờ máy ảo', paidHours, PRICE.vmHour],
    ['GB đĩa × tháng', diskGb, PRICE.diskGbMonth],
    ['giờ IP tĩnh', ips * HOURS, PRICE.ipHour],
  ];
  console.log(&#96;&#92;n&#36;{name}: dùng &#36;{vmHours} giờ máy, miễn &#36;{Math.min(vmHours, FREE_VM_HOURS)}&#96;);
  let total = 0;
  for (const [meter, qty, price] of lines) {
    console.log(&#96;  &#36;{meter.padEnd(15)} &#36;{String(qty).padStart(4)} × &#36;{price} = &#36;{qty * price}&#96;);
    total += qty * price;
  }
  console.log(&#96;  TỔNG &#36;{total} đv&#96;);
}

console.log('PHÉP ƯỚC LƯỢNG — giá GIẢ ĐỊNH (đv), không phải giá Azure');
console.log(&#96;một tháng 31 ngày = &#36;{HOURS} giờ; hạn mức giờ máy giả định theo tài khoản miễn phí: &#36;{FREE_VM_HOURS}&#96;);
bill('A. một máy chạy cả tháng', { vms: 1, diskGb: 64, ips: 1 });
bill('B. hai máy cùng cỡ chạy cả tháng', { vms: 2, diskGb: 128, ips: 2 });
bill('C. đã xoá máy, quên đĩa và IP', { vms: 0, diskGb: 128, ips: 2 });</code></pre>
<div class="out">PHÉP ƯỚC LƯỢNG — giá GIẢ ĐỊNH (đv), không phải giá Azure
một tháng 31 ngày = 744 giờ; hạn mức giờ máy giả định theo tài khoản miễn phí: 750

A. một máy chạy cả tháng: dùng 744 giờ máy, miễn 744
  giờ máy ảo         0 × 3 = 0
  GB đĩa × tháng    64 × 2 = 128
  giờ IP tĩnh      744 × 1 = 744
  TỔNG 872 đv

B. hai máy cùng cỡ chạy cả tháng: dùng 1488 giờ máy, miễn 750
  giờ máy ảo       738 × 3 = 2214
  GB đĩa × tháng   128 × 2 = 256
  giờ IP tĩnh     1488 × 1 = 1488
  TỔNG 3958 đv

C. đã xoá máy, quên đĩa và IP: dùng 0 giờ máy, miễn 0
  giờ máy ảo         0 × 3 = 0
  GB đĩa × tháng   128 × 2 = 256
  giờ IP tĩnh     1488 × 1 = 1488
  TỔNG 1744 đv</div>
<p>Read the three scenarios. A: one machine running a full 31-day month uses 744 hours, inside the 750, so machine hours cost 0 — but disk and IP still cost in this simulation. B: two machines of the same size <em>share</em> one allowance, and the excess is billed. C: no machine is left and money still flows, because the disks and IPs remain.</p>
<p>The sharing of the allowance comes from Microsoft: the page on <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/create-free-services">creating free services</a> says the 750 hours can be used in any combination, for example 5 B1S Windows VMs for 150 hours each.</p>

<h3>Three kinds of "free" — do not merge them</h3>
<p>Think of a gift card, a phone carrier's first-year promotion, and the free water tap in the lobby. They run out in three different ways.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Credit — the gift card</span><span class="lz-v">200 USD, to use within 30 days, new customers only. If the money or the days run out and you have not upgraded, the subscription is disabled.</span></div>
  <div class="lz-layer"><span class="lz-k">Free for 12 months — first-year promotion</span><span class="lz-v">A monthly amount of some services. To keep it you must move to pay-as-you-go within the first 30 days.</span></div>
  <div class="lz-layer"><span class="lz-k">Always free — the lobby tap</span><span class="lz-v">A monthly amount with no 12-month end. Above that amount you pay.</span></div>
</div>
<p>Some allowances on the <a href="https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account">Azure account page</a>, <strong>read on 2026-12-08</strong>. They change over time: reopen the page before relying on them.</p>
<table>
<thead><tr><th>Service</th><th>Kind</th><th>The page says</th></tr></thead>
<tbody>
<tr><td>Virtual Machines</td><td>12 months</td><td>750 hours each of B1s, B2pts v2, B2ats v2</td></tr>
<tr><td>Database for PostgreSQL</td><td>12 months</td><td>750 hours of Flexible Server Burstable B1MS, 32 GB storage, 32 GB backup</td></tr>
<tr><td>Container Registry</td><td>12 months</td><td>1 Standard registry, 100 GB, 10 webhooks</td></tr>
<tr><td>App Service</td><td>Always</td><td>Up to 10 web/API apps, 1 GB, 1 hour per day</td></tr>
<tr><td>AKS (Azure's Kubernetes)</td><td>Always</td><td>Cluster management is free; <em>node machines are still billed</em></td></tr>
<tr><td>Azure DevOps</td><td>Always</td><td>5 users, unlimited private Git repos</td></tr>
</tbody>
</table>
<p>Three common misreadings, according to <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/avoid-charges-free-account">avoiding charges on a free account</a>: unused free quantity <strong>does not roll over</strong>; only <strong>certain tiers</strong> of a service are free; when the free period ends and the resource still runs, you pay the normal rate. To see how much of the allowance you used: portal → <em>Subscriptions</em> → the free subscription → the <em>Free services</em> table. It <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/check-free-service-usage">lags by one to two days</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — upgrading to pay-as-you-go and still believing your card is protected.</strong> A free account has a spending limit, so the card is not charged (a few items, such as third-party Marketplace services, can still be billed separately). Upgrading to keep the 12 free months is also the moment that protection ends: the <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit">spending limit</a> page says it is not available for pay-as-you-go. Right after upgrading, recheck the budget, the alert recipients and what is running.</p></div>

<h3>Cost analysis: where the money went</h3>
<p>Cost analysis is like an expense notebook with a "sort by" button: the same pile of charges, arranged by folder, by type, by person. In the portal: open a resource group (or subscription) → <em>Cost analysis</em>. It has <em>smart views</em> (ready-made: Resources, Resource groups, Services…) and customizable views for <em>group by</em>, filters, forecast and CSV download.</p>
<p><strong>Try it 2.</strong> Fake data for three days. On day 1 the VM has no <code>owner</code> tag, it gets one on day 2, and by day 3 the VM is deleted. Save as <code>usage.json</code>:</p>
<pre><code class="language-json">[
  { "day": 1, "rg": "rg-labflow-lab",  "service": "Virtual Machines", "resource": "vm-api",   "tags": {},                      "cost": 24 },
  { "day": 1, "rg": "rg-labflow-lab",  "service": "Storage",          "resource": "disk-api", "tags": {},                      "cost": 4 },
  { "day": 2, "rg": "rg-labflow-lab",  "service": "Virtual Machines", "resource": "vm-api",   "tags": { "owner": "cuong" },    "cost": 24 },
  { "day": 2, "rg": "rg-labflow-lab",  "service": "Storage",          "resource": "disk-api", "tags": {},                      "cost": 4 },
  { "day": 2, "rg": "rg-labflow-lab",  "service": "Virtual Network",  "resource": "ip-api",   "tags": {},                      "cost": 2 },
  { "day": 2, "rg": "rg-labflow-demo", "service": "Azure App Service","resource": "plan-demo","tags": { "owner": "teammate" }, "cost": 15 },
  { "day": 3, "rg": "rg-labflow-lab",  "service": "Storage",          "resource": "disk-api", "tags": {},                      "cost": 4 },
  { "day": 3, "rg": "rg-labflow-lab",  "service": "Virtual Network",  "resource": "ip-api",   "tags": {},                      "cost": 2 },
  { "day": 3, "rg": "rg-labflow-demo", "service": "Azure App Service","resource": "plan-demo","tags": { "owner": "teammate" }, "cost": 15 }
]</code></pre>
<p>And <code>03-phan-tich.mjs</code> ("phân tích" = analysis) in the same folder:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(new URL('./usage.json', import.meta.url), 'utf8'));

function groupBy(title, keyOf, list = rows) {
  const sum = new Map();
  for (const r of list) sum.set(keyOf(r), (sum.get(keyOf(r)) ?? 0) + r.cost);
  console.log(&#96;&#92;nGroup by &#36;{title}&#96;);
  for (const [k, v] of [...sum].sort((a, b) =&gt; b[1] - a[1])) console.log(&#96;  &#36;{k.padEnd(18)} &#36;{v}&#96;);
}

console.log('MÔ PHỎNG (không phải Cost analysis thật) — quy tắc tag theo trang understand-cost-mgt-data');
console.log('tổng:', rows.reduce((s, r) =&gt; s + r.cost, 0), 'đv (đơn vị giả định)');
groupBy('Resource group', (r) =&gt; r.rg);
groupBy('Service', (r) =&gt; r.service);
groupBy('Tag owner', (r) =&gt; r.tags.owner ?? '(không có tag)');
groupBy('Resource — chỉ ngày 3', (r) =&gt; r.resource, rows.filter((r) =&gt; r.day === 3));</code></pre>
<div class="out">MÔ PHỎNG (không phải Cost analysis thật) — quy tắc tag theo trang understand-cost-mgt-data
tổng: 94 đv (đơn vị giả định)

Group by Resource group
  rg-labflow-lab     64
  rg-labflow-demo    30

Group by Service
  Virtual Machines   48
  Azure App Service  30
  Storage            12
  Virtual Network    4

Group by Tag owner
  (không có tag)     40
  teammate           30
  cuong              24

Group by Resource — chỉ ngày 3
  plan-demo          15
  disk-api           4
  ip-api             2</div>
<p>Answer your lead in this order: group by <em>resource group</em> to see which team; by <em>service</em> to see what kind; by <em>resource</em> over the latest days to see what is <em>still</em> running. In this data the VM is gone but <code>disk-api</code> and <code>ip-api</code> remain.</p>
<p>Grouping by tag shows something: the 24 under <code>cuong</code> is day 2 only. Day 1 stays in the "no tag" bucket (<code>(không có tag)</code>), because a tag is <strong>not applied to the past</strong>. A resource also does not take its resource group's tags by itself (see <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>). There is an optional <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">tag inheritance</a> setting for cost records on EA, MCA and MPA agreements; it applies to the current month's records, not earlier months.</p>
<table>
<thead><tr><th>The number in Cost analysis…</th><th>According to <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/understand-cost-mgt-data">understanding cost data</a></th></tr></thead>
<tbody>
<tr><td>Is it there right away?</td><td>EA/MCA typically 8–24 hours; pay-as-you-go can take up to 72 hours.</td></tr>
<tr><td>Does it include tax and support charges?</td><td>No.</td></tr>
<tr><td>Are credits subtracted?</td><td>No: shown costs do not factor in credits.</td></tr>
<tr><td>Free-tier resources?</td><td>Unbilled services are not in this data.</td></tr>
<tr><td>Is it final?</td><td>The current period is an estimate that still updates.</td></tr>
</tbody>
</table>

<h3>Three layers of alerts, and none of them turns anything off</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Actual</span><span class="lz-d">"More than X% of the budget is spent." Certain, but late.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Forecasted</span><span class="lz-d">"At this rate the period will exceed it." Earlier, may be wrong.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Anomaly</span><span class="lz-d">"That day broke the pattern", even below budget.</span></div>
  <div class="lz-step"><span class="lz-k">A person</span><span class="lz-t">Reads the mail and acts</span><span class="lz-d">Opens Cost analysis, finds the resource, stops or deletes it.</span></div>
</div>
<p>Budget limits from the <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets">create budgets</a> page: at most five thresholds and five email addresses per budget; evaluated every 24 hours; when a threshold is crossed <strong>resources are not affected</strong>. To do something automatically, attach an <em>action group</em> (webhooks, automation), currently only at subscription and resource group scope.</p>
<p>Anomaly alerts, from <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/understand/analyze-unexpected-charges">analyzing unexpected charges</a>: each day of a subscription is compared with a forecast from the previous 60 days, the check runs 36 hours after the end of the day (UTC), and there is a limit of five alerts per subscription. A brand-new subscription has hardly any "pattern" to compare with.</p>
<p><strong>Try it 3.</strong> A budget of 100; 1 per day for the first seven days, then 6 per day from day 8 (someone started more resources and forgot). Save <code>ngan-sach.json</code> ("ngân sách" = budget; <code>thuc</code> = actual, <code>du-bao</code> = forecast):</p>
<pre><code class="language-json">{
  "amount": 100,
  "notifications": {
    "thuc-50":  { "thresholdType": "Actual",     "threshold": 50,  "contactEmails": ["you@example.com"] },
    "thuc-90":  { "thresholdType": "Actual",     "threshold": 90,  "contactEmails": ["you@example.com"] },
    "du-bao":   { "thresholdType": "Forecasted", "threshold": 100, "contactEmails": ["you@example.com"] }
  }
}</code></pre>
<p>and <code>04-ngan-sach.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const budget = JSON.parse(readFileSync(new URL('./ngan-sach.json', import.meta.url), 'utf8'));
const DAYS = 30;
const perDay = (day) =&gt; (day &lt; 8 ? 1 : 6);

const rules = Object.entries(budget.notifications);
if (rules.length &gt; 5) throw new Error('một budget có tối đa 5 ngưỡng');

console.log('MÔ PHỎNG (không phải Cost Management thật) — dự báo ở đây là phép chia trung bình 3 ngày cuối');
console.log('Azure dùng mô hình dự báo khác; số liệu và giá là giả định, bỏ qua độ trễ dữ liệu');

const sent = new Set();
let actual = 0;
for (let day = 1; day &lt;= DAYS; day++) {
  actual += perDay(day);
  const recent = [day, day - 1, day - 2].filter((d) =&gt; d &gt;= 1);
  const rate = recent.reduce((s, d) =&gt; s + perDay(d), 0) / recent.length;
  const forecast = Math.round(actual + rate * (DAYS - day));
  for (const [name, n] of rules) {
    const value = n.thresholdType === 'Actual' ? actual : forecast;
    if (sent.has(name) || value &lt; (budget.amount * n.threshold) / 100) continue;
    sent.add(name);
    console.log(&#96;ngày &#36;{String(day).padStart(2)}: "&#36;{name}" vượt — đã tiêu &#36;{actual}, dự báo cả tháng &#36;{forecast}&#96;);
  }
}
console.log(&#96;cuối tháng: đã tiêu &#36;{actual}/&#36;{budget.amount}; budget không tắt tài nguyên nào&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Cost Management thật) — dự báo ở đây là phép chia trung bình 3 ngày cuối
Azure dùng mô hình dự báo khác; số liệu và giá là giả định, bỏ qua độ trễ dữ liệu
ngày  9: "du-bao" vượt — đã tiêu 19, dự báo cả tháng 110
ngày 15: "thuc-50" vượt — đã tiêu 55, dự báo cả tháng 145
ngày 21: "thuc-90" vượt — đã tiêu 91, dự báo cả tháng 145
cuối tháng: đã tiêu 145/100; budget không tắt tài nguyên nào</div>
<p>The forecast alert fires on day 9, with only 19 spent. The 50% alert fires on day 15. Real life adds data delay, and Azure forecasts with a different model (it needs history). Lesson: set <em>both</em> actual and forecasted.</p>

<h3>A resource group budget, written as a file</h3>
<p>The budget from lesson 0.1 watches the whole subscription. Real projects often add one per resource group to see which team overran. The <code>budget-lab.bicep</code> file below uses Bicep (Azure's language for describing infrastructure, covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">lesson 10.1</a>). <code>startDate</code> must be the first day of a month.</p>
<pre><code class="language-text">param contactEmail string
param amount int = 5
param startDate string = utcNow('yyyy-MM-01')

resource budget 'Microsoft.Consumption/budgets@2026-06-01' = {
  name: 'budget-rg-chiphi'
  properties: {
    category: 'Cost'
    amount: amount
    timeGrain: 'Monthly'
    timePeriod: {
      startDate: startDate
    }
    notifications: {
      actual50: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 50
        thresholdType: 'Actual'
        contactEmails: [ contactEmail ]
      }
      forecast100: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 100
        thresholdType: 'Forecasted'
        contactEmails: [ contactEmail ]
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Bicep CLI; field names follow the <a href="https://learn.microsoft.com/en-us/azure/templates/microsoft.consumption/budgets">budget template reference</a>, read on 2026-12-08. You deploy it in the lab below.)</p>
<p>Azure CLI also has <code>az consumption budget</code>, but its own help says it is in <em>preview</em>. This is the real help text of version 2.93.0, printed by <code>01-az-help.mjs</code>:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_USE_DYNAMIC_INSTALL: 'no' };
const az = (...args) =&gt; execFileSync('az', args, { env, encoding: 'utf8' });

const pick = (args, from, count) =&gt; {
  const lines = az(...args, '--help').split('&#92;n');
  const i = lines.findIndex((l) =&gt; l.includes(from));
  console.log(&#96;$ az &#36;{args.join(' ')} --help&#96;);
  console.log(lines.slice(i, i + count).join('&#92;n'));
};

console.log('azure-cli', JSON.parse(az('version'))['azure-cli']);
pick(['consumption', 'budget', 'create'], '--amount', 14);
pick(['vm', 'auto-shutdown'], '--time', 2);
pick(['vm', 'create'], '--os-disk-delete-option', 4);</code></pre>
<div class="out">azure-cli 2.93.0
$ az consumption budget create --help
    --amount        [Required] : Amount of a budget.
    --budget-name   [Required] : Name of a budget.
    --category      [Required] : Category of the budget can be cost or usage.  Allowed values: cost,
                                 usage.
    --end-date -e   [Required] : End date (YYYY-MM-DD in UTC) of time period of a budget.
    --start-date -s [Required] : Start date (YYYY-MM-DD in UTC) of time period of a budget.
    --time-grain    [Required] : Time grain of the budget can be monthly, quarterly, or annually.
                                 Allowed values: annually, monthly, quarterly.
    --meter-filter             : Space-separated list of meters to filter on. Required if category
                                 is usage.
    --resource-filter          : Space-separated list of resource instances to filter on.
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --resource-group-filter    : Space-separated list of resource groups to filter on.</div>
<p>That list has no parameter for thresholds or emails. That is why this lesson declares thresholds in a Bicep file.</p>

<h3>Resources people forget</h3>
<p>Think of moving out of a rented room while leaving boxes in the storage room — the room stops costing, the storage does not.</p>
<table>
<thead><tr><th>Forgotten thing</th><th>Why it still costs</th><th>To stop paying</th></tr></thead>
<tbody>
<tr><td>A "Stopped" VM</td><td>It still holds hardware (<a href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing">power states</a>)</td><td>Deallocate or delete</td></tr>
<tr><td>A disk attached to nothing</td><td>Managed disks are billed by <strong>provisioned size</strong>, not by data written</td><td>Delete the disk (once sure the data is not needed)</td></tr>
<tr><td>A static public IP</td><td><a href="https://azure.microsoft.com/en-us/pricing/details/ip-addresses/">IP pricing page</a>: a static IP is charged irrespective of the associated resource</td><td>Delete the IP resource</td></tr>
<tr><td>An App Service plan with no app</td><td>Money follows the plan (<a href="https://learn.microsoft.com/en-us/azure/app-service/overview-manage-costs">App Service costs</a>)</td><td>Delete the plan or scale to Free</td></tr>
<tr><td>A stopped PostgreSQL flexible server</td><td>Stop halts compute, and the server <strong>starts again by itself after 7 days</strong> (<a href="https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/how-to-stop-server">stop a server</a>)</td><td>Delete it if no longer used; check the pricing page for storage and backup</td></tr>
<tr><td>An AKS cluster left on overnight</td><td>Node machines are billed like VMs</td><td><code>az aks stop</code> to save compute (<a href="https://learn.microsoft.com/en-us/azure/aks/start-stop-cluster">conditions</a>), or delete the cluster</td></tr>
</tbody>
</table>
<p>Deleting a VM does <em>not</em> necessarily delete what came with it. The <a href="https://learn.microsoft.com/en-us/azure/virtual-machines/delete">delete a VM</a> page says: by default disks, network cards (NICs) and public IPs are kept. How you created it decides the default: the portal pre-selects "delete with VM" for the OS disk, while CLI and PowerShell default to detaching and keeping it. The create command has options to choose in advance:</p>
<div class="out">$ az vm create --help
    --os-disk-delete-option                                                    : Specify the
                                                                                 behavior of the
                                                                                 managed disk when
                                                                                 the VM gets deleted</div>
<p><strong>Try it 4.</strong> Save <code>truoc-khi-xoa.json</code> ("before deleting") and <code>05-xoa-vm.mjs</code> ("delete VM"):</p>
<pre><code class="language-json">{
  "vm":   { "name": "vm-api" },
  "disk": { "name": "disk-api", "managedBy": "vm-api" },
  "nic":  { "name": "nic-api",  "attachedTo": "vm-api" },
  "ip":   { "name": "ip-api",   "attachedTo": "nic-api" }
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const world = JSON.parse(readFileSync(new URL('./truoc-khi-xoa.json', import.meta.url), 'utf8'));

function deleteVm({ osDisk, nic }) {
  const left = [];
  if (osDisk === 'Detach') left.push(&#96;&#36;{world.disk.name} (đĩa, managedBy = null) — vẫn tính tiền&#96;);
  if (nic === 'Detach') left.push(&#96;&#36;{world.nic.name} (card mạng)&#96;);
  left.push(&#96;&#36;{world.ip.name} (IP tĩnh) — vẫn tính tiền tới khi xoá&#96;);
  return left;
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang virtual-machines/delete');
console.log('giả định: IP tạo riêng, không đặt delete option cho nó');
for (const [label, options] of [
  ['mặc định của CLI: giữ lại', { osDisk: 'Detach', nic: 'Detach' }],
  ['chọn xoá đĩa OS và NIC cùng máy', { osDisk: 'Delete', nic: 'Delete' }],
]) {
  console.log(&#96;&#92;nXoá &#36;{world.vm.name} — &#36;{label}. Còn lại:&#96;);
  for (const line of deleteVm(options)) console.log('  -', line);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang virtual-machines/delete
giả định: IP tạo riêng, không đặt delete option cho nó

Xoá vm-api — mặc định của CLI: giữ lại. Còn lại:
  - disk-api (đĩa, managedBy = null) — vẫn tính tiền
  - nic-api (card mạng)
  - ip-api (IP tĩnh) — vẫn tính tiền tới khi xoá

Xoá vm-api — chọn xoá đĩa OS và NIC cùng máy. Còn lại:
  - ip-api (IP tĩnh) — vẫn tính tiền tới khi xoá</div>
<p>The simulation keeps one rule, "what is detached stays", and ignores data disks, snapshots and backups. Azure Backup keeps backups of a deleted VM according to its policy.</p>
<p>Now a <em>read-only</em> script that looks for orphans, <code>soat-rac.sh</code> ("junk check"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# shellcheck disable=SC2016
set -euo pipefail

rg="&#36;{1:?usage: soat-rac.sh &lt;resource-group&gt;}"

echo "== disks without a VM"
az disk list --resource-group "$rg" &#92;
  --query '[?managedBy==&#96;null&#96;].{name:name, gb:diskSizeGB, sku:sku.name}' --output table

echo "== public IPs with nothing attached (candidates, check before deleting)"
az network public-ip list --resource-group "$rg" &#92;
  --query '[?ipConfiguration==&#96;null&#96; &amp;&amp; natGateway==&#96;null&#96;].{name:name, method:publicIPAllocationMethod}' --output table

echo "== App Service plans with no app"
az appservice plan list --resource-group "$rg" &#92;
  --query '[?numberOfSites==&#96;0&#96;].{name:name, tier:sku.tier}' --output table</code></pre>
<div class="out">shellcheck soat-rac.sh: không có cảnh báo</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> three headings, each followed by a table of matching resources or no rows. The script only lists. A row is a <em>candidate</em> to ask its owner about, not an order to delete. <strong>Done when:</strong> for every row you can say keep or delete, and why.</p></div>
<p>The disk query follows Microsoft's guide to <a href="https://learn.microsoft.com/en-us/azure/virtual-machines/linux/find-unattached-disks">finding unattached disks</a> (empty <code>managedBy</code>). The IP and plan queries are the author's; they cannot see every way a resource might be in use.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">List</div><div class="lz-nsub">Everything in the resource group, with owner tags.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Compare with cost</div><div class="lz-nsub">Cost analysis by resource over the last few days.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ask the owner</div><div class="lz-nsub">No owner tag: ask the team, do not guess.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Back up data, then delete</div><div class="lz-nsub">Deleting a disk or resource group cannot be undone.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Look again after 1–3 days</div><div class="lz-nsub">Cost data arrives late.</div></div></div>
</div>

<h3>Read prices at the official page, do not memorise them</h3>
<p>Prices change over time and vary by region, size, agreement type and currency. A number remembered from last year's blog is easily wrong. Three places to look:</p>
<ul>
<li><strong>Each service's pricing page</strong> (<a href="https://azure.microsoft.com/en-us/pricing/">azure.microsoft.com/pricing</a>): find <em>which meters</em> the service has.</li>
<li><strong><a href="https://azure.microsoft.com/en-us/pricing/calculator/">Pricing Calculator</a></strong>: choose service, region, hours; get an estimate to send your lead. Write down the date and assumptions.</li>
<li><strong><a href="https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices">Azure Retail Prices API</a></strong>: retail prices as JSON, no sign-in. At most 1000 records per response; the next page is in <code>NextPageLink</code>. A company's negotiated prices may differ.</li>
</ul>
<p><strong>Try it 5.</strong> <code>06-gia-api.mjs</code> ("giá" = price) prints the real URL but only calls a fake server on your machine, so you practise walking all the pages:</p>
<pre><code class="language-javascript">import { createServer } from 'node:http';

const PORT = 20450;
const items = (sku, ...regions) =&gt; regions.map(([armRegionName, retailPrice]) =&gt; (
  { armSkuName: sku, armRegionName, retailPrice, unitOfMeasure: '1 Hour', currencyCode: 'USD' }));

const server = createServer((req, res) =&gt; {
  const page = new URL(req.url, 'http://127.0.0.1').searchParams.get('page') ?? '1';
  const body = page === '1'
    ? { Items: items('Sku_Gia_Dinh', ['region-a', 3], ['region-b', 4]), NextPageLink: &#96;http://127.0.0.1:&#36;{PORT}/?page=2&#96; }
    : { Items: items('Sku_Gia_Dinh', ['region-c', 2]), NextPageLink: null };
  res.setHeader('content-type', 'application/json');
  res.setHeader('connection', 'close');
  res.end(JSON.stringify(body));
});

const filter = "serviceName eq 'Virtual Machines' and armRegionName eq 'southeastasia'";
console.log('URL thật (demo KHÔNG gọi):');
console.log(&#96;  https://prices.azure.com/api/retail/prices?$filter=&#36;{encodeURIComponent(filter)}&#96;);

await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
try {
  console.log('&#92;nMÔ PHỎNG (server giả 127.0.0.1, GIÁ GIẢ) — tên trường theo trang Azure Retail Prices');
  let url = &#96;http://127.0.0.1:&#36;{PORT}/?page=1&#96;;
  for (let page = 1; url; page++) {
    const data = await (await fetch(url, { signal: AbortSignal.timeout(5000) })).json();
    for (const i of data.Items) console.log(&#96;trang &#36;{page}: &#36;{i.armRegionName}  &#36;{i.retailPrice} &#36;{i.currencyCode} / &#36;{i.unitOfMeasure}&#96;);
    url = data.NextPageLink;
  }
} finally {
  server.close();
}</code></pre>
<div class="out">URL thật (demo KHÔNG gọi):
  https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Virtual%20Machines'%20and%20armRegionName%20eq%20'southeastasia'

MÔ PHỎNG (server giả 127.0.0.1, GIÁ GIẢ) — tên trường theo trang Azure Retail Prices
trang 1: region-a  3 USD / 1 Hour
trang 1: region-b  4 USD / 1 Hour
trang 2: region-c  2 USD / 1 Hour</div>
<p>Drop the <code>NextPageLink</code> loop and you lose <code>region-c</code>, the cheapest row in this fake data. To call the real API, paste the URL from the top of the output into a browser.</p>

<h3>Lab on your own account (20 minutes): make two orphans, then clean up</h3>
<p>Needs the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (subscription budget in place, <code>az login</code> done, learning subscription selected). <strong>This lab can cost money</strong>: a small disk and a static IP are billed from creation. Check the price first and clean up in the same session. Put <code>soat-rac.sh</code> and <code>budget-lab.bicep</code> in your current folder.</p>
<pre><code class="language-bash">az group create --name rg-labflow-chiphi --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=lab
az deployment group create --resource-group rg-labflow-chiphi &#92;
  --template-file budget-lab.bicep --parameters contactEmail=&lt;your-email&gt;
az consumption budget list --resource-group rg-labflow-chiphi --output table
az disk create --resource-group rg-labflow-chiphi --name disk-mo-coi &#92;
  --size-gb 4 --sku Standard_LRS
az network public-ip create --resource-group rg-labflow-chiphi --name ip-mo-coi &#92;
  --sku Standard --allocation-method Static
bash soat-rac.sh rg-labflow-chiphi</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> a successful deployment; the budget list shows <code>budget-rg-chiphi</code>; the script lists <code>disk-mo-coi</code> under disks and <code>ip-mo-coi</code> under IPs. On first use the CLI may ask to install Bicep. If the budget is rejected, read the error: your subscription type may not be supported, or the subscription is too new (the budget page says it can take up to 48 hours). <strong>Done when:</strong> both orphans appear in the output.</p></div>
<p>Clean up, then check:</p>
<pre><code class="language-bash">az consumption budget delete-with-rg --resource-group rg-labflow-chiphi --budget-name budget-rg-chiphi
az group delete --name rg-labflow-chiphi
az group exists --name rg-labflow-chiphi</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> the group delete asks for confirmation (read the name before agreeing); the last command returns <code>false</code>. <strong>Done when:</strong> the result is <code>false</code>. Two days later open the subscription's Cost analysis and check the lab charges stopped on the day you deleted.</p></div>

<h3>What if… and the attacker's angle</h3>
<p><strong>What if a sign-in credential leaks?</strong> (hypothetical) Someone who gains permission to create resources can start many powerful machines to mine cryptocurrency, and the bill goes to the subscription owner. Signs: machines in regions the team never uses, a sudden cost jump, unfamiliar VM creations in the Activity log (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">lesson 1.3</a>). Defences: MFA, least privilege at a narrow scope, anomaly alerts, and Azure Policy blocking unused regions or sizes (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>). If it really happens, tell the security owner at once; do not quietly delete the evidence.</p>
<p><strong>What if an action group stops machines when the budget is exceeded?</strong> Fine for a learning subscription. In production a wrong stop is an outage; and since cost data is late, the automatic action is late too.</p>

<h3>cuongthai.com: a flat-price VPS, and when the thinking must change</h3>
<p>cuongthai.com runs on one VPS: the rent does not change with hours used, so "forgot to stop a container" does not raise the bill; what runs out is RAM and disk. The build cache once swelled to 7.6 GB on the very disk holding PostgreSQL — the same habit of "create and forget", paid for with a filling disk instead.</p>
<p>Where this site did have to care about usage-based money is its AI calls: a per-user daily token cap, a two-level daily money cap (the soft level cuts background jobs, the hard level cuts everything), and background AI jobs are off by default. One important difference from an Azure budget: those caps <em>really cut</em>, in application code. The recorded cost is still an estimate, used only to catch anomalies.</p>
<p>When do you need this lesson's mechanisms? When you move to usage-billed services, when several people can create resources, or when you must justify cost to a client. For one VPS run by one person, a scheduled disk cleanup and a monthly look at the invoice are enough.</p>

<h3>How companies do it</h3>
<ul>
<li>Each subscription has a budget whose recipient is the <em>team mailing list</em>, not one person who may leave.</li>
<li>Resource groups get their own budget when cost must be split by project; <code>owner</code>, <code>environment</code>, <code>costCenter</code> tags are mandatory, and Azure Policy can enforce them.</li>
<li>A weekly review: orphaned disks, spare IPs, dev environments left on overnight. Interns often get this job.</li>
<li>Dev machines are shut down on a schedule. <code>az vm auto-shutdown</code> takes UTC time (Vietnam time minus 7); after it runs, check that the state is deallocated. The command's real help is right below this list.</li>
<li>Before creating something expensive: estimate it with the Calculator, record it on the work item, get approval, then create.</li>
<li>An intern in a client's tenant usually has rights on one resource group only. If you cannot see cost, ask for cost read access instead of guessing. If you see an unknown resource, <strong>ask</strong>, do not delete.</li>
</ul>
<div class="out">$ az vm auto-shutdown --help
    --time                 : The UTC time of day the schedule will occur every day. Format: hhmm.
                             Example: 1730.</div>

<h3>What the interviewer will ask</h3>
<p><strong>Q1 (intern/fresher): "With a budget set, can you still overspend?"</strong><br>Model answer: yes. A budget only sends alerts, resources keep running, and the data is late. You still need cleanup habits and, if required, automation through an action group.<br><em>Follow-up — why add a forecasted threshold?</em> It fires on the trend, before real spend reaches the line.<br><em>Common mistake:</em> "the budget locks the account", confusing it with the free account's spending limit.</p>
<p><strong>Q2 (intern/fresher): "You deleted the VM and are still billed. Why?"</strong><br>Model answer: a disk, a static public IP, a snapshot or a backup may remain. I filter Cost analysis by resource, then check for disks with empty <code>managedBy</code>.<br><em>Follow-up — why doesn't Azure remove everything?</em> A disk holds data; its lifecycle can be separate from the VM, depending on the delete option.<br><em>Common mistake:</em> only saying "it probably wasn't deallocated" when the VM no longer exists.</p>
<p><strong>Q3 (1–2 years): "Subscription cost jumped unexpectedly. What do you do?"</strong><br>Model answer: find the first day of the rise; group by resource group, service, then resource; check the Activity log for who created it; if a leaked credential is suspected, switch to the security incident process; after fixing, wait for data to update before confirming.<br><em>Follow-up — why not delete the most expensive thing at once?</em> Owner and data are unknown; it may be legitimate production.<br><em>Common mistake:</em> forgetting the data delay and concluding the fix did not work.</p>
<p><strong>Q4 (3+ years): "Design cost control for many teams."</strong><br>Model answer: separate subscriptions or resource groups by team and environment; mandatory tags through Policy; budgets and anomaly alerts with a named owner; scheduled exports for reporting; review Advisor suggestions; commit long term (reservations, savings plans) only after usage is stable.<br><em>Follow-up — why not hard-block everything?</em> Over-blocking stops teams from working or causes outages.<br><em>Common mistake:</em> listing tools without saying who reads and who decides.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>02-hoa-don.mjs</code> change <code>FREE_VM_HOURS</code> to <code>0</code> (the 12 months are over) and rerun. Write down A's total before and after.</li>
<li>In <code>usage.json</code> add <code>"owner": "cuong"</code> to the two <code>disk-api</code> rows of day 2 and day 3, leaving day 1 as is. Run <code>03-phan-tich.mjs</code> and explain why the no-tag group is not 0.</li>
<li>In <code>04-ngan-sach.mjs</code> change <code>6</code> to <code>3</code> in the <code>perDay</code> function. Predict which alerts still fire, then run.</li>
<li>Open the pricing page of a service you plan to use in your project and write down the names of its meters.</li>
</ol><p><strong>Done when:</strong> A's total goes from 872 to 3104; the <code>(không có tag)</code> group is 32; only <code>thuc-50</code> fires, on day 22; you have a list of meters with the date you read the page.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Meter</span><span class="v">One measured quantity with its own price.</span></div>
<div class="kv"><span class="k">Free credit</span><span class="v">Granted money with an expiry date.</span></div>
<div class="kv"><span class="k">Pay-as-you-go</span><span class="v">Billed by actual usage.</span></div>
<div class="kv"><span class="k">Cost analysis</span><span class="v">The screen that groups and filters cost.</span></div>
<div class="kv"><span class="k">Forecast</span><span class="v">A trend-based guess of end-of-period cost.</span></div>
<div class="kv"><span class="k">Anomaly</span><span class="v">Usage that clearly breaks from history.</span></div>
<div class="kv"><span class="k">Orphaned resource</span><span class="v">Still exists and costs money, but nobody uses it.</span></div>
<div class="kv"><span class="k">Action group</span><span class="v">The list of things triggered by an alert.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A bill is the sum of many meters; stopping one does not stop the others.</li>
<li>30-day credit, 12 months free and always free are three different things; reread the actual numbers on the official page.</li>
<li>Cost analysis answers "what, whose, since when", but it is late and does not include every charge.</li>
<li>Set actual, forecasted and anomaly alerts; none of them turns resources off.</li>
<li>Check disks, IPs, plans, stopped databases and AKS clusters; deleting a VM may leave things behind.</li>
<li>Estimate with the Calculator or the Retail Prices API, and record date and assumptions.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cost Management + Billing documentation</span><span class="lc-sub">The entry point for budgets, cost analysis, exports and alerts.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">🎁</span>
  <span class="lc-body"><span class="lc-title">Azure free services</span><span class="lc-sub">The current list of 12-month and always-free services.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/quick-acm-cost-analysis" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Quickstart: Cost analysis</span><span class="lc-sub">Practise views, group by, filters and forecast.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Chi phí</span>
<h2>Muốn không bị bất ngờ vì hoá đơn, phải biết đồng hồ nào đang chạy</h2>
<p class="lead">Bài này trả lời: Azure tính tiền theo cái gì, "miễn phí" nghĩa là loại miễn phí nào, tiền đi đâu thì xem ở đâu, và thứ gì vẫn tốn sau khi bạn tưởng đã dọn. Học xong bạn đọc được chi phí theo nhóm, đặt ba lớp cảnh báo, soát tài nguyên bỏ quên và tự tra giá ở nguồn chính thức.</p>

<h3>Câu hỏi của trưởng nhóm (tình huống giả định)</h3>
<p>Bạn đang thực tập (OJT) trong một dự án outsourcing. Thứ Hai, trưởng nhóm nhắn: "Subscription dev tháng này tốn hơn tháng trước. Em xem giúp: <em>cái gì</em>, <em>của ai</em>, <em>từ ngày nào</em>." Bạn không cần thuộc bảng giá. Bạn cần biết mở đúng màn hình, nhóm số liệu đúng cách, và biết số liệu đó <em>thiếu</em> những gì.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — tài khoản an toàn</a>: cảnh báo ngân sách đặt trước mọi tài nguyên, và ngân sách là chuông báo chứ không phải phanh.</p></div>
<p>Trong khoá này, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> đã tạo ngân sách đầu tiên; <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">bài mở đầu 2/2</a> đã nói máy ảo "Stopped" vẫn tính tiền, App Service plan rỗng vẫn tính tiền, và cảnh báo đến chậm. Bài này chỉ nhắc lại rồi đi sâu hơn.</p>
<table>
<thead><tr><th>Bạn biết ở AWS</th><th>Bên Azure</th><th>Chỗ cần để ý</th></tr></thead>
<tbody>
<tr><td>AWS Billing and Cost Management</td><td>Microsoft Cost Management (quản lý chi phí)</td><td>Xem được theo nhiều phạm vi: management group, subscription, resource group.</td></tr>
<tr><td>Cost Explorer</td><td>Cost analysis (phân tích chi phí)</td><td>Lọc và nhóm theo resource group là việc dùng hằng ngày.</td></tr>
<tr><td>Cost and Usage Report</td><td>Export (xuất dữ liệu chi phí định kỳ) và Cost details API</td><td>Dùng khi cần số liệu thô.</td></tr>
<tr><td>AWS Budgets</td><td>Budgets, nằm trong Cost Management</td><td>Mặc định chỉ báo.</td></tr>
<tr><td>Cost Anomaly Detection</td><td>Anomaly alert (cảnh báo bất thường)</td><td>Chỉ tạo được ở phạm vi subscription.</td></tr>
<tr><td>Trusted Advisor</td><td>Azure Advisor (bộ gợi ý của Azure)</td><td>Gợi ý, không thay bạn soát.</td></tr>
<tr><td>AWS Pricing Calculator</td><td>Azure Pricing Calculator (máy tính giá)</td><td>Ra ước tính, không phải hoá đơn.</td></tr>
</tbody>
</table>
<p>Bảng <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services">đối chiếu chính thức của Microsoft</a> có các dòng Billing and Cost Management, Cost Explorer, Cost and Usage Reports và Trusted Advisor. Ba dòng Budgets, Anomaly và Calculator là người soạn ghép theo chức năng.</p>

<h3>Một hoá đơn được tính thế nào: nhiều công tơ, không phải một giá</h3>
<p>Liên tưởng: hoá đơn nhà trọ. Điện, nước, mạng, giữ xe — mỗi thứ một đồng hồ, một đơn giá. Azure gọi mỗi đồng hồ là một <strong>meter</strong> (công tơ đo mức dùng). Một "cái máy ảo" bạn tạo thường làm quay <em>nhiều</em> công tơ: giờ chạy máy, dung lượng đĩa, địa chỉ IP công khai, dữ liệu đi ra.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Bạn tạo tài nguyên</span><span class="lz-d">Chọn loại, cỡ (SKU: mã gói), region (vùng đặt máy).</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Công tơ quay</span><span class="lz-d">Mỗi meter ghi số lượng: giờ, GB, số yêu cầu…</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Trừ phần được miễn</span><span class="lz-d">Chỉ đúng meter, đúng cỡ, trong hạn mức.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nhân đơn giá</span><span class="lz-d">Giá phụ thuộc cỡ, region và loại hợp đồng.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Số liệu về Cost Management</span><span class="lz-d">Có độ trễ, rồi mới tới hoá đơn cuối kỳ.</span></div>
</div>
<p><strong>Chạy thử 1.</strong> Lưu thành <code>02-hoa-don.mjs</code>. Mọi đơn giá ở đây là <em>bịa ra để tính</em>, đơn vị "đv"; tỉ lệ giữa chúng cũng không giống thật. Thứ cần học là <em>hình dạng</em> của phép tính.</p>
<pre><code class="language-javascript">const PRICE = { vmHour: 3, diskGbMonth: 2, ipHour: 1 };
const FREE_VM_HOURS = 750;
const HOURS = 31 * 24;

function bill(name, { vms, diskGb, ips }) {
  const vmHours = vms * HOURS;
  const paidHours = Math.max(0, vmHours - FREE_VM_HOURS);
  const lines = [
    ['giờ máy ảo', paidHours, PRICE.vmHour],
    ['GB đĩa × tháng', diskGb, PRICE.diskGbMonth],
    ['giờ IP tĩnh', ips * HOURS, PRICE.ipHour],
  ];
  console.log(&#96;&#92;n&#36;{name}: dùng &#36;{vmHours} giờ máy, miễn &#36;{Math.min(vmHours, FREE_VM_HOURS)}&#96;);
  let total = 0;
  for (const [meter, qty, price] of lines) {
    console.log(&#96;  &#36;{meter.padEnd(15)} &#36;{String(qty).padStart(4)} × &#36;{price} = &#36;{qty * price}&#96;);
    total += qty * price;
  }
  console.log(&#96;  TỔNG &#36;{total} đv&#96;);
}

console.log('PHÉP ƯỚC LƯỢNG — giá GIẢ ĐỊNH (đv), không phải giá Azure');
console.log(&#96;một tháng 31 ngày = &#36;{HOURS} giờ; hạn mức giờ máy giả định theo tài khoản miễn phí: &#36;{FREE_VM_HOURS}&#96;);
bill('A. một máy chạy cả tháng', { vms: 1, diskGb: 64, ips: 1 });
bill('B. hai máy cùng cỡ chạy cả tháng', { vms: 2, diskGb: 128, ips: 2 });
bill('C. đã xoá máy, quên đĩa và IP', { vms: 0, diskGb: 128, ips: 2 });</code></pre>
<div class="out">PHÉP ƯỚC LƯỢNG — giá GIẢ ĐỊNH (đv), không phải giá Azure
một tháng 31 ngày = 744 giờ; hạn mức giờ máy giả định theo tài khoản miễn phí: 750

A. một máy chạy cả tháng: dùng 744 giờ máy, miễn 744
  giờ máy ảo         0 × 3 = 0
  GB đĩa × tháng    64 × 2 = 128
  giờ IP tĩnh      744 × 1 = 744
  TỔNG 872 đv

B. hai máy cùng cỡ chạy cả tháng: dùng 1488 giờ máy, miễn 750
  giờ máy ảo       738 × 3 = 2214
  GB đĩa × tháng   128 × 2 = 256
  giờ IP tĩnh     1488 × 1 = 1488
  TỔNG 3958 đv

C. đã xoá máy, quên đĩa và IP: dùng 0 giờ máy, miễn 0
  giờ máy ảo         0 × 3 = 0
  GB đĩa × tháng   128 × 2 = 256
  giờ IP tĩnh     1488 × 1 = 1488
  TỔNG 1744 đv</div>
<p>Đọc ba kịch bản. A: một máy chạy trọn tháng 31 ngày hết 744 giờ, nằm trong 750 giờ nên tiền giờ máy bằng 0 — nhưng đĩa và IP vẫn tính trong mô phỏng này. B: hai máy cùng cỡ <em>dùng chung</em> một hạn mức, phần vượt bị tính. C: không còn máy nào mà tiền vẫn chạy, vì đĩa và IP còn đó.</p>
<p>Cách chia sẻ hạn mức này là theo Microsoft: trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/create-free-services">tạo dịch vụ miễn phí</a> ghi dùng 750 giờ theo tổ hợp nào cũng được, ví dụ 5 máy B1S Windows mỗi máy 150 giờ.</p>

<h3>Ba kiểu "miễn phí" — đừng gộp làm một</h3>
<p>Liên tưởng: thẻ quà tặng, khuyến mãi năm đầu của nhà mạng, và vòi nước miễn phí ở sảnh. Ba thứ hết hạn theo ba cách khác nhau.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tín dụng (credit) — thẻ quà</span><span class="lz-v">200 USD, dùng trong 30 ngày, chỉ cho khách hàng mới. Hết tiền hoặc hết ngày mà chưa nâng cấp thì subscription bị vô hiệu hoá.</span></div>
  <div class="lz-layer"><span class="lz-k">Miễn phí 12 tháng — khuyến mãi năm đầu</span><span class="lz-v">Một lượng mỗi tháng của một số dịch vụ. Muốn giữ thì phải chuyển sang pay-as-you-go (dùng bao nhiêu trả bấy nhiêu) trong thời hạn 30 ngày đầu.</span></div>
  <div class="lz-layer"><span class="lz-k">Luôn miễn phí (always free) — vòi nước ở sảnh</span><span class="lz-v">Một lượng mỗi tháng, không giới hạn 12 tháng. Vượt lượng đó vẫn tính tiền.</span></div>
</div>
<p>Vài hạn mức trên <a href="https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account">trang tài khoản Azure</a>, <strong>đọc ngày 08/12/2026</strong>. Chúng đổi theo thời gian: mở lại trang trước khi dựa vào.</p>
<table>
<thead><tr><th>Dịch vụ</th><th>Kiểu</th><th>Trang ghi</th></tr></thead>
<tbody>
<tr><td>Virtual Machines</td><td>12 tháng</td><td>750 giờ cho mỗi cỡ B1s, B2pts v2, B2ats v2</td></tr>
<tr><td>Database for PostgreSQL</td><td>12 tháng</td><td>750 giờ Flexible Server cỡ Burstable B1MS, 32 GB lưu trữ, 32 GB sao lưu</td></tr>
<tr><td>Container Registry (kho ảnh)</td><td>12 tháng</td><td>1 registry bậc Standard, 100 GB, 10 webhook</td></tr>
<tr><td>App Service</td><td>Luôn</td><td>Tối đa 10 web/API app, 1 GB, 1 giờ mỗi ngày</td></tr>
<tr><td>AKS (Kubernetes của Azure)</td><td>Luôn</td><td>Phần quản lý cụm miễn phí; <em>máy node vẫn tính tiền</em></td></tr>
<tr><td>Azure DevOps</td><td>Luôn</td><td>5 người dùng, repo Git riêng không giới hạn</td></tr>
</tbody>
</table>
<p>Ba điều hay bị hiểu sai, theo trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/avoid-charges-free-account">tránh phí trên tài khoản miễn phí</a>: lượng miễn phí <strong>không cộng dồn</strong> sang tháng sau; chỉ <strong>một số bậc</strong> (tier) của dịch vụ được miễn; hết thời hạn miễn phí mà tài nguyên còn chạy thì bị tính giá thường. Muốn biết đã dùng bao nhiêu hạn mức: portal → <em>Subscriptions</em> → subscription miễn phí → bảng <em>Free services</em>. Số trên đó <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/check-free-service-usage">chậm một tới hai ngày</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nâng lên pay-as-you-go rồi vẫn nghĩ thẻ được bảo vệ.</strong> Tài khoản miễn phí có spending limit (giới hạn chi tiêu) nên thẻ không bị trừ (vài khoản như dịch vụ bên thứ ba trên Marketplace vẫn có thể tính riêng). Nâng cấp để giữ 12 tháng miễn phí cũng là lúc mất lớp bảo vệ đó: trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit">spending limit</a> ghi nó không có cho gói pay-as-you-go. Nâng cấp xong, việc đầu tiên là xem lại ngân sách, người nhận cảnh báo và những gì đang chạy.</p></div>

<h3>Cost analysis: tiền đi đâu</h3>
<p>Cost analysis giống sổ chi tiêu có nút "xếp theo": cùng một đống khoản chi, bạn xếp theo thư mục, theo loại, theo người. Trên portal: mở resource group (hoặc subscription) → <em>Cost analysis</em>. Có sẵn các <em>smart view</em> (góc nhìn dựng sẵn: Resources, Resource groups, Services…) và view tuỳ chỉnh để <em>group by</em> (nhóm theo), lọc, xem dự báo, tải CSV.</p>
<p><strong>Chạy thử 2.</strong> Dữ liệu giả của ba ngày. Chú ý ngày 1 máy chưa có tag <code>owner</code>, ngày 2 mới gắn; ngày 3 máy đã xoá. Lưu thành <code>usage.json</code>:</p>
<pre><code class="language-json">[
  { "day": 1, "rg": "rg-labflow-lab",  "service": "Virtual Machines", "resource": "vm-api",   "tags": {},                      "cost": 24 },
  { "day": 1, "rg": "rg-labflow-lab",  "service": "Storage",          "resource": "disk-api", "tags": {},                      "cost": 4 },
  { "day": 2, "rg": "rg-labflow-lab",  "service": "Virtual Machines", "resource": "vm-api",   "tags": { "owner": "cuong" },    "cost": 24 },
  { "day": 2, "rg": "rg-labflow-lab",  "service": "Storage",          "resource": "disk-api", "tags": {},                      "cost": 4 },
  { "day": 2, "rg": "rg-labflow-lab",  "service": "Virtual Network",  "resource": "ip-api",   "tags": {},                      "cost": 2 },
  { "day": 2, "rg": "rg-labflow-demo", "service": "Azure App Service","resource": "plan-demo","tags": { "owner": "teammate" }, "cost": 15 },
  { "day": 3, "rg": "rg-labflow-lab",  "service": "Storage",          "resource": "disk-api", "tags": {},                      "cost": 4 },
  { "day": 3, "rg": "rg-labflow-lab",  "service": "Virtual Network",  "resource": "ip-api",   "tags": {},                      "cost": 2 },
  { "day": 3, "rg": "rg-labflow-demo", "service": "Azure App Service","resource": "plan-demo","tags": { "owner": "teammate" }, "cost": 15 }
]</code></pre>
<p>Và <code>03-phan-tich.mjs</code> cùng thư mục:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(new URL('./usage.json', import.meta.url), 'utf8'));

function groupBy(title, keyOf, list = rows) {
  const sum = new Map();
  for (const r of list) sum.set(keyOf(r), (sum.get(keyOf(r)) ?? 0) + r.cost);
  console.log(&#96;&#92;nGroup by &#36;{title}&#96;);
  for (const [k, v] of [...sum].sort((a, b) =&gt; b[1] - a[1])) console.log(&#96;  &#36;{k.padEnd(18)} &#36;{v}&#96;);
}

console.log('MÔ PHỎNG (không phải Cost analysis thật) — quy tắc tag theo trang understand-cost-mgt-data');
console.log('tổng:', rows.reduce((s, r) =&gt; s + r.cost, 0), 'đv (đơn vị giả định)');
groupBy('Resource group', (r) =&gt; r.rg);
groupBy('Service', (r) =&gt; r.service);
groupBy('Tag owner', (r) =&gt; r.tags.owner ?? '(không có tag)');
groupBy('Resource — chỉ ngày 3', (r) =&gt; r.resource, rows.filter((r) =&gt; r.day === 3));</code></pre>
<div class="out">MÔ PHỎNG (không phải Cost analysis thật) — quy tắc tag theo trang understand-cost-mgt-data
tổng: 94 đv (đơn vị giả định)

Group by Resource group
  rg-labflow-lab     64
  rg-labflow-demo    30

Group by Service
  Virtual Machines   48
  Azure App Service  30
  Storage            12
  Virtual Network    4

Group by Tag owner
  (không có tag)     40
  teammate           30
  cuong              24

Group by Resource — chỉ ngày 3
  plan-demo          15
  disk-api           4
  ip-api             2</div>
<p>Cách trả lời trưởng nhóm theo đúng thứ tự: nhóm theo <em>resource group</em> để biết đội nào; theo <em>service</em> để biết loại gì; theo <em>resource</em> trong những ngày gần nhất để biết cái gì <em>vẫn đang</em> chạy. Ở dữ liệu này, máy đã xoá nhưng <code>disk-api</code> và <code>ip-api</code> còn đó.</p>
<p>Nhóm theo tag cho thấy một chuyện: 24 đv của <code>cuong</code> chỉ là ngày 2. Ngày 1 vẫn nằm ở "không có tag", vì tag <strong>không áp ngược về quá khứ</strong>. Tài nguyên cũng không tự nhận tag của resource group (đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>). Có tuỳ chọn <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">tag inheritance</a> (kế thừa tag trong báo cáo chi phí) cho hợp đồng EA, MCA, MPA; nó áp cho bản ghi của tháng hiện tại, không phải các tháng trước.</p>
<table>
<thead><tr><th>Con số trên Cost analysis…</th><th>Theo trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/understand-cost-mgt-data">dữ liệu chi phí</a></th></tr></thead>
<tbody>
<tr><td>Có ngay chưa?</td><td>EA/MCA thường 8–24 giờ; pay-as-you-go có thể tới 72 giờ.</td></tr>
<tr><td>Đã gồm thuế, phí hỗ trợ chưa?</td><td>Chưa.</td></tr>
<tr><td>Đã trừ tín dụng chưa?</td><td>Chưa: chi phí hiển thị không tính tới credit.</td></tr>
<tr><td>Tài nguyên bậc miễn phí?</td><td>Dịch vụ không tính tiền không có trong dữ liệu này.</td></tr>
<tr><td>Là số cuối cùng chưa?</td><td>Kỳ đang chạy là ước tính, còn cập nhật.</td></tr>
</tbody>
</table>

<h3>Ba lớp cảnh báo, và cả ba đều không tắt máy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">Actual (chi phí thật)</span><span class="lz-d">"Đã tiêu quá X% ngân sách." Chắc chắn nhưng muộn.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Forecasted (dự báo)</span><span class="lz-d">"Cứ đà này cuối kỳ sẽ vượt." Sớm hơn, có thể sai.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 3</span><span class="lz-t">Anomaly (bất thường)</span><span class="lz-d">"Hôm đó khác hẳn thói quen", dù chưa chạm ngân sách.</span></div>
  <div class="lz-step"><span class="lz-k">Người</span><span class="lz-t">Đọc thư và hành động</span><span class="lz-d">Mở Cost analysis, tìm tài nguyên, tắt hoặc xoá.</span></div>
</div>
<p>Giới hạn của budget theo trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets">tạo budget</a>: tối đa năm ngưỡng và năm email mỗi budget; được đánh giá mỗi 24 giờ; vượt ngưỡng thì <strong>tài nguyên không bị ảnh hưởng</strong>. Muốn tự làm gì đó khi vượt, gắn <em>action group</em> (nhóm hành động: gọi webhook, kịch bản tự động), hiện chỉ ở phạm vi subscription và resource group.</p>
<p>Anomaly alert, theo trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/understand/analyze-unexpected-charges">phân tích khoản phí lạ</a>: xét từng ngày của subscription, so với dự báo từ 60 ngày trước đó, chạy 36 giờ sau khi hết ngày (giờ UTC), tối đa năm cảnh báo mỗi subscription. Subscription vừa tạo thì gần như chưa có "thói quen" để so.</p>
<p><strong>Chạy thử 3.</strong> Một ngân sách 100 đv; bảy ngày đầu tiêu 1 đv mỗi ngày, từ ngày 8 tiêu 6 đv (ai đó bật thêm tài nguyên rồi quên). Lưu <code>ngan-sach.json</code>:</p>
<pre><code class="language-json">{
  "amount": 100,
  "notifications": {
    "thuc-50":  { "thresholdType": "Actual",     "threshold": 50,  "contactEmails": ["you@example.com"] },
    "thuc-90":  { "thresholdType": "Actual",     "threshold": 90,  "contactEmails": ["you@example.com"] },
    "du-bao":   { "thresholdType": "Forecasted", "threshold": 100, "contactEmails": ["you@example.com"] }
  }
}</code></pre>
<p>và <code>04-ngan-sach.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const budget = JSON.parse(readFileSync(new URL('./ngan-sach.json', import.meta.url), 'utf8'));
const DAYS = 30;
const perDay = (day) =&gt; (day &lt; 8 ? 1 : 6);

const rules = Object.entries(budget.notifications);
if (rules.length &gt; 5) throw new Error('một budget có tối đa 5 ngưỡng');

console.log('MÔ PHỎNG (không phải Cost Management thật) — dự báo ở đây là phép chia trung bình 3 ngày cuối');
console.log('Azure dùng mô hình dự báo khác; số liệu và giá là giả định, bỏ qua độ trễ dữ liệu');

const sent = new Set();
let actual = 0;
for (let day = 1; day &lt;= DAYS; day++) {
  actual += perDay(day);
  const recent = [day, day - 1, day - 2].filter((d) =&gt; d &gt;= 1);
  const rate = recent.reduce((s, d) =&gt; s + perDay(d), 0) / recent.length;
  const forecast = Math.round(actual + rate * (DAYS - day));
  for (const [name, n] of rules) {
    const value = n.thresholdType === 'Actual' ? actual : forecast;
    if (sent.has(name) || value &lt; (budget.amount * n.threshold) / 100) continue;
    sent.add(name);
    console.log(&#96;ngày &#36;{String(day).padStart(2)}: "&#36;{name}" vượt — đã tiêu &#36;{actual}, dự báo cả tháng &#36;{forecast}&#96;);
  }
}
console.log(&#96;cuối tháng: đã tiêu &#36;{actual}/&#36;{budget.amount}; budget không tắt tài nguyên nào&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Cost Management thật) — dự báo ở đây là phép chia trung bình 3 ngày cuối
Azure dùng mô hình dự báo khác; số liệu và giá là giả định, bỏ qua độ trễ dữ liệu
ngày  9: "du-bao" vượt — đã tiêu 19, dự báo cả tháng 110
ngày 15: "thuc-50" vượt — đã tiêu 55, dự báo cả tháng 145
ngày 21: "thuc-90" vượt — đã tiêu 91, dự báo cả tháng 145
cuối tháng: đã tiêu 145/100; budget không tắt tài nguyên nào</div>
<p>Cảnh báo dự báo kêu ngày 9, lúc mới tiêu 19. Cảnh báo 50% kêu ngày 15. Ngoài đời còn cộng thêm độ trễ dữ liệu, và Azure dự báo bằng mô hình khác (cần có lịch sử). Bài học: đặt <em>cả</em> actual lẫn forecasted.</p>

<h3>Ngân sách theo resource group, viết thành tệp</h3>
<p>Ngân sách ở bài 0.1 canh cả subscription. Dự án thật thường thêm ngân sách theo từng resource group để biết đội nào vượt. Tệp <code>budget-lab.bicep</code> dưới đây dùng Bicep (ngôn ngữ mô tả hạ tầng của Azure, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">bài 10.1</a> dạy kỹ). <code>startDate</code> phải là ngày đầu tháng.</p>
<pre><code class="language-text">param contactEmail string
param amount int = 5
param startDate string = utcNow('yyyy-MM-01')

resource budget 'Microsoft.Consumption/budgets@2026-06-01' = {
  name: 'budget-rg-chiphi'
  properties: {
    category: 'Cost'
    amount: amount
    timeGrain: 'Monthly'
    timePeriod: {
      startDate: startDate
    }
    notifications: {
      actual50: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 50
        thresholdType: 'Actual'
        contactEmails: [ contactEmail ]
      }
      forecast100: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 100
        thresholdType: 'Forecasted'
        contactEmails: [ contactEmail ]
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Bicep CLI; tên trường theo <a href="https://learn.microsoft.com/en-us/azure/templates/microsoft.consumption/budgets">trang tham chiếu budget</a>, đọc ngày 08/12/2026. Bạn sẽ deploy nó trong lab bên dưới.)</p>
<p>Azure CLI cũng có nhóm lệnh <code>az consumption budget</code>, nhưng chính phần trợ giúp ghi đang ở <em>preview</em> (thử nghiệm). Đây là trợ giúp thật của bản 2.93.0, chạy bằng <code>01-az-help.mjs</code>:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_USE_DYNAMIC_INSTALL: 'no' };
const az = (...args) =&gt; execFileSync('az', args, { env, encoding: 'utf8' });

const pick = (args, from, count) =&gt; {
  const lines = az(...args, '--help').split('&#92;n');
  const i = lines.findIndex((l) =&gt; l.includes(from));
  console.log(&#96;$ az &#36;{args.join(' ')} --help&#96;);
  console.log(lines.slice(i, i + count).join('&#92;n'));
};

console.log('azure-cli', JSON.parse(az('version'))['azure-cli']);
pick(['consumption', 'budget', 'create'], '--amount', 14);
pick(['vm', 'auto-shutdown'], '--time', 2);
pick(['vm', 'create'], '--os-disk-delete-option', 4);</code></pre>
<div class="out">azure-cli 2.93.0
$ az consumption budget create --help
    --amount        [Required] : Amount of a budget.
    --budget-name   [Required] : Name of a budget.
    --category      [Required] : Category of the budget can be cost or usage.  Allowed values: cost,
                                 usage.
    --end-date -e   [Required] : End date (YYYY-MM-DD in UTC) of time period of a budget.
    --start-date -s [Required] : Start date (YYYY-MM-DD in UTC) of time period of a budget.
    --time-grain    [Required] : Time grain of the budget can be monthly, quarterly, or annually.
                                 Allowed values: annually, monthly, quarterly.
    --meter-filter             : Space-separated list of meters to filter on. Required if category
                                 is usage.
    --resource-filter          : Space-separated list of resource instances to filter on.
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --resource-group-filter    : Space-separated list of resource groups to filter on.</div>
<p>Trong danh sách đó không có tham số nào cho ngưỡng hay email. Vì vậy bài này dùng tệp Bicep để khai ngưỡng.</p>

<h3>Tài nguyên hay quên tắt</h3>
<p>Liên tưởng: trả phòng trọ nhưng còn gửi đồ trong kho — phòng hết tiền, kho vẫn tính.</p>
<table>
<thead><tr><th>Thứ bị quên</th><th>Vì sao vẫn tốn</th><th>Muốn hết tốn</th></tr></thead>
<tbody>
<tr><td>Máy ảo "Stopped"</td><td>Vẫn giữ phần cứng (<a href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing">bảng trạng thái</a>)</td><td>Deallocate hoặc xoá</td></tr>
<tr><td>Đĩa không gắn máy nào</td><td>Managed disk tính theo <strong>dung lượng cấp phát</strong>, không theo dữ liệu đã ghi</td><td>Xoá đĩa (sau khi chắc không cần dữ liệu)</td></tr>
<tr><td>IP công khai tĩnh</td><td><a href="https://azure.microsoft.com/en-us/pricing/details/ip-addresses/">Trang giá IP</a>: IP tĩnh bị tính bất kể gắn vào đâu</td><td>Xoá tài nguyên IP</td></tr>
<tr><td>App Service plan không có app</td><td>Tiền gắn với plan (<a href="https://learn.microsoft.com/en-us/azure/app-service/overview-manage-costs">quản lý chi phí App Service</a>)</td><td>Xoá plan hoặc hạ về Free</td></tr>
<tr><td>PostgreSQL flexible server đã Stop</td><td>Stop dừng compute (phần tính toán), và server <strong>tự bật lại sau 7 ngày</strong> (<a href="https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/how-to-stop-server">trang dừng server</a>)</td><td>Xoá server nếu không dùng nữa; đọc trang giá về phần lưu trữ và sao lưu</td></tr>
<tr><td>Cụm AKS để chạy qua đêm</td><td>Máy node tính tiền như máy ảo</td><td><code>az aks stop</code> để tiết kiệm compute (<a href="https://learn.microsoft.com/en-us/azure/aks/start-stop-cluster">điều kiện</a>), hoặc xoá cụm</td></tr>
</tbody>
</table>
<p>Xoá máy ảo <em>không</em> chắc xoá hết đồ đi kèm. Trang <a href="https://learn.microsoft.com/en-us/azure/virtual-machines/delete">xoá máy ảo</a> ghi: mặc định đĩa, card mạng (NIC) và IP công khai được giữ lại. Cách tạo quyết định mặc định: tạo bằng portal thì đĩa hệ điều hành được đặt sẵn "xoá cùng máy", tạo bằng CLI hay PowerShell thì mặc định là tháo ra và giữ. Lệnh tạo máy có tuỳ chọn để chọn trước:</p>
<div class="out">$ az vm create --help
    --os-disk-delete-option                                                    : Specify the
                                                                                 behavior of the
                                                                                 managed disk when
                                                                                 the VM gets deleted</div>
<p><strong>Chạy thử 4.</strong> Lưu <code>truoc-khi-xoa.json</code> và <code>05-xoa-vm.mjs</code>:</p>
<pre><code class="language-json">{
  "vm":   { "name": "vm-api" },
  "disk": { "name": "disk-api", "managedBy": "vm-api" },
  "nic":  { "name": "nic-api",  "attachedTo": "vm-api" },
  "ip":   { "name": "ip-api",   "attachedTo": "nic-api" }
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const world = JSON.parse(readFileSync(new URL('./truoc-khi-xoa.json', import.meta.url), 'utf8'));

function deleteVm({ osDisk, nic }) {
  const left = [];
  if (osDisk === 'Detach') left.push(&#96;&#36;{world.disk.name} (đĩa, managedBy = null) — vẫn tính tiền&#96;);
  if (nic === 'Detach') left.push(&#96;&#36;{world.nic.name} (card mạng)&#96;);
  left.push(&#96;&#36;{world.ip.name} (IP tĩnh) — vẫn tính tiền tới khi xoá&#96;);
  return left;
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang virtual-machines/delete');
console.log('giả định: IP tạo riêng, không đặt delete option cho nó');
for (const [label, options] of [
  ['mặc định của CLI: giữ lại', { osDisk: 'Detach', nic: 'Detach' }],
  ['chọn xoá đĩa OS và NIC cùng máy', { osDisk: 'Delete', nic: 'Delete' }],
]) {
  console.log(&#96;&#92;nXoá &#36;{world.vm.name} — &#36;{label}. Còn lại:&#96;);
  for (const line of deleteVm(options)) console.log('  -', line);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang virtual-machines/delete
giả định: IP tạo riêng, không đặt delete option cho nó

Xoá vm-api — mặc định của CLI: giữ lại. Còn lại:
  - disk-api (đĩa, managedBy = null) — vẫn tính tiền
  - nic-api (card mạng)
  - ip-api (IP tĩnh) — vẫn tính tiền tới khi xoá

Xoá vm-api — chọn xoá đĩa OS và NIC cùng máy. Còn lại:
  - ip-api (IP tĩnh) — vẫn tính tiền tới khi xoá</div>
<p>Mô phỏng chỉ giữ quy tắc "tháo ra thì còn lại" và không đụng tới đĩa dữ liệu, snapshot (ảnh chụp đĩa) hay bản sao lưu. Azure Backup vẫn giữ bản sao lưu của máy đã xoá theo chính sách.</p>
<p>Giờ viết một script <em>chỉ đọc</em> để đi tìm đồ mồ côi, <code>soat-rac.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# shellcheck disable=SC2016
set -euo pipefail

rg="&#36;{1:?usage: soat-rac.sh &lt;resource-group&gt;}"

echo "== disks without a VM"
az disk list --resource-group "$rg" &#92;
  --query '[?managedBy==&#96;null&#96;].{name:name, gb:diskSizeGB, sku:sku.name}' --output table

echo "== public IPs with nothing attached (candidates, check before deleting)"
az network public-ip list --resource-group "$rg" &#92;
  --query '[?ipConfiguration==&#96;null&#96; &amp;&amp; natGateway==&#96;null&#96;].{name:name, method:publicIPAllocationMethod}' --output table

echo "== App Service plans with no app"
az appservice plan list --resource-group "$rg" &#92;
  --query '[?numberOfSites==&#96;0&#96;].{name:name, tier:sku.tier}' --output table</code></pre>
<div class="out">shellcheck soat-rac.sh: không có cảnh báo</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> ba tiêu đề, dưới mỗi tiêu đề là bảng tài nguyên khớp điều kiện hoặc không có dòng nào. Script chỉ liệt kê. Một dòng xuất hiện là <em>ứng viên</em> để hỏi chủ, chưa phải lệnh xoá. <strong>Đạt khi:</strong> với từng dòng, bạn nói được giữ hay xoá và vì sao.</p></div>
<p>Truy vấn đĩa dựa trên cách Microsoft hướng dẫn <a href="https://learn.microsoft.com/en-us/azure/virtual-machines/linux/find-unattached-disks">tìm đĩa không gắn</a> (<code>managedBy</code> rỗng). Hai truy vấn IP và plan là của người soạn; chúng không thấy hết mọi cách một tài nguyên có thể đang được dùng.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Liệt kê</div><div class="lz-nsub">Mọi thứ trong resource group, kèm tag chủ sở hữu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu chi phí</div><div class="lz-nsub">Cost analysis theo resource, vài ngày gần nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi chủ</div><div class="lz-nsub">Không có tag chủ thì hỏi đội, không tự đoán.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu nếu có dữ liệu, rồi xoá</div><div class="lz-nsub">Xoá đĩa và resource group không hoàn tác được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Xem lại sau 1–3 ngày</div><div class="lz-nsub">Vì số liệu chi phí đến chậm.</div></div></div>
</div>

<h3>Giá đọc ở trang chính thức, không học thuộc</h3>
<p>Giá đổi theo thời gian, theo region, theo cỡ, theo loại hợp đồng và đồng tiền. Con số nhớ từ blog năm ngoái rất dễ sai. Ba chỗ tra:</p>
<ul>
<li><strong>Trang giá của từng dịch vụ</strong> (<a href="https://azure.microsoft.com/en-us/pricing/">azure.microsoft.com/pricing</a>): đọc xem dịch vụ có <em>những công tơ nào</em>.</li>
<li><strong><a href="https://azure.microsoft.com/en-us/pricing/calculator/">Pricing Calculator</a></strong>: chọn dịch vụ, region, số giờ; ra ước tính để gửi trưởng nhóm. Ghi kèm ngày và giả định.</li>
<li><strong><a href="https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices">Azure Retail Prices API</a></strong>: giá bán lẻ dạng JSON, không cần đăng nhập. Mỗi lần trả tối đa 1000 dòng, trang sau nằm ở <code>NextPageLink</code>. Giá riêng theo hợp đồng của công ty có thể khác.</li>
</ul>
<p><strong>Chạy thử 5.</strong> <code>06-gia-api.mjs</code> in URL thật nhưng chỉ gọi một server giả trên máy bạn, để tập đi hết các trang:</p>
<pre><code class="language-javascript">import { createServer } from 'node:http';

const PORT = 20450;
const items = (sku, ...regions) =&gt; regions.map(([armRegionName, retailPrice]) =&gt; (
  { armSkuName: sku, armRegionName, retailPrice, unitOfMeasure: '1 Hour', currencyCode: 'USD' }));

const server = createServer((req, res) =&gt; {
  const page = new URL(req.url, 'http://127.0.0.1').searchParams.get('page') ?? '1';
  const body = page === '1'
    ? { Items: items('Sku_Gia_Dinh', ['region-a', 3], ['region-b', 4]), NextPageLink: &#96;http://127.0.0.1:&#36;{PORT}/?page=2&#96; }
    : { Items: items('Sku_Gia_Dinh', ['region-c', 2]), NextPageLink: null };
  res.setHeader('content-type', 'application/json');
  res.setHeader('connection', 'close');
  res.end(JSON.stringify(body));
});

const filter = "serviceName eq 'Virtual Machines' and armRegionName eq 'southeastasia'";
console.log('URL thật (demo KHÔNG gọi):');
console.log(&#96;  https://prices.azure.com/api/retail/prices?$filter=&#36;{encodeURIComponent(filter)}&#96;);

await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
try {
  console.log('&#92;nMÔ PHỎNG (server giả 127.0.0.1, GIÁ GIẢ) — tên trường theo trang Azure Retail Prices');
  let url = &#96;http://127.0.0.1:&#36;{PORT}/?page=1&#96;;
  for (let page = 1; url; page++) {
    const data = await (await fetch(url, { signal: AbortSignal.timeout(5000) })).json();
    for (const i of data.Items) console.log(&#96;trang &#36;{page}: &#36;{i.armRegionName}  &#36;{i.retailPrice} &#36;{i.currencyCode} / &#36;{i.unitOfMeasure}&#96;);
    url = data.NextPageLink;
  }
} finally {
  server.close();
}</code></pre>
<div class="out">URL thật (demo KHÔNG gọi):
  https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Virtual%20Machines'%20and%20armRegionName%20eq%20'southeastasia'

MÔ PHỎNG (server giả 127.0.0.1, GIÁ GIẢ) — tên trường theo trang Azure Retail Prices
trang 1: region-a  3 USD / 1 Hour
trang 1: region-b  4 USD / 1 Hour
trang 2: region-c  2 USD / 1 Hour</div>
<p>Bỏ vòng lặp <code>NextPageLink</code> thì bạn mất <code>region-c</code>, đúng dòng rẻ nhất trong dữ liệu giả này. Muốn gọi API thật, dán URL ở đầu output vào trình duyệt.</p>

<h3>Lab trên tài khoản của bạn (20 phút): tạo hai thứ mồ côi rồi dọn</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã có ngân sách subscription, đã <code>az login</code>, đúng subscription học). <strong>Lab này có thể tốn tiền</strong>: một đĩa nhỏ và một IP tĩnh tính tiền từ lúc tạo. Xem giá trước và dọn ngay trong buổi. Đặt <code>soat-rac.sh</code> và <code>budget-lab.bicep</code> vào thư mục đang đứng.</p>
<pre><code class="language-bash">az group create --name rg-labflow-chiphi --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=lab
az deployment group create --resource-group rg-labflow-chiphi &#92;
  --template-file budget-lab.bicep --parameters contactEmail=&lt;your-email&gt;
az consumption budget list --resource-group rg-labflow-chiphi --output table
az disk create --resource-group rg-labflow-chiphi --name disk-mo-coi &#92;
  --size-gb 4 --sku Standard_LRS
az network public-ip create --resource-group rg-labflow-chiphi --name ip-mo-coi &#92;
  --sku Standard --allocation-method Static
bash soat-rac.sh rg-labflow-chiphi</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> deployment báo thành công; danh sách budget có <code>budget-rg-chiphi</code>; script liệt kê <code>disk-mo-coi</code> ở mục đĩa và <code>ip-mo-coi</code> ở mục IP. Lần đầu CLI có thể hỏi cài Bicep. Nếu budget bị từ chối, đọc lỗi: loại subscription của bạn có thể không hỗ trợ, hoặc subscription quá mới (trang budget ghi có thể mất tới 48 giờ). <strong>Đạt khi:</strong> cả hai tài nguyên mồ côi xuất hiện trong output.</p></div>
<p>Dọn, rồi kiểm:</p>
<pre><code class="language-bash">az consumption budget delete-with-rg --resource-group rg-labflow-chiphi --budget-name budget-rg-chiphi
az group delete --name rg-labflow-chiphi
az group exists --name rg-labflow-chiphi</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> lệnh xoá nhóm hỏi xác nhận (đọc kỹ tên trước khi đồng ý); lệnh cuối trả <code>false</code>. <strong>Đạt khi:</strong> kết quả là <code>false</code>. Hai ngày sau mở Cost analysis của subscription để xem khoản của lab đã dừng ở ngày bạn xoá.</p></div>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<p><strong>Nếu khoá đăng nhập bị lộ?</strong> (tình huống giả định) Kẻ lấy được quyền tạo tài nguyên có thể bật nhiều máy mạnh để đào tiền ảo, còn hoá đơn về chủ subscription. Dấu hiệu: máy ở region đội không dùng, chi phí tăng đột ngột, thao tác tạo máy lạ trong Activity log (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">bài 1.3</a>). Phòng: MFA, cấp quyền nhỏ nhất ở phạm vi hẹp, anomaly alert, và Azure Policy chặn region hoặc cỡ máy không dùng (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>). Gặp thật thì báo người phụ trách bảo mật ngay, đừng âm thầm xoá bằng chứng.</p>
<p><strong>Nếu cho action group tự tắt máy khi vượt ngân sách?</strong> Hợp với subscription học. Với production (môi trường người dùng thật) thì tắt nhầm là sự cố ngừng dịch vụ; và vì dữ liệu chi phí đến chậm, hành động tự động cũng chậm theo.</p>

<h3>cuongthai.com: một VPS giá cố định, và khi nào phải đổi cách nghĩ</h3>
<p>cuongthai.com chạy trên một VPS: tiền thuê máy không đổi theo giờ dùng, nên "quên tắt container" không làm hoá đơn tăng; thứ cạn là RAM và đĩa. Đã có lần cache build phình 7,6 GB trên chính đĩa chứa PostgreSQL — cùng một thói xấu "tạo rồi quên", chỉ khác là trả giá bằng đĩa đầy.</p>
<p>Chỗ trang này đã phải lo tiền theo mức dùng là các lời gọi AI: có trần token theo người mỗi ngày, trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), và việc AI chạy nền mặc định tắt. Khác với Azure budget ở một điểm quan trọng: trần đó <em>cắt thật</em> trong mã ứng dụng. Chi phí ghi sổ vẫn là ước lượng, chỉ dùng để bắt bất thường.</p>
<p>Khi nào cần đến các cơ chế của bài này? Khi bạn chuyển sang dịch vụ tính theo mức dùng, có nhiều người được tạo tài nguyên, hoặc phải giải trình chi phí cho khách. Một VPS một người quản thì lịch dọn đĩa và việc xem hoá đơn hằng tháng vẫn đủ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mỗi subscription có ngân sách, người nhận là <em>nhóm thư của đội</em>, không phải một người có thể nghỉ việc.</li>
<li>Resource group có ngân sách riêng khi cần tách chi phí theo dự án; tag <code>owner</code>, <code>environment</code>, <code>costCenter</code> (mã nơi chịu chi phí) là bắt buộc, Azure Policy ép được.</li>
<li>Có lịch soát hằng tuần: đĩa mồ côi, IP thừa, môi trường dev để qua đêm. Việc này hay giao cho intern.</li>
<li>Máy dev tắt theo lịch. <code>az vm auto-shutdown</code> nhận giờ UTC (giờ Việt Nam trừ 7); sau khi lịch chạy, kiểm trạng thái phải là deallocated. Trợ giúp thật của lệnh nằm ngay dưới danh sách này.</li>
<li>Muốn tạo tài nguyên đắt: ước tính bằng Calculator, ghi vào work item (phiếu việc), được duyệt rồi mới tạo.</li>
<li>Intern trong tenant của khách thường chỉ có quyền trên một resource group. Không thấy được chi phí thì xin quyền đọc chi phí, đừng đoán. Thấy tài nguyên lạ thì <strong>hỏi</strong>, không xoá.</li>
</ul>
<div class="out">$ az vm auto-shutdown --help
    --time                 : The UTC time of day the schedule will occur every day. Format: hhmm.
                             Example: 1730.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Đã đặt budget thì còn sợ vượt tiền không?"</strong><br>Trả lời mẫu: còn. Budget chỉ gửi cảnh báo, tài nguyên vẫn chạy; số liệu lại đến chậm. Phải kèm thói quen dọn và, nếu cần, tự động hoá qua action group.<br><em>Hỏi tiếp — vì sao đặt thêm ngưỡng forecasted?</em> Vì nó kêu theo xu hướng, trước khi tiền thật chạm ngưỡng.<br><em>Lỗi hay gặp:</em> nói "budget tự khoá tài khoản", nhầm với spending limit của tài khoản miễn phí.</p>
<p><strong>Câu 2 (intern/fresher): "Em xoá máy ảo rồi mà vẫn bị tính tiền, vì sao?"</strong><br>Trả lời mẫu: đĩa, IP công khai tĩnh, snapshot hoặc bản sao lưu có thể còn. Tôi lọc Cost analysis theo resource rồi kiểm đĩa có <code>managedBy</code> rỗng.<br><em>Hỏi tiếp — vì sao Azure không xoá hết giúp?</em> Vì đĩa chứa dữ liệu; vòng đời của nó có thể tách khỏi máy, tuỳ delete option.<br><em>Lỗi hay gặp:</em> chỉ nhắc "chắc do máy chưa deallocate" khi máy đã bị xoá.</p>
<p><strong>Câu 3 (1–2 năm): "Chi phí subscription tăng bất thường, bạn làm gì?"</strong><br>Trả lời mẫu: xác định ngày bắt đầu tăng; nhóm theo resource group, service, rồi resource; đối chiếu Activity log xem ai tạo; nếu nghi lộ khoá thì chuyển sang quy trình sự cố bảo mật; sửa xong chờ dữ liệu cập nhật để xác nhận.<br><em>Hỏi tiếp — vì sao không xoá ngay thứ đắt nhất?</em> Chưa biết chủ và dữ liệu; có thể là production hợp lệ.<br><em>Lỗi hay gặp:</em> quên độ trễ dữ liệu, tưởng sửa chưa hiệu quả.</p>
<p><strong>Câu 4 (3 năm trở lên): "Thiết kế kiểm soát chi phí cho nhiều đội."</strong><br>Trả lời mẫu: tách subscription hoặc resource group theo đội và môi trường; tag bắt buộc bằng Policy; budget và anomaly alert có người chịu trách nhiệm; xuất dữ liệu định kỳ để báo cáo; xem gợi ý của Advisor; chỉ cam kết dài hạn (reservation, savings plan: cam kết dùng để được giảm giá) sau khi mức dùng đã ổn định.<br><em>Hỏi tiếp — vì sao không chặn cứng mọi thứ?</em> Chặn quá tay làm đội không làm việc được hoặc gây ngừng dịch vụ.<br><em>Lỗi hay gặp:</em> chỉ liệt kê công cụ, không nói ai đọc và ai quyết.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>02-hoa-don.mjs</code> đổi <code>FREE_VM_HOURS</code> thành <code>0</code> (hết 12 tháng) rồi chạy lại. Ghi tổng của A trước và sau.</li>
<li>Trong <code>usage.json</code> thêm <code>"owner": "cuong"</code> cho hai dòng <code>disk-api</code> ngày 2 và ngày 3, giữ nguyên ngày 1. Chạy <code>03-phan-tich.mjs</code> và giải thích vì sao nhóm "không có tag" chưa về 0.</li>
<li>Trong <code>04-ngan-sach.mjs</code> đổi <code>6</code> thành <code>3</code> trong hàm <code>perDay</code>. Đoán trước cảnh báo nào còn kêu, rồi chạy.</li>
<li>Mở trang giá của một dịch vụ bạn định dùng cho đồ án và viết ra tên các công tơ của nó.</li>
</ol><p><strong>Đạt khi:</strong> tổng A đổi từ 872 sang 3104 đv; nhóm "(không có tag)" còn 32; chỉ còn <code>thuc-50</code> kêu, ở ngày 22; bạn có danh sách công tơ kèm ngày đọc trang.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Meter (công tơ tính tiền)</span><span class="v">Một đại lượng được đo và tính giá riêng.</span></div>
<div class="kv"><span class="k">Free credit (tín dụng miễn phí)</span><span class="v">Số tiền tặng có hạn dùng.</span></div>
<div class="kv"><span class="k">Pay-as-you-go (dùng bao nhiêu trả bấy nhiêu)</span><span class="v">Gói tính theo mức dùng thật.</span></div>
<div class="kv"><span class="k">Cost analysis (phân tích chi phí)</span><span class="v">Màn hình nhóm và lọc chi phí.</span></div>
<div class="kv"><span class="k">Forecast (dự báo)</span><span class="v">Ước đoán chi phí cuối kỳ theo xu hướng.</span></div>
<div class="kv"><span class="k">Anomaly (bất thường)</span><span class="v">Mức dùng lệch hẳn so với lịch sử.</span></div>
<div class="kv"><span class="k">Orphaned resource (tài nguyên mồ côi)</span><span class="v">Thứ còn tồn tại, còn tốn tiền, nhưng không còn ai dùng.</span></div>
<div class="kv"><span class="k">Action group (nhóm hành động)</span><span class="v">Danh sách việc được gọi khi có cảnh báo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hoá đơn là tổng của nhiều công tơ; tắt một công tơ không tắt các công tơ khác.</li>
<li>Tín dụng 30 ngày, miễn phí 12 tháng và luôn miễn phí là ba thứ khác nhau; con số cụ thể phải đọc lại ở trang chính thức.</li>
<li>Cost analysis trả lời "cái gì, của ai, từ bao giờ", nhưng đến chậm và không gồm mọi khoản.</li>
<li>Đặt cả cảnh báo actual, forecasted và anomaly; không cái nào tự tắt tài nguyên.</li>
<li>Soát đĩa, IP, plan, CSDL đã stop và cụm AKS; xoá máy ảo chưa chắc xoá hết đồ đi kèm.</li>
<li>Ước tính bằng Calculator hoặc Retail Prices API, ghi kèm ngày và giả định.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cost Management + Billing — tài liệu chính thức</span><span class="lc-sub">Cổng vào cho budget, cost analysis, export và cảnh báo.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">🎁</span>
  <span class="lc-body"><span class="lc-title">Azure free services</span><span class="lc-sub">Danh sách hiện hành của dịch vụ miễn phí 12 tháng và luôn miễn phí.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/quick-acm-cost-analysis" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Quickstart: Cost analysis</span><span class="lc-sub">Tập các view, group by, bộ lọc và dự báo.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Governance: Azure Policy, resource locks, tags and naming at scale|||1.5 — Quản trị: Azure Policy, resource lock, tag và quy ước đặt tên ở quy mô lớn",
      slug: "azd-1-5-quan-tri",
      type: "LESSON",
      isFreePreview: true,
      description: "Azure Policy chặn hoặc báo cấu hình sai (vd chỉ cho phép vài region), phân biệt Policy với RBAC và lock, bật dần từ audit sang deny, tag cho chi phí, và đối chiếu AWS SCP/Config.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Governance</span>
<h2>A team rule only works when Azure itself enforces it: Policy blocks, locks hold, tags name the owner</h2>
<p class="lead">This lesson answers: how can a whole team (or a whole company) share one subscription without anyone creating a machine in a strange region, forgetting labels, or deleting the production environment by mistake? By the end you can read and write an Azure Policy, know where to assign it, roll it out from "just report" to "block", tell Policy from RBAC from locks, and explain what is similar and what differs from AWS Organizations SCPs and AWS Config.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-1-5-quan-tri/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-1-5-quan-tri/</code>. The program text is in Vietnamese.</p></div>

<h3>A message in your OJT week (hypothetical situation)</h3>
<p>You are an intern on an outsourcing project. The team lead writes: "The customer audits us at month end. They ask why there is a storage account in a faraway region, and 12 resources nobody can name an owner for. Our wiki says 'Southeast Asia only, every resource needs a costCenter tag', but nobody reads it." A rule in a wiki is only a reminder. To make it binding, <em>Azure itself</em> must refuse or report every violation. That is the job of <strong>governance</strong> (a shared rulebook enforced by machines).</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-2-doc-policy">AWS 1.2 — IAM policies in JSON</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-4-tracing">AWS 10.4 — CloudTrail, Config</a>: an IAM policy says which person may do which action; Config records configuration and flags violations. Azure Policy is closer to "Config that can also block" than to an IAM policy, as the table below shows.</p></div>
<p>Inside this course, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a> teaches the naming formula, the tag set and the fact that tags do <em>not</em> flow from a resource group down to its resources; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">lesson 1.3</a> teaches resource locks (<code>CanNotDelete</code>, <code>ReadOnly</code>), inheritance to child resources, and that locks only block the control plane. This lesson does not teach those again; it teaches how to <strong>enforce</strong> them with Policy, and puts all three next to RBAC so you know which one answers which question. AWS Organizations SCPs will be taught in depth in <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-2-2-organizations-scp">cloudarch 2.2</a> (course in progress); here we use only what the comparison needs.</p>

<h3>Versus AWS: which pairs are close, which only share a name</h3>
<table>
<thead><tr><th>Job</th><th>AWS</th><th>Azure</th><th>What to remember</th></tr></thead>
<tbody>
<tr><td>Group accounts/subscriptions into a tree</td><td>AWS Organizations</td><td>Management group</td><td>Covered in lesson 1.2.</td></tr>
<tr><td>Limit what people can do</td><td>SCP (service control policy)</td><td>Azure RBAC + Azure Policy</td><td>An SCP only <em>lowers the ceiling</em> of IAM users/roles, never grants permissions, and does not apply to the management account. Limiting regions on AWS is also done with an SCP: deny when the <code>aws:RequestedRegion</code> condition is outside a list (usually global services must be excluded with <code>NotAction</code>, like the <code>global</code> location in Azure below). The real difference is the toolset: an SCP only has allow/deny on actions and condition keys of the <em>request</em>, with no audit, modify or remediation, and it does not re-evaluate resources that already exist. Azure Policy reads <em>resource properties</em> through aliases, has all of those effects, and produces compliance reports.</td></tr>
<tr><td>Record and evaluate configuration</td><td>AWS Config (rules)</td><td>Azure Policy (compliance) + Change Analysis</td><td>Microsoft maps AWS Config to "Azure Policy and Change Analysis". One Policy can both <em>evaluate</em> and <em>block</em> at creation time; Config leans toward recording, then flagging violations.</td></tr>
<tr><td>Set up a multi-account foundation</td><td>Control Tower</td><td>Azure Landing Zones (accelerator)</td><td>Control Tower ≈ Azure Landing Zones. Azure Lighthouse is a different mechanism (a service provider gets delegated management of a customer's resources <em>across tenants</em>; it does not build a multi-account foundation); mentioned only to avoid confusion. Landing zones are met in the architecture course.</td></tr>
<tr><td>Group resources + tags</td><td>Resource Groups, Tag Editor</td><td>Resource group + tags</td><td>An Azure resource group is a real lifecycle unit, not just a filter.</td></tr>
<tr><td>Prevent accidental deletion</td><td>Termination protection (per resource type)</td><td>Resource lock</td><td>An Azure lock can sit on a subscription, a group or any resource.</td></tr>
</tbody>
</table>
<p>The first three rows follow Microsoft's <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/">official comparison</a> (read 09/12/2026) and the "Service control policies vs. Azure Policy" section of the <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/accounts">accounts page</a>. That page says SCPs "centrally cap the maximum permissions", never grant permissions and do not apply to the management account, while in Azure the permission boundaries are built with Azure RBAC and Azure Policy at management group, subscription, resource group or resource scope. "SCPs restrict actions, Policy restricts resource shape" is the author's summary, not Microsoft's sentence, and only half true: both can stop a resource being created in a strange region; the difference is the toolset (see the "Limit what people can do" row). The termination-protection row is the author's knowledge; the AWS page was not re-read.</p>

<h3>Three gatekeepers, three different questions</h3>
<p>Analogy: an office building. The key card (<strong>RBAC</strong>) answers "<em>who</em> may enter which room". The building rules (<strong>Policy</strong>) answer "what may the room <em>contain</em> and how must it be laid out" — no beds, a room number on the door — whether the person is a junior or the director. The seal (<strong>lock</strong>) answers "may this be taken down or moved out". A request must pass all three.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Request</span><span class="lz-t">Create or delete a resource</span><span class="lz-d">From the portal, az CLI or a pipeline — all go through ARM (lesson 1.3).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">RBAC: do you have permission?</span><span class="lz-d">A Reader cannot write; a Contributor can.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Policy: does the resource obey the rules?</span><span class="lz-d">Region, tags, name, size. Owners are not exempt.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Lock: is it sealed?</span><span class="lz-d">A lock overrides user permissions, per the lock-resources page.</span></div>
  <div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Runs or is refused</span><span class="lz-d">One "no" from any gatekeeper is enough.</span></div>
</div>
<p>The order in the diagram is a memory aid, not Azure's internal order (the documentation does not state one). What is certain is that all three apply. <strong>Run 1</strong> below shows it: an Owner is blocked by Policy, and an Owner is also blocked by a lock.</p>
<pre><code class="language-javascript">import { evaluate, under } from './lib.mjs';
console.log('MÔ PHỎNG (không phải ARM thật) — quy tắc theo learn.microsoft.com: RBAC overview, Azure Policy overview, lock-resources');
console.log('Ba câu hỏi độc lập: RBAC (ai?), Policy (tài nguyên trông thế nào?), Lock (có được sửa/xoá?)');
const ROLE = { Reader: ['read'], Contributor: ['read', 'write', 'delete'], Owner: ['read', 'write', 'delete'] };
const LOCKS = [{ scope: '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod', level: 'CanNotDelete' }];
const DEV = '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev';
const PROD = '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod';
const cases = [
  { who: 'Reader', op: 'write', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a1', location: 'southeastasia', tags: { costCenter: 'x' } } },
  { who: 'Contributor', op: 'write', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a2', location: 'eastus', tags: { costCenter: 'x' } } },
  { who: 'Owner', op: 'write', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a3', location: 'eastus', tags: { costCenter: 'x' } } },
  { who: 'Owner', op: 'delete', scope: PROD, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a4', location: 'southeastasia', tags: {} } },
  { who: 'Contributor', op: 'delete', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a5', location: 'southeastasia', tags: {} } },
];
for (const c of cases) {
  const gates = [];
  if (!ROLE[c.who].includes(c.op)) gates.push('RBAC');
  if (c.op === 'write') {
    const hits = evaluate({ ...c.res, scope: c.scope }).filter((h) =&gt; h.effect === 'deny' &amp;&amp; h.enforce &amp;&amp; !h.exempt);
    if (hits.length) gates.push('Policy');
  }
  if (c.op === 'delete' &amp;&amp; LOCKS.some((l) =&gt; under(c.scope, l.scope))) gates.push('Lock');
  console.log(&#96;&#36;{c.who.padEnd(11)} &#36;{c.op.padEnd(6)} &#36;{c.res.name} (&#36;{c.scope.split('/').pop()}, &#36;{c.res.location}) -&gt; &#36;{gates.length ? 'CHẶN bởi ' + gates.join('+') : 'được'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải ARM thật) — quy tắc theo learn.microsoft.com: RBAC overview, Azure Policy overview, lock-resources
Ba câu hỏi độc lập: RBAC (ai?), Policy (tài nguyên trông thế nào?), Lock (có được sửa/xoá?)
Reader      write  a1 (rg-labflow-dev, southeastasia) -&gt; CHẶN bởi RBAC
Contributor write  a2 (rg-labflow-dev, eastus) -&gt; CHẶN bởi Policy
Owner       write  a3 (rg-labflow-dev, eastus) -&gt; CHẶN bởi Policy
Owner       delete a4 (rg-labflow-prod, southeastasia) -&gt; CHẶN bởi Lock
Contributor delete a5 (rg-labflow-dev, southeastasia) -&gt; được</div>
<p>This is a <strong>simulation</strong> that reads the lesson's own policy files and <code>assignments.json</code> (you will see them next). It keeps three rules: Policy applies regardless of role; a lock overrides permissions; a Reader cannot write. It ignores every other detail of ARM.</p>

<h3>Azure Policy: one rule, one place to apply it, one way to react</h3>
<p>A policy has two parts you must tell apart. A <strong>policy definition</strong> is a JSON file saying "<em>if</em> the resource looks like this, <em>then</em> do that". A <strong>policy assignment</strong> places that rule on a specific scope, with values for its parameters. Think of the rulebook (definition) and the act of pinning it on the door of one department's floor (assignment).</p>
<p>This is the "only allow a few regions" policy, written in the shape of the <em>Allowed locations</em> example on the <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/definition-structure-basics">definition structure</a> page (I changed the display name and wrote the condition as <code>notIn</code>; the real built-in has a few more exclusions, <code>global</code> among them, explained right below):</p>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - allowed locations",
    "mode": "Indexed",
    "metadata": { "category": "Locations" },
    "parameters": {
      "allowedLocations": {
        "type": "array",
        "metadata": { "displayName": "Allowed locations", "strongType": "location" },
        "defaultValue": ["southeastasia"]
      }
    },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "location", "notEquals": "global" },
          { "field": "location", "notIn": "[parameters('allowedLocations')]" }
        ]
      },
      "then": { "effect": "deny" }
    }
  }
}</code></pre>
<ul>
<li><code>mode</code>: <code>Indexed</code> only evaluates resource types that support tags and location; <code>All</code> also evaluates resource groups and subscriptions. The documentation recommends <code>All</code> in most cases, and <code>Indexed</code> when a policy enforces tags or locations.</li>
<li><code>parameters</code>: blanks to fill in at each assignment (one list for dev, another for prod). A definition can have at most 20 parameters.</li>
<li><code>policyRule.if</code>: the condition. Combine with <code>allOf</code> (and), <code>anyOf</code> (or), <code>not</code>. A <code>field</code> is a resource property: <code>location</code>, <code>type</code>, <code>name</code>, or <code>tags['costCenter']</code>.</li>
<li><code>policyRule.then.effect</code>: the reaction when the condition is true. A definition has exactly <em>one</em> effect.</li>
</ul>
<p><strong>Why <code>notEquals "global"</code>?</strong> Some resources belong to no region (DNS zones, Front Door, Traffic Manager…) and have <code>location</code> set to <code>global</code>. A bare <code>not in [southeastasia]</code> rule would block them even though nobody picked a wrong region. The built-in <em>Allowed locations</em> excludes <code>global</code> for the same reason. Request #11 in Run 2 shows it.</p>
<p><strong>What Policy reads: aliases.</strong> <code>field</code> can name a few built-in fields directly (<code>name</code>, <code>type</code>, <code>kind</code>, <code>location</code>, <code>tags</code>). For every other property you use an <strong>alias</strong>: a short name registered by the resource provider that points at a property in the resource's JSON. For example <code>Microsoft.Storage/storageAccounts/supportsHttpsTrafficOnly</code> points at the storage account's "HTTPS only" flag. To write a rule about a property, look up the aliases of that resource type:</p>
<pre><code class="language-bash">az provider show --namespace Microsoft.Storage --expand "resourceTypes/aliases" &#92;
  --query "resourceTypes[?resourceType=='storageAccounts'].aliases[].name" --output tsv</code></pre>
<p>Policy evaluates requests and configuration on the <strong>control plane</strong> (through ARM). That is also the boundary of locks (lesson 1.3 and the lock section below): neither reads the data inside a storage account or commands typed inside a virtual machine. There is a real but narrow exception: some <em>Resource Provider modes</em> (for example <code>Microsoft.Kubernetes.Data</code>, <code>Microsoft.KeyVault.Data</code>) let Policy reach a few data-plane operations of that very service. This lesson does not go into them.</p>
<h3>Effects: how a rule reacts, learn three first</h3>
<p>The <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effect-basics">effect basics</a> page (updated 04/12/2026) lists many effects. Beginners need three for sure, then enough of the rest to read other people's policies.</p>
<div class="kv-grid">
<div class="kv"><span class="k">audit (record only)</span><span class="v">Still allows creation, but marks the resource "non-compliant" in reports. Used to get familiar.</span></div>
<div class="kv"><span class="k">deny (refuse)</span><span class="v">Blocks the create/update request as it is sent. This is the brake.</span></div>
<div class="kv"><span class="k">modify (auto-fix)</span><span class="v">Adds/changes tags or properties on the resource being created. Needs a managed identity.</span></div>
<div class="kv"><span class="k">append (add a field)</span><span class="v">Adds a field to the incoming request. Only in Resource Manager mode, like modify.</span></div>
<div class="kv"><span class="k">auditIfNotExists / deployIfNotExists</span><span class="v">After creation, check whether a companion resource exists (for example a monitoring setting); if missing, report or deploy it. DINE needs a managed identity.</span></div>
<div class="kv"><span class="k">denyAction</span><span class="v">Blocks one specific action; evaluated last in the order.</span></div>
<div class="kv"><span class="k">disabled</span><span class="v">Switches the rule off without deleting it.</span></div>
<div class="kv"><span class="k">manual</span><span class="v">Waits for a person to attest by hand.</span></div>
</div>
<p>The documented evaluation order: <code>disabled</code> is checked first, then <code>append</code> and <code>modify</code>, then <code>deny</code>, then <code>audit</code>, then <code>manual</code>, then <code>auditIfNotExists</code>, and <code>denyAction</code> last. <code>auditIfNotExists</code> and <code>deployIfNotExists</code> also run again after the resource provider returns success. When several policies apply, the result is "<em>cumulative most restrictive</em>".</p>
<div class="callout warn"><p>That sentence is most of the inheritance trap: if <em>any</em> assignment at <em>any</em> level denies, the request is blocked. Assigning a "soft" policy at a lower level does <strong>not</strong> remove a deny from above. Run 2 shows exactly this in request number 8.</p></div>

<h3>Where to assign, who to exclude, and "test-blocking" without blocking</h3>
<p>An assignment has three knobs worth remembering, per the <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/assignment-structure">assignment structure</a> page:</p>
<ul>
<li><strong>scope</strong>: management group, subscription, resource group or resource. Assigned high, it flows down to every level below (like the RBAC grants in lesson 1.2). Note: the documentation says that even when assigned at a management group, only resources at subscription or resource group level are evaluated.</li>
<li><strong>notScopes</strong> (excluded scopes): remove one branch from the rule. At most 400 entries per assignment.</li>
<li><strong>enforcementMode</strong>: <code>Default</code> (enforce the effect) or <code>DoNotEnforce</code> (do not enforce at create/update time, only evaluate and report); there is also an <code>Enroll</code> value.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Management group "outsourcing-customer-A" (illustration)</span><span class="lz-v">Where a company usually puts the customer's shared rules. This is an illustration: in the demo below no assignment is made here; every assignment is made at subscription level or lower.</span></div>
  <div class="lz-layer"><span class="lz-k">Subscription "sub-labflow"</span><span class="lz-v">In the demo: <code>loc-sub</code> (allowed regions only) and <code>rg-names</code> (resource group names start with rg-). Cannot remove the rules above, only add stricter ones.</span></div>
  <div class="lz-layer"><span class="lz-k">Resource group "rg-labflow-dev"</span><span class="lz-v">In the demo: <code>tag-dev</code>, the dev-only rule: a costCenter tag is required.</span></div>
  <div class="lz-layer"><span class="lz-k">Resource</span><span class="lz-v">Subject to every rule from the three levels above; to escape it needs an exemption with an expiry.</span></div>
</div>
<p><strong>Run 2 — rules, assignments, then eleven requests (simulation).</strong> Four policy files: <code>allowed-locations.json</code> (above), <code>inherit-tag.json</code> (below), and these two short ones. One requires a tag (a parameter <code>effect</code> lets you roll out from <code>Audit</code> to <code>Deny</code>), one enforces resource group names:</p>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - require a costCenter tag",
    "mode": "Indexed",
    "metadata": { "category": "Tags" },
    "parameters": {
      "effect": {
        "type": "String",
        "allowedValues": ["Audit", "Deny", "Disabled"],
        "defaultValue": "Audit"
      }
    },
    "policyRule": {
      "if": { "field": "tags['costCenter']", "exists": "false" },
      "then": { "effect": "[parameters('effect')]" }
    }
  }
}</code></pre>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - resource group names start with rg-",
    "mode": "All",
    "metadata": { "category": "Naming" },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "type", "equals": "Microsoft.Resources/subscriptions/resourceGroups" },
          { "field": "name", "notLike": "rg-*" }
        ]
      },
      "then": { "effect": "deny" }
    }
  }
}</code></pre>
<p>Here are the assignments:</p>
<pre><code class="language-json">{
  "today": "2026-12-09",
  "assignments": [
    { "name": "loc-sub", "policy": "allowed-locations", "scope": "/subscriptions/sub-labflow",
      "notScopes": ["/subscriptions/sub-labflow/resourceGroups/rg-labflow-lab-dr"],
      "enforcementMode": "Default", "parameters": { "allowedLocations": ["southeastasia", "eastasia"] } },
    { "name": "loc-trial", "policy": "allowed-locations", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-trial",
      "enforcementMode": "DoNotEnforce", "parameters": { "allowedLocations": ["southeastasia"] } },
    { "name": "tag-dev", "policy": "require-tag", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev",
      "enforcementMode": "Default", "parameters": { "effect": "Deny" } },
    { "name": "tag-inherit-sandbox", "policy": "inherit-tag", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-sandbox",
      "enforcementMode": "Default" },
    { "name": "rg-names", "policy": "rg-naming", "scope": "/subscriptions/sub-labflow", "enforcementMode": "Default" }
  ],
  "exemptions": [
    { "assignment": "loc-sub", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-demo-eu",
      "category": "Waiver", "expiresOn": "2026-12-31T23:59:00.0000000Z" },
    { "assignment": "loc-sub", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-old-eu",
      "category": "Waiver", "expiresOn": "2026-11-30T23:59:00.0000000Z" }
  ],
  "resourceGroups": {
    "/subscriptions/sub-labflow/resourceGroups/rg-labflow-sandbox": { "costCenter": "swp391-nhom4" }
  }
}</code></pre>
<p>And this is the result when the simulation applies them to the eleven create requests in <code>requests.json</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure Policy thật) — quy tắc theo learn.microsoft.com/azure/governance/policy (effect-basics, assignment-structure, exemption-structure)
Bỏ qua: alias thật, mode tài nguyên khác, độ trễ thật (assignment ~5 phút mới có hiệu lực, trạng thái tài nguyên ~15 phút), quyền của người gọi
# 1 storage ở southeastasia, có tag
    -&gt; ĐƯỢC TẠO | không policy nào khớp
# 2 storage ở eastus
    -&gt; BỊ CHẶN (deny) | loc-sub: deny
# 3 storage ở southeastasia, thiếu tag
    -&gt; BỊ CHẶN (deny) | tag-dev: deny
# 4 VM ở sandbox, thiếu tag
    -&gt; ĐƯỢC TẠO | tag-inherit-sandbox: modify thêm tag costCenter=swp391-nhom4
# 5 resource group tên 'thunghiem'
    -&gt; BỊ CHẶN (deny) | rg-names: deny
# 6 resource group tên 'rg-labflow-prod'
    -&gt; ĐƯỢC TẠO | không policy nào khớp
# 7 storage ở eastus trong nhóm bị loại (notScopes)
    -&gt; ĐƯỢC TẠO | không policy nào khớp
# 8 storage ở eastus, nhóm trial có assignment DoNotEnforce (subscription vẫn có loc-sub)
    -&gt; BỊ CHẶN (deny) | loc-sub: deny ; loc-trial: sẽ deny nhưng DoNotEnforce — chỉ ghi nhận
# 9 storage ở westeurope, nhóm có exemption còn hạn
    -&gt; ĐƯỢC TẠO | loc-sub: deny nhưng EXEMPT (còn hạn)
#10 storage ở westeurope, exemption đã hết hạn
    -&gt; BỊ CHẶN (deny) | loc-sub: deny
#11 DNS zone có location global (tài nguyên toàn cầu)
    -&gt; ĐƯỢC TẠO | không policy nào khớp</div>
<p>Read it line by line; each line teaches one thing:</p>
<ul>
<li><strong>#2, #3</strong>: deny blocks exactly one property (region, or a missing tag).</li>
<li><strong>#4</strong>: <code>modify</code> does not block but <em>adds</em> the tag taken from the resource group. This policy (simulated in the shape of "Inherit a tag from the resource group") is how a tag gets from a group down to a resource, since ARM will not do it.</li>
<li><strong>#5, #6</strong>: the resource group naming rule uses <code>mode: All</code>, because <code>Indexed</code> does not evaluate resource groups.</li>
<li><strong>#7</strong>: sits inside <code>notScopes</code>, so it is not evaluated.</li>
<li><strong>#8</strong>: the trial group has a <code>DoNotEnforce</code> assignment (record only) but the subscription still has <code>loc-sub</code> in enforcing mode, so it is still blocked: most restrictive wins.</li>
<li><strong>#9, #10</strong>: an unexpired exemption lets the resource through; once <code>expiresOn</code> has passed it is blocked again. The documentation adds that an exemption is <em>not deleted</em> when it expires, it just stops working; clean up by hand to avoid confusion.</li>
<li><strong>#11</strong>: a DNS zone whose <code>location</code> is <code>global</code> is created. Without the <code>notEquals "global"</code> condition this request would be blocked even though nobody picked a wrong region.</li>
</ul>
<p>This is a simulation following <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effect-basics">effect-basics</a>, <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/assignment-structure">assignment-structure</a> and <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/exemption-structure">exemption-structure</a>. It understands only a few operators (<code>equals</code>, <code>in</code>, <code>like</code>, <code>exists</code>…), has no real aliases, no delays, and no check of the caller's permissions. The program prints a first line to remind you.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — assigning a policy and assuming it works instantly.</strong> According to the <a href="https://learn.microsoft.com/en-us/azure/governance/policy/how-to/get-compliance-data">get compliance data</a> page there are two <em>different</em> delays, do not mix them: (1) a new assignment takes about <strong>5 minutes</strong> to apply to its scope, so during that time a create command can still succeed; (2) the compliance state of a freshly created or changed resource shows up after about <strong>15 minutes</strong> (that is only reporting, unrelated to whether deny blocks), plus a full re-scan every 24 hours. If you assign and immediately test and "it still gets created", the policy is not necessarily broken. Wait and retry; to force an evaluation use <code>az policy state trigger-scan --resource-group &lt;group&gt;</code> (a background job, no promised duration). When it really blocks, the error carries the code <code>RequestDisallowedByPolicy</code> with the assignment and definition names: the string you will meet in CI logs and hear in interviews.</p></div>
<p>You can read compliance without the portal: list the non-compliant resources with the CLI (needs a login; this lesson could not run it for real).</p>
<pre><code class="language-bash">az policy state list --resource-group rg-labflow-dev &#92;
  --filter "complianceState eq 'NonCompliant'" &#92;
  --query "[].{resource:resourceId,assignment:policyAssignmentName}" --output table</code></pre>

<h3>Policy does not delete what already exists: roll out from report to block</h3>
<p>Analogy: a boarding house announces "no dogs". The guard stops new dogs at the gate; dogs already living there are not thrown out, only written in a "non-compliant" book. Azure Policy is the same: effects apply at create/update, while existing resources are re-evaluated (on a new assignment, on an assignment change, and in a 24-hour cycle) and labeled compliant or non-compliant. The documentation recommends starting with <code>audit</code> or <code>auditIfNotExists</code> instead of an enforcing effect.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Week 1</span><span class="lz-t">Assign with audit</span><span class="lz-d">Nobody is blocked. Read the non-compliance report.</span></div>
  <div class="lz-step"><span class="lz-k">Week 2</span><span class="lz-t">Fix, or request an exemption</span><span class="lz-d">Add tags, move regions; special cases get an exemption with an expiry.</span></div>
  <div class="lz-step"><span class="lz-k">Week 3</span><span class="lz-t">Switch to deny</span><span class="lz-d">From now on new violations are blocked as they are sent.</span></div>
  <div class="lz-step"><span class="lz-k">After</span><span class="lz-t">Remediation</span><span class="lz-d">For modify/DINE: create a remediation task to fix old resources in bulk.</span></div>
</div>
<p><strong>Run 3 — five existing resources (fake data).</strong></p>
<div class="out">MÔ PHỎNG (không phải Azure Policy thật) — quy tắc theo learn.microsoft.com/azure/governance/policy/how-to/get-compliance-data
Dữ liệu GIẢ: 5 tài nguyên có sẵn trong rg-labflow-dev trước khi gán policy

== Tuần 1: require-tag ở chế độ Audit
stlabflowdev001  tuân thủ
app-labflow-dev  KHÔNG tuân thủ  &lt;- tag-dev(audit)
vm-cu-001        KHÔNG tuân thủ  &lt;- tag-dev(audit)
pip-cu-001       KHÔNG tuân thủ  &lt;- loc-sub(deny), tag-dev(audit)
kv-labflow-dev   tuân thủ
tài nguyên còn nguyên, không cái nào bị xoá; không tuân thủ: 3/5

== Tuần 3: đổi sang Deny — tài nguyên CŨ vẫn nằm đó, chỉ bị đánh dấu
stlabflowdev001  tuân thủ
app-labflow-dev  KHÔNG tuân thủ  &lt;- tag-dev(deny)
vm-cu-001        KHÔNG tuân thủ  &lt;- tag-dev(deny)
pip-cu-001       KHÔNG tuân thủ  &lt;- loc-sub(deny), tag-dev(deny)
kv-labflow-dev   tuân thủ
tài nguyên còn nguyên, không cái nào bị xoá; không tuân thủ: 3/5

== Sau khi sửa tag + dời pip-cu-001 về southeastasia (làm tay)
không tuân thủ: 0/5</div>
<p>Two things to notice. One: turning audit into deny does not make old resources vanish; it is still "3/5 non-compliant" — cleaning up means fixing them. Two: <code>pip-cu-001</code> violates the region rule (via <code>loc-sub</code>) even though that rule is not audit; a deny rule still marks existing violators. For <code>modify</code> or <code>deployIfNotExists</code>, fixing old resources is done by a <strong>remediation task</strong>: <code>az policy remediation create --name … --policy-assignment …</code>, and the assignment needs a managed identity with enough rights (see below).</p>
<p>Limits to know when you scale (overview page, 08/07/2026): each scope (management group or subscription) holds at most 500 policy definitions and 200 initiatives; each scope allows at most 200 assignments and 1000 exemptions. With numbers like that, most student and small-project setups never hit a ceiling.</p>

<h3>Initiative: a bundle of rules, assigned once</h3>
<p>Assigning policies one by one is tiring. An <strong>initiative</strong> (also called a policy set) groups many policies into one assignable unit. For example a "project standard" bundle: allowed regions, required costCenter tag, resource group naming, a ban on some expensive resource types. An initiative holds at most 1000 policies per the overview page. Create one with <code>az policy set-definition create</code>. For this lesson you only need to know it exists and why big companies do not assign policies singly.</p>

<h3>The assignment's managed identity: why modify needs an "employee badge"</h3>
<p><code>deny</code> and <code>audit</code> only <em>read</em> the request and need no extra permission. But <code>modify</code> and <code>deployIfNotExists</code> <em>change or create</em> resources, so the assignment must carry a <strong>managed identity</strong> (an identity Azure holds for you, like an access badge bound to the machine; lesson 2.3 teaches it properly). The documentation says: an assignment using those effects must have an identity property; each assignment has only one identity; the identity needs a role strong enough to make the change (<code>roleDefinitionIds</code> in the definition names the role needed); and the person assigning needs <em>User Access Administrator</em> to grant rights to that identity. On the CLI: <code>--mi-system-assigned</code> (or <code>--assign-identity</code>), <code>--identity-scope</code>, <code>--role</code>, plus <code>--location</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Box 1</span><span class="lz-t">The person assigning</span><span class="lz-d">Holds User Access Administrator (or Owner) on the scope; runs <code>az policy assignment create</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Box 2</span><span class="lz-t">The assignment's identity</span><span class="lz-d">Azure creates a managed identity attached to the assignment (that is why the command needs <code>--location</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Box 3</span><span class="lz-t">A role on the scope</span><span class="lz-d">The assigner grants the identity a role at <code>--identity-scope</code>; when modify runs, the tag is written with this identity's rights.</span></div>
</div>
<p>Read the diagram along the arrows: <em>assigner → grants rights to → identity → holds a role on → scope</em>. The assigner does not "lend" their own rights to the policy; the policy has its own badge, and it opens only the doors the role allows. The full command (assuming the definition <code>labflow-inherit-costcenter</code> was created from the <code>policyRule</code> part of the file below with <code>az policy definition create</code>; not run in this lesson because it needs an account):</p>
<pre><code class="language-bash">RG_ID=$(az group show --name rg-labflow-sandbox --query id --output tsv)
az policy assignment create --name tag-inherit-sandbox &#92;
  --scope "$RG_ID" &#92;
  --policy labflow-inherit-costcenter &#92;
  --mi-system-assigned --location southeastasia &#92;
  --identity-scope "$RG_ID" --role "Tag Contributor"</code></pre>
<p>This is the policy that enforces "inherit the costCenter tag from the resource group", written in the modify structure:</p>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - inherit costCenter from the resource group",
    "mode": "Indexed",
    "metadata": { "category": "Tags" },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "tags['costCenter']", "exists": "false" },
          { "value": "[resourceGroup().tags['costCenter']]", "notEquals": "" }
        ]
      },
      "then": {
        "effect": "modify",
        "details": {
          "roleDefinitionIds": [
            "/providers/Microsoft.Authorization/roleDefinitions/4a9ae827-6dc8-4573-8ac7-8239d42aa03f"
          ],
          "operations": [
            {
              "operation": "addOrReplace",
              "field": "tags['costCenter']",
              "value": "[resourceGroup().tags['costCenter']]"
            }
          ]
        }
      }
    }
  }
}</code></pre>
<p>The role <code>4a9ae827-6dc8-4573-8ac7-8239d42aa03f</code> is <strong>Tag Contributor</strong> (the author's knowledge; check it with <code>az role definition list --name "Tag Contributor"</code> before trusting it). This narrow role is chosen over Contributor because the policy only writes tags: if the identity were abused, it could only change tags, not create or delete resources. The built-in "Inherit a tag from the resource group if missing" declares the broader Contributor role instead (<code>b24988ac-6180-42a0-ab88-20f7382dd24c</code>); Microsoft's modify-effect page accepts either Contributor or Tag Contributor. Open its definition and read <code>roleDefinitionIds</code> to verify.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking Cost Management's "inherit tag" is the same as a modify policy.</strong> Cost Management has a "tag inheritance" setting: it copies billing, subscription and resource group tags onto <em>usage records</em> for cost reports, and does not change the resources themselves (page <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">enable tag inheritance</a>: "applied to child resource usage records and not the resources themselves"). Data takes 8–24 hours to update; the tag shows on cost reports but <code>az resource list</code> still shows a bare resource. To put the tag on the resource itself (to filter, or for other policies to use), you need a modify policy.</p></div>

<h3>Tags for cost: a tag is a side meter, Policy is the one who forces you to attach it</h3>
<p>In lesson 1.4 you read Cost analysis. To group by "who" or "which project", resources must carry tags. A resource, group or subscription can have at most 50 tag pairs; tag names are case-insensitive for operations while values are case-sensitive (page tag-resources, 08/12/2025); tags can go on resource groups and subscriptions but not on management groups.</p>
<p><strong>Run 4 — a missing tag, orphan money (fake data).</strong></p>
<pre><code class="language-javascript">import { loadJson } from './lib.mjs';
const inv = loadJson('inventory.json');
const byTag = {};
for (const r of inv) {
  const k = r.tags.costCenter ?? '(không có costCenter)';
  byTag[k] = (byTag[k] ?? 0) + r.costDay;
}
console.log('Dữ liệu GIẢ: chi phí một ngày (đơn vị "đv") của 5 tài nguyên trong inventory.json');
for (const [k, v] of Object.entries(byTag)) console.log(&#96;&#36;{k.padEnd(24)} &#36;{String(v).padStart(3)} đv&#96;);
const total = Object.values(byTag).reduce((a, b) =&gt; a + b, 0);
console.log(&#96;tổng &#36;{total} đv; không gán được cho ai: &#36;{byTag['(không có costCenter)'] ?? 0} đv&#96;);</code></pre>
<div class="out">Dữ liệu GIẢ: chi phí một ngày (đơn vị "đv") của 5 tài nguyên trong inventory.json
swp391-nhom4               5 đv
(không có costCenter)     22 đv
tổng 27 đv; không gán được cho ai: 22 đv</div>
<p>The "cannot be assigned to anyone" line is money nobody claims at month end. That is why two policies usually travel as a pair: <em>require a tag</em> (block new untagged resources, like <code>require-tag.json</code>) and <em>inherit a tag</em> (paste the tag from the group, like <code>inherit-tag.json</code>). Only when both run is the report trustworthy.</p>

<h3>Naming at scale: the formula you know, now with an inspector</h3>
<p>Lesson 1.2 gave a naming formula. What was missing is someone to enforce it. For example <code>rg-naming.json</code> above blocks resource groups whose name does not start with <code>rg-</code>, using <code>notLike</code>. Two notes: <code>like</code> uses the wildcard <code>*</code>; and since resource groups are outside <code>Indexed</code>, this policy must use <code>mode: All</code>. For other resources (storage, VMs) you check the name with <code>field: name</code> the same way — but remember each type has its own length and character rules (lesson 1.2).</p>

<h3>Locks at scale: when to use, when not to</h3>
<p>A short reminder: a lock has two levels (<code>CanNotDelete</code>, <code>ReadOnly</code>), inherits to child resources, "overrides user permissions", and only applies to the control plane; a lock on a storage account does <em>not</em> protect the data inside (page lock-resources). Three practical rules:</p>
<ol>
<li>Put <code>CanNotDelete</code> on the <strong>production</strong> resource group and on resources that are hard to rebuild (Key Vault, databases). Do not put it on dev — it gets in the way of cleanup.</li>
<li>To clean up a locked group, <em>remove the lock first</em>, then delete. Do not make removing locks a habit: a lock should make you pause for a moment.</li>
<li>A lock is not Policy. A lock says "do not delete this"; it does not know whether the resource is in the wrong region or missing a tag.</li>
</ol>
<p>Because a lock lives on the control plane, it will not stop anyone running <code>rm -rf</code> inside a virtual machine. A historical example: <strong>GitLab.com on 31 January 2017</strong>, while dealing with a replication incident, someone deleted data by mistake on the primary database machine; the usable backup was a snapshot an engineer had taken by hand about 6 hours earlier, and several other backup mechanisms did not work as assumed (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/">official postmortem</a>). The lesson that applies here: each guard covers one layer; backups are the last layer, and they only count once restore has been rehearsed (lesson 7.4).</p>

<h3>Run 5 — ask the CLI for the exact parameter names</h3>
<p>This part is <strong>run for real</strong> on the authoring machine (Azure CLI 2.93.0, not logged in, <code>--help</code> only). It extracts the parameters this lesson mentioned, so you can compare on your own machine:</p>
<div class="out">$ az policy assignment create --help
    --enforcement-mode -e                                    : The policy assignment enforcement
                                                               mode.  Allowed values: Default,
                                                               DoNotEnforce, Enroll.  Default:
                                                               Default.
    --not-scopes                                             : The policy assignment excluded
                                                               scopes.  Support shorthand-syntax,
                                                               json-file and yaml-file. Try "??" to
                                                               show more.
    --assign-identity --mi-system-assigned --system-assigned : Sets the system assigned managed
                                                               identity.
    --identity-scope                                         : Scope that the system assigned
                                                               identity can access.
    --role                                                   : Role name or id that will be assigned
                                                               to the managed identity.

$ az policy definition create --help
    --mode -m                                                      : The policy definition mode.
                                                                     Default: Indexed.
    --rule --rules                                                 : The policy rule.  Support
                                                                     shorthand-syntax(full value
                                                                     only), json-file and yaml-file.

$ az policy remediation create --help
    --policy-assignment -a [Required] : Name or resource ID of the policy assignment.

$ az policy exemption create --help
    --exemption-category -e              : The policy exemption category.  Allowed values:
                                           Mitigated, Waiver.
    --expires-on                         : The expiration date and time.

$ az policy state trigger-scan --help
    --resource-group -g    : Name of resource group. You can configure the default group using &#96;az
                             configure --defaults group=&lt;name&gt;&#96;.

$ az policy state list --help
    --filter                   : Filter expression using OData notation.
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az provider show --help
    --expand                  : The $expand query parameter. For example, to include property
                                aliases in response, use $expand=resourceTypes/aliases. Default
                                value is None.
</div>

<h3>Lab on your own account (25 minutes, very cheap, with a cleanup command)</h3>
<p>Prerequisite: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> done (budget, <code>az login</code>). Use two files, <code>lab-rule.json</code> and <code>lab-params.json</code> (create them in your working folder):</p>
<pre><code class="language-json">{
  "if": {
    "allOf": [
      { "field": "location", "notEquals": "global" },
      { "field": "location", "notIn": "[parameters('allowedLocations')]" }
    ]
  },
  "then": { "effect": "deny" }
}</code></pre>
<pre><code class="language-json">{
  "allowedLocations": {
    "type": "Array",
    "metadata": { "displayName": "Allowed locations", "strongType": "location" }
  }
}</code></pre>
<p>Then the lab script. Read it block by block; do not paste it whole. The storage creation in the forbidden region is <em>expected to be refused</em>, so it costs nothing; an empty resource group costs nothing either. But if the assignment has not taken effect yet, the storage account <em>is</em> created and costs money, so the script retries for about 5 minutes, deletes the account at once if it slipped through, and finally lists the storage accounts in the group: the list must be empty.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 1.5 — cần az login và ngân sách đã đặt ở bài 0.1
set -euo pipefail
RG=rg-labflow-gov
az group create --name "$RG" --location southeastasia &#92;
  --tags costCenter=swp391-nhom4 owner=ten-cua-ban env=lab
RG_ID=$(az group show --name "$RG" --query id --output tsv)

# 1. định nghĩa policy từ hai tệp JSON, rồi gán ở phạm vi resource group
az policy definition create --name labflow-allowed-locations &#92;
  --display-name "LabFlow lab - allowed locations" --mode Indexed &#92;
  --rules lab-rule.json --params lab-params.json
az policy assignment create --name lab-allowed-loc --scope "$RG_ID" &#92;
  --policy labflow-allowed-locations &#92;
  --params '{"allowedLocations":{"value":["southeastasia"]}}'

# 2. thử tạo storage ở region bị cấm, lặp tối đa ~5 phút cho tới khi assignment có hiệu lực.
#    Mong đợi: lỗi chứa RequestDisallowedByPolicy. Nếu lệnh THÀNH CÔNG nghĩa là chưa bị chặn:
#    xoá ngay (đỡ tốn tiền) rồi thử lại.
STG="stgov&#36;{RANDOM}&#36;{RANDOM}"
blocked=no
for i in $(seq 1 10); do
  if out=$(az storage account create --name "$STG" --resource-group "$RG" &#92;
    --location eastus --sku Standard_LRS 2&gt;&amp;1); then
    echo "lần $i: tạo ĐƯỢC ở eastus, assignment chưa có hiệu lực; xoá và thử lại sau 30 giây"
    az storage account delete --name "$STG" --resource-group "$RG" --yes
    sleep 30
  elif grep -q RequestDisallowedByPolicy &lt;&lt;&lt;"$out"; then
    echo "lần $i: bị chặn như mong đợi"
    echo "$out"
    blocked=yes
    break
  else
    echo "lỗi KHÁC, không phải do policy:"
    echo "$out"
    exit 1
  fi
done
echo "bị policy chặn: $blocked"

# 3. tự kiểm tra: nhóm không được chứa storage nào (danh sách phải rỗng)
az storage account list --resource-group "$RG" --query "[].{name:name,location:location}" --output table
# báo cáo tuân thủ bằng CLI (có thể cần ~15 phút mới có dữ liệu)
az policy state list --resource-group "$RG" --filter "complianceState eq 'NonCompliant'" &#92;
  --query "[].{resource:resourceId,assignment:policyAssignmentName}" --output table

# 4. khoá chống xoá, thử xoá nhóm (mong đợi: bị từ chối)
az lock create --name lock-gov --lock-type CanNotDelete --resource-group "$RG"
az group delete --name "$RG" --yes || echo "bị khoá chặn như mong đợi"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> (1) <code>az policy assignment create</code> returns JSON describing the assignment, with <code>scope</code> being your resource group; (2) the retry loop prints "bị chặn như mong đợi" (blocked as expected) with an error containing <code>RequestDisallowedByPolicy</code> and the assignment name <code>lab-allowed-loc</code> (read the full error text yourself; it is not copied here because it was not run for real); switching to <code>southeastasia</code> succeeds; if the loop prints "tạo ĐƯỢC" (created) the assignment is not effective yet, the script deleted that account and retries; (3) <code>az storage account list</code> prints an empty list; (4) <code>az policy state list</code> may stay empty for about 15 minutes; (5) after <code>az lock create</code>, <code>az group delete</code> is refused with a message saying the scope is locked. <strong>Done when:</strong> you hold two refusal messages, one containing <code>RequestDisallowedByPolicy</code> with the policy assignment name <code>lab-allowed-loc</code> (the Policy layer) and one saying the scope is locked (the lock layer), and the group's storage list is empty.</p></div>
<p>Try one more round: recreate the assignment with <code>--enforcement-mode DoNotEnforce</code> (first remove the lock with <code>az lock delete --name lock-gov --resource-group rg-labflow-gov</code>, because a <code>CanNotDelete</code> lock also blocks deleting what sits inside the group, then delete the old assignment) and retry the storage creation in <code>eastus</code>: this time it should be created (and costs a little). The cleanup script below removes the lock first, deletes any storage account left in the group, and only then removes the policy and the group:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 1.5: xoá storage lỡ tạo được, gỡ khoá trước, rồi xoá nhóm bằng một lệnh
set -euo pipefail
RG=rg-labflow-gov
az lock delete --name lock-gov --resource-group "$RG"
# storage account còn sót (nếu policy chưa chặn, hoặc bạn thử DoNotEnforce): xoá từng cái
for name in $(az storage account list --resource-group "$RG" --query "[].name" --output tsv); do
  az storage account delete --name "$name" --resource-group "$RG" --yes
done
az policy assignment delete --name lab-allowed-loc --scope "$(az group show --name "$RG" --query id --output tsv)"
az policy definition delete --name labflow-allowed-locations
az group delete --name "$RG" --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first commands succeed silently (each leftover storage account is deleted once), and the last returns immediately because of <code>--no-wait</code>. After a few minutes <code>az group exists --name rg-labflow-gov</code> returns <code>false</code>. <strong>Done when:</strong> the resource group is gone, and Cost analysis shows nothing more for this group after a few days.</p></div>
<p>The scripts <code>lab.sh</code> and <code>lab-don.sh</code> passed <code>shellcheck</code> 0.11.0 on the authoring machine:</p>
<div class="out">shellcheck 0.11.0: lab.sh, lab-don.sh — không lỗi
terraform 1.5.7 fmt -check governance.tf — đạt
terraform 1.5.7 init -backend=false + validate governance.tf (azurerm ~&gt; 4.0) — The configuration is valid. (validate kiểm lược đồ provider; fmt chỉ kiểm định dạng)</div>

<h3>The same job in Terraform (saved for lesson 10.2)</h3>
<p>Companies usually do not type this by hand; Terraform or Bicep builds it. This is the Terraform version of the same lab, just so you recognise the shape; <strong>plan/apply were not run</strong> because they need an account. The file has a <code>provider "azurerm" { features {} }</code> block and a <code>subscription_id</code>: from azurerm 4.0 both are required (instead of the <code>subscription_id</code> line you can set the environment variable <code>ARM_SUBSCRIPTION_ID</code>), and without them <code>terraform plan</code> fails. The authoring machine ran <code>terraform fmt -check</code> (formatting only, it cannot catch a missing provider) and also <code>terraform init -backend=false</code> + <code>terraform validate</code> with azurerm <code>~&gt; 4.0</code> (checks the resource schemas); results above:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "subscription_id" {
  type        = string
  description = "ID subscription; hoac dat bien moi truong ARM_SUBSCRIPTION_ID"
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

resource "azurerm_resource_group" "gov" {
  name     = "rg-labflow-gov"
  location = "southeastasia"
  tags = {
    costCenter = "swp391-nhom4"
    env        = "lab"
  }
}

resource "azurerm_management_lock" "gov" {
  name       = "lock-gov"
  scope      = azurerm_resource_group.gov.id
  lock_level = "CanNotDelete"
  notes      = "Chong xoa nham"
}

resource "azurerm_policy_definition" "allowed_locations" {
  name         = "labflow-allowed-locations"
  policy_type  = "Custom"
  mode         = "Indexed"
  display_name = "LabFlow lab - allowed locations"
  policy_rule  = file("&#36;{path.module}/lab-rule.json")
  parameters   = file("&#36;{path.module}/lab-params.json")
}

resource "azurerm_resource_group_policy_assignment" "allowed_locations" {
  name                 = "lab-allowed-loc"
  resource_group_id    = azurerm_resource_group.gov.id
  policy_definition_id = azurerm_policy_definition.allowed_locations.id
  parameters = jsonencode({
    allowedLocations = { value = ["southeastasia"] }
  })
}</code></pre>
<p>The resource and attribute names (<code>azurerm_management_lock</code> with <code>lock_level</code>; <code>azurerm_policy_definition</code> with <code>policy_rule</code>, <code>parameters</code>; <code>azurerm_resource_group_policy_assignment</code>) come from the author's knowledge; check them on the <a href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs">provider page</a> before real use; the <code>~&gt; 4.0</code> version also needs you to check the current release.</p>

<h3>What if… and the attacker's corner</h3>
<ul>
<li><strong>What if a developer is an Owner?</strong> Policy ignores roles when a resource is created, so an Owner is still blocked (Run 1). An Owner at a scope <em>below</em> the assignment cannot remove the rule from above. An Owner at the assignment's own scope is different: Owner has <code>Microsoft.Authorization/*</code>, so they can delete or edit the assignment or create an exemption, and every change leaves a trace in the Activity log (lesson 1.3). The one who needs "separate permissions" is a <strong>Contributor</strong>: it lacks <code>Microsoft.Authorization/*/write</code>, so it cannot remove the rule itself.</li>
<li><strong>What if a policy is wrong and blocks the deploy pipeline?</strong> That is why you run <code>audit</code> or <code>DoNotEnforce</code> first. In an emergency you can switch the effect to <code>disabled</code>, since the documentation says <code>disabled</code> is interchangeable with any effect.</li>
<li><strong>What if an attacker takes over a Contributor account?</strong> Contributor lacks <code>Microsoft.Authorization/*/write</code>, so they cannot remove a Policy, a lock or a role assignment by themselves; Owner can, so hand out Owner sparingly. This continues in lesson 2.2 (RBAC) and the identity-incident lesson 2.4.</li>
<li><strong>A surprise bill (hypothetical).</strong> Someone tries a GPU machine in a faraway region and forgets it. The built-in policies "Allowed locations" and "Allowed virtual machine size SKUs" stop it at the door; a budget (lesson 1.4) only warns afterwards. Do not trust names in a lesson, look the built-in up on your machine: <code>az policy definition list --query "[?displayName=='Allowed locations']"</code>, change the string to find another.</li>
</ul>

<h3>cuongthai.com: does one VPS + scripts need this?</h3>
<p>Today you alone hold one VPS: there is no "teammate with a slip of the hand", so Azure-style Policy or locks would be overkill. But you already practise the <em>spirit</em>: after <strong>10/10/2026</strong>, when tests ran with a real R2 key and left junk on the production bucket, you added a storage and email "sandbox" whenever it is not production — mandatory for tests and switched on automatically. Background AI jobs are <strong>off by default</strong>, and token and money caps exist even if an environment variable is forgotten. That is a <em>safe default guardrail in code</em>: it does not rely on anyone's memory. Azure Policy is that same idea at the infrastructure level, for many people and many subscriptions.</p>
<p>When is it worth moving? When a second person (or a customer) can create resources while you are not sitting next to them; when a customer demands compliance evidence; when the bill must be split by team. Before that, a script like <code>deploy-nha.sh</code> with input checks is enough, and real incidents teach better than rules.</p>

<h3>How it works at a company</h3>
<ul>
<li>An intern usually gets Reader or Contributor on one resource group of the customer's tenant. In week one you do <em>not</em> assign or edit policies; you read <strong>Compliance</strong> in the portal (or <code>az policy state list</code>) to see what your group violates, and read the <code>RequestDisallowedByPolicy</code> error when you are blocked to know which assignment blocked you and what to fix.</li>
<li>Policies are assigned at management group or subscription level by the platform team, usually written as code (Bicep/Terraform), through pull requests and pipelines — like other infrastructure.</li>
<li>Every resource carries owner, environment and cost-code tags; production has a <code>CanNotDelete</code> lock; exceptions go through exemptions with an expiry and a named approver.</li>
<li>Outsourcing customers often ask for a "compliance report": that is exactly the Azure Policy compliance list.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern). How does Azure Policy differ from Azure RBAC?</strong> Model answer: RBAC answers <em>who</em> may do what; Policy answers what the resource may look like (region, tags, name, size), whoever creates it. Follow-up: "Can an Owner get past a Policy?" — Policy ignores roles when a resource is created, so an Owner is still blocked. An Owner below the assignment's scope cannot remove a rule from above; an Owner at that exact scope can delete/edit the assignment or create an exemption (because of <code>Microsoft.Authorization/*</code>), and every change leaves a trace in the Activity log. A Contributor lacks <code>Microsoft.Authorization/*/write</code>, so someone with separate permissions is needed. Common mistake: saying Policy "grants permissions" or confusing it with AWS IAM policy.</p>
<p><strong>2 (fresher). How do you allow resources in only a few regions?</strong> Model answer: assign an "Allowed locations" policy (<code>deny</code> when <code>location</code> is not in the parameter) at the subscription or management group; mind <code>mode</code> (<code>Indexed</code>) and global resources: they have <code>location</code> set to <code>global</code>, so the built-in excludes <code>global</code>, otherwise DNS zones or Front Door would be blocked wrongly. Follow-up: "What is the error called when it blocks?" — <code>RequestDisallowedByPolicy</code>, with the assignment name. "What about resources already in the wrong region?" — not deleted, only marked non-compliant; you move or recreate them. Mistake: believing the assignment is instant (it takes ~5 minutes) and old things vanish.</p>
<p><strong>3 (1–2 years). How do you introduce a policy to a live subscription safely?</strong> Model answer: start with <code>audit</code> or <code>DoNotEnforce</code>, read the report, fix or grant time-boxed exemptions, only then <code>deny</code>; for tags use <code>modify</code> + a remediation task. Follow-up: "Why does modify need a managed identity?" — because it changes resources, the identity needs a role that can write, and the assigner needs User Access Administrator. Mistake: turning on <code>deny</code> straight away and blocking the deploy pipeline.</p>
<p><strong>4 (3+ years). Compare multi-account governance in AWS and Azure.</strong> Model answer: AWS Organizations + SCPs lower the permission ceiling of principals and Config evaluates configuration; Azure has management groups with inherited RBAC and Policy, and Policy both evaluates and blocks by resource properties. Follow-up: "Do SCPs apply to the management account?" — no (per AWS documentation), whereas a Policy assigned at a management group only evaluates resources at subscription or resource group level. "How do you limit regions on AWS?" — also an SCP, denying on the <code>aws:RequestedRegion</code> condition; the difference is that an SCP has no audit/modify/remediation and does not re-evaluate old resources. Mistake: calling the two "the same".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>No login needed: run <code>az policy assignment create --help</code> and <code>az policy exemption create --help</code> on your machine and find three things: the allowed values of <code>--enforcement-mode</code>, of <code>--exemption-category</code>, and the name of the parameter that sets an expiry.</li>
<li>Create a working folder, copy in the lesson's <code>lab-rule.json</code> and <code>lab-params.json</code>, and check the syntax: <code>node -e "JSON.parse(require('fs').readFileSync('lab-rule.json','utf8')); console.log('ok')"</code>. Then write your own <code>deny-type.json</code> (same if/then shape, blocking one <code>type</code> of your choice) and check it the same way.</li>
<li>Predict on paper, then compare with the answer under "Done when": in Run 2, if you change the <code>effect</code> of <code>tag-dev</code> from <code>Deny</code> to <code>Audit</code>, what happens to request #3? If the exemption of group <code>rg-labflow-demo-eu</code> had expired on <code>2026-12-01</code>, what happens to request #9?</li>
<li>(Optional, needs an account) do the Lab above up to the refusal, then clean up.</li>
</ol><p><strong>Done when:</strong> in step 1 you read <code>Default, DoNotEnforce, Enroll</code>, <code>Mitigated, Waiver</code> and <code>--expires-on</code> (per Azure CLI 2.93.0 on the authoring machine; yours may differ); step 2 prints <code>ok</code> for all three files; in step 3 you guessed the two results the lesson's simulation prints after those two edits: <code>#3 … ĐƯỢC TẠO | tag-dev: audit — vẫn tạo, ghi không tuân thủ</code> (created, only recorded as non-compliant) and <code>#9 … BỊ CHẶN (deny) | loc-sub: deny</code> (blocked).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Governance</span><span class="v">A shared rulebook enforced by machines, not by a wiki.</span></div>
<div class="kv"><span class="k">Policy definition</span><span class="v">A JSON file: "if … then effect".</span></div>
<div class="kv"><span class="k">Policy assignment</span><span class="v">Placing a rule on a scope, with parameters, notScopes and enforcementMode.</span></div>
<div class="kv"><span class="k">Effect</span><span class="v">deny, audit, modify, deployIfNotExists… what the rule does when it matches.</span></div>
<div class="kv"><span class="k">Initiative (policy set)</span><span class="v">Many policies bundled so they are assigned once.</span></div>
<div class="kv"><span class="k">Exemption</span><span class="v">Exempts a scope from a rule, category Waiver or Mitigated, and should carry expiresOn.</span></div>
<div class="kv"><span class="k">Remediation task</span><span class="v">Applies modify/DINE to existing resources; needs a managed identity.</span></div>
<div class="kv"><span class="k">SCP (service control policy)</span><span class="v">AWS side: the permission ceiling for principals in member accounts.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>RBAC asks "who", Policy asks "what does the resource look like", a lock asks "may it be deleted/changed" — all three must pass, and Policy ignores roles when a resource is created, so an Owner is still blocked.</li>
<li>One policy = definition (if/then) + assignment (scope, parameters, exclusions, enforcementMode); assigned high it flows down, most restrictive wins.</li>
<li>Roll out gradually: audit or DoNotEnforce, fix or time-boxed exemption, then deny; Policy does not delete old resources, it only marks them.</li>
<li>modify and deployIfNotExists need the assignment's managed identity; a remediation task fixes old resources in bulk.</li>
<li>Tags do not inherit by themselves: use a require policy plus a modify policy to get real tags; Cost Management tag inheritance only adjusts cost reports.</li>
<li>A lock prevents accidental deletion on the control plane; it replaces neither backups nor Policy. For a single cuongthai.com, guardrails in code and scripts are usually enough.</li>
</ul>

<p>📌 Read on at the official sources:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Policy overview</span><span class="lc-sub">Concepts, limits, required roles, typical built-ins.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effect-basics" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Effect basics</span><span class="lc-sub">The list of effects and their evaluation order.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/accounts" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure: accounts and SCP vs Azure Policy</span><span class="lc-sub">Microsoft's official comparison section.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Tag resources</span><span class="lc-sub">Tag limits and the fact that tags are not inherited.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Quản trị</span>
<h2>Quy tắc của nhóm chỉ có tác dụng khi chính Azure thi hành nó: Policy chặn, lock giữ, tag ghi tên chủ</h2>
<p class="lead">Bài này trả lời: làm sao để cả một nhóm (hay cả một công ty) dùng chung một subscription mà không ai lỡ tạo máy ở region lạ, quên gắn nhãn, hay xoá nhầm môi trường chạy thật. Học xong bạn đọc và viết được một Azure Policy, biết gán nó ở đâu, bật dần từ "chỉ báo" sang "chặn", phân biệt Policy với RBAC với lock, và kể được chỗ nào giống, chỗ nào khác AWS Organizations SCP và AWS Config.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-1-5-quan-tri/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-1-5-quan-tri/</code> rồi gõ.</p></div>

<h3>Một tin nhắn trong tuần OJT (tình huống giả định)</h3>
<p>Bạn thực tập ở một dự án outsourcing. Trưởng nhóm nhắn: "Cuối tháng khách kiểm tra. Họ hỏi vì sao có một storage account ở region xa, và 12 tài nguyên không biết của ai. Wiki của nhóm có ghi 'chỉ dùng Southeast Asia, mọi thứ phải có tag costCenter', nhưng không ai đọc." Quy tắc nằm trong wiki thì chỉ là lời nhắc. Muốn nó có hiệu lực, phải để <em>chính Azure</em> từ chối hoặc báo cáo mỗi khi có người vi phạm. Đó là việc của <strong>governance</strong> (quản trị: bộ luật chung được máy thi hành).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-2-doc-policy">AWS 1.2 — policy IAM bằng JSON</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-4-tracing">AWS 10.4 — CloudTrail, Config</a>: policy IAM nói người nào được làm hành động nào; Config ghi lại cấu hình và đánh dấu vi phạm. Azure Policy gần với "Config có khả năng chặn" hơn là với policy IAM, như bảng dưới sẽ cho thấy.</p></div>
<p>Trong chính khoá này, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a> dạy công thức đặt tên, bộ tag và việc tag <em>không</em> tự chảy từ resource group xuống tài nguyên; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">bài 1.3</a> dạy resource lock (<code>CanNotDelete</code>, <code>ReadOnly</code>), kế thừa xuống tài nguyên con, và lock chỉ chặn mặt phẳng điều khiển. Bài này không giảng lại hai thứ đó; nó dạy cách <strong>ép</strong> chúng bằng Policy, và đặt cả ba cạnh RBAC để bạn biết cái nào trả lời câu hỏi nào. Phần SCP của AWS Organizations sẽ học kỹ ở bài <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-2-2-organizations-scp">cloudarch 2.2</a> (khoá đang soạn); ở đây chỉ dùng đúng ý cần để đối chiếu.</p>

<h3>So với AWS: cặp nào gần nhau, cặp nào chỉ giống tên</h3>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS</th><th>Azure</th><th>Chỗ khác cần nhớ</th></tr></thead>
<tbody>
<tr><td>Gom tài khoản/subscription thành cây</td><td>AWS Organizations</td><td>Management group</td><td>Đã học ở bài 1.2.</td></tr>
<tr><td>Chặn hành động của người</td><td>SCP (service control policy)</td><td>Azure RBAC + Azure Policy</td><td>SCP chỉ <em>hạ trần quyền</em> của IAM user/role, không bao giờ cấp quyền, và không áp cho management account. Giới hạn region trên AWS cũng làm bằng SCP: deny khi điều kiện <code>aws:RequestedRegion</code> nằm ngoài danh sách (thường phải loại dịch vụ toàn cầu ra bằng <code>NotAction</code>, giống chuyện <code>global</code> ở Azure bên dưới). Khác biệt thật nằm ở công cụ: SCP chỉ có allow/deny trên action và condition key của <em>yêu cầu</em>, không có audit, modify hay remediation, và không đánh giá lại tài nguyên đã có. Azure Policy đọc <em>thuộc tính của tài nguyên</em> qua alias, có đủ các effect đó và có báo cáo tuân thủ.</td></tr>
<tr><td>Ghi nhận và đánh giá cấu hình</td><td>AWS Config (rules)</td><td>Azure Policy (compliance) + Change Analysis</td><td>Microsoft ghép AWS Config với "Azure Policy and Change Analysis". Một Policy vừa <em>đánh giá</em> vừa có thể <em>chặn</em> ngay lúc tạo; Config thiên về ghi nhận rồi đánh dấu vi phạm.</td></tr>
<tr><td>Dựng nền nhiều account</td><td>Control Tower</td><td>Azure Landing Zones (accelerator)</td><td>Control Tower ≈ Azure Landing Zones. Azure Lighthouse là cơ chế khác (nhà cung cấp dịch vụ được uỷ quyền quản lý tài nguyên <em>chéo tenant</em> của khách, không dựng nền nhiều account); chỉ nhắc để khỏi nhầm. Landing zone sẽ gặp ở khoá kiến trúc.</td></tr>
<tr><td>Nhóm tài nguyên + tag</td><td>Resource Groups, Tag Editor</td><td>Resource group + tag</td><td>Resource group của Azure là đơn vị vòng đời thật, không chỉ là bộ lọc.</td></tr>
<tr><td>Chống xoá nhầm</td><td>Termination protection (theo từng loại tài nguyên)</td><td>Resource lock</td><td>Lock của Azure gắn được lên subscription, nhóm hoặc tài nguyên bất kỳ.</td></tr>
</tbody>
</table>
<p>Ba dòng đầu theo bảng <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/">đối chiếu chính thức của Microsoft</a> (đọc 09/12/2026) và mục "Service control policies vs. Azure Policy" của <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/accounts">trang accounts</a>. Trang đó viết: SCP "centrally cap the maximum permissions", không cấp quyền, không áp cho management account; còn ở Azure, ranh giới quyền được dựng bằng Azure RBAC và Azure Policy, ở phạm vi management group, subscription, resource group hay tài nguyên. Câu "SCP chặn hành động, Policy chặn hình dạng tài nguyên" là cách tóm của người soạn, không phải câu của Microsoft, và chỉ đúng một nửa: cả hai đều chặn được việc tạo tài nguyên ở region lạ; khác biệt nằm ở công cụ (xem dòng "Chặn hành động của người"). Dòng termination protection là kiến thức người soạn, không đọc lại trang AWS.</p>

<h3>Ba người gác cổng, ba câu hỏi khác nhau</h3>
<p>Liên tưởng: toà nhà công ty. Thẻ từ (<strong>RBAC</strong>) trả lời "<em>ai</em> được vào phòng nào". Nội quy toà nhà (<strong>Policy</strong>) trả lời "phòng này được chứa <em>thứ gì</em>, bày <em>thế nào</em>" — cấm kê giường, bắt dán số phòng — dù người bước vào là nhân viên thường hay giám đốc. Tấm niêm phong (<strong>lock</strong>) trả lời "cái này có được tháo hay dọn đi không". Một yêu cầu muốn thành công phải qua cả ba.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Yêu cầu</span><span class="lz-t">Tạo hoặc xoá tài nguyên</span><span class="lz-d">Từ portal, az CLI, pipeline — đều đi qua ARM (bài 1.3).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">RBAC: bạn có quyền?</span><span class="lz-d">Reader không ghi được; Contributor ghi được.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Policy: tài nguyên đúng luật?</span><span class="lz-d">Region, tag, tên, cỡ máy. Owner cũng không được miễn.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Lock: có đang niêm phong?</span><span class="lz-d">Lock đè lên quyền của người dùng, theo trang lock-resources.</span></div>
  <div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Chạy hoặc bị từ chối</span><span class="lz-d">Chỉ cần một người gác nói "không".</span></div>
</div>
<p>Thứ tự hỏi trong sơ đồ là để dễ nhớ, không phải thứ tự nội bộ của Azure (tài liệu không nêu). Điều chắc chắn là cả ba đều áp dụng. <strong>Chạy thử 1</strong> ngay dưới đây cho bạn thấy: Owner bị Policy chặn, và Owner cũng bị lock chặn.</p>
<pre><code class="language-javascript">import { evaluate, under } from './lib.mjs';
console.log('MÔ PHỎNG (không phải ARM thật) — quy tắc theo learn.microsoft.com: RBAC overview, Azure Policy overview, lock-resources');
console.log('Ba câu hỏi độc lập: RBAC (ai?), Policy (tài nguyên trông thế nào?), Lock (có được sửa/xoá?)');
const ROLE = { Reader: ['read'], Contributor: ['read', 'write', 'delete'], Owner: ['read', 'write', 'delete'] };
const LOCKS = [{ scope: '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod', level: 'CanNotDelete' }];
const DEV = '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev';
const PROD = '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod';
const cases = [
  { who: 'Reader', op: 'write', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a1', location: 'southeastasia', tags: { costCenter: 'x' } } },
  { who: 'Contributor', op: 'write', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a2', location: 'eastus', tags: { costCenter: 'x' } } },
  { who: 'Owner', op: 'write', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a3', location: 'eastus', tags: { costCenter: 'x' } } },
  { who: 'Owner', op: 'delete', scope: PROD, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a4', location: 'southeastasia', tags: {} } },
  { who: 'Contributor', op: 'delete', scope: DEV, res: { type: 'Microsoft.Storage/storageAccounts', name: 'a5', location: 'southeastasia', tags: {} } },
];
for (const c of cases) {
  const gates = [];
  if (!ROLE[c.who].includes(c.op)) gates.push('RBAC');
  if (c.op === 'write') {
    const hits = evaluate({ ...c.res, scope: c.scope }).filter((h) =&gt; h.effect === 'deny' &amp;&amp; h.enforce &amp;&amp; !h.exempt);
    if (hits.length) gates.push('Policy');
  }
  if (c.op === 'delete' &amp;&amp; LOCKS.some((l) =&gt; under(c.scope, l.scope))) gates.push('Lock');
  console.log(&#96;&#36;{c.who.padEnd(11)} &#36;{c.op.padEnd(6)} &#36;{c.res.name} (&#36;{c.scope.split('/').pop()}, &#36;{c.res.location}) -&gt; &#36;{gates.length ? 'CHẶN bởi ' + gates.join('+') : 'được'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải ARM thật) — quy tắc theo learn.microsoft.com: RBAC overview, Azure Policy overview, lock-resources
Ba câu hỏi độc lập: RBAC (ai?), Policy (tài nguyên trông thế nào?), Lock (có được sửa/xoá?)
Reader      write  a1 (rg-labflow-dev, southeastasia) -&gt; CHẶN bởi RBAC
Contributor write  a2 (rg-labflow-dev, eastus) -&gt; CHẶN bởi Policy
Owner       write  a3 (rg-labflow-dev, eastus) -&gt; CHẶN bởi Policy
Owner       delete a4 (rg-labflow-prod, southeastasia) -&gt; CHẶN bởi Lock
Contributor delete a5 (rg-labflow-dev, southeastasia) -&gt; được</div>
<p>Đây là <strong>mô phỏng</strong> đọc đúng các tệp policy và <code>assignments.json</code> của bài (bạn sẽ thấy chúng ngay sau đây). Nó giữ ba điều: Policy áp bất kể vai trò; lock đè quyền; Reader không ghi. Nó bỏ qua mọi chi tiết khác của ARM.</p>

<h3>Azure Policy: một luật, một nơi áp, một cách phản ứng</h3>
<p>Một policy gồm hai phần bạn cần phân biệt. <strong>Policy definition</strong> (định nghĩa luật) là tệp JSON nói "<em>nếu</em> tài nguyên trông thế này <em>thì</em> làm gì". <strong>Policy assignment</strong> (gán luật) là việc đặt luật đó lên một phạm vi (scope) cụ thể, kèm giá trị cho tham số. Giống như bản nội quy (definition) và việc dán nó lên cửa khối phòng ban nào (assignment).</p>
<p>Đây là policy "chỉ cho phép vài region", viết đúng dạng ví dụ <em>Allowed locations</em> trên trang <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/definition-structure-basics">definition structure</a> (tôi đổi tên hiển thị và viết điều kiện theo kiểu <code>notIn</code>; built-in thật còn thêm vài điều kiện loại trừ, trong đó có <code>global</code>, giải thích ngay dưới):</p>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - allowed locations",
    "mode": "Indexed",
    "metadata": { "category": "Locations" },
    "parameters": {
      "allowedLocations": {
        "type": "array",
        "metadata": { "displayName": "Allowed locations", "strongType": "location" },
        "defaultValue": ["southeastasia"]
      }
    },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "location", "notEquals": "global" },
          { "field": "location", "notIn": "[parameters('allowedLocations')]" }
        ]
      },
      "then": { "effect": "deny" }
    }
  }
}</code></pre>
<ul>
<li><code>mode</code>: <code>Indexed</code> chỉ đánh giá loại tài nguyên có hỗ trợ tag và location; <code>All</code> đánh giá cả resource group và subscription. Trang tài liệu khuyên dùng <code>All</code> trong đa số trường hợp, và dùng <code>Indexed</code> khi policy ép tag hoặc location.</li>
<li><code>parameters</code>: chỗ trống để mỗi lần gán điền giá trị khác nhau (dev một danh sách, prod một danh sách). Mỗi definition có tối đa 20 tham số.</li>
<li><code>policyRule.if</code>: điều kiện. Ghép bằng <code>allOf</code> (và), <code>anyOf</code> (hoặc), <code>not</code> (phủ định). <code>field</code> là thuộc tính của tài nguyên: <code>location</code>, <code>type</code>, <code>name</code>, hay <code>tags['costCenter']</code>.</li>
<li><code>policyRule.then.effect</code>: phản ứng khi điều kiện đúng. Mỗi definition chỉ có <em>một</em> effect.</li>
</ul>
<p><strong>Vì sao có <code>notEquals "global"</code>?</strong> Một số tài nguyên không thuộc region nào (DNS zone, Front Door, Traffic Manager…) và có <code>location</code> là <code>global</code>. Luật trần <code>not in [southeastasia]</code> sẽ chặn luôn chúng dù không ai chọn sai region. Built-in <em>Allowed locations</em> cũng loại <code>global</code> ra vì lý do đó. Yêu cầu #11 ở Chạy thử 2 cho bạn thấy.</p>
<p><strong>Policy đọc gì: alias.</strong> <code>field</code> gọi thẳng được vài trường có sẵn (<code>name</code>, <code>type</code>, <code>kind</code>, <code>location</code>, <code>tags</code>). Với mọi thuộc tính khác bạn dùng <strong>alias</strong>: một tên ngắn do nhà cung cấp tài nguyên đăng ký, trỏ tới một thuộc tính trong JSON của tài nguyên. Ví dụ <code>Microsoft.Storage/storageAccounts/supportsHttpsTrafficOnly</code> trỏ tới cờ "chỉ cho HTTPS" của storage account. Muốn viết luật cho thuộc tính nào, tra alias của loại tài nguyên đó:</p>
<pre><code class="language-bash">az provider show --namespace Microsoft.Storage --expand "resourceTypes/aliases" &#92;
  --query "resourceTypes[?resourceType=='storageAccounts'].aliases[].name" --output tsv</code></pre>
<p>Policy đánh giá yêu cầu và cấu hình ở <strong>mặt phẳng điều khiển</strong> (control plane, đi qua ARM). Đó cũng là ranh giới của lock (bài 1.3 và phần lock bên dưới): cả hai không đọc dữ liệu nằm trong storage account hay lệnh gõ trong máy ảo. Ngoại lệ có thật nhưng hẹp: một số <em>Resource Provider mode</em> (ví dụ <code>Microsoft.Kubernetes.Data</code>, <code>Microsoft.KeyVault.Data</code>) cho Policy chạm tới vài thao tác ở mặt phẳng dữ liệu của chính dịch vụ đó. Bài này không đi vào chúng.</p>
<h3>Effect: phản ứng của luật, nhớ ba cái trước</h3>
<p>Trang <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effect-basics">effect basics</a> (cập nhật 04/12/2026) liệt kê nhiều effect. Người mới cần chắc ba cái, rồi biết các cái còn lại để đọc được policy của người khác.</p>
<div class="kv-grid">
<div class="kv"><span class="k">audit (ghi nhận)</span><span class="v">Vẫn cho tạo, nhưng đánh dấu "không tuân thủ" trong báo cáo. Dùng để làm quen.</span></div>
<div class="kv"><span class="k">deny (từ chối)</span><span class="v">Chặn yêu cầu tạo/sửa ngay lúc gửi. Đây là phanh.</span></div>
<div class="kv"><span class="k">modify (tự sửa)</span><span class="v">Thêm/sửa tag hoặc thuộc tính của tài nguyên đang tạo. Cần managed identity.</span></div>
<div class="kv"><span class="k">append (thêm trường)</span><span class="v">Thêm trường vào yêu cầu đang gửi. Chỉ có ở mode Resource Manager, như modify.</span></div>
<div class="kv"><span class="k">auditIfNotExists / deployIfNotExists</span><span class="v">Sau khi tạo xong, kiểm xem có tài nguyên đi kèm (ví dụ cấu hình giám sát) không; thiếu thì báo hoặc tự triển khai bổ sung. DINE cần managed identity.</span></div>
<div class="kv"><span class="k">denyAction</span><span class="v">Chặn một hành động cụ thể; được đánh giá cuối cùng trong thứ tự.</span></div>
<div class="kv"><span class="k">disabled</span><span class="v">Tắt luật mà không phải xoá nó.</span></div>
<div class="kv"><span class="k">manual</span><span class="v">Chờ người xác nhận thủ công.</span></div>
</div>
<p>Thứ tự đánh giá theo tài liệu: <code>disabled</code> kiểm đầu tiên, rồi <code>append</code> và <code>modify</code>, rồi <code>deny</code>, rồi <code>audit</code>, rồi <code>manual</code>, rồi <code>auditIfNotExists</code>, và <code>denyAction</code> cuối cùng. <code>auditIfNotExists</code> và <code>deployIfNotExists</code> còn chạy lại sau khi nhà cung cấp tài nguyên báo thành công. Khi nhiều policy cùng áp, kết quả là "<em>cumulative most restrictive</em>" (cộng dồn, chặt nhất thắng).</p>
<div class="callout warn"><p>Câu trên đã nói gần hết bẫy kế thừa: nếu <em>bất kỳ</em> assignment nào ở bất kỳ tầng nào deny, yêu cầu bị chặn. Gán một policy "mềm" ở tầng dưới <strong>không</strong> gỡ được deny ở tầng trên. Chạy thử 2 sẽ cho bạn thấy đúng điều này ở yêu cầu số 8.</p></div>

<h3>Gán ở đâu, loại ai ra, và "chặn thử" mà chưa chặn thật</h3>
<p>Assignment có ba nút điều khiển đáng nhớ, theo trang <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/assignment-structure">assignment structure</a>:</p>
<ul>
<li><strong>scope</strong>: management group, subscription, resource group hoặc tài nguyên. Gán ở tầng cao thì chảy xuống mọi tầng dưới (đúng như quyền RBAC ở bài 1.2). Lưu ý: tài liệu ghi dù gán ở management group, chỉ tài nguyên ở mức subscription hoặc resource group được đánh giá.</li>
<li><strong>notScopes</strong> (phạm vi loại trừ): loại một nhánh con khỏi luật. Tối đa 400 mục mỗi assignment.</li>
<li><strong>enforcementMode</strong>: <code>Default</code> (thi hành effect) hoặc <code>DoNotEnforce</code> (không thi hành lúc tạo/sửa, chỉ đánh giá và báo); còn có giá trị <code>Enroll</code>.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Management group "outsourcing-khach-A" (minh hoạ)</span><span class="lz-v">Nơi công ty thường đặt luật chung của khách. Đây là ví dụ minh hoạ: trong demo bên dưới không có assignment nào gán ở đây, mọi assignment gán từ subscription trở xuống.</span></div>
  <div class="lz-layer"><span class="lz-k">Subscription "sub-labflow"</span><span class="lz-v">Trong demo: <code>loc-sub</code> (chỉ region được phép) và <code>rg-names</code> (tên resource group bắt đầu bằng rg-). Không gỡ được luật tầng trên, chỉ thêm chặt hơn.</span></div>
  <div class="lz-layer"><span class="lz-k">Resource group "rg-labflow-dev"</span><span class="lz-v">Trong demo: <code>tag-dev</code>, luật riêng cho dev, bắt buộc tag costCenter.</span></div>
  <div class="lz-layer"><span class="lz-k">Tài nguyên</span><span class="lz-v">Chịu mọi luật từ ba tầng trên; muốn thoát phải có exemption có hạn.</span></div>
</div>
<p><strong>Chạy thử 2 — luật, assignment, rồi mười một yêu cầu (mô phỏng).</strong> Bốn tệp policy: <code>allowed-locations.json</code> (ở trên), <code>inherit-tag.json</code> (ở dưới), và hai tệp ngắn này. Một ép tag (tham số <code>effect</code> để bật dần từ <code>Audit</code> sang <code>Deny</code>), một ép tên resource group:</p>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - require a costCenter tag",
    "mode": "Indexed",
    "metadata": { "category": "Tags" },
    "parameters": {
      "effect": {
        "type": "String",
        "allowedValues": ["Audit", "Deny", "Disabled"],
        "defaultValue": "Audit"
      }
    },
    "policyRule": {
      "if": { "field": "tags['costCenter']", "exists": "false" },
      "then": { "effect": "[parameters('effect')]" }
    }
  }
}</code></pre>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - resource group names start with rg-",
    "mode": "All",
    "metadata": { "category": "Naming" },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "type", "equals": "Microsoft.Resources/subscriptions/resourceGroups" },
          { "field": "name", "notLike": "rg-*" }
        ]
      },
      "then": { "effect": "deny" }
    }
  }
}</code></pre>
<p>Đây là phần gán:</p>
<pre><code class="language-json">{
  "today": "2026-12-09",
  "assignments": [
    { "name": "loc-sub", "policy": "allowed-locations", "scope": "/subscriptions/sub-labflow",
      "notScopes": ["/subscriptions/sub-labflow/resourceGroups/rg-labflow-lab-dr"],
      "enforcementMode": "Default", "parameters": { "allowedLocations": ["southeastasia", "eastasia"] } },
    { "name": "loc-trial", "policy": "allowed-locations", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-trial",
      "enforcementMode": "DoNotEnforce", "parameters": { "allowedLocations": ["southeastasia"] } },
    { "name": "tag-dev", "policy": "require-tag", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev",
      "enforcementMode": "Default", "parameters": { "effect": "Deny" } },
    { "name": "tag-inherit-sandbox", "policy": "inherit-tag", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-sandbox",
      "enforcementMode": "Default" },
    { "name": "rg-names", "policy": "rg-naming", "scope": "/subscriptions/sub-labflow", "enforcementMode": "Default" }
  ],
  "exemptions": [
    { "assignment": "loc-sub", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-demo-eu",
      "category": "Waiver", "expiresOn": "2026-12-31T23:59:00.0000000Z" },
    { "assignment": "loc-sub", "scope": "/subscriptions/sub-labflow/resourceGroups/rg-labflow-old-eu",
      "category": "Waiver", "expiresOn": "2026-11-30T23:59:00.0000000Z" }
  ],
  "resourceGroups": {
    "/subscriptions/sub-labflow/resourceGroups/rg-labflow-sandbox": { "costCenter": "swp391-nhom4" }
  }
}</code></pre>
<p>Và đây là kết quả khi mô phỏng áp chúng vào mười một yêu cầu tạo tài nguyên trong <code>requests.json</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure Policy thật) — quy tắc theo learn.microsoft.com/azure/governance/policy (effect-basics, assignment-structure, exemption-structure)
Bỏ qua: alias thật, mode tài nguyên khác, độ trễ thật (assignment ~5 phút mới có hiệu lực, trạng thái tài nguyên ~15 phút), quyền của người gọi
# 1 storage ở southeastasia, có tag
    -&gt; ĐƯỢC TẠO | không policy nào khớp
# 2 storage ở eastus
    -&gt; BỊ CHẶN (deny) | loc-sub: deny
# 3 storage ở southeastasia, thiếu tag
    -&gt; BỊ CHẶN (deny) | tag-dev: deny
# 4 VM ở sandbox, thiếu tag
    -&gt; ĐƯỢC TẠO | tag-inherit-sandbox: modify thêm tag costCenter=swp391-nhom4
# 5 resource group tên 'thunghiem'
    -&gt; BỊ CHẶN (deny) | rg-names: deny
# 6 resource group tên 'rg-labflow-prod'
    -&gt; ĐƯỢC TẠO | không policy nào khớp
# 7 storage ở eastus trong nhóm bị loại (notScopes)
    -&gt; ĐƯỢC TẠO | không policy nào khớp
# 8 storage ở eastus, nhóm trial có assignment DoNotEnforce (subscription vẫn có loc-sub)
    -&gt; BỊ CHẶN (deny) | loc-sub: deny ; loc-trial: sẽ deny nhưng DoNotEnforce — chỉ ghi nhận
# 9 storage ở westeurope, nhóm có exemption còn hạn
    -&gt; ĐƯỢC TẠO | loc-sub: deny nhưng EXEMPT (còn hạn)
#10 storage ở westeurope, exemption đã hết hạn
    -&gt; BỊ CHẶN (deny) | loc-sub: deny
#11 DNS zone có location global (tài nguyên toàn cầu)
    -&gt; ĐƯỢC TẠO | không policy nào khớp</div>
<p>Đọc từng dòng, mỗi dòng dạy một điều:</p>
<ul>
<li><strong>#2, #3</strong>: deny chặn đúng một thuộc tính (region, hoặc thiếu tag).</li>
<li><strong>#4</strong>: <code>modify</code> không chặn mà <em>tự thêm</em> tag lấy từ resource group. Policy này (mô phỏng dạng "Inherit a tag from the resource group") là cách đưa tag từ nhóm xuống tài nguyên, vì ARM không tự làm.</li>
<li><strong>#5, #6</strong>: luật đặt tên cho resource group dùng <code>mode: All</code>, vì <code>Indexed</code> không đánh giá resource group.</li>
<li><strong>#7</strong>: nằm trong <code>notScopes</code> nên không bị đánh giá.</li>
<li><strong>#8</strong>: nhóm trial có assignment <code>DoNotEnforce</code> (chỉ ghi nhận) nhưng subscription vẫn có <code>loc-sub</code> ở chế độ chặn, nên vẫn bị chặn: chặt nhất thắng.</li>
<li><strong>#9, #10</strong>: exemption còn hạn thì được tạo; hết hạn (<code>expiresOn</code> đã qua) thì bị chặn lại. Tài liệu ghi thêm: exemption <em>không tự bị xoá</em> khi hết hạn, nó chỉ hết tác dụng; nên dọn tay để không rối.</li>
<li><strong>#11</strong>: DNS zone có <code>location</code> là <code>global</code> được tạo. Thiếu điều kiện <code>notEquals "global"</code> thì yêu cầu này bị chặn, dù không ai chọn sai region.</li>
</ul>
<p>Đây là mô phỏng theo <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effect-basics">effect-basics</a>, <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/assignment-structure">assignment-structure</a> và <a href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/exemption-structure">exemption-structure</a>. Nó chỉ hiểu vài toán tử (<code>equals</code>, <code>in</code>, <code>like</code>, <code>exists</code>…), không có alias thật, không có độ trễ, không kiểm quyền người gọi. Chương trình in dòng đầu để nhắc điều này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gán policy rồi tưởng nó chạy ngay.</strong> Theo trang <a href="https://learn.microsoft.com/en-us/azure/governance/policy/how-to/get-compliance-data">get compliance data</a>, có hai độ trễ <em>khác nhau</em>, đừng lẫn: (1) assignment mới mất khoảng <strong>5 phút</strong> mới áp vào phạm vi, nên trong lúc đó lệnh tạo vẫn có thể thành công; (2) trạng thái tuân thủ của một tài nguyên vừa tạo/sửa hiện ra sau khoảng <strong>15 phút</strong> (chỉ là báo cáo, không liên quan việc deny có chặn hay không), cộng một lượt quét lại toàn bộ mỗi 24 giờ. Gán xong gõ lệnh thử ngay thấy "vẫn tạo được" thì chưa phải policy hỏng. Chờ rồi thử lại; muốn ép đánh giá, dùng <code>az policy state trigger-scan --resource-group &lt;nhóm&gt;</code> (việc chạy nền, không có thời gian cam kết). Khi bị chặn thật, lỗi mang mã <code>RequestDisallowedByPolicy</code> kèm tên assignment và definition: đây là chuỗi bạn sẽ gặp trong log CI và nghe phỏng vấn viên hỏi.</p></div>
<p>Xem tuân thủ không cần portal: liệt kê tài nguyên không tuân thủ bằng CLI (cần đăng nhập; bài không chạy thật được lệnh này).</p>
<pre><code class="language-bash">az policy state list --resource-group rg-labflow-dev &#92;
  --filter "complianceState eq 'NonCompliant'" &#92;
  --query "[].{resource:resourceId,assignment:policyAssignmentName}" --output table</code></pre>

<h3>Policy không xoá cái đã có: bật dần từ báo sang chặn</h3>
<p>Liên tưởng: nhà trọ ra nội quy mới "cấm nuôi chó". Bảo vệ chặn chó mới vào cổng; chó đã ở sẵn không bị ném ra, chỉ được ghi vào sổ "chưa tuân thủ". Azure Policy cũng thế: effect áp lúc tạo/sửa, còn tài nguyên có sẵn được đánh giá lại (khi có assignment mới, khi sửa assignment, và chu kỳ 24 giờ một lần) rồi gắn nhãn tuân thủ/không tuân thủ. Tài liệu khuyên bắt đầu bằng <code>audit</code> hoặc <code>auditIfNotExists</code> thay vì effect thi hành.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tuần 1</span><span class="lz-t">Gán với audit</span><span class="lz-d">Không ai bị chặn. Xem báo cáo không tuân thủ.</span></div>
  <div class="lz-step"><span class="lz-k">Tuần 2</span><span class="lz-t">Sửa hoặc xin exemption</span><span class="lz-d">Gắn tag, dời region; ca đặc biệt xin exemption có hạn.</span></div>
  <div class="lz-step"><span class="lz-k">Tuần 3</span><span class="lz-t">Đổi sang deny</span><span class="lz-d">Từ giờ vi phạm mới bị chặn ngay lúc gửi.</span></div>
  <div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Remediation</span><span class="lz-d">Với modify/DINE: tạo remediation task để sửa hàng loạt tài nguyên cũ.</span></div>
</div>
<p><strong>Chạy thử 3 — năm tài nguyên có sẵn (dữ liệu giả).</strong></p>
<div class="out">MÔ PHỎNG (không phải Azure Policy thật) — quy tắc theo learn.microsoft.com/azure/governance/policy/how-to/get-compliance-data
Dữ liệu GIẢ: 5 tài nguyên có sẵn trong rg-labflow-dev trước khi gán policy

== Tuần 1: require-tag ở chế độ Audit
stlabflowdev001  tuân thủ
app-labflow-dev  KHÔNG tuân thủ  &lt;- tag-dev(audit)
vm-cu-001        KHÔNG tuân thủ  &lt;- tag-dev(audit)
pip-cu-001       KHÔNG tuân thủ  &lt;- loc-sub(deny), tag-dev(audit)
kv-labflow-dev   tuân thủ
tài nguyên còn nguyên, không cái nào bị xoá; không tuân thủ: 3/5

== Tuần 3: đổi sang Deny — tài nguyên CŨ vẫn nằm đó, chỉ bị đánh dấu
stlabflowdev001  tuân thủ
app-labflow-dev  KHÔNG tuân thủ  &lt;- tag-dev(deny)
vm-cu-001        KHÔNG tuân thủ  &lt;- tag-dev(deny)
pip-cu-001       KHÔNG tuân thủ  &lt;- loc-sub(deny), tag-dev(deny)
kv-labflow-dev   tuân thủ
tài nguyên còn nguyên, không cái nào bị xoá; không tuân thủ: 3/5

== Sau khi sửa tag + dời pip-cu-001 về southeastasia (làm tay)
không tuân thủ: 0/5</div>
<p>Hai điều đáng thấy. Một: đổi audit thành deny không làm tài nguyên cũ biến mất, vẫn "3/5 không tuân thủ" — muốn sạch phải sửa. Hai: <code>pip-cu-001</code> vi phạm cả luật region (do <code>loc-sub</code>) dù luật đó không phải audit; một luật deny vẫn đánh dấu tài nguyên cũ đang vi phạm. Với effect <code>modify</code> hoặc <code>deployIfNotExists</code>, việc sửa tài nguyên cũ làm bằng <strong>remediation task</strong>: <code>az policy remediation create --name … --policy-assignment …</code>, và assignment phải có managed identity đủ quyền (xem dưới).</p>
<p>Giới hạn nên biết khi mở rộng (theo trang overview, 08/07/2026): mỗi phạm vi (management group hoặc subscription) có tối đa 500 policy definition và 200 initiative; mỗi phạm vi tối đa 200 assignment và 1000 exemption. Với số đó, hầu hết đồ án và dự án nhỏ không bao giờ chạm trần.</p>

<h3>Initiative: một bó luật, một lần gán</h3>
<p>Gán từng policy một thì mệt. <strong>Initiative</strong> (còn gọi policy set — bộ policy) gom nhiều policy vào một đơn vị gán duy nhất. Ví dụ bộ "chuẩn dự án" gồm: region được phép, bắt tag costCenter, tên resource group, cấm một số loại tài nguyên đắt. Một initiative chứa tối đa 1000 policy theo trang overview. Tạo bằng <code>az policy set-definition create</code>. Với bài này bạn chỉ cần biết nó tồn tại và vì sao công ty lớn không gán lẻ.</p>

<h3>Managed identity của assignment: vì sao modify cần "thẻ nhân viên"</h3>
<p>Effect <code>deny</code> và <code>audit</code> chỉ <em>đọc</em> yêu cầu, không cần quyền gì thêm. Nhưng <code>modify</code> và <code>deployIfNotExists</code> <em>sửa hoặc tạo</em> tài nguyên, nên assignment phải mang một <strong>managed identity</strong> (danh tính do Azure giữ, giống thẻ ra vào gắn liền với chiếc máy, bài 2.3 sẽ học kỹ). Tài liệu ghi: assignment dùng hai effect đó phải có thuộc tính identity; mỗi assignment chỉ gắn một identity; identity cần role đủ quyền sửa (<code>roleDefinitionIds</code> trong definition khai role cần dùng); và người gán cần <em>User Access Administrator</em> để cấp quyền cho identity đó. Trên CLI, <code>--mi-system-assigned</code> (hoặc <code>--assign-identity</code>), <code>--identity-scope</code>, <code>--role</code>, cộng <code>--location</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ô 1</span><span class="lz-t">Người gán luật</span><span class="lz-d">Có User Access Administrator (hoặc Owner) trên scope; chạy <code>az policy assignment create</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Ô 2</span><span class="lz-t">Identity của assignment</span><span class="lz-d">Azure tạo một managed identity gắn vào assignment (nên lệnh cần <code>--location</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Ô 3</span><span class="lz-t">Role trên scope</span><span class="lz-d">Người gán cấp cho identity một role tại <code>--identity-scope</code>; khi modify chạy, tag được ghi bằng quyền của identity này.</span></div>
</div>
<p>Đọc sơ đồ theo chiều mũi tên: <em>người gán → cấp quyền cho → identity → có role trên → scope</em>. Người gán không "mượn quyền" của mình cho policy; policy có thẻ riêng, và thẻ đó chỉ mở những cửa role cho phép. Lệnh đầy đủ (giả sử đã tạo definition <code>labflow-inherit-costcenter</code> từ phần <code>policyRule</code> của tệp bên dưới bằng <code>az policy definition create</code>; chưa chạy trong bài vì cần tài khoản):</p>
<pre><code class="language-bash">RG_ID=$(az group show --name rg-labflow-sandbox --query id --output tsv)
az policy assignment create --name tag-inherit-sandbox &#92;
  --scope "$RG_ID" &#92;
  --policy labflow-inherit-costcenter &#92;
  --mi-system-assigned --location southeastasia &#92;
  --identity-scope "$RG_ID" --role "Tag Contributor"</code></pre>
<p>Đây là policy ép "thừa hưởng tag costCenter từ resource group", viết theo cấu trúc modify:</p>
<pre><code class="language-json">{
  "properties": {
    "displayName": "LabFlow - inherit costCenter from the resource group",
    "mode": "Indexed",
    "metadata": { "category": "Tags" },
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "tags['costCenter']", "exists": "false" },
          { "value": "[resourceGroup().tags['costCenter']]", "notEquals": "" }
        ]
      },
      "then": {
        "effect": "modify",
        "details": {
          "roleDefinitionIds": [
            "/providers/Microsoft.Authorization/roleDefinitions/4a9ae827-6dc8-4573-8ac7-8239d42aa03f"
          ],
          "operations": [
            {
              "operation": "addOrReplace",
              "field": "tags['costCenter']",
              "value": "[resourceGroup().tags['costCenter']]"
            }
          ]
        }
      }
    }
  }
}</code></pre>
<p>Role <code>4a9ae827-6dc8-4573-8ac7-8239d42aa03f</code> là <strong>Tag Contributor</strong> (kiến thức người soạn; tra lại bằng <code>az role definition list --name "Tag Contributor"</code> trước khi tin). Chọn role hẹp này thay cho Contributor vì policy chỉ ghi tag: nếu identity bị lạm dụng, nó chỉ sửa được tag, không tạo hay xoá được tài nguyên. Built-in "Inherit a tag from the resource group if missing" lại khai role rộng hơn là Contributor (<code>b24988ac-6180-42a0-ab88-20f7382dd24c</code>); trang effect modify của Microsoft chấp nhận cả Contributor lẫn Tag Contributor. Mở định nghĩa của nó, xem <code>roleDefinitionIds</code>, để tự đối chiếu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "inherit tag" của Cost Management là cùng một thứ với policy modify.</strong> Cost Management có bật "tag inheritance" (kế thừa tag): nó gắn tag của billing, subscription, resource group vào <em>bản ghi sử dụng</em> để báo cáo chi phí, không sửa chính tài nguyên (trang <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/enable-tag-inheritance">enable tag inheritance</a>: "applied to child resource usage records and not the resources themselves"). Số liệu mất 8–24 giờ để cập nhật; tag hiện trên hoá đơn nhưng <code>az resource list</code> vẫn thấy tài nguyên trần. Muốn tag nằm thật trên tài nguyên (để lọc, để policy khác dùng), cần policy modify.</p></div>

<h3>Tag cho chi phí: tag là công tơ phụ, Policy là người bắt buộc dán</h3>
<p>Ở bài 1.4 bạn đọc Cost analysis. Muốn nhóm theo "ai" hay "đồ án nào" thì tài nguyên phải có tag. Tag tối đa 50 cặp mỗi tài nguyên/nhóm/subscription; tên tag không phân biệt hoa thường khi thao tác, giá trị thì có (theo trang tag-resources, 08/12/2025); tag gắn được lên resource group và subscription nhưng không lên management group.</p>
<p><strong>Chạy thử 4 — một tag vắng, tiền mồ côi (dữ liệu giả).</strong></p>
<pre><code class="language-javascript">import { loadJson } from './lib.mjs';
const inv = loadJson('inventory.json');
const byTag = {};
for (const r of inv) {
  const k = r.tags.costCenter ?? '(không có costCenter)';
  byTag[k] = (byTag[k] ?? 0) + r.costDay;
}
console.log('Dữ liệu GIẢ: chi phí một ngày (đơn vị "đv") của 5 tài nguyên trong inventory.json');
for (const [k, v] of Object.entries(byTag)) console.log(&#96;&#36;{k.padEnd(24)} &#36;{String(v).padStart(3)} đv&#96;);
const total = Object.values(byTag).reduce((a, b) =&gt; a + b, 0);
console.log(&#96;tổng &#36;{total} đv; không gán được cho ai: &#36;{byTag['(không có costCenter)'] ?? 0} đv&#96;);</code></pre>
<div class="out">Dữ liệu GIẢ: chi phí một ngày (đơn vị "đv") của 5 tài nguyên trong inventory.json
swp391-nhom4               5 đv
(không có costCenter)     22 đv
tổng 27 đv; không gán được cho ai: 22 đv</div>
<p>Phần "không gán được cho ai" là tiền mà cuối tháng không ai nhận. Vì vậy hai policy thường đi cặp: <em>require a tag</em> (chặn tạo mới thiếu tag, như <code>require-tag.json</code>) và <em>inherit a tag</em> (dán tag từ nhóm, như <code>inherit-tag.json</code>). Chỉ khi cả hai chạy thì báo cáo mới đáng tin.</p>

<h3>Đặt tên ở quy mô lớn: công thức đã học, giờ có người kiểm</h3>
<p>Bài 1.2 đã cho công thức đặt tên. Cái thiếu là người ép. Ví dụ <code>rg-naming.json</code> ở trên chặn resource group không bắt đầu bằng <code>rg-</code> bằng <code>notLike</code>. Hai lưu ý: <code>like</code> dùng ký tự thay thế <code>*</code>; và vì resource group không có trong phạm vi của <code>Indexed</code>, policy này phải dùng <code>mode: All</code>. Với tài nguyên khác (storage, VM), bạn kiểm tên với <code>field: name</code> tương tự — nhưng nhớ mỗi loại có luật độ dài và ký tự riêng (bài 1.2).</p>

<h3>Lock ở quy mô lớn: khi nào dùng, khi nào không</h3>
<p>Nhắc ngắn: lock có hai mức (<code>CanNotDelete</code>, <code>ReadOnly</code>), kế thừa xuống tài nguyên con, "đè lên quyền của người dùng", và chỉ áp cho mặt phẳng điều khiển; lock trên storage account <em>không</em> bảo vệ dữ liệu bên trong (trang lock-resources). Ba quy tắc thực tế:</p>
<ol>
<li>Đặt <code>CanNotDelete</code> lên resource group của <strong>production</strong> và các tài nguyên khó dựng lại (Key Vault, CSDL). Không đặt lên dev — nó cản việc dọn.</li>
<li>Muốn dọn một nhóm có lock thì <em>gỡ lock trước</em>, rồi mới xoá. Đừng gỡ lock thói quen: lock nên làm bạn dừng lại một nhịp.</li>
<li>Lock không thay Policy. Lock chỉ nói "đừng xoá cái này"; nó không biết tài nguyên có đặt sai region hay thiếu tag.</li>
</ol>
<p>Vì lock nằm ở mặt phẳng điều khiển, nó không cản ai chạy <code>rm -rf</code> bên trong máy ảo. Ví dụ trong lịch sử: <strong>GitLab.com ngày 31/01/2017</strong>, khi xử lý sự cố nhân bản đã xoá nhầm dữ liệu trên máy CSDL chính; bản sao lưu dùng được là một bản snapshot do một kỹ sư tạo tay khoảng 6 giờ trước, và nhiều cơ chế sao lưu khác không chạy như tưởng (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/">postmortem chính thức</a>). Bài học dùng được ở đây: mỗi chốt chặn một tầng; sao lưu mới là lớp cuối, và nó chỉ có giá trị khi đã diễn tập phục hồi (bài 7.4).</p>

<h3>Chạy thử từng bước 5 — hỏi CLI cho đúng tên tham số</h3>
<p>Phần này <strong>chạy thật</strong> trên máy soạn (Azure CLI 2.93.0, không đăng nhập, chỉ <code>--help</code>). Nó trích đúng các tham số bài đã nhắc, để bạn tự đối chiếu trên máy mình:</p>
<div class="out">$ az policy assignment create --help
    --enforcement-mode -e                                    : The policy assignment enforcement
                                                               mode.  Allowed values: Default,
                                                               DoNotEnforce, Enroll.  Default:
                                                               Default.
    --not-scopes                                             : The policy assignment excluded
                                                               scopes.  Support shorthand-syntax,
                                                               json-file and yaml-file. Try "??" to
                                                               show more.
    --assign-identity --mi-system-assigned --system-assigned : Sets the system assigned managed
                                                               identity.
    --identity-scope                                         : Scope that the system assigned
                                                               identity can access.
    --role                                                   : Role name or id that will be assigned
                                                               to the managed identity.

$ az policy definition create --help
    --mode -m                                                      : The policy definition mode.
                                                                     Default: Indexed.
    --rule --rules                                                 : The policy rule.  Support
                                                                     shorthand-syntax(full value
                                                                     only), json-file and yaml-file.

$ az policy remediation create --help
    --policy-assignment -a [Required] : Name or resource ID of the policy assignment.

$ az policy exemption create --help
    --exemption-category -e              : The policy exemption category.  Allowed values:
                                           Mitigated, Waiver.
    --expires-on                         : The expiration date and time.

$ az policy state trigger-scan --help
    --resource-group -g    : Name of resource group. You can configure the default group using &#96;az
                             configure --defaults group=&lt;name&gt;&#96;.

$ az policy state list --help
    --filter                   : Filter expression using OData notation.
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az provider show --help
    --expand                  : The $expand query parameter. For example, to include property
                                aliases in response, use $expand=resourceTypes/aliases. Default
                                value is None.
</div>

<h3>Lab trên tài khoản của bạn (25 phút, tốn rất ít, có lệnh dọn)</h3>
<p>Điều kiện: đã làm <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (ngân sách, <code>az login</code>). Dùng hai tệp <code>lab-rule.json</code> và <code>lab-params.json</code> (tạo trong thư mục làm việc của bạn):</p>
<pre><code class="language-json">{
  "if": {
    "allOf": [
      { "field": "location", "notEquals": "global" },
      { "field": "location", "notIn": "[parameters('allowedLocations')]" }
    ]
  },
  "then": { "effect": "deny" }
}</code></pre>
<pre><code class="language-json">{
  "allowedLocations": {
    "type": "Array",
    "metadata": { "displayName": "Allowed locations", "strongType": "location" }
  }
}</code></pre>
<p>Rồi script lab. Đọc từng khối, đừng dán cả cục. Lệnh tạo storage ở region bị cấm <em>mong đợi bị từ chối</em>, nên không tốn tiền; resource group rỗng cũng không tốn. Nhưng nếu assignment chưa có hiệu lực thì storage <em>vẫn được tạo</em> và tốn tiền, nên script thử lại tối đa khoảng 5 phút, xoá ngay nếu lỡ tạo được, và cuối cùng liệt kê storage trong nhóm: danh sách phải rỗng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 1.5 — cần az login và ngân sách đã đặt ở bài 0.1
set -euo pipefail
RG=rg-labflow-gov
az group create --name "$RG" --location southeastasia &#92;
  --tags costCenter=swp391-nhom4 owner=ten-cua-ban env=lab
RG_ID=$(az group show --name "$RG" --query id --output tsv)

# 1. định nghĩa policy từ hai tệp JSON, rồi gán ở phạm vi resource group
az policy definition create --name labflow-allowed-locations &#92;
  --display-name "LabFlow lab - allowed locations" --mode Indexed &#92;
  --rules lab-rule.json --params lab-params.json
az policy assignment create --name lab-allowed-loc --scope "$RG_ID" &#92;
  --policy labflow-allowed-locations &#92;
  --params '{"allowedLocations":{"value":["southeastasia"]}}'

# 2. thử tạo storage ở region bị cấm, lặp tối đa ~5 phút cho tới khi assignment có hiệu lực.
#    Mong đợi: lỗi chứa RequestDisallowedByPolicy. Nếu lệnh THÀNH CÔNG nghĩa là chưa bị chặn:
#    xoá ngay (đỡ tốn tiền) rồi thử lại.
STG="stgov&#36;{RANDOM}&#36;{RANDOM}"
blocked=no
for i in $(seq 1 10); do
  if out=$(az storage account create --name "$STG" --resource-group "$RG" &#92;
    --location eastus --sku Standard_LRS 2&gt;&amp;1); then
    echo "lần $i: tạo ĐƯỢC ở eastus, assignment chưa có hiệu lực; xoá và thử lại sau 30 giây"
    az storage account delete --name "$STG" --resource-group "$RG" --yes
    sleep 30
  elif grep -q RequestDisallowedByPolicy &lt;&lt;&lt;"$out"; then
    echo "lần $i: bị chặn như mong đợi"
    echo "$out"
    blocked=yes
    break
  else
    echo "lỗi KHÁC, không phải do policy:"
    echo "$out"
    exit 1
  fi
done
echo "bị policy chặn: $blocked"

# 3. tự kiểm tra: nhóm không được chứa storage nào (danh sách phải rỗng)
az storage account list --resource-group "$RG" --query "[].{name:name,location:location}" --output table
# báo cáo tuân thủ bằng CLI (có thể cần ~15 phút mới có dữ liệu)
az policy state list --resource-group "$RG" --filter "complianceState eq 'NonCompliant'" &#92;
  --query "[].{resource:resourceId,assignment:policyAssignmentName}" --output table

# 4. khoá chống xoá, thử xoá nhóm (mong đợi: bị từ chối)
az lock create --name lock-gov --lock-type CanNotDelete --resource-group "$RG"
az group delete --name "$RG" --yes || echo "bị khoá chặn như mong đợi"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) <code>az policy assignment create</code> trả về JSON mô tả assignment, có <code>scope</code> là resource group của bạn; (2) vòng thử lại in "bị chặn như mong đợi" kèm lỗi chứa <code>RequestDisallowedByPolicy</code> và tên assignment <code>lab-allowed-loc</code> (văn bản đầy đủ của lỗi bạn tự đọc, bài không chép vì chưa chạy thật); nếu đổi sang <code>southeastasia</code> thì tạo được; nếu vòng in "tạo ĐƯỢC" thì assignment chưa có hiệu lực, script đã xoá storage đó và thử lại; (3) <code>az storage account list</code> ra danh sách rỗng; (4) <code>az policy state list</code> có thể còn trống tới khoảng 15 phút; (5) sau <code>az lock create</code>, <code>az group delete</code> bị từ chối với thông báo nói phạm vi đang bị khoá. <strong>Đạt khi:</strong> bạn có hai thông báo từ chối, một chứa <code>RequestDisallowedByPolicy</code> kèm tên policy assignment <code>lab-allowed-loc</code> (tầng Policy), một nói bị khoá (tầng lock), và danh sách storage của nhóm rỗng.</p></div>
<p>Thử thêm một vòng: tạo lại assignment với <code>--enforcement-mode DoNotEnforce</code> (trước đó gỡ khoá bằng <code>az lock delete --name lock-gov --resource-group rg-labflow-gov</code>, vì khoá <code>CanNotDelete</code> cũng chặn việc xoá những thứ nằm trong nhóm, rồi mới xoá assignment cũ) rồi thử lại lệnh tạo storage ở <code>eastus</code>: lần này nó nên được tạo (và tốn chút tiền). Script dọn bên dưới gỡ lock trước, xoá mọi storage còn sót trong nhóm, rồi mới xoá policy và nhóm:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 1.5: xoá storage lỡ tạo được, gỡ khoá trước, rồi xoá nhóm bằng một lệnh
set -euo pipefail
RG=rg-labflow-gov
az lock delete --name lock-gov --resource-group "$RG"
# storage account còn sót (nếu policy chưa chặn, hoặc bạn thử DoNotEnforce): xoá từng cái
for name in $(az storage account list --resource-group "$RG" --query "[].name" --output tsv); do
  az storage account delete --name "$name" --resource-group "$RG" --yes
done
az policy assignment delete --name lab-allowed-loc --scope "$(az group show --name "$RG" --query id --output tsv)"
az policy definition delete --name labflow-allowed-locations
az group delete --name "$RG" --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> các lệnh đầu thành công im lặng (mỗi storage còn sót bị xoá một lần), lệnh cuối trả về ngay vì <code>--no-wait</code>. Sau vài phút <code>az group exists --name rg-labflow-gov</code> trả <code>false</code>. <strong>Đạt khi:</strong> không còn resource group, và trang Cost analysis không còn khoản nào của nhóm này sau vài ngày.</p></div>
<p>Script <code>lab.sh</code> và <code>lab-don.sh</code> đã qua <code>shellcheck</code> 0.11.0 trên máy soạn:</p>
<div class="out">shellcheck 0.11.0: lab.sh, lab-don.sh — không lỗi
terraform 1.5.7 fmt -check governance.tf — đạt
terraform 1.5.7 init -backend=false + validate governance.tf (azurerm ~&gt; 4.0) — The configuration is valid. (validate kiểm lược đồ provider; fmt chỉ kiểm định dạng)</div>

<h3>Cùng việc, viết bằng Terraform (để dành cho bài 10.2)</h3>
<p>Công ty thường không gõ tay như trên mà để Terraform hoặc Bicep dựng. Đây là bản Terraform của cùng lab, chỉ để bạn nhận ra hình dạng; <strong>chưa chạy plan/apply</strong> vì cần tài khoản. Tệp có khối <code>provider "azurerm" { features {} }</code> và <code>subscription_id</code>: từ azurerm 4.0 hai thứ này bắt buộc (thay cho dòng <code>subscription_id</code> bạn có thể đặt biến môi trường <code>ARM_SUBSCRIPTION_ID</code>), thiếu thì <code>terraform plan</code> báo lỗi. Máy soạn chạy <code>terraform fmt -check</code> (chỉ kiểm định dạng, không bắt được thiếu provider) và cả <code>terraform init -backend=false</code> + <code>terraform validate</code> với azurerm <code>~&gt; 4.0</code> (kiểm lược đồ tài nguyên); kết quả ở trên:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "subscription_id" {
  type        = string
  description = "ID subscription; hoac dat bien moi truong ARM_SUBSCRIPTION_ID"
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

resource "azurerm_resource_group" "gov" {
  name     = "rg-labflow-gov"
  location = "southeastasia"
  tags = {
    costCenter = "swp391-nhom4"
    env        = "lab"
  }
}

resource "azurerm_management_lock" "gov" {
  name       = "lock-gov"
  scope      = azurerm_resource_group.gov.id
  lock_level = "CanNotDelete"
  notes      = "Chong xoa nham"
}

resource "azurerm_policy_definition" "allowed_locations" {
  name         = "labflow-allowed-locations"
  policy_type  = "Custom"
  mode         = "Indexed"
  display_name = "LabFlow lab - allowed locations"
  policy_rule  = file("&#36;{path.module}/lab-rule.json")
  parameters   = file("&#36;{path.module}/lab-params.json")
}

resource "azurerm_resource_group_policy_assignment" "allowed_locations" {
  name                 = "lab-allowed-loc"
  resource_group_id    = azurerm_resource_group.gov.id
  policy_definition_id = azurerm_policy_definition.allowed_locations.id
  parameters = jsonencode({
    allowedLocations = { value = ["southeastasia"] }
  })
}</code></pre>
<p>Tên tài nguyên và thuộc tính (<code>azurerm_management_lock</code> với <code>lock_level</code>; <code>azurerm_policy_definition</code> với <code>policy_rule</code>, <code>parameters</code>; <code>azurerm_resource_group_policy_assignment</code>) theo kiến thức người soạn, kiểm lại trên <a href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs">trang provider</a> trước khi dùng thật; phiên bản <code>~&gt; 4.0</code> cũng cần bạn đối chiếu bản hiện hành.</p>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu một dev có quyền Owner?</strong> Policy không xét vai trò khi tạo tài nguyên, nên Owner vẫn bị chặn (Chạy thử 1). Owner ở scope <em>thấp hơn</em> assignment không gỡ được luật tầng trên. Owner ở đúng scope của assignment thì khác: Owner có <code>Microsoft.Authorization/*</code>, nên xoá hoặc sửa được assignment, hoặc tạo exemption, và mọi thay đổi để lại dấu vết trong Activity log (bài 1.3). Người cần "quyền riêng" là <strong>Contributor</strong>: thiếu <code>Microsoft.Authorization/*/write</code> nên không tự gỡ nổi.</li>
<li><strong>Nếu policy sai và chặn cả pipeline deploy?</strong> Đó là lý do chạy <code>audit</code> hoặc <code>DoNotEnforce</code> trước. Có thể đổi effect sang <code>disabled</code> cho khẩn cấp, vì tài liệu ghi <code>disabled</code> thay thế được mọi effect.</li>
<li><strong>Nếu kẻ xấu chiếm được một tài khoản Contributor?</strong> Contributor không có <code>Microsoft.Authorization/*/write</code>, nên hắn không tự gỡ được Policy, lock hay gán role; Owner thì có, vì vậy cấp Owner thật ít. Đây là phần tiếp theo của bài 2.2 (RBAC) và bài sự cố danh tính 2.4.</li>
<li><strong>Hoá đơn bất ngờ (giả định).</strong> Một bạn thử máy GPU ở region xa rồi quên. Policy built-in "Allowed locations" và "Allowed virtual machine size SKUs" chặn từ cửa; ngân sách (bài 1.4) chỉ báo sau. Đừng tin tên trong bài, hãy tra built-in trên máy bạn: <code>az policy definition list --query "[?displayName=='Allowed locations']"</code>, đổi chuỗi để tìm cái khác.</li>
</ul>

<h3>cuongthai.com: một VPS + script có cần cái này không?</h3>
<p>Hôm nay một mình bạn giữ một VPS: không có "đồng đội lỡ tay", nên Policy hay lock kiểu Azure là thừa. Nhưng <em>tinh thần</em> thì bạn đã làm: sau lần <strong>10/10/2026</strong> chạy test với khoá R2 thật làm rác nằm trên bucket production, bạn đặt "hộp cát" lưu trữ và email khi không phải production, test thì bắt buộc và tự bật. Việc AI chạy nền thì <strong>mặc định tắt</strong>, trần token và tiền đặt sẵn ngay cả khi quên biến môi trường. Đó là <em>guardrail mặc định an toàn trong mã</em>: không dựa vào trí nhớ của người. Azure Policy chính là phiên bản đó ở cấp hạ tầng, cho nhiều người, nhiều subscription.</p>
<p>Khi nào đáng chuyển? Khi có người thứ hai (hoặc khách hàng) có quyền tạo tài nguyên mà bạn không ngồi cạnh nhìn; khi khách hàng yêu cầu bằng chứng tuân thủ; khi hoá đơn cần chia theo đội. Trước đó, một script như <code>deploy-nha.sh</code> với kiểm tra đầu vào là đủ, và dạy bằng sự cố thật là cách học tốt hơn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường nhận quyền Reader hoặc Contributor ở một resource group của tenant khách. Tuần đầu bạn <em>không</em> gán hay sửa policy; bạn đọc <strong>Compliance</strong> trong portal (hoặc <code>az policy state list</code>) để biết nhóm mình đang vi phạm gì, và đọc lỗi <code>RequestDisallowedByPolicy</code> khi bị chặn để biết assignment nào chặn và phải sửa gì.</li>
<li>Policy được gán ở management group hoặc subscription bởi đội nền tảng, thường viết thành mã (Bicep/Terraform), qua pull request và pipeline — như hạ tầng khác.</li>
<li>Mọi tài nguyên có tag chủ sở hữu, môi trường, mã chi phí; production có lock <code>CanNotDelete</code>; ngoại lệ đi bằng exemption có hạn và có người duyệt.</li>
<li>Khách outsourcing hay yêu cầu "xuất báo cáo tuân thủ": đó chính là danh sách compliance của Azure Policy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). Azure Policy khác Azure RBAC chỗ nào?</strong> Mẫu: RBAC trả lời <em>ai</em> được làm gì; Policy trả lời tài nguyên được tạo <em>ra sao</em> (region, tag, tên, cỡ), bất kể người tạo là ai. Đào sâu: "Một Owner có vượt được Policy không?" — Policy không xét vai trò khi tạo tài nguyên, nên Owner vẫn bị chặn. Owner ở scope thấp hơn assignment không gỡ được luật tầng trên; Owner đúng scope đó thì xoá/sửa được assignment hoặc tạo exemption (vì có <code>Microsoft.Authorization/*</code>), và mọi thay đổi để lại dấu vết trong Activity log. Contributor thì thiếu <code>Microsoft.Authorization/*/write</code>, nên cần người có quyền riêng. Lỗi hay gặp: nói Policy "cấp quyền" hoặc nhầm với IAM policy của AWS.</p>
<p><strong>2 (fresher). Làm sao chỉ cho phép tạo tài nguyên ở một vài region?</strong> Mẫu: gán policy "Allowed locations" (<code>deny</code> khi <code>location</code> không nằm trong tham số) ở subscription hoặc management group; cẩn thận <code>mode</code> (<code>Indexed</code>) và tài nguyên toàn cầu: chúng có <code>location</code> là <code>global</code>, nên built-in loại <code>global</code> ra, nếu không DNS zone hay Front Door sẽ bị chặn oan. Đào sâu: "Bị chặn thì lỗi tên gì?" — <code>RequestDisallowedByPolicy</code>, kèm tên assignment. "Tài nguyên đã nằm sai region thì sao?" — không bị xoá, chỉ bị đánh dấu không tuân thủ; phải dời hoặc tạo lại. Lỗi: tưởng gán xong là tức thì (mất ~5 phút) và mọi thứ cũ biến mất.</p>
<p><strong>3 (1–2 năm). Bạn đưa một policy vào subscription đang chạy thật thế nào cho an toàn?</strong> Mẫu: bắt đầu bằng <code>audit</code> hoặc <code>DoNotEnforce</code>, đọc báo cáo, sửa hoặc xin exemption có hạn, rồi mới <code>deny</code>; với tag dùng <code>modify</code> + remediation task. Đào sâu: "Vì sao modify cần managed identity?" — vì nó sửa tài nguyên, identity cần role đủ ghi, người gán cần User Access Administrator. Lỗi: bật <code>deny</code> thẳng và chặn luôn pipeline deploy.</p>
<p><strong>4 (3+ năm). So sánh cách quản trị đa tài khoản của AWS và Azure.</strong> Mẫu: AWS Organizations + SCP hạ trần quyền của principal, Config đánh giá cấu hình; Azure có management group với RBAC và Policy kế thừa, Policy vừa đánh giá vừa chặn theo thuộc tính tài nguyên. Đào sâu: "SCP có áp cho management account không?" — không (theo tài liệu AWS), trong khi Policy gán ở management group chỉ đánh giá tài nguyên ở mức subscription hoặc resource group. "Giới hạn region trên AWS làm thế nào?" — cũng bằng SCP, deny theo điều kiện <code>aws:RequestedRegion</code>; khác ở chỗ SCP không có audit/modify/remediation và không đánh giá lại tài nguyên cũ. Lỗi: nói hai thứ "y hệt" nhau.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Không cần đăng nhập: chạy <code>az policy assignment create --help</code> và <code>az policy exemption create --help</code> trên máy bạn, tìm ba thứ: các giá trị cho phép của <code>--enforcement-mode</code>, của <code>--exemption-category</code>, và tên tham số đặt ngày hết hạn.</li>
<li>Tạo thư mục làm việc, chép <code>lab-rule.json</code> và <code>lab-params.json</code> của bài vào, rồi kiểm cú pháp: <code>node -e "JSON.parse(require('fs').readFileSync('lab-rule.json','utf8')); console.log('ok')"</code>. Sau đó tự viết <code>deny-type.json</code> (cùng dạng if/then, chặn một <code>type</code> do bạn chọn) và kiểm tương tự.</li>
<li>Dự đoán trên giấy, rồi so với đáp án ở "Đạt khi": trong Chạy thử 2, nếu đổi <code>effect</code> của <code>tag-dev</code> từ <code>Deny</code> sang <code>Audit</code> thì yêu cầu #3 ra sao? Nếu exemption của nhóm <code>rg-labflow-demo-eu</code> hết hạn từ <code>2026-12-01</code> thì yêu cầu #9 ra sao?</li>
<li>(Tuỳ chọn, cần tài khoản) làm Lab ở trên tới bước bị chặn rồi dọn.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 bạn đọc ra <code>Default, DoNotEnforce, Enroll</code>, <code>Mitigated, Waiver</code> và <code>--expires-on</code> (theo Azure CLI 2.93.0 máy soạn; bản của bạn có thể khác); bước 2 in <code>ok</code> cho cả ba tệp; bước 3 bạn đoán đúng hai kết quả mà chương trình mô phỏng của bài in ra khi đổi hai giá trị đó: <code>#3 … ĐƯỢC TẠO | tag-dev: audit — vẫn tạo, ghi không tuân thủ</code> và <code>#9 … BỊ CHẶN (deny) | loc-sub: deny</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Governance (quản trị)</span><span class="v">Bộ luật chung do máy thi hành, không dựa vào wiki.</span></div>
<div class="kv"><span class="k">Policy definition (định nghĩa luật)</span><span class="v">Tệp JSON "nếu … thì effect".</span></div>
<div class="kv"><span class="k">Policy assignment (gán luật)</span><span class="v">Đặt luật lên một phạm vi, có tham số, notScopes, enforcementMode.</span></div>
<div class="kv"><span class="k">Effect (phản ứng)</span><span class="v">deny, audit, modify, deployIfNotExists… quyết định luật làm gì khi khớp.</span></div>
<div class="kv"><span class="k">Initiative (bộ policy)</span><span class="v">Nhiều policy gom thành một để gán một lần.</span></div>
<div class="kv"><span class="k">Exemption (ngoại lệ)</span><span class="v">Miễn một phạm vi khỏi luật, loại Waiver hoặc Mitigated, nên có expiresOn.</span></div>
<div class="kv"><span class="k">Remediation task (tác vụ sửa hàng loạt)</span><span class="v">Áp modify/DINE lên tài nguyên đã có; cần managed identity.</span></div>
<div class="kv"><span class="k">SCP (service control policy)</span><span class="v">Phía AWS: trần quyền của principal trong account thành viên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>RBAC hỏi "ai", Policy hỏi "tài nguyên trông thế nào", lock hỏi "có được xoá/sửa" — cả ba đều phải qua, và Policy không xét vai trò khi tạo tài nguyên nên Owner vẫn bị chặn.</li>
<li>Một policy = definition (nếu/thì) + assignment (phạm vi, tham số, loại trừ, enforcementMode); gán ở tầng cao chảy xuống, chặt nhất thắng.</li>
<li>Bật dần: audit hoặc DoNotEnforce, sửa/exemption có hạn, rồi deny; Policy không xoá tài nguyên cũ, chỉ đánh dấu.</li>
<li>modify và deployIfNotExists cần managed identity của assignment; remediation task sửa hàng loạt cái cũ.</li>
<li>Tag không tự thừa hưởng: dùng policy require + modify để có tag thật, tag inheritance của Cost Management chỉ chỉnh báo cáo chi phí.</li>
<li>Lock chống xoá nhầm ở mặt phẳng điều khiển; không thay sao lưu, không thay Policy. Với một mình cuongthai.com, guardrail trong mã và script thường đã đủ.</li>
</ul>

<p>📌 Đọc tiếp ở nguồn chính thức:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Policy overview</span><span class="lc-sub">Khái niệm, giới hạn, vai trò cần có, built-in tiêu biểu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effect-basics" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Effect basics</span><span class="lc-sub">Danh sách effect và thứ tự đánh giá.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/accounts" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure: accounts và SCP vs Azure Policy</span><span class="lc-sub">Mục so sánh chính thức của Microsoft.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Tag resources</span><span class="lc-sub">Giới hạn tag và việc tag không tự kế thừa.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — 🧪 Lab 1: build the LabFlow foundation on Azure + 🛠 Project milestone 1|||1.6 — 🧪 Lab 1: dựng nền LabFlow trên Azure + 🛠 Mốc dự án 1",
      slug: "azd-1-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 1: viết bộ kiểm cho tên, tag, lock và Policy trên bản vẽ nền, kiểm lại trên tài khoản thật, nộp Mốc dự án 1 là bản đồ đối chiếu hạ tầng LabFlow với Azure.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Lab and project milestone</span>
<h2>Build the "foundation" for LabFlow on Azure: map, names, tags, locks and rules — and let a machine check the drawing before anyone creates anything real</h2>
<p class="lead">This lab joins the five lessons of chapter 1 into one first-week job: draw the foundation for LabFlow on Azure, then write a checker that answers "is this drawing worth creating?". Part A runs on your machine, no account needed. Part B checks things on your own Azure account. Part C moves the checkers into an Azure DevOps pipeline. At the end you hand in Project Milestone 1: the map from LabFlow's current infrastructure to Azure.</p>

<h3>The situation and the task</h3>
<p>A made-up scenario. You are a DevOps intern in the LabFlow team (lab room booking, equipment lending, sensor data). Your lead writes: "Next week LabFlow creates its first environment on Azure. Before anyone clicks create, draw me the foundation: which resource groups (containers for one project's resources) exist, how they are named and tagged (labelled), which groups get locked, which rule blocks strange regions. I want a machine to check it, not eyes. I review on Friday."</p>
<p>Everyday picture: before moving furniture into a new house you draw the room plan and run a fire-safety check. Fixing a pencil line costs far less than knocking down a wall. Azure is the same: fixing one line in a plan file costs less than creating the wrong thing and deleting the wrong thing.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write the drawing checker</span><span class="lz-d">Five Node functions over the plan file <code>plan.json</code>: names, tags, locks, rules, preview before delete.</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Check the real thing</span><span class="lz-d">Three empty resource groups on your account, one lock, then let the checker read the real result.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 1</span><span class="lz-t">The card <code>moc1.yml</code></span><span class="lz-d">The map from LabFlow's infrastructure to Azure, plus the checked foundation.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">The pipeline checks again</span><span class="lz-d">Push to the LabFlow repo, let the pipeline rerun four checkers, then clean up.</span></div>
</div>

<h3>What you bring from the five previous lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in requirement</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">1.1 The AWS ↔ Azure map</a></td><td>Every pair of services has a kind: A near 1–1, B work split differently, C only the name matches, D no counterpart. The kind decides how careful you must be.</td><td>7 (Milestone 1)</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2 Tenant, subscription, resource group</a></td><td>A resource group is a unit of lifecycle; each resource type has its own naming rules; tags do NOT flow from the group down to resources.</td><td>1, 2, 5</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3 Azure Resource Manager</a></td><td>Locks have two levels (<code>CanNotDelete</code>, <code>ReadOnly</code>), are inherited by child resources and only apply to the control plane; <code>az</code> returns JSON and <code>--query</code> is the sieve.</td><td>3, 5, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 Pricing and budgets</a></td><td>A budget only alerts, it is not a brake; orphaned resources still cost money.</td><td>6, 7</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Governance: Policy, locks, tags</a></td><td>Policy has the effects <code>audit</code> (report only) and <code>deny</code> (block); roll out from report to block; RBAC, Policy and locks answer three different questions.</td><td>4</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>What you know from AWS</th><th>Used in this lab</th><th>The difference</th></tr></thead>
<tbody>
<tr><td>Tags on resources + AWS Config to find missing tags</td><td>Tags on resource groups and resources + Azure Policy</td><td>Policy does not only record: the effect <code>deny</code> refuses at creation time. A group's tag does not become the resource's tag. On real Azure, the policy for resources and the policy for resource groups are different built-ins.</td></tr>
<tr><td>AWS Resource Groups (a collection chosen by tag)</td><td>The Azure resource group</td><td>Only the name matches. In Azure the group is a mandatory container: deleting the group deletes everything inside.</td></tr>
<tr><td>AWS Budgets</td><td>Budgets in Cost Management</td><td>Both only alert by default and switch nothing off. This lab only checks that a budget has recipients.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — a safe AWS account</a>: set a budget alert before creating anything, and a budget is a bell, not a brake. This lab does not teach it again; it only checks that the Milestone 1 card records a budget to that standard. For a wider map (AWS, Azure, Google Cloud, Cloudflare and a VPS side by side) read <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">AWS 0.6 — the cloud map</a>.</p></div>

<h3>Requirements (numbered)</h3>
<ol>
<li><strong><code>nameProblems(type, name)</code></strong>: return an array of problems for one name (an empty array means the name is fine). Four types with rules cut down from the page <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules" target="_blank" rel="noopener">resource-name-rules</a>: <code>resourceGroup</code> (1–90 characters, must not end with a period), <code>storageAccount</code> (3–24 characters, lowercase letters and digits only), <code>keyVault</code> (3–24 characters, letters, digits and hyphens, starts with a letter, ends with a letter or digit, no two hyphens in a row), <code>containerRegistry</code> (5–50 characters, letters and digits). Note: storage account and key vault names must be GLOBALLY UNIQUE (a key vault name must also be unique in DNS, because it becomes the address <code>&lt;name&gt;.vault.azure.net</code>). So <code>stlabflowdev01</code>, though valid by the rules, can still collide with a stranger's name at real creation — the most common error on a first create. <code>nameProblems</code> checks only the shape; it cannot know whether the name is already taken, and only <code>az storage account check-name --name &lt;name&gt;</code> can answer that (it returns <code>nameAvailable</code> as <code>true</code> or <code>false</code>). To avoid it, add a random suffix or a project code to the name. For an unknown type return <code>['unknown type: &lt;type&gt;']</code> — a safety convention of this lab: never say "fine" about something you cannot check.</li>
<li><strong><code>missingTags(item, required)</code></strong>: the required tags that <code>item</code> does not carry ITSELF. <code>item.tags</code> may be <code>null</code>. A resource group's tags do not count for the resources inside it. Convention of this lab: an empty value (or only spaces) counts as missing.</li>
<li><strong><code>lockVerdict(locks, request)</code></strong>: return <code>null</code> if the request may pass, or the lock <code>{ scope, level }</code> that stops it. Rules follow the page <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources" target="_blank" rel="noopener">lock-resources</a> as lesson 1.3 summarised it: the data plane and <code>GET</code> always pass; <code>DELETE</code> is stopped by any lock on the target, on a parent of the target, or INSIDE the target; other writes (<code>PUT</code>, <code>PATCH</code>, <code>POST</code>) are stopped only by a <code>ReadOnly</code> lock on the target or on a parent.</li>
<li><strong><code>policyVerdict(policies, item)</code></strong>: return <code>DENY</code>, <code>AUDIT</code> or <code>ALLOW</code> for creating one group or resource. Two rules in <code>plan.json</code>: the location must be in the allowed list (<code>global</code> is skipped, like the sample rule in lesson 1.5), and the tag <code>costCenter</code> must exist. Each rule has its own effect; when both are violated, block beats report. The simulation uses one shared rule for groups and resources; real Azure uses separate built-ins for groups (see the paragraph "The simulation leaves a lot out…" below).</li>
<li><strong><code>dryRunDelete(plan, groupName)</code></strong>: a preview of the group delete command — return <code>{ resources, blockedBy }</code>: the names of the resources that would go, and the lock that stops it (or <code>null</code>). This is the shape of the question "what happens if I press delete?" that lesson 1.2 taught you to ask first.</li>
<li>On your account: create three empty tagged groups and one lock, then let <code>audit-real.mjs</code> read the real result with your own five functions; try deleting the prod group and read the error.</li>
<li>Fill in the card <code>moc1.yml</code> (Milestone 1) until the checker prints <code>ĐẠT</code> (Vietnamese for "passed").</li>
<li>Push to the LabFlow repo and let the pipeline rerun the four checkers (or write down why there is no agent); finally clean everything up.</li>
</ol>
<p>The five functions of Part A answer, in this order, for a resource you are about to create. The machine checks the gates before you type the create command:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the name valid? (<code>nameProblems</code>)</div><div class="lz-nsub">A bad name makes the create command fail; caught in the drawing it is a one-line fix.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does it carry enough tags itself? (<code>missingTags</code>)</div><div class="lz-nsub">Only its own tags; it does not borrow the group's.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does Policy allow creating it? (<code>policyVerdict</code>)</div><div class="lz-nsub">DENY stops; AUDIT lets it through but writes it into the report.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Can it be changed or deleted later? (<code>lockVerdict</code>)</div><div class="lz-nsub">A lock blocks by kind of operation, not by person.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What is lost if the whole group goes? (<code>dryRunDelete</code>)</div><div class="lz-nsub">List it before you press, and say which lock stands in the way.</div></div></div>
</div>
<p>The lock rules <code>lockVerdict</code> must follow (assuming the caller already has enough RBAC permission; a lock is a second layer, not a replacement for RBAC):</p>
<p>The <code>POST listKeys</code> row often surprises newcomers: <code>POST</code> does not mean "write". Fetching a storage account's keys only READS the keys, but Azure sends it as a <code>POST</code> (because it returns secrets), so a <code>ReadOnly</code> lock blocks it even though the purpose is only to read. That is why <code>plan.json</code> has the request "list keys of prod storage": with <code>ReadOnly</code> on <code>stlabflowprod01</code>, <code>az storage account keys list</code> fails, while a <code>GET</code> that views the configuration still passes. The simulation simplifies this: every <code>POST</code> is blocked by <code>ReadOnly</code>.</p>
<table>
<thead><tr><th>Request</th><th>Lock <code>CanNotDelete</code></th><th>Lock <code>ReadOnly</code></th></tr></thead>
<tbody>
<tr><td>Read (<code>GET</code>)</td><td>Passes</td><td>Passes</td></tr>
<tr><td>Change or other write (<code>PUT</code>, <code>PATCH</code>, <code>POST</code>) on the target or a child of the target</td><td>Passes</td><td>Blocked</td></tr>
<tr><td>Delete (<code>DELETE</code>) the target, a parent of the target, or a parent of a locked resource</td><td>Blocked</td><td>Blocked</td></tr>
<tr><td><code>POST</code> that fetches the keys (<code>listKeys</code>) of a storage account</td><td>Passes</td><td>Blocked</td></tr>
<tr><td>Operation on data inside (delete one blob, <code>DROP TABLE</code>)</td><td>Passes</td><td>Passes</td></tr>
</tbody>
</table>

<h3>Starter code — run it to see where it is wrong</h3>
<p>Reuse the <code>azure-lab</code> folder built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> and lab 0.2 (it has <code>package.json</code>, <code>js-yaml@4</code>, <code>lab-down.sh</code>). Create the files below in it; their names differ from lab 0.2's, so nothing is overwritten. Node 22 or newer. All data is fake, including the names.</p>
<p><code>plan.json</code> — LabFlow's plan: names, tags, regions, locks, rules, and a few requests to try:</p>
<pre><code class="language-json">{
  "requiredTags": ["owner", "environment", "costCenter"],
  "policies": [
    { "name": "allowed-locations", "effect": "deny", "locations": ["southeastasia"] },
    { "name": "require-costCenter", "effect": "audit", "tag": "costCenter" }
  ],
  "locks": [
    { "scope": "/rg-labflow-prod-sea", "level": "CanNotDelete" },
    { "scope": "/rg-labflow-prod-sea/stlabflowprod01", "level": "ReadOnly" }
  ],
  "groups": [
    {
      "name": "rg-labflow-dev-sea",
      "location": "southeastasia",
      "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" },
      "resources": [
        { "name": "stlabflowdev01", "type": "storageAccount", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" } },
        { "name": "st-labflow-dev", "type": "storageAccount", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" } },
        { "name": "kv-labflow-dev-southeastasia", "type": "keyVault", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" } },
        { "name": "crlabflowdev01", "type": "containerRegistry", "location": "eastus",
          "tags": { "owner": "cuong" } }
      ]
    },
    {
      "name": "rg-labflow-prod-sea",
      "location": "southeastasia",
      "tags": { "owner": "cuong", "environment": "prod", "costCenter": "swp391-nhom4" },
      "resources": [
        { "name": "stlabflowprod01", "type": "storageAccount", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "prod" } },
        { "name": "kv-labflow-prod", "type": "keyVault", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "prod", "costCenter": "swp391-nhom4" } }
      ]
    },
    {
      "name": "rg-labflow-prod-sea-dr",
      "location": "southeastasia",
      "tags": { "owner": "cuong", "environment": "dr", "costCenter": "swp391-nhom4" },
      "resources": []
    },
    {
      "name": "thunghiem.",
      "location": "westeurope",
      "tags": null,
      "resources": []
    }
  ],
  "requests": [
    { "what": "view the web app", "plane": "control", "method": "GET", "scope": "/rg-labflow-prod-sea/app" },
    { "what": "delete the prod group", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-prod-sea" },
    { "what": "change the prod storage", "plane": "control", "method": "PUT", "scope": "/rg-labflow-prod-sea/stlabflowprod01" },
    { "what": "list keys of prod storage", "plane": "control", "method": "POST", "scope": "/rg-labflow-prod-sea/stlabflowprod01" },
    { "what": "delete one blob", "plane": "data", "method": "DELETE", "scope": "/rg-labflow-prod-sea/stlabflowprod01" },
    { "what": "delete the DR group", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-prod-sea-dr" }
  ]
}</code></pre>
<p>The data contains deliberate mistakes: a storage account name with hyphens, a key vault 28 characters long, a registry in a region outside the list and missing tags, a group whose name ends with a period. The addresses in <code>locks</code> and <code>requests</code> are shortened to <code>/group/resource</code>; real ones are much longer (<code>/subscriptions/…/resourceGroups/…/providers/…</code>) but follow the same principle "a child sits after the slash of its parent". The group <code>rg-labflow-prod-sea-dr</code> deliberately starts with the same letters as the prod group but is NOT inside it.</p>
<p><code>foundation.mjs</code> — the only file you edit in Part A:</p>
<pre><code class="language-javascript">// Starter code: fill in the five functions. Do not change their names.

// Problems with a resource name. Empty array = the name is fine.
export function nameProblems(type, name) {
  return []; // TODO 1
}

// Required tags that THIS item does not carry itself (item.tags may be null).
export function missingTags(item, required) {
  return []; // TODO 2
}

// null when the request may pass; otherwise the lock { scope, level } that stops it.
export function lockVerdict(locks, request) {
  return null; // TODO 3
}

// 'DENY' | 'AUDIT' | 'ALLOW' for creating one group or resource.
export function policyVerdict(policies, item) {
  return 'ALLOW'; // TODO 4
}

// Preview of "delete this group": which resources go, and which lock stops it.
export function dryRunDelete(plan, groupName) {
  return { resources: [], blockedBy: null }; // TODO 5
}</code></pre>
<p><code>check-foundation.mjs</code> — the grader with 22 cases (its messages are in Vietnamese; the numbers match the requirements). Do not edit it to turn it green:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const file = process.argv[2] ?? './foundation.mjs';
const { nameProblems, missingTags, lockVerdict, policyVerdict, dryRunDelete } = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));
const lock = (scope) =&gt; plan.locks.find((l) =&gt; l.scope === scope);
const req = (method, scope, plane = 'control') =&gt; ({ plane, method, scope });

const cases = [
  ['1a tên nhóm hợp lệ', () =&gt; nameProblems('resourceGroup', 'rg-labflow-dev-sea'), []],
  ['1b tên nhóm kết thúc bằng dấu chấm', () =&gt; nameProblems('resourceGroup', 'thunghiem.'), ['characters or shape not allowed']],
  ['1c storage account có dấu gạch', () =&gt; nameProblems('storageAccount', 'st-labflow-dev'), ['characters or shape not allowed']],
  ['1d storage account hợp lệ', () =&gt; nameProblems('storageAccount', 'stlabflowdev01'), []],
  ['1e key vault dài 28 ký tự', () =&gt; nameProblems('keyVault', 'kv-labflow-dev-southeastasia'), ['length 28, allowed 3-24']],
  ['1f loại lạ: không được nói "ổn"', () =&gt; nameProblems('appService', 'app-labflow'), ['unknown type: appService']],
  ['2a tag của nhóm không tính cho tài nguyên', () =&gt; missingTags(plan.groups[1].resources[0], plan.requiredTags), ['costCenter']],
  ['2b tags là null', () =&gt; missingTags(plan.groups[3], plan.requiredTags), ['owner', 'environment', 'costCenter']],
  ['2c giá trị trống coi như thiếu', () =&gt; missingTags({ tags: { owner: ' ', environment: 'dev', costCenter: 'x' } }, plan.requiredTags), ['owner']],
  ['3a đọc (GET) luôn qua', () =&gt; lockVerdict(plan.locks, req('GET', '/rg-labflow-prod-sea/stlabflowprod01')), null],
  ['3b xoá nhóm có CanNotDelete', () =&gt; lockVerdict(plan.locks, req('DELETE', '/rg-labflow-prod-sea')), lock('/rg-labflow-prod-sea')],
  ['3c sửa tài nguyên có ReadOnly', () =&gt; lockVerdict(plan.locks, req('PUT', '/rg-labflow-prod-sea/stlabflowprod01')), lock('/rg-labflow-prod-sea/stlabflowprod01')],
  ['3d CanNotDelete không cấm sửa', () =&gt; lockVerdict(plan.locks, req('PUT', '/rg-labflow-prod-sea/kv-labflow-prod')), null],
  ['3e mặt phẳng dữ liệu không bị khoá', () =&gt; lockVerdict(plan.locks, req('DELETE', '/rg-labflow-prod-sea/stlabflowprod01', 'data')), null],
  ['3f xoá nhóm cha khi con bị khoá', () =&gt; lockVerdict([lock('/rg-labflow-prod-sea/stlabflowprod01')], req('DELETE', '/rg-labflow-prod-sea')), lock('/rg-labflow-prod-sea/stlabflowprod01')],
  ['3g nhóm hàng xóm tên gần giống không bị khoá', () =&gt; lockVerdict(plan.locks, req('DELETE', '/rg-labflow-prod-sea-dr')), null],
  ['4a region ngoài danh sách', () =&gt; policyVerdict(plan.policies, { location: 'eastus', tags: { costCenter: 'x' } }), 'DENY'],
  ['4b global được miễn luật region', () =&gt; policyVerdict(plan.policies, { location: 'global', tags: { costCenter: 'x' } }), 'ALLOW'],
  ['4c thiếu costCenter thì chỉ báo', () =&gt; policyVerdict(plan.policies, { location: 'southeastasia', tags: { owner: 'x' } }), 'AUDIT'],
  ['4d vừa sai region vừa thiếu tag: chặn thắng báo', () =&gt; policyVerdict(plan.policies, { location: 'westeurope', tags: null }), 'DENY'],
  ['5a xem trước xoá nhóm prod', () =&gt; dryRunDelete(plan, 'rg-labflow-prod-sea'), { resources: ['stlabflowprod01', 'kv-labflow-prod'], blockedBy: lock('/rg-labflow-prod-sea') }],
  ['5b xem trước xoá nhóm dev', () =&gt; dryRunDelete(plan, 'rg-labflow-dev-sea').blockedBy, null],
];

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab');
let passed = 0;
for (const [name, run, want] of cases) {
  let got;
  try { got = run(); } catch (e) { got = 'lỗi: ' + e.message; }
  const ok = isDeepStrictEqual(got, want);
  if (ok) passed += 1;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (ok ? '' : '  (nhận ' + JSON.stringify(got) + ')'));
}
console.log(passed + '/' + cases.length + ' đạt');
process.exitCode = passed === cases.length ? 0 : 1;</code></pre>
<p><code>report-foundation.mjs</code> — prints the review you will send to your lead:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? './foundation.mjs';
const { nameProblems, missingTags, policyVerdict, dryRunDelete } = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — đọc plan.json');
let flagged = 0;
const show = (type, item) =&gt; {
  const notes = [];
  const np = nameProblems(type, item.name);
  const mt = missingTags(item, plan.requiredTags);
  const pv = policyVerdict(plan.policies, item);
  if (np.length) notes.push('tên: ' + np.join('; '));
  if (mt.length) notes.push('thiếu tag: ' + mt.join(', '));
  if (pv !== 'ALLOW') notes.push('policy: ' + pv);
  if (notes.length) flagged += 1;
  console.log(((notes.length ? 'XEM ' : 'OK  ') + item.name.padEnd(30) + notes.join(' | ')).trimEnd());
};
for (const g of plan.groups) {
  show('resourceGroup', g);
  for (const r of g.resources) show(r.type, r);
  const d = dryRunDelete(plan, g.name);
  const stop = d.blockedBy ? 'BỊ CHẶN bởi ' + d.blockedBy.level + ' tại ' + d.blockedBy.scope : 'không lock nào chặn';
  console.log('    xoá nhóm này sẽ mất ' + d.resources.length + ' tài nguyên; ' + stop);
}
console.log(flagged + ' mục cần xem');</code></pre>
<p>Run <code>node check-foundation.mjs ./foundation.mjs</code> before changing anything. Real output from the authoring machine (macOS arm64, Node 26.8.1 — yours will differ in timing, not in content):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
PASS  1a tên nhóm hợp lệ
FAIL  1b tên nhóm kết thúc bằng dấu chấm  (nhận [])
FAIL  1c storage account có dấu gạch  (nhận [])
PASS  1d storage account hợp lệ
FAIL  1e key vault dài 28 ký tự  (nhận [])
FAIL  1f loại lạ: không được nói "ổn"  (nhận [])
FAIL  2a tag của nhóm không tính cho tài nguyên  (nhận [])
FAIL  2b tags là null  (nhận [])
FAIL  2c giá trị trống coi như thiếu  (nhận [])
PASS  3a đọc (GET) luôn qua
FAIL  3b xoá nhóm có CanNotDelete  (nhận null)
FAIL  3c sửa tài nguyên có ReadOnly  (nhận null)
PASS  3d CanNotDelete không cấm sửa
PASS  3e mặt phẳng dữ liệu không bị khoá
FAIL  3f xoá nhóm cha khi con bị khoá  (nhận null)
PASS  3g nhóm hàng xóm tên gần giống không bị khoá
FAIL  4a region ngoài danh sách  (nhận "ALLOW")
PASS  4b global được miễn luật region
FAIL  4c thiếu costCenter thì chỉ báo  (nhận "ALLOW")
FAIL  4d vừa sai region vừa thiếu tag: chặn thắng báo  (nhận "ALLOW")
FAIL  5a xem trước xoá nhóm prod  (nhận {"resources":[],"blockedBy":null})
PASS  5b xem trước xoá nhóm dev
8/22 đạt
exit 1</div>
<p>The last line <code>exit 1</code> was added by the authoring machine: it is the exit code, and anything other than 0 means "not passed". See it with <code>echo $?</code> on macOS, Linux or Git Bash. Now run <code>node report-foundation.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc plan.json
OK  rg-labflow-dev-sea
OK  stlabflowdev01
OK  st-labflow-dev
OK  kv-labflow-dev-southeastasia
OK  crlabflowdev01
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
OK  rg-labflow-prod-sea
OK  stlabflowprod01
OK  kv-labflow-prod
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
OK  rg-labflow-prod-sea-dr
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
OK  thunghiem.
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
0 mục cần xem</div>
<p>Read the last line carefully: the starter concludes <strong>"0 items to look at"</strong> ("mục cần xem" means items to look at; "XEM" means look). The four deliberate mistakes and the prod lock all go unseen. A checker that has not been written yet but still shows green is the most dangerous kind, because readers trust it. cuongthai.com had a sibling of this: on 18/08/2026 the backend image was built from the wrong Dockerfile; the build was green, the push was green, the swap was green, then the backend restarted forever and the API returned 502 for about seven minutes. The lesson in the site's notes: "a green build does not mean the image runs" — so a check was added before pushing. The same here: "a green report" means something only after you have seen it go red in the right places.</p>

<h3>Hints — one layer at a time, try first</h3>
<h4>Layer 1 — how to think</h4>
<ul>
<li>Each function is a small rule table: go through the rules in order, return at the first rule that matches, put the default at the end.</li>
<li>Locks: ask two separate questions — "what kind of operation is this?" and then "which lock sits in the right place?".</li>
<li><code>dryRunDelete</code> needs no new rule: it calls <code>lockVerdict</code> again with a fake <code>DELETE</code> request.</li>
</ul>
<h4>Layer 2 — tools</h4>
<ul>
<li>Name rules: one <code>{ min, max, re }</code> object per type; <code>re.test(name)</code> checks the shape.</li>
<li><code>item.tags ?? {}</code> for the <code>null</code> case; <code>String(value ?? '').trim()</code> to treat an empty value as missing.</li>
<li><code>Array.prototype.find</code> returns the first matching lock, or <code>undefined</code> (turn it into <code>null</code> with <code>?? null</code>).</li>
</ul>
<h4>Layer 3 — close to the answer</h4>
<ul>
<li>Address <code>c</code> is inside <code>p</code> when <code>c === p</code> or <code>c</code> starts with <code>p + '/'</code> — with the slash.</li>
<li>A delete is blocked when <code>under(target, lock)</code> OR <code>under(lock, target)</code>: a lock on a parent, or a lock on a child.</li>
<li>Policy: collect the effects of every violated rule into an array; if it has <code>deny</code> return <code>DENY</code>, otherwise if it has <code>audit</code> return <code>AUDIT</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing half of the lock rule, and the checker still looks "almost right".</strong> There are two very easy wrong ways. One: look only at locks above the target and forget locks INSIDE the target, so deleting the whole group "passes" while a child resource is locked. Two: compare addresses with a bare <code>startsWith</code>, no slash, so the neighbour group <code>rg-labflow-prod-sea-dr</code> is counted as inside <code>rg-labflow-prod-sea</code>. These are two REAL runs of the reference solution, each changed in exactly one place:</p></div>
<div class="out">--- bug A: quên khoá nằm TRONG nhóm cần xoá
FAIL  3f xoá nhóm cha khi con bị khoá  (nhận null)
21/22 đạt
--- bug B: so scope bằng startsWith trần, không có dấu /
FAIL  3g nhóm hàng xóm tên gần giống không bị khoá  (nhận {"scope":"/rg-labflow-prod-sea","level":"CanNotDelete"})
21/22 đạt</div>
<p>Bug A is dangerous because it answers "allowed" when it should say "no". Bug B is dangerous in the opposite way: it catches things that are unrelated, so users soon learn to click past the warning. The picture below shows why the direction of the comparison matters:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/rg-labflow-prod-sea</span><span class="lz-v">Has a CanNotDelete lock. Delete the group: blocked. Change an app inside: still passes.</span></div>
  <div class="lz-layer"><span class="lz-k">/rg-labflow-prod-sea/stlabflowprod01</span><span class="lz-v">Adds a ReadOnly lock. Change, reconfigure, list keys: blocked. Deleting the PARENT group is also blocked because a lock sits inside.</span></div>
  <div class="lz-layer"><span class="lz-k">/rg-labflow-prod-sea-dr</span><span class="lz-v">A sibling, not a child: none of the locks above reach it.</span></div>
</div>
<p>The simulation leaves a lot out: one location + tag rule applied to both groups and resources (on real Azure, the built-ins "Allowed locations" and "Require a tag on resources" apply only to resources, not to resource groups; groups have their own two built-ins, "Allowed locations for resource groups" and "Require a tag on resource groups" — you must assign exactly those two group policies for a group in the wrong region or missing a tag to be blocked; assigning the resource versions by mistake leaves the group still creatable), locks assigned at subscription scope, the permission needed to create or remove a lock, the real error Azure returns, special operations that count as "write" even though they are <code>POST</code> or as "read" even though they are <code>POST</code>, and the delay before a lock takes effect. Real Azure evaluates all of it; never use these five functions in place of Azure.</p>

<h3>Part B — checking on your own account</h3>
<p>Before creating anything, open the budget <code>budget-labflow</code> from lesson 0.1 again and look at the recipients. This part creates only three <em>empty</em> resource groups and one lock — no machine, no database, nothing billed by the hour. They sit behind the prefix <code>rg-labflow-</code> so that the <code>lab-down.sh</code> of lesson 0.1 recognises them.</p>
<p>Also save <code>audit-real.mjs</code>. It reads two JSON files produced by <code>az</code> and then calls your own functions: group name, tags, policy, and "does the prod group have a lock yet":</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-real.mjs &lt;groups.json&gt; &lt;locks.json&gt; [foundation file]
const [groupsFile, locksFile, file = './foundation.mjs'] = process.argv.slice(2);
if (!groupsFile || !locksFile) throw new Error('usage: node audit-real.mjs &lt;groups.json&gt; &lt;locks.json&gt; [foundation file]');
const { nameProblems, missingTags, policyVerdict } = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));
const groups = JSON.parse(readFileSync(groupsFile, 'utf8'));
const locks = JSON.parse(readFileSync(locksFile, 'utf8'));

// A lock directly on a group has an id that ends right after the lock name.
const lockedGroups = new Map();
for (const l of locks) {
  const m = l.id.match(/^&#92;/subscriptions&#92;/[^/]+&#92;/resourceGroups&#92;/([^/]+)&#92;/providers&#92;/Microsoft&#92;.Authorization&#92;/locks&#92;/[^/]+$/);
  if (m) lockedGroups.set(m[1].toLowerCase(), l.level);
}

console.log('MÔ PHỎNG (không phải Azure thật) — đọc hai tệp JSON bạn đưa vào, áp luật của plan.json');
let flagged = 0;
for (const g of groups) {
  const notes = [];
  const np = nameProblems('resourceGroup', g.name);
  const mt = missingTags(g, plan.requiredTags);
  const pv = policyVerdict(plan.policies, g);
  if (np.length) notes.push('tên: ' + np.join('; '));
  if (mt.length) notes.push('thiếu tag: ' + mt.join(', '));
  if (pv !== 'ALLOW') notes.push('policy: ' + pv);
  const lockLevel = lockedGroups.get(g.name.toLowerCase());
  if (g.tags?.environment === 'prod' &amp;&amp; !lockLevel) notes.push('prod nhưng chưa có lock');
  if (notes.length) flagged += 1;
  console.log(((notes.length ? 'XEM ' : 'OK  ') + g.name.padEnd(22) + (lockLevel ? '[' + lockLevel + '] ' : '') + notes.join(' | ')).trimEnd());
}
console.log(flagged + '/' + groups.length + ' nhóm cần xem');
process.exitCode = flagged ? 1 : 0;</code></pre>
<p>Try it first on two fake files. <code>actual.sample.json</code> and <code>locks.sample.json</code> (the addresses contain a subscription ID made only of zeros — obviously fake):</p>
<pre><code class="language-json">[
  { "name": "rg-labflow-f1-lab", "location": "southeastasia",
    "tags": { "owner": "cuong", "environment": "lab", "costCenter": "learning" } },
  { "name": "rg-labflow-f1-prod", "location": "southeastasia",
    "tags": { "owner": "cuong", "environment": "prod", "costCenter": "learning" } },
  { "name": "rg-labflow-f1-bad", "location": "eastus",
    "tags": { "owner": "cuong", "environment": "lab" } }
]</code></pre>
<pre><code class="language-json">[
  { "id": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f1-prod/providers/Microsoft.Authorization/locks/lock-f1",
    "level": "CanNotDelete" },
  { "id": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f1-lab/providers/Microsoft.Storage/storageAccounts/stfake/providers/Microsoft.Authorization/locks/lock-st",
    "level": "ReadOnly" }
]</code></pre>
<p>With the Part A solution, <code>node audit-real.mjs actual.sample.json locks.sample.json ./foundation.solution.mjs</code> prints (real run on the authoring machine). Notice that the second lock sits on a storage account, not on a group, so <code>audit-real</code> does not count it as "group locked":</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc hai tệp JSON bạn đưa vào, áp luật của plan.json
OK  rg-labflow-f1-lab
OK  rg-labflow-f1-prod    [CanNotDelete]
XEM rg-labflow-f1-bad     thiếu tag: costCenter | policy: DENY
1/3 nhóm cần xem
exit 1</div>
<p>Real Azure CLI help only (not signed in; "đoạn trích" means excerpt, that is, only the needed part is copied):</p>
<div class="out">azure-cli 2.93.0
$ az group create --help
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
                                               Use '' to clear existing tags.
$ az lock create --help
    --lock-type -t  [Required] : The type of lock restriction.  Allowed values: CanNotDelete,
                                 ReadOnly.
$ az lock list --help
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.
$ az monitor activity-log list --help
    --offset            : Time offset of the query range, in ##d##h format.  Default: 6h.
$ az group delete --help
    --yes -y                                 : Do not prompt for confirmation.</div>
<p>The create-and-check commands. Save them as <code>lab.sh</code>, run <code>chmod +x lab.sh</code>, then <code>./lab.sh &lt;your-owner-value&gt;</code> in Git Bash, WSL, macOS or Linux. The <code>owner</code> value is a name you choose yourself, not an e-mail address:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 1.6, Part B: three empty resource groups, one lock, then audit the real thing.
# Needs az login and the budget from lesson 0.1. Usage: ./lab.sh &lt;your-owner-tag&gt;
set -euo pipefail

owner="&#36;{1:?usage: lab.sh &lt;your-owner-tag&gt;}"

az account show --query name --output tsv

az group create --name rg-labflow-f1-lab --location southeastasia &#92;
  --tags owner="$owner" environment=lab costCenter=learning
az group create --name rg-labflow-f1-prod --location southeastasia &#92;
  --tags owner="$owner" environment=prod costCenter=learning
az group create --name rg-labflow-f1-bad --location eastus &#92;
  --tags owner="$owner" environment=lab

az lock create --name lock-f1 --lock-type CanNotDelete --resource-group rg-labflow-f1-prod

az group list &#92;
  --query "[?starts_with(name,'rg-labflow-f1-')].{name:name,location:location,tags:tags}" &#92;
  --output json &gt; actual.raw.json
az lock list --query "[].{id:id, level:level}" --output json &gt; locks.raw.json
node audit-real.mjs actual.raw.json locks.raw.json || echo "audit found items to look at (expected: the bad group)"

az group delete --name rg-labflow-f1-prod --yes || echo "refused, as expected: the group is locked"
az monitor activity-log list --resource-group rg-labflow-f1-prod --offset 1h --max-events 20 &#92;
  --query "[].{operation:operationName.value, status:status.value}" --output table</code></pre>
<p>This file passed <code>shellcheck</code> (a tool that catches shell script mistakes) on the authoring machine:</p>
<div class="out">shellcheck 0.11.0 lab.sh
exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for the course) — on your machine you should see:</strong> the three <code>az group create</code> commands return JSON whose <code>provisioningState</code> is <code>Succeeded</code>; the lock command returns JSON whose <code>level</code> is <code>CanNotDelete</code>; <code>audit-real.mjs</code> prints <code>OK</code> for <code>rg-labflow-f1-lab</code>, <code>OK</code> with <code>[CanNotDelete]</code> for <code>rg-labflow-f1-prod</code>, and <code>XEM</code> for <code>rg-labflow-f1-bad</code> with a missing tag and "policy: DENY" (because it sits in <code>eastus</code>); the <code>az group delete</code> of the prod group is refused with an error that mentions the lock (if it SUCCEEDS instead, the lock does not exist yet — stop and run <code>az lock list</code>; the group was empty so nothing is lost); the activity log table lists a few recent operations on the prod group, or is empty if the log has not caught up (it lags a few minutes, run it again later). The <code>-bad</code> group is created even though <code>audit-real</code> calls it DENY: if your subscription has no Azure Policy assigned, nothing really refuses it — that is why lesson 1.5 exists. And even when assigned: on real Azure you must assign exactly the two resource-group policies ("Allowed locations for resource groups" and "Require a tag on resource groups") for the <code>-bad</code> group (and the <code>thunghiem.</code> group) to be blocked; the "Allowed locations" and "Require a tag on resources" versions apply only to resources, so using them by mistake leaves the group still creatable. <strong>Done when:</strong> the first three are true.</p></div>
<p>PowerShell (the Windows shell) writes loops, variables and redirection differently; Windows PowerShell 5.1 also writes files as UTF-16, which a script reading UTF-8 sees as garbage. So use Git Bash or WSL for the block above.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — committing raw evidence.</strong> <code>actual.raw.json</code> and <code>locks.raw.json</code> hold the full address of resources, including the subscription ID. Not a password, but on a real project it is the client's information. Add <code>*.raw.json</code> and <code>node_modules/</code> to <code>.gitignore</code> BEFORE the first <code>git add</code>. Never copy the <code>~/.azure</code> folder (where Azure CLI keeps your session) into a repo.</p></div>

<h3>🛠 Project milestone 1 — hand in the correspondence map and the foundation of your topic</h3>
<p>The deliverable is the LabFlow repo (or the topic you registered) containing <code>moc1.yml</code>, next to the <code>README.md</code> you already have from Milestone 0. The card has two parts: the <strong>map</strong>, which sets each part of your CURRENT infrastructure beside the AWS service and the Azure service that correspond to it (lesson 1.1), and the <strong>foundation</strong>: groups, tags, locks, budget (lessons 1.2–1.5). The checker uses the Part A functions to check the names and tags in your card.</p>
<table>
<thead><tr><th>Topic</th><th>Add to the map (besides the common rows) and watch for</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>sensors sending data; the queue for booking notifications</td></tr>
<tr><td>Library</td><td>sending e-mail reminders to return books; storage for book cover images</td></tr>
<tr><td>Small shop</td><td>payment gateway (test keys only); storage for product images</td></tr>
<tr><td>Submission and grading</td><td>where submitted files are stored; the automatic grading queue</td></tr>
<tr><td>SWP391 team project / your own topic</td><td>list them yourself; ask the team before putting anything in a repo</td></tr>
</tbody>
</table>
<p>The map comes from the infrastructure you really run. For cuongthai.com, rows such as "Next.js web + Express API in Docker Compose on one VPS", "PostgreSQL in a container", "images and video on Cloudflare R2", "secrets in a <code>.env</code> file on the VPS", "Docker images pushed to GHCR" are the right material. The <code>aws</code> and <code>azure</code> columns come from the table in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">lesson 1.1</a>. This is the unfinished card. The pre-filled <code>owner: cuong</code> is only an example: <strong>change <code>cuong</code> to exactly the <code>owner</code> value you tagged in Part B</strong> (the checker only looks for some text, so a made-up name still passes):</p>
<pre><code class="language-yaml">topic: LabFlow
map: []
layout:
  groups:
    - name: rg-labflow-dev-sea
      location: southeastasia
      tags:
        owner: cuong
        environment: lab
        costCenter: ""
locks: []
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90]
  recipientChecked: false
cleanup: ""
askBeforeDelete: ""</code></pre>
<p>A filled-in copy to show the shape. Save it as <code>moc1.example.yml</code> (the Practice section uses it). Its names and <code>owner</code> are fake — do not copy them into your card:</p>
<pre><code class="language-yaml">topic: LabFlow
map:
  - part: web + API
    now: Docker Compose on one VPS
    aws: Elastic Beanstalk
    azure: App Service
    kind: A
    differs: you pay for the App Service plan (the machines), not per app
  - part: database
    now: PostgreSQL container
    aws: RDS
    azure: Azure Database for PostgreSQL
    kind: B
    differs: each database engine is its own Azure service, with its own settings
  - part: uploads
    now: Cloudflare R2
    aws: S3
    azure: Blob Storage
    kind: B
    differs: one bucket becomes a storage account plus a container inside it
  - part: secrets
    now: .env file on the VPS
    aws: Secrets Manager
    azure: Key Vault
    kind: B
    differs: keys, certificates and secrets share one vault; permissions must be split
  - part: image registry
    now: GHCR
    aws: ECR
    azure: Azure Container Registry
    kind: A
    differs: the registry name is global, letters and digits only
  - part: grouping
    now: one folder on the server
    aws: Resource Groups
    azure: resource group
    kind: C
    differs: deleting an Azure resource group deletes everything inside it
layout:
  groups:
    - name: rg-labflow-dev-sea
      location: southeastasia
      tags: { owner: cuong, environment: lab, costCenter: learning }
    - name: rg-labflow-prod-sea
      location: southeastasia
      tags: { owner: cuong, environment: prod, costCenter: learning }
locks:
  - { group: rg-labflow-prod-sea, level: CanNotDelete }
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90, forecast-100]
  recipientChecked: true
cleanup: az group delete --name rg-labflow-dev-sea
askBeforeDelete: mentor</code></pre>
<p>The checker <code>check-moc1.mjs</code> (a course convention, not an Azure tool). It reads the card with <code>js-yaml</code>, then calls <code>nameProblems</code> and <code>missingTags</code> from your own <code>foundation.mjs</code> — so Milestone 1 passes only when Part A is right:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const [cardFile = 'moc1.yml', foundationFile = './foundation.mjs'] = process.argv.slice(2);
const { nameProblems, missingTags } = await import(pathToFileURL(resolve(foundationFile)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));
const text = readFileSync(cardFile, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

// 1. the map: at least 6 rows, each with a kind A-D and a concrete difference
const map = card.map ?? [];
need(map.length &gt;= 6, 'map: cần ít nhất 6 dòng (có ' + map.length + ')');
const traps = [
  { aws: 'Resource Groups', kind: 'C', say: 'resource group của Azure là thùng chứa bắt buộc: kiểu C' },
  { aws: 'S3', kind: 'B', say: 'một bucket thành storage account + container: kiểu B' },
  { aws: 'Secrets Manager', kind: 'B', say: 'Key Vault gom khoá, chứng chỉ, bí mật: kiểu B' },
];
for (const row of map) {
  const who = row.part ?? '(thiếu part)';
  need(['A', 'B', 'C', 'D'].includes(row.kind), 'map ' + who + ': kind phải là A, B, C hoặc D');
  need(String(row.differs ?? '').trim().length &gt;= 20, 'map ' + who + ': "differs" quá ngắn, hãy ghi một khác biệt cụ thể');
  need(row.azure &amp;&amp; row.now, 'map ' + who + ': thiếu now hoặc azure');
  for (const t of traps.filter((x) =&gt; x.aws === row.aws)) need(row.kind === t.kind, 'map ' + who + ': ' + t.say);
}

// 2. the layout: reuse the Part A functions on your own names and tags
const groups = card.layout?.groups ?? [];
need(groups.length &gt;= 2, 'layout.groups: cần ít nhất 2 nhóm (lab và prod)');
for (const g of groups) {
  need(String(g.name ?? '').startsWith('rg-labflow-'), 'nhóm ' + g.name + ': tên bắt đầu bằng rg-labflow-');
  for (const p of nameProblems('resourceGroup', String(g.name ?? ''))) errors.push('nhóm ' + g.name + ': tên: ' + p);
  const miss = missingTags(g, plan.requiredTags);
  if (miss.length) errors.push('nhóm ' + g.name + ': thiếu tag ' + miss.join(', '));
  const allowed = plan.policies.find((p) =&gt; p.locations).locations;
  need(allowed.includes(g.location), 'nhóm ' + g.name + ': location ' + g.location + ' không nằm trong ' + allowed.join(', '));
}
need(groups.some((g) =&gt; g.tags?.environment === 'lab'), 'layout: cần một nhóm environment=lab để dọn bằng một lệnh');
for (const g of groups.filter((x) =&gt; x.tags?.environment === 'prod')) {
  need((card.locks ?? []).some((l) =&gt; l.group === g.name &amp;&amp; l.level === 'CanNotDelete'), 'nhóm prod ' + g.name + ': chưa có lock CanNotDelete trong locks');
}

// 3. budget, cleanup, who to ask
const alerts = card.budget?.alerts ?? [];
need(alerts.filter((a) =&gt; a.startsWith('actual-')).length &gt;= 2, 'budget.alerts: cần 2 ngưỡng actual');
need(alerts.some((a) =&gt; a.startsWith('forecast-')), 'budget.alerts: cần 1 ngưỡng forecast');
need(card.budget?.recipientChecked === true, 'budget.recipientChecked: chưa kiểm người nhận');
need((card.cleanup ?? '').startsWith('az group delete '), 'cleanup: ghi lệnh az group delete');
need(String(card.askBeforeDelete ?? '').trim(), 'askBeforeDelete: ghi vai trò hoặc tên người phải hỏi trước khi xoá');

// 4. no personal data in the file
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log('kiểm ' + cardFile);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? 'CHƯA ĐẠT: ' + errors.length + ' lỗi' : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Real run on the authoring machine, first on the unfinished card, then on the example card (<code>exit</code> added by the machine; "CHƯA ĐẠT: 7 lỗi" means "not passed: 7 errors"):</p>
<div class="out">kiểm moc1.yml
  - map: cần ít nhất 6 dòng (có 0)
  - layout.groups: cần ít nhất 2 nhóm (lab và prod)
  - nhóm rg-labflow-dev-sea: thiếu tag costCenter
  - budget.alerts: cần 1 ngưỡng forecast
  - budget.recipientChecked: chưa kiểm người nhận
  - cleanup: ghi lệnh az group delete
  - askBeforeDelete: ghi vai trò hoặc tên người phải hỏi trước khi xoá
CHƯA ĐẠT: 7 lỗi
exit 1</div>
<div class="out">kiểm moc1.example.yml
ĐẠT
exit 0</div>
<p>The checker only reads files. It does not know whether the budget really exists: <code>recipientChecked: true</code> is your own statement, so set it only after you have looked. It also enforces only three "traps" from lesson 1.1 (resource group is kind C; S3 and Secrets Manager are kind B); you are responsible for re-reading the other rows.</p>

<h3>Part C — let the pipeline grade it again</h3>
<p>Green on your machine is not enough; someone else has to be able to repeat it. This <code>azure-pipelines.yml</code> <em>replaces</em> the file from lab 0.2 and adds two steps:</p>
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
  - script: node check.mjs ./audit.mjs
    displayName: Lab 0 rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card
  - script: node check-foundation.mjs ./foundation.mjs
    displayName: Lab 1 rules
  - script: node check-moc1.mjs moc1.yml
    displayName: Milestone 1 card</code></pre>
<p>Read back with js-yaml to confirm the indentation (real run):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci
step 3: node check.mjs ./audit.mjs
step 4: node check-moc0.mjs moc0.yml
step 5: node check-foundation.mjs ./foundation.mjs
step 6: node check-moc1.mjs moc1.yml</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">Trigger</span><span class="lz-d">Pushing to <code>main</code> starts the pipeline.</span></div>
  <div class="lz-step"><span class="lz-k">agent</span><span class="lz-t">Node 22 + npm ci</span><span class="lz-d">A clean machine with only what is in the repo.</span></div>
  <div class="lz-step"><span class="lz-k">gates 1–2</span><span class="lz-t">Lab 0</span><span class="lz-d">The access checker and the Milestone 0 card, as last week.</span></div>
  <div class="lz-step"><span class="lz-k">gates 3–4</span><span class="lz-t">Lab 1</span><span class="lz-d">The five functions and the Milestone 1 card. A non-zero exit code turns the whole run red.</span></div>
</div>
<pre><code class="language-bash"># LabFlow was cloned in lesson 0.1: only fetch the latest
git -C LabFlow switch main
git -C LabFlow pull

# from the azure-lab folder, after both checkers pass on your machine
cp foundation.mjs plan.json check-foundation.mjs check-moc1.mjs moc1.yml azure-pipelines.yml LabFlow/
printf '*.raw.json&#92;n' &gt;&gt; LabFlow/.gitignore
git -C LabFlow add .
git -C LabFlow status          # read the list before committing
git -C LabFlow commit -m "feat: milestone 1 foundation checks"
git -C LabFlow push</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> <code>git status</code> lists no <code>.raw.json</code> file; the push starts a pipeline run with the six steps in the order above. A message about missing parallel jobs (running in parallel has not been granted to the organization) concerns the agent grant described in lesson 0.1: still run both checkers on your machine and write the reason into the card as in lab 0.2. <strong>Done when:</strong> the run is green, or both local checks exit with 0 and the card in the repo states the real reason.</p></div>

<h3>Clean up and close Milestone 1</h3>
<p>The group <code>rg-labflow-f1-prod</code> is locked — on purpose. Remove the lock first, then delete by hand and read the group name carefully before you confirm. The other two groups carry the tag <code>environment=lab</code>, so they go through the <code>lab-down.sh</code> of lesson 0.1:</p>
<pre><code class="language-bash">az lock delete --name lock-f1 --resource-group rg-labflow-f1-prod
az group delete --name rg-labflow-f1-prod      # do not add --yes; read the name, then type y
./lab-down.sh rg-labflow-f1-lab
./lab-down.sh rg-labflow-f1-bad
az group exists --name rg-labflow-f1-lab
az group exists --name rg-labflow-f1-prod
az group exists --name rg-labflow-f1-bad</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for the course) — on your machine you should see:</strong> each delete asks for confirmation; the last three <code>exists</code> commands return <code>false</code>. <strong>Done when:</strong> all three are <code>false</code>. Keep the budget and the Azure DevOps organization for later chapters.</p></div>
<div class="callout ok"><p><strong>🎯 Done when:</strong> <code>node check-foundation.mjs ./foundation.mjs</code> prints <code>22/22 đạt</code> ("đạt" means passed); <code>node check-moc1.mjs moc1.yml</code> prints <code>ĐẠT</code>; the repo has <code>moc1.yml</code> and no <code>.raw.json</code> file; all three <code>az group exists</code> return <code>false</code>.</p></div>

<h3>Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Checked by</th><th>Points</th></tr></thead>
<tbody>
<tr><td><code>nameProblems</code> and <code>missingTags</code> correct, including unknown types and null tags</td><td>cases 1a–1f, 2a–2c</td><td>2</td></tr>
<tr><td><code>lockVerdict</code> correct in both directions: a lock on a child blocks deleting the parent, a sibling group is not blocked</td><td>cases 3a–3g</td><td>2</td></tr>
<tr><td><code>policyVerdict</code> and <code>dryRunDelete</code></td><td>cases 4a–4d, 5a–5b</td><td>2</td></tr>
<tr><td>Three tagged groups, a lock that stops the prod delete, cleaned up</td><td>the <code>[CanNotDelete]</code> line in <code>audit-real</code> + three <code>false</code></td><td>1</td></tr>
<tr><td>The map in the card: at least 6 rows, sensible kinds A–D, a concrete "differs"</td><td><code>check-moc1.mjs</code> + another person understands it</td><td>2</td></tr>
<tr><td>Budget has thresholds and recipients</td><td>screenshot with the e-mail masked, or why your offer lacks Budgets</td><td>0.5</td></tr>
<tr><td>Repo and pipeline (or a clear reason); no raw files</td><td>run link or note</td><td>0.5</td></tr>
</tbody>
</table>
<p>The lab scores zero if the repo contains a password, token (a sign-in session ticket) or key: removing it from history is not enough, you must revoke and replace what leaked.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add a third effect to <code>policyVerdict</code> — <code>modify</code> (add the tag automatically) — and write the test case before changing the code. Lesson 1.5 explains when <code>modify</code> needs a managed identity.</li>
<li>Give <code>audit-real.mjs</code> a "still costing" column by reading <code>az resource list</code> for each group. Print only; do not wire it to a delete command.</li>
<li>Write the budget of Milestone 1 as a Bicep file like <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>, then compare it with <code>az deployment group what-if</code> on your machine (Bicep is taught properly in chapter 10; this command creates nothing).</li>
</ul>

<h3>Compared with cuongthai.com — and when you do not need this yet</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, deploys by script and keeps secrets in a <code>.env</code> file on the server. With one operator, a "resource group" is just a folder, a "tag" is the folder name and a "lock" is you remembering not to run <code>rm -rf</code>. The spirit of this lab is already there: after the 502 of 18/08/2026 the site added a check before pushing, and it has a smoke test after each deploy that counts a route returning 404 as a failed deploy. <code>check-foundation.mjs</code> in a pipeline is the same kind of gate: a door guarded by a machine, not by memory. A foundation with owner tags, locks and region rules starts to pay off when several people create resources and money is charged by usage. With one flat-price VPS and one person, the map in Milestone 1 is still worth doing — because it is the work you must do when a project changes infrastructure.</p>

<h3>How it is done at a company</h3>
<ul>
<li>An intern usually gets Reader or Contributor on ONE resource group in the client's tenant. The first job is reading and listing, not cleaning.</li>
<li>Every resource carries owner, environment and cost-code tags; Azure Policy enforces it (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>). Policy is usually switched on in report mode first, block mode later.</li>
<li>Production groups carry a <code>CanNotDelete</code> lock; whoever wants it removed goes through a request with an approver. A lock does not replace backups: it does not cover the data inside.</li>
<li>Access is granted to groups, not to individuals; pipelines use a service connection with workload identity federation (no stored password) — chapter 9.</li>
<li>Names follow one shared formula, checked by script or Policy before creation; the AWS ↔ Azure correspondence map lives in the team wiki so newcomers can read it in their first week.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern) "You are asked to clean up a resource group. What do you check before deleting?"</strong><br>Sample answer: look at the owner and environment tags, list the resources inside, see whether a lock exists, ask the group's owner; deleting the group deletes everything inside and cannot be undone.<br>Follow-up: "With a <code>CanNotDelete</code> lock, is the data in a blob safe?" — Not really: the lock covers the control plane, and deleting a blob is a data-plane operation, so it still passes.<br>Common mistake: answering with <code>az group delete --yes</code>, or believing a lock is a backup.</p>
<p><strong>2. (Fresher) "If you put a costCenter tag on a resource group, do the resources inside get it automatically? How do you force every resource to have it?"</strong><br>Sample answer: no, tags do not flow down; use Azure Policy (audit to measure, then deny, or <code>modify</code> to add the tag automatically), and you can turn on tag inheritance for cost reports.<br>Follow-up: "Why switch on <code>audit</code> before <code>deny</code>?" — <code>deny</code> does not touch resources that already exist, it only blocks new creates/updates; to fix old ones you must run a remediation task (with <code>modify</code>/<code>deployIfNotExists</code>) or fix them by hand. And <code>deny</code> blocks legitimate work too if the rule is wrong; read the <code>audit</code> report first, then block.<br>Common mistake: turning on deny at once on a subscription that is already running.</p>
<p><strong>3. (1–2 years) "How do RBAC, Policy and locks differ? Give one example where all three take part."</strong><br>Sample answer: RBAC decides who may do what; Policy decides which configurations may exist; a lock blocks changes or deletes whatever the role. Example: a Contributor creates a storage account (RBAC allows it), in a strange region Policy refuses it, and the prod storage has a lock so nobody deletes it by mistake.<br>Follow-up: "Who can remove a lock?" — someone with the permission <code>Microsoft.Authorization/locks/*</code>; among the built-in roles that is Owner and User Access Administrator, not Contributor.<br>Common mistake: saying "Owner can delete anything" and forgetting the lock must be removed first.</p>
<p><strong>4. (3+ years) "How do you keep the foundation configuration from drifting after a year of many people editing?"</strong><br>Sample answer: describe the foundation as code (Bicep or Terraform) in a repo, changed by pull request; Policy keeps the guard rails; the pipeline runs checks and a what-if before applying; the compliance report tracks drift.<br>Follow-up: "Policy is on but old resources still violate it — why?" — Policy does not delete what exists; you need the compliance report and fix them step by step, or run a remediation task for the effects that support it (<code>modify</code>, <code>deployIfNotExists</code>).<br>Common mistake: treating the portal as the source of truth.</p>

<h3>✅ Reference solution (read after you have tried)</h3>
<p>One way to do it, not the only one. Save it as <code>foundation.solution.mjs</code>:</p>
<pre><code class="language-javascript">// Rules of a SUBSET of learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules
const NAME_RULES = {
  resourceGroup: { min: 1, max: 90, re: /^[&#92;p{L}&#92;p{N}_().-]*[&#92;p{L}&#92;p{N}_()-]$/u },
  storageAccount: { min: 3, max: 24, re: /^[a-z0-9]+$/ },
  keyVault: { min: 3, max: 24, re: /^[a-zA-Z](?!.*--)[a-zA-Z0-9-]*[a-zA-Z0-9]$/ },
  containerRegistry: { min: 5, max: 50, re: /^[a-zA-Z0-9]+$/ },
};

// Problems with a resource name. Empty array = the name is fine.
export function nameProblems(type, name) {
  const rule = NAME_RULES[type];
  if (!rule) return ['unknown type: ' + type]; // never say "fine" about what you cannot check
  const problems = [];
  if (name.length &lt; rule.min || name.length &gt; rule.max) {
    problems.push('length ' + name.length + ', allowed ' + rule.min + '-' + rule.max);
  }
  if (!rule.re.test(name)) problems.push('characters or shape not allowed');
  return problems;
}

// Required tags that THIS item does not carry itself (item.tags may be null).
export function missingTags(item, required) {
  const own = item.tags ?? {};
  return required.filter((t) =&gt; !String(own[t] ?? '').trim());
}

const under = (child, parent) =&gt; child === parent || child.startsWith(parent + '/');

// null when the request may pass; otherwise the lock { scope, level } that stops it.
export function lockVerdict(locks, { plane, method, scope }) {
  if (plane === 'data') return null;      // locks only cover the control plane
  if (method === 'GET') return null;      // reading is never blocked
  if (method === 'DELETE') {
    // a lock on the target, on a parent, or on anything inside the target stops a delete
    return locks.find((l) =&gt; under(scope, l.scope) || under(l.scope, scope)) ?? null;
  }
  // any other write (PUT, PATCH, POST): only ReadOnly stops it, on the target or a parent
  return locks.find((l) =&gt; l.level === 'ReadOnly' &amp;&amp; under(scope, l.scope)) ?? null;
}

// 'DENY' | 'AUDIT' | 'ALLOW' for creating one group or resource.
export function policyVerdict(policies, item) {
  const effects = [];
  for (const p of policies) {
    if (p.locations &amp;&amp; item.location !== 'global' &amp;&amp; !p.locations.includes(item.location)) {
      effects.push(p.effect);
    }
    if (p.tag &amp;&amp; !String((item.tags ?? {})[p.tag] ?? '').trim()) effects.push(p.effect);
  }
  if (effects.includes('deny')) return 'DENY';
  if (effects.includes('audit')) return 'AUDIT';
  return 'ALLOW';
}

// Preview of "delete this group": which resources go, and which lock stops it.
export function dryRunDelete(plan, groupName) {
  const group = plan.groups.find((g) =&gt; g.name === groupName);
  return {
    resources: group.resources.map((r) =&gt; r.name),
    blockedBy: lockVerdict(plan.locks, { plane: 'control', method: 'DELETE', scope: '/' + groupName }),
  };
}</code></pre>
<p>Run <code>node check-foundation.mjs ./foundation.solution.mjs</code> (real run):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
PASS  1a tên nhóm hợp lệ
PASS  1b tên nhóm kết thúc bằng dấu chấm
PASS  1c storage account có dấu gạch
PASS  1d storage account hợp lệ
PASS  1e key vault dài 28 ký tự
PASS  1f loại lạ: không được nói "ổn"
PASS  2a tag của nhóm không tính cho tài nguyên
PASS  2b tags là null
PASS  2c giá trị trống coi như thiếu
PASS  3a đọc (GET) luôn qua
PASS  3b xoá nhóm có CanNotDelete
PASS  3c sửa tài nguyên có ReadOnly
PASS  3d CanNotDelete không cấm sửa
PASS  3e mặt phẳng dữ liệu không bị khoá
PASS  3f xoá nhóm cha khi con bị khoá
PASS  3g nhóm hàng xóm tên gần giống không bị khoá
PASS  4a region ngoài danh sách
PASS  4b global được miễn luật region
PASS  4c thiếu costCenter thì chỉ báo
PASS  4d vừa sai region vừa thiếu tag: chặn thắng báo
PASS  5a xem trước xoá nhóm prod
PASS  5b xem trước xoá nhóm dev
22/22 đạt
exit 0</div>
<p>And <code>node report-foundation.mjs ./foundation.solution.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc plan.json
OK  rg-labflow-dev-sea
OK  stlabflowdev01
XEM st-labflow-dev                tên: characters or shape not allowed
XEM kv-labflow-dev-southeastasia  tên: length 28, allowed 3-24
XEM crlabflowdev01                thiếu tag: environment, costCenter | policy: DENY
    xoá nhóm này sẽ mất 4 tài nguyên; không lock nào chặn
OK  rg-labflow-prod-sea
XEM stlabflowprod01               thiếu tag: costCenter | policy: AUDIT
OK  kv-labflow-prod
    xoá nhóm này sẽ mất 2 tài nguyên; BỊ CHẶN bởi CanNotDelete tại /rg-labflow-prod-sea
OK  rg-labflow-prod-sea-dr
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
XEM thunghiem.                    tên: characters or shape not allowed | thiếu tag: owner, environment, costCenter | policy: DENY
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
5 mục cần xem</div>
<p>The answer to your lead from this review: five items to fix before anything is created. Two names break the rules (<code>st-labflow-dev</code> has hyphens; <code>kv-labflow-dev-southeastasia</code> is 28 characters — lesson 1.2 already suggested <code>kv-labflow-dev-sea</code>); a registry in <code>eastus</code> is missing two tags and Policy would block it; a prod storage account lacks <code>costCenter</code> (Policy only reports, but the client will ask); and the group <code>thunghiem.</code> is wrong in name, region and tags all at once. The prod group already has a lock, so a deletion by mistake is blocked; the <code>-dr</code> group has no lock yet — ask whether it needs one. "Nothing found" here means "the rules in this lesson did not catch an error", not "Azure confirmed it".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Use <code>foundation.solution.mjs</code> or your own version that scores 22/22. Copy <code>moc1.example.yml</code> to <code>moc1.test.yml</code> (<code>cp moc1.example.yml moc1.test.yml</code>). In the copy, change <code>kind: C</code> of the <code>grouping</code> row to <code>kind: A</code>. <em>Predict</em> the result before running <code>node check-moc1.mjs moc1.test.yml ./foundation.solution.mjs</code>.</li>
<li>Copy a clean version from <code>moc1.example.yml</code> again, then delete the lock line of the prod group (turn the <code>locks:</code> part into <code>locks: []</code>). Predict again, run again.</li>
<li>Copy a clean version once more and change the <code>location</code> of the dev group to <code>eastus</code>. Predict, then run.</li>
<li>Delete the copy with <code>rm moc1.test.yml</code> and write three sentences to your lead: which mistakes Policy would really block, which it would only report, and why the prod group still needs a lock when RBAC already exists.</li>
</ol>
<p>The result of the three runs (real run on the authoring machine; "bước" means step, "đổi" means change):</p>
<div class="out">--- bước 1: đổi kind của dòng grouping từ C sang A
kiểm moc1.test.yml
  - map grouping: resource group của Azure là thùng chứa bắt buộc: kiểu C
CHƯA ĐẠT: 1 lỗi
--- bước 2: bỏ lock của nhóm prod
kiểm moc1.test.yml
  - nhóm prod rg-labflow-prod-sea: chưa có lock CanNotDelete trong locks
CHƯA ĐẠT: 1 lỗi
--- bước 3: chuyển nhóm dev sang eastus
kiểm moc1.test.yml
  - nhóm rg-labflow-dev-sea: location eastus không nằm trong southeastasia
CHƯA ĐẠT: 1 lỗi</div>
<p><strong>Done when:</strong> each step prints exactly one error (<code>CHƯA ĐẠT: 1 lỗi</code>), matching the lines above; the untouched example card still prints <code>ĐẠT</code>.</p></div>
<p>Next lesson: <a href="/courses/azure-devops/learn?lessonSlug=azd-1-7-quiz">1.7 — Chapter 1 quiz</a>. After that comes chapter 2 — identity, starting with <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1 Microsoft Entra ID</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Resource group</span><span class="v">The mandatory container for Azure resources; deleting the group deletes everything inside.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">A name-value pair on a group or resource; it does not flow from the group down to the resources.</span></div>
<div class="kv"><span class="k">Lock</span><span class="v"><code>CanNotDelete</code> blocks deletes, <code>ReadOnly</code> blocks changes too; only the control plane.</span></div>
<div class="kv"><span class="k">Azure Policy</span><span class="v">A rule Azure enforces; <code>audit</code> only reports, <code>deny</code> refuses at creation.</span></div>
<div class="kv"><span class="k">Dry run</span><span class="v">Previewing the consequences of a command without carrying it out.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">Where a rule or permission applies; a child sits after the slash of its parent.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">0 means success; anything else turns a pipeline step red.</span></div>
<div class="kv"><span class="k">Milestone</span><span class="v">The deliverable of each chapter, chained into the LabFlow-on-Azure project.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A foundation drawing can be checked by machine: names right for each type, tags on the resource itself, regions in the list, locks in the right place.</li>
<li>A lock blocks deleting the parent when a child is locked, and does not block a sibling group: compare addresses segment by segment, not by leading letters.</li>
<li>Policy: <code>audit</code> to measure, <code>deny</code> to block; when both are violated, block wins.</li>
<li>A checker that shows green while checking nothing is the most dangerous kind; see it go red in the right places before you trust it.</li>
<li>Milestone 1 is your own infrastructure set beside AWS and Azure, with a foundation checked by functions you wrote.</li>
<li>For real resources: budget first, a separate tagged group, a lock on prod, and one clean-up command.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lock resources to prevent changes</span><span class="lc-sub">The two lock levels, inheritance, and what locks do not block.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Naming rules and restrictions</span><span class="lc-sub">Length, characters and uniqueness scope for each resource type.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Use tags to organize Azure resources</span><span class="lc-sub">Tag limits, and the fact that tags are not inherited.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">What is Azure Policy?</span><span class="lc-sub">Definitions, assignments, effects and compliance reports.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">The official comparison to fill in the aws and azure columns of Milestone 1.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines YAML schema</span><span class="lc-sub">trigger, pool, steps and tasks in the pipeline file.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Lab và mốc dự án</span>
<h2>Dựng "nền" cho LabFlow trên Azure: bản đồ, tên, tag, khoá và luật — để máy kiểm bản vẽ trước khi ai tạo gì thật</h2>
<p class="lead">Lab này gộp năm bài của chương 1 thành một việc giống tuần đầu đi làm: vẽ cái nền cho LabFlow trên Azure rồi viết bộ kiểm để máy trả lời "bản vẽ này có đáng tạo không". Phần A làm trên máy bạn, không cần tài khoản. Phần B kiểm trên tài khoản Azure của bạn. Phần C đưa bộ kiểm lên pipeline của Azure DevOps. Cuối cùng bạn nộp Mốc dự án 1: bản đồ đối chiếu hạ tầng LabFlow với Azure.</p>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến). Trưởng nhóm nhắn: "Tuần sau LabFlow tạo môi trường đầu tiên trên Azure. Trước khi ai bấm tạo gì, em vẽ cho anh cái nền: có những resource group (nhóm tài nguyên — thùng chứa một dự án) nào, đặt tên và gắn tag (nhãn) ra sao, nhóm nào phải khoá, luật nào chặn region lạ. Anh muốn máy kiểm được, không đọc bằng mắt. Thứ Sáu anh duyệt."</p>
<p>Liên tưởng đời thường: trước khi khuân đồ vào nhà mới, bạn vẽ bản vẽ phòng và đi kiểm phòng cháy. Sửa một nét bút trên giấy rẻ hơn đục tường rất nhiều. Ở Azure cũng vậy: sửa một dòng trong tệp kế hoạch rẻ hơn tạo nhầm rồi xoá nhầm.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết bộ kiểm bản vẽ</span><span class="lz-d">Năm hàm Node trên tệp kế hoạch <code>plan.json</code>: tên, tag, khoá, luật, xem trước khi xoá.</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Kiểm đồ thật</span><span class="lz-d">Ba resource group rỗng trên tài khoản của bạn, một lock, rồi cho bộ kiểm đọc kết quả thật.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 1</span><span class="lz-t">Thẻ <code>moc1.yml</code></span><span class="lz-d">Bản đồ đối chiếu hạ tầng LabFlow với Azure, cộng nền đã kiểm.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Pipeline kiểm lại</span><span class="lz-d">Đẩy lên kho LabFlow, để pipeline chạy lại bốn bộ kiểm, rồi dọn.</span></div>
</div>

<h3>Bạn mang gì từ năm bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở yêu cầu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">1.1 Bản đồ AWS ↔ Azure</a></td><td>Mỗi cặp dịch vụ thuộc một kiểu: A gần 1–1, B chia lại việc, C chỉ giống tên, D không có cặp. Kiểu quyết định bạn phải cẩn thận tới đâu.</td><td>7 (Mốc 1)</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2 Tenant, subscription, resource group</a></td><td>Resource group là đơn vị vòng đời; mỗi loại tài nguyên có luật tên riêng; tag KHÔNG tự chảy từ nhóm xuống tài nguyên.</td><td>1, 2, 5</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3 Azure Resource Manager</a></td><td>Lock có hai mức (<code>CanNotDelete</code>, <code>ReadOnly</code>), kế thừa xuống tài nguyên con, chỉ áp lên mặt phẳng điều khiển; <code>az</code> trả JSON, <code>--query</code> là cái rây.</td><td>3, 5, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 Tính tiền và ngân sách</a></td><td>Ngân sách chỉ báo, không phanh; tài nguyên mồ côi vẫn tính tiền.</td><td>6, 7</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Quản trị: Policy, lock, tag</a></td><td>Policy có effect <code>audit</code> (chỉ báo) và <code>deny</code> (chặn); bật dần từ báo sang chặn; RBAC, Policy, lock trả lời ba câu hỏi khác nhau.</td><td>4</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Bạn biết từ AWS</th><th>Dùng trong lab này</th><th>Chỗ khác</th></tr></thead>
<tbody>
<tr><td>Tag trên tài nguyên + AWS Config để phát hiện thiếu tag</td><td>Tag trên resource group và tài nguyên + Azure Policy</td><td>Policy không chỉ ghi nhận: effect <code>deny</code> từ chối luôn lúc tạo. Tag của nhóm không tự thành tag của tài nguyên. Trên Azure thật, policy cho tài nguyên và policy cho resource group là hai built-in khác nhau.</td></tr>
<tr><td>Resource Groups của AWS (tập hợp theo tag)</td><td>resource group của Azure</td><td>Chỉ giống tên. Ở Azure, nhóm là thùng chứa bắt buộc: xoá nhóm là xoá hết bên trong.</td></tr>
<tr><td>AWS Budgets</td><td>Ngân sách trong Cost Management</td><td>Cả hai mặc định chỉ báo, không tắt gì. Lab này chỉ kiểm xem ngân sách có người nhận chưa.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — Tài khoản AWS an toàn</a>: đặt cảnh báo ngân sách trước khi tạo bất cứ thứ gì, và một ngân sách là cái chuông chứ không phải cái phanh. Lab này không dạy lại; nó chỉ kiểm thẻ Mốc 1 có ghi ngân sách đúng chuẩn đó. Muốn xem bản đồ rộng hơn (AWS, Azure, Google Cloud, Cloudflare, VPS cạnh nhau), đọc thêm <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">AWS 0.6 — Bản đồ cloud</a>.</p></div>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><strong><code>nameProblems(type, name)</code></strong>: trả về mảng lỗi của một tên (mảng rỗng nghĩa là tên ổn). Có bốn loại với luật rút gọn từ trang <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules" target="_blank" rel="noopener">resource-name-rules</a>: <code>resourceGroup</code> (1–90 ký tự, không kết thúc bằng dấu chấm), <code>storageAccount</code> (3–24 ký tự, chỉ chữ thường và số), <code>keyVault</code> (3–24 ký tự, chữ số và dấu gạch, bắt đầu bằng chữ, kết thúc bằng chữ hoặc số, không hai gạch liền), <code>containerRegistry</code> (5–50 ký tự, chữ và số). Lưu ý: tên storage account và key vault phải DUY NHẤT TOÀN CẦU (key vault còn phải duy nhất theo DNS, vì tên thành địa chỉ <code>&lt;tên&gt;.vault.azure.net</code>). Vậy <code>stlabflowdev01</code> đẹp theo luật vẫn có thể trùng tên của một người lạ lúc tạo thật — đây là lỗi hay gặp nhất ở lần tạo đầu tiên. <code>nameProblems</code> chỉ kiểm hình dạng, không biết tên đã có ai dùng chưa; chỉ <code>az storage account check-name --name &lt;tên&gt;</code> mới trả lời được (trả <code>nameAvailable</code> là <code>true</code> hoặc <code>false</code>). Cách phòng: thêm hậu tố ngẫu nhiên hoặc mã dự án vào tên. Loại lạ: trả <code>['unknown type: &lt;loại&gt;']</code> — quy ước an toàn của lab: không bao giờ nói "ổn" về thứ mình không kiểm được.</li>
<li><strong><code>missingTags(item, required)</code></strong>: những tag bắt buộc mà CHÍNH <code>item</code> không mang. <code>item.tags</code> có thể là <code>null</code>. Tag của resource group không tính cho tài nguyên bên trong. Quy ước của lab: giá trị trống (hoặc chỉ có dấu cách) coi như thiếu.</li>
<li><strong><code>lockVerdict(locks, request)</code></strong>: trả <code>null</code> nếu yêu cầu được qua, hoặc lock <code>{ scope, level }</code> đang chặn nó. Luật theo trang <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources" target="_blank" rel="noopener">lock-resources</a> như bài 1.3 đã tóm: mặt phẳng dữ liệu và <code>GET</code> luôn qua; <code>DELETE</code> bị chặn bởi mọi lock nằm trên đích, trên cha của đích, hoặc BÊN TRONG đích; ghi khác (<code>PUT</code>, <code>PATCH</code>, <code>POST</code>) chỉ bị <code>ReadOnly</code> trên đích hoặc trên cha chặn.</li>
<li><strong><code>policyVerdict(policies, item)</code></strong>: trả <code>DENY</code>, <code>AUDIT</code> hoặc <code>ALLOW</code> cho việc tạo một nhóm hoặc tài nguyên. Hai luật trong <code>plan.json</code>: location phải nằm trong danh sách cho phép (bỏ qua <code>global</code>, như luật mẫu ở bài 1.5), và phải có tag <code>costCenter</code>. Mỗi luật có effect riêng; nếu cùng vi phạm, chặn thắng báo. Mô phỏng dùng một luật chung cho cả nhóm và tài nguyên; Azure thật dùng built-in riêng cho nhóm (xem đoạn "Mô phỏng này bỏ qua…" bên dưới).</li>
<li><strong><code>dryRunDelete(plan, groupName)</code></strong>: bản xem trước của lệnh xoá nhóm — trả <code>{ resources, blockedBy }</code>: tên các tài nguyên sẽ mất và lock đang chặn (hoặc <code>null</code>). Đây là hình dạng của câu hỏi "nếu em bấm xoá thì sao" mà bài 1.2 dạy hỏi trước.</li>
<li>Trên tài khoản của bạn: tạo ba nhóm rỗng có tag, một lock, rồi cho <code>audit-real.mjs</code> đọc kết quả thật bằng chính năm hàm của bạn; thử xoá nhóm prod và đọc lỗi.</li>
<li>Điền thẻ <code>moc1.yml</code> (Mốc 1) tới khi bộ kiểm in <code>ĐẠT</code> (tiếng Việt: "đạt").</li>
<li>Đẩy lên kho LabFlow và cho pipeline chạy lại bốn bộ kiểm (hoặc ghi lý do chưa có agent); cuối cùng dọn sạch.</li>
</ol>
<p>Năm hàm của Phần A trả lời cho một tài nguyên sắp tạo theo thứ tự này. Máy kiểm các cửa trước khi bạn gõ lệnh tạo:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên có hợp lệ không? (<code>nameProblems</code>)</div><div class="lz-nsub">Sai tên thì lệnh tạo thất bại; sai ở bản vẽ thì sửa một dòng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tự nó có đủ tag không? (<code>missingTags</code>)</div><div class="lz-nsub">Chỉ tag của chính nó; không mượn tag của nhóm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Policy cho tạo không? (<code>policyVerdict</code>)</div><div class="lz-nsub">DENY thì dừng; AUDIT thì tạo được nhưng bị ghi vào báo cáo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau này sửa hoặc xoá được không? (<code>lockVerdict</code>)</div><div class="lz-nsub">Lock chặn theo loại thao tác, không theo người.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Xoá cả nhóm thì mất gì? (<code>dryRunDelete</code>)</div><div class="lz-nsub">Liệt kê trước khi bấm, và nói lock nào đứng chắn.</div></div></div>
</div>
<p>Bảng luật lock mà <code>lockVerdict</code> phải theo (giả định người gọi đã đủ quyền RBAC; lock là lớp chặn thứ hai, không thay RBAC):</p>
<p>Dòng <code>POST listKeys</code> hay làm người mới ngạc nhiên: <code>POST</code> không có nghĩa là "ghi". Lấy khoá của storage account chỉ để ĐỌC khoá, nhưng Azure gửi nó bằng <code>POST</code> (vì trả về bí mật), nên lock <code>ReadOnly</code> chặn nó dù mục đích chỉ là đọc. Đó là lý do <code>plan.json</code> có yêu cầu "list keys of prod storage": với <code>ReadOnly</code> trên <code>stlabflowprod01</code>, lệnh <code>az storage account keys list</code> thất bại, còn <code>GET</code> xem cấu hình vẫn qua. Mô phỏng này đơn giản hoá: mọi <code>POST</code> bị <code>ReadOnly</code> chặn.</p>
<table>
<thead><tr><th>Yêu cầu</th><th>Lock <code>CanNotDelete</code></th><th>Lock <code>ReadOnly</code></th></tr></thead>
<tbody>
<tr><td>Đọc (<code>GET</code>)</td><td>Qua</td><td>Qua</td></tr>
<tr><td>Sửa hoặc ghi khác (<code>PUT</code>, <code>PATCH</code>, <code>POST</code>) lên đích hoặc con của đích</td><td>Qua</td><td>Chặn</td></tr>
<tr><td>Xoá (<code>DELETE</code>) đích, cha của đích, hoặc cha của một tài nguyên bị khoá</td><td>Chặn</td><td>Chặn</td></tr>
<tr><td><code>POST</code> lấy khoá (<code>listKeys</code>) của storage account</td><td>Qua</td><td>Chặn</td></tr>
<tr><td>Thao tác trên dữ liệu bên trong (xoá một blob, <code>DROP TABLE</code>)</td><td>Qua</td><td>Qua</td></tr>
</tbody>
</table>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Dùng lại thư mục <code>azure-lab</code> dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> và lab 0.2 (đã có <code>package.json</code>, <code>js-yaml@4</code>, <code>lab-down.sh</code>). Tạo các tệp dưới đây trong đó; tên khác hẳn tên ở lab 0.2 nên không đè nhau. Cần Node 22 trở lên. Mọi dữ liệu đều là dữ liệu giả, kể cả tên.</p>
<p><code>plan.json</code> — kế hoạch của LabFlow: tên, tag, region, lock, luật, và vài yêu cầu để thử:</p>
<pre><code class="language-json">{
  "requiredTags": ["owner", "environment", "costCenter"],
  "policies": [
    { "name": "allowed-locations", "effect": "deny", "locations": ["southeastasia"] },
    { "name": "require-costCenter", "effect": "audit", "tag": "costCenter" }
  ],
  "locks": [
    { "scope": "/rg-labflow-prod-sea", "level": "CanNotDelete" },
    { "scope": "/rg-labflow-prod-sea/stlabflowprod01", "level": "ReadOnly" }
  ],
  "groups": [
    {
      "name": "rg-labflow-dev-sea",
      "location": "southeastasia",
      "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" },
      "resources": [
        { "name": "stlabflowdev01", "type": "storageAccount", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" } },
        { "name": "st-labflow-dev", "type": "storageAccount", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" } },
        { "name": "kv-labflow-dev-southeastasia", "type": "keyVault", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "dev", "costCenter": "swp391-nhom4" } },
        { "name": "crlabflowdev01", "type": "containerRegistry", "location": "eastus",
          "tags": { "owner": "cuong" } }
      ]
    },
    {
      "name": "rg-labflow-prod-sea",
      "location": "southeastasia",
      "tags": { "owner": "cuong", "environment": "prod", "costCenter": "swp391-nhom4" },
      "resources": [
        { "name": "stlabflowprod01", "type": "storageAccount", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "prod" } },
        { "name": "kv-labflow-prod", "type": "keyVault", "location": "southeastasia",
          "tags": { "owner": "cuong", "environment": "prod", "costCenter": "swp391-nhom4" } }
      ]
    },
    {
      "name": "rg-labflow-prod-sea-dr",
      "location": "southeastasia",
      "tags": { "owner": "cuong", "environment": "dr", "costCenter": "swp391-nhom4" },
      "resources": []
    },
    {
      "name": "thunghiem.",
      "location": "westeurope",
      "tags": null,
      "resources": []
    }
  ],
  "requests": [
    { "what": "view the web app", "plane": "control", "method": "GET", "scope": "/rg-labflow-prod-sea/app" },
    { "what": "delete the prod group", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-prod-sea" },
    { "what": "change the prod storage", "plane": "control", "method": "PUT", "scope": "/rg-labflow-prod-sea/stlabflowprod01" },
    { "what": "list keys of prod storage", "plane": "control", "method": "POST", "scope": "/rg-labflow-prod-sea/stlabflowprod01" },
    { "what": "delete one blob", "plane": "data", "method": "DELETE", "scope": "/rg-labflow-prod-sea/stlabflowprod01" },
    { "what": "delete the DR group", "plane": "control", "method": "DELETE", "scope": "/rg-labflow-prod-sea-dr" }
  ]
}</code></pre>
<p>Trong dữ liệu này có sẵn vài lỗi cố ý: một storage account tên có dấu gạch, một key vault dài 28 ký tự, một registry ở region ngoài danh sách và thiếu tag, một nhóm tên kết thúc bằng dấu chấm. Địa chỉ trong <code>locks</code> và <code>requests</code> là dạng rút gọn <code>/nhóm/tài-nguyên</code>; địa chỉ thật dài hơn nhiều (<code>/subscriptions/…/resourceGroups/…/providers/…</code>) nhưng cùng nguyên tắc "con nằm sau dấu gạch chéo của cha". Nhóm <code>rg-labflow-prod-sea-dr</code> cố ý có tên bắt đầu giống nhóm prod nhưng KHÔNG nằm trong nó.</p>
<p><code>foundation.mjs</code> — tệp duy nhất bạn sửa ở Phần A:</p>
<pre><code class="language-javascript">// Starter code: fill in the five functions. Do not change their names.

// Problems with a resource name. Empty array = the name is fine.
export function nameProblems(type, name) {
  return []; // TODO 1
}

// Required tags that THIS item does not carry itself (item.tags may be null).
export function missingTags(item, required) {
  return []; // TODO 2
}

// null when the request may pass; otherwise the lock { scope, level } that stops it.
export function lockVerdict(locks, request) {
  return null; // TODO 3
}

// 'DENY' | 'AUDIT' | 'ALLOW' for creating one group or resource.
export function policyVerdict(policies, item) {
  return 'ALLOW'; // TODO 4
}

// Preview of "delete this group": which resources go, and which lock stops it.
export function dryRunDelete(plan, groupName) {
  return { resources: [], blockedBy: null }; // TODO 5
}</code></pre>
<p><code>check-foundation.mjs</code> — bộ chấm 22 ca (thông báo bằng tiếng Việt, số ca khớp với yêu cầu). Đừng sửa nó cho xanh:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const file = process.argv[2] ?? './foundation.mjs';
const { nameProblems, missingTags, lockVerdict, policyVerdict, dryRunDelete } = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));
const lock = (scope) =&gt; plan.locks.find((l) =&gt; l.scope === scope);
const req = (method, scope, plane = 'control') =&gt; ({ plane, method, scope });

const cases = [
  ['1a tên nhóm hợp lệ', () =&gt; nameProblems('resourceGroup', 'rg-labflow-dev-sea'), []],
  ['1b tên nhóm kết thúc bằng dấu chấm', () =&gt; nameProblems('resourceGroup', 'thunghiem.'), ['characters or shape not allowed']],
  ['1c storage account có dấu gạch', () =&gt; nameProblems('storageAccount', 'st-labflow-dev'), ['characters or shape not allowed']],
  ['1d storage account hợp lệ', () =&gt; nameProblems('storageAccount', 'stlabflowdev01'), []],
  ['1e key vault dài 28 ký tự', () =&gt; nameProblems('keyVault', 'kv-labflow-dev-southeastasia'), ['length 28, allowed 3-24']],
  ['1f loại lạ: không được nói "ổn"', () =&gt; nameProblems('appService', 'app-labflow'), ['unknown type: appService']],
  ['2a tag của nhóm không tính cho tài nguyên', () =&gt; missingTags(plan.groups[1].resources[0], plan.requiredTags), ['costCenter']],
  ['2b tags là null', () =&gt; missingTags(plan.groups[3], plan.requiredTags), ['owner', 'environment', 'costCenter']],
  ['2c giá trị trống coi như thiếu', () =&gt; missingTags({ tags: { owner: ' ', environment: 'dev', costCenter: 'x' } }, plan.requiredTags), ['owner']],
  ['3a đọc (GET) luôn qua', () =&gt; lockVerdict(plan.locks, req('GET', '/rg-labflow-prod-sea/stlabflowprod01')), null],
  ['3b xoá nhóm có CanNotDelete', () =&gt; lockVerdict(plan.locks, req('DELETE', '/rg-labflow-prod-sea')), lock('/rg-labflow-prod-sea')],
  ['3c sửa tài nguyên có ReadOnly', () =&gt; lockVerdict(plan.locks, req('PUT', '/rg-labflow-prod-sea/stlabflowprod01')), lock('/rg-labflow-prod-sea/stlabflowprod01')],
  ['3d CanNotDelete không cấm sửa', () =&gt; lockVerdict(plan.locks, req('PUT', '/rg-labflow-prod-sea/kv-labflow-prod')), null],
  ['3e mặt phẳng dữ liệu không bị khoá', () =&gt; lockVerdict(plan.locks, req('DELETE', '/rg-labflow-prod-sea/stlabflowprod01', 'data')), null],
  ['3f xoá nhóm cha khi con bị khoá', () =&gt; lockVerdict([lock('/rg-labflow-prod-sea/stlabflowprod01')], req('DELETE', '/rg-labflow-prod-sea')), lock('/rg-labflow-prod-sea/stlabflowprod01')],
  ['3g nhóm hàng xóm tên gần giống không bị khoá', () =&gt; lockVerdict(plan.locks, req('DELETE', '/rg-labflow-prod-sea-dr')), null],
  ['4a region ngoài danh sách', () =&gt; policyVerdict(plan.policies, { location: 'eastus', tags: { costCenter: 'x' } }), 'DENY'],
  ['4b global được miễn luật region', () =&gt; policyVerdict(plan.policies, { location: 'global', tags: { costCenter: 'x' } }), 'ALLOW'],
  ['4c thiếu costCenter thì chỉ báo', () =&gt; policyVerdict(plan.policies, { location: 'southeastasia', tags: { owner: 'x' } }), 'AUDIT'],
  ['4d vừa sai region vừa thiếu tag: chặn thắng báo', () =&gt; policyVerdict(plan.policies, { location: 'westeurope', tags: null }), 'DENY'],
  ['5a xem trước xoá nhóm prod', () =&gt; dryRunDelete(plan, 'rg-labflow-prod-sea'), { resources: ['stlabflowprod01', 'kv-labflow-prod'], blockedBy: lock('/rg-labflow-prod-sea') }],
  ['5b xem trước xoá nhóm dev', () =&gt; dryRunDelete(plan, 'rg-labflow-dev-sea').blockedBy, null],
];

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab');
let passed = 0;
for (const [name, run, want] of cases) {
  let got;
  try { got = run(); } catch (e) { got = 'lỗi: ' + e.message; }
  const ok = isDeepStrictEqual(got, want);
  if (ok) passed += 1;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (ok ? '' : '  (nhận ' + JSON.stringify(got) + ')'));
}
console.log(passed + '/' + cases.length + ' đạt');
process.exitCode = passed === cases.length ? 0 : 1;</code></pre>
<p><code>report-foundation.mjs</code> — in bản rà soát mà bạn sẽ gửi cho trưởng nhóm:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? './foundation.mjs';
const { nameProblems, missingTags, policyVerdict, dryRunDelete } = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — đọc plan.json');
let flagged = 0;
const show = (type, item) =&gt; {
  const notes = [];
  const np = nameProblems(type, item.name);
  const mt = missingTags(item, plan.requiredTags);
  const pv = policyVerdict(plan.policies, item);
  if (np.length) notes.push('tên: ' + np.join('; '));
  if (mt.length) notes.push('thiếu tag: ' + mt.join(', '));
  if (pv !== 'ALLOW') notes.push('policy: ' + pv);
  if (notes.length) flagged += 1;
  console.log(((notes.length ? 'XEM ' : 'OK  ') + item.name.padEnd(30) + notes.join(' | ')).trimEnd());
};
for (const g of plan.groups) {
  show('resourceGroup', g);
  for (const r of g.resources) show(r.type, r);
  const d = dryRunDelete(plan, g.name);
  const stop = d.blockedBy ? 'BỊ CHẶN bởi ' + d.blockedBy.level + ' tại ' + d.blockedBy.scope : 'không lock nào chặn';
  console.log('    xoá nhóm này sẽ mất ' + d.resources.length + ' tài nguyên; ' + stop);
}
console.log(flagged + ' mục cần xem');</code></pre>
<p>Chạy <code>node check-foundation.mjs ./foundation.mjs</code> trước khi sửa gì. Output THẬT trên máy soạn (macOS arm64, Node 26.8.1 — máy bạn sẽ khác về thời gian, không khác về nội dung):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
PASS  1a tên nhóm hợp lệ
FAIL  1b tên nhóm kết thúc bằng dấu chấm  (nhận [])
FAIL  1c storage account có dấu gạch  (nhận [])
PASS  1d storage account hợp lệ
FAIL  1e key vault dài 28 ký tự  (nhận [])
FAIL  1f loại lạ: không được nói "ổn"  (nhận [])
FAIL  2a tag của nhóm không tính cho tài nguyên  (nhận [])
FAIL  2b tags là null  (nhận [])
FAIL  2c giá trị trống coi như thiếu  (nhận [])
PASS  3a đọc (GET) luôn qua
FAIL  3b xoá nhóm có CanNotDelete  (nhận null)
FAIL  3c sửa tài nguyên có ReadOnly  (nhận null)
PASS  3d CanNotDelete không cấm sửa
PASS  3e mặt phẳng dữ liệu không bị khoá
FAIL  3f xoá nhóm cha khi con bị khoá  (nhận null)
PASS  3g nhóm hàng xóm tên gần giống không bị khoá
FAIL  4a region ngoài danh sách  (nhận "ALLOW")
PASS  4b global được miễn luật region
FAIL  4c thiếu costCenter thì chỉ báo  (nhận "ALLOW")
FAIL  4d vừa sai region vừa thiếu tag: chặn thắng báo  (nhận "ALLOW")
FAIL  5a xem trước xoá nhóm prod  (nhận {"resources":[],"blockedBy":null})
PASS  5b xem trước xoá nhóm dev
8/22 đạt
exit 1</div>
<p>Dòng cuối <code>exit 1</code> do máy soạn thêm vào: đó là mã thoát (exit code), khác 0 nghĩa là "chưa đạt". Xem bằng <code>echo $?</code> trên macOS, Linux hoặc Git Bash. Bây giờ chạy <code>node report-foundation.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc plan.json
OK  rg-labflow-dev-sea
OK  stlabflowdev01
OK  st-labflow-dev
OK  kv-labflow-dev-southeastasia
OK  crlabflowdev01
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
OK  rg-labflow-prod-sea
OK  stlabflowprod01
OK  kv-labflow-prod
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
OK  rg-labflow-prod-sea-dr
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
OK  thunghiem.
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
0 mục cần xem</div>
<p>Đọc kỹ dòng cuối: bản khởi đầu kết luận <strong>"0 mục cần xem"</strong>. Cả bốn lỗi cố ý lẫn lock của nhóm prod đều không được thấy. Một bộ kiểm chưa viết mà vẫn xanh là thứ nguy hiểm nhất, vì người đọc tin vào nó. Cuongthai.com từng có một bản sao tương tự: ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile, build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Bài học ghi trong sổ của site: "build xanh không có nghĩa là ảnh chạy được" — nên thêm chốt kiểm trước khi đẩy. Ở đây cũng vậy: "report xanh" chỉ có nghĩa khi bạn đã thấy nó đỏ đúng chỗ.</p>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<h4>Tầng 1 — cách nghĩ</h4>
<ul>
<li>Mỗi hàm là một bảng luật nhỏ: duyệt luật theo thứ tự, trả về ngay khi gặp luật khớp, mặc định ở cuối.</li>
<li>Lock: hỏi hai câu tách bạch — "thao tác này thuộc loại nào?" rồi "lock nào nằm đúng chỗ?".</li>
<li><code>dryRunDelete</code> không cần luật mới: nó gọi lại <code>lockVerdict</code> với một yêu cầu <code>DELETE</code> giả.</li>
</ul>
<h4>Tầng 2 — công cụ</h4>
<ul>
<li>Luật tên: một đối tượng <code>{ min, max, re }</code> cho mỗi loại; <code>re.test(name)</code> kiểm hình dạng.</li>
<li><code>item.tags ?? {}</code> cho trường hợp <code>null</code>; <code>String(value ?? '').trim()</code> để coi giá trị trống như thiếu.</li>
<li><code>Array.prototype.find</code> trả về lock đầu tiên khớp, hoặc <code>undefined</code> (đổi thành <code>null</code> bằng <code>?? null</code>).</li>
</ul>
<h4>Tầng 3 — gần lời giải</h4>
<ul>
<li>Địa chỉ <code>c</code> nằm trong <code>p</code> khi <code>c === p</code> hoặc <code>c</code> bắt đầu bằng <code>p + '/'</code> — có dấu gạch chéo.</li>
<li>Xoá bị chặn khi <code>under(đích, lock)</code> HOẶC <code>under(lock, đích)</code>: lock ở cha, hoặc lock ở con.</li>
<li>Policy: gom effect của mọi luật bị vi phạm vào một mảng; có <code>deny</code> thì <code>DENY</code>, ngược lại có <code>audit</code> thì <code>AUDIT</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết thiếu một nửa luật lock, và bộ kiểm vẫn trông "gần đúng".</strong> Có hai cách sai rất dễ viết. Một: chỉ nhìn lock ở trên đích mà quên lock BÊN TRONG đích, nên xoá cả nhóm "qua" dù một tài nguyên con đang bị khoá. Hai: so địa chỉ bằng <code>startsWith</code> trần, không có dấu gạch chéo, nên nhóm hàng xóm <code>rg-labflow-prod-sea-dr</code> bị tính là nằm trong <code>rg-labflow-prod-sea</code>. Đây là hai lần chạy THẬT của bản lời giải, mỗi lần chỉ sửa một chỗ:</p></div>
<div class="out">--- bug A: quên khoá nằm TRONG nhóm cần xoá
FAIL  3f xoá nhóm cha khi con bị khoá  (nhận null)
21/22 đạt
--- bug B: so scope bằng startsWith trần, không có dấu /
FAIL  3g nhóm hàng xóm tên gần giống không bị khoá  (nhận {"scope":"/rg-labflow-prod-sea","level":"CanNotDelete"})
21/22 đạt</div>
<p>Lỗi A nguy hiểm vì nó trả lời "được" khi đáng lẽ là "không". Lỗi B nguy hiểm theo hướng ngược lại: bắt cả thứ không liên quan, nên người dùng sẽ sớm quen bấm bỏ qua cảnh báo. Hình dưới cho thấy vì sao hướng của phép so sánh quan trọng:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/rg-labflow-prod-sea</span><span class="lz-v">Có lock CanNotDelete. Xoá nhóm: chặn. Sửa app bên trong: vẫn qua.</span></div>
  <div class="lz-layer"><span class="lz-k">/rg-labflow-prod-sea/stlabflowprod01</span><span class="lz-v">Thêm lock ReadOnly. Sửa, đổi cấu hình, liệt kê khoá: chặn. Xoá nhóm CHA cũng bị chặn vì có lock nằm bên trong.</span></div>
  <div class="lz-layer"><span class="lz-k">/rg-labflow-prod-sea-dr</span><span class="lz-v">Nhóm anh em, không phải con: không bị lock nào ở trên chạm tới.</span></div>
</div>
<p>Mô phỏng này bỏ qua rất nhiều thứ: một luật location + tag duy nhất áp cho cả nhóm lẫn tài nguyên (trên Azure thật, built-in "Allowed locations" và "Require a tag on resources" chỉ áp cho tài nguyên, không áp cho resource group; nhóm có hai built-in riêng là "Allowed locations for resource groups" và "Require a tag on resource groups" — phải gán đúng hai policy dành cho nhóm thì nhóm sai vùng hoặc thiếu tag mới bị chặn; dùng nhầm bản dành cho tài nguyên thì nhóm vẫn tạo được), lock gán ở mức subscription, quyền cần để tạo hay gỡ lock, lỗi thật mà Azure trả về, các thao tác đặc biệt coi là "ghi" dù là <code>POST</code> hay "đọc" dù là <code>POST</code>, và độ trễ lúc lock có hiệu lực. Azure thật đánh giá tất cả; đừng dùng năm hàm này thay cho Azure.</p>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Trước khi tạo gì, mở lại ngân sách <code>budget-labflow</code> đã đặt ở bài 0.1 và nhìn người nhận cảnh báo. Phần này chỉ tạo ba resource group <em>rỗng</em> và một lock — không máy, không CSDL, không có thứ gì tính tiền theo giờ. Chúng nằm sau tiền tố <code>rg-labflow-</code> để <code>lab-down.sh</code> của bài 0.1 nhận ra chúng.</p>
<p>Lưu thêm <code>audit-real.mjs</code>. Nó đọc hai tệp JSON do <code>az</code> sinh ra rồi gọi chính các hàm của bạn: tên nhóm, tag, policy, và việc "nhóm prod có lock chưa":</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-real.mjs &lt;groups.json&gt; &lt;locks.json&gt; [foundation file]
const [groupsFile, locksFile, file = './foundation.mjs'] = process.argv.slice(2);
if (!groupsFile || !locksFile) throw new Error('usage: node audit-real.mjs &lt;groups.json&gt; &lt;locks.json&gt; [foundation file]');
const { nameProblems, missingTags, policyVerdict } = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));
const groups = JSON.parse(readFileSync(groupsFile, 'utf8'));
const locks = JSON.parse(readFileSync(locksFile, 'utf8'));

// A lock directly on a group has an id that ends right after the lock name.
const lockedGroups = new Map();
for (const l of locks) {
  const m = l.id.match(/^&#92;/subscriptions&#92;/[^/]+&#92;/resourceGroups&#92;/([^/]+)&#92;/providers&#92;/Microsoft&#92;.Authorization&#92;/locks&#92;/[^/]+$/);
  if (m) lockedGroups.set(m[1].toLowerCase(), l.level);
}

console.log('MÔ PHỎNG (không phải Azure thật) — đọc hai tệp JSON bạn đưa vào, áp luật của plan.json');
let flagged = 0;
for (const g of groups) {
  const notes = [];
  const np = nameProblems('resourceGroup', g.name);
  const mt = missingTags(g, plan.requiredTags);
  const pv = policyVerdict(plan.policies, g);
  if (np.length) notes.push('tên: ' + np.join('; '));
  if (mt.length) notes.push('thiếu tag: ' + mt.join(', '));
  if (pv !== 'ALLOW') notes.push('policy: ' + pv);
  const lockLevel = lockedGroups.get(g.name.toLowerCase());
  if (g.tags?.environment === 'prod' &amp;&amp; !lockLevel) notes.push('prod nhưng chưa có lock');
  if (notes.length) flagged += 1;
  console.log(((notes.length ? 'XEM ' : 'OK  ') + g.name.padEnd(22) + (lockLevel ? '[' + lockLevel + '] ' : '') + notes.join(' | ')).trimEnd());
}
console.log(flagged + '/' + groups.length + ' nhóm cần xem');
process.exitCode = flagged ? 1 : 0;</code></pre>
<p>Thử trước trên hai tệp giả. <code>actual.sample.json</code> và <code>locks.sample.json</code> (địa chỉ chứa một subscription ID toàn số không — rõ ràng là giả):</p>
<pre><code class="language-json">[
  { "name": "rg-labflow-f1-lab", "location": "southeastasia",
    "tags": { "owner": "cuong", "environment": "lab", "costCenter": "learning" } },
  { "name": "rg-labflow-f1-prod", "location": "southeastasia",
    "tags": { "owner": "cuong", "environment": "prod", "costCenter": "learning" } },
  { "name": "rg-labflow-f1-bad", "location": "eastus",
    "tags": { "owner": "cuong", "environment": "lab" } }
]</code></pre>
<pre><code class="language-json">[
  { "id": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f1-prod/providers/Microsoft.Authorization/locks/lock-f1",
    "level": "CanNotDelete" },
  { "id": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f1-lab/providers/Microsoft.Storage/storageAccounts/stfake/providers/Microsoft.Authorization/locks/lock-st",
    "level": "ReadOnly" }
]</code></pre>
<p>Với bản lời giải của Phần A, <code>node audit-real.mjs actual.sample.json locks.sample.json ./foundation.solution.mjs</code> in (chạy thật trên máy soạn). Để ý: lock thứ hai nằm trên một storage account, không phải trên nhóm, nên <code>audit-real</code> không tính nó là "nhóm đã khoá":</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc hai tệp JSON bạn đưa vào, áp luật của plan.json
OK  rg-labflow-f1-lab
OK  rg-labflow-f1-prod    [CanNotDelete]
XEM rg-labflow-f1-bad     thiếu tag: costCenter | policy: DENY
1/3 nhóm cần xem
exit 1</div>
<p>Azure CLI THẬT chỉ giới thiệu cú pháp (không đăng nhập; "đoạn trích" nghĩa là chỉ chép phần cần thiết):</p>
<div class="out">azure-cli 2.93.0
$ az group create --help
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
                                               Use '' to clear existing tags.
$ az lock create --help
    --lock-type -t  [Required] : The type of lock restriction.  Allowed values: CanNotDelete,
                                 ReadOnly.
$ az lock list --help
    --resource-group -g        : Name of resource group. You can configure the default group using
                                 &#96;az configure --defaults group=&lt;name&gt;&#96;.
$ az monitor activity-log list --help
    --offset            : Time offset of the query range, in ##d##h format.  Default: 6h.
$ az group delete --help
    --yes -y                                 : Do not prompt for confirmation.</div>
<p>Lệnh tạo và kiểm. Lưu thành <code>lab.sh</code>, <code>chmod +x lab.sh</code>, chạy <code>./lab.sh &lt;giá-trị-owner-của-bạn&gt;</code> trong Git Bash, WSL, macOS hoặc Linux. Giá trị <code>owner</code> là tên bạn tự chọn, không dùng email:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 1.6, Part B: three empty resource groups, one lock, then audit the real thing.
# Needs az login and the budget from lesson 0.1. Usage: ./lab.sh &lt;your-owner-tag&gt;
set -euo pipefail

owner="&#36;{1:?usage: lab.sh &lt;your-owner-tag&gt;}"

az account show --query name --output tsv

az group create --name rg-labflow-f1-lab --location southeastasia &#92;
  --tags owner="$owner" environment=lab costCenter=learning
az group create --name rg-labflow-f1-prod --location southeastasia &#92;
  --tags owner="$owner" environment=prod costCenter=learning
az group create --name rg-labflow-f1-bad --location eastus &#92;
  --tags owner="$owner" environment=lab

az lock create --name lock-f1 --lock-type CanNotDelete --resource-group rg-labflow-f1-prod

az group list &#92;
  --query "[?starts_with(name,'rg-labflow-f1-')].{name:name,location:location,tags:tags}" &#92;
  --output json &gt; actual.raw.json
az lock list --query "[].{id:id, level:level}" --output json &gt; locks.raw.json
node audit-real.mjs actual.raw.json locks.raw.json || echo "audit found items to look at (expected: the bad group)"

az group delete --name rg-labflow-f1-prod --yes || echo "refused, as expected: the group is locked"
az monitor activity-log list --resource-group rg-labflow-f1-prod --offset 1h --max-events 20 &#92;
  --query "[].{operation:operationName.value, status:status.value}" --output table</code></pre>
<p>Tệp này đã qua <code>shellcheck</code> (công cụ bắt lỗi viết shell script) trên máy soạn:</p>
<div class="out">shellcheck 0.11.0 lab.sh
exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure của khoá) — trên máy bạn, cần thấy:</strong> ba lệnh <code>az group create</code> trả JSON có <code>provisioningState</code> là <code>Succeeded</code>; lệnh tạo lock trả JSON có <code>level</code> là <code>CanNotDelete</code>; <code>audit-real.mjs</code> in <code>OK</code> cho <code>rg-labflow-f1-lab</code>, <code>OK</code> kèm <code>[CanNotDelete]</code> cho <code>rg-labflow-f1-prod</code>, và <code>XEM</code> cho <code>rg-labflow-f1-bad</code> với "thiếu tag" và "policy: DENY" (vì nó nằm ở <code>eastus</code>); lệnh <code>az group delete</code> của nhóm prod bị từ chối bằng một lỗi nhắc tới lock (nếu lệnh lại THÀNH CÔNG thì lock chưa có — dừng lại và xem <code>az lock list</code>; nhóm rỗng nên chưa mất gì); bảng activity log liệt kê vài thao tác gần đây trên nhóm prod, hoặc trống nếu log chưa kịp tới (log trễ vài phút, chạy lại sau). Nhóm <code>-bad</code> tạo được dù <code>audit-real</code> gọi nó là DENY: nếu subscription của bạn chưa gán Azure Policy nào thì không gì từ chối thật — đó là lý do cần bài 1.5. Và dù đã gán: ở Azure thật phải gán đúng hai policy dành cho resource group ("Allowed locations for resource groups" và "Require a tag on resource groups") thì nhóm <code>-bad</code> (và nhóm <code>thunghiem.</code>) mới bị chặn; bản "Allowed locations" và "Require a tag on resources" chỉ áp cho tài nguyên, nên dùng nhầm bản đó thì nhóm vẫn tạo được. <strong>Đạt khi:</strong> ba điều đầu đúng.</p></div>
<p>PowerShell (vỏ lệnh của Windows) viết vòng lặp, biến và chuyển hướng khác Bash; Windows PowerShell 5.1 còn ghi tệp bằng UTF-16 làm script đọc UTF-8 thấy toàn ký tự lạ. Vì vậy dùng Git Bash hoặc WSL cho khối trên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa bằng chứng thô lên kho.</strong> <code>actual.raw.json</code> và <code>locks.raw.json</code> chứa địa chỉ đầy đủ của tài nguyên, trong đó có ID của subscription. Không phải mật khẩu, nhưng trong dự án thật đó là thông tin của khách hàng. Thêm <code>*.raw.json</code> và <code>node_modules/</code> vào <code>.gitignore</code> TRƯỚC lần <code>git add</code> đầu tiên. Đừng chép thư mục <code>~/.azure</code> (nơi Azure CLI giữ phiên đăng nhập) vào kho.</p></div>

<h3>🛠 Mốc dự án 1 — nộp bản đồ đối chiếu và nền của đề tài bạn</h3>
<p>Sản phẩm nộp là kho LabFlow (hoặc đề tài bạn đã đăng ký) có <code>moc1.yml</code>, và tệp <code>README.md</code> đã có từ Mốc 0. Thẻ gồm hai phần: <strong>bản đồ</strong> đặt từng phần hạ tầng HIỆN CÓ của bạn cạnh dịch vụ AWS và dịch vụ Azure tương ứng (bài 1.1), và <strong>nền</strong> gồm nhóm, tag, lock, ngân sách (bài 1.2–1.5). Bộ kiểm dùng chính các hàm Phần A để kiểm tên và tag trong thẻ của bạn.</p>
<table>
<thead><tr><th>Đề tài</th><th>Thêm vào bản đồ (ngoài các dòng chung) và để ý</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>cảm biến gửi dữ liệu; hàng đợi thông báo đặt phòng</td></tr>
<tr><td>Thư viện</td><td>gửi email nhắc trả sách; kho ảnh bìa sách</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>cổng thanh toán (chỉ khoá thử); kho ảnh sản phẩm</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>nơi lưu tệp nộp; hàng đợi chấm tự động</td></tr>
<tr><td>Đồ án SWP391 của nhóm / đề tài tự chọn</td><td>tự liệt kê; hỏi nhóm trước khi ghi bất cứ thứ gì vào kho</td></tr>
</tbody>
</table>
<p>Bản đồ lấy từ hạ tầng bạn thật sự chạy. Với cuongthai.com, các dòng kiểu "web Next.js + API Express chạy bằng Docker Compose trên một VPS", "PostgreSQL trong container", "ảnh và video trên Cloudflare R2", "bí mật trong tệp <code>.env</code> trên VPS", "ảnh Docker đẩy lên GHCR" là chất liệu đúng. Cột <code>aws</code> và <code>azure</code> lấy từ bảng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">bài 1.1</a>. Đây là thẻ chưa hoàn thành. Giá trị <code>owner: cuong</code> điền sẵn chỉ là ví dụ: <strong>đổi <code>cuong</code> thành đúng giá trị <code>owner</code> bạn đã gắn tag ở Phần B</strong> (bộ kiểm chỉ xem có chữ hay không, nên tên bịa vẫn qua):</p>
<pre><code class="language-yaml">topic: LabFlow
map: []
layout:
  groups:
    - name: rg-labflow-dev-sea
      location: southeastasia
      tags:
        owner: cuong
        environment: lab
        costCenter: ""
locks: []
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90]
  recipientChecked: false
cleanup: ""
askBeforeDelete: ""</code></pre>
<p>Một bản đã điền để thấy hình dạng. Lưu thành <code>moc1.example.yml</code> (phần Thực hành dùng nó). Tên và <code>owner</code> trong đó là giả — đừng chép vào thẻ của bạn:</p>
<pre><code class="language-yaml">topic: LabFlow
map:
  - part: web + API
    now: Docker Compose on one VPS
    aws: Elastic Beanstalk
    azure: App Service
    kind: A
    differs: you pay for the App Service plan (the machines), not per app
  - part: database
    now: PostgreSQL container
    aws: RDS
    azure: Azure Database for PostgreSQL
    kind: B
    differs: each database engine is its own Azure service, with its own settings
  - part: uploads
    now: Cloudflare R2
    aws: S3
    azure: Blob Storage
    kind: B
    differs: one bucket becomes a storage account plus a container inside it
  - part: secrets
    now: .env file on the VPS
    aws: Secrets Manager
    azure: Key Vault
    kind: B
    differs: keys, certificates and secrets share one vault; permissions must be split
  - part: image registry
    now: GHCR
    aws: ECR
    azure: Azure Container Registry
    kind: A
    differs: the registry name is global, letters and digits only
  - part: grouping
    now: one folder on the server
    aws: Resource Groups
    azure: resource group
    kind: C
    differs: deleting an Azure resource group deletes everything inside it
layout:
  groups:
    - name: rg-labflow-dev-sea
      location: southeastasia
      tags: { owner: cuong, environment: lab, costCenter: learning }
    - name: rg-labflow-prod-sea
      location: southeastasia
      tags: { owner: cuong, environment: prod, costCenter: learning }
locks:
  - { group: rg-labflow-prod-sea, level: CanNotDelete }
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90, forecast-100]
  recipientChecked: true
cleanup: az group delete --name rg-labflow-dev-sea
askBeforeDelete: mentor</code></pre>
<p>Bộ kiểm <code>check-moc1.mjs</code> (quy ước của khoá, không phải công cụ Azure). Nó đọc thẻ bằng <code>js-yaml</code>, rồi gọi <code>nameProblems</code> và <code>missingTags</code> từ <code>foundation.mjs</code> của bạn — nên Mốc 1 chỉ qua khi Phần A đúng:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const [cardFile = 'moc1.yml', foundationFile = './foundation.mjs'] = process.argv.slice(2);
const { nameProblems, missingTags } = await import(pathToFileURL(resolve(foundationFile)));
const plan = JSON.parse(readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));
const text = readFileSync(cardFile, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

// 1. the map: at least 6 rows, each with a kind A-D and a concrete difference
const map = card.map ?? [];
need(map.length &gt;= 6, 'map: cần ít nhất 6 dòng (có ' + map.length + ')');
const traps = [
  { aws: 'Resource Groups', kind: 'C', say: 'resource group của Azure là thùng chứa bắt buộc: kiểu C' },
  { aws: 'S3', kind: 'B', say: 'một bucket thành storage account + container: kiểu B' },
  { aws: 'Secrets Manager', kind: 'B', say: 'Key Vault gom khoá, chứng chỉ, bí mật: kiểu B' },
];
for (const row of map) {
  const who = row.part ?? '(thiếu part)';
  need(['A', 'B', 'C', 'D'].includes(row.kind), 'map ' + who + ': kind phải là A, B, C hoặc D');
  need(String(row.differs ?? '').trim().length &gt;= 20, 'map ' + who + ': "differs" quá ngắn, hãy ghi một khác biệt cụ thể');
  need(row.azure &amp;&amp; row.now, 'map ' + who + ': thiếu now hoặc azure');
  for (const t of traps.filter((x) =&gt; x.aws === row.aws)) need(row.kind === t.kind, 'map ' + who + ': ' + t.say);
}

// 2. the layout: reuse the Part A functions on your own names and tags
const groups = card.layout?.groups ?? [];
need(groups.length &gt;= 2, 'layout.groups: cần ít nhất 2 nhóm (lab và prod)');
for (const g of groups) {
  need(String(g.name ?? '').startsWith('rg-labflow-'), 'nhóm ' + g.name + ': tên bắt đầu bằng rg-labflow-');
  for (const p of nameProblems('resourceGroup', String(g.name ?? ''))) errors.push('nhóm ' + g.name + ': tên: ' + p);
  const miss = missingTags(g, plan.requiredTags);
  if (miss.length) errors.push('nhóm ' + g.name + ': thiếu tag ' + miss.join(', '));
  const allowed = plan.policies.find((p) =&gt; p.locations).locations;
  need(allowed.includes(g.location), 'nhóm ' + g.name + ': location ' + g.location + ' không nằm trong ' + allowed.join(', '));
}
need(groups.some((g) =&gt; g.tags?.environment === 'lab'), 'layout: cần một nhóm environment=lab để dọn bằng một lệnh');
for (const g of groups.filter((x) =&gt; x.tags?.environment === 'prod')) {
  need((card.locks ?? []).some((l) =&gt; l.group === g.name &amp;&amp; l.level === 'CanNotDelete'), 'nhóm prod ' + g.name + ': chưa có lock CanNotDelete trong locks');
}

// 3. budget, cleanup, who to ask
const alerts = card.budget?.alerts ?? [];
need(alerts.filter((a) =&gt; a.startsWith('actual-')).length &gt;= 2, 'budget.alerts: cần 2 ngưỡng actual');
need(alerts.some((a) =&gt; a.startsWith('forecast-')), 'budget.alerts: cần 1 ngưỡng forecast');
need(card.budget?.recipientChecked === true, 'budget.recipientChecked: chưa kiểm người nhận');
need((card.cleanup ?? '').startsWith('az group delete '), 'cleanup: ghi lệnh az group delete');
need(String(card.askBeforeDelete ?? '').trim(), 'askBeforeDelete: ghi vai trò hoặc tên người phải hỏi trước khi xoá');

// 4. no personal data in the file
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log('kiểm ' + cardFile);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? 'CHƯA ĐẠT: ' + errors.length + ' lỗi' : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Chạy thật trên máy soạn, đầu tiên với thẻ chưa điền, rồi với thẻ mẫu (<code>exit</code> do máy thêm; "CHƯA ĐẠT: 7 lỗi" nghĩa là "chưa đạt: 7 lỗi"):</p>
<div class="out">kiểm moc1.yml
  - map: cần ít nhất 6 dòng (có 0)
  - layout.groups: cần ít nhất 2 nhóm (lab và prod)
  - nhóm rg-labflow-dev-sea: thiếu tag costCenter
  - budget.alerts: cần 1 ngưỡng forecast
  - budget.recipientChecked: chưa kiểm người nhận
  - cleanup: ghi lệnh az group delete
  - askBeforeDelete: ghi vai trò hoặc tên người phải hỏi trước khi xoá
CHƯA ĐẠT: 7 lỗi
exit 1</div>
<div class="out">kiểm moc1.example.yml
ĐẠT
exit 0</div>
<p>Bộ kiểm chỉ đọc tệp. Nó không biết ngân sách có thật hay không: <code>recipientChecked: true</code> là lời khai của bạn, chỉ đặt sau khi đã nhìn. Nó cũng chỉ ép ba "bẫy" của bài 1.1 (resource group là kiểu C, S3 và Secrets Manager là kiểu B); các dòng còn lại bạn tự chịu trách nhiệm đọc lại.</p>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Xanh trên máy bạn chưa đủ: ai khác cũng phải lặp lại được. <code>azure-pipelines.yml</code> dưới đây <em>thay</em> tệp của lab 0.2, thêm hai bước:</p>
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
  - script: node check.mjs ./audit.mjs
    displayName: Lab 0 rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card
  - script: node check-foundation.mjs ./foundation.mjs
    displayName: Lab 1 rules
  - script: node check-moc1.mjs moc1.yml
    displayName: Milestone 1 card</code></pre>
<p>Đọc lại bằng js-yaml để chắc thụt lề đúng (chạy thật):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci
step 3: node check.mjs ./audit.mjs
step 4: node check-moc0.mjs moc0.yml
step 5: node check-foundation.mjs ./foundation.mjs
step 6: node check-moc1.mjs moc1.yml</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">Trigger</span><span class="lz-d">Đẩy lên <code>main</code> thì pipeline chạy.</span></div>
  <div class="lz-step"><span class="lz-k">agent</span><span class="lz-t">Node 22 + npm ci</span><span class="lz-d">Một máy sạch, chỉ có những gì trong kho.</span></div>
  <div class="lz-step"><span class="lz-k">cửa 1–2</span><span class="lz-t">Lab 0</span><span class="lz-d">Bộ kiểm quyền và thẻ Mốc 0, như tuần trước.</span></div>
  <div class="lz-step"><span class="lz-k">cửa 3–4</span><span class="lz-t">Lab 1</span><span class="lz-d">Năm hàm và thẻ Mốc 1. Mã thoát khác 0 làm cả lượt chạy đỏ.</span></div>
</div>
<pre><code class="language-bash"># LabFlow đã clone từ bài 0.1: chỉ lấy bản mới nhất
git -C LabFlow switch main
git -C LabFlow pull

# từ thư mục azure-lab, sau khi cả hai bộ kiểm đã đạt trên máy bạn
cp foundation.mjs plan.json check-foundation.mjs check-moc1.mjs moc1.yml azure-pipelines.yml LabFlow/
printf '*.raw.json&#92;n' &gt;&gt; LabFlow/.gitignore
git -C LabFlow add .
git -C LabFlow status          # đọc danh sách trước khi commit
git -C LabFlow commit -m "feat: milestone 1 foundation checks"
git -C LabFlow push</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> <code>git status</code> không liệt kê <code>.raw.json</code> nào; push khởi động một lượt pipeline với sáu bước theo đúng thứ tự trên. Nếu nhận thông báo thiếu parallel job (việc chạy song song chưa được cấp cho tổ chức), đó là chuyện cấp phát agent đã nói ở bài 0.1: vẫn chạy hai bộ kiểm trên máy và ghi lý do vào thẻ như lab 0.2. <strong>Đạt khi:</strong> lượt chạy xanh, hoặc cả hai bộ kiểm trên máy thoát với 0 và thẻ trong kho nêu lý do thật.</p></div>

<h3>Dọn dẹp và đóng Mốc 1</h3>
<p>Nhóm <code>rg-labflow-f1-prod</code> đang bị khoá — đó là chủ ý. Gỡ lock trước, rồi xoá tay và đọc kỹ tên nhóm trước khi xác nhận. Hai nhóm kia có tag <code>environment=lab</code> nên đi qua <code>lab-down.sh</code> của bài 0.1:</p>
<pre><code class="language-bash">az lock delete --name lock-f1 --resource-group rg-labflow-f1-prod
az group delete --name rg-labflow-f1-prod      # đừng thêm --yes; đọc tên rồi mới gõ y
./lab-down.sh rg-labflow-f1-lab
./lab-down.sh rg-labflow-f1-bad
az group exists --name rg-labflow-f1-lab
az group exists --name rg-labflow-f1-prod
az group exists --name rg-labflow-f1-bad</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure của khoá) — trên máy bạn, cần thấy:</strong> mỗi lệnh xoá hỏi xác nhận; ba lệnh <code>exists</code> cuối trả <code>false</code>. <strong>Đạt khi:</strong> cả ba đều <code>false</code>. Giữ lại ngân sách và tổ chức Azure DevOps cho các chương sau.</p></div>
<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> <code>node check-foundation.mjs ./foundation.mjs</code> in <code>22/22 đạt</code>; <code>node check-moc1.mjs moc1.yml</code> in <code>ĐẠT</code>; kho có <code>moc1.yml</code> và không có tệp <code>.raw.json</code>; cả ba <code>az group exists</code> trả <code>false</code>.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Kiểm bằng</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td><code>nameProblems</code> và <code>missingTags</code> đúng, kể cả loại lạ và tag null</td><td>ca 1a–1f, 2a–2c</td><td>2</td></tr>
<tr><td><code>lockVerdict</code> đúng cả hai chiều: lock ở con chặn xoá cha, nhóm anh em không bị chặn</td><td>ca 3a–3g</td><td>2</td></tr>
<tr><td><code>policyVerdict</code> và <code>dryRunDelete</code></td><td>ca 4a–4d, 5a–5b</td><td>2</td></tr>
<tr><td>Ba nhóm có tag, lock chặn được lệnh xoá nhóm prod, đã dọn</td><td>dòng <code>[CanNotDelete]</code> trong <code>audit-real</code> + ba lần <code>false</code></td><td>1</td></tr>
<tr><td>Bản đồ trong thẻ: từ 6 dòng, kiểu A–D hợp lý, "khác ở đâu" cụ thể</td><td><code>check-moc1.mjs</code> + một người khác đọc hiểu</td><td>2</td></tr>
<tr><td>Ngân sách có ngưỡng và người nhận</td><td>ảnh chụp đã che email, hoặc lý do gói của bạn không có Budgets</td><td>0,5</td></tr>
<tr><td>Kho và pipeline (hoặc lý do rõ ràng); không có tệp thô</td><td>link lượt chạy hoặc ghi chú</td><td>0,5</td></tr>
</tbody>
</table>
<p>Lab bị 0 điểm nếu kho chứa mật khẩu, token (vé phiên đăng nhập) hoặc khoá: xoá khỏi lịch sử chưa đủ, phải thu hồi và thay cái đã lộ.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm cột <code>effect</code> thứ ba cho <code>policyVerdict</code> — <code>modify</code> (tự gắn tag) — và viết ca kiểm trước khi sửa mã. Bài 1.5 nói khi nào <code>modify</code> cần managed identity.</li>
<li>Cho <code>audit-real.mjs</code> thêm cột "còn tốn tiền" bằng cách đọc <code>az resource list</code> theo từng nhóm. In ra thôi, đừng nối vào lệnh xoá.</li>
<li>Viết thẻ ngân sách ở Mốc 1 thành tệp Bicep như <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>, rồi đối chiếu với <code>az deployment group what-if</code> trên máy bạn (Bicep sẽ học kỹ ở chương 10; lệnh này không tạo gì).</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần thứ này</h3>
<p>Cuongthai.com chạy trên một VPS với Docker Compose, deploy bằng script, bí mật nằm trong tệp <code>.env</code> trên máy chủ. Với một người vận hành, "resource group" chính là một thư mục, "tag" là tên thư mục, "lock" là việc bạn nhớ không chạy <code>rm -rf</code>. Tinh thần của lab này đã có sẵn ở đó: sau lần 502 ngày 18/08/2026 site thêm chốt kiểm trước khi đẩy, và có smoke-test sau deploy coi route trả 404 là deploy hỏng. <code>check-foundation.mjs</code> trong pipeline cùng loại: một cửa do máy canh, không do trí nhớ. Một nền có tag chủ sở hữu, lock và luật region chỉ bắt đầu đáng khi có nhiều người cùng tạo tài nguyên và tiền tính theo mức dùng. Với một VPS giá cố định và một người, bản đồ ở Mốc 1 vẫn đáng làm — vì nó là việc bạn phải làm khi dự án đổi hạ tầng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường được cấp Reader hoặc Contributor trên MỘT resource group của tenant khách hàng. Việc đầu tiên là đọc và lập danh sách, không phải dọn.</li>
<li>Mọi tài nguyên có tag chủ sở hữu, môi trường và mã chi phí; Azure Policy ép việc đó (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>). Policy thường bật ở chế độ báo trước, chặn sau.</li>
<li>Nhóm production có lock <code>CanNotDelete</code>; ai muốn gỡ phải qua một yêu cầu có người duyệt. Lock không thay thế sao lưu: nó không áp lên dữ liệu bên trong.</li>
<li>Quyền gán cho group, không gán cho từng người; pipeline dùng service connection với workload identity federation (không lưu mật khẩu) — chương 9.</li>
<li>Tên theo một công thức chung, được kiểm bằng script hoặc Policy trước khi tạo; bản đồ đối chiếu AWS ↔ Azure sống trong wiki của đội để người mới đọc trong tuần đầu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "Em được giao dọn một resource group. Trước khi xoá em kiểm gì?"</strong><br>Câu trả lời mẫu: xem tag owner và environment, liệt kê tài nguyên bên trong, xem có lock không, hỏi chủ nhóm; xoá nhóm là xoá hết bên trong và không hoàn tác được.<br>Hỏi đào sâu: "Có lock <code>CanNotDelete</code> thì dữ liệu trong blob có an toàn không?" — Không hẳn: lock áp lên mặt phẳng điều khiển, xoá một blob là thao tác trên mặt phẳng dữ liệu nên vẫn qua.<br>Lỗi hay gặp: trả lời bằng <code>az group delete --yes</code>, hoặc tin lock là sao lưu.</p>
<p><strong>2. (Fresher) "Gắn tag costCenter lên resource group thì tài nguyên bên trong có tự có tag không? Làm sao ép mọi tài nguyên có nó?"</strong><br>Câu trả lời mẫu: không, tag không tự chảy xuống; dùng Azure Policy (audit để đo, rồi deny, hoặc <code>modify</code> để tự gắn), và có thể bật tag inheritance cho báo cáo chi phí.<br>Hỏi đào sâu: "Vì sao bật <code>audit</code> trước khi <code>deny</code>?" — <code>deny</code> không động tới tài nguyên đã có, nó chỉ chặn việc tạo/sửa mới; muốn sửa cái cũ phải chạy remediation task (với <code>modify</code>/<code>deployIfNotExists</code>) hoặc sửa tay. Và <code>deny</code> chặn cả việc hợp lệ nếu luật sai; xem báo cáo <code>audit</code> trước rồi mới chặn.<br>Lỗi hay gặp: bật deny ngay trên subscription đang chạy.</p>
<p><strong>3. (1–2 năm) "RBAC, Policy và lock khác nhau thế nào? Cho một ví dụ ba thứ cùng tham gia."</strong><br>Câu trả lời mẫu: RBAC quyết ai được làm gì; Policy quyết cấu hình nào được phép tồn tại; lock chặn sửa hoặc xoá bất kể vai trò. Ví dụ: Contributor tạo storage account (RBAC cho phép), ở region lạ thì Policy từ chối, và storage prod có lock nên không ai xoá nhầm.<br>Hỏi đào sâu: "Ai gỡ được lock?" — người có quyền <code>Microsoft.Authorization/locks/*</code>; trong vai trò dựng sẵn là Owner và User Access Administrator, Contributor thì không.<br>Lỗi hay gặp: nói "Owner thì xoá được hết" quên rằng lock phải gỡ trước.</p>
<p><strong>4. (3+ năm) "Làm sao đảm bảo cấu hình nền không bị trôi sau một năm có nhiều người sửa?"</strong><br>Câu trả lời mẫu: nền mô tả bằng mã (Bicep hoặc Terraform) trong kho, qua pull request; Policy giữ rào; pipeline chạy kiểm và what-if trước khi áp; báo cáo tuân thủ theo dõi trôi.<br>Hỏi đào sâu: "Policy bật rồi mà vẫn có tài nguyên vi phạm cũ, vì sao?" — Policy không xoá cái có sẵn; cần báo cáo tuân thủ và sửa dần, hoặc chạy remediation task cho các effect hỗ trợ (<code>modify</code>, <code>deployIfNotExists</code>).<br>Lỗi hay gặp: coi portal là nguồn sự thật.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Một cách làm, không phải duy nhất. Lưu thành <code>foundation.solution.mjs</code>:</p>
<pre><code class="language-javascript">// Rules of a SUBSET of learn.microsoft.com/azure/azure-resource-manager/management/resource-name-rules
const NAME_RULES = {
  resourceGroup: { min: 1, max: 90, re: /^[&#92;p{L}&#92;p{N}_().-]*[&#92;p{L}&#92;p{N}_()-]$/u },
  storageAccount: { min: 3, max: 24, re: /^[a-z0-9]+$/ },
  keyVault: { min: 3, max: 24, re: /^[a-zA-Z](?!.*--)[a-zA-Z0-9-]*[a-zA-Z0-9]$/ },
  containerRegistry: { min: 5, max: 50, re: /^[a-zA-Z0-9]+$/ },
};

// Problems with a resource name. Empty array = the name is fine.
export function nameProblems(type, name) {
  const rule = NAME_RULES[type];
  if (!rule) return ['unknown type: ' + type]; // never say "fine" about what you cannot check
  const problems = [];
  if (name.length &lt; rule.min || name.length &gt; rule.max) {
    problems.push('length ' + name.length + ', allowed ' + rule.min + '-' + rule.max);
  }
  if (!rule.re.test(name)) problems.push('characters or shape not allowed');
  return problems;
}

// Required tags that THIS item does not carry itself (item.tags may be null).
export function missingTags(item, required) {
  const own = item.tags ?? {};
  return required.filter((t) =&gt; !String(own[t] ?? '').trim());
}

const under = (child, parent) =&gt; child === parent || child.startsWith(parent + '/');

// null when the request may pass; otherwise the lock { scope, level } that stops it.
export function lockVerdict(locks, { plane, method, scope }) {
  if (plane === 'data') return null;      // locks only cover the control plane
  if (method === 'GET') return null;      // reading is never blocked
  if (method === 'DELETE') {
    // a lock on the target, on a parent, or on anything inside the target stops a delete
    return locks.find((l) =&gt; under(scope, l.scope) || under(l.scope, scope)) ?? null;
  }
  // any other write (PUT, PATCH, POST): only ReadOnly stops it, on the target or a parent
  return locks.find((l) =&gt; l.level === 'ReadOnly' &amp;&amp; under(scope, l.scope)) ?? null;
}

// 'DENY' | 'AUDIT' | 'ALLOW' for creating one group or resource.
export function policyVerdict(policies, item) {
  const effects = [];
  for (const p of policies) {
    if (p.locations &amp;&amp; item.location !== 'global' &amp;&amp; !p.locations.includes(item.location)) {
      effects.push(p.effect);
    }
    if (p.tag &amp;&amp; !String((item.tags ?? {})[p.tag] ?? '').trim()) effects.push(p.effect);
  }
  if (effects.includes('deny')) return 'DENY';
  if (effects.includes('audit')) return 'AUDIT';
  return 'ALLOW';
}

// Preview of "delete this group": which resources go, and which lock stops it.
export function dryRunDelete(plan, groupName) {
  const group = plan.groups.find((g) =&gt; g.name === groupName);
  return {
    resources: group.resources.map((r) =&gt; r.name),
    blockedBy: lockVerdict(plan.locks, { plane: 'control', method: 'DELETE', scope: '/' + groupName }),
  };
}</code></pre>
<p>Chạy <code>node check-foundation.mjs ./foundation.solution.mjs</code> (chạy thật):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
PASS  1a tên nhóm hợp lệ
PASS  1b tên nhóm kết thúc bằng dấu chấm
PASS  1c storage account có dấu gạch
PASS  1d storage account hợp lệ
PASS  1e key vault dài 28 ký tự
PASS  1f loại lạ: không được nói "ổn"
PASS  2a tag của nhóm không tính cho tài nguyên
PASS  2b tags là null
PASS  2c giá trị trống coi như thiếu
PASS  3a đọc (GET) luôn qua
PASS  3b xoá nhóm có CanNotDelete
PASS  3c sửa tài nguyên có ReadOnly
PASS  3d CanNotDelete không cấm sửa
PASS  3e mặt phẳng dữ liệu không bị khoá
PASS  3f xoá nhóm cha khi con bị khoá
PASS  3g nhóm hàng xóm tên gần giống không bị khoá
PASS  4a region ngoài danh sách
PASS  4b global được miễn luật region
PASS  4c thiếu costCenter thì chỉ báo
PASS  4d vừa sai region vừa thiếu tag: chặn thắng báo
PASS  5a xem trước xoá nhóm prod
PASS  5b xem trước xoá nhóm dev
22/22 đạt
exit 0</div>
<p>Và <code>node report-foundation.mjs ./foundation.solution.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc plan.json
OK  rg-labflow-dev-sea
OK  stlabflowdev01
XEM st-labflow-dev                tên: characters or shape not allowed
XEM kv-labflow-dev-southeastasia  tên: length 28, allowed 3-24
XEM crlabflowdev01                thiếu tag: environment, costCenter | policy: DENY
    xoá nhóm này sẽ mất 4 tài nguyên; không lock nào chặn
OK  rg-labflow-prod-sea
XEM stlabflowprod01               thiếu tag: costCenter | policy: AUDIT
OK  kv-labflow-prod
    xoá nhóm này sẽ mất 2 tài nguyên; BỊ CHẶN bởi CanNotDelete tại /rg-labflow-prod-sea
OK  rg-labflow-prod-sea-dr
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
XEM thunghiem.                    tên: characters or shape not allowed | thiếu tag: owner, environment, costCenter | policy: DENY
    xoá nhóm này sẽ mất 0 tài nguyên; không lock nào chặn
5 mục cần xem</div>
<p>Câu trả lời cho trưởng nhóm từ bản rà soát này: năm mục cần sửa trước khi tạo. Hai tên sai luật (<code>st-labflow-dev</code> có dấu gạch; <code>kv-labflow-dev-southeastasia</code> dài 28 ký tự — bài 1.2 đã gợi ý <code>kv-labflow-dev-sea</code>); một registry ở <code>eastus</code> thiếu hai tag, sẽ bị Policy chặn; một storage prod thiếu <code>costCenter</code> (Policy chỉ báo, nhưng khách hàng sẽ hỏi); và nhóm <code>thunghiem.</code> sai cả tên, region lẫn tag. Nhóm prod đã có lock nên xoá nhầm bị chặn; nhóm <code>-dr</code> thì chưa có lock — nên hỏi xem có cần. "Không thấy lỗi" ở đây nghĩa là "luật trong bài không bắt được lỗi", không phải "Azure đã xác nhận".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dùng <code>foundation.solution.mjs</code> hoặc bản của bạn đạt 22/22. Sao <code>moc1.example.yml</code> thành <code>moc1.test.yml</code> (<code>cp moc1.example.yml moc1.test.yml</code>). Trong bản sao, đổi <code>kind: C</code> của dòng <code>grouping</code> thành <code>kind: A</code>. <em>Đoán</em> kết quả trước khi chạy <code>node check-moc1.mjs moc1.test.yml ./foundation.solution.mjs</code>.</li>
<li>Chép lại bản sao từ <code>moc1.example.yml</code> cho sạch, rồi xoá dòng lock của nhóm prod (đổi phần <code>locks:</code> thành <code>locks: []</code>). Đoán lại, chạy lại.</li>
<li>Chép lại bản sao sạch lần nữa, đổi <code>location</code> của nhóm dev sang <code>eastus</code>. Đoán rồi chạy.</li>
<li>Xoá bản sao bằng <code>rm moc1.test.yml</code> và viết ba câu cho trưởng nhóm: lỗi nào Policy sẽ chặn thật, lỗi nào chỉ báo, và vì sao nhóm prod vẫn cần lock khi đã có RBAC.</li>
</ol>
<p>Kết quả của ba lần chạy (chạy thật trên máy soạn):</p>
<div class="out">--- bước 1: đổi kind của dòng grouping từ C sang A
kiểm moc1.test.yml
  - map grouping: resource group của Azure là thùng chứa bắt buộc: kiểu C
CHƯA ĐẠT: 1 lỗi
--- bước 2: bỏ lock của nhóm prod
kiểm moc1.test.yml
  - nhóm prod rg-labflow-prod-sea: chưa có lock CanNotDelete trong locks
CHƯA ĐẠT: 1 lỗi
--- bước 3: chuyển nhóm dev sang eastus
kiểm moc1.test.yml
  - nhóm rg-labflow-dev-sea: location eastus không nằm trong southeastasia
CHƯA ĐẠT: 1 lỗi</div>
<p><strong>Đạt khi:</strong> mỗi bước in đúng một lỗi (<code>CHƯA ĐẠT: 1 lỗi</code>), khớp các dòng ở trên; bản mẫu nguyên vẹn vẫn in <code>ĐẠT</code>.</p></div>
<p>Bài tiếp theo: <a href="/courses/azure-devops/learn?lessonSlug=azd-1-7-quiz">1.7 — Kiểm tra Chương 1</a>. Sau đó là chương 2 — danh tính, bắt đầu bằng <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1 Microsoft Entra ID</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Thùng chứa bắt buộc cho tài nguyên Azure; xoá nhóm là xoá hết bên trong.</span></div>
<div class="kv"><span class="k">Tag (nhãn)</span><span class="v">Cặp tên-giá trị gắn lên nhóm hoặc tài nguyên; không tự chảy từ nhóm xuống tài nguyên.</span></div>
<div class="kv"><span class="k">Lock (khoá chống xoá/sửa)</span><span class="v"><code>CanNotDelete</code> chặn xoá, <code>ReadOnly</code> chặn cả sửa; chỉ áp mặt phẳng điều khiển.</span></div>
<div class="kv"><span class="k">Azure Policy (luật cấu hình)</span><span class="v">Luật do Azure thi hành; <code>audit</code> chỉ báo, <code>deny</code> từ chối lúc tạo.</span></div>
<div class="kv"><span class="k">Dry run (chạy thử không tác động)</span><span class="v">Xem trước hậu quả của một lệnh mà chưa thực hiện nó.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Chỗ một luật hay quyền áp dụng; con nằm sau dấu gạch chéo của cha.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">0 là thành công; khác 0 làm bước pipeline đỏ.</span></div>
<div class="kv"><span class="k">Milestone (mốc dự án)</span><span class="v">Sản phẩm nộp được của từng chương, nối thành dự án LabFlow trên Azure.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một bản vẽ nền kiểm được bằng máy: tên đúng luật từng loại, tag nằm trên chính tài nguyên, region trong danh sách, lock đúng chỗ.</li>
<li>Lock chặn xoá cha khi con bị khoá, và không chặn nhóm anh em: so địa chỉ theo từng đoạn, không theo chữ đầu.</li>
<li>Policy: <code>audit</code> để đo, <code>deny</code> để chặn; khi cả hai cùng vi phạm, chặn thắng.</li>
<li>Bộ kiểm trả xanh khi chưa kiểm gì là nguy hiểm nhất; hãy thấy nó đỏ đúng chỗ trước khi tin.</li>
<li>Mốc 1 là bản đồ hạ tầng của chính bạn đặt cạnh AWS và Azure, kèm nền đã kiểm bằng chính hàm bạn viết.</li>
<li>Chạy đồ thật thì ngân sách trước, nhóm riêng có tag, lock cho prod, và một lệnh dọn.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lock resources to prevent changes</span><span class="lc-sub">Hai mức lock, kế thừa, và những thứ lock không chặn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Naming rules and restrictions</span><span class="lc-sub">Độ dài, ký tự và phạm vi duy nhất của từng loại tài nguyên.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Use tags to organize Azure resources</span><span class="lc-sub">Giới hạn tag và việc tag không kế thừa.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">What is Azure Policy?</span><span class="lc-sub">Định nghĩa, gán, effect và báo cáo tuân thủ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">Bảng đối chiếu chính thức để điền cột aws và azure của Mốc 1.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines YAML schema</span><span class="lc-sub">trigger, pool, steps và task trong tệp pipeline.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — Chapter 1 quiz (8 questions)|||1.7 — Kiểm tra chương 1 (8 câu)",
      slug: "azd-1-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn Chương 1: bản đồ AWS–Azure, NSG, tenant, tag, lock và mặt phẳng dữ liệu, Activity log, ngân sách và Azure Policy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.7 · Quiz</span>
<h2>You can read the Azure map, the cost bill and the guard rails before you press Enter</h2>
<p class="lead">Eight situations from the first six lessons of Chapter 1, the kind an intern meets in the first weeks of a project on a customer's Azure. You have 12 minutes. Read the command or the setting in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what <code>az group delete</code> removes, and what I check first.</li>
<li>I can explain why an AWS security group habit ("nothing open means nothing reaches me") is not enough for a network security group (NSG).</li>
<li>I can tell which tenant (the identity space of an organisation) and which subscription (the billing unit) my terminal is using.</li>
<li>I can say why a tag on a resource group does not appear on the resources inside it, and name two ways to fix that.</li>
<li>I can say what a resource lock stops (control plane) and what it does not (data plane), and how far back the Activity log looks by default.</li>
<li>I can say what a budget does not do, and which Azure Policy effect blocks and which only reports.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">1.1 AWS to Azure map</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2 Hierarchy</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3 Resource Manager</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 Cost</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Governance</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-6-lab">1.6 Chapter lab</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Map from AWS</span><span class="lz-d">Same job, different shape: resource group, storage account plus container, NSG.</span></div><div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Where you stand</span><span class="lz-d">Tenant, management group, subscription, resource group; naming; tags that do not flow down.</span></div><div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">One front desk</span><span class="lz-d">Every change goes through Azure Resource Manager (ARM); locks and the Activity log live on the control plane.</span></div><div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">What it costs</span><span class="lz-d">Meters, free tiers, budgets that warn but do not stop anything.</span></div><div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Guard rails</span><span class="lz-d">Azure Policy effects, scopes and the gap between reporting and blocking.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting a name instead of the mechanism.</strong> "Group", "security", "budget", "audit" and "lock" all sound as if something is protected or stopped. Before you answer, ask what the thing really does: delete, allow, warn, report or block, and on which plane (control or data) and at which scope. Then check the real state with a command instead of trusting the word.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then redo the matching step of the lesson. At work or in an interview, "I would check the scope and the plane first" plus the command name beats a guess. After the quiz, the Chapter 1 lab (1.6) is the place to prove the same rules with code.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure for AWS professionals</span><span class="lc-sub">The official AWS to Azure service comparison; read it again after the quiz with your wrong answers in mind.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Cost Management and Billing</span><span class="lc-sub">Official documentation for budgets, alerts and cost analysis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.7 · Kiểm tra</span>
<h2>Bạn đọc được bản đồ Azure, hoá đơn và các rào chắn trước khi bấm Enter</h2>
<p class="lead">Tám tình huống rút từ sáu bài đầu của Chương 1, đúng loại chuyện một intern (thực tập sinh) gặp trong vài tuần đầu ở dự án chạy trên Azure của khách. Bạn có 12 phút. Đọc kỹ lệnh hoặc cấu hình trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được <code>az group delete</code> xoá những gì, và tôi kiểm gì trước khi gõ nó.</li>
<li>Tôi giải thích được vì sao thói quen với security group (nhóm bảo mật) của AWS — "không mở cổng thì không ai vào" — chưa đủ cho network security group (NSG, nhóm bảo mật mạng) của Azure.</li>
<li>Tôi biết terminal của mình đang đứng ở tenant (không gian danh tính của tổ chức) nào và subscription (đơn vị tính tiền) nào.</li>
<li>Tôi nói được vì sao tag (nhãn) đặt trên resource group (nhóm tài nguyên) không tự có trên tài nguyên bên trong, và kể được hai cách khắc phục.</li>
<li>Tôi nói được resource lock (khoá tài nguyên) chặn gì (mặt phẳng điều khiển) và không chặn gì (mặt phẳng dữ liệu), và Activity log (nhật ký hoạt động) mặc định nhìn lại bao xa.</li>
<li>Tôi nói được budget (ngân sách) không làm gì, và effect (phản ứng) nào của Azure Policy chặn thật, effect nào chỉ báo.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">1.1 Bản đồ AWS sang Azure</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2 Phân cấp</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3 Resource Manager</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 Chi phí</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Quản trị</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-1-6-lab">1.6 Lab chương</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Bản đồ từ AWS</span><span class="lz-d">Cùng việc, khác hình dạng: resource group, storage account kèm container, NSG.</span></div><div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Mình đang đứng đâu</span><span class="lz-d">Tenant, management group (nhóm quản lý), subscription, resource group; đặt tên; tag không chảy xuống.</span></div><div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Một quầy một cửa</span><span class="lz-d">Mọi thay đổi đi qua Azure Resource Manager (ARM, bộ quản lý tài nguyên); lock và Activity log nằm ở mặt phẳng điều khiển.</span></div><div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Tốn bao nhiêu</span><span class="lz-d">Công tơ, gói miễn phí, ngân sách chỉ cảnh báo chứ không dừng gì.</span></div><div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Rào chắn</span><span class="lz-d">Effect của Azure Policy, phạm vi áp, và khoảng cách giữa báo cáo với chặn thật.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin cái tên thay vì cơ chế.</strong> "Group" (nhóm), "security" (bảo mật), "budget" (ngân sách), "audit" (kiểm toán) và "lock" (khoá) đều nghe như có gì đó được bảo vệ hoặc bị dừng. Trước khi chọn, hãy hỏi nó thật sự làm gì: xoá, cho qua, cảnh báo, báo cáo hay chặn; ở mặt phẳng nào (điều khiển hay dữ liệu) và phạm vi nào. Rồi kiểm trạng thái thật bằng lệnh thay vì tin vào chữ.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi làm lại bước tương ứng trong bài. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm phạm vi và mặt phẳng trước" kèm đúng tên lệnh tốt hơn là đoán. Sau bài này, lab chương 1 (1.6) là nơi chứng minh cùng các luật đó bằng mã.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure cho người đã dùng AWS</span><span class="lc-sub">Bảng đối chiếu chính thức AWS sang Azure; đọc lại sau bài kiểm tra với những câu bạn đã sai trong đầu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Cost Management and Billing</span><span class="lc-sub">Tài liệu chính thức về ngân sách, cảnh báo và phân tích chi phí.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate says \"tidy up the old group\" and you run: az group delete --name rg-labflow-old --yes. A colleague's PostgreSQL server also lives in rg-labflow-old. What happens?|||Đồng đội nhờ \"dọn cái group cũ\" và bạn gõ: az group delete --name rg-labflow-old --yes. Máy chủ PostgreSQL của một đồng nghiệp cũng nằm trong rg-labflow-old. Chuyện gì xảy ra?",
            "options": [
              "Only the group label is removed; the resources stay and become ungrouped|||Chỉ nhãn nhóm bị bỏ; tài nguyên vẫn còn và thành tài nguyên không thuộc nhóm nào",
              "The command is refused because the group is not empty|||Lệnh bị từ chối vì nhóm chưa trống",
              "The group and everything inside it are deleted, PostgreSQL included|||Nhóm và mọi thứ bên trong bị xoá, kể cả PostgreSQL",
              "Only resources tagged environment=dev are deleted|||Chỉ tài nguyên có tag environment=dev bị xoá"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "An Azure resource group is a lifecycle container, not a label like AWS Resource Groups: deleting it deletes what is inside. The tempting option A is the AWS habit. Before deleting, run az resource list --resource-group <name> --output table, check the subscription with az account show, and do not add --yes when typing by hand.|||Resource group của Azure là thùng chứa theo vòng đời, không phải nhãn như AWS Resource Groups: xoá nhóm là xoá cả đồ bên trong. Phương án A hấp dẫn vì đó là thói quen từ AWS. Trước khi xoá, chạy az resource list --resource-group <tên> --output table, kiểm subscription bằng az account show, và đừng thêm --yes khi gõ tay."
          },
          {
            "question": "A PostgreSQL VM sits in a subnet whose NSG has one custom rule: allow SSH (22) from the admin IP. You never opened port 5432. A second VM in the same virtual network connects to 5432 on the database VM. What is the most likely result?|||Một VM PostgreSQL nằm trong subnet có NSG chỉ với một luật tự đặt: cho SSH (22) từ IP của quản trị viên. Bạn chưa từng mở cổng 5432. Một VM thứ hai trong cùng mạng ảo kết nối tới cổng 5432 của VM database. Kết quả nhiều khả năng nhất là gì?",
            "options": [
              "It connects: default rule AllowVnetInBound (65000) allows traffic inside the VNet|||Kết nối được: luật mặc định AllowVnetInBound (65000) cho lưu lượng trong VNet",
              "It fails, because an NSG denies everything that is not explicitly allowed, like an AWS security group|||Thất bại, vì NSG chặn mọi thứ chưa được cho phép rõ ràng, giống security group của AWS",
              "It fails, because port 5432 is not opened to the internet|||Thất bại, vì cổng 5432 chưa được mở ra internet",
              "It connects only if both VMs share the same subnet|||Chỉ kết nối được nếu hai VM cùng một subnet"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "NSG default rules include AllowVnetInBound (65000) and DenyAllInBound (65500); custom rules use priorities 100 to 4096 and the smaller number is checked first. Traffic from inside the virtual network is therefore allowed unless you add a rule. Option B is the AWS security group habit. Fix: allow only the sources that need 5432 (small number), then add a deny for the rest of the virtual network (larger number, still below 65000), and test again.|||Luật mặc định của NSG gồm AllowVnetInBound (65000) và DenyAllInBound (65500); luật tự đặt dùng ưu tiên 100 đến 4096 và số nhỏ được xét trước. Vì vậy lưu lượng từ trong mạng ảo được cho qua nếu bạn không thêm luật. Phương án B là thói quen security group của AWS. Cách sửa: cho đúng nguồn cần dùng 5432 (số nhỏ), rồi thêm một luật cấm phần còn lại của mạng ảo (số lớn hơn nhưng vẫn dưới 65000), và kiểm lại."
          },
          {
            "question": "On day one at the customer's, you log in with the email your mentor invited. az login succeeds, but az account list shows an empty or unfamiliar list. What do you do before running any create or delete command?|||Ngày đầu ở chỗ khách, bạn đăng nhập bằng email mà mentor đã mời. az login thành công nhưng az account list ra danh sách trống hoặc lạ. Bạn làm gì trước khi chạy bất kỳ lệnh tạo hay xoá nào?",
            "options": [
              "Create a new subscription in the tenant you see, so the lab has somewhere to go|||Tạo một subscription mới ở tenant đang thấy để lab có chỗ chạy",
              "Ask for Owner at the tenant root group so everything becomes visible|||Xin quyền Owner ở nhóm gốc của tenant để thấy được mọi thứ",
              "Run az group create anyway; if it works, the subscription must be the customer's|||Cứ chạy az group create; nếu chạy được thì subscription chắc là của khách",
              "Run az account show, then switch with az login --tenant and az account set|||Chạy az account show, rồi chuyển bằng az login --tenant và az account set"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "One email can belong to several tenants, and the CLI may have signed you in to your own. az account show tells you which tenant and subscription the terminal is using; az login --tenant and az account set move you to the right ones. Option C is the dangerous one: a command that succeeds can succeed in the wrong place.|||Một email có thể thuộc nhiều tenant, và CLI có thể đã đưa bạn vào tenant của chính bạn. az account show cho biết terminal đang dùng tenant và subscription nào; az login --tenant và az account set đưa bạn tới đúng chỗ. Phương án C nguy hiểm nhất: lệnh chạy được vẫn có thể chạy ở sai chỗ."
          },
          {
            "question": "Resource group rg-labflow-prod has the tag costCenter=labflow. In cost analysis grouped by that tag, the VM inside the group shows as untagged. Policy and tag inheritance in Cost Management are both off. Why, and what are valid fixes?|||Resource group rg-labflow-prod có tag costCenter=labflow. Trong phân tích chi phí nhóm theo tag đó, VM bên trong nhóm lại hiện là không có tag. Azure Policy và tag inheritance (kế thừa tag) của Cost Management đều đang tắt. Vì sao, và cách sửa hợp lệ là gì?",
            "options": [
              "Tags flow down automatically; wait up to 24 hours and the VM will show the tag|||Tag tự chảy xuống; chờ tối đa 24 giờ là VM sẽ hiện tag",
              "Resources do not inherit tags; tag the VM, use Policy, or turn on Cost Management tag inheritance|||Tài nguyên không thừa hưởng tag; gắn tag cho VM, dùng Policy, hoặc bật tag inheritance của Cost Management",
              "Add the same tag to the subscription, because the subscription is the parent of the VM and its tags reach every child|||Gắn cùng tag lên subscription, vì subscription là cha của VM nên tag ở đó mới chảy xuống mọi tài nguyên bên dưới",
              "The role assignment on the resource group blocks tags from reaching the VM|||Lần gán vai trò ở resource group chặn không cho tag tới được VM"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Unlike role assignments, tags are not inherited by resources. Valid routes are tagging each resource, an Azure Policy that sets or inherits the tag on the resource itself, or Cost Management tag inheritance, which only copies tags onto usage records for reporting (it does not change the resource). Option A confuses tags with RBAC; waiting fixes nothing when no inheritance is on.|||Khác với lần gán quyền, tag không được tài nguyên thừa hưởng. Ba đường hợp lệ: gắn tag cho từng tài nguyên, dùng Azure Policy để ghi hoặc kế thừa tag lên chính tài nguyên, hoặc bật tag inheritance của Cost Management — cách này chỉ chép tag vào bản ghi sử dụng để báo cáo, không sửa tài nguyên. Phương án A lẫn tag với RBAC; chờ không giúp gì khi chưa bật cơ chế kế thừa nào."
          },
          {
            "question": "A CanNotDelete lock is set on storage account stlabflowprod. A script then (1) deletes one blob through the account's blob endpoint, and (2) calls the Azure Resource Manager API to delete the storage account itself. What happens?|||Một lock CanNotDelete được đặt trên storage account stlabflowprod. Sau đó một script (1) xoá một blob qua địa chỉ blob của tài khoản, và (2) gọi API của Azure Resource Manager để xoá chính storage account. Chuyện gì xảy ra?",
            "options": [
              "Both are blocked, because the lock protects everything in the account|||Cả hai đều bị chặn, vì lock bảo vệ mọi thứ trong tài khoản",
              "Both succeed, because the script holds Owner and Owner ignores locks|||Cả hai đều chạy được, vì script có Owner và Owner bỏ qua lock",
              "Deleting the blob succeeds (data plane); deleting the account through ARM is blocked|||Xoá blob thành công (mặt phẳng dữ liệu); xoá tài khoản qua ARM bị chặn",
              "The blob delete is blocked and deleting the account succeeds, because locks work from the data upward|||Xoá blob bị chặn còn xoá tài khoản thành công, vì lock chạy từ dữ liệu đi lên"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Locks apply to control plane operations (calls to ARM). Reading or deleting data inside a resource goes to the data plane and is not stopped by a lock, so a lock is no backup. Option B is wrong: a lock overrides even Owner until someone with the right to remove locks removes it. Keep real backups for data that matters.|||Lock áp cho thao tác ở mặt phẳng điều khiển (các lời gọi tới ARM). Đọc hay xoá dữ liệu bên trong tài nguyên đi qua mặt phẳng dữ liệu nên lock không chặn được; lock không thay cho sao lưu. Phương án B sai: lock đè cả quyền Owner cho tới khi người có quyền gỡ lock gỡ nó. Dữ liệu quan trọng thì phải có bản sao lưu thật."
          },
          {
            "question": "Someone deleted a storage account last Tuesday. You run az monitor activity-log list --resource-group rg-labflow-prod and get an empty list. Which conclusion is safest?|||Có người đã xoá một storage account hôm thứ Ba tuần trước. Bạn chạy az monitor activity-log list --resource-group rg-labflow-prod và nhận danh sách rỗng. Kết luận nào an toàn nhất?",
            "options": [
              "Not proven yet: the default window is short; add --offset, then check the subscription|||Chưa chứng minh được gì: mặc định chỉ nhìn lại ngắn; thêm --offset rồi kiểm subscription",
              "Nobody deleted it, because an empty log means no control plane change happened|||Không ai xoá cả, vì log rỗng nghĩa là không có thay đổi nào ở mặt phẳng điều khiển",
              "The event is lost, because the Activity log keeps only the last 24 hours|||Sự kiện đã mất, vì Activity log chỉ giữ 24 giờ gần nhất",
              "Deleting a storage account is a data plane action, so it is never written to the Activity log|||Xoá storage account là thao tác mặt phẳng dữ liệu nên không bao giờ được ghi vào Activity log"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The command defaults to the last 6 hours and a maximum of 50 events, and the Activity log keeps 90 days. Use --offset (for example 7d), confirm the subscription with az account show, and raise --max-events if needed. Deleting an account is a control plane call, so it is logged; option D mixes the planes. An empty result is a reason to widen the search, not to stop.|||Lệnh mặc định chỉ nhìn 6 giờ gần nhất và tối đa 50 sự kiện, còn Activity log giữ 90 ngày. Dùng --offset (ví dụ 7d), xác nhận subscription bằng az account show và tăng --max-events nếu cần. Xoá tài khoản là lời gọi mặt phẳng điều khiển nên có ghi log; phương án D lẫn hai mặt phẳng. Kết quả rỗng là lý do để mở rộng tìm kiếm chứ chưa phải để dừng."
          },
          {
            "question": "A budget of 100 USD with a 90% alert is set on rg-labflow-dev, which holds a running AKS cluster. Over a weekend the spend passes the threshold. What does the budget do?|||Một budget 100 USD có cảnh báo ở mức 90% được đặt trên rg-labflow-dev, nơi có một cụm AKS đang chạy. Cuối tuần chi tiêu vượt ngưỡng. Budget làm gì?",
            "options": [
              "It stops the cluster nodes as soon as 90% is reached|||Nó dừng các node của cụm ngay khi chạm 90%",
              "It deletes the resource group at 100% to protect the card|||Nó xoá resource group khi chạm 100% để bảo vệ thẻ",
              "It alerts at the exact minute the threshold is crossed, because cost data arrives in real time, and the cluster keeps running|||Nó gửi cảnh báo đúng phút vượt ngưỡng, vì dữ liệu chi phí về theo thời gian thực, còn cụm vẫn chạy",
              "It emails recipients after the next evaluation; resources keep running unless an action group acts|||Nó gửi email sau lần đánh giá kế tiếp; tài nguyên vẫn chạy trừ khi có action group can thiệp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A budget compares cost with a threshold on a schedule and then notifies; it does not stop or delete anything. To react automatically, attach an action group (for example a webhook that runs your script). Option A confuses a budget with the spending limit of a free account, which is a different protection. The alert can lag by about a day, so check cost analysis yourself and clean up with az group delete.|||Budget so chi phí với ngưỡng theo lịch rồi gửi thông báo; nó không dừng hay xoá gì. Muốn phản ứng tự động thì gắn action group (ví dụ webhook chạy script của bạn). Phương án A lẫn budget với spending limit của tài khoản miễn phí, vốn là một lớp bảo vệ khác. Cảnh báo có thể trễ khoảng một ngày, nên hãy tự xem cost analysis và dọn bằng az group delete."
          },
          {
            "question": "An hour ago you assigned the policy \"require tag costCenter\" with effect Audit at subscription scope. An intern now creates a resource group without the tag. What happens?|||Một giờ trước bạn gán policy \"bắt buộc có tag costCenter\" với effect Audit ở phạm vi subscription. Giờ một intern tạo resource group không có tag. Chuyện gì xảy ra?",
            "options": [
              "The creation is blocked with a policy error|||Việc tạo bị chặn kèm lỗi policy",
              "The group is created and reported as non-compliant; blocking needs effect Deny|||Nhóm được tạo và bị báo là không tuân thủ; muốn chặn phải dùng effect Deny",
              "The group is created and the tag is added to it automatically, because Audit repairs what it finds|||Nhóm được tạo và tag được tự thêm vào, vì Audit tự sửa những gì nó phát hiện",
              "The group is created and then deleted when the next scan runs|||Nhóm được tạo rồi bị xoá ở lượt quét kế tiếp"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Audit lets the request through and marks the resource non-compliant; Deny blocks at create or update time; adding the tag automatically would be the modify effect, which needs a managed identity. Policy never deletes existing resources. Turn rules on gradually: report with Audit, fix what shows, then switch to Deny.|||Audit cho yêu cầu đi qua và đánh dấu tài nguyên là không tuân thủ; Deny chặn ngay lúc tạo hoặc sửa; tự thêm tag là effect modify, cần managed identity. Policy không bao giờ xoá tài nguyên đã có. Hãy bật luật dần dần: báo bằng Audit, sửa những gì hiện ra, rồi mới chuyển sang Deny."
          }
        ]
      },
    },
  ],
};
