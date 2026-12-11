/**
 * azure-devops — Section 0 — Azure through AWS eyes / Mục 0 — Nhìn Azure bằng con mắt người đã học AWS
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T07:25. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Azure through AWS eyes|||Mục 0 — Nhìn Azure bằng con mắt người đã học AWS",
  description: "Không học lại cloud — chỉ học chỗ Azure khác.",
  lessons: [
    {
      title: "Start here (1/2) — What Azure and Azure DevOps are, a short history, and why outsourcing projects use them|||Bắt đầu tại đây (1/2) — Azure và Azure DevOps là gì, lịch sử ngắn, và vì sao dự án outsourcing dùng chúng",
      slug: "azd-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Azure và Azure DevOps là gì, các mốc lịch sử có nguồn, cây phân cấp và quyền, vì sao dự án outsourcing dùng, việc làm và câu hỏi phỏng vấn intern DevOps.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — Azure and Azure DevOps, a short history, why outsourcing uses them|||Bắt đầu tại đây (1/2) — Azure và Azure DevOps, lịch sử ngắn, vì sao outsourcing dùng
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Azure and Azure DevOps</span>
<h2>Azure is where the application runs, Azure DevOps is where the team builds it — two different things that often travel together</h2>
<p class="lead">You have studied AWS, so this course does not re-teach "what is cloud". This lesson answers: what Azure and Azure DevOps are, when they appeared, why an outsourcing project may require them, and what a DevOps intern should be able to say in an interview.</p>

<h3>A scene to picture (hypothetical)</h3>
<p>First week of your internship, the lead says: "Our client is on Microsoft. You have been added to their <strong>tenant</strong> (an organisation's private identity space). Pick up a <strong>work item</strong> (a task ticket) in Boards, open a <strong>pull request</strong> (PR, a request to merge code) in Repos, and the pipeline will take it to staging (the trial environment before production)."</p>
<p>That sentence holds five unfamiliar things. By the end of the course you can explain all five and do them yourself. For now you only need the map.</p>

<h3>What Azure is — and what you already know</h3>
<p><strong>Microsoft Azure</strong> is Microsoft's public cloud (infrastructure rented over the internet). Same category as AWS: virtual machines, networking, storage, databases, containers, access control, monitoring.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-8-bat-dau-tai-day">Cloud AWS — Start here</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">0.6 — The cloud map</a>: you rent infrastructure, pay for use, and share responsibility with the provider. All of that still holds on Azure. This course teaches only where Azure <em>differs</em>.</p></div>
<p>The table below is a taste of the comparison map. Microsoft publishes a whole documentation set for people who know AWS, and itself warns that matched services do <em>not</em> have feature-for-feature parity. The full table is in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">lesson 1.1</a>.</p>
<table>
<thead><tr><th>You know on AWS</th><th>Closest on Azure</th><th>Watch out for</th></tr></thead>
<tbody>
<tr><td>Account</td><td>Subscription (the billing unit)</td><td>User identities live in the tenant, not in the subscription</td></tr>
<tr><td>AWS Organizations</td><td>Management group</td><td>Unlike an SCP: a role assignment on a management group really <em>grants</em> access to every subscription below; blocking configurations is the job of Azure Policy</td></tr>
<tr><td>IAM</td><td>Microsoft Entra ID + Azure RBAC</td><td>Split in two: "who you are" and "what you may do"</td></tr>
<tr><td>EC2</td><td>Virtual Machines</td><td>Shutting down inside the OS may not stop the bill (lesson 4.1)</td></tr>
<tr><td>S3</td><td>Blob Storage (object store)</td><td>Lives inside a "storage account" (lesson 6.1)</td></tr>
<tr><td>Secrets Manager, KMS</td><td>Key Vault</td><td>Secrets, keys and certificates in one service</td></tr>
<tr><td>CloudWatch</td><td>Azure Monitor</td><td>Logs are queried with the KQL language (lesson 7.1)</td></tr>
<tr><td>EKS · ECR</td><td>AKS · Azure Container Registry</td><td>AKS is Kubernetes managed by Azure</td></tr>
</tbody>
</table>
<p>The management group row is the easiest to get wrong if you know SCPs (service control policies of AWS Organizations). An SCP only sets a <em>ceiling</em>: attaching one gives nobody any access. A management group is just a place in the tree, and what happens depends on what you attach to it:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Role assignment</span><span class="lz-v">Grants. Example: give An the Contributor role on the management group and An can create, change and delete resources in every subscription below it.</span></div>
<div class="lz-layer"><span class="lz-k">Azure Policy assignment</span><span class="lz-v">Restricts configuration. Example: a policy that denies regions outside the allowed list also stops someone who holds Contributor. It grants nobody access.</span></div>
</div>

<h3>What Azure DevOps is — do not confuse it with Azure</h3>
<p><strong>Azure DevOps</strong> is not "the DevOps part inside Azure". It is a set of team tools for software, with its own site, its own organization and its own invited users. Analogy: Azure is the <em>building</em> where the application lives; Azure DevOps is the <em>project office</em> that assigns work, keeps the drawings and sends the trucks to the building.</p>
<table>
<thead><tr><th>Service</th><th>What it does</th><th>Something similar you know</th></tr></thead>
<tbody>
<tr><td>Azure Boards</td><td>Work items, backlog (waiting work), sprints (short work cycles)</td><td>Jira, CT Work, GitHub Issues/Projects</td></tr>
<tr><td>Azure Repos</td><td>Git repositories (and TFVC, an older kind of version control), pull requests, branch policies</td><td>GitHub, GitLab</td></tr>
<tr><td>Azure Pipelines</td><td>Automated build, test, deploy (CI/CD)</td><td>GitHub Actions, Jenkins, GitLab CI</td></tr>
<tr><td>Azure Artifacts</td><td>Package feeds for npm, Maven, NuGet…</td><td>GitHub Packages</td></tr>
<tr><td>Azure Test Plans</td><td>Test case management and manual test runs</td><td>A test team's Excel test-case sheet</td></tr>
</tbody>
</table>
<p>It comes in two forms: <strong>Azure DevOps Services</strong> (cloud, run by Microsoft) and <strong>Azure DevOps Server</strong> (installed on the company's own machines, for places that must keep data on-premises).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I have Azure DevOps, so I have Azure".</strong> No. Access is granted separately in the two systems: you can be invited to an Azure DevOps project to write code and see no Azure resource at all, and the reverse. When you ask for access, say which one: "which <em>Azure DevOps project</em>" or "which <em>Azure resource group</em>".</p></div>

<h3>A short history: a few dates, and why an intern needs the old names</h3>
<p>Every date below was read from Microsoft's own pages on 8 December 2026; links are at the end.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">27 Oct 2008 — Windows Azure announced</div><div class="lz-nsub">Unveiled at the PDC developer conference, first as a limited preview.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1 Feb 2010 — general availability</div><div class="lz-nsub">Windows Azure and SQL Azure became generally available (GA) in 21 countries.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">3 Apr 2014 — renamed Microsoft Azure</div><div class="lz-nsub">Announced 25 March 2014. "Windows" was dropped: the platform is not only for Windows.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">10 Sep 2018 — Azure DevOps announced</div><div class="lz-nsub">The evolution of Visual Studio Team Services (VSTS): Pipelines, Boards, Artifacts, Repos, Test Plans.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">5 Mar 2019 — Azure DevOps Server 2019</div><div class="lz-nsub">The on-premises line, Team Foundation Server (TFS), carries the new name from this version.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">2023 — Azure Active Directory becomes Microsoft Entra ID</div><div class="lz-nsub">Announced 11 July 2023, renaming started 15 August 2023. Features, APIs and pricing stayed.</div></div></div>
</div>
<p><strong>Why remember old names?</strong> Outsourcing projects often live for years. Handover documents, variable names and job posts may still say "TFS", "VSTS", "Azure AD". Know the mapping and you will not hunt for a product that was renamed.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Windows Azure (old)</span><span class="v">Now Microsoft Azure.</span></div>
<div class="kv"><span class="k">VSTS (old)</span><span class="v">Now Azure DevOps Services.</span></div>
<div class="kv"><span class="k">TFS (old)</span><span class="v">Now Azure DevOps Server.</span></div>
<div class="kv"><span class="k">Azure AD (old)</span><span class="v">Now Microsoft Entra ID. On-premises "Active Directory" was <em>not</em> renamed and is a different thing.</span></div>
</div>

<h3>The hierarchy: the first thing to know by heart</h3>
<p>Every Azure resource sits in a tree. The Azure Resource Manager documentation (ARM is the common management layer that receives every create, change and delete) names four scope levels: management group, subscription, resource group, resource. Above them, on the identity side, is the tenant.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tenant (Entra ID)</span><span class="lz-v">The company building: every employee, group and application is registered here</span></div>
<div class="lz-layer"><span class="lz-k">Management group</span><span class="lz-v">A division: groups several subscriptions under common rules</span></div>
<div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">One department's own utility contract: separate bill and limits</span></div>
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">One project's box: throw the box away and everything inside goes</span></div>
<div class="lz-layer"><span class="lz-k">Resource</span><span class="lz-v">Each item: a web app, a database, a Key Vault…</span></div>
</div>
<p>Two rules follow the tree. One: settings and access assigned higher up are <strong>inherited</strong> below. Two: deleting a resource group <strong>deletes every resource in it</strong>. Rule two lets you clean a lab with one command; it is also the fastest way to cause a disaster with a mistyped name.</p>

<h3>Step by step 1 — read a command's help before you type it</h3>
<p>The <strong>Azure CLI</strong> (command-line interface, command name <code>az</code>) has built-in help: no sign-in, creates nothing, costs nothing. The code below really ran on the authoring machine (macOS arm64) with an empty <code>az</code> configuration directory:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
console.log('$ az version   (field: azure-cli)');
console.log(az('version', '--query', '"azure-cli"', '-o', 'tsv').trim());
for (const cmd of [['group', 'create'], ['group', 'delete']]) {
  console.log(&#96;&#92;n$ az &#36;{cmd.join(' ')} --help&#96;);
  const lines = az(...cmd, '--help').split('&#92;n');
  const from = lines.findIndex((l) =&gt; l.startsWith('Command'));
  const to = lines.findIndex((l) =&gt; l.startsWith('Global'));
  console.log(lines.slice(from, to).join('&#92;n').trimEnd());
}</code></pre>
<div class="out">$ az version   (field: azure-cli)
2.93.0

$ az group create --help
Command
    az group create : Create a new resource group.

Arguments
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
                                               You can configure the default location using &#96;az
                                               configure --defaults location=&lt;location&gt;&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --managed-by                             : The ID of the resource that manages this resource
                                               group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
                                               Use '' to clear existing tags.

$ az group delete --help
Command
    az group delete : Delete a resource group.

Arguments
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --force-deletion-types -f                : The resource types you want to force delete.  Allowed
                                               values: Microsoft.Compute/virtualMachineScaleSets,
                                               Microsoft.Compute/virtualMachines,
                                               Microsoft.Databricks/workspaces.
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.</div>
<p>Three things to read: <code>az group create</code> requires <code>--name</code> and <code>--location</code> (the region, where the data centres are); <code>--tags</code> (key=value labels) is optional; <code>az group delete --yes</code> skips the confirmation question — handy in scripts, dangerous by hand. You can run both <code>--help</code> commands right after you <a href="https://learn.microsoft.com/en-us/cli/azure/install-azure-cli" target="_blank" rel="noopener">install the Azure CLI</a>.</p>
<p>Next are the commands that touch a real account. <strong>Do not type them yet</strong>: do <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1 — lab setup</a> first, because that is where you set a budget and cost alerts.</p>
<pre><code class="language-bash"><span class="tok-comment"># sign in and check which subscription you are in</span>
az login
az account show --output table

<span class="tok-comment"># create the lab "box", labelled with owner and environment</span>
az group create --name rg-labflow-dev --location southeastasia --tags owner=cuong environment=dev
az group show --name rg-labflow-dev --output table

<span class="tok-comment"># CLEAN UP: delete the whole box (az will ask, since there is no --yes)</span>
az group delete --name rg-labflow-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> after <code>az login</code>, your subscription list or name; after <code>group create</code> and <code>group show</code>, a group named <code>rg-labflow-dev</code> in <code>southeastasia</code>; <code>group delete</code> asks before deleting. <strong>Done when:</strong> <code>az group exists --name rg-labflow-dev</code> returns <code>false</code> after cleanup.</p></div>

<h3>Step by step 2 — how access flows down the tree (simulation)</h3>
<p><strong>Entra ID</strong> is like HR issuing staff badges: it answers "who are you". <strong>Azure RBAC</strong> (role-based access control) is like the door card that opens the right rooms: it answers "what may you do, and where". A <strong>role assignment</strong> has three parts: <em>who</em> (security principal), <em>which role</em> (role definition), <em>which scope</em>.</p>
<p>Suppose you are the intern: <code>Reader</code> on the client's whole subscription, and <code>Contributor</code> (create, change, delete resources) only on the dev resource group. The role file below follows the built-in roles page, except that Contributor's <code>notActions</code> is <strong>shortened</strong> to the three access-management lines:</p>
<pre><code class="language-json">{
  "Reader": { "actions": ["*/read"], "notActions": [], "dataActions": [] },
  "Contributor": {
    "actions": ["*"],
    "notActions": [
      "Microsoft.Authorization/*/Delete",
      "Microsoft.Authorization/*/Write",
      "Microsoft.Authorization/elevateAccess/Action"
    ],
    "dataActions": []
  },
  "Key Vault Secrets User": {
    "actions": [],
    "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/secrets/getSecret/action",
      "Microsoft.KeyVault/vaults/secrets/readMetadata/action"
    ]
  }
}</code></pre>
<p>The simulator reads that exact file. Save both files in one folder and run <code>node 02-rbac.mjs</code> (Node 22 or newer, no Azure account needed):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const roles = JSON.parse(readFileSync(new URL('./roles.json', import.meta.url), 'utf8'));
// child -&gt; parent: management group &gt; subscription &gt; resource group &gt; resource
const parent = {
  'sub-client': 'mg-company',
  'rg-labflow-dev': 'sub-client',
  'rg-labflow-prod': 'sub-client',
  'kv-labflow-dev': 'rg-labflow-dev',
};
const assignments = [
  { who: 'intern', role: 'Reader', scope: 'sub-client' },
  { who: 'intern', role: 'Contributor', scope: 'rg-labflow-dev' },
];
const match = (pattern, action) =&gt;
  new RegExp('^' + pattern.replaceAll('.', '[.]').replaceAll('*', '.*') + '$', 'i').test(action);
const chain = (scope) =&gt; (scope ? [scope, ...chain(parent[scope])] : []);

function check(who, action, scope, isData = false) {
  const hit = assignments.find((a) =&gt; {
    if (a.who !== who || !chain(scope).includes(a.scope)) return false;
    const r = roles[a.role];
    if (isData) return r.dataActions.some((p) =&gt; match(p, action));
    return r.actions.some((p) =&gt; match(p, action)) &amp;&amp; !r.notActions.some((p) =&gt; match(p, action));
  });
  const why = hit ? &#96;&#36;{hit.role} @ &#36;{hit.scope}&#96; : 'no assignment grants it';
  console.log(&#96;&#36;{hit ? 'ALLOW' : 'DENY '} &#36;{scope.padEnd(16)} &#36;{action}&#96;);
  console.log(&#96;      -&gt; &#36;{why}&#96;);
}

console.log('MÔ PHỎNG (không phải Azure RBAC thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions');
const SECRET = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
check('intern', 'Microsoft.Web/sites/read', 'rg-labflow-prod');
check('intern', 'Microsoft.Web/sites/write', 'rg-labflow-prod');
check('intern', 'Microsoft.Web/sites/write', 'rg-labflow-dev');
check('intern', 'Microsoft.Resources/subscriptions/resourceGroups/delete', 'rg-labflow-dev');
check('intern', 'Microsoft.Authorization/roleAssignments/write', 'rg-labflow-dev');
check('intern', SECRET, 'kv-labflow-dev', true);
console.log('--- add: Key Vault Secrets User @ kv-labflow-dev');
assignments.push({ who: 'intern', role: 'Key Vault Secrets User', scope: 'kv-labflow-dev' });
check('intern', SECRET, 'kv-labflow-dev', true);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure RBAC thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions
ALLOW rg-labflow-prod  Microsoft.Web/sites/read
      -&gt; Reader @ sub-client
DENY  rg-labflow-prod  Microsoft.Web/sites/write
      -&gt; no assignment grants it
ALLOW rg-labflow-dev   Microsoft.Web/sites/write
      -&gt; Contributor @ rg-labflow-dev
ALLOW rg-labflow-dev   Microsoft.Resources/subscriptions/resourceGroups/delete
      -&gt; Contributor @ rg-labflow-dev
DENY  rg-labflow-dev   Microsoft.Authorization/roleAssignments/write
      -&gt; no assignment grants it
DENY  kv-labflow-dev   Microsoft.KeyVault/vaults/secrets/getSecret/action
      -&gt; no assignment grants it
--- add: Key Vault Secrets User @ kv-labflow-dev
ALLOW kv-labflow-dev   Microsoft.KeyVault/vaults/secrets/getSecret/action
      -&gt; Key Vault Secrets User @ kv-labflow-dev</div>
<p>The simulation keeps three rules: access granted higher up applies lower down; multiple assignments <em>add up</em>; a role's effective permission is <code>actions</code> minus <code>notActions</code> (for data, <code>dataActions</code>). It <strong>ignores</strong> deny assignments, conditions and access through groups. The first output line is in Vietnamese and says: SIMULATION, not real Azure RBAC.</p>
<p>Three results are worth stopping at:</p>
<ul>
<li>Contributor <strong>can delete the whole resource group</strong> they were given. "Only Contributor" does not mean harmless.</li>
<li>Contributor <strong>cannot grant access</strong> to others. That needs Owner or an access-management role.</li>
<li>Contributor can manage the vault but <strong>cannot read the secrets inside</strong> (when the Key Vault uses the RBAC permission model): reading data needs <code>dataActions</code>, here the role <code>Key Vault Secrets User</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating <code>notActions</code> as "deny".</strong> <code>notActions</code> only subtracts <em>inside that one role</em>. If another of your roles grants the action, you can still do it. This is a big difference from a <code>Deny</code> statement in an AWS IAM policy, where deny beats allow. Do not rely on <code>notActions</code> to block anything.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">AWS 1.1 — Users, groups, roles and policies</a>: separate "who" from "may do what", and assign to groups rather than people.</p></div>
<p>You will study Azure roles and scopes in depth in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>.</p>

<h3>Machines need identities too: managed identity and service principal</h3>
<p>A <strong>service principal</strong> (an application's identity in the tenant) is like a <em>badge issued to a contractor</em>. A <strong>managed identity</strong> is like a <em>badge built into the machine itself</em>: nobody carries a key in their pocket and there is no password to paste into <code>.env</code>. It is a special kind of service principal whose credentials Azure looks after.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">App asks for a token</span><span class="lz-d">Code on App Service asks the platform for a token (a time-limited entry ticket); it sends no password.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Entra ID issues it</span><span class="lz-d">The token states "I am this web app's managed identity".</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Key Vault checks access</span><span class="lz-d">Azure RBAC checks that this identity holds a secret-reading role on this vault.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Secret returned</span><span class="lz-d">The app gets the database connection string; no long-lived key in code or config.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Roles and temporary credentials</a>: a machine borrows a role and gets temporary credentials. Managed identity is the same idea.</p></div>
<p>You will study the two kinds, system-assigned (lives and dies with the resource) and user-assigned (its own resource, attachable in several places), in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>.</p>
<p>What about a pipeline outside Azure? It uses a <strong>service connection</strong> (where Azure DevOps records how to sign in to Azure). Microsoft recommends <strong>workload identity federation</strong>: like a <em>time-limited letter of authorisation</em> instead of handing over the key.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pipeline runs</span><span class="lz-d">Azure DevOps issues the run a token saying which service connection it is.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Entra ID compares</span><span class="lz-d">Issuer and subject in the token are checked against the trust declared in advance.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Exchange for an Azure token</span><span class="lz-d">If they match, a short-lived token is issued. No client secret is stored.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Deploy</span><span class="lz-d">Only what that identity's role assignments allow.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS 1.6 — Roles for machines</a>: swap a stored CI key for a short-lived token.</p></div>
<p>You will set it up in Azure DevOps in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a>.</p>

<h3>Step by step 3 — what an Azure pipeline looks like</h3>
<p>This is the road you will walk daily. Outsourcing clients often require <strong>traceability</strong>: from a line of running code you can walk back to the requirement that produced it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Boards</span><span class="lz-t">Work item</span><span class="lz-d">"Lab room can be double-booked" is assigned to you.</span></div>
<div class="lz-step"><span class="lz-k">Repos</span><span class="lz-t">Branch + PR</span><span class="lz-d">The PR links the work item; build validation (a build that must pass) and a reviewer.</span></div>
<div class="lz-step"><span class="lz-k">Pipelines</span><span class="lz-t">Build → staging</span><span class="lz-d">Test, package, deploy into the staging deployment slot.</span></div>
<div class="lz-step"><span class="lz-k">Environment</span><span class="lz-t">Approver</span><span class="lz-d">Production waits for a person to approve.</span></div>
<div class="lz-step"><span class="lz-k">Production</span><span class="lz-t">Slot swap</span><span class="lz-d">The version already tried out starts serving users.</span></div>
</div>
<p>Keywords: a <strong>stage</strong> holds <strong>jobs</strong> (work run on one agent, the executing machine), a job holds <strong>steps</strong>. A <strong>deployment slot</strong> is a parallel copy of the web app for staging a new version: a waiting room already furnished, then you swap the room numbers. The YAML below is a sketch for LabFlow (the <code>webAppName</code> variable is defined in the pipeline's variables):</p>
<p>Read two things in this file. <strong>First, the resource group:</strong> the web app serves real users, so it sits in <code>rg-labflow-prod</code>. Its <code>staging</code> slot is a child of that same web app, so it is in <code>rg-labflow-prod</code> too: "staging slot" is the waiting room of production, not the dev environment. An intern with Contributor on <code>rg-labflow-dev</code> only therefore cannot change or delete it. The identity behind <code>sc-labflow</code> needs its own role to manage this web app, scoped no wider than <code>rg-labflow-prod</code>. <strong>Second, the <code>condition</code> line on both deploy stages:</strong> <code>trigger</code> only starts runs automatically for <code>main</code>, but a person can still run the pipeline by hand from another branch, and a PR build validation (set in the branch policy) can use this same file with the ref <code>refs/pull/…/merge</code>. Without the condition, unreviewed code would reach staging.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

stages:
  - stage: Build
    jobs:
      - job: test_and_pack
        steps:
          - task: UseNode@1
            inputs:
              version: '22.x'
          - script: npm ci &amp;&amp; npm test
          - task: ArchiveFiles@2
            inputs:
              rootFolderOrFile: '$(System.DefaultWorkingDirectory)'
              includeRootFolder: false
              archiveFile: '$(Build.ArtifactStagingDirectory)/app.zip'
          - publish: '$(Build.ArtifactStagingDirectory)/app.zip'
            artifact: app

  - stage: DeployStaging
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: staging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: sc-labflow
                    appType: webAppLinux
                    appName: $(webAppName)
                    deployToSlotOrASE: true
                    resourceGroupName: rg-labflow-prod
                    slotName: staging
                    package: '$(Pipeline.Workspace)/app/app.zip'

  - stage: SwapProduction
    dependsOn: DeployStaging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: swap
        environment: labflow-production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureAppServiceManage@0
                  inputs:
                    azureSubscription: sc-labflow
                    Action: 'Swap Slots'
                    WebAppName: $(webAppName)
                    ResourceGroupName: rg-labflow-prod
                    SourceSlot: staging</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization for this course) — on your Azure DevOps you should see:</strong> three stages in order on the run page. Needed first: in <code>rg-labflow-prod</code>, a Linux web app with a <code>staging</code> slot (slots need the Standard tier or higher); a service connection named <code>sc-labflow</code>; a project with <code>npm test</code>. You build all of these in chapters 4 and 9. Then set up the following <em>before the first run</em>:</p>
<ol>
<li><strong>Pipelines → Environments → Create environment</strong>, name it <code>labflow-production</code>. Open it, go to <strong>Approvals and checks</strong>, press <strong>+</strong>, choose <strong>Approvals</strong> and add the approver. Studying alone, add yourself and allow approvers to approve their own runs.</li>
<li><strong>Project settings → Service connections → <code>sc-labflow</code> → Approvals and checks</strong>: add <strong>Branch control</strong> with the allowed branch <code>refs/heads/main</code>.</li>
<li>Leave <strong>Grant access permission to all pipelines</strong> off on <code>sc-labflow</code>; authorize this one pipeline only (the first run may ask you to press <strong>Permit</strong>).</li>
</ol>
<p>Do not skip step 1: an environment that Azure Pipelines creates by itself during the first run comes without the approval you want, so the swap to production would go ahead with nobody approving. <strong>Done when:</strong> a run from <code>main</code> turns <code>Build</code> and <code>DeployStaging</code> green, then <em>stops and waits for approval</em> before <code>SwapProduction</code>; after you approve, all three stages are green.</p></div>
<p>Without Azure you can still check that the YAML parses and try the "which stage runs" logic. The simulation uses the <code>js-yaml</code> library (<code>npm install js-yaml</code>):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const doc = yaml.load(readFileSync(new URL('./azure-pipelines.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Azure Pipelines thật) — quy tắc theo learn.microsoft.com/azure/devops/pipelines/process/stages');
console.log('top-level keys:', Object.keys(doc).join(', '));

// Only understands: dependsOn (one stage), default succeeded(), and the branch eq() above.
function run(ref, how, failing) {
  console.log(&#96;&#92;nrun: &#36;{ref} (&#36;{how})&#36;{failing ? &#96;, &#36;{failing} fails&#96; : ''}&#96;);
  const result = {};
  for (const s of doc.stages) {
    let state = 'Succeeded';
    if (s.dependsOn &amp;&amp; result[s.dependsOn] !== 'Succeeded') state = 'Skipped';
    const wanted = s.condition?.match(/'Build.SourceBranch'&#92;], '([^']+)'/)?.[1];
    if (wanted &amp;&amp; wanted !== ref) state = 'Skipped';
    if (state !== 'Skipped' &amp;&amp; s.stage === failing) state = 'Failed';
    result[s.stage] = state;
    const env = s.jobs[0].environment;
    console.log(&#96;  &#36;{s.stage.padEnd(15)}&#36;{state.padEnd(10)}&#36;{env ? &#96;environment=&#36;{env}&#96; : ''}&#96;);
  }
}
run('refs/heads/main', 'push');
run('refs/heads/feature/login', 'manual run');
run('refs/pull/42/merge', 'PR build validation');
run('refs/heads/main', 'push', 'Build');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Pipelines thật) — quy tắc theo learn.microsoft.com/azure/devops/pipelines/process/stages
top-level keys: trigger, pool, stages

run: refs/heads/main (push)
  Build          Succeeded
  DeployStaging  Succeeded environment=labflow-staging
  SwapProduction Succeeded environment=labflow-production

run: refs/heads/feature/login (manual run)
  Build          Succeeded
  DeployStaging  Skipped   environment=labflow-staging
  SwapProduction Skipped   environment=labflow-production

run: refs/pull/42/merge (PR build validation)
  Build          Succeeded
  DeployStaging  Skipped   environment=labflow-staging
  SwapProduction Skipped   environment=labflow-production

run: refs/heads/main (push), Build fails
  Build          Failed
  DeployStaging  Skipped   environment=labflow-staging
  SwapProduction Skipped   environment=labflow-production</div>
<p>It keeps: a stage waits for its <code>dependsOn</code>; if the earlier stage did not succeed, later ones are skipped; the <code>main</code> branch condition on both deploy stages. It runs <strong>no</strong> task and does not simulate approval or checks. The <code>feature/login</code> run is a <em>manual</em> run (<code>trigger</code> does not start it); both it and the PR run only build and test.</p>
<p>According to the documentation, <strong>approvals and checks are not written in YAML</strong>: they are set on a resource (environment, service connection…) in the web UI, so editing the YAML cannot delete or change a check. But it <strong>can walk around one</strong>. A check on an environment only applies to a stage that uses that environment. Whoever edits the file can change <code>environment: labflow-production</code> to an environment with no approval, or drop the line (turning the deployment job into an ordinary job), while still using <code>sc-labflow</code>. The <code>condition</code> line can be deleted the same way on their own branch. That is why the lock also goes on the thing the pipeline cannot do without to reach Azure:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">condition in YAML</span><span class="lz-v">Stops honest mistakes: other branches skip the deploy stages. Anyone who can edit the file can remove it.</span></div>
<div class="lz-layer"><span class="lz-k">Approval on the environment</span><span class="lz-v">A person approves before the swap. Bypassed if the YAML stops using that environment.</span></div>
<div class="lz-layer"><span class="lz-k">Checks on sc-labflow</span><span class="lz-v">Follow the connection into every stage that uses it. Branch control refuses runs from other branches even if the YAML was edited.</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline permissions + branch policy on main</span><span class="lz-v">Only authorized pipelines may use the connection; YAML changes reach main only through a reviewed PR.</span></div>
</div>
<p>You can also put an Approvals check on <code>sc-labflow</code>. Then <em>every</em> stage using it waits, <code>DeployStaging</code> included. This lab uses branch control there and keeps the approval on the environment; a stricter project may add both, often with separate service connections per environment.</p>

<h3>Step by step 4 — infrastructure written as code</h3>
<p>Instead of clicking in the portal (Azure's management website), teams usually describe infrastructure with <strong>Bicep</strong> (Azure's own language) or <strong>Terraform</strong> with the <code>azurerm</code> provider. A tagged resource group in Terraform:</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "labflow_dev" {
  name     = "rg-labflow-dev"
  location = "southeastasia"

  tags = {
    owner       = "cuong"
    environment = "dev"
    cost-center = "learning"
  }
}</code></pre>
<p>The authoring machine checked the file's formatting (Terraform 1.5.7, an old version; newer ones exist). <code>fmt</code> only checks layout and syntax; it downloads <strong>no</strong> provider and does not prove Azure would accept the configuration:</p>
<pre><code class="language-javascript">import { spawnSync } from 'node:child_process';
const r = spawnSync('terraform', ['fmt', '-check', '-diff', '-no-color', 'chay/azd-0-8-bat-dau-tai-day/main.tf'],
  { encoding: 'utf8', env: { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' } });
console.log('$ terraform fmt -check -diff main.tf');
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;exit code: &#36;{r.status}&#96;);</code></pre>
<div class="out">$ terraform fmt -check -diff main.tf
exit code: 0</div>
<p>Exit code 0 means the file is formatted correctly. The <code>chay/…</code> path in the script is the authoring machine's folder; on yours, save the file as <code>main.tf</code> and run <code>terraform fmt -check -diff main.tf</code>. You met Terraform in Cloud AWS chapter 11; Bicep is in <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">lesson 10.1</a>.</p>

<h3>Why outsourcing projects use Azure</h3>
<p>Outsourcing (building software for a client) has one trait: <strong>the client picks the tools, the team follows</strong>. For a client already living in the Microsoft world, Azure is often the natural choice because of three threads:</p>
<ul>
<li><strong>Identity already there.</strong> Microsoft's documentation says Microsoft 365 (the cloud Office suite, formerly often called Office 365), Azure or Dynamics CRM Online subscribers are already using Entra ID. Staff sign in to internal tools the way they sign in to email.</li>
<li><strong>.NET code.</strong> Many enterprise systems are written in .NET/C# and sit next to Microsoft tooling. Azure also runs Node and Spring Boot — exactly your two stacks.</li>
<li><strong>Long-familiar tools.</strong> A team that used TFS may move on to Azure DevOps rather than switch entirely.</li>
</ul>
<p>To be honest: not every project is on Azure. In the same outsourcing company, the next project may use AWS with Jenkins or GitLab. I have no authoritative figures on the share, so I give none. Offshore ways of working: <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile 9.1 — contract models and roles</a>.</p>

<h3>Real systems running on Azure (with sources)</h3>
<ul>
<li><strong>OpenAI, PostgreSQL (post of 22 Jan 2026):</strong> describes a single primary Azure PostgreSQL flexible server with nearly 50 read replicas serving about 800 million users. Note for you: it is still the PostgreSQL you are learning, run as a managed service.</li>
<li><strong>OpenAI, Kubernetes (post of 18 Jan 2018):</strong> describes clusters of over 2,500 nodes running on Azure virtual machines. It is an old post; the infrastructure may differ today.</li>
<li><strong>GitLab.com:</strong> used to run on Azure and in 2018 announced a move to Google Cloud. Companies do change clouds, so learn the concepts, not only button names.</li>
</ul>
<h3>Lesson from GitLab, 31 January 2017: having a backup feature is not having a backup</h3>
<p>While it ran on Azure, an accidental data deletion on the primary database server took GitLab.com down for many hours and permanently lost changes made between about 17:20 and 00:00 UTC. Their own postmortem (incident report) says Azure disk snapshots (a point-in-time picture of a disk) were enabled for some servers but <strong>not for the database servers</strong>; the usable copy was a snapshot an engineer had taken by hand about 6 hours earlier. <strong>Defence:</strong> check that the machine that matters is actually backed up, and <em>rehearse restoring</em> (lesson 7.4). The cloud gives you the tool; switching it on and testing it is your job.</p>

<h3>The attacker's view: identity is the front door (two incidents at Microsoft itself)</h3>
<table>
<thead><tr><th>Incident</th><th>What happened (per Microsoft's posts)</th><th>Your lesson</th></tr></thead>
<tbody>
<tr><td><strong>Midnight Blizzard</strong> — disclosed Jan 2024</td><td>From late November 2023 the attacker used password spray (trying a few common passwords on many accounts) to take a legacy test tenant account that had <em>no MFA</em>, and from it reached a very small percentage of corporate mailboxes. Detected 12 January 2024.</td><td>Turn on MFA (multifactor authentication) for <em>every</em> account, "test only" ones included; delete what is unused.</td></tr>
<tr><td><strong>Storm-0558</strong> — disclosed Jul 2023</td><td>From 15 May 2023 the group used an acquired Microsoft consumer account (MSA) signing key to forge tokens and read the email of about 25 organisations.</td><td>Whoever holds a signing key can impersonate others. Your system must validate the right issuer and audience (who the token is meant for) of a token.</td></tr>
</tbody>
</table>
<p>For your own tenant: turn on MFA in lesson 0.1, never share accounts, and distrust every "send me your verification code" message. Both cases in detail: <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a>. If tokens and OAuth are still hazy: <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1</a>.</p>

<h3>Compared with cuongthai.com today — and when you do NOT need Azure</h3>
<p>cuongthai.com runs: Cloudflare → nginx → Docker Compose on one VPS; images built on a home machine and pulled by the VPS; GitHub Actions running lint/typecheck; deploy by <code>deploy-nha.sh</code>; secrets in a <code>.env</code> file on the server.</p>
<table>
<thead><tr><th>Done by hand today</th><th>Azure mechanism</th><th>Worth switching when</th></tr></thead>
<tbody>
<tr><td>Secrets in <code>.env</code></td><td>Key Vault + managed identity</td><td>Several people or machines need secrets; you need to know who read them</td></tr>
<tr><td><code>deploy-nha.sh</code> run by hand</td><td>Pipelines + environment with approval</td><td>Several people deploy; the client needs proof of who approved what</td></tr>
<tr><td>Swap containers, then smoke-test (quick post-deploy check)</td><td>App Service deployment slot + swap</td><td>Interruption during deploys starts to hurt</td></tr>
<tr><td>One VPS doing everything</td><td>Managed services (App Service, PostgreSQL flexible server)</td><td>You no longer want to patch the OS and handle redundancy yourself</td></tr>
</tbody>
</table>
<p>With one operator, one VPS and moderate traffic, <strong>Compose + a script is still enough</strong>, cheap and easy to understand. Moving to Azure to look impressive only adds cost and more things to understand during an incident. You learn Azure because a <em>client project</em> needs it, not because your personal site is broken.</p>
<p><strong>What if…?</strong> On 18 August 2026 cuongthai.com was built with the wrong Dockerfile: the build was green, but the backend restarted endlessly and the API returned 502 for about seven minutes. With slots you have a place to run and <em>check</em> the new version in staging before swapping. A slot does not catch every bug: skip the staging check and you can still ship the fault.</p>

<h3>Where this course sits among the others</h3>
<table>
<thead><tr><th>Course</th><th>Relationship</th></tr></thead>
<tbody>
<tr><td><a href="/courses/cloud-aws">Cloud AWS</a></td><td>Required foundation. Every chapter compares back to it.</td></tr>
<tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Chapter 11 will map AWS–Azure–GCP at architecture level (being written). This course is hands-on Azure.</td></tr>
<tr><td><a href="/courses/github-actions">GitHub Actions</a> · <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> (being written)</td><td>Teach CI/CD thinking. Here only Azure Pipelines syntax and differences.</td></tr>
<tr><td><a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (being written)</td><td>You will study Terraform deeply there. Here: rebuild an Azure environment.</td></tr>
<tr><td><a href="/courses/kubernetes">Kubernetes</a> (being written)</td><td>Teaches the cluster. Here only what is specific to AKS.</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>What you push to Azure Container Registry is a Docker image.</td></tr>
<tr><td><a href="/courses/observability-monitoring">Observability</a></td><td>How to think about logs, metrics and alerts; here you use Azure Monitor.</td></tr>
<tr><td><a href="/courses/authentication">Authentication</a></td><td>OIDC and tokens, the base of Entra ID and federation.</td></tr>
<tr><td><a href="/courses/agile-teamwork">Agile &amp; teamwork</a></td><td>Scrum and work items, the base of Azure Boards.</td></tr>
</tbody>
</table>

<h3>What you need first</h3>
<ul>
<li><a href="/courses/cloud-aws">Cloud AWS</a>: IAM, VPC, EC2, S3, secrets, cost.</li>
<li><a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/git">Git &amp; GitHub</a>, <a href="/courses/docker">Docker</a>.</li>
<li>CI/CD concepts from <a href="/courses/github-actions">GitHub Actions</a>; networking basics from <a href="/courses/networking-for-developers">Networking for Developers</a>.</li>
<li>From <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: a free Azure account (a card is needed for verification) and an Azure DevOps organization. Free allowances change over time — read the <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">official page</a>.</li>
</ul>

<h3>What you will be able to do, and the jobs</h3>
<p>You will build an environment with budgets and alerts; control access with Entra ID + RBAC; run Node/Spring apps on App Service and AKS; keep secrets in Key Vault; read logs with Azure Monitor; write multi-stage pipelines with approval and no stored secrets; rebuild everything with Bicep or Terraform.</p>
<p>Related roles: DevOps intern/junior, Azure cloud engineer at an outsourcing company with Microsoft-stack clients, Azure DevOps engineer. Every project's job post differs: read the tool list carefully.</p>
<p><strong>Certifications (checked 8 December 2026):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">AZ-900</span><span class="lz-t">Azure Fundamentals</span><span class="lz-d">Beginner: cloud concepts, architecture and services, management. Skills measured as of 20 July 2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-104</span><span class="lz-t">Azure Administrator</span><span class="lz-d">Intermediate: identity, storage, compute, networking, monitoring. Skills measured as of 17 April 2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-400</span><span class="lz-t">DevOps Engineer Expert</span><span class="lz-d">Microsoft says it retires on 1 February 2027. Do not plan on this code unless you can make it in time.</span></div>
</div>
<div class="callout warn"><p><strong>Note:</strong> AZ-400 had less than two months left on the date checked. The certification page links to a post introducing a replacement (the post's address reads "agentic devops engineer expert"), but I could not open it, so I state no exam code or content. Before booking any exam, open the official page. See also <a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">lesson 11.1</a>.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>Every resource sits in a resource group with <strong>tags</strong> for owner, environment and cost code.</li>
<li>Access goes to <strong>groups</strong>, not individuals: leaving a project means leaving the group.</li>
<li>Managed identities and workload identity federation replace long-lived secrets.</li>
<li><strong>Azure Policy</strong> (automated rules) blocks wrong configuration, for example resources in a region that is not allowed.</li>
<li>Budgets and alerts per subscription. An alert only <em>tells</em> you; do not treat it as a circuit breaker.</li>
<li>Commits and PRs link work items; pipeline YAML lives in the repo with shared templates; the production environment has approvers.</li>
</ul>
<p><strong>An intern's first week</strong> often looks like: invited to the client's tenant, turn on MFA, receive Reader or Contributor on one resource group, read the existing pipeline before changing it. The exact access is the project's decision. Good first moves: ask "which subscription and resource group may I touch?" and run <code>az account show</code> before any command. The first week is told in the <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">next lesson</a>.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) What is a resource group?</strong><br>
<em>Model answer:</em> "A container for the related resources of a solution, used to manage them together: assign access, tag, view cost, and delete together."<br>
<em>Follow-up:</em> "Why separate dev and prod?" — so access, lifecycle and the risk of accidental deletion are separate.<br>
<em>Common mistake:</em> calling it a private network (that is a VNet) or the billing unit (that is the subscription).</p>
<p><strong>2. (Intern → 1 year) How does Azure RBAC differ from AWS IAM?</strong><br>
<em>Model answer:</em> "Azure separates identity (Entra ID) from authorisation (RBAC). Access is an assignment of principal, role and scope; the scope sits on a tree and is inherited downwards; assignments add up. In IAM I usually write JSON policies attached to users or roles, with explicit Deny."<br>
<em>Follow-up:</em> "Why is Contributor on a subscription risky?" — every resource group below gets it.<br>
<em>Common mistake:</em> treating <code>notActions</code> as Deny.</p>
<p><strong>3. (1–2 years) Service principal versus managed identity?</strong><br>
<em>Model answer:</em> "Both are identities for software. With an ordinary service principal we manage the credential: secret, certificate or federated credential. A managed identity is a service principal that Azure manages, tied to Azure resources; we hold no secret."<br>
<em>Follow-up:</em> "And an app running outside Azure?" — it has no such resource's managed identity; consider federation rather than a secret.<br>
<em>Common mistake:</em> saying a managed identity "needs no permissions". You still assign roles.</p>
<p><strong>4. (1–2 years) How do you deploy to App Service without downtime?</strong><br>
<em>Model answer:</em> "Deploy to a staging slot, verify there, then swap. App Service warms up the source before switching routing; if something is wrong, swap back. Slots are available on the Standard, Premium and Isolated tiers."<br>
<em>Follow-up:</em> "What about the database schema?" — a swap does not roll data back; migrations must work with both old and new versions. "What does not move with a swap?" — for example custom domains, scale settings, managed identities.<br>
<em>Common mistake:</em> saying "a swap copies the code to production".</p>
<p><strong>5. (3+ years) How can a pipeline deploy to Azure without storing secrets?</strong><br>
<em>Model answer:</em> "A service connection with workload identity federation: Entra ID trusts the token of that specific service connection and exchanges it for a short-lived one. Keep the role scope narrow, at a resource group; put approvals and checks on the environment and the service connection."<br>
<em>Follow-up:</em> "With no secret, what risk remains?" — whoever can edit a pipeline allowed to use the connection can still do everything that identity may do; so do not grant it to all pipelines.<br>
<em>Common mistake:</em> assuming federation automatically means least privilege.</p>

<h3>Running project: LabFlow on Azure</h3>
<p>LabFlow books lab rooms, lends equipment and collects IoT data (from networked devices). Every chapter has a <strong>milestone</strong>:</p>
<table>
<thead><tr><th>Milestone</th><th>What you can hand in</th></tr></thead>
<tbody>
<tr><td>0</td><td>Account, budget + alerts, Azure DevOps organization</td></tr>
<tr><td>1</td><td>LabFlow infrastructure map: AWS/VPS ↔ Azure</td></tr>
<tr><td>2</td><td>Entra ID, RBAC, managed identity</td></tr>
<tr><td>3</td><td>VNet and NSG (network firewall)</td></tr>
<tr><td>4</td><td>App Service + deployment slot</td></tr>
<tr><td>5</td><td>Azure Container Registry + AKS</td></tr>
<tr><td>6</td><td>PostgreSQL flexible server, Blob, Key Vault</td></tr>
<tr><td>7</td><td>Monitor/Application Insights + alerts</td></tr>
<tr><td>8</td><td>Boards and Repos like a real team</td></tr>
<tr><td>9</td><td>Multi-stage pipeline with approval, secretless service connection</td></tr>
<tr><td>10</td><td>Rebuild with Bicep or Terraform</td></tr>
<tr><td>11</td><td>Interview preparation and portfolio</td></tr>
<tr><td>12</td><td>LabFlow running entirely on Azure, from work item to production</td></tr>
</tbody>
</table>
<p>The path of a request in the finished version (one option; chapters 3–6 weigh each hop):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">User</span><span class="lz-t">Browser</span><span class="lz-d">Sends HTTPS.</span></div>
<div class="lz-step"><span class="lz-k">Entry</span><span class="lz-t">Front Door or Application Gateway</span><span class="lz-d">Application-layer routing, optionally with a WAF (web application firewall).</span></div>
<div class="lz-step"><span class="lz-k">Compute</span><span class="lz-t">App Service or AKS</span><span class="lz-d">The Node/Spring backend.</span></div>
<div class="lz-step"><span class="lz-k">Data</span><span class="lz-t">PostgreSQL · Blob · Key Vault</span><span class="lz-d">Reached by identity, over private networking where needed.</span></div>
</div>
<p><strong>Pick a topic</strong> (use LabFlow or switch to your own, keeping the milestones):</p>
<ul>
<li>LabFlow — lab booking and equipment lending (the sample).</li>
<li>Library API: borrow, return, due reminders as a scheduled job.</li>
<li>A small shop: products, orders, images in Blob.</li>
<li>Assignment submission and grading: file upload, processing queue.</li>
<li>Your SWP391 team project.</li>
<li>Your own: five lines covering users, three features, data to store, which values are secrets, and who will deploy.</li>
</ul>
<div class="callout ok"><p><strong>Register your final course project topic below.</strong> If unsure, pick LabFlow; you can change later as long as you keep the milestones.</p></div>

<h3>Study before, alongside, after</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before</div><div class="lz-nsub"><a href="/courses/linux-bash">Linux</a> · <a href="/courses/git">Git</a> · <a href="/courses/docker">Docker</a> · <a href="/courses/cloud-aws">Cloud AWS</a></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Alongside</div><div class="lz-nsub"><a href="/courses/github-actions">GitHub Actions</a> · <a href="/courses/authentication">Authentication</a> · <a href="/courses/agile-teamwork">Agile</a></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">This course</div><div class="lz-nsub">Comparison → identity → networking → compute → data → observability → Azure DevOps → IaC</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">After</div><div class="lz-nsub">You will go deeper in <a href="/courses/infrastructure-as-code">IaC</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/devsecops">DevSecOps</a>; interview practice in <a href="/courses/interview-prep">Interview Prep</a></div></div></div>
</div>
<p>Roadmaps on this site: <a href="/roadmap/devops">DevOps</a> and <a href="/roadmap/cloud-architect">Cloud Architect</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>roles.json</code> and <code>02-rbac.mjs</code> from above into an empty folder, run <code>node 02-rbac.mjs</code>, compare with the output here.</li>
<li>Before editing, <em>guess</em>: if you change the <code>scope</code> of the Contributor line in <code>assignments</code> to <code>sub-client</code>, which line flips from DENY to ALLOW? Edit, run, compare.</li>
<li>Undo that. Add the role <code>"Owner": { "actions": ["*"], "notActions": [], "dataActions": [] }</code> to <code>roles.json</code> then add the line <code>{ who: 'intern', role: 'Owner', scope: 'rg-labflow-dev' }</code> to <code>assignments</code> in <code>02-rbac.mjs</code>. Watch what happens to the <code>roleAssignments/write</code> line even though Contributor still subtracts it.</li>
<li>Write three sentences: what your AWS account corresponds to on Azure, and where the correspondence breaks.</li>
</ol>
<p><strong>Done when:</strong> step 2 yields exactly one new ALLOW, <code>Microsoft.Web/sites/write</code> on <code>rg-labflow-prod</code>; in step 3 <code>Microsoft.Authorization/roleAssignments/write</code> becomes ALLOW thanks to Owner.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Tenant</span><span class="v">Where Entra ID keeps an organisation's users, groups and applications.</span></div>
<div class="kv"><span class="k">Subscription</span><span class="v">Billing unit and a management boundary for resources.</span></div>
<div class="kv"><span class="k">Resource group</span><span class="v">Container of resources; deleting it deletes everything inside.</span></div>
<div class="kv"><span class="k">Azure RBAC</span><span class="v">Assigning a role to a principal at a scope.</span></div>
<div class="kv"><span class="k">Managed identity</span><span class="v">Identity for Azure resources with no secret to keep.</span></div>
<div class="kv"><span class="k">Workload identity federation</span><span class="v">Exchange an external system's token for an Entra token, storing no secret.</span></div>
<div class="kv"><span class="k">Deployment slot</span><span class="v">A parallel app instance to verify and then swap.</span></div>
<div class="kv"><span class="k">Work item</span><span class="v">A unit of work in Azure Boards, linked to commits and PRs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Azure is the cloud that runs applications; Azure DevOps is the team toolset (Boards, Repos, Pipelines, Artifacts, Test Plans).</li>
<li>Old names you will still meet: Windows Azure, VSTS, TFS, Azure AD.</li>
<li>Tree: tenant → management group → subscription → resource group → resource; access flows down and adds up.</li>
<li>Software signs in with managed identity or federation, avoiding long-lived secrets.</li>
<li>Microsoft-stack clients often choose Azure for identity, .NET and existing tools — but not every project does.</li>
<li>One VPS + a script is enough for a small one-operator site; Azure pays off when team, access and traceability become problems.</li>
</ul>

<h3>📚 Full documentation</h3>
<p>Companion reading: the book <em>The DevOps Handbook</em> (Gene Kim, Jez Humble, Patrick Debois, John Willis) for process thinking. Azure's incident history is on its status page.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Azure documentation</span><span class="lc-sub">Entry point to every service.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS Professionals</span><span class="lc-sub">The official AWS ↔ Azure comparison.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Azure Resource Manager overview</span><span class="lc-sub">The four scope levels and resource groups.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Entra</span><span class="lc-sub">What Entra ID is.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/new-name" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">New name for Azure Active Directory</span><span class="lc-sub">Source for the 2023 rename dates.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/role-definitions" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Azure role definitions</span><span class="lc-sub">Actions, NotActions and effective permissions.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Azure built-in roles</span><span class="lc-sub">JSON of the built-in roles.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/user-guide/what-is-azure-devops" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">What is Azure DevOps?</span><span class="lc-sub">The five services, cloud and Server.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines YAML schema</span><span class="lc-sub">Reference for every YAML keyword.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Approvals and checks</span><span class="lc-sub">Why approvals are not in YAML.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/library/connect-to-azure" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Connect to Azure (service connection)</span><span class="lc-sub">The workload identity federation recommendation.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Azure Boards</span><span class="lc-sub">Work items, backlogs, sprints.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Azure Repos</span><span class="lc-sub">Git, pull requests, branch policies.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">App Service deployment slots</span><span class="lc-sub">What a swap does and what does not move.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI</span><span class="lc-sub">Install and look up az commands.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Bicep</span><span class="lc-sub">Azure-native infrastructure as code.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗</span>
  <span class="lc-body"><span class="lc-title">Terraform azurerm provider</span><span class="lc-sub">Reference for azurerm_* resources.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/well-architected/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">Azure Well-Architected Framework</span><span class="lc-sub">Criteria for judging an architecture.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">AZ-900 — Azure Fundamentals</span><span class="lc-sub">Latest skills measured.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">AZ-104 — Azure Administrator</span><span class="lc-sub">Latest skills measured.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">AZ-400 — DevOps Engineer Expert</span><span class="lc-sub">Check the retirement notice and replacement.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/support/retired-certification-exams" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Retired certification exams</span><span class="lc-sub">Retirement dates per exam.</span></span>
</a>
<a class="link-card" href="https://news.microsoft.com/2008/10/27/microsoft-unveils-windows-azure-at-professional-developers-conference/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Microsoft News 2008: Windows Azure unveiled</span><span class="lc-sub">The 27 October 2008 announcement.</span></span>
</a>
<a class="link-card" href="https://blogs.microsoft.com/blog/2010/02/01/windows-azure-general-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Windows Azure general availability</span><span class="lc-sub">The 1 February 2010 milestone.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/blog/upcoming-name-change-for-windows-azure/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Name change to Microsoft Azure</span><span class="lc-sub">The 2014 rename.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/blog/introducing-azure-devops/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Introducing Azure DevOps</span><span class="lc-sub">10 September 2018 and the VSTS link.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/lifecycle/products/azure-devops-server-2019" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps Server 2019 lifecycle</span><span class="lc-sub">Release date of Server 2019.</span></span>
</a>
<a class="link-card" href="https://openai.com/index/scaling-postgresql/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">OpenAI: Scaling PostgreSQL</span><span class="lc-sub">Managed PostgreSQL on Azure at scale.</span></span>
</a>
<a class="link-card" href="https://openai.com/index/scaling-kubernetes-to-2500-nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">OpenAI: Scaling Kubernetes to 2,500 nodes</span><span class="lc-sub">2018 post, clusters on Azure VMs.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2018/06/25/moving-to-gcp/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">GitLab: moving from Azure to GCP</span><span class="lc-sub">A company changing clouds.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31 January 2017</span><span class="lc-sub">The backup and restore lesson.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC: Storm-0558</span><span class="lc-sub">Forged tokens from an acquired signing key.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC: Midnight Blizzard</span><span class="lc-sub">The first disclosure, 19 January 2024.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Security: Midnight Blizzard guidance</span><span class="lc-sub">States that the test account had no MFA.</span></span>
</a>
<a class="link-card" href="https://azure.status.microsoft/en-us/status/history/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Azure status history</span><span class="lc-sub">Azure incident history.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Azure và Azure DevOps</span>
<h2>Azure là nơi ứng dụng chạy, Azure DevOps là nơi đội làm ra ứng dụng — hai thứ khác nhau, hay đi cùng nhau</h2>
<p class="lead">Bạn đã học AWS, nên khoá này không dạy lại "cloud là gì". Bài này trả lời: Azure và Azure DevOps là gì, ra đời khi nào, vì sao một dự án outsourcing có thể bắt bạn dùng chúng, và một intern DevOps cần nói được gì khi phỏng vấn.</p>

<h3>Một cảnh để bạn hình dung (tình huống giả định)</h3>
<p>Tuần đầu OJT (thực tập tại doanh nghiệp), trưởng nhóm nói: "Khách bên mình dùng đồ Microsoft. Em đã được thêm vào <strong>tenant</strong> (không gian danh tính riêng của một tổ chức) của họ. Nhận <strong>work item</strong> (phiếu việc) trên Boards, mở <strong>pull request</strong> (PR — yêu cầu gộp mã) trên Repos, pipeline sẽ đưa lên staging (môi trường chạy thử trước production)."</p>
<p>Câu đó có năm thứ lạ. Học xong khoá, bạn giải thích được cả năm và tự tay làm được. Còn bây giờ chỉ cần nắm bản đồ.</p>

<h3>Azure là gì — và chỗ bạn đã biết rồi</h3>
<p><strong>Microsoft Azure</strong> là đám mây công cộng (public cloud — hạ tầng cho thuê qua internet) của Microsoft. Cùng loại với AWS: máy ảo, mạng, lưu trữ, cơ sở dữ liệu, container, quản lý quyền, giám sát.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-8-bat-dau-tai-day">Cloud AWS — Bắt đầu tại đây</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">0.6 — Bản đồ cloud</a>: thuê hạ tầng, trả theo mức dùng, trách nhiệm chia giữa nhà cung cấp và bạn. Những ý đó vẫn đúng trên Azure. Khoá này chỉ dạy chỗ Azure <em>khác</em>.</p></div>
<p>Bảng dưới là phần "nếm thử" của bản đồ đối chiếu. Microsoft có hẳn một bộ tài liệu cho người đã biết AWS và tự nhắc rằng các dịch vụ ghép cặp <em>không</em> giống nhau từng tính năng một. Bảng đầy đủ nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">bài 1.1</a>.</p>
<table>
<thead><tr><th>Bạn biết ở AWS</th><th>Gần nhất ở Azure</th><th>Chỗ phải để ý</th></tr></thead>
<tbody>
<tr><td>Account (tài khoản)</td><td>Subscription (gói đăng ký — đơn vị tính tiền)</td><td>Danh tính người dùng không nằm trong subscription mà ở tenant</td></tr>
<tr><td>AWS Organizations</td><td>Management group (nhóm quản lý)</td><td>Khác SCP: role assignment ở management group <em>cấp</em> quyền thật cho mọi subscription bên dưới; việc chặn cấu hình là của Azure Policy</td></tr>
<tr><td>IAM</td><td>Microsoft Entra ID + Azure RBAC</td><td>Tách đôi: "bạn là ai" và "bạn được làm gì"</td></tr>
<tr><td>EC2</td><td>Virtual Machines (máy ảo)</td><td>Tắt trong hệ điều hành chưa chắc đã hết tính tiền (bài 4.1)</td></tr>
<tr><td>S3</td><td>Blob Storage (kho đối tượng)</td><td>Nằm trong một "storage account" (bài 6.1)</td></tr>
<tr><td>Secrets Manager, KMS</td><td>Key Vault (két bí mật)</td><td>Gộp bí mật, khoá, chứng chỉ trong một dịch vụ</td></tr>
<tr><td>CloudWatch</td><td>Azure Monitor</td><td>Truy vấn log bằng ngôn ngữ KQL (bài 7.1)</td></tr>
<tr><td>EKS · ECR</td><td>AKS · Azure Container Registry</td><td>AKS là Kubernetes do Azure quản lý</td></tr>
</tbody>
</table>
<p>Dòng management group là chỗ dễ hiểu sai nhất nếu bạn đã biết SCP (service control policy của AWS Organizations). SCP chỉ đặt <em>mức trần</em>: gắn SCP không cho ai thêm quyền nào. Còn management group chỉ là một vị trí trên cây, chuyện gì xảy ra tuỳ vào thứ bạn gắn lên đó:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Role assignment</span><span class="lz-v">Cấp quyền. Ví dụ: gán cho An role Contributor ở management group thì An tạo, sửa, xoá được tài nguyên trong mọi subscription bên dưới.</span></div>
<div class="lz-layer"><span class="lz-k">Azure Policy assignment</span><span class="lz-v">Chặn cấu hình. Ví dụ: một policy cấm region ngoài danh sách thì người có Contributor cũng bị chặn. Nó không cấp quyền cho ai.</span></div>
</div>

<h3>Azure DevOps là gì — đừng nhầm với Azure</h3>
<p><strong>Azure DevOps</strong> không phải "phần DevOps bên trong Azure". Nó là một bộ công cụ làm việc nhóm cho phần mềm, có trang quản lý riêng, tổ chức (organization) riêng, người dùng được mời riêng. Liên tưởng: Azure là <em>toà nhà</em> nơi ứng dụng ở; Azure DevOps là <em>văn phòng ban quản lý dự án</em> — nơi chia việc, giữ bản vẽ và điều xe chở đồ tới toà nhà.</p>
<table>
<thead><tr><th>Dịch vụ</th><th>Làm gì</th><th>Bạn đã quen thứ gần giống</th></tr></thead>
<tbody>
<tr><td>Azure Boards (bảng việc)</td><td>Work item, backlog (danh sách việc chờ), sprint (chu kỳ làm việc ngắn)</td><td>Jira, CT Work, GitHub Issues/Projects</td></tr>
<tr><td>Azure Repos (kho mã)</td><td>Kho Git (và cả TFVC — kiểu quản lý phiên bản cũ hơn), pull request, chính sách nhánh</td><td>GitHub, GitLab</td></tr>
<tr><td>Azure Pipelines (đường ống CI/CD)</td><td>Tự động build, test, deploy</td><td>GitHub Actions, Jenkins, GitLab CI</td></tr>
<tr><td>Azure Artifacts (kho gói)</td><td>Feed chứa gói npm, Maven, NuGet…</td><td>GitHub Packages</td></tr>
<tr><td>Azure Test Plans (kế hoạch kiểm thử)</td><td>Quản lý test case, chạy test thủ công</td><td>Bảng test case Excel của đội test</td></tr>
</tbody>
</table>
<p>Có hai hình thức: <strong>Azure DevOps Services</strong> (bản cloud, Microsoft vận hành) và <strong>Azure DevOps Server</strong> (bản cài trên máy chủ của công ty, cho nơi phải giữ dữ liệu tại chỗ — "on-premises").</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Có tài khoản Azure DevOps là có Azure".</strong> Không. Hai hệ cấp quyền tách nhau: bạn có thể được mời vào một project Azure DevOps để viết mã mà không thấy một tài nguyên Azure nào, và ngược lại. Khi xin quyền, hãy nói rõ: "em cần quyền ở <em>project Azure DevOps nào</em>" hay "ở <em>resource group Azure nào</em>".</p></div>

<h3>Lịch sử ngắn: vài mốc, và vì sao intern phải biết tên cũ</h3>
<p>Mọi mốc dưới đây đọc từ trang của chính Microsoft ngày 08/12/2026; link ở cuối bài.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">27/10/2008 — công bố Windows Azure</div><div class="lz-nsub">Giới thiệu tại hội nghị lập trình viên PDC, ban đầu là bản dùng thử có giới hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">01/02/2010 — bán chính thức</div><div class="lz-nsub">Windows Azure và SQL Azure mở rộng rãi (general availability — GA) tại 21 nước.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">03/04/2014 — đổi tên thành Microsoft Azure</div><div class="lz-nsub">Thông báo ngày 25/03/2014. Chữ "Windows" biến mất: nền tảng không chỉ dành cho Windows.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">10/09/2018 — công bố Azure DevOps</div><div class="lz-nsub">Là bước tiếp của Visual Studio Team Services (VSTS), gồm Pipelines, Boards, Artifacts, Repos, Test Plans.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">05/03/2019 — Azure DevOps Server 2019</div><div class="lz-nsub">Dòng sản phẩm cài tại chỗ Team Foundation Server (TFS) mang tên mới từ bản này.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">2023 — Azure Active Directory thành Microsoft Entra ID</div><div class="lz-nsub">Công bố 11/07/2023, bắt đầu đổi tên từ 15/08/2023. Tính năng, API, giá giữ nguyên.</div></div></div>
</div>
<p><strong>Vì sao cần nhớ tên cũ?</strong> Dự án outsourcing thường sống nhiều năm. Tài liệu bàn giao, tên biến, tin tuyển dụng có thể vẫn ghi "TFS", "VSTS", "Azure AD". Biết ánh xạ thì bạn không đi tìm một sản phẩm đã đổi tên.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Windows Azure (tên cũ)</span><span class="v">Nay là Microsoft Azure.</span></div>
<div class="kv"><span class="k">VSTS (tên cũ)</span><span class="v">Nay là Azure DevOps Services.</span></div>
<div class="kv"><span class="k">TFS (tên cũ)</span><span class="v">Nay là Azure DevOps Server.</span></div>
<div class="kv"><span class="k">Azure AD (tên cũ)</span><span class="v">Nay là Microsoft Entra ID. "Active Directory" cài tại chỗ <em>không</em> đổi tên và là thứ khác.</span></div>
</div>

<h3>Cây phân cấp: thứ đầu tiên phải thuộc</h3>
<p>Mọi tài nguyên Azure nằm trong một cái cây. Tài liệu Azure Resource Manager (ARM — lớp quản lý chung nhận mọi lệnh tạo/sửa/xoá) nêu bốn tầng phạm vi: management group, subscription, resource group, resource. Đứng trên cùng, ở phía danh tính, là tenant.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tenant (Entra ID)</span><span class="lz-v">Toà nhà công ty: mọi nhân viên, nhóm, ứng dụng được đăng ký ở đây</span></div>
<div class="lz-layer"><span class="lz-k">Management group</span><span class="lz-v">Khối phòng ban: gom nhiều subscription để đặt luật chung</span></div>
<div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">Hợp đồng điện nước riêng của một phòng: hoá đơn và giới hạn tách riêng</span></div>
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">Thùng đồ của một dự án: vứt thùng là vứt hết đồ bên trong</span></div>
<div class="lz-layer"><span class="lz-k">Resource (tài nguyên)</span><span class="lz-v">Từng món: web app, cơ sở dữ liệu, két Key Vault…</span></div>
</div>
<p>Hai quy tắc đi theo cây. Một: cài đặt và quyền gán ở tầng trên được tầng dưới <strong>thừa hưởng</strong>. Hai: xoá resource group thì <strong>mọi tài nguyên trong đó bị xoá</strong>. Quy tắc hai giúp bạn dọn bài lab bằng một lệnh; nó cũng là cách nhanh nhất để gây thảm hoạ nếu gõ nhầm tên.</p>

<h3>Chạy thử từng bước 1 — đọc hướng dẫn của lệnh trước khi gõ lệnh</h3>
<p><strong>Azure CLI</strong> (command-line interface — công cụ dòng lệnh, tên lệnh là <code>az</code>) có sẵn trợ giúp, không cần đăng nhập, không tạo gì, không tốn tiền. Đoạn dưới chạy thật trên máy soạn (macOS arm64), trong một thư mục cấu hình <code>az</code> rỗng:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
console.log('$ az version   (field: azure-cli)');
console.log(az('version', '--query', '"azure-cli"', '-o', 'tsv').trim());
for (const cmd of [['group', 'create'], ['group', 'delete']]) {
  console.log(&#96;&#92;n$ az &#36;{cmd.join(' ')} --help&#96;);
  const lines = az(...cmd, '--help').split('&#92;n');
  const from = lines.findIndex((l) =&gt; l.startsWith('Command'));
  const to = lines.findIndex((l) =&gt; l.startsWith('Global'));
  console.log(lines.slice(from, to).join('&#92;n').trimEnd());
}</code></pre>
<div class="out">$ az version   (field: azure-cli)
2.93.0

$ az group create --help
Command
    az group create : Create a new resource group.

Arguments
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
                                               You can configure the default location using &#96;az
                                               configure --defaults location=&lt;location&gt;&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --managed-by                             : The ID of the resource that manages this resource
                                               group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
                                               Use '' to clear existing tags.

$ az group delete --help
Command
    az group delete : Delete a resource group.

Arguments
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --force-deletion-types -f                : The resource types you want to force delete.  Allowed
                                               values: Microsoft.Compute/virtualMachineScaleSets,
                                               Microsoft.Compute/virtualMachines,
                                               Microsoft.Databricks/workspaces.
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.</div>
<p>Đọc ra ba điều: <code>az group create</code> bắt buộc có <code>--name</code> và <code>--location</code> (region — khu vực đặt trung tâm dữ liệu); <code>--tags</code> (nhãn khoá=giá trị) là tuỳ chọn; <code>az group delete --yes</code> bỏ qua câu hỏi xác nhận — tiện cho script, nguy hiểm khi gõ tay. Bạn chạy lại được hai lệnh <code>--help</code> ngay sau khi <a href="https://learn.microsoft.com/en-us/cli/azure/install-azure-cli" target="_blank" rel="noopener">cài Azure CLI</a>.</p>
<p>Còn đây là các lệnh chạm tài khoản thật. <strong>Đừng gõ vội</strong>: hãy làm <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1 — dựng lab</a> trước, vì ở đó bạn đặt ngân sách và cảnh báo chi phí.</p>
<pre><code class="language-bash"><span class="tok-comment"># đăng nhập và xem mình đang đứng ở subscription nào</span>
az login
az account show --output table

<span class="tok-comment"># tạo "thùng đồ" cho bài lab, dán nhãn chủ và môi trường</span>
az group create --name rg-labflow-dev --location southeastasia --tags owner=cuong environment=dev
az group show --name rg-labflow-dev --output table

<span class="tok-comment"># DỌN: xoá cả thùng (az sẽ hỏi lại vì không có --yes)</span>
az group delete --name rg-labflow-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> sau <code>az login</code> là danh sách/tên subscription của bạn; sau <code>group create</code> và <code>group show</code> là nhóm tên <code>rg-labflow-dev</code> ở <code>southeastasia</code>; <code>group delete</code> hỏi xác nhận trước khi xoá. <strong>Đạt khi:</strong> <code>az group exists --name rg-labflow-dev</code> trả <code>false</code> sau khi dọn.</p></div>

<h3>Chạy thử từng bước 2 — quyền chảy xuống cây thế nào (mô phỏng)</h3>
<p><strong>Entra ID</strong> giống phòng nhân sự cấp thẻ nhân viên: trả lời "bạn là ai". <strong>Azure RBAC</strong> (role-based access control — phân quyền theo vai trò) giống thẻ từ mở đúng phòng: trả lời "bạn được làm gì, ở đâu". Một lần <strong>role assignment</strong> (gán vai trò) gồm ba mảnh: <em>ai</em> (security principal), <em>vai trò nào</em> (role definition), <em>phạm vi nào</em> (scope).</p>
<p>Giả sử bạn là intern: được <code>Reader</code> (chỉ đọc) trên cả subscription của khách, và <code>Contributor</code> (tạo/sửa/xoá tài nguyên) chỉ trên resource group dev. Tệp định nghĩa vai trò dưới đây chép theo trang built-in roles, riêng <code>notActions</code> của Contributor được <strong>rút gọn</strong> còn ba dòng về phân quyền:</p>
<pre><code class="language-json">{
  "Reader": { "actions": ["*/read"], "notActions": [], "dataActions": [] },
  "Contributor": {
    "actions": ["*"],
    "notActions": [
      "Microsoft.Authorization/*/Delete",
      "Microsoft.Authorization/*/Write",
      "Microsoft.Authorization/elevateAccess/Action"
    ],
    "dataActions": []
  },
  "Key Vault Secrets User": {
    "actions": [],
    "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/secrets/getSecret/action",
      "Microsoft.KeyVault/vaults/secrets/readMetadata/action"
    ]
  }
}</code></pre>
<p>Chương trình mô phỏng đọc đúng tệp đó. Lưu hai tệp cùng thư mục rồi chạy <code>node 02-rbac.mjs</code> (Node 22 trở lên, không cần tài khoản Azure):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const roles = JSON.parse(readFileSync(new URL('./roles.json', import.meta.url), 'utf8'));
// con -&gt; cha: management group &gt; subscription &gt; resource group &gt; tài nguyên
const parent = {
  'sub-client': 'mg-company',
  'rg-labflow-dev': 'sub-client',
  'rg-labflow-prod': 'sub-client',
  'kv-labflow-dev': 'rg-labflow-dev',
};
const assignments = [
  { who: 'intern', role: 'Reader', scope: 'sub-client' },
  { who: 'intern', role: 'Contributor', scope: 'rg-labflow-dev' },
];
const match = (pattern, action) =&gt;
  new RegExp('^' + pattern.replaceAll('.', '[.]').replaceAll('*', '.*') + '$', 'i').test(action);
const chain = (scope) =&gt; (scope ? [scope, ...chain(parent[scope])] : []);

function check(who, action, scope, isData = false) {
  const hit = assignments.find((a) =&gt; {
    if (a.who !== who || !chain(scope).includes(a.scope)) return false;
    const r = roles[a.role];
    if (isData) return r.dataActions.some((p) =&gt; match(p, action));
    return r.actions.some((p) =&gt; match(p, action)) &amp;&amp; !r.notActions.some((p) =&gt; match(p, action));
  });
  const why = hit ? &#96;&#36;{hit.role} @ &#36;{hit.scope}&#96; : 'no assignment grants it';
  console.log(&#96;&#36;{hit ? 'ALLOW' : 'DENY '} &#36;{scope.padEnd(16)} &#36;{action}&#96;);
  console.log(&#96;      -&gt; &#36;{why}&#96;);
}

console.log('MÔ PHỎNG (không phải Azure RBAC thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions');
const SECRET = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
check('intern', 'Microsoft.Web/sites/read', 'rg-labflow-prod');
check('intern', 'Microsoft.Web/sites/write', 'rg-labflow-prod');
check('intern', 'Microsoft.Web/sites/write', 'rg-labflow-dev');
check('intern', 'Microsoft.Resources/subscriptions/resourceGroups/delete', 'rg-labflow-dev');
check('intern', 'Microsoft.Authorization/roleAssignments/write', 'rg-labflow-dev');
check('intern', SECRET, 'kv-labflow-dev', true);
console.log('--- add: Key Vault Secrets User @ kv-labflow-dev');
assignments.push({ who: 'intern', role: 'Key Vault Secrets User', scope: 'kv-labflow-dev' });
check('intern', SECRET, 'kv-labflow-dev', true);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure RBAC thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions
ALLOW rg-labflow-prod  Microsoft.Web/sites/read
      -&gt; Reader @ sub-client
DENY  rg-labflow-prod  Microsoft.Web/sites/write
      -&gt; no assignment grants it
ALLOW rg-labflow-dev   Microsoft.Web/sites/write
      -&gt; Contributor @ rg-labflow-dev
ALLOW rg-labflow-dev   Microsoft.Resources/subscriptions/resourceGroups/delete
      -&gt; Contributor @ rg-labflow-dev
DENY  rg-labflow-dev   Microsoft.Authorization/roleAssignments/write
      -&gt; no assignment grants it
DENY  kv-labflow-dev   Microsoft.KeyVault/vaults/secrets/getSecret/action
      -&gt; no assignment grants it
--- add: Key Vault Secrets User @ kv-labflow-dev
ALLOW kv-labflow-dev   Microsoft.KeyVault/vaults/secrets/getSecret/action
      -&gt; Key Vault Secrets User @ kv-labflow-dev</div>
<p>Mô phỏng giữ ba quy tắc: quyền cấp ở tầng trên áp xuống tầng dưới; nhiều lần gán thì <em>cộng lại</em>; quyền hiệu lực của một role là <code>actions</code> trừ <code>notActions</code> (với dữ liệu là <code>dataActions</code>). Nó <strong>bỏ qua</strong> deny assignment (lệnh cấm), điều kiện, và quyền đi qua group.</p>
<p>Ba kết quả đáng dừng lại:</p>
<ul>
<li>Contributor <strong>xoá được cả resource group</strong> mình được giao. "Chỉ là Contributor" không có nghĩa là vô hại.</li>
<li>Contributor <strong>không gán được quyền</strong> cho người khác. Cần Owner hoặc một role quản lý truy cập.</li>
<li>Contributor quản lý được két nhưng <strong>không đọc được bí mật bên trong</strong> (khi Key Vault dùng mô hình quyền RBAC): đọc dữ liệu cần <code>dataActions</code>, ở đây là role <code>Key Vault Secrets User</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>notActions</code> là "cấm".</strong> <code>notActions</code> chỉ trừ bớt <em>trong chính role đó</em>. Nếu một role khác của bạn cấp đúng hành động ấy, bạn vẫn làm được. Đây là khác biệt lớn so với dòng <code>Deny</code> trong IAM policy của AWS, nơi cấm thắng cho phép. Muốn chặn thật, đừng dựa vào <code>notActions</code>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">AWS 1.1 — User, group, role và policy</a>: tách "ai" khỏi "được làm gì", gán cho nhóm thay vì từng người.</p></div>
<p>Role và scope của Azure sẽ học kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>.</p>

<h3>Máy cũng cần danh tính: managed identity và service principal</h3>
<p><strong>Service principal</strong> (danh tính của một ứng dụng trong tenant) giống <em>thẻ cấp cho nhà thầu</em>. <strong>Managed identity</strong> (danh tính được Azure quản lý) giống <em>thẻ gắn liền vào chiếc máy</em>: không ai cầm chìa trong túi, không có mật khẩu để chép vào <code>.env</code>. Nó là một loại service principal đặc biệt mà Azure tự lo phần bí mật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">App xin token</span><span class="lz-d">Code trên App Service hỏi nền tảng một token (vé vào cửa có hạn), không gửi mật khẩu nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Entra ID cấp token</span><span class="lz-d">Token ghi rõ "tôi là managed identity của web app này".</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Key Vault kiểm quyền</span><span class="lz-d">Azure RBAC xem danh tính đó có role đọc bí mật trên két này không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trả bí mật</span><span class="lz-d">App nhận chuỗi kết nối CSDL; trong mã và cấu hình không có khoá sống lâu.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Role và thông tin xác thực tạm</a>: máy mượn vai và nhận chứng thực tạm thời. Managed identity là cùng ý tưởng.</p></div>
<p>Hai kiểu system-assigned (sống chết theo tài nguyên) và user-assigned (tài nguyên riêng, gắn được nhiều nơi) sẽ học kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>.</p>
<p>Pipeline nằm ngoài Azure thì sao? Nó dùng <strong>service connection</strong> (kết nối dịch vụ — chỗ Azure DevOps ghi cách đăng nhập vào Azure). Microsoft khuyên dùng <strong>workload identity federation</strong> (liên kết danh tính cho khối công việc): giống <em>giấy uỷ quyền có hạn</em> thay vì đưa luôn chìa khoá.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pipeline chạy</span><span class="lz-d">Azure DevOps phát cho lượt chạy một token ghi rõ nó là service connection nào.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Entra ID đối chiếu</span><span class="lz-d">So issuer (người phát hành) và subject (chủ thể — chỉ đúng service connection nào) trong token với điều đã khai tin cậy từ trước.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đổi lấy token Azure</span><span class="lz-d">Khớp thì cấp token ngắn hạn. Không có client secret nào được lưu.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Deploy</span><span class="lz-d">Chỉ làm được đúng những gì role assignment của danh tính đó cho phép.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS 1.6 — Role cho máy</a>: đổi token ngắn hạn thay cho khoá cất trong CI.</p></div>
<p>Cách dựng trên Azure DevOps sẽ học kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a>.</p>

<h3>Chạy thử từng bước 3 — một pipeline Azure trông ra sao</h3>
<p>Đây là con đường mà bạn sẽ đi hằng ngày. Khách outsourcing hay yêu cầu <strong>truy vết</strong> (traceability): từ một dòng mã đang chạy, lần ngược được về yêu cầu nào sinh ra nó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Boards</span><span class="lz-t">Work item</span><span class="lz-d">"Đặt phòng lab bị trùng giờ" được giao cho bạn.</span></div>
<div class="lz-step"><span class="lz-k">Repos</span><span class="lz-t">Nhánh + PR</span><span class="lz-d">PR gắn work item; build validation (build bắt buộc phải xanh) và người review.</span></div>
<div class="lz-step"><span class="lz-k">Pipelines</span><span class="lz-t">Build → staging</span><span class="lz-d">Test, đóng gói, đẩy vào deployment slot staging.</span></div>
<div class="lz-step"><span class="lz-k">Environment</span><span class="lz-t">Người duyệt</span><span class="lz-d">Production chờ một người bấm đồng ý.</span></div>
<div class="lz-step"><span class="lz-k">Production</span><span class="lz-t">Đổi slot</span><span class="lz-d">Bản đã chạy thử được đưa ra nhận người dùng.</span></div>
</div>
<p>Từ khoá: <strong>stage</strong> (chặng) chứa <strong>job</strong> (công việc chạy trên một agent — máy thực thi), job chứa <strong>step</strong> (bước). <strong>Deployment slot</strong> (khe triển khai) là một bản sao của web app để dựng bản mới: giống phòng chờ đã kê sẵn đồ, xong thì đổi biển số phòng. Tệp YAML dưới là bản phác cho LabFlow (biến <code>webAppName</code> khai trong phần biến của pipeline):</p>
<p>Đọc kỹ hai chỗ trong tệp. <strong>Một là resource group:</strong> web app này phục vụ người dùng thật nên nằm trong <code>rg-labflow-prod</code>. Slot <code>staging</code> là phần con của chính web app đó nên cũng ở <code>rg-labflow-prod</code>: "slot staging" là phòng chờ của production, không phải môi trường dev. Nhờ vậy intern chỉ có Contributor ở <code>rg-labflow-dev</code> không sửa hay xoá được nó. Danh tính đứng sau <code>sc-labflow</code> cần một role riêng để quản web app này, phạm vi không rộng hơn <code>rg-labflow-prod</code>. <strong>Hai là dòng <code>condition</code> ở cả hai stage deploy:</strong> <code>trigger</code> chỉ tự khởi động lượt chạy cho <code>main</code>, nhưng người ta vẫn chạy tay pipeline từ nhánh khác được, và PR build validation (khai trong branch policy) có thể dùng chính tệp này với ref <code>refs/pull/…/merge</code>. Thiếu điều kiện thì mã chưa review sẽ lên staging.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

stages:
  - stage: Build
    jobs:
      - job: test_and_pack
        steps:
          - task: UseNode@1
            inputs:
              version: '22.x'
          - script: npm ci &amp;&amp; npm test
          - task: ArchiveFiles@2
            inputs:
              rootFolderOrFile: '$(System.DefaultWorkingDirectory)'
              includeRootFolder: false
              archiveFile: '$(Build.ArtifactStagingDirectory)/app.zip'
          - publish: '$(Build.ArtifactStagingDirectory)/app.zip'
            artifact: app

  - stage: DeployStaging
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: staging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: sc-labflow
                    appType: webAppLinux
                    appName: $(webAppName)
                    deployToSlotOrASE: true
                    resourceGroupName: rg-labflow-prod
                    slotName: staging
                    package: '$(Pipeline.Workspace)/app/app.zip'

  - stage: SwapProduction
    dependsOn: DeployStaging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: swap
        environment: labflow-production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureAppServiceManage@0
                  inputs:
                    azureSubscription: sc-labflow
                    Action: 'Swap Slots'
                    WebAppName: $(webAppName)
                    ResourceGroupName: rg-labflow-prod
                    SourceSlot: staging</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps dành cho khoá) — trên Azure DevOps của bạn, cần thấy:</strong> ba stage đúng thứ tự trên trang chạy pipeline. Cần có trước: trong <code>rg-labflow-prod</code> có web app trên Linux kèm slot <code>staging</code> (slot cần tier Standard trở lên); service connection tên <code>sc-labflow</code>; dự án có <code>npm test</code>. Bạn sẽ dựng đủ ở chương 4 và 9. Sau đó cài các thứ sau <em>trước lượt chạy đầu tiên</em>:</p>
<ol>
<li><strong>Pipelines → Environments → Create environment</strong>, đặt tên <code>labflow-production</code>. Mở nó, vào <strong>Approvals and checks</strong>, bấm <strong>+</strong>, chọn <strong>Approvals</strong> rồi thêm người duyệt. Học một mình thì thêm chính bạn và cho phép người duyệt tự duyệt lượt chạy của mình.</li>
<li><strong>Project settings → Service connections → <code>sc-labflow</code> → Approvals and checks</strong>: thêm <strong>Branch control</strong>, nhánh được phép là <code>refs/heads/main</code>.</li>
<li>Không bật <strong>Grant access permission to all pipelines</strong> cho <code>sc-labflow</code>; chỉ cấp cho đúng pipeline này (lượt đầu có thể hỏi bạn bấm <strong>Permit</strong>).</li>
</ol>
<p>Đừng bỏ bước 1: environment do Azure Pipelines tự tạo ở lượt chạy đầu không có sẵn bước duyệt bạn cần, nên production sẽ được swap mà không ai duyệt. <strong>Đạt khi:</strong> chạy từ <code>main</code> thì <code>Build</code> và <code>DeployStaging</code> xanh, rồi lượt chạy <em>dừng lại chờ duyệt</em> trước <code>SwapProduction</code>; bạn duyệt xong thì cả ba stage xanh.</p></div>
<p>Chưa cần Azure, bạn vẫn kiểm được YAML đọc đúng và thử logic "stage nào chạy". Mô phỏng sau dùng thư viện <code>js-yaml</code> (<code>npm install js-yaml</code>):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const doc = yaml.load(readFileSync(new URL('./azure-pipelines.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Azure Pipelines thật) — quy tắc theo learn.microsoft.com/azure/devops/pipelines/process/stages');
console.log('top-level keys:', Object.keys(doc).join(', '));

// Chỉ hiểu: dependsOn (một stage), mặc định succeeded(), và eq() theo nhánh ở trên.
function run(ref, how, failing) {
  console.log(&#96;&#92;nrun: &#36;{ref} (&#36;{how})&#36;{failing ? &#96;, &#36;{failing} fails&#96; : ''}&#96;);
  const result = {};
  for (const s of doc.stages) {
    let state = 'Succeeded';
    if (s.dependsOn &amp;&amp; result[s.dependsOn] !== 'Succeeded') state = 'Skipped';
    const wanted = s.condition?.match(/'Build.SourceBranch'&#92;], '([^']+)'/)?.[1];
    if (wanted &amp;&amp; wanted !== ref) state = 'Skipped';
    if (state !== 'Skipped' &amp;&amp; s.stage === failing) state = 'Failed';
    result[s.stage] = state;
    const env = s.jobs[0].environment;
    console.log(&#96;  &#36;{s.stage.padEnd(15)}&#36;{state.padEnd(10)}&#36;{env ? &#96;environment=&#36;{env}&#96; : ''}&#96;);
  }
}
run('refs/heads/main', 'push');
run('refs/heads/feature/login', 'manual run');
run('refs/pull/42/merge', 'PR build validation');
run('refs/heads/main', 'push', 'Build');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Pipelines thật) — quy tắc theo learn.microsoft.com/azure/devops/pipelines/process/stages
top-level keys: trigger, pool, stages

run: refs/heads/main (push)
  Build          Succeeded
  DeployStaging  Succeeded environment=labflow-staging
  SwapProduction Succeeded environment=labflow-production

run: refs/heads/feature/login (manual run)
  Build          Succeeded
  DeployStaging  Skipped   environment=labflow-staging
  SwapProduction Skipped   environment=labflow-production

run: refs/pull/42/merge (PR build validation)
  Build          Succeeded
  DeployStaging  Skipped   environment=labflow-staging
  SwapProduction Skipped   environment=labflow-production

run: refs/heads/main (push), Build fails
  Build          Failed
  DeployStaging  Skipped   environment=labflow-staging
  SwapProduction Skipped   environment=labflow-production</div>
<p>Mô phỏng giữ: stage chờ stage trong <code>dependsOn</code>; stage trước không thành công thì stage sau bị bỏ qua; điều kiện nhánh <code>main</code> cho cả hai stage deploy. Nó <strong>không</strong> chạy task nào và không mô phỏng việc duyệt hay check. Lượt <code>feature/login</code> là lượt <em>chạy tay</em> (<code>trigger</code> không tự khởi động nó); lượt này và lượt PR chỉ build và test.</p>
<p>Theo tài liệu, <strong>approval và check không viết trong YAML</strong>: chúng được đặt trên một tài nguyên (environment, service connection…) ở giao diện web, nên sửa YAML không xoá hay đổi được check. Nhưng <strong>đi vòng thì được</strong>. Check trên environment chỉ áp cho stage nào dùng environment đó. Người sửa tệp có thể đổi <code>environment: labflow-production</code> sang một environment không có duyệt, hoặc bỏ dòng đó (biến deployment job thành job thường), mà vẫn dùng <code>sc-labflow</code>. Dòng <code>condition</code> cũng xoá được y như vậy trên nhánh của họ. Vì thế phải khoá thêm ở thứ pipeline không thể thiếu khi muốn chạm vào Azure:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">condition trong YAML</span><span class="lz-v">Chặn nhầm lẫn thông thường: nhánh khác bỏ qua các stage deploy. Ai sửa được tệp thì gỡ được.</span></div>
<div class="lz-layer"><span class="lz-k">Approval trên environment</span><span class="lz-v">Một người duyệt trước khi swap. Bị đi vòng nếu YAML không dùng environment đó nữa.</span></div>
<div class="lz-layer"><span class="lz-k">Check trên sc-labflow</span><span class="lz-v">Đi theo kết nối vào mọi stage dùng nó. Branch control từ chối lượt chạy từ nhánh khác dù YAML đã bị sửa.</span></div>
<div class="lz-layer"><span class="lz-k">Quyền pipeline + branch policy trên main</span><span class="lz-v">Chỉ pipeline được cấp mới dùng được kết nối; thay đổi YAML chỉ vào main qua PR có người review.</span></div>
</div>
<p>Bạn cũng có thể đặt check Approvals trên <code>sc-labflow</code>. Khi đó <em>mọi</em> stage dùng nó đều phải chờ, kể cả <code>DeployStaging</code>. Lab này đặt branch control ở đó và để approval trên environment; dự án chặt hơn có thể đặt cả hai, thường kèm service connection riêng cho từng môi trường.</p>

<h3>Chạy thử từng bước 4 — hạ tầng viết thành mã</h3>
<p>Thay vì bấm trên portal (trang web quản lý Azure), đội thường mô tả hạ tầng bằng <strong>Bicep</strong> (ngôn ngữ riêng của Azure) hoặc <strong>Terraform</strong> với provider <code>azurerm</code>. Resource group có nhãn, viết bằng Terraform:</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "labflow_dev" {
  name     = "rg-labflow-dev"
  location = "southeastasia"

  tags = {
    owner       = "cuong"
    environment = "dev"
    cost-center = "learning"
  }
}</code></pre>
<p>Máy soạn kiểm định dạng tệp (Terraform 1.5.7 — bản cũ, bản mới hơn đã có). <code>fmt</code> chỉ kiểm cách trình bày và cú pháp, <strong>không</strong> tải provider và không chứng minh Azure sẽ chấp nhận cấu hình:</p>
<pre><code class="language-javascript">import { spawnSync } from 'node:child_process';
const r = spawnSync('terraform', ['fmt', '-check', '-diff', '-no-color', 'chay/azd-0-8-bat-dau-tai-day/main.tf'],
  { encoding: 'utf8', env: { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' } });
console.log('$ terraform fmt -check -diff main.tf');
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;exit code: &#36;{r.status}&#96;);</code></pre>
<div class="out">$ terraform fmt -check -diff main.tf
exit code: 0</div>
<p>Mã thoát 0 nghĩa là tệp đã đúng định dạng. Đường dẫn <code>chay/…</code> trong script là thư mục của máy soạn; trên máy bạn, lưu tệp thành <code>main.tf</code> rồi chạy thẳng <code>terraform fmt -check -diff main.tf</code>. Terraform bạn đã làm quen trong Cloud AWS chương 11; Bicep học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">bài 10.1</a>.</p>

<h3>Vì sao dự án outsourcing dùng Azure</h3>
<p>Outsourcing (gia công phần mềm cho khách) có một đặc điểm: <strong>khách chọn công cụ, đội theo</strong>. Với khách đã sống trong hệ Microsoft, Azure thường là lựa chọn tự nhiên vì ba sợi dây:</p>
<ul>
<li><strong>Danh tính có sẵn.</strong> Tài liệu Microsoft ghi: người đăng ký Microsoft 365 (bộ Office trên cloud, trước hay gọi Office 365), Azure hoặc Dynamics CRM Online là đã đang dùng Entra ID. Nhân viên đăng nhập email thế nào thì đăng nhập công cụ nội bộ thế ấy.</li>
<li><strong>Mã .NET.</strong> Nhiều hệ thống doanh nghiệp viết bằng .NET/C#, nằm cạnh công cụ Microsoft. Azure vẫn chạy được Node và Spring Boot — đúng hai thứ bạn học.</li>
<li><strong>Công cụ đã quen từ lâu.</strong> Đội từng dùng TFS có thể chuyển tiếp sang Azure DevOps thay vì đổi hẳn.</li>
</ul>
<p>Nói cho trung thực: không phải dự án nào cũng Azure. Cùng một công ty outsourcing, dự án bên cạnh có thể dùng AWS với Jenkins hay GitLab. Mình không có số liệu chính thống về tỉ lệ nên không đưa con số. Cách làm việc kiểu hợp đồng offshore bạn đọc ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile 9.1 — mô hình hợp đồng và vai trò</a>.</p>

<h3>Hệ thống thật đang chạy trên Azure (có nguồn)</h3>
<ul>
<li><strong>OpenAI, PostgreSQL (bài 22/01/2026):</strong> mô tả một máy chủ chính Azure PostgreSQL flexible server cùng gần 50 bản sao chỉ đọc phục vụ khoảng 800 triệu người dùng. Đáng chú ý với bạn: vẫn là PostgreSQL bạn đang học, chạy dạng dịch vụ quản lý.</li>
<li><strong>OpenAI, Kubernetes (bài 18/01/2018):</strong> mô tả cụm hơn 2.500 node chạy trên máy ảo Azure. Đây là bài cũ, hạ tầng hôm nay có thể đã khác.</li>
<li><strong>GitLab.com:</strong> từng chạy trên Azure, và năm 2018 công bố chuyển sang Google Cloud. Công ty đổi cloud là chuyện có thật, nên hãy học khái niệm, đừng chỉ học tên nút bấm.</li>
</ul>
<h3>Bài học từ GitLab 31/01/2017: có tính năng sao lưu chưa phải là có bản sao lưu</h3>
<p>Trong thời gian chạy trên Azure, một thao tác xoá nhầm dữ liệu trên máy cơ sở dữ liệu chính làm GitLab.com ngừng nhiều giờ và mất vĩnh viễn thay đổi trong khoảng 17:20–00:00 UTC. Postmortem (báo cáo sau sự cố) của chính họ ghi: snapshot đĩa Azure (ảnh chụp đĩa tại một thời điểm) có bật cho một số máy chủ, nhưng <strong>không bật cho máy chủ cơ sở dữ liệu</strong>; bản dùng được là snapshot một kỹ sư tạo tay khoảng 6 giờ trước đó. <strong>Phòng:</strong> kiểm xem đúng máy cần sao lưu có được sao lưu không, và <em>diễn tập khôi phục</em> (bài 7.4). Cloud cho bạn công cụ; bật và thử là việc của bạn.</p>

<h3>Góc kẻ xấu: danh tính là cửa chính (hai sự cố ở chính Microsoft)</h3>
<table>
<thead><tr><th>Vụ</th><th>Chuyện gì (theo bài của Microsoft)</th><th>Bài học cho bạn</th></tr></thead>
<tbody>
<tr><td><strong>Midnight Blizzard</strong> — công bố 01/2024</td><td>Từ cuối 11/2023, kẻ tấn công dùng password spray (thử vài mật khẩu phổ biến trên nhiều tài khoản) chiếm một tài khoản tenant thử nghiệm cũ <em>không bật MFA</em>, rồi từ đó vào được một phần rất nhỏ hộp thư công ty. Phát hiện 12/01/2024.</td><td>Bật MFA (xác thực nhiều lớp) cho <em>mọi</em> tài khoản, kể cả "chỉ để test"; xoá thứ không dùng.</td></tr>
<tr><td><strong>Storm-0558</strong> — công bố 07/2023</td><td>Từ 15/05/2023, nhóm này dùng một khoá ký của tài khoản Microsoft cá nhân (MSA) lấy được để làm giả token, vào email của khoảng 25 tổ chức.</td><td>Ai giữ khoá ký thì giả được người khác. Hệ thống của bạn phải kiểm đúng issuer (người phát hành) và audience (token dành cho ai).</td></tr>
</tbody>
</table>
<p>Với tenant của chính bạn: bật MFA ngay ở bài 0.1, không dùng chung tài khoản, và nghi ngờ mọi tin nhắn "gửi em mã xác thực". Chi tiết hai vụ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>. Token và OAuth nếu còn mơ hồ: <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1</a>.</p>

<h3>So với cuongthai.com hôm nay — và khi nào KHÔNG cần Azure</h3>
<p>cuongthai.com đang chạy: Cloudflare → nginx → Docker Compose trên một VPS; ảnh build ở máy nhà rồi VPS kéo về; GitHub Actions chạy lint/typecheck; deploy bằng <code>deploy-nha.sh</code>; bí mật trong tệp <code>.env</code> trên máy chủ.</p>
<table>
<thead><tr><th>Việc đang làm tay</th><th>Cơ chế Azure tương ứng</th><th>Đáng đổi khi nào</th></tr></thead>
<tbody>
<tr><td>Bí mật trong <code>.env</code></td><td>Key Vault + managed identity</td><td>Nhiều người hoặc nhiều máy cần bí mật; cần biết ai đã đọc</td></tr>
<tr><td><code>deploy-nha.sh</code> chạy tay</td><td>Pipelines + environment có duyệt</td><td>Nhiều người cùng deploy; khách cần bằng chứng ai duyệt gì</td></tr>
<tr><td>Tráo container, rồi smoke-test (kiểm nhanh sau deploy)</td><td>App Service deployment slot + swap</td><td>Gián đoạn lúc deploy bắt đầu gây thiệt hại</td></tr>
<tr><td>Một VPS làm mọi việc</td><td>Dịch vụ quản lý (App Service, PostgreSQL flexible server)</td><td>Bạn không còn muốn tự vá hệ điều hành, tự lo dự phòng</td></tr>
</tbody>
</table>
<p>Với một người vận hành, một VPS, lưu lượng vừa phải, thì <strong>Compose + script vẫn đủ</strong>, rẻ và dễ hiểu. Chuyển sang Azure vì "cho oai" chỉ thêm tiền và thêm thứ để học khi sự cố. Bạn học Azure vì <em>dự án của khách</em> cần, không phải vì web cá nhân đang hỏng.</p>
<p><strong>Nếu… thì sao?</strong> Ngày 18/08/2026, cuongthai.com dựng nhầm Dockerfile: build xanh, nhưng backend khởi động lại liên tục và API trả 502 khoảng bảy phút. Với slot, bạn có chỗ để chạy và <em>kiểm</em> bản mới ở staging trước khi đổi. Slot không tự phát hiện mọi lỗi: không kiểm staging thì vẫn có thể đưa lỗi ra ngoài.</p>

<h3>Khoá này đứng ở đâu so với các khoá khác</h3>
<table>
<thead><tr><th>Khoá</th><th>Quan hệ với khoá này</th></tr></thead>
<tbody>
<tr><td><a href="/courses/cloud-aws">Cloud AWS</a></td><td>Nền bắt buộc. Mỗi chương đối chiếu về đây.</td></tr>
<tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Chương 11 sẽ vẽ bản đồ AWS–Azure–GCP ở mức kiến trúc (đang soạn). Khoá này làm tay trên Azure.</td></tr>
<tr><td><a href="/courses/github-actions">GitHub Actions</a> · <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> (đang soạn)</td><td>Dạy tư duy CI/CD. Ở đây chỉ cú pháp và chỗ khác của Azure Pipelines.</td></tr>
<tr><td><a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn)</td><td>Sẽ học kỹ Terraform ở đó. Ở đây dựng lại môi trường Azure.</td></tr>
<tr><td><a href="/courses/kubernetes">Kubernetes</a> (đang soạn)</td><td>Dạy cụm. Ở đây chỉ phần riêng của AKS.</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Ảnh bạn đẩy lên Azure Container Registry là ảnh Docker.</td></tr>
<tr><td><a href="/courses/observability-monitoring">Observability</a></td><td>Cách nghĩ về log, metric, cảnh báo; ở đây dùng Azure Monitor.</td></tr>
<tr><td><a href="/courses/authentication">Authentication</a></td><td>OIDC và token — nền của Entra ID và federation.</td></tr>
<tr><td><a href="/courses/agile-teamwork">Agile &amp; teamwork</a></td><td>Scrum và work item — nền của Azure Boards.</td></tr>
</tbody>
</table>

<h3>Cần biết gì trước khi vào</h3>
<ul>
<li><a href="/courses/cloud-aws">Cloud AWS</a>: IAM, VPC, EC2, S3, bí mật, chi phí.</li>
<li><a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/git">Git &amp; GitHub</a>, <a href="/courses/docker">Docker</a>.</li>
<li>Khái niệm CI/CD từ <a href="/courses/github-actions">GitHub Actions</a>; mạng cơ bản từ <a href="/courses/networking-for-developers">Networking for Developers</a>.</li>
<li>Từ <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: một tài khoản Azure miễn phí (cần thẻ để xác minh) và một tổ chức Azure DevOps. Hạn mức miễn phí thay đổi theo thời gian — đọc <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">trang chính thức</a>.</li>
</ul>

<h3>Học xong làm được gì, làm nghề gì</h3>
<p>Bạn sẽ dựng được môi trường có ngân sách và cảnh báo; phân quyền bằng Entra ID + RBAC; chạy app Node/Spring trên App Service và AKS; cất bí mật trong Key Vault; xem log bằng Azure Monitor; viết pipeline nhiều stage có duyệt, không lưu bí mật; dựng lại tất cả bằng Bicep hoặc Terraform.</p>
<p>Vị trí liên quan: Intern/Junior DevOps, Cloud engineer trên Azure ở công ty outsourcing có khách hàng hệ Microsoft, Azure DevOps engineer. Tin tuyển dụng mỗi dự án một khác: đọc kỹ danh sách công cụ.</p>
<p><strong>Chứng chỉ (kiểm ngày 08/12/2026):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">AZ-900</span><span class="lz-t">Azure Fundamentals</span><span class="lz-d">Mức nhập môn: khái niệm cloud, kiến trúc và dịch vụ, quản trị. Đề cương tính từ 20/07/2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-104</span><span class="lz-t">Azure Administrator</span><span class="lz-d">Mức trung cấp: danh tính, lưu trữ, tính toán, mạng, giám sát. Đề cương tính từ 17/04/2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-400</span><span class="lz-t">DevOps Engineer Expert</span><span class="lz-d">Microsoft thông báo nghỉ ngày 01/02/2027. Đừng lên kế hoạch thi mã này nếu không kịp.</span></div>
</div>
<div class="callout warn"><p><strong>Chú ý:</strong> AZ-400 chỉ còn chưa đầy hai tháng tính từ ngày kiểm. Trang chứng chỉ có dẫn sang bài giới thiệu một chứng chỉ thay thế (địa chỉ bài ghi "agentic devops engineer expert"), nhưng mình không mở được bài đó nên không nói mã thi hay nội dung. Trước khi đăng ký bất cứ kỳ thi nào, mở trang chính thức. Xem thêm <a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">bài 11.1</a>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mọi tài nguyên nằm trong resource group, có <strong>tag</strong> (nhãn) chủ sở hữu, môi trường, mã chi phí.</li>
<li>Quyền gán cho <strong>group</strong>, không gán từng người: người rời dự án chỉ cần rời group.</li>
<li>Dùng managed identity và workload identity federation thay cho bí mật sống lâu.</li>
<li><strong>Azure Policy</strong> (luật tự động) chặn cấu hình sai, ví dụ tạo tài nguyên ở region không được phép.</li>
<li>Ngân sách và cảnh báo theo subscription. Cảnh báo chỉ <em>báo</em>; đừng coi nó là cái cầu dao.</li>
<li>Commit và PR gắn work item; pipeline YAML nằm trong repo, dùng template chung; environment production có người duyệt.</li>
</ul>
<p><strong>Intern tuần đầu</strong> thường gặp: được mời vào tenant khách, bật MFA, nhận quyền Reader hoặc Contributor ở một resource group, đọc pipeline có sẵn trước khi sửa. Quyền cụ thể do dự án quyết định. Việc đầu tiên nên làm: hỏi "em được đụng vào subscription và resource group nào?" và chạy <code>az account show</code> trước mọi lệnh. Chuyện tuần đầu kể kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">bài tiếp theo</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Resource group là gì?</strong><br>
<em>Trả lời mẫu:</em> "Là thùng chứa các tài nguyên liên quan của một giải pháp, dùng để quản lý chung: gán quyền, gắn tag, xem chi phí, và xoá cùng nhau."<br>
<em>Đào sâu:</em> "Vì sao nên tách dev và prod?" — để quyền, vòng đời và rủi ro xoá nhầm tách nhau.<br>
<em>Lỗi hay gặp:</em> nói nó là mạng riêng (đó là VNet) hoặc là đơn vị tính tiền (đó là subscription).</p>
<p><strong>2. (Intern → 1 năm) Azure RBAC khác AWS IAM thế nào?</strong><br>
<em>Trả lời mẫu:</em> "Azure tách danh tính (Entra ID) khỏi phân quyền (RBAC). Quyền là một lần gán gồm principal, role, scope; scope nằm trên cây và được thừa hưởng xuống; nhiều lần gán cộng lại. Bên IAM em thường viết policy JSON gắn vào user/role, có Deny tường minh."<br>
<em>Đào sâu:</em> "Vì sao gán Contributor ở subscription là nguy hiểm?" — vì mọi resource group bên dưới đều nhận quyền đó.<br>
<em>Lỗi hay gặp:</em> coi <code>notActions</code> là Deny.</p>
<p><strong>3. (1–2 năm) Service principal khác managed identity thế nào?</strong><br>
<em>Trả lời mẫu:</em> "Cả hai là danh tính cho phần mềm. Service principal thông thường do mình quản chứng thực: secret, chứng chỉ hoặc federated credential. Managed identity là service principal do Azure quản, gắn với tài nguyên Azure, mình không cầm secret."<br>
<em>Đào sâu:</em> "App chạy ngoài Azure thì sao?" — không có managed identity của tài nguyên đó; cân nhắc federation thay vì secret.<br>
<em>Lỗi hay gặp:</em> nói managed identity "không cần phân quyền". Vẫn phải gán role.</p>
<p><strong>4. (1–2 năm) Deploy không downtime trên App Service thế nào?</strong><br>
<em>Trả lời mẫu:</em> "Deploy vào slot staging, kiểm ở đó, rồi swap. App Service làm nóng bản nguồn rồi mới đổi định tuyến; lỗi thì swap ngược lại. Slot có ở các tier (bậc gói) Standard, Premium, Isolated."<br>
<em>Đào sâu:</em> "Còn schema cơ sở dữ liệu?" — swap không quay lại được dữ liệu; migration phải tương thích với cả bản cũ lẫn mới. "Thứ gì không đi theo swap?" — ví dụ tên miền riêng, cấu hình co giãn, managed identity.<br>
<em>Lỗi hay gặp:</em> nói "swap là copy mã sang production".</p>
<p><strong>5. (3+ năm) Làm sao pipeline deploy lên Azure mà không lưu bí mật?</strong><br>
<em>Trả lời mẫu:</em> "Service connection dùng workload identity federation: Entra ID tin token của đúng service connection đó và đổi lấy token ngắn hạn. Phạm vi role để hẹp ở resource group; đặt approval và check trên environment và service connection."<br>
<em>Đào sâu:</em> "Không có secret thì còn rủi ro gì?" — ai sửa được pipeline được phép dùng connection vẫn làm được mọi việc danh tính đó được phép; nên không cấp cho "all pipelines".<br>
<em>Lỗi hay gặp:</em> tưởng federation tự động nghĩa là quyền tối thiểu.</p>

<h3>Dự án xuyên suốt: LabFlow trên Azure</h3>
<p>LabFlow là hệ thống đặt phòng lab, mượn thiết bị, thu dữ liệu IoT (thiết bị gắn mạng). Mỗi chương có một <strong>mốc</strong>:</p>
<table>
<thead><tr><th>Mốc</th><th>Bạn nộp được gì</th></tr></thead>
<tbody>
<tr><td>0</td><td>Tài khoản, ngân sách + cảnh báo, tổ chức Azure DevOps</td></tr>
<tr><td>1</td><td>Bản đồ đối chiếu hạ tầng LabFlow: AWS/VPS ↔ Azure</td></tr>
<tr><td>2</td><td>Entra ID, RBAC, managed identity</td></tr>
<tr><td>3</td><td>VNet và NSG (tường lửa mạng)</td></tr>
<tr><td>4</td><td>App Service + deployment slot</td></tr>
<tr><td>5</td><td>Azure Container Registry + AKS</td></tr>
<tr><td>6</td><td>PostgreSQL flexible server, Blob, Key Vault</td></tr>
<tr><td>7</td><td>Monitor/Application Insights + cảnh báo</td></tr>
<tr><td>8</td><td>Boards và Repos như một đội thật</td></tr>
<tr><td>9</td><td>Pipeline nhiều stage có duyệt, service connection không bí mật</td></tr>
<tr><td>10</td><td>Dựng lại bằng Bicep hoặc Terraform</td></tr>
<tr><td>11</td><td>Chuẩn bị phỏng vấn và hồ sơ</td></tr>
<tr><td>12</td><td>LabFlow chạy trọn trên Azure, từ work item tới production</td></tr>
</tbody>
</table>
<p>Đường đi của một request ở bản hoàn chỉnh (một phương án, chương 3–6 sẽ cân nhắc từng chặng):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Người dùng</span><span class="lz-t">Trình duyệt</span><span class="lz-d">Gửi HTTPS.</span></div>
<div class="lz-step"><span class="lz-k">Cửa vào</span><span class="lz-t">Front Door hoặc Application Gateway</span><span class="lz-d">Định tuyến tầng ứng dụng, có thể kèm WAF (tường lửa web).</span></div>
<div class="lz-step"><span class="lz-k">Chạy mã</span><span class="lz-t">App Service hoặc AKS</span><span class="lz-d">Backend Node/Spring.</span></div>
<div class="lz-step"><span class="lz-k">Dữ liệu</span><span class="lz-t">PostgreSQL · Blob · Key Vault</span><span class="lz-d">Vào bằng danh tính, đường mạng riêng khi cần.</span></div>
</div>
<p><strong>Chọn một đề tài</strong> (dùng LabFlow hoặc đổi sang đề tài của bạn, giữ nguyên các mốc):</p>
<ul>
<li>LabFlow — đặt phòng lab và mượn thiết bị (mẫu).</li>
<li>API quản lý thư viện: mượn, trả, nhắc hạn bằng việc chạy theo lịch.</li>
<li>Cửa hàng nhỏ: sản phẩm, đơn hàng, ảnh trên Blob.</li>
<li>Hệ thống nộp bài và chấm điểm: tải tệp lên, hàng đợi xử lý.</li>
<li>Đồ án SWP391 của nhóm bạn.</li>
<li>Tự chọn: viết 5 dòng gồm người dùng, ba chức năng, dữ liệu cần lưu, thứ nào là bí mật, ước lượng ai sẽ deploy.</li>
</ul>
<div class="callout ok"><p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</strong> Chưa chắc thì chọn LabFlow; đổi sau vẫn được nếu giữ các mốc.</p></div>

<h3>Học kèm, học trước, học sau</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trước</div><div class="lz-nsub"><a href="/courses/linux-bash">Linux</a> · <a href="/courses/git">Git</a> · <a href="/courses/docker">Docker</a> · <a href="/courses/cloud-aws">Cloud AWS</a></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kèm</div><div class="lz-nsub"><a href="/courses/github-actions">GitHub Actions</a> · <a href="/courses/authentication">Authentication</a> · <a href="/courses/agile-teamwork">Agile</a></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khoá này</div><div class="lz-nsub">Đối chiếu → danh tính → mạng → tính toán → dữ liệu → quan sát → Azure DevOps → IaC</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau</div><div class="lz-nsub">Sẽ học kỹ ở <a href="/courses/infrastructure-as-code">IaC</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/devsecops">DevSecOps</a>; ôn phỏng vấn ở <a href="/courses/interview-prep">Interview Prep</a></div></div></div>
</div>
<p>Lộ trình trên web: <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/cloud-architect">Cloud Architect</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>roles.json</code> và <code>02-rbac.mjs</code> ở trên vào một thư mục trống, chạy <code>node 02-rbac.mjs</code>, so với output trong bài.</li>
<li>Trước khi sửa, <em>đoán</em>: nếu đổi <code>scope</code> của dòng Contributor trong <code>assignments</code> thành <code>sub-client</code> thì dòng nào đổi từ DENY sang ALLOW? Sửa, chạy, đối chiếu.</li>
<li>Trả lại như cũ. Thêm role <code>"Owner": { "actions": ["*"], "notActions": [], "dataActions": [] }</code> vào <code>roles.json</code>, rồi thêm dòng <code>{ who: 'intern', role: 'Owner', scope: 'rg-labflow-dev' }</code> vào <code>assignments</code> trong <code>02-rbac.mjs</code>. Xem dòng <code>roleAssignments/write</code> đổi thế nào dù Contributor vẫn "trừ" nó.</li>
<li>Viết 3 câu tiếng Việt: tài khoản AWS bạn đã dùng tương ứng gì ở Azure, và chỗ nào không tương ứng.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 có thêm đúng một dòng ALLOW là <code>Microsoft.Web/sites/write</code> trên <code>rg-labflow-prod</code>; bước 3 dòng <code>Microsoft.Authorization/roleAssignments/write</code> thành ALLOW nhờ Owner.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Tenant (không gian danh tính của tổ chức)</span><span class="v">Nơi Entra ID giữ người dùng, nhóm, ứng dụng.</span></div>
<div class="kv"><span class="k">Subscription (gói đăng ký)</span><span class="v">Đơn vị tính tiền và ranh giới quản lý tài nguyên.</span></div>
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Thùng chứa tài nguyên, xoá nhóm là xoá hết bên trong.</span></div>
<div class="kv"><span class="k">Azure RBAC (phân quyền theo vai trò)</span><span class="v">Gán role cho principal ở một scope.</span></div>
<div class="kv"><span class="k">Managed identity (danh tính được quản lý)</span><span class="v">Danh tính cho tài nguyên Azure, không phải giữ secret.</span></div>
<div class="kv"><span class="k">Workload identity federation (liên kết danh tính)</span><span class="v">Đổi token của hệ ngoài lấy token Entra, không lưu secret.</span></div>
<div class="kv"><span class="k">Deployment slot (khe triển khai)</span><span class="v">Bản app song song để kiểm rồi swap.</span></div>
<div class="kv"><span class="k">Work item (phiếu việc)</span><span class="v">Đơn vị công việc trên Azure Boards, nối với commit và PR.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Azure là cloud để chạy ứng dụng; Azure DevOps là bộ công cụ làm việc nhóm (Boards, Repos, Pipelines, Artifacts, Test Plans).</li>
<li>Tên cũ còn gặp: Windows Azure, VSTS, TFS, Azure AD.</li>
<li>Cây tenant → management group → subscription → resource group → resource; quyền chảy xuống và cộng lại.</li>
<li>Phần mềm đăng nhập bằng managed identity hoặc federation, tránh secret sống lâu.</li>
<li>Khách hệ Microsoft hay chọn Azure vì danh tính, .NET và công cụ sẵn có — nhưng không phải dự án nào cũng vậy.</li>
<li>Một VPS + script vẫn đủ cho web nhỏ một người vận hành; Azure đáng dùng khi đội, quyền và truy vết trở thành vấn đề.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Đọc kèm: sách <em>The DevOps Handbook</em> (Gene Kim, Jez Humble, Patrick Debois, John Willis) cho tư duy quy trình. Lịch sử sự cố của Azure có trên trang trạng thái.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Azure documentation</span><span class="lc-sub">Cửa vào tài liệu từng dịch vụ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS Professionals</span><span class="lc-sub">Bản đối chiếu AWS ↔ Azure chính thức.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Azure Resource Manager overview</span><span class="lc-sub">Bốn tầng phạm vi, resource group.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Entra</span><span class="lc-sub">Entra ID là gì.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/new-name" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">New name for Azure Active Directory</span><span class="lc-sub">Nguồn các mốc đổi tên 2023.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/role-definitions" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Azure role definitions</span><span class="lc-sub">Actions, NotActions và cách tính quyền.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Azure built-in roles</span><span class="lc-sub">JSON của Reader, Contributor, Key Vault Secrets User.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/user-guide/what-is-azure-devops" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">What is Azure DevOps?</span><span class="lc-sub">Năm dịch vụ, bản cloud và bản Server.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines YAML schema</span><span class="lc-sub">Tra từng từ khoá YAML.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Approvals and checks</span><span class="lc-sub">Vì sao duyệt không nằm trong YAML.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/library/connect-to-azure" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Connect to Azure (service connection)</span><span class="lc-sub">Khuyến nghị workload identity federation.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Azure Boards</span><span class="lc-sub">Work item, backlog, sprint.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Azure Repos</span><span class="lc-sub">Git, pull request, chính sách nhánh.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">App Service deployment slots</span><span class="lc-sub">Swap làm gì và cái gì không đi theo.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI</span><span class="lc-sub">Cài đặt và tra lệnh az.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Bicep</span><span class="lc-sub">Hạ tầng bằng mã kiểu Azure.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗</span>
  <span class="lc-body"><span class="lc-title">Terraform azurerm provider</span><span class="lc-sub">Tra tài nguyên azurerm_*.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/well-architected/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">Azure Well-Architected Framework</span><span class="lc-sub">Tiêu chí đánh giá một kiến trúc.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">AZ-900 — Azure Fundamentals</span><span class="lc-sub">Đề cương mới nhất.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">AZ-104 — Azure Administrator</span><span class="lc-sub">Đề cương mới nhất.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">AZ-400 — DevOps Engineer Expert</span><span class="lc-sub">Kiểm thông báo nghỉ và chứng chỉ thay thế.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/support/retired-certification-exams" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Retired certification exams</span><span class="lc-sub">Ngày nghỉ của từng kỳ thi.</span></span>
</a>
<a class="link-card" href="https://news.microsoft.com/2008/10/27/microsoft-unveils-windows-azure-at-professional-developers-conference/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Microsoft News 2008: Windows Azure unveiled</span><span class="lc-sub">Mốc công bố 27/10/2008.</span></span>
</a>
<a class="link-card" href="https://blogs.microsoft.com/blog/2010/02/01/windows-azure-general-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Windows Azure general availability</span><span class="lc-sub">Mốc 01/02/2010.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/blog/upcoming-name-change-for-windows-azure/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Name change to Microsoft Azure</span><span class="lc-sub">Đổi tên năm 2014.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/blog/introducing-azure-devops/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Introducing Azure DevOps</span><span class="lc-sub">Mốc 10/09/2018, quan hệ với VSTS.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/lifecycle/products/azure-devops-server-2019" target="_blank" rel="noopener">
  <span class="lc-ico">🕰</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps Server 2019 lifecycle</span><span class="lc-sub">Ngày phát hành bản Server 2019.</span></span>
</a>
<a class="link-card" href="https://openai.com/index/scaling-postgresql/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">OpenAI: Scaling PostgreSQL</span><span class="lc-sub">PostgreSQL quản lý trên Azure ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://openai.com/index/scaling-kubernetes-to-2500-nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">OpenAI: Scaling Kubernetes to 2,500 nodes</span><span class="lc-sub">Bài 2018, cụm trên máy ảo Azure.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2018/06/25/moving-to-gcp/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">GitLab: moving from Azure to GCP</span><span class="lc-sub">Một công ty đổi cloud.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31 January 2017</span><span class="lc-sub">Bài học sao lưu và khôi phục.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC: Storm-0558</span><span class="lc-sub">Token giả từ khoá ký bị lấy.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC: Midnight Blizzard</span><span class="lc-sub">Thông báo đầu tiên, 19/01/2024.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Security: Midnight Blizzard guidance</span><span class="lc-sub">Nêu rõ tài khoản thử nghiệm không bật MFA.</span></span>
</a>
<a class="link-card" href="https://azure.status.microsoft/en-us/status/history/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Azure status history</span><span class="lc-sub">Lịch sử sự cố Azure.</span></span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — The first week on an Azure project, and how to study this course|||Bắt đầu tại đây (2/2) — Tuần đầu ở một dự án Azure, và cách học khoá này",
      slug: "azd-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Được mời vào tenant của khách thì thấy gì và được làm gì, vì sao tắt máy rồi vẫn tốn tiền, lộ trình và nhịp học khoá Azure, và cách khởi động dự án LabFlow.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · The first week, and how to study</span>
<h2>In your first week on an Azure project, the first job is not to create anything — it is to know where you stand and whose money is running</h2>
<p class="lead">You are added to a client's system: what do you see, what may you do, whom do you ask? You forget to turn something off on Friday afternoon: when does anyone find out? This lesson answers both, then gives you the route, the study rhythm and the way to start LabFlow on Azure.</p>

<h3>A first week without this knowledge (a hypothetical story)</h3>
<p>The story below is made up so you can see the holes before you fall in. You are a DevOps intern on an outsourcing project (software built for a client).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Monday</span><span class="lz-t">"I see nothing"</span><span class="lz-d">You open the portal (Azure's management website) and the resource list is empty. You are in your university's tenant (identity space), not the client's.</span></div>
  <div class="lz-step"><span class="lz-k">Tuesday</span><span class="lz-t">"I have no rights"</span><span class="lz-d">A command that lists permissions returns an empty list. You ask for Owner (the highest role) on the whole subscription.</span></div>
  <div class="lz-step"><span class="lz-k">Thursday</span><span class="lz-t">"I'll just try a VM"</span><span class="lz-d">No tags (labels), nobody told, inside the client's subscription.</span></div>
  <div class="lz-step"><span class="lz-k">Friday</span><span class="lz-t">"But I turned it off"</span><span class="lz-d">You shut down from inside the VM and leave. The hardware is still held for you and the meter keeps running.</span></div>
  <div class="lz-step"><span class="lz-k">Next week</span><span class="lz-t">"Whose machine is this?"</span><span class="lz-d">Whoever watches the costs sees an odd charge with no owner to ask.</span></div>
</div>
<p>No step needs hard knowledge. They need four habits: know which tenant you are in, read your own permissions correctly, know what is still billing, and leave your name on what you create.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud AWS — cloud disasters</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — a safe account</a>: surprise bills, public data, leaked keys; and the habit of setting a budget alert before any resource. This lesson does not retell them; it covers what differs on Azure.</p></div>
<p>The names and the tenant → management group → subscription → resource group tree are in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">part 1/2</a>; read it first if those four words are new. In short: a tenant is the company building, a subscription is a separate utility contract (its own bill), a resource group is one project&#39;s box of things.</p>

<h3>Invited into a client's tenant: what happens</h3>
<p>Entra ID is like an HR office that issues badges. Your company has one HR office (your home tenant) and the client has its own (the client tenant). One way a client lets outsiders in is B2B collaboration (business-to-business): they <strong>invite your existing account</strong> as a guest user. It is like another building accepting your company badge and adding a visitor badge: you keep your password, and they decide which doors the visitor badge opens.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Get the invitation</span><span class="lz-d">The email has an "Accept invitation" link. It can also be a direct link to an app.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sign in with your account</span><span class="lz-d">Your work account, or another sign-in method the client tenant allows.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read and consent</span><span class="lz-d">A page to review the inviting organisation's privacy statement, sometimes with terms of use.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">You appear in their directory</span><span class="lz-d">A user object, typically of type guest, whose user principal name (UPN) contains <code>#EXT#</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">You still cannot do much</span><span class="lz-d">Being in the directory is not the same as having rights on resources. Someone must assign them.</span></div>
</div>
<p>By default a guest has restricted directory permissions: you can manage your own profile and read some information about users, groups and apps, but you <strong>cannot list all users and groups</strong>. The client's administrator can tighten this further. So "I can't find that colleague in the directory" is not necessarily a bug. Some projects skip guests and give you a client-owned account, or a dedicated virtual desktop. Follow the project's way.</p>
<p><strong>Accepted, but the portal still shows your own company? Switch tenant.</strong> Your one account now exists in two directories, and the portal shows one at a time. Example: you sign in as usual, see only your company's resources, and think the client never added you. Do this:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Open Settings</span><span class="lz-d">In the Azure portal, select the Settings (gear) icon in the top bar.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Directories + subscriptions</span><span class="lz-d">Find the client's organisation in the list of all directories.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Note the Directory ID</span><span class="lz-d">It is shown in that row. This is the <code>&lt;client-tenant-id&gt;</code> used by <code>az login</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Switch</span><span class="lz-d">Select the Switch button in that row, then check which directory is now current.</span></div>
</div>
<p>If the client's organisation is not in the list, ask the person who invited you for the Directory ID (tenant ID) and check that you accepted the invitation with the same account.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — handing over a verification code, or following an invitation without checking it.</strong> An invitation email is easy to imitate (hypothetical: a "you are invited to the project" mail leading to a fake sign-in page). Avoid it: ask your team lead through a known channel whether an invitation was sent; check the organisation name on the consent page; never read an MFA (multi-factor authentication) code to anyone; report anything odd to the security team.</p></div>

<h3>Three different doors — which one is "I added you"?</h3>
<p>This is where newcomers lose the most days. "I've added you" can mean three separate permission systems, often run by three different people.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Door 1 — Entra ID</span><span class="lz-v">Your name is in the client's directory. Managing the directory uses directory roles.</span></div>
  <div class="lz-layer"><span class="lz-k">Door 2 — Azure RBAC</span><span class="lz-v">You are assigned a role at a management group, subscription, resource group or resource. Without this door you see no resources.</span></div>
  <div class="lz-layer"><span class="lz-k">Door 3 — Azure DevOps</span><span class="lz-v">You are added to an organisation and a project, with an access level and project permission groups.</span></div>
</div>
<table>
<thead><tr><th>Symptom</th><th>Usually missing at</th><th>Question to ask</th></tr></thead>
<tbody>
<tr><td>You can sign in but there is no subscription</td><td>Door 2, or you are in the wrong tenant</td><td>"Which tenant should I use, and at which scope is my role?"</td></tr>
<tr><td>You see resources but edits are refused</td><td>Door 2: only Reader</td><td>"What must this task change? Should I have that right?"</td></tr>
<tr><td>Boards works but you cannot see code in Repos</td><td>Door 3: Stakeholder (free, limited) access level instead of Basic</td><td>"What is my access level in the organisation?"</td></tr>
<tr><td>You can manage a Key Vault but not read its secrets</td><td>Door 2: no data role</td><td>"Do I really need to read secret values?"</td></tr>
</tbody>
</table>
<p><strong>Door 2 has a hidden latch at many companies: PIM.</strong> Microsoft Entra Privileged Identity Management (PIM) can give you a role as <em>eligible</em>: you are allowed to take it, but it does nothing until you <strong>Activate</strong> it, usually for a limited time (the project may also require MFA, a reason or an approval). It is like a key kept at the reception desk: your name is on the list, yet the door stays shut until you sign the key out. So "I added you" can be true while you still see nothing, or less than you expected. Ask whether the project uses PIM, and look in the portal under Privileged Identity Management &gt; My roles.</p>
<p>A reminder for AWS learners: Reader views every kind of resource in its scope but changes nothing. Contributor creates, changes and deletes all kinds of resources in its scope but cannot give others access. Assignments <strong>add up</strong>. Deny assignments can also block; details in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>.</p>

<h3>The first 30 minutes: read only, create and change nothing</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Right tenant</span><span class="lz-d">Sign in to the client's tenant.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Right subscription</span><span class="lz-d">See which subscription is selected.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Your rights</span><span class="lz-d">List roles, including those coming through groups.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">What exists</span><span class="lz-d">List resource groups and resources, read the tags.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Write it down</span><span class="lz-d">One page: where I am, what I may do, whom to ask.</span></div>
</div>
<p>Where does <code>&lt;client-tenant-id&gt;</code> come from? Portal &gt; Settings icon &gt; "Directories + subscriptions": copy the Directory ID of the client's row (press Switch there to move the portal too), or ask the person who invited you.</p>
<pre><code class="language-bash">az login --tenant &lt;client-tenant-id&gt;
az account list --output table
az account set --subscription "&lt;subscription-name&gt;"
az account show --output table
az ad signed-in-user show --query id --output tsv
az role assignment list --assignee-object-id &lt;your-object-id&gt; --all --include-groups --output table
az group list --output table
az resource list --resource-group &lt;resource-group&gt; --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> a browser opens for sign-in; the subscriptions you can access; after <code>account set</code>, <code>account show</code> prints the name you chose; your own object id; a table of roles with scopes; then the resource groups and resources your rights let you see. If that tenant gives you no subscription yet, <code>az login</code> has <code>--allow-no-subscriptions</code>. <strong>Done when:</strong> you can write "I have role X at scope Y" without guessing.</p></div>
<p>None of these commands creates, changes or deletes an Azure resource (<code>account set</code> only changes the selection on your machine). Still, on a client's machine and data, ask first: which tools may be installed, from which computer may you sign in. Never paste tokens (sign-in tickets), config files or screenshots of client data anywhere outside the project.</p>

<h3>Run it, step 1 — why listing your roles returns nothing</h3>
<p>The Azure CLI (the <code>az</code> command-line tool) has built-in help that needs no sign-in. This ran for real on the authoring machine, with an empty <code>az</code> config directory:</p>
<pre><code class="language-bash">az role assignment list --help
az vm stop --help
az vm deallocate --help</code></pre>
<div class="out">$ az version   (field: azure-cli)
2.93.0

$ az vm stop --help
Command
    az vm stop : Power off (stop) a running VM.
        The VM will continue to be billed. To avoid this, you can deallocate the VM through "az vm
        deallocate".

$ az vm deallocate --help
Command
    az vm deallocate : Deallocate a VM so that computing resources are no longer allocated (charges
    no longer apply). The status will change from 'Stopped' to 'Stopped (Deallocated)'.
        For an end-to-end tutorial, see https://learn.microsoft.com/azure/virtual-
        machines/linux/capture-image.

$ az role assignment list --help
Command
    az role assignment list : List role assignments.
        By default, only assignments scoped to subscription will be displayed. To view assignments
        scoped by resource or group, use &#96;--all&#96;.
    --include-groups            : Include extra assignments to the groups of which the user is a
                                  member (transitively).
    --include-inherited         : Include assignments applied on parent scopes.</div>
<p>Read the <code>az role assignment list</code> part carefully: by default only subscription-level assignments show. Rights you get through a group appear only with <code>--include-groups</code>. The two VM commands matter in the billing section below.</p>
<p>To <em>see</em> it, here is a simulation: the intern gets Reader and Contributor through the group <code>grp-labflow-devs</code>, plus one role assigned directly on a Key Vault.</p>
<pre><code class="language-json">{
  "me": "intern",
  "myGroups": ["grp-labflow-devs"],
  "subscription": "/subscriptions/sub-client",
  "assignments": [
    { "principal": "grp-labflow-devs", "role": "Reader",
      "scope": "/subscriptions/sub-client" },
    { "principal": "grp-labflow-devs", "role": "Contributor",
      "scope": "/subscriptions/sub-client/resourceGroups/rg-labflow-dev" },
    { "principal": "intern", "role": "Key Vault Secrets User",
      "scope": "/subscriptions/sub-client/resourceGroups/rg-labflow-dev/providers/Microsoft.KeyVault/vaults/kv-labflow-dev" }
  ]
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./my-access.json', import.meta.url), 'utf8'));

function list({ all = false, scope, includeGroups = false, includeInherited = false }) {
  const who = includeGroups ? [db.me, ...db.myGroups] : [db.me];
  const target = all ? null : (scope ?? db.subscription);
  return db.assignments.filter((a) =&gt; {
    if (!who.includes(a.principal)) return false;
    if (target === null) return true;                       // --all
    if (a.scope === target) return true;                    // exactly this scope
    return includeInherited &amp;&amp; target.startsWith(a.scope + '/'); // a parent scope
  });
}

function show(flags, options) {
  console.log(&#96;$ az role assignment list --assignee intern &#36;{flags}&#96;.trimEnd());
  const rows = list(options);
  if (rows.length === 0) console.log('  []');
  for (const a of rows) {
    console.log(&#96;  &#36;{a.role.padEnd(23)} &#36;{a.principal.padEnd(17)} &#36;{a.scope.split('/').at(-1)}&#96;);
  }
}

console.log('MÔ PHỎNG (không phải az thật) — quy tắc theo az role assignment list --help và learn.microsoft.com/cli/azure/role/assignment');
show('', {});
show('--all', { all: true });
show('--all --include-groups', { all: true, includeGroups: true });
const rg = &#96;&#36;{db.subscription}/resourceGroups/rg-labflow-dev&#96;;
show('--resource-group rg-labflow-dev --include-groups', { scope: rg, includeGroups: true });
show('--resource-group rg-labflow-dev --include-groups --include-inherited',
  { scope: rg, includeGroups: true, includeInherited: true });</code></pre>
<p>Save both files in one folder and run <code>node 02-quyen.mjs</code> (Node 22 or later, no account needed). The header line is in Vietnamese; it says "SIMULATION, not the real az":</p>
<div class="out">MÔ PHỎNG (không phải az thật) — quy tắc theo az role assignment list --help và learn.microsoft.com/cli/azure/role/assignment
$ az role assignment list --assignee intern
  []
$ az role assignment list --assignee intern --all
  Key Vault Secrets User  intern            kv-labflow-dev
$ az role assignment list --assignee intern --all --include-groups
  Reader                  grp-labflow-devs  sub-client
  Contributor             grp-labflow-devs  rg-labflow-dev
  Key Vault Secrets User  intern            kv-labflow-dev
$ az role assignment list --assignee intern --resource-group rg-labflow-dev --include-groups
  Contributor             grp-labflow-devs  rg-labflow-dev
$ az role assignment list --assignee intern --resource-group rg-labflow-dev --include-groups --include-inherited
  Reader                  grp-labflow-devs  sub-client
  Contributor             grp-labflow-devs  rg-labflow-dev</div>
<p>The simulation keeps four filtering rules: without <code>--all</code> only assignments exactly at one scope are returned (the subscription by default); <code>--all</code> takes every level in the subscription; <code>--include-groups</code> adds rights through groups; <code>--include-inherited</code> adds assignments at parent scopes. It ignores management groups, nested groups and deny assignments, and uses shortened paths. The last column is the final segment of the scope.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing <code>[]</code> and concluding "I was never given access".</strong> In the simulation the intern holds three roles and the first command still returns nothing. Use <code>--all --include-groups</code> before asking for access. Still empty or incomplete? Ask whether the project uses PIM: <code>az role assignment list</code> does not show an eligible role you have not activated. Open the portal &gt; Privileged Identity Management &gt; My roles &gt; Azure resources, select <strong>Activate</strong>, then check again (sign in again if nothing changes). Asking for too much (Owner on a whole subscription, above all) loses a client's trust faster than asking one hour later.</p></div>

<h3>When you are refused: read the error, ask for exactly one thing</h3>
<p>Missing permission usually shows the code <code>AuthorizationFailed</code>. The sentence pattern from the Azure RBAC troubleshooting page (a documented template, not output of this lesson):</p>
<pre><code class="language-text">The client '&lt;client&gt;' with object id '&lt;objectId&gt;' does not have authorization
to perform action '&lt;action&gt;' over scope '&lt;scope&gt;' or the scope is invalid.</code></pre>
<p>The error gives you three pieces: <strong>who</strong> (object id), <strong>what</strong> (the action, for example writing a web app) and <strong>where</strong> (the scope). Copy them into your request. A message you can send the client:</p>
<pre><code class="language-text">Hi, I am blocked on work item &lt;id&gt;.
Error: AuthorizationFailed
Action: &lt;action from the error&gt;
Scope:  &lt;resource group or resource from the error&gt;
Could you grant the smallest role that covers this action, at this scope only?
If I should not have it, who can run this step for me?</code></pre>
<p>It asks for the smallest sufficient role at that scope only, and offers the alternative that someone else runs the step. If a role was just assigned and you are still refused, sign in again and wait a little before reporting a bug.</p>

<h3>The surprise bill: "I turned it off" may not stop the charges</h3>
<p>Think of a hotel room. Switching the lights off and going out still costs you the room; only <em>checking out</em> ends it. An Azure virtual machine (VM) has two states that sound alike:</p>
<table>
<thead><tr><th>What you do</th><th>State</th><th>Compute charge</th></tr></thead>
<tbody>
<tr><td>Shut down inside the OS, or <code>az vm stop</code></td><td>Stopped (off, hardware still held)</td><td>Still billed</td></tr>
<tr><td><code>az vm deallocate</code></td><td>Deallocated (hardware released)</td><td>Not billed; disks and some networking still are</td></tr>
</tbody>
</table>
<p><strong>Coming from AWS? The word "Stopped" will mislead you.</strong> A stopped EC2 instance is not billed for instance usage (its EBS volumes still are). An Azure VM that reads just "Stopped" is still billed for compute.</p>
<table>
<thead><tr><th>AWS EC2</th><th>Closest Azure VM state</th><th>Compute charge</th><th>Disks</th></tr></thead>
<tbody>
<tr><td>Stop → "stopped"</td><td>"Stopped (deallocated)"</td><td>Not billed on either side</td><td>Still billed (EBS / managed disks)</td></tr>
<tr><td>Do not equate it with this →</td><td>"Stopped" (not deallocated)</td><td>Azure <strong>still bills</strong></td><td>Still billed</td></tr>
</tbody>
</table>
<p>App Service (web hosting where you manage no server) has a similar trap. The money is tied to the <strong>App Service plan</strong> (the machines your web apps run on), by tier and instance count. The cost page says a plan keeps charging even with no apps; to stop, delete the plan or scale it down to Free. So do not treat <code>az webapp stop</code> as a way to stop paying.</p>
<p>Now take stock of a made-up set of resources, as if you had just listed your resource group on Friday afternoon:</p>
<pre><code class="language-json">[
  { "name": "vm-load-test", "type": "vm", "powerState": "VM stopped",
    "tags": {} },
  { "name": "vm-old-demo", "type": "vm", "powerState": "VM deallocated",
    "tags": { "owner": "intern", "environment": "lab" } },
  { "name": "disk-vm-old-demo", "type": "disk",
    "tags": { "owner": "intern", "environment": "lab" } },
  { "name": "plan-labflow-lab", "type": "appServicePlan", "tier": "Standard", "runningApps": 0,
    "tags": { "owner": "intern" } },
  { "name": "plan-hello", "type": "appServicePlan", "tier": "Free", "runningApps": 1,
    "tags": { "owner": "intern", "environment": "lab" } }
]</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const items = JSON.parse(readFileSync(new URL('./inventory.json', import.meta.url), 'utf8'));
const REQUIRED_TAGS = ['owner', 'environment'];

function verdict(r) {
  if (r.type === 'vm' &amp;&amp; r.powerState === 'VM deallocated') return [false, 'compute đã trả; đĩa và mạng tính riêng'];
  if (r.type === 'vm') return [true, &#96;&#36;{r.powerState}: máy vẫn giữ phần cứng&#96;];
  if (r.type === 'disk') return [true, 'đĩa còn tồn tại là còn tính'];
  if (r.tier === 'Free') return [false, 'plan bậc Free'];
  return [true, &#96;plan &#36;{r.tier}, &#36;{r.runningApps} app đang chạy: vẫn tính theo plan&#96;];
}

console.log('MÔ PHỎNG (không phải Azure Cost Management) — quy tắc theo trang states-billing và overview-manage-costs');
for (const r of items) {
  const [billing, why] = verdict(r);
  const missing = REQUIRED_TAGS.filter((t) =&gt; !(t in r.tags));
  console.log(&#96;&#36;{billing ? 'TỐN TIỀN' : 'KHÔNG   '}  &#36;{r.name.padEnd(17)} &#36;{why}&#96;);
  if (missing.length) console.log(&#96;          ^ thiếu tag: &#36;{missing.join(', ')}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Cost Management) — quy tắc theo trang states-billing và overview-manage-costs
TỐN TIỀN  vm-load-test      VM stopped: máy vẫn giữ phần cứng
          ^ thiếu tag: owner, environment
KHÔNG     vm-old-demo       compute đã trả; đĩa và mạng tính riêng
TỐN TIỀN  disk-vm-old-demo  đĩa còn tồn tại là còn tính
TỐN TIỀN  plan-labflow-lab  plan Standard, 0 app đang chạy: vẫn tính theo plan
          ^ thiếu tag: environment
KHÔNG     plan-hello        plan bậc Free</div>
<p>In the output, <code>TỐN TIỀN</code> means "billing" and <code>KHÔNG</code> means "not billing"; <code>thiếu tag</code> means "missing tag". The simulation keeps only the four rules above and checks two tags (<code>owner</code>, <code>environment</code>). It computes no amounts and knows no other resource types (databases, load balancers, logs…). Look at <code>vm-load-test</code>: it costs money and has no owner — exactly the kind of thing that survives for weeks because nobody dares delete it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — typing <code>shutdown</code> inside the VM and relaxing.</strong> The VM stays Stopped and compute is still billed. Use <code>az vm deallocate</code>, or the Stop button in the portal and then <em>check that the state reads</em> "Stopped (deallocated)". If a lab resource is no longer needed, delete the whole resource group.</p></div>
<pre><code class="language-bash">az vm list --show-details --query "[].{name:name, group:resourceGroup, power:powerState}" --output table
az vm deallocate --resource-group &lt;resource-group&gt; --name &lt;vm-name&gt;
az appservice plan list --query "[].{name:name, group:resourceGroup, tier:sku.tier}" --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> a VM table with a power-state column; after <code>deallocate</code> that VM turns deallocated; a plan table with tiers. An empty new subscription gives empty tables. Run <code>deallocate</code> only on your own VM. <strong>Done when:</strong> none of your VMs is unintentionally "VM stopped" or "VM running".</p></div>

<h3>Budget alerts are late, and they switch nothing off</h3>
<p>An Azure Cost Management budget is like a balance text from your bank: it <strong>tells</strong> you, it does not lock the card. The tutorial is explicit: crossing a threshold sends a notification, resources are not affected and consumption is not stopped. It is also delayed: cost data is typically available in 8–24 hours (the cost-data page says pay-as-you-go can take up to 72 hours), budgets are evaluated every 24 hours, and the email normally goes out within an hour after that.</p>
<p>Combine those delays with an <em>assumed</em> price to see the effect. In the output, EA (Enterprise Agreement) and MCA (Microsoft Customer Agreement) are two types of agreement for buying Azure; MCA is not only for enterprises, individuals can have one too. Do not guess your delay from the name: open <strong>Cost Management + Billing</strong> and read your account type (<em>Properties</em> &gt; Type, or the <em>Billing account type</em> column under <em>Billing scopes</em>). If you cannot see it, ask whoever manages billing, and plan for the slower case.</p>
<pre><code class="language-javascript">// Assumed numbers, NOT Azure prices.
const budget = 100;        // budget, in an imaginary money unit
const threshold = 0.5;     // alert at 50 %
const perHour = 2;         // forgotten resources burn 2 units per hour
const start = Date.UTC(2026, 11, 11, 18); // Friday 18:00 (UTC, to keep the maths simple)

const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const at = (h) =&gt; {
  const d = new Date(start + h * 3600_000);
  return &#96;&#36;{days[d.getUTCDay()]} &#36;{String(d.getUTCHours()).padStart(2, '0')}:00&#96;;
};
const crossed = (budget * threshold) / perHour;

console.log('PHÉP ƯỚC LƯỢNG (giá giả định, không phải giá Azure) — độ trễ theo trang Cost Management');
console.log(&#96;quên tắt lúc &#36;{at(0)}; chi phí thật chạm ngưỡng 50 sau &#36;{crossed} giờ (&#36;{at(crossed)})&#96;);
for (const [label, dataDelay] of [['EA/MCA', 24], ['pay-as-you-go', 72]]) {
  // data delay + one evaluation cycle (24 h) + up to 1 h to send the mail
  const mail = crossed + dataDelay + 24 + 1;
  console.log(&#96;&#36;{label.padEnd(14)} email có thể tới &#36;{at(mail)} (giờ thứ &#36;{mail}), lúc đó đã tiêu &#36;{mail * perHour}/&#36;{budget}&#96;);
}</code></pre>
<div class="out">PHÉP ƯỚC LƯỢNG (giá giả định, không phải giá Azure) — độ trễ theo trang Cost Management
quên tắt lúc T6 18:00; chi phí thật chạm ngưỡng 50 sau 25 giờ (T7 19:00)
EA/MCA         email có thể tới T2 20:00 (giờ thứ 74), lúc đó đã tiêu 148/100
pay-as-you-go  email có thể tới T4 20:00 (giờ thứ 122), lúc đó đã tiêu 244/100</div>
<p>The output reads: forgotten on Friday (T6) 18:00, real cost crosses the 50 threshold after 25 hours on Saturday (T7); the email may arrive Monday (T2) or Wednesday (T4), by when 148 or 244 of a budget of 100 is spent. This is a pessimistic estimate: it adds up the high ends of the documented delays. Real emails can be much faster, and the documents do not promise these are hard maximums. The lesson stands: <strong>a 50% alert can arrive after you have passed 100%</strong>. Change <code>perHour</code> and <code>threshold</code> and recompute.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Spending</span><span class="lz-t">Resource running</span><span class="lz-d">Charged from creation.</span></div>
  <div class="lz-step"><span class="lz-k">Delay 1</span><span class="lz-t">Data reaches Cost Management</span><span class="lz-d">Hours, or days for some agreements.</span></div>
  <div class="lz-step"><span class="lz-k">Delay 2</span><span class="lz-t">Budget is evaluated</span><span class="lz-d">On a 24-hour cycle.</span></div>
  <div class="lz-step"><span class="lz-k">Notice</span><span class="lz-t">Email</span><span class="lz-d">The resource keeps running.</span></div>
  <div class="lz-step"><span class="lz-k">Action</span><span class="lz-t">A person or automation</span><span class="lz-d">Someone reads it, takes stock, deallocates or deletes.</span></div>
</div>
<p>A free Azure account also has a spending limit on by default: when the credit runs out, services are disabled for the rest of the period. But that page also says the limit is <strong>not available</strong> for pay-as-you-go or commitment-plan subscriptions, and it does not block every charge. Do not carry the safety of your learning account into a client's subscription. Budgets can also alert on <em>forecasted</em> cost, so set both kinds. Details in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>.</p>

<h3>Run it, step 2 — pin the target before a dangerous command</h3>
<p>Working engineers often have several subscriptions on one machine. An <code>az</code> command hits whichever subscription is <em>selected</em>, whatever you have in mind. This small script refuses to run when the name does not match:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

expected="&#36;{1:?usage: check-target.sh &lt;subscription-name&gt; &lt;command...&gt;}"
shift
current="$(az account show --query name --output tsv)"

if [[ "$current" != "$expected" ]]; then
  echo "STOP: active subscription is '$current', expected '$expected'" &gt;&amp;2
  exit 1
fi
echo "OK: subscription '$current'"
"$@"</code></pre>
<p>The authoring machine checked it with shellcheck (a bash linter), then ran it against a <em>fake</em> <code>az</code>: a two-line file that just prints the variable <code>FAKE_SUB</code>.</p>
<pre><code class="language-bash">#!/bin/sh
echo "$FAKE_SUB"</code></pre>
<div class="out">$ shellcheck check-target.sh   -&gt; exit 0
MÔ PHỎNG (az giả, không phải Azure CLI thật) — script bash thì chạy thật
--- subscription đang chọn: client-production
STOP: active subscription is 'client-production', expected 'my-learning'
exit 1
--- subscription đang chọn: my-learning
OK: subscription 'my-learning'
run: az group delete --name rg-labflow-lab
exit 0</div>
<p>The two Vietnamese labels mean "SIMULATION (fake az, not the real Azure CLI) — the bash script itself runs for real" and "selected subscription". On your machine (after <code>az login</code>): <code>chmod +x check-target.sh</code>, then <code>./check-target.sh "&lt;your learning subscription&gt;" az group list --output table</code>. For deletions, still let the CLI ask for confirmation: do not add <code>--yes</code> when typing by hand.</p>
<div class="note-ct"><p><strong>Real events at cuongthai.com.</strong> On 23/09/2026 the deploy script pushed <code>HEAD</code> <em>as it was at push time</em> instead of the deployed commit, so 26 undeployed commits reached GitHub; the fix was to pin the commit id at the start. On 10/10/2026, running tests on a personal machine with the real R2 keys left test junk in the production bucket (98 files cleaned by hand) and sent real report emails out; the fix was a sandbox whenever not in production. Both carry one lesson into Azure: before acting, ask "<strong>what am I pointing at, and which environment's rights am I holding?</strong>"</p></div>

<h3>A small lab on your account: create, look, delete (after lesson 0.1)</h3>
<p>Do <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1 — lab setup</a> first: that is where you get the account, budget and alerts. This lab creates only an empty resource group, no VM or database.</p>
<pre><code class="language-bash">az group create --name rg-labflow-lab --location southeastasia --tags owner=&lt;your-name&gt; environment=lab budget=learning
az group show --name rg-labflow-lab --query "{name:name, tags:tags}"
az resource list --resource-group rg-labflow-lab --output table
az group delete --name rg-labflow-lab
az group exists --name rg-labflow-lab</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> the group created with three tags; an empty resource list; <code>group delete</code> asking for confirmation first. <strong>Done when:</strong> <code>az group exists</code> returns <code>false</code>. <code>az group delete</code> is also the CLEAN-UP command of every later lab — it deletes everything in the group, so read the name before you agree.</p></div>

<h3>The course route</h3>
<p>The order goes from "translate what you know" to "work like a real team". Do not jump straight to pipelines: where a pipeline deploys, and as which identity, comes from the earlier chapters.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mapping (Ch 0–1)</div><div class="lz-nsub">Lab, AWS ↔ Azure map, ARM (the layer receiving every management command), costs, governance.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Identity and network (Ch 2–3)</div><div class="lz-nsub">Entra ID, RBAC, managed identity (identity for machines), VNet (virtual network).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compute (Ch 4–5)</div><div class="lz-nsub">VMs, App Service, serverless, the container registry (ACR), Azure's Kubernetes (AKS).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Data and observability (Ch 6–7)</div><div class="lz-nsub">Blob (file storage), PostgreSQL, Key Vault (secret safe), Monitor, backups.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Azure DevOps (Ch 8–9)</div><div class="lz-nsub">Boards (work tracking), Repos (code), Pipelines (CI/CD).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">IaC (Ch 10)</div><div class="lz-nsub">Infrastructure as Code: Bicep, Terraform.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Proof (Ch 11–12)</div><div class="lz-nsub">Interviews, portfolio, capstone.</div></div></div>
</div>
<p>Starting an internship soon and short of time? A suggested short path: Section 0 → <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a> → <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a> → <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a> → <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2</a>, then come back for the rest. Some lessons of the course are still being written.</p>

<h3>How to study: the rhythm of one week</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Session 1</span><span class="lz-t">Compare</span><span class="lz-d">Before reading, write how AWS does this. Read, then fix your wrong guesses.</span></div>
  <div class="lz-step"><span class="lz-k">Session 2</span><span class="lz-t">Run locally</span><span class="lz-d">Run the simulations, predict the output, change one line, run again.</span></div>
  <div class="lz-step"><span class="lz-k">Session 3</span><span class="lz-t">Do it on Azure</span><span class="lz-d">One tagged resource group per lab; delete it when done.</span></div>
  <div class="lz-step"><span class="lz-k">Session 4</span><span class="lz-t">Tell it back</span><span class="lz-d">Five handover lines to a teammate; answer an interview question aloud.</span></div>
</div>
<p>One chapter a week is a suggestion, not a measurement. A heavy chapter (9) may need two. The course has three kinds of content; do not mix them up:</p>
<table>
<thead><tr><th>Kind</th><th>How to spot it</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>Really run on the authoring machine</td><td>An output block right after the code</td><td>Run it again and compare</td></tr>
<tr><td>Simulation</td><td>The output's first line says "MÔ PHỎNG" (simulation) or "PHÉP ƯỚC LƯỢNG" (estimate)</td><td>Learn the rules; do not treat it as Azure's full behaviour</td></tr>
<tr><td>Commands for you</td><td>A "Not run in this lesson" box right after</td><td>Run on your own account and check "Done when"</td></tr>
</tbody>
</table>
<p>At the end of each week, ask: which resource groups do I no longer use? can I explain this chapter to a friend who only knows AWS? is the project milestone committed?</p>

<h3>The running project: LabFlow on Azure</h3>
<p>LabFlow books lab rooms, lends devices and collects sensor data. The milestone table 0–12 is in part 1/2; here is how you <em>start</em> it. Each stage adds one layer to the same system:</p>
<table>
<thead><tr><th>Stage</th><th>What LabFlow gains</th><th>Evidence you can hand in</th></tr></thead>
<tbody>
<tr><td>Mapping</td><td>AWS/VPS ↔ Azure infrastructure map</td><td>A table in the repo</td></tr>
<tr><td>Identity, network</td><td>Who may do what; network paths</td><td>Role assignments with reasons</td></tr>
<tr><td>Compute, data</td><td>A running app with database, files, secrets</td><td>A test URL and the clean-up command</td></tr>
<tr><td>Azure DevOps</td><td>Work item → PR → pipeline → environment</td><td>One change traceable end to end</td></tr>
<tr><td>IaC, wrap-up</td><td>Rebuilt from code</td><td>Delete everything, then rebuild</td></tr>
</tbody>
</table>
<p>First task: write a <strong>project card</strong>, a YAML file (an indentation-based config format) saying what it does, which data is secret, where it lives and who pays.</p>
<pre><code class="language-yaml">project: labflow
users: [student, lab-admin]
features:
  - book a lab room
  - borrow a device
  - collect sensor data
data: [bookings, devices, readings]
secrets: [database-connection-string]
deployer: pipeline
azure:
  resourceGroup: rg-labflow-lab
  tags:
    owner: cuong
    environment: lab</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const card = yaml.load(readFileSync(new URL('./du-an.yml', import.meta.url), 'utf8'));

function check(c) {
  const errors = [];
  if (!c.users?.length) errors.push('users: chưa nói ai dùng');
  if ((c.features?.length ?? 0) &lt; 3) errors.push('features: cần ít nhất 3 chức năng');
  if (!c.secrets?.length) errors.push('secrets: chưa liệt kê bí mật');
  if (!c.azure?.resourceGroup?.startsWith('rg-')) errors.push('azure.resourceGroup: đặt tên dạng rg-…');
  for (const t of ['owner', 'environment', 'budget']) {
    if (!c.azure?.tags?.[t]) errors.push(&#96;azure.tags.&#36;{t}: thiếu&#96;);
  }
  return errors;
}

console.log('khoá cấp cao:', Object.keys(card).join(', '));
const first = check(card);
console.log(first.length ? first.join('&#92;n') : 'ĐẠT');
console.log('--- thêm tags.budget rồi kiểm lại');
card.azure.tags.budget = 'learning';
const second = check(card);
console.log(second.length ? second.join('&#92;n') : 'ĐẠT');</code></pre>
<p>Install the YAML library and run: <code>npm install js-yaml@4</code>, <code>node 05-the-du-an.mjs</code>. Real output from the authoring machine (<code>thiếu</code> = missing, <code>ĐẠT</code> = pass):</p>
<div class="out">khoá cấp cao: project, users, features, data, secrets, deployer, azure
azure.tags.budget: thiếu
--- thêm tags.budget rồi kiểm lại
ĐẠT</div>
<div class="callout warn"><p>Keep the <code>@4</code>. Without it npm installs version 5, which has no default export, so <code>import yaml from 'js-yaml'</code> fails at once with <code>SyntaxError: The requested module 'js-yaml' does not provide an export named 'default'</code>.</p></div>
<p>This checker is this lesson's own convention, not an Azure tool. It deliberately catches the missing <code>budget</code> tag so you see a rule a machine can check; on real Azure, enforcing tags is a job for Azure Policy (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>).</p>
<p>Pick a topic: LabFlow (the sample) · a library lending system · a small shop with product images · a submission-and-grading system · your SWP391 team project · <strong>your own idea</strong> (it passes if you can fill the card). <strong>Register your capstone topic below.</strong></p>

<h3>What about cuongthai.com — when you do not need any of this yet</h3>
<p>cuongthai.com today is one VPS running Docker Compose, one operator, deployed with <code>deploy-nha.sh</code>, secrets in a <code>.env</code> file on the server. One person who knows everything needs no guest users or three layers of permissions, and one VPS is a fixed, predictable cost. Add a second person and the questions change: how do they get in, may they read <code>.env</code>, how do you revoke them when they leave? That is when per-person identities and scoped rights pay off. Moving the whole site to Azure just to learn is unnecessary: learn in a lab resource group and delete it.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>An onboarding sheet.</strong> Tenant, subscription, resource groups, Azure DevOps organisation/project, who grants access, who receives cost alerts.</li>
<li><strong>Rights go to groups.</strong> Join the group and you have them, leave and they are gone.</li>
<li><strong>Interns usually get narrow rights</strong>, for example wider Reader plus Contributor on one dev resource group. The project and the client decide.</li>
<li><strong>Everything created carries tags</strong> for owner, environment and cost code; many places use Azure Policy to refuse resources without them.</li>
<li><strong>Budgets and alerts per subscription</strong>, with a named person reading them; unused resources are reviewed on a schedule.</li>
<li><strong>Work goes through work items and PRs</strong> (pull requests) so the client can trace it.</li>
<li><strong>When the project ends, access is removed</strong>: the client removes roles and guest accounts. A guest can also leave the organisation from My Account if the administrator allows it.</li>
</ul>
<p>Getting to know the codebase happens in parallel; see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Agile 8.1 — onboarding on a large codebase</a>.</p>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/fresher) You have been added to a client's tenant. What do you do first?</strong></p>
<ul>
<li>Sample answer: "Confirm the tenant and subscription, check which roles I hold at which scope, read the docs and tags, change nothing yet, and ask the owner when unsure."</li>
<li>Follow-up: "Why read first?" — you do not yet know what is serving real users.</li>
<li>Common mistake: "I'd ask for Owner so I can move faster."</li>
</ul>
<p><strong>2. (Intern → 1 year) The VM is off; why are we still paying?</strong></p>
<ul>
<li>Sample answer: "Shutting down inside the OS or <code>az vm stop</code> leaves it Stopped with hardware held. It must be deallocated. Disks are still billed afterwards."</li>
<li>Follow-up: "Why are disks still billed?" — your data is still being stored.</li>
<li>Common mistake: saying deallocation makes it completely free.</li>
</ul>
<p><strong>3. (1–2 years) With a budget set, can we stop worrying about overspending?</strong></p>
<ul>
<li>Sample answer: "No. A budget only notifies, stops nothing, and the data is delayed. I set actual and forecast thresholds with a recipient, review resources regularly, and prevent problems with permissions and policy."</li>
<li>Follow-up: "Can it be automated?" — a budget can call an action group to trigger automation; test it, because switching off production by mistake is also an incident.</li>
<li>Common mistake: treating a budget as a hard cap.</li>
</ul>
<p><strong>4. (3+ years) Design how a person joins and leaves a project.</strong></p>
<ul>
<li>Sample answer: "One identity per person, guest invitation or the client's rule; MFA on; rights to groups at narrow scopes; elevated rights time-limited; on leaving, remove from groups, delete the guest, review Azure DevOps and every secret they have seen."</li>
<li>Follow-up: "Is removing the guest enough?" — no: shared secrets or keys they read still work and must be rotated.</li>
<li>Common mistake: talking only about Azure and forgetting Azure DevOps.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>my-access.json</code> and <code>02-quyen.mjs</code>, run <code>node 02-quyen.mjs</code>. Predict first: if you remove <code>grp-labflow-devs</code> from <code>myGroups</code>, which commands change? Edit, run, compare, then restore.</li>
<li>Save <code>inventory.json</code> and <code>03-kiem-ke.mjs</code>. Change the <code>powerState</code> of <code>vm-load-test</code> to <code>VM deallocated</code> and run again.</li>
<li>In <code>04-canh-bao-tre.mjs</code>, change <code>perHour</code> from 2 to 1. Work out the threshold hour by hand first, then run.</li>
<li>Write <code>du-an.yml</code> for your topic, add the <code>budget</code> tag, run <code>node 05-the-du-an.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> in step 1 all three <code>--include-groups</code> commands show no group rows; in step 2 the <code>vm-load-test</code> line turns into <code>KHÔNG</code>; in step 3 the output says "sau 50 giờ" (after 50 hours); in step 4 the line right under the top-level keys is <code>ĐẠT</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Guest user</span><span class="v">An outsider invited into a tenant's directory with their existing account.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">The level a role is assigned at: management group, subscription, resource group, resource.</span></div>
<div class="kv"><span class="k">Access level</span><span class="v">Which Azure DevOps features you can use, such as Stakeholder or Basic.</span></div>
<div class="kv"><span class="k">Deallocate</span><span class="v">Release a VM's hardware and stop the compute charge.</span></div>
<div class="kv"><span class="k">App Service plan</span><span class="v">The billed thing behind your web apps.</span></div>
<div class="kv"><span class="k">Budget</span><span class="v">A cost threshold that sends alerts; not a circuit breaker.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">A key=value label on a resource for owner, environment and cost.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>"You've been added" may mean three different doors: the Entra ID directory, Azure RBAC, Azure DevOps.</li>
<li>Spend the first thirty minutes reading: tenant, subscription, rights (including group ones), resources and tags.</li>
<li>When refused, request access from the action and scope in the error, not Owner.</li>
<li>A Stopped VM still bills compute; deallocate stops it while disks remain billed; App Service bills by plan.</li>
<li>Budget alerts are delayed and stop nothing, so every lab has its own resource group and clean-up command.</li>
<li>Study in the rhythm compare → run → do on Azure → tell back, and start LabFlow with a project card.</li>
</ul>

<h3>📚 Full documentation</h3>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-portal/set-preferences" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Azure portal — settings and directories</span><span class="lc-sub">How to switch the directory (tenant) the portal is showing.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-resource-roles-activate-your-roles" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">PIM — activate your Azure resource roles</span><span class="lc-sub">Where eligible roles are listed and how to activate one.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-stop-start-works.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏹️</span>
  <span class="lc-body"><span class="lc-title">Amazon EC2 — how stop and start work</span><span class="lc-sub">What AWS stops and keeps billing, to compare with Azure deallocation.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/external-id/redemption-experience" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Entra External ID — invitation redemption</span><span class="lc-sub">The steps an invited person goes through, and the consent screen.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/users-default-permissions" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">Default user and guest permissions</span><span class="lc-sub">What a guest can read in the directory.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/role/assignment" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">az role assignment</span><span class="lc-sub">What --all, --include-groups and --include-inherited mean.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/troubleshooting" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Troubleshoot Azure RBAC</span><span class="lc-sub">Common permission errors, including AuthorizationFailed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/security/access-levels" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps access levels</span><span class="lc-sub">Which features differ between Stakeholder and Basic.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">VM states and billing</span><span class="lc-sub">Which power states are billed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/overview-manage-costs" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">App Service costs</span><span class="lc-sub">Why an existing plan keeps charging, and how to stop it.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Create and manage budgets</span><span class="lc-sub">What a budget does, what it does not, how often it is evaluated.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/understand-cost-mgt-data" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Understand Cost Management data</span><span class="lc-sub">Data latency by agreement type.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">Azure spending limit</span><span class="lc-sub">Which subscriptions have it and which charges it does not block.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Tuần đầu và cách học</span>
<h2>Tuần đầu ở dự án Azure, việc đầu tiên không phải là tạo gì cả — mà là biết mình đang đứng ở đâu và đang tốn tiền của ai</h2>
<p class="lead">Bạn được thêm vào hệ thống của khách hàng: bạn thấy gì, được làm gì, hỏi ai? Bạn quên tắt một thứ chiều thứ Sáu: khi nào mới có người biết? Bài này trả lời hai câu đó, rồi đưa bạn lộ trình, nhịp học và cách bắt đầu dự án LabFlow trên Azure.</p>

<h3>Một tuần đầu khi chưa học gì (tình huống giả định)</h3>
<p>Câu chuyện sau là giả định, dựng lên để bạn thấy trước các hố. Bạn là intern (thực tập sinh) DevOps trong một dự án outsourcing (làm phần mềm thuê cho khách).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thứ Hai</span><span class="lz-t">"Em không thấy gì cả"</span><span class="lz-d">Mở portal (trang web quản lý Azure), danh sách tài nguyên trống. Bạn đang đứng ở tenant (không gian danh tính) của trường, không phải của khách.</span></div>
  <div class="lz-step"><span class="lz-k">Thứ Ba</span><span class="lz-t">"Em không có quyền"</span><span class="lz-d">Một lệnh liệt kê quyền trả về danh sách rỗng. Bạn nhắn xin Owner (quyền cao nhất) cho cả subscription.</span></div>
  <div class="lz-step"><span class="lz-k">Thứ Năm</span><span class="lz-t">"Em tạo thử một máy ảo"</span><span class="lz-d">Không đặt tag (nhãn), không báo ai, đặt trong subscription của khách.</span></div>
  <div class="lz-step"><span class="lz-k">Thứ Sáu</span><span class="lz-t">"Em tắt rồi mà"</span><span class="lz-d">Bạn gõ lệnh tắt bên trong máy ảo rồi về. Phần cứng vẫn đang được giữ cho bạn, đồng hồ tính tiền vẫn chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Tuần sau</span><span class="lz-t">"Máy này của ai?"</span><span class="lz-d">Người quản lý chi phí thấy một khoản lạ, không có tên chủ để hỏi.</span></div>
</div>
<p>Không bước nào cần kiến thức khó. Chúng chỉ cần bốn thói quen: biết mình ở tenant nào, đọc đúng quyền của mình, biết thứ gì còn tính tiền, và để lại tên trên đồ mình tạo.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud AWS — Thảm hoạ cloud</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — tài khoản an toàn</a>: hoá đơn bất ngờ, dữ liệu mở công khai, khoá bị lộ; và thói quen đặt cảnh báo ngân sách trước mọi tài nguyên. Bài này không kể lại, chỉ đi vào chỗ Azure khác.</p></div>
<p>Tên gọi và cây phân cấp tenant → management group → subscription → resource group nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">bài 1/2</a>; đọc bài đó trước nếu bốn từ này còn lạ. Nhắc nhanh: tenant là toà nhà công ty, subscription là hợp đồng điện nước riêng (hoá đơn tách), resource group là thùng đồ của một dự án.</p>

<h3>Được mời vào tenant của khách: chuyện gì xảy ra</h3>
<p>Entra ID giống phòng nhân sự cấp thẻ. Công ty bạn có một phòng nhân sự (tenant nhà), khách hàng có phòng nhân sự riêng (tenant của khách). Một cách khách cho người ngoài vào là B2B collaboration (cộng tác giữa doanh nghiệp): họ <strong>mời tài khoản sẵn có của bạn</strong> làm guest user (người dùng khách). Giống toà nhà khác nhận thẻ công ty bạn rồi cấp thêm một thẻ khách: bạn không phải nhớ mật khẩu mới, còn họ quyết định thẻ khách mở được cửa nào.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận thư mời</span><span class="lz-d">Thư có liên kết "Accept invitation" (chấp nhận lời mời). Cũng có thể là một liên kết thẳng vào ứng dụng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đăng nhập bằng tài khoản của mình</span><span class="lz-d">Tài khoản công ty, hoặc cách đăng nhập khác mà tenant khách cho phép.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc và đồng ý</span><span class="lz-d">Trang xem xét quyền riêng tư của tổ chức mời; có thể kèm điều khoản sử dụng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xuất hiện trong danh bạ của khách</span><span class="lz-d">Một đối tượng người dùng, thường có loại là guest, tên đăng nhập (UPN) chứa <code>#EXT#</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Vẫn chưa làm được gì</span><span class="lz-d">Có mặt trong danh bạ chưa phải là có quyền trên tài nguyên. Ai đó phải gán quyền riêng.</span></div>
</div>
<p>Theo mặc định, guest bị giới hạn trong danh bạ: sửa được hồ sơ của mình, đọc được một phần thông tin người dùng, nhóm, ứng dụng, nhưng <strong>không liệt kê được toàn bộ người dùng và nhóm</strong>. Quản trị viên của khách có thể siết chặt hơn. Vì thế "em không tìm thấy anh A trong danh bạ" chưa chắc là lỗi. Cũng có dự án không dùng guest mà cấp cho bạn một tài khoản riêng của khách, hoặc một máy tính ảo riêng để làm việc. Hãy làm theo cách dự án quy định.</p>
<p><strong>Chấp nhận rồi mà portal vẫn hiện công ty mình? Phải đổi tenant.</strong> Một tài khoản của bạn giờ có mặt ở hai danh bạ, và portal mỗi lúc chỉ hiện một. Ví dụ: bạn đăng nhập như mọi ngày, chỉ thấy tài nguyên công ty mình, rồi tưởng khách chưa thêm. Làm thế này:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mở Settings</span><span class="lz-d">Trên Azure portal, bấm biểu tượng Settings (bánh răng) ở thanh trên cùng.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Directories + subscriptions</span><span class="lz-d">Tìm tổ chức của khách trong danh sách tất cả danh bạ.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ghi lại Directory ID</span><span class="lz-d">Nó hiện ngay ở hàng đó. Đây chính là <code>&lt;client-tenant-id&gt;</code> dùng cho <code>az login</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Switch</span><span class="lz-d">Bấm nút Switch ở hàng đó, rồi xem lại danh bạ hiện tại đã đổi chưa.</span></div>
</div>
<p>Nếu danh sách không có tổ chức của khách, hỏi người mời lấy Directory ID (tenant ID) và kiểm lại bạn đã chấp nhận lời mời bằng đúng tài khoản đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gửi mã xác thực hoặc dùng liên kết mời mà không kiểm.</strong> Thư mời là thứ kẻ lừa đảo dễ bắt chước (tình huống giả định: một thư "bạn được mời vào dự án" dẫn tới trang đăng nhập giả). Cách tránh: hỏi trưởng nhóm qua kênh đã biết xem có lời mời thật không; xem tên tổ chức mời trên trang đồng ý; không đọc mã MFA (xác thực nhiều lớp) cho bất kỳ ai; thấy lạ thì báo bộ phận bảo mật.</p></div>

<h3>Ba cánh cửa khác nhau — "được thêm vào" là cửa nào?</h3>
<p>Đây là chỗ người mới tốn nhiều ngày nhất. Câu "anh add em rồi đó" có thể chỉ ba hệ quyền khác nhau, do ba người khác nhau quản.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cửa 1 — Entra ID</span><span class="lz-v">Bạn có tên trong danh bạ của khách. Quyền quản trị danh bạ dùng directory role (vai trò danh bạ).</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 2 — Azure RBAC</span><span class="lz-v">Bạn được gán role (vai trò) ở management group, subscription, resource group hoặc tài nguyên. Không có cửa này thì không thấy tài nguyên nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 3 — Azure DevOps</span><span class="lz-v">Bạn được thêm vào organization (tổ chức) và project, kèm access level (mức truy cập) và nhóm quyền của project.</span></div>
</div>
<table>
<thead><tr><th>Triệu chứng</th><th>Thường thiếu ở</th><th>Câu nên hỏi</th></tr></thead>
<tbody>
<tr><td>Đăng nhập được nhưng không có subscription nào</td><td>Cửa 2, hoặc đang đứng sai tenant</td><td>"Em cần vào tenant nào, và được gán role ở scope (phạm vi) nào ạ?"</td></tr>
<tr><td>Thấy tài nguyên nhưng bấm sửa thì bị từ chối</td><td>Cửa 2: chỉ có Reader (chỉ đọc)</td><td>"Task này cần sửa gì? Em có nên được quyền đó không?"</td></tr>
<tr><td>Vào được Boards nhưng không thấy mã trong Repos</td><td>Cửa 3: access level Stakeholder (mức miễn phí, hạn chế) thay vì Basic</td><td>"Access level của em trong organization là gì ạ?"</td></tr>
<tr><td>Quản lý được Key Vault nhưng không đọc được bí mật</td><td>Cửa 2: thiếu role cho dữ liệu</td><td>"Em có thật sự cần đọc giá trị bí mật không?"</td></tr>
</tbody>
</table>
<p><strong>Cửa 2 ở nhiều công ty còn một chốt ẩn: PIM.</strong> Microsoft Entra Privileged Identity Management (PIM, quản lý quyền đặc biệt) có thể cấp role cho bạn ở dạng <em>eligible</em> (đủ điều kiện nhận): bạn được phép lấy quyền đó, nhưng nó chưa có tác dụng gì cho tới khi bạn <strong>Activate</strong> (kích hoạt), thường chỉ trong một khoảng thời gian (dự án có thể đòi thêm MFA, lý do hoặc người duyệt). Giống chìa khoá gửi ở quầy lễ tân: tên bạn có trong danh sách, nhưng chưa ký nhận chìa thì cửa vẫn đóng. Vì vậy "anh thêm em rồi" có thể đúng mà bạn vẫn không thấy gì, hoặc thấy ít hơn mong đợi. Hãy hỏi dự án có dùng PIM không, và xem trên portal ở Privileged Identity Management &gt; My roles.</p>
<p>Nhắc lại cho người học AWS: Reader xem được mọi loại tài nguyên trong phạm vi của nó nhưng không đổi gì. Contributor tạo, sửa, xoá được mọi loại tài nguyên trong phạm vi của nó, nhưng không gán quyền cho người khác. Các lần gán <strong>cộng dồn</strong>. Ngoài ra còn deny assignment (lệnh cấm) có thể chặn; chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>.</p>

<h3>30 phút đầu: chỉ đọc, không tạo, không sửa</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đúng tenant</span><span class="lz-d">Đăng nhập vào đúng tenant của khách.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đúng subscription</span><span class="lz-d">Xem subscription nào đang được chọn.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Quyền của mình</span><span class="lz-d">Liệt kê role, kể cả quyền đi qua group (nhóm).</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đồ đang có</span><span class="lz-d">Liệt kê resource group và tài nguyên, đọc tag.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Ghi sổ</span><span class="lz-d">Viết một trang: tôi ở đâu, được làm gì, hỏi ai.</span></div>
</div>
<p><code>&lt;client-tenant-id&gt;</code> lấy ở đâu? Portal &gt; biểu tượng Settings &gt; "Directories + subscriptions": chép Directory ID ở hàng của khách (bấm Switch tại đó để portal cũng chuyển sang), hoặc hỏi người mời bạn.</p>
<pre><code class="language-bash">az login --tenant &lt;client-tenant-id&gt;
az account list --output table
az account set --subscription "&lt;subscription-name&gt;"
az account show --output table
az ad signed-in-user show --query id --output tsv
az role assignment list --assignee-object-id &lt;your-object-id&gt; --all --include-groups --output table
az group list --output table
az resource list --resource-group &lt;resource-group&gt; --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> trình duyệt mở để đăng nhập; danh sách subscription bạn có quyền; sau <code>account set</code> thì <code>account show</code> in đúng tên subscription vừa chọn; một chuỗi id của chính bạn; một bảng role kèm scope; rồi các resource group và tài nguyên mà quyền của bạn cho xem. Nếu tenant đó chưa cho bạn subscription nào, <code>az login</code> có tuỳ chọn <code>--allow-no-subscriptions</code>. <strong>Đạt khi:</strong> bạn viết được một câu "tôi có role X ở scope Y" mà không đoán.</p></div>
<p>Các lệnh trên không tạo, sửa hay xoá tài nguyên Azure nào (<code>account set</code> chỉ đổi lựa chọn trên máy bạn). Dù vậy, ở máy và dữ liệu của khách, hãy hỏi trước quy định: được cài công cụ gì, được đăng nhập từ máy nào. Và đừng bao giờ dán token (vé đăng nhập), tệp cấu hình hay ảnh chụp dữ liệu khách vào chỗ ngoài dự án.</p>

<h3>Chạy thử từng bước 1 — vì sao lệnh liệt kê quyền trả về rỗng</h3>
<p>Azure CLI (công cụ dòng lệnh <code>az</code>) có trợ giúp xem được không cần đăng nhập. Đoạn này chạy thật trên máy soạn, với thư mục cấu hình <code>az</code> rỗng:</p>
<pre><code class="language-bash">az role assignment list --help
az vm stop --help
az vm deallocate --help</code></pre>
<div class="out">$ az version   (field: azure-cli)
2.93.0

$ az vm stop --help
Command
    az vm stop : Power off (stop) a running VM.
        The VM will continue to be billed. To avoid this, you can deallocate the VM through "az vm
        deallocate".

$ az vm deallocate --help
Command
    az vm deallocate : Deallocate a VM so that computing resources are no longer allocated (charges
    no longer apply). The status will change from 'Stopped' to 'Stopped (Deallocated)'.
        For an end-to-end tutorial, see https://learn.microsoft.com/azure/virtual-
        machines/linux/capture-image.

$ az role assignment list --help
Command
    az role assignment list : List role assignments.
        By default, only assignments scoped to subscription will be displayed. To view assignments
        scoped by resource or group, use &#96;--all&#96;.
    --include-groups            : Include extra assignments to the groups of which the user is a
                                  member (transitively).
    --include-inherited         : Include assignments applied on parent scopes.</div>
<p>Hãy đọc kỹ phần <code>az role assignment list</code>: mặc định chỉ hiện gán quyền ở mức subscription. Quyền bạn nhận qua group chỉ hiện khi có <code>--include-groups</code>. Phần về hai lệnh máy ảo dùng ở mục hoá đơn bên dưới.</p>
<p>Để <em>thấy</em> điều đó, đây là mô phỏng: intern nhận Reader và Contributor qua group <code>grp-labflow-devs</code>, và được gán trực tiếp một role trên một két Key Vault.</p>
<pre><code class="language-json">{
  "me": "intern",
  "myGroups": ["grp-labflow-devs"],
  "subscription": "/subscriptions/sub-client",
  "assignments": [
    { "principal": "grp-labflow-devs", "role": "Reader",
      "scope": "/subscriptions/sub-client" },
    { "principal": "grp-labflow-devs", "role": "Contributor",
      "scope": "/subscriptions/sub-client/resourceGroups/rg-labflow-dev" },
    { "principal": "intern", "role": "Key Vault Secrets User",
      "scope": "/subscriptions/sub-client/resourceGroups/rg-labflow-dev/providers/Microsoft.KeyVault/vaults/kv-labflow-dev" }
  ]
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const db = JSON.parse(readFileSync(new URL('./my-access.json', import.meta.url), 'utf8'));

function list({ all = false, scope, includeGroups = false, includeInherited = false }) {
  const who = includeGroups ? [db.me, ...db.myGroups] : [db.me];
  const target = all ? null : (scope ?? db.subscription);
  return db.assignments.filter((a) =&gt; {
    if (!who.includes(a.principal)) return false;
    if (target === null) return true;                       // --all
    if (a.scope === target) return true;                    // exactly this scope
    return includeInherited &amp;&amp; target.startsWith(a.scope + '/'); // a parent scope
  });
}

function show(flags, options) {
  console.log(&#96;$ az role assignment list --assignee intern &#36;{flags}&#96;.trimEnd());
  const rows = list(options);
  if (rows.length === 0) console.log('  []');
  for (const a of rows) {
    console.log(&#96;  &#36;{a.role.padEnd(23)} &#36;{a.principal.padEnd(17)} &#36;{a.scope.split('/').at(-1)}&#96;);
  }
}

console.log('MÔ PHỎNG (không phải az thật) — quy tắc theo az role assignment list --help và learn.microsoft.com/cli/azure/role/assignment');
show('', {});
show('--all', { all: true });
show('--all --include-groups', { all: true, includeGroups: true });
const rg = &#96;&#36;{db.subscription}/resourceGroups/rg-labflow-dev&#96;;
show('--resource-group rg-labflow-dev --include-groups', { scope: rg, includeGroups: true });
show('--resource-group rg-labflow-dev --include-groups --include-inherited',
  { scope: rg, includeGroups: true, includeInherited: true });</code></pre>
<p>Lưu hai tệp vào cùng thư mục, chạy <code>node 02-quyen.mjs</code> (Node 22 trở lên, không cần tài khoản):</p>
<div class="out">MÔ PHỎNG (không phải az thật) — quy tắc theo az role assignment list --help và learn.microsoft.com/cli/azure/role/assignment
$ az role assignment list --assignee intern
  []
$ az role assignment list --assignee intern --all
  Key Vault Secrets User  intern            kv-labflow-dev
$ az role assignment list --assignee intern --all --include-groups
  Reader                  grp-labflow-devs  sub-client
  Contributor             grp-labflow-devs  rg-labflow-dev
  Key Vault Secrets User  intern            kv-labflow-dev
$ az role assignment list --assignee intern --resource-group rg-labflow-dev --include-groups
  Contributor             grp-labflow-devs  rg-labflow-dev
$ az role assignment list --assignee intern --resource-group rg-labflow-dev --include-groups --include-inherited
  Reader                  grp-labflow-devs  sub-client
  Contributor             grp-labflow-devs  rg-labflow-dev</div>
<p>Mô phỏng giữ bốn quy tắc lọc: không có <code>--all</code> thì chỉ trả gán quyền đúng tại một phạm vi (mặc định là subscription); <code>--all</code> lấy cả các tầng trong subscription; <code>--include-groups</code> cộng quyền qua nhóm; <code>--include-inherited</code> cộng gán quyền ở phạm vi cha. Nó bỏ qua management group, nhóm lồng nhóm, deny assignment, và dùng đường dẫn rút gọn. Tên in ở cột cuối là đoạn cuối của scope.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy <code>[]</code> rồi kết luận "em chưa được cấp quyền".</strong> Ở mô phỏng, intern có ba quyền mà lệnh đầu tiên vẫn trả rỗng. Dùng <code>--all --include-groups</code> trước khi đi xin quyền. Vẫn rỗng hoặc thiếu? Hỏi dự án có dùng PIM không: <code>az role assignment list</code> không liệt kê role eligible mà bạn chưa kích hoạt. Vào portal &gt; Privileged Identity Management &gt; My roles &gt; Azure resources, bấm <strong>Activate</strong>, rồi kiểm lại (chưa đổi thì đăng nhập lại). Xin thừa quyền (nhất là Owner cả subscription) làm khách mất tin tưởng nhanh hơn là hỏi chậm một giờ.</p></div>

<h3>Khi bị từ chối: đọc lỗi rồi xin đúng một thứ</h3>
<p>Thiếu quyền thường hiện mã <code>AuthorizationFailed</code> (xác thực quyền thất bại). Khuôn câu theo trang gỡ lỗi của Azure RBAC (đây là mẫu trong tài liệu, không phải output của bài):</p>
<pre><code class="language-text">The client '&lt;client&gt;' with object id '&lt;objectId&gt;' does not have authorization
to perform action '&lt;action&gt;' over scope '&lt;scope&gt;' or the scope is invalid.</code></pre>
<p>Câu lỗi cho bạn đủ ba mảnh: <strong>ai</strong> (object id), <strong>việc gì</strong> (action, ví dụ ghi một web app), <strong>ở đâu</strong> (scope). Chép nguyên ba mảnh đó vào yêu cầu. Mẫu tin nhắn tiếng Anh gửi khách:</p>
<pre><code class="language-text">Hi, I am blocked on work item &lt;id&gt;.
Error: AuthorizationFailed
Action: &lt;action from the error&gt;
Scope:  &lt;resource group or resource from the error&gt;
Could you grant the smallest role that covers this action, at this scope only?
If I should not have it, who can run this step for me?</code></pre>
<p>Nghĩa: "Em đang kẹt ở phiếu việc …, lỗi thiếu quyền, đây là hành động và phạm vi; nhờ cấp role nhỏ nhất đủ làm, chỉ ở phạm vi này; nếu em không nên có quyền đó thì ai chạy bước này giúp em?". Vừa gán xong mà vẫn bị từ chối thì đăng nhập lại và chờ một lúc trước khi báo lỗi.</p>

<h3>Hoá đơn bất ngờ: "em tắt rồi" chưa chắc là hết tính tiền</h3>
<p>Liên tưởng: thuê phòng khách sạn. Tắt đèn rồi đi ra ngoài thì vẫn trả tiền phòng; chỉ <em>trả phòng</em> mới hết. Với máy ảo (VM) Azure có hai trạng thái nghe giống nhau:</p>
<table>
<thead><tr><th>Bạn làm</th><th>Trạng thái</th><th>Tiền máy (compute)</th></tr></thead>
<tbody>
<tr><td>Tắt từ trong hệ điều hành, hoặc <code>az vm stop</code></td><td>Stopped (đã tắt nhưng vẫn giữ phần cứng)</td><td>Vẫn tính</td></tr>
<tr><td><code>az vm deallocate</code></td><td>Deallocated (đã giải phóng phần cứng)</td><td>Không tính; đĩa và một số thứ mạng vẫn tính</td></tr>
</tbody>
</table>
<p><strong>Bạn đến từ AWS? Chữ "Stopped" sẽ đánh lừa bạn.</strong> EC2 ở trạng thái stopped không bị tính tiền instance (ổ EBS thì vẫn tính). Máy ảo Azure chỉ ghi "Stopped" thì <em>vẫn</em> bị tính tiền máy.</p>
<table>
<thead><tr><th>AWS EC2</th><th>Trạng thái VM Azure tương ứng</th><th>Tiền máy (compute)</th><th>Đĩa</th></tr></thead>
<tbody>
<tr><td>Stop → "stopped"</td><td>Gần với "Stopped (deallocated)"</td><td>Hai bên đều không tính</td><td>Vẫn tính (EBS / managed disk)</td></tr>
<tr><td>Đừng đánh đồng với →</td><td>"Stopped" (chưa deallocate)</td><td>Azure <strong>vẫn tính</strong></td><td>Vẫn tính</td></tr>
</tbody>
</table>
<p>App Service (dịch vụ chạy web không phải quản máy chủ) có bẫy cùng kiểu. Tiền gắn với <strong>App Service plan</strong> (gói máy mà các web app chạy trên đó), theo bậc và số máy. Trang chi phí ghi plan vẫn tính tiền kể cả khi không còn app nào; muốn dừng thì xoá plan hoặc hạ về bậc Free. Vì vậy đừng coi <code>az webapp stop</code> là cách hết tốn tiền.</p>
<p>Giờ kiểm kê một bộ đồ giả định, như thể bạn vừa liệt kê resource group của mình chiều thứ Sáu:</p>
<pre><code class="language-json">[
  { "name": "vm-load-test", "type": "vm", "powerState": "VM stopped",
    "tags": {} },
  { "name": "vm-old-demo", "type": "vm", "powerState": "VM deallocated",
    "tags": { "owner": "intern", "environment": "lab" } },
  { "name": "disk-vm-old-demo", "type": "disk",
    "tags": { "owner": "intern", "environment": "lab" } },
  { "name": "plan-labflow-lab", "type": "appServicePlan", "tier": "Standard", "runningApps": 0,
    "tags": { "owner": "intern" } },
  { "name": "plan-hello", "type": "appServicePlan", "tier": "Free", "runningApps": 1,
    "tags": { "owner": "intern", "environment": "lab" } }
]</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const items = JSON.parse(readFileSync(new URL('./inventory.json', import.meta.url), 'utf8'));
const REQUIRED_TAGS = ['owner', 'environment'];

function verdict(r) {
  if (r.type === 'vm' &amp;&amp; r.powerState === 'VM deallocated') return [false, 'compute đã trả; đĩa và mạng tính riêng'];
  if (r.type === 'vm') return [true, &#96;&#36;{r.powerState}: máy vẫn giữ phần cứng&#96;];
  if (r.type === 'disk') return [true, 'đĩa còn tồn tại là còn tính'];
  if (r.tier === 'Free') return [false, 'plan bậc Free'];
  return [true, &#96;plan &#36;{r.tier}, &#36;{r.runningApps} app đang chạy: vẫn tính theo plan&#96;];
}

console.log('MÔ PHỎNG (không phải Azure Cost Management) — quy tắc theo trang states-billing và overview-manage-costs');
for (const r of items) {
  const [billing, why] = verdict(r);
  const missing = REQUIRED_TAGS.filter((t) =&gt; !(t in r.tags));
  console.log(&#96;&#36;{billing ? 'TỐN TIỀN' : 'KHÔNG   '}  &#36;{r.name.padEnd(17)} &#36;{why}&#96;);
  if (missing.length) console.log(&#96;          ^ thiếu tag: &#36;{missing.join(', ')}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Cost Management) — quy tắc theo trang states-billing và overview-manage-costs
TỐN TIỀN  vm-load-test      VM stopped: máy vẫn giữ phần cứng
          ^ thiếu tag: owner, environment
KHÔNG     vm-old-demo       compute đã trả; đĩa và mạng tính riêng
TỐN TIỀN  disk-vm-old-demo  đĩa còn tồn tại là còn tính
TỐN TIỀN  plan-labflow-lab  plan Standard, 0 app đang chạy: vẫn tính theo plan
          ^ thiếu tag: environment
KHÔNG     plan-hello        plan bậc Free</div>
<p>Mô phỏng chỉ giữ bốn quy tắc đã nói và kiểm hai tag (<code>owner</code> = chủ, <code>environment</code> = môi trường). Nó không tính ra số tiền nào, không biết các loại tài nguyên khác (CSDL, cân bằng tải, log…). Hãy chú ý <code>vm-load-test</code>: vừa tốn tiền, vừa không có tên chủ — đúng loại đồ nằm lại nhiều tuần vì không ai dám xoá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ <code>shutdown</code> trong máy ảo rồi yên tâm.</strong> Máy vẫn ở trạng thái Stopped và vẫn bị tính tiền máy. Dùng <code>az vm deallocate</code>, hoặc nút Stop trên portal rồi <em>xem lại trạng thái</em> phải là "Stopped (deallocated)". Đồ lab không cần nữa thì xoá cả resource group.</p></div>
<pre><code class="language-bash">az vm list --show-details --query "[].{name:name, group:resourceGroup, power:powerState}" --output table
az vm deallocate --resource-group &lt;resource-group&gt; --name &lt;vm-name&gt;
az appservice plan list --query "[].{name:name, group:resourceGroup, tier:sku.tier}" --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> bảng máy ảo kèm cột trạng thái nguồn; sau <code>deallocate</code> thì máy đó đổi sang trạng thái deallocated; bảng plan kèm bậc. Subscription mới chưa có gì thì bảng rỗng. Chỉ chạy <code>deallocate</code> trên máy của chính bạn. <strong>Đạt khi:</strong> không còn máy nào của bạn ở trạng thái "VM stopped" hoặc "VM running" ngoài ý muốn.</p></div>

<h3>Cảnh báo ngân sách đến chậm, và không tắt gì cả</h3>
<p>Ngân sách (budget) của Azure Cost Management giống tin nhắn báo số dư: nó <strong>báo</strong>, không khoá thẻ. Trang hướng dẫn ghi rõ: vượt ngưỡng thì gửi thông báo, tài nguyên không bị ảnh hưởng và việc tiêu dùng không bị dừng. Nó còn có độ trễ: dữ liệu chi phí thường có sau 8–24 giờ (trang về dữ liệu chi phí ghi loại pay-as-you-go, tức dùng bao nhiêu trả bấy nhiêu, có thể tới 72 giờ), ngân sách được đánh giá mỗi 24 giờ, email thường gửi trong một giờ sau đó.</p>
<p>Ghép các độ trễ ấy với một giá <em>giả định</em> để thấy hậu quả. Trong output, EA (Enterprise Agreement), MCA (Microsoft Customer Agreement): hai loại hợp đồng mua Azure; MCA không chỉ dành cho doanh nghiệp, cá nhân cũng có thể dùng. Đừng tự đoán độ trễ của mình qua tên gọi: mở <strong>Cost Management + Billing</strong> để xem loại tài khoản (<em>Properties</em> &gt; Type, hoặc cột <em>Billing account type</em> trong <em>Billing scopes</em>). Không có quyền xem thì hỏi người quản lý thanh toán, và tính theo trường hợp chậm hơn.</p>
<pre><code class="language-javascript">// Assumed numbers, NOT Azure prices.
const budget = 100;        // budget, in an imaginary money unit
const threshold = 0.5;     // alert at 50 %
const perHour = 2;         // forgotten resources burn 2 units per hour
const start = Date.UTC(2026, 11, 11, 18); // Friday 18:00 (UTC, to keep the maths simple)

const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const at = (h) =&gt; {
  const d = new Date(start + h * 3600_000);
  return &#96;&#36;{days[d.getUTCDay()]} &#36;{String(d.getUTCHours()).padStart(2, '0')}:00&#96;;
};
const crossed = (budget * threshold) / perHour;

console.log('PHÉP ƯỚC LƯỢNG (giá giả định, không phải giá Azure) — độ trễ theo trang Cost Management');
console.log(&#96;quên tắt lúc &#36;{at(0)}; chi phí thật chạm ngưỡng 50 sau &#36;{crossed} giờ (&#36;{at(crossed)})&#96;);
for (const [label, dataDelay] of [['EA/MCA', 24], ['pay-as-you-go', 72]]) {
  // data delay + one evaluation cycle (24 h) + up to 1 h to send the mail
  const mail = crossed + dataDelay + 24 + 1;
  console.log(&#96;&#36;{label.padEnd(14)} email có thể tới &#36;{at(mail)} (giờ thứ &#36;{mail}), lúc đó đã tiêu &#36;{mail * perHour}/&#36;{budget}&#96;);
}</code></pre>
<div class="out">PHÉP ƯỚC LƯỢNG (giá giả định, không phải giá Azure) — độ trễ theo trang Cost Management
quên tắt lúc T6 18:00; chi phí thật chạm ngưỡng 50 sau 25 giờ (T7 19:00)
EA/MCA         email có thể tới T2 20:00 (giờ thứ 74), lúc đó đã tiêu 148/100
pay-as-you-go  email có thể tới T4 20:00 (giờ thứ 122), lúc đó đã tiêu 244/100</div>
<p>Đây là phép ước lượng kiểu xấu: cộng mọi độ trễ ở mức cao mà tài liệu nêu. Thực tế email có thể đến sớm hơn nhiều, và tài liệu không hứa đó là trần tuyệt đối. Bài học vẫn đứng: <strong>cảnh báo ở mức 50% có thể tới khi bạn đã vượt 100%</strong>. Bạn tự đổi <code>perHour</code> và <code>threshold</code> rồi tính lại.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tiêu tiền</span><span class="lz-t">Tài nguyên chạy</span><span class="lz-d">Tính ngay từ lúc tạo.</span></div>
  <div class="lz-step"><span class="lz-k">Trễ 1</span><span class="lz-t">Số liệu về Cost Management</span><span class="lz-d">Nhiều giờ, có loại hợp đồng tới vài ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Trễ 2</span><span class="lz-t">Ngân sách được đánh giá</span><span class="lz-d">Theo chu kỳ 24 giờ.</span></div>
  <div class="lz-step"><span class="lz-k">Báo</span><span class="lz-t">Email</span><span class="lz-d">Tài nguyên vẫn chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Hành động</span><span class="lz-t">Con người hoặc tự động hoá</span><span class="lz-d">Có người đọc thư, kiểm kê, deallocate hoặc xoá.</span></div>
</div>
<p>Tài khoản Azure miễn phí có thêm spending limit (giới hạn chi tiêu) bật sẵn: hết tín dụng thì dịch vụ bị vô hiệu hoá phần còn lại của kỳ. Nhưng trang đó cũng ghi giới hạn này <strong>không có</strong> cho gói pay-as-you-go hay hợp đồng cam kết, và không chặn mọi khoản phí. Đừng mang cảm giác an toàn của tài khoản học sang subscription của khách. Ngân sách còn có kiểu cảnh báo theo chi phí <em>dự báo</em>, nên đặt cả hai. Chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>.</p>

<h3>Chạy thử từng bước 2 — chốt đúng đích trước khi gõ lệnh nguy hiểm</h3>
<p>Người đi làm thường có nhiều subscription trên cùng một máy. Lệnh <code>az</code> chạy vào subscription <em>đang được chọn</em>, dù bạn đang nghĩ tới cái khác. Script nhỏ này từ chối chạy nếu tên không khớp:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

expected="&#36;{1:?usage: check-target.sh &lt;subscription-name&gt; &lt;command...&gt;}"
shift
current="$(az account show --query name --output tsv)"

if [[ "$current" != "$expected" ]]; then
  echo "STOP: active subscription is '$current', expected '$expected'" &gt;&amp;2
  exit 1
fi
echo "OK: subscription '$current'"
"$@"</code></pre>
<p>Máy soạn kiểm script bằng shellcheck (công cụ soát lỗi bash) rồi chạy thử với một lệnh <code>az</code> <em>giả</em>: tệp hai dòng chỉ in ra giá trị biến <code>FAKE_SUB</code>.</p>
<pre><code class="language-bash">#!/bin/sh
echo "$FAKE_SUB"</code></pre>
<div class="out">$ shellcheck check-target.sh   -&gt; exit 0
MÔ PHỎNG (az giả, không phải Azure CLI thật) — script bash thì chạy thật
--- subscription đang chọn: client-production
STOP: active subscription is 'client-production', expected 'my-learning'
exit 1
--- subscription đang chọn: my-learning
OK: subscription 'my-learning'
run: az group delete --name rg-labflow-lab
exit 0</div>
<p>Trên máy bạn (cần <code>az login</code> trước): <code>chmod +x check-target.sh</code>, rồi <code>./check-target.sh "&lt;tên subscription học&gt;" az group list --output table</code>. Với lệnh xoá, vẫn để Azure CLI hỏi xác nhận: đừng thêm <code>--yes</code> khi gõ tay.</p>
<div class="note-ct"><p><strong>Chuyện thật của cuongthai.com.</strong> Ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit ngay lúc bắt đầu. Ngày 10/10/2026, chạy test ở máy cá nhân bằng khoá R2 thật làm rác test nằm trên bucket production (phải dọn tay 98 tệp) và gửi email báo cáo thật ra ngoài; cách sửa là "hộp cát" khi không phải production. Cả hai là cùng một bài học bạn mang sang Azure: trước khi làm, hỏi "<strong>mình đang trỏ vào đâu, đang cầm quyền của môi trường nào?</strong>"</p></div>

<h3>Lab nhỏ trên tài khoản của bạn: tạo, nhìn, xoá (làm sau bài 0.1)</h3>
<p>Làm <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1 — dựng lab</a> trước: ở đó bạn có tài khoản, ngân sách và cảnh báo. Lab này chỉ tạo một resource group rỗng, không tạo máy hay cơ sở dữ liệu nào.</p>
<pre><code class="language-bash">az group create --name rg-labflow-lab --location southeastasia --tags owner=&lt;your-name&gt; environment=lab budget=learning
az group show --name rg-labflow-lab --query "{name:name, tags:tags}"
az resource list --resource-group rg-labflow-lab --output table
az group delete --name rg-labflow-lab
az group exists --name rg-labflow-lab</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> nhóm được tạo kèm ba tag; danh sách tài nguyên rỗng; <code>group delete</code> hỏi xác nhận rồi mới xoá. <strong>Đạt khi:</strong> <code>az group exists</code> trả <code>false</code>. Lệnh <code>az group delete</code> cũng là lệnh DỌN của mọi lab sau — nó xoá mọi thứ trong nhóm, nên đọc kỹ tên trước khi đồng ý.</p></div>

<h3>Lộ trình khoá học</h3>
<p>Thứ tự đi từ "dịch lại điều đã biết" tới "làm như đội thật". Đừng nhảy thẳng vào pipeline: pipeline deploy lên đâu, bằng danh tính nào, là kiến thức của các chương trước.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu (Ch 0–1)</div><div class="lz-nsub">Lab, bản đồ AWS ↔ Azure, ARM (lớp nhận mọi lệnh quản lý), chi phí, quản trị.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Danh tính và mạng (Ch 2–3)</div><div class="lz-nsub">Entra ID, RBAC, managed identity (danh tính cho máy), VNet (mạng ảo).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tính toán (Ch 4–5)</div><div class="lz-nsub">VM, App Service, serverless (chạy mã không phải quản máy chủ), kho ảnh container (ACR), Kubernetes của Azure (AKS).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu và quan sát (Ch 6–7)</div><div class="lz-nsub">Blob (kho tệp), PostgreSQL, Key Vault (két bí mật), Monitor, sao lưu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Azure DevOps (Ch 8–9)</div><div class="lz-nsub">Boards (bảng việc), Repos (kho mã), Pipelines (đường ống CI/CD).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">IaC (Ch 10)</div><div class="lz-nsub">Infrastructure as Code (hạ tầng viết thành mã): Bicep, Terraform.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Chứng minh (Ch 11–12)</div><div class="lz-nsub">Phỏng vấn, hồ sơ, dự án cuối khoá.</div></div></div>
</div>
<p>Sắp đi OJT mà ít thời gian? Gợi ý đường ngắn: Mục 0 → <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a> → <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a> → <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a> → <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2</a>, rồi quay lại học đủ. Một số bài trong khoá còn đang soạn.</p>

<h3>Cách học khoá này: nhịp một tuần</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Buổi 1</span><span class="lz-t">Đối chiếu</span><span class="lz-d">Trước khi đọc, viết ra AWS làm việc này bằng gì. Đọc, rồi sửa lại chỗ đoán sai.</span></div>
  <div class="lz-step"><span class="lz-k">Buổi 2</span><span class="lz-t">Chạy trên máy</span><span class="lz-d">Chạy mô phỏng, đoán output trước, đổi một dòng, chạy lại.</span></div>
  <div class="lz-step"><span class="lz-k">Buổi 3</span><span class="lz-t">Làm trên Azure</span><span class="lz-d">Một resource group cho mỗi lab, có tag; xong thì xoá.</span></div>
  <div class="lz-step"><span class="lz-k">Buổi 4</span><span class="lz-t">Kể lại</span><span class="lz-d">Viết 5 dòng như bàn giao cho đồng đội, trả lời câu phỏng vấn thành tiếng.</span></div>
</div>
<p>Một chương một tuần là nhịp gợi ý, không phải số đo. Chương nặng (9) có thể cần hai tuần. Ba loại nội dung trong khoá, đừng lẫn:</p>
<table>
<thead><tr><th>Loại</th><th>Nhận ra bằng</th><th>Bạn nên làm</th></tr></thead>
<tbody>
<tr><td>Chạy thật ở máy soạn</td><td>Khối output nền riêng ngay sau mã</td><td>Chạy lại và so</td></tr>
<tr><td>Mô phỏng</td><td>Dòng đầu output ghi "MÔ PHỎNG" hoặc "PHÉP ƯỚC LƯỢNG"</td><td>Học quy tắc; đừng coi là hành vi đầy đủ của Azure</td></tr>
<tr><td>Lệnh cho bạn gõ</td><td>Hộp "Chưa chạy trong bài" ngay sau</td><td>Tự chạy trên tài khoản của mình, kiểm theo "Đạt khi"</td></tr>
</tbody>
</table>
<p>Cuối mỗi tuần, kiểm ba câu: tôi còn resource group nào không dùng? tôi giải thích được chương này cho một bạn chỉ biết AWS không? mốc dự án đã commit chưa?</p>

<h3>Dự án xuyên suốt: LabFlow trên Azure</h3>
<p>LabFlow là hệ thống đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến. Bảng mốc 0–12 đã có ở bài 1/2; ở đây là cách bạn <em>bắt đầu</em> nó. Mỗi chặng thêm một lớp vào cùng một hệ thống:</p>
<table>
<thead><tr><th>Chặng</th><th>LabFlow có thêm gì</th><th>Bằng chứng nộp được</th></tr></thead>
<tbody>
<tr><td>Đối chiếu</td><td>Bản đồ hạ tầng AWS/VPS ↔ Azure</td><td>Một bảng trong repo</td></tr>
<tr><td>Danh tính, mạng</td><td>Ai được làm gì; đường mạng</td><td>Danh sách role assignment và lý do</td></tr>
<tr><td>Tính toán, dữ liệu</td><td>App chạy, có CSDL, tệp, bí mật</td><td>Địa chỉ chạy thử và lệnh dọn</td></tr>
<tr><td>Azure DevOps</td><td>Việc → PR → pipeline → môi trường</td><td>Một thay đổi truy vết được từ đầu tới cuối</td></tr>
<tr><td>IaC, tổng kết</td><td>Dựng lại bằng mã</td><td>Xoá sạch rồi dựng lại được</td></tr>
</tbody>
</table>
<p>Việc đầu tiên: viết <strong>thẻ dự án</strong>, một tệp YAML (định dạng cấu hình thụt dòng) nói rõ làm gì, dữ liệu nào là bí mật, đồ nằm ở đâu, ai trả tiền.</p>
<pre><code class="language-yaml">project: labflow
users: [student, lab-admin]
features:
  - book a lab room
  - borrow a device
  - collect sensor data
data: [bookings, devices, readings]
secrets: [database-connection-string]
deployer: pipeline
azure:
  resourceGroup: rg-labflow-lab
  tags:
    owner: cuong
    environment: lab</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const card = yaml.load(readFileSync(new URL('./du-an.yml', import.meta.url), 'utf8'));

function check(c) {
  const errors = [];
  if (!c.users?.length) errors.push('users: chưa nói ai dùng');
  if ((c.features?.length ?? 0) &lt; 3) errors.push('features: cần ít nhất 3 chức năng');
  if (!c.secrets?.length) errors.push('secrets: chưa liệt kê bí mật');
  if (!c.azure?.resourceGroup?.startsWith('rg-')) errors.push('azure.resourceGroup: đặt tên dạng rg-…');
  for (const t of ['owner', 'environment', 'budget']) {
    if (!c.azure?.tags?.[t]) errors.push(&#96;azure.tags.&#36;{t}: thiếu&#96;);
  }
  return errors;
}

console.log('khoá cấp cao:', Object.keys(card).join(', '));
const first = check(card);
console.log(first.length ? first.join('&#92;n') : 'ĐẠT');
console.log('--- thêm tags.budget rồi kiểm lại');
card.azure.tags.budget = 'learning';
const second = check(card);
console.log(second.length ? second.join('&#92;n') : 'ĐẠT');</code></pre>
<p>Cài thư viện đọc YAML rồi chạy: <code>npm install js-yaml@4</code>, <code>node 05-the-du-an.mjs</code>. Output chạy thật trên máy soạn:</p>
<div class="out">khoá cấp cao: project, users, features, data, secrets, deployer, azure
azure.tags.budget: thiếu
--- thêm tags.budget rồi kiểm lại
ĐẠT</div>
<div class="callout warn"><p>Nhớ giữ <code>@4</code>. Bỏ nó thì npm cài bản 5, bản này không còn default export (giá trị xuất mặc định), nên <code>import yaml from 'js-yaml'</code> lỗi ngay: <code>SyntaxError: The requested module 'js-yaml' does not provide an export named 'default'</code>.</p></div>
<p>Bộ kiểm này là quy ước riêng của bài, không phải công cụ của Azure. Nó cố tình bắt thiếu tag <code>budget</code> để bạn thấy một luật kiểm được bằng máy; ở Azure thật, việc ép tag là của Azure Policy (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>).</p>
<p>Chọn đề tài: LabFlow (mẫu) · thư viện mượn trả sách · cửa hàng nhỏ có ảnh sản phẩm · hệ thống nộp và chấm bài · đồ án SWP391 của nhóm · <strong>đề tự chọn</strong> (điền được thẻ dự án là đạt). <strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</strong></p>

<h3>Với cuongthai.com thì sao — khi nào chưa cần mấy thứ này</h3>
<p>cuongthai.com hiện là một VPS chạy Docker Compose, một người vận hành, deploy bằng <code>deploy-nha.sh</code>, bí mật trong tệp <code>.env</code> trên máy chủ. Một người biết hết mọi thứ thì không cần guest user hay ba lớp quyền, và tiền một VPS là khoản cố định dễ đoán. Khi thêm người thứ hai, câu hỏi đổi: cho họ vào bằng cách nào, được đọc <code>.env</code> không, họ nghỉ thì thu hồi thế nào? Đó là lúc danh tính riêng cho từng người và quyền theo phạm vi đáng giá. Còn chuyển cả web sang Azure chỉ để học thì không cần: học trên một resource group lab rồi xoá.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Có phiếu onboarding (làm quen).</strong> Ghi tenant, subscription, resource group, organization/project Azure DevOps, người cấp quyền, người nhận báo chi phí.</li>
<li><strong>Quyền gán cho group.</strong> Bạn vào nhóm là có quyền, rời nhóm là hết.</li>
<li><strong>Intern thường nhận quyền hẹp</strong>, ví dụ Reader rộng hơn và Contributor ở một resource group dev. Cụ thể do dự án và khách quyết định.</li>
<li><strong>Đồ tạo ra phải có tag</strong> chủ sở hữu, môi trường, mã chi phí; nhiều nơi dùng Azure Policy để chặn nếu thiếu.</li>
<li><strong>Ngân sách và cảnh báo theo subscription</strong>, kèm người chịu trách nhiệm đọc; rà đồ không dùng theo lịch.</li>
<li><strong>Việc đi qua phiếu và PR</strong> (pull request — yêu cầu gộp mã) để khách truy vết được.</li>
<li><strong>Kết thúc dự án thì rút quyền</strong>: khách gỡ role và tài khoản guest. Guest cũng có thể tự rời tổ chức trong trang My Account nếu quản trị viên cho phép.</li>
</ul>
<p>Làm quen với mã nguồn của dự án là việc song song; xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Agile 8.1 — làm quen codebase lớn</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Em được thêm vào tenant của khách. Việc đầu tiên em làm là gì?</strong></p>
<ul>
<li>Trả lời mẫu: "Kiểm đúng tenant và subscription, xem mình có role gì ở scope nào, đọc tài liệu và tag, chưa tạo hay sửa gì; có gì chưa rõ thì hỏi người phụ trách."</li>
<li>Đào sâu: "Vì sao chỉ đọc trước?" — vì chưa biết thứ nào đang phục vụ người dùng thật.</li>
<li>Lỗi hay gặp: "Em xin Owner để làm cho nhanh."</li>
</ul>
<p><strong>2. (Intern → 1 năm) Máy ảo đã tắt sao vẫn tính tiền?</strong></p>
<ul>
<li>Trả lời mẫu: "Tắt trong hệ điều hành hay <code>az vm stop</code> chỉ làm máy Stopped, phần cứng vẫn được giữ. Cần deallocate. Sau đó đĩa vẫn tính."</li>
<li>Đào sâu: "Vì sao đĩa vẫn tính?" — dữ liệu vẫn được lưu giữ cho bạn.</li>
<li>Lỗi hay gặp: nói deallocate là miễn phí hoàn toàn.</li>
</ul>
<p><strong>3. (1–2 năm) Đã đặt budget thì có lo vượt tiền nữa không?</strong></p>
<ul>
<li>Trả lời mẫu: "Có. Budget chỉ báo, không dừng tài nguyên, và số liệu có độ trễ. Em đặt ngưỡng thực tế lẫn dự báo, có người nhận, rà tài nguyên định kỳ, và chặn từ đầu bằng quyền và policy."</li>
<li>Đào sâu: "Muốn tự động xử lý?" — budget gọi được action group (nhóm hành động) để kích hoạt tự động hoá; phải thử trước, vì tắt nhầm production cũng là sự cố.</li>
<li>Lỗi hay gặp: coi budget là hạn mức cứng.</li>
</ul>
<p><strong>4. (3+ năm) Thiết kế cách đưa một người mới vào và ra khỏi dự án.</strong></p>
<ul>
<li>Trả lời mẫu: "Danh tính riêng từng người, mời guest hoặc theo quy định khách; bật MFA; quyền gán cho group ở scope hẹp; quyền cao cấp theo thời hạn; khi rời thì gỡ khỏi group, xoá guest, rà Azure DevOps và các bí mật người đó từng thấy."</li>
<li>Đào sâu: "Gỡ guest rồi đã đủ chưa?" — chưa: bí mật hoặc khoá dùng chung họ đã đọc vẫn còn giá trị, phải xoay (đổi mới).</li>
<li>Lỗi hay gặp: chỉ nói tới Azure, quên Azure DevOps.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>my-access.json</code> và <code>02-quyen.mjs</code>, chạy <code>node 02-quyen.mjs</code>. Đoán trước: bỏ <code>grp-labflow-devs</code> khỏi <code>myGroups</code> thì lệnh nào đổi? Sửa, chạy, đối chiếu, rồi trả lại.</li>
<li>Lưu <code>inventory.json</code> và <code>03-kiem-ke.mjs</code>. Đổi <code>powerState</code> của <code>vm-load-test</code> thành <code>VM deallocated</code>, chạy lại.</li>
<li>Trong <code>04-canh-bao-tre.mjs</code>, đổi <code>perHour</code> từ 2 thành 1. Tính tay giờ chạm ngưỡng trước, rồi chạy.</li>
<li>Viết <code>du-an.yml</code> cho đề tài của bạn, thêm tag <code>budget</code>, chạy <code>node 05-the-du-an.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 cả ba lệnh có <code>--include-groups</code> không còn dòng nào của group; bước 2 dòng <code>vm-load-test</code> chuyển thành KHÔNG; bước 3 output ghi "sau 50 giờ"; bước 4 dòng ngay dưới "khoá cấp cao" là <code>ĐẠT</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Guest user (người dùng khách)</span><span class="v">Người ngoài được mời vào danh bạ của một tenant bằng tài khoản sẵn có.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Tầng mà một role được gán: management group, subscription, resource group, tài nguyên.</span></div>
<div class="kv"><span class="k">Access level (mức truy cập)</span><span class="v">Mức tính năng bạn dùng được trong Azure DevOps, ví dụ Stakeholder hay Basic.</span></div>
<div class="kv"><span class="k">Deallocate (giải phóng)</span><span class="v">Trả phần cứng của máy ảo, ngừng tính tiền máy.</span></div>
<div class="kv"><span class="k">App Service plan (gói máy chạy web)</span><span class="v">Thứ bị tính tiền phía sau các web app.</span></div>
<div class="kv"><span class="k">Budget (ngân sách)</span><span class="v">Ngưỡng chi phí để gửi cảnh báo, không phải cầu dao.</span></div>
<div class="kv"><span class="k">Tag (nhãn)</span><span class="v">Cặp khoá=giá trị gắn lên tài nguyên để biết chủ, môi trường, chi phí.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>"Được thêm vào" có thể là ba cửa khác nhau: danh bạ Entra ID, Azure RBAC, Azure DevOps.</li>
<li>Ba mươi phút đầu chỉ đọc: tenant, subscription, quyền (kể cả qua group), tài nguyên và tag.</li>
<li>Bị từ chối thì xin theo đúng hành động và phạm vi trong câu lỗi, không xin Owner.</li>
<li>VM Stopped vẫn tính tiền máy; deallocate mới ngừng, đĩa vẫn tính; App Service tính theo plan.</li>
<li>Ngân sách cảnh báo có độ trễ và không dừng gì, nên mỗi lab có resource group riêng và lệnh dọn.</li>
<li>Học theo nhịp đối chiếu → chạy → làm trên Azure → kể lại, và bắt đầu LabFlow bằng thẻ dự án.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-portal/set-preferences" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Azure portal — cài đặt và danh bạ</span><span class="lc-sub">Cách đổi danh bạ (tenant) mà portal đang hiện.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-resource-roles-activate-your-roles" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">PIM — kích hoạt role trên tài nguyên Azure</span><span class="lc-sub">Xem role eligible ở đâu và kích hoạt thế nào.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-stop-start-works.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏹️</span>
  <span class="lc-body"><span class="lc-title">Amazon EC2 — stop và start hoạt động ra sao</span><span class="lc-sub">AWS ngừng tính gì và còn tính gì, để so với deallocate của Azure.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/external-id/redemption-experience" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Entra External ID — nhận lời mời guest</span><span class="lc-sub">Các bước người được mời đi qua và màn hình đồng ý.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/users-default-permissions" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">Quyền mặc định của người dùng và guest</span><span class="lc-sub">Bảng so sánh guest đọc được gì trong danh bạ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/role/assignment" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">az role assignment</span><span class="lc-sub">Ý nghĩa của --all, --include-groups, --include-inherited.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/troubleshooting" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Gỡ lỗi Azure RBAC</span><span class="lc-sub">Các lỗi quyền thường gặp, gồm AuthorizationFailed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/security/access-levels" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Access level trong Azure DevOps</span><span class="lc-sub">Stakeholder và Basic khác nhau ở tính năng nào.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Trạng thái máy ảo và tính tiền</span><span class="lc-sub">Bảng trạng thái nào bị tính tiền.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/overview-manage-costs" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Chi phí App Service</span><span class="lc-sub">Vì sao plan còn thì còn tính, và cách dừng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Tạo và quản lý budget</span><span class="lc-sub">Budget làm gì, không làm gì, đánh giá bao lâu một lần.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/understand-cost-mgt-data" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Dữ liệu Cost Management</span><span class="lc-sub">Độ trễ của số liệu chi phí theo loại hợp đồng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">Spending limit</span><span class="lc-sub">Áp cho loại subscription nào và không chặn khoản nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Lab setup: free account, budgets and alerts first, Azure CLI, an Azure DevOps organization|||0.1 — Dựng lab: tài khoản miễn phí, ngân sách và cảnh báo trước tiên, Azure CLI, tổ chức Azure DevOps",
      slug: "azd-0-1-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng lab Azure an toàn: tài khoản và MFA, ngân sách có cảnh báo, az login đúng subscription, resource group xoá được, tổ chức Azure DevOps và project LabFlow.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.1 — Lab setup: free account, budgets first, Azure CLI, an Azure DevOps org|||0.1 — Dựng lab: tài khoản miễn phí, ngân sách trước tiên, Azure CLI, tổ chức Azure DevOps
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Lab setup</span>
<h2>Set the money alarm first, then create things that can cost money</h2>
<p class="lead">This lesson builds your practice space for the whole course: an Azure account, a budget with alerts, the Azure CLI, a resource group you can delete with one command, and an Azure DevOps organization with a LabFlow project. Do it in this order and you will still know what you are spending when the course ends.</p>

<h3>Six steps, in this order</h3>
<p>Think of moving into a rented room. You read the electricity meter and ask how it is billed <em>before</em> you plug in the air conditioner. In the cloud (servers rented over the network) the alarm also comes before the resources.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Account + MFA</span><span class="lz-d">Sign up and turn on multi-factor authentication (a password plus something you hold).</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Budget + alerts</span><span class="lz-d">Do it in the portal (the management website); nothing to install yet.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Azure CLI + sign-in</span><span class="lz-d">Install <code>az</code>, run <code>az login</code>, pick the right subscription.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Lab resource group</span><span class="lz-d">A tagged box for the lab; throw the box away and everything inside goes with it.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Azure DevOps</span><span class="lz-d">Organization + LabFlow project, and check that something can run a pipeline.</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Clean up</span><span class="lz-d">Delete the resource group and confirm it is gone.</span></div>
</div>
<div class="callout ok"><p>↪ You learned this in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — a safe account</a>: protect the strongest identity with MFA, set a budget alert before any resource, and remember that a budget warns but does not brake. This lesson does not repeat it; it does the same jobs the Azure way.</p></div>

<h3>Quick map: lab setup on AWS and on Azure</h3>
<table>
<thead><tr><th>Job</th><th>What you know (AWS)</th><th>On Azure</th><th>The difference to remember</th></tr></thead>
<tbody>
<tr><td>Where resources live and get billed</td><td>AWS account</td><td>Subscription</td><td>One tenant (an organization's identity space) can hold many subscriptions.</td></tr>
<tr><td>Sign-in identity</td><td>Root, IAM, Identity Center</td><td>An account in Microsoft Entra ID (formerly Azure Active Directory)</td><td>Identity lives in the tenant; access to resources is granted separately with Azure RBAC (role-based access control).</td></tr>
<tr><td>Cost alerts</td><td>AWS Budgets</td><td>Budgets in Cost Management</td><td>A budget is attached to a scope: subscription, resource group…</td></tr>
<tr><td>Command-line sign-in</td><td><code>aws configure sso</code></td><td><code>az login</code></td><td>After signing in you must also know which subscription is selected.</td></tr>
<tr><td>Grouping things for deletion</td><td>CloudFormation stack, tags</td><td>Resource group</td><td>Resources such as web apps, VMs (virtual machines) and storage sit in exactly one resource group; some things live at subscription level or higher (for example this lesson's budget).</td></tr>
</tbody>
</table>
<p>The full service-by-service map waits for <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">lesson 1.1</a>. The hierarchy was introduced in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Start here (1/2)</a>; this is the part you touch today:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Sign-in account</span><span class="lz-v">Who you are. Like a staff card.</span></div>
  <div class="lz-layer"><span class="lz-k">Tenant (Entra ID)</span><span class="lz-v">The company building: where the list of people and groups lives.</span></div>
  <div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">The utility contract: invoices and budgets are counted here.</span></div>
  <div class="lz-layer"><span class="lz-k">Resource group rg-labflow-lab</span><span class="lz-v">The lab project's box.</span></div>
  <div class="lz-layer"><span class="lz-k">Resources</span><span class="lz-v">Web apps, databases, file storage… (created in later chapters).</span></div>
</div>

<h3>A working folder on your machine</h3>
<p>Create a folder named <code>azure-lab</code> and keep every file of this lesson in it. You need Node 22 or newer (you already have it from the Node courses). The <code>js-yaml</code> package reads the YAML file (an indented configuration format) in the last step. In this lesson a <code>&#92;</code> at the end of a command line means "the command continues" on macOS, Linux and Git Bash; in PowerShell join it into one line.</p>
<pre><code class="language-bash">mkdir azure-lab
cd azure-lab
npm init -y
npm install js-yaml@4
node --version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine installs no new packages) — on your machine you should see:</strong> the folder has <code>package.json</code> and <code>node_modules/</code>; <code>node --version</code> prints 22 or higher. <strong>Done when:</strong> both are true.</p></div>

<h3>Step 1 — The account: pick the right door</h3>
<p>There are several ways in, and they differ in card, money and brake. The figures below were read on the official pages on 8 December 2026; offers change, so read the pages again before you sign up.</p>
<table>
<thead><tr><th></th><th>Azure free account</th><th>Azure for Students</th><th>Pay-as-you-go</th></tr></thead>
<tbody>
<tr><td>Credit</td><td>200 USD to use within 30 days, plus free monthly amounts for 12 months and some always-free services</td><td>100 USD to use within 12 months</td><td>None</td></tr>
<tr><td>Card</td><td>A card is needed for verification; the page mentions a possible temporary 1 USD hold</td><td>No card; for full-time university students signing up with a school email</td><td>A payment method is needed</td></tr>
<tr><td>Spending limit</td><td>On by default</td><td>A credit-based offer — check its page</td><td>None</td></tr>
<tr><td>Budgets in Cost Management</td><td>Free Trial is on the supported list</td><td><strong>On the NOT supported list</strong></td><td>Supported</td></tr>
</tbody>
</table>
<p>According to the spending limit page: on a free account, when the credit is used up the services you deployed are disabled for the rest of the billing period (virtual machines are stopped and deallocated, storage becomes read-only). The limit does not cover marketplace purchases (third-party software). Upgrading to pay-as-you-go removes the brake.</p>
<p><strong>The point to remember: 30 days or 200 USD, whichever comes first.</strong> The free account page says: "Move to pay-as-you-go pricing to continue beyond 30 days or after credit is used up". The 12 months of free amounts do <em>not</em> simply carry on for an account that has not been upgraded. Example: you sign up on day 1 and have spent only 20 USD by day 31, you have still reached the point; you burn all 200 USD by day 10, you reach it on day 10.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sign up</span><span class="lz-t">200 USD, brake on</span><span class="lz-d">Put the sign-up date and day 30 in your calendar.</span></div>
  <div class="lz-step"><span class="lz-k">The point</span><span class="lz-t">30 days over or credit used up</span><span class="lz-d">Without an upgrade the account and its services are disabled.</span></div>
  <div class="lz-step"><span class="lz-k">Upgrade</span><span class="lz-t">To pay-as-you-go</span><span class="lz-d">You can continue, with the 12-month free amounts. The spending limit is gone.</span></div>
  <div class="lz-step"><span class="lz-k">Afterwards</span><span class="lz-t">Keep the budget, clean up</span><span class="lz-d">Anything beyond the free amounts is charged to your card.</span></div>
</div>
<div class="callout warn"><p>Upgrading means <strong>losing the spending limit</strong>: nothing stops spending on its own any more, so keep the budget from Step 2 (reopen it and check thresholds and recipients) and clean up after every lab. According to the upgrade page, unused credit stays available for the full 30 days from sign-up. If the subscription was already disabled and still holds resources that are not free, upgrading switches them back on and you are charged, so review your resources right away.</p></div>
<div class="callout warn"><p>On the student offer? Microsoft's cost data page lists "Azure for Students" among the offers Cost Management does not support. Try opening Budgets: if you cannot create one, do not fight it. Your alarm is then checking the remaining credit every time you study, and cleaning up after every lab.</p></div>
<p>Right after signing up, do two things. One: turn on MFA with an authenticator app or a passkey (sign-in with a key held on your device), following the steps just below. Microsoft has required MFA for portal sign-in since October 2024, and has been rolling it out to the Azure CLI for create, update and delete operations since 1 October 2025. Two: keep the personal account you study with apart from any client or company account.</p>
<p><strong>Where to turn MFA on</strong> — it depends on the kind of account you sign in with. Type the address into your browser:</p>
<table>
<thead><tr><th>Your account</th><th>Path</th></tr></thead>
<tbody>
<tr><td>Work or school (issued by an organization)</td><td><code>mysignins.microsoft.com/security-info</code> → Add sign-in method → Microsoft Authenticator or passkey</td></tr>
<tr><td>Personal Microsoft account (outlook.com, or your own address such as Gmail registered as a Microsoft account)</td><td><code>account.microsoft.com/security</code> → Manage how I sign in → add an authenticator app or passkey → under Additional security, Two-step verification → Turn on</td></tr>
</tbody>
</table>
<p><strong>Check that it is on:</strong> open a private (incognito) window and sign in to the portal again. After giving your account you should be asked for the second factor (approve in Authenticator, enter a code, or use the passkey). If a password alone lets you straight in, MFA is not in effect. Keep a backup method so that losing your phone does not mean losing the account. Menu names can change over time.</p>

<h3>Step 2 — A budget with alerts, before any resource</h3>
<p>An Azure budget is an amount for a period plus a few percentage thresholds. Cross a threshold and an email is sent. In the portal:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Open</span><span class="lz-t">Subscriptions → your subscription → Budgets</span><span class="lz-d">Select Add. Check that the Scope is your subscription.</span></div>
  <div class="lz-step"><span class="lz-k">Fill in</span><span class="lz-t">Name, reset period, expiry date, amount</span><span class="lz-d">Name <code>budget-labflow</code>, monthly. The amount is in the account's billing currency.</span></div>
  <div class="lz-step"><span class="lz-k">Alerts</span><span class="lz-t">Next → thresholds + email</span><span class="lz-d">50% and 90% of type Actual (really spent), 100% of type Forecasted (predicted).</span></div>
  <div class="lz-step"><span class="lz-k">Verify</span><span class="lz-t">Open the budget again</span><span class="lz-d">Three thresholds, correct email. Mark the alert sender as trusted in your mailbox.</span></div>
</div>
<p>A few documented facts beginners often miss:</p>
<ul>
<li>A brand-new subscription may need up to 48 hours before all Cost Management features work; a budget, however, can be set as soon as the subscription is created.</li>
<li>Creating a budget on a subscription needs the Owner, Contributor or Cost Management Contributor role; Reader can only view. According to the documentation, the two Contributor roles can edit and delete budgets they created, but can only change the amount of budgets created by others. An account you signed up yourself is the Owner of its subscription.</li>
<li>One budget has at most five thresholds.</li>
<li><strong>A budget stops nothing.</strong> Cost data usually arrives after 8–24 hours (up to 72 hours on pay-as-you-go) and budgets are evaluated every 24 hours. The consequence is worked through in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>.</li>
</ul>

<h3>The budget as a file — and testing it locally</h3>
<p>Click it once by hand to understand it. At work people write it as a file so it can be reviewed and recreated. This is an ARM template (a JSON file describing resources to Azure Resource Manager, the layer that receives every management command). Save it as <code>budget.json</code>:</p>
<pre><code class="language-json">{
  "$schema": "https://schema.management.azure.com/schemas/2018-05-01/subscriptionDeploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "contactEmail": { "type": "string" },
    "startDate": { "type": "string" },
    "amount": { "type": "int", "defaultValue": 5 }
  },
  "resources": [
    {
      "type": "Microsoft.Consumption/budgets",
      "apiVersion": "2026-06-01",
      "name": "budget-labflow",
      "properties": {
        "category": "Cost",
        "amount": "[parameters('amount')]",
        "timeGrain": "Monthly",
        "timePeriod": { "startDate": "[parameters('startDate')]" },
        "notifications": {
          "actual50": {
            "enabled": true,
            "thresholdType": "Actual",
            "operator": "GreaterThanOrEqualTo",
            "threshold": 50,
            "contactEmails": ["[parameters('contactEmail')]"]
          },
          "actual90": {
            "enabled": true,
            "thresholdType": "Actual",
            "operator": "GreaterThanOrEqualTo",
            "threshold": 90,
            "contactEmails": ["[parameters('contactEmail')]"]
          },
          "forecast100": {
            "enabled": true,
            "thresholdType": "Forecasted",
            "operator": "GreaterThan",
            "threshold": 100,
            "contactEmails": ["[parameters('contactEmail')]"]
          }
        }
      }
    }
  ]
}</code></pre>
<p><code>threshold</code> is a percentage of <code>amount</code>, not a sum of money. Before sending it to Azure, check it with a short Node script that applies the rules written on the template reference page. Save it as <code>01-budget-check.mjs</code> next to <code>budget.json</code> and run <code>node 01-budget-check.mjs</code> (the script prints Vietnamese messages; "ĐẠT" means pass and "im lặng" means silent):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';

const template = JSON.parse(readFileSync(new URL('./budget.json', import.meta.url), 'utf8'));
const budget = template.resources[0].properties;
const params = { contactEmail: 'you@example.com', startDate: '2026-12-01', amount: 5 };
// "[parameters('x')]" -&gt; value of x (the only template expression this script understands)
const value = (v) =&gt; {
  const m = typeof v === 'string' &amp;&amp; v.match(/^&#92;[parameters&#92;('(&#92;w+)'&#92;)&#92;]$/);
  return m ? params[m[1]] : v;
};

function problems(b, startDate) {
  const out = [];
  const list = Object.entries(b.notifications ?? {});
  if (!startDate.endsWith('-01')) out.push(&#96;startDate &#36;{startDate}: phải là ngày 1 của tháng&#96;);
  if (list.length === 0) out.push('không có notification: ngân sách sẽ im lặng');
  if (list.length &gt; 5) out.push(&#96;&#36;{list.length} notification: tối đa 5&#96;);
  for (const [name, n] of list) {
    if (!n.contactEmails?.length) out.push(&#96;&#36;{name}: thiếu contactEmails&#96;);
    if (!Number.isInteger(n.threshold) || n.threshold &lt; 0 || n.threshold &gt; 1000)
      out.push(&#96;&#36;{name}: threshold &#36;{n.threshold} phải là số nguyên 0..1000 (đơn vị %)&#96;);
  }
  return out;
}

function fired(b, actual, forecast) {
  const amount = value(b.amount);
  const compare = { EqualTo: (x, t) =&gt; x === t, GreaterThan: (x, t) =&gt; x &gt; t, GreaterThanOrEqualTo: (x, t) =&gt; x &gt;= t };
  return Object.entries(b.notifications)
    .filter(([, n]) =&gt; n.enabled)
    .filter(([, n]) =&gt; compare[n.operator](((n.thresholdType === 'Forecasted' ? forecast : actual) / amount) * 100, n.threshold))
    .map(([name]) =&gt; name);
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/templates/microsoft.consumption/budgets');
console.log('1) budget.json:', problems(budget, params.startDate).join('; ') || 'ĐẠT');

const broken = structuredClone(budget);
broken.notifications.actual50.threshold = 0.5;
broken.notifications.actual90.contactEmails = [];
console.log('2) bản cố ý làm hỏng:');
for (const p of problems(broken, '2026-12-08')) console.log('   -', p);
console.log('3) bản không có notification:', problems({ ...budget, notifications: {} }, params.startDate).join('; '));

console.log(&#96;4) ngân sách &#36;{value(budget.amount)} — cảnh báo nào kêu?&#96;);
for (const [actual, forecast] of [[1, 3], [1, 12], [3, 6], [6, 20]]) {
  console.log(&#96;   đã tiêu &#36;{actual}, dự báo cuối tháng &#36;{String(forecast).padStart(2)} -&gt; &#36;{fired(budget, actual, forecast).join(', ') || '(im lặng)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/templates/microsoft.consumption/budgets
1) budget.json: ĐẠT
2) bản cố ý làm hỏng:
   - startDate 2026-12-08: phải là ngày 1 của tháng
   - actual50: threshold 0.5 phải là số nguyên 0..1000 (đơn vị %)
   - actual90: thiếu contactEmails
3) bản không có notification: không có notification: ngân sách sẽ im lặng
4) ngân sách 5 — cảnh báo nào kêu?
   đã tiêu 1, dự báo cuối tháng  3 -&gt; (im lặng)
   đã tiêu 1, dự báo cuối tháng 12 -&gt; forecast100
   đã tiêu 3, dự báo cuối tháng  6 -&gt; actual50, forecast100
   đã tiêu 6, dự báo cuối tháng 20 -&gt; actual50, actual90, forecast100</div>
<p>Read part 4: with 1 spent and a forecast of 12 against a budget of 5, only the forecast threshold fires — it warns <em>before</em> the money is spent. This simulation ignores every delay, filters, and how Azure actually forecasts.</p>
<p>Send it to your real account after <code>az login</code> (Step 3). Choose <strong>one</strong> route, portal or file, so you do not end up with two budgets doing one job. <code>startDate</code> is the first day of the current month. <code>what-if</code> previews changes without making them.</p>
<pre><code class="language-bash"># preview only, nothing changes
az deployment sub what-if --location southeastasia --template-file budget.json &#92;
  --parameters contactEmail=&lt;your-email&gt; startDate=&lt;yyyy-mm-01&gt; amount=5

# create for real
az deployment sub create --name budget-labflow --location southeastasia --template-file budget.json &#92;
  --parameters contactEmail=&lt;your-email&gt; startDate=&lt;yyyy-mm-01&gt; amount=5

# check it (the consumption command group is in preview)
az consumption budget list --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> <code>what-if</code> lists one budget resource to be created (if you already created one with the same name in the portal, it reports a change instead); <code>create</code> finishes without an error; the list contains <code>budget-labflow</code>. <strong>Done when:</strong> the portal shows the three thresholds and the right email. <code>amount</code> is in the account's billing currency: 5 US dollars and 5 thousand dong are very different, so check the currency symbol in the portal before choosing the number.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I created a budget with one command, I am safe".</strong> The Azure CLI has <code>az consumption budget create</code>, but the help of version 2.93.0 offers no option for an email or an alert threshold. A budget made that way has a number and no bell. Avoid it: use the portal or a template with <code>notifications</code>, then reopen the budget and see the recipients.</p></div>
<p>Proof from the command's own help (really run on the authoring machine with an empty configuration folder, not signed in). Run it yourself: <code>az consumption budget create --help</code>.</p>
<div class="out">$ az version --query '"azure-cli"' -o tsv
2.93.0

$ az consumption budget create --help
Arguments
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
    --resource-group-filter    : Space-separated list of resource groups to filter on.

tuỳ chọn về email/ngưỡng cảnh báo tìm thấy: 0</div>
<p>Read the block above correctly: its last line, in Vietnamese, means "alert email/threshold options found: 0" and does <strong>not</strong> come from the Azure CLI. It is an extra count printed by the script used to write this lesson, after it searched the option names under Arguments. You will not see it when you run <code>--help</code>; read the Arguments list yourself and confirm there is no option for an email or a threshold. The script also trimmed the other parts of the help.</p>

<h3>Step 3 — Install the Azure CLI</h3>
<p>The Azure CLI is the <code>az</code> command. Install commands from the official pages (read 8 December 2026):</p>
<pre><code class="language-bash"># macOS (Homebrew)
brew update &amp;&amp; brew install azure-cli

# Windows (PowerShell or cmd); reopen the terminal afterwards
winget install --exact --id Microsoft.AzureCLI

# Linux: follow the install page for your distribution, then check
az version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine installs no extra software) — on your machine you should see:</strong> <code>az version</code> prints a JSON block with an <code>azure-cli</code> line. <strong>Done when:</strong> the version is 2.76 or newer (what the MFA page asks for). The authoring machine has 2.93.0; the install page showed 2.94.1 as current when read. On Linux, if the page offers "download a script and run it with sudo", download and read the script first.</p></div>

<h3>Step by step — sign in and choose the subscription</h3>
<p>Read the help before typing. These are two frequently used options of <code>az login</code>, printed on the authoring machine:</p>
<div class="out">$ az login --help   (hai tuỳ chọn hay dùng)
    --tenant -t                              : The Microsoft Entra tenant, must be provided when
                                               using a service principal.
    --use-device-code                        : Use device code flow. Azure CLI will also use this if
                                               it can't launch a browser, e.g. in remote SSH or
                                               Cloud Shell.</div>
<p>Use <code>--tenant</code> when your account belongs to several tenants (for example when a client invited you). <code>--use-device-code</code> signs in with a code: the terminal prints it and you enter it in a browser on another device. Now the real thing:</p>
<pre><code class="language-bash">az login                      # macOS/Linux open a browser; Windows opens the system sign-in window
az account list --output table
az account set --subscription "&lt;subscription-name-or-id&gt;"
az account show --query "{name:name, tenant:tenantId, user:user.name}" --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not sign in to Azure) — on your machine you should see:</strong> with several subscriptions, <code>az login</code> asks you to choose; <code>list</code> marks one row as default; <code>show</code> prints your study subscription, the right tenant and your own account. <strong>Done when:</strong> you can read those three values aloud and they are correct. On a shared machine finish with <code>az logout</code>.</p></div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">az login</div><div class="lz-nsub">Proves who you are. The CLI keeps the session on your machine.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Selected subscription</div><div class="lz-nsub">The default target of every later command, until you change it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">az group create …</div><div class="lz-nsub">Runs against that target. Wrong target means wrong place and wrong payer.</div></div></div>
</div>
<p><strong>What if you forget to check the target?</strong> A working laptop often has both company and personal subscriptions. A test command that lands in a client's subscription means writing an incident note. The guard script <code>check-target.sh</code> was written in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>.</p>

<h3>Attacker's view: device codes (Storm-2372)</h3>
<p>Signing in with a code helps machines without a browser, and it gets abused too. A Microsoft Threat Intelligence blog post of 13 February 2025 describes a group they named Storm-2372, active since August 2024: the attacker generates a real device code <em>themselves</em>, then tricks the victim into entering it on the real sign-in page (the lure being a fake Teams meeting invitation). Once the victim signs in, the attacker receives the tokens (session passes).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Attacker</span><span class="lz-t">Requests a device code</span><span class="lz-d">A genuine code issued by the sign-in service for their session.</span></div>
  <div class="lz-step"><span class="lz-k">Lure</span><span class="lz-t">Sends the code to the victim</span><span class="lz-d">Dressed up as a meeting invitation from someone credible.</span></div>
  <div class="lz-step"><span class="lz-k">Victim</span><span class="lz-t">Enters it on the real page, passes MFA</span><span class="lz-d">The domain is right, so nothing looks wrong.</span></div>
  <div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Attacker holds the tokens</span><span class="lz-d">Can read whatever mail and data that account can read.</span></div>
</div>
<p><strong>Lesson:</strong> only enter a code that <em>you</em> have just produced in your own terminal. A code sent to you by chat or email is a sign of fraud. On the admin side, Microsoft recommends blocking device code flow with Conditional Access (rules on sign-in conditions) wherever possible. A 31 July 2026 update to the post assesses Storm-2372 as a sub-cluster of Midnight Blizzard, the group behind the incident Microsoft disclosed in January 2024, covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a>.</p>

<h3>Step 4 — A resource group for the lab, and a safe delete</h3>
<p>A resource group is a unit of lifetime: delete the group and everything inside is deleted. So each lab gets its own group, named starting with <code>rg-labflow-</code>, with tags (key=value labels) for owner and environment.</p>
<pre><code class="language-bash">az group create --name rg-labflow-lab --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=lab budget=learning
az group show --name rg-labflow-lab --query "{name:name, location:location, tags:tags}"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> a group in <code>southeastasia</code> (Singapore) with the three tags. <strong>Done when:</strong> <code>group show</code> prints the three tags back. An empty resource group is only a container; money comes from the resources you put in it.</p></div>
<table>
<thead><tr><th>Common belief</th><th>What the documentation says</th></tr></thead>
<tbody>
<tr><td>Group tags flow down to resources</td><td>No. Resources do not inherit tags from a resource group or subscription; use Azure Policy to propagate them.</td></tr>
<tr><td>Resources must be in the group's region (geographic area)</td><td>Not required; Microsoft recommends the same location.</td></tr>
<tr><td>A wrong deletion can be restored</td><td>Deleting a resource group cannot be undone. Some resource types have soft delete — do not rely on it.</td></tr>
<tr><td><code>az group update --tags</code> only adds labels</td><td><strong>No, this command replaces all tags</strong> (you can lose <code>environment=lab</code>, which <code>lab-down.sh</code> needs). To add: <code>az tag update --resource-id &lt;group id&gt; --operation Merge --tags key=value</code>.</td></tr>
</tbody>
</table>
<p>Example: the group has <code>owner</code>, <code>environment=lab</code> and <code>budget</code>. Run <code>az group update --name rg-labflow-lab --tags course=azure</code> and only <code>course=azure</code> is left, so the next time <code>lab-down.sh</code> stops because it cannot find <code>environment=lab</code>. The right way to add:</p>
<pre><code class="language-bash"># get the full id of the group
id=$(az group show --name rg-labflow-lab --query id --output tsv)
# add one tag, keep the old ones (same key: the new value wins)
az tag update --resource-id "$id" --operation Merge --tags course=azure
az group show --name rg-labflow-lab --query tags</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> the last command prints four tags: the three old ones and <code>course</code>. <strong>Done when:</strong> <code>environment</code> is still <code>lab</code>.</p></div>
<p>Delete is the most dangerous command in this lesson. Look at its real help:</p>
<div class="out">$ az group delete --help
Arguments
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --force-deletion-types -f                : The resource types you want to force delete.  Allowed
                                               values: Microsoft.Compute/virtualMachineScaleSets,
                                               Microsoft.Compute/virtualMachines,
                                               Microsoft.Databricks/workspaces.
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.</div>
<p><code>--yes</code> skips the confirmation question. When typing by hand, <strong>do not</strong> use it. Wrap the delete in three guards: right name prefix, group exists, tag <code>environment</code> is <code>lab</code>. Save as <code>lab-down.sh</code> (macOS/Linux; on Windows run it in Git Bash or WSL), then <code>chmod +x lab-down.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

group="&#36;{1:?usage: lab-down.sh &lt;resource-group&gt;}"

if [[ "$group" != rg-labflow-* ]]; then
  echo "STOP: '$group' does not start with rg-labflow-" &gt;&amp;2
  exit 1
fi
if [[ "$(az group exists --name "$group")" != "true" ]]; then
  echo "OK: '$group' does not exist, nothing to delete"
  exit 0
fi
env_tag="$(az group show --name "$group" --query tags.environment --output tsv)"
if [[ "$env_tag" != "lab" ]]; then
  echo "STOP: '$group' has tag environment='$env_tag', expected 'lab'" &gt;&amp;2
  exit 1
fi
az resource list --resource-group "$group" --output table
az group delete --name "$group"</code></pre>
<p><strong>If you use WSL:</strong> WSL is a separate Linux environment. The <code>az</code> you installed with winget, and your sign-in on Windows, do not belong to it. Install the Azure CLI <em>inside</em> WSL by following the <a href="https://learn.microsoft.com/en-us/cli/azure/install-azure-cli-linux" target="_blank" rel="noopener">Linux install page</a>, then run <code>az login</code> and <code>az account set</code> again there. Type <code>which az</code>: a path starting with <code>/mnt/c/</code> means you are calling the Windows copy by mistake. If you would rather not install twice, use Git Bash.</p>
<p>The authoring machine has no Azure account, so the script was tried against a fake <code>az</code> that answers from environment variables. The <code>shellcheck</code> line (a script linter) is a real run:</p>
<div class="out">$ shellcheck lab-down.sh  -&gt; exit 0
MÔ PHỎNG (az giả, không phải Azure CLI thật) — chỉ thử các chốt chặn của script

$ ./lab-down.sh rg-client-prod
STOP: 'rg-client-prod' does not start with rg-labflow-
exit 1

$ ./lab-down.sh rg-labflow-prod
STOP: 'rg-labflow-prod' has tag environment='prod', expected 'lab'
exit 1

$ ./lab-down.sh rg-labflow-old
OK: 'rg-labflow-old' does not exist, nothing to delete
exit 0

$ ./lab-down.sh rg-labflow-lab
(fake) resource list of the group
(fake) az group delete would run now
exit 0</div>
<p>Three of the four cases never reach the delete command. On a real account the last case lists the resources and then <code>az group delete</code> asks you once more.</p>

<h3>Step 5 — The Azure DevOps organization and the LabFlow project</h3>
<p>Azure DevOps is a teamwork toolset, separate from Azure. Its structure:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Organization</span><span class="lz-v">The address dev.azure.com/&lt;name&gt;; users, billing, pipeline machines.</span></div>
  <div class="lz-layer"><span class="lz-k">Project LabFlow</span><span class="lz-v">One project, one permission boundary.</span></div>
  <div class="lz-layer"><span class="lz-k">Boards · Repos · Pipelines · Artifacts · Test Plans</span><span class="lz-v">Work boards, source code, build/deploy pipelines, package feeds, test management.</span></div>
</div>
<p>According to the create-organization page (read 8 December 2026), <strong>an active Azure subscription is required to create a new organization</strong>. Steps: sign in to Azure DevOps with the same account as Step 1 → New organization → enter a name, choose the hosting geography, choose the subscription for billing → Continue. Inside the organization select New project → name <code>LabFlow</code>, Private, Git, process Agile (work item types — task tickets — come in <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">lesson 8.1</a>). New public projects can no longer be created.</p>
<p>Names have rules. Try them first to avoid a rejection — save as <code>03-names.mjs</code> and change the lists to the names you plan to use (the output uses Vietnamese: "được" means allowed, "KHÔNG" means not allowed):</p>
<pre><code class="language-javascript">// Naming rules from learn.microsoft.com (create-organization, create-project), read 2026-12-08
const orgRule = (s) =&gt; /^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(s) &amp;&amp; s.length &lt; 50;
const FORBIDDEN = '/:&#92;&#92;~&amp;%;@&#92;'"?&lt;&gt;|#$*}{,+=[]';
const projectRule = (s) =&gt;
  s.length &gt; 0 &amp;&amp; s.length &lt;= 64 &amp;&amp;
  ![...s].some((c) =&gt; FORBIDDEN.includes(c)) &amp;&amp;
  !s.startsWith('_') &amp;&amp; !s.startsWith('.') &amp;&amp; !s.endsWith('.');

console.log('MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc đặt tên theo learn.microsoft.com/azure/devops');
for (const name of ['cuong-labflow', 'cường-lab', 'labflow_dev', '-labflow'])
  console.log(&#96;organization &#36;{name.padEnd(14)} &#36;{orgRule(name) ? 'được' : 'KHÔNG'}&#96;);
for (const name of ['LabFlow', 'LabFlow: FPTU', '_labflow', 'LabFlow.'])
  console.log(&#96;project      &#36;{name.padEnd(14)} &#36;{projectRule(name) ? 'được' : 'KHÔNG'}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc đặt tên theo learn.microsoft.com/azure/devops
organization cuong-labflow  được
organization cường-lab      KHÔNG
organization labflow_dev    KHÔNG
organization -labflow       KHÔNG
project      LabFlow        được
project      LabFlow: FPTU  KHÔNG
project      _labflow       KHÔNG
project      LabFlow.       KHÔNG</div>
<p>An organization name takes no accented letters and no underscore. Someone else may already own the name you choose; the simulation cannot know that.</p>
<p>The command line works too (the organization <strong>must</strong> be created on the web; the project can be created by command):</p>
<pre><code class="language-bash">az extension add --name azure-devops
az devops configure --defaults organization=https://dev.azure.com/&lt;your-org&gt;
az devops project create --name LabFlow --process Agile --source-control git --visibility private
az devops configure --defaults project=LabFlow
az devops project show --project LabFlow --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has neither the azure-devops extension nor an organization) — on your machine you should see:</strong> the <code>LabFlow</code> project in your organization. If you created it on the web, skip the <code>project create</code> line. If a command says it cannot authenticate, the Azure DevOps CLI page allows signing in with a PAT (personal access token — a secret string used instead of a password): give it a short life and narrow scopes, and never write it into a file in a repo. <strong>Done when:</strong> <code>dev.azure.com/&lt;your-org&gt;/LabFlow</code> shows the Boards, Repos and Pipelines menus.</p></div>

<h3>Check the pipeline machine — where people get stuck most</h3>
<p>A pipeline (an automated chain of steps) needs an agent (a machine that runs them). Free amounts from the documentation (read 8 December 2026): five users at the Basic level; one parallel job on Microsoft's machines, up to 60 minutes per run and 1,800 minutes a month; one job on a self-hosted agent (your own machine); 2 GiB of Azure Artifacts. The Microsoft-hosted slot only appears once the organization has billing configured with a valid subscription.</p>
<div class="callout danger"><p>The billing setup page says Azure DevOps <strong>does not support the Azure Free Trial</strong> for purchasing, while the billing FAQ lists "trial" among subscriptions usable to create an organization. What you may meet: the organization is created but has no Microsoft-hosted slot. Two ways out: a self-hosted agent (<a href="/courses/azure-devops/learn?lessonSlug=azd-9-3-agent">lesson 9.3</a>), or upgrading to pay-as-you-go — but upgrading <strong>removes the spending limit</strong>, and the budget is then only a bell. Open Organization settings → Pipelines → Parallel jobs to see what you have.</p></div>
<p>The smallest pipeline for a test. Save as <code>azure-pipelines.yml</code>:</p>
<pre><code class="language-yaml">trigger: none

pool:
  vmImage: ubuntu-24.04

steps:
  - script: echo "LabFlow agent OK"
    displayName: Check that an agent is available</code></pre>
<p>Check the indentation with <code>05-yaml.mjs</code> before pushing (really run on the authoring machine):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const doc = yaml.load(readFileSync(new URL('./azure-pipelines.yml', import.meta.url), 'utf8'));
console.log('top-level keys:', Object.keys(doc).join(', '));
console.log('trigger:', doc.trigger, '| image:', doc.pool.vmImage, '| steps:', doc.steps.length);</code></pre>
<div class="out">top-level keys: trigger, pool, steps
trigger: none | image: ubuntu-24.04 | steps: 1</div>
<p>Readable YAML does not mean Azure Pipelines accepts every key. For the real run: commit the file to the LabFlow repo, then Pipelines → New pipeline → Azure Repos Git → choose the repo → use the existing YAML file → Run.</p>
<p><strong>Before cloning: how does Git sign in to Azure Repos?</strong> The <code>az login</code> of Step 3 does not sign Git in for the commands below, and your Microsoft account password <strong>does not work</strong> when Git asks for a password. Pick one of two ways:</p>
<table>
<thead><tr><th>Way</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>Git Credential Manager (GCM, keeps Git sign-ins) — preferred</td><td>Windows: included with Git for Windows. macOS: install separately, <code>brew install --cask git-credential-manager</code>. Linux: install separately (.deb or tarball) and configure a credential store as GCM's instructions describe. When you clone, a browser opens so you can sign in with an account that has access to the organization.</td></tr>
<tr><td>PAT (a secret string used instead of a password)</td><td>In Azure DevOps: User settings → Personal access tokens → New Token. Limit it to this organization, scope Code (Read &amp; write), short expiry. Paste it at the password prompt; <strong>never</strong> into a URL or any file.</td></tr>
</tbody>
</table>
<p>See <a href="https://learn.microsoft.com/en-us/azure/devops/repos/git/set-up-credential-managers" target="_blank" rel="noopener">how to set up Git Credential Manager</a>. If Git has already remembered a wrong password, delete the <code>dev.azure.com</code> entry from the operating system's password store (macOS: Keychain Access; Windows: Credential Manager) and try again.</p>
<pre><code class="language-bash">git clone https://dev.azure.com/&lt;your-org&gt;/LabFlow/_git/LabFlow
cp azure-pipelines.yml LabFlow/
cd LabFlow
git add azure-pipelines.yml
git commit -m "chore: check pipeline agent"
git push -u origin HEAD
cd ..</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> a run with a step printing <code>LabFlow agent OK</code>. If the error says the organization has not been granted parallel jobs, that is the slot problem above, not broken YAML. <strong>Done when:</strong> the run is green, or you can state exactly why there is no agent yet and which way you will take.</p></div>

<h3>Clean up, and what stays</h3>
<pre><code class="language-bash">./lab-down.sh rg-labflow-lab
az group exists --name rg-labflow-lab
az group list --output table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for this course) — on your machine you should see:</strong> <code>az group delete</code> asks for confirmation; afterwards <code>exists</code> returns <code>false</code>. The remaining list may contain groups that services created on their own — read carefully before touching them. <strong>Done when:</strong> no <code>rg-labflow-*</code> group is left that you did not mean to keep.</p></div>
<p>Keep: the budget (it lives on the subscription, so deleting a resource group does not touch it), the Azure DevOps organization and the project. To remove an organization: remove billing first, then Organization settings → Overview → Delete; the documentation says it can be recovered within 28 days.</p>

<h3>And cuongthai.com — when you do not need this yet</h3>
<p>cuongthai.com runs Docker Compose on one VPS (a virtual server rented as a whole). A VPS has a fixed monthly price, so it needs no cloud-style budget bell, and with one machine there is no resource group. It already has a habit from the same family: a single deploy script with a fixed order, born after two occasions when two deploy processes raced each other (3 July and 6 July 2026). <code>lab-down.sh</code> is the same idea: a dangerous job goes through one guarded door.</p>
<p>Budgets and resource groups pay off when you are billed by usage, when several people create resources, or when you need to delete a whole test environment at once. Moving a personal site that runs fine on a VPS to Azure just "to look like a company" is not needed.</p>
<div class="note-ct"><p>The cost guards of the AI features on cuongthai.com follow the same thinking: a daily money ceiling at two levels, and background jobs off by default. The big difference: that ceiling <em>cuts</em>, while an Azure budget only <em>tells</em>.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>Interns usually do not create subscriptions or organizations. You are invited into the client's tenant with Reader or Contributor on one resource group.</li>
<li>Budgets are set per subscription (sometimes per resource group), and the recipient is a team mailing group, not one person.</li>
<li>Every resource group has tags for owner, environment and cost code; policy (automatic rules) blocks or flags missing ones — <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>.</li>
<li>Roles are assigned to groups, not to individuals. Machines and pipelines use a managed identity or workload identity federation (identities with no stored password).</li>
<li>Budgets, groups and roles are written in Bicep or Terraform and go through pull requests (reviewed requests to merge code).</li>
</ul>
<p>Your first week is typically: install <code>az</code>, sign in to the right tenant, get read access, and read tags to learn what belongs to whom.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern) "You get a new subscription. What do you do first?"</strong><br>Sample answer: turn on MFA, set a budget with thresholds and recipients, confirm tenant and subscription, only then create a tagged resource group.<br>Follow-up: "Why the budget first?" — cost data is delayed, so the bell must exist before money flows.<br>Common mistake: saying "create a VM", or forgetting the alert recipient.</p>
<p><strong>2. (Intern/fresher) "What is a resource group?"</strong><br>Sample answer: a logical container for resources that share a lifetime; each resource such as a web app, VM or storage account is in exactly one (some things, like a budget, can sit at subscription level); deleting it deletes everything; roles can be assigned on it.<br>Follow-up: "Do group tags reach the resources?" — no, you need Azure Policy.<br>Common mistake: calling it a network, or a region.</p>
<p><strong>3. (1–2 years) "You set a budget and the bill still jumped. Why, and what do you do?"</strong><br>Sample answer: a budget stops nothing and is delayed; check recipients, find resources by tag and group, shut them down properly, then add forecast alerts, an action group (automated reactions) and a clean-up routine.<br>Follow-up: "Why not delete everything automatically when over budget?" — it could kill production; automation like that belongs to test environments.<br>Common mistake: believing a budget is a hard cap.</p>
<p><strong>4. (3+ years) "How do you stop a team of ten leaving ownerless resources?"</strong><br>Sample answer: separate subscriptions or resource groups per environment, group-based roles at narrow scope, policy requiring tags, infrastructure through code and pipelines, regular inventory, locks on what must not be deleted.<br>Follow-up: "Why not just write a rule?" — a rule does not stop a mistyped command.<br>Common mistake: listing tools without saying who is responsible.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-budget-check.mjs</code>. Change <code>amount</code> in the <code>params</code> variable to 10, guess which line in part 4 changes, then run again.</li>
<li>Create a real budget (portal or <code>budget.json</code>) and take a screenshot showing three thresholds and the recipient.</li>
<li><code>az login</code>, choose the subscription, create <code>rg-labflow-lab</code> with three tags.</li>
<li>Run <code>./lab-down.sh rg-labflow-lab</code>, read the list, confirm the deletion.</li>
<li>Create the organization and the <code>LabFlow</code> project; note down the organization name, your Azure offer, and whether you have a pipeline slot.</li>
</ol>
<p><strong>Done when:</strong> in step 1 the line "đã tiêu 3, dự báo cuối tháng  6" (spent 3, forecast 6) ends in <code>(im lặng)</code>; step 2 has a screenshot (if your offer does not support Budgets: write down the remaining credit and why); <code>az group exists --name rg-labflow-lab</code> returns <code>false</code>; the LabFlow project page opens.</p></div>
<p>Next: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-2-lab">0.2 — Chapter 0 lab and project milestone 0</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Subscription</span><span class="v">The billing unit that holds resource groups.</span></div>
<div class="kv"><span class="k">Budget</span><span class="v">An amount per period with alert thresholds; stops nothing.</span></div>
<div class="kv"><span class="k">Spending limit</span><span class="v">A cap tied to credit on credit-based offers; pay-as-you-go has none.</span></div>
<div class="kv"><span class="k">Resource group</span><span class="v">A container by lifetime; deleting it deletes all inside.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">A key=value label; not inherited by resources.</span></div>
<div class="kv"><span class="k">Device code flow</span><span class="v">Enter a code in another browser; only enter codes you produced.</span></div>
<div class="kv"><span class="k">Organization</span><span class="v">The top level of Azure DevOps, containing projects.</span></div>
<div class="kv"><span class="k">Agent</span><span class="v">A Microsoft or self-owned machine that executes pipeline steps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Order: MFA → budget → CLI and right subscription → resource group → Azure DevOps → clean up.</li>
<li>A budget needs recipients and thresholds; it warns late and switches nothing off.</li>
<li><code>az consumption budget create</code> has no alert options, so use the portal or a template.</li>
<li>One tagged resource group per lab; deletion is irreversible, so guard the delete command.</li>
<li>Never enter a device code someone else sent you.</li>
<li>Creating an Azure DevOps organization needs a subscription; the free Microsoft-hosted slot also depends on billing setup.</li>
</ul>

<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Azure free account</span><span class="lc-sub">Credit, free amounts and card requirements, as currently offered.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/free/students/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Azure for Students</span><span class="lc-sub">Eligibility and terms of the student offer.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">Azure spending limit</span><span class="lc-sub">What happens when the credit runs out and how the limit is removed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Tutorial: create and manage budgets</span><span class="lc-sub">Portal steps, thresholds, delays and permissions.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/understand-cost-mgt-data" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Understand Cost Management data</span><span class="lc-sub">Which offers are supported and how late the data can be.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/templates/microsoft.consumption/budgets" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Template reference: Microsoft.Consumption/budgets</span><span class="lc-sub">Every property of the budget resource.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/install-azure-cli" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Install the Azure CLI</span><span class="lc-sub">Install pages for macOS, Windows and Linux.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli-interactively" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Sign in with the Azure CLI interactively</span><span class="lc-sub">Browser sign-in, device code and the subscription selector.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Mandatory MFA for Azure sign-ins</span><span class="lc-sub">Which portals and tools require MFA, and since when.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2025/02/13/storm-2372-conducts-device-code-phishing-campaign/" target="_blank" rel="noopener">
  <span class="lc-ico">🎣</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Storm-2372 device code phishing</span><span class="lc-sub">The campaign, step by step, and the recommended defences.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete resource groups and resources</span><span class="lc-sub">Order of deletion and why it cannot be undone.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Use tags to organize Azure resources</span><span class="lc-sub">Tag limits and the inheritance rule.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/create-organization" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps: create an organization</span><span class="lc-sub">Prerequisites, naming rules and free tier.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/billing/set-up-billing-for-your-organization-vs" target="_blank" rel="noopener">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps: set up billing</span><span class="lc-sub">Which subscriptions work for billing.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/licensing/concurrent-jobs" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Configure and pay for parallel jobs</span><span class="lc-sub">The free grant and how to get it.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/cli/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps CLI</span><span class="lc-sub">The azure-devops extension, defaults and sign-in.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Dựng lab</span>
<h2>Đặt chuông báo tiền trước, rồi mới tạo thứ có thể tốn tiền</h2>
<p class="lead">Bài này dựng chỗ thực hành cho cả khoá: tài khoản Azure, ngân sách có cảnh báo, Azure CLI (công cụ dòng lệnh của Azure), một resource group (nhóm tài nguyên) xoá được bằng một lệnh, và tổ chức Azure DevOps có project LabFlow. Làm đúng thứ tự thì học xong cả khoá bạn vẫn biết mình đang tốn gì.</p>

<h3>Thứ tự sáu bước — đừng đảo</h3>
<p>Liên tưởng: dọn vào phòng trọ mới. Bạn xem đồng hồ điện và hỏi cách tính tiền <em>trước</em>, rồi mới cắm máy lạnh. Trên cloud (máy chủ thuê qua mạng) cũng vậy: chuông báo đi trước tài nguyên.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tài khoản + MFA</span><span class="lz-d">Đăng ký, bật xác thực nhiều lớp (MFA: mật khẩu cộng một thứ bạn đang cầm).</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ngân sách + cảnh báo</span><span class="lz-d">Làm ngay trên portal (trang web quản lý), chưa cần cài gì.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Azure CLI + đăng nhập</span><span class="lz-d">Cài <code>az</code>, <code>az login</code>, chọn đúng subscription.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Resource group lab</span><span class="lz-d">Một "thùng đồ" riêng có nhãn; vứt thùng là vứt hết đồ trong đó.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Azure DevOps</span><span class="lz-d">Tổ chức + project LabFlow, kiểm xem có máy chạy pipeline chưa.</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Dọn</span><span class="lz-d">Xoá thử resource group, xác nhận đã mất.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — tài khoản an toàn</a>: khoá danh tính mạnh nhất bằng MFA, đặt cảnh báo ngân sách trước mọi tài nguyên, và hiểu rằng ngân sách chỉ báo chứ không phanh. Bài này không giảng lại, chỉ làm đúng các việc đó theo cách của Azure.</p></div>

<h3>Đối chiếu nhanh: việc dựng lab ở AWS và ở Azure</h3>
<table>
<thead><tr><th>Việc</th><th>Bạn đã biết (AWS)</th><th>Ở Azure</th><th>Chỗ khác cần nhớ</th></tr></thead>
<tbody>
<tr><td>Nơi tài nguyên sống và được tính tiền</td><td>AWS account</td><td>Subscription (gói đăng ký)</td><td>Một tenant (không gian danh tính của một tổ chức) có thể có nhiều subscription.</td></tr>
<tr><td>Danh tính đăng nhập</td><td>Root, IAM, Identity Center</td><td>Tài khoản trong Microsoft Entra ID (tên cũ Azure Active Directory)</td><td>Danh tính nằm ở tenant, quyền trên tài nguyên cấp riêng bằng Azure RBAC (phân quyền theo vai trò).</td></tr>
<tr><td>Cảnh báo chi phí</td><td>AWS Budgets</td><td>Budgets trong Cost Management</td><td>Gắn vào một phạm vi: subscription, resource group…</td></tr>
<tr><td>Đăng nhập dòng lệnh</td><td><code>aws configure sso</code></td><td><code>az login</code></td><td>Đăng nhập xong còn phải biết subscription nào đang được chọn.</td></tr>
<tr><td>Gom tài nguyên để xoá</td><td>Stack CloudFormation, tag</td><td>Resource group</td><td>Tài nguyên như web app, VM (máy ảo), storage nằm trong đúng một resource group; một số thứ đặt ở cấp subscription hoặc cao hơn (vd budget của bài này).</td></tr>
</tbody>
</table>
<p>Bảng đầy đủ theo từng dịch vụ để dành cho <a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">bài 1.1</a>. Cây phân cấp đã giới thiệu ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">bài Bắt đầu (1/2)</a>, đây là phần bạn sẽ chạm tay hôm nay:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tài khoản đăng nhập</span><span class="lz-v">Bạn là ai. Giống thẻ nhân viên.</span></div>
  <div class="lz-layer"><span class="lz-k">Tenant (Entra ID)</span><span class="lz-v">Toà nhà công ty: nơi danh sách người và nhóm sống.</span></div>
  <div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">Hợp đồng điện nước: hoá đơn và ngân sách tính ở đây.</span></div>
  <div class="lz-layer"><span class="lz-k">Resource group rg-labflow-lab</span><span class="lz-v">Thùng đồ của dự án lab.</span></div>
  <div class="lz-layer"><span class="lz-k">Tài nguyên</span><span class="lz-v">Web app, cơ sở dữ liệu, kho tệp… (các chương sau mới tạo).</span></div>
</div>

<h3>Thư mục làm việc trên máy bạn</h3>
<p>Tạo một thư mục <code>azure-lab</code> và để mọi tệp của bài vào đó. Cần Node 22 trở lên (máy bạn đã có từ các khoá Node). Gói <code>js-yaml</code> dùng để đọc tệp YAML (định dạng cấu hình thụt lề) ở bước cuối. Trong bài, dấu <code>&#92;</code> ở cuối dòng lệnh nghĩa là "lệnh còn tiếp" trên macOS, Linux và Git Bash; dùng PowerShell thì gộp thành một dòng.</p>
<pre><code class="language-bash">mkdir azure-lab
cd azure-lab
npm init -y
npm install js-yaml@4
node --version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài gói mới) — trên máy bạn, cần thấy:</strong> thư mục có <code>package.json</code> và <code>node_modules/</code>; <code>node --version</code> in số bản từ 22 trở lên. <strong>Đạt khi:</strong> cả hai điều đó đúng.</p></div>

<h3>Bước 1 — Tài khoản: chọn đúng cửa vào</h3>
<p>Có mấy cửa vào, khác nhau ở thẻ, tiền và cái phanh. Số liệu dưới đây đọc trên trang chính thức ngày 08/12/2026; ưu đãi đổi theo thời gian, hãy đọc lại trang trước khi đăng ký.</p>
<table>
<thead><tr><th></th><th>Azure free account (tài khoản miễn phí)</th><th>Azure for Students (gói sinh viên)</th><th>Pay-as-you-go (dùng bao nhiêu trả bấy nhiêu)</th></tr></thead>
<tbody>
<tr><td>Tín dụng</td><td>200 USD dùng trong 30 ngày, kèm hạn mức miễn phí hàng tháng 12 tháng và một số dịch vụ luôn miễn phí</td><td>100 USD dùng trong 12 tháng</td><td>Không</td></tr>
<tr><td>Thẻ</td><td>Cần thẻ để xác minh; trang ghi có thể có một khoản giữ tạm 1 USD</td><td>Không cần thẻ; dành cho sinh viên đại học toàn thời gian, đăng ký bằng email trường</td><td>Cần phương thức thanh toán</td></tr>
<tr><td>Spending limit (phanh chi tiêu)</td><td>Bật sẵn</td><td>Gói có tín dụng — kiểm trang của gói</td><td>Không có</td></tr>
<tr><td>Budgets trong Cost Management</td><td>Free Trial nằm trong danh sách được hỗ trợ</td><td><strong>Nằm trong danh sách KHÔNG được hỗ trợ</strong></td><td>Được hỗ trợ</td></tr>
</tbody>
</table>
<p>Theo trang spending limit: với tài khoản miễn phí, hết tín dụng thì dịch vụ bạn đã triển khai bị vô hiệu hoá phần còn lại của kỳ (máy ảo bị dừng và giải phóng, kho dữ liệu chuyển sang chỉ đọc). Giới hạn này không bao các khoản mua từ marketplace (chợ phần mềm bên thứ ba). Nâng cấp lên pay-as-you-go là bỏ phanh.</p>
<p><strong>Mốc phải nhớ: 30 ngày hoặc 200 USD, cái nào đến trước.</strong> Trang free account ghi: "Move to pay-as-you-go pricing to continue beyond 30 days or after credit is used up", tức muốn dùng tiếp sau 30 ngày hoặc sau khi hết tín dụng thì phải chuyển sang pay-as-you-go. Hạn mức miễn phí 12 tháng <em>không</em> tự chạy tiếp cho tài khoản chưa nâng cấp. Ví dụ: đăng ký ngày 1, tới ngày 31 mới tiêu 20 USD thì vẫn tới mốc; ngày 10 đã tiêu hết 200 USD thì mốc đến ngay ngày 10.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đăng ký</span><span class="lz-t">200 USD, phanh bật</span><span class="lz-d">Ghi ngày đăng ký và ngày thứ 30 vào lịch.</span></div>
  <div class="lz-step"><span class="lz-k">Tới mốc</span><span class="lz-t">Hết 30 ngày hoặc hết tín dụng</span><span class="lz-d">Chưa nâng cấp thì tài khoản và dịch vụ bị vô hiệu hoá.</span></div>
  <div class="lz-step"><span class="lz-k">Nâng cấp</span><span class="lz-t">Sang pay-as-you-go</span><span class="lz-d">Dùng tiếp được, có hạn mức miễn phí 12 tháng. Mất spending limit.</span></div>
  <div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Giữ budget, dọn lab</span><span class="lz-d">Phần vượt hạn mức miễn phí bị tính vào thẻ.</span></div>
</div>
<div class="callout warn"><p>Nâng cấp là <strong>mất spending limit</strong>: từ đó không còn gì tự dừng chi tiêu, nên phải giữ budget ở Bước 2 (mở lại xem còn đủ ngưỡng và người nhận) và dọn tài nguyên sau mỗi lab. Theo trang nâng cấp, tín dụng còn dư vẫn giữ đến hết 30 ngày kể từ lúc đăng ký. Nếu subscription đã bị vô hiệu hoá mà còn tài nguyên không miễn phí, nâng cấp sẽ bật chúng lại và bạn bị tính tiền, nên hãy rà tài nguyên ngay.</p></div>
<div class="callout warn"><p>Bạn dùng gói sinh viên? Trang dữ liệu chi phí của Microsoft xếp "Azure for Students" vào nhóm offer (loại gói) không được Cost Management hỗ trợ. Thử mở mục Budgets: nếu không tạo được, đừng loay hoay. Khi đó "chuông" của bạn là xem số dư tín dụng mỗi lần học, và dọn tài nguyên sau mỗi lab.</p></div>
<p>Đăng ký xong, làm ngay hai việc. Một: bật MFA bằng ứng dụng xác thực hoặc passkey (đăng nhập bằng khoá trên thiết bị), theo các bước ngay dưới đây. Microsoft đã bắt buộc MFA khi đăng nhập portal từ tháng 10/2024, và áp dần cho Azure CLI với các thao tác tạo/sửa/xoá từ 01/10/2025. Hai: tách email cá nhân dùng để học khỏi mọi tài khoản của khách hàng hay công ty.</p>
<p><strong>Bật MFA ở đâu</strong> — tuỳ loại tài khoản bạn dùng để đăng nhập. Gõ địa chỉ vào trình duyệt:</p>
<table>
<thead><tr><th>Tài khoản của bạn</th><th>Đường đi</th></tr></thead>
<tbody>
<tr><td>Cơ quan hoặc trường học (do tổ chức cấp)</td><td><code>mysignins.microsoft.com/security-info</code> → Add sign-in method → Microsoft Authenticator hoặc passkey</td></tr>
<tr><td>Microsoft cá nhân (outlook.com, hoặc email riêng như Gmail đã đăng ký làm tài khoản Microsoft)</td><td><code>account.microsoft.com/security</code> → Manage how I sign in → thêm ứng dụng xác thực hoặc passkey → mục Additional security, Two-step verification → Turn on</td></tr>
</tbody>
</table>
<p><strong>Kiểm đã bật chưa:</strong> mở cửa sổ ẩn danh (private/incognito), đăng nhập lại portal. Sau bước nhập tài khoản phải thấy bị hỏi lớp thứ hai (duyệt trên Authenticator, nhập mã, hoặc dùng passkey). Nếu chỉ gõ mật khẩu là vào thẳng thì MFA chưa có hiệu lực. Giữ thêm một phương thức dự phòng để mất điện thoại không mất tài khoản. Tên menu có thể đổi theo thời gian.</p>

<h3>Bước 2 — Ngân sách và cảnh báo, trước mọi tài nguyên</h3>
<p>Budget (ngân sách) trong Azure là một con số cho một kỳ, kèm vài ngưỡng phần trăm. Vượt ngưỡng thì gửi email. Làm trên portal:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mở</span><span class="lz-t">Subscriptions → chọn subscription → Budgets</span><span class="lz-d">Bấm Add. Xem ô Scope (phạm vi) đang đúng subscription của bạn.</span></div>
  <div class="lz-step"><span class="lz-k">Điền</span><span class="lz-t">Tên, kỳ lặp, ngày hết hạn, số tiền</span><span class="lz-d">Tên <code>budget-labflow</code>, kỳ tháng. Số tiền theo đơn vị tiền thanh toán của tài khoản.</span></div>
  <div class="lz-step"><span class="lz-k">Cảnh báo</span><span class="lz-t">Next → ngưỡng + email</span><span class="lz-d">50% và 90% kiểu Actual (đã tiêu thật), 100% kiểu Forecasted (dự báo).</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">Mở lại ngân sách</span><span class="lz-d">Đủ ba ngưỡng, email đúng. Cho địa chỉ gửi cảnh báo vào danh sách tin cậy của hộp thư.</span></div>
</div>
<p>Vài điều theo tài liệu mà người mới hay không biết:</p>
<ul>
<li>Subscription mới tinh có thể cần tới 48 giờ mới dùng đủ tính năng Cost Management; riêng ngân sách thì đặt được ngay lúc tạo subscription.</li>
<li>Muốn tạo ngân sách cho subscription cần quyền Owner, Contributor hoặc Cost Management Contributor; Reader chỉ xem. Theo tài liệu, hai vai trò Contributor sửa và xoá được ngân sách do mình tạo, còn với ngân sách người khác tạo thì chỉ đổi được số tiền. Tài khoản tự đăng ký là Owner của chính nó.</li>
<li>Một ngân sách có tối đa năm ngưỡng.</li>
<li><strong>Ngân sách không dừng gì cả.</strong> Dữ liệu chi phí thường có sau 8–24 giờ (pay-as-you-go có thể tới 72 giờ), ngân sách được đánh giá mỗi 24 giờ. Hậu quả đã tính thử ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">bài Bắt đầu (2/2)</a>.</li>
</ul>

<h3>Ngân sách viết thành tệp — và thử nó trên máy</h3>
<p>Bấm tay một lần để hiểu. Đi làm thì người ta viết thành tệp để review (người khác đọc duyệt) và tạo lại được. Đây là ARM template (tệp JSON mô tả tài nguyên cho Azure Resource Manager, lớp nhận mọi lệnh quản lý). Lưu thành <code>budget.json</code>:</p>
<pre><code class="language-json">{
  "$schema": "https://schema.management.azure.com/schemas/2018-05-01/subscriptionDeploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "contactEmail": { "type": "string" },
    "startDate": { "type": "string" },
    "amount": { "type": "int", "defaultValue": 5 }
  },
  "resources": [
    {
      "type": "Microsoft.Consumption/budgets",
      "apiVersion": "2026-06-01",
      "name": "budget-labflow",
      "properties": {
        "category": "Cost",
        "amount": "[parameters('amount')]",
        "timeGrain": "Monthly",
        "timePeriod": { "startDate": "[parameters('startDate')]" },
        "notifications": {
          "actual50": {
            "enabled": true,
            "thresholdType": "Actual",
            "operator": "GreaterThanOrEqualTo",
            "threshold": 50,
            "contactEmails": ["[parameters('contactEmail')]"]
          },
          "actual90": {
            "enabled": true,
            "thresholdType": "Actual",
            "operator": "GreaterThanOrEqualTo",
            "threshold": 90,
            "contactEmails": ["[parameters('contactEmail')]"]
          },
          "forecast100": {
            "enabled": true,
            "thresholdType": "Forecasted",
            "operator": "GreaterThan",
            "threshold": 100,
            "contactEmails": ["[parameters('contactEmail')]"]
          }
        }
      }
    }
  ]
}</code></pre>
<p><code>threshold</code> là phần trăm của <code>amount</code>, không phải số tiền. Trước khi gửi lên Azure, kiểm tệp bằng một đoạn Node áp lại các quy tắc ghi trên trang tham chiếu. Lưu thành <code>01-budget-check.mjs</code> cạnh <code>budget.json</code>, rồi chạy <code>node 01-budget-check.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';

const template = JSON.parse(readFileSync(new URL('./budget.json', import.meta.url), 'utf8'));
const budget = template.resources[0].properties;
const params = { contactEmail: 'you@example.com', startDate: '2026-12-01', amount: 5 };
// "[parameters('x')]" -&gt; value of x (the only template expression this script understands)
const value = (v) =&gt; {
  const m = typeof v === 'string' &amp;&amp; v.match(/^&#92;[parameters&#92;('(&#92;w+)'&#92;)&#92;]$/);
  return m ? params[m[1]] : v;
};

function problems(b, startDate) {
  const out = [];
  const list = Object.entries(b.notifications ?? {});
  if (!startDate.endsWith('-01')) out.push(&#96;startDate &#36;{startDate}: phải là ngày 1 của tháng&#96;);
  if (list.length === 0) out.push('không có notification: ngân sách sẽ im lặng');
  if (list.length &gt; 5) out.push(&#96;&#36;{list.length} notification: tối đa 5&#96;);
  for (const [name, n] of list) {
    if (!n.contactEmails?.length) out.push(&#96;&#36;{name}: thiếu contactEmails&#96;);
    if (!Number.isInteger(n.threshold) || n.threshold &lt; 0 || n.threshold &gt; 1000)
      out.push(&#96;&#36;{name}: threshold &#36;{n.threshold} phải là số nguyên 0..1000 (đơn vị %)&#96;);
  }
  return out;
}

function fired(b, actual, forecast) {
  const amount = value(b.amount);
  const compare = { EqualTo: (x, t) =&gt; x === t, GreaterThan: (x, t) =&gt; x &gt; t, GreaterThanOrEqualTo: (x, t) =&gt; x &gt;= t };
  return Object.entries(b.notifications)
    .filter(([, n]) =&gt; n.enabled)
    .filter(([, n]) =&gt; compare[n.operator](((n.thresholdType === 'Forecasted' ? forecast : actual) / amount) * 100, n.threshold))
    .map(([name]) =&gt; name);
}

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/templates/microsoft.consumption/budgets');
console.log('1) budget.json:', problems(budget, params.startDate).join('; ') || 'ĐẠT');

const broken = structuredClone(budget);
broken.notifications.actual50.threshold = 0.5;
broken.notifications.actual90.contactEmails = [];
console.log('2) bản cố ý làm hỏng:');
for (const p of problems(broken, '2026-12-08')) console.log('   -', p);
console.log('3) bản không có notification:', problems({ ...budget, notifications: {} }, params.startDate).join('; '));

console.log(&#96;4) ngân sách &#36;{value(budget.amount)} — cảnh báo nào kêu?&#96;);
for (const [actual, forecast] of [[1, 3], [1, 12], [3, 6], [6, 20]]) {
  console.log(&#96;   đã tiêu &#36;{actual}, dự báo cuối tháng &#36;{String(forecast).padStart(2)} -&gt; &#36;{fired(budget, actual, forecast).join(', ') || '(im lặng)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/templates/microsoft.consumption/budgets
1) budget.json: ĐẠT
2) bản cố ý làm hỏng:
   - startDate 2026-12-08: phải là ngày 1 của tháng
   - actual50: threshold 0.5 phải là số nguyên 0..1000 (đơn vị %)
   - actual90: thiếu contactEmails
3) bản không có notification: không có notification: ngân sách sẽ im lặng
4) ngân sách 5 — cảnh báo nào kêu?
   đã tiêu 1, dự báo cuối tháng  3 -&gt; (im lặng)
   đã tiêu 1, dự báo cuối tháng 12 -&gt; forecast100
   đã tiêu 3, dự báo cuối tháng  6 -&gt; actual50, forecast100
   đã tiêu 6, dự báo cuối tháng 20 -&gt; actual50, actual90, forecast100</div>
<p>Đọc dòng 4: tiêu 1, dự báo 12 trên ngân sách 5 thì chỉ ngưỡng dự báo kêu — nó báo <em>trước</em> khi tiền bị tiêu. Mô phỏng này bỏ qua mọi độ trễ, bộ lọc và chuyện Azure dự báo bằng cách nào.</p>
<p>Gửi lên tài khoản thật sau khi đã <code>az login</code> (Bước 3). Chọn <strong>một</strong> trong hai đường, portal hoặc tệp, để khỏi có hai ngân sách trùng việc. <code>startDate</code> là ngày 1 của tháng hiện tại. <code>what-if</code> là xem trước thay đổi mà chưa làm.</p>
<pre><code class="language-bash"># xem trước, chưa thay đổi gì
az deployment sub what-if --location southeastasia --template-file budget.json &#92;
  --parameters contactEmail=&lt;your-email&gt; startDate=&lt;yyyy-mm-01&gt; amount=5

# tạo thật
az deployment sub create --name budget-labflow --location southeastasia --template-file budget.json &#92;
  --parameters contactEmail=&lt;your-email&gt; startDate=&lt;yyyy-mm-01&gt; amount=5

# kiểm lại (nhóm lệnh consumption đang ở bản xem trước)
az consumption budget list --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> <code>what-if</code> liệt kê một tài nguyên ngân sách sẽ được tạo (nếu bạn đã tạo bằng portal cùng tên thì nó báo thay đổi thay vì tạo mới); <code>create</code> kết thúc không lỗi; danh sách có <code>budget-labflow</code>. <strong>Đạt khi:</strong> mở ngân sách trên portal thấy đủ ba ngưỡng và đúng email. Đơn vị của <code>amount</code> là tiền thanh toán của tài khoản: 5 USD và 5 nghìn đồng khác nhau xa, hãy xem ký hiệu tiền trên portal rồi mới chọn số.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi tạo ngân sách bằng một lệnh rồi, yên tâm".</strong> Azure CLI có lệnh <code>az consumption budget create</code>, nhưng phần trợ giúp của bản 2.93.0 không có tuỳ chọn nào để khai email hay ngưỡng cảnh báo. Ngân sách tạo kiểu đó có con số mà không có chuông. Tránh: dùng portal hoặc template có <code>notifications</code>, rồi mở lại để nhìn thấy người nhận.</p></div>
<p>Kiểm chứng bằng chính trợ giúp của lệnh (chạy thật ở máy soạn, thư mục cấu hình rỗng, không đăng nhập). Bạn tự chạy: <code>az consumption budget create --help</code>.</p>
<div class="out">$ az version --query '"azure-cli"' -o tsv
2.93.0

$ az consumption budget create --help
Arguments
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
    --resource-group-filter    : Space-separated list of resource groups to filter on.

tuỳ chọn về email/ngưỡng cảnh báo tìm thấy: 0</div>
<p>Đọc khối trên cho đúng: dòng cuối <code>tuỳ chọn về email/ngưỡng cảnh báo tìm thấy: 0</code> <strong>không phải</strong> của Azure CLI. Đó là dòng đếm thêm do script soạn bài in ra sau khi dò tên tuỳ chọn trong phần Arguments. Bạn chạy <code>--help</code> sẽ không thấy dòng này; hãy tự đọc danh sách Arguments và xác nhận không có tuỳ chọn nào cho email hay ngưỡng. Script cũng đã cắt bớt các phần khác của trợ giúp.</p>

<h3>Bước 3 — Cài Azure CLI</h3>
<p>Azure CLI là lệnh <code>az</code>. Lệnh cài theo trang chính thức (đọc 08/12/2026):</p>
<pre><code class="language-bash"># macOS (Homebrew)
brew update &amp;&amp; brew install azure-cli

# Windows (PowerShell hoặc cmd), xong thì mở lại cửa sổ terminal
winget install --exact --id Microsoft.AzureCLI

# Linux: làm theo trang cài đặt cho đúng bản phân phối, rồi kiểm
az version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài thêm phần mềm) — trên máy bạn, cần thấy:</strong> <code>az version</code> in một khối JSON có dòng <code>azure-cli</code>. <strong>Đạt khi:</strong> số bản từ 2.76 trở lên (mức trang MFA yêu cầu). Máy soạn đang có 2.93.0; trang cài đặt lúc đọc ghi bản hiện hành 2.94.1. Với Linux, nếu trang đưa cách "tải script rồi chạy bằng sudo", hãy tải về và đọc script trước.</p></div>

<h3>Chạy thử từng bước — đăng nhập và chọn subscription</h3>
<p>Trước khi gõ, đọc trợ giúp. Đây là hai tuỳ chọn hay dùng của <code>az login</code>, in từ máy soạn:</p>
<div class="out">$ az login --help   (hai tuỳ chọn hay dùng)
    --tenant -t                              : The Microsoft Entra tenant, must be provided when
                                               using a service principal.
    --use-device-code                        : Use device code flow. Azure CLI will also use this if
                                               it can't launch a browser, e.g. in remote SSH or
                                               Cloud Shell.</div>
<p><code>--tenant</code> dùng khi tài khoản của bạn nằm ở nhiều tenant (ví dụ được khách mời vào). <code>--use-device-code</code> là đăng nhập bằng mã: terminal in một mã, bạn nhập mã đó trên trình duyệt ở máy khác. Rồi tới việc thật:</p>
<pre><code class="language-bash">az login                      # macOS/Linux mở trình duyệt; Windows mở hộp đăng nhập của hệ điều hành
az account list --output table
az account set --subscription "&lt;subscription-name-or-id&gt;"
az account show --query "{name:name, tenant:tenantId, user:user.name}" --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure) — trên máy bạn, cần thấy:</strong> nếu có nhiều subscription, <code>az login</code> hỏi bạn chọn; <code>list</code> có một dòng được đánh dấu mặc định; <code>show</code> in đúng tên subscription học, đúng tenant, đúng tài khoản của bạn. <strong>Đạt khi:</strong> bạn đọc to được ba giá trị đó và chúng đúng. Xong buổi trên máy dùng chung thì <code>az logout</code>.</p></div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">az login</div><div class="lz-nsub">Chứng minh bạn là ai. CLI giữ phiên đăng nhập trên máy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Subscription đang chọn</div><div class="lz-nsub">"Đích mặc định" của mọi lệnh sau, cho tới khi bạn đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">az group create …</div><div class="lz-nsub">Chạy vào đích đó. Đích sai thì tạo nhầm nơi, tính tiền nhầm người.</div></div></div>
</div>
<p><strong>Nếu bạn quên xem đích thì sao?</strong> Máy của người đi làm thường có subscription của công ty lẫn của cá nhân. Một lệnh tạo thử chạy nhầm sang subscription khách là chuyện phải viết báo cáo. Script chốt đích <code>check-target.sh</code> đã viết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">bài Bắt đầu (2/2)</a>.</p>

<h3>Góc kẻ xấu: mã đăng nhập thiết bị (Storm-2372)</h3>
<p>Đăng nhập bằng mã tiện cho máy không có trình duyệt, và cũng bị lợi dụng. Blog Microsoft Threat Intelligence ngày 13/02/2025 mô tả nhóm họ đặt tên Storm-2372, hoạt động từ 08/2024: kẻ tấn công <em>tự</em> tạo một mã thiết bị thật, rồi lừa nạn nhân nhập mã đó vào trang đăng nhập thật (mồi nhử là thư mời họp Teams giả). Nạn nhân đăng nhập xong, kẻ tấn công nhận được token (thẻ phiên làm việc).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Kẻ xấu</span><span class="lz-t">Xin mã thiết bị</span><span class="lz-d">Mã thật, do dịch vụ đăng nhập cấp cho phiên của hắn.</span></div>
  <div class="lz-step"><span class="lz-k">Mồi</span><span class="lz-t">Gửi mã cho nạn nhân</span><span class="lz-d">Giả làm lời mời họp từ người có uy tín.</span></div>
  <div class="lz-step"><span class="lz-k">Nạn nhân</span><span class="lz-t">Nhập mã trên trang thật, qua cả MFA</span><span class="lz-d">Tên miền đúng nên không nghi ngờ.</span></div>
  <div class="lz-step"><span class="lz-k">Hậu quả</span><span class="lz-t">Kẻ xấu cầm token</span><span class="lz-d">Đọc được thư, dữ liệu mà tài khoản đó đọc được.</span></div>
</div>
<p><strong>Bài học:</strong> chỉ nhập mã mà <em>chính bạn</em> vừa tạo ra trên terminal của mình. Ai gửi mã cho bạn qua chat hay email là dấu hiệu lừa. Phía quản trị, Microsoft khuyên chặn device code flow bằng Conditional Access (luật điều kiện đăng nhập) ở mọi nơi có thể. Bản cập nhật 31/07/2026 của bài blog đánh giá Storm-2372 là một nhánh của Midnight Blizzard, nhóm đứng sau sự cố Microsoft công bố tháng 1/2024, sẽ học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>.</p>

<h3>Bước 4 — Resource group riêng cho lab, và lệnh xoá an toàn</h3>
<p>Resource group là đơn vị vòng đời: xoá nhóm thì mọi tài nguyên bên trong bị xoá theo. Vì thế mỗi lab một nhóm, tên bắt đầu bằng <code>rg-labflow-</code>, có tag (nhãn khoá=giá trị) ghi chủ và môi trường.</p>
<pre><code class="language-bash">az group create --name rg-labflow-lab --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=lab budget=learning
az group show --name rg-labflow-lab --query "{name:name, location:location, tags:tags}"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> nhóm ở <code>southeastasia</code> (Singapore) với đúng ba tag. <strong>Đạt khi:</strong> <code>group show</code> in lại ba tag. Một resource group rỗng chỉ là chỗ chứa; tiền phát sinh từ tài nguyên bạn đặt vào.</p></div>
<table>
<thead><tr><th>Điều hay tưởng</th><th>Theo tài liệu</th></tr></thead>
<tbody>
<tr><td>Tag của nhóm tự dính xuống tài nguyên</td><td>Không. Tài nguyên không kế thừa tag của resource group hay subscription; muốn lan xuống thì dùng Azure Policy.</td></tr>
<tr><td>Tài nguyên phải cùng region (vùng địa lý) với nhóm</td><td>Không bắt buộc; Microsoft khuyên để cùng nơi.</td></tr>
<tr><td>Xoá nhầm thì khôi phục được</td><td>Xoá resource group không hoàn tác được. Một số loại tài nguyên có soft delete (xoá mềm, còn lấy lại được) — đừng trông vào đó.</td></tr>
<tr><td><code>az group update --tags</code> chỉ thêm nhãn</td><td><strong>Không, lệnh này thay toàn bộ tag</strong> (có thể làm mất <code>environment=lab</code> mà <code>lab-down.sh</code> cần). Muốn thêm: <code>az tag update --resource-id &lt;id của group&gt; --operation Merge --tags key=value</code>.</td></tr>
</tbody>
</table>
<p>Ví dụ: nhóm đang có <code>owner</code>, <code>environment=lab</code>, <code>budget</code>. Chạy <code>az group update --name rg-labflow-lab --tags course=azure</code> thì nhóm chỉ còn <code>course=azure</code>, và lần sau <code>lab-down.sh</code> dừng lại vì không thấy <code>environment=lab</code>. Cách thêm đúng:</p>
<pre><code class="language-bash"># lấy id đầy đủ của group
id=$(az group show --name rg-labflow-lab --query id --output tsv)
# thêm một nhãn, giữ các nhãn cũ (trùng tên khoá thì giá trị mới đè lên)
az tag update --resource-id "$id" --operation Merge --tags course=azure
az group show --name rg-labflow-lab --query tags</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> lệnh cuối in bốn tag: ba tag cũ và <code>course</code>. <strong>Đạt khi:</strong> <code>environment</code> vẫn là <code>lab</code>.</p></div>
<p>Lệnh xoá là lệnh nguy hiểm nhất trong bài. Xem trợ giúp thật của nó:</p>
<div class="out">$ az group delete --help
Arguments
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.
    --force-deletion-types -f                : The resource types you want to force delete.  Allowed
                                               values: Microsoft.Compute/virtualMachineScaleSets,
                                               Microsoft.Compute/virtualMachines,
                                               Microsoft.Databricks/workspaces.
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.</div>
<p><code>--yes</code> bỏ câu hỏi xác nhận. Khi gõ tay, <strong>đừng</strong> dùng nó. Bọc lệnh xoá bằng ba chốt: đúng tiền tố tên, nhóm có tồn tại, tag <code>environment</code> là <code>lab</code>. Lưu thành <code>lab-down.sh</code> (macOS/Linux; trên Windows chạy trong Git Bash hoặc WSL), rồi <code>chmod +x lab-down.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

group="&#36;{1:?usage: lab-down.sh &lt;resource-group&gt;}"

if [[ "$group" != rg-labflow-* ]]; then
  echo "STOP: '$group' does not start with rg-labflow-" &gt;&amp;2
  exit 1
fi
if [[ "$(az group exists --name "$group")" != "true" ]]; then
  echo "OK: '$group' does not exist, nothing to delete"
  exit 0
fi
env_tag="$(az group show --name "$group" --query tags.environment --output tsv)"
if [[ "$env_tag" != "lab" ]]; then
  echo "STOP: '$group' has tag environment='$env_tag', expected 'lab'" &gt;&amp;2
  exit 1
fi
az resource list --resource-group "$group" --output table
az group delete --name "$group"</code></pre>
<p><strong>Dùng WSL thì lưu ý:</strong> WSL là một môi trường Linux riêng. <code>az</code> bạn cài bằng winget và phiên đăng nhập ở Windows không phải là của nó. Hãy cài Azure CLI <em>bên trong</em> WSL theo <a href="https://learn.microsoft.com/en-us/cli/azure/install-azure-cli-linux" target="_blank" rel="noopener">trang cài đặt cho Linux</a>, rồi <code>az login</code> và <code>az account set</code> lại ở đó. Gõ <code>which az</code>: nếu đường dẫn bắt đầu bằng <code>/mnt/c/</code> thì bạn đang gọi nhầm bản của Windows. Không muốn cài hai lần thì dùng Git Bash.</p>
<p>Máy soạn không có tài khoản Azure, nên script được thử với một <code>az</code> giả trả lời theo biến môi trường. Phần <code>shellcheck</code> (trình soát lỗi script) là chạy thật:</p>
<div class="out">$ shellcheck lab-down.sh  -&gt; exit 0
MÔ PHỎNG (az giả, không phải Azure CLI thật) — chỉ thử các chốt chặn của script

$ ./lab-down.sh rg-client-prod
STOP: 'rg-client-prod' does not start with rg-labflow-
exit 1

$ ./lab-down.sh rg-labflow-prod
STOP: 'rg-labflow-prod' has tag environment='prod', expected 'lab'
exit 1

$ ./lab-down.sh rg-labflow-old
OK: 'rg-labflow-old' does not exist, nothing to delete
exit 0

$ ./lab-down.sh rg-labflow-lab
(fake) resource list of the group
(fake) az group delete would run now
exit 0</div>
<p>Ba trong bốn trường hợp không đi tới lệnh xoá. Trên tài khoản thật, trường hợp cuối sẽ liệt kê tài nguyên rồi <code>az group delete</code> hỏi bạn lần nữa.</p>

<h3>Bước 5 — Tổ chức Azure DevOps và project LabFlow</h3>
<p>Azure DevOps là bộ công cụ làm việc nhóm, tách khỏi Azure. Cấu trúc của nó:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Organization (tổ chức)</span><span class="lz-v">Địa chỉ dev.azure.com/&lt;tên&gt;; người dùng, thanh toán, máy chạy pipeline.</span></div>
  <div class="lz-layer"><span class="lz-k">Project LabFlow</span><span class="lz-v">Một dự án, một ranh giới quyền.</span></div>
  <div class="lz-layer"><span class="lz-k">Boards · Repos · Pipelines · Artifacts · Test Plans</span><span class="lz-v">Bảng việc, kho mã, đường ống build/deploy, kho gói, quản lý kiểm thử.</span></div>
</div>
<p>Theo trang tạo tổ chức (đọc 08/12/2026), <strong>cần một Azure subscription đang hoạt động để tạo tổ chức mới</strong>. Các bước: đăng nhập Azure DevOps bằng đúng tài khoản ở Bước 1 → New organization → nhập tên, chọn khu vực lưu dữ liệu, chọn subscription để tính tiền → Continue. Trong tổ chức, bấm New project → tên <code>LabFlow</code>, Private (riêng tư), Git, quy trình Agile (loại work item — phiếu việc — sẽ học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">bài 8.1</a>). Dự án công khai (public) đã ngừng cho tạo mới.</p>
<p>Tên có luật. Thử trước cho khỏi bị từ chối — lưu thành <code>03-names.mjs</code> và đổi danh sách tên thành tên bạn định dùng:</p>
<pre><code class="language-javascript">// Naming rules from learn.microsoft.com (create-organization, create-project), read 2026-12-08
const orgRule = (s) =&gt; /^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(s) &amp;&amp; s.length &lt; 50;
const FORBIDDEN = '/:&#92;&#92;~&amp;%;@&#92;'"?&lt;&gt;|#$*}{,+=[]';
const projectRule = (s) =&gt;
  s.length &gt; 0 &amp;&amp; s.length &lt;= 64 &amp;&amp;
  ![...s].some((c) =&gt; FORBIDDEN.includes(c)) &amp;&amp;
  !s.startsWith('_') &amp;&amp; !s.startsWith('.') &amp;&amp; !s.endsWith('.');

console.log('MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc đặt tên theo learn.microsoft.com/azure/devops');
for (const name of ['cuong-labflow', 'cường-lab', 'labflow_dev', '-labflow'])
  console.log(&#96;organization &#36;{name.padEnd(14)} &#36;{orgRule(name) ? 'được' : 'KHÔNG'}&#96;);
for (const name of ['LabFlow', 'LabFlow: FPTU', '_labflow', 'LabFlow.'])
  console.log(&#96;project      &#36;{name.padEnd(14)} &#36;{projectRule(name) ? 'được' : 'KHÔNG'}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc đặt tên theo learn.microsoft.com/azure/devops
organization cuong-labflow  được
organization cường-lab      KHÔNG
organization labflow_dev    KHÔNG
organization -labflow       KHÔNG
project      LabFlow        được
project      LabFlow: FPTU  KHÔNG
project      _labflow       KHÔNG
project      LabFlow.       KHÔNG</div>
<p>Tên tổ chức không nhận chữ có dấu hay dấu gạch dưới. Bên thứ ba vẫn có thể đã lấy mất tên bạn chọn; mô phỏng không biết điều đó.</p>
<p>Làm bằng dòng lệnh cũng được (tổ chức thì <strong>phải</strong> tạo trên web; project thì tạo bằng lệnh được):</p>
<pre><code class="language-bash">az extension add --name azure-devops
az devops configure --defaults organization=https://dev.azure.com/&lt;your-org&gt;
az devops project create --name LabFlow --process Agile --source-control git --visibility private
az devops configure --defaults project=LabFlow
az devops project show --project LabFlow --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài phần mở rộng azure-devops và không có tổ chức) — trên máy bạn, cần thấy:</strong> project <code>LabFlow</code> hiện trong tổ chức. Nếu bạn đã tạo bằng web thì bỏ dòng <code>project create</code>. Nếu lệnh báo không xác thực được, trang CLI của Azure DevOps cho phép đăng nhập bằng PAT (personal access token — chuỗi bí mật thay mật khẩu): đặt hạn ngắn, quyền hẹp, không bao giờ ghi vào tệp trong repo. <strong>Đạt khi:</strong> mở <code>dev.azure.com/&lt;your-org&gt;/LabFlow</code> thấy menu Boards, Repos, Pipelines.</p></div>

<h3>Kiểm máy chạy pipeline — chỗ hay kẹt nhất</h3>
<p>Pipeline (đường ống tự động) cần một agent (máy chạy lệnh). Hạn mức miễn phí theo trang tài liệu (đọc 08/12/2026): năm người dùng mức Basic; một job song song trên máy Microsoft, mỗi lần tối đa 60 phút, 1.800 phút mỗi tháng; một job trên agent tự host (máy của bạn); 2 GiB cho Azure Artifacts. Suất máy Microsoft chỉ có sau khi tổ chức đã cấu hình thanh toán với một subscription hợp lệ.</p>
<div class="callout danger"><p>Trang cấu hình thanh toán ghi Azure DevOps <strong>không hỗ trợ Azure Free Trial</strong> để mua dịch vụ, trong khi trang hỏi đáp lại kể "trial" trong nhóm dùng để tạo tổ chức. Hệ quả có thể gặp: tạo được tổ chức nhưng chưa có suất máy Microsoft. Hai đường: dùng agent tự host (<a href="/courses/azure-devops/learn?lessonSlug=azd-9-3-agent">bài 9.3</a>), hoặc nâng lên pay-as-you-go — nhưng nhớ nâng cấp là <strong>mất spending limit</strong>, ngân sách chỉ còn là chuông. Vào Organization settings → Pipelines → Parallel jobs để xem mình đang có gì.</p></div>
<p>Pipeline nhỏ nhất để thử. Lưu thành <code>azure-pipelines.yml</code>:</p>
<pre><code class="language-yaml">trigger: none

pool:
  vmImage: ubuntu-24.04

steps:
  - script: echo "LabFlow agent OK"
    displayName: Check that an agent is available</code></pre>
<p>Kiểm thụt lề bằng <code>05-yaml.mjs</code> trước khi đẩy lên (chạy thật ở máy soạn):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const doc = yaml.load(readFileSync(new URL('./azure-pipelines.yml', import.meta.url), 'utf8'));
console.log('top-level keys:', Object.keys(doc).join(', '));
console.log('trigger:', doc.trigger, '| image:', doc.pool.vmImage, '| steps:', doc.steps.length);</code></pre>
<div class="out">top-level keys: trigger, pool, steps
trigger: none | image: ubuntu-24.04 | steps: 1</div>
<p>Đọc được YAML chưa có nghĩa Azure Pipelines chấp nhận mọi khoá. Chạy thật: commit tệp vào repo của LabFlow, vào Pipelines → New pipeline → Azure Repos Git → chọn repo → dùng tệp YAML sẵn có → Run.</p>
<p><strong>Trước khi clone: Git đăng nhập Azure Repos bằng gì?</strong> <code>az login</code> ở Bước 3 không tự đăng nhập cho Git trong các lệnh dưới đây, và mật khẩu tài khoản Microsoft <strong>không dùng được</strong> khi Git hỏi mật khẩu. Chọn một trong hai cách:</p>
<table>
<thead><tr><th>Cách</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td>Git Credential Manager (GCM, trình giữ thông tin đăng nhập cho Git) — nên dùng</td><td>Windows: đi kèm Git for Windows. macOS: cài riêng, <code>brew install --cask git-credential-manager</code>. Linux: cài riêng (.deb hoặc tarball) và cấu hình nơi cất theo hướng dẫn của GCM. Khi clone, trình duyệt mở ra để bạn đăng nhập đúng tài khoản có quyền vào tổ chức.</td></tr>
<tr><td>PAT (chuỗi bí mật thay mật khẩu)</td><td>Trong Azure DevOps: User settings → Personal access tokens → New Token. Chỉ cho đúng tổ chức này, quyền Code (Read &amp; write), hạn ngắn. Dán vào ô mật khẩu khi Git hỏi; <strong>không</strong> dán vào URL hay bất cứ tệp nào.</td></tr>
</tbody>
</table>
<p>Xem thêm <a href="https://learn.microsoft.com/en-us/azure/devops/repos/git/set-up-credential-managers" target="_blank" rel="noopener">cách cài Git Credential Manager</a>. Nếu trước đó Git đã nhớ một mật khẩu sai, xoá mục <code>dev.azure.com</code> trong kho mật khẩu của hệ điều hành (macOS: Keychain Access; Windows: Credential Manager) rồi thử lại.</p>
<pre><code class="language-bash">git clone https://dev.azure.com/&lt;your-org&gt;/LabFlow/_git/LabFlow
cp azure-pipelines.yml LabFlow/
cd LabFlow
git add azure-pipelines.yml
git commit -m "chore: check pipeline agent"
git push -u origin HEAD
cd ..</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> lần chạy có một bước in <code>LabFlow agent OK</code>. Nếu lỗi nói tổ chức chưa được cấp job song song, đó là chuyện suất máy ở trên chứ không phải YAML sai. <strong>Đạt khi:</strong> lần chạy xanh, hoặc bạn chỉ ra được đúng lý do chưa có agent và đường sẽ đi.</p></div>

<h3>Dọn lab và cái gì còn lại</h3>
<pre><code class="language-bash">./lab-down.sh rg-labflow-lab
az group exists --name rg-labflow-lab
az group list --output table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> <code>az group delete</code> hỏi xác nhận; sau đó <code>exists</code> trả <code>false</code>. Danh sách còn lại có thể có nhóm do dịch vụ tự tạo — đọc kỹ trước khi đụng. <strong>Đạt khi:</strong> không còn nhóm <code>rg-labflow-*</code> nào bạn không định giữ.</p></div>
<p>Giữ lại: ngân sách (nó ở cấp subscription, xoá resource group không đụng tới), tổ chức Azure DevOps và project. Muốn bỏ tổ chức: gỡ thanh toán, rồi Organization settings → Overview → Delete; theo tài liệu còn khôi phục được trong 28 ngày.</p>

<h3>Với cuongthai.com thì sao — khi nào chưa cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS (máy chủ ảo thuê trọn gói). Tiền VPS cố định theo tháng nên không cần "chuông ngân sách" kiểu cloud, và không có resource group vì chỉ có một máy. Nhưng nó đã có thói quen cùng họ: một script deploy duy nhất với trình tự cố định, sinh ra sau hai lần hai quy trình deploy đua nhau (03/07 và 06/07/2026). <code>lab-down.sh</code> cũng là ý đó: việc nguy hiểm đi qua một cửa có chốt.</p>
<p>Ngân sách và resource group đáng giá khi tiền tính theo mức dùng, có nhiều người cùng tạo tài nguyên, hoặc cần xoá trọn một môi trường thử. Với một trang cá nhân đang ổn trên VPS, chuyển lên Azure chỉ để "cho giống công ty" là không cần.</p>
<div class="note-ct"><p>Chốt chi phí cho phần AI của cuongthai.com cũng theo tư duy này: trần tiền theo ngày hai mức, và việc chạy nền mặc định tắt. Khác biệt lớn: trần đó <em>cắt</em> được, còn Budget của Azure chỉ <em>báo</em>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường không tạo subscription hay tổ chức. Bạn được mời vào tenant của khách với quyền Reader hoặc Contributor ở một resource group.</li>
<li>Ngân sách đặt theo subscription (đôi khi theo resource group), người nhận là một nhóm thư của đội chứ không phải một người.</li>
<li>Mọi resource group có tag chủ sở hữu, môi trường, mã chi phí; policy (luật tự động) chặn hoặc nhắc khi thiếu — <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>.</li>
<li>Quyền gán cho nhóm, không gán lẻ từng người. Máy và pipeline dùng managed identity hoặc workload identity federation (danh tính không cần cất mật khẩu).</li>
<li>Ngân sách, nhóm, quyền được viết thành Bicep hoặc Terraform và đi qua pull request (đề nghị gộp mã, có người duyệt).</li>
</ul>
<p>Tuần đầu của bạn thường là: cài <code>az</code>, đăng nhập đúng tenant, xin được quyền xem, và đọc tag để biết cái gì của ai.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "Có một subscription mới, em làm gì đầu tiên?"</strong><br>Trả lời mẫu: bật MFA, đặt budget có ngưỡng và người nhận, kiểm đúng tenant và subscription, rồi mới tạo resource group có tag.<br>Hỏi tiếp: "Vì sao ngân sách trước?" — vì dữ liệu chi phí trễ, chuông phải có sẵn trước khi tiền chạy.<br>Lỗi hay gặp: nói "tạo máy ảo" hoặc quên người nhận cảnh báo.</p>
<p><strong>2. (Intern/fresher) "Resource group là gì?"</strong><br>Trả lời mẫu: hộp chứa logic cho các tài nguyên chung vòng đời; mỗi tài nguyên như web app, VM, storage thuộc đúng một nhóm (một số thứ như budget có thể đặt ở cấp subscription); xoá nhóm là xoá tất cả; có thể gán quyền ở cấp nhóm.<br>Hỏi tiếp: "Tag của nhóm có xuống tài nguyên không?" — không, cần Azure Policy.<br>Lỗi hay gặp: nói resource group là mạng, hoặc là region.</p>
<p><strong>3. (1–2 năm) "Đặt budget rồi mà hoá đơn vẫn vọt, vì sao, em làm gì?"</strong><br>Trả lời mẫu: budget không dừng tài nguyên và có độ trễ; kiểm người nhận, tìm tài nguyên theo tag và nhóm, tắt đúng cách, rồi thêm cảnh báo dự báo, action group (nhóm hành động tự động) và quy trình dọn.<br>Hỏi tiếp: "Vì sao không tự động xoá hết khi vượt?" — có thể giết production; tự động hoá chỉ nên áp cho môi trường thử.<br>Lỗi hay gặp: tin budget là hạn mức cứng.</p>
<p><strong>4. (3+ năm) "Làm sao để một đội mười người không để lại tài nguyên vô chủ?"</strong><br>Trả lời mẫu: tách subscription hoặc resource group theo môi trường, quyền theo nhóm ở phạm vi hẹp, policy bắt tag, hạ tầng qua mã và pipeline, kiểm kê định kỳ, lock cho thứ không được xoá.<br>Hỏi tiếp: "Vì sao không chỉ viết quy định?" — quy định không chặn được lệnh gõ nhầm.<br>Lỗi hay gặp: chỉ trả lời bằng công cụ, không nói ai chịu trách nhiệm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-budget-check.mjs</code>. Đổi <code>amount</code> trong biến <code>params</code> thành 10, đoán dòng nào ở mục 4 sẽ đổi, rồi chạy lại.</li>
<li>Tạo ngân sách thật (portal hoặc <code>budget.json</code>), chụp màn hình trang có ba ngưỡng và người nhận.</li>
<li><code>az login</code>, chọn subscription, tạo <code>rg-labflow-lab</code> có ba tag.</li>
<li>Chạy <code>./lab-down.sh rg-labflow-lab</code>, đọc danh sách, đồng ý xoá.</li>
<li>Tạo tổ chức và project <code>LabFlow</code>; ghi vào sổ: tên tổ chức, loại gói Azure, có suất máy chạy pipeline hay chưa.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 dòng "đã tiêu 3, dự báo cuối tháng  6" chuyển thành <code>(im lặng)</code>; bước 2 có ảnh chụp (nếu gói của bạn không hỗ trợ Budgets: ghi lại số dư tín dụng và lý do); <code>az group exists --name rg-labflow-lab</code> trả <code>false</code>; trang project LabFlow mở được.</p></div>
<p>Bài kế: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-2-lab">0.2 — Lab chương 0 và mốc dự án 0</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Subscription (gói đăng ký)</span><span class="v">Đơn vị tính tiền và chứa resource group.</span></div>
<div class="kv"><span class="k">Budget (ngân sách)</span><span class="v">Con số theo kỳ kèm ngưỡng gửi cảnh báo; không dừng tài nguyên.</span></div>
<div class="kv"><span class="k">Spending limit (phanh chi tiêu)</span><span class="v">Giới hạn theo tín dụng ở các gói có tín dụng; pay-as-you-go không có.</span></div>
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Hộp chứa theo vòng đời; xoá hộp là xoá hết.</span></div>
<div class="kv"><span class="k">Tag (nhãn)</span><span class="v">Cặp khoá=giá trị; không tự kế thừa xuống tài nguyên.</span></div>
<div class="kv"><span class="k">Device code flow (đăng nhập bằng mã thiết bị)</span><span class="v">Nhập mã ở trình duyệt khác; chỉ nhập mã do chính mình tạo.</span></div>
<div class="kv"><span class="k">Organization (tổ chức Azure DevOps)</span><span class="v">Cấp cao nhất, chứa các project.</span></div>
<div class="kv"><span class="k">Agent (máy chạy pipeline)</span><span class="v">Máy của Microsoft hoặc của bạn thực thi các bước.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thứ tự: MFA → ngân sách → CLI và đúng subscription → resource group → Azure DevOps → dọn.</li>
<li>Ngân sách phải có người nhận và ngưỡng; nó báo chậm và không tắt gì.</li>
<li><code>az consumption budget create</code> không có tuỳ chọn khai cảnh báo, hãy dùng portal hoặc template.</li>
<li>Mỗi lab một resource group có tag; xoá là không hoàn tác, nên có chốt trước lệnh xoá.</li>
<li>Không nhập mã thiết bị do người khác gửi.</li>
<li>Tạo tổ chức Azure DevOps cần subscription; suất máy Microsoft miễn phí còn phụ thuộc cấu hình thanh toán.</li>
</ul>

<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Azure free account</span><span class="lc-sub">Tín dụng, hạn mức miễn phí và yêu cầu thẻ theo ưu đãi hiện hành.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/free/students/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Azure for Students</span><span class="lc-sub">Điều kiện và điều khoản của gói sinh viên.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">Azure spending limit</span><span class="lc-sub">Hết tín dụng thì chuyện gì xảy ra, và phanh bị gỡ thế nào.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Tutorial: create and manage budgets</span><span class="lc-sub">Các bước trên portal, ngưỡng, độ trễ và quyền cần có.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/understand-cost-mgt-data" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Understand Cost Management data</span><span class="lc-sub">Gói nào được hỗ trợ và dữ liệu có thể trễ bao lâu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/templates/microsoft.consumption/budgets" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Template reference: Microsoft.Consumption/budgets</span><span class="lc-sub">Mọi thuộc tính của tài nguyên ngân sách.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/install-azure-cli" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Install the Azure CLI</span><span class="lc-sub">Trang cài đặt cho macOS, Windows và Linux.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli-interactively" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Sign in with the Azure CLI interactively</span><span class="lc-sub">Đăng nhập bằng trình duyệt, mã thiết bị và bộ chọn subscription.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Mandatory MFA for Azure sign-ins</span><span class="lc-sub">Cổng và công cụ nào bắt buộc MFA, từ khi nào.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2025/02/13/storm-2372-conducts-device-code-phishing-campaign/" target="_blank" rel="noopener">
  <span class="lc-ico">🎣</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Storm-2372 device code phishing</span><span class="lc-sub">Chiến dịch lừa mã thiết bị và cách phòng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete resource groups and resources</span><span class="lc-sub">Thứ tự xoá và vì sao không hoàn tác được.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Use tags to organize Azure resources</span><span class="lc-sub">Giới hạn của tag và quy tắc kế thừa.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/create-organization" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps: create an organization</span><span class="lc-sub">Điều kiện, luật đặt tên và hạn mức miễn phí.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/billing/set-up-billing-for-your-organization-vs" target="_blank" rel="noopener">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps: set up billing</span><span class="lc-sub">Subscription nào dùng để thanh toán được.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/licensing/concurrent-jobs" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Configure and pay for parallel jobs</span><span class="lc-sub">Suất job miễn phí và điều kiện để có.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/cli/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Azure DevOps CLI</span><span class="lc-sub">Phần mở rộng azure-devops, mặc định và đăng nhập.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: take over a lab subscription + 🛠 Project milestone 0|||0.2 — 🧪 Lab 0: nhận bàn giao subscription lab + 🛠 Mốc dự án 0",
      slug: "azd-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 0: tính quyền hiệu lực, tìm tài nguyên còn tốn tiền, quyết định xoá hay hỏi, che bằng chứng, nộp Mốc dự án 0 qua Azure DevOps.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Lab and project milestone</span>
<h2>Take over a lab subscription: know what may be deleted, what needs a question, and hand in the evidence for Milestone 0</h2>
<p class="lead">This lab joins the three previous lessons into one first-week task: read your own access, find what still costs money, decide whether to delete or ask, mask sensitive data and hand it in through Azure DevOps. Part A runs on your machine without an account. Parts B and C run on your own account.</p>

<h3>The situation and the task</h3>
<p>A made-up scenario. You join the LabFlow team as a DevOps intern. Your mentor writes: "The team's learning subscription (the billing unit) is a mess. By Friday afternoon tell me which resource groups can be deleted, which need their owner asked, and what is still costing money. Do not delete the wrong thing."</p>
<p>Everyday picture: cleaning the shared fridge in a rented house. A box with your name that has expired goes in the bin. A box with someone else's name: ask. A box with no name: also ask. Nobody empties the whole fridge to save time.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write the audit rules</span><span class="lz-d">Four Node functions over the fake data in <code>handover.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Work on Azure</span><span class="lz-d">Two empty resource groups, read access, collect evidence, test the delete guard.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 0</span><span class="lz-t">The card <code>moc0.yml</code></span><span class="lz-d">One page saying where you stand, what you may do and which command cleans up.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">Hand in through Azure DevOps</span><span class="lz-d">Commit to the LabFlow repo, let the pipeline run the checks again, then clean up.</span></div>
</div>

<h3>What you bring from the three previous lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in requirement</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Start here (1/2)</a></td><td>The tree tenant → management group → subscription → resource group → resource; access granted above flows down.</td><td>1, 3</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Start here (2/2)</a></td><td>Access through groups; a "Stopped" VM is still billed; alerts arrive late.</td><td>1, 2, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1 Lab setup</a></td><td>A budget with recipients; <code>rg-labflow-lab</code> with tags (labels); <code>lab-down.sh</code>; the Azure DevOps organization.</td><td>5, 7, 8</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>What you know from AWS</th><th>Used in this lab</th><th>The difference</th></tr></thead>
<tbody>
<tr><td>AWS account</td><td>Subscription</td><td>Several subscriptions can sit under one tenant (an organization's identity space).</td></tr>
<tr><td>IAM policy + attaching it to a user, group or role</td><td>Azure RBAC: role definition (which permissions the role holds) + role assignment (who, which role, at which scope)</td><td>An assignment at a parent scope is inherited by the children.</td></tr>
<tr><td>Tags and stacks for clean-up</td><td>Resource group</td><td>Deleting the group deletes every resource in it, with no undo.</td></tr>
<tr><td>AWS Budgets</td><td>Budgets in Cost Management</td><td>By default both only alert. Acting automatically takes extra configuration: AWS uses Budget Actions; Azure uses an action group that calls automation, at subscription or resource group scope. Neither is a spending cap.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — a safe account</a>: MFA, a budget alert before any resource, and a budget is not a brake. This lab does not teach it again.</p></div>

<h3>Requirements (numbered)</h3>
<ol>
<li><strong><code>rolesAt(db, scope)</code></strong>: return the roles (no duplicates, sorted alphabetically) that <code>db.me</code> has at <code>scope</code>: direct ones, ones through <code>db.myGroups</code>, and ones assigned at a parent scope.</li>
<li><strong><code>stillBilling(resource)</code></strong>: a VM stops costing compute money only when <code>powerState</code> is <code>VM deallocated</code>; a disk costs as long as it exists; an App Service plan (the machines your web apps run on) above the Free tier costs even with no app. For an unknown type return <code>true</code> — a safety convention of this lab.</li>
<li><strong><code>verdict(db, group)</code></strong>: return <code>DELETE</code>, <code>KEEP</code> or <code>ASK</code>, following the decision tree below.</li>
<li><strong><code>redact(text)</code></strong>: replace every GUID (an identifier of 8-4-4-4-12 hex characters) with <code>&lt;guid&gt;</code> and every e-mail address with <code>&lt;email&gt;</code>.</li>
<li>On your account: two resource groups with the tags <code>owner</code>, <code>environment</code>, <code>budget</code>; <code>lab-down.sh</code> must refuse a group that is not a lab group.</li>
<li>Collect evidence: account, groups, roles — masked before committing.</li>
<li>Fill in <code>moc0.yml</code> until the checker prints <code>ĐẠT</code> (Vietnamese for "passed").</li>
<li>Push to the LabFlow repo and run the pipeline, or write down why there is no agent (the machine that runs pipelines); finally clean up.</li>
</ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Name does not start with rg-labflow- ?</div><div class="lz-nsub">KEEP. Not something of this project.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tag owner missing or not you?</div><div class="lz-nsub">ASK. No tags also means "owner unknown".</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">environment is not lab?</div><div class="lz-nsub">KEEP. This lab never deletes anything outside the lab environment.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No Contributor or Owner on that group?</div><div class="lz-nsub">ASK. Reader (read only) cannot delete.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Everything else</div><div class="lz-nsub">DELETE.</div></div></div>
</div>

<h3>Starter code — run it to see how it is wrong</h3>
<p>Reuse the <code>azure-lab</code> folder built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (it has <code>package.json</code>, <code>js-yaml@4</code>, <code>lab-down.sh</code>). Create the files below in it. Node 22 or newer. All data is fake, including the names.</p>
<p><code>handover.json</code>:</p>
<pre><code class="language-json">{
  "me": "cuong",
  "myGroups": ["grp-labflow-interns"],
  "subscription": "/subscriptions/sub-learning",
  "assignments": [
    { "principal": "grp-labflow-interns", "role": "Reader",
      "scope": "/subscriptions/sub-learning" },
    { "principal": "grp-labflow-interns", "role": "Contributor",
      "scope": "/subscriptions/sub-learning/resourceGroups/rg-labflow-lab" },
    { "principal": "mentor", "role": "Owner",
      "scope": "/subscriptions/sub-learning" }
  ],
  "groups": [
    { "name": "rg-labflow-lab", "tags": { "owner": "cuong", "environment": "lab" },
      "resources": [{ "name": "plan-booking", "type": "appServicePlan", "tier": "Basic" }] },
    { "name": "rg-labflow-lab-demo", "tags": { "owner": "cuong", "environment": "lab" },
      "resources": [] },
    { "name": "rg-labflow-web", "tags": { "owner": "cuong", "environment": "prod" },
      "resources": [{ "name": "plan-web", "type": "appServicePlan", "tier": "Free" }] },
    { "name": "rg-labflow-sensor", "tags": { "owner": "minh", "environment": "lab" },
      "resources": [{ "name": "vm-sensor", "type": "vm", "powerState": "VM stopped" }] },
    { "name": "rg-labflow-tmp", "tags": null,
      "resources": [
        { "name": "vm-tmp", "type": "vm", "powerState": "VM deallocated" },
        { "name": "disk-tmp", "type": "disk" }
      ] },
    { "name": "NetworkWatcherRG", "tags": null, "resources": [] }
  ]
}</code></pre>
<p><code>NetworkWatcherRG</code> is the resource group name used by Network Watcher (the Azure network monitoring service). In this data it stands for a group that is not part of the project: leave it alone.</p>
<p><code>audit.mjs</code> — the only file you edit in Part A:</p>
<pre><code class="language-javascript">// Starter code: fill in the four functions. Do not change their names.

// Role names that user db.me has at &#96;scope&#96;: direct, through groups, and inherited from parents.
export function rolesAt(db, scope) {
  return []; // TODO 1
}

// true when the resource still costs money.
export function stillBilling(resource) {
  return false; // TODO 2
}

// 'DELETE' | 'KEEP' | 'ASK' for one resource group of the handover.
export function verdict(db, group) {
  return group.name.startsWith('rg-labflow-') ? 'DELETE' : 'KEEP'; // TODO 3
}

// Mask GUIDs and e-mail addresses before a file leaves your machine.
export function redact(text) {
  return text; // TODO 4
}</code></pre>
<p><code>check.mjs</code> — the grader with 14 cases (its messages are in Vietnamese; the numbers match the requirements). Do not edit it to turn it green:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const file = process.argv[2] ?? './audit.mjs';
const { rolesAt, stillBilling, verdict, redact } = await import(pathToFileURL(resolve(file)));
const db = JSON.parse(readFileSync(new URL('./handover.json', import.meta.url), 'utf8'));
const rg = (name) =&gt; &#96;&#36;{db.subscription}/resourceGroups/&#36;{name}&#96;;
const group = (name) =&gt; db.groups.find((g) =&gt; g.name === name);

const cases = [
  ['1a quyền qua nhóm + kế thừa', () =&gt; rolesAt(db, rg('rg-labflow-lab')), ['Contributor', 'Reader']],
  ['1b tên gần giống không phải con', () =&gt; rolesAt(db, rg('rg-labflow-lab-demo')), ['Reader']],
  ['2a VM "stopped" vẫn tốn tiền', () =&gt; stillBilling({ type: 'vm', powerState: 'VM stopped' }), true],
  ['2b VM "deallocated" thì không', () =&gt; stillBilling({ type: 'vm', powerState: 'VM deallocated' }), false],
  ['2c plan Basic không có app vẫn tốn', () =&gt; stillBilling({ type: 'appServicePlan', tier: 'Basic' }), true],
  ['2d loại lạ: coi là còn tốn', () =&gt; stillBilling({ type: 'somethingNew' }), true],
  ['3a lab của mình, có quyền ghi', () =&gt; verdict(db, group('rg-labflow-lab')), 'DELETE'],
  ['3b chỉ có Reader thì phải hỏi', () =&gt; verdict(db, group('rg-labflow-lab-demo')), 'ASK'],
  ['3c environment=prod thì giữ', () =&gt; verdict(db, group('rg-labflow-web')), 'KEEP'],
  ['3d đồ của người khác thì hỏi', () =&gt; verdict(db, group('rg-labflow-sensor')), 'ASK'],
  ['3e không tag (null) thì hỏi', () =&gt; verdict(db, group('rg-labflow-tmp')), 'ASK'],
  ['3f nhóm ngoài dự án thì giữ', () =&gt; verdict(db, group('NetworkWatcherRG')), 'KEEP'],
  ['4a che GUID', () =&gt; redact('id 11111111-2222-3333-4444-555555555555'), 'id &lt;guid&gt;'],
  ['4b che email', () =&gt; redact('user: cuong.test@example.com.'), 'user: &lt;email&gt;.'],
];

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab');
let passed = 0;
for (const [name, run, want] of cases) {
  let got;
  try { got = run(); } catch (e) { got = &#96;lỗi: &#36;{e.message}&#96;; }
  const ok = isDeepStrictEqual(got, want);
  if (ok) passed += 1;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{name}&#36;{ok ? '' : &#96;  (nhận &#36;{JSON.stringify(got)})&#96;}&#96;);
}
console.log(&#96;&#36;{passed}/&#36;{cases.length} đạt&#96;);
process.exitCode = passed === cases.length ? 0 : 1;</code></pre>
<p><code>report.mjs</code> — prints the inventory you send to your mentor:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? './audit.mjs';
const { rolesAt, stillBilling, verdict } = await import(pathToFileURL(resolve(file)));
const db = JSON.parse(readFileSync(new URL('./handover.json', import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — đọc handover.json');
for (const g of db.groups) {
  const roles = rolesAt(db, &#96;&#36;{db.subscription}/resourceGroups/&#36;{g.name}&#96;);
  const costing = g.resources.filter(stillBilling).map((r) =&gt; r.name);
  console.log(&#96;&#36;{verdict(db, g).padEnd(6)} &#36;{g.name.padEnd(20)} quyền: &#36;{roles.join('+') || '-'}&#96;);
  console.log(&#96;       còn tốn tiền: &#36;{costing.join(', ') || '(không thấy)'}&#96;);
}</code></pre>
<p>Run <code>node check.mjs ./audit.mjs</code> before changing anything. Real output from the authoring machine (macOS arm64):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
FAIL  1a quyền qua nhóm + kế thừa  (nhận [])
FAIL  1b tên gần giống không phải con  (nhận [])
FAIL  2a VM "stopped" vẫn tốn tiền  (nhận false)
PASS  2b VM "deallocated" thì không
FAIL  2c plan Basic không có app vẫn tốn  (nhận false)
FAIL  2d loại lạ: coi là còn tốn  (nhận false)
PASS  3a lab của mình, có quyền ghi
FAIL  3b chỉ có Reader thì phải hỏi  (nhận "DELETE")
FAIL  3c environment=prod thì giữ  (nhận "DELETE")
FAIL  3d đồ của người khác thì hỏi  (nhận "DELETE")
FAIL  3e không tag (null) thì hỏi  (nhận "DELETE")
PASS  3f nhóm ngoài dự án thì giữ
FAIL  4a che GUID  (nhận "id 11111111-2222-3333-4444-555555555555")
FAIL  4b che email  (nhận "user: cuong.test@example.com.")
3/14 đạt
exit 1</div>
<p>The last line <code>exit 1</code> was added by the authoring machine: it is the exit code, and anything other than 0 means "not passed". See it with <code>echo $?</code> on macOS, Linux or Git Bash. Now run <code>node report.mjs</code> ("quyền" means roles, "còn tốn tiền" means still costing, "không thấy" means none found):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc handover.json
DELETE rg-labflow-lab       quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-lab-demo  quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-web       quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-sensor    quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-tmp       quyền: -
       còn tốn tiền: (không thấy)
KEEP   NetworkWatcherRG     quyền: -
       còn tốn tiền: (không thấy)</div>
<p>Read it carefully: the starter says <strong>delete five groups</strong>, one of them <code>environment=prod</code> and one belonging to someone else. That is exactly the "clean up everything with the project prefix" script. What if it were wired to <code>az group delete --yes</code>? There is no undo button.</p>

<h3>Hints — one layer at a time, try first</h3>
<h4>Layer 1 — how to think</h4>
<ul>
<li>Access: who counts as "me"? What does a parent scope look like compared with a child scope?</li>
<li>Decision: each question in the tree is one <code>if</code> with an early <code>return</code>. Order matters.</li>
</ul>
<h4>Layer 2 — tools</h4>
<ul>
<li>Put <code>db.me</code> and <code>db.myGroups</code> into a <code>Set</code>; filter <code>db.assignments</code>.</li>
<li><code>group.tags</code> can be <code>null</code> (no tags). The <code>??</code> operator supplies a fallback.</li>
<li>Mask text with <code>replace</code> and a regular expression (a text search pattern) with the <code>g</code> flag.</li>
</ul>
<h4>Layer 3 — close to the answer</h4>
<ul>
<li>Scope <code>p</code> covers scope <code>s</code> when <code>s === p</code> or <code>s</code> starts with <code>p</code> <em>plus a slash</em>.</li>
<li>The scope of a group: join <code>db.subscription</code>, <code>/resourceGroups/</code> and the group name.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing scopes with a bare <code>startsWith</code>.</strong> <code>rg-labflow-lab-demo</code> starts with the letters <code>rg-labflow-lab</code> but is not <em>inside</em> that group. Drop the slash and you "grant" yourself Contributor on the neighbouring group, and the script suggests deleting it. This is a real run of the reference solution with just <code>+ '/'</code> removed:</p></div>
<div class="out">FAIL  1b tên gần giống không phải con  (nhận ["Contributor","Reader"])
FAIL  3b chỉ có Reader thì phải hỏi  (nhận "DELETE")
12/14 đạt
DELETE rg-labflow-lab-demo  quyền: Contributor+Reader</div>
<p>Picture how access travels down: each lower level sits <em>after a slash</em> of the level above.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/subscriptions/sub-learning</span><span class="lz-v">Reader for the intern group → every group below can be read.</span></div>
  <div class="lz-layer"><span class="lz-k">…/resourceGroups/rg-labflow-lab</span><span class="lz-v">Contributor added, only here and on the resources inside.</span></div>
  <div class="lz-layer"><span class="lz-k">…/resourceGroups/rg-labflow-lab/providers/…</span><span class="lz-v">Child resources: they get both Reader and Contributor.</span></div>
  <div class="lz-layer"><span class="lz-k">…/resourceGroups/rg-labflow-lab-demo</span><span class="lz-v">A sibling group, not a child: only Reader from the subscription.</span></div>
</div>
<p>The simulation leaves a lot out: management groups (their path is not a prefix of the subscription, so this string comparison cannot catch them), deny assignments, nested groups, custom roles and letter-case differences. Real Azure evaluates all of it; never use these four functions in place of Azure.</p>

<h3>Part B — on your own account</h3>
<p>Before creating anything, open the budget <code>budget-labflow</code> again and look at the recipients. This part creates only two <em>empty</em> resource groups, no machine and no database. The second one plays "fake production" so you can test the delete guard.</p>
<p>Also save <code>redact-file.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [input, output, file = './audit.mjs'] = process.argv.slice(2);
if (!input || !output) throw new Error('usage: node redact-file.mjs &lt;in&gt; &lt;out&gt; [audit file]');
const { redact } = await import(pathToFileURL(resolve(file)));
writeFileSync(output, redact(readFileSync(input, 'utf8')));
process.stdout.write(readFileSync(output, 'utf8'));</code></pre>
<p>Try it on a fake file <code>account.sample.json</code> first:</p>
<pre><code class="language-json">{
  "name": "sub-learning",
  "tenant": "aaaaaaaa-0000-1111-2222-bbbbbbbbbbbb",
  "user": "cuong.test@example.com"
}</code></pre>
<p>With the Part A solution, <code>node redact-file.mjs account.sample.json account.json</code> prints (real run on the authoring machine):</p>
<div class="out">{
  "name": "sub-learning",
  "tenant": "&lt;guid&gt;",
  "user": "&lt;email&gt;"
}</div>
<p>The two list commands below accept only <strong>one</strong> tag at a time. Real Azure CLI help (run on the authoring machine, not signed in; "đoạn trích" means excerpt):</p>
<div class="out">$ az version --query '"azure-cli"' -o tsv
2.93.0

$ az group list --help   (đoạn trích)
    az group list : List resource groups.
    --tag              : A single tag in 'key[=value]' format. Use '' to clear existing tags.

$ az resource list --help   (đoạn trích)
    az resource list : List resources.
    --tag               : A single tag in 'key[=value]' format. Use '' to clear existing tags.</div>
<p>To filter on two tags at once, use <code>--query</code> with JMESPath (a query language for JSON). Run these in order in Git Bash, WSL, macOS or Linux:</p>
<pre><code class="language-bash">az login
az account show --query name --output tsv        # is this the learning subscription?

az group create --name rg-labflow-lab --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=lab budget=learning
az group create --name rg-labflow-keep --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=prod budget=learning

az group list --tag environment=lab --output table
az group list --query "[?tags.environment=='lab' &amp;&amp; tags.owner=='&lt;your-name&gt;'].name" --output tsv

mkdir -p evidence
az account show --query "{name:name, tenant:tenantId, user:user.name}" --output json &gt; evidence/account.raw.json
az group list --query "[?starts_with(name,'rg-labflow-')].{id:id, name:name, tags:tags}" --output json &gt; evidence/groups.raw.json
me=$(az ad signed-in-user show --query id --output tsv)
az role assignment list --assignee-object-id "$me" --all --include-groups &#92;
  --query "[].{role:roleDefinitionName, scope:scope}" --output json &gt; evidence/roles.raw.json

for f in account groups roles; do node redact-file.mjs evidence/$f.raw.json evidence/$f.json; done
az consumption budget list --output table

./lab-down.sh rg-labflow-keep                    # must be refused</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for the course) — on your machine you should see:</strong> the table filtered on <code>environment=lab</code> shows only <code>rg-labflow-lab</code> (if you have no other lab group left in the subscription); the three files in <code>evidence/</code> contain no GUID and no e-mail; <code>lab-down.sh</code> stops with a line starting with <code>STOP:</code> because the tag is <code>prod</code>. The owner of a learning account usually has a high role at subscription scope. If your offer does not support Budgets, the budget command may fail or return nothing — write that down. <strong>Done when:</strong> the first three are true.</p></div>
<p>PowerShell (the Windows shell) writes loops, variables and redirection differently; Windows PowerShell 5.1 also writes files as UTF-16, which a script reading UTF-8 sees as garbage. So use Git Bash or WSL for the block above.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — committing raw evidence.</strong> <code>az</code> output contains the tenant ID, subscription ID and sign-in e-mail. They are not passwords, but on a real project they are the client's information and help a scammer write a very convincing fake message. Add <code>*.raw.json</code> and <code>node_modules/</code> to <code>.gitignore</code> <em>before</em> the first <code>git add</code>. <code>redact</code> does not mask resource, company or person names: you still have to open the files and read them. Never copy the <code>~/.azure</code> folder (where Azure CLI keeps your session) into a repo.</p></div>

<h3>🛠 Project milestone 0 — hand in the foundation card of your topic</h3>
<p>The deliverable is the LabFlow repo (or the topic you registered) containing <code>moc0.yml</code>, the masked <code>evidence/</code> folder and a five-line README: topic, users, which secrets, the clean-up command, whom to ask when unsure. The <code>du-an.yml</code> card from Start here (2/2) belongs in the same repo. Part C has the steps that write the README and copy the card.</p>
<table>
<thead><tr><th>Topic</th><th>Three things to keep secret or handle carefully (list them in the README)</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>database connection string, room bookings, sensor readings</td></tr>
<tr><td>Library lending</td><td>database connection string, borrower details, the key for reminder e-mails</td></tr>
<tr><td>Small shop</td><td>database connection string, orders, payment gateway key (test keys only)</td></tr>
<tr><td>Submission and grading</td><td>database connection string, submitted files, grades</td></tr>
<tr><td>SWP391 team project / your own</td><td>list them yourself; ask the team before putting anything in a repo</td></tr>
</tbody>
</table>
<p>List only the <em>kinds</em> of secrets, never the values. Topics other than LabFlow still keep the <code>rg-labflow-</code> prefix so that <code>lab-down.sh</code> recognizes them. This is the unfinished <code>moc0.yml</code> you have to complete. The pre-filled <code>owner: cuong</code> is only an example: <strong>change <code>cuong</code> to exactly the <code>owner</code> value you tagged in Part B</strong>. The checker only looks for some text there, so a made-up name still prints <code>ĐẠT</code>. Leave <code>cuong</code> in <code>handover.json</code> as it is: that is the fake data of Part A.</p>
<pre><code class="language-yaml">topic: LabFlow
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90]
  recipientChecked: false
access: ""
resourceGroup:
  name: rg-labflow-lab
  tags:
    owner: cuong
    environment: lab
devops:
  organization: ""
  project: LabFlow
  agent: ""
cleanup: ""</code></pre>
<p>A filled-in copy to show the shape. Save it as <code>moc0.example.yml</code> (the Practice section uses it). Its organization name and <code>owner</code> are fake; do not copy them into your card:</p>
<pre><code class="language-yaml">topic: LabFlow
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90, forecast-100]
  recipientChecked: true
access: Owner at subscription scope (my own learning subscription)
resourceGroup:
  name: rg-labflow-lab
  tags:
    owner: cuong
    environment: lab
    budget: learning
devops:
  organization: example-labflow
  project: LabFlow
  agent: none-yet
  reason: no parallel job granted to the organization yet
cleanup: az group delete --name rg-labflow-lab</code></pre>
<p>The checker <code>check-moc0.mjs</code> (a course convention, not an Azure tool):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'moc0.yml';
const text = readFileSync(file, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

const alerts = card.budget?.alerts ?? [];
need(alerts.filter((a) =&gt; a.startsWith('actual-')).length &gt;= 2, 'budget.alerts: cần 2 ngưỡng actual');
need(alerts.some((a) =&gt; a.startsWith('forecast-')), 'budget.alerts: cần 1 ngưỡng forecast');
need(card.budget?.recipientChecked === true, 'budget.recipientChecked: chưa kiểm người nhận');
need(/ at .+ scope/.test(card.access ?? ''), 'access: viết dạng "&lt;role&gt; at &lt;phạm vi&gt; scope"');
need(card.resourceGroup?.name?.startsWith('rg-labflow-'), 'resourceGroup.name: bắt đầu bằng rg-labflow-');
for (const t of ['owner', 'environment', 'budget']) {
  need(card.resourceGroup?.tags?.[t], &#96;resourceGroup.tags.&#36;{t}: thiếu&#96;);
}
need(card.devops?.organization, 'devops.organization: trống');
const agents = ['microsoft-hosted', 'self-hosted', 'none-yet'];
need(agents.includes(card.devops?.agent), &#96;devops.agent: một trong &#36;{agents.join(' | ')}&#96;);
need(card.devops?.agent !== 'none-yet' || card.devops?.reason, 'devops.reason: chưa có agent thì ghi lý do');
need((card.cleanup ?? '').startsWith('az group delete '), 'cleanup: ghi lệnh az group delete');
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log(&#96;kiểm &#36;{file}&#96;);
for (const e of errors) console.log(&#96;  - &#36;{e}&#96;);
console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Real run on the authoring machine, first on the empty card, then on the filled one (<code>exit</code> added by the machine; "CHƯA ĐẠT: 7 lỗi" means "not passed: 7 errors"):</p>
<div class="out">kiểm moc0.yml
  - budget.alerts: cần 1 ngưỡng forecast
  - budget.recipientChecked: chưa kiểm người nhận
  - access: viết dạng "&lt;role&gt; at &lt;phạm vi&gt; scope"
  - resourceGroup.tags.budget: thiếu
  - devops.organization: trống
  - devops.agent: một trong microsoft-hosted | self-hosted | none-yet
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 7 lỗi
exit 1
kiểm moc0.example.yml
ĐẠT
exit 0</div>
<p>The checker only reads the file. It does not look into Azure to see whether the budget exists: <code>recipientChecked: true</code> is your own statement, so set it only after you have looked.</p>

<h3>Part C — let the pipeline grade it again</h3>
<p>Green on your machine is not enough; someone else has to be able to repeat it. This <code>azure-pipelines.yml</code> <em>replaces</em> the agent test file from lesson 0.1:</p>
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
    displayName: Audit rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card</code></pre>
<p><code>npm ci</code> installs exactly the versions recorded in <code>package-lock.json</code>, so commit that file too. The YAML read back with js-yaml to confirm the indentation (real run):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci
step 3: node check.mjs ./audit.mjs
step 4: node check-moc0.mjs moc0.yml</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">Trigger</span><span class="lz-d">Pushing to <code>main</code> starts the pipeline.</span></div>
  <div class="lz-step"><span class="lz-k">agent</span><span class="lz-t">Node 22 + npm ci</span><span class="lz-d">A clean machine with nothing from yours.</span></div>
  <div class="lz-step"><span class="lz-k">gate 1</span><span class="lz-t">check.mjs</span><span class="lz-d">A non-zero exit code turns the step red and stops.</span></div>
  <div class="lz-step"><span class="lz-k">gate 2</span><span class="lz-t">check-moc0.mjs</span><span class="lz-d">A card with missing items turns the whole run red.</span></div>
</div>
<pre><code class="language-bash"># already cloned in lesson 0.1: do not clone again, just fetch the latest
[ -d LabFlow ] || git clone https://dev.azure.com/&lt;your-org&gt;/LabFlow/_git/LabFlow
git -C LabFlow switch main 2&gt;/dev/null || git -C LabFlow switch -c main
git -C LabFlow pull          # fails on an empty repo, safe to ignore then</code></pre>
<p>The block above only fetches the repo. Before committing, use your editor to create (or edit) <code>LabFlow/README.md</code> with exactly five lines following the template below: topic, users, kinds of secrets, clean-up command, whom to ask. Replace everything in <code>&lt;…&gt;</code> with your own content. If the repo already has a README, replace its content.</p>
<pre><code class="language-text">- Topic: &lt;your topic&gt;
- Users: &lt;who uses it&gt;
- Secrets (kinds only, never values): &lt;kind 1&gt;, &lt;kind 2&gt;, &lt;kind 3&gt;
- Clean-up: az group delete --name rg-labflow-lab
- Ask when unsure: &lt;a role or a name, no e-mail address&gt;</code></pre>
<p>Then copy the files and commit, still inside <code>azure-lab</code>. <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> does not fix a folder for <code>du-an.yml</code>: if you saved it elsewhere, replace <code>du-an.yml</code> in the <code>cp</code> line with the path to that file (for example <code>../start-here/du-an.yml</code>, where <code>start-here</code> is a made-up name). If you have not written it, do that first by following that lesson. The <code>owner</code> in that card must be your value too.</p>
<pre><code class="language-bash">cat LabFlow/README.md         # read it again: are your five lines there?
cp package.json package-lock.json handover.json audit.mjs check.mjs moc0.yml check-moc0.mjs azure-pipelines.yml LabFlow/
cp du-an.yml LabFlow/         # saved elsewhere? give the path to it
mkdir -p LabFlow/evidence
cp evidence/account.json evidence/groups.json evidence/roles.json LabFlow/evidence/
printf 'node_modules/&#92;n*.raw.json&#92;n' &gt;&gt; LabFlow/.gitignore
git -C LabFlow add .
git -C LabFlow status         # read the list before committing
git -C LabFlow commit -m "feat: milestone 0 evidence"
git -C LabFlow push -u origin main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> <code>git -C LabFlow status</code> lists no <code>node_modules/</code> and no <code>.raw.json</code> file; if you created the pipeline in lesson 0.1, this push starts a run with the four steps in the order above. If not, create it under Pipelines → New pipeline. <code>git -C LabFlow ls-files README.md du-an.yml</code> prints both names. A message about missing parallel jobs concerns your agent grant (see lesson 0.1): continue with "When there is no agent" just below. <strong>Done when:</strong> the run is green, or both local checks exit with 0 and the card <em>in the repo</em> states the real reason.</p></div>
<h4>When there is no agent: edit the card, then send the new copy to the repo</h4>
<p>At this point the repo holds a <em>copy</em> of <code>moc0.yml</code>. Editing the file in <code>azure-lab</code> does not change the one in <code>LabFlow</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Edit the original</span><span class="lz-d">In <code>azure-lab/moc0.yml</code>, write <code>agent: none-yet</code> and add a <code>reason:</code> line under <code>devops</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Check again</span><span class="lz-d">Run <code>check.mjs</code> and <code>check-moc0.mjs</code> locally.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Copy over</span><span class="lz-d">Put the edited card into the <code>LabFlow</code> folder.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Commit and push</span><span class="lz-d">Only now does the repo hold the reason you wrote.</span></div>
</div>
<pre><code class="language-bash"># azure-lab/moc0.yml is already edited (agent: none-yet + reason); stay in azure-lab
node check.mjs ./audit.mjs
node check-moc0.mjs moc0.yml &amp;&amp; cp moc0.yml LabFlow/
git -C LabFlow commit -am "docs: agent status"
git -C LabFlow push</code></pre>
<p>The <code>cp</code> runs only when the card check passes (that is what <code>&amp;&amp;</code> does). If the card in the repo was already right, Git says there is nothing to commit — that is fine.</p>

<h3>Clean up and close Milestone 0</h3>
<p>The clean-up commands. The "fake prod" group is blocked by <code>lab-down.sh</code> by design, so delete it by hand and read the name carefully before you confirm:</p>
<pre><code class="language-bash">./lab-down.sh rg-labflow-lab
az group delete --name rg-labflow-keep     # do not add --yes
az group exists --name rg-labflow-lab
az group exists --name rg-labflow-keep</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account for the course) — on your machine you should see:</strong> each delete asks for confirmation; the last two commands return <code>false</code>. <strong>Done when:</strong> both are <code>false</code>. Keep the budget and the Azure DevOps organization for later chapters.</p></div>
<div class="callout ok"><p><strong>🎯 Done when:</strong> <code>node check-moc0.mjs moc0.yml</code> prints <code>ĐẠT</code>; the repo has the five-line <code>README.md</code> and <code>du-an.yml</code>, and no <code>.raw.json</code>; <code>az group exists --name rg-labflow-lab</code> and <code>az group exists --name rg-labflow-keep</code> both return <code>false</code>.</p></div>

<h3>Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Checked by</th><th>Points</th></tr></thead>
<tbody>
<tr><td><code>rolesAt</code> correct, including look-alike names</td><td>checks 1a, 1b</td><td>2</td></tr>
<tr><td><code>stillBilling</code></td><td>checks 2a–2d</td><td>1</td></tr>
<tr><td><code>verdict</code> never suggests a wrong deletion</td><td>checks 3a–3f</td><td>2</td></tr>
<tr><td><code>redact</code> and clean evidence</td><td>checks 4a, 4b + reading the files</td><td>1</td></tr>
<tr><td>Budget has thresholds and recipients</td><td>screenshot with the e-mail masked, or why your offer lacks Budgets</td><td>1</td></tr>
<tr><td>Two tagged groups, guard refuses the prod one, cleaned up</td><td>the <code>STOP:</code> line + <code>false</code></td><td>1</td></tr>
<tr><td>Repo and pipeline (or a clear reason)</td><td>run link or note</td><td>1</td></tr>
<tr><td><code>moc0.yml</code> passes and the five-line README exists</td><td><code>ĐẠT</code> + another person understands it</td><td>1</td></tr>
</tbody>
</table>
<p>The lab scores zero if the repo contains a password, token (a sign-in session ticket) or key: removing it from history is not enough, you must revoke and replace what leaked.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add a <code>parent</code> table to <code>handover.json</code> and teach <code>rolesAt</code> about assignments at a management group. Write a new check case before changing the code.</li>
<li>Convert your real <code>evidence/groups.raw.json</code> into the <code>groups</code> shape of <code>handover.json</code> and run <code>report.mjs</code>. Print only; do <em>not</em> wire it to a delete command.</li>
<li>Return <code>ASK</code> when a group could be deleted but still has a disk: does anyone need the data on it?</li>
</ul>

<h3>Compared with cuongthai.com — and when you do not need this yet</h3>
<p>cuongthai.com runs on one VPS (a rented virtual server), deploys by script and keeps secrets in a <code>.env</code> file on the server. With one operator there is no need for owner tags or an access function: everything on the machine belongs to that person. The "machine-enforced gate" idea is already there: after the 02/07/2026 incident (production ran a half-built version missing the route <code>/api/v1/gifs</code>), the site added a smoke test (a quick post-deploy check) that treats a 404 route as a failed deploy. <code>check-moc0.mjs</code> in a pipeline is the same kind of gate. A tag-based inventory pays off when several people create resources and money is charged by usage.</p>

<h3>How it is done at a company</h3>
<ul>
<li>An intern usually gets Reader or Contributor on one resource group in the client's tenant. The first job is reading, not cleaning.</li>
<li>Deletions go through a work item with an approver; owner, environment and cost-code tags are mandatory, and Azure Policy (automatic rules) can enforce that — <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5</a>.</li>
<li>Things that must not be deleted carry a resource lock — <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">lesson 1.3</a>.</li>
<li>Access is granted to groups, not to individuals. Pipelines use a service connection with workload identity federation (no stored password).</li>
<li>Evidence sent to a client is stored where the client allows, not in a personal repo.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern) "You are asked to clean up a subscription. What do you do first?"</strong><br>Sample answer: confirm the tenant and subscription, read my own access, list groups and tags, draft a delete/keep/ask list and get it approved; delete nothing yet.<br>Follow-up: "Why not delete untagged groups right away?" — no tag means the owner is unknown, not that there is none; deletion cannot be undone.<br>Common mistake: answering with <code>az group delete --yes</code>.</p>
<p><strong>2. (Fresher) "Reader on the subscription plus Contributor on one resource group — what do you get?"</strong><br>Sample answer: the two assignments add up; read everything in the subscription, create, change and delete only inside that group; Contributor cannot grant access to others.<br>Follow-up: "Why can't a narrower role on the child take some of it away?" — assignments only add; to narrow access you change the assignment at the parent (deny assignments are a separate mechanism).<br>Common mistake: "the child role overrides the parent".</p>
<p><strong>3. (1–2 years) "How would you automate clean-up without causing an accident?"</strong><br>Sample answer: report-only mode first, apply it to test environments only, require several conditions to be true at once, default to asking, test the rules, lock what must survive, keep logs.<br>Follow-up: "Users set tags themselves — can you trust them?" — not fully: whoever can edit a tag can change the outcome; you need narrow access, policy and approval.<br>Common mistake: filtering by name prefix only.</p>

<h3>✅ Reference solution (read after you have tried)</h3>
<p>One way to do it, not the only one:</p>
<pre><code class="language-javascript">// Role names that user db.me has at &#96;scope&#96;: direct, through groups, and inherited from parents.
export function rolesAt(db, scope) {
  const who = new Set([db.me, ...db.myGroups]);
  const covers = (parent) =&gt; scope === parent || scope.startsWith(parent + '/');
  const names = db.assignments
    .filter((a) =&gt; who.has(a.principal) &amp;&amp; covers(a.scope))
    .map((a) =&gt; a.role);
  return [...new Set(names)].sort();
}

// true when the resource still costs money.
export function stillBilling(resource) {
  switch (resource.type) {
    case 'vm': return resource.powerState !== 'VM deallocated';
    case 'disk': return true;
    case 'appServicePlan': return resource.tier !== 'Free';
    default: return true; // unknown type: assume it costs until someone checks
  }
}

// 'DELETE' | 'KEEP' | 'ASK' for one resource group of the handover.
export function verdict(db, group) {
  if (!group.name.startsWith('rg-labflow-')) return 'KEEP'; // not ours at all
  const tags = group.tags ?? {};                             // no tags -&gt; null
  if (tags.owner !== db.me) return 'ASK';                    // someone else's, or unknown
  if (tags.environment !== 'lab') return 'KEEP';             // never delete non-lab here
  const roles = rolesAt(db, &#96;&#36;{db.subscription}/resourceGroups/&#36;{group.name}&#96;);
  const canWrite = roles.includes('Contributor') || roles.includes('Owner');
  return canWrite ? 'DELETE' : 'ASK';
}

// Mask GUIDs and e-mail addresses before a file leaves your machine.
export function redact(text) {
  return text
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '&lt;guid&gt;')
    .replace(/[&#92;w.+#-]+@[&#92;w-]+(&#92;.[&#92;w-]+)+/g, '&lt;email&gt;');
}</code></pre>
<p>Save it as <code>audit.solution.mjs</code> and run <code>node check.mjs ./audit.solution.mjs</code> (real run on the authoring machine):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
PASS  1a quyền qua nhóm + kế thừa
PASS  1b tên gần giống không phải con
PASS  2a VM "stopped" vẫn tốn tiền
PASS  2b VM "deallocated" thì không
PASS  2c plan Basic không có app vẫn tốn
PASS  2d loại lạ: coi là còn tốn
PASS  3a lab của mình, có quyền ghi
PASS  3b chỉ có Reader thì phải hỏi
PASS  3c environment=prod thì giữ
PASS  3d đồ của người khác thì hỏi
PASS  3e không tag (null) thì hỏi
PASS  3f nhóm ngoài dự án thì giữ
PASS  4a che GUID
PASS  4b che email
14/14 đạt
exit 0</div>
<p>And <code>node report.mjs ./audit.solution.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc handover.json
DELETE rg-labflow-lab       quyền: Contributor+Reader
       còn tốn tiền: plan-booking
ASK    rg-labflow-lab-demo  quyền: Reader
       còn tốn tiền: (không thấy)
KEEP   rg-labflow-web       quyền: Reader
       còn tốn tiền: (không thấy)
ASK    rg-labflow-sensor    quyền: Reader
       còn tốn tiền: vm-sensor
ASK    rg-labflow-tmp       quyền: Reader
       còn tốn tiền: disk-tmp
KEEP   NetworkWatcherRG     quyền: Reader
       còn tốn tiền: (không thấy)</div>
<p>The answer to your mentor from this report: one group can be deleted (<code>rg-labflow-lab</code>, costing money because of its Basic plan); ask the mentor and the person called <code>minh</code> about three groups, where <code>vm-sensor</code> is only "stopped" so compute is still billed and <code>disk-tmp</code> still costs disk money; keep two groups. "(không thấy)" means this data shows nothing costing, not that Azure confirmed a zero bill.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Use <code>audit.solution.mjs</code> or your own version that scores 14/14. In <code>handover.json</code>, change the <code>owner</code> of <code>rg-labflow-sensor</code> to <code>cuong</code>. <em>Predict</em> the result before running <code>report.mjs</code>.</li>
<li>Add a <code>Contributor</code> assignment for <code>grp-labflow-interns</code> at exactly that group's scope and run again. Think: what does it mean for the script that whoever can edit tags can change them?</li>
<li>Restore <code>handover.json</code>. Work on a <em>copy</em>, not your real card: <code>cp moc0.yml moc0.test.yml</code> (if your card does not pass yet, use <code>cp moc0.example.yml moc0.test.yml</code>). Open <code>moc0.test.yml</code>, add the line <code>contact: someone@example.com</code> at the end, run <code>node check-moc0.mjs moc0.test.yml</code>, then delete the copy with <code>rm moc0.test.yml</code>.</li>
<li>Write three sentences to your mentor: which group to delete, whom to ask about which, what is still costing money.</li>
</ol>
<p><strong>Done when:</strong> after step 1 <code>rg-labflow-sensor</code> is still <code>ASK</code> (changing the owner name does not give you permission to delete); after step 2 that line becomes <code>DELETE</code> with roles <code>Contributor+Reader</code>; step 3 prints exactly one error, about the e-mail address.</p></div>
<p>Next lesson: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-3-quiz">0.3 — Chapter 0 quiz</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Handover</span><span class="v">Taking over work and resources someone else created.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">Where a permission applies; a child level sits inside the parent's path.</span></div>
<div class="kv"><span class="k">Verdict</span><span class="v">The delete, keep or ask conclusion for one group.</span></div>
<div class="kv"><span class="k">Redact</span><span class="v">Replace sensitive data with placeholders before sharing.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">0 means success; anything else turns a pipeline step red.</span></div>
<div class="kv"><span class="k">Lock file</span><span class="v">Records the exact package versions so another machine installs the same.</span></div>
<div class="kv"><span class="k">Deallocated</span><span class="v">The VM has released its hardware; no compute charge, disks still cost.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Effective access = direct + through groups + inherited from parent scopes, and assignments add up.</li>
<li>Compare scopes path segment by path segment, never as a raw text prefix.</li>
<li>When the owner is unclear or your role is not enough, the verdict is ask, not delete.</li>
<li>"Stopped" is not free yet; a paid plan with no apps is still billed.</li>
<li>Mask and re-read evidence before committing it.</li>
<li>A check with an exit code can go into a pipeline, so nobody has to remember to run it.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Understand scope for Azure RBAC</span><span class="lc-sub">The four scope levels and how access is inherited.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">What is Azure RBAC?</span><span class="lc-sub">Role assignments, additive permissions and deny assignments.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Use tags to organize Azure resources</span><span class="lc-sub">Tag limits and the inheritance rule.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete resource groups and resources</span><span class="lc-sub">What deletion removes and why it cannot be undone.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">VM states and billing status</span><span class="lc-sub">Which power states are still billed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/query-azure-cli" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Query Azure CLI output with JMESPath</span><span class="lc-sub">Filtering and reshaping JSON with --query.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines YAML schema</span><span class="lc-sub">trigger, pool, steps and tasks.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">The official map between the two clouds.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Lab và mốc dự án</span>
<h2>Nhận bàn giao một subscription lab: biết cái gì được xoá, cái gì phải hỏi, và nộp bằng chứng cho Mốc 0</h2>
<p class="lead">Lab này gộp ba bài trước thành một việc giống tuần đầu đi làm: đọc quyền của mình, tìm thứ còn tốn tiền, quyết định xoá hay hỏi, che thông tin nhạy cảm rồi nộp lên Azure DevOps. Phần A làm trên máy, không cần tài khoản. Phần B và C làm trên tài khoản của bạn.</p>

<h3>Bối cảnh và đề bài</h3>
<p>Tình huống giả định. Bạn vào nhóm LabFlow với vai intern DevOps (thực tập sinh vận hành). Mentor (người hướng dẫn) nhắn: "Subscription (gói đăng ký, nơi tính tiền) học tập của nhóm đang lộn xộn. Chiều thứ Sáu cho anh/chị biết nhóm nào xoá được, nhóm nào phải hỏi chủ, thứ gì còn tốn tiền. Đừng xoá nhầm."</p>
<p>Liên tưởng: dọn tủ lạnh chung ở phòng trọ. Hộp có tên mình và đã hết hạn thì bỏ. Hộp có tên người khác thì hỏi. Hộp không ghi tên cũng phải hỏi. Không ai được đổ cả tủ cho nhanh.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết luật kiểm kê</span><span class="lz-d">Bốn hàm Node chạy trên dữ liệu giả <code>handover.json</code> (tệp bàn giao).</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Làm trên Azure</span><span class="lz-d">Hai resource group rỗng, đọc quyền, lấy bằng chứng, thử chốt xoá, dọn.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 0</span><span class="lz-t">Thẻ <code>moc0.yml</code></span><span class="lz-d">Một trang nói rõ bạn đang đứng đâu, được làm gì, dọn bằng lệnh nào.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Nộp qua Azure DevOps</span><span class="lz-d">Commit vào repo LabFlow, để pipeline (đường ống tự động) chạy lại các phép kiểm, rồi dọn.</span></div>
</div>

<h3>Bạn đã có gì từ ba bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở yêu cầu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Bắt đầu (1/2)</a></td><td>Cây tenant → management group → subscription → resource group → tài nguyên; quyền gán ở trên chảy xuống dưới.</td><td>1, 3</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Bắt đầu (2/2)</a></td><td>Quyền qua group; máy ảo "Stopped" vẫn tính tiền; cảnh báo đến chậm.</td><td>1, 2, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1 Dựng lab</a></td><td>Ngân sách có người nhận; <code>rg-labflow-lab</code> có tag (nhãn); <code>lab-down.sh</code>; tổ chức Azure DevOps.</td><td>5, 7, 8</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Bạn biết ở AWS</th><th>Dùng trong lab này</th><th>Chỗ khác</th></tr></thead>
<tbody>
<tr><td>AWS account</td><td>Subscription</td><td>Nhiều subscription có thể nằm dưới một tenant (không gian danh tính của tổ chức).</td></tr>
<tr><td>IAM policy + việc gắn policy (attach) vào user, group hay role</td><td>Azure RBAC: role definition (định nghĩa vai: gồm quyền gì) + role assignment (gán vai: ai, vai nào, phạm vi nào)</td><td>Gán ở phạm vi cha là con nhận theo.</td></tr>
<tr><td>Tag + stack để dọn</td><td>Resource group</td><td>Xoá nhóm là xoá mọi tài nguyên trong đó, không hoàn tác.</td></tr>
<tr><td>AWS Budgets</td><td>Budgets trong Cost Management</td><td>Mặc định cả hai chỉ cảnh báo. Muốn tự hành động phải cấu hình thêm: AWS dùng Budget Actions; Azure dùng action group (nhóm hành động) gọi automation (kịch bản tự động), ở phạm vi subscription hoặc resource group. Cả hai đều không phải trần chi tiêu.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">AWS 0.1 — tài khoản an toàn</a>: MFA, cảnh báo ngân sách trước mọi tài nguyên, và ngân sách không phải cái phanh. Lab này không giảng lại.</p></div>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><strong><code>rolesAt(db, scope)</code></strong>: trả danh sách vai trò (không trùng, xếp theo chữ cái) mà <code>db.me</code> có tại <code>scope</code> (phạm vi), gồm quyền trực tiếp, quyền qua <code>db.myGroups</code>, và quyền gán ở phạm vi cha.</li>
<li><strong><code>stillBilling(resource)</code></strong>: máy ảo chỉ hết tính tiền máy khi <code>powerState</code> là <code>VM deallocated</code>; đĩa còn tồn tại là còn tính; App Service plan (gói máy chạy web) khác bậc Free là còn tính, kể cả không có app. Gặp loại lạ thì trả <code>true</code> — đây là quy ước an toàn của lab.</li>
<li><strong><code>verdict(db, group)</code></strong>: trả <code>DELETE</code> (xoá được), <code>KEEP</code> (giữ) hoặc <code>ASK</code> (hỏi), theo cây quyết định bên dưới.</li>
<li><strong><code>redact(text)</code></strong>: thay mọi GUID (mã định danh dạng 8-4-4-4-12 ký tự hex) bằng <code>&lt;guid&gt;</code>, mọi email bằng <code>&lt;email&gt;</code>.</li>
<li>Trên tài khoản của bạn: hai resource group có đủ tag <code>owner</code>, <code>environment</code>, <code>budget</code>; <code>lab-down.sh</code> phải từ chối nhóm không phải lab.</li>
<li>Thu bằng chứng: tài khoản, nhóm, quyền — đã che trước khi commit.</li>
<li>Điền <code>moc0.yml</code> tới khi bộ kiểm báo <code>ĐẠT</code>.</li>
<li>Đẩy lên repo LabFlow và chạy pipeline, hoặc ghi rõ lý do chưa có agent (máy chạy pipeline); cuối cùng dọn sạch.</li>
</ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên không bắt đầu bằng rg-labflow- ?</div><div class="lz-nsub">KEEP. Không phải đồ của dự án.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tag owner thiếu hoặc không phải mình?</div><div class="lz-nsub">ASK. Không tag cũng là "không biết của ai".</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">environment khác lab?</div><div class="lz-nsub">KEEP. Lab này không bao giờ xoá thứ ngoài môi trường lab.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mình không có Contributor hay Owner ở nhóm đó?</div><div class="lz-nsub">ASK. Reader (chỉ đọc) thì không xoá được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Còn lại</div><div class="lz-nsub">DELETE.</div></div></div>
</div>

<h3>Mã khởi đầu — chạy thử để thấy nó sai thế nào</h3>
<p>Bạn dùng lại thư mục <code>azure-lab</code> đã dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (có <code>package.json</code>, <code>js-yaml@4</code>, <code>lab-down.sh</code>). Tạo các tệp dưới đây trong đó. Cần Node 22 trở lên. Dữ liệu là giả, kể cả tên người.</p>
<p><code>handover.json</code>:</p>
<pre><code class="language-json">{
  "me": "cuong",
  "myGroups": ["grp-labflow-interns"],
  "subscription": "/subscriptions/sub-learning",
  "assignments": [
    { "principal": "grp-labflow-interns", "role": "Reader",
      "scope": "/subscriptions/sub-learning" },
    { "principal": "grp-labflow-interns", "role": "Contributor",
      "scope": "/subscriptions/sub-learning/resourceGroups/rg-labflow-lab" },
    { "principal": "mentor", "role": "Owner",
      "scope": "/subscriptions/sub-learning" }
  ],
  "groups": [
    { "name": "rg-labflow-lab", "tags": { "owner": "cuong", "environment": "lab" },
      "resources": [{ "name": "plan-booking", "type": "appServicePlan", "tier": "Basic" }] },
    { "name": "rg-labflow-lab-demo", "tags": { "owner": "cuong", "environment": "lab" },
      "resources": [] },
    { "name": "rg-labflow-web", "tags": { "owner": "cuong", "environment": "prod" },
      "resources": [{ "name": "plan-web", "type": "appServicePlan", "tier": "Free" }] },
    { "name": "rg-labflow-sensor", "tags": { "owner": "minh", "environment": "lab" },
      "resources": [{ "name": "vm-sensor", "type": "vm", "powerState": "VM stopped" }] },
    { "name": "rg-labflow-tmp", "tags": null,
      "resources": [
        { "name": "vm-tmp", "type": "vm", "powerState": "VM deallocated" },
        { "name": "disk-tmp", "type": "disk" }
      ] },
    { "name": "NetworkWatcherRG", "tags": null, "resources": [] }
  ]
}</code></pre>
<p><code>NetworkWatcherRG</code> là tên resource group mà Network Watcher (dịch vụ giám sát mạng của Azure) dùng. Trong dữ liệu này nó đại diện cho nhóm không thuộc dự án: đừng đụng.</p>
<p><code>audit.mjs</code> — tệp duy nhất bạn sửa ở phần A:</p>
<pre><code class="language-javascript">// Starter code: fill in the four functions. Do not change their names.

// Role names that user db.me has at &#96;scope&#96;: direct, through groups, and inherited from parents.
export function rolesAt(db, scope) {
  return []; // TODO 1
}

// true when the resource still costs money.
export function stillBilling(resource) {
  return false; // TODO 2
}

// 'DELETE' | 'KEEP' | 'ASK' for one resource group of the handover.
export function verdict(db, group) {
  return group.name.startsWith('rg-labflow-') ? 'DELETE' : 'KEEP'; // TODO 3
}

// Mask GUIDs and e-mail addresses before a file leaves your machine.
export function redact(text) {
  return text; // TODO 4
}</code></pre>
<p><code>check.mjs</code> — bộ chấm 14 trường hợp. Đừng sửa nó để cho xanh:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const file = process.argv[2] ?? './audit.mjs';
const { rolesAt, stillBilling, verdict, redact } = await import(pathToFileURL(resolve(file)));
const db = JSON.parse(readFileSync(new URL('./handover.json', import.meta.url), 'utf8'));
const rg = (name) =&gt; &#96;&#36;{db.subscription}/resourceGroups/&#36;{name}&#96;;
const group = (name) =&gt; db.groups.find((g) =&gt; g.name === name);

const cases = [
  ['1a quyền qua nhóm + kế thừa', () =&gt; rolesAt(db, rg('rg-labflow-lab')), ['Contributor', 'Reader']],
  ['1b tên gần giống không phải con', () =&gt; rolesAt(db, rg('rg-labflow-lab-demo')), ['Reader']],
  ['2a VM "stopped" vẫn tốn tiền', () =&gt; stillBilling({ type: 'vm', powerState: 'VM stopped' }), true],
  ['2b VM "deallocated" thì không', () =&gt; stillBilling({ type: 'vm', powerState: 'VM deallocated' }), false],
  ['2c plan Basic không có app vẫn tốn', () =&gt; stillBilling({ type: 'appServicePlan', tier: 'Basic' }), true],
  ['2d loại lạ: coi là còn tốn', () =&gt; stillBilling({ type: 'somethingNew' }), true],
  ['3a lab của mình, có quyền ghi', () =&gt; verdict(db, group('rg-labflow-lab')), 'DELETE'],
  ['3b chỉ có Reader thì phải hỏi', () =&gt; verdict(db, group('rg-labflow-lab-demo')), 'ASK'],
  ['3c environment=prod thì giữ', () =&gt; verdict(db, group('rg-labflow-web')), 'KEEP'],
  ['3d đồ của người khác thì hỏi', () =&gt; verdict(db, group('rg-labflow-sensor')), 'ASK'],
  ['3e không tag (null) thì hỏi', () =&gt; verdict(db, group('rg-labflow-tmp')), 'ASK'],
  ['3f nhóm ngoài dự án thì giữ', () =&gt; verdict(db, group('NetworkWatcherRG')), 'KEEP'],
  ['4a che GUID', () =&gt; redact('id 11111111-2222-3333-4444-555555555555'), 'id &lt;guid&gt;'],
  ['4b che email', () =&gt; redact('user: cuong.test@example.com.'), 'user: &lt;email&gt;.'],
];

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab');
let passed = 0;
for (const [name, run, want] of cases) {
  let got;
  try { got = run(); } catch (e) { got = &#96;lỗi: &#36;{e.message}&#96;; }
  const ok = isDeepStrictEqual(got, want);
  if (ok) passed += 1;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{name}&#36;{ok ? '' : &#96;  (nhận &#36;{JSON.stringify(got)})&#96;}&#96;);
}
console.log(&#96;&#36;{passed}/&#36;{cases.length} đạt&#96;);
process.exitCode = passed === cases.length ? 0 : 1;</code></pre>
<p><code>report.mjs</code> — in bản kiểm kê để nộp cho mentor:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2] ?? './audit.mjs';
const { rolesAt, stillBilling, verdict } = await import(pathToFileURL(resolve(file)));
const db = JSON.parse(readFileSync(new URL('./handover.json', import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — đọc handover.json');
for (const g of db.groups) {
  const roles = rolesAt(db, &#96;&#36;{db.subscription}/resourceGroups/&#36;{g.name}&#96;);
  const costing = g.resources.filter(stillBilling).map((r) =&gt; r.name);
  console.log(&#96;&#36;{verdict(db, g).padEnd(6)} &#36;{g.name.padEnd(20)} quyền: &#36;{roles.join('+') || '-'}&#96;);
  console.log(&#96;       còn tốn tiền: &#36;{costing.join(', ') || '(không thấy)'}&#96;);
}</code></pre>
<p>Chạy <code>node check.mjs ./audit.mjs</code> khi chưa sửa gì. Output chạy thật trên máy soạn (macOS arm64):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
FAIL  1a quyền qua nhóm + kế thừa  (nhận [])
FAIL  1b tên gần giống không phải con  (nhận [])
FAIL  2a VM "stopped" vẫn tốn tiền  (nhận false)
PASS  2b VM "deallocated" thì không
FAIL  2c plan Basic không có app vẫn tốn  (nhận false)
FAIL  2d loại lạ: coi là còn tốn  (nhận false)
PASS  3a lab của mình, có quyền ghi
FAIL  3b chỉ có Reader thì phải hỏi  (nhận "DELETE")
FAIL  3c environment=prod thì giữ  (nhận "DELETE")
FAIL  3d đồ của người khác thì hỏi  (nhận "DELETE")
FAIL  3e không tag (null) thì hỏi  (nhận "DELETE")
PASS  3f nhóm ngoài dự án thì giữ
FAIL  4a che GUID  (nhận "id 11111111-2222-3333-4444-555555555555")
FAIL  4b che email  (nhận "user: cuong.test@example.com.")
3/14 đạt
exit 1</div>
<p>Dòng cuối <code>exit 1</code> là mã thoát (exit code) do máy soạn ghi thêm: khác 0 nghĩa là chưa đạt. Bạn xem bằng <code>echo $?</code> trên macOS/Linux/Git Bash. Chạy tiếp <code>node report.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc handover.json
DELETE rg-labflow-lab       quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-lab-demo  quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-web       quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-sensor    quyền: -
       còn tốn tiền: (không thấy)
DELETE rg-labflow-tmp       quyền: -
       còn tốn tiền: (không thấy)
KEEP   NetworkWatcherRG     quyền: -
       còn tốn tiền: (không thấy)</div>
<p>Đọc kỹ: bản khởi đầu bảo <strong>xoá năm nhóm</strong>, trong đó có một nhóm <code>environment=prod</code> và một nhóm của người khác. Đó chính là kiểu script "dọn mọi thứ có tiền tố của dự án". Nếu nó được nối với <code>az group delete --yes</code> thì sao? Không có nút hoàn tác.</p>

<h3>Gợi ý — mở từng bậc, tự làm trước</h3>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Quyền: ai được tính là "mình"? Một phạm vi cha trông thế nào so với phạm vi con?</li>
<li>Quyết định: mỗi câu hỏi trong cây là một lệnh <code>if</code> có <code>return</code> sớm. Thứ tự quan trọng.</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li>Gom <code>db.me</code> và <code>db.myGroups</code> vào một <code>Set</code>; lọc <code>db.assignments</code>.</li>
<li><code>group.tags</code> có thể là <code>null</code> (không có tag). Toán tử <code>??</code> cho giá trị thay thế.</li>
<li>Che chuỗi bằng <code>replace</code> với biểu thức chính quy (regex — mẫu để tìm chữ) có cờ <code>g</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Phạm vi <code>p</code> bao phạm vi <code>s</code> khi <code>s === p</code> hoặc <code>s</code> bắt đầu bằng <code>p</code> <em>cộng thêm dấu gạch chéo</em>.</li>
<li>Phạm vi của một nhóm: ghép <code>db.subscription</code>, <code>/resourceGroups/</code> và tên nhóm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so phạm vi bằng <code>startsWith</code> trần.</strong> <code>rg-labflow-lab-demo</code> bắt đầu bằng chữ <code>rg-labflow-lab</code> nhưng không nằm <em>trong</em> nhóm đó. Bỏ dấu gạch chéo là bạn tự "cấp" Contributor cho mình ở nhóm hàng xóm, và script sẽ đề nghị xoá nó. Đây là kết quả chạy thật của lời giải khi bỏ đúng đoạn <code>+ '/'</code>:</p></div>
<div class="out">FAIL  1b tên gần giống không phải con  (nhận ["Contributor","Reader"])
FAIL  3b chỉ có Reader thì phải hỏi  (nhận "DELETE")
12/14 đạt
DELETE rg-labflow-lab-demo  quyền: Contributor+Reader</div>
<p>Hình dung cách quyền đi xuống: mỗi tầng dưới nằm <em>sau một dấu gạch chéo</em> của tầng trên.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/subscriptions/sub-learning</span><span class="lz-v">Reader của nhóm intern → mọi nhóm bên dưới đều đọc được.</span></div>
  <div class="lz-layer"><span class="lz-k">…/resourceGroups/rg-labflow-lab</span><span class="lz-v">Thêm Contributor, chỉ ở đây và tài nguyên bên trong.</span></div>
  <div class="lz-layer"><span class="lz-k">…/resourceGroups/rg-labflow-lab/providers/…</span><span class="lz-v">Tài nguyên con: nhận cả Reader lẫn Contributor.</span></div>
  <div class="lz-layer"><span class="lz-k">…/resourceGroups/rg-labflow-lab-demo</span><span class="lz-v">Nhóm anh em, không phải con: chỉ có Reader từ subscription.</span></div>
</div>
<p>Mô phỏng này bỏ qua nhiều thứ: management group (đường dẫn của nó không phải tiền tố của subscription nên cách so chuỗi này không bắt được), deny assignment (lệnh cấm), nhóm lồng nhóm, vai trò tự định nghĩa, và khác biệt chữ hoa chữ thường. Azure thật tính đủ; đừng dùng bốn hàm này thay cho Azure.</p>

<h3>Phần B — làm trên tài khoản của bạn</h3>
<p>Trước khi tạo gì, mở lại ngân sách <code>budget-labflow</code> và nhìn thấy người nhận. Phần này chỉ tạo hai resource group <em>rỗng</em>, không tạo máy hay cơ sở dữ liệu. Nhóm thứ hai đóng vai "production giả" để thử chốt xoá.</p>
<p>Lưu thêm <code>redact-file.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [input, output, file = './audit.mjs'] = process.argv.slice(2);
if (!input || !output) throw new Error('usage: node redact-file.mjs &lt;in&gt; &lt;out&gt; [audit file]');
const { redact } = await import(pathToFileURL(resolve(file)));
writeFileSync(output, redact(readFileSync(input, 'utf8')));
process.stdout.write(readFileSync(output, 'utf8'));</code></pre>
<p>Thử nó trên một tệp giả <code>account.sample.json</code> trước:</p>
<pre><code class="language-json">{
  "name": "sub-learning",
  "tenant": "aaaaaaaa-0000-1111-2222-bbbbbbbbbbbb",
  "user": "cuong.test@example.com"
}</code></pre>
<p>Với lời giải ở phần A, <code>node redact-file.mjs account.sample.json account.json</code> in (chạy thật ở máy soạn):</p>
<div class="out">{
  "name": "sub-learning",
  "tenant": "&lt;guid&gt;",
  "user": "&lt;email&gt;"
}</div>
<p>Hai lệnh liệt kê dưới đây chỉ nhận <strong>một</strong> tag mỗi lần. Trợ giúp thật của Azure CLI (chạy ở máy soạn, không đăng nhập):</p>
<div class="out">$ az version --query '"azure-cli"' -o tsv
2.93.0

$ az group list --help   (đoạn trích)
    az group list : List resource groups.
    --tag              : A single tag in 'key[=value]' format. Use '' to clear existing tags.

$ az resource list --help   (đoạn trích)
    az resource list : List resources.
    --tag               : A single tag in 'key[=value]' format. Use '' to clear existing tags.</div>
<p>Muốn lọc theo hai tag cùng lúc thì dùng <code>--query</code> với JMESPath (ngôn ngữ truy vấn trên JSON). Chạy lần lượt trong Git Bash, WSL, macOS hoặc Linux:</p>
<pre><code class="language-bash">az login
az account show --query name --output tsv        # đúng subscription học chưa?

az group create --name rg-labflow-lab --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=lab budget=learning
az group create --name rg-labflow-keep --location southeastasia &#92;
  --tags owner=&lt;your-name&gt; environment=prod budget=learning

az group list --tag environment=lab --output table
az group list --query "[?tags.environment=='lab' &amp;&amp; tags.owner=='&lt;your-name&gt;'].name" --output tsv

mkdir -p evidence
az account show --query "{name:name, tenant:tenantId, user:user.name}" --output json &gt; evidence/account.raw.json
az group list --query "[?starts_with(name,'rg-labflow-')].{id:id, name:name, tags:tags}" --output json &gt; evidence/groups.raw.json
me=$(az ad signed-in-user show --query id --output tsv)
az role assignment list --assignee-object-id "$me" --all --include-groups &#92;
  --query "[].{role:roleDefinitionName, scope:scope}" --output json &gt; evidence/roles.raw.json

for f in account groups roles; do node redact-file.mjs evidence/$f.raw.json evidence/$f.json; done
az consumption budget list --output table

./lab-down.sh rg-labflow-keep                    # phải bị từ chối</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> bảng chỉ có <code>rg-labflow-lab</code> khi lọc <code>environment=lab</code> (nếu subscription không còn nhóm lab nào khác của bạn); ba tệp trong <code>evidence/</code> không còn GUID hay email; <code>lab-down.sh</code> dừng với dòng bắt đầu bằng <code>STOP:</code> vì tag là <code>prod</code>. Danh sách quyền của chủ tài khoản học thường có một vai cao ở subscription. Gói không hỗ trợ Budgets thì lệnh ngân sách có thể lỗi hoặc rỗng — ghi lại điều đó. <strong>Đạt khi:</strong> cả ba điều đầu đúng.</p></div>
<p>PowerShell (trình dòng lệnh của Windows) có cách viết vòng lặp, biến và chuyển hướng tệp khác; Windows PowerShell 5.1 còn ghi tệp bằng UTF-16, làm script đọc UTF-8 bị rác. Vì vậy hãy dùng Git Bash hoặc WSL cho khối lệnh trên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — commit bằng chứng thô.</strong> Output của <code>az</code> chứa tenant ID, subscription ID và email đăng nhập. Đó không phải mật khẩu, nhưng ở dự án thật nó là thông tin của khách, và giúp kẻ lừa đảo viết thư giả trông rất thật. Thêm <code>*.raw.json</code> và <code>node_modules/</code> vào <code>.gitignore</code> <em>trước</em> lần <code>git add</code> đầu tiên. <code>redact</code> không che tên tài nguyên, tên công ty hay tên người: vẫn phải mở tệp ra đọc. Không bao giờ chép thư mục <code>~/.azure</code> (nơi Azure CLI giữ phiên đăng nhập) vào repo.</p></div>

<h3>🛠 Mốc dự án 0 — nộp thẻ nền móng của đề tài bạn</h3>
<p>Đầu ra là repo LabFlow (hoặc đề tài bạn đã đăng ký) có <code>moc0.yml</code>, thư mục <code>evidence/</code> đã che, và một đoạn README 5 dòng: đề tài, ai dùng, bí mật nào, dọn bằng lệnh gì, hỏi ai khi không chắc. Thẻ <code>du-an.yml</code> viết ở bài Bắt đầu (2/2) cũng nằm trong repo này. Lệnh viết README và chép thẻ nằm ở Phần C.</p>
<table>
<thead><tr><th>Đề tài</th><th>Ba thứ sẽ cần giữ kín hoặc giữ kỹ (ghi vào README)</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>chuỗi kết nối CSDL, lịch đặt phòng, dữ liệu cảm biến</td></tr>
<tr><td>Thư viện mượn trả</td><td>chuỗi kết nối CSDL, thông tin người mượn, khoá gửi email nhắc hạn</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>chuỗi kết nối CSDL, đơn hàng, khoá cổng thanh toán (chỉ khoá thử)</td></tr>
<tr><td>Nộp và chấm bài</td><td>chuỗi kết nối CSDL, tệp bài nộp, điểm số</td></tr>
<tr><td>Đồ án SWP391 / tự chọn</td><td>tự liệt kê; hỏi cả nhóm trước khi đưa gì lên repo</td></tr>
</tbody>
</table>
<p>Chỉ liệt kê <em>tên loại</em> bí mật, không ghi giá trị. Đề tài khác LabFlow vẫn giữ tiền tố <code>rg-labflow-</code> để <code>lab-down.sh</code> nhận ra. Đây là <code>moc0.yml</code> chưa điền xong — bạn phải điền nốt. Dòng <code>owner: cuong</code> có sẵn chỉ là ví dụ: <strong>đổi <code>cuong</code> thành đúng giá trị <code>owner</code> bạn đã gắn ở Phần B</strong>. Bộ kiểm chỉ xem ô đó có chữ hay không, nên để nguyên tên giả vẫn báo <code>ĐẠT</code>. Còn <code>cuong</code> trong <code>handover.json</code> thì giữ nguyên, đó là dữ liệu giả của Phần A.</p>
<pre><code class="language-yaml">topic: LabFlow
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90]
  recipientChecked: false
access: ""
resourceGroup:
  name: rg-labflow-lab
  tags:
    owner: cuong
    environment: lab
devops:
  organization: ""
  project: LabFlow
  agent: ""
cleanup: ""</code></pre>
<p>Một bản đã điền để tham khảo dạng. Lưu thành <code>moc0.example.yml</code> (mục Thực hành có dùng). Tên tổ chức và <code>owner</code> trong đó là giả, đừng chép sang thẻ của bạn:</p>
<pre><code class="language-yaml">topic: LabFlow
budget:
  name: budget-labflow
  alerts: [actual-50, actual-90, forecast-100]
  recipientChecked: true
access: Owner at subscription scope (my own learning subscription)
resourceGroup:
  name: rg-labflow-lab
  tags:
    owner: cuong
    environment: lab
    budget: learning
devops:
  organization: example-labflow
  project: LabFlow
  agent: none-yet
  reason: no parallel job granted to the organization yet
cleanup: az group delete --name rg-labflow-lab</code></pre>
<p>Bộ kiểm <code>check-moc0.mjs</code> (quy ước của khoá, không phải công cụ Azure):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'moc0.yml';
const text = readFileSync(file, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

const alerts = card.budget?.alerts ?? [];
need(alerts.filter((a) =&gt; a.startsWith('actual-')).length &gt;= 2, 'budget.alerts: cần 2 ngưỡng actual');
need(alerts.some((a) =&gt; a.startsWith('forecast-')), 'budget.alerts: cần 1 ngưỡng forecast');
need(card.budget?.recipientChecked === true, 'budget.recipientChecked: chưa kiểm người nhận');
need(/ at .+ scope/.test(card.access ?? ''), 'access: viết dạng "&lt;role&gt; at &lt;phạm vi&gt; scope"');
need(card.resourceGroup?.name?.startsWith('rg-labflow-'), 'resourceGroup.name: bắt đầu bằng rg-labflow-');
for (const t of ['owner', 'environment', 'budget']) {
  need(card.resourceGroup?.tags?.[t], &#96;resourceGroup.tags.&#36;{t}: thiếu&#96;);
}
need(card.devops?.organization, 'devops.organization: trống');
const agents = ['microsoft-hosted', 'self-hosted', 'none-yet'];
need(agents.includes(card.devops?.agent), &#96;devops.agent: một trong &#36;{agents.join(' | ')}&#96;);
need(card.devops?.agent !== 'none-yet' || card.devops?.reason, 'devops.reason: chưa có agent thì ghi lý do');
need((card.cleanup ?? '').startsWith('az group delete '), 'cleanup: ghi lệnh az group delete');
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log(&#96;kiểm &#36;{file}&#96;);
for (const e of errors) console.log(&#96;  - &#36;{e}&#96;);
console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Chạy thật ở máy soạn, lần đầu trên thẻ trống, lần sau trên bản đã điền (<code>exit</code> do máy soạn ghi thêm):</p>
<div class="out">kiểm moc0.yml
  - budget.alerts: cần 1 ngưỡng forecast
  - budget.recipientChecked: chưa kiểm người nhận
  - access: viết dạng "&lt;role&gt; at &lt;phạm vi&gt; scope"
  - resourceGroup.tags.budget: thiếu
  - devops.organization: trống
  - devops.agent: một trong microsoft-hosted | self-hosted | none-yet
  - cleanup: ghi lệnh az group delete
CHƯA ĐẠT: 7 lỗi
exit 1
kiểm moc0.example.yml
ĐẠT
exit 0</div>
<p>Bộ kiểm chỉ đọc chữ trong tệp. Nó không vào Azure để xem ngân sách có thật không: <code>recipientChecked: true</code> là lời bạn tự khai, nên chỉ khai sau khi đã nhìn.</p>
<h3>Phần C — để pipeline chấm lại</h3>
<p>Máy bạn xanh chưa đủ; người khác phải chạy lại được. Tệp <code>azure-pipelines.yml</code> này <em>thay</em> tệp thử agent ở bài 0.1:</p>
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
    displayName: Audit rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card</code></pre>
<p><code>npm ci</code> cài đúng các bản ghi trong <code>package-lock.json</code> (tệp khoá phiên bản), nên phải commit cả tệp đó. Đọc lại YAML bằng js-yaml để chắc thụt lề đúng (chạy thật):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci
step 3: node check.mjs ./audit.mjs
step 4: node check-moc0.mjs moc0.yml</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">Trigger</span><span class="lz-d">Đẩy lên nhánh <code>main</code> thì pipeline tự chạy.</span></div>
  <div class="lz-step"><span class="lz-k">agent</span><span class="lz-t">Node 22 + npm ci</span><span class="lz-d">Một máy sạch, không có gì của máy bạn.</span></div>
  <div class="lz-step"><span class="lz-k">cổng 1</span><span class="lz-t">check.mjs</span><span class="lz-d">Mã thoát khác 0 thì bước đỏ, dừng lại.</span></div>
  <div class="lz-step"><span class="lz-k">cổng 2</span><span class="lz-t">check-moc0.mjs</span><span class="lz-d">Thẻ mốc thiếu mục thì cả lượt chạy đỏ.</span></div>
</div>
<pre><code class="language-bash"># đã clone ở bài 0.1 thì không clone lại, chỉ lấy bản mới nhất
[ -d LabFlow ] || git clone https://dev.azure.com/&lt;your-org&gt;/LabFlow/_git/LabFlow
git -C LabFlow switch main 2&gt;/dev/null || git -C LabFlow switch -c main
git -C LabFlow pull          # repo còn trống thì lệnh này báo lỗi, bỏ qua được</code></pre>
<p>Khối trên mới chỉ lấy repo về. Trước khi commit, dùng trình soạn thảo tạo (hoặc sửa) <code>LabFlow/README.md</code> với đúng 5 dòng theo mẫu dưới: đề tài, ai dùng, loại bí mật, lệnh dọn, hỏi ai. Thay mọi chỗ trong <code>&lt;…&gt;</code> bằng nội dung của bạn. Repo đã có sẵn README thì thay nội dung của nó.</p>
<pre><code class="language-text">- Topic: &lt;your topic&gt;
- Users: &lt;who uses it&gt;
- Secrets (kinds only, never values): &lt;kind 1&gt;, &lt;kind 2&gt;, &lt;kind 3&gt;
- Clean-up: az group delete --name rg-labflow-lab
- Ask when unsure: &lt;a role or a name, no e-mail address&gt;</code></pre>
<p>Rồi chép tệp và commit, vẫn đứng ở <code>azure-lab</code>. <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Bài Bắt đầu (2/2)</a> không quy định thư mục cho <code>du-an.yml</code>: nếu bạn lưu nó ở chỗ khác, thay <code>du-an.yml</code> trong dòng <code>cp</code> bằng đường dẫn tới tệp đó (ví dụ <code>../start-here/du-an.yml</code>, trong đó <code>start-here</code> là tên giả định). Chưa viết thì viết theo bài đó trước. Trong thẻ, <code>owner</code> cũng phải là giá trị của bạn.</p>
<pre><code class="language-bash">cat LabFlow/README.md         # đọc lại: đủ 5 dòng của bạn chưa?
cp package.json package-lock.json handover.json audit.mjs check.mjs moc0.yml check-moc0.mjs azure-pipelines.yml LabFlow/
cp du-an.yml LabFlow/         # tệp nằm chỗ khác thì ghi đường dẫn tới nó
mkdir -p LabFlow/evidence
cp evidence/account.json evidence/groups.json evidence/roles.json LabFlow/evidence/
printf 'node_modules/&#92;n*.raw.json&#92;n' &gt;&gt; LabFlow/.gitignore
git -C LabFlow add .
git -C LabFlow status         # đọc danh sách trước khi commit
git -C LabFlow commit -m "feat: milestone 0 evidence"
git -C LabFlow push -u origin main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> <code>git -C LabFlow status</code> không liệt kê <code>node_modules/</code> hay tệp <code>.raw.json</code>; nếu pipeline đã tạo ở bài 0.1, lần push này khởi động một lượt chạy có bốn bước theo thứ tự trên. Chưa có thì tạo ở Pipelines → New pipeline. <code>git -C LabFlow ls-files README.md du-an.yml</code> in đủ hai tên. Báo thiếu job song song là chuyện suất máy (xem bài 0.1): làm tiếp đoạn "Khi chưa có agent" ngay dưới. <strong>Đạt khi:</strong> lượt chạy xanh, hoặc hai phép kiểm trên máy thoát với mã 0 và thẻ <em>trong repo</em> ghi đúng lý do.</p></div>
<h4>Khi chưa có agent: sửa thẻ rồi đưa bản mới lên repo</h4>
<p>Lúc này repo đang giữ <em>bản chép</em> của <code>moc0.yml</code>. Sửa tệp trong <code>azure-lab</code> không làm bản trong <code>LabFlow</code> đổi theo.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sửa bản gốc</span><span class="lz-d">Trong <code>azure-lab/moc0.yml</code>, ghi <code>agent: none-yet</code> và thêm dòng <code>reason:</code> dưới <code>devops</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Chạy <code>check.mjs</code> và <code>check-moc0.mjs</code> trên máy.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chép đè</span><span class="lz-d">Đưa bản đã sửa vào thư mục <code>LabFlow</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Commit và push</span><span class="lz-d">Lúc này repo mới có lý do bạn vừa ghi.</span></div>
</div>
<pre><code class="language-bash"># đã sửa azure-lab/moc0.yml (agent: none-yet + reason); đứng ở thư mục azure-lab
node check.mjs ./audit.mjs
node check-moc0.mjs moc0.yml &amp;&amp; cp moc0.yml LabFlow/
git -C LabFlow commit -am "docs: agent status"
git -C LabFlow push</code></pre>
<p>Dòng <code>cp</code> chỉ chạy khi bộ kiểm thẻ đạt (nhờ <code>&amp;&amp;</code>). Nếu thẻ trong repo đã ghi đúng từ trước, Git báo không có gì để commit — không sao.</p>

<h3>Dọn sạch và chốt Mốc 0</h3>
<p>Lệnh DỌN. Nhóm "prod giả" bị <code>lab-down.sh</code> chặn là đúng thiết kế, nên bạn xoá nó bằng tay và đọc kỹ tên trước khi đồng ý:</p>
<pre><code class="language-bash">./lab-down.sh rg-labflow-lab
az group delete --name rg-labflow-keep     # không thêm --yes
az group exists --name rg-labflow-lab
az group exists --name rg-labflow-keep</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure dành cho khoá) — trên máy bạn, cần thấy:</strong> mỗi lệnh xoá hỏi xác nhận; hai lệnh cuối trả <code>false</code>. <strong>Đạt khi:</strong> cả hai là <code>false</code>. Ngân sách và tổ chức Azure DevOps thì giữ lại cho các chương sau.</p></div>

<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> <code>node check-moc0.mjs moc0.yml</code> in <code>ĐẠT</code>; repo có <code>README.md</code> 5 dòng và <code>du-an.yml</code>, không chứa <code>.raw.json</code>; <code>az group exists --name rg-labflow-lab</code> và <code>az group exists --name rg-labflow-keep</code> đều trả <code>false</code>.</p></div>

<h3>Rubric chấm (tổng 10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Kiểm bằng</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td><code>rolesAt</code> đúng, kể cả tên gần giống</td><td>check 1a, 1b</td><td>2</td></tr>
<tr><td><code>stillBilling</code></td><td>check 2a–2d</td><td>1</td></tr>
<tr><td><code>verdict</code> không đề nghị xoá nhầm</td><td>check 3a–3f</td><td>2</td></tr>
<tr><td><code>redact</code> và bằng chứng sạch</td><td>check 4a, 4b + mở tệp đọc</td><td>1</td></tr>
<tr><td>Ngân sách có ngưỡng và người nhận</td><td>ảnh chụp đã che email, hoặc lý do gói không hỗ trợ</td><td>1</td></tr>
<tr><td>Hai nhóm đủ tag, chốt xoá từ chối nhóm prod, dọn xong</td><td>dòng <code>STOP:</code> + <code>false</code></td><td>1</td></tr>
<tr><td>Repo và pipeline (hoặc lý do rõ ràng)</td><td>link lượt chạy hay ghi chú</td><td>1</td></tr>
<tr><td>Thẻ <code>moc0.yml</code> đạt và README 5 dòng</td><td><code>ĐẠT</code> + người khác đọc hiểu</td><td>1</td></tr>
</tbody>
</table>
<p>Trừ hết điểm lab nếu repo chứa mật khẩu, token (thẻ phiên đăng nhập) hay khoá: gỡ khỏi lịch sử chưa đủ, phải thu hồi và đổi cái đã lộ.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Cho <code>handover.json</code> thêm bảng <code>parent</code> và để <code>rolesAt</code> hiểu quyền gán ở management group. Viết một trường hợp kiểm mới trước khi sửa mã.</li>
<li>Viết bộ chuyển <code>evidence/groups.raw.json</code> thật thành dạng <code>groups</code> của <code>handover.json</code> rồi chạy <code>report.mjs</code>. Chỉ in kết quả, <em>không</em> nối với lệnh xoá.</li>
<li>Thêm kết quả <code>ASK</code> khi nhóm <code>DELETE</code> được nhưng còn đĩa: dữ liệu trên đĩa có ai cần không?</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần</h3>
<p>cuongthai.com chạy trên một VPS (máy chủ ảo thuê trọn gói), deploy bằng script, bí mật trong tệp <code>.env</code> trên máy chủ. Một người vận hành thì chưa cần tag chủ sở hữu hay hàm tính quyền: cái gì trên máy cũng là của người đó. Ý "cổng chặn bằng máy" thì nó đã có: sau sự cố 02/07/2026 (production chạy bản dựng dở, thiếu route <code>/api/v1/gifs</code>), web thêm smoke-test (phép thử nhanh sau deploy) coi route trả 404 là deploy hỏng. <code>check-moc0.mjs</code> trong pipeline là cùng một kiểu cổng. Kiểm kê theo tag đáng làm khi nhiều người cùng tạo tài nguyên và tiền tính theo mức dùng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường được cấp Reader hoặc Contributor ở một resource group trong tenant của khách. Việc đầu tiên là đọc, không phải dọn.</li>
<li>Xoá tài nguyên đi qua phiếu việc (work item) có người duyệt; tag chủ sở hữu, môi trường, mã chi phí là bắt buộc, và Azure Policy (luật tự động) có thể ép điều đó — <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5</a>.</li>
<li>Thứ không được xoá có resource lock (khoá chống xoá) — <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">bài 1.3</a>.</li>
<li>Quyền gán cho group, không gán lẻ. Pipeline dùng service connection với workload identity federation (không lưu mật khẩu).</li>
<li>Bằng chứng gửi khách được lưu ở nơi khách cho phép, không phải repo cá nhân.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "Em được giao dọn một subscription, bước đầu tiên là gì?"</strong><br>Trả lời mẫu: xác nhận đúng tenant và subscription, đọc quyền của mình, liệt kê nhóm và tag, lập danh sách xoá/giữ/hỏi rồi xin duyệt; chưa xoá gì.<br>Hỏi tiếp: "Vì sao không xoá luôn nhóm không tag?" — không tag nghĩa là không biết chủ, không phải là vô chủ; xoá không hoàn tác.<br>Lỗi hay gặp: trả lời ngay bằng <code>az group delete --yes</code>.</p>
<p><strong>2. (Fresher) "Reader ở subscription và Contributor ở một resource group thì được gì?"</strong><br>Trả lời mẫu: hai lần gán cộng lại; đọc mọi thứ trong subscription, tạo sửa xoá chỉ trong nhóm đó; Contributor không gán quyền cho người khác.<br>Hỏi tiếp: "Vì sao không gỡ bớt được bằng một role hẹp hơn ở tầng con?" — gán quyền chỉ cộng thêm; muốn hẹp lại thì sửa lần gán ở tầng cha (deny assignment là cơ chế riêng).<br>Lỗi hay gặp: nói "role ở tầng con ghi đè tầng cha".</p>
<p><strong>3. (1–2 năm) "Làm sao tự động hoá việc dọn mà không gây tai nạn?"</strong><br>Trả lời mẫu: chạy ở chế độ chỉ báo cáo trước, chỉ áp cho môi trường thử, yêu cầu nhiều điều kiện cùng đúng, mặc định là hỏi, có kiểm thử cho luật, khoá những thứ không được xoá, ghi nhật ký.<br>Hỏi tiếp: "Tag do người dùng tự đặt, tin được không?" — không hoàn toàn: ai sửa được tag thì đổi được kết quả; cần quyền hẹp, policy và duyệt.<br>Lỗi hay gặp: chỉ lọc theo tiền tố tên.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Một cách làm, không phải cách duy nhất:</p>
<pre><code class="language-javascript">// Role names that user db.me has at &#96;scope&#96;: direct, through groups, and inherited from parents.
export function rolesAt(db, scope) {
  const who = new Set([db.me, ...db.myGroups]);
  const covers = (parent) =&gt; scope === parent || scope.startsWith(parent + '/');
  const names = db.assignments
    .filter((a) =&gt; who.has(a.principal) &amp;&amp; covers(a.scope))
    .map((a) =&gt; a.role);
  return [...new Set(names)].sort();
}

// true when the resource still costs money.
export function stillBilling(resource) {
  switch (resource.type) {
    case 'vm': return resource.powerState !== 'VM deallocated';
    case 'disk': return true;
    case 'appServicePlan': return resource.tier !== 'Free';
    default: return true; // unknown type: assume it costs until someone checks
  }
}

// 'DELETE' | 'KEEP' | 'ASK' for one resource group of the handover.
export function verdict(db, group) {
  if (!group.name.startsWith('rg-labflow-')) return 'KEEP'; // not ours at all
  const tags = group.tags ?? {};                             // no tags -&gt; null
  if (tags.owner !== db.me) return 'ASK';                    // someone else's, or unknown
  if (tags.environment !== 'lab') return 'KEEP';             // never delete non-lab here
  const roles = rolesAt(db, &#96;&#36;{db.subscription}/resourceGroups/&#36;{group.name}&#96;);
  const canWrite = roles.includes('Contributor') || roles.includes('Owner');
  return canWrite ? 'DELETE' : 'ASK';
}

// Mask GUIDs and e-mail addresses before a file leaves your machine.
export function redact(text) {
  return text
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '&lt;guid&gt;')
    .replace(/[&#92;w.+#-]+@[&#92;w-]+(&#92;.[&#92;w-]+)+/g, '&lt;email&gt;');
}</code></pre>
<p>Lưu thành <code>audit.solution.mjs</code>, chạy <code>node check.mjs ./audit.solution.mjs</code> (chạy thật ở máy soạn):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo mục "Yêu cầu" của lab
PASS  1a quyền qua nhóm + kế thừa
PASS  1b tên gần giống không phải con
PASS  2a VM "stopped" vẫn tốn tiền
PASS  2b VM "deallocated" thì không
PASS  2c plan Basic không có app vẫn tốn
PASS  2d loại lạ: coi là còn tốn
PASS  3a lab của mình, có quyền ghi
PASS  3b chỉ có Reader thì phải hỏi
PASS  3c environment=prod thì giữ
PASS  3d đồ của người khác thì hỏi
PASS  3e không tag (null) thì hỏi
PASS  3f nhóm ngoài dự án thì giữ
PASS  4a che GUID
PASS  4b che email
14/14 đạt
exit 0</div>
<p>Và <code>node report.mjs ./audit.solution.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc handover.json
DELETE rg-labflow-lab       quyền: Contributor+Reader
       còn tốn tiền: plan-booking
ASK    rg-labflow-lab-demo  quyền: Reader
       còn tốn tiền: (không thấy)
KEEP   rg-labflow-web       quyền: Reader
       còn tốn tiền: (không thấy)
ASK    rg-labflow-sensor    quyền: Reader
       còn tốn tiền: vm-sensor
ASK    rg-labflow-tmp       quyền: Reader
       còn tốn tiền: disk-tmp
KEEP   NetworkWatcherRG     quyền: Reader
       còn tốn tiền: (không thấy)</div>
<p>Câu trả lời cho mentor từ bản này: xoá được một nhóm (<code>rg-labflow-lab</code>, đang tốn tiền vì plan Basic); hỏi mentor và người tên <code>minh</code> về ba nhóm, trong đó <code>vm-sensor</code> đang "stopped" nên vẫn tính tiền máy và <code>disk-tmp</code> vẫn tính tiền đĩa; giữ hai nhóm. "(không thấy)" nghĩa là dữ liệu này không có gì đang tốn, không phải Azure đã xác nhận bằng 0.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dùng <code>audit.solution.mjs</code> hoặc bản của bạn đã đạt 14/14. Trong <code>handover.json</code>, đổi <code>owner</code> của <code>rg-labflow-sensor</code> thành <code>cuong</code>. <em>Đoán</em> kết quả trước khi chạy <code>report.mjs</code>.</li>
<li>Thêm một lần gán <code>Contributor</code> cho <code>grp-labflow-interns</code> ở đúng phạm vi nhóm đó, chạy lại. Nghĩ xem: ai sửa được tag thì ảnh hưởng gì tới script?</li>
<li>Trả <code>handover.json</code> về như cũ. Thử trên <em>bản sao</em>, không đụng thẻ thật: <code>cp moc0.yml moc0.test.yml</code> (thẻ của bạn chưa đạt thì dùng <code>cp moc0.example.yml moc0.test.yml</code>). Mở <code>moc0.test.yml</code>, thêm dòng <code>contact: someone@example.com</code> vào cuối, chạy <code>node check-moc0.mjs moc0.test.yml</code>, rồi xoá bản sao bằng <code>rm moc0.test.yml</code>.</li>
<li>Viết ba câu tiếng Việt cho mentor: nhóm nào xoá, nhóm nào hỏi ai, cái gì đang tốn tiền.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 nhóm <code>rg-labflow-sensor</code> vẫn là <code>ASK</code> (đổi tên chủ không cho bạn quyền xoá); bước 2 dòng đó thành <code>DELETE</code> với quyền <code>Contributor+Reader</code>; bước 3 in đúng một lỗi về địa chỉ email.</p></div>
<p>Bài kế: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-3-quiz">0.3 — Kiểm tra chương 0</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Handover (bàn giao)</span><span class="v">Nhận lại việc và tài nguyên người khác đã làm.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Chỗ một quyền có hiệu lực; tầng con nằm trong đường dẫn của tầng cha.</span></div>
<div class="kv"><span class="k">Verdict (phán quyết)</span><span class="v">Kết luận xoá, giữ hay hỏi cho một nhóm.</span></div>
<div class="kv"><span class="k">Redact (che thông tin)</span><span class="v">Thay dữ liệu nhạy cảm bằng ký hiệu trước khi chia sẻ.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">0 là thành công; khác 0 làm bước pipeline đỏ.</span></div>
<div class="kv"><span class="k">Lock file (tệp khoá phiên bản)</span><span class="v">Ghi đúng bản gói đã cài để máy khác cài y hệt.</span></div>
<div class="kv"><span class="k">Deallocated (đã giải phóng)</span><span class="v">Máy ảo trả phần cứng; hết tiền máy, đĩa vẫn tính.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Quyền hiệu lực = trực tiếp + qua group + kế thừa từ phạm vi cha, và các lần gán cộng lại.</li>
<li>So phạm vi phải so theo từng đoạn đường dẫn, không so tiền tố chữ.</li>
<li>Khi không chắc chủ hay không đủ quyền, kết luận là hỏi, không phải xoá.</li>
<li>"Stopped" chưa phải hết tiền; plan trả phí không có app vẫn tính.</li>
<li>Che và đọc lại bằng chứng trước khi commit.</li>
<li>Phép kiểm có mã thoát đưa vào pipeline được, để không ai phải nhớ chạy tay.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Understand scope for Azure RBAC</span><span class="lc-sub">Bốn tầng phạm vi và cách quyền kế thừa.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">What is Azure RBAC?</span><span class="lc-sub">Gán vai trò, quyền cộng dồn và deny assignment.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Use tags to organize Azure resources</span><span class="lc-sub">Giới hạn của tag và quy tắc kế thừa.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/delete-resource-group" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete resource groups and resources</span><span class="lc-sub">Xoá những gì và vì sao không hoàn tác được.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">VM states and billing status</span><span class="lc-sub">Trạng thái nguồn nào vẫn bị tính tiền.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/query-azure-cli" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Query Azure CLI output with JMESPath</span><span class="lc-sub">Lọc và định hình JSON bằng --query.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines YAML schema</span><span class="lc-sub">trigger, pool, steps và task.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">Bản đối chiếu chính thức giữa hai đám mây.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz (8 questions)|||0.3 — Kiểm tra chương 0 (8 câu)",
      slug: "azd-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Mục 0: quyền Azure RBAC, chốt trên pipeline, quyền trong tenant khách, chi phí và ngân sách, tag, kiểm kê và bằng chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Quiz</span>
<h2>Before you create anything on Azure, you can say where you stand, what you may do and what it costs</h2>
<p class="lead">Eight situations from the four lessons of Section 0, about the kind of thing an intern may meet in the first week. You have 12 minutes. Read the command or the setting in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can draw tenant → management group → subscription → resource group → resource, and say which way access flows.</li>
<li>I can explain what notActions does, and why it is not the same as an explicit Deny in AWS IAM.</li>
<li>I can name the three separate doors: Entra ID (identity), Azure RBAC (role-based access to resources) and Azure DevOps.</li>
<li>I can say when a virtual machine still costs money, and what a budget does and does not do.</li>
<li>I can create a lab resource group with tags, protect the delete command and clean up.</li>
<li>I can decide delete, keep or ask for a resource group, and mask evidence before committing it.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Start here 1/2</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Start here 2/2</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1 Lab setup</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-2-lab">0.2 Chapter lab</a>.</p>
<h3>The thread of the section in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Map</span><span class="lz-t">Azure and Azure DevOps</span><span class="lz-d">The resource tree, role assignments, and controls on a pipeline (an automated build and deploy chain).</span></div><div class="lz-step"><span class="lz-k">First week</span><span class="lz-t">Read before you touch</span><span class="lz-d">Right tenant (the identity space of an organisation), right subscription (billing unit), your real access.</span></div><div class="lz-step"><span class="lz-k">Setup</span><span class="lz-t">Alarm first, resources second</span><span class="lz-d">Multi-factor sign-in, budget with recipients, one tagged resource group per lab.</span></div><div class="lz-step"><span class="lz-k">Practice</span><span class="lz-t">Audit, prove, clean</span><span class="lz-d">Delete, keep or ask; masked evidence; checks that a pipeline can run again.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading a word as stronger than it is.</strong> "Added", "stopped", "ignored" and "budget" all sound final. Before you answer, ask: which system or scope does this act on, and does it block something or only describe, warn or subtract? Then check the real state instead of trusting the word.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then redo the matching command or simulation from the lesson. At work or in an interview, saying "I would check the scope first" and naming the command is a better answer than a guess.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — What is Azure role-based access control?</span><span class="lc-sub">Principal, role, scope, and how several assignments add up.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Cost Management and Billing</span><span class="lc-sub">Official documentation for budgets, alerts and cost analysis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Kiểm tra</span>
<h2>Trước khi tạo bất cứ gì trên Azure, bạn nói được mình đứng ở đâu, được làm gì và tốn gì</h2>
<p class="lead">Tám tình huống rút từ bốn bài của Mục 0, đúng loại chuyện một intern (thực tập sinh) có thể gặp trong tuần đầu. Bạn có 12 phút. Đọc kỹ lệnh hoặc cấu hình trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi vẽ được cây tenant → management group (nhóm quản lý) → subscription → resource group → tài nguyên, và nói được quyền chảy theo chiều nào.</li>
<li>Tôi giải thích được notActions (phần hành động bị trừ khỏi role) làm gì, và vì sao nó khác dòng Deny (cấm) trong AWS IAM.</li>
<li>Tôi kể được ba cánh cửa tách nhau: Entra ID (danh tính), Azure RBAC (phân quyền tài nguyên theo vai trò) và Azure DevOps.</li>
<li>Tôi nói được khi nào máy ảo vẫn tính tiền, budget (ngân sách) làm gì và không làm gì.</li>
<li>Tôi tạo được resource group (nhóm tài nguyên) cho lab có tag (nhãn), chặn nhầm cho lệnh xoá và dọn sạch.</li>
<li>Tôi quyết định được xoá, giữ hay hỏi cho một nhóm, và che bằng chứng trước khi commit.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">Bắt đầu 1/2</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-9-bat-dau-khi-khong-co">Bắt đầu 2/2</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1 Dựng lab</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-0-2-lab">0.2 Lab chương</a>.</p>
<h3>Mạch của cả mục trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bản đồ</span><span class="lz-t">Azure và Azure DevOps</span><span class="lz-d">Cây tài nguyên, lần gán vai trò, và các chốt trên pipeline (chuỗi build và deploy tự động).</span></div><div class="lz-step"><span class="lz-k">Tuần đầu</span><span class="lz-t">Đọc trước khi đụng</span><span class="lz-d">Đúng tenant (không gian danh tính của tổ chức), đúng subscription (đơn vị tính tiền), đúng quyền thật của mình.</span></div><div class="lz-step"><span class="lz-k">Dựng lab</span><span class="lz-t">Chuông trước, tài nguyên sau</span><span class="lz-d">MFA (xác thực nhiều lớp), ngân sách có người nhận, mỗi lab một resource group có tag.</span></div><div class="lz-step"><span class="lz-k">Thực hành</span><span class="lz-t">Kiểm kê, chứng minh, dọn</span><span class="lz-d">Xoá, giữ hay hỏi; bằng chứng đã che; phép kiểm để pipeline chạy lại được.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hiểu một chữ mạnh hơn sức thật của nó.</strong> "Added" (đã thêm), "stopped" (đã dừng), "ignored" (đã bỏ qua) hay "budget" (ngân sách) đều nghe như chuyện đã xong. Trước khi chọn, hãy hỏi: nó tác động lên hệ nào, phạm vi nào, và nó chặn thật hay chỉ mô tả, cảnh báo, trừ bớt? Rồi kiểm trạng thái thật thay vì tin vào cái tên.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi chạy lại lệnh hoặc mô phỏng tương ứng trong bài. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm phạm vi trước" kèm đúng tên lệnh tốt hơn là đoán.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure role-based access control là gì</span><span class="lc-sub">Ai, vai trò gì, ở phạm vi nào, và nhiều lần gán cộng lại ra sao.</span></span>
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
            "question": "An has two role assignments: Contributor on the subscription (its notActions removes Microsoft.Authorization/*/Write) and Owner on resource group rg-labflow-dev. There are no deny assignments or conditions. Where can An grant a role to a teammate?|||An có hai lần gán vai trò: Contributor ở subscription (notActions của nó trừ Microsoft.Authorization/*/Write) và Owner ở resource group rg-labflow-dev. Không có deny assignment (lệnh cấm) hay điều kiện nào. An gán được quyền cho đồng đội ở đâu?",
            "options": [
              "Nowhere, because notActions on the higher scope blocks it everywhere below|||Không ở đâu cả, vì notActions ở tầng trên chặn mọi tầng dưới",
              "In rg-labflow-dev only, not in rg-labflow-prod of the same subscription|||Chỉ ở rg-labflow-dev, không ở rg-labflow-prod cùng subscription",
              "In every resource group, because Owner is added to the whole subscription|||Ở mọi resource group, vì Owner được cộng thêm cho cả subscription",
              "In rg-labflow-prod only, because the nearest assignment overrides in dev|||Chỉ ở rg-labflow-prod, vì ở dev lần gán gần hơn ghi đè mất quyền"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Assignments add up. notActions only subtracts inside its own role, so Owner still grants the write in rg-labflow-dev. Access flows downwards, never sideways or up, so Owner on dev gives nothing in prod. The tempting first option treats notActions like an AWS explicit Deny, which it is not.|||Các lần gán cộng lại. notActions chỉ trừ bớt trong chính role đó, nên Owner vẫn cấp quyền ghi ở rg-labflow-dev. Quyền chỉ chảy xuống, không chảy ngang hay ngược lên, nên Owner ở dev không cho gì ở prod. Phương án đầu hấp dẫn vì coi notActions như dòng Deny tường minh của AWS — không phải vậy."
          },
          {
            "question": "On branch feature/x a teammate deletes the stage condition, points the deploy job at an environment with no checks, keeps service connection sc-labflow and starts the run by hand. The labflow-production environment has an approval. sc-labflow has a Branch control check that allows only refs/heads/main. What stops the deployment?|||Trên nhánh feature/x, một đồng đội xoá dòng condition (điều kiện) của stage (chặng), trỏ job deploy sang một environment (môi trường trong Pipelines) không có check, vẫn dùng service connection (kết nối dịch vụ) sc-labflow rồi chạy tay. Environment labflow-production có người duyệt. sc-labflow có check Branch control chỉ cho refs/heads/main. Cái gì chặn lần deploy này?",
            "options": [
              "The approval on labflow-production, because it follows the Azure web app|||Phần duyệt ở labflow-production, vì nó đi theo web app trên Azure",
              "The trigger block that includes only main, so a manual run cannot start|||Khối trigger chỉ include main, nên không thể chạy tay từ nhánh khác",
              "Nothing, because anyone who edits the YAML file also removes every check|||Không gì cả, vì ai sửa được tệp YAML thì cũng gỡ được mọi check",
              "The Branch control check, because it goes with the service connection|||Check Branch control, vì nó đi theo service connection"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Checks live on the resource, not in the YAML. A check on sc-labflow applies to every stage that uses that connection, and the run is not from main. The approval is on an environment the edited job no longer uses, so it is bypassed. trigger only controls automatic starts; a manual run is still possible.|||Check nằm trên tài nguyên, không nằm trong YAML. Check trên sc-labflow áp cho mọi stage dùng kết nối đó, mà lượt này không chạy từ main. Phần duyệt nằm ở environment mà job đã sửa không còn dùng, nên bị đi vòng. trigger chỉ quyết định việc tự khởi động; vẫn chạy tay được."
          },
          {
            "question": "You are in the right tenant and subscription. \"az role assignment list --assignee <you>\" returns [], yet your lead says you were added to the project group yesterday. What do you do first?|||Bạn đã đứng đúng tenant (không gian danh tính) và subscription. Lệnh \"az role assignment list --assignee <bạn>\" trả về [], nhưng trưởng nhóm nói hôm qua đã thêm bạn vào group (nhóm) của dự án. Việc đầu tiên là gì?",
            "options": [
              "Rerun with --all --include-groups, then check for a PIM role not yet activated|||Chạy lại với --all --include-groups, rồi xem có role PIM chưa kích hoạt không",
              "Ask for Owner on the subscription so that missing access cannot block you again|||Xin Owner cả subscription để không còn bị kẹt vì thiếu quyền lần nữa",
              "Report that the group was never given a role, since the list came back empty|||Báo rằng group chưa được cấp role nào, vì danh sách trả về rỗng",
              "Add yourself to the Azure DevOps project, which also grants the Azure roles|||Tự thêm mình vào project Azure DevOps để nhận luôn quyền Azure"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "By default the command shows only assignments at subscription scope, and group assignments appear only with --include-groups. A PIM eligible role does nothing until activated and is not listed. Concluding that no role exists is the tempting mistake. Azure DevOps permissions are a separate system from Azure RBAC.|||Mặc định lệnh chỉ hiện gán quyền ở mức subscription, và quyền qua group chỉ hiện khi có --include-groups. Role PIM (quản lý quyền đặc biệt) dạng eligible chưa kích hoạt thì chưa có tác dụng và không nằm trong danh sách. Kết luận ngay là chưa được cấp là lỗi dễ mắc nhất. Quyền Azure DevOps là hệ tách riêng khỏi Azure RBAC."
          },
          {
            "question": "Friday evening you finish a test, type \"sudo shutdown -h now\" inside your Azure Linux VM and leave. A budget with a 50% email alert exists. Which statement is correct?|||Tối thứ Sáu bạn thử xong, gõ \"sudo shutdown -h now\" bên trong máy ảo (VM) Linux trên Azure rồi về. Đã có budget (ngân sách) gửi email ở ngưỡng 50%. Câu nào đúng?",
            "options": [
              "Compute charges stopped with the shutdown, and only the disk is still billed|||Tắt máy là hết tiền compute, chỉ còn đĩa bị tính",
              "The budget will deallocate the VM as soon as spending crosses the 50% line|||Chi tiêu vượt 50% thì budget tự giải phóng (deallocate) máy",
              "Compute is still billed; deallocate the VM, and the disk keeps costing after that|||Vẫn tính tiền compute; phải deallocate, và sau đó đĩa vẫn tính tiền",
              "Compute is still billed, but a deallocated VM and its disk cost nothing at all|||Vẫn tính tiền compute; deallocate xong thì cả máy lẫn đĩa đều miễn phí"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A shutdown inside the OS leaves the VM Stopped with hardware still reserved, so compute is billed. Deallocating releases it, while the managed disk is still stored and billed. By itself a budget does not stop anything: this one only sends an email, with delay. Automatic action needs an action group and automation that you configure separately. The first option is the AWS EC2 habit applied to the wrong state.|||Tắt từ trong hệ điều hành chỉ đưa máy về Stopped, phần cứng vẫn được giữ nên vẫn tính tiền compute (tiền máy). Deallocate mới trả phần cứng, còn đĩa vẫn được lưu và tính tiền. Bản thân budget không dừng gì: budget trong câu này chỉ gửi email, lại có độ trễ. Muốn tự hành động phải cấu hình thêm action group (nhóm hành động) gọi kịch bản tự động. Phương án đầu là thói quen từ AWS EC2 áp vào sai trạng thái."
          },
          {
            "question": "A teammate protects a new subscription with this command (Azure CLI 2.93.0): az consumption budget create --budget-name b1 --amount 5 --category cost --time-grain monthly --start-date 2026-12-01 --end-date 2027-12-01. What is the main problem?|||Một bạn \"bảo vệ\" subscription mới bằng lệnh này (Azure CLI 2.93.0): az consumption budget create --budget-name b1 --amount 5 --category cost --time-grain monthly --start-date 2026-12-01 --end-date 2027-12-01. Vấn đề chính là gì?",
            "options": [
              "The command fails, because a budget can only be created inside a resource group|||Lệnh sẽ lỗi, vì budget chỉ tạo được bên trong một resource group",
              "The budget blocks new resources once 5 is reached, which can break the next lab|||Chạm mức 5 thì budget chặn tạo tài nguyên, làm hỏng buổi lab sau",
              "The amount 5 is always in US dollars, so the alert will fire far too late|||Số 5 luôn tính bằng đô la Mỹ, nên cảnh báo sẽ kêu quá muộn",
              "No recipient or threshold is declared, so the budget has a number but no alarm|||Không khai người nhận hay ngưỡng, nên budget có con số mà không có chuông"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The help of this command offers no option for notification emails or thresholds. Create the budget in the portal or from a template with notifications, then reopen it and read the recipients. By itself a budget does not block new resources, --resource-group is optional here, and the amount uses the billing currency of the account.|||Phần trợ giúp của lệnh này không có tuỳ chọn nào cho email hay ngưỡng cảnh báo. Hãy tạo budget trên portal (trang quản lý) hoặc bằng template (tệp mẫu) có notifications (thông báo), rồi mở lại để đọc người nhận. Bản thân budget không chặn việc tạo tài nguyên, --resource-group ở đây là tuỳ chọn, và amount tính theo đơn vị tiền thanh toán của tài khoản."
          },
          {
            "question": "rg-labflow-lab has tags owner, environment=lab and budget. You run \"az group update --name rg-labflow-lab --tags course=azure\". Later \"./lab-down.sh rg-labflow-lab\" (it requires environment=lab) is run. What happens?|||rg-labflow-lab đang có tag (nhãn) owner, environment=lab và budget. Bạn chạy \"az group update --name rg-labflow-lab --tags course=azure\". Sau đó chạy \"./lab-down.sh rg-labflow-lab\" (script đòi environment=lab). Chuyện gì xảy ra?",
            "options": [
              "It stops: the update replaced all tags, so environment is gone; use a Merge instead|||Script dừng: lệnh update đã thay toàn bộ tag nên mất environment; phải dùng Merge",
              "It deletes the group: the update added course and kept the three earlier tags|||Script xoá nhóm: lệnh update chỉ thêm course và giữ ba tag cũ",
              "It deletes the group: each resource inside still carries environment=lab from before|||Script xoá nhóm: các tài nguyên bên trong vẫn giữ environment=lab từ trước",
              "It stops: a tag can never be changed after the resource group has been created|||Script dừng: tag không thể đổi sau khi resource group đã được tạo"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "az group update --tags writes the whole tag set. To add one tag and keep the others, use \"az tag update --resource-id <id> --operation Merge --tags course=azure\". The script reads the tag of the group itself, and resources do not inherit group tags anyway. Here the guard fails safely: it refuses to delete.|||az group update --tags ghi lại cả bộ tag. Muốn thêm một nhãn và giữ nhãn cũ, dùng \"az tag update --resource-id <id> --operation Merge --tags course=azure\". Script đọc tag của chính resource group, và tài nguyên cũng không tự kế thừa tag của nhóm. Ở đây chốt chặn hỏng theo hướng an toàn: nó từ chối xoá."
          },
          {
            "question": "You have Reader on the subscription and Contributor on …/resourceGroups/rg-labflow-lab. Your audit uses: const covers = (parent) => scope.startsWith(parent). Group rg-labflow-lab-demo is tagged owner=you, environment=lab. The lab verdict is DELETE with write access, else ASK. What does the script answer for it?|||Bạn có Reader ở subscription và Contributor ở …/resourceGroups/rg-labflow-lab. Script kiểm kê dùng: const covers = (parent) => scope.startsWith(parent). Nhóm rg-labflow-lab-demo có tag owner=bạn, environment=lab. Luật của lab: có quyền ghi thì DELETE, không thì ASK. Script trả lời gì cho nhóm này?",
            "options": [
              "ASK, which is right, because a role never applies to a different resource group|||ASK và đúng, vì một role không bao giờ áp sang resource group khác",
              "ASK, which is wrong, because your Contributor role really covers the demo group|||ASK và sai, vì quyền Contributor của bạn thật sự bao nhóm demo",
              "DELETE, which is wrong, because a sibling with a similar name is treated as a child|||DELETE và sai, vì nhóm anh em có tên giống bị coi là tầng con",
              "DELETE, which is right, because both tags show that the demo group belongs to you|||DELETE và đúng, vì hai tag cho thấy nhóm demo là của bạn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The string for rg-labflow-lab-demo starts with the string for rg-labflow-lab, so the script \"grants\" you Contributor there. Compare by path segment: scope === parent || scope.startsWith(parent + \"/\"). Then only Reader remains and the verdict is ASK. Tags say who owns a group; they do not give you permission.|||Chuỗi phạm vi của rg-labflow-lab-demo bắt đầu bằng chuỗi của rg-labflow-lab, nên script tự \"cấp\" Contributor cho bạn ở đó. Phải so theo đoạn đường dẫn: scope === parent || scope.startsWith(parent + \"/\"). Khi đó chỉ còn Reader và kết luận là ASK (hỏi). Tag nói nhóm của ai, không cấp quyền cho bạn."
          },
          {
            "question": "evidence/roles.raw.json (tenant and subscription IDs of a client) was already committed and pushed. A teammate then adds *.raw.json to .gitignore and commits. What is the real state?|||evidence/roles.raw.json (chứa tenant ID và subscription ID của khách) đã được commit và push. Sau đó một bạn thêm *.raw.json vào .gitignore rồi commit. Tình trạng thật là gì?",
            "options": [
              "Fixed: Git now ignores the file and removes it from the remote repository|||Đã xong: Git bỏ qua tệp và tự gỡ nó khỏi kho trên server",
              "Still tracked: git rm --cached stops that, yet older commits keep the content|||Tệp vẫn được theo dõi: git rm --cached mới thôi, nhưng commit cũ vẫn còn nội dung",
              "Fixed for the history too: .gitignore also hides the file in earlier commits|||Đã sạch cả lịch sử: .gitignore giấu tệp trong các commit trước đó nữa",
              "Harmless: IDs are not passwords, so nothing needs to be reported to anyone|||Vô hại: ID không phải mật khẩu nên không cần báo cho ai cả"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": ".gitignore only affects files that are not tracked yet. git rm --cached removes the file from the next commits, but the old commit can still be read, so tell the project lead and follow their process; a leaked token or key must also be revoked. IDs are not passwords, but they are client information and help write convincing phishing mail.|||.gitignore chỉ có tác dụng với tệp chưa được Git theo dõi. git rm --cached gỡ tệp khỏi các commit sau, nhưng commit cũ vẫn đọc được, nên phải báo người phụ trách và làm theo quy trình của dự án; nếu lộ token (thẻ phiên) hay khoá thì còn phải thu hồi. ID không phải mật khẩu, nhưng là thông tin của khách và giúp kẻ xấu viết thư lừa đảo trông như thật."
          }
        ]
      },
    },
  ],
};
