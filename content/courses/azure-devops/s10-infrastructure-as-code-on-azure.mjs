/**
 * azure-devops — Chapter 10 — Infrastructure as Code on Azure / Chương 10 — Infrastructure as Code trên Azure
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T08:56. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Infrastructure as Code on Azure|||Chương 10 — Infrastructure as Code trên Azure",
  description: "Dựng lại môi trường bằng code.",
  lessons: [
    {
      title: "10.1 — Bicep: ARM templates you can read|||10.1 — Bicep: ARM template đọc được",
      slug: "azd-10-1-bicep",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết một tệp Bicep khai báo hạ tầng LabFlow (resource, param, module), xem trước bằng what-if trước khi triển khai, phân biệt Incremental/Complete và đối chiếu với CloudFormation và Terraform.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Infrastructure as Code on Azure</span>
<h2>Bicep: declare Azure infrastructure in one readable file, preview it, then deploy</h2>
<p class="lead">So far you have built resources through the portal or one <code>az</code> command at a time. This lesson changes the method: write <strong>one file</strong> that describes the whole group of resources you need (Bicep), ask Azure to <strong>tell you first</strong> what it would create, change or delete (what-if), and only then deploy. By the end you can read a <code>.bicep</code> file from a client project, write your own with parameters and modules, and explain why <code>Complete</code> mode is where interns lose their teammates' resources.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-10-1-bicep/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-10-1-bicep/</code>. The program text is in Vietnamese.</p></div>

<h3>Analogy: a blueprint handed to a contractor</h3>
<p>Building by hand in the portal is like hammering every nail yourself: afterwards nobody knows which nails went in. <strong>Bicep</strong> is the <em>blueprint plus bill of materials</em> you hand to a contractor: "this house has a storage account, an App Service plan and a web app". The contractor is <strong>ARM</strong> (Azure Resource Manager, the central controller from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">lesson 1.3</a>). Before building, the contractor compares the blueprint with the house as it stands and reports: "I will add one room and change one door". That is <strong>what-if</strong> (a preview of changes). And there is one dangerous mode: "demolish every room that is not on the blueprint" — that is <code>Complete</code> mode.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Terraform basics on AWS</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">State: S3 backend, locking and drift</a>: you declared resources as code, ran <code>plan</code> → <code>apply</code> → <code>destroy</code>, and know that Terraform remembers what it built in a <em>state</em> file. This lesson teaches only where Azure differs: Bicep has <strong>no state file</strong> — in Microsoft's words, "Azure is the source of truth for the state of your resources".</p></div>

<h3>Where Bicep sits in the picture</h3>
<p><strong>Bicep</strong> is Azure's own infrastructure-as-code language. It does not call Azure itself: the <em>Bicep CLI</em> (command-line tool) <strong>compiles</strong> a <code>.bicep</code> file into an <strong>ARM template</strong> in JSON, and only that JSON is sent to ARM. The documentation calls Bicep "a transparent abstraction over ARM templates". Practical consequences: anything ARM knows can be written in Bicep from day one ("day-zero support"), and everything you learned about ARM (deployment history, permissions, locks) still applies.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write main.bicep</span><span class="lz-d">Declare desired resources, parameters, modules. It lives in the Git repo like any other code.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Bicep CLI compiles</span><span class="lz-d">Produces ARM template JSON. <code>az</code> runs this step for you when you pass a .bicep file to <code>--template-file</code> or <code>using</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">ARM compares and plans</span><span class="lz-d">Compares the template with the existing resource group; what-if stops here and only reports.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">ARM builds</span><span class="lz-d">Creates/updates resources — in parallel when independent, in order when dependent.</span></div>
</div>

<h3>Readable: the same storage account, written two ways</h3>
<p>Here is the LabFlow storage module in Bicep (file <code>modules/storage.bicep</code>):</p>
<pre><code class="language-text">@minLength(3)
@maxLength(24)
param name string
param location string
param tags object = {}

resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: name
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output blobEndpoint string = sa.properties.primaryEndpoints.blob
output id string = sa.id</code></pre>
<p>And here is the equivalent in classic ARM template JSON (<code>classic.json</code>):</p>
<pre><code class="language-json">{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "name": { "type": "string", "minLength": 3, "maxLength": 24 },
    "location": { "type": "string" }
  },
  "resources": [
    {
      "type": "Microsoft.Storage/storageAccounts",
      "apiVersion": "2023-05-01",
      "name": "[parameters('name')]",
      "location": "[parameters('location')]",
      "kind": "StorageV2",
      "sku": { "name": "Standard_LRS" },
      "properties": {
        "minimumTlsVersion": "TLS1_2",
        "allowBlobPublicAccess": false,
        "supportsHttpsTrafficOnly": true
      }
    }
  ],
  "outputs": {
    "id": { "type": "string", "value": "[resourceId('Microsoft.Storage/storageAccounts', parameters('name'))]" }
  }
}</code></pre>
<p>Both say the same thing. JSON must wrap every expression in a <code>"[...]"</code> string, spell out <code>parameters('name')</code>, and carry <code>$schema</code> and <code>contentVersion</code>; Bicep just writes <code>name</code>, <code>sa.id</code>, <code>sa.properties…</code>. A real Node program reading <code>classic.json</code> with <code>JSON.parse</code>:</p>
<div class="out">khoá cấp cao: $schema, contentVersion, parameters, resources, outputs
tài nguyên: Microsoft.Storage/storageAccounts@2023-05-01
biểu thức dạng chuỗi "[...]": "[parameters('name')]"</div>
<div class="callout warn"><p><strong>Honest note:</strong> <code>classic.json</code> was written by hand for comparison — it is <em>not</em> the output of <code>bicep build</code>. What you get from <code>az bicep build --file modules/storage.bicep</code> differs in detail (extra metadata, naming…). The <em>real</em> output of compiling <code>main.bicep</code> is in "Run it step by step". All you need to see here: Bicep is much easier to read.</p></div>

<h3>The skeleton of a Bicep file</h3>
<p>A Bicep file has only a few kinds of declaration. Know this table and you can read most of a real project's Bicep.</p>
<div class="kv-grid">
<div class="kv"><span class="k">targetScope</span><span class="v">Deployment scope: <code>resourceGroup</code> (default), <code>subscription</code>, <code>managementGroup</code>, <code>tenant</code> — matching the hierarchy in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>.</span></div>
<div class="kv"><span class="k">param</span><span class="v">Input at deploy time (name, region, environment). Typed, with optional defaults.</span></div>
<div class="kv"><span class="k">var</span><span class="v">A precomputed value reused in the file (tags, name suffix).</span></div>
<div class="kv"><span class="k">resource</span><span class="v">One Azure resource that must exist.</span></div>
<div class="kv"><span class="k">module</span><span class="v">Calls another Bicep file like a function: pass params, receive outputs.</span></div>
<div class="kv"><span class="k">output</span><span class="v">A value returned after deployment (host name, ID).</span></div>
</div>
<p>This lesson's <code>main.bicep</code> builds a Log Analytics workspace, a storage module, an App Service plan and a Linux web app for LabFlow:</p>
<pre><code class="language-text">targetScope = 'resourceGroup'

@description('Tên môi trường, dùng làm hậu tố tên và tag')
@allowed([
  'dev'
  'prod'
])
param env string = 'dev'

@description('Vùng Azure; mặc định lấy theo resource group')
param location string = resourceGroup().location

@minLength(3)
@maxLength(8)
param prefix string = 'labflow'

@description('Người chịu trách nhiệm, ghi vào tag')
param owner string

var suffix = uniqueString(resourceGroup().id)
var tags = {
  app: 'labflow'
  env: env
  owner: owner
}

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '&#36;{prefix}-&#36;{env}-logs'
  location: location
  tags: tags
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
}

module storage 'modules/storage.bicep' = {
  name: 'storage-&#36;{env}'
  params: {
    name: take('st&#36;{prefix}&#36;{env}&#36;{suffix}', 24)
    location: location
    tags: tags
  }
}

resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: '&#36;{prefix}-&#36;{env}-plan'
  location: location
  tags: tags
  kind: 'linux'
  sku: {
    name: 'B1'
  }
  properties: {
    reserved: true
  }
}

resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: '&#36;{prefix}-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|22-lts'
      appSettings: [
        {
          name: 'BLOB_ENDPOINT'
          value: storage.outputs.blobEndpoint
        }
        {
          name: 'LOG_WORKSPACE_ID'
          value: logs.properties.customerId
        }
      ]
    }
  }
}

output webHostName string = web.properties.defaultHostName
output webPrincipalId string = web.identity.principalId</code></pre>

<h3>Resource: reading the parts of a declaration</h3>
<p>The line <code>resource web 'Microsoft.Web/sites@2023-12-01' = {…}</code> has three parts:</p>
<ul>
<li><code>web</code> — the <strong>symbolic name</strong>: lives only <em>inside the file</em>, used for references like <code>web.properties.defaultHostName</code>. It is not the name in Azure.</li>
<li><code>'Microsoft.Web/sites@2023-12-01'</code> — the <strong>resource type</strong> plus <strong>API version</strong> (the version of the interface ARM uses to accept the declaration; each type has a list of versions on Microsoft's template reference pages). Pinning a specific version means the file means the same thing today and next year.</li>
<li>The <code>name</code> property inside — the <strong>real name</strong> in Azure. This is where mistakes happen: a storage account name must be 3–24 characters, lowercase letters and digits only, and <em>globally unique</em>; a web app name is 2–60 characters of letters, digits and hyphens, also globally unique (it becomes <code>name.azurewebsites.net</code>); a Key Vault name is 3–24 of letters, digits and hyphens (per the resource-name-rules page).</li>
</ul>
<p>To get a unique name that is still <em>repeatable</em> (run it twice, get the same name), use <code>uniqueString(resourceGroup().id)</code>: a deterministic hash of the resource group ID, giving a 13-character string — same resource group, same string; different resource group, different string. That is the <code>suffix</code> variable in <code>main.bicep</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a storage account name over 24 characters.</strong> <code>'st' + labflow + dev</code> is 12 characters; add the 13 from <code>uniqueString</code> and you get 25 — over the 24 limit. Deployment fails on the name, and the module's <code>@maxLength(24)</code> catches it early. Avoid it by wrapping with <code>take('…', 24)</code> as <code>main.bicep</code> does (keep at most 24 characters), or by shortening the prefix. Count the name length by hand before trusting it. The what-if simulation under Complete below follows this rule: <code>stlabflowdev</code> plus a suffix, cut to 24 characters.</p></div>
<p>To <em>point at</em> an existing resource (not create it) use the <code>existing</code> keyword: <code>resource stg 'Microsoft.Storage/storageAccounts@…' existing = { name: 'existing-name' }</code>. Per the docs, that resource "doesn't deploy again"; you only read its ID and properties — for example to grant a role on a Key Vault another team owns. For a resource in another resource group add <code>scope: resourceGroup('name')</code>.</p>

<h3>Param: one file, many environments</h3>
<p>The first <code>param</code> lines of <code>main.bicep</code> show <strong>decorators</strong> (labels placed on a declaration): <code>@description</code> (shown in the portal), <code>@allowed([...])</code> (only values in the list — typing <code>staging</code> is rejected <em>before</em> anything is created), <code>@minLength/@maxLength</code> for strings, <code>@minValue/@maxValue</code> for numbers. A default can be an expression such as <code>resourceGroup().location</code> (the resource group's region); the docs say defaults may not use <code>reference()</code> or <code>list*</code> functions, and may not reference a variable.</p>
<p>Environment-specific values go in a <strong><code>.bicepparam</code> parameters file</strong>. Its <code>using</code> line points back to the Bicep file, so deployment needs no <code>--template-file</code>:</p>
<pre><code class="language-text">using './main.bicep'

param env = 'dev'
param owner = 'cuong'</code></pre>
<p>Add a <code>prod.bicepparam</code> with <code>param env = 'prod'</code> and you have two environments from the <em>same</em> <code>main.bicep</code> — the dev/prod difference lives in a small file that is easy to review. The <code>.bicepparam</code> syntax needs Azure CLI 2.53.0+ and Bicep CLI 0.22+ (per the parameter-files page). A JSON form, <code>*.parameters.json</code>, exists for older projects.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>@secure()</code> hides everything.</strong> A parameter marked <code>@secure()</code> (string or object only) is not saved in deployment history and is not logged. But the docs are explicit: the redaction applies to <em>the value itself</em>, not to values derived from it (a substring, a concatenation). And <strong>a parameters file stores values in plain text</strong>. Rule: never type a password into a <code>.bicepparam</code> and commit it; fetch secrets from Key Vault with the <code>getSecret</code> function (example just below), and <strong>never</strong> put a secret in an <code>output</code> — the default linter has the rule <code>outputs-should-not-contain-secrets</code> (warning level) to catch that.</p></div>
<p>Example of fetching a secret from Key Vault right inside a <code>.bicepparam</code> file (<em>illustration — not part of this lesson's <code>main.bicep</code></em>; replace the angle-bracket values with yours):</p>
<pre><code class="language-text">using './main.bicep'
param adminPassword = az.getSecret('&lt;subscription-id&gt;', '&lt;rg-name&gt;', '&lt;key-vault-name&gt;', '&lt;secret-name&gt;', '&lt;secret-version&gt;')</code></pre>
<p>Per the <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/key-vault-parameter" target="_blank" rel="noopener">key-vault-parameter</a> page: the Key Vault must have <code>enabledForTemplateDeployment</code> on, and the deploying identity needs <code>Microsoft.KeyVault/vaults/deploy/action</code> (Owner and Contributor both have it). The parameters file holds only a <em>reference</em> to the secret, never the value. Building a Key Vault and granting access: <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>.</p>

<h3>Module: split a big file into reusable pieces</h3>
<p>In <code>main.bicep</code>, the block <code>module storage 'modules/storage.bicep' = {…}</code> calls the storage file like a function: <code>params</code> are the arguments and <code>storage.outputs.blobEndpoint</code> is the return value. Each module runs as its own <em>nested deployment</em>. The module's <code>name</code> property is <strong>optional</strong> — omit it and Azure generates a GUID; a readable name (<code>storage-dev</code>) makes it easy to find in history.</p>
<p>A module can come from three kinds of source: a local file path (as above, using <code>/</code>), a <strong>registry</strong> (module store — <code>br/public:…</code> for the public one, <code>br:&lt;name&gt;.azurecr.io/…</code> for a private registry on ACR, which you met in <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">lesson 5.1</a>), or a template spec (<code>ts:…</code>). Microsoft maintains <strong>Azure Verified Modules</strong> (prebuilt, pretested) in the public registry, with paths like <code>br/public:avm/res/storage/storage-account:&lt;tag&gt;</code>. When you use a public module, <em>pin a specific version tag</em> — never let it drift.</p>
<div class="callout ok"><p>Modules also take a condition <code>= if (cond) {…}</code> and a loop <code>= [for x in list: {…}]</code> (at most 800 iterations per the loops page) — for instance one storage per environment in a list. A condition does <strong>not cascade</strong> to child resources (a warning in the docs).</p></div>

<h3>Dependencies: no need to teach ARM the order</h3>
<p>In <code>web</code>, the lines <code>serverFarmId: plan.id</code> and <code>storage.outputs.blobEndpoint</code> are <strong>implicit dependencies</strong>: reference resource A inside the declaration of B and ARM knows to create A first. Per the docs, resources that do not depend on each other are deployed in parallel, and once an implicit dependency exists you should <em>not</em> add <code>dependsOn</code>. <strong>Real evidence</strong>: when compiled (see "Run it step by step" below), Bicep writes into the ARM JSON that the web app has a <code>dependsOn</code> pointing at the workspace, the plan and the storage module.</p>
<div class="callout warn"><p><strong>Read this before the output — it is a simulation, not ARM.</strong> The program below reads <code>main.bicep</code> itself with a regular expression, finds references of the form <code>name.property</code> and groups them into "waves" only so you can <em>see the shape</em>. The real order is inferred by ARM from <code>dependsOn</code>; <strong>there is no notion of "waves" in the docs</strong> — only "has a dependency, so wait; otherwise run in parallel". It also ignores explicit <code>dependsOn</code>, loops and conditions.</p></div>
<div class="out">MÔ PHỎNG (không phải bicep/ARM thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/bicep/resource-dependencies
resource logs     phụ thuộc: (không)
module   storage  phụ thuộc: (không)
resource plan     phụ thuộc: (không)
resource web      phụ thuộc: plan, storage, logs
đợt 1 (chạy song song): logs + storage + plan
đợt 2 (chạy song song): web</div>
<p>The shape: three independent resources share one wave, and the web app waits for all three — matching the real <code>dependsOn</code> above.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">logs, storage, plan</div><div class="lz-nsub">No references between them ⇒ ARM creates them in parallel, faster than three <code>az</code> commands in a row.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web</div><div class="lz-nsub">Needs <code>plan.id</code>, <code>storage.outputs…</code>, <code>logs.properties…</code> ⇒ waits for wave 1, then is created.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">output</div><div class="lz-nsub">Host name and the managed identity's principalId are returned for later steps (role assignment, smoke test).</div></div></div>
</div>

<h3>Run it step by step</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (an account with a budget and alerts, <code>az login</code> done). Use a dedicated resource group so one command removes everything at the end. <strong>Create three files</strong> — <code>main.bicep</code>, <code>modules/storage.bicep</code>, <code>main.bicepparam</code> — in a new folder, exactly as shown above (change <code>owner</code> to your name).</p>
<p><strong>Run for real on the authoring machine:</strong> the exact subcommands and flags of Azure CLI 2.93.0 (via <code>--help</code>, no login):</p>
<div class="out">$ az bicep --help (chỉ các dòng lệnh con)
    build            : Build a Bicep file.
    build-params     : Build .bicepparam file.
    decompile        : Attempt to decompile an ARM template file to a Bicep file.
    decompile-params : Decompile a parameters .json file to .bicepparam.
    format           : Format a Bicep file.
    generate-params  : Generate parameters file for a Bicep file.
    install          : Install Bicep CLI.
    lint             : Lint a Bicep file.
    list-versions    : List out all available versions of Bicep CLI.
    publish          : Publish a bicep file to a remote module registry.
    restore          : Restore external modules for a bicep file.
    uninstall        : Uninstall Bicep CLI.
    upgrade          : Upgrade Bicep CLI to the latest version.
    version          : Show the installed version of Bicep CLI.</div>
<p>Step 1 — install and check the tool, then lint and compile to <em>see</em> the ARM JSON Bicep produces:</p>
<pre><code class="language-bash">az bicep install
az bicep version
az bicep lint --file main.bicep
az bicep build --file main.bicep</code></pre>
<p><strong>Run for real on the authoring machine</strong> (Azure CLI 2.93.0, Bicep CLI 0.49.2, no login needed): <code>lint</code>, <code>build</code> and <code>build-params</code> on exactly the lesson's three files all exit with code 0, with no errors or warnings. Below is a summary of the ARM JSON produced, including the <code>dependsOn</code> Bicep inferred:</p>
<div class="out">$ az bicep version
Bicep CLI version 0.49.2 (b34271ac51)

$ az bicep lint --file main.bicep
(mã thoát 0; không có thông báo lỗi/cảnh báo)

$ az bicep build --file main.bicep --outfile main.json
(mã thoát 0; không có thông báo lỗi/cảnh báo)

$ az bicep build-params --file main.bicepparam --outfile main.parameters.json
(mã thoát 0; không có thông báo lỗi/cảnh báo)

main.json (ARM JSON sinh ra) — tóm tắt, phần dependsOn do Bicep tự suy ra từ tham chiếu:
  parameters: env, location, prefix, owner
  Microsoft.OperationalInsights/workspaces@2023-09-01
  Microsoft.Web/serverfarms@2023-12-01
  Microsoft.Web/sites@2023-12-01
      dependsOn: Microsoft.OperationalInsights/workspaces + Microsoft.Web/serverfarms + Microsoft.Resources/deployments
  Microsoft.Resources/deployments@2025-04-01
  outputs: webHostName, webPrincipalId</div>
<div class="callout ok"><p><strong>Done when</strong> on your machine: <code>az bicep version</code> prints a version number (it may differ from 0.49.2; a newer one may add new lint warnings — that is fine), <code>build</code> creates <code>main.json</code> next to <code>main.bicep</code> — open it and compare with <code>classic.json</code>. Per the docs, Azure CLI manages its own copy of Bicep and does not add it to your PATH, so you call it through <code>az bicep …</code>.</p></div>
<div class="callout warn"><p><strong>What was verified:</strong> the Bicep code has been through the compiler and linter; it has <strong>not</strong> been run through <code>validate</code>, <code>what-if</code> or <code>create</code> on real Azure. The "you should see" notes in Steps 2–4 are expectations from the docs and the compiled template; if your real output differs, trust the real output and compare with the docs.</p></div>
<p>Step 2 — create a dedicated resource group (with an owner tag), <strong>validate</strong>, then <strong>preview</strong> with what-if:</p>
<pre><code class="language-bash">az group create --name rg-labflow-10-1 --location southeastasia --tags owner=cuong env=lab
az deployment group validate --resource-group rg-labflow-10-1 --parameters main.bicepparam
az deployment group what-if --resource-group rg-labflow-10-1 --parameters main.bicepparam</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>validate</code> creates nothing and prints JSON describing the trial deployment (on error, an error code). Then <code>what-if</code> prints a list of changes, each line starting with <code>+ Create</code> (green) for the Log Analytics workspace, the storage account, the App Service plan and the web app — the resource group is empty, so <em>everything</em> is Create; no Modify or Delete. <strong>Done when:</strong> you count four Create resources and can say why nothing has been created yet.</p></div>
<p>Step 3 — deploy, again asking for confirmation through what-if:</p>
<pre><code class="language-bash">az deployment group create --resource-group rg-labflow-10-1 --parameters main.bicepparam --confirm-with-what-if
az webapp list-runtimes --os linux</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> Azure prints the what-if again and asks whether to continue; type <code>y</code> and the deployment runs for a few minutes and prints JSON with <code>"provisioningState": "Succeeded"</code> and the two outputs <code>webHostName</code>, <code>webPrincipalId</code>. The second command lists current Linux runtimes: check that <code>NODE|22-lts</code> (the <code>linuxFxVersion</code> value in the file) is still supported — if not, edit it to a value from your list. If <code>create</code> reports an error, see "When a deployment fails" right below. <strong>Done when:</strong> state Succeeded and the portal shows four resources in <code>rg-labflow-10-1</code>.</p></div>
<p><strong>When a deployment fails — where to look.</strong> Three commands used daily on the job (the description lines below are printed from the real <code>--help</code>):</p>
<div class="out">$ az deployment group validate --help
az deployment group validate : Validate whether a template is valid at resource group.

$ az deployment group show --help
az deployment group show : Show a deployment at resource group.

$ az deployment operation group list --help
az deployment operation group list : List deployment operations at resource group.
</div>
<ul>
<li><code>validate</code> runs <em>before</em> what-if: it checks syntax, parameters and (at the default level) permissions, and creates nothing. A wrongly typed parameter or a value outside <code>@allowed</code> is caught here.</li>
<li>After a failed <code>create</code>: list deployments to get the name, <code>show</code> for the top-level error, <code>operation group list</code> to see <em>which resource</em> broke. The <code>--query</code> (JMESPath) below is my own and was not run on real Azure:</li>
</ul>
<pre><code class="language-bash">az deployment group list --resource-group rg-labflow-10-1 --output table
az deployment group show --resource-group rg-labflow-10-1 --name DEPLOYMENT-NAME --query properties.error
az deployment operation group list --resource-group rg-labflow-10-1 --name DEPLOYMENT-NAME --query "[?properties.provisioningState=='Failed'].{loai:properties.targetResource.resourceType, ten:properties.targetResource.resourceName, loi:properties.statusMessage.error}"</code></pre>
<p>Example name-conflict error — <em>an illustration after Microsoft's <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/troubleshooting/error-storage-account-name" target="_blank" rel="noopener">error-storage-account-name</a> page, not run for real</em>. Suppose you drop the suffix and hard-code the storage name <code>stlabflowdev</code>, and someone in the world already holds it:</p>
<pre><code class="language-text">Code=StorageAccountAlreadyTaken
Message=The storage account named stlabflowdev is already taken.</code></pre>
<p>Fix: a storage name must be globally unique, so keep the <code>uniqueString(resourceGroup().id)</code> suffix as <code>main.bicep</code> does instead of trying fixed names one after another.</p>
<p>Step 4 — change one thing by hand to see what-if catch <strong>drift</strong>:</p>
<pre><code class="language-bash">az webapp update --resource-group rg-labflow-10-1 --name YOUR-WEB-APP-NAME --https-only false
az deployment group what-if --resource-group rg-labflow-10-1 --parameters main.bicepparam</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> one <code>~ Modify</code> line on the web app, with <code>httpsOnly</code> going from <code>false</code> back to <code>true</code>. There may be a few "noise" Modify lines elsewhere — the docs say plainly that what-if can return "false positive predictions (noise)". <strong>Done when:</strong> you see exactly the <code>httpsOnly</code> change; re-running <code>create</code> puts <code>httpsOnly</code> back to <code>true</code> — the file is the source of truth.</p></div>
<p>Step 5 — clean up right away (an App Service plan is billed by the hour; see the official pricing page):</p>
<pre><code class="language-bash">az group delete --name rg-labflow-10-1 --yes --no-wait</code></pre>

<h3>what-if: the preview, read correctly</h3>
<p>The command <code>az deployment group what-if</code> returns a list of changes, each resource with a <strong>change type</strong>. Per the deploy-what-if page (read 10 Dec 2026):</p>
<table>
<thead><tr><th>Type</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>Create</code> (+)</td><td>The resource does not exist yet and will be created.</td></tr>
<tr><td><code>Modify</code> (~)</td><td>It exists and properties will change (with a list of properties, old → new).</td></tr>
<tr><td><code>NoChange</code> (=)</td><td>It exists and its properties will not change (docs: the resource "will be redeployed, but the properties of the resource won't change").</td></tr>
<tr><td><code>Delete</code> (-)</td><td>It will be deleted — appears only in <code>Complete</code> mode.</td></tr>
<tr><td><code>Ignore</code> (*)</td><td>The resource exists in the resource group but is not in the Bicep file: "won't be deployed or modified". Also seen when what-if hits its limits for expanding nested templates.</td></tr>
<tr><td><code>Deploy</code> (!)</td><td>Only with <code>--result-format ResourceIdOnly</code>: not enough information to know which properties change.</td></tr>
<tr><td><code>NoEffect</code> (x)</td><td>At <em>property</em> level, not for a whole resource: a read-only property the service will ignore (docs: "will be ignored by the service"; example: <code>sku.tier</code> of a Service Bus namespace).</td></tr>
</tbody>
'</table>
<p><strong>About the symbols:</strong> the docs page names only <code>+</code>, <code>-</code>, <code>~</code> and <code>!</code>. The other three — <code>=</code> (NoChange), <code>*</code> (Ignore), <code>x</code> (NoEffect) — I cross-checked in the Azure CLI 2.93.0 source (<code>_formatters.py</code>); real output prints a legend "Resource and property changes are indicated with these symbols" at the top. Remember all seven: <code>+ - ~ = * x !</code>. Simulation 03 below uses exactly these symbols.</p>
<p>Flags to remember (printed from the real <code>--help</code> above): <code>--result-format</code> (<code>FullResourcePayloads</code> by default, or <code>ResourceIdOnly</code>), <code>--no-pretty-print</code> (JSON for machines — use it in pipelines), <code>--validation-level</code>, and on <code>create</code> the flag <code>--confirm-with-what-if</code> (<code>-c</code>).</p>
<p>On <strong>permissions</strong>: at the default validation level (<code>Provider</code>) the docs say what-if needs the same permissions as the real deployment — write access to the resources and all operations on <code>Microsoft.Resources/deployments</code> — so Reader is <em>not enough</em>. The flag <code>--validation-level ProviderNoRbac</code> (Azure CLI 2.76+) still validates fully but "only check[s] for read permissions" on each resource; the what-if page lists the required access as "Read access, such as the Reader role" and recommends it for PR/CI checks when you do not want to give the pipeline write permissions. Two cautions: (1) the docs warn that a result obtained through <code>ProviderNoRbac</code> does not prove the real deploying identity has enough permission; (2) I have not tried it with a real Reader account — if your command still reports missing permission on <code>Microsoft.Resources/deployments</code>, you need Contributor (or a custom role with that operation), or you read the what-if that the pipeline or a teammate attaches to the PR.</p>
<div class="callout danger"><p><strong>What-if is not a promise.</strong> The docs list: results may contain "false positive predictions (noise)"; it cannot resolve the <code>reference()</code> function (properties using it are always reported as changing); it does not evaluate <code>utcNow()</code>, <code>newGuid()</code>, secure parameter values or <code>listKeys()</code>; and the most important line: "A successful what-if request, or an empty change list, isn't by itself proof that deployment is safe." Use what-if to <em>review</em>, not to <em>guarantee</em>.</p></div>

<h3>Incremental and Complete: two modes, one of them dangerous</h3>
<p>By default every <code>create</code> runs in <strong>Incremental</strong> mode: resources in the template are added or updated; resources <em>not</em> in the template are left alone. Watch the wording "incremental at the resource level, not at the property level" (docs): redeclaring a resource redeclares the <em>whole</em> resource. The docs' own example: redeploy a VNet without its <code>subnets</code> array and ARM "tries to remove the existing subnets".</p>
<p><strong>Complete</strong> mode (<code>--mode Complete</code>): "Resource Manager deletes resources that exist in the resource group but aren't specified in the template" — it removes everything in the resource group the template does not mention. Below is a <strong>simulation</strong> (not the real <code>az</code>; rules from the deploy-what-if and deployment-modes pages) on a resource group that also holds a stray VM not in the template:</p>
<div class="out">MÔ PHỎNG (không phải az what-if thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/bicep/deploy-what-if
--- mode Incremental ---
~  Modify                    Microsoft.Storage/storageAccounts/stlabflowdevk7p2m4x9q1c3
      minimumTlsVersion: TLS1_0 =&gt; TLS1_2
=  NoChange                  Microsoft.Web/serverfarms/labflow-dev-plan
+  Create                    Microsoft.Web/sites/labflow-dev-k7p2m4x9q1c3d
*  Ignore                    Microsoft.Compute/virtualMachines/vm-thu-nghiem
--- mode Complete ---
~  Modify                    Microsoft.Storage/storageAccounts/stlabflowdevk7p2m4x9q1c3
      minimumTlsVersion: TLS1_0 =&gt; TLS1_2
=  NoChange                  Microsoft.Web/serverfarms/labflow-dev-plan
+  Create                    Microsoft.Web/sites/labflow-dev-k7p2m4x9q1c3d
-  Delete                    Microsoft.Compute/virtualMachines/vm-thu-nghiem</div>
<p>Same template, same resource group: Incremental leaves the VM alone (the <code>* Ignore</code> line); Complete marks it <code>- Delete</code>. The docs add: Complete "is not recommended" and point to <strong>deployment stacks</strong> instead; only root-level templates support Complete, subscription-level deployments do not; the portal does not support it; a <em>locked</em> resource group is not deleted (recall locks from lesson 1.3).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>--mode Complete</code> on a shared resource group.</strong> A <em>hypothetical</em> scenario (not a real incident): an intern is told to "tidy up" the team's resource group, copies a command with <code>--mode Complete</code> from a document, and the intern's template contains only the web app — so a teammate's test VM sharing the resource group disappears. Avoid it: (1) always run what-if and read every <code>- Delete</code> line; (2) one resource group per project/environment, in the spirit of "a resource group is a project's box" from lesson 1.2; (3) put a <code>CanNotDelete</code> lock on important environments; (4) when you want "the template is the whole truth", use deployment stacks.</p></div>
<div class="callout danger"><p><strong>Real incidents + how to prevent them.</strong> I found no public report specifically about <code>--mode Complete</code> or <code>terraform destroy</code> that I could open and verify, so here are two infrastructure incidents with official post-mortems, of the same family — "a wrong or blank input ⇒ deletion beyond the intended scope":</p>
<ul>
<li><strong>Google Cloud / UniSuper, May 2024.</strong> Per <a href="https://cloud.google.com/blog/products/infrastructure/details-of-google-cloud-gcve-incident" target="_blank" rel="noopener">Google Cloud's post-mortem</a>, the cause was "an inadvertent misconfiguration of the GCVE service by Google operators due to leaving a parameter blank": the blank parameter gave a default fixed 1-year term, after which the private cloud was deleted. Google deprecated the internal tool that triggered the sequence, manually reviewed all GCVE private clouds and fixed the behaviour that schedules deletion. <em>Prevention in Bicep</em> (my inference from the lesson, not Google's words): no hidden defaults on dangerous parameters, constrain them with <code>@allowed</code>/<code>@minLength</code> as <code>main.bicep</code> does, and read what-if before you press go.</li>
<li><strong>AWS S3, 28 Feb 2017.</strong> Per <a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's post-event summary</a>, a command to remove servers received an incorrectly entered input and removed "a larger set of servers" than intended. AWS changed the tool to remove capacity more slowly and added safeguards against taking a subsystem below its minimum capacity. <em>The matching prevention on Azure</em>: a preview step (what-if), a <code>CanNotDelete</code> lock, and a deployment stack with <code>--deny-settings-mode</code>.</li>
</ul>
<p>Neither incident involves Azure or Bicep; they illustrate the mechanism, not proof that Complete ever caused a similar outage.</p></div>
<p>What is a deployment stack? An Azure resource that remembers the <em>set of resources</em> one deployment manages, with two knobs: <code>--action-on-unmanage</code> (what to do with resources no longer in the template: <code>detachAll</code>, <code>deleteResources</code>, <code>deleteAll</code>) and <code>--deny-settings-mode</code> (forbid others from changing/deleting stack-managed resources: <code>none</code>, <code>denyDelete</code>, <code>denyWriteAndDelete</code>). Printed from the real <code>--help</code>:</p>
<div class="out">$ az stack group create --help
    --action-on-unmanage --aou      [Required] : Defines what happens to resources that are no
                                                 longer managed after the stack is updated or
                                                 deleted.  Allowed values: deleteAll,
                                                 deleteResources, detachAll.
    --deny-settings-mode --dm       [Required] : Define which operations are denied on resources
                                                 managed by the stack.  Allowed values: denyDelete,
                                                 denyWriteAndDelete, none.</div>
<p>For stack details (scopes, permissions, limits) read the official page; this lesson only needs you to know it exists and is Microsoft's answer to "delete resources dropped from the template, but in a controlled way". Also, <code>create</code> has <code>--rollback-on-error</code>: on failure, go back to the last successful deployment (name exactly as in the <code>--help</code> above).</p>

<h3>Compared with CloudFormation (and Terraform)</h3>
<p>Microsoft's aws-professional page maps <strong>AWS CloudFormation</strong> (and CDK) to <strong>Azure Resource Manager, Bicep, deployment stacks</strong> — the "infrastructure as code" level. A comparison by concept you already used:</p>
<table>
<thead><tr><th>Need</th><th>CloudFormation (AWS)</th><th>Bicep / ARM (Azure)</th></tr></thead>
<tbody>
<tr><td>Description file</td><td>YAML/JSON template</td><td><code>.bicep</code> file → compiled to ARM JSON</td></tr>
<tr><td>Managed unit</td><td><strong>Stack</strong>: remembers its resources</td><td>By default <strong>none</strong>: a deployment is just one run in a resource group (history capped at 800 per group, oldest auto-deleted near the cap). A <strong>deployment stack</strong> is the "stack"-like option</td></tr>
<tr><td>Preview</td><td>Change set</td><td><code>what-if</code></td></tr>
<tr><td>Input</td><td>Parameters</td><td><code>param</code> + <code>.bicepparam</code></td></tr>
<tr><td>Output</td><td>Outputs</td><td><code>output</code></td></tr>
<tr><td>Referencing a resource</td><td><code>Ref</code>, <code>Fn::GetAtt</code></td><td><code>symbolicName.id</code>, <code>.properties.…</code></td></tr>
<tr><td>Splitting/reuse</td><td>Nested stack</td><td><code>module</code> (local, registry, template spec)</td></tr>
<tr><td>Several environments</td><td>Same template, different parameters</td><td>Same <code>.bicep</code>, different <code>.bicepparam</code></td></tr>
<tr><td>State</td><td>Kept inside the CloudFormation service (you never see a file)</td><td>No state file: Azure is the source of truth</td></tr>
<tr><td>Failure midway</td><td>A failed stack creation rolls back by default (<code>ROLLBACK</code>); turn it off with <code>--disable-rollback</code> or <code>--on-failure DO_NOTHING</code> (<a href="https://docs.aws.amazon.com/cli/latest/reference/cloudformation/create-stack.html" target="_blank" rel="noopener">AWS docs</a>)</td><td>No automatic rollback unless you enable <code>--rollback-on-error</code> (a flag printed from the real <code>--help</code>)</td></tr>
</tbody>
</table>
<p>The "failure midway" row: the AWS side comes from the <a href="https://docs.aws.amazon.com/cli/latest/reference/cloudformation/create-stack.html" target="_blank" rel="noopener">create-stack</a> docs (default <code>ROLLBACK</code>; see also <a href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stack-failure-options.html" target="_blank" rel="noopener">stack failure options</a>); the Azure side rests only on the <code>--rollback-on-error</code> flag in the real <code>--help</code>, so do not infer more detailed behaviour without trying it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bicep</span><span class="lz-v">Azure only. New Azure features supported from day one. No state. Preview with what-if.</span></div>
<div class="lz-layer"><span class="lz-k">Terraform (azurerm)</span><span class="lz-v">Multi-cloud: one language for AWS + Azure + Cloudflare. Has state (you learned it). Preview with <code>plan</code>. Lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Same foundation</span><span class="lz-v">Both call ARM/the Azure API; resource groups, RBAC, tags and locks are unchanged.</span></div>
</div>
<p>Microsoft's Terraform-vs-Bicep page says exactly these things: Terraform stores state while "Bicep doesn't store state. Instead, Bicep relies on incremental deployment"; Bicep "is Azure-specific"; <code>terraform plan</code> "is similar to the Bicep what-if operation". Which to pick is a project decision: a client on Azure only who wants to stay closest to Microsoft often picks Bicep; multi-cloud or a team already on Terraform picks Terraform. An intern in week one only needs to <em>read</em> both.</p>

<h3>Attacker's corner and teammates' slips: IaC is an attack surface too</h3>
<ul>
<li><strong>Secrets in infrastructure code.</strong> A database password typed into a <code>.bicepparam</code> or a <code>var</code> and committed leaks forever in Git history — the same family of mistake as "a secret typed straight into YAML" in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">lesson 9.2</a>. Use Key Vault + managed identity (lessons 6.4, 2.3); the linter flags <code>secure-secrets-in-params</code> at warning level by default.</li>
<li><strong>Public modules drifting.</strong> A <code>br/public:…</code> module without a pinned tag is different today than yesterday; pin the tag and review changes when upgrading — the same supply-chain principle as external actions/scripts in the pipeline lessons.</li>
<li><strong>The runner's permissions.</strong> Whoever runs <code>create</code> needs write access; a pipeline running Bicep needs an identity with the right scope (only the project's resource group, not the whole subscription) — see <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">service connections in lesson 9.4</a> and lesson 10.3.</li>
</ul>

<h3>What if…?</h3>
<ul>
<li><strong>…I edit by hand in the portal and then rerun Bicep?</strong> An Incremental deployment redeclares <em>the whole resource</em> from the template: properties the template declares are reset, and properties it omits may be lost (like the subnets example above). what-if shows you first (Step 4 above).</li>
<li><strong>…I delete a <code>resource</code> block from the file and deploy Incremental?</strong> The resource <em>stays</em> in Azure (not mentioned ≠ delete). To delete automatically: Complete (dangerous) or a deployment stack with <code>deleteResources</code>.</li>
<li><strong>…I change a resource's <code>name</code> in the template?</strong> ARM treats it as a new resource: the new one is created and the old one stays. A rename is always a decision — read what-if.</li>
<li><strong>…the command fails midway?</strong> Some resources may already exist. Look at the resource group's deployment history (portal: Deployments), fix the file and rerun — because declarations are idempotent (running again gives the same result), rerunning is usually the cure. To find which resource broke, use <code>az deployment group show</code> and <code>az deployment operation group list</code> (section "When a deployment fails").</li>
</ul>

<h3>With cuongthai.com: Bicep does not apply, so when is IaC worth it?</h3>
<ul>
<li><strong>Bicep does not apply:</strong> it only talks to Azure, while cuongthai.com runs on a VPS outside Azure (containers declared in Docker Compose, deployed by a script). Compose is already "declarative" for the container layer.</li>
<li><strong>IaC is worth it when:</strong> (1) you must rebuild a whole environment from zero; (2) you have two or more environments that must match except a few parameters; (3) several people touch the infrastructure and need to review changes before they run — exactly where what-if/plan shines.</li>
<li><strong>Until then:</strong> one VPS plus a script is enough; the better first step is to write the infrastructure down as documentation so IaC can be written when needed.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Everything in the repo</strong>: <code>main.bicep</code>, <code>modules/</code>, <code>dev.bicepparam</code>/<code>prod.bicepparam</code> next to the application code; infrastructure changes go through a pull request and the reviewer reads the attached <strong>what-if output</strong> (lesson 10.3 automates it).</li>
<li><strong>Every resource has tags</strong> for owner/environment/cost — one shared <code>tags</code> variable as in <code>main.bicep</code>, not pasted by hand.</li>
<li><strong>Permissions granted to groups</strong> at the project's resource group; pipelines use workload identity federation, no long-lived secrets.</li>
<li><strong>Shared modules</strong> published to a private registry (ACR) with pinned tags; <strong>Azure Policy</strong> blocks bad configuration (e.g. forbids storage with public blob access) — your declaration is rejected if it violates it.</li>
<li><strong>Lint in the pipeline</strong>: <code>bicepconfig.json</code> raises important rules from warning to error to block merges. Lint exits with code 1 when there is an error; warnings do not block.</li>
<li><strong>An intern in week one</strong> is usually given Reader or Contributor on <em>one</em> resource group of the client: typical work is reading <code>main.bicep</code>, working out which resource comes from which module, reading the what-if result that the pipeline or a teammate attaches to the pull request (with only Reader this is the main route; running what-if yourself needs the permissions described in the "what-if" section above, and you can try <code>ProviderNoRbac</code>), then changing a tag or a parameter through a pull request. Never press <code>--mode Complete</code>.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern/fresher) — "What is Bicep, and how is it different from ARM template JSON?"</strong> Model answer: Bicep is a declarative language for Azure infrastructure that compiles to ARM template JSON; same capability but shorter to read and write, with modules and references by symbolic name. <em>Follow-up:</em> "Why not just write JSON?" — expression strings are error-prone and hard to review. <em>Common mistake:</em> saying "Bicep is a new Azure service replacing ARM" — wrong: ARM still does the building.</p>
<p><strong>2 (intern/fresher) — "What is what-if for, and how does it differ from <code>terraform plan</code>?"</strong> Model answer: it previews which resources will be Created/Modified/Deleted without touching anything; equivalent to <code>plan</code> (Microsoft says so), except Bicep has no state so it compares against the real state in Azure. <em>Follow-up:</em> "If what-if is clean, is the deploy surely safe?" — no; the docs state there is noise and things it cannot evaluate. <em>Common mistake:</em> treating what-if as a guarantee.</p>
<p><strong>3 (1–2 years) — "What is the difference between Incremental and Complete? When would you use Complete?"</strong> Model answer: Incremental keeps resources not in the template; Complete deletes them; Microsoft does not recommend Complete and points to deployment stacks. <em>Follow-up:</em> "How do you clean up orphaned resources safely?" — a stack with <code>--action-on-unmanage</code>, locks, a dedicated resource group. <em>Common mistake:</em> running Complete "to make it clean" on a shared group.</p>
<p><strong>4 (3+ years) — "The client is Azure-only: Bicep or Terraform? And state?"</strong> Model answer: Bicep when Azure-only (new features supported immediately, no state to manage); Terraform for multi-cloud or an existing standard; if Terraform, state belongs in a remote backend with locking (lesson 10.2). <em>Follow-up:</em> "How do you deploy infrastructure from a pipeline safely?" — what-if on the PR, deploy after approval, a narrowly scoped identity (lesson 10.3). <em>Common mistake:</em> answering from preference without naming the project's constraints.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Create a folder <code>labflow-bicep</code> with the three files <code>main.bicep</code>, <code>modules/storage.bicep</code>, <code>main.bicepparam</code> (copy from the lesson, change <code>owner</code>). Run <code>az bicep lint --file main.bicep</code> and <code>az bicep build --file main.bicep</code>.</li>
<li>Create the resource group <code>rg-labflow-10-1</code>, run <code>az deployment group validate</code> then <code>az deployment group what-if</code>; count the <code>+ Create</code> lines.</li>
<li>Deploy with <code>--confirm-with-what-if</code>; then change <code>retentionInDays</code> in the file from 30 to 60, run what-if again and find the workspace's <code>~ Modify</code> line.</li>
<li>Run <code>az webapp update … --https-only false</code>, run what-if to see the drift, then redeploy to put it right.</li>
<li>Clean up: <code>az group delete --name rg-labflow-10-1 --yes --no-wait</code>.</li>
</ol>
<p><strong>Done when:</strong> you have (a) the <code>main.json</code> produced by <code>build</code>, (b) the first what-if output with four Create lines, (c) a what-if after changing retention that shows <code>~ Modify</code> on the workspace, and (d) the resource group gone from the portal.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bicep</span><span class="v">Azure's declarative infrastructure language; compiles to ARM template JSON.</span></div>
<div class="kv"><span class="k">ARM template</span><span class="v">A JSON file describing the resources you want, sent to Azure Resource Manager to carry out.</span></div>
<div class="kv"><span class="k">symbolic name</span><span class="v">The name used inside a Bicep file to reference a resource; different from its real name in Azure.</span></div>
<div class="kv"><span class="k">API version</span><span class="v">The interface version of a resource type, pinned in the declaration.</span></div>
<div class="kv"><span class="k">module</span><span class="v">A Bicep file called from another file; has params and outputs.</span></div>
<div class="kv"><span class="k">what-if</span><span class="v">A preview of which resources will be Created/Modified/Deleted, changing nothing.</span></div>
<div class="kv"><span class="k">Incremental / Complete</span><span class="v">The two deployment modes; Complete deletes resources absent from the template.</span></div>
<div class="kv"><span class="k">deployment stack</span><span class="v">A resource that remembers the set managed by a deployment and can block edits/deletes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Bicep is the declarative blueprint; the Bicep CLI compiles it to ARM JSON and ARM is the one that builds.</li>
<li>A file has <code>param</code>, <code>var</code>, <code>resource</code>, <code>module</code>, <code>output</code>; a <code>name.property</code> reference creates an implicit dependency, and independent resources run in parallel.</li>
<li>One <code>main.bicep</code> plus one <code>.bicepparam</code> per environment; never write secrets into parameter files or outputs.</li>
<li>what-if is a preview to review, not a safety guarantee; it needs the same permissions as the real deployment.</li>
<li>Incremental keeps what is not in the template, Complete deletes it — avoid Complete; for controlled cleanup use a deployment stack.</li>
<li>Unlike CloudFormation/Terraform there is no state file, Azure is the source of truth, and it is Azure-only; lesson 10.2 covers Terraform azurerm.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bicep overview (Microsoft Learn)</span><span class="lc-sub">What Bicep is, its benefits and its relation to ARM templates; start here, then the file, parameters and modules pages.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">The official AWS ↔ Azure comparison, including the CloudFormation ↔ ARM/Bicep/deployment stacks row.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/developer/terraform/comparing-terraform-and-bicep" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Comparing Terraform and Bicep</span><span class="lc-sub">State, multi-cloud, plan vs what-if — read before choosing a tool for a project.</span></span>
</a>
<a class="link-card" href="https://cloud.google.com/blog/products/infrastructure/details-of-google-cloud-gcve-incident" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Details of Google Cloud GCVE incident</span><span class="lc-sub">An official post-mortem: one blank parameter led to a private cloud being deleted — a lesson about inputs and safeguards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Infrastructure as Code trên Azure</span>
<h2>Bicep: khai báo hạ tầng Azure bằng một tệp bạn đọc được, xem trước rồi mới bấm triển khai</h2>
<p class="lead">Đến giờ bạn dựng tài nguyên bằng portal hoặc từng lệnh <code>az</code>. Bài này đổi cách làm: viết <strong>một tệp</strong> mô tả cả nhóm tài nguyên cần có (Bicep), nhờ Azure <strong>báo trước</strong> nó sẽ tạo/sửa/xoá gì (what-if), rồi mới triển khai. Học xong bạn đọc được một tệp <code>.bicep</code> của dự án khách hàng, tự viết tệp có tham số và module, và biết vì sao chế độ <code>Complete</code> là nơi intern hay làm mất đồ của đồng đội.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-10-1-bicep/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-10-1-bicep/</code> rồi gõ.</p></div>

<h3>Liên tưởng: bản vẽ giao cho nhà thầu</h3>
<p>Dựng tay bằng portal giống như tự cầm búa đóng từng chiếc đinh: xong rồi không ai biết đã đóng những đinh nào. <strong>Bicep</strong> là <em>bản vẽ + bảng vật liệu</em> bạn giao cho nhà thầu: "căn nhà này có một tài khoản lưu trữ, một gói App Service, một web app". Nhà thầu ở đây là <strong>ARM</strong> (Azure Resource Manager, bộ điều khiển trung tâm bạn đã gặp ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">bài 1.3</a>). Trước khi thi công, nhà thầu so bản vẽ với căn nhà hiện có rồi báo: "tôi sẽ xây thêm 1 phòng, sửa 1 cửa" — đó là <strong>what-if</strong> (xem trước thay đổi). Và có một chế độ nguy hiểm: "đập mọi phòng không có trong bản vẽ" — đó là chế độ <code>Complete</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Terraform cơ bản trên AWS</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">State: backend S3, khoá và lệch cấu hình</a>: bạn đã khai báo tài nguyên bằng mã, chạy <code>plan</code> → <code>apply</code> → <code>destroy</code>, và biết Terraform nhớ mình đã xây gì trong một tệp <em>state</em>. Bài này chỉ dạy chỗ Azure khác: Bicep <strong>không có tệp state</strong> — theo tài liệu Microsoft, "Azure is the source of truth for the state of your resources" (chính Azure là nguồn sự thật về trạng thái tài nguyên).</p></div>

<h3>Bicep nằm ở đâu trong bức tranh</h3>
<p><strong>Bicep</strong> là ngôn ngữ hạ tầng-bằng-mã riêng của Azure. Nó không tự gọi Azure: <em>Bicep CLI</em> (công cụ dòng lệnh) <strong>biên dịch</strong> tệp <code>.bicep</code> ra một <strong>ARM template</strong> dạng JSON, rồi JSON đó mới được gửi cho ARM. Tài liệu gọi Bicep là "a transparent abstraction over ARM templates" (lớp trừu tượng trong suốt phủ lên ARM template). Hệ quả thực tế: mọi tài nguyên Azure mà ARM biết đều viết được bằng Bicep ngay từ ngày ra mắt ("day-zero support"), và mọi thứ bạn học về ARM (lịch sử deployment, quyền, lock) vẫn đúng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết main.bicep</span><span class="lz-d">Khai báo tài nguyên mong muốn, tham số, module. Nằm trong repo Git như mã khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bicep CLI biên dịch</span><span class="lz-d">Ra ARM template JSON. <code>az</code> tự gọi bước này khi bạn đưa tệp .bicep vào <code>--template-file</code> hoặc <code>using</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ARM so và lên kế hoạch</span><span class="lz-d">So mẫu với resource group hiện có; what-if dừng ở đây và chỉ báo cáo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">ARM thi công</span><span class="lz-d">Tạo/sửa tài nguyên, song song những cái không phụ thuộc nhau, tuần tự những cái phụ thuộc.</span></div>
</div>

<h3>Đọc được: cùng một tài khoản lưu trữ, hai cách viết</h3>
<p>Đây là module lưu trữ của dự án LabFlow bằng Bicep (tệp <code>modules/storage.bicep</code>):</p>
<pre><code class="language-text">@minLength(3)
@maxLength(24)
param name string
param location string
param tags object = {}

resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: name
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output blobEndpoint string = sa.properties.primaryEndpoints.blob
output id string = sa.id</code></pre>
<p>Và đây là phần tương đương viết kiểu ARM template JSON cổ điển (<code>classic.json</code>):</p>
<pre><code class="language-json">{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "name": { "type": "string", "minLength": 3, "maxLength": 24 },
    "location": { "type": "string" }
  },
  "resources": [
    {
      "type": "Microsoft.Storage/storageAccounts",
      "apiVersion": "2023-05-01",
      "name": "[parameters('name')]",
      "location": "[parameters('location')]",
      "kind": "StorageV2",
      "sku": { "name": "Standard_LRS" },
      "properties": {
        "minimumTlsVersion": "TLS1_2",
        "allowBlobPublicAccess": false,
        "supportsHttpsTrafficOnly": true
      }
    }
  ],
  "outputs": {
    "id": { "type": "string", "value": "[resourceId('Microsoft.Storage/storageAccounts', parameters('name'))]" }
  }
}</code></pre>
<p>Hai tệp cùng nói một ý. JSON phải bọc mọi biểu thức trong chuỗi <code>"[...]"</code>, tự nhắc <code>parameters('name')</code>, tự viết <code>$schema</code> và <code>contentVersion</code>; Bicep gọi thẳng <code>name</code>, <code>sa.id</code>, <code>sa.properties…</code>. Chạy thật một chương trình Node đọc <code>classic.json</code> bằng <code>JSON.parse</code>:</p>
<div class="out">khoá cấp cao: $schema, contentVersion, parameters, resources, outputs
tài nguyên: Microsoft.Storage/storageAccounts@2023-05-01
biểu thức dạng chuỗi "[...]": "[parameters('name')]"</div>
<div class="callout warn"><p><strong>Lưu ý trung thực:</strong> <code>classic.json</code> do tôi viết tay để so sánh — <em>không phải</em> đầu ra của <code>bicep build</code>. Bản bạn tự biên dịch bằng <code>az bicep build --file modules/storage.bicep</code> sẽ khác về chi tiết (thêm metadata, cách đặt tên…). Đầu ra <em>thật</em> khi biên dịch <code>main.bicep</code> có ở mục "Chạy thử từng bước". Chỉ cần thấy: đọc Bicep dễ hơn nhiều.</p></div>

<h3>Bộ xương của một tệp Bicep</h3>
<p>Một tệp Bicep chỉ có vài loại khai báo. Nắm bảng này là bạn đã đọc được phần lớn tệp Bicep của một dự án thật.</p>
<div class="kv-grid">
<div class="kv"><span class="k">targetScope</span><span class="v">Phạm vi triển khai: <code>resourceGroup</code> (mặc định), <code>subscription</code>, <code>managementGroup</code>, <code>tenant</code> — khớp cây phân cấp ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>.</span></div>
<div class="kv"><span class="k">param</span><span class="v">Đầu vào lúc triển khai (tên, vùng, môi trường). Có kiểu, có mặc định.</span></div>
<div class="kv"><span class="k">var</span><span class="v">Giá trị tính sẵn dùng lại trong tệp (tag, hậu tố tên).</span></div>
<div class="kv"><span class="k">resource</span><span class="v">Một tài nguyên Azure cần có.</span></div>
<div class="kv"><span class="k">module</span><span class="v">Gọi một tệp Bicep khác như một hàm, truyền params, nhận outputs.</span></div>
<div class="kv"><span class="k">output</span><span class="v">Giá trị trả ra sau khi triển khai (tên host, ID).</span></div>
</div>
<p>Tệp chính của bài, <code>main.bicep</code>, dựng một workspace Log Analytics, một module lưu trữ, một App Service plan và một web app Linux cho LabFlow:</p>
<pre><code class="language-text">targetScope = 'resourceGroup'

@description('Tên môi trường, dùng làm hậu tố tên và tag')
@allowed([
  'dev'
  'prod'
])
param env string = 'dev'

@description('Vùng Azure; mặc định lấy theo resource group')
param location string = resourceGroup().location

@minLength(3)
@maxLength(8)
param prefix string = 'labflow'

@description('Người chịu trách nhiệm, ghi vào tag')
param owner string

var suffix = uniqueString(resourceGroup().id)
var tags = {
  app: 'labflow'
  env: env
  owner: owner
}

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '&#36;{prefix}-&#36;{env}-logs'
  location: location
  tags: tags
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
}

module storage 'modules/storage.bicep' = {
  name: 'storage-&#36;{env}'
  params: {
    name: take('st&#36;{prefix}&#36;{env}&#36;{suffix}', 24)
    location: location
    tags: tags
  }
}

resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: '&#36;{prefix}-&#36;{env}-plan'
  location: location
  tags: tags
  kind: 'linux'
  sku: {
    name: 'B1'
  }
  properties: {
    reserved: true
  }
}

resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: '&#36;{prefix}-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|22-lts'
      appSettings: [
        {
          name: 'BLOB_ENDPOINT'
          value: storage.outputs.blobEndpoint
        }
        {
          name: 'LOG_WORKSPACE_ID'
          value: logs.properties.customerId
        }
      ]
    }
  }
}

output webHostName string = web.properties.defaultHostName
output webPrincipalId string = web.identity.principalId</code></pre>

<h3>Resource: đọc từng mảnh của một khai báo</h3>
<p>Dòng <code>resource web 'Microsoft.Web/sites@2023-12-01' = {…}</code> có ba mảnh:</p>
<ul>
<li><code>web</code> — <strong>symbolic name</strong> (tên tượng trưng): chỉ sống <em>trong tệp</em>, để tham chiếu như <code>web.properties.defaultHostName</code>. Không phải tên trên Azure.</li>
<li><code>'Microsoft.Web/sites@2023-12-01'</code> — <strong>loại tài nguyên</strong> + <strong>API version</strong> (phiên bản của giao diện mà ARM dùng để nhận khai báo; mỗi loại có danh sách phiên bản trên trang tham chiếu mẫu của Microsoft). Ghim phiên bản cụ thể nghĩa là tệp hôm nay và sang năm cùng một nghĩa.</li>
<li>Thuộc tính <code>name</code> bên trong — <strong>tên thật</strong> trên Azure. Đây là chỗ hay sai: tên storage account phải dài 3–24 ký tự, chỉ chữ thường và số, và <em>duy nhất toàn cầu</em>; tên web app 2–60 ký tự, chữ-số-gạch nối, cũng duy nhất toàn cầu (vì thành <code>tên.azurewebsites.net</code>); tên Key Vault 3–24, chữ-số-gạch nối (theo trang resource-name-rules).</li>
</ul>
<p>Để tên duy nhất mà vẫn <em>lặp lại được</em> (chạy lần hai ra đúng tên cũ), dùng <code>uniqueString(resourceGroup().id)</code>: hàm băm cố định từ ID của resource group, ra chuỗi 13 ký tự — cùng resource group thì luôn cùng chuỗi, khác resource group thì khác. Đó là biến <code>suffix</code> trong <code>main.bicep</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tên storage account vượt 24 ký tự.</strong> <code>'st' + labflow + dev</code> là 12 ký tự, cộng thêm 13 ký tự của <code>uniqueString</code> thành 25 — vượt trần 24. Triển khai sẽ báo lỗi tên, và module còn có <code>@maxLength(24)</code> chặn sớm. Cách tránh: bọc <code>take('…', 24)</code> như trong <code>main.bicep</code> (cắt chuỗi lấy tối đa 24 ký tự), hoặc rút ngắn tiền tố. Tính tay độ dài tên trước khi tin là chạy được. Mô phỏng what-if ở mục Complete bên dưới dùng đúng quy tắc này: <code>stlabflowdev</code> + hậu tố bị cắt còn 24 ký tự.</p></div>
<p>Muốn <em>trỏ tới</em> một tài nguyên đã có sẵn (không tạo mới) dùng từ khoá <code>existing</code>: <code>resource stg 'Microsoft.Storage/storageAccounts@…' existing = { name: 'ten-co-san' }</code>. Theo tài liệu, tài nguyên đó "không được triển khai lại"; bạn chỉ lấy ID, thuộc tính từ nó — ví dụ để gán quyền cho một Key Vault do đội khác quản lý. Tài nguyên ở resource group khác thì thêm <code>scope: resourceGroup('tên')</code>.</p>

<h3>Param: một tệp, nhiều môi trường</h3>
<p>Ba dòng <code>param</code> đầu của <code>main.bicep</code> cho thấy các <strong>decorator</strong> (nhãn đặt trên khai báo): <code>@description</code> (mô tả, hiện ở portal), <code>@allowed([...])</code> (chỉ nhận giá trị trong danh sách — gõ <code>staging</code> là bị từ chối <em>trước khi</em> tạo gì), <code>@minLength/@maxLength</code> cho chuỗi, <code>@minValue/@maxValue</code> cho số. Giá trị mặc định có thể là biểu thức, ví dụ <code>resourceGroup().location</code> (vùng của resource group); tài liệu cho biết mặc định không được dùng <code>reference()</code> hay hàm <code>list*</code>, và không được tham chiếu biến.</p>
<p>Giá trị cụ thể cho từng môi trường để trong <strong>tệp tham số <code>.bicepparam</code></strong>. Dòng <code>using</code> trỏ về tệp Bicep nên khi triển khai không cần <code>--template-file</code>:</p>
<pre><code class="language-text">using './main.bicep'

param env = 'dev'
param owner = 'cuong'</code></pre>
<p>Có thêm <code>prod.bicepparam</code> với <code>param env = 'prod'</code> là bạn có hai môi trường từ <em>cùng một</em> <code>main.bicep</code> — khác biệt dev/prod nằm ở một tệp nhỏ dễ review. Cú pháp <code>.bicepparam</code> cần Azure CLI 2.53.0+ và Bicep CLI 0.22+ (theo trang parameter-files). Cũng có dạng JSON <code>*.parameters.json</code> cho dự án cũ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ <code>@secure()</code> che được mọi thứ.</strong> Tham số gắn <code>@secure()</code> (chỉ cho kiểu string hoặc object) không được lưu vào lịch sử triển khai và không bị ghi log. Nhưng tài liệu nói rõ: che chỉ áp lên <em>chính giá trị đó</em>, không áp lên giá trị suy ra từ nó (cắt chuỗi, nối chuỗi). Và <strong>tệp tham số lưu giá trị dạng chữ thường</strong> ("plain text"). Quy tắc: không bao giờ gõ mật khẩu vào <code>.bicepparam</code> rồi commit; lấy bí mật từ Key Vault bằng hàm <code>getSecret</code> (ví dụ ngay dưới), và <strong>không</strong> đặt bí mật vào <code>output</code> — bộ lint mặc định có rule <code>outputs-should-not-contain-secrets</code> (mức cảnh báo) để bắt lỗi này.</p></div>
<p>Ví dụ lấy bí mật từ Key Vault ngay trong tệp <code>.bicepparam</code> (<em>minh hoạ — không nằm trong <code>main.bicep</code> của bài</em>; thay các giá trị trong ngoặc nhọn bằng giá trị của bạn):</p>
<pre><code class="language-text">using './main.bicep'
param adminPassword = az.getSecret('&lt;subscription-id&gt;', '&lt;rg-name&gt;', '&lt;key-vault-name&gt;', '&lt;secret-name&gt;', '&lt;secret-version&gt;')</code></pre>
<p>Theo trang <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/key-vault-parameter" target="_blank" rel="noopener">key-vault-parameter</a>: Key Vault phải bật <code>enabledForTemplateDeployment</code>, và người triển khai cần quyền <code>Microsoft.KeyVault/vaults/deploy/action</code> (Owner và Contributor đều có). Tệp tham số chỉ chứa <em>tham chiếu</em> tới bí mật, không chứa giá trị. Cách dựng Key Vault và cấp quyền: <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>.</p>

<h3>Module: tách tệp lớn thành mảnh dùng lại</h3>
<p>Trong <code>main.bicep</code>, khối <code>module storage 'modules/storage.bicep' = {…}</code> gọi tệp lưu trữ như một hàm: <code>params</code> là đối số, và <code>storage.outputs.blobEndpoint</code> là giá trị trả về. Mỗi module chạy thành một <em>nested deployment</em> (triển khai lồng) riêng. Thuộc tính <code>name</code> của module là <strong>tuỳ chọn</strong> — bỏ đi thì Azure sinh GUID; đặt tên dễ đọc (<code>storage-dev</code>) giúp tìm lại trong lịch sử.</p>
<p>Nguồn module có ba kiểu: đường dẫn tệp cục bộ (như trên, dùng dấu <code>/</code>), <strong>registry</strong> (kho module — <code>br/public:…</code> cho module công khai, <code>br:&lt;tên&gt;.azurecr.io/…</code> cho registry riêng trên ACR, mà bạn đã biết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-5-1-acr">bài 5.1</a>), hoặc template spec (<code>ts:…</code>). Microsoft duy trì <strong>Azure Verified Modules</strong> (module dựng sẵn, đã kiểm thử) trên registry công khai, đường dẫn dạng <code>br/public:avm/res/storage/storage-account:&lt;tag&gt;</code>. Dùng module công khai thì <em>ghim tag phiên bản cụ thể</em>, đừng để trôi.</p>
<div class="callout ok"><p>Module cũng có điều kiện <code>= if (cond) {…}</code> và vòng lặp <code>= [for x in list: {…}]</code> (tối đa 800 vòng theo trang loops) — ví dụ tạo một storage cho mỗi môi trường trong danh sách. Điều kiện <strong>không lan</strong> xuống tài nguyên con (cảnh báo trong tài liệu).</p></div>

<h3>Phụ thuộc: không cần dạy ARM thứ tự</h3>
<p>Trong <code>web</code>, dòng <code>serverFarmId: plan.id</code> và <code>storage.outputs.blobEndpoint</code> là <strong>phụ thuộc ngầm</strong>: tham chiếu tài nguyên A trong khai báo B thì ARM biết phải tạo A trước. Tài liệu: tài nguyên không phụ thuộc nhau thì "deployed in parallel" (triển khai song song), và khi đã có phụ thuộc ngầm thì <em>đừng</em> thêm <code>dependsOn</code>. Bằng chứng <strong>chạy thật</strong>: khi biên dịch (mục "Chạy thử từng bước" bên dưới), Bicep tự ghi vào ARM JSON rằng web app có <code>dependsOn</code> trỏ tới workspace, plan và module lưu trữ.</p>
<div class="callout warn"><p><strong>Đọc trước khi xem output — đây là mô phỏng, không phải ARM.</strong> Chương trình dưới đây đọc chính <code>main.bicep</code> bằng biểu thức chính quy, tìm tham chiếu dạng <code>tên.thuộc-tính</code> rồi xếp thành "đợt" chỉ để bạn <em>thấy hình dạng</em>. Thứ tự thật do ARM tự suy từ <code>dependsOn</code>; <strong>không có khái niệm "đợt" nào trong tài liệu</strong> — chỉ có "có phụ thuộc thì chờ, không thì song song". Nó cũng bỏ qua <code>dependsOn</code> tường minh, vòng lặp và điều kiện.</p></div>
<div class="out">MÔ PHỎNG (không phải bicep/ARM thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/bicep/resource-dependencies
resource logs     phụ thuộc: (không)
module   storage  phụ thuộc: (không)
resource plan     phụ thuộc: (không)
resource web      phụ thuộc: plan, storage, logs
đợt 1 (chạy song song): logs + storage + plan
đợt 2 (chạy song song): web</div>
<p>Hình dạng: ba tài nguyên không phụ thuộc nằm cùng một đợt, web app đợi cả ba — khớp với <code>dependsOn</code> thật ở trên.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">logs, storage, plan</div><div class="lz-nsub">Không tham chiếu nhau ⇒ ARM tạo song song, nhanh hơn chạy ba lệnh <code>az</code> nối đuôi.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web</div><div class="lz-nsub">Cần <code>plan.id</code>, <code>storage.outputs…</code>, <code>logs.properties…</code> ⇒ chờ đợt 1 xong rồi mới tạo.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">output</div><div class="lz-nsub">Tên host và principalId của managed identity trả ra để bước sau (gán quyền, smoke test) dùng.</div></div></div>
</div>

<h3>Chạy thử từng bước</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (tài khoản có ngân sách + cảnh báo, <code>az login</code> xong). Resource group riêng để cuối bài xoá một lệnh. <strong>Tạo ba tệp</strong> <code>main.bicep</code>, <code>modules/storage.bicep</code>, <code>main.bicepparam</code> trong một thư mục mới đúng như nội dung ở trên (đổi <code>owner</code> thành tên bạn).</p>
<p><strong>Phần chạy thật ở máy soạn:</strong> in chính xác các lệnh con và cờ của Azure CLI 2.93.0 (chạy <code>--help</code>, không đăng nhập):</p>
<div class="out">$ az bicep --help (chỉ các dòng lệnh con)
    build            : Build a Bicep file.
    build-params     : Build .bicepparam file.
    decompile        : Attempt to decompile an ARM template file to a Bicep file.
    decompile-params : Decompile a parameters .json file to .bicepparam.
    format           : Format a Bicep file.
    generate-params  : Generate parameters file for a Bicep file.
    install          : Install Bicep CLI.
    lint             : Lint a Bicep file.
    list-versions    : List out all available versions of Bicep CLI.
    publish          : Publish a bicep file to a remote module registry.
    restore          : Restore external modules for a bicep file.
    uninstall        : Uninstall Bicep CLI.
    upgrade          : Upgrade Bicep CLI to the latest version.
    version          : Show the installed version of Bicep CLI.</div>
<p>Bước 1 — cài và kiểm công cụ, rồi lint + biên dịch để <em>nhìn</em> ARM JSON mà Bicep sinh ra:</p>
<pre><code class="language-bash">az bicep install
az bicep version
az bicep lint --file main.bicep
az bicep build --file main.bicep</code></pre>
<p><strong>Đã chạy thật ở máy soạn</strong> (Azure CLI 2.93.0, Bicep CLI 0.49.2, không cần đăng nhập): <code>lint</code>, <code>build</code> và <code>build-params</code> trên đúng ba tệp của bài đều thoát mã 0, không có lỗi hay cảnh báo. Dưới đây là tóm tắt ARM JSON sinh ra, gồm <code>dependsOn</code> do Bicep tự suy:</p>
<div class="out">$ az bicep version
Bicep CLI version 0.49.2 (b34271ac51)

$ az bicep lint --file main.bicep
(mã thoát 0; không có thông báo lỗi/cảnh báo)

$ az bicep build --file main.bicep --outfile main.json
(mã thoát 0; không có thông báo lỗi/cảnh báo)

$ az bicep build-params --file main.bicepparam --outfile main.parameters.json
(mã thoát 0; không có thông báo lỗi/cảnh báo)

main.json (ARM JSON sinh ra) — tóm tắt, phần dependsOn do Bicep tự suy ra từ tham chiếu:
  parameters: env, location, prefix, owner
  Microsoft.OperationalInsights/workspaces@2023-09-01
  Microsoft.Web/serverfarms@2023-12-01
  Microsoft.Web/sites@2023-12-01
      dependsOn: Microsoft.OperationalInsights/workspaces + Microsoft.Web/serverfarms + Microsoft.Resources/deployments
  Microsoft.Resources/deployments@2025-04-01
  outputs: webHostName, webPrincipalId</div>
<div class="callout ok"><p><strong>Đạt khi</strong> trên máy bạn: <code>az bicep version</code> in một số phiên bản (có thể khác 0.49.2; bản mới có thể thêm cảnh báo lint mới, không sao), <code>build</code> tạo <code>main.json</code> cạnh <code>main.bicep</code> — mở ra so với <code>classic.json</code>. Theo tài liệu, Azure CLI quản lý bản sao Bicep riêng và không thêm vào PATH nên phải gọi qua <code>az bicep …</code>.</p></div>
<div class="callout warn"><p><strong>Phạm vi đã kiểm:</strong> mã Bicep đã qua trình biên dịch và linter; nhưng <strong>chưa</strong> chạy <code>validate</code>, <code>what-if</code> hay <code>create</code> trên Azure thật. Các mục "cần thấy" ở Bước 2–4 là dự kiến theo tài liệu và mẫu đã biên dịch; nếu output thật của bạn khác, tin output thật rồi đối chiếu với tài liệu.</p></div>
<p>Bước 2 — tạo resource group riêng (có tag chủ sở hữu), <strong>kiểm hợp lệ</strong> (validate) rồi <strong>xem trước</strong> (what-if):</p>
<pre><code class="language-bash">az group create --name rg-labflow-10-1 --location southeastasia --tags owner=cuong env=lab
az deployment group validate --resource-group rg-labflow-10-1 --parameters main.bicepparam
az deployment group what-if --resource-group rg-labflow-10-1 --parameters main.bicepparam</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>validate</code> không tạo gì, in JSON mô tả lần triển khai thử (lỗi thì in mã lỗi). Tiếp theo <code>what-if</code> in danh sách thay đổi, mỗi dòng bắt đầu bằng <code>+ Create</code> (màu xanh lá) cho workspace Log Analytics, storage account, App Service plan và web app — resource group còn trống nên <em>mọi thứ</em> là Create; không có Modify hay Delete. <strong>Đạt khi:</strong> bạn đếm đủ bốn tài nguyên Create và hiểu vì sao chưa tạo gì thật.</p></div>
<p>Bước 3 — triển khai, vẫn hỏi lại bằng what-if để bạn xác nhận:</p>
<pre><code class="language-bash">az deployment group create --resource-group rg-labflow-10-1 --parameters main.bicepparam --confirm-with-what-if
az webapp list-runtimes --os linux</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> Azure in lại what-if rồi hỏi bạn có tiếp tục không; gõ <code>y</code> thì triển khai chạy vài phút và in kết quả JSON có <code>"provisioningState": "Succeeded"</code> cùng hai output <code>webHostName</code>, <code>webPrincipalId</code>. Lệnh thứ hai liệt kê runtime Linux hiện có: tìm xem <code>NODE|22-lts</code> (giá trị <code>linuxFxVersion</code> trong tệp) còn được hỗ trợ không — nếu không, sửa theo danh sách bạn thấy. Nếu <code>create</code> báo lỗi, xem phần "Khi deploy lỗi" ngay dưới. <strong>Đạt khi:</strong> trạng thái Succeeded và portal hiện bốn tài nguyên trong <code>rg-labflow-10-1</code>.</p></div>
<p><strong>Khi deploy lỗi — đọc ở đâu.</strong> Ba lệnh người đi làm dùng hằng ngày (dòng mô tả dưới đây in từ <code>--help</code> thật):</p>
<div class="out">$ az deployment group validate --help
az deployment group validate : Validate whether a template is valid at resource group.

$ az deployment group show --help
az deployment group show : Show a deployment at resource group.

$ az deployment operation group list --help
az deployment operation group list : List deployment operations at resource group.
</div>
<ul>
<li><code>validate</code> chạy <em>trước</em> what-if: kiểm cú pháp, tham số và (ở mức mặc định) cả quyền, không tạo gì. Tham số sai kiểu, giá trị ngoài <code>@allowed</code> bị bắt ở đây.</li>
<li><code>create</code> đã thất bại thì: liệt kê lần triển khai để lấy tên, <code>show</code> để xem lỗi tổng, <code>operation group list</code> để biết <em>tài nguyên nào</em> hỏng. Phần <code>--query</code> (JMESPath) dưới đây do tôi viết, chưa chạy trên Azure thật:</li>
</ul>
<pre><code class="language-bash">az deployment group list --resource-group rg-labflow-10-1 --output table
az deployment group show --resource-group rg-labflow-10-1 --name TEN-LAN-TRIEN-KHAI --query properties.error
az deployment operation group list --resource-group rg-labflow-10-1 --name TEN-LAN-TRIEN-KHAI --query "[?properties.provisioningState=='Failed'].{loai:properties.targetResource.resourceType, ten:properties.targetResource.resourceName, loi:properties.statusMessage.error}"</code></pre>
<p>Ví dụ lỗi tên trùng — <em>minh hoạ theo trang <a href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/troubleshooting/error-storage-account-name" target="_blank" rel="noopener">error-storage-account-name</a> của Microsoft, không chạy thật</em>. Giả sử bạn bỏ hậu tố và đặt cứng tên storage là <code>stlabflowdev</code>, mà ai đó trên thế giới đã giữ tên đó:</p>
<pre><code class="language-text">Code=StorageAccountAlreadyTaken
Message=The storage account named stlabflowdev is already taken.</code></pre>
<p>Cách chữa: tên storage phải duy nhất toàn cầu, nên dùng lại hậu tố <code>uniqueString(resourceGroup().id)</code> như <code>main.bicep</code> thay vì thử đi thử lại các tên cố định.</p>
<p>Bước 4 — sửa tay một thứ để thấy what-if bắt <strong>độ lệch</strong> (drift):</p>
<pre><code class="language-bash">az webapp update --resource-group rg-labflow-10-1 --name TEN-WEB-APP-CUA-BAN --https-only false
az deployment group what-if --resource-group rg-labflow-10-1 --parameters main.bicepparam</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> một dòng <code>~ Modify</code> ở web app, trong đó <code>httpsOnly</code> đi từ <code>false</code> về <code>true</code>. Có thể còn vài dòng Modify "nhiễu" ở chỗ khác — tài liệu nói rõ what-if có thể cho "false positive predictions (noise)". <strong>Đạt khi:</strong> bạn thấy đúng thay đổi <code>httpsOnly</code>; chạy lại <code>create</code> thì <code>httpsOnly</code> trở lại <code>true</code> — tệp là nguồn sự thật.</p></div>
<p>Bước 5 — dọn ngay (App Service plan tính tiền theo giờ; giá xem trang chính thức):</p>
<pre><code class="language-bash">az group delete --name rg-labflow-10-1 --yes --no-wait</code></pre>

<h3>what-if: bản xem trước, đọc cho đúng</h3>
<p>Lệnh <code>az deployment group what-if</code> trả danh sách thay đổi, mỗi tài nguyên có một <strong>loại thay đổi</strong>. Theo trang deploy-what-if (đọc 10/12/2026):</p>
<table>
<thead><tr><th>Loại</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>Create</code> (+)</td><td>Tài nguyên chưa có, sẽ được tạo.</td></tr>
<tr><td><code>Modify</code> (~)</td><td>Có rồi, thuộc tính sẽ đổi (kèm danh sách thuộc tính, giá trị cũ → mới).</td></tr>
<tr><td><code>NoChange</code> (=)</td><td>Có rồi, thuộc tính không đổi (tài liệu: tài nguyên "will be redeployed, but the properties of the resource won't change").</td></tr>
<tr><td><code>Delete</code> (-)</td><td>Sẽ bị xoá — chỉ xuất hiện với chế độ <code>Complete</code>.</td></tr>
<tr><td><code>Ignore</code> (*)</td><td>Tài nguyên có thật trong resource group nhưng không có trong tệp Bicep: "won't be deployed or modified". Cũng gặp khi what-if chạm giới hạn mở rộng template lồng nhau.</td></tr>
<tr><td><code>Deploy</code> (!)</td><td>Chỉ có khi dùng <code>--result-format ResourceIdOnly</code>: thiếu thông tin để biết thuộc tính nào đổi.</td></tr>
<tr><td><code>NoEffect</code> (x)</td><td>Cấp <em>thuộc tính</em>, không phải cả tài nguyên: thuộc tính chỉ-đọc, dịch vụ sẽ bỏ qua (tài liệu: "will be ignored by the service"; ví dụ <code>sku.tier</code> của Service Bus namespace).</td></tr>
</tbody>
</table>
<p><strong>Về ký hiệu:</strong> trang tài liệu chỉ nêu <code>+</code>, <code>-</code>, <code>~</code> và <code>!</code>. Ba ký hiệu còn lại — <code>=</code> (NoChange), <code>*</code> (Ignore), <code>x</code> (NoEffect) — tôi đối chiếu từ mã nguồn Azure CLI 2.93.0 (tệp <code>_formatters.py</code>); output thật in một chú giải "Resource and property changes are indicated with these symbols" ở đầu. Nhớ cả bảy: <code>+ - ~ = * x !</code>. Mô phỏng 03 bên dưới dùng đúng các ký hiệu này.</p>
<p>Cờ cần nhớ (đã in bằng <code>--help</code> thật ở trên): <code>--result-format</code> (<code>FullResourcePayloads</code> mặc định, hoặc <code>ResourceIdOnly</code>), <code>--no-pretty-print</code> (ra JSON để máy đọc — dùng trong pipeline), <code>--validation-level</code>, và ở lệnh <code>create</code> có <code>--confirm-with-what-if</code> (<code>-c</code>).</p>
<p>Về <strong>quyền</strong>: ở mức kiểm mặc định (<code>Provider</code>), tài liệu nói what-if cần quyền y như triển khai thật — ghi vào tài nguyên và mọi thao tác trên <code>Microsoft.Resources/deployments</code> — nên Reader <em>không đủ</em>. Cờ <code>--validation-level ProviderNoRbac</code> (Azure CLI 2.76+) vẫn kiểm đầy đủ nhưng "chỉ kiểm quyền đọc" trên từng tài nguyên; trang what-if ghi mức quyền cần là "Read access, such as the Reader role" và khuyên dùng cho kiểm tra PR/CI khi không muốn cấp quyền ghi cho pipeline. Hai lưu ý: (1) tài liệu cảnh báo kết quả qua <code>ProviderNoRbac</code> không chứng minh danh tính triển khai thật đủ quyền; (2) tôi chưa thử với một tài khoản Reader thật — nếu lệnh của bạn vẫn báo thiếu quyền trên <code>Microsoft.Resources/deployments</code>, thì cần Contributor (hoặc custom role có thao tác đó), hoặc đọc what-if do pipeline/đồng đội đính kèm trên PR.</p>
<div class="callout danger"><p><strong>What-if không phải lời hứa.</strong> Tài liệu liệt kê: kết quả có thể "false positive (noise)"; không giải được hàm <code>reference()</code> (thuộc tính dùng nó luôn bị báo là sẽ đổi); không đánh giá <code>utcNow()</code>, <code>newGuid()</code>, giá trị tham số bí mật, <code>listKeys()</code>; và câu quan trọng nhất: "A successful what-if request, or an empty change list, isn't by itself proof that deployment is safe." (what-if thành công hoặc danh sách rỗng chưa chứng minh triển khai an toàn). Dùng what-if để <em>review</em>, không để <em>bảo đảm</em>.</p></div>

<h3>Incremental và Complete: hai chế độ, một trong hai nguy hiểm</h3>
<p>Mặc định mọi lệnh <code>create</code> chạy <strong>Incremental</strong> (tăng dần): tài nguyên có trong mẫu thì được thêm/cập nhật; tài nguyên <em>không</em> có trong mẫu thì để nguyên. Cẩn thận chữ "tăng dần ở mức tài nguyên, không phải mức thuộc tính" (tài liệu): khai báo lại một tài nguyên là khai báo lại <em>toàn bộ</em> tài nguyên đó. Ví dụ tài liệu nêu: triển khai lại VNet mà quên mảng <code>subnets</code> thì ARM "tries to remove the existing subnets" (cố xoá các subnet đang có).</p>
<p>Chế độ <strong>Complete</strong> (<code>--mode Complete</code>): "Resource Manager deletes resources that exist in the resource group but aren't specified in the template" — xoá mọi thứ trong resource group mà mẫu không nhắc. Dưới đây là <strong>mô phỏng</strong> (không phải <code>az</code> thật; quy tắc theo trang deploy-what-if và deployment-modes) trên một resource group có thêm một VM lạ không nằm trong mẫu:</p>
<div class="out">MÔ PHỎNG (không phải az what-if thật) — quy tắc theo learn.microsoft.com/azure/azure-resource-manager/bicep/deploy-what-if
--- mode Incremental ---
~  Modify                    Microsoft.Storage/storageAccounts/stlabflowdevk7p2m4x9q1c3
      minimumTlsVersion: TLS1_0 =&gt; TLS1_2
=  NoChange                  Microsoft.Web/serverfarms/labflow-dev-plan
+  Create                    Microsoft.Web/sites/labflow-dev-k7p2m4x9q1c3d
*  Ignore                    Microsoft.Compute/virtualMachines/vm-thu-nghiem
--- mode Complete ---
~  Modify                    Microsoft.Storage/storageAccounts/stlabflowdevk7p2m4x9q1c3
      minimumTlsVersion: TLS1_0 =&gt; TLS1_2
=  NoChange                  Microsoft.Web/serverfarms/labflow-dev-plan
+  Create                    Microsoft.Web/sites/labflow-dev-k7p2m4x9q1c3d
-  Delete                    Microsoft.Compute/virtualMachines/vm-thu-nghiem</div>
<p>Cùng mẫu, cùng resource group: Incremental để VM yên (dòng <code>* Ignore</code>); Complete đánh dấu <code>- Delete</code>. Những điều tài liệu nói thêm: Complete "is not recommended" và khuyên dùng <strong>deployment stacks</strong> thay thế; chỉ template gốc (root-level) hỗ trợ Complete, triển khai cấp subscription thì không; portal không hỗ trợ; resource group bị <em>khoá</em> thì không bị xoá (nhắc lại lock ở bài 1.3).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>--mode Complete</code> trên resource group dùng chung.</strong> Tình huống <em>giả định</em> (không phải sự cố có thật): intern được giao "dọn cho gọn" resource group của đội, copy lệnh có <code>--mode Complete</code> từ một tài liệu, và mẫu của intern chỉ có web app — thế là VM thử nghiệm của đồng đội nằm chung resource group biến mất. Tránh: (1) luôn chạy what-if và đọc mọi dòng <code>- Delete</code> trước; (2) mỗi dự án/môi trường một resource group riêng, đúng tinh thần "resource group là thùng đồ của một dự án" ở bài 1.2; (3) đặt <code>CanNotDelete</code> lock trên môi trường quan trọng; (4) muốn "mẫu là toàn bộ sự thật" thì dùng deployment stacks.</p></div>
<div class="callout danger"><p><strong>Sự cố thật + cách phòng.</strong> Tôi chưa tìm được báo cáo công khai nào riêng cho <code>--mode Complete</code> hay <code>terraform destroy</code> mà mở ra kiểm chứng được, nên dùng hai sự cố hạ tầng có hậu kiểm chính thức, cùng họ "một đầu vào sai hoặc để trống ⇒ xoá quá phạm vi":</p>
<ul>
<li><strong>Google Cloud / UniSuper, tháng 5/2024.</strong> Theo <a href="https://cloud.google.com/blog/products/infrastructure/details-of-google-cloud-gcve-incident" target="_blank" rel="noopener">bản hậu kiểm của Google Cloud</a>, nguyên nhân là "an inadvertent misconfiguration of the GCVE service by Google operators due to leaving a parameter blank": tham số để trống khiến dịch vụ nhận mặc định thời hạn cố định 1 năm, hết hạn thì private cloud bị xoá. Google ngừng dùng công cụ nội bộ gây ra chuỗi này, rà thủ công mọi private cloud và sửa hành vi hệ thống đặt lịch xoá. <em>Cách phòng trong Bicep</em> (suy ra từ bài học, không phải lời của Google): tham số nguy hiểm không có mặc định ngầm, ràng buộc bằng <code>@allowed</code>/<code>@minLength</code> như <code>main.bicep</code>, và đọc what-if trước khi bấm.</li>
<li><strong>AWS S3, 28/2/2017.</strong> Theo <a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">bản tóm tắt sau sự cố của AWS</a>, một lệnh gỡ máy chủ nhận đầu vào nhập sai nên gỡ "a larger set of servers" hơn dự định. AWS sửa công cụ để gỡ dung lượng chậm hơn và thêm chốt chặn không cho đưa hệ thống xuống dưới dung lượng tối thiểu. <em>Cách phòng tương ứng ở Azure</em>: bước xem trước (what-if), khoá <code>CanNotDelete</code>, và deployment stack với <code>--deny-settings-mode</code>.</li>
</ul>
<p>Hai sự cố này không phải Azure hay Bicep; chúng minh hoạ cơ chế, không chứng minh rằng Complete từng gây sự cố tương tự.</p></div>
<p>Deployment stack là gì? Một tài nguyên Azure nhớ <em>tập tài nguyên</em> mà một lần triển khai quản lý, kèm hai núm: <code>--action-on-unmanage</code> (tài nguyên không còn trong mẫu thì làm gì: <code>detachAll</code>, <code>deleteResources</code>, <code>deleteAll</code>) và <code>--deny-settings-mode</code> (cấm người khác sửa/xoá tài nguyên do stack quản lý: <code>none</code>, <code>denyDelete</code>, <code>denyWriteAndDelete</code>). Đã in bằng <code>--help</code> thật:</p>
<div class="out">$ az stack group create --help
    --action-on-unmanage --aou      [Required] : Defines what happens to resources that are no
                                                 longer managed after the stack is updated or
                                                 deleted.  Allowed values: deleteAll,
                                                 deleteResources, detachAll.
    --deny-settings-mode --dm       [Required] : Define which operations are denied on resources
                                                 managed by the stack.  Allowed values: denyDelete,
                                                 denyWriteAndDelete, none.</div>
<p>Chi tiết stack (phạm vi, quyền, giới hạn) đọc trang chính thức; bài này chỉ cần bạn biết nó tồn tại và là câu trả lời của Microsoft cho "xoá tài nguyên khi bỏ khỏi mẫu một cách có kiểm soát". Ngoài ra lệnh <code>create</code> có <code>--rollback-on-error</code>: khi lỗi thì quay lại lần triển khai thành công gần nhất (tên đúng như <code>--help</code> in ở trên).</p>

<h3>Đối chiếu CloudFormation (và Terraform)</h3>
<p>Trang aws-professional của Microsoft xếp <strong>AWS CloudFormation</strong> (và CDK) tương ứng với <strong>Azure Resource Manager, Bicep, deployment stacks</strong> — mức "hạ tầng bằng mã". Bảng đối chiếu theo khái niệm bạn đã dùng:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>CloudFormation (AWS)</th><th>Bicep / ARM (Azure)</th></tr></thead>
<tbody>
<tr><td>Tệp mô tả</td><td>Template YAML/JSON</td><td>Tệp <code>.bicep</code> → biên dịch ra ARM JSON</td></tr>
<tr><td>Đơn vị được quản lý</td><td><strong>Stack</strong>: nhớ tập tài nguyên của nó</td><td>Mặc định <strong>không có</strong>: triển khai chỉ là một lần chạy trong resource group (lịch sử tối đa 800 lần/nhóm, tự xoá bớt khi gần chạm trần). <strong>Deployment stack</strong> mới giống "stack"</td></tr>
<tr><td>Xem trước</td><td>Change set</td><td><code>what-if</code></td></tr>
<tr><td>Đầu vào</td><td>Parameters</td><td><code>param</code> + <code>.bicepparam</code></td></tr>
<tr><td>Đầu ra</td><td>Outputs</td><td><code>output</code></td></tr>
<tr><td>Tham chiếu tài nguyên</td><td><code>Ref</code>, <code>Fn::GetAtt</code></td><td><code>symbolicName.id</code>, <code>.properties.…</code></td></tr>
<tr><td>Chia nhỏ/dùng lại</td><td>Nested stack</td><td><code>module</code> (cục bộ, registry, template spec)</td></tr>
<tr><td>Nhiều môi trường</td><td>Cùng template, tham số khác</td><td>Cùng <code>.bicep</code>, <code>.bicepparam</code> khác</td></tr>
<tr><td>Trạng thái</td><td>Lưu trong dịch vụ CloudFormation (bạn không thấy tệp)</td><td>Không có tệp state: Azure là nguồn sự thật</td></tr>
<tr><td>Lỗi giữa chừng</td><td>Tạo stack lỗi thì mặc định quay lui (<code>ROLLBACK</code>); tắt bằng <code>--disable-rollback</code> hoặc <code>--on-failure DO_NOTHING</code> (<a href="https://docs.aws.amazon.com/cli/latest/reference/cloudformation/create-stack.html" target="_blank" rel="noopener">tài liệu AWS</a>)</td><td>Không tự quay lui trừ khi bạn bật <code>--rollback-on-error</code> (cờ in từ <code>--help</code> thật)</td></tr>
</tbody>
</table>
<p>Hàng "lỗi giữa chừng": phía AWS lấy từ tài liệu <a href="https://docs.aws.amazon.com/cli/latest/reference/cloudformation/create-stack.html" target="_blank" rel="noopener">create-stack</a> (mặc định <code>ROLLBACK</code>; đọc thêm <a href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stack-failure-options.html" target="_blank" rel="noopener">stack failure options</a>); phía Azure chỉ dựa vào cờ <code>--rollback-on-error</code> trong <code>--help</code> thật, nên đừng suy thêm hành vi chi tiết khi chưa thử.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bicep</span><span class="lz-v">Chỉ Azure. Hỗ trợ tính năng mới của Azure ngay ngày đầu. Không state. Xem trước bằng what-if.</span></div>
<div class="lz-layer"><span class="lz-k">Terraform (azurerm)</span><span class="lz-v">Đa cloud, một ngôn ngữ cho AWS + Azure + Cloudflare. Có state (bạn đã học). Xem trước bằng <code>plan</code>. Bài <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Cùng nền</span><span class="lz-v">Cả hai cùng gọi ARM/Azure API; resource group, RBAC, tag, lock không đổi.</span></div>
</div>
<p>Trang so sánh Terraform–Bicep của Microsoft nói đúng các điểm trên: Terraform lưu state còn "Bicep doesn't store state. Instead, Bicep relies on incremental deployment"; Bicep "is Azure-specific"; <code>terraform plan</code> "is similar to the Bicep what-if operation". Chọn cái nào là chuyện của dự án: khách hàng chỉ Azure và muốn gần Microsoft nhất thường chọn Bicep; đa cloud hay đã có Terraform trong đội thì Terraform. Intern tuần đầu <em>đọc</em> được cả hai là đủ.</p>

<h3>Góc kẻ xấu và đồng đội lỡ tay: IaC cũng là bề mặt tấn công</h3>
<ul>
<li><strong>Bí mật trong mã hạ tầng.</strong> Mật khẩu CSDL gõ vào <code>.bicepparam</code> hay <code>var</code> rồi commit là lộ vĩnh viễn trong lịch sử Git — cùng họ lỗi "bí mật gõ thẳng vào YAML" ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">bài 9.2</a>. Dùng Key Vault + managed identity (bài 6.4, 2.3); lint bắt <code>secure-secrets-in-params</code> ở mức cảnh báo mặc định.</li>
<li><strong>Module công khai trôi phiên bản.</strong> Module <code>br/public:…</code> không ghim tag thì hôm nay khác hôm qua; ghim tag, review thay đổi khi nâng — cùng nguyên lý chuỗi cung ứng như action/script ngoài ở các bài pipeline.</li>
<li><strong>Quyền của người chạy.</strong> Người chạy <code>create</code> cần quyền ghi; pipeline chạy Bicep cần identity có quyền đúng phạm vi (chỉ resource group của dự án, không phải cả subscription) — nối với <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">service connection ở bài 9.4</a> và bài 10.3.</li>
</ul>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>…tôi sửa tay trên portal rồi chạy lại Bicep?</strong> Triển khai Incremental khai báo lại <em>cả tài nguyên</em> theo mẫu: thuộc tính mẫu khai báo bị đặt lại, còn thuộc tính mẫu bỏ qua có thể bị mất (như ví dụ subnets ở trên). what-if cho bạn thấy trước (Bước 4 ở trên).</li>
<li><strong>…tôi xoá một khối <code>resource</code> khỏi tệp rồi triển khai Incremental?</strong> Tài nguyên <em>vẫn còn</em> trên Azure (mẫu không nhắc ≠ lệnh xoá). Muốn tự xoá: Complete (nguy hiểm) hoặc deployment stack với <code>deleteResources</code>.</li>
<li><strong>…đổi <code>name</code> của một tài nguyên trong mẫu?</strong> ARM xem là tài nguyên mới: tạo cái mới, cái cũ còn nguyên. Đổi tên luôn là một quyết định, đọc what-if.</li>
<li><strong>…lệnh báo lỗi giữa chừng?</strong> Một phần tài nguyên có thể đã được tạo. Xem lịch sử triển khai của resource group (portal: Deployments), sửa tệp, chạy lại — vì khai báo mang tính idempotent (chạy lại cho cùng kết quả) nên chạy lại thường là cách chữa. Muốn biết tài nguyên nào hỏng thì dùng <code>az deployment group show</code> và <code>az deployment operation group list</code> (mục "Khi deploy lỗi").</li>
</ul>

<h3>Với cuongthai.com: Bicep không áp dụng, vậy IaC đáng khi nào?</h3>
<ul>
<li><strong>Bicep không áp dụng:</strong> nó chỉ nói chuyện với Azure, còn cuongthai.com chạy trên một VPS ngoài Azure (container khai báo bằng Docker Compose, deploy bằng script). Compose đã là "khai báo" cho tầng container.</li>
<li><strong>IaC đáng làm khi:</strong> (1) phải dựng lại cả môi trường từ số 0; (2) có từ hai môi trường cần giống nhau trừ vài tham số; (3) nhiều người cùng đụng hạ tầng và cần review thay đổi trước khi chạy — đúng chỗ what-if/plan phát huy.</li>
<li><strong>Chưa gặp các điều đó:</strong> một VPS + script vẫn đủ; việc đáng làm trước là ghi hạ tầng thành tài liệu để lúc cần mới viết IaC.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mọi thứ trong repo</strong>: <code>main.bicep</code>, <code>modules/</code>, <code>dev.bicepparam</code>/<code>prod.bicepparam</code> cạnh mã ứng dụng; thay đổi hạ tầng đi qua pull request, người review đọc <strong>kết quả what-if</strong> đính kèm (bài 10.3 dạy chạy tự động).</li>
<li><strong>Mỗi tài nguyên có tag</strong> chủ sở hữu/môi trường/chi phí — đặt một biến <code>tags</code> dùng chung như <code>main.bicep</code>, không dán tay từng chỗ.</li>
<li><strong>Quyền gán theo nhóm ở resource group</strong> của dự án; pipeline dùng workload identity federation, không bí mật sống lâu.</li>
<li><strong>Module dùng chung</strong> publish lên registry riêng (ACR) có ghim tag; <strong>Azure Policy</strong> chặn cấu hình sai (vd cấm storage cho truy cập blob công khai) — khai báo của bạn bị từ chối nếu vi phạm.</li>
<li><strong>Lint trong pipeline</strong>: <code>bicepconfig.json</code> nâng rule quan trọng từ cảnh báo lên lỗi để chặn merge. Lint thoát mã 1 khi có lỗi (error), cảnh báo không chặn.</li>
<li><strong>Intern tuần đầu</strong> thường được cấp Reader hoặc Contributor ở <em>một</em> resource group của khách hàng: việc điển hình là đọc <code>main.bicep</code>, hiểu tài nguyên nào dựng từ module nào, đọc kết quả what-if mà pipeline hoặc đồng đội đính kèm trên pull request (chỉ có Reader thì đây là cách chính; tự chạy what-if cần quyền như mục "what-if" ở trên, có thể thử <code>ProviderNoRbac</code>), rồi sửa một tag hay một tham số qua pull request. Tuyệt đối không bấm <code>--mode Complete</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher) — "Bicep là gì, khác ARM template JSON thế nào?"</strong> Mẫu: Bicep là ngôn ngữ khai báo hạ tầng Azure, được biên dịch ra ARM template JSON; cùng khả năng nhưng đọc/viết gọn hơn, có module, tham chiếu bằng tên tượng trưng. <em>Đào sâu:</em> "Vì sao không viết JSON luôn?" — dễ sai chuỗi biểu thức, khó review. <em>Lỗi hay gặp:</em> nói "Bicep là dịch vụ Azure mới thay ARM" — sai: ARM vẫn là bên thi công.</p>
<p><strong>2 (intern/fresher) — "what-if để làm gì, khác <code>terraform plan</code> ra sao?"</strong> Mẫu: xem trước tài nguyên nào sẽ Create/Modify/Delete mà chưa đụng gì; tương đương <code>plan</code> (Microsoft cũng nói vậy), khác ở chỗ Bicep không có state nên so với trạng thái thật trên Azure. <em>Đào sâu:</em> "what-if sạch thì deploy chắc an toàn?" — không, tài liệu nói rõ có nhiễu và có thứ không đánh giá được. <em>Lỗi:</em> coi what-if là bảo đảm.</p>
<p><strong>3 (1–2 năm) — "Incremental và Complete khác gì? Khi nào dùng Complete?"</strong> Mẫu: Incremental giữ tài nguyên không có trong mẫu; Complete xoá chúng; Microsoft không khuyến khích Complete, đề xuất deployment stacks. <em>Đào sâu:</em> "Làm sao dọn tài nguyên mồ côi an toàn?" — stack với <code>--action-on-unmanage</code>, lock, resource group riêng. <em>Lỗi:</em> chạy Complete để "cho sạch" trên nhóm dùng chung.</p>
<p><strong>4 (3+ năm) — "Khách chỉ dùng Azure: Bicep hay Terraform? Còn state?"</strong> Mẫu: Bicep nếu chỉ Azure (hỗ trợ tính năng mới ngay, không phải quản state); Terraform nếu đa cloud/đã có chuẩn; nếu Terraform thì state phải ở backend từ xa có khoá (bài 10.2). <em>Đào sâu:</em> "Triển khai hạ tầng từ pipeline thế nào cho an toàn?" — what-if trên PR, deploy sau duyệt, identity phạm vi hẹp (bài 10.3). <em>Lỗi:</em> trả lời theo sở thích mà không nêu ràng buộc dự án.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Tạo thư mục <code>labflow-bicep</code> với ba tệp <code>main.bicep</code>, <code>modules/storage.bicep</code>, <code>main.bicepparam</code> (chép từ bài, đổi <code>owner</code>). Chạy <code>az bicep lint --file main.bicep</code> và <code>az bicep build --file main.bicep</code>.</li>
<li>Tạo resource group <code>rg-labflow-10-1</code>, chạy <code>az deployment group validate</code> rồi <code>az deployment group what-if</code>; đếm số dòng <code>+ Create</code>.</li>
<li>Triển khai với <code>--confirm-with-what-if</code>; sau đó sửa <code>retentionInDays</code> trong tệp từ 30 lên 60, chạy what-if lần nữa và tìm dòng <code>~ Modify</code> của workspace.</li>
<li>Chạy <code>az webapp update … --https-only false</code>, chạy what-if để thấy độ lệch, rồi triển khai lại cho về đúng.</li>
<li>Dọn: <code>az group delete --name rg-labflow-10-1 --yes --no-wait</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có (a) <code>main.json</code> sinh từ <code>build</code>, (b) ảnh chụp/văn bản what-if lần đầu với bốn dòng Create, (c) what-if sau khi đổi retention hiện <code>~ Modify</code> trên workspace, và (d) resource group đã biến mất khỏi portal.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bicep (ngôn ngữ hạ tầng của Azure)</span><span class="v">Ngôn ngữ khai báo, biên dịch ra ARM template JSON.</span></div>
<div class="kv"><span class="k">ARM template (mẫu của Azure Resource Manager)</span><span class="v">Tệp JSON mô tả tài nguyên cần có, gửi cho ARM thực hiện.</span></div>
<div class="kv"><span class="k">symbolic name (tên tượng trưng)</span><span class="v">Tên trong tệp Bicep để tham chiếu tài nguyên; khác với tên thật trên Azure.</span></div>
<div class="kv"><span class="k">API version (phiên bản API)</span><span class="v">Phiên bản giao diện của loại tài nguyên, ghim trong khai báo.</span></div>
<div class="kv"><span class="k">module (mô-đun)</span><span class="v">Tệp Bicep được gọi từ tệp khác; có params và outputs.</span></div>
<div class="kv"><span class="k">what-if (xem trước thay đổi)</span><span class="v">Báo trước tài nguyên nào sẽ Create/Modify/Delete mà chưa thay đổi gì.</span></div>
<div class="kv"><span class="k">Incremental / Complete (tăng dần / hoàn toàn)</span><span class="v">Hai chế độ triển khai; Complete xoá tài nguyên không có trong mẫu.</span></div>
<div class="kv"><span class="k">deployment stack (ngăn xếp triển khai)</span><span class="v">Tài nguyên nhớ tập tài nguyên do một lần triển khai quản lý, có khoá chặn sửa/xoá.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bicep là bản vẽ khai báo; Bicep CLI biên dịch ra ARM JSON và ARM mới là bên thi công.</li>
<li>Một tệp có <code>param</code>, <code>var</code>, <code>resource</code>, <code>module</code>, <code>output</code>; tham chiếu <code>tên.thuộc-tính</code> tạo phụ thuộc ngầm, không phụ thuộc thì chạy song song.</li>
<li>Một <code>main.bicep</code> + mỗi môi trường một <code>.bicepparam</code>; không viết bí mật vào tệp tham số hay output.</li>
<li>what-if là bản xem trước để review, không phải bảo đảm an toàn; cần quyền như triển khai thật.</li>
<li>Incremental giữ cái không có trong mẫu, Complete xoá nó — tránh Complete; muốn kiểm soát dọn dẹp dùng deployment stack.</li>
<li>Khác CloudFormation/Terraform: không có tệp state, Azure là nguồn sự thật; chỉ Azure; sang bài 10.2 là Terraform azurerm.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bicep overview (Microsoft Learn)</span><span class="lc-sub">Bicep là gì, lợi ích, quan hệ với ARM template; bắt đầu từ đây rồi xuống các trang file, parameters, modules.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">Bảng đối chiếu chính thức AWS ↔ Azure, gồm hàng CloudFormation ↔ ARM/Bicep/deployment stacks.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/developer/terraform/comparing-terraform-and-bicep" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Comparing Terraform and Bicep</span><span class="lc-sub">State, đa cloud, plan vs what-if — đọc trước khi chọn công cụ cho một dự án.</span></span>
</a>
<a class="link-card" href="https://cloud.google.com/blog/products/infrastructure/details-of-google-cloud-gcve-incident" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Details of Google Cloud GCVE incident</span><span class="lc-sub">Hậu kiểm chính thức: một tham số để trống dẫn tới xoá private cloud — bài học về đầu vào và chốt chặn.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Terraform with the azurerm provider and remote state in Blob Storage|||10.2 — Terraform với provider azurerm và state từ xa trên Blob Storage",
      slug: "azd-10-2-terraform-azurerm",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng nơi cất state trên Azure Blob Storage, cấu hình backend azurerm xác thực bằng Entra ID (az login, OIDC), xem khoá state chặn hai lần apply cùng lúc và đối chiếu với backend S3 đã học.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Infrastructure as Code on Azure</span>
<h2>Terraform on Azure: one provider to build, one locked Blob to remember, and no secret in the code</h2>
<p class="lead">Lesson 10.1 gave you Bicep, Azure's own tool, which keeps no state file. This lesson is the other half that client projects often use: <strong>Terraform</strong> with the <code>azurerm</code> provider. By the end you can create the place that stores state in Azure Blob Storage, configure the <code>azurerm</code> backend to authenticate with Microsoft Entra ID (no account key), run it from your machine with <code>az login</code> and from a pipeline with OIDC, watch the state lock stop two people applying at once, and answer the interview question "where does the state live, who can read it, who can write it".</p>

<h3>Analogy: the contractor's logbook in the security office</h3>
<p>A contractor (<strong>Terraform</strong>) builds a house from a blueprint (your <code>.tf</code> code). Before each shift they must open a <em>logbook</em> that records "what has been built, and the ID of each item". That logbook is the <strong>state</strong>. If it sits in the contractor's pocket at home, the colleague on the next shift knows nothing and builds everything again. So the logbook belongs in the <strong>security office</strong> (Blob Storage): anyone authorised can borrow it, but the guard lets <strong>only one person</strong> hold it at a time and writes that person's name on the board (that is the <strong>lock</strong>). And the guard hands it only to someone with the <strong>right staff badge</strong> (Entra ID + RBAC), never a master key for the whole building.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State: S3 backend, locking and drift</a>: state is a JSON file linking addresses in code to real resources, holding every attribute (passwords included), never edited by hand but through <code>terraform state …</code>; you keep it in a versioned S3 bucket so a team can share it, and lock it so two <code>apply</code> runs cannot write over each other. This lesson does <strong>not</strong> reteach plan/apply/state; it teaches only where Azure differs: the store is <em>storage account + container + blob</em>, the identity is Entra ID, and there are two separate authentication stories.</p></div>

<h3>The picture: four moving parts, and their AWS equivalents</h3>
<p>One <code>terraform init</code> on Azure joins four things. Follow them in the order they are used:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">init: the backend signs in</span><span class="lz-d">Terraform uses your identity to open the container that holds state. This is authentication story no. 1 (backend).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Take the lock, read state</span><span class="lz-d">Before writing, the state blob is locked. A second person waits or is refused.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">azurerm provider calls ARM</span><span class="lz-d">Compares code with state with reality, then creates/changes/deletes. This is authentication story no. 2 (provider), calling Azure Resource Manager (ARM, lesson 1.3).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Write state, release the lock</span><span class="lz-d">The new state is written to the blob (the old version survives if versioning is on) and the lock is released.</span></div>
</div>
<table>
<thead><tr><th>Job</th><th>AWS (already learned)</th><th>Azure (this lesson)</th></tr></thead>
<tbody>
<tr><td>Where state lives</td><td>S3 bucket + key</td><td>storage account → container → blob (arguments <code>storage_account_name</code>, <code>container_name</code>, <code>key</code>)</td></tr>
<tr><td>State lock</td><td>a <code>.tflock</code> file next to the state (<code>use_lockfile</code>, Terraform 1.10+) or the older DynamoDB table</td><td>built into the blob itself, no second service (see the "Locking" section)</td></tr>
<tr><td>Who may read/write state</td><td>IAM policy on the bucket</td><td>Azure RBAC: the <strong>Storage Blob Data Contributor</strong> role on the container or storage account</td></tr>
<tr><td>Sign in from your machine</td><td>AWS CLI profile/SSO</td><td><code>az login</code>, then <code>use_azuread_auth = true</code>; the backend page lists "User Account with Azure CLI only" as the way for the "local development cycle" (the parameter name for this varies by version, see the backend page; this lesson does not fix a name)</td></tr>
<tr><td>Sign in from CI without secrets</td><td>OIDC role from GitHub Actions (cloud-aws 1.6)</td><td>workload identity federation + <code>use_oidc</code> (lesson 9.4)</td></tr>
<tr><td>Recover bad state</td><td>bucket versioning</td><td>blob versioning + storage account soft delete</td></tr>
</tbody>
</table>
<p>Row three is where AWS learners stumble: Azure has <em>two permission layers</em>. The <strong>Contributor</strong> role on a subscription lets you create/delete a storage account (management layer) but does <strong>not</strong> let you read/write blob contents with Entra ID. For that you need a "data" role such as Storage Blob Data Contributor. Lesson 2.2 taught how roles are assigned and inherited; here we assign exactly one role in exactly one place.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 3 — identity</span><span class="lz-v">You (az login) · the pipeline's service principal/managed identity · no account key any more</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — permission</span><span class="lz-v">Contributor on the project resource group (build resources) + Storage Blob Data Contributor on the tfstate container (read/write state)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 — storage</span><span class="lz-v">Its own storage account in its own resource group (rg-tfstate), public access off, versioning + soft delete on</span></div>
</div>

<h3>Create the state store (once, by hand, under control)</h3>
<p>There is a chicken-and-egg problem: Terraform needs a storage account to keep its state, yet a storage account is exactly what we want Terraform to build. The familiar answer (you met it with the S3 bucket): create it <strong>once</strong> with the Azure CLI, in its <em>own</em> resource group (<code>rg-tfstate</code>), apart from application resources so that even a <code>terraform destroy</code> cannot take the state with it. Below is the command sequence for <strong>you to type</strong> on your own Azure account (the account, budget and organisation from lesson 0.1 already exist):</p>
<pre><code class="language-bash">az group create --name rg-tfstate --location southeastasia --tags owner=cuong environment=lab project=labflow
SA=sttfstate$RANDOM
echo "$SA"
az storage account create --resource-group rg-tfstate --name "$SA" --location southeastasia --sku Standard_LRS --min-tls-version TLS1_2 --allow-blob-public-access false --allow-shared-key-access false
az storage account blob-service-properties update --resource-group rg-tfstate --account-name "$SA" --enable-versioning true --enable-delete-retention true --delete-retention-days 14 --enable-container-delete-retention true --container-delete-retention-days 14
ME=$(az ad signed-in-user show --query id --output tsv)
SCOPE=$(az storage account show --resource-group rg-tfstate --name "$SA" --query id --output tsv)
az role assignment create --assignee-object-id "$ME" --assignee-principal-type User --role "Storage Blob Data Contributor" --scope "$SCOPE"
az storage container create --account-name "$SA" --name tfstate --auth-mode login</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first command prints the resource group JSON with <code>provisioningState</code> equal to <code>Succeeded</code>; <code>echo</code> prints the storage account name you just generated (write it down, it goes into <code>backend.hcl</code>); creating the storage account takes tens of seconds and prints JSON in which public access and shared-key access are off; the role assignment prints an object whose <code>roleDefinitionName</code> is Storage Blob Data Contributor; the container command prints <code>"created": true</code>. A new role can take a few minutes to take effect: if the container command complains about permissions, wait and rerun it. <strong>Done when:</strong> <code>az storage container show --account-name &lt;name&gt; --name tfstate --auth-mode login</code> returns the container details with no permission error.</p></div>
<p>The authoring machine has Azure CLI 2.93.0 but is not signed in, so only <code>--help</code> could run. The output below is real (lines filtered) and proves the parameter names you just typed exist in this CLI version; yours may differ, so run <code>az storage account create --help</code> to compare:</p>
<div class="out">$ az version  (chỉ dòng azure-cli)
azure-cli 2.93.0

$ az storage account create --help  (lọc các dòng tham số cần dùng)
    --allow-blob-public-access                               : Allow or disallow public access to
    --allow-shared-key-access -k                             : Indicate whether the storage account
    --min-tls-version                                        : The minimum TLS version to be

$ az storage account blob-service-properties update --help  (lọc các dòng tham số cần dùng)
    --enable-versioning                                       : Versioning is enabled if set to
    --container-days --container-delete-retention-days        : Indicate the number of days that the
    --container-retention --enable-container-delete-retention : Enable container delete retention
    --delete-retention-days                                   : Indicate the number of days that the
    --enable-delete-retention                                 : Indicate whether delete retention
        az storage account blob-service-properties update --enable-delete-retention true --delete-
        az storage account blob-service-properties update --enable-versioning -n mystorageaccount -g

$ az storage container create --help  (lọc các dòng tham số cần dùng)
    --auth-mode                                      : The mode in which to run the command. "login"

$ az role assignment create --help  (lọc các dòng tham số cần dùng)
    --role             [Required] : Role name or id.
    --scope            [Required] : Scope at which the role assignment or definition applies to,
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
        az role assignment create --assignee sp_name --role Reader --scope /subscriptions/00000000-
        az role assignment create --role Owner --scope /subscriptions/00000000-0000-0000-0000-
        az role assignment create --assignee-object-id 00000000-0000-0000-0000-000000000000
        --assignee-principal-type ServicePrincipal --role Reader --scope</div>
<p>Why each parameter? <code>--allow-blob-public-access false</code>: nobody reads blobs anonymously (state holds secrets). <code>--allow-shared-key-access false</code>: turns off the <em>account key</em>, which grants full control and leaves no trace of who used it. From now on only Entra ID opens the door. <code>--min-tls-version TLS1_2</code>: refuse old connections. There are <strong>three</strong> separate protections, each with its own flag: <code>--enable-versioning</code> keeps <em>older versions</em> of a blob (if one apply writes bad state, you get the previous one back); <code>--enable-delete-retention</code> is soft delete for <em>blobs</em> (a deleted blob stays recoverable for 14 days); <code>--enable-container-delete-retention</code> is soft delete for <em>containers</em>, a <strong>separate</strong> flag (a deleted container stays recoverable for 14 days). Without the third flag, deleting the tfstate container by mistake loses the whole container even though blob soft delete is on; the <code>--help</code> output above lists all three flags. These cost extra storage, but state is a few tens of KB, so the cost is not worth worrying about; check the official pricing page rather than trusting any number from me. The <code>owner/environment/project</code> tags are a company habit (lesson 1.4).</p>
<div class="callout ok"><p><strong>Why is the role assigned on the storage account (the <code>SCOPE</code> variable) when the lesson recommends the container?</strong> At bootstrap time the <code>tfstate</code> container <em>does not exist yet</em>: you must assign the role first and then use <code>--auth-mode login</code> to create it, so the narrowest scope available right now is the whole storage account (which is dedicated to state and holds nothing else). Once the container exists, the identity that runs every day, above all the pipeline's service connection, should get Storage Blob Data Contributor at <strong>container scope</strong> (<code>--scope "$SCOPE/blobServices/default/containers/tfstate"</code>) so it can read/write only where state lives; your own account-level role is the infrastructure builder's role, so remove it when the job is done.</p></div>

<h3>Two separate authentication stories: backend and provider</h3>
<p>This is what confuses newcomers most. The <strong>backend</strong> (where state is kept) and the <strong>provider</strong> (what builds resources) are two different "clients" of Azure, each with its own sign-in configuration; they may use the same identity or two different ones.</p>
<table>
<thead><tr><th></th><th><code>azurerm</code> backend</th><th><code>azurerm</code> provider</th></tr></thead>
<tbody>
<tr><td>Talks to</td><td>Blob Storage (data layer)</td><td>ARM (management layer)</td></tr>
<tr><td>Role needed</td><td>Storage Blob Data Contributor</td><td>Contributor (or narrower) on the target resource group</td></tr>
<tr><td>Configured in</td><td>the <code>backend "azurerm"</code> block — <em>Terraform variables are not allowed</em></td><td>the <code>provider "azurerm"</code> block — variables are fine</td></tr>
<tr><td>Environment variables</td><td><code>ARM_USE_AZUREAD</code>, <code>ARM_USE_OIDC</code>, <code>ARM_CLIENT_ID</code>, <code>ARM_TENANT_ID</code>…</td><td><code>ARM_USE_OIDC</code>, <code>ARM_CLIENT_ID</code>, <code>ARM_TENANT_ID</code>, <code>ARM_SUBSCRIPTION_ID</code>…</td></tr>
</tbody>
</table>
<p>According to HashiCorp's azurerm backend page (read 10 Dec 2026), backend authentication is ranked: <strong>Microsoft Entra ID is the recommended way</strong> (including OIDC/workload identity federation, managed identity, service principal, and "User Account with Azure CLI only (for local development cycle)"), while <strong>SAS token, access key and access key lookup are all marked "Not recommended for new workloads"</strong>. With Entra ID, <code>use_azuread_auth = true</code> (or <code>ARM_USE_AZUREAD</code>) is required; <code>tenant_id</code> (or <code>ARM_TENANT_ID</code>) is needed with OIDC/service principal, while with <code>az login</code> the backend takes it from the Azure CLI so it can be omitted; the role needed is <strong>Storage Blob Data Contributor</strong> on the container (the page says "Recommended for least privilege") or on the storage account.</p>

<h3>Write the configuration: three small files</h3>
<p>The course project <strong>LabFlow</strong> needs a resource group and a storage account for uploaded images. The first file declares versions, backend and provider. Note that the backend has only <code>use_azuread_auth = true</code>: everything else arrives through a separate file at init time.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }

  backend "azurerm" {
    # the rest is passed at init time with -backend-config (see backend.hcl)
    use_azuread_auth = true
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}</code></pre>
<p>Two details to remember. One: <code>features {}</code> must be present in the <code>azurerm</code> provider block, even if empty. Two: azurerm 4.x needs to know <code>subscription_id</code> (set in the provider or in the <code>ARM_SUBSCRIPTION_ID</code> environment variable); the lesson passes it as a variable so it is not hard-coded. The constraint <code>~&gt; 4.0</code> means "4.x but below 5"; to pin tighter, pin the version you see on the registry page when you do the lab.</p>
<p>The second file holds the LabFlow resources. Note the tags are taken from the resource group, so everything carries the same owner label:</p>
<pre><code class="language-text">resource "azurerm_resource_group" "app" {
  name     = "rg-labflow-dev"
  location = var.location

  tags = {
    owner       = "cuong"
    environment = "dev"
    project     = "labflow"
  }
}

resource "azurerm_storage_account" "uploads" {
  name                     = "stlabflow&#36;{var.suffix}"
  resource_group_name      = azurerm_resource_group.app.name
  location                 = azurerm_resource_group.app.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  min_tls_version          = "TLS1_2"

  allow_nested_items_to_be_public = false

  tags = azurerm_resource_group.app.tags
}

output "uploads_blob_endpoint" {
  value = azurerm_storage_account.uploads.primary_blob_endpoint
}</code></pre>
<p>Both files use three variables, declared in a small <code>variables.tf</code> next to them:</p>
<pre><code class="language-text">variable "subscription_id" {
  type        = string
  description = "ID subscription chạy lab (không phải bí mật, nhưng đừng commit nếu repo công khai)"
}

variable "location" {
  type    = string
  default = "southeastasia"
}

variable "suffix" {
  type        = string
  description = "Hậu tố 4-6 ký tự thường/số để tên storage account không trùng toàn cầu"
}</code></pre>
<p>The third file is <code>backend.hcl</code>, the concrete backend values. It holds no secret (a storage account name and a tenant ID are not secrets), but they are still yours, so replace each <code>&lt;…&gt;</code> before use:</p>
<pre><code class="language-text">resource_group_name  = "rg-tfstate"
storage_account_name = "sttfstate&lt;your-suffix&gt;"
container_name       = "tfstate"
key                  = "labflow/dev/terraform.tfstate"
# tenant_id is needed for OIDC / service principal; with &#96;az login&#96; the CLI supplies it
tenant_id            = "&lt;your-tenant-id&gt;"
# Replace every &lt;placeholder&gt; with your real value BEFORE you commit or run the pipeline</code></pre>
<p>Why a separate file? Because the <strong>backend block cannot read variables</strong> (<code>var.xxx</code> is rejected). The standard answer is "partial configuration": leave values out of the code and pass them with <code>-backend-config=backend.hcl</code> at init. One <code>.hcl</code> file and one <code>key</code> per environment (<code>labflow/dev/…</code>, <code>labflow/prod/…</code>): get one character of the key wrong and you overwrite another environment's state.</p>
<p>Syntax check with the real Terraform on the authoring machine (<code>fmt</code> needs no network and downloads no provider; it proves only <em>formatting/syntax</em>, not that azurerm accepts each argument — <code>terraform validate</code> after <code>init</code> on your machine does that):</p>
<div class="out">$ terraform version
Terraform v1.5.7
$ terraform fmt -check backend-sai.tf  → thoát 0 (đúng định dạng)
$ terraform fmt -check main.tf  → thoát 0 (đúng định dạng)
$ terraform fmt -check variables.tf  → thoát 0 (đúng định dạng)
$ terraform fmt -check versions.tf  → thoát 0 (đúng định dạng)</div>

<h3>Run it step by step</h3>
<p>The <code>labflow-tf</code> folder holds the files above (copy them from the lesson or retype them). Fill in <code>backend.hcl</code> with your storage account name: the file in the lesson holds the placeholders <code>&lt;your-suffix&gt;</code> and <code>&lt;your-tenant-id&gt;</code>, which you must replace with real values <strong>before you run and before you commit</strong> (the storage account name and tenant ID are not secrets, but leaving the placeholders makes <code>init</code> fail at once).</p>
<pre><code class="language-bash">az login
az account set --subscription "&lt;subscription-id&gt;"
cd labflow-tf
terraform init -backend-config=backend.hcl
terraform plan -var "subscription_id=&lt;subscription-id&gt;" -var "suffix=abc123"
terraform apply -var "subscription_id=&lt;subscription-id&gt;" -var "suffix=abc123"
az storage blob list --account-name "&lt;storage-account-name&gt;" --container-name tfstate --auth-mode login --query "[].name" --output tsv
terraform destroy -var "subscription_id=&lt;subscription-id&gt;" -var "suffix=abc123"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and does not download providers from the registry) — on your machine you should see:</strong> (1) <code>init</code> downloads the <code>hashicorp/azurerm</code> provider and ends with "Successfully configured the backend "azurerm"" then "Terraform has been successfully initialized"; (2) <code>plan</code> lists 2 resources to create (the resource group and the storage account), last line "Plan: 2 to add, 0 to change, 0 to destroy"; (3) <code>apply</code> asks for confirmation, type <code>yes</code>, ends with "Apply complete! Resources: 2 added", and prints <code>uploads_blob_endpoint</code>; (4) <code>az storage blob list</code> prints exactly one line, <code>labflow/dev/terraform.tfstate</code> — your state, living in Azure; (5) <code>destroy</code> removes both resources while the state blob remains (with an empty resource list). <strong>Done when:</strong> you see the blob <code>labflow/dev/terraform.tfstate</code>, and after <code>destroy</code> <code>az group show --name rg-labflow-dev</code> reports it cannot be found. If <code>init</code> fails with 403 or "not authorized", it is almost certainly a missing Storage Blob Data Contributor role (or the role has not taken effect yet).</p></div>
<p>If you already have local state and want to move it to Blob, use the commands below. <code>-migrate-state</code> copies the old state to the new backend (and asks to confirm); <code>-reconfigure</code> only repoints the backend and does <em>not</em> copy. Picking the second by mistake is a way to lose track of running resources:</p>
<pre><code class="language-bash">terraform init -migrate-state -backend-config=backend.hcl
terraform init -reconfigure -backend-config=backend.hcl</code></pre>

<h3>Locking: see it with your own eyes</h3>
<p>Blob Storage has a built-in <em>lease</em> mechanism (renting a blob for a limited time, during which only the lease holder can write), and the azurerm backend uses it to lock state; the Microsoft Learn page "Store Terraform state in Azure Storage" says: "Azure Storage blobs are automatically locked before any operation that writes state". Compared with AWS, there is no DynamoDB table or separate lock file to build. Every <code>plan</code>/<code>apply</code> takes the lock itself and releases it when done.</p>
<p>The authoring machine has no Azure, so it cannot show you Blob's own lock. Instead, here is the <strong>real Terraform 1.5.7</strong> talking to a Node server I wrote at <code>127.0.0.1:20450</code> that plays a locking state store; the backend here is <code>http</code>, <strong>not azurerm</strong>. What Terraform sees is the same idea: whoever arrives first holds the lock, and the next one is refused with information about the holder. Two overlapping applies (run A has a <code>sleep 4</code> step so it holds the lock long enough):</p>
<div class="out">$ terraform init   (backend "http" → 127.0.0.1:20450)
Successfully configured the backend "http"! Terraform will automatically
Terraform has been successfully initialized!

# Terminal A: apply -var lan=2 (giữ khoá ~4 giây vì có bước sleep 4)
[kho] LOCK /lock → 200 (cấp khoá)
# Terminal B, cùng lúc: apply -var lan=3 -lock-timeout=0s
[kho] LOCK /lock → 423 (đã có người giữ khoá)
Error: Error acquiring the state lock
Error message: HTTP remote state already locked:
Lock Info:
  ID:        (uuid đã ẩn)
  Path:      
  Operation: OperationTypeApply
  Who:       (máy/người dùng đã ẩn)
  Created:   (thời điểm đã ẩn)
# B thoát với mã 1 (khác 0 = thất bại)
[kho] POST /state → 200 (ghi 787 byte)
[kho] UNLOCK /lock → 200 (trả khoá)
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

# Sau khi A xong, khoá đã trả; thử lại B:
[kho] LOCK /lock → 200 (cấp khoá)
[kho] POST /state → 200 (ghi 787 byte)
[kho] UNLOCK /lock → 200 (trả khoá)
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

$ terraform state list
terraform_data.viec_cham</div>
<p>Reading the result: B is refused at once (<code>-lock-timeout=0s</code>: do not wait), prints <em>Lock Info</em> (who, which operation, since when), and exits with code 1. A finishes and releases the lock; B then succeeds when rerun (this time "1 changed" because the value of <code>lan</code> differs). On real Azure the message looks different (it says the state blob is locked), but you read it the same way; that shape is shown just below. If the holder is dead (a machine crashed mid-run), the last resort is <code>terraform force-unlock &lt;LOCK_ID&gt;</code>, and <strong>only</strong> when you are sure nobody is still running.</p>
<p>So you recognise it in the wild or in an interview, here is the shape usually seen with the azurerm backend. It is <strong>reconstructed from the documentation and general experience, NOT real output from the authoring machine</strong>: the ID, user, timestamp and version are placeholders, and the exact wording varies by Terraform version (some versions add a 409 / Blob <code>LeaseAlreadyPresent</code> code, which I could not verify). What to read is <em>Lock Info</em>: <code>Who</code> tells you whom to ask, <code>Created</code> tells you how long the lock has been held, <code>Operation</code> tells you whether it is an apply or a plan.</p>
<pre><code class="language-text">Error: Error acquiring the state lock

Error message: state blob is already locked
Lock Info:
  ID:        &lt;uuid&gt;
  Path:      tfstate/labflow/dev/terraform.tfstate
  Operation: OperationTypeApply
  Who:       &lt;user@machine&gt;
  Version:   &lt;terraform-version&gt;
  Created:   &lt;timestamp&gt;
  Info:

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again.</code></pre>

<h3>Authenticating from a pipeline: no key in anyone's hands</h3>
<p>On your machine, <code>az login</code> is enough. A pipeline is different: nobody clicks a sign-in button. The old way: create a service principal, generate a <em>client secret</em>, paste it into a pipeline variable; that secret lives long, and anyone who can read the log or the variable can use it. The recommended way: <strong>workload identity federation</strong> (lesson 9.4): Azure DevOps issues a short-lived token for exactly this run, and Entra ID trusts that token according to the trust you configured, so there is no secret to leak. Lesson 10.3 builds the whole pipeline with approval; here we only look at the Terraform part. Two things to do before running: (1) the <code>ubuntu-latest</code> agent is not guaranteed to have the right Terraform, so the first step installs it with <code>TerraformInstaller@1</code> (this task comes from a Marketplace extension your organisation must install first; on a self-hosted agent, pre-install Terraform and drop the step); (2) the <code>backend.hcl</code> in the repo must be filled with real values (storage account name, tenant ID) before you commit, because the pipeline reads exactly that file and does not replace placeholders. This is the <code>azure-pipelines.yml</code> (read back with js-yaml and passed through shellcheck):</p>
<pre><code class="language-yaml">trigger: none

pool:
  vmImage: ubuntu-latest

variables:
  - name: tfDir
    value: terraform/labflow
  - name: suffix
    value: abc123

steps:
  # Agent may not ship Terraform. This task comes from a Marketplace extension that your
  # organisation must install first; or pre-install Terraform on a self-hosted agent.
  - task: TerraformInstaller@1
    displayName: install Terraform
    inputs:
      terraformVersion: 1.5.7

  - task: AzureCLI@2
    displayName: terraform init + plan (OIDC, không bí mật)
    inputs:
      azureSubscription: sc-labflow-iac
      scriptType: bash
      scriptLocation: inlineScript
      addSpnToEnvironment: true
      workingDirectory: $(tfDir)
      inlineScript: |
        # servicePrincipalId, tenantId, idToken: tác vụ tự gắn vào môi trường khi addSpnToEnvironment: true
        export ARM_USE_OIDC=true
        export ARM_USE_AZUREAD=true
        export ARM_CLIENT_ID="$servicePrincipalId"
        export ARM_TENANT_ID="$tenantId"
        ARM_SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
        export ARM_SUBSCRIPTION_ID
        # Danh tính chỉ có quyền ở resource group nên không đăng ký được resource provider cấp subscription
        export ARM_RESOURCE_PROVIDER_REGISTRATIONS=none
        export ARM_OIDC_AZURE_SERVICE_CONNECTION_ID="$AZURESUBSCRIPTION_SERVICE_CONNECTION_ID"
        # OIDC token: AzureCLI@2 exposes it as idToken when addSpnToEnvironment is true (NOT run yet).
        # Alternative per HashiCorp: env SYSTEM_ACCESSTOKEN: $(System.AccessToken) instead of this line.
        export ARM_OIDC_TOKEN="$idToken"
        terraform init -input=false -backend-config=backend.hcl
        terraform plan -input=false -var "subscription_id=$ARM_SUBSCRIPTION_ID" -var "suffix=$(suffix)"</code></pre>
<div class="out">khoá cấp cao: trigger, pool, variables, steps
các bước: TerraformInstaller@1, AzureCLI@2
task: AzureCLI@2 | azureSubscription: sc-labflow-iac | addSpnToEnvironment: true
shellcheck inlineScript → thoát 0 (không cảnh báo)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organisation and no azurerm Terraform) — on your machine you should see:</strong> once the service connection <code>sc-labflow-iac</code> (workload identity federation type, created in lesson 9.4) exists and its identity holds Storage Blob Data Contributor (tfstate container) plus Contributor (target resource group), the pipeline completes the <code>terraform plan</code> step with <strong>no</strong> client secret anywhere in Pipeline variables. The OIDC token step (<code>ARM_OIDC_TOKEN</code>) has not been tried either. <strong>Done when:</strong> the log shows "Terraform has been successfully initialized" and a plan table; searching both the log and the Variables page finds no secret string.</p></div>
<p>It uses the environment variables <code>ARM_USE_OIDC</code>, <code>ARM_USE_AZUREAD</code>, <code>ARM_CLIENT_ID</code>, <code>ARM_TENANT_ID</code>, <code>ARM_SUBSCRIPTION_ID</code> and <code>ARM_OIDC_AZURE_SERVICE_CONNECTION_ID</code>, exactly the names HashiCorp's azurerm backend page gives for the Azure DevOps scenario; that page also says that with the AzureCLI/AzurePowerShell tasks the service connection ID is set automatically in <code>AZURESUBSCRIPTION_SERVICE_CONNECTION_ID</code>. The variable names <code>servicePrincipalId</code>, <code>tenantId</code> and <code>idToken</code> are provided by the <code>AzureCLI@2</code> task when <code>addSpnToEnvironment</code> is on. As for <code>ARM_OIDC_TOKEN</code>: setting only the service connection ID does not guarantee Terraform has an OIDC token to exchange, so the script passes the task's token in with <code>export ARM_OIDC_TOKEN="$idToken"</code>; the alternative on HashiCorp's page is to set <code>SYSTEM_ACCESSTOKEN: $(System.AccessToken)</code> in the step's <code>env:</code>. <strong>This token part has not been verified on a real pipeline</strong> (reasoned from the documentation, not run): if <code>init</code> fails with an OIDC token error, compare with the Azure DevOps section of the azurerm backend page and try the other way. The azurerm provider also has its own OIDC guide for Azure DevOps — read the latest version at the link-card below before using it on a real project, because option names can change between versions.</p>
<p>A third variant: a self-hosted agent running on an Azure virtual machine uses that machine's <strong>managed identity</strong> (<code>use_msi</code>, lesson 2.3): no token passes through anyone's hands. A fourth is your own <code>az login</code> session (the backend page calls it "for local development cycle"; the parameter name varies by version, see the backend page) — for developer machines only, since that session belongs to a person, not to a job.</p>

<h3>A backend checker (simulation): catch it before you commit</h3>
<p>A good habit for interns: before committing, scan <code>backend "azurerm"</code> for a key pasted into the code. Below is a <strong>simulation</strong>, not Terraform: a Node script reads exactly two files of this lesson (<code>versions.tf</code>, which is right, and <code>backend-sai.tf</code>, which is deliberately wrong) and applies rules from the azurerm backend page (Entra ID recommended; access key/SAS/client secret not recommended). It <em>ignores</em> anything passed through <code>-backend-config</code> or environment variables — so a key pasted into <code>backend.hcl</code> or a CI variable is invisible to it; a secret scanner such as gitleaks (the DevSecOps course teaches it properly) is the second net.</p>
<pre><code class="language-text"># WRONG on purpose: a demo for the checker, never use this
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstate1234"
    container_name       = "tfstate"
    key                  = "terraform.tfstate"
    access_key           = "FAKE-KEY-DEMO-ONLY"
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải terraform thật) — quy tắc theo trang backend azurerm của HashiCorp

versions.tf: backend azurerm có 1 tham số: use_azuread_auth
  ✓ không phát hiện vấn đề

backend-sai.tf: backend azurerm có 5 tham số: resource_group_name, storage_account_name, container_name, key, access_key
  ✗ access_key viết thẳng trong mã (lộ vào Git; cách này ghi "không khuyến nghị")
  ✗ key quá chung chung — hai môi trường sẽ đè state của nhau</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — pasting <code>access_key</code> into the backend "just to make it work".</strong> The account key grants full read/write on every blob in the storage account, does not distinguish who uses it, and has no MFA. Pasted into a <code>.tf</code> it enters Git history for good (deleting the commit later still leaves it in other people's clones). How to avoid it: <code>use_azuread_auth = true</code>, switch the shared key off on the storage account (as the bootstrap does), and assign roles to the identities that need access. If you already committed it: regenerate the key at once, then clean the history.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Contributor on the subscription, yet <code>init</code> still says 403.</strong> Contributor is a management-layer role; reading/writing blobs with Entra ID needs a <em>data</em> role. How to avoid it: also assign Storage Blob Data Contributor to the right identity at the right scope (the tfstate container is the narrowest), and wait a few minutes for it to take effect.</p></div>

<h3>Attacker's corner: state is treasure, and long-lived keys are the weak point</h3>
<p><strong>State holds secrets in plain text</strong> (generated database passwords, connection strings…); lesson <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4</a> showed it first-hand along with write-only arguments. Consequence on Azure: anyone with Storage Blob Data <em>Reader</em> on the tfstate container can read those secrets. So the state container must be its own, and read access to state counts as read access to secrets.</p>
<p><strong>A weak, long-lived credential is a door.</strong> In the Midnight Blizzard incident, Microsoft (MSRC, 01/2024) reported that the attacker got in through an old test account that had no multifactor authentication (MFA). The lesson for IaC: a client secret in a pipeline and a storage account key are that same kind of "test account" — few people remember them, no MFA, valid forever. Defence: short-lived identities (OIDC/managed identity), narrow permissions, and a clear owner. Read the original at the MSRC link-card; I add no detail beyond their post.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if you delete the tfstate container by mistake?</strong> The bootstrap command turns on <em>two</em> separate soft deletes: <code>--enable-container-delete-retention</code> for containers and <code>--enable-delete-retention</code> for blobs, so a deleted container stays recoverable for the retention period (14 days in the commands above); if you had set only the blob flag, deleting the container would lose everything, because the blob flag does not rescue containers. With neither, it is gone and Terraform "forgets" running resources — exactly the pain of lesson 11.4. That is why state lives in its own resource group, with a <em>CanNotDelete</em> lock on top (lesson 1.3).</li>
<li><strong>What if two people use the same <code>key</code>?</strong> They overwrite each other's state; the lock stops <em>simultaneous</em> writes, not <em>wrong-place</em> writes. Set a convention: <code>key</code> = <code>project/environment/terraform.tfstate</code>.</li>
<li><strong>What if the company network blocks the storage account?</strong> When a storage firewall or private endpoint is on (lesson 3.2), machines outside the network are refused; the pipeline agent must sit inside an allowed network. The Microsoft Learn page recommends a firewall/service endpoint/private endpoint for production.</li>
<li><strong>What if an apply fails halfway?</strong> State may drift from reality; rerun <code>plan</code>, read it carefully, and if needed fetch the older state from a blob version (versioning). Never edit the blob by hand.</li>
</ul>

<h3>With cuongthai.com: do you need Terraform?</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, deployed by the <code>deploy-nha.sh</code> script, with secrets in a <code>.env</code> on the VPS. That "hand-built + script" infrastructure is <strong>still enough</strong> while one person operates it and rebuilding the machine is rare. Terraform starts to pay off with any of three signs: (1) two or more people edit infrastructure — you need one shared, locked state; (2) you must build <em>several identical copies</em> (dev/staging/prod) or rebuild quickly after an incident; (3) a client demands traceability of "who changed what" through Pull Requests. For a single VPS, state in Blob would even be overkill; it pays off for LabFlow on Azure because many services depend on each other.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>An intern in week one</strong> usually gets Reader or Contributor on one client resource group and does <em>not</em> touch tfstate. Your job: open a Pull Request changing <code>.tf</code> files, read the pipeline's attached <code>plan</code>, and ask when you see "destroy" or "replace" you do not understand.</li>
<li>State sits in a separate subscription/resource group owned by the platform team; one <code>key</code> per environment, sometimes one storage account per environment.</li>
<li>The pipeline runs <code>plan</code> on the Pull Request and <code>apply</code> only after an authorised person approves at the environment (lessons 9.5, 10.3). The pipeline identity uses federation, no client secret.</li>
<li>Azure Policy blocks bad configuration (missing tags, public access on); a Terraform apply that violates policy is refused — read the error, do not look for a way around it.</li>
<li>Permissions go to <em>groups</em> in Entra ID, not individuals; every resource carries owner/environment/project tags for cost tracing (lesson 1.4).</li>
<li>Outsourcing clients often ask for traceability: commits/PRs link to Azure Boards work items (chapter 8), so every infrastructure change has a reviewer and a reason.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "Where does Terraform state live when you work in a team, and why not in Git?"</strong><br>Sample answer: in a remote backend (Azure Blob) so everyone and the pipeline share it, with a lock. Not in Git because state holds secrets in plain text and Git has no lock against concurrent writes. <em>Follow-up:</em> "What can someone who reads state see?" — every attribute value, passwords included. <em>Common mistake:</em> "keep it in Git, it's convenient" or "state is just a cache".</p>
<p><strong>2. (Intern/fresher) "How does the azurerm backend authenticate, and why not an access key?"</strong><br>Sample answer: prefer Entra ID (<code>use_azuread_auth</code>) with the Storage Blob Data Contributor role; locally <code>az login</code>, in pipelines OIDC/managed identity. An access key is a shared master key with no way to trace the user. <em>Follow-up:</em> "You have Contributor, so why still 403?" — it is a management role, not a data role. <em>Common mistake:</em> treating backend and provider authentication as one thing.</p>
<p><strong>3. (1–2 years) "Two people apply at once: what happens? When do you use force-unlock?"</strong><br>Sample answer: the later one is refused because the state blob is locked; the lock releases when the first finishes. force-unlock only when you are sure the holder is dead, using the exact lock ID. <em>Follow-up:</em> "Does the lock stop two people using the same key by mistake?" — no, it stops only simultaneity. <em>Common mistake:</em> running force-unlock as soon as you see the error.</p>
<p><strong>4. (3+ years) "Design state for 5 environments and 3 teams to limit the blast radius."</strong><br>Sample answer: split state by component × environment (separate keys), prod in its own storage account/subscription with narrower access, versioning + soft delete + a CanNotDelete lock, private endpoint, pipelines using federation per environment. <em>Follow-up:</em> "What is wrong with one giant state?" — slow plans, one failure hits everything, hard to scope permissions. <em>Common mistake:</em> one state for everything.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the bootstrap above (with the budget and alert from lesson 0.1 in place) and write down the storage account name.</li>
<li>Create a <code>labflow-tf</code> folder with four files: <code>versions.tf</code>, <code>variables.tf</code> (three variables: <code>subscription_id</code>, <code>location</code>, <code>suffix</code>), <code>main.tf</code>, <code>backend.hcl</code>; run <code>terraform fmt -check</code> and then <code>init -backend-config=backend.hcl</code>.</li>
<li>Run <code>plan</code>, <code>apply</code>, then use <code>az storage blob list</code> to see the state blob.</li>
<li>Open two terminal windows and run <code>apply</code> in both at nearly the same moment (add a tag change so there is work to do); write down the message the slower one gets.</li>
<li><strong>Clean up:</strong> <code>terraform destroy</code>, then run the two cleanup commands below so nothing keeps costing money.</li>
</ol>
<pre><code class="language-bash">az group delete --name rg-labflow-dev --yes
az group delete --name rg-tfstate --yes</code></pre>
<p><strong>Done when:</strong> you saw the blob <code>labflow/dev/terraform.tfstate</code> before cleanup, saw the lock message in step 4, and <code>az group list --query "[?starts_with(name,'rg-')].name"</code> at the end no longer lists <code>rg-tfstate</code> or <code>rg-labflow-dev</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">backend</span><span class="v">where Terraform reads/writes the state file; here, Blob Storage.</span></div>
<div class="kv"><span class="k">provider</span><span class="v">the plugin that talks to a platform; <code>azurerm</code> talks to ARM.</span></div>
<div class="kv"><span class="k">state locking</span><span class="v">stops two state writes at once; the later one is refused.</span></div>
<div class="kv"><span class="k">partial configuration</span><span class="v">leave the backend empty in code, pass values at init with <code>-backend-config</code>.</span></div>
<div class="kv"><span class="k">Storage Blob Data Contributor</span><span class="v">the "data" role to read/write blobs with Entra ID; unlike management-layer Contributor.</span></div>
<div class="kv"><span class="k">OIDC / workload identity federation</span><span class="v">the pipeline exchanges a short-lived token for access, storing no secret.</span></div>
<div class="kv"><span class="k">versioning / soft delete</span><span class="v">keep older or deleted blob versions so you can recover them.</span></div>
<div class="kv"><span class="k">lease</span><span class="v">Blob's mechanism for reserving a blob for one writer for a limited time.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>On Azure, state lives in storage account → container → blob, in its own resource group, with public access off and versioning and soft delete on.</li>
<li>Backend and provider are two separate authentication stories; the backend needs the data role Storage Blob Data Contributor, and Contributor is not enough.</li>
<li>Entra ID is the recommended way; access key, SAS token and client secret are all "not recommended" for new work.</li>
<li>The backend block cannot use variables: leave it empty in code, pass <code>-backend-config</code> at init, and use one <code>key</code> per environment.</li>
<li>The lock stops simultaneous writes, not use of the wrong key; <code>force-unlock</code> only when you are sure the holder is dead.</li>
<li>Pipelines use OIDC/managed identity instead of secrets; state holds secrets, so read access to state is read access to secrets.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/azurerm" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Terraform — azurerm backend</span><span class="lc-sub">Every authentication argument, the ARM_* environment variables, the Azure DevOps example and the roles needed.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/developer/terraform/store-state-in-azure-storage" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Microsoft Learn — Store Terraform state in Azure Storage</span><span class="lc-sub">The steps to create the storage account/container and the security notes for production.</span></span></a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">🧩</span><span class="lc-body"><span class="lc-title">Registry — azurerm provider</span><span class="lc-sub">Per-resource docs and the authentication guides (Azure CLI, OIDC) for the newest version.</span></span></a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">The original post on the test account without MFA mentioned in the attacker's corner.</span></span></a>
<p>Next: <a href="/courses/azure-devops/learn?lessonSlug=azd-10-3-pipeline-iac">lesson 10.3</a> runs Terraform/Bicep from Azure Pipelines with approval; <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">lesson 10.1</a> (Bicep, no state); <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a> (secret-free service connection); <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a> (RBAC). The <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course (in progress) will teach Terraform in depth: modules, workspaces, testing.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Infrastructure as Code trên Azure</span>
<h2>Terraform trên Azure: một provider để dựng, một Blob có khoá để nhớ, và không một bí mật nào nằm trong mã</h2>
<p class="lead">Bài 10.1 cho bạn Bicep, công cụ của riêng Azure và không có tệp state. Bài này là nửa còn lại mà dự án khách hàng hay dùng: <strong>Terraform</strong> với provider <code>azurerm</code>. Học xong bạn dựng được nơi cất state trên Azure Blob Storage, cấu hình backend <code>azurerm</code> xác thực bằng Microsoft Entra ID (không dùng chìa khoá tài khoản), chạy từ máy bạn bằng <code>az login</code> và từ pipeline bằng OIDC, nhìn thấy cơ chế khoá state chặn hai người apply cùng lúc, và trả lời được câu phỏng vấn "state nằm ở đâu, ai đọc được, ai ghi được".</p>

<h3>Liên tưởng: cuốn sổ của nhà thầu trong phòng bảo vệ</h3>
<p>Nhà thầu (<strong>Terraform</strong>) xây nhà theo bản vẽ (mã <code>.tf</code>). Nhưng trước mỗi buổi làm, ông phải mở <em>cuốn sổ</em> ghi "đã xây những gì, mã số từng món là gì". Cuốn sổ đó là <strong>state</strong>. Nếu sổ nằm trong túi ông ở nhà, đồng nghiệp đến làm ca sau sẽ không biết gì và xây lại từ đầu. Vì vậy sổ phải để ở <strong>phòng bảo vệ</strong> (Blob Storage): ai cũng mượn được, nhưng bảo vệ chỉ cho <strong>một người</strong> cầm tại một thời điểm và ghi tên người đó lên bảng (đó là <strong>khoá</strong>). Và bảo vệ chỉ đưa sổ cho người có <strong>thẻ nhân viên đúng</strong> (Entra ID + RBAC), không phát chìa khoá chung cho cả toà nhà.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State: backend S3, khoá và lệch cấu hình</a>: state là tệp JSON nối địa chỉ trong mã với tài nguyên thật, chứa mọi thuộc tính (kể cả mật khẩu), không sửa tay mà dùng <code>terraform state …</code>; đặt nó trong bucket S3 có versioning để nhiều người dùng chung, và khoá để hai lần <code>apply</code> không ghi chồng nhau. Bài này <strong>không dạy lại</strong> plan/apply/state, chỉ dạy chỗ Azure khác: nơi cất là <em>storage account + container + blob</em>, danh tính là Entra ID, và có hai chuyện xác thực tách biệt.</p></div>

<h3>Bức tranh: bốn mảnh ghép, và AWS tương ứng</h3>
<p>Một lần <code>terraform init</code> trên Azure ghép bốn thứ. Hãy nhìn theo thứ tự chúng được dùng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">init: backend đăng nhập</span><span class="lz-d">Terraform dùng danh tính của bạn để mở container chứa state. Đây là chuyện xác thực số 1 (backend).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giữ khoá, đọc state</span><span class="lz-d">Trước khi ghi, blob state bị khoá. Người thứ hai phải chờ hoặc bị từ chối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">provider azurerm gọi ARM</span><span class="lz-d">So mã với state với thực tế rồi tạo/sửa/xoá. Đây là chuyện xác thực số 2 (provider), gọi Azure Resource Manager (ARM, xem bài 1.3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi state, trả khoá</span><span class="lz-d">State mới được ghi lên blob (phiên bản cũ còn nếu bật versioning), khoá được trả.</span></div>
</div>
<table>
<thead><tr><th>Việc</th><th>AWS (đã học)</th><th>Azure (bài này)</th></tr></thead>
<tbody>
<tr><td>Nơi cất state</td><td>bucket S3 + key</td><td>storage account → container → blob (tham số <code>storage_account_name</code>, <code>container_name</code>, <code>key</code>)</td></tr>
<tr><td>Khoá state</td><td>tệp <code>.tflock</code> cạnh state (<code>use_lockfile</code>, Terraform 1.10+) hoặc bảng DynamoDB cũ</td><td>có sẵn trên chính blob, không cần dịch vụ thứ hai (xem mục "Khoá")</td></tr>
<tr><td>Ai được đọc/ghi state</td><td>IAM policy trên bucket</td><td>Azure RBAC: role <strong>Storage Blob Data Contributor</strong> trên container hoặc storage account</td></tr>
<tr><td>Đăng nhập từ máy</td><td>profile/SSO của AWS CLI</td><td><code>az login</code>, rồi <code>use_azuread_auth = true</code>; trang backend xếp "User Account with Azure CLI only" là cách cho "local development cycle" (tên tham số riêng cho cách này tuỳ phiên bản, xem trang backend, bài không chốt tên)</td></tr>
<tr><td>Đăng nhập từ CI không bí mật</td><td>role OIDC từ GitHub Actions (cloud-aws 1.6)</td><td>workload identity federation + <code>use_oidc</code> (bài 9.4)</td></tr>
<tr><td>Phục hồi state hỏng</td><td>versioning của bucket</td><td>blob versioning + soft delete của storage account</td></tr>
</tbody>
</table>
<p>Hàng thứ ba là chỗ người học AWS hay vấp: trên Azure có <em>hai tầng quyền</em>. Role <strong>Contributor</strong> ở subscription cho bạn quyền tạo/xoá storage account (tầng quản trị), nhưng <strong>không</strong> cho đọc/ghi nội dung blob bằng Entra ID. Muốn đọc/ghi blob phải có role "Data" như Storage Blob Data Contributor. Bài 2.2 đã dạy cách role được gán và kế thừa; ở đây ta chỉ gán đúng một role, đúng một chỗ.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 3 — danh tính</span><span class="lz-v">Bạn (az login) · service principal/managed identity của pipeline · không còn chìa khoá tài khoản</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — quyền</span><span class="lz-v">Contributor trên resource group dự án (dựng tài nguyên) + Storage Blob Data Contributor trên container tfstate (đọc/ghi state)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 — nơi cất</span><span class="lz-v">Storage account riêng, resource group riêng (rg-tfstate), tắt truy cập công khai, bật versioning + soft delete</span></div>
</div>

<h3>Dựng nơi cất state (làm một lần, bằng tay có kiểm soát)</h3>
<p>Có một chuyện "con gà và quả trứng": Terraform cần storage account để cất state, mà storage account lại là thứ ta muốn Terraform dựng. Cách quen thuộc (bạn đã gặp ở bucket S3): tạo <strong>một lần</strong> bằng Azure CLI, trong resource group <em>riêng</em> (<code>rg-tfstate</code>), tách khỏi tài nguyên ứng dụng để lỡ <code>terraform destroy</code> cũng không kéo theo mất state. Dưới đây là chuỗi lệnh cho <strong>bạn gõ</strong> trên tài khoản Azure của mình (đã có tài khoản, ngân sách và tổ chức ở bài 0.1):</p>
<pre><code class="language-bash">az group create --name rg-tfstate --location southeastasia --tags owner=cuong environment=lab project=labflow
SA=sttfstate$RANDOM
echo "$SA"
az storage account create --resource-group rg-tfstate --name "$SA" --location southeastasia --sku Standard_LRS --min-tls-version TLS1_2 --allow-blob-public-access false --allow-shared-key-access false
az storage account blob-service-properties update --resource-group rg-tfstate --account-name "$SA" --enable-versioning true --enable-delete-retention true --delete-retention-days 14 --enable-container-delete-retention true --container-delete-retention-days 14
ME=$(az ad signed-in-user show --query id --output tsv)
SCOPE=$(az storage account show --resource-group rg-tfstate --name "$SA" --query id --output tsv)
az role assignment create --assignee-object-id "$ME" --assignee-principal-type User --role "Storage Blob Data Contributor" --scope "$SCOPE"
az storage container create --account-name "$SA" --name tfstate --auth-mode login</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh đầu in JSON của resource group với <code>provisioningState</code> là <code>Succeeded</code>; lệnh <code>echo</code> in tên storage account bạn vừa sinh (ghi lại, nó sẽ vào <code>backend.hcl</code>); lệnh tạo storage account chạy vài chục giây rồi in JSON, trong đó truy cập công khai bị tắt và chìa khoá chung bị tắt; lệnh gán role in một đối tượng có <code>roleDefinitionName</code> là Storage Blob Data Contributor; lệnh tạo container in <code>"created": true</code>. Role mới gán có thể cần vài phút mới có hiệu lực: nếu lệnh container báo thiếu quyền, chờ rồi chạy lại. <strong>Đạt khi:</strong> <code>az storage container show --account-name &lt;tên&gt; --name tfstate --auth-mode login</code> trả về thông tin container, không báo lỗi quyền.</p></div>
<p>Máy soạn có Azure CLI 2.93.0 nhưng không đăng nhập, nên tôi chỉ chạy được <code>--help</code>. Đoạn dưới là đầu ra thật (đã lọc dòng) chứng minh đúng tên các tham số bạn vừa gõ có trong bản CLI này; máy bạn có thể khác phiên bản, hãy chạy <code>az storage account create --help</code> để so:</p>
<div class="out">$ az version  (chỉ dòng azure-cli)
azure-cli 2.93.0

$ az storage account create --help  (lọc các dòng tham số cần dùng)
    --allow-blob-public-access                               : Allow or disallow public access to
    --allow-shared-key-access -k                             : Indicate whether the storage account
    --min-tls-version                                        : The minimum TLS version to be

$ az storage account blob-service-properties update --help  (lọc các dòng tham số cần dùng)
    --enable-versioning                                       : Versioning is enabled if set to
    --container-days --container-delete-retention-days        : Indicate the number of days that the
    --container-retention --enable-container-delete-retention : Enable container delete retention
    --delete-retention-days                                   : Indicate the number of days that the
    --enable-delete-retention                                 : Indicate whether delete retention
        az storage account blob-service-properties update --enable-delete-retention true --delete-
        az storage account blob-service-properties update --enable-versioning -n mystorageaccount -g

$ az storage container create --help  (lọc các dòng tham số cần dùng)
    --auth-mode                                      : The mode in which to run the command. "login"

$ az role assignment create --help  (lọc các dòng tham số cần dùng)
    --role             [Required] : Role name or id.
    --scope            [Required] : Scope at which the role assignment or definition applies to,
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
        az role assignment create --assignee sp_name --role Reader --scope /subscriptions/00000000-
        az role assignment create --role Owner --scope /subscriptions/00000000-0000-0000-0000-
        az role assignment create --assignee-object-id 00000000-0000-0000-0000-000000000000
        --assignee-principal-type ServicePrincipal --role Reader --scope</div>
<p>Vì sao từng tham số? <code>--allow-blob-public-access false</code>: không ai truy cập blob ẩn danh (state chứa bí mật). <code>--allow-shared-key-access false</code>: tắt <em>chìa khoá tài khoản</em>, thứ cho quyền toàn phần và không để lại dấu "ai dùng". Từ đây chỉ Entra ID mở được. <code>--min-tls-version TLS1_2</code>: từ chối kết nối cũ. Có <strong>ba</strong> lớp bảo vệ riêng, mỗi lớp một cờ: <code>--enable-versioning</code> giữ các <em>phiên bản cũ</em> của blob (apply ghi state hỏng thì lấy lại bản trước); <code>--enable-delete-retention</code> là soft delete cho <em>blob</em> (blob lỡ xoá còn khôi phục được 14 ngày); <code>--enable-container-delete-retention</code> là soft delete cho <em>container</em>, một cờ <strong>riêng</strong> (container lỡ xoá còn khôi phục được 14 ngày). Thiếu cờ thứ ba thì xoá nhầm container tfstate là mất cả container dù blob soft delete đã bật; phần <code>--help</code> ở trên cũng liệt kê đủ ba cờ. Hai thứ này tốn thêm dung lượng nhưng state chỉ vài chục KB, nên chi phí đáng kể là không đáng; xem trang giá chính thức thay vì tin con số của tôi. Tag <code>owner/environment/project</code> là thói quen công ty (bài 1.4).</p>
<div class="callout ok"><p><strong>Vì sao gán role ở storage account (biến <code>SCOPE</code>) trong khi bài khuyên gán ở container?</strong> Lúc bootstrap, container <code>tfstate</code> <em>chưa tồn tại</em>: bạn phải gán role trước rồi mới dùng <code>--auth-mode login</code> để tạo nó, nên phạm vi nhỏ nhất có thể lúc này là cả storage account (và đây là tài khoản của riêng state, không chứa gì khác). Sau khi container có, danh tính chạy hằng ngày, nhất là service connection của pipeline, nên được gán Storage Blob Data Contributor ở <strong>phạm vi container</strong> (<code>--scope "$SCOPE/blobServices/default/containers/tfstate"</code>) để chỉ đọc/ghi được đúng nơi cất state; còn quyền ở account của bạn là quyền của người dựng hạ tầng, nên thu hồi khi xong việc.</p></div>

<h3>Hai chuyện xác thực tách biệt: backend và provider</h3>
<p>Đây là điều làm người mới rối nhất. <strong>Backend</strong> (nơi cất state) và <strong>provider</strong> (nơi dựng tài nguyên) là hai "khách" khác nhau của Azure, mỗi bên có cấu hình đăng nhập riêng, có thể dùng cùng một danh tính hoặc hai danh tính khác nhau.</p>
<table>
<thead><tr><th></th><th>Backend <code>azurerm</code></th><th>Provider <code>azurerm</code></th></tr></thead>
<tbody>
<tr><td>Nói chuyện với</td><td>Blob Storage (tầng dữ liệu)</td><td>ARM (tầng quản trị)</td></tr>
<tr><td>Cần role</td><td>Storage Blob Data Contributor</td><td>Contributor (hoặc nhỏ hơn) trên resource group đích</td></tr>
<tr><td>Cấu hình ở</td><td>khối <code>backend "azurerm"</code> — <em>không dùng được biến Terraform</em></td><td>khối <code>provider "azurerm"</code> — dùng biến thoải mái</td></tr>
<tr><td>Biến môi trường</td><td><code>ARM_USE_AZUREAD</code>, <code>ARM_USE_OIDC</code>, <code>ARM_CLIENT_ID</code>, <code>ARM_TENANT_ID</code>…</td><td><code>ARM_USE_OIDC</code>, <code>ARM_CLIENT_ID</code>, <code>ARM_TENANT_ID</code>, <code>ARM_SUBSCRIPTION_ID</code>…</td></tr>
</tbody>
</table>
<p>Theo trang backend azurerm của HashiCorp (đọc 10/12/2026), cách xác thực backend được xếp: <strong>Microsoft Entra ID là cách khuyến nghị</strong> (gồm OIDC/workload identity federation, managed identity, service principal, và "User Account with Azure CLI only (for local development cycle)"), còn <strong>SAS token, access key, access key lookup đều ghi "Not recommended for new workloads"</strong>. Dùng Entra ID thì <code>use_azuread_auth = true</code> (hoặc <code>ARM_USE_AZUREAD</code>) là bắt buộc; <code>tenant_id</code> (hoặc <code>ARM_TENANT_ID</code>) cần khi dùng OIDC/service principal, còn với <code>az login</code> thì backend lấy từ Azure CLI nên có thể bỏ; role cần là <strong>Storage Blob Data Contributor</strong> trên container (trang ghi "Recommended for least privilege") hay storage account.</p>

<h3>Viết cấu hình: ba tệp nhỏ</h3>
<p>Dự án <strong>LabFlow</strong> của khoá cần một resource group và một storage account cho ảnh upload. Tệp đầu khai báo phiên bản, backend và provider. Chú ý backend chỉ có <code>use_azuread_auth = true</code>: phần còn lại đi qua tệp riêng lúc init.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }

  backend "azurerm" {
    # the rest is passed at init time with -backend-config (see backend.hcl)
    use_azuread_auth = true
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}</code></pre>
<p>Hai chi tiết đáng nhớ. Một: <code>features {}</code> bắt buộc có trong khối provider <code>azurerm</code>, dù để rỗng. Hai: azurerm 4.x đòi biết <code>subscription_id</code> (đặt trong provider hoặc biến môi trường <code>ARM_SUBSCRIPTION_ID</code>); bài truyền qua biến để không viết cứng. Ràng buộc <code>~&gt; 4.0</code> nghĩa "4.x nhưng chưa tới 5"; muốn ghim chặt hơn, ghim theo bản bạn thấy ở trang registry lúc làm.</p>
<p>Tệp thứ hai là tài nguyên LabFlow. Chú ý tag lấy từ resource group để mọi thứ cùng nhãn chủ sở hữu:</p>
<pre><code class="language-text">resource "azurerm_resource_group" "app" {
  name     = "rg-labflow-dev"
  location = var.location

  tags = {
    owner       = "cuong"
    environment = "dev"
    project     = "labflow"
  }
}

resource "azurerm_storage_account" "uploads" {
  name                     = "stlabflow&#36;{var.suffix}"
  resource_group_name      = azurerm_resource_group.app.name
  location                 = azurerm_resource_group.app.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  min_tls_version          = "TLS1_2"

  allow_nested_items_to_be_public = false

  tags = azurerm_resource_group.app.tags
}

output "uploads_blob_endpoint" {
  value = azurerm_storage_account.uploads.primary_blob_endpoint
}</code></pre>
<p>Hai tệp trên dùng ba biến, khai trong <code>variables.tf</code> nhỏ nằm cạnh:</p>
<pre><code class="language-text">variable "subscription_id" {
  type        = string
  description = "ID subscription chạy lab (không phải bí mật, nhưng đừng commit nếu repo công khai)"
}

variable "location" {
  type    = string
  default = "southeastasia"
}

variable "suffix" {
  type        = string
  description = "Hậu tố 4-6 ký tự thường/số để tên storage account không trùng toàn cầu"
}</code></pre>
<p>Tệp thứ ba là <code>backend.hcl</code>, giá trị cụ thể của backend. Không có bí mật nào trong đây (tên storage account, tenant ID không phải bí mật), nhưng vẫn là thứ riêng của bạn nên thay <code>&lt;…&gt;</code> trước khi dùng:</p>
<pre><code class="language-text">resource_group_name  = "rg-tfstate"
storage_account_name = "sttfstate&lt;your-suffix&gt;"
container_name       = "tfstate"
key                  = "labflow/dev/terraform.tfstate"
# tenant_id is needed for OIDC / service principal; with &#96;az login&#96; the CLI supplies it
tenant_id            = "&lt;your-tenant-id&gt;"
# Replace every &lt;placeholder&gt; with your real value BEFORE you commit or run the pipeline</code></pre>
<p>Vì sao phải tách ra tệp? Vì <strong>khối backend không đọc được biến</strong> (<code>var.xxx</code> bị từ chối); cách chuẩn là "partial configuration" — để trống trong mã, truyền bằng <code>-backend-config=backend.hcl</code> lúc init. Mỗi môi trường một tệp <code>.hcl</code> và một <code>key</code> riêng (<code>labflow/dev/…</code>, <code>labflow/prod/…</code>): sai một chữ ở key, bạn ghi đè state môi trường khác.</p>
<p>Kiểm cú pháp thật bằng Terraform trên máy soạn (<code>fmt</code> không cần mạng và không cần tải provider; nó chỉ chứng minh <em>định dạng/cú pháp</em>, không chứng minh azurerm chấp nhận từng tham số — việc đó <code>terraform validate</code> làm sau <code>init</code> trên máy bạn):</p>
<div class="out">$ terraform version
Terraform v1.5.7
$ terraform fmt -check backend-sai.tf  → thoát 0 (đúng định dạng)
$ terraform fmt -check main.tf  → thoát 0 (đúng định dạng)
$ terraform fmt -check variables.tf  → thoát 0 (đúng định dạng)
$ terraform fmt -check versions.tf  → thoát 0 (đúng định dạng)</div>

<h3>Chạy thử từng bước</h3>
<p>Thư mục <code>labflow-tf</code> gồm các tệp trên (chép từ bài, hoặc tự gõ lại). Điền <code>backend.hcl</code> theo tên storage account của bạn: tệp trong bài chứa chỗ giữ <code>&lt;your-suffix&gt;</code> và <code>&lt;your-tenant-id&gt;</code>, phải thay bằng giá trị thật <strong>trước khi chạy và trước khi commit</strong> (tên storage account và tenant ID không phải bí mật, nhưng để nguyên placeholder thì <code>init</code> báo lỗi ngay).</p>
<pre><code class="language-bash">az login
az account set --subscription "&lt;subscription-id&gt;"
cd labflow-tf
terraform init -backend-config=backend.hcl
terraform plan -var "subscription_id=&lt;subscription-id&gt;" -var "suffix=abc123"
terraform apply -var "subscription_id=&lt;subscription-id&gt;" -var "suffix=abc123"
az storage blob list --account-name "&lt;storage-account-name&gt;" --container-name tfstate --auth-mode login --query "[].name" --output tsv
terraform destroy -var "subscription_id=&lt;subscription-id&gt;" -var "suffix=abc123"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure và không tải provider từ registry) — trên máy bạn, cần thấy:</strong> (1) <code>init</code> tải provider <code>hashicorp/azurerm</code> và kết thúc bằng "Successfully configured the backend "azurerm"" rồi "Terraform has been successfully initialized"; (2) <code>plan</code> liệt kê 2 tài nguyên sẽ tạo (resource group và storage account), dòng cuối "Plan: 2 to add, 0 to change, 0 to destroy"; (3) <code>apply</code> hỏi xác nhận, gõ <code>yes</code>, kết thúc "Apply complete! Resources: 2 added", in <code>uploads_blob_endpoint</code>; (4) <code>az storage blob list</code> in đúng một dòng <code>labflow/dev/terraform.tfstate</code> — đó là state của bạn nằm trên Azure; (5) <code>destroy</code> xoá hai tài nguyên, blob state vẫn còn (rỗng danh sách tài nguyên). <strong>Đạt khi:</strong> thấy blob <code>labflow/dev/terraform.tfstate</code> và <code>az group show --name rg-labflow-dev</code> báo không tìm thấy sau <code>destroy</code>. Nếu <code>init</code> báo lỗi 403 hay "not authorized", gần như chắc chắn thiếu role Storage Blob Data Contributor (hoặc role chưa kịp có hiệu lực).</p></div>
<p>Nếu bạn đã có state cục bộ từ trước và muốn chuyển lên Blob, dùng lệnh dưới. <code>-migrate-state</code> chép state cũ sang backend mới (hỏi xác nhận); <code>-reconfigure</code> chỉ trỏ lại backend, <em>không</em> chép. Chọn nhầm cái sau là cách mất dấu tài nguyên đang chạy:</p>
<pre><code class="language-bash">terraform init -migrate-state -backend-config=backend.hcl
terraform init -reconfigure -backend-config=backend.hcl</code></pre>

<h3>Khoá state: thấy tận mắt</h3>
<p>Blob Storage có sẵn cơ chế <em>lease</em> (thuê một blob có thời hạn, trong thời gian đó chỉ bên giữ lease mới ghi được), và backend azurerm dùng nó để khoá state; trang Microsoft Learn "Store Terraform state in Azure Storage" nói: "Azure Storage blobs are automatically locked before any operation that writes state". So với AWS, không có bảng DynamoDB hay tệp khoá riêng cần dựng. Mỗi lần <code>plan</code>/<code>apply</code> tự giữ khoá, xong thì trả.</p>
<p>Máy soạn không có Azure nên không thể cho bạn xem khoá của Blob. Thay vào đó, đây là <strong>Terraform 1.5.7 thật</strong> nói chuyện với một máy chủ Node tôi viết ở <code>127.0.0.1:20450</code>, đóng vai kho state có khoá; backend ở đây là <code>http</code>, <strong>không phải azurerm</strong>. Hành vi Terraform nhìn thấy là cùng một ý: ai đến trước giữ khoá, người sau bị từ chối kèm thông tin người giữ. Hai lần apply chạy chồng (lần A có bước <code>sleep 4</code> để giữ khoá đủ lâu):</p>
<div class="out">$ terraform init   (backend "http" → 127.0.0.1:20450)
Successfully configured the backend "http"! Terraform will automatically
Terraform has been successfully initialized!

# Terminal A: apply -var lan=2 (giữ khoá ~4 giây vì có bước sleep 4)
[kho] LOCK /lock → 200 (cấp khoá)
# Terminal B, cùng lúc: apply -var lan=3 -lock-timeout=0s
[kho] LOCK /lock → 423 (đã có người giữ khoá)
Error: Error acquiring the state lock
Error message: HTTP remote state already locked:
Lock Info:
  ID:        (uuid đã ẩn)
  Path:      
  Operation: OperationTypeApply
  Who:       (máy/người dùng đã ẩn)
  Created:   (thời điểm đã ẩn)
# B thoát với mã 1 (khác 0 = thất bại)
[kho] POST /state → 200 (ghi 787 byte)
[kho] UNLOCK /lock → 200 (trả khoá)
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

# Sau khi A xong, khoá đã trả; thử lại B:
[kho] LOCK /lock → 200 (cấp khoá)
[kho] POST /state → 200 (ghi 787 byte)
[kho] UNLOCK /lock → 200 (trả khoá)
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

$ terraform state list
terraform_data.viec_cham</div>
<p>Đọc kết quả: B bị từ chối ngay (<code>-lock-timeout=0s</code>: không chờ), in <em>Lock Info</em> gồm ai, thao tác gì, từ lúc nào, và thoát mã 1. A chạy xong, trả khoá; B chạy lại thì được (lần này "1 changed" vì giá trị <code>lan</code> khác). Trên Azure thật, thông báo trông khác (nó nói state blob đã bị khoá), nhưng cách đọc giống nhau. Dạng thông báo đó ở ngay dưới. Nếu bên giữ khoá đã chết (máy sập giữa chừng), đường cuối là <code>terraform force-unlock &lt;LOCK_ID&gt;</code>, và <strong>chỉ</strong> khi bạn chắc không còn ai đang chạy.</p>
<p>Để nhận ra thông báo khi gặp ngoài đời hay khi phỏng vấn, đây là dạng thường thấy với backend azurerm. Nó được <strong>dựng lại theo tài liệu và kinh nghiệm chung, KHÔNG phải output chạy thật trên máy soạn</strong>: ID, người chạy, thời điểm, phiên bản là placeholder, câu chữ chính xác tuỳ phiên bản Terraform (có bản kèm mã 409 / <code>LeaseAlreadyPresent</code> của Blob, tôi chưa kiểm được). Phần cần đọc là <em>Lock Info</em>: <code>Who</code> cho biết hỏi ai, <code>Created</code> cho biết khoá giữ bao lâu, <code>Operation</code> cho biết đang apply hay plan.</p>
<pre><code class="language-text">Error: Error acquiring the state lock

Error message: state blob is already locked
Lock Info:
  ID:        &lt;uuid&gt;
  Path:      tfstate/labflow/dev/terraform.tfstate
  Operation: OperationTypeApply
  Who:       &lt;user@machine&gt;
  Version:   &lt;terraform-version&gt;
  Created:   &lt;timestamp&gt;
  Info:

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again.</code></pre>

<h3>Xác thực từ pipeline: không còn chìa khoá nào trong tay</h3>
<p>Trên máy bạn, <code>az login</code> là đủ. Trên pipeline thì khác: không ai bấm đăng nhập. Cách cũ: tạo service principal, sinh <em>client secret</em>, dán vào biến pipeline; secret đó sống lâu, ai đọc được log hay biến là dùng được. Cách khuyến nghị: <strong>workload identity federation</strong> (bài 9.4): Azure DevOps phát một token ngắn hạn cho đúng lượt chạy, Entra ID tin token đó theo cấu hình bạn đã khai, không có secret nào để lộ. Bài 10.3 sẽ dựng trọn pipeline có duyệt; ở đây chỉ xem phần liên quan Terraform. Hai điều cần làm trước khi chạy: (1) agent <code>ubuntu-latest</code> không đảm bảo có đúng Terraform, nên bước đầu cài nó bằng <code>TerraformInstaller@1</code> (tác vụ này thuộc một extension trên Marketplace mà tổ chức phải cài trước; agent tự dựng thì cài sẵn Terraform và bỏ bước này); (2) <code>backend.hcl</code> trong repo phải được điền thật (tên storage account, tenant ID) rồi mới commit, vì pipeline đọc đúng tệp đó và không tự thay placeholder. Đây là tệp <code>azure-pipelines.yml</code> (đã đọc lại bằng js-yaml và qua shellcheck):</p>
<pre><code class="language-yaml">trigger: none

pool:
  vmImage: ubuntu-latest

variables:
  - name: tfDir
    value: terraform/labflow
  - name: suffix
    value: abc123

steps:
  # Agent may not ship Terraform. This task comes from a Marketplace extension that your
  # organisation must install first; or pre-install Terraform on a self-hosted agent.
  - task: TerraformInstaller@1
    displayName: install Terraform
    inputs:
      terraformVersion: 1.5.7

  - task: AzureCLI@2
    displayName: terraform init + plan (OIDC, không bí mật)
    inputs:
      azureSubscription: sc-labflow-iac
      scriptType: bash
      scriptLocation: inlineScript
      addSpnToEnvironment: true
      workingDirectory: $(tfDir)
      inlineScript: |
        # servicePrincipalId, tenantId, idToken: tác vụ tự gắn vào môi trường khi addSpnToEnvironment: true
        export ARM_USE_OIDC=true
        export ARM_USE_AZUREAD=true
        export ARM_CLIENT_ID="$servicePrincipalId"
        export ARM_TENANT_ID="$tenantId"
        ARM_SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
        export ARM_SUBSCRIPTION_ID
        # Danh tính chỉ có quyền ở resource group nên không đăng ký được resource provider cấp subscription
        export ARM_RESOURCE_PROVIDER_REGISTRATIONS=none
        export ARM_OIDC_AZURE_SERVICE_CONNECTION_ID="$AZURESUBSCRIPTION_SERVICE_CONNECTION_ID"
        # OIDC token: AzureCLI@2 exposes it as idToken when addSpnToEnvironment is true (NOT run yet).
        # Alternative per HashiCorp: env SYSTEM_ACCESSTOKEN: $(System.AccessToken) instead of this line.
        export ARM_OIDC_TOKEN="$idToken"
        terraform init -input=false -backend-config=backend.hcl
        terraform plan -input=false -var "subscription_id=$ARM_SUBSCRIPTION_ID" -var "suffix=$(suffix)"</code></pre>
<div class="out">khoá cấp cao: trigger, pool, variables, steps
các bước: TerraformInstaller@1, AzureCLI@2
task: AzureCLI@2 | azureSubscription: sc-labflow-iac | addSpnToEnvironment: true
shellcheck inlineScript → thoát 0 (không cảnh báo)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps và không có Terraform azurerm) — trên máy bạn, cần thấy:</strong> khi service connection <code>sc-labflow-iac</code> (kiểu workload identity federation, tạo ở bài 9.4) đã có và danh tính của nó được gán Storage Blob Data Contributor (container tfstate) cùng Contributor (resource group đích), pipeline chạy xong bước <code>terraform plan</code> mà <strong>không</strong> có biến nào chứa client secret trong Pipeline variables. Cả phần cấp token OIDC (<code>ARM_OIDC_TOKEN</code>) cũng chưa được thử. <strong>Đạt khi:</strong> log hiện "Terraform has been successfully initialized" và bảng plan; tìm trong cả log lẫn mục Variables không thấy chuỗi bí mật nào.</p></div>
<p>Ở đây dùng các biến môi trường <code>ARM_USE_OIDC</code>, <code>ARM_USE_AZUREAD</code>, <code>ARM_CLIENT_ID</code>, <code>ARM_TENANT_ID</code>, <code>ARM_SUBSCRIPTION_ID</code> và <code>ARM_OIDC_AZURE_SERVICE_CONNECTION_ID</code>, đúng các tên trang backend azurerm của HashiCorp nêu cho kịch bản Azure DevOps; trang ấy cũng nói với tác vụ AzureCLI/AzurePowerShell thì ID service connection được tự đặt trong biến <code>AZURESUBSCRIPTION_SERVICE_CONNECTION_ID</code>. Tên biến <code>servicePrincipalId</code>, <code>tenantId</code> và <code>idToken</code> do tác vụ <code>AzureCLI@2</code> cấp khi bật <code>addSpnToEnvironment</code>. Riêng <code>ARM_OIDC_TOKEN</code>: chỉ đặt ID service connection thì Terraform chưa chắc có token OIDC để trao đổi, nên script đưa token của tác vụ vào bằng <code>export ARM_OIDC_TOKEN="$idToken"</code>; cách khác theo trang HashiCorp là đặt <code>SYSTEM_ACCESSTOKEN: $(System.AccessToken)</code> trong <code>env:</code> của bước. <strong>Phần token này chưa được kiểm trên pipeline thật</strong> (đã lập luận theo tài liệu, không chạy): nếu <code>init</code> báo lỗi về OIDC token, đối chiếu mục Azure DevOps của trang backend azurerm rồi thử cách còn lại. Provider azurerm cũng có trang hướng dẫn OIDC riêng cho Azure DevOps — đọc bản mới nhất ở link-card cuối bài trước khi dùng cho dự án thật, vì tên tùy chọn có thể đổi giữa các phiên bản.</p>
<p>Biến thể thứ ba: agent tự dựng (self-hosted) chạy trên máy ảo Azure, dùng <strong>managed identity</strong> của máy ảo đó (<code>use_msi</code>, bài 2.3): không token nào qua tay ai. Biến thể thứ tư là dùng phiên <code>az login</code> của chính bạn (trang backend gọi là "for local development cycle"; tên tham số tuỳ phiên bản, xem trang backend) — chỉ dành cho máy dev, vì phiên đăng nhập gắn với người, không với việc.</p>

<h3>Máy kiểm backend (mô phỏng): bắt lỗi trước khi commit</h3>
<p>Một thói quen tốt cho intern: trước khi commit, dò <code>backend "azurerm"</code> xem có dán khoá vào mã không. Dưới đây là <strong>mô phỏng</strong>, không phải Terraform: một script Node đọc đúng hai tệp của bài (<code>versions.tf</code> đúng, <code>backend-sai.tf</code> cố ý sai) và áp quy tắc từ trang backend azurerm (Entra ID khuyến nghị; access key/SAS/client secret không khuyến nghị). Nó <em>bỏ qua</em> mọi giá trị truyền bằng <code>-backend-config</code> hoặc biến môi trường — nên một khoá dán trong <code>backend.hcl</code> hay biến CI nó không thấy; công cụ quét bí mật như gitleaks (khoá DevSecOps sẽ học kỹ) mới là lưới thứ hai.</p>
<pre><code class="language-text"># WRONG on purpose: a demo for the checker, never use this
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstate1234"
    container_name       = "tfstate"
    key                  = "terraform.tfstate"
    access_key           = "FAKE-KEY-DEMO-ONLY"
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải terraform thật) — quy tắc theo trang backend azurerm của HashiCorp

versions.tf: backend azurerm có 1 tham số: use_azuread_auth
  ✓ không phát hiện vấn đề

backend-sai.tf: backend azurerm có 5 tham số: resource_group_name, storage_account_name, container_name, key, access_key
  ✗ access_key viết thẳng trong mã (lộ vào Git; cách này ghi "không khuyến nghị")
  ✗ key quá chung chung — hai môi trường sẽ đè state của nhau</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán <code>access_key</code> vào backend cho "chạy được đã".</strong> Chìa khoá tài khoản cho toàn quyền đọc/ghi mọi blob trong storage account, không phân biệt ai dùng, không có MFA. Dán vào <code>.tf</code> là đưa nó vào lịch sử Git vĩnh viễn (xoá commit sau cũng còn trong bản clone của người khác). Cách tránh: <code>use_azuread_auth = true</code>, tắt hẳn chìa khoá chung trên storage account (như lệnh bootstrap), và gán role cho danh tính cần dùng. Nếu lỡ commit: xoay (<em>regenerate</em>) chìa khoá ngay, rồi mới dọn lịch sử.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Contributor ở subscription nhưng <code>init</code> vẫn báo 403.</strong> Contributor là role tầng quản trị; đọc/ghi blob bằng Entra ID cần role <em>data</em>. Cách tránh: gán thêm Storage Blob Data Contributor cho đúng danh tính, đúng phạm vi (container tfstate là hẹp nhất), và chờ vài phút cho role có hiệu lực.</p></div>

<h3>Góc kẻ xấu: state là kho báu, và chìa khoá sống lâu là điểm yếu</h3>
<p><strong>State chứa bí mật dạng chữ thường</strong> (mật khẩu CSDL sinh ra, chuỗi kết nối…); bài <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4</a> đã cho xem tận mắt và cách dùng tham số write-only. Hệ quả cho Azure: ai có Storage Blob Data <em>Reader</em> trên container tfstate cũng đọc được những bí mật đó. Vì vậy container state phải riêng, quyền đọc state coi như quyền đọc bí mật.</p>
<p><strong>Chìa khoá yếu, sống lâu là cánh cửa.</strong> Trong sự cố Midnight Blizzard, Microsoft (MSRC, 01/2024) công bố kẻ tấn công vào được hệ thống qua một tài khoản thử nghiệm cũ không bật xác thực đa yếu tố (MFA). Bài học cho IaC: client secret trong pipeline và chìa khoá storage account đều là loại "tài khoản thử nghiệm" ấy — ít người nhớ, không MFA, sống mãi. Phòng: danh tính ngắn hạn (OIDC/managed identity), quyền hẹp, và chủ sở hữu rõ ràng. Đọc bản gốc ở link-card MSRC; tôi không thêm chi tiết ngoài bài của họ.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu xoá nhầm container tfstate?</strong> Lệnh bootstrap bật <em>hai</em> soft delete riêng: <code>--enable-container-delete-retention</code> cho container và <code>--enable-delete-retention</code> cho blob, nên container bị xoá còn khôi phục được trong thời hạn giữ (14 ngày theo lệnh trên); nếu bạn chỉ bật cờ của blob thì xoá container là mất hết, vì cờ blob không cứu container. Không bật gì thì mất, và Terraform "quên" tài nguyên đang chạy — mô tả đúng nỗi đau của bài 11.4. Đây là lý do state nằm ở resource group riêng và thêm khoá <em>CanNotDelete</em> (bài 1.3).</li>
<li><strong>Nếu hai người dùng cùng <code>key</code>?</strong> Họ ghi đè state của nhau, khoá chỉ chặn <em>đồng thời</em>, không chặn <em>nhầm chỗ</em>. Đặt quy ước <code>key</code> = <code>dự-án/môi-trường/terraform.tfstate</code>.</li>
<li><strong>Nếu mạng công ty chặn storage account?</strong> Khi storage firewall hay private endpoint bật (bài 3.2), máy ngoài mạng nhận lỗi từ chối; agent pipeline phải nằm trong mạng được phép. Trang Microsoft Learn khuyên dùng firewall/service endpoint/private endpoint cho production.</li>
<li><strong>Nếu apply hỏng giữa chừng?</strong> State có thể lệch thực tế; chạy lại <code>plan</code>, đọc kỹ, và nếu cần lấy bản state cũ từ phiên bản blob (versioning). Đừng sửa tay blob.</li>
</ul>

<h3>Với cuongthai.com: có cần Terraform không?</h3>
<p>cuongthai.com chạy một VPS với Docker Compose, deploy bằng script <code>deploy-nha.sh</code>, bí mật ở <code>.env</code> trên VPS. Hạ tầng "dựng tay + script" đó <strong>vẫn đủ</strong> khi chỉ một người vận hành và dựng lại máy là việc hiếm. Terraform bắt đầu đáng khi có một trong ba dấu hiệu: (1) từ hai người trở lên cùng sửa hạ tầng — cần một state chung có khoá; (2) bạn phải dựng <em>nhiều bản giống nhau</em> (dev/staging/prod) hoặc dựng lại nhanh sau sự cố; (3) khách hàng đòi truy vết "ai đổi gì" qua Pull Request. Với một VPS, state trên Blob thậm chí là thừa; nó đáng ở LabFlow trên Azure vì có nhiều dịch vụ ràng buộc nhau.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern tuần đầu</strong> thường được quyền Reader hoặc Contributor trên một resource group của khách, <em>không</em> được chạm tfstate. Việc của bạn: mở Pull Request đổi tệp <code>.tf</code>, đọc <code>plan</code> pipeline đính kèm, hỏi khi thấy "destroy" hay "replace" mà không hiểu.</li>
<li>State ở một subscription/resource group riêng của nhóm nền tảng; mỗi môi trường một <code>key</code>, đôi khi mỗi môi trường một storage account.</li>
<li>Pipeline chạy <code>plan</code> trên Pull Request, <code>apply</code> chỉ sau khi người có thẩm quyền duyệt ở environment (bài 9.5, 10.3). Danh tính pipeline dùng federation, không client secret.</li>
<li>Azure Policy chặn cấu hình sai (thiếu tag, bật truy cập công khai); Terraform apply trái policy sẽ bị từ chối — đọc lỗi, đừng tìm cách lách.</li>
<li>Quyền gán cho <em>group</em> trong Entra ID, không gán cho từng người; mọi tài nguyên có tag owner/environment/project để truy chi phí (bài 1.4).</li>
<li>Khách outsourcing hay hỏi truy vết: commit/PR gắn work item của Azure Boards (chương 8), để mỗi thay đổi hạ tầng có người duyệt và lý do.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "State của Terraform nằm ở đâu khi làm nhóm, và vì sao không để trong Git?"</strong><br>Mẫu: để ở backend từ xa (Azure Blob) để mọi người và pipeline dùng chung và có khoá. Không để trong Git vì state chứa bí mật dạng chữ thường và Git không có khoá chống ghi đồng thời. <em>Đào sâu:</em> "Ai đọc được state thì đọc được gì?" — mọi giá trị thuộc tính, kể cả mật khẩu. <em>Lỗi hay gặp:</em> nói "để trong Git cho tiện" hoặc "state chỉ là cache".</p>
<p><strong>2. (Intern/fresher) "Backend azurerm xác thực thế nào, vì sao không dùng access key?"</strong><br>Mẫu: ưu tiên Entra ID (<code>use_azuread_auth</code>) với role Storage Blob Data Contributor; local dùng <code>az login</code>, pipeline dùng OIDC/managed identity. Access key là chìa chung toàn quyền, không truy vết được người dùng. <em>Đào sâu:</em> "Có Contributor rồi sao vẫn 403?" — vì đó là role quản trị, không phải role data. <em>Lỗi hay gặp:</em> nhầm backend và provider xác thực là một.</p>
<p><strong>3. (1–2 năm) "Hai người apply cùng lúc thì chuyện gì xảy ra? Khi nào dùng force-unlock?"</strong><br>Mẫu: người đến sau bị từ chối vì blob state đang bị khoá; xong thì khoá tự trả. force-unlock chỉ khi chắc bên giữ khoá đã chết, dùng đúng LOCK ID. <em>Đào sâu:</em> "Khoá có chặn hai người dùng chung một key nhầm chỗ không?" — không, chỉ chặn đồng thời. <em>Lỗi hay gặp:</em> force-unlock ngay khi thấy lỗi.</p>
<p><strong>4. (3+ năm) "Thiết kế state cho 5 môi trường và 3 nhóm, giảm bán kính thiệt hại?"</strong><br>Mẫu: state tách theo thành phần × môi trường (key riêng), prod ở storage account/subscription riêng với quyền hẹp hơn, versioning + soft delete + khoá CanNotDelete, private endpoint, pipeline dùng federation theo từng môi trường. <em>Đào sâu:</em> "Một state khổng lồ có gì sai?" — plan chậm, một lỗi ảnh hưởng tất cả, khó phân quyền. <em>Lỗi hay gặp:</em> một state cho mọi thứ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy bootstrap ở trên (đã có ngân sách + cảnh báo từ bài 0.1), ghi lại tên storage account.</li>
<li>Dựng thư mục <code>labflow-tf</code> với bốn tệp <code>versions.tf</code>, <code>variables.tf</code> (ba biến: <code>subscription_id</code>, <code>location</code>, <code>suffix</code>), <code>main.tf</code>, <code>backend.hcl</code>; chạy <code>terraform fmt -check</code> rồi <code>init -backend-config=backend.hcl</code>.</li>
<li>Chạy <code>plan</code>, <code>apply</code>, rồi dùng <code>az storage blob list</code> thấy blob state.</li>
<li>Mở hai cửa sổ terminal, chạy <code>apply</code> ở cả hai gần như cùng lúc (thêm một thay đổi tag để có việc), ghi lại thông báo của bên chậm.</li>
<li><strong>Dọn:</strong> <code>terraform destroy</code>, rồi chạy hai lệnh dọn dưới đây để không tốn tiền.</li>
</ol>
<pre><code class="language-bash">az group delete --name rg-labflow-dev --yes
az group delete --name rg-tfstate --yes</code></pre>
<p><strong>Đạt khi:</strong> bạn thấy blob <code>labflow/dev/terraform.tfstate</code> trước khi dọn, thấy thông báo khoá ở bước 4, và <code>az group list --query "[?starts_with(name,'rg-')].name"</code> sau cùng không còn <code>rg-tfstate</code> hay <code>rg-labflow-dev</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">backend (nơi cất state)</span><span class="v">chỗ Terraform đọc/ghi tệp state; ở đây là Blob Storage.</span></div>
<div class="kv"><span class="k">provider (bộ nối dịch vụ)</span><span class="v">plugin nói chuyện với một nền tảng; <code>azurerm</code> nói chuyện với ARM.</span></div>
<div class="kv"><span class="k">state locking (khoá state)</span><span class="v">chặn hai lần ghi state cùng lúc; người sau bị từ chối.</span></div>
<div class="kv"><span class="k">partial configuration (cấu hình từng phần)</span><span class="v">để trống backend trong mã, truyền giá trị lúc init bằng <code>-backend-config</code>.</span></div>
<div class="kv"><span class="k">Storage Blob Data Contributor</span><span class="v">role "data" cho đọc/ghi blob bằng Entra ID; khác Contributor tầng quản trị.</span></div>
<div class="kv"><span class="k">OIDC / workload identity federation (liên kết danh tính tải công việc)</span><span class="v">pipeline đổi token ngắn hạn lấy quyền, không lưu secret.</span></div>
<div class="kv"><span class="k">versioning / soft delete (phiên bản / xoá mềm)</span><span class="v">giữ lại bản blob cũ hoặc đã xoá để khôi phục.</span></div>
<div class="kv"><span class="k">lease (thuê có thời hạn)</span><span class="v">cơ chế Blob giữ một blob cho một bên ghi trong thời gian nhất định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>State trên Azure nằm ở storage account → container → blob, trong resource group riêng, tắt truy cập công khai, bật versioning và soft delete.</li>
<li>Backend và provider là hai chuyện xác thực tách biệt; backend cần role data Storage Blob Data Contributor, Contributor không đủ.</li>
<li>Entra ID là cách khuyến nghị; access key, SAS token, client secret đều "không khuyến nghị" cho dự án mới.</li>
<li>Khối backend không dùng được biến: để trống trong mã, truyền <code>-backend-config</code> lúc init, mỗi môi trường một <code>key</code>.</li>
<li>Khoá chặn hai lần ghi đồng thời, không chặn dùng nhầm key; <code>force-unlock</code> chỉ khi chắc bên giữ đã chết.</li>
<li>Pipeline dùng OIDC/managed identity thay secret; state chứa bí mật nên quyền đọc state cũng là quyền đọc bí mật.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/azurerm" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Terraform — backend azurerm</span><span class="lc-sub">Mọi tham số xác thực, biến môi trường ARM_*, ví dụ Azure DevOps và role cần có.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/developer/terraform/store-state-in-azure-storage" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Microsoft Learn — Lưu state Terraform trong Azure Storage</span><span class="lc-sub">Các bước tạo storage account/container và lưu ý bảo mật cho production.</span></span></a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">🧩</span><span class="lc-body"><span class="lc-title">Registry — provider azurerm</span><span class="lc-sub">Tài liệu từng tài nguyên và hướng dẫn xác thực (Azure CLI, OIDC) theo phiên bản mới nhất.</span></span></a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Bản gốc sự cố tài khoản thử nghiệm không MFA mà mục "Góc kẻ xấu" nhắc.</span></span></a>
<p>Xem tiếp: <a href="/courses/azure-devops/learn?lessonSlug=azd-10-3-pipeline-iac">bài 10.3</a> chạy Terraform/Bicep từ Azure Pipelines có duyệt; <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">bài 10.1</a> (Bicep, không state); <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a> (service connection không bí mật); <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a> (RBAC). Khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn) sẽ học kỹ Terraform: module, workspace, kiểm thử.</p>
</div>
`,
    },
    {
      title: "10.3 — Running Bicep or Terraform from Azure Pipelines with approval|||10.3 — Chạy Bicep hoặc Terraform từ Azure Pipelines có duyệt",
      slug: "azd-10-3-pipeline-iac",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa Bicep và Terraform vào Azure Pipelines: plan/what-if trên PR, apply đúng bản plan đã duyệt ở environment, tách danh tính chỉ-đọc và ghi, và Azure Policy chặn cấu hình sai.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Infrastructure as Code on Azure</span>
<h2>Infrastructure goes through an approval gate too: plan on the PR, apply only after someone says yes, and policy that blocks bad configuration</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 16:33 · 20:28 · 24:34</strong>, the video says: an environment with approval is enough to lock Apply.<br><strong>Correct:</strong> the environment approval guards only the job that names it; another job in a PR can still use the Apply connection. Also put a <strong>Branch control</strong> check on the <code>sc-labflow-apply</code> service connection.</li><li><strong>At 16:24</strong>, the video says: the Plan identity is read-only, so a hijacked PR cannot write.<br><strong>Correct:</strong> with Terraform the Plan identity can still write the state blob (to take the state lock), so it needs protection too.</li></ul></div>
<p class="lead">Lesson 10.1 gave you Bicep and lesson 10.2 gave you Terraform with state in Blob Storage. Both have only run from your own machine so far. This lesson puts them into <strong>Azure Pipelines</strong> the way real teams do it: opening a Pull Request (PR) only <em>previews</em> the change (plan or what-if), merging <em>applies</em> it, and only after an authorized person approves at an environment, while <strong>Azure Policy</strong> stands at Azure's door and blocks bad configuration no matter who sends the request. You will be able to read a three-stage IaC pipeline, explain why you must apply <em>exactly the plan that was approved</em>, separate the "look" permission from the "change" permission, and answer the interview question "who may change production infrastructure, and how".</p>

<h3>First week of OJT: you edit one line and a database disappears (hypothetical scenario)</h3>
<p>In your first week on a client project, your mentor says: "change the App Service plan SKU from B1 to B2". You edit one line in the IaC file, push, and open a PR. If the team's pipeline is a single "run everything" button, that line reaches production the moment it merges, together with everything else in the code that you have not read. If the pipeline is designed properly, you see a <strong>plan</strong> in the PR: "1 to change, 0 to destroy". Someone else reads it, merges, and an authorized person clicks approve before anything touches production. This lesson teaches you to build the second design, and to notice when a plan contains the word <code>delete</code> that you never meant to write.</p>

<h3>Analogy: renovating a building with a permit</h3>
<p>To knock down a wall in an occupied building you do not just show up with a hammer. First an engineer draws a <strong>simulation of "what it looks like afterwards, which walls are removed"</strong> (that is plan / what-if) and pins it on the notice board for everyone to read (that is the PR). When the drawing is accepted, <strong>the building management signs a permit</strong> (that is approval at the environment). The builders work from <em>exactly the signed drawing</em>, not any other (apply the approved plan). And the <strong>city fire code</strong> (Azure Policy) does not depend on who builds: whoever it is, however they do it, a violation is stopped at the gate.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">cloud-aws 11.2</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4</a>: the init/plan/apply loop, state as the file linking code to real resources, and the state lock that stops two writes from overlapping. This lesson does not teach them again.</p></div>
<p><strong>Foundations from earlier lessons of this course</strong> (they are taught in depth there; this lesson only uses them): <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">10.1</a> (what-if, Incremental/Complete, Bicep has no state), <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a> (state in Blob, OIDC authentication), <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a> (secretless service connections), <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a> (environments, approvals, deployment jobs), <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a> (branch policy, build validation). This lesson <em>assembles</em> them into a gated assembly line and teaches what is new: applying exactly the approved plan, splitting identities by permission, and Azure Policy.</p>

<h3>The picture: one assembly line, two previews, one approval</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · on the PR</span><span class="lz-t">Static checks</span><span class="lz-d">Formatting, syntax, validate. No Azure login needed, so nothing to leak.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · on the PR</span><span class="lz-t">Read-only plan / what-if</span><span class="lz-d">An identity that can only look. The result is attached to the PR/run for reviewers to read.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · after merge</span><span class="lz-t">Plan again on main</span><span class="lz-d">The code on main may differ from the PR (someone else merged first). This NEW plan is the one that gets approved.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · gate</span><span class="lz-t">Approval at the environment</span><span class="lz-d">An authorized person reads the plan on main, then approves or rejects.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · apply</span><span class="lz-t">Apply the approved plan</span><span class="lz-d">The identity with write access appears only at this step. Azure Policy still checks every request that reaches ARM.</span></div>
</div>
<table>
<thead><tr><th>Task</th><th>AWS</th><th>Azure (this lesson)</th></tr></thead>
<tbody>
<tr><td>Preview a change</td><td><code>terraform plan</code>; CloudFormation has change sets</td><td><code>terraform plan</code>; Bicep has <code>az deployment group what-if</code></td></tr>
<tr><td>Trigger on a PR</td><td>GitHub Actions <code>pull_request</code>, or an AWS CI service</td><td>Azure Repos: the "Build validation" branch policy (lesson 8.2); GitHub/Bitbucket: the <code>pr:</code> key</td></tr>
<tr><td>Approval gate before writing</td><td>GitHub environment with reviewers (lesson ga-9-4 of the GitHub Actions course)</td><td>Environment + Approvals and checks (lesson 9.5)</td></tr>
<tr><td>Pipeline identity</td><td>OIDC role (cloud-aws 1.6)</td><td>service connection with workload identity federation (lesson 9.4)</td></tr>
<tr><td>Block bad configuration at the provider's door</td><td>AWS Config rules (audit, evaluated afterwards), CloudFormation Hooks/Guard (block at create time), SCP (blocks only by action and by who)</td><td><strong>Azure Policy</strong> (deny/audit right at ARM) — a rough equivalent, not 1:1</td></tr>
</tbody>
</table>
<p>The GitHub Actions course already has a lesson on <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">environments and people as a control</a>; the cloud-aws course will have a Terraform-in-CI lesson (12.3, currently only an outline marked "in progress", so it cannot be studied yet). The idea is the same; only the names and the place you configure it differ.</p>

<h3>Terraform template: three stages, Validate, Plan, Apply</h3>
<p>Below is the whole <code>azure-pipelines-terraform.yml</code>. Read it stage by stage; you do not need to memorize the syntax (stage/job/step syntax is in lesson 9.2). It reuses what you built in 10.2: the <code>terraform/labflow</code> folder, <code>backend.hcl</code>, the two variables <code>subscription_id</code> and <code>suffix</code>, and the way to obtain the <code>ARM_*</code> variables from the service connection.</p>
<pre><code class="language-yaml"># Azure Repos Git: pull request chạy qua branch policy "Build validation" (bài 8.2), không qua khoá pr:
trigger:
  branches:
    include:
      - main
  paths:
    include:
      - terraform/*

pool:
  vmImage: ubuntu-latest

variables:
  - name: tfDir
    value: terraform/labflow
  - name: suffix
    value: abc123

stages:
  - stage: Validate
    jobs:
      - job: ValidateJob
        steps:
          - task: TerraformInstaller@1
            displayName: install Terraform
            inputs:
              terraformVersion: 1.5.7
          - script: |
              set -euo pipefail
              terraform fmt -check -recursive
              terraform init -backend=false -input=false
              terraform validate
            displayName: fmt + validate (không cần đăng nhập Azure)
            workingDirectory: $(tfDir)

  - stage: Plan
    dependsOn: Validate
    jobs:
      - job: PlanJob
        steps:
          - task: TerraformInstaller@1
            displayName: install Terraform
            inputs:
              terraformVersion: 1.5.7
          - task: AzureCLI@2
            name: plan
            displayName: terraform plan (danh tính chỉ-đọc)
            inputs:
              azureSubscription: sc-labflow-plan
              scriptType: bash
              scriptLocation: inlineScript
              addSpnToEnvironment: true
              inlineScript: |
                set -euo pipefail
                # shellcheck source=/dev/null
                source "$SCRIPTS_DIR/arm-env.sh"
                cd "$TF_DIR"
                terraform init -input=false -backend-config=backend.hcl
                if terraform plan -input=false -lock-timeout=60s -detailed-exitcode -out=tfplan -var "subscription_id=$ARM_SUBSCRIPTION_ID" -var "suffix=$SUFFIX"; then
                  code=0
                else
                  code=$?
                fi
                case "$code" in
                  0) echo "##vso[task.setvariable variable=hasChanges;isOutput=true]false" ;;
                  2) echo "##vso[task.setvariable variable=hasChanges;isOutput=true]true" ;;
                  *) exit "$code" ;;
                esac
                { echo '&#96;&#96;&#96;text'; terraform show -no-color tfplan; echo '&#96;&#96;&#96;'; } &gt; plan-summary.md
                echo "##vso[task.uploadsummary]$PWD/plan-summary.md"
            env:
              TF_DIR: $(Build.SourcesDirectory)/$(tfDir)
              SCRIPTS_DIR: $(Build.SourcesDirectory)/scripts
              SUFFIX: $(suffix)
          - publish: $(Build.SourcesDirectory)/$(tfDir)/tfplan
            artifact: tfplan
            displayName: lưu bản plan (chỉ khi không phải PR)
            condition: and(succeeded(), ne(variables['Build.Reason'], 'PullRequest'))

  - stage: Apply
    dependsOn: Plan
    lockBehavior: sequential
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'), ne(variables['Build.Reason'], 'PullRequest'), eq(dependencies.Plan.outputs['PlanJob.plan.hasChanges'], 'true'))
    jobs:
      - deployment: ApplyJob
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - download: current
                  artifact: tfplan
                - task: TerraformInstaller@1
                  displayName: install Terraform
                  inputs:
                    terraformVersion: 1.5.7
                - task: AzureCLI@2
                  displayName: terraform apply đúng bản plan đã duyệt
                  inputs:
                    azureSubscription: sc-labflow-apply
                    scriptType: bash
                    scriptLocation: inlineScript
                    addSpnToEnvironment: true
                    inlineScript: |
                      set -euo pipefail
                      # shellcheck source=/dev/null
                      source "$SCRIPTS_DIR/arm-env.sh"
                      cd "$TF_DIR"
                      terraform init -input=false -backend-config=backend.hcl
                      terraform apply -input=false "$PLAN_FILE"
                  env:
                    TF_DIR: $(Build.SourcesDirectory)/$(tfDir)
                    SCRIPTS_DIR: $(Build.SourcesDirectory)/scripts
                    PLAN_FILE: $(Pipeline.Workspace)/tfplan/tfplan</code></pre>
<p>The helper file <code>scripts/arm-env.sh</code> is lesson 10.2's way to turn the service connection token into the <code>ARM_*</code> environment variables Terraform expects (split out so both stages share it):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Được "source" từ bước AzureCLI@2 có addSpnToEnvironment: true (xem bài 10.2).
# Các biến servicePrincipalId, tenantId, idToken do tác vụ cung cấp trong shell của bước đó.
export ARM_USE_OIDC=true
export ARM_USE_AZUREAD=true
export ARM_CLIENT_ID="&#36;{servicePrincipalId:?thiếu servicePrincipalId}"
export ARM_TENANT_ID="&#36;{tenantId:?thiếu tenantId}"
export ARM_OIDC_TOKEN="&#36;{idToken:?thiếu idToken}"
ARM_SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
export ARM_SUBSCRIPTION_ID
# Danh tính chỉ có quyền ở resource group nên không đăng ký được resource provider cấp subscription
export ARM_RESOURCE_PROVIDER_REGISTRATIONS=none</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and no Azure Pipelines agent) — on your machine you should see:</strong> after creating a pipeline from this file, a PR runs the two stages Validate and Plan, and the Apply stage shows as "Skipped". The run summary page has the plan attached by <code>uploadsummary</code>. After the merge, the Apply stage appears and stops in a waiting-for-approval state. <strong>Done when:</strong> you can point out which stages run on a PR, which only run after a merge, and where the pipeline is waiting for a human.</p></div>
<p>The authoring machine can check this YAML file at the syntax level and run <code>shellcheck</code> on each bash snippet inside it (extracted with js-yaml). This is real output; it proves the YAML parses and the bash has no syntax problems, but it does <em>not</em> prove the pipeline works on Azure:</p>
<div class="out">== azure-pipelines-terraform.yml
khoá cấp cao: trigger, pool, variables, stages
stage Validate: dependsOn=(không) | job ValidateJob
stage Plan: dependsOn=Validate | job PlanJob
  inlineScript stage Plan -&gt; shellcheck: không lỗi (exit 0)
stage Apply: dependsOn=Plan | deployment ApplyJob -&gt; environment labflow-iac-prod
  inlineScript stage Apply -&gt; shellcheck: không lỗi (exit 0)
== azure-pipelines-bicep.yml
khoá cấp cao: trigger, pool, variables, stages
stage WhatIf: dependsOn=(không) | job WhatIfJob
  inlineScript stage WhatIf -&gt; shellcheck: không lỗi (exit 0)
stage Deploy: dependsOn=WhatIf | deployment DeployJob -&gt; environment labflow-iac-prod
  inlineScript stage Deploy -&gt; shellcheck: không lỗi (exit 0)</div>

<h3>Reading the parts that matter</h3>
<ul>
<li><strong>The Validate stage has no service connection.</strong> <code>fmt -check</code>, <code>init -backend=false</code> and <code>validate</code> only need to read the code files (and download the provider from the registry), not Azure permissions. If a job does not need permission, do not grant it: a stranger's PR reaching this point still has nothing to steal.</li>
<li><strong>Plan uses <code>-detailed-exitcode</code>.</strong> Per HashiCorp's <code>terraform plan</code> page: exit 0 means no changes, 1 means error, 2 means changes are present. The script treats code 2 as "normal, there is work to do" and records it in the output variable <code>hasChanges</code> using the logging command <code>##vso[task.setvariable ...;isOutput=true]</code> (logging commands page). The Apply stage reads it through <code>dependencies.Plan.outputs['PlanJob.plan.hasChanges']</code>, so a plan with nothing to do never asks for a pointless approval. The word <code>plan</code> in the expression is the <code>name:</code> of the AzureCLI step.</li>
<li><strong><code>uploadsummary</code> puts the plan on the run page.</strong> The command <code>##vso[task.uploadsummary]</code> takes the path of a Markdown file (UTF-8 or ASCII) to attach to the run summary. Reviewers do not have to open a long log.</li>
<li><strong>Publish <code>tfplan</code> only when it is not a PR.</strong> HashiCorp's plan page warns that sensitive data in a plan, even if hidden on screen, is saved in <em>cleartext</em> in the plan file. A PR artifact may be visible to many people, so the plan "for applying" is produced only on main.</li>
<li><strong>Apply is a <code>deployment</code> job with an <code>environment</code>.</strong> The environment <code>labflow-iac-prod</code> carries Approvals and checks (lesson 9.5). The job starts only after approval. Per the deployment jobs page, a deployment job does <em>not clone the code automatically</em>, hence <code>checkout: self</code> (needed for <code>.terraform.lock.hcl</code> and <code>backend.hcl</code>), and the run's artifacts are downloaded in the deploy step (the file spells out <code>download: current</code> for readability).</li>
<li><strong>The Apply stage condition packs four ideas</strong>: everything before succeeded, the branch is <code>refs/heads/main</code>, the run is not a PR, and the plan has changes. A PR build has a <code>Build.SourceBranch</code> shaped like <code>refs/pull/{number}/merge</code> (build variables page), so the branch condition already excludes PRs; the <code>ne(...'PullRequest')</code> line is a second safety wire.</li>
<li><strong><code>lockBehavior: sequential</code></strong> asks "what if two runs reach this gate". The approvals page describes Exclusive lock as an environment check, and <code>lockBehavior</code> picks <code>runLatest</code> (the default: only the latest run gets the lock) or <code>sequential</code> (one run at a time). You must also enable the Exclusive lock check on the environment for the lock to take effect. The real safety net is still Terraform's state lock (lesson 10.2).</li>
</ul>

<h3>Who runs when: a simulation that reads the YAML above</h3>
<p>Conditions are easy to misread, so a small program reads the two YAML files of this lesson and answers "for a PR, for a push to main, for a manual run on another branch, which stages run". This is a <strong>simulation</strong>, not real Azure Pipelines: it only understands the functions <code>and/or/eq/ne/not/succeeded</code>, <code>variables[...]</code> and <code>dependencies.…outputs[...]</code>, and it ignores running real steps, failures mid-way and real approvals (rules follow Microsoft's conditions and expressions pages).</p>
<div class="out">MÔ PHỎNG (không phải Azure Pipelines thật) — quy tắc theo learn.microsoft.com/azure/devops/pipelines/process/conditions và /process/expressions
Giữ: thứ tự dependsOn, hàm and/or/eq/ne/not/succeeded, variables[...] và dependencies.&lt;stage&gt;.outputs[...]. BỎ QUA: chạy bước thật, lỗi giữa chừng, so sánh chuỗi chi tiết, phê duyệt thật.

##### azure-pipelines-terraform.yml
-- PR vào main
   Validate  CHẠY
   Plan      CHẠY
   Apply     BỎ QUA
-- push lên main, plan có thay đổi
   Validate  CHẠY
   Plan      CHẠY
   Apply     CHẠY, nhưng dừng chờ duyệt ở environment labflow-iac-prod
-- push lên main, plan không đổi gì
   Validate  CHẠY
   Plan      CHẠY
   Apply     BỎ QUA
-- chạy tay trên nhánh feature/x
   Validate  CHẠY
   Plan      CHẠY
   Apply     BỎ QUA

##### azure-pipelines-bicep.yml
-- PR vào main
   WhatIf    CHẠY
   Deploy    BỎ QUA
-- push lên main, plan có thay đổi
   WhatIf    CHẠY
   Deploy    CHẠY, nhưng dừng chờ duyệt ở environment labflow-iac-prod
-- push lên main, plan không đổi gì
   WhatIf    CHẠY
   Deploy    CHẠY, nhưng dừng chờ duyệt ở environment labflow-iac-prod
-- chạy tay trên nhánh feature/x
   WhatIf    CHẠY
   Deploy    BỎ QUA</div>
<p>Two things are worth noticing. One: on the Terraform side, a plan with "nothing to do" makes Apply get skipped (thanks to <code>hasChanges</code>). Two: on the Bicep side, a what-if with "nothing to do" still runs Deploy because the Bicep template has no plan file to measure "are there changes"; to avoid that you would have to parse the what-if result yourself, or accept it because Incremental is idempotent. Read "idempotent" precisely: re-running neither adds nor deletes resources outside the template, but it still <strong>overwrites properties back to the template, including settings someone hand-edited in the portal</strong>. So a "no changes" Deploy can still silently revert a manual edit.</p>

<h3>Apply exactly the approved plan: see it yourself, no Azure needed</h3>
<p>This is the core of "approval": what the approver read must be what gets applied. Terraform can save a plan to a file (<code>-out</code>) and later <code>apply</code> that file without recomputing. You can try it right now on your machine, with no Azure account, using the built-in <code>terraform_data</code> resource (Terraform 1.4 or later). The code:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "db_sku" {
  type    = string
  default = "B_Standard_B1ms"
}

variable "app_version" {
  type    = string
  default = "v1"
}

resource "terraform_data" "app" {
  input = "labflow-app-&#36;{var.app_version}"
}

resource "terraform_data" "postgres" {
  input = var.db_sku
}</code></pre>
<p>Commands to type on your machine (in an empty folder):</p>
<pre><code class="language-bash">mkdir iac-thu &amp;&amp; cd iac-thu
# lưu nội dung main.tf ở trên vào đây, rồi:
terraform init
terraform plan -detailed-exitcode -out=plan-a; echo "exit=$?"
terraform apply plan-a
terraform plan -detailed-exitcode; echo "exit=$?"
terraform plan -var=app_version=v2 -out=plan-b; echo "exit=$?"
terraform apply -auto-approve -var=app_version=v3
terraform apply plan-b</code></pre>
<p>The authoring machine ran exactly this sequence with Terraform 1.5.7 and local state, and the copy below is real output (filtered to the key lines). Measured on the authoring machine (macOS arm64) — yours will differ in side messages, but the exit codes and the error should match:</p>
<div class="out">$ terraform init -input=false -no-color   -&gt; exit 0
  Terraform has been successfully initialized!

--- 1. plan lần đầu: có thay đổi =&gt; exit 2
$ terraform plan -input=false -no-color -detailed-exitcode -out=plan-a   -&gt; exit 2
  Plan: 2 to add, 0 to change, 0 to destroy.

--- 2. apply đúng bản plan đã lưu (không hỏi lại)
$ terraform apply -input=false -no-color plan-a   -&gt; exit 0
  Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

--- 3. plan lần nữa: không còn gì để làm =&gt; exit 0
$ terraform plan -input=false -no-color -detailed-exitcode   -&gt; exit 0
  No changes. Your infrastructure matches the configuration.

--- 4. hai người cùng muốn đổi: A lưu plan, B apply trước
$ terraform plan -input=false -no-color -detailed-exitcode -var=app_version=v2 -out=plan-b   -&gt; exit 2
  Plan: 0 to add, 1 to change, 0 to destroy.
$ terraform apply -input=false -no-color -auto-approve -var=app_version=v3   -&gt; exit 0
  Plan: 0 to add, 1 to change, 0 to destroy.
  Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
  (đến đây state đã đổi sau khi plan-b được tạo)
$ terraform apply -input=false -no-color plan-b   -&gt; exit 1
  Error: Saved plan is stale

--- 5. xoá tài nguyên khỏi mã rồi lưu plan dạng JSON cho cổng kiểm
$ terraform plan -input=false -no-color -detailed-exitcode -out=plan-c   -&gt; exit 2
  Plan: 0 to add, 1 to change, 1 to destroy.
đã ghi plan-xoa.json (rút gọn từ terraform show -json): terraform_data.app=update, terraform_data.postgres=delete</div>
<p>Read three places closely. Step 1 returns exit 2 (there is work), step 3 returns exit 0 (really done, no drift). Most important is step 4: plan-b was saved when <code>app_version</code> was going v1→v2; while it waited for approval, someone else applied v3; when plan-b is brought out to apply, Terraform refuses with <strong>Saved plan is stale</strong> (the plan is out of date). That is a feature, not a bug: the plan the approver read no longer matches reality, so it must not be applied. The fix: run plan again, approve again.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — approving the PR's plan and then applying with a bare <code>terraform apply</code> that has no plan file.</strong> That command computes a new plan at the moment it runs and (in CI, with <code>-auto-approve</code>) applies it right away: what you approved and what gets applied can differ if main changed or someone edited by hand in the portal. The sample above does <em>not</em> need <code>-auto-approve</code>: applying a saved plan file makes Terraform skip the confirmation prompt, so that is the right pattern for CI (the flag is only needed when applying without a file, the very pattern to avoid). How to avoid it: plan on main, save <code>tfplan</code>, apply exactly that <code>tfplan</code>; and remember the plan file holds sensitive data in cleartext, so do not commit it and do not publish it on PRs.</p></div>

<h3>Bicep template: the same line, without a plan file</h3>
<p>Bicep has no state and no "plan file" (lesson 10.1), so the line is shorter: a <code>WhatIf</code> stage runs on both PRs and main, and a <code>Deploy</code> stage runs only after a merge, through the same environment. You reuse <code>infra/main.bicep</code> and <code>infra/main.bicepparam</code> from lesson 10.1.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main
  paths:
    include:
      - infra/*

pool:
  vmImage: ubuntu-latest

variables:
  - name: rg
    value: rg-labflow-dev

stages:
  - stage: WhatIf
    jobs:
      - job: WhatIfJob
        steps:
          - task: AzureCLI@2
            displayName: build + what-if (danh tính chỉ-đọc)
            inputs:
              azureSubscription: sc-labflow-plan
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                az bicep build --file infra/main.bicep --stdout &gt; /dev/null
                az deployment group what-if --resource-group "$RG" --template-file infra/main.bicep --parameters infra/main.bicepparam --validation-level ProviderNoRbac --no-pretty-print | tee whatif.txt
                { echo '&#96;&#96;&#96;text'; cat whatif.txt; echo '&#96;&#96;&#96;'; } &gt; whatif.md
                echo "##vso[task.uploadsummary]$PWD/whatif.md"
            env:
              RG: $(rg)

  - stage: Deploy
    dependsOn: WhatIf
    lockBehavior: sequential
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'), ne(variables['Build.Reason'], 'PullRequest'))
    jobs:
      - deployment: DeployJob
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - task: AzureCLI@2
                  displayName: az deployment group create (Incremental)
                  inputs:
                    azureSubscription: sc-labflow-apply
                    scriptType: bash
                    scriptLocation: inlineScript
                    workingDirectory: $(Build.SourcesDirectory)
                    inlineScript: |
                      set -euo pipefail
                      az deployment group create --resource-group "$RG" --name "$DEPLOY_NAME" --mode Incremental --template-file infra/main.bicep --parameters infra/main.bicepparam
                  env:
                    RG: $(rg)
                    DEPLOY_NAME: labflow-$(Build.BuildId)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and no Bicep CLI) — on your machine you should see:</strong> the what-if step prints a list of changes per resource with the markers Create, Modify, NoChange (or Delete if the code removes a resource); the run summary has the same content. The Deploy stage runs only after the merge and waits for approval. Azure CLI usually installs Bicep on demand; if not, run <code>az bicep install</code>. In the pipeline the what-if output goes through <code>tee</code>, so <code>--no-pretty-print</code> is added (the parameter is listed in <code>az deployment group what-if --help</code>); without it the output carries ANSI colour codes and the text block in the summary page would contain stray characters like <code>[32m</code>. The result then uses the CLI's minimal output format rather than the coloured table; the Create/Modify/NoChange information should still be there but the layout may differ, so compare with what you really get. <strong>Done when:</strong> you open a PR that changes one tag in <code>main.bicep</code> and see exactly one Modify line in the summary, before anything has changed in the resource group.</p></div>
<p>The authoring machine has Azure CLI 2.93.0 but is not signed in, so only <code>--help</code> runs. The real output below shows that the parameters used in the YAML file exist in this CLI version (compare with yours using <code>az deployment group what-if --help</code>):</p>
<div class="out">$ az version (dòng đầu)
2.93.0

$ az deployment group create --help
    --confirm-with-what-if -c                     : Instruct the command to run deployment What-If
                                                    before executing the deployment. It then prompts
                                                    you to acknowledge resource changes before it
                                                    continues.
    --what-if -w                                  : Instruct the command to run deployment What-If.
    --mode                                        : The deployment mode.  Allowed values: Complete,
                                                    Incremental.  Default: Incremental.

$ az deployment group what-if --help
    --validation-level             : The deployment validation level. May be set to "Provider" (the
                                     default), "Template", or "ProviderNoRbac". With a validation
                                     level of "provider", ARM will perform full validation and check
                                     that you have sufficient permission to deploy all resources in
                                     the template. With a validation level of "providerNoRbac", ARM
                                     will perform full validation but only check for read
                                     permissions on each resource. With a validation level of
                                     "template", only static validation will be performed: preflight
                                     and permissions checks will be skipped.  Allowed values:
                                     Provider, ProviderNoRbac, Template.

$ az policy definition create --help
    --mode -m                                                      : The policy definition mode.
                                                                     Default: Indexed.
    --rule --rules                                                 : The policy rule.  Support
                                                                     shorthand-syntax(full value
                                                                     only), json-file and yaml-file.

$ az policy assignment create --help
    --not-scopes                                             : The policy assignment excluded
                                                               scopes.  Support shorthand-syntax,
                                                               json-file and yaml-file. Try "??" to
                                                               show more.
    --enforcement-mode -e                                    : The policy assignment enforcement
                                                               mode.  Allowed values: Default,
                                                               DoNotEnforce, Enroll.  Default:
                                                               Default.</div>
<ul>
<li><code>--validation-level ProviderNoRbac</code>: according to the CLI's own description, ARM validates fully but "only checks read permission" on each resource. The intent here: let a read-only PR identity run what-if. Microsoft's what-if page says the default level (Provider) needs the same permissions as a real deployment, and mentions read access (for example the Reader role) for ProviderNoRbac. Verify this yourself: if the real run fails naming <code>Microsoft.Resources/deployments/whatIf/action</code> (or <code>validate/action</code>), Reader does not include that action; add a custom role containing only those two actions on the dev resource group, rather than Contributor.</li>
<li><code>--confirm-with-what-if</code> (short <code>-c</code>) on <code>az deployment group create</code> runs what-if and then <em>asks</em> whether to continue. Great when you type by hand, but a pipeline has nobody to ask, so the pipeline splits what-if and deploy into two stages with an approval gate between them.</li>
<li><code>--mode Incremental</code> is written explicitly so readers see at once that nothing outside the template gets deleted. <code>Complete</code> is the dangerous mode covered in 10.1.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — with Bicep, what is approved (what-if) and what is applied (create) are two separate calculations.</strong> Between them someone may edit a resource by hand or another deployment may run. Terraform has a plan file and reports "stale"; Bicep's what-if has no equivalent mechanism in this template. To reduce the risk: keep the gap between what-if and approval short, keep <code>lockBehavior: sequential</code>, and lock down hand edits in the portal with RBAC.</p></div>

<h3>Two identities, two levels of permission</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Validate stage</span><span class="lz-v">No service connection. Nothing to lose.</span></div>
<div class="lz-layer"><span class="lz-k">Plan / WhatIf — <code>sc-labflow-plan</code></span><span class="lz-v">Read access (Reader) on the resource group; for Terraform also the data role <strong>Storage Blob Data Contributor</strong> on the state container, because plan takes the state lock by writing to the blob (lesson 10.2). With <code>-lock=false</code> read access is enough but you lose the lock. If <code>terraform plan</code> reports missing read permission, Reader on the target resource group is the minimum: read the error carefully (it may need reads at a wider scope, such as subscription information or resource provider registration) and fix exactly that; do not rush to upgrade the Plan identity to Contributor. As with Bicep, verify this in your own environment.</span></div>
<div class="lz-layer"><span class="lz-k">Apply / Deploy — <code>sc-labflow-apply</code></span><span class="lz-v">Contributor on exactly the target resource group, <strong>plus</strong> Storage Blob Data Contributor (or Owner) on exactly the state container, because <code>terraform init</code> and <code>apply</code> use the Entra-authenticated azurerm backend and Contributor has no data-plane rights on blobs (it can neither take the lock nor write the state). The state container usually lives in a separate resource group/storage account, so this role must be assigned separately at container scope; it is not inherited from the target resource group. The approval on the environment does <strong>not</strong> protect this connection: it only gates jobs that declare that environment, and someone who edits the YAML in a PR can call <code>sc-labflow-apply</code> from an ordinary job. So add a <em>Branch control</em> check (<code>refs/heads/main</code>) on the service connection itself (lesson 9.7), and permit only this pipeline to use it.</span></div>
</div>
<p>Why split? Because the pipeline code <em>lives inside the PR</em>. Anyone who opens a PR can edit <code>azure-pipelines.yml</code> or <code>main.tf</code> in their branch, and the PR run will execute that code with the Plan step's identity. If that identity is Contributor, a malicious PR or one mischievous <code>local-exec</code> line is enough to delete a whole resource group before anyone reviews. A read-only identity cannot change any resource even if the code is changed. One gap remains with Terraform: to take the lock, the Plan identity can read <em>and</em> write the state blob, and state holds secrets, so keep PRs to trusted people, keep one container per environment, and keep blob versioning on. This is the <em>least privilege</em> principle you learned for IAM, applied to a pipeline.</p>
<p>One more note: the official description of the Contributor role is that it manages all resources but <em>does not allow assigning roles</em> in Azure RBAC. If your IaC creates role assignments (for example granting a role to an App Service's managed identity), the Apply identity needs a separate permission for that (an RBAC-focused role, limited to exactly that resource group), not Contributor upgraded to Owner.</p>
<p>The same goes for Azure Policy: <code>Microsoft.Authorization/*/write</code> covers policyDefinitions and policyAssignments too, so Contributor <em>cannot</em> create the <code>azurerm_policy_definition</code> and <code>azurerm_resource_group_policy_assignment</code> shown in the Azure Policy section below. Creating policy definitions/assignments needs <strong>Resource Policy Contributor</strong>, or Owner at exactly that scope. Best practice: let a separate pipeline or identity own policy, <em>not</em> the same stack as LabFlow's workload Apply; the <code>policy.tf</code> below is an example for that separate policy pipeline.</p>

<h3>Azure Policy: the gatekeeper stands at Azure, not in the pipeline</h3>
<p>Everything above is discipline <em>of the pipeline</em>. But someone can still bypass the pipeline and create resources in the portal or with <code>az</code>. <strong>Azure Policy</strong> solves that at the Azure Resource Manager (ARM) layer: every request to create/modify a resource, wherever it comes from, is checked against the policies in force at that scope. Remember four concepts (per Microsoft's overview page):</p>
<div class="kv-grid">
<div class="kv"><span class="k">Policy definition</span><span class="v">a rule in JSON: <code>if</code> (a condition on the resource) and <code>then</code> (an effect).</span></div>
<div class="kv"><span class="k">Effect</span><span class="v"><code>deny</code> blocks the request, <code>audit</code> only records "non-compliant" and still allows creation; there are also <code>append</code>, <code>modify</code>, <code>deployIfNotExists</code>, <code>disabled</code> and a few more (see the effects page).</span></div>
<div class="kv"><span class="k">Initiative</span><span class="v">groups several definitions under one goal, also called a policy set.</span></div>
<div class="kv"><span class="k">Assignment</span><span class="v">applies a definition/initiative to a scope: management group, subscription, resource group or resource; children inherit; <code>notScopes</code> excludes parts.</span></div>
</div>
<p>Two sample rules for LabFlow. Rule one: any resource missing the <code>owner</code> tag is denied (mode <code>Indexed</code> is for rules about tags/location, per the definition structure page):</p>
<pre><code class="language-json">{
  "if": {
    "field": "tags['owner']",
    "exists": "false"
  },
  "then": {
    "effect": "deny"
  }
}</code></pre>
<p>Rule two: a storage account must not allow public access to blobs (the field name <code>Microsoft.Storage/storageAccounts/allowBlobPublicAccess</code> is an <em>alias</em>, a stand-in name for the real property; look aliases up in the documentation or with Azure Policy tooling before using them, do not guess):</p>
<pre><code class="language-json">{
  "if": {
    "allOf": [
      {
        "field": "type",
        "equals": "Microsoft.Storage/storageAccounts"
      },
      {
        "field": "Microsoft.Storage/storageAccounts/allowBlobPublicAccess",
        "equals": "true"
      }
    ]
  },
  "then": {
    "effect": "deny"
  }
}</code></pre>
<p>To build it with Terraform, put the rule in <code>azurerm_policy_definition</code> and assign it with <code>azurerm_resource_group_policy_assignment</code>. This file passes <code>terraform fmt -check</code> on the authoring machine (no <code>init</code>, because that needs to download the azurerm provider):</p>
<pre><code class="language-text">resource "azurerm_resource_group" "main" {
  name     = "rg-labflow-dev"
  location = "southeastasia"
}

resource "azurerm_policy_definition" "require_owner_tag" {
  name         = "labflow-require-owner-tag"
  policy_type  = "Custom"
  mode         = "Indexed"
  display_name = "LabFlow: bắt buộc tag owner"
  policy_rule  = file("&#36;{path.module}/policy-tag-owner.rules.json")
}

resource "azurerm_resource_group_policy_assignment" "require_owner_tag" {
  name                 = "labflow-require-owner-tag"
  resource_group_id    = azurerm_resource_group.main.id
  policy_definition_id = azurerm_policy_definition.require_owner_tag.id
  display_name         = "LabFlow: bắt buộc tag owner"
}</code></pre>
<div class="out">terraform fmt -check policy: đúng định dạng (exit 0)
terraform fmt -check tf-demo: đúng định dạng (exit 0)</div>
<p>The authoring machine has no real Azure Policy, but it can <strong>simulate</strong> how a rule is read: the program below reads the two JSON files above together with three resources "about to be created" and shows which rule blocks which. It only understands <code>field/equals/exists/allOf/anyOf/not</code> and the effects <code>deny</code>/<code>audit</code>; it ignores real aliases, mode, parameters, initiatives, assignments and evaluation timing (rules follow Microsoft's policy rule page). The last block shows the difference between <code>deny</code> and <code>audit</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure Policy thật) — quy tắc theo learn.microsoft.com/azure/governance/policy/concepts/definition-structure-policy-rule
Giữ: field/equals/exists/allOf/anyOf/not và effect deny|audit. BỎ QUA: alias thật, mode, tham số, initiative, assignment, effect khác, thời điểm đánh giá.

# policy-tag-owner.rules.json (effect: deny)
  Microsoft.Storage/storageAccounts/stlabflowdemo01: không khớp điều kiện -&gt; cho qua
  Microsoft.Storage/storageAccounts/stlabflowdemo02: không khớp điều kiện -&gt; cho qua
  Microsoft.Web/serverfarms/labflow-dev-plan: KHỚP -&gt; DENY (yêu cầu bị từ chối)

# policy-storage-public.rules.json (effect: deny)
  Microsoft.Storage/storageAccounts/stlabflowdemo01: không khớp điều kiện -&gt; cho qua
  Microsoft.Storage/storageAccounts/stlabflowdemo02: KHỚP -&gt; DENY (yêu cầu bị từ chối)
  Microsoft.Web/serverfarms/labflow-dev-plan: không khớp điều kiện -&gt; cho qua

# policy-tag-owner.rules.json (effect: audit)
  Microsoft.Storage/storageAccounts/stlabflowdemo01: không khớp điều kiện -&gt; cho qua
  Microsoft.Storage/storageAccounts/stlabflowdemo02: không khớp điều kiện -&gt; cho qua
  Microsoft.Web/serverfarms/labflow-dev-plan: KHỚP -&gt; audit (vẫn tạo được, bị ghi là không tuân thủ)</div>
<p>Three layers of blocking, each catching a different kind of mistake:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 — gate inside the pipeline (script, linter)</span><span class="lz-v">Reads the plan before apply and blocks early things like "delete the database". Only works for changes that go through the pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — Azure Policy</span><span class="lz-v">Blocks (deny) or reports (audit) at ARM for every path: portal, CLI, pipeline. Per the effect-deny page, a blocked request returns 403 Forbidden.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 — RBAC and resource locks</span><span class="lz-v">Who may do what (lesson 2.2); delete locks for resources that must never vanish.</span></div>
</div>
<p>An example of Layer 1, so you can see it is simple enough to write yourself. The script reads the JSON produced by <code>terraform show -json</code> and applies this rule set:</p>
<pre><code class="language-json">{
  "protectedTypes": ["azurerm_postgresql_flexible_server", "azurerm_key_vault"],
  "protectedAddresses": ["terraform_data.postgres"],
  "forbidAfter": [
    { "type": "azurerm_storage_account", "attr": "allow_nested_items_to_be_public", "equals": true }
  ]
}</code></pre>
<p>Run the script with two inputs: <code>plan-xoa.json</code> is trimmed from the REAL <code>terraform show -json</code> of step 5 in the demo above (it deletes <code>terraform_data.postgres</code>), and <code>mau-azurerm-plan.json</code> is a <em>hand-written</em> sample following the plan JSON format (the fields <code>resource_changes</code>, <code>change.actions</code>, <code>change.after</code>), not real azurerm output:</p>
<div class="out">CỔNG KIỂM PLAN — script của bài, đọc JSON do "terraform show -json" sinh ra; KHÔNG phải Azure Policy

$ cổng plan-xoa.json
  ✗ terraform_data.postgres: kế hoạch delete trên tài nguyên được bảo vệ
  KẾT QUẢ: CHẶN (1 vi phạm)

$ cổng mau-azurerm-plan.json
  ✗ azurerm_postgresql_flexible_server.main: kế hoạch delete+create trên tài nguyên được bảo vệ
  ✗ azurerm_storage_account.media: allow_nested_items_to_be_public = true
  KẾT QUẢ: CHẶN (2 vi phạm)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — green plan, red apply because of Azure Policy.</strong> Many Policy rules only "speak up" when the real request reaches ARM, that is, at apply time. Do not assume plan or what-if warns about every violation (the documentation you read does not promise that). What to do: read the apply error (it names the blocking policy), fix the code to comply rather than asking for an exclusion; and trial policies in <code>audit</code> mode or with <code>--enforcement-mode DoNotEnforce</code> before turning on <code>deny</code> across a whole subscription, or you may block work that is already running.</p></div>

<h3>Step-by-step: build the real gate on your account</h3>
<p>You need the lab from lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> (an account with a budget + alert, an Azure DevOps organization), the service connection from lesson 9.4, and the environment from lesson 9.5. The Azure Policy part can be done on its own:</p>
<pre><code class="language-bash">az group create --name rg-labflow-iac-lab --location southeastasia --tags owner=cuong environment=lab project=labflow
az policy definition create --name labflow-require-owner-tag --display-name "LabFlow: bat buoc tag owner" --mode Indexed --rules policy-tag-owner.rules.json
RG_ID=$(az group show --name rg-labflow-iac-lab --query id --output tsv)
az policy assignment create --name labflow-require-owner-tag --policy labflow-require-owner-tag --scope "$RG_ID"
# thử tạo một storage account KHÔNG có tag owner (chờ một lúc nếu lệnh vẫn thành công ngay sau khi gán):
az storage account create --resource-group rg-labflow-iac-lab --name "stlabflowpol$RANDOM" --sku Standard_LRS --location southeastasia
# thử lại, lần này có tag:
az storage account create --resource-group rg-labflow-iac-lab --name "stlabflowpol$RANDOM" --sku Standard_LRS --location southeastasia --tags owner=cuong</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first two commands print JSON for the resource group and the policy definition; the assignment command prints assignment JSON pointing at the resource group. Creating a storage account <em>without a tag</em> must fail with a message saying the request was blocked by a policy and naming <code>labflow-require-owner-tag</code> (a 403 error per the effect-deny page). The command with <code>--tags owner=cuong</code> succeeds. After assigning, it may take a while to take effect; if the first attempt still succeeds, wait and try again. <strong>Done when:</strong> you see both: one attempt blocked for the missing tag, one success with the tag.</p></div>
<p>Then the pipeline part, in this order:</p>
<ol>
<li>Prepare what the pipeline identities cannot create themselves. Terraform version: if you cleaned up lesson 10.2, rebuild the state storage and run <code>terraform apply</code> once from your machine, so <code>rg-labflow-dev</code> exists and is in the state; commit <code>.terraform.lock.hcl</code> and the filled-in <code>backend.hcl</code>. Bicep version: create <code>rg-labflow-dev</code> with <code>az group create</code>. Contributor on one resource group cannot create a resource group.</li>
<li>Put <code>azure-pipelines-terraform.yml</code> (or the Bicep version) into the repo in Azure Repos and create a pipeline from the YAML file.</li>
<li>Create the two service connections, read-only and write, as in the "two identities" table (<code>sc-labflow-plan</code>, <code>sc-labflow-apply</code>), granting roles on <code>rg-labflow-dev</code> and the state container only, not the whole subscription. On <code>sc-labflow-apply</code> open Approvals and checks and add <em>Branch control</em> with <code>refs/heads/main</code>.</li>
<li>Create the environment <code>labflow-iac-prod</code>, add an Approvals check with an approver other than yourself (if it is only you, note this as a limitation of the lab; see the option that allows or forbids approvers approving their own runs on the approvals page). Add Exclusive lock.</li>
<li>Add the "Build validation" branch policy on main pointing at this pipeline (lesson 8.2). Open a PR that changes a tag, read the plan in the summary, merge, read the plan on main, approve, watch apply.</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> the PR has a pipeline check running; the Apply stage is "Skipped" on the PR; after the merge, the Apply stage stops waiting for approval, the approver sees the plan summary; after approval, the resource group shows the tag change. <strong>Done when:</strong> you can prove "no change touched Azure before the approver clicked".</p></div>
<p>Remember to <strong>clean up</strong> as soon as you finish so it costs nothing (the variable <code>RG_ID</code> comes from the earlier part; in a new shell, recompute it with <code>az group show</code>):</p>
<pre><code class="language-bash">az policy assignment delete --name labflow-require-owner-tag --scope "$RG_ID"
az policy definition delete --name labflow-require-owner-tag
az group delete --name rg-labflow-iac-lab --yes
# Nếu đã làm phần pipeline: xoá tiếp hai nhóm này, rồi xoá sc-labflow-plan, sc-labflow-apply
# (Project settings &gt; Service connections) cùng danh tính của chúng
az group delete --name rg-labflow-dev --yes
az group delete --name rg-tfstate --yes</code></pre>

<h3>The attacker's corner: the pipeline is where keys concentrate, so it is a target</h3>
<p>A related real incident: <strong>Codecov, 2021</strong>. According to Codecov's official security update page, the Bash Uploader script was modified to send CI environment variables (where secrets live) out, and customers were advised to rotate all CI secrets. The lesson for IaC: a pipeline runs code downloaded from outside, and if it holds long-lived keys (a client secret, a storage account key) then an attacker gets the keys, not just one run. The defenses you already have: use federation (lesson 9.4), a read-only Plan identity so a hijacked run still cannot write, an Apply identity whose service connection only accepts runs from <code>main</code> and whose job waits for approval, pinned versions of tasks/Terraform (the template uses <code>terraformVersion: 1.5.7</code>, not "latest"), and never printing secret values to the log.</p>

<h3>What if…?</h3>
<ul>
<li><strong>Apply dies half-way?</strong> Terraform records what was done in state; running plan again shows the missing part. With Bicep Incremental, re-running is idempotent (it deletes nothing outside the template) but still overwrites hand-edited settings. Do not hand-edit in the portal and forget to record it: the next plan will want to "fix it back to the code", or delete what you changed.</li>
<li><strong>Two PRs merge close together?</strong> The second run's Plan stage produces a fresh plan; <code>sequential</code> queues the gate; if the old plan-b were brought out to apply, Terraform reports stale. This is also why the plan must be produced <em>on main</em>.</li>
<li><strong>The merger is also the approver?</strong> It depends on the Approvals check configuration (there is an option to allow or forbid approvers approving their own run). Real projects usually forbid it, so there are always two pairs of eyes.</li>
<li><strong>Someone edited by hand in the portal (drift)?</strong> The plan shows it as a change to "fix back to the code". Do not approve until you understand why. Fix the root cause with RBAC: few people with write access on production.</li>
<li><strong>Policy blocks you at an urgent moment?</strong> Do not delete the policy. Ask the policy owner, request a time-limited <code>notScopes</code> for one specific resource, and write down why.</li>
</ul>

<h3>For cuongthai.com: do you need this assembly line?</h3>
<div class="note-ct"><p>cuongthai.com runs on one VPS with Docker Compose; images are built on the home machine, deployed with the <code>deploy-nha.sh</code> script, GitHub Actions only runs lint/typecheck, and secrets live in <code>/opt/…/.env</code> on the VPS. There are no cloud resources that need IaC, so no "plan on PR" and no Azure Policy are needed. But you have already lived this lesson's problem: on 03/07/2026 and 06/07/2026 two deploy processes started themselves and raced each other, and the fix was to drop deploy-on-push and run one script in a fixed order. That is a <em>lock</em> (<code>lockBehavior</code>, the state lock) and a <em>single gate</em> (an environment with approval) in manual form. And the lesson "a green build does not mean the image runs" (18/08/2026) is exactly "a green plan does not mean apply will pass the policy". When this line becomes worthwhile: when infrastructure has several people changing it, several environments, or a client who demands proof of "who approved which change". For one VPS and one person, a script with checks is enough.</p></div>

<h3>How it works at a company</h3>
<ul>
<li><strong>An intern in week one</strong> usually gets Reader or Contributor on one of the client's resource groups and is <em>not</em> allowed to apply to production alone. Your job: open a PR, read the plan/what-if, and ask when you see <code>delete</code> or <code>replace</code> (in Terraform, "replace" currently means delete then create) that you do not understand.</li>
<li>The IaC pipeline lives in the repo and uses a <strong>shared template</strong> (lesson 9.2) so every project gets the same three stages; only the environment parameters differ.</li>
<li><strong>The production environment has approval</strong>, and approvers belong to a group in Entra ID rather than being assigned one by one; the pipeline identity uses federation, no client secret.</li>
<li><strong>Azure Policy</strong> is assigned at a management group or subscription (missing tags, disallowed regions, public access); the tags <code>owner/environment/cost-center</code> are mandatory so cost can be traced (lesson 1.4).</li>
<li>Outsourcing clients often demand <strong>traceability</strong>: each infrastructure PR is linked to an Azure Boards work item (lesson 8.3), with an approver and a reason. The plan is the evidence of "previewed before applying".</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "Why not let the pipeline apply straight on merge?"</strong><br>Sample: because apply changes production and needs a human to read the plan and approve; the pipeline should only plan on the PR and apply after approval at the environment. <em>Follow-up:</em> "Approve what?" — the plan on main, and apply exactly that plan. <em>Common mistake:</em> saying "to be faster", or forgetting that the plan on the PR may differ from the plan at merge time.</p>
<p><strong>2. (Intern/fresher) "How is Azure Policy different from RBAC?"</strong><br>Sample: RBAC answers "who may do what", Policy answers "what must the resource look like"; a person with Contributor still gets blocked by Policy if they create a resource that breaks a rule. <em>Follow-up:</em> "deny versus audit?" — deny blocks the request, audit only records non-compliance. <em>Common mistake:</em> thinking Policy grants permissions.</p>
<p><strong>3. (1–2 years) "The plan was approved but apply says 'Saved plan is stale'. What do you do?"</strong><br>Sample: the state changed after the plan was created (someone else applied, or drift); do not force it, run plan again on main and approve again. <em>Follow-up:</em> "Why not remove that mechanism?" — because it guarantees that what was approved is what gets applied. <em>Common mistake:</em> switching to <code>apply -auto-approve</code> with no plan file to "dodge the error".</p>
<p><strong>4. (3+ years) "Design the permissions for an IaC pipeline with several environments."</strong><br>Sample: split a read-only Plan identity from a write-capable Apply identity, one pair per environment, Apply behind an environment approval plus Branch control on its service connection, federation instead of secrets, Policy at the management group as a common net, separate state per environment, a shared pipeline template. <em>Follow-up:</em> "Pipeline code is in the PR, so what permission does a stranger's code run with?" — the PR identity has no write permission and checks protect the pipeline resources (lesson 9.7). <em>Common mistake:</em> one Owner service connection for everything.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In an empty folder, save the <code>main.tf</code> from the section "Apply exactly the approved plan" and run the exact command sequence printed there: write down the exit codes of the three plans.</li>
<li>Reproduce the <strong>Saved plan is stale</strong> error: create <code>plan-b</code>, change the state with another apply, then apply <code>plan-b</code>.</li>
<li>Remove the <code>terraform_data.postgres</code> block from <code>main.tf</code>, run <code>terraform plan -out=plan-c</code>, then <code>terraform show -json plan-c</code> and find <code>"delete"</code> in <code>resource_changes</code>.</li>
<li>(Optional, Azure account) Run the Azure Policy command block: one attempt without the tag is blocked, one with the tag passes; finally run the cleanup block.</li>
</ol>
<p><strong>Done when:</strong> you see exit codes 2, 0, 2 in that order; you see the exact line <code>Error: Saved plan is stale</code>; and (if you did step 4) <code>az group list --query "[?name=='rg-labflow-iac-lab']"</code> returns an empty list after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">plan / what-if</span><span class="v">computes "if this code were applied, which resources would be created/changed/deleted" without changing anything.</span></div>
<div class="kv"><span class="k">saved plan</span><span class="v">a file created by <code>-out</code>; apply exactly that file, and it is rejected if the state has changed (stale).</span></div>
<div class="kv"><span class="k">build validation</span><span class="v">a branch policy requiring a PR to run a pipeline successfully before it can merge.</span></div>
<div class="kv"><span class="k">deployment job</span><span class="v">a job tied to an environment so it is subject to approvals/checks; does not clone the code by itself.</span></div>
<div class="kv"><span class="k">approval</span><span class="v">an environment check that makes a listed person approve before the run continues.</span></div>
<div class="kv"><span class="k">Azure Policy</span><span class="v">rules at the ARM layer that block or record resources that break the standards.</span></div>
<div class="kv"><span class="k">effect</span><span class="v">what a policy does when its condition matches: deny, audit, modify…</span></div>
<div class="kv"><span class="k">assignment / scope</span><span class="v">where a policy is in force: management group, subscription, resource group, resource.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The standard line: static checks and plan/what-if on the PR; after the merge, plan again on main, the approver reads it, then apply.</li>
<li>Apply must use exactly the approved plan (Terraform: <code>-out</code> then apply the file; a plan that no longer matches the state is rejected as "stale"); Bicep has no plan file, so shorten the gap between what-if and deploy.</li>
<li>Split identities: Validate has no permission, Plan is read-only, Apply can write, so it sits behind an environment approval <em>and</em> a Branch control check on its service connection.</li>
<li>Azure Policy blocks bad configuration at ARM for every path; deny blocks, audit only records; try audit or DoNotEnforce before turning on deny.</li>
<li>A green plan does not guarantee apply will pass policy; a plan-JSON gate in the pipeline is the early layer, Policy is the real layer.</li>
<li>For one VPS and one person, a script with checks is enough; an approval line is worth it with many people, many environments, or a client who needs traceability.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/overview" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Policy overview</span><span class="lc-sub">Definitions, initiatives, assignments, scopes and the compliance evaluation cycle.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/environments" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">Microsoft Learn — Environments</span><span class="lc-sub">How an environment attaches approvals and checks to a deployment job.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Microsoft Learn — What-if for Bicep/ARM</span><span class="lc-sub">How to read what-if results, the permissions needed and the validation levels.</span></span></a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Terraform — documentation</span><span class="lc-sub">The plan/apply commands, exit codes, plan files and the JSON format.</span></span></a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">Codecov — security update (2021)</span><span class="lc-sub">The primary source on the modified uploader script and CI secrets sent out.</span></span></a>
<p>Next: lesson 10.4 (chapter 10 lab) will combine Bicep/Terraform with this pipeline; <a href="/courses/azure-devops/learn?lessonSlug=azd-9-7-bao-mat-pipeline">lesson 9.7</a> (protecting pipeline resources); <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">lesson 8.3</a> (traceability from work item to production). The <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course (in progress) will teach Terraform in depth; the <a href="/courses/devsecops">DevSecOps</a> course (in progress) will teach IaC scanning in depth.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Infrastructure as Code trên Azure</span>
<h2>Hạ tầng cũng đi qua cổng duyệt: plan trên PR, apply sau khi có người gật đầu, và policy chặn cấu hình sai</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 16:33 · 20:28 · 24:34</strong>, video nói: khoá Apply bằng environment có duyệt là đủ.<br><strong>Đúng là:</strong> duyệt của environment chỉ gác job khai environment đó; một job khác trong PR vẫn gọi được kết nối Apply. Phải gắn thêm <strong>Branch control</strong> ngay trên service connection <code>sc-labflow-apply</code>.</li><li><strong>Phút 16:24</strong>, video nói: danh tính Plan chỉ đọc nên PR bị chiếm không thể ghi.<br><strong>Đúng là:</strong> với Terraform, danh tính Plan vẫn ghi được blob state (để lấy khoá state), nên vẫn phải bảo vệ nó.</li></ul></div>
<p class="lead">Bài 10.1 cho bạn Bicep, bài 10.2 cho bạn Terraform với state trên Blob. Cả hai mới chạy từ máy bạn. Bài này đưa chúng vào <strong>Azure Pipelines</strong> theo cách đội thật làm: mở Pull Request (PR) thì pipeline chỉ <em>xem trước</em> thay đổi (plan hoặc what-if), merge xong mới <em>áp dụng</em> (apply) và chỉ sau khi người có thẩm quyền duyệt ở environment, còn <strong>Azure Policy</strong> đứng ở cửa Azure để chặn cấu hình sai dù ai gửi yêu cầu. Học xong bạn đọc được một pipeline IaC ba stage, hiểu vì sao phải apply <em>đúng bản plan đã duyệt</em>, tách quyền "xem" khỏi quyền "sửa", và trả lời được câu phỏng vấn "ai được phép thay đổi hạ tầng production và bằng cách nào".</p>

<h3>Tuần đầu OJT: bạn sửa một dòng, và một database biến mất (tình huống giả định)</h3>
<p>Tuần đầu ở dự án của khách, mentor giao: "đổi SKU của App Service plan từ B1 sang B2". Bạn sửa một dòng trong tệp IaC, push, mở PR. Nếu pipeline của đội chỉ có một nút "chạy hết", dòng sửa ấy lên production ngay khi merge, kèm theo mọi thứ khác trong mã mà bạn chưa đọc. Nếu pipeline được thiết kế đúng, bạn thấy một bản <strong>kế hoạch</strong> trong PR: "1 sửa, 0 xoá". Có người khác đọc nó, merge, rồi một người có thẩm quyền bấm duyệt trước khi bất cứ thứ gì chạm production. Bài này dạy bạn xây đúng cái thiết kế thứ hai, và cách nhận ra khi kế hoạch chứa chữ <code>delete</code> mà bạn không hề định xoá.</p>

<h3>Liên tưởng: sửa chữa toà nhà có giấy phép</h3>
<p>Muốn đục tường một toà nhà đang có người ở, bạn không cầm búa đến làm luôn. Trước tiên kỹ sư vẽ <strong>bản mô phỏng "sau khi sửa trông thế nào, tường nào bị đục"</strong> (đó là plan / what-if) và dán lên bảng tin để mọi người đọc (đó là PR). Khi bản vẽ được chấp thuận, <strong>ban quản lý toà nhà ký giấy phép</strong> (đó là phê duyệt ở environment). Thợ thi công theo <em>đúng bản vẽ đã ký</em>, không theo bản vẽ nào khác (apply đúng bản plan đã duyệt). Còn <strong>quy định phòng cháy của thành phố</strong> (Azure Policy) thì không phụ thuộc ai thi công: dù thợ nào, bằng cách nào, hễ vi phạm là bị chặn ngay cổng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">cloud-aws 11.2</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4</a>: vòng init/plan/apply, state là tệp nối mã với tài nguyên thật, khoá state chặn hai lần ghi chồng nhau. Bài này không dạy lại các ý đó.</p></div>
<p><strong>Nền từ các bài trước của khoá này</strong> (sẽ học kỹ ở các bài đó, bài này chỉ dùng): <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">10.1</a> (what-if, Incremental/Complete, Bicep không có state), <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a> (state trên Blob, xác thực OIDC), <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a> (service connection không bí mật), <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a> (environment, approval, deployment job), <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a> (branch policy, build validation). Bài này <em>ghép</em> chúng thành một dây chuyền có cổng và dạy phần mới: apply đúng bản plan đã duyệt, tách danh tính theo quyền, và Azure Policy.</p>

<h3>Bức tranh: một dây chuyền, hai lần "xem trước", một lần duyệt</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · trên PR</span><span class="lz-t">Kiểm tĩnh</span><span class="lz-d">Định dạng, cú pháp, validate. Không cần đăng nhập Azure, nên không có gì để lộ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · trên PR</span><span class="lz-t">Plan / what-if chỉ đọc</span><span class="lz-d">Danh tính chỉ có quyền xem. Kết quả đính vào PR/lần chạy để người review đọc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · sau merge</span><span class="lz-t">Plan lại trên main</span><span class="lz-d">Mã trên main có thể khác lúc PR (người khác merge trước). Bản plan MỚI này mới là cái được duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · cổng</span><span class="lz-t">Approval ở environment</span><span class="lz-d">Người có thẩm quyền đọc plan trên main rồi duyệt hoặc từ chối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · apply</span><span class="lz-t">Áp đúng bản đã duyệt</span><span class="lz-d">Danh tính có quyền ghi chỉ xuất hiện ở bước này. Azure Policy vẫn kiểm từng yêu cầu gửi tới ARM.</span></div>
</div>
<table>
<thead><tr><th>Việc</th><th>AWS</th><th>Azure (bài này)</th></tr></thead>
<tbody>
<tr><td>Xem trước thay đổi</td><td><code>terraform plan</code>; CloudFormation có change set</td><td><code>terraform plan</code>; Bicep có <code>az deployment group what-if</code></td></tr>
<tr><td>Kích hoạt trên PR</td><td>GitHub Actions <code>pull_request</code>, hoặc dịch vụ CI của AWS</td><td>Azure Repos: branch policy "Build validation" (bài 8.2); GitHub/Bitbucket: khoá <code>pr:</code></td></tr>
<tr><td>Cổng duyệt trước khi ghi</td><td>GitHub environment có reviewer (bài ga-9-4 của khoá GitHub Actions)</td><td>Environment + Approvals and checks (bài 9.5)</td></tr>
<tr><td>Danh tính của pipeline</td><td>role OIDC (cloud-aws 1.6)</td><td>service connection dùng workload identity federation (bài 9.4)</td></tr>
<tr><td>Chặn cấu hình sai ở cửa nhà cung cấp</td><td>AWS Config rules (audit, đánh giá sau), CloudFormation Hooks/Guard (chặn lúc tạo), SCP (chỉ chặn theo hành động và theo ai)</td><td><strong>Azure Policy</strong> (deny/audit ngay ở ARM) — tương đương gần đúng, không 1:1</td></tr>
</tbody>
</table>
<p>Khoá GitHub Actions đã có bài về <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">environment và con người như một biện pháp kiểm soát</a>; khoá cloud-aws sẽ có bài Terraform trong CI (12.3, hiện còn khung "đang soạn" nên chưa học được). Ý tưởng giống nhau, chỉ khác tên và chỗ cấu hình.</p>

<h3>Mẫu Terraform: ba stage Validate, Plan, Apply</h3>
<p>Dưới đây là toàn bộ <code>azure-pipelines-terraform.yml</code>. Đọc nó theo từng stage, không cần nhớ cú pháp (cú pháp stage/job/step đã ở bài 9.2). Tệp này tái dùng các thứ bạn có từ 10.2: thư mục <code>terraform/labflow</code>, <code>backend.hcl</code>, hai biến <code>subscription_id</code> và <code>suffix</code>, và cách lấy biến <code>ARM_*</code> từ service connection.</p>
<pre><code class="language-yaml"># Azure Repos Git: pull request chạy qua branch policy "Build validation" (bài 8.2), không qua khoá pr:
trigger:
  branches:
    include:
      - main
  paths:
    include:
      - terraform/*

pool:
  vmImage: ubuntu-latest

variables:
  - name: tfDir
    value: terraform/labflow
  - name: suffix
    value: abc123

stages:
  - stage: Validate
    jobs:
      - job: ValidateJob
        steps:
          - task: TerraformInstaller@1
            displayName: install Terraform
            inputs:
              terraformVersion: 1.5.7
          - script: |
              set -euo pipefail
              terraform fmt -check -recursive
              terraform init -backend=false -input=false
              terraform validate
            displayName: fmt + validate (không cần đăng nhập Azure)
            workingDirectory: $(tfDir)

  - stage: Plan
    dependsOn: Validate
    jobs:
      - job: PlanJob
        steps:
          - task: TerraformInstaller@1
            displayName: install Terraform
            inputs:
              terraformVersion: 1.5.7
          - task: AzureCLI@2
            name: plan
            displayName: terraform plan (danh tính chỉ-đọc)
            inputs:
              azureSubscription: sc-labflow-plan
              scriptType: bash
              scriptLocation: inlineScript
              addSpnToEnvironment: true
              inlineScript: |
                set -euo pipefail
                # shellcheck source=/dev/null
                source "$SCRIPTS_DIR/arm-env.sh"
                cd "$TF_DIR"
                terraform init -input=false -backend-config=backend.hcl
                if terraform plan -input=false -lock-timeout=60s -detailed-exitcode -out=tfplan -var "subscription_id=$ARM_SUBSCRIPTION_ID" -var "suffix=$SUFFIX"; then
                  code=0
                else
                  code=$?
                fi
                case "$code" in
                  0) echo "##vso[task.setvariable variable=hasChanges;isOutput=true]false" ;;
                  2) echo "##vso[task.setvariable variable=hasChanges;isOutput=true]true" ;;
                  *) exit "$code" ;;
                esac
                { echo '&#96;&#96;&#96;text'; terraform show -no-color tfplan; echo '&#96;&#96;&#96;'; } &gt; plan-summary.md
                echo "##vso[task.uploadsummary]$PWD/plan-summary.md"
            env:
              TF_DIR: $(Build.SourcesDirectory)/$(tfDir)
              SCRIPTS_DIR: $(Build.SourcesDirectory)/scripts
              SUFFIX: $(suffix)
          - publish: $(Build.SourcesDirectory)/$(tfDir)/tfplan
            artifact: tfplan
            displayName: lưu bản plan (chỉ khi không phải PR)
            condition: and(succeeded(), ne(variables['Build.Reason'], 'PullRequest'))

  - stage: Apply
    dependsOn: Plan
    lockBehavior: sequential
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'), ne(variables['Build.Reason'], 'PullRequest'), eq(dependencies.Plan.outputs['PlanJob.plan.hasChanges'], 'true'))
    jobs:
      - deployment: ApplyJob
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - download: current
                  artifact: tfplan
                - task: TerraformInstaller@1
                  displayName: install Terraform
                  inputs:
                    terraformVersion: 1.5.7
                - task: AzureCLI@2
                  displayName: terraform apply đúng bản plan đã duyệt
                  inputs:
                    azureSubscription: sc-labflow-apply
                    scriptType: bash
                    scriptLocation: inlineScript
                    addSpnToEnvironment: true
                    inlineScript: |
                      set -euo pipefail
                      # shellcheck source=/dev/null
                      source "$SCRIPTS_DIR/arm-env.sh"
                      cd "$TF_DIR"
                      terraform init -input=false -backend-config=backend.hcl
                      terraform apply -input=false "$PLAN_FILE"
                  env:
                    TF_DIR: $(Build.SourcesDirectory)/$(tfDir)
                    SCRIPTS_DIR: $(Build.SourcesDirectory)/scripts
                    PLAN_FILE: $(Pipeline.Workspace)/tfplan/tfplan</code></pre>
<p>Tệp phụ <code>scripts/arm-env.sh</code> là cách bài 10.2 đổi token của service connection thành biến môi trường <code>ARM_*</code> cho Terraform (tách ra để cả hai stage dùng chung):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Được "source" từ bước AzureCLI@2 có addSpnToEnvironment: true (xem bài 10.2).
# Các biến servicePrincipalId, tenantId, idToken do tác vụ cung cấp trong shell của bước đó.
export ARM_USE_OIDC=true
export ARM_USE_AZUREAD=true
export ARM_CLIENT_ID="&#36;{servicePrincipalId:?thiếu servicePrincipalId}"
export ARM_TENANT_ID="&#36;{tenantId:?thiếu tenantId}"
export ARM_OIDC_TOKEN="&#36;{idToken:?thiếu idToken}"
ARM_SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
export ARM_SUBSCRIPTION_ID
# Danh tính chỉ có quyền ở resource group nên không đăng ký được resource provider cấp subscription
export ARM_RESOURCE_PROVIDER_REGISTRATIONS=none</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, không có agent Azure Pipelines) — trên máy bạn, cần thấy:</strong> sau khi tạo pipeline từ tệp này, một PR chạy hai stage Validate và Plan, còn stage Apply hiện là "Skipped". Trang tóm tắt lần chạy có phần plan đính kèm bởi <code>uploadsummary</code>. Sau khi merge, stage Apply xuất hiện và dừng ở trạng thái chờ duyệt. <strong>Đạt khi:</strong> bạn tự chỉ ra được stage nào chạy ở PR, stage nào chỉ chạy sau merge, và chỗ nào pipeline đang đợi một con người.</p></div>
<p>Máy soạn có thể kiểm tệp YAML này ở mức cú pháp và chạy <code>shellcheck</code> trên từng đoạn bash bên trong (đã tách bằng js-yaml). Đây là output thật; nó chứng minh YAML đọc được và script bash không có lỗi cú pháp, <em>chưa</em> chứng minh pipeline chạy đúng trên Azure:</p>
<div class="out">== azure-pipelines-terraform.yml
khoá cấp cao: trigger, pool, variables, stages
stage Validate: dependsOn=(không) | job ValidateJob
stage Plan: dependsOn=Validate | job PlanJob
  inlineScript stage Plan -&gt; shellcheck: không lỗi (exit 0)
stage Apply: dependsOn=Plan | deployment ApplyJob -&gt; environment labflow-iac-prod
  inlineScript stage Apply -&gt; shellcheck: không lỗi (exit 0)
== azure-pipelines-bicep.yml
khoá cấp cao: trigger, pool, variables, stages
stage WhatIf: dependsOn=(không) | job WhatIfJob
  inlineScript stage WhatIf -&gt; shellcheck: không lỗi (exit 0)
stage Deploy: dependsOn=WhatIf | deployment DeployJob -&gt; environment labflow-iac-prod
  inlineScript stage Deploy -&gt; shellcheck: không lỗi (exit 0)</div>

<h3>Đọc từng chỗ đáng giá của mẫu</h3>
<ul>
<li><strong>Stage Validate không có service connection.</strong> <code>fmt -check</code>, <code>init -backend=false</code>, <code>validate</code> chỉ cần đọc tệp mã (và tải provider từ registry), không cần quyền Azure. Việc không cần quyền thì đừng cấp: PR của người lạ chạy tới đây vẫn không có gì để đánh cắp.</li>
<li><strong>Plan dùng <code>-detailed-exitcode</code>.</strong> Theo trang <code>terraform plan</code> của HashiCorp: exit 0 là không có thay đổi, 1 là lỗi, 2 là có thay đổi. Script bắt mã 2 là "bình thường, có việc để làm" và ghi vào biến đầu ra <code>hasChanges</code> bằng lệnh logging <code>##vso[task.setvariable ...;isOutput=true]</code> (trang logging commands). Stage Apply đọc biến đó qua <code>dependencies.Plan.outputs['PlanJob.plan.hasChanges']</code>, nên plan "không có gì" thì không bao giờ hỏi duyệt vô ích. Chữ <code>plan</code> trong biểu thức là <code>name:</code> của bước AzureCLI.</li>
<li><strong><code>uploadsummary</code> đưa plan lên trang lần chạy.</strong> Lệnh <code>##vso[task.uploadsummary]</code> nhận đường dẫn tệp Markdown (UTF-8 hoặc ASCII) để đính vào phần tóm tắt của lần chạy. Người review không cần mở log dài.</li>
<li><strong>Chỉ publish <code>tfplan</code> khi không phải PR.</strong> Trang plan của HashiCorp cảnh báo: dữ liệu nhạy cảm trong plan, dù bị che ở màn hình, vẫn được lưu <em>dạng chữ thường</em> trong tệp plan. Artifact của PR có thể bị nhiều người xem, nên bản plan "để apply" chỉ sinh ra trên main.</li>
<li><strong>Apply là <code>deployment</code> job có <code>environment</code>.</strong> Environment <code>labflow-iac-prod</code> mang Approvals and checks (bài 9.5). Job chỉ bắt đầu sau khi duyệt. Theo trang deployment jobs, deployment job <em>không tự clone mã</em>, nên có <code>checkout: self</code> (cần cho <code>.terraform.lock.hcl</code> và <code>backend.hcl</code>), và artifact của lần chạy được tải xuống ở bước deploy (bài viết ghi tường minh <code>download: current</code> cho dễ đọc).</li>
<li><strong>Điều kiện của stage Apply gói bốn ý</strong>: mọi thứ trước đó thành công, nhánh là <code>refs/heads/main</code>, lần chạy không phải PR, và plan có thay đổi. Một PR build có <code>Build.SourceBranch</code> dạng <code>refs/pull/{số}/merge</code> (trang build variables), nên điều kiện về nhánh đã loại PR; dòng <code>ne(...'PullRequest')</code> là dây an toàn thứ hai.</li>
<li><strong><code>lockBehavior: sequential</code></strong> hỏi "hai lần chạy cùng tới cổng này thì sao". Trang approvals mô tả Exclusive lock là một check của environment, còn <code>lockBehavior</code> chọn <code>runLatest</code> (mặc định, chỉ lần mới nhất nhận khoá) hoặc <code>sequential</code> (lần lượt từng lần). Phải bật check Exclusive lock ở environment thì khoá mới có tác dụng. Lưới an toàn thật vẫn là khoá state của Terraform (bài 10.2).</li>
</ul>

<h3>Ai chạy khi nào: mô phỏng đọc chính tệp YAML ở trên</h3>
<p>Bảng điều kiện dễ đọc sai, nên có một chương trình nhỏ đọc chính hai tệp YAML của bài rồi trả lời "với PR, với push lên main, với lần chạy tay trên nhánh khác, stage nào chạy". Đây là <strong>mô phỏng</strong>, không phải Azure Pipelines thật: nó chỉ hiểu các hàm <code>and/or/eq/ne/not/succeeded</code>, <code>variables[...]</code> và <code>dependencies.…outputs[...]</code>, và bỏ qua việc chạy bước thật, lỗi giữa chừng và phê duyệt thật (quy tắc theo trang conditions và expressions của Microsoft).</p>
<div class="out">MÔ PHỎNG (không phải Azure Pipelines thật) — quy tắc theo learn.microsoft.com/azure/devops/pipelines/process/conditions và /process/expressions
Giữ: thứ tự dependsOn, hàm and/or/eq/ne/not/succeeded, variables[...] và dependencies.&lt;stage&gt;.outputs[...]. BỎ QUA: chạy bước thật, lỗi giữa chừng, so sánh chuỗi chi tiết, phê duyệt thật.

##### azure-pipelines-terraform.yml
-- PR vào main
   Validate  CHẠY
   Plan      CHẠY
   Apply     BỎ QUA
-- push lên main, plan có thay đổi
   Validate  CHẠY
   Plan      CHẠY
   Apply     CHẠY, nhưng dừng chờ duyệt ở environment labflow-iac-prod
-- push lên main, plan không đổi gì
   Validate  CHẠY
   Plan      CHẠY
   Apply     BỎ QUA
-- chạy tay trên nhánh feature/x
   Validate  CHẠY
   Plan      CHẠY
   Apply     BỎ QUA

##### azure-pipelines-bicep.yml
-- PR vào main
   WhatIf    CHẠY
   Deploy    BỎ QUA
-- push lên main, plan có thay đổi
   WhatIf    CHẠY
   Deploy    CHẠY, nhưng dừng chờ duyệt ở environment labflow-iac-prod
-- push lên main, plan không đổi gì
   WhatIf    CHẠY
   Deploy    CHẠY, nhưng dừng chờ duyệt ở environment labflow-iac-prod
-- chạy tay trên nhánh feature/x
   WhatIf    CHẠY
   Deploy    BỎ QUA</div>
<p>Hai điều đáng nhìn trong output. Một: ở nhánh Terraform, plan "không đổi gì" thì Apply bị bỏ qua (nhờ <code>hasChanges</code>). Hai: ở nhánh Bicep, what-if "không đổi gì" mà Deploy vẫn chạy vì mẫu Bicep không có tệp plan để đo "có thay đổi hay không"; muốn tránh thì phải tự đọc kết quả what-if, hoặc chấp nhận vì Incremental tự nó idempotent. Hiểu đúng chữ "idempotent" ở đây: chạy lại không tạo thêm hay xoá tài nguyên nằm ngoài mẫu, nhưng vẫn <strong>ghi đè thuộc tính về đúng như mẫu, kể cả cấu hình ai đó đã sửa tay trên portal</strong>. Vì vậy Deploy "không đổi gì" vẫn có thể lặng lẽ hoàn tác một chỉnh sửa tay.</p>

<h3>Apply đúng bản plan đã duyệt: thấy tận mắt, không cần Azure</h3>
<p>Đây là phần cốt lõi của "duyệt": cái người duyệt đã đọc phải là cái được áp dụng. Terraform cho phép lưu plan thành tệp (<code>-out</code>) rồi <code>apply</code> tệp đó, không tính lại. Bạn thử được ngay trên máy, không cần tài khoản Azure, bằng tài nguyên dựng sẵn <code>terraform_data</code> (Terraform 1.4 trở lên). Mã:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "db_sku" {
  type    = string
  default = "B_Standard_B1ms"
}

variable "app_version" {
  type    = string
  default = "v1"
}

resource "terraform_data" "app" {
  input = "labflow-app-&#36;{var.app_version}"
}

resource "terraform_data" "postgres" {
  input = var.db_sku
}</code></pre>
<p>Lệnh gõ trên máy bạn (trong một thư mục trống):</p>
<pre><code class="language-bash">mkdir iac-thu &amp;&amp; cd iac-thu
# lưu nội dung main.tf ở trên vào đây, rồi:
terraform init
terraform plan -detailed-exitcode -out=plan-a; echo "exit=$?"
terraform apply plan-a
terraform plan -detailed-exitcode; echo "exit=$?"
terraform plan -var=app_version=v2 -out=plan-b; echo "exit=$?"
terraform apply -auto-approve -var=app_version=v3
terraform apply plan-b</code></pre>
<p>Máy soạn chạy đúng chuỗi này bằng Terraform 1.5.7, state cục bộ, và bản chép dưới đây là output thật (đã lọc, chỉ giữ dòng quan trọng). Đo trên máy soạn (macOS arm64) — máy bạn sẽ khác về thông điệp phụ, nhưng exit code và lỗi phải giống:</p>
<div class="out">$ terraform init -input=false -no-color   -&gt; exit 0
  Terraform has been successfully initialized!

--- 1. plan lần đầu: có thay đổi =&gt; exit 2
$ terraform plan -input=false -no-color -detailed-exitcode -out=plan-a   -&gt; exit 2
  Plan: 2 to add, 0 to change, 0 to destroy.

--- 2. apply đúng bản plan đã lưu (không hỏi lại)
$ terraform apply -input=false -no-color plan-a   -&gt; exit 0
  Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

--- 3. plan lần nữa: không còn gì để làm =&gt; exit 0
$ terraform plan -input=false -no-color -detailed-exitcode   -&gt; exit 0
  No changes. Your infrastructure matches the configuration.

--- 4. hai người cùng muốn đổi: A lưu plan, B apply trước
$ terraform plan -input=false -no-color -detailed-exitcode -var=app_version=v2 -out=plan-b   -&gt; exit 2
  Plan: 0 to add, 1 to change, 0 to destroy.
$ terraform apply -input=false -no-color -auto-approve -var=app_version=v3   -&gt; exit 0
  Plan: 0 to add, 1 to change, 0 to destroy.
  Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
  (đến đây state đã đổi sau khi plan-b được tạo)
$ terraform apply -input=false -no-color plan-b   -&gt; exit 1
  Error: Saved plan is stale

--- 5. xoá tài nguyên khỏi mã rồi lưu plan dạng JSON cho cổng kiểm
$ terraform plan -input=false -no-color -detailed-exitcode -out=plan-c   -&gt; exit 2
  Plan: 0 to add, 1 to change, 1 to destroy.
đã ghi plan-xoa.json (rút gọn từ terraform show -json): terraform_data.app=update, terraform_data.postgres=delete</div>
<p>Đọc kỹ ba chỗ. Bước 1 trả exit 2 (có việc), bước 3 trả exit 0 (xong thật, không trôi). Quan trọng nhất là bước 4: plan-b được lưu khi giá trị <code>app_version</code> là v1→v2; trong lúc chờ duyệt, một người khác apply giá trị v3; khi mang plan-b ra áp, Terraform từ chối với <strong>Saved plan is stale</strong> (plan đã cũ). Đó là tính năng chứ không phải lỗi: bản plan người duyệt đọc đã lệch thực tế nên không được phép áp. Cách xử lý: chạy lại plan, duyệt lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — duyệt plan của PR rồi apply bằng một lệnh <code>terraform apply</code> không kèm tệp.</strong> Lệnh đó tự tính plan mới ngay lúc chạy và (trong CI, với <code>-auto-approve</code>) áp luôn: cái bạn duyệt và cái được áp có thể khác nhau khi mã trên main đổi, hoặc có người sửa tay trên portal. Mẫu ở trên <em>không</em> cần <code>-auto-approve</code>: apply một tệp plan đã lưu thì Terraform không hỏi lại, nên đây là cách làm đúng cho CI (cờ <code>-auto-approve</code> chỉ cần khi apply không kèm tệp, đúng kiểu nên tránh). Cách tránh: plan trên main, lưu <code>tfplan</code>, apply đúng <code>tfplan</code> đó; và nhớ tệp plan chứa dữ liệu nhạy cảm chữ thường nên không commit, không publish trên PR.</p></div>

<h3>Mẫu Bicep: cùng dây chuyền, không có tệp plan</h3>
<p>Bicep không có state và không có "tệp plan" (bài 10.1), nên dây chuyền ngắn hơn: stage <code>WhatIf</code> chạy trên cả PR lẫn main, stage <code>Deploy</code> chỉ sau merge và qua cùng environment. Bạn tái dùng <code>infra/main.bicep</code> và <code>infra/main.bicepparam</code> của bài 10.1.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main
  paths:
    include:
      - infra/*

pool:
  vmImage: ubuntu-latest

variables:
  - name: rg
    value: rg-labflow-dev

stages:
  - stage: WhatIf
    jobs:
      - job: WhatIfJob
        steps:
          - task: AzureCLI@2
            displayName: build + what-if (danh tính chỉ-đọc)
            inputs:
              azureSubscription: sc-labflow-plan
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                az bicep build --file infra/main.bicep --stdout &gt; /dev/null
                az deployment group what-if --resource-group "$RG" --template-file infra/main.bicep --parameters infra/main.bicepparam --validation-level ProviderNoRbac --no-pretty-print | tee whatif.txt
                { echo '&#96;&#96;&#96;text'; cat whatif.txt; echo '&#96;&#96;&#96;'; } &gt; whatif.md
                echo "##vso[task.uploadsummary]$PWD/whatif.md"
            env:
              RG: $(rg)

  - stage: Deploy
    dependsOn: WhatIf
    lockBehavior: sequential
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'), ne(variables['Build.Reason'], 'PullRequest'))
    jobs:
      - deployment: DeployJob
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - task: AzureCLI@2
                  displayName: az deployment group create (Incremental)
                  inputs:
                    azureSubscription: sc-labflow-apply
                    scriptType: bash
                    scriptLocation: inlineScript
                    workingDirectory: $(Build.SourcesDirectory)
                    inlineScript: |
                      set -euo pipefail
                      az deployment group create --resource-group "$RG" --name "$DEPLOY_NAME" --mode Incremental --template-file infra/main.bicep --parameters infra/main.bicepparam
                  env:
                    RG: $(rg)
                    DEPLOY_NAME: labflow-$(Build.BuildId)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure và không có Bicep CLI) — trên máy bạn, cần thấy:</strong> bước what-if in một danh sách thay đổi theo từng tài nguyên với ký hiệu Create, Modify, NoChange (hoặc Delete nếu mã xoá tài nguyên); phần tóm tắt lần chạy chứa cùng nội dung. Stage Deploy chỉ chạy sau merge và chờ duyệt. Azure CLI thường tự cài Bicep khi cần; nếu không, chạy <code>az bicep install</code>. Trong pipeline, lệnh what-if chạy qua <code>tee</code> nên phải thêm <code>--no-pretty-print</code> (tham số có trong <code>az deployment group what-if --help</code>); thiếu nó, đầu ra mang mã màu ANSI và khối văn bản trong trang tóm tắt sẽ lẫn ký tự lạ như <code>[32m</code>. Khi đó định dạng kết quả là định dạng tối thiểu của CLI chứ không phải bảng có màu; ký hiệu Create/Modify/NoChange vẫn cần xuất hiện nhưng hình thức có thể khác, hãy so với thực tế trên máy bạn. <strong>Đạt khi:</strong> bạn tạo một PR đổi một tag trong <code>main.bicep</code> và thấy đúng một dòng Modify trong phần tóm tắt, trước khi có bất cứ thay đổi nào ở resource group.</p></div>
<p>Máy soạn có Azure CLI 2.93.0 nhưng không đăng nhập, chỉ chạy được <code>--help</code>. Output thật dưới đây chứng minh các tham số trong tệp YAML là có thật ở bản CLI này (hãy so với phiên bản của bạn bằng <code>az deployment group what-if --help</code>):</p>
<div class="out">$ az version (dòng đầu)
2.93.0

$ az deployment group create --help
    --confirm-with-what-if -c                     : Instruct the command to run deployment What-If
                                                    before executing the deployment. It then prompts
                                                    you to acknowledge resource changes before it
                                                    continues.
    --what-if -w                                  : Instruct the command to run deployment What-If.
    --mode                                        : The deployment mode.  Allowed values: Complete,
                                                    Incremental.  Default: Incremental.

$ az deployment group what-if --help
    --validation-level             : The deployment validation level. May be set to "Provider" (the
                                     default), "Template", or "ProviderNoRbac". With a validation
                                     level of "provider", ARM will perform full validation and check
                                     that you have sufficient permission to deploy all resources in
                                     the template. With a validation level of "providerNoRbac", ARM
                                     will perform full validation but only check for read
                                     permissions on each resource. With a validation level of
                                     "template", only static validation will be performed: preflight
                                     and permissions checks will be skipped.  Allowed values:
                                     Provider, ProviderNoRbac, Template.

$ az policy definition create --help
    --mode -m                                                      : The policy definition mode.
                                                                     Default: Indexed.
    --rule --rules                                                 : The policy rule.  Support
                                                                     shorthand-syntax(full value
                                                                     only), json-file and yaml-file.

$ az policy assignment create --help
    --not-scopes                                             : The policy assignment excluded
                                                               scopes.  Support shorthand-syntax,
                                                               json-file and yaml-file. Try "??" to
                                                               show more.
    --enforcement-mode -e                                    : The policy assignment enforcement
                                                               mode.  Allowed values: Default,
                                                               DoNotEnforce, Enroll.  Default:
                                                               Default.</div>
<ul>
<li><code>--validation-level ProviderNoRbac</code>: theo mô tả của chính CLI, ARM kiểm tra đầy đủ nhưng "chỉ kiểm quyền đọc" trên từng tài nguyên. Ý đồ của bài: cho danh tính PR chỉ có quyền đọc chạy what-if. Trang what-if của Microsoft nói mức mặc định (Provider) cần quyền như khi triển khai thật, và nhắc quyền đọc (ví dụ role Reader) cho mức ProviderNoRbac. Đây là điểm bạn nên tự kiểm: nếu lần chạy thật lỗi và nêu tên <code>Microsoft.Resources/deployments/whatIf/action</code> (hay <code>validate/action</code>) thì đó là action Reader không có; hãy thêm một custom role chỉ gồm hai action ấy ở resource group dev, đừng cấp Contributor.</li>
<li><code>--confirm-with-what-if</code> (viết tắt <code>-c</code>) trên <code>az deployment group create</code> làm what-if rồi <em>hỏi</em> bạn có tiếp tục không. Rất hợp khi bạn gõ tay, nhưng pipeline không có ai để hỏi, nên pipeline tách what-if và deploy thành hai stage với một cổng duyệt giữa chúng.</li>
<li><code>--mode Incremental</code> ghi tường minh để người đọc thấy ngay: không có dòng nào xoá tài nguyên ngoài mẫu. <code>Complete</code> là chế độ nguy hiểm đã nói ở 10.1.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — với Bicep, cái được duyệt (what-if) và cái được áp (create) là hai lần tính khác nhau.</strong> Giữa hai lần có thể có người sửa tay tài nguyên hoặc có deployment khác chạy. Terraform có tệp plan và báo "stale"; what-if của Bicep thì không có cơ chế tương đương trong mẫu này. Giảm rủi ro: để khoảng cách giữa what-if và duyệt ngắn, giữ <code>lockBehavior: sequential</code>, và khoá chặt quyền sửa tay trên portal bằng RBAC.</p></div>

<h3>Hai danh tính, hai mức quyền</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stage Validate</span><span class="lz-v">Không dùng service connection. Không có quyền nào để mất.</span></div>
<div class="lz-layer"><span class="lz-k">Plan / WhatIf — <code>sc-labflow-plan</code></span><span class="lz-v">Quyền đọc (Reader) trên resource group; với Terraform thêm role data <strong>Storage Blob Data Contributor</strong> trên container state vì plan lấy khoá state bằng cách ghi lên blob (bài 10.2). Dùng <code>-lock=false</code> thì chỉ cần đọc nhưng mất khoá. Nếu <code>terraform plan</code> báo thiếu quyền đọc, Reader ở resource group đích là mức tối thiểu: hãy đọc kỹ lỗi (có thể cần đọc ở phạm vi rộng hơn như thông tin subscription hoặc việc đăng ký resource provider) và xử lý đúng chỗ đó; đừng vội nâng danh tính Plan lên Contributor. Cũng như với Bicep, hãy tự kiểm trên môi trường của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">Apply / Deploy — <code>sc-labflow-apply</code></span><span class="lz-v">Contributor trên đúng resource group đích, <strong>cộng</strong> Storage Blob Data Contributor (hoặc Owner) trên đúng container state, vì <code>terraform init</code> và <code>apply</code> dùng backend azurerm xác thực bằng Entra, và Contributor không có quyền data-plane trên blob (không lấy được khoá, không ghi được state). Container state thường nằm ở resource group/storage account riêng, nên role này phải gán riêng ở phạm vi container, không thừa hưởng từ resource group đích. Approval ở environment <strong>không</strong> bảo vệ được connection này: nó chỉ gác job nào khai environment đó, còn người sửa YAML trong PR có thể gọi <code>sc-labflow-apply</code> từ một job thường. Vì vậy phải gắn check <em>Branch control</em> (<code>refs/heads/main</code>) ngay trên service connection (bài 9.7), và chỉ cho pipeline này dùng nó.</span></div>
</div>
<p>Vì sao tách? Vì mã pipeline <em>nằm trong PR</em>. Ai mở PR đều có thể sửa <code>azure-pipelines.yml</code> hay <code>main.tf</code> trong nhánh của họ, và lần chạy PR sẽ thực thi chính mã đó với danh tính của bước Plan. Nếu danh tính ấy là Contributor, một PR độc hại hoặc một dòng <code>local-exec</code> nghịch ngợm đủ để xoá cả resource group trước cả khi có ai review. Danh tính chỉ-đọc thì dù mã bị đổi cũng không sửa được tài nguyên nào. Với Terraform vẫn còn một kẽ hở: để giữ khoá, danh tính Plan đọc <em>và</em> ghi được blob state, mà state chứa bí mật; vì vậy chỉ cho người tin cậy mở PR, mỗi môi trường một container riêng, và bật versioning cho blob. Đây là nguyên tắc <em>quyền tối thiểu</em> bạn đã học ở IAM, áp lên pipeline.</p>
<p>Lưu ý thêm: mô tả chính thức của role Contributor là quản lý mọi tài nguyên nhưng <em>không cho gán role</em> trong Azure RBAC. Nếu mã IaC của bạn tạo role assignment (ví dụ gán quyền cho managed identity của App Service), danh tính Apply cần quyền riêng cho việc đó (role chuyên về RBAC, giới hạn ở đúng resource group), không phải nâng Contributor lên Owner.</p>
<p>Tương tự với Azure Policy: <code>Microsoft.Authorization/*/write</code> bao gồm cả policyDefinitions và policyAssignments, nên Contributor <em>không</em> tạo được <code>azurerm_policy_definition</code> và <code>azurerm_resource_group_policy_assignment</code> ở mục Azure Policy bên dưới. Tạo định nghĩa/gán chính sách cần <strong>Resource Policy Contributor</strong>, hoặc Owner ở đúng phạm vi. Cách tốt nhất: để một pipeline hoặc danh tính riêng quản policy, <em>không</em> nhét chung stack với Apply workload của LabFlow; <code>policy.tf</code> bên dưới là ví dụ cho pipeline policy riêng đó.</p>

<h3>Azure Policy: người gác cổng đứng ở Azure, không ở pipeline</h3>
<p>Mọi thứ ở trên là kỷ luật <em>của pipeline</em>. Nhưng ai đó vẫn có thể bỏ qua pipeline và tạo tài nguyên bằng portal hay <code>az</code>. <strong>Azure Policy</strong> (chính sách Azure) giải bài toán ấy ở tầng Azure Resource Manager (ARM): mọi yêu cầu tạo/sửa tài nguyên, từ đâu đến, đều bị kiểm với các policy đang áp ở phạm vi đó. Ghi nhớ bốn khái niệm (theo trang overview của Microsoft):</p>
<div class="kv-grid">
<div class="kv"><span class="k">Policy definition (định nghĩa chính sách)</span><span class="v">một luật dạng JSON: <code>if</code> (điều kiện về tài nguyên) và <code>then</code> (hiệu ứng).</span></div>
<div class="kv"><span class="k">Effect (hiệu ứng)</span><span class="v"><code>deny</code> chặn yêu cầu, <code>audit</code> chỉ ghi "không tuân thủ" mà vẫn cho tạo; còn <code>append</code>, <code>modify</code>, <code>deployIfNotExists</code>, <code>disabled</code> và vài loại khác (xem trang effects).</span></div>
<div class="kv"><span class="k">Initiative (bộ chính sách)</span><span class="v">gom nhiều definition vì một mục tiêu chung, cũng gọi là policy set.</span></div>
<div class="kv"><span class="k">Assignment (gán chính sách)</span><span class="v">áp definition/initiative vào một phạm vi: management group, subscription, resource group hay tài nguyên; con kế thừa; có <code>notScopes</code> để loại trừ.</span></div>
</div>
<p>Hai luật mẫu cho LabFlow. Luật một: tài nguyên nào thiếu tag <code>owner</code> thì bị từ chối (mode <code>Indexed</code> dành cho luật về tag/vị trí theo trang definition structure):</p>
<pre><code class="language-json">{
  "if": {
    "field": "tags['owner']",
    "exists": "false"
  },
  "then": {
    "effect": "deny"
  }
}</code></pre>
<p>Luật hai: storage account không được bật truy cập công khai vào blob (tên trường <code>Microsoft.Storage/storageAccounts/allowBlobPublicAccess</code> là một <em>alias</em>, tên đại diện cho thuộc tính thật; tra alias trong tài liệu hay bằng công cụ của Azure Policy trước khi dùng, đừng đoán):</p>
<pre><code class="language-json">{
  "if": {
    "allOf": [
      {
        "field": "type",
        "equals": "Microsoft.Storage/storageAccounts"
      },
      {
        "field": "Microsoft.Storage/storageAccounts/allowBlobPublicAccess",
        "equals": "true"
      }
    ]
  },
  "then": {
    "effect": "deny"
  }
}</code></pre>
<p>Để dựng bằng Terraform, đưa luật vào <code>azurerm_policy_definition</code> và gán bằng <code>azurerm_resource_group_policy_assignment</code>. Tệp này qua <code>terraform fmt -check</code> trên máy soạn (không có <code>init</code> vì cần tải provider azurerm):</p>
<pre><code class="language-text">resource "azurerm_resource_group" "main" {
  name     = "rg-labflow-dev"
  location = "southeastasia"
}

resource "azurerm_policy_definition" "require_owner_tag" {
  name         = "labflow-require-owner-tag"
  policy_type  = "Custom"
  mode         = "Indexed"
  display_name = "LabFlow: bắt buộc tag owner"
  policy_rule  = file("&#36;{path.module}/policy-tag-owner.rules.json")
}

resource "azurerm_resource_group_policy_assignment" "require_owner_tag" {
  name                 = "labflow-require-owner-tag"
  resource_group_id    = azurerm_resource_group.main.id
  policy_definition_id = azurerm_policy_definition.require_owner_tag.id
  display_name         = "LabFlow: bắt buộc tag owner"
}</code></pre>
<div class="out">terraform fmt -check policy: đúng định dạng (exit 0)
terraform fmt -check tf-demo: đúng định dạng (exit 0)</div>
<p>Máy soạn không có Azure Policy thật, nhưng có thể <strong>mô phỏng</strong> cách một luật được đọc: chương trình dưới đây đọc chính hai tệp JSON ở trên với ba tài nguyên "sắp được tạo" và cho biết luật nào chặn cái nào. Nó chỉ hiểu <code>field/equals/exists/allOf/anyOf/not</code> và hiệu ứng <code>deny</code>/<code>audit</code>; bỏ qua alias thật, mode, tham số, initiative, assignment và thời điểm đánh giá (quy tắc theo trang policy rule của Microsoft). Dòng cuối cho thấy khác biệt <code>deny</code> với <code>audit</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure Policy thật) — quy tắc theo learn.microsoft.com/azure/governance/policy/concepts/definition-structure-policy-rule
Giữ: field/equals/exists/allOf/anyOf/not và effect deny|audit. BỎ QUA: alias thật, mode, tham số, initiative, assignment, effect khác, thời điểm đánh giá.

# policy-tag-owner.rules.json (effect: deny)
  Microsoft.Storage/storageAccounts/stlabflowdemo01: không khớp điều kiện -&gt; cho qua
  Microsoft.Storage/storageAccounts/stlabflowdemo02: không khớp điều kiện -&gt; cho qua
  Microsoft.Web/serverfarms/labflow-dev-plan: KHỚP -&gt; DENY (yêu cầu bị từ chối)

# policy-storage-public.rules.json (effect: deny)
  Microsoft.Storage/storageAccounts/stlabflowdemo01: không khớp điều kiện -&gt; cho qua
  Microsoft.Storage/storageAccounts/stlabflowdemo02: KHỚP -&gt; DENY (yêu cầu bị từ chối)
  Microsoft.Web/serverfarms/labflow-dev-plan: không khớp điều kiện -&gt; cho qua

# policy-tag-owner.rules.json (effect: audit)
  Microsoft.Storage/storageAccounts/stlabflowdemo01: không khớp điều kiện -&gt; cho qua
  Microsoft.Storage/storageAccounts/stlabflowdemo02: không khớp điều kiện -&gt; cho qua
  Microsoft.Web/serverfarms/labflow-dev-plan: KHỚP -&gt; audit (vẫn tạo được, bị ghi là không tuân thủ)</div>
<p>Ba tầng chặn, mỗi tầng bắt một loại lỗi khác nhau:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 — cổng trong pipeline (script, linter)</span><span class="lz-v">Đọc bản plan trước khi apply, chặn sớm những thứ như "xoá database". Chỉ có tác dụng với đường đi qua pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — Azure Policy</span><span class="lz-v">Chặn (deny) hoặc báo (audit) ở ARM với mọi đường đi: portal, CLI, pipeline. Theo trang effect-deny, yêu cầu bị chặn trả về 403 Forbidden.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — RBAC và khoá tài nguyên</span><span class="lz-v">Ai được làm gì (bài 2.2); khoá xoá cho tài nguyên không được mất.</span></div>
</div>
<p>Một ví dụ cho Tầng 1, để bạn thấy nó đơn giản đến mức tự viết được. Script đọc JSON do <code>terraform show -json</code> sinh ra và áp bộ luật này:</p>
<pre><code class="language-json">{
  "protectedTypes": ["azurerm_postgresql_flexible_server", "azurerm_key_vault"],
  "protectedAddresses": ["terraform_data.postgres"],
  "forbidAfter": [
    { "type": "azurerm_storage_account", "attr": "allow_nested_items_to_be_public", "equals": true }
  ]
}</code></pre>
<p>Chạy script với hai đầu vào: <code>plan-xoa.json</code> được rút gọn từ <code>terraform show -json</code> THẬT của bước 5 trong demo ở trên (xoá <code>terraform_data.postgres</code>), và <code>mau-azurerm-plan.json</code> là mẫu <em>viết tay</em> theo định dạng của plan JSON (các trường <code>resource_changes</code>, <code>change.actions</code>, <code>change.after</code>), không phải đầu ra thật của azurerm:</p>
<div class="out">CỔNG KIỂM PLAN — script của bài, đọc JSON do "terraform show -json" sinh ra; KHÔNG phải Azure Policy

$ cổng plan-xoa.json
  ✗ terraform_data.postgres: kế hoạch delete trên tài nguyên được bảo vệ
  KẾT QUẢ: CHẶN (1 vi phạm)

$ cổng mau-azurerm-plan.json
  ✗ azurerm_postgresql_flexible_server.main: kế hoạch delete+create trên tài nguyên được bảo vệ
  ✗ azurerm_storage_account.media: allow_nested_items_to_be_public = true
  KẾT QUẢ: CHẶN (2 vi phạm)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — plan xanh nhưng apply đỏ vì Azure Policy.</strong> Nhiều luật Policy chỉ "lên tiếng" khi yêu cầu thật tới ARM, tức lúc apply. Đừng giả định plan hay what-if báo trước mọi vi phạm (tài liệu bạn đọc không cam kết điều đó). Cách làm: đọc lỗi apply (nó nêu tên policy chặn), sửa mã cho tuân thủ chứ đừng xin loại trừ; và chạy thử chính sách ở chế độ <code>audit</code> hoặc <code>--enforcement-mode DoNotEnforce</code> trước khi bật <code>deny</code> trên cả subscription, kẻo chặn nhầm cả công việc đang chạy.</p></div>

<h3>Chạy thử từng bước: dựng cổng thật trên tài khoản của bạn</h3>
<p>Cần lab ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> (tài khoản có ngân sách + cảnh báo, tổ chức Azure DevOps), service connection ở bài 9.4, environment ở bài 9.5. Phần Azure Policy làm được độc lập:</p>
<pre><code class="language-bash">az group create --name rg-labflow-iac-lab --location southeastasia --tags owner=cuong environment=lab project=labflow
az policy definition create --name labflow-require-owner-tag --display-name "LabFlow: bat buoc tag owner" --mode Indexed --rules policy-tag-owner.rules.json
RG_ID=$(az group show --name rg-labflow-iac-lab --query id --output tsv)
az policy assignment create --name labflow-require-owner-tag --policy labflow-require-owner-tag --scope "$RG_ID"
# thử tạo một storage account KHÔNG có tag owner (chờ một lúc nếu lệnh vẫn thành công ngay sau khi gán):
az storage account create --resource-group rg-labflow-iac-lab --name "stlabflowpol$RANDOM" --sku Standard_LRS --location southeastasia
# thử lại, lần này có tag:
az storage account create --resource-group rg-labflow-iac-lab --name "stlabflowpol$RANDOM" --sku Standard_LRS --location southeastasia --tags owner=cuong</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> hai lệnh đầu in JSON của resource group và của policy definition; lệnh gán in JSON assignment trỏ vào resource group. Lệnh tạo storage account <em>không có tag</em> phải thất bại với thông báo cho biết yêu cầu bị policy chặn và nêu tên <code>labflow-require-owner-tag</code> (theo trang effect-deny là lỗi 403). Lệnh có <code>--tags owner=cuong</code> thì thành công. Sau khi gán, có thể cần chờ một lúc mới có hiệu lực; nếu lần thử đầu vẫn tạo được, chờ rồi thử lại. <strong>Đạt khi:</strong> bạn thấy cả hai: một lần bị chặn vì thiếu tag, một lần thành công khi có tag.</p></div>
<p>Rồi phần pipeline, làm theo thứ tự này:</p>
<ol>
<li>Chuẩn bị những thứ danh tính pipeline không tự tạo được. Bản Terraform: nếu đã dọn bài 10.2 thì dựng lại nơi cất state và chạy <code>terraform apply</code> một lần từ máy bạn, để <code>rg-labflow-dev</code> tồn tại và nằm trong state; commit <code>.terraform.lock.hcl</code> và <code>backend.hcl</code> đã điền thật. Bản Bicep: tạo <code>rg-labflow-dev</code> bằng <code>az group create</code>. Contributor ở một resource group không tạo được resource group.</li>
<li>Đưa <code>azure-pipelines-terraform.yml</code> (hoặc bản Bicep) vào repo trong Azure Repos, tạo pipeline từ tệp YAML.</li>
<li>Tạo hai service connection chỉ-đọc và ghi như bảng "hai danh tính" (<code>sc-labflow-plan</code>, <code>sc-labflow-apply</code>), cấp role đúng ở <code>rg-labflow-dev</code> và container state, không cấp cả subscription. Trên <code>sc-labflow-apply</code>, mở Approvals and checks và thêm <em>Branch control</em> với <code>refs/heads/main</code>.</li>
<li>Tạo environment <code>labflow-iac-prod</code>, thêm check Approvals với một người duyệt khác bạn (nếu chỉ có mình bạn, ghi nhận đây là hạn chế của lab; xem tuỳ chọn cho phép người duyệt tự duyệt lần chạy của chính họ trong trang approvals). Thêm Exclusive lock.</li>
<li>Thêm branch policy "Build validation" cho nhánh main trỏ vào pipeline này (bài 8.2). Mở PR đổi một tag, xem plan trong tóm tắt, merge, đọc plan trên main, duyệt, xem apply.</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> PR có check pipeline chạy; stage Apply "Skipped" trên PR; sau merge, stage Apply dừng chờ duyệt, người duyệt thấy tóm tắt plan; sau khi duyệt, resource group có thay đổi tag. <strong>Đạt khi:</strong> bạn chứng minh được "không có thay đổi nào chạm Azure trước khi người duyệt bấm".</p></div>
<p>Nhớ <strong>dọn</strong> ngay khi xong để không tốn tiền (tên biến <code>RG_ID</code> lấy từ phần trên; nếu mở shell mới, tính lại bằng <code>az group show</code>):</p>
<pre><code class="language-bash">az policy assignment delete --name labflow-require-owner-tag --scope "$RG_ID"
az policy definition delete --name labflow-require-owner-tag
az group delete --name rg-labflow-iac-lab --yes
# Nếu đã làm phần pipeline: xoá tiếp hai nhóm này, rồi xoá sc-labflow-plan, sc-labflow-apply
# (Project settings &gt; Service connections) cùng danh tính của chúng
az group delete --name rg-labflow-dev --yes
az group delete --name rg-tfstate --yes</code></pre>

<h3>Góc kẻ xấu: pipeline là nơi tập trung chìa khoá, nên là mục tiêu</h3>
<p>Sự cố thật liên quan: <strong>Codecov, 2021</strong>. Theo trang security update chính thức của Codecov, script Bash Uploader bị sửa đổi để gửi biến môi trường của CI (nơi chứa bí mật) ra ngoài; khách hàng được khuyến cáo xoay toàn bộ bí mật CI. Bài học cho IaC: pipeline chạy mã tải từ ngoài, và nếu nó cầm chìa khoá sống lâu (client secret, khoá tài khoản storage) thì kẻ xấu lấy được chìa khoá chứ không chỉ một lần chạy. Cách phòng bạn đã có: dùng federation (bài 9.4), danh tính Plan chỉ-đọc để một lần chạy bị chiếm cũng không ghi được, danh tính Apply có service connection chỉ nhận lần chạy từ <code>main</code> và job phải chờ duyệt, ghim phiên bản task/Terraform (mẫu dùng <code>terraformVersion: 1.5.7</code>, không "mới nhất"), và không in giá trị bí mật ra log.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Apply chết giữa chừng?</strong> Terraform ghi lại phần đã làm vào state; chạy plan lại sẽ thấy phần còn thiếu. Với Bicep Incremental, chạy lại là idempotent (không xoá tài nguyên ngoài mẫu) nhưng vẫn ghi đè cấu hình đã sửa tay. Đừng sửa tay trên portal rồi quên ghi lại: lần plan sau sẽ đòi "sửa về như mã", hoặc xoá thứ bạn sửa.</li>
<li><strong>Hai PR merge sát nhau?</strong> Stage Plan của lần thứ hai sinh bản plan mới; <code>sequential</code> xếp hàng cổng; nếu plan-b cũ bị mang ra apply thì Terraform báo stale. Cũng là lý do plan phải sinh <em>trên main</em>.</li>
<li><strong>Người merge cũng là người duyệt?</strong> Tuỳ cấu hình của check Approvals (có tuỳ chọn cho phép hoặc cấm người duyệt tự duyệt lần chạy của mình). Dự án thật thường cấm, để luôn có hai cặp mắt.</li>
<li><strong>Có người sửa tay trên portal (drift)?</strong> Plan sẽ hiện nó như một thay đổi cần "sửa về như mã". Đừng bấm duyệt khi chưa hiểu vì sao. Gỡ gốc rễ bằng RBAC: ít người có quyền ghi trên production.</li>
<li><strong>Policy chặn đúng lúc cần gấp?</strong> Đừng xoá policy. Hỏi chủ policy, xin <code>notScopes</code> có thời hạn cho một tài nguyên cụ thể, và ghi lại vì sao.</li>
</ul>

<h3>Với cuongthai.com: có cần dây chuyền này không?</h3>
<div class="note-ct"><p>cuongthai.com chạy trên một VPS với Docker Compose; ảnh build ở máy nhà, deploy bằng script <code>deploy-nha.sh</code>, GitHub Actions chỉ chạy lint/typecheck, bí mật ở <code>/opt/…/.env</code> trên VPS. Không có tài nguyên cloud nào cần IaC, nên không cần "plan trên PR" hay Azure Policy. Nhưng bạn đã sống đúng bài toán của bài này: hồi 03/07/2026 và 06/07/2026, hai quy trình deploy tự chạy đua nhau, và cách sửa là bỏ deploy-khi-push, chỉ chạy một script, trình tự cố định. Đó là <em>khoá</em> (<code>lockBehavior</code>, khoá state) và <em>một cổng duy nhất</em> (environment có duyệt) dưới dạng thủ công. Và bài học "build xanh không có nghĩa ảnh chạy được" (18/08/2026) chính là "plan xanh không có nghĩa apply qua được policy". Khi nào mới đáng dùng dây chuyền này: khi hạ tầng có nhiều người cùng sửa, có nhiều môi trường, hoặc khách hàng đòi bằng chứng "ai duyệt thay đổi nào". Với một VPS một người, script có kiểm tra là đủ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern tuần đầu</strong> thường được quyền Reader hoặc Contributor trên một resource group của khách và <em>không</em> được tự apply lên production. Việc của bạn: mở PR, đọc plan/what-if, hỏi khi thấy <code>delete</code> hay <code>replace</code> (với Terraform, "replace" hiện là delete rồi create) mà không hiểu.</li>
<li>Pipeline IaC nằm trong repo, dùng <strong>template dùng chung</strong> (bài 9.2) để mọi dự án có cùng ba stage; khác nhau chỉ ở tham số môi trường.</li>
<li><strong>Environment production có duyệt</strong>, người duyệt thuộc một group trong Entra ID chứ không gán cho từng người; danh tính pipeline dùng federation, không client secret.</li>
<li><strong>Azure Policy</strong> gán ở management group hoặc subscription (thiếu tag, vùng không cho phép, truy cập công khai); tag <code>owner/environment/cost-center</code> bắt buộc để truy chi phí (bài 1.4).</li>
<li>Khách outsourcing hay đòi <strong>truy vết</strong>: mỗi PR hạ tầng gắn work item của Azure Boards (bài 8.3), có người duyệt và lý do. Bản plan là bằng chứng "đã xem trước".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Vì sao không để pipeline apply thẳng khi merge?"</strong><br>Mẫu: vì apply thay đổi production, cần một con người xem plan và duyệt; pipeline chỉ nên plan trên PR, apply sau khi duyệt ở environment. <em>Đào sâu:</em> "Duyệt cái gì?" — bản plan trên main, và apply đúng bản đó. <em>Lỗi hay gặp:</em> nói "để cho nhanh" hoặc quên rằng plan trên PR có thể khác plan lúc merge.</p>
<p><strong>2. (Intern/fresher) "Azure Policy khác RBAC thế nào?"</strong><br>Mẫu: RBAC trả lời "ai được làm gì", Policy trả lời "tài nguyên phải trông ra sao"; một người có quyền Contributor vẫn bị Policy chặn nếu tạo tài nguyên sai luật. <em>Đào sâu:</em> "deny khác audit?" — deny chặn yêu cầu, audit chỉ ghi không tuân thủ. <em>Lỗi hay gặp:</em> nhầm Policy là thứ cấp quyền.</p>
<p><strong>3. (1–2 năm) "Plan đã duyệt rồi mà apply báo 'Saved plan is stale', xử lý?"</strong><br>Mẫu: state đã đổi sau khi plan được tạo (người khác apply, hoặc drift); không ép apply, chạy plan lại trên main và duyệt lại. <em>Đào sâu:</em> "Vì sao không bỏ cơ chế đó?" — vì nó bảo đảm cái được duyệt là cái được áp. <em>Lỗi hay gặp:</em> đổi sang <code>apply -auto-approve</code> không tệp plan để "né lỗi".</p>
<p><strong>4. (3+ năm) "Thiết kế phân quyền cho pipeline IaC nhiều môi trường?"</strong><br>Mẫu: tách danh tính Plan chỉ-đọc và Apply ghi-được, mỗi môi trường một cặp, Apply nằm sau approval của environment cộng Branch control trên chính service connection, federation thay secret, Policy ở management group làm lưới chung, state riêng cho từng môi trường, template pipeline dùng chung. <em>Đào sâu:</em> "Mã pipeline nằm trong PR thì ngăn người lạ chạy mã của họ với quyền gì?" — danh tính PR không có quyền ghi và các check bảo vệ tài nguyên pipeline (bài 9.7). <em>Lỗi hay gặp:</em> một service connection Owner cho tất cả.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong thư mục trống, lưu <code>main.tf</code> của mục "Apply đúng bản plan đã duyệt" và chạy đúng chuỗi lệnh đã in: ghi lại exit code của ba lần plan.</li>
<li>Tái hiện lỗi <strong>Saved plan is stale</strong>: tạo <code>plan-b</code>, đổi state bằng một lần apply khác, rồi apply <code>plan-b</code>.</li>
<li>Xoá khối <code>terraform_data.postgres</code> khỏi <code>main.tf</code>, chạy <code>terraform plan -out=plan-c</code>, rồi <code>terraform show -json plan-c</code> và tìm <code>"delete"</code> trong <code>resource_changes</code>.</li>
<li>(Tuỳ chọn, tài khoản Azure) Chạy khối lệnh Azure Policy: một lần thiếu tag bị chặn, một lần có tag qua; sau cùng chạy khối dọn.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy exit code 2, 0, 2 theo thứ tự đã nói; thấy đúng dòng <code>Error: Saved plan is stale</code>; và (nếu làm bước 4) <code>az group list --query "[?name=='rg-labflow-iac-lab']"</code> trả danh sách rỗng sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">plan / what-if (xem trước thay đổi)</span><span class="v">tính ra "nếu áp mã này thì tài nguyên nào tạo/sửa/xoá" mà chưa thay đổi gì.</span></div>
<div class="kv"><span class="k">saved plan (bản plan đã lưu)</span><span class="v">tệp do <code>-out</code> tạo; apply đúng tệp đó, và bị từ chối nếu state đã đổi (stale).</span></div>
<div class="kv"><span class="k">build validation (kiểm tra bản dựng trước merge)</span><span class="v">branch policy bắt PR chạy pipeline thành công mới được merge.</span></div>
<div class="kv"><span class="k">deployment job (job triển khai)</span><span class="v">job gắn với một environment nên chịu approval/check; không tự clone mã.</span></div>
<div class="kv"><span class="k">approval (phê duyệt)</span><span class="v">check ở environment buộc một người thuộc danh sách duyệt rồi mới chạy tiếp.</span></div>
<div class="kv"><span class="k">Azure Policy (chính sách Azure)</span><span class="v">luật ở tầng ARM chặn hoặc ghi nhận tài nguyên sai quy định.</span></div>
<div class="kv"><span class="k">effect (hiệu ứng)</span><span class="v">hành động của policy khi điều kiện khớp: deny, audit, modify…</span></div>
<div class="kv"><span class="k">assignment / scope (gán / phạm vi)</span><span class="v">nơi policy có hiệu lực: management group, subscription, resource group, tài nguyên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dây chuyền chuẩn: kiểm tĩnh và plan/what-if trên PR; sau merge plan lại trên main, người duyệt đọc rồi mới apply.</li>
<li>Apply phải dùng đúng bản plan đã duyệt (Terraform: <code>-out</code> rồi apply tệp; plan lệch state thì bị từ chối "stale"); Bicep không có tệp plan nên phải rút ngắn khoảng giữa what-if và deploy.</li>
<li>Tách danh tính: Validate không quyền, Plan chỉ đọc, Apply ghi được nên phải nằm sau approval của environment <em>và</em> check Branch control trên service connection.</li>
<li>Azure Policy chặn cấu hình sai ở ARM với mọi đường đi; deny chặn, audit chỉ ghi; thử ở audit hoặc DoNotEnforce trước khi bật deny.</li>
<li>Plan xanh không bảo đảm apply qua được policy; cổng đọc plan JSON trong pipeline là tầng chặn sớm, Policy là tầng chặn thật.</li>
<li>Với một VPS một người, script có kiểm tra là đủ; dây chuyền có duyệt đáng giá khi nhiều người, nhiều môi trường, hoặc khách cần truy vết.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/governance/policy/overview" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan Azure Policy</span><span class="lc-sub">Định nghĩa, initiative, assignment, phạm vi và chu kỳ đánh giá tuân thủ.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/process/environments" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">Microsoft Learn — Environments</span><span class="lc-sub">Cách environment gắn approval và check vào deployment job.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Microsoft Learn — What-if cho Bicep/ARM</span><span class="lc-sub">Cách đọc kết quả what-if, quyền cần có và các mức validation.</span></span></a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Terraform — tài liệu</span><span class="lc-sub">Lệnh plan/apply, mã thoát, tệp plan và định dạng JSON.</span></span></a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">Codecov — security update (2021)</span><span class="lc-sub">Bản gốc về sự cố script uploader bị sửa và bí mật CI bị gửi ra ngoài.</span></span></a>
<p>Xem tiếp: bài 10.4 (lab chương 10) sẽ ghép Bicep/Terraform với pipeline này; <a href="/courses/azure-devops/learn?lessonSlug=azd-9-7-bao-mat-pipeline">bài 9.7</a> (bảo vệ tài nguyên pipeline); <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">bài 8.3</a> (truy vết từ work item tới production). Khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn) sẽ học kỹ Terraform; khoá <a href="/courses/devsecops">DevSecOps</a> (đang soạn) sẽ học kỹ quét IaC.</p>
</div>
`,
    },
    {
      title: "10.4 — 🧪 Lab 10: Review, delete and rebuild IaC + 🛠 Milestone 10|||10.4 — 🧪 Lab 10: Soát, xoá và dựng lại IaC + 🛠 Mốc dự án 10",
      slug: "azd-10-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Viết ba hàm máy soát backend, plan và pipeline IaC của LabFlow trước khi apply, rồi xoá và dựng lại một resource group bằng một tệp Bicep và nộp thẻ Mốc dự án 10.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Lab and Project Milestone 10</span>
<h2>Lab 10: write three functions so a machine reviews an infrastructure change before it touches Azure, then delete everything and rebuild from one file</h2>
<p class="lead">This lab combines the three lessons of chapter 10 (Bicep, Terraform with state in Blob Storage, an IaC pipeline with approval in Azure Pipelines) into a task like your second week as an intern: you receive an infrastructure change that "works on my machine", point out what will hurt when it is applied, and prove the environment can be rebuilt from files rather than from memory. Part A runs on your machine and needs no Azure account. Part B builds and deletes for real on your own account.</p>

<h3>Minimum route — follow this order, do not read everything first</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy the files, install js-yaml</span><span class="lz-d">Create a folder <code>lab10</code> and copy the files from "The lab files". Run <code>npm init -y</code> then <code>npm install js-yaml@4</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Part A</span><span class="lz-d">Run <code>node check-iac.mjs ./iac.mjs</code> and fix the three functions until it is green at 29/29. This is the core of the lab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Part B and Milestone 10</span><span class="lz-d">Only after Part A is green: preview (what-if), build, delete and rebuild the lab resource group, compare the two runs, fill in the <code>moc10.yml</code> card.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Clean up</span><span class="lz-d">Run <code>./lab-10.sh xoa</code>. This lab costs little, but "clean up within the session" is the habit employers want to see.</span></div>
</div>

<h3>Context and the task</h3>
<p>A made-up scenario. You are a DevOps intern on the LabFlow team (lab room booking, equipment lending, sensor readings). On Friday the team lead messages: "Customer visits Monday. Build me the lab environment from the repo, no clicking in the portal. And before you touch Azure, tell me what is dangerous about this change." They send a draft with three files: <code>backend.tf</code> (where Terraform keeps its state), <code>plan.json</code> (the <code>terraform show -json</code> output of the draft) and <code>azure-pipelines.yml</code> (the pipeline that runs the IaC). The three files "work on my machine", but if the customer audits them you cannot answer three questions: "Where is the state key kept?", "Who can press apply, and which plan does it apply?", "If we delete everything, how long to rebuild and is it the same?"</p>
<p>Everyday picture: before handing over a building, the engineer does not only look at the blueprint. They walk the site with a checklist: is the water valve locked, does the main door have a sign saying who holds the key, was a load-bearing wall knocked out by mistake. The three functions you write are that walk, but done by a machine on every change.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 3 — Pipeline (10.3)</span><span class="lz-v">Apply sits in a deployment job with an environment so an Approval can attach, applies only the saved plan file, no <code>-auto-approve</code>, no disabled lock, plan and apply use two different connections, no secret-looking variable typed in YAML. Function <code>pipelineProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Change plan (10.1, 10.2)</span><span class="lz-v">Does the plan delete or replace a resource that holds data, is a blob public, do region and tags follow the convention. Function <code>planProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — State storage (10.2)</span><span class="lz-v">Does the backend (where the state ledger is kept) have a key typed in, is the state blob name specific enough per environment. Function <code>backendProblems</code>.</span></div>
</div>
<p>All three layers answer one question: can a machine block a dangerous change BEFORE a human reviewer has to spot it by eye. The machine does not replace the reviewer; it clears the easy mistakes so the human can focus on the hard ones.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS — 11.4 State: S3 backend, locking and drift</a>: state is the ledger of which resources Terraform manages, kept remotely and locked so two applies cannot overwrite each other. On Azure the idea is unchanged (the <code>azurerm</code> backend on Blob Storage, lesson 10.2); this lab does not reteach it, it makes a machine check that the configuration does not break it.</p></div>

<h3>What you carry from the previous three lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to bring</th><th>Used in</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">10.1 Bicep</a></td><td>A Bicep file declares resources; <code>what-if</code> (preview of changes) before create; Incremental adds/updates, Complete can delete; Bicep has no state.</td><td>Part B, <code>planProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2 Terraform azurerm</a></td><td>State in Blob with a lock; backend and provider authentication are two separate matters; a storage account key is a long-lived key.</td><td><code>backendProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-10-3-pipeline-iac">10.3 IaC pipeline with approval</a></td><td>Plan on the PR, apply exactly the saved plan in a deployment job with an environment, two identities (read / write), Azure Policy is the guard on the Azure side.</td><td><code>pipelineProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4 Service connection</a></td><td>A connection that uses workload identity federation, with no long-lived secret.</td><td><code>pipelineProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3 ARM and resource groups</a></td><td>A resource group is a box of belongings: delete the box and everything inside goes, and tags tell you whose box it is.</td><td>Part B</td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully to avoid mixing them up)</h3>
<ul>
<li><strong>Really run on the authoring machine (output blocks):</strong> <code>az … --help</code> from Azure CLI 2.93.0 (not logged in), the three checking functions and their tests, the report, the Milestone 10 checker, the Bicep CLI (<code>az bicep lint</code>, <code>build</code>) on the lab's Bicep file, <code>terraform fmt</code>, js-yaml, shellcheck, and one REAL Terraform 1.5.7 plan (using the built-in <code>terraform_data</code> resource, no Azure needed). Measured on the authoring machine (macOS arm64, Node 26.8.1) — your machine will differ in versions and paths.</li>
<li><strong>Hand-written data (not tool output):</strong> <code>plan/plan.json</code> and <code>plan.fixed/plan.json</code> follow the shape of <code>terraform show -json</code> (the keys <code>resource_changes</code>, <code>change.actions</code>, <code>change.after</code>) but were NOT produced by the real azurerm provider because the authoring machine has no Azure account. A real plan has many more fields; the checker reads only a few. The rule set (<code>rules.json</code>) is the lesson's own, not a Microsoft or HashiCorp rule set.</li>
<li><strong>Commands for you to type on your own account (no output in the lesson):</strong> every <code>az</code> command that touches Azure in Part B. The lesson does not know your subscription or IDs, so it does not invent results. Each block has a "what you should see" box in words and a "Done when".</li>
<li><strong>No simulation dressed up as real:</strong> this lesson does not simulate Azure. When a function reads a hand-written file, the lesson says so.</li>
</ul>

<h3>Requirements (numbered)</h3>
<ol>
<li><code>backendProblems(tf)</code>: catch <code>access_key</code>, <code>sas_token</code> or <code>client_secret</code> typed directly in the backend block (<code>BE_SECRET</code>); the default state blob name <code>terraform.tfstate</code> (<code>BE_KEY_GENERIC</code>); a missing <code>backend "azurerm"</code> block (<code>BE_MISSING</code>, already written). Having no <code>key</code> is valid because it can be passed at <code>init</code>.</li>
<li><code>planProblems(plan, rules)</code>: catch delete or replace (<code>delete</code> in <code>actions</code>) of a type in <code>protectedTypes</code> (one code is already written so you can learn how to read it), a public blob, <code>https_only = false</code>, a region outside <code>allowedLocations</code>, missing tags from <code>requiredTags</code> (only for types listed in <code>taggedTypes</code>).</li>
<li><code>pipelineProblems(doc)</code>: catch apply outside a deployment job with an environment, an apply stage not limited to the <code>main</code> branch, <code>-auto-approve</code>, apply that takes no plan file, <code>-lock=false</code>, an apply stage not behind a plan or what-if stage, plan and apply sharing one connection, a secret-looking variable typed directly. It must work for both the Terraform and the Bicep template.</li>
<li>Reach <code>29/29 phép thử đạt</code> (29 of 29 tests pass; the line is printed in Vietnamese by the script); on <code>plan/</code> exactly 14 findings (2 + 5 + 7), on <code>plan.fixed/</code> zero.</li>
<li>Part B: build the resource group <code>rg-labflow-lab10</code> from <code>labflow-lab10.bicep</code>, delete it, rebuild with the same command, compare the resource count and identifiers.</li>
<li>Milestone 10: the <code>moc10.yml</code> card passes <code>check-moc10.mjs</code>; clean up all resources.</li>
</ol>

<h3>The lab files (copy verbatim into your working folder)</h3>
<p>Create a folder <code>lab10</code>, run <code>npm init -y</code> and <code>npm install js-yaml@4</code> inside it (commands on your machine, Node 22 or newer; no change to <code>package.json</code> is needed, because Node always reads <code>.mjs</code> files as ES modules). The first file is the draft backend. The fake key is just a meaningless phrase, and the file has two deliberate flaws:</p>
<pre><code class="language-text">terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatelabflow"
    container_name       = "tfstate"
    key                  = "terraform.tfstate"
    access_key           = "tam-thoi-se-doi-sau"
  }
}</code></pre>
<p>The second file is the draft plan, hand-written to the shape of <code>terraform show -json</code>. Remember: this file was copied by hand, not exported from Azure:</p>
<pre><code class="language-json">{
  "format_version": "1.2",
  "resource_changes": [
    {
      "address": "azurerm_resource_group.app",
      "type": "azurerm_resource_group",
      "change": { "actions": ["no-op"], "after": { "location": "southeastasia", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_storage_account.uploads",
      "type": "azurerm_storage_account",
      "change": { "actions": ["update"], "after": { "location": "southeastasia", "allow_nested_items_to_be_public": true, "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_postgresql_flexible_server.main",
      "type": "azurerm_postgresql_flexible_server",
      "change": { "actions": ["delete", "create"], "after": { "location": "southeastasia", "sku_name": "B_Standard_B1ms", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_linux_web_app.api",
      "type": "azurerm_linux_web_app",
      "change": { "actions": ["create"], "after": { "location": "westeurope", "https_only": false, "tags": { "environment": "lab", "project": "labflow" } } }
    }
  ]
}</code></pre>
<p>The third file is the draft pipeline, also with deliberate flaws:</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

variables:
  - name: ARM_CLIENT_SECRET
    value: tam-thoi-se-doi-sau

stages:
  - stage: Plan
    jobs:
      - job: PlanJob
        steps:
          - task: AzureCLI@2
            displayName: terraform plan
            inputs:
              azureSubscription: sc-labflow
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                terraform init -input=false
                terraform plan -input=false -out=tfplan

  - stage: Apply
    dependsOn: Plan
    jobs:
      - job: ApplyJob
        steps:
          - task: AzureCLI@2
            displayName: terraform apply
            inputs:
              azureSubscription: sc-labflow
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                terraform init -input=false
                terraform apply -auto-approve -lock=false</code></pre>
<p>The three "fixed" files live in <code>plan.fixed/</code>. They are for comparison after you finish, so open them AFTER Part A. <code>plan.fixed/backend.tf</code>:</p>
<pre><code class="language-text">terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatelabflow"
    container_name       = "tfstate"
    key                  = "labflow/prod.tfstate"
    use_azuread_auth     = true
  }
}</code></pre>
<p><code>plan.fixed/plan.json</code>:</p>
<pre><code class="language-json">{
  "format_version": "1.2",
  "resource_changes": [
    {
      "address": "azurerm_resource_group.app",
      "type": "azurerm_resource_group",
      "change": { "actions": ["no-op"], "after": { "location": "southeastasia", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_storage_account.uploads",
      "type": "azurerm_storage_account",
      "change": { "actions": ["update"], "after": { "location": "southeastasia", "allow_nested_items_to_be_public": false, "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_postgresql_flexible_server.main",
      "type": "azurerm_postgresql_flexible_server",
      "change": { "actions": ["update"], "after": { "location": "southeastasia", "sku_name": "B_Standard_B1ms", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_linux_web_app.api",
      "type": "azurerm_linux_web_app",
      "change": { "actions": ["create"], "after": { "location": "southeastasia", "https_only": true, "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    }
  ]
}</code></pre>
<p>and <code>plan.fixed/azure-pipelines.yml</code>:</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

stages:
  - stage: Plan
    jobs:
      - job: PlanJob
        steps:
          - task: AzureCLI@2
            displayName: terraform plan (danh tính chỉ-đọc)
            inputs:
              azureSubscription: sc-labflow-plan
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                terraform init -input=false
                terraform plan -input=false -out=tfplan
          - publish: tfplan
            artifact: tfplan

  - stage: Apply
    dependsOn: Plan
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: ApplyJob
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: tfplan
                - task: AzureCLI@2
                  displayName: terraform apply đúng bản plan đã duyệt
                  inputs:
                    azureSubscription: sc-labflow-apply
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      set -euo pipefail
                      terraform init -input=false
                      terraform apply -input=false "$PLAN_FILE"
                  env:
                    PLAN_FILE: $(Pipeline.Workspace)/tfplan/tfplan</code></pre>
<p>This file is shortened for the checker and does not run as it is: the <code>ubuntu-24.04</code> image has no Terraform preinstalled, so each job needs <code>TerraformInstaller@1</code> first, and Terraform needs the <code>ARM_*</code> variables (<code>addSpnToEnvironment: true</code> plus <code>arm-env.sh</code>). For a real run take the full file from lesson 10.3.</p>
<p>The rule set <code>rules.json</code> that the second function reads:</p>
<pre><code class="language-json">{
  "protectedTypes": ["azurerm_postgresql_flexible_server", "azurerm_key_vault"],
  "allowedLocations": ["southeastasia", "eastasia"],
  "requiredTags": ["owner", "environment", "project"],
  "taggedTypes": ["azurerm_resource_group", "azurerm_storage_account", "azurerm_linux_web_app", "azurerm_postgresql_flexible_server"]
}</code></pre>
<p>The starter code <code>iac.mjs</code>: the top has helper functions already written (<code>stagesOf</code>, <code>jobsOf</code>, <code>stepsOf</code>, <code>scriptsOf</code>, <code>effectiveDeps</code>, <code>ancestors</code>…). The three main functions are only partly written; the TODO comments are your job:</p>
<pre><code class="language-javascript">// iac.mjs — MÃ KHỞI ĐẦU: ba hàm soát một thay đổi hạ tầng LabFlow trước khi apply.
// Chỗ nào ghi TODO là bạn viết tiếp. Mỗi hàm trả mảng phát hiện { code, where, msg }. Mảng rỗng nghĩa là sạch.
// Đây là bộ luật TỰ ĐẶT của bài (dựa trên các bài 10.1–10.3); KHÔNG phải công cụ chính thức của Microsoft hay HashiCorp.

const arr = (x) =&gt; (x === undefined || x === null || x === '' ? [] : Array.isArray(x) ? x : [x]);
const find = (code, where, msg) =&gt; ({ code, where, msg });

export function stagesOf(doc) {
  return arr(doc?.stages);
}
export function jobsOf(stage) {
  return arr(stage?.jobs);
}
export function stepsOf(job) {
  return arr(job?.steps ?? job?.strategy?.runOnce?.deploy?.steps);
}
export function envName(job) {
  const e = job?.environment;
  return typeof e === 'string' ? e.split('.')[0] : (e?.name ?? '').split('.')[0];
}
export function scriptsOf(step) {
  return [step.script, step.bash, step.pwsh, step.powershell, step.inputs?.inlineScript].filter((x) =&gt; typeof x === 'string');
}
// Dòng lệnh thật: bỏ dòng trống và dòng chú thích bắt đầu bằng #
const linesOf = (text) =&gt; text.split('&#92;n').map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'));

// Phụ thuộc hiệu lực: có khoá dependsOn thì theo nó (rỗng nghĩa là chạy độc lập); không có thì nối đuôi stage đứng trước.
function effectiveDeps(stages) {
  const m = new Map();
  stages.forEach((st, i) =&gt; {
    if (Object.hasOwn(st, 'dependsOn')) m.set(st.stage, arr(st.dependsOn));
    else m.set(st.stage, i &gt; 0 ? [stages[i - 1].stage] : []);
  });
  return m;
}
function ancestors(name, deps, seen = new Set()) {
  for (const d of deps.get(name) ?? []) if (!seen.has(d)) { seen.add(d); ancestors(d, deps, seen); }
  return seen;
}

// ───── Hàm 1: khối backend "azurerm" (bài 10.2)
export function backendProblems(tf) {
  const m = tf.match(/backend&#92;s+"azurerm"&#92;s*&#92;{([&#92;s&#92;S]*?)&#92;n&#92;s*&#92;}/);
  if (!m) return [find('BE_MISSING', 'backend', 'không có khối backend "azurerm": state sẽ nằm trên máy người chạy')];
  const attr = (k) =&gt; m[1].match(new RegExp(&#96;^&#92;&#92;s*&#36;{k}&#92;&#92;s*=&#92;&#92;s*(.+)$&#96;, 'm'))?.[1].trim();
  const out = [];
  // TODO 1: BE_SECRET khi có access_key / sas_token / client_secret; BE_KEY_GENERIC khi key = "terraform.tfstate"
  //         (key vắng mặt là hợp lệ: nó được truyền lúc init bằng -backend-config)
  return out;
}

// ───── Hàm 2: plan JSON do "terraform show -json" sinh ra (bài 10.2, 10.3)
export function planProblems(plan, rules) {
  const out = [];
  for (const rc of plan?.resource_changes ?? []) {
    const act = rc.change?.actions ?? [];
    const after = rc.change?.after; // null khi tài nguyên bị xoá hẳn
    if (act.includes('delete') &amp;&amp; rules.protectedTypes.includes(rc.type))
      out.push(find('PLAN_DESTROY_PROTECTED', rc.address, &#96;kế hoạch &#36;{act.join('+')} trên tài nguyên giữ dữ liệu&#96;));
    if (!after) continue;
    // TODO 2: PLAN_PUBLIC_BLOB, PLAN_HTTP, PLAN_REGION (rules.allowedLocations), PLAN_TAGS (rules.requiredTags, chỉ với rules.taggedTypes)
  }
  return out;
}

// ───── Hàm 3: azure-pipelines.yml chạy IaC (bài 10.3)
const IS_APPLY = /terraform&#92;s+apply&#92;b|az&#92;s+deployment&#92;s+(group|sub|mg|tenant)&#92;s+create&#92;b/;
const IS_PREVIEW = /terraform&#92;s+plan&#92;b|&#92;bwhat-if&#92;b/;
const SECRET_NAME = /(client_?secret|access_?key|password|sas_?token)/i;

function variablesOf(doc) {
  const v = doc?.variables;
  if (Array.isArray(v)) return v.filter((x) =&gt; x?.name).map((x) =&gt; [x.name, x.value]);
  return Object.entries(v ?? {});
}

export function pipelineProblems(doc) {
  const out = [];
  const stages = stagesOf(doc);
  const deps = effectiveDeps(stages);
  for (const st of stages) {
    for (const job of jobsOf(st)) {
      for (const step of stepsOf(job)) {
        for (const text of scriptsOf(step)) {
          for (const line of linesOf(text)) {
            if (/-lock=false/.test(line)) out.push(find('PL_LOCK_OFF', st.stage, 'tắt khoá state: hai lần chạy ghi đè nhau'));
            // TODO 3: với dòng IS_APPLY: PL_APPLY_NOT_DEPLOYMENT (job.deployment + envName(job)), PL_APPLY_ANYBRANCH (st.condition),
            //         PL_AUTO_APPROVE, PL_APPLY_NO_PLANFILE (chỉ với terraform apply)
          }
        }
      }
    }
  }
  // TODO 4: PL_NO_PREVIEW (ancestors của stage apply phải có stage plan/what-if — IS_PREVIEW; cần hàm ancestors dựa trên deps),
  //         PL_SAME_CONNECTION (azureSubscription của plan trùng của apply), PL_SECRET (variablesOf + SECRET_NAME; giá trị "$(...)" là hợp lệ)
  return out;
}</code></pre>
<p>The test suite <code>check-iac.mjs</code>. Each test builds a small piece of configuration and compares the "expected" list of codes with the "actual" one:</p>
<pre><code class="language-javascript">// check-iac.mjs [đường-dẫn-module] — bộ phép thử cho ba hàm. Mỗi phép thử so danh sách mã "cần" với "được".
import yaml from 'js-yaml';

const mod = await import(new URL(process.argv[2] ?? './iac.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = { protectedTypes: ['azurerm_postgresql_flexible_server', 'azurerm_key_vault'], allowedLocations: ['southeastasia', 'eastasia'], requiredTags: ['owner', 'environment', 'project'], taggedTypes: ['azurerm_storage_account', 'azurerm_linux_web_app', 'azurerm_postgresql_flexible_server'] };
const TAGS = { owner: 'cuong', environment: 'lab', project: 'labflow' };
const plan = (...rcs) =&gt; ({ resource_changes: rcs.map(([address, type, actions, after]) =&gt; ({ address, type, change: { actions, after } })) });
const be = (body) =&gt; &#96;terraform {&#92;n  backend "azurerm" {&#92;n&#36;{body}&#92;n  }&#92;n}&#92;n&#96;;
const BE_OK = '    resource_group_name = "rg-tfstate"&#92;n    key                 = "labflow/prod.tfstate"&#92;n    use_azuread_auth    = true';

const PIPE = &#96;
stages:
  - stage: Plan
    jobs:
      - job: P
        steps:
          - task: AzureCLI@2
            inputs:
              azureSubscription: sc-plan
              inlineScript: |
                terraform plan -input=false -out=tfplan
  - stage: Apply
    dependsOn: Plan
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: A
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: sc-apply
                    inlineScript: |
                      terraform apply -input=false "$PLAN_FILE"
&#96;;
const P = (f) =&gt; yaml.load(f(PIPE));
const BICEP = &#96;
stages:
  - stage: WhatIf
    jobs:
      - job: W
        steps:
          - task: AzureCLI@2
            inputs:
              azureSubscription: sc-plan
              inlineScript: |
                az deployment group what-if -g rg-x -f main.bicep
  - stage: Deploy
    condition: eq(variables['Build.SourceBranch'], 'refs/heads/main')
    jobs:
      - deployment: D
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: sc-apply
                    inlineScript: |
                      az deployment group create -g rg-x -f main.bicep
&#96;;
const DEP_A = '- deployment: A&#92;n        environment: labflow-iac-prod&#92;n        strategy:&#92;n          runOnce:&#92;n            deploy:&#92;n              steps:';
const DEP_D = '- deployment: D&#92;n        environment: labflow-iac-prod&#92;n        strategy:&#92;n          runOnce:&#92;n            deploy:&#92;n              steps:';

const cases = [
  // backendProblems
  ['backend: cấu hình sạch', () =&gt; mod.backendProblems(be(BE_OK)), []],
  ['backend: access_key gõ thẳng', () =&gt; mod.backendProblems(be(BE_OK + '&#92;n    access_key = "x"')), ['BE_SECRET']],
  ['backend: sas_token gõ thẳng', () =&gt; mod.backendProblems(be(BE_OK + '&#92;n    sas_token = "x"')), ['BE_SECRET']],
  ['backend: key mặc định terraform.tfstate', () =&gt; mod.backendProblems(be('    key = "terraform.tfstate"&#92;n    use_azuread_auth = true')), ['BE_KEY_GENERIC']],
  ['backend: không có key (truyền lúc init) vẫn hợp lệ', () =&gt; mod.backendProblems(be('    use_azuread_auth = true')), []],
  ['backend: thiếu khối backend azurerm', () =&gt; mod.backendProblems('terraform {&#92;n  required_version = "&gt;= 1.5.0"&#92;n}&#92;n'), ['BE_MISSING']],
  // planProblems
  ['plan: sạch', () =&gt; mod.planProblems(plan(['azurerm_storage_account.u', 'azurerm_storage_account', ['update'], { location: 'southeastasia', allow_nested_items_to_be_public: false, tags: TAGS }]), rules), []],
  ['plan: thay (delete+create) CSDL', () =&gt; mod.planProblems(plan(['azurerm_postgresql_flexible_server.m', 'azurerm_postgresql_flexible_server', ['delete', 'create'], { location: 'southeastasia', tags: TAGS }]), rules), ['PLAN_DESTROY_PROTECTED']],
  ['plan: xoá hẳn (after = null) vẫn bị bắt', () =&gt; mod.planProblems(plan(['azurerm_key_vault.k', 'azurerm_key_vault', ['delete'], null]), rules), ['PLAN_DESTROY_PROTECTED']],
  ['plan: thay web app (không giữ dữ liệu) thì cho qua', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['delete', 'create'], { location: 'southeastasia', https_only: true, tags: TAGS }]), rules), []],
  ['plan: blob công khai', () =&gt; mod.planProblems(plan(['azurerm_storage_account.u', 'azurerm_storage_account', ['create'], { location: 'southeastasia', allow_nested_items_to_be_public: true, tags: TAGS }]), rules), ['PLAN_PUBLIC_BLOB']],
  ['plan: web app https_only = false', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['create'], { location: 'southeastasia', https_only: false, tags: TAGS }]), rules), ['PLAN_HTTP']],
  ['plan: vùng ngoài danh sách', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['create'], { location: 'westeurope', https_only: true, tags: TAGS }]), rules), ['PLAN_REGION']],
  ['plan: thiếu tag owner', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['create'], { location: 'southeastasia', https_only: true, tags: { environment: 'lab', project: 'labflow' } }]), rules), ['PLAN_TAGS']],
  ['plan: loại không nằm trong taggedTypes thì không đòi tag', () =&gt; mod.planProblems(plan(['azurerm_role_assignment.r', 'azurerm_role_assignment', ['create'], { location: 'southeastasia' }]), rules), []],
  // pipelineProblems
  ['pipeline: mẫu terraform sạch', () =&gt; mod.pipelineProblems(P((s) =&gt; s)), []],
  ['pipeline: mẫu bicep sạch', () =&gt; mod.pipelineProblems(yaml.load(BICEP)), []],
  ['pipeline: apply trong job thường', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace(DEP_A, '- job: A&#92;n        steps:'))), ['PL_APPLY_NOT_DEPLOYMENT']],
  ['pipeline: -auto-approve (cũng không có tệp plan)', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform apply -input=false "$PLAN_FILE"', 'terraform apply -auto-approve'))), ['PL_AUTO_APPROVE', 'PL_APPLY_NO_PLANFILE']],
  ['pipeline: apply không có tệp plan', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform apply -input=false "$PLAN_FILE"', 'terraform apply -input=false'))), ['PL_APPLY_NO_PLANFILE']],
  ['pipeline: -lock=false', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform plan -input=false', 'terraform plan -lock=false -input=false'))), ['PL_LOCK_OFF']],
  ['pipeline: biến ARM_CLIENT_SECRET gõ thẳng', () =&gt; mod.pipelineProblems(P((s) =&gt; 'variables:&#92;n  - name: ARM_CLIENT_SECRET&#92;n    value: abc&#92;n' + s)), ['PL_SECRET']],
  ['pipeline: biến lấy từ $(...) thì hợp lệ', () =&gt; mod.pipelineProblems(P((s) =&gt; 'variables:&#92;n  - name: ARM_CLIENT_SECRET&#92;n    value: $(fromVault)&#92;n' + s)), []],
  ['pipeline: gán ARM_CLIENT_SECRET trong script', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform plan -input=false -out=tfplan', 'export ARM_CLIENT_SECRET=abc&#92;n                terraform plan -input=false -out=tfplan'))), ['PL_SECRET']],
  ['pipeline: plan và apply dùng chung connection', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('sc-apply', 'sc-plan'))), ['PL_SAME_CONNECTION']],
  ['pipeline: apply chạy độc lập, không sau plan', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('dependsOn: Plan', 'dependsOn: []'))), ['PL_NO_PREVIEW']],
  ['pipeline: apply không giới hạn nhánh main', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace(/ {4}condition: .*&#92;n/, ''))), ['PL_APPLY_ANYBRANCH']],
  ['pipeline: bicep create trong job thường', () =&gt; mod.pipelineProblems(yaml.load(BICEP.replace(DEP_D, '- job: D&#92;n        steps:'))), ['PL_APPLY_NOT_DEPLOYMENT']],
  ['pipeline: stage apply là stage đầu, không có gì trước', () =&gt; mod.pipelineProblems(yaml.load('stages:&#92;n  - stage: Deploy' + BICEP.split('  - stage: Deploy')[1])), ['PL_NO_PREVIEW']],
];

let dat = 0;
for (const [ten, fn, can] of cases) {
  let duoc;
  try { duoc = fn().map((x) =&gt; x.code).sort(); } catch (e) { duoc = [&#96;LỖI: &#36;{e.message}&#96;]; }
  const ok = JSON.stringify(duoc) === JSON.stringify([...can].sort());
  if (ok) dat++;
  console.log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{ten}&#36;{ok ? '' : &#96;&#92;n    cần: [&#36;{[...can].sort().join(', ')}]&#92;n    được: [&#36;{duoc.join(', ')}]&#96;}&#96;);
}
console.log(&#96;&#92;n&#36;{dat}/&#36;{cases.length} phép thử đạt&#96;);
process.exitCode = dat === cases.length ? 0 : 1;</code></pre>
<p>The report <code>report-iac.mjs</code> reads a plan folder and prints the three layers:</p>
<pre><code class="language-javascript">// report-iac.mjs &lt;thư-mục&gt; [module] — chạy ba hàm trên backend.tf, plan.json, azure-pipelines.yml của một thư mục và in theo ba lớp.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'plan';
const mod = await import(new URL(process.argv[3] ?? './iac.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = JSON.parse(readFileSync('rules.json', 'utf8'));
const lop = [
  ['Lớp 1 — nơi cất state (10.2)', mod.backendProblems(readFileSync(&#96;&#36;{dir}/backend.tf&#96;, 'utf8'))],
  ['Lớp 2 — kế hoạch thay đổi (10.1, 10.2)', mod.planProblems(JSON.parse(readFileSync(&#96;&#36;{dir}/plan.json&#96;, 'utf8')), rules)],
  ['Lớp 3 — dây chuyền pipeline (10.3)', mod.pipelineProblems(yaml.load(readFileSync(&#96;&#36;{dir}/azure-pipelines.yml&#96;, 'utf8')))],
];
let tong = 0;
console.log(&#96;BÁO CÁO IaC — thư mục &#36;{dir}&#96;);
for (const [ten, ds] of lop) {
  console.log(&#96;&#92;n&#36;{ten}: &#36;{ds.length ? ds.length + ' phát hiện' : 'sạch'}&#96;);
  for (const f of ds) console.log(&#96;  ✗ &#36;{f.code.padEnd(24)} &#36;{f.where} — &#36;{f.msg}&#96;);
  tong += ds.length;
}
console.log(&#96;&#92;nTỔNG: &#36;{tong} phát hiện&#96;);
process.exitCode = tong ? 1 : 0;</code></pre>
<p>The Bicep file, the script and the milestone checker are printed at their own place below (<code>labflow-lab10.bicep</code>, <code>lab-10.sh</code>, <code>check-moc10.mjs</code>, <code>moc10.example.yml</code>).</p>

<h3>Complete list of files in the working folder</h3>
<div class="kv-grid">
<div class="kv"><span class="k">plan/backend.tf, plan/plan.json, plan/azure-pipelines.yml</span><span class="v">the draft with flaws</span></div>
<div class="kv"><span class="k">plan.fixed/backend.tf, plan.fixed/plan.json, plan.fixed/azure-pipelines.yml</span><span class="v">the fixed version, open after Part A</span></div>
<div class="kv"><span class="k">rules.json</span><span class="v">the lesson's own rule set</span></div>
<div class="kv"><span class="k">iac.mjs</span><span class="v">starter code, you edit this file</span></div>
<div class="kv"><span class="k">check-iac.mjs, report-iac.mjs</span><span class="v">tests and report, do not edit</span></div>
<div class="kv"><span class="k">labflow-lab10.bicep, lab-10.sh</span><span class="v">Part B</span></div>
<div class="kv"><span class="k">check-moc10.mjs, moc10.example.yml</span><span class="v">Milestone 10</span></div>
</div>

<h3>Starter code — run it to see where it is wrong</h3>
<p>Run the tests on the starter code right now, before changing anything. The starter is only partly written, so it is right in a few places by chance (for example, returning an empty array is correct for a clean configuration). That is the lesson: a "clean" test going green does NOT prove a function correct; only the "has a flaw" tests do.</p>
<pre><code class="language-bash">node check-iac.mjs ./iac.mjs</code></pre>
<div class="out">✓ backend: cấu hình sạch
✗ backend: access_key gõ thẳng
    cần: [BE_SECRET]
    được: []
✗ backend: sas_token gõ thẳng
    cần: [BE_SECRET]
    được: []
✗ backend: key mặc định terraform.tfstate
    cần: [BE_KEY_GENERIC]
    được: []
✓ backend: không có key (truyền lúc init) vẫn hợp lệ
✓ backend: thiếu khối backend azurerm
✓ plan: sạch
✓ plan: thay (delete+create) CSDL
✓ plan: xoá hẳn (after = null) vẫn bị bắt
✓ plan: thay web app (không giữ dữ liệu) thì cho qua
✗ plan: blob công khai
    cần: [PLAN_PUBLIC_BLOB]
    được: []
✗ plan: web app https_only = false
…</div>
<p>Measured on the authoring machine: the last line of this run is <code>12/29 phép thử đạt</code> (12 of 29 tests pass). Each ✗ line gives you the exact code the function is missing.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Seeing only ticks and thinking you are done.</strong> A function that always returns an empty array still passes every "clean configuration" test. Always write the red test first (an input with a flaw, expecting a specific code), and only then make the function turn it green. In real work a checker that is "always green" is more dangerous than no checker, because it makes the whole team feel safe for the wrong reason.</p></div>

<h3>Hints — one layer at a time, try first</h3>
<p>Try first. When stuck, open tier 1, then tier 2, then tier 3.</p>
<ul>
<li><strong>Tier 1 (direction):</strong> each code is a yes/no question about one file. Function 1 asks about text in the backend block. Function 2 walks each element of <code>resource_changes</code> and asks about <code>change.actions</code> and <code>change.after</code>. Function 3 walks stage, job, step, then every LINE of a command (not the whole script block, because one block can contain both good and bad commands).</li>
<li><strong>Tier 2 (structure):</strong> function 1: use the <code>attr(k)</code> helper already written to read one attribute; ask whether <code>attr('access_key')</code> exists. Function 2: skip elements whose <code>after</code> is <code>null</code> (resource deleted outright) with <code>continue</code> after the delete check. Function 3: <code>IS_APPLY.test(line)</code> picks apply lines; a job with <code>deployment</code> (key <code>job.deployment</code>) and a non-empty <code>envName(job)</code> is valid; for <code>terraform apply</code>, split the line into words, drop words starting with <code>-</code>, and any word left is the plan file.</li>
<li><strong>Tier 3 (near the solution):</strong> <code>PL_NO_PREVIEW</code> needs the "ancestors" of the apply stage: walk <code>effectiveDeps</code> backwards (recursively, with a visited set to avoid endless loops), then ask whether any ancestor stage contains a line matching <code>IS_PREVIEW</code>. <code>PL_SAME_CONNECTION</code>: collect the <code>azureSubscription</code> of steps with a plan line into a set, of steps with an apply line into a map, then ask whether the intersection is non-empty. The full solution is at the bottom; try not to open it before you have tried the first two tiers.</li>
</ul>

<h3>Part A — run for real so the machine states what the lab relies on</h3>
<p>When the three functions are green, the test run shows all 29 (this is the run with the reference solution, <code>iac.solution.mjs</code>; on your machine it is your <code>iac.mjs</code>):</p>
<pre><code class="language-bash">node check-iac.mjs ./iac.solution.mjs</code></pre>
<div class="out">…
✓ pipeline: bicep create trong job thường
✓ pipeline: stage apply là stage đầu, không có gì trước

29/29 phép thử đạt</div>
<p>Then the report on the draft and on the fixed version. The two numbers 14 and 0 are the target of the lab:</p>
<pre><code class="language-bash">node report-iac.mjs plan ./iac.solution.mjs
node report-iac.mjs plan.fixed ./iac.solution.mjs</code></pre>
<div class="out">BÁO CÁO IaC — thư mục plan

Lớp 1 — nơi cất state (10.2): 2 phát hiện
  ✗ BE_SECRET                access_key — access_key gõ thẳng trong tệp: bí mật sống lâu nằm trong git
  ✗ BE_KEY_GENERIC           key — tên blob state mặc định: hai môi trường dễ dùng chung một state

Lớp 2 — kế hoạch thay đổi (10.1, 10.2): 5 phát hiện
  ✗ PLAN_PUBLIC_BLOB         azurerm_storage_account.uploads — allow_nested_items_to_be_public = true
  ✗ PLAN_DESTROY_PROTECTED   azurerm_postgresql_flexible_server.main — kế hoạch delete+create trên tài nguyên giữ dữ liệu
  ✗ PLAN_HTTP                azurerm_linux_web_app.api — https_only = false
  ✗ PLAN_REGION              azurerm_linux_web_app.api — vùng westeurope ngoài danh sách cho phép
  ✗ PLAN_TAGS                azurerm_linux_web_app.api — thiếu tag: owner

Lớp 3 — dây chuyền pipeline (10.3): 7 phát hiện
  ✗ PL_LOCK_OFF              Apply — tắt khoá state: hai lần chạy ghi đè nhau
  ✗ PL_APPLY_NOT_DEPLOYMENT  Apply/ApplyJob — apply nằm ngoài deployment job có environment: không có chỗ gắn Approval
  ✗ PL_APPLY_ANYBRANCH       Apply — stage apply không giới hạn ở nhánh main
  ✗ PL_AUTO_APPROVE          Apply — -auto-approve: apply không dừng chờ ai
  ✗ PL_APPLY_NO_PLANFILE     Apply — apply không nhận tệp plan: sẽ tự lập kế hoạch mới, không phải bản đã duyệt
  ✗ PL_SAME_CONNECTION       Apply — plan và apply dùng chung connection "sc-labflow": không tách quyền đọc khỏi quyền ghi
  ✗ PL_SECRET                ARM_CLIENT_SECRET — biến giống bí mật mà giá trị gõ thẳng trong YAML

TỔNG: 14 phát hiện</div>
<div class="out">BÁO CÁO IaC — thư mục plan.fixed

Lớp 1 — nơi cất state (10.2): sạch

Lớp 2 — kế hoạch thay đổi (10.1, 10.2): sạch

Lớp 3 — dây chuyền pipeline (10.3): sạch

TỔNG: 0 phát hiện</div>
<p>All three layers produce findings on the draft, exactly as in the task: two in the state layer, five in the plan layer, seven in the pipeline layer. One detail worth noticing: <code>PL_APPLY_NOT_DEPLOYMENT</code> and <code>PL_APPLY_ANYBRANCH</code> are two DIFFERENT flaws for the same stage. Fixing one does not make the other disappear, so the report lists each code separately.</p>

<h4>Does the hand-written plan shape match a real plan?</h4>
<p>Most of this lesson relies on the hand-written <code>plan.json</code>, so we need evidence that the shape is real. Here is a REAL run of Terraform 1.5.7: create the built-in <code>terraform_data</code> resource, change the <code>triggers_replace</code> value to force a replacement, then save and read the plan with <code>terraform show -json</code>. Then the very same <code>planProblems</code> function reads that real plan (the only difference: the protected type list for this run is <code>terraform_data</code>, because the authoring machine has no azurerm provider):</p>
<div class="out">$ terraform show -json tfplan  (trích resource_changes[0])
{"address":"terraform_data.postgres","type":"terraform_data","change":{"actions":["delete","create"]}}

planProblems(plan thật, protectedTypes = terraform_data):
  ✗ PLAN_DESTROY_PROTECTED terraform_data.postgres — kế hoạch delete+create trên tài nguyên giữ dữ liệu</div>
<p>The <code>change.actions</code> key with the value <code>["delete","create"]</code> is exactly how a real plan says "replace". For a database, "replace" means delete then create: the data is gone unless a backup exists. This is also the situation in lesson 10.3 (edit one line and the database disappears).</p>

<h4>The lab's Bicep file has passed the real Bicep CLI</h4>
<p>Part B uses the file <code>labflow-lab10.bicep</code>: one managed identity and one storage account, both tagged, the storage with public blob access turned off. Before handing it to you, the authoring machine ran lint and build for real:</p>
<pre><code class="language-text">targetScope = 'resourceGroup'

@description('Người chịu trách nhiệm, ghi vào tag')
param owner string

@description('Vùng Azure; mặc định lấy theo resource group')
param location string = resourceGroup().location

var suffix = uniqueString(resourceGroup().id)
var tags = {
  app: 'labflow'
  environment: 'lab'
  owner: owner
}

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-labflow-lab10'
  location: location
  tags: tags
}

resource uploads 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: take('stlab10&#36;{suffix}', 24)
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output storageName string = uploads.name
output identityPrincipalId string = identity.properties.principalId</code></pre>
<div class="out">$ az bicep version
Bicep CLI version 0.49.2 (b34271ac51)

$ az bicep lint --file labflow-lab10.bicep
(mã thoát 0; không có thông báo lỗi/cảnh báo)

$ az bicep build --file labflow-lab10.bicep --outfile labflow-lab10.json
(mã thoát 0; không có thông báo lỗi/cảnh báo)

ARM JSON sinh ra — loại tài nguyên và apiVersion:
  Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31  tags: có
  Microsoft.Storage/storageAccounts@2023-05-01  tags: có
  parameters: owner, location</div>
<p>Lint shows no warnings and build produces valid ARM JSON; but remember that lint and build only check syntax and types, not "will Azure let you create this name, in this region, with this account". Only what-if and a real create answer that.</p>

<h4>Which az commands the lab relies on, straight from the CLI</h4>
<p>This is the real <code>--help</code> of Azure CLI 2.93.0 (not logged in), excerpted to the parameters Part B uses:</p>
<div class="out">$ az version (dòng đầu)
azure-cli 2.93.0

$ az deployment group what-if --help
    --template-file -f             : The path to the template file or Bicep file.
    --parameters -p                : Supply deployment parameter values.

$ az deployment group create --help
    --name -n                                     : The deployment name.
    --mode                                        : The deployment mode.  Allowed values: Complete,
                                                    Incremental.  Default: Incremental.

$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.

$ az group exists --help
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az resource list --help
    --resource-group -g : Name of resource group. You can configure the default group using &#96;az
                          configure --defaults group=&lt;name&gt;&#96;.</div>
<p>Two notes from the output above: <code>--mode</code> defaults to Incremental (lesson 10.1 explained why Complete is dangerous, and this lab does not use it), and <code>az group delete</code> has <code>--no-wait</code>, so the command returns at once and the deletion continues on the Azure side; that is why you must check again with <code>az group exists</code>.</p>
<p>Finally, static checks of the lab files (really run): <code>terraform fmt -check</code> for the two backend files, shellcheck for the script, js-yaml reading the YAML files to be sure there is no indentation error:</p>
<div class="out">$ terraform fmt -check plan/backend.tf plan.fixed/backend.tf
(mã thoát 0; không có thông báo)

$ shellcheck lab-10.sh
(mã thoát 0; không có thông báo)

$ js-yaml: khoá cấp cao của từng tệp YAML
  plan/azure-pipelines.yml: trigger, pool, variables, stages
  plan.fixed/azure-pipelines.yml: trigger, pool, stages
  moc10.example.yml: topic, tool, bicepFile, pipelineFile, previewRead, rebuild, differenceNoticed, cleanup
  moc10.bad.yml: topic, tool, backendFile, planFile, pipelineFile, previewRead, rebuild, differenceNoticed, cleanup

$ JSON.parse: plan.json, rules.json
  plan/plan.json: hợp lệ
  plan.fixed/plan.json: hợp lệ
  rules.json: hợp lệ</div>

<h3>Part B — build, delete and rebuild on YOUR REAL account</h3>
<p>Prerequisites: you have an Azure account, <code>az login</code> is done, and you have set a budget and alerts as in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>. No budget, no Part B. The goal is to prove a sentence everyone says and few people test: "my infrastructure is code, I can rebuild it". This is the line you are about to run:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">what-if</span><span class="lz-d">Preview: two resources will be created, nothing deleted.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">create</span><span class="lz-d">Create for real; record the resource count, the storage name and the identity's principalId.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">delete the group</span><span class="lz-d">One command, the whole box. Wait until <code>az group exists</code> says <code>false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">rebuild</span><span class="lz-d">Run exactly the step 2 command again, from the same file, no clicking.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">compare</span><span class="lz-d">What is the same, what changed. Write one difference you found into the card.</span></div>
</div>
<p>The lab script touches only the resource group <code>rg-labflow-lab10</code>. The delete command refuses to run if the group lacks the tag <code>environment=lab</code> (the same convention as earlier labs):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# lab-10.sh dung | xem | xoa — dựng, xem trước, xoá nhóm tài nguyên của Lab 10.
# Chỉ chạm một resource group tên rg-labflow-lab10 có tag environment=lab. Chạy trên tài khoản của BẠN.
set -euo pipefail

RG="rg-labflow-lab10"
LOCATION="southeastasia"
FILE="labflow-lab10.bicep"
OWNER="&#36;{OWNER:?đặt OWNER=tên-bạn trước khi chạy}"

az account show --query "{subscription:name, user:user.name}" -o table

case "&#36;{1:-}" in
  xem)
    az group exists --name "$RG" | grep -q true || az group create --name "$RG" --location "$LOCATION" --tags environment=lab owner="$OWNER" -o none
    az deployment group what-if --resource-group "$RG" --template-file "$FILE" --parameters owner="$OWNER"
    ;;
  dung)
    az group create --name "$RG" --location "$LOCATION" --tags environment=lab owner="$OWNER" -o none
    az deployment group create --resource-group "$RG" --template-file "$FILE" --parameters owner="$OWNER" --name lab10 -o none
    az resource list --resource-group "$RG" --query "length(@)" -o tsv
    ;;
  xoa)
    tag="$(az group show --name "$RG" --query "tags.environment" -o tsv 2&gt;/dev/null || true)"
    if [ "$tag" != "lab" ]; then
      echo "Từ chối xoá: $RG không tồn tại hoặc không có tag environment=lab" &gt;&amp;2
      exit 1
    fi
    az group delete --name "$RG" --yes --no-wait
    echo "Đã gửi lệnh xoá $RG. Kiểm lại sau vài phút: az group exists --name $RG"
    ;;
  *)
    echo "dùng: OWNER=ten ./lab-10.sh dung|xem|xoa" &gt;&amp;2
    exit 2
    ;;
esac</code></pre>
<p>Step 1 — preview. Run <code>chmod +x lab-10.sh</code> once, then replace <code>ten-ban</code> with your name:</p>
<pre><code class="language-bash">export OWNER=ten-ban
./lab-10.sh xem</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> a table with your subscription name and user; then a what-if listing two resources (the managed identity <code>id-labflow-lab10</code> and a storage account whose name starts with <code>stlab10</code>) under Create, and no Delete section. The script creates the empty group before running what-if. For the symbol of each change type see lesson 10.1. <strong>Done when:</strong> you can say why there is no Delete (new group, nothing to delete) and you have copied the names of both resources.</p></div>
<p>Step 2 — build for real, then record three things you will compare later:</p>
<pre><code class="language-bash">./lab-10.sh dung
az deployment group show --resource-group rg-labflow-lab10 --name lab10 --query "properties.outputs" -o json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the last line of <code>dung</code> prints <code>2</code> (two resources); the <code>outputs</code> block contains <code>storageName</code> and <code>identityPrincipalId</code>, each with a <code>value</code>. Copy both values into your notes. If creating the storage fails with a name error, see the name-error section of lesson 10.1. <strong>Done when:</strong> you have the two recorded values and the number 2.</p></div>
<p>Step 3 — delete the whole box, then wait:</p>
<pre><code class="language-bash">./lab-10.sh xoa
az group exists --name rg-labflow-lab10</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the line "Đã gửi lệnh xoá rg-labflow-lab10…" (the script prints it in Vietnamese: "delete command sent"); at first <code>az group exists</code> still prints <code>true</code>, a few minutes later it prints <code>false</code>. <strong>Done when:</strong> you see exactly <code>false</code> before going to step 4.</p></div>
<p>Step 4 — rebuild with exactly the step 2 command, then compare with the recorded values:</p>
<pre><code class="language-bash">./lab-10.sh dung
az deployment group show --resource-group rg-labflow-lab10 --name lab10 --query "properties.outputs" -o json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the number <code>2</code> again. Compare the two values: the storage name is derived from the resource group ID with <code>uniqueString</code> (see the Bicep file), so with the same subscription and the same group name you predict it is the SAME; <code>identityPrincipalId</code> is the ID of a NEW identity that was just created, so you predict it is DIFFERENT. Check the prediction with your own eyes; do not trust the lesson's word. <strong>Done when:</strong> you can write one sentence in <code>differenceNoticed</code> about what you actually saw differ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Rebuildable" does not mean "recoverable".</strong> The test above proves the infrastructure rebuilds from a file, but the new storage is empty and the new identity has a new ID, so every role assignment that pointed at the old identity must be granted again. Anything that holds DATA (databases, blobs) needs its own backup and a rehearsed restore. In the real world GitLab.com on 31/01/2017 is the classic example: per GitLab's official post-incident report, an accidental deletion on the primary database host permanently lost data changes over roughly six hours, and several backup mechanisms did not work as people believed. Their lesson: a backup only counts once the restore has been rehearsed. See lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3</a> about delete locks, and chapter 7 about backups.</p></div>

<h3>🛠 Project Milestone 10 — hand in the card "my environment rebuilds from one file, through a gate with a guard"</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 (a self-chosen topic follows the same requirements; if one does not fit, write in the README which part replaces it). The table below is a suggestion, not an answer.</p>
<table>
<thead><tr><th>Topic</th><th>What gets "rebuilt" for the topic</th><th>What a machine must NEVER delete by itself</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>Identity, image storage, App Service plan and the web app of the booking API</td><td>The booking database, the sensor reading store</td></tr>
<tr><td>Library API</td><td>The web app of the renewal API and cover-image storage</td><td>The loans database</td></tr>
<tr><td>Small shop</td><td>Web app, product-image storage, Key Vault</td><td>The orders database</td></tr>
<tr><td>Submission and grading</td><td>The web app and the submissions storage</td><td>Submissions and grades</td></tr>
<tr><td>Your team's SWP391 project</td><td>The demo environment for the lecturer</td><td>Demo data entered by hand</td></tr>
<tr><td>Self-chosen</td><td>Two resources with no data, enough to prove a rebuild</td><td>Anything that holds real users' data</td></tr>
</tbody>
</table>
<p>Requirements of the milestone:</p>
<ol>
<li>One IaC file for your topic (Bicep, or Terraform with <code>backend.tf</code> and <code>plan.json</code>), and an <code>azure-pipelines.yml</code> that runs it. Both pass your three functions with 0 findings (the milestone checker re-runs the three functions on the files you submit). For Bicep, every resource has tags, there is no <code>allowBlobPublicAccess: true</code>, and no string that looks like a secret.</li>
<li>The card <code>moc10.yml</code>: <code>topic</code>; <code>tool</code> (<code>bicep</code> or <code>terraform</code>); the matching file paths; <code>previewRead: true</code> (you read the what-if or plan before creating); <code>rebuild</code> (group deleted and rebuilt, resource count before and after, date); <code>differenceNoticed</code> (≥ 20 characters, one place where the rebuild DIFFERS from the old one); <code>cleanup</code> (resource group deleted, with date).</li>
<li>It passes <code>node check-moc10.mjs moc10.yml ./iac.mjs</code> with the line "✓ thẻ Mốc 10 đạt" (the script prints "Milestone 10 card passed" in Vietnamese).</li>
<li>A 5–8 line README: one thing the checker CANNOT see (hint: it reads the files you submit, not the live configuration on Azure; it does not know whether the approver really read the what-if; it does not check that data came back after the rebuild).</li>
<li>When a VPS plus a script is still enough for your topic (see the cuongthai.com section below, in your own words).</li>
</ol>
<p>The milestone checker, run for real with the reference solution:</p>
<pre><code class="language-javascript">// check-moc10.mjs &lt;thẻ.yml&gt; [module] — kiểm thẻ Mốc 10 và chạy lại các hàm soát trên tệp bạn nộp. Mã thoát 1 nếu còn lỗi.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const the = process.argv[2] ?? 'moc10.yml';
const mod = await import(new URL(process.argv[3] ?? './iac.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const c = yaml.load(readFileSync(the, 'utf8')) ?? {};
const base = path.dirname(the);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
const str = (x, n = 1) =&gt; typeof x === 'string' &amp;&amp; x.trim().length &gt;= n;
const doc = (k) =&gt; { try { return readFileSync(path.join(base, c[k] ?? ''), 'utf8'); } catch { need(false, &#96;&#36;{k}: không đọc được tệp "&#36;{c[k] ?? ''}"&#96;); return null; } };
const show = (ten, ds) =&gt; { for (const f of ds) e.push(&#96;&#36;{ten}: &#36;{f.code} &#36;{f.where} — &#36;{f.msg}&#96;); };

need(str(c.topic), 'topic: chưa điền đề tài');
need(['bicep', 'terraform'].includes(c.tool), 'tool: phải là bicep hoặc terraform');
// 1. tệp IaC của bạn qua các hàm soát
if (c.tool === 'terraform') {
  const be = doc('backendFile'); if (be) show('backendFile', mod.backendProblems(be));
  const pl = doc('planFile'); if (pl) show('planFile', mod.planProblems(JSON.parse(pl), rules));
}
if (c.tool === 'bicep') {
  const b = doc('bicepFile');
  if (b) {
    const khoi = b.split(/^resource&#92;s/m).slice(1);
    need(khoi.length &gt; 0, 'bicepFile: không có resource nào');
    for (const k of khoi) {
      const ten = k.match(/^(&#92;w+)/)?.[1];
      if (/roleAssignments|diagnosticSettings/.test(k.split('&#92;n')[0])) continue;
      need(/&#92;btags&#92;s*:/.test(k), &#96;bicepFile: resource "&#36;{ten}" không có tags&#96;);
    }
    need(!/allowBlobPublicAccess:&#92;s*true/.test(b), 'bicepFile: allowBlobPublicAccess: true');
    need(!/(password|secret|accessKey)&#92;w*&#92;s*:&#92;s*'[^']{4,}'/i.test(b), 'bicepFile: có chuỗi giống bí mật gõ thẳng');
  }
}
const pp = doc('pipelineFile');
if (pp) show('pipelineFile', mod.pipelineProblems(yaml.load(pp)));
// 2. bằng chứng dựng lại
const r = c.rebuild ?? {};
need(r.deletedGroup === true, 'rebuild.deletedGroup: chưa xoá nhóm tài nguyên rồi dựng lại');
need(r.redeployed === true, 'rebuild.redeployed: chưa dựng lại từ tệp');
need(Number.isInteger(r.resourcesBefore) &amp;&amp; r.resourcesBefore &gt; 0, 'rebuild.resourcesBefore: cần số nguyên dương (từ az resource list)');
need(r.resourcesAfter === r.resourcesBefore, &#96;rebuild: số tài nguyên trước (&#36;{r.resourcesBefore}) và sau (&#36;{r.resourcesAfter}) phải bằng nhau&#96;);
need(c.previewRead === true, 'previewRead: chưa đọc what-if/plan trước khi tạo');
need(str(c.differenceNoticed, 20), 'differenceNoticed: ghi ≥ 20 ký tự một chỗ dựng lại KHÁC bản cũ (tên, ID, dữ liệu)');
// 3. dọn
const d = c.cleanup ?? {};
need(d.resourceGroupDeleted === true, 'cleanup.resourceGroupDeleted: chưa xoá nhóm tài nguyên của lab');
need(/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(String(d.date ?? '')), 'cleanup.date: cần ngày dạng YYYY-MM-DD');

if (e.length) { console.log(&#96;✗ thẻ Mốc 10 chưa đạt (&#36;{e.length} chỗ):&#96;); for (const x of e) console.log('  - ' + x); process.exit(1); }
console.log('✓ thẻ Mốc 10 đạt');</code></pre>
<p>A sample card for the topic "Club locker management" (a sample topic, not your answer; it points to the lab's Bicep file and the fixed pipeline file. The numbers in it are the example's numbers; you must enter YOUR real numbers):</p>
<pre><code class="language-yaml">topic: Quản lý tủ khoá của câu lạc bộ
tool: bicep
bicepFile: labflow-lab10.bicep
pipelineFile: plan.fixed/azure-pipelines.yml
previewRead: true
rebuild:
  deletedGroup: true
  redeployed: true
  resourcesBefore: 2
  resourcesAfter: 2
  date: "2026-12-12"
differenceNoticed: tên storage account trùng nhưng principalId của identity đã đổi, nên mọi gán quyền trỏ vào identity cũ mất tác dụng
cleanup:
  resourceGroupDeleted: true
  date: "2026-12-12"</code></pre>
<pre><code class="language-bash">node check-moc10.mjs moc10.example.yml ./iac.solution.mjs
node check-moc10.mjs moc10.bad.yml ./iac.solution.mjs</code></pre>
<div class="out">$ node check-moc10.mjs moc10.example.yml ./iac.solution.mjs
✓ thẻ Mốc 10 đạt
(mã thoát 0)</div>
<div class="out">$ node check-moc10.mjs moc10.bad.yml ./iac.solution.mjs
✗ thẻ Mốc 10 chưa đạt (19 chỗ):
  - backendFile: BE_SECRET access_key — access_key gõ thẳng trong tệp: bí mật sống lâu nằm trong git
  - backendFile: BE_KEY_GENERIC key — tên blob state mặc định: hai môi trường dễ dùng chung một state
  - planFile: PLAN_PUBLIC_BLOB azurerm_storage_account.uploads — allow_nested_items_to_be_public = true
  - planFile: PLAN_DESTROY_PROTECTED azurerm_postgresql_flexible_server.main — kế hoạch delete+create trên tài nguyên giữ dữ liệu
  - planFile: PLAN_HTTP azurerm_linux_web_app.api — https_only = false
  - planFile: PLAN_REGION azurerm_linux_web_app.api — vùng westeurope ngoài danh sách cho phép
  - planFile: PLAN_TAGS azurerm_linux_web_app.api — thiếu tag: owner
…</div>
<p>The sample card passes because it points at the fixed files; the deliberately broken card (<code>moc10.bad.yml</code>: the Terraform route, pointing at <code>plan/</code>, resource counts before and after that differ, not cleaned up) is caught at every spot. This is what a real repo should have in CI: the checker runs whenever someone changes an infrastructure file.</p>

<h3>Clean up and close Milestone 10</h3>
<p>At the end of the session, run right away:</p>
<pre><code class="language-bash">./lab-10.sh xoa
az group exists --name rg-labflow-lab10</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the "delete command sent" line; a few minutes later <code>az group exists</code> prints <code>false</code>. If you also did the Terraform route or created a connection or environment in Azure DevOps, delete those too. <strong>Done when:</strong> the Cost Management view no longer shows billable lab resources, and you can fill in <code>cleanup</code> truthfully.</p></div>

<h3>Rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to check</th></tr></thead>
<tbody>
<tr><td><code>backendProblems</code> passes all its tests</td><td>1</td><td>the backend section of <code>check-iac.mjs</code> is green</td></tr>
<tr><td><code>planProblems</code></td><td>2</td><td>the plan section is green</td></tr>
<tr><td><code>pipelineProblems</code></td><td>2</td><td>the pipeline section is green; total 29/29, 14 findings on <code>plan/</code>, 0 on <code>plan.fixed/</code></td></tr>
<tr><td>Part B: what-if read before create, build, delete, rebuild, with screenshots or pasted output</td><td>2</td><td>the resource count is equal in both runs; the two recorded values</td></tr>
<tr><td>Milestone 10: the card passes the checker and is honest about reality</td><td>1</td><td><code>check-moc10.mjs</code> and <code>report-iac.mjs</code> are clean on your files</td></tr>
<tr><td><code>differenceNoticed</code> names a real difference</td><td>1</td><td>the grader asks: "which command did you use to check?"</td></tr>
<tr><td>Cleanup + a README naming what the checker cannot see</td><td>1</td><td><code>az group exists</code> prints <code>false</code>; the README has a clear paragraph</td></tr>
</tbody>
</table>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Add a rule <code>PLAN_SKU_EXPENSIVE</code>: block a <code>sku_name</code> that appears in an expensive list you put in <code>rules.json</code>. Write the red test first. State in the README where you took that list from: prices change over time, so cite the official pricing page instead of copying numbers.</li>
<li>Write an <code>azure-pipelines.yml</code> for the checks of your own repo: run <code>node check-iac.mjs</code> and <code>node report-iac.mjs plan.fixed</code> on every PR that edits an infrastructure file, so a machine blocks changes that dirty the pipeline. Hint: lesson 9.2 for <code>trigger</code> and the build validation policy in lesson 8.2.</li>
<li>The real Terraform route: build the backend as in lesson 10.2, run <code>terraform plan -out</code> then <code>terraform show -json</code> on your azurerm configuration and give that JSON file to <code>planProblems</code>. Your machine will have the azurerm provider; compare the fields of a real plan with the lab's hand-written file and note in the README which fields the checker assumes.</li>
<li>Put a delete lock (<code>CanNotDelete</code>, lesson 1.3) on the resource group and then try <code>./lab-10.sh xoa</code>: what happens, and with which permission do you remove the lock?</li>
</ul>

<h3>With cuongthai.com (one VPS + Compose + script): how is this done today, and when is it worth it?</h3>
<p>Today cuongthai.com is built by hand once: a VPS, Compose, nginx, then the <code>deploy-nha.sh</code> script that pulls images and swaps them. Its "infrastructure" is one machine and one folder holding <code>.env</code>. The question worth asking is: if the VPS died completely, which part of the rebuild already lives in a file, and which part lives only in your head? For a single machine like this, a full IaC file like this lab is overkill: the cost of writing it and keeping it true is larger than the risk. But two small habits are worth taking home: write the rebuild steps into a file in the repo (even a plain script), and rebuild once as a test to learn whether it really rebuilds.</p>
<p>One thing cuongthai.com did live through matches layer 3 of the lab: it moved from deploying automatically on push to a hand-run script with a fixed order, after two auto-triggered deploys raced each other and caused errors (03/07 and 06/07/2026). The spirit is the same as what <code>PL_APPLY_NOT_DEPLOYMENT</code> and <code>PL_APPLY_ANYBRANCH</code> protect: a gate that a person presses, a fixed order, no race. The mechanisms of this chapter are worth it when more than one person may change the infrastructure, when there is more than one environment, or when a customer demands to know who changed what and when. When only you edit one VPS, a script with checks is enough.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Every infrastructure change goes through a PR:</strong> IaC files in the repo, the plan or what-if attached to the PR, another person reads and approves; after the merge a pipeline applies exactly the approved plan in a production environment with an Approval.</li>
<li><strong>Interns usually get only Reader or Contributor on one resource group</strong> in the customer's tenant, not on the whole subscription. Your "rebuild the environment" work will happen in the resource group you were given, not anywhere else.</li>
<li><strong>Owner, environment and cost tags on every resource</strong>, often enforced by Azure Policy. An untagged resource is one nobody claims when the bill arrives.</li>
<li><strong>Two identities for one pipeline:</strong> one read-only for plan or what-if, one with write access for apply that can only be used in the environment with approval. No long-lived client secret: use workload identity federation.</li>
<li><strong>State, or the deployment history, is treated as sensitive:</strong> a dedicated state container, narrow read permission, never commit state to git.</li>
<li><strong>Traceability for outsourcing customers:</strong> an infrastructure change is linked to a work item in Azure Boards through a commit or PR, because customers often demand to know "who changed what, for which task".</li>
</ul>
<p>An intern DevOps's first week on such a project usually goes: read the infrastructure repo, run what-if or plan on a branch, understand why it wants to delete something, and NOT press apply until somebody has approved. Knowing how to read a plan that contains a delete line is the most valuable week-one skill.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What are what-if or terraform plan for? How do they differ from apply?"</strong></p>
<ul>
<li><em>Sample answer:</em> They preview how the system will change (create, update, delete) without changing anything. Apply or create actually performs it. Read the plan first to catch surprises, especially a delete or replace line on something that holds data.</li>
<li><em>Follow-up:</em> "Does a green plan prove apply will succeed?" No: a plan does not guarantee permissions, quotas or valid resource names; what-if only previews the changes and does not guarantee that create will succeed: missing permissions, an exhausted quota, a storage name that is already taken, or an Azure Policy denial can each make the create fail even when what-if looks clean.</li>
<li><em>Common mistake:</em> saying "plan is a dry run, it is safe so no need to read it". Plan is safe, but only useful when somebody READS it.</li>
</ul>
<p><strong>2. (Fresher) "What is Terraform state, why keep it in Blob Storage and why does it need a lock?"</strong></p>
<ul>
<li><em>Sample answer:</em> State is the ledger of which real resource matches which block in the configuration. It lives in a shared place so the team and the pipeline see the same ledger. The lock stops two applies from overwriting each other.</li>
<li><em>Follow-up:</em> "What is sensitive in state?" It can contain secret values in plain text, so read access to state counts as read access to secrets.</li>
<li><em>Common mistake:</em> committing the state file to git, or using one state blob name for every environment.</li>
</ul>
<p><strong>3. (1–2 years) "What does a safe IaC apply pipeline look like?"</strong></p>
<ul>
<li><em>Sample answer:</em> Plan runs on the PR with a read-only identity; the plan is stored as an artifact; apply sits in a deployment job tied to a production environment with an Approval, runs only on the main branch, takes exactly the stored plan file instead of making a new plan, uses its own write identity, and authenticates with workload identity federation.</li>
<li><em>Follow-up:</em> "Why not let apply re-plan?" Because infrastructure may have changed between approval and apply; the approved plan must be the plan that runs.</li>
<li><em>Common mistake:</em> <code>-auto-approve</code> in the pipeline and a single service principal with the Owner role.</li>
</ul>
<p><strong>4. (3+ years) "Bicep or Terraform for this customer? Is 'rebuildable' enough for disaster recovery?"</strong></p>
<ul>
<li><em>Sample answer:</em> Bicep if the project is Azure-only and you want new features early and no state to keep; Terraform if multi-cloud or the team already has experience and modules. IaC only rebuilds infrastructure. Data, secrets and role assignments for a new identity need their own strategy (backups, rehearsed restores, a process for granting roles).</li>
<li><em>Follow-up:</em> "How do you know running resources have drifted from the code?" Run what-if or plan on a schedule, record the drift, and have a policy that blocks manual edits in the portal on production.</li>
<li><em>Common mistake:</em> answering "we have Terraform so recovery is done" without mentioning data.</li>
</ul>

<h3>The attacker's corner: the checker is also an attack surface, and it only sees what it is given</h3>
<p>The lab's checker reads files. A bad actor (or a careless teammate) does not need to break the checker; they only need to give it a different file from what really runs: edit by hand in the portal after the pipeline finishes, put a secret variable in a variable library instead of the YAML, or add a step that downloads a script from the internet and runs it. No rule here catches that. That is why lesson 10.3 adds a layer on the Azure side (Azure Policy) and narrows permissions on the identity side.</p>
<p>Recall two identity incidents from this course: according to Microsoft, Midnight Blizzard (01/2024) got in through an old test account (MSRC) without MFA (a detail from the Microsoft Security blog of 25/01/2024, see lesson 2.4), and Storm-0558 (07/2023) involved a stolen token signing key. What they share with the lab: the most dangerous thing is often an old key that nobody remembers and that lives for a long time. The lab's <code>BE_SECRET</code> and <code>PL_SECRET</code> are small-scale relatives. Read the originals in the two MSRC link cards below; this lesson adds no detail beyond theirs.</p>

<h3>✅ Reference solution (read only after you are done)</h3>
<p>This is <code>iac.solution.mjs</code>, the version with all three functions done. Read it AFTER you try, then compare with yours: yours being different is not wrong, as long as the 29 tests are green and the two reports give 14 and 0.</p>
<pre><code class="language-javascript">// iac.mjs — LỜI GIẢI THAM KHẢO: ba hàm soát một thay đổi hạ tầng LabFlow trước khi apply.
// Mỗi hàm trả mảng phát hiện { code, where, msg }. Mảng rỗng nghĩa là sạch.
// Đây là bộ luật TỰ ĐẶT của bài (dựa trên các bài 10.1–10.3); KHÔNG phải công cụ chính thức của Microsoft hay HashiCorp.

const arr = (x) =&gt; (x === undefined || x === null || x === '' ? [] : Array.isArray(x) ? x : [x]);
const find = (code, where, msg) =&gt; ({ code, where, msg });

export function stagesOf(doc) {
  return arr(doc?.stages);
}
export function jobsOf(stage) {
  return arr(stage?.jobs);
}
export function stepsOf(job) {
  return arr(job?.steps ?? job?.strategy?.runOnce?.deploy?.steps);
}
export function envName(job) {
  const e = job?.environment;
  return typeof e === 'string' ? e.split('.')[0] : (e?.name ?? '').split('.')[0];
}
export function scriptsOf(step) {
  return [step.script, step.bash, step.pwsh, step.powershell, step.inputs?.inlineScript].filter((x) =&gt; typeof x === 'string');
}
// Dòng lệnh thật: bỏ dòng trống và dòng chú thích bắt đầu bằng #
const linesOf = (text) =&gt; text.split('&#92;n').map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'));

// Phụ thuộc hiệu lực: có khoá dependsOn thì theo nó (rỗng nghĩa là chạy độc lập); không có thì nối đuôi stage đứng trước.
function effectiveDeps(stages) {
  const m = new Map();
  stages.forEach((st, i) =&gt; {
    if (Object.hasOwn(st, 'dependsOn')) m.set(st.stage, arr(st.dependsOn));
    else m.set(st.stage, i &gt; 0 ? [stages[i - 1].stage] : []);
  });
  return m;
}
function ancestors(name, deps, seen = new Set()) {
  for (const d of deps.get(name) ?? []) if (!seen.has(d)) { seen.add(d); ancestors(d, deps, seen); }
  return seen;
}

// ───── Hàm 1: khối backend "azurerm" (bài 10.2)
export function backendProblems(tf) {
  const m = tf.match(/backend&#92;s+"azurerm"&#92;s*&#92;{([&#92;s&#92;S]*?)&#92;n&#92;s*&#92;}/);
  if (!m) return [find('BE_MISSING', 'backend', 'không có khối backend "azurerm": state sẽ nằm trên máy người chạy')];
  const attr = (k) =&gt; m[1].match(new RegExp(&#96;^&#92;&#92;s*&#36;{k}&#92;&#92;s*=&#92;&#92;s*(.+)$&#96;, 'm'))?.[1].trim();
  const out = [];
  for (const k of ['access_key', 'sas_token', 'client_secret'])
    if (attr(k)) out.push(find('BE_SECRET', k, &#96;&#36;{k} gõ thẳng trong tệp: bí mật sống lâu nằm trong git&#96;));
  const key = attr('key')?.replace(/"/g, '');
  if (key === 'terraform.tfstate') out.push(find('BE_KEY_GENERIC', 'key', 'tên blob state mặc định: hai môi trường dễ dùng chung một state'));
  return out;
}

// ───── Hàm 2: plan JSON do "terraform show -json" sinh ra (bài 10.2, 10.3)
export function planProblems(plan, rules) {
  const out = [];
  for (const rc of plan?.resource_changes ?? []) {
    const act = rc.change?.actions ?? [];
    const after = rc.change?.after;
    if (act.includes('delete') &amp;&amp; rules.protectedTypes.includes(rc.type))
      out.push(find('PLAN_DESTROY_PROTECTED', rc.address, &#96;kế hoạch &#36;{act.join('+')} trên tài nguyên giữ dữ liệu&#96;));
    if (!after) continue;
    if (after.allow_nested_items_to_be_public === true) out.push(find('PLAN_PUBLIC_BLOB', rc.address, 'allow_nested_items_to_be_public = true'));
    if (after.https_only === false) out.push(find('PLAN_HTTP', rc.address, 'https_only = false'));
    if (after.location &amp;&amp; !rules.allowedLocations.includes(after.location))
      out.push(find('PLAN_REGION', rc.address, &#96;vùng &#36;{after.location} ngoài danh sách cho phép&#96;));
    if (rules.taggedTypes.includes(rc.type)) {
      const thieu = rules.requiredTags.filter((t) =&gt; !after.tags?.[t]);
      if (thieu.length) out.push(find('PLAN_TAGS', rc.address, &#96;thiếu tag: &#36;{thieu.join(', ')}&#96;));
    }
  }
  return out;
}

// ───── Hàm 3: azure-pipelines.yml chạy IaC (bài 10.3)
const IS_APPLY = /terraform&#92;s+apply&#92;b|az&#92;s+deployment&#92;s+(group|sub|mg|tenant)&#92;s+create&#92;b/;
const IS_PREVIEW = /terraform&#92;s+plan&#92;b|&#92;bwhat-if&#92;b/;
const SECRET_NAME = /(client_?secret|access_?key|password|sas_?token)/i;

function variablesOf(doc) {
  const v = doc?.variables;
  if (Array.isArray(v)) return v.filter((x) =&gt; x?.name).map((x) =&gt; [x.name, x.value]);
  return Object.entries(v ?? {});
}

export function pipelineProblems(doc) {
  const out = [];
  const seen = new Set();
  const add = (code, where, msg) =&gt; {
    if (!seen.has(code + where)) { seen.add(code + where); out.push(find(code, where, msg)); }
  };
  const stages = stagesOf(doc);
  const deps = effectiveDeps(stages);
  const previewStages = new Set();
  const connPreview = new Set();
  const connApply = new Map();

  for (const st of stages) {
    for (const job of jobsOf(st)) {
      for (const step of stepsOf(job)) {
        const conn = step.inputs?.azureSubscription;
        for (const text of scriptsOf(step)) {
          for (const line of linesOf(text)) {
            if (IS_PREVIEW.test(line)) { previewStages.add(st.stage); if (conn) connPreview.add(conn); }
            if (/-lock=false/.test(line)) add('PL_LOCK_OFF', st.stage, 'tắt khoá state: hai lần chạy ghi đè nhau');
            if (/ARM_CLIENT_SECRET&#92;s*=/.test(line)) add('PL_SECRET', st.stage, 'gán ARM_CLIENT_SECRET trong script');
            if (!IS_APPLY.test(line)) continue;
            if (conn) connApply.set(st.stage, conn);
            if (!job.deployment || !envName(job)) add('PL_APPLY_NOT_DEPLOYMENT', &#96;&#36;{st.stage}/&#36;{job.job ?? job.deployment}&#96;, 'apply nằm ngoài deployment job có environment: không có chỗ gắn Approval');
            if (!/refs&#92;/heads&#92;/main/.test(st.condition ?? '')) add('PL_APPLY_ANYBRANCH', st.stage, 'stage apply không giới hạn ở nhánh main');
            if (/terraform&#92;s+apply&#92;b/.test(line)) {
              const args = line.split(/&#92;s+/).slice(line.split(/&#92;s+/).indexOf('apply') + 1);
              if (args.includes('-auto-approve')) add('PL_AUTO_APPROVE', st.stage, '-auto-approve: apply không dừng chờ ai');
              if (!args.some((a) =&gt; !a.startsWith('-'))) add('PL_APPLY_NO_PLANFILE', st.stage, 'apply không nhận tệp plan: sẽ tự lập kế hoạch mới, không phải bản đã duyệt');
            }
          }
        }
      }
    }
  }
  for (const [stage, conn] of connApply) {
    const hasPreview = [...ancestors(stage, deps)].some((a) =&gt; previewStages.has(a));
    if (!hasPreview) add('PL_NO_PREVIEW', stage, 'trước stage apply không có stage plan hoặc what-if');
    if (connPreview.has(conn)) add('PL_SAME_CONNECTION', stage, &#96;plan và apply dùng chung connection "&#36;{conn}": không tách quyền đọc khỏi quyền ghi&#96;);
  }
  for (const [name, value] of variablesOf(doc))
    if (SECRET_NAME.test(name) &amp;&amp; typeof value === 'string' &amp;&amp; value &amp;&amp; !value.startsWith('$(')) add('PL_SECRET', name, 'biến giống bí mật mà giá trị gõ thẳng trong YAML');
  return out;
}</code></pre>
<p>Two things are worth studying in the solution. First, <code>pipelineProblems</code> checks LINE by line, not per script block, and uses a <code>seen</code> set so one flaw is reported once per stage. Second, <code>PL_NO_PREVIEW</code> and <code>PL_SAME_CONNECTION</code> need to look at the whole pipeline, not one step, so they are computed after every step has been visited. This is where a "one line, one rule" checker is not enough.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if the checker says clean but production is still broken?</strong> Ask first: is the broken thing in the files given to the checker? If someone edited by hand in the portal, the file and reality have drifted and the machine does not know. The way out: run what-if or plan on a schedule to see drift, and limit who may edit by hand.</li>
<li><strong>What if you deleted the resource group, the storage is empty, and you still get a name error on rebuild?</strong> Storage names must be globally unique; lesson 10.1 shows how to read this error. The lab uses <code>uniqueString</code> to lower the odds, not to rule it out.</li>
<li><strong>What if you are an intern and the plan shows a delete line for something you do not understand?</strong> Do not apply, and do not edit things until the line goes away. Screenshot that line and send it to the owner with the question "why does it want to delete this?". A good question in week one is cheaper than a lost database.</li>
<li><strong>What if the customer uses GitHub Actions rather than Azure Pipelines?</strong> The three layers still hold; only the YAML syntax changes (lesson 9.8 compared the two sides). You rewrite <code>pipelineProblems</code> for the workflow syntax, and the ideas (a gate with a person, the exact plan, two identities) stay the same.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>plan.fixed/plan.json</code> to <code>thu.json</code>, change <code>azurerm_linux_web_app.api</code> to <code>"location": "eastus"</code> and remove its <code>project</code> tag; run <code>planProblems</code> on <code>thu.json</code> (through a short script you write yourself) and predict the codes before you look.</li>
<li>In <code>plan/azure-pipelines.yml</code>, change exactly ONE line so that <code>PL_AUTO_APPROVE</code> disappears; run <code>node report-iac.mjs plan</code> and explain why <code>PL_APPLY_NO_PLANFILE</code> is still there.</li>
<li>Run <code>node report-iac.mjs plan.fixed ./iac.mjs</code> again with your own functions: exactly 0 findings.</li>
<li>Do Part B up to deleting and rebuilding, then fill in <code>moc10.yml</code>.</li>
</ol><p><strong>Done when:</strong> <code>29/29 phép thử đạt</code> appears, the report gives 14 on <code>plan/</code> and 0 on <code>plan.fixed/</code>, and <code>check-moc10.mjs</code> prints "✓ thẻ Mốc 10 đạt".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">what-if</span><span class="v">An ARM/Bicep command that shows which resources would be created, updated or deleted without changing anything.</span></div>
<div class="kv"><span class="k">plan</span><span class="v">Terraform's preview; saved to a file so you apply exactly the approved plan.</span></div>
<div class="kv"><span class="k">state</span><span class="v">Terraform's ledger of which real resource matches which block in the configuration.</span></div>
<div class="kv"><span class="k">backend</span><span class="v">Where remote state lives; on Azure, a blob in a storage account.</span></div>
<div class="kv"><span class="k">deployment job</span><span class="v">The Azure Pipelines job type that can be bound to an environment so an Approval applies.</span></div>
<div class="kv"><span class="k">environment</span><span class="v">The Azure DevOps object where approval gates for production are placed.</span></div>
<div class="kv"><span class="k">tag</span><span class="v">A name-value pair on a resource that tells you owner, environment and cost.</span></div>
<div class="kv"><span class="k">managed identity</span><span class="v">An identity tied to a resource, with no secret held by anyone; a rebuild gives a new identity.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An infrastructure checker blocks the easy-to-see mistakes (typed keys, deleting things that hold data, apply with no guard) so the reviewer can focus on the hard ones.</li>
<li>Only "has a flaw" tests prove a checking function correct; a green "clean" test does not.</li>
<li>Apply must take exactly the approved plan, in a deployment job with an environment, with a separate write identity and no long-lived secret.</li>
<li>"Rebuildable from a file" must be tested by really deleting and really rebuilding; then you see what is the same and what changed (such as the identity ID).</li>
<li>Rebuilding infrastructure does not recover data: data needs its own backup and a rehearsed restore.</li>
<li>The checker only sees the files it is given, so you also need Azure Policy and narrow permissions on the Azure side.</li>
</ul>

<p>📌 Read more from official sources:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bicep overview (Microsoft Learn)</span><span class="lc-sub">The original Bicep documentation: declarations, what-if, and how it differs from ARM JSON.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Terraform provider azurerm</span><span class="lc-sub">Look up resource names and arguments (<code>allow_nested_items_to_be_public</code>, the azurerm backend…) before writing a rule.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines (Microsoft Learn)</span><span class="lc-sub">Stages, deployment jobs, environments, Approval: read it to know which gates a machine cannot replace.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — postmortem of the 31/01/2017 outage</span><span class="lc-sub">The lesson "a backup only has value once a restore has been rehearsed", used in the rebuild part.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Microsoft's own report on old keys and accounts nobody remembers.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">MSRC — Storm-0558 (07/2023)</span><span class="lc-sub">Microsoft's own report on the stolen token-signing key.</span></span>
</a>
<p>Next lesson: <a href="/courses/azure-devops/learn?lessonSlug=azd-10-5-quiz">10.5 — Chapter 10 quiz</a>. The course named above is the base for learning Terraform in depth at <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (in preparation) and the <a href="/roadmap/devops">DevOps</a> roadmap.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Lab và Mốc dự án 10</span>
<h2>Lab 10: viết ba hàm để máy soát thay đổi hạ tầng LabFlow trước khi nó chạm Azure, rồi xoá sạch và dựng lại chỉ bằng một tệp</h2>
<p class="lead">Lab này gộp ba bài của chương 10 (Bicep, Terraform với state trên Blob, dây chuyền IaC có duyệt trong Azure Pipelines) thành một việc giống tuần thứ hai đi thực tập: nhận một thay đổi hạ tầng "chạy được rồi" và chỉ ra chỗ nào sẽ làm đau khi apply, rồi chứng minh môi trường dựng lại được từ tệp chứ không từ trí nhớ. Phần A làm trên máy bạn, không cần tài khoản Azure. Phần B dựng và xoá thật trên tài khoản của bạn.</p>

<h3>Lộ trình tối thiểu — làm theo thứ tự này, đừng đọc hết trước</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép tệp, cài js-yaml</span><span class="lz-d">Tạo thư mục <code>lab10</code>, chép các tệp ở mục "Các tệp của lab". Chạy <code>npm init -y</code> rồi <code>npm install js-yaml@4</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phần A</span><span class="lz-d">Chạy <code>node check-iac.mjs ./iac.mjs</code>, sửa ba hàm tới khi xanh 29/29. Đây là lõi của lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần B và Mốc 10</span><span class="lz-d">Chỉ sau khi Phần A xanh: xem trước (what-if), dựng, xoá, dựng lại nhóm tài nguyên của lab, so hai lần, điền thẻ <code>moc10.yml</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn</span><span class="lz-d">Chạy <code>./lab-10.sh xoa</code>. Lab ít tốn tiền, nhưng thói quen "dọn ngay trong buổi" là thứ nhà tuyển dụng muốn thấy.</span></div>
</div>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu số đo cảm biến). Thứ Sáu, anh trưởng nhóm nhắn: "Thứ Hai khách sang xem. Em dựng cho anh môi trường lab từ repo, không bấm tay trên portal. Và trước khi chạm Azure thì cho anh biết thay đổi này có gì nguy hiểm". Anh gửi một bản nháp có ba tệp: <code>backend.tf</code> (nơi cất state của Terraform), <code>plan.json</code> (kết quả <code>terraform show -json</code> của bản nháp) và <code>azure-pipelines.yml</code> (dây chuyền chạy IaC). Ba tệp "chạy được trên máy anh" nhưng nếu khách soát thì bạn không trả lời nổi ba câu: "Chìa khoá của state nằm đâu?", "Ai bấm được apply và apply đúng bản nào?", "Nếu xoá hết thì dựng lại bao lâu và có giống cũ không?".</p>
<p>Liên tưởng đời thường: trước ngày giao nhà, kỹ sư không chỉ nhìn bản vẽ. Anh ấy đi một vòng với danh sách kiểm: ống nước có khoá van chưa, cửa chính có biển ghi ai giữ chìa không, tường nào bị đập nhầm thành tường chịu lực. Ba hàm bạn viết là vòng đi đó, nhưng để máy đi thay, vào mỗi lần có thay đổi.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 3 — Dây chuyền (10.3)</span><span class="lz-v">Apply nằm trong deployment job có environment để gắn Approval, chỉ apply đúng tệp plan đã lưu, không <code>-auto-approve</code>, không tắt khoá, plan và apply dùng hai connection khác nhau, không biến bí mật gõ trong YAML. Hàm <code>pipelineProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — Kế hoạch thay đổi (10.1, 10.2)</span><span class="lz-v">Plan có xoá hay thay thế tài nguyên giữ dữ liệu không, blob có công khai không, vùng và nhãn (tag) đúng quy ước không. Hàm <code>planProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 1 — Nơi cất state (10.2)</span><span class="lz-v">Backend (nơi cất sổ trạng thái) có chìa khoá gõ thẳng không, tên blob state có đủ riêng cho từng môi trường không. Hàm <code>backendProblems</code>.</span></div>
</div>
<p>Cả ba lớp cùng trả lời một câu: máy có thể chặn thay đổi nguy hiểm TRƯỚC khi người duyệt phải đọc bằng mắt hay không. Máy không thay người duyệt, nó dọn bớt lỗi dễ thấy để người tập trung vào lỗi khó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS — 11.4 State: backend S3, khoá và lệch cấu hình</a>: state là sổ ghi tài nguyên nào do Terraform quản lý, đặt từ xa và có khoá để hai lần apply không ghi đè nhau. Ở Azure ý đó giữ nguyên (backend <code>azurerm</code> trên Blob Storage, bài 10.2); lab này không dạy lại mà bắt máy kiểm xem cấu hình có làm hỏng nó không.</p></div>

<h3>Bạn mang gì từ ba bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở hàm</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">10.1 Bicep</a></td><td>Tệp Bicep khai báo tài nguyên, <code>what-if</code> (xem trước thay đổi) trước khi tạo; Incremental thêm/sửa, Complete có thể xoá; Bicep không có state.</td><td>Phần B, <code>planProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2 Terraform azurerm</a></td><td>State trên Blob có khoá; xác thực backend và provider là hai chuyện; chìa khoá tài khoản storage là chìa sống lâu.</td><td><code>backendProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-10-3-pipeline-iac">10.3 Dây chuyền IaC có duyệt</a></td><td>Plan trên PR, apply đúng bản plan đã lưu trong deployment job có environment, hai danh tính (đọc / ghi), Azure Policy là người gác ở phía Azure.</td><td><code>pipelineProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4 Service connection</a></td><td>Kết nối dùng workload identity federation, không bí mật sống lâu.</td><td><code>pipelineProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3 ARM và resource group</a></td><td>Resource group là thùng đồ: xoá thùng là xoá hết bên trong, và tag giúp biết thùng của ai.</td><td>Phần B</td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<ul>
<li><strong>Chạy thật ở máy soạn (có khối output):</strong> <code>az … --help</code> của Azure CLI 2.93.0 (không đăng nhập), ba hàm kiểm và phép thử, báo cáo, bộ kiểm Mốc 10, Bicep CLI (<code>az bicep lint</code>, <code>build</code>) trên tệp Bicep của lab, <code>terraform fmt</code>, js-yaml, shellcheck, và một bản plan THẬT của Terraform 1.5.7 (dùng tài nguyên dựng sẵn <code>terraform_data</code>, không cần Azure). Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về phiên bản và đường dẫn.</li>
<li><strong>Dữ liệu viết tay (không phải đầu ra của công cụ):</strong> <code>plan/plan.json</code> và <code>plan.fixed/plan.json</code> mô tả theo hình dạng của <code>terraform show -json</code> (các khoá <code>resource_changes</code>, <code>change.actions</code>, <code>change.after</code>), nhưng KHÔNG sinh ra từ provider azurerm thật vì máy soạn không có tài khoản Azure. Một plan thật có thêm rất nhiều trường; bộ kiểm chỉ đọc vài trường. Bộ luật (<code>rules.json</code>) là luật tự đặt của bài, không phải của Microsoft hay HashiCorp.</li>
<li><strong>Lệnh cho bạn gõ trên tài khoản của bạn (không có output trong bài):</strong> mọi lệnh <code>az</code> chạm Azure ở Phần B. Bài không biết subscription hay ID của bạn nên không bịa kết quả. Mỗi khối có ô "cần thấy" bằng lời và "Đạt khi".</li>
<li><strong>Không có mô phỏng giả làm thật:</strong> bài này không mô phỏng Azure. Khi một hàm đọc tệp viết tay, bài nói rõ nó đọc tệp viết tay.</li>
</ul>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><code>backendProblems(tf)</code>: bắt <code>access_key</code>, <code>sas_token</code> hay <code>client_secret</code> gõ thẳng trong khối backend (<code>BE_SECRET</code>); tên blob state mặc định <code>terraform.tfstate</code> (<code>BE_KEY_GENERIC</code>); thiếu khối <code>backend "azurerm"</code> (<code>BE_MISSING</code>, đã viết sẵn). Không có <code>key</code> là hợp lệ vì nó có thể được truyền lúc <code>init</code>.</li>
<li><code>planProblems(plan, rules)</code>: bắt xoá hoặc thay thế (<code>delete</code> trong <code>actions</code>) tài nguyên thuộc <code>protectedTypes</code> (đã viết sẵn một mã để bạn học cách đọc), blob công khai, <code>https_only = false</code>, vùng ngoài <code>allowedLocations</code>, thiếu nhãn trong <code>requiredTags</code> (chỉ với loại nằm trong <code>taggedTypes</code>).</li>
<li><code>pipelineProblems(doc)</code>: bắt apply ngoài deployment job có environment, apply không giới hạn ở nhánh <code>main</code>, <code>-auto-approve</code>, apply không nhận tệp plan, <code>-lock=false</code>, stage apply không đứng sau stage plan hay what-if, plan và apply dùng chung connection, biến giống bí mật gõ thẳng. Dùng được cho cả mẫu Terraform lẫn mẫu Bicep.</li>
<li>Đạt <code>29/29 phép thử đạt</code>; trên <code>plan/</code> ra đúng 14 phát hiện (2 + 5 + 7), trên <code>plan.fixed/</code> ra 0.</li>
<li>Phần B: dựng nhóm tài nguyên <code>rg-labflow-lab10</code> từ <code>labflow-lab10.bicep</code>, xoá, dựng lại bằng đúng lệnh cũ, so số tài nguyên và định danh.</li>
<li>Mốc 10: thẻ <code>moc10.yml</code> qua <code>check-moc10.mjs</code>; dọn sạch tài nguyên.</li>
</ol>

<h3>Các tệp của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p>Tạo thư mục <code>lab10</code>, vào đó chạy <code>npm init -y</code> và <code>npm install js-yaml@4</code> (lệnh trên máy bạn, cần Node 22 trở lên; không phải sửa <code>package.json</code>, vì Node luôn đọc tệp <code>.mjs</code> như ES module). Tệp thứ nhất là backend của bản nháp. Chìa khoá giả ở đây chỉ là một câu chữ vô nghĩa, và cố ý có hai lỗi:</p>
<pre><code class="language-text">terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatelabflow"
    container_name       = "tfstate"
    key                  = "terraform.tfstate"
    access_key           = "tam-thoi-se-doi-sau"
  }
}</code></pre>
<p>Tệp thứ hai là bản plan nháp, viết tay theo hình dạng của <code>terraform show -json</code>. Nhớ: tệp này do tay chép, không xuất từ Azure:</p>
<pre><code class="language-json">{
  "format_version": "1.2",
  "resource_changes": [
    {
      "address": "azurerm_resource_group.app",
      "type": "azurerm_resource_group",
      "change": { "actions": ["no-op"], "after": { "location": "southeastasia", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_storage_account.uploads",
      "type": "azurerm_storage_account",
      "change": { "actions": ["update"], "after": { "location": "southeastasia", "allow_nested_items_to_be_public": true, "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_postgresql_flexible_server.main",
      "type": "azurerm_postgresql_flexible_server",
      "change": { "actions": ["delete", "create"], "after": { "location": "southeastasia", "sku_name": "B_Standard_B1ms", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_linux_web_app.api",
      "type": "azurerm_linux_web_app",
      "change": { "actions": ["create"], "after": { "location": "westeurope", "https_only": false, "tags": { "environment": "lab", "project": "labflow" } } }
    }
  ]
}</code></pre>
<p>Tệp thứ ba là dây chuyền nháp, cũng cố ý có lỗi:</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

variables:
  - name: ARM_CLIENT_SECRET
    value: tam-thoi-se-doi-sau

stages:
  - stage: Plan
    jobs:
      - job: PlanJob
        steps:
          - task: AzureCLI@2
            displayName: terraform plan
            inputs:
              azureSubscription: sc-labflow
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                terraform init -input=false
                terraform plan -input=false -out=tfplan

  - stage: Apply
    dependsOn: Plan
    jobs:
      - job: ApplyJob
        steps:
          - task: AzureCLI@2
            displayName: terraform apply
            inputs:
              azureSubscription: sc-labflow
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                terraform init -input=false
                terraform apply -auto-approve -lock=false</code></pre>
<p>Ba tệp "đã sửa" nằm trong <code>plan.fixed/</code>. Chúng để so sánh sau khi làm xong, nên mở chúng SAU Phần A. <code>plan.fixed/backend.tf</code>:</p>
<pre><code class="language-text">terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatelabflow"
    container_name       = "tfstate"
    key                  = "labflow/prod.tfstate"
    use_azuread_auth     = true
  }
}</code></pre>
<p><code>plan.fixed/plan.json</code>:</p>
<pre><code class="language-json">{
  "format_version": "1.2",
  "resource_changes": [
    {
      "address": "azurerm_resource_group.app",
      "type": "azurerm_resource_group",
      "change": { "actions": ["no-op"], "after": { "location": "southeastasia", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_storage_account.uploads",
      "type": "azurerm_storage_account",
      "change": { "actions": ["update"], "after": { "location": "southeastasia", "allow_nested_items_to_be_public": false, "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_postgresql_flexible_server.main",
      "type": "azurerm_postgresql_flexible_server",
      "change": { "actions": ["update"], "after": { "location": "southeastasia", "sku_name": "B_Standard_B1ms", "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    },
    {
      "address": "azurerm_linux_web_app.api",
      "type": "azurerm_linux_web_app",
      "change": { "actions": ["create"], "after": { "location": "southeastasia", "https_only": true, "tags": { "owner": "cuong", "environment": "lab", "project": "labflow" } } }
    }
  ]
}</code></pre>
<p>và <code>plan.fixed/azure-pipelines.yml</code>:</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

stages:
  - stage: Plan
    jobs:
      - job: PlanJob
        steps:
          - task: AzureCLI@2
            displayName: terraform plan (danh tính chỉ-đọc)
            inputs:
              azureSubscription: sc-labflow-plan
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                set -euo pipefail
                terraform init -input=false
                terraform plan -input=false -out=tfplan
          - publish: tfplan
            artifact: tfplan

  - stage: Apply
    dependsOn: Plan
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: ApplyJob
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: tfplan
                - task: AzureCLI@2
                  displayName: terraform apply đúng bản plan đã duyệt
                  inputs:
                    azureSubscription: sc-labflow-apply
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      set -euo pipefail
                      terraform init -input=false
                      terraform apply -input=false "$PLAN_FILE"
                  env:
                    PLAN_FILE: $(Pipeline.Workspace)/tfplan/tfplan</code></pre>
<p>Tệp này đã rút gọn cho bộ kiểm, chép nguyên thì chưa chạy được: ảnh <code>ubuntu-24.04</code> không cài sẵn Terraform nên mỗi job cần bước <code>TerraformInstaller@1</code> trước, và Terraform cần các biến <code>ARM_*</code> (<code>addSpnToEnvironment: true</code> cùng <code>arm-env.sh</code>). Muốn chạy thật thì lấy tệp đầy đủ ở bài 10.3.</p>
<p>Bộ luật <code>rules.json</code> mà hàm thứ hai đọc:</p>
<pre><code class="language-json">{
  "protectedTypes": ["azurerm_postgresql_flexible_server", "azurerm_key_vault"],
  "allowedLocations": ["southeastasia", "eastasia"],
  "requiredTags": ["owner", "environment", "project"],
  "taggedTypes": ["azurerm_resource_group", "azurerm_storage_account", "azurerm_linux_web_app", "azurerm_postgresql_flexible_server"]
}</code></pre>
<p>Mã khởi đầu <code>iac.mjs</code>: phần đầu là các hàm phụ đã viết sẵn (<code>stagesOf</code>, <code>jobsOf</code>, <code>stepsOf</code>, <code>scriptsOf</code>, <code>effectiveDeps</code>, <code>ancestors</code>…). Ba hàm chính mới có một phần; chỗ ghi TODO là việc của bạn:</p>
<pre><code class="language-javascript">// iac.mjs — MÃ KHỞI ĐẦU: ba hàm soát một thay đổi hạ tầng LabFlow trước khi apply.
// Chỗ nào ghi TODO là bạn viết tiếp. Mỗi hàm trả mảng phát hiện { code, where, msg }. Mảng rỗng nghĩa là sạch.
// Đây là bộ luật TỰ ĐẶT của bài (dựa trên các bài 10.1–10.3); KHÔNG phải công cụ chính thức của Microsoft hay HashiCorp.

const arr = (x) =&gt; (x === undefined || x === null || x === '' ? [] : Array.isArray(x) ? x : [x]);
const find = (code, where, msg) =&gt; ({ code, where, msg });

export function stagesOf(doc) {
  return arr(doc?.stages);
}
export function jobsOf(stage) {
  return arr(stage?.jobs);
}
export function stepsOf(job) {
  return arr(job?.steps ?? job?.strategy?.runOnce?.deploy?.steps);
}
export function envName(job) {
  const e = job?.environment;
  return typeof e === 'string' ? e.split('.')[0] : (e?.name ?? '').split('.')[0];
}
export function scriptsOf(step) {
  return [step.script, step.bash, step.pwsh, step.powershell, step.inputs?.inlineScript].filter((x) =&gt; typeof x === 'string');
}
// Dòng lệnh thật: bỏ dòng trống và dòng chú thích bắt đầu bằng #
const linesOf = (text) =&gt; text.split('&#92;n').map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'));

// Phụ thuộc hiệu lực: có khoá dependsOn thì theo nó (rỗng nghĩa là chạy độc lập); không có thì nối đuôi stage đứng trước.
function effectiveDeps(stages) {
  const m = new Map();
  stages.forEach((st, i) =&gt; {
    if (Object.hasOwn(st, 'dependsOn')) m.set(st.stage, arr(st.dependsOn));
    else m.set(st.stage, i &gt; 0 ? [stages[i - 1].stage] : []);
  });
  return m;
}
function ancestors(name, deps, seen = new Set()) {
  for (const d of deps.get(name) ?? []) if (!seen.has(d)) { seen.add(d); ancestors(d, deps, seen); }
  return seen;
}

// ───── Hàm 1: khối backend "azurerm" (bài 10.2)
export function backendProblems(tf) {
  const m = tf.match(/backend&#92;s+"azurerm"&#92;s*&#92;{([&#92;s&#92;S]*?)&#92;n&#92;s*&#92;}/);
  if (!m) return [find('BE_MISSING', 'backend', 'không có khối backend "azurerm": state sẽ nằm trên máy người chạy')];
  const attr = (k) =&gt; m[1].match(new RegExp(&#96;^&#92;&#92;s*&#36;{k}&#92;&#92;s*=&#92;&#92;s*(.+)$&#96;, 'm'))?.[1].trim();
  const out = [];
  // TODO 1: BE_SECRET khi có access_key / sas_token / client_secret; BE_KEY_GENERIC khi key = "terraform.tfstate"
  //         (key vắng mặt là hợp lệ: nó được truyền lúc init bằng -backend-config)
  return out;
}

// ───── Hàm 2: plan JSON do "terraform show -json" sinh ra (bài 10.2, 10.3)
export function planProblems(plan, rules) {
  const out = [];
  for (const rc of plan?.resource_changes ?? []) {
    const act = rc.change?.actions ?? [];
    const after = rc.change?.after; // null khi tài nguyên bị xoá hẳn
    if (act.includes('delete') &amp;&amp; rules.protectedTypes.includes(rc.type))
      out.push(find('PLAN_DESTROY_PROTECTED', rc.address, &#96;kế hoạch &#36;{act.join('+')} trên tài nguyên giữ dữ liệu&#96;));
    if (!after) continue;
    // TODO 2: PLAN_PUBLIC_BLOB, PLAN_HTTP, PLAN_REGION (rules.allowedLocations), PLAN_TAGS (rules.requiredTags, chỉ với rules.taggedTypes)
  }
  return out;
}

// ───── Hàm 3: azure-pipelines.yml chạy IaC (bài 10.3)
const IS_APPLY = /terraform&#92;s+apply&#92;b|az&#92;s+deployment&#92;s+(group|sub|mg|tenant)&#92;s+create&#92;b/;
const IS_PREVIEW = /terraform&#92;s+plan&#92;b|&#92;bwhat-if&#92;b/;
const SECRET_NAME = /(client_?secret|access_?key|password|sas_?token)/i;

function variablesOf(doc) {
  const v = doc?.variables;
  if (Array.isArray(v)) return v.filter((x) =&gt; x?.name).map((x) =&gt; [x.name, x.value]);
  return Object.entries(v ?? {});
}

export function pipelineProblems(doc) {
  const out = [];
  const stages = stagesOf(doc);
  const deps = effectiveDeps(stages);
  for (const st of stages) {
    for (const job of jobsOf(st)) {
      for (const step of stepsOf(job)) {
        for (const text of scriptsOf(step)) {
          for (const line of linesOf(text)) {
            if (/-lock=false/.test(line)) out.push(find('PL_LOCK_OFF', st.stage, 'tắt khoá state: hai lần chạy ghi đè nhau'));
            // TODO 3: với dòng IS_APPLY: PL_APPLY_NOT_DEPLOYMENT (job.deployment + envName(job)), PL_APPLY_ANYBRANCH (st.condition),
            //         PL_AUTO_APPROVE, PL_APPLY_NO_PLANFILE (chỉ với terraform apply)
          }
        }
      }
    }
  }
  // TODO 4: PL_NO_PREVIEW (ancestors của stage apply phải có stage plan/what-if — IS_PREVIEW; cần hàm ancestors dựa trên deps),
  //         PL_SAME_CONNECTION (azureSubscription của plan trùng của apply), PL_SECRET (variablesOf + SECRET_NAME; giá trị "$(...)" là hợp lệ)
  return out;
}</code></pre>
<p>Bộ phép thử <code>check-iac.mjs</code>. Mỗi phép thử dựng một đoạn cấu hình nhỏ rồi so danh sách mã lỗi "cần" với "được":</p>
<pre><code class="language-javascript">// check-iac.mjs [đường-dẫn-module] — bộ phép thử cho ba hàm. Mỗi phép thử so danh sách mã "cần" với "được".
import yaml from 'js-yaml';

const mod = await import(new URL(process.argv[2] ?? './iac.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = { protectedTypes: ['azurerm_postgresql_flexible_server', 'azurerm_key_vault'], allowedLocations: ['southeastasia', 'eastasia'], requiredTags: ['owner', 'environment', 'project'], taggedTypes: ['azurerm_storage_account', 'azurerm_linux_web_app', 'azurerm_postgresql_flexible_server'] };
const TAGS = { owner: 'cuong', environment: 'lab', project: 'labflow' };
const plan = (...rcs) =&gt; ({ resource_changes: rcs.map(([address, type, actions, after]) =&gt; ({ address, type, change: { actions, after } })) });
const be = (body) =&gt; &#96;terraform {&#92;n  backend "azurerm" {&#92;n&#36;{body}&#92;n  }&#92;n}&#92;n&#96;;
const BE_OK = '    resource_group_name = "rg-tfstate"&#92;n    key                 = "labflow/prod.tfstate"&#92;n    use_azuread_auth    = true';

const PIPE = &#96;
stages:
  - stage: Plan
    jobs:
      - job: P
        steps:
          - task: AzureCLI@2
            inputs:
              azureSubscription: sc-plan
              inlineScript: |
                terraform plan -input=false -out=tfplan
  - stage: Apply
    dependsOn: Plan
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: A
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: sc-apply
                    inlineScript: |
                      terraform apply -input=false "$PLAN_FILE"
&#96;;
const P = (f) =&gt; yaml.load(f(PIPE));
const BICEP = &#96;
stages:
  - stage: WhatIf
    jobs:
      - job: W
        steps:
          - task: AzureCLI@2
            inputs:
              azureSubscription: sc-plan
              inlineScript: |
                az deployment group what-if -g rg-x -f main.bicep
  - stage: Deploy
    condition: eq(variables['Build.SourceBranch'], 'refs/heads/main')
    jobs:
      - deployment: D
        environment: labflow-iac-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: sc-apply
                    inlineScript: |
                      az deployment group create -g rg-x -f main.bicep
&#96;;
const DEP_A = '- deployment: A&#92;n        environment: labflow-iac-prod&#92;n        strategy:&#92;n          runOnce:&#92;n            deploy:&#92;n              steps:';
const DEP_D = '- deployment: D&#92;n        environment: labflow-iac-prod&#92;n        strategy:&#92;n          runOnce:&#92;n            deploy:&#92;n              steps:';

const cases = [
  // backendProblems
  ['backend: cấu hình sạch', () =&gt; mod.backendProblems(be(BE_OK)), []],
  ['backend: access_key gõ thẳng', () =&gt; mod.backendProblems(be(BE_OK + '&#92;n    access_key = "x"')), ['BE_SECRET']],
  ['backend: sas_token gõ thẳng', () =&gt; mod.backendProblems(be(BE_OK + '&#92;n    sas_token = "x"')), ['BE_SECRET']],
  ['backend: key mặc định terraform.tfstate', () =&gt; mod.backendProblems(be('    key = "terraform.tfstate"&#92;n    use_azuread_auth = true')), ['BE_KEY_GENERIC']],
  ['backend: không có key (truyền lúc init) vẫn hợp lệ', () =&gt; mod.backendProblems(be('    use_azuread_auth = true')), []],
  ['backend: thiếu khối backend azurerm', () =&gt; mod.backendProblems('terraform {&#92;n  required_version = "&gt;= 1.5.0"&#92;n}&#92;n'), ['BE_MISSING']],
  // planProblems
  ['plan: sạch', () =&gt; mod.planProblems(plan(['azurerm_storage_account.u', 'azurerm_storage_account', ['update'], { location: 'southeastasia', allow_nested_items_to_be_public: false, tags: TAGS }]), rules), []],
  ['plan: thay (delete+create) CSDL', () =&gt; mod.planProblems(plan(['azurerm_postgresql_flexible_server.m', 'azurerm_postgresql_flexible_server', ['delete', 'create'], { location: 'southeastasia', tags: TAGS }]), rules), ['PLAN_DESTROY_PROTECTED']],
  ['plan: xoá hẳn (after = null) vẫn bị bắt', () =&gt; mod.planProblems(plan(['azurerm_key_vault.k', 'azurerm_key_vault', ['delete'], null]), rules), ['PLAN_DESTROY_PROTECTED']],
  ['plan: thay web app (không giữ dữ liệu) thì cho qua', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['delete', 'create'], { location: 'southeastasia', https_only: true, tags: TAGS }]), rules), []],
  ['plan: blob công khai', () =&gt; mod.planProblems(plan(['azurerm_storage_account.u', 'azurerm_storage_account', ['create'], { location: 'southeastasia', allow_nested_items_to_be_public: true, tags: TAGS }]), rules), ['PLAN_PUBLIC_BLOB']],
  ['plan: web app https_only = false', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['create'], { location: 'southeastasia', https_only: false, tags: TAGS }]), rules), ['PLAN_HTTP']],
  ['plan: vùng ngoài danh sách', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['create'], { location: 'westeurope', https_only: true, tags: TAGS }]), rules), ['PLAN_REGION']],
  ['plan: thiếu tag owner', () =&gt; mod.planProblems(plan(['azurerm_linux_web_app.a', 'azurerm_linux_web_app', ['create'], { location: 'southeastasia', https_only: true, tags: { environment: 'lab', project: 'labflow' } }]), rules), ['PLAN_TAGS']],
  ['plan: loại không nằm trong taggedTypes thì không đòi tag', () =&gt; mod.planProblems(plan(['azurerm_role_assignment.r', 'azurerm_role_assignment', ['create'], { location: 'southeastasia' }]), rules), []],
  // pipelineProblems
  ['pipeline: mẫu terraform sạch', () =&gt; mod.pipelineProblems(P((s) =&gt; s)), []],
  ['pipeline: mẫu bicep sạch', () =&gt; mod.pipelineProblems(yaml.load(BICEP)), []],
  ['pipeline: apply trong job thường', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace(DEP_A, '- job: A&#92;n        steps:'))), ['PL_APPLY_NOT_DEPLOYMENT']],
  ['pipeline: -auto-approve (cũng không có tệp plan)', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform apply -input=false "$PLAN_FILE"', 'terraform apply -auto-approve'))), ['PL_AUTO_APPROVE', 'PL_APPLY_NO_PLANFILE']],
  ['pipeline: apply không có tệp plan', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform apply -input=false "$PLAN_FILE"', 'terraform apply -input=false'))), ['PL_APPLY_NO_PLANFILE']],
  ['pipeline: -lock=false', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform plan -input=false', 'terraform plan -lock=false -input=false'))), ['PL_LOCK_OFF']],
  ['pipeline: biến ARM_CLIENT_SECRET gõ thẳng', () =&gt; mod.pipelineProblems(P((s) =&gt; 'variables:&#92;n  - name: ARM_CLIENT_SECRET&#92;n    value: abc&#92;n' + s)), ['PL_SECRET']],
  ['pipeline: biến lấy từ $(...) thì hợp lệ', () =&gt; mod.pipelineProblems(P((s) =&gt; 'variables:&#92;n  - name: ARM_CLIENT_SECRET&#92;n    value: $(fromVault)&#92;n' + s)), []],
  ['pipeline: gán ARM_CLIENT_SECRET trong script', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('terraform plan -input=false -out=tfplan', 'export ARM_CLIENT_SECRET=abc&#92;n                terraform plan -input=false -out=tfplan'))), ['PL_SECRET']],
  ['pipeline: plan và apply dùng chung connection', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('sc-apply', 'sc-plan'))), ['PL_SAME_CONNECTION']],
  ['pipeline: apply chạy độc lập, không sau plan', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace('dependsOn: Plan', 'dependsOn: []'))), ['PL_NO_PREVIEW']],
  ['pipeline: apply không giới hạn nhánh main', () =&gt; mod.pipelineProblems(P((s) =&gt; s.replace(/ {4}condition: .*&#92;n/, ''))), ['PL_APPLY_ANYBRANCH']],
  ['pipeline: bicep create trong job thường', () =&gt; mod.pipelineProblems(yaml.load(BICEP.replace(DEP_D, '- job: D&#92;n        steps:'))), ['PL_APPLY_NOT_DEPLOYMENT']],
  ['pipeline: stage apply là stage đầu, không có gì trước', () =&gt; mod.pipelineProblems(yaml.load('stages:&#92;n  - stage: Deploy' + BICEP.split('  - stage: Deploy')[1])), ['PL_NO_PREVIEW']],
];

let dat = 0;
for (const [ten, fn, can] of cases) {
  let duoc;
  try { duoc = fn().map((x) =&gt; x.code).sort(); } catch (e) { duoc = [&#96;LỖI: &#36;{e.message}&#96;]; }
  const ok = JSON.stringify(duoc) === JSON.stringify([...can].sort());
  if (ok) dat++;
  console.log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{ten}&#36;{ok ? '' : &#96;&#92;n    cần: [&#36;{[...can].sort().join(', ')}]&#92;n    được: [&#36;{duoc.join(', ')}]&#96;}&#96;);
}
console.log(&#96;&#92;n&#36;{dat}/&#36;{cases.length} phép thử đạt&#96;);
process.exitCode = dat === cases.length ? 0 : 1;</code></pre>
<p>Báo cáo <code>report-iac.mjs</code>, đọc một thư mục kế hoạch và in ba lớp:</p>
<pre><code class="language-javascript">// report-iac.mjs &lt;thư-mục&gt; [module] — chạy ba hàm trên backend.tf, plan.json, azure-pipelines.yml của một thư mục và in theo ba lớp.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'plan';
const mod = await import(new URL(process.argv[3] ?? './iac.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = JSON.parse(readFileSync('rules.json', 'utf8'));
const lop = [
  ['Lớp 1 — nơi cất state (10.2)', mod.backendProblems(readFileSync(&#96;&#36;{dir}/backend.tf&#96;, 'utf8'))],
  ['Lớp 2 — kế hoạch thay đổi (10.1, 10.2)', mod.planProblems(JSON.parse(readFileSync(&#96;&#36;{dir}/plan.json&#96;, 'utf8')), rules)],
  ['Lớp 3 — dây chuyền pipeline (10.3)', mod.pipelineProblems(yaml.load(readFileSync(&#96;&#36;{dir}/azure-pipelines.yml&#96;, 'utf8')))],
];
let tong = 0;
console.log(&#96;BÁO CÁO IaC — thư mục &#36;{dir}&#96;);
for (const [ten, ds] of lop) {
  console.log(&#96;&#92;n&#36;{ten}: &#36;{ds.length ? ds.length + ' phát hiện' : 'sạch'}&#96;);
  for (const f of ds) console.log(&#96;  ✗ &#36;{f.code.padEnd(24)} &#36;{f.where} — &#36;{f.msg}&#96;);
  tong += ds.length;
}
console.log(&#96;&#92;nTỔNG: &#36;{tong} phát hiện&#96;);
process.exitCode = tong ? 1 : 0;</code></pre>
<p>Tệp Bicep, script và bộ kiểm Mốc sẽ in ở đúng chỗ của chúng bên dưới (<code>labflow-lab10.bicep</code>, <code>lab-10.sh</code>, <code>check-moc10.mjs</code>, <code>moc10.example.yml</code>).</p>

<h3>Danh sách đủ tệp phải có trong thư mục làm việc</h3>
<div class="kv-grid">
<div class="kv"><span class="k">plan/backend.tf, plan/plan.json, plan/azure-pipelines.yml</span><span class="v">bản nháp có lỗi</span></div>
<div class="kv"><span class="k">plan.fixed/backend.tf, plan.fixed/plan.json, plan.fixed/azure-pipelines.yml</span><span class="v">bản đã sửa, mở sau Phần A</span></div>
<div class="kv"><span class="k">rules.json</span><span class="v">bộ luật tự đặt</span></div>
<div class="kv"><span class="k">iac.mjs</span><span class="v">mã khởi đầu, bạn sửa tệp này</span></div>
<div class="kv"><span class="k">check-iac.mjs, report-iac.mjs</span><span class="v">phép thử và báo cáo, không sửa</span></div>
<div class="kv"><span class="k">labflow-lab10.bicep, lab-10.sh</span><span class="v">Phần B</span></div>
<div class="kv"><span class="k">check-moc10.mjs, moc10.example.yml</span><span class="v">Mốc 10</span></div>
</div>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Chạy ngay phép thử trên mã khởi đầu, chưa sửa gì. Mã khởi đầu mới viết một phần nên nó đúng ở vài chỗ do tình cờ (ví dụ trả về mảng rỗng đúng với cấu hình sạch). Đây là điều cần học: phép thử "sạch" xanh KHÔNG chứng minh hàm đúng, chỉ phép thử "có lỗi" mới chứng minh.</p>
<pre><code class="language-bash">node check-iac.mjs ./iac.mjs</code></pre>
<div class="out">✓ backend: cấu hình sạch
✗ backend: access_key gõ thẳng
    cần: [BE_SECRET]
    được: []
✗ backend: sas_token gõ thẳng
    cần: [BE_SECRET]
    được: []
✗ backend: key mặc định terraform.tfstate
    cần: [BE_KEY_GENERIC]
    được: []
✓ backend: không có key (truyền lúc init) vẫn hợp lệ
✓ backend: thiếu khối backend azurerm
✓ plan: sạch
✓ plan: thay (delete+create) CSDL
✓ plan: xoá hẳn (after = null) vẫn bị bắt
✓ plan: thay web app (không giữ dữ liệu) thì cho qua
✗ plan: blob công khai
    cần: [PLAN_PUBLIC_BLOB]
    được: []
✗ plan: web app https_only = false
…</div>
<p>Đo trên máy soạn: dòng cuối của lần chạy này là <code>12/29 phép thử đạt</code>. Mỗi dòng ✗ cho bạn đúng mã lỗi hàm còn thiếu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy toàn dấu ✓ rồi tưởng xong.</strong> Một hàm luôn trả mảng rỗng vẫn qua mọi phép thử "cấu hình sạch". Hãy luôn viết phép thử đỏ trước (một đầu vào có lỗi, mong đợi mã lỗi cụ thể), rồi mới sửa hàm cho xanh. Ngoài đời, một công cụ soát "luôn xanh" nguy hiểm hơn không có công cụ vì nó làm cả nhóm yên tâm sai.</p></div>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Tự làm trước. Kẹt hãy mở bậc 1, rồi bậc 2, rồi bậc 3.</p>
<ul>
<li><strong>Bậc 1 (hướng nghĩ):</strong> mỗi mã lỗi là một câu hỏi có/không về một tệp. Hàm 1 hỏi về chữ trong khối backend. Hàm 2 đi qua từng phần tử của <code>resource_changes</code> và hỏi về <code>change.actions</code> và <code>change.after</code>. Hàm 3 đi qua stage, job, bước, rồi từng DÒNG lệnh (không phải cả khối script, vì một khối có thể chứa cả lệnh tốt lẫn xấu).</li>
<li><strong>Bậc 2 (cấu trúc):</strong> hàm 1: dùng hàm <code>attr(k)</code> đã viết sẵn để lấy giá trị một thuộc tính; hỏi <code>attr('access_key')</code> có tồn tại không. Hàm 2: bỏ qua phần tử có <code>after</code> bằng <code>null</code> (tài nguyên bị xoá hẳn) bằng <code>continue</code> sau khi đã kiểm xoá. Hàm 3: <code>IS_APPLY.test(line)</code> chọn dòng apply; một job có <code>deployment</code> (khoá <code>job.deployment</code>) cùng <code>envName(job)</code> khác rỗng là hợp lệ; với <code>terraform apply</code>, cắt dòng thành từ, bỏ các từ bắt đầu bằng <code>-</code>, còn từ nào thì đó là tệp plan.</li>
<li><strong>Bậc 3 (gần lời giải):</strong> <code>PL_NO_PREVIEW</code> cần "tổ tiên" của stage apply: đi ngược <code>effectiveDeps</code> (đệ quy, có tập đã thăm để khỏi lặp vô tận), rồi hỏi trong tổ tiên có stage nào chứa dòng khớp <code>IS_PREVIEW</code>. <code>PL_SAME_CONNECTION</code>: gom <code>azureSubscription</code> của các bước có dòng plan vào một tập, của các bước có dòng apply vào một bản đồ, rồi hỏi giao có khác rỗng không. Lời giải đầy đủ ở cuối bài; cố đừng mở nó trước khi đã thử hai bậc trên.</li>
</ul>

<h3>Phần A — chạy thật để máy tự nói điều lab dựa vào</h3>
<p>Khi ba hàm xanh, phép thử đủ 29 phép (đây là chạy với lời giải tham khảo, <code>iac.solution.mjs</code>; trên máy bạn là <code>iac.mjs</code> của bạn):</p>
<pre><code class="language-bash">node check-iac.mjs ./iac.solution.mjs</code></pre>
<div class="out">…
✓ pipeline: bicep create trong job thường
✓ pipeline: stage apply là stage đầu, không có gì trước

29/29 phép thử đạt</div>
<p>Rồi báo cáo trên bản nháp và bản đã sửa. Hai con số 14 và 0 là đích của lab:</p>
<pre><code class="language-bash">node report-iac.mjs plan ./iac.solution.mjs
node report-iac.mjs plan.fixed ./iac.solution.mjs</code></pre>
<div class="out">BÁO CÁO IaC — thư mục plan

Lớp 1 — nơi cất state (10.2): 2 phát hiện
  ✗ BE_SECRET                access_key — access_key gõ thẳng trong tệp: bí mật sống lâu nằm trong git
  ✗ BE_KEY_GENERIC           key — tên blob state mặc định: hai môi trường dễ dùng chung một state

Lớp 2 — kế hoạch thay đổi (10.1, 10.2): 5 phát hiện
  ✗ PLAN_PUBLIC_BLOB         azurerm_storage_account.uploads — allow_nested_items_to_be_public = true
  ✗ PLAN_DESTROY_PROTECTED   azurerm_postgresql_flexible_server.main — kế hoạch delete+create trên tài nguyên giữ dữ liệu
  ✗ PLAN_HTTP                azurerm_linux_web_app.api — https_only = false
  ✗ PLAN_REGION              azurerm_linux_web_app.api — vùng westeurope ngoài danh sách cho phép
  ✗ PLAN_TAGS                azurerm_linux_web_app.api — thiếu tag: owner

Lớp 3 — dây chuyền pipeline (10.3): 7 phát hiện
  ✗ PL_LOCK_OFF              Apply — tắt khoá state: hai lần chạy ghi đè nhau
  ✗ PL_APPLY_NOT_DEPLOYMENT  Apply/ApplyJob — apply nằm ngoài deployment job có environment: không có chỗ gắn Approval
  ✗ PL_APPLY_ANYBRANCH       Apply — stage apply không giới hạn ở nhánh main
  ✗ PL_AUTO_APPROVE          Apply — -auto-approve: apply không dừng chờ ai
  ✗ PL_APPLY_NO_PLANFILE     Apply — apply không nhận tệp plan: sẽ tự lập kế hoạch mới, không phải bản đã duyệt
  ✗ PL_SAME_CONNECTION       Apply — plan và apply dùng chung connection "sc-labflow": không tách quyền đọc khỏi quyền ghi
  ✗ PL_SECRET                ARM_CLIENT_SECRET — biến giống bí mật mà giá trị gõ thẳng trong YAML

TỔNG: 14 phát hiện</div>
<div class="out">BÁO CÁO IaC — thư mục plan.fixed

Lớp 1 — nơi cất state (10.2): sạch

Lớp 2 — kế hoạch thay đổi (10.1, 10.2): sạch

Lớp 3 — dây chuyền pipeline (10.3): sạch

TỔNG: 0 phát hiện</div>
<p>Ba lớp đều ra phát hiện trên bản nháp, đúng như đề: hai ở lớp state, năm ở lớp plan, bảy ở lớp dây chuyền. Một chi tiết đáng nhìn: <code>PL_APPLY_NOT_DEPLOYMENT</code> và <code>PL_APPLY_ANYBRANCH</code> là hai lỗi KHÁC nhau cho cùng một stage. Sửa một lỗi không làm lỗi kia biến mất, nên báo cáo liệt kê riêng từng mã.</p>

<h4>Hình dạng plan viết tay có giống plan thật không?</h4>
<p>Phần lớn bài học dựa trên <code>plan.json</code> viết tay, nên cần một bằng chứng rằng hình dạng đó có thật. Đây là một lần chạy THẬT của Terraform 1.5.7: tạo tài nguyên dựng sẵn <code>terraform_data</code>, đổi giá trị <code>triggers_replace</code> để buộc thay thế, rồi lưu và đọc plan bằng <code>terraform show -json</code>. Sau đó chính hàm <code>planProblems</code> đọc plan thật đó (chỉ khác: danh sách loại được bảo vệ ở lần này là <code>terraform_data</code>, vì máy soạn không có provider azurerm):</p>
<div class="out">$ terraform show -json tfplan  (trích resource_changes[0])
{"address":"terraform_data.postgres","type":"terraform_data","change":{"actions":["delete","create"]}}

planProblems(plan thật, protectedTypes = terraform_data):
  ✗ PLAN_DESTROY_PROTECTED terraform_data.postgres — kế hoạch delete+create trên tài nguyên giữ dữ liệu</div>
<p>Khoá <code>change.actions</code> với giá trị <code>["delete","create"]</code> đúng là cách một plan thật báo "thay thế". Với một CSDL, "thay thế" nghĩa là xoá rồi tạo lại: dữ liệu mất nếu không có sao lưu. Đây cũng chính là tình huống ở bài 10.3 (sửa một dòng, database biến mất).</p>

<h4>Tệp Bicep của lab đã qua Bicep CLI thật</h4>
<p>Phần B dùng tệp <code>labflow-lab10.bicep</code>: một danh tính quản lý (managed identity) và một storage account, cả hai có nhãn, storage tắt truy cập blob công khai. Trước khi đưa nó cho bạn, máy soạn đã chạy lint và build thật:</p>
<pre><code class="language-text">targetScope = 'resourceGroup'

@description('Người chịu trách nhiệm, ghi vào tag')
param owner string

@description('Vùng Azure; mặc định lấy theo resource group')
param location string = resourceGroup().location

var suffix = uniqueString(resourceGroup().id)
var tags = {
  app: 'labflow'
  environment: 'lab'
  owner: owner
}

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-labflow-lab10'
  location: location
  tags: tags
}

resource uploads 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: take('stlab10&#36;{suffix}', 24)
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output storageName string = uploads.name
output identityPrincipalId string = identity.properties.principalId</code></pre>
<div class="out">$ az bicep version
Bicep CLI version 0.49.2 (b34271ac51)

$ az bicep lint --file labflow-lab10.bicep
(mã thoát 0; không có thông báo lỗi/cảnh báo)

$ az bicep build --file labflow-lab10.bicep --outfile labflow-lab10.json
(mã thoát 0; không có thông báo lỗi/cảnh báo)

ARM JSON sinh ra — loại tài nguyên và apiVersion:
  Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31  tags: có
  Microsoft.Storage/storageAccounts@2023-05-01  tags: có
  parameters: owner, location</div>
<p>Lint không có cảnh báo và build ra ARM JSON hợp lệ; nhưng nhớ: lint và build chỉ kiểm cú pháp và kiểu, không kiểm "Azure có cho phép bạn tạo tên này, ở vùng này, bằng tài khoản này không". Việc đó chỉ what-if và create thật trả lời được.</p>

<h4>Lệnh az nào lab dựa vào, lấy từ chính CLI</h4>
<p>Đây là <code>--help</code> thật của Azure CLI 2.93.0 (không đăng nhập), trích những tham số Phần B dùng:</p>
<div class="out">$ az version (dòng đầu)
azure-cli 2.93.0

$ az deployment group what-if --help
    --template-file -f             : The path to the template file or Bicep file.
    --parameters -p                : Supply deployment parameter values.

$ az deployment group create --help
    --name -n                                     : The deployment name.
    --mode                                        : The deployment mode.  Allowed values: Complete,
                                                    Incremental.  Default: Incremental.

$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.

$ az group exists --help
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
                                               group using &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az resource list --help
    --resource-group -g : Name of resource group. You can configure the default group using &#96;az
                          configure --defaults group=&lt;name&gt;&#96;.</div>
<p>Hai ghi chú từ đầu ra trên: <code>--mode</code> mặc định là Incremental (bài 10.1 đã nói vì sao Complete nguy hiểm, và lab này không dùng nó), và <code>az group delete</code> có <code>--no-wait</code> nên lệnh trả về ngay, việc xoá chạy tiếp ở phía Azure, vì vậy phải kiểm lại bằng <code>az group exists</code>.</p>
<p>Cuối cùng, kiểm tĩnh các tệp lab (chạy thật): <code>terraform fmt -check</code> cho hai tệp backend, shellcheck cho script, js-yaml đọc các tệp YAML để chắc không lỗi thụt lề:</p>
<div class="out">$ terraform fmt -check plan/backend.tf plan.fixed/backend.tf
(mã thoát 0; không có thông báo)

$ shellcheck lab-10.sh
(mã thoát 0; không có thông báo)

$ js-yaml: khoá cấp cao của từng tệp YAML
  plan/azure-pipelines.yml: trigger, pool, variables, stages
  plan.fixed/azure-pipelines.yml: trigger, pool, stages
  moc10.example.yml: topic, tool, bicepFile, pipelineFile, previewRead, rebuild, differenceNoticed, cleanup
  moc10.bad.yml: topic, tool, backendFile, planFile, pipelineFile, previewRead, rebuild, differenceNoticed, cleanup

$ JSON.parse: plan.json, rules.json
  plan/plan.json: hợp lệ
  plan.fixed/plan.json: hợp lệ
  rules.json: hợp lệ</div>

<h3>Phần B — dựng, xoá, dựng lại trên tài khoản THẬT của bạn</h3>
<p>Điều kiện: bạn đã có tài khoản Azure, <code>az login</code> xong, và đã đặt ngân sách cùng cảnh báo theo bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>. Không có ngân sách thì chưa chạm vào Phần B. Mục tiêu: chứng minh một câu mà ai cũng nói và ít ai thử, "hạ tầng của tôi là code, dựng lại được". Đây là dây chuyền bạn sắp chạy:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">what-if</span><span class="lz-d">Xem trước: hai tài nguyên sẽ được tạo, không có gì bị xoá.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">create</span><span class="lz-d">Tạo thật; ghi lại số tài nguyên, tên storage, mã định danh (principalId) của identity.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">xoá nhóm</span><span class="lz-d">Một lệnh, xoá cả thùng. Chờ tới khi <code>az group exists</code> báo <code>false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">dựng lại</span><span class="lz-d">Chạy lại đúng lệnh bước 2, từ cùng một tệp, không bấm tay.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">so sánh</span><span class="lz-d">Cái gì giống, cái gì đổi. Ghi một điều khác bạn tìm thấy vào thẻ.</span></div>
</div>
<p>Script của lab chỉ động vào nhóm tài nguyên <code>rg-labflow-lab10</code>. Lệnh xoá từ chối chạy nếu nhóm không có nhãn <code>environment=lab</code> (cùng quy ước với lab trước):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# lab-10.sh dung | xem | xoa — dựng, xem trước, xoá nhóm tài nguyên của Lab 10.
# Chỉ chạm một resource group tên rg-labflow-lab10 có tag environment=lab. Chạy trên tài khoản của BẠN.
set -euo pipefail

RG="rg-labflow-lab10"
LOCATION="southeastasia"
FILE="labflow-lab10.bicep"
OWNER="&#36;{OWNER:?đặt OWNER=tên-bạn trước khi chạy}"

az account show --query "{subscription:name, user:user.name}" -o table

case "&#36;{1:-}" in
  xem)
    az group exists --name "$RG" | grep -q true || az group create --name "$RG" --location "$LOCATION" --tags environment=lab owner="$OWNER" -o none
    az deployment group what-if --resource-group "$RG" --template-file "$FILE" --parameters owner="$OWNER"
    ;;
  dung)
    az group create --name "$RG" --location "$LOCATION" --tags environment=lab owner="$OWNER" -o none
    az deployment group create --resource-group "$RG" --template-file "$FILE" --parameters owner="$OWNER" --name lab10 -o none
    az resource list --resource-group "$RG" --query "length(@)" -o tsv
    ;;
  xoa)
    tag="$(az group show --name "$RG" --query "tags.environment" -o tsv 2&gt;/dev/null || true)"
    if [ "$tag" != "lab" ]; then
      echo "Từ chối xoá: $RG không tồn tại hoặc không có tag environment=lab" &gt;&amp;2
      exit 1
    fi
    az group delete --name "$RG" --yes --no-wait
    echo "Đã gửi lệnh xoá $RG. Kiểm lại sau vài phút: az group exists --name $RG"
    ;;
  *)
    echo "dùng: OWNER=ten ./lab-10.sh dung|xem|xoa" &gt;&amp;2
    exit 2
    ;;
esac</code></pre>
<p>Bước 1 — xem trước. Chạy <code>chmod +x lab-10.sh</code> một lần, rồi thay <code>ten-ban</code> bằng tên bạn:</p>
<pre><code class="language-bash">export OWNER=ten-ban
./lab-10.sh xem</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> bảng tên subscription và người dùng của bạn; rồi bản what-if liệt kê hai tài nguyên (managed identity <code>id-labflow-lab10</code> và một storage account tên bắt đầu bằng <code>stlab10</code>) ở mục Create, và không có mục Delete. Script tạo nhóm rỗng trước rồi mới chạy what-if. Ký hiệu từng loại thay đổi xem lại bài 10.1. <strong>Đạt khi:</strong> bạn nói được vì sao không có Delete (nhóm mới, chưa có gì để xoá) và chép được tên hai tài nguyên.</p></div>
<p>Bước 2 — dựng thật, rồi ghi lại ba thứ bạn sẽ so sánh sau:</p>
<pre><code class="language-bash">./lab-10.sh dung
az deployment group show --resource-group rg-labflow-lab10 --name lab10 --query "properties.outputs" -o json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> dòng cuối của <code>dung</code> in số <code>2</code> (hai tài nguyên); khối <code>outputs</code> chứa <code>storageName</code> và <code>identityPrincipalId</code> mỗi cái có một <code>value</code>. Chép hai giá trị đó vào ghi chú. Nếu tạo storage báo lỗi về tên, xem phần lỗi tên ở bài 10.1. <strong>Đạt khi:</strong> bạn có hai giá trị ghi lại và số 2.</p></div>
<p>Bước 3 — xoá cả thùng, rồi chờ:</p>
<pre><code class="language-bash">./lab-10.sh xoa
az group exists --name rg-labflow-lab10</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> dòng "Đã gửi lệnh xoá rg-labflow-lab10…"; lúc đầu <code>az group exists</code> còn in <code>true</code>, vài phút sau in <code>false</code>. <strong>Đạt khi:</strong> bạn thấy đúng <code>false</code> trước khi sang bước 4.</p></div>
<p>Bước 4 — dựng lại bằng đúng lệnh bước 2, rồi so với giá trị đã ghi:</p>
<pre><code class="language-bash">./lab-10.sh dung
az deployment group show --resource-group rg-labflow-lab10 --name lab10 --query "properties.outputs" -o json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lại số <code>2</code>. Hãy so hai giá trị: tên storage được suy ra từ ID của nhóm tài nguyên bằng <code>uniqueString</code> (xem tệp Bicep), nên với cùng subscription và cùng tên nhóm bạn dự đoán nó TRÙNG; còn <code>identityPrincipalId</code> là mã của một danh tính MỚI được tạo ra, nên bạn dự đoán nó KHÁC. Hãy kiểm dự đoán bằng mắt, đừng tin lời bài. <strong>Đạt khi:</strong> bạn ghi được một câu trong <code>differenceNoticed</code> về điều bạn thật sự thấy khác.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Dựng lại được" không có nghĩa "khôi phục được".</strong> Phép thử trên chứng minh hạ tầng dựng lại từ tệp, nhưng storage mới là storage trống và identity mới có mã mới, nên mọi phép gán quyền trỏ vào identity cũ phải gán lại. Bất cứ thứ gì có DỮ LIỆU (CSDL, blob) cần sao lưu riêng và một lần diễn tập phục hồi. Ngoài đời, vụ GitLab.com ngày 31/01/2017 là ví dụ kinh điển: theo báo cáo sau sự cố chính thức của GitLab, một thao tác xoá nhầm trên máy CSDL chính làm mất vĩnh viễn thay đổi dữ liệu trong khoảng sáu giờ, và nhiều cơ chế sao lưu không chạy được như mọi người tưởng. Bài học của họ: sao lưu chỉ có giá trị khi đã diễn tập phục hồi. Xem bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3</a> về khoá chống xoá, và chương 7 về sao lưu.</p></div>

<h3>🛠 Mốc dự án 10 — nộp thẻ "môi trường của tôi dựng lại được từ một tệp, qua một cổng có người gác"</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào thay thế). Bảng dưới là gợi ý, không phải đáp án.</p>
<table>
<thead><tr><th>Đề tài</th><th>Thứ "dựng lại" được của đề tài</th><th>Thứ KHÔNG được để máy tự xoá</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>Identity, storage ảnh, gói App Service và web app của API đặt phòng</td><td>CSDL lịch đặt phòng, kho số đo cảm biến</td></tr>
<tr><td>API thư viện</td><td>Web app API gia hạn sách và storage ảnh bìa</td><td>CSDL các lượt mượn</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Web app, storage ảnh sản phẩm, Key Vault</td><td>CSDL đơn hàng</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>Web app và storage bài nộp</td><td>Bài nộp và điểm</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Môi trường demo cho giảng viên</td><td>Dữ liệu demo đã nhập tay</td></tr>
<tr><td>Tự chọn</td><td>Hai tài nguyên không có dữ liệu, đủ để chứng minh dựng lại</td><td>Mọi thứ có dữ liệu của người dùng thật</td></tr>
</tbody>
</table>
<p>Yêu cầu của mốc:</p>
<ol>
<li>Một tệp IaC cho đề tài của bạn (Bicep, hoặc Terraform với <code>backend.tf</code> và <code>plan.json</code>), và một <code>azure-pipelines.yml</code> chạy nó. Cả hai qua ba hàm của bạn với 0 phát hiện (bộ kiểm Mốc tự chạy lại ba hàm trên tệp bạn nộp). Với Bicep, mọi tài nguyên có nhãn, không có <code>allowBlobPublicAccess: true</code>, không có chuỗi giống bí mật.</li>
<li>Thẻ <code>moc10.yml</code>: <code>topic</code>; <code>tool</code> (<code>bicep</code> hoặc <code>terraform</code>); đường dẫn tệp tương ứng; <code>previewRead: true</code> (bạn đã đọc what-if hoặc plan trước khi tạo); <code>rebuild</code> (đã xoá nhóm và dựng lại, số tài nguyên trước và sau, ngày); <code>differenceNoticed</code> (≥ 20 ký tự, một chỗ dựng lại KHÁC bản cũ); <code>cleanup</code> (đã xoá nhóm tài nguyên, kèm ngày).</li>
<li>Qua <code>node check-moc10.mjs moc10.yml ./iac.mjs</code> với dòng "✓ thẻ Mốc 10 đạt".</li>
<li>README 5–8 dòng: một chỗ bộ kiểm KHÔNG nhìn thấy (gợi ý: nó đọc tệp bạn nộp, không đọc cấu hình sống trên Azure; nó không biết người duyệt có thật sự đọc what-if; nó không kiểm dữ liệu có quay lại sau khi dựng lại).</li>
<li>Khi nào VPS + script vẫn đủ cho đề tài của bạn (xem mục cuongthai.com bên dưới, viết bằng lời của bạn).</li>
</ol>
<p>Bộ kiểm Mốc, chạy thật với lời giải tham khảo:</p>
<pre><code class="language-javascript">// check-moc10.mjs &lt;thẻ.yml&gt; [module] — kiểm thẻ Mốc 10 và chạy lại các hàm soát trên tệp bạn nộp. Mã thoát 1 nếu còn lỗi.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const the = process.argv[2] ?? 'moc10.yml';
const mod = await import(new URL(process.argv[3] ?? './iac.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const c = yaml.load(readFileSync(the, 'utf8')) ?? {};
const base = path.dirname(the);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
const str = (x, n = 1) =&gt; typeof x === 'string' &amp;&amp; x.trim().length &gt;= n;
const doc = (k) =&gt; { try { return readFileSync(path.join(base, c[k] ?? ''), 'utf8'); } catch { need(false, &#96;&#36;{k}: không đọc được tệp "&#36;{c[k] ?? ''}"&#96;); return null; } };
const show = (ten, ds) =&gt; { for (const f of ds) e.push(&#96;&#36;{ten}: &#36;{f.code} &#36;{f.where} — &#36;{f.msg}&#96;); };

need(str(c.topic), 'topic: chưa điền đề tài');
need(['bicep', 'terraform'].includes(c.tool), 'tool: phải là bicep hoặc terraform');
// 1. tệp IaC của bạn qua các hàm soát
if (c.tool === 'terraform') {
  const be = doc('backendFile'); if (be) show('backendFile', mod.backendProblems(be));
  const pl = doc('planFile'); if (pl) show('planFile', mod.planProblems(JSON.parse(pl), rules));
}
if (c.tool === 'bicep') {
  const b = doc('bicepFile');
  if (b) {
    const khoi = b.split(/^resource&#92;s/m).slice(1);
    need(khoi.length &gt; 0, 'bicepFile: không có resource nào');
    for (const k of khoi) {
      const ten = k.match(/^(&#92;w+)/)?.[1];
      if (/roleAssignments|diagnosticSettings/.test(k.split('&#92;n')[0])) continue;
      need(/&#92;btags&#92;s*:/.test(k), &#96;bicepFile: resource "&#36;{ten}" không có tags&#96;);
    }
    need(!/allowBlobPublicAccess:&#92;s*true/.test(b), 'bicepFile: allowBlobPublicAccess: true');
    need(!/(password|secret|accessKey)&#92;w*&#92;s*:&#92;s*'[^']{4,}'/i.test(b), 'bicepFile: có chuỗi giống bí mật gõ thẳng');
  }
}
const pp = doc('pipelineFile');
if (pp) show('pipelineFile', mod.pipelineProblems(yaml.load(pp)));
// 2. bằng chứng dựng lại
const r = c.rebuild ?? {};
need(r.deletedGroup === true, 'rebuild.deletedGroup: chưa xoá nhóm tài nguyên rồi dựng lại');
need(r.redeployed === true, 'rebuild.redeployed: chưa dựng lại từ tệp');
need(Number.isInteger(r.resourcesBefore) &amp;&amp; r.resourcesBefore &gt; 0, 'rebuild.resourcesBefore: cần số nguyên dương (từ az resource list)');
need(r.resourcesAfter === r.resourcesBefore, &#96;rebuild: số tài nguyên trước (&#36;{r.resourcesBefore}) và sau (&#36;{r.resourcesAfter}) phải bằng nhau&#96;);
need(c.previewRead === true, 'previewRead: chưa đọc what-if/plan trước khi tạo');
need(str(c.differenceNoticed, 20), 'differenceNoticed: ghi ≥ 20 ký tự một chỗ dựng lại KHÁC bản cũ (tên, ID, dữ liệu)');
// 3. dọn
const d = c.cleanup ?? {};
need(d.resourceGroupDeleted === true, 'cleanup.resourceGroupDeleted: chưa xoá nhóm tài nguyên của lab');
need(/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(String(d.date ?? '')), 'cleanup.date: cần ngày dạng YYYY-MM-DD');

if (e.length) { console.log(&#96;✗ thẻ Mốc 10 chưa đạt (&#36;{e.length} chỗ):&#96;); for (const x of e) console.log('  - ' + x); process.exit(1); }
console.log('✓ thẻ Mốc 10 đạt');</code></pre>
<p>Thẻ mẫu cho đề tài "Quản lý tủ khoá của câu lạc bộ" (đề tài mẫu, không phải đáp án của bạn; nó trỏ vào tệp Bicep của lab và tệp pipeline đã sửa. Các con số trong đó là con số của ví dụ, bạn phải điền số THẬT của bạn):</p>
<pre><code class="language-yaml">topic: Quản lý tủ khoá của câu lạc bộ
tool: bicep
bicepFile: labflow-lab10.bicep
pipelineFile: plan.fixed/azure-pipelines.yml
previewRead: true
rebuild:
  deletedGroup: true
  redeployed: true
  resourcesBefore: 2
  resourcesAfter: 2
  date: "2026-12-12"
differenceNoticed: tên storage account trùng nhưng principalId của identity đã đổi, nên mọi gán quyền trỏ vào identity cũ mất tác dụng
cleanup:
  resourceGroupDeleted: true
  date: "2026-12-12"</code></pre>
<pre><code class="language-bash">node check-moc10.mjs moc10.example.yml ./iac.solution.mjs
node check-moc10.mjs moc10.bad.yml ./iac.solution.mjs</code></pre>
<div class="out">$ node check-moc10.mjs moc10.example.yml ./iac.solution.mjs
✓ thẻ Mốc 10 đạt
(mã thoát 0)</div>
<div class="out">$ node check-moc10.mjs moc10.bad.yml ./iac.solution.mjs
✗ thẻ Mốc 10 chưa đạt (19 chỗ):
  - backendFile: BE_SECRET access_key — access_key gõ thẳng trong tệp: bí mật sống lâu nằm trong git
  - backendFile: BE_KEY_GENERIC key — tên blob state mặc định: hai môi trường dễ dùng chung một state
  - planFile: PLAN_PUBLIC_BLOB azurerm_storage_account.uploads — allow_nested_items_to_be_public = true
  - planFile: PLAN_DESTROY_PROTECTED azurerm_postgresql_flexible_server.main — kế hoạch delete+create trên tài nguyên giữ dữ liệu
  - planFile: PLAN_HTTP azurerm_linux_web_app.api — https_only = false
  - planFile: PLAN_REGION azurerm_linux_web_app.api — vùng westeurope ngoài danh sách cho phép
  - planFile: PLAN_TAGS azurerm_linux_web_app.api — thiếu tag: owner
…</div>
<p>Thẻ mẫu qua vì nó trỏ vào tệp đã sửa; thẻ hỏng cố ý (<code>moc10.bad.yml</code>: đi đường Terraform, trỏ vào <code>plan/</code>, số tài nguyên trước và sau lệch nhau, chưa dọn) bị bắt ở từng chỗ. Đây là điều nên có trong CI của repo thật: bộ kiểm chạy mỗi lần ai đó đổi tệp hạ tầng.</p>

<h3>Dọn dẹp và đóng Mốc 10</h3>
<p>Cuối buổi, chạy ngay:</p>
<pre><code class="language-bash">./lab-10.sh xoa
az group exists --name rg-labflow-lab10</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> dòng "Đã gửi lệnh xoá"; vài phút sau <code>az group exists</code> in <code>false</code>. Nếu bạn đã làm thêm đường Terraform hay tạo connection/environment ở Azure DevOps, xoá chúng nữa. <strong>Đạt khi:</strong> cổng Cost Management không còn tài nguyên tính tiền của lab, và bạn điền được <code>cleanup</code> bằng sự thật.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td><code>backendProblems</code> đạt toàn bộ phép thử của nó</td><td>1</td><td>mục backend của <code>check-iac.mjs</code> xanh</td></tr>
<tr><td><code>planProblems</code></td><td>2</td><td>mục plan xanh</td></tr>
<tr><td><code>pipelineProblems</code></td><td>2</td><td>mục pipeline xanh; tổng 29/29, 14 phát hiện trên <code>plan/</code>, 0 trên <code>plan.fixed/</code></td></tr>
<tr><td>Phần B: what-if đọc trước khi tạo, dựng, xoá, dựng lại, có ảnh chụp hoặc chép output</td><td>2</td><td>hai lần số tài nguyên bằng nhau; hai giá trị đã ghi</td></tr>
<tr><td>Mốc 10: thẻ qua bộ kiểm, trung thực với thực tế</td><td>1</td><td><code>check-moc10.mjs</code> và <code>report-iac.mjs</code> sạch trên tệp của bạn</td></tr>
<tr><td><code>differenceNoticed</code> nêu một khác biệt thật</td><td>1</td><td>người chấm hỏi lại: "em kiểm bằng lệnh nào?"</td></tr>
<tr><td>Dọn dẹp + README nêu chỗ bộ kiểm không thấy</td><td>1</td><td><code>az group exists</code> in <code>false</code>; README có đoạn nói rõ</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm luật <code>PLAN_SKU_EXPENSIVE</code>: chặn <code>sku_name</code> nằm trong một danh sách đắt do bạn đặt trong <code>rules.json</code>. Viết phép thử đỏ trước. Nhớ ghi trong README bạn lấy danh sách đó ở đâu: giá đổi theo thời gian, hãy dẫn trang giá chính thức thay vì chép con số.</li>
<li>Viết <code>azure-pipelines.yml</code> cho bước kiểm của chính repo bạn: chạy <code>node check-iac.mjs</code> và <code>node report-iac.mjs plan.fixed</code> mỗi khi có PR sửa tệp hạ tầng, để máy chặn thay đổi làm bẩn dây chuyền. Gợi ý: bài 9.2 cho cách dùng <code>trigger</code> và chính sách build validation ở bài 8.2.</li>
<li>Đường Terraform thật: dựng backend theo bài 10.2, chạy <code>terraform plan -out</code> rồi <code>terraform show -json</code> trên cấu hình azurerm của bạn và đưa tệp JSON đó cho <code>planProblems</code>. Máy bạn mới có provider azurerm; so sánh các trường plan thật với tệp viết tay của lab và ghi trong README trường nào bộ kiểm đang giả định.</li>
<li>Khoá chống xoá (<code>CanNotDelete</code>, bài 1.3) lên nhóm tài nguyên rồi thử <code>./lab-10.sh xoa</code>: chuyện gì xảy ra, và bạn gỡ khoá bằng quyền nào?</li>
</ul>

<h3>Với cuongthai.com (một VPS + Compose + script) thì việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>Hôm nay cuongthai.com dựng bằng tay một lần: VPS, Compose, nginx, rồi script <code>deploy-nha.sh</code> kéo ảnh về và tráo. "Hạ tầng" của nó là một máy và một thư mục chứa <code>.env</code>; câu hỏi đáng tự hỏi là: nếu VPS hỏng hẳn, phần nào của cách dựng lại đã nằm trong tệp, phần nào chỉ nằm trong đầu bạn? Với một máy như vậy, tệp IaC đầy đủ như lab này là quá tay: chi phí viết và giữ cho đúng lớn hơn rủi ro. Nhưng bài học đáng mang về có hai thứ nhỏ: ghi cách dựng lại ra tệp trong repo (kể cả chỉ là một script), và dựng lại thử một lần để biết nó có thật dựng lại được không.</p>
<p>Cái cuongthai.com từng gặp đúng với lớp 3 của lab: nó đã chuyển từ deploy tự chạy khi push sang một script chạy tay có trình tự cố định, sau khi hai lượt deploy tự chạy đua nhau gây lỗi (03/07 và 06/07/2026). Tinh thần giống điều <code>PL_APPLY_NOT_DEPLOYMENT</code> và <code>PL_APPLY_ANYBRANCH</code> bảo vệ: một cổng có người bấm, trình tự cố định, không chạy đua. Cơ chế của chương này đáng dùng khi có nhiều hơn một người có quyền thay hạ tầng, nhiều hơn một môi trường, hoặc khách hàng đòi biết ai đã đổi gì và khi nào. Khi chỉ mình bạn sửa một VPS, một script có kiểm tra là đủ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mọi thay đổi hạ tầng đi qua PR:</strong> tệp IaC trong repo, plan hoặc what-if đính vào PR, người khác đọc và duyệt; sau merge, một dây chuyền apply đúng bản plan đã duyệt trong environment production có Approval.</li>
<li><strong>Intern thường chỉ có Reader hoặc Contributor ở một resource group</strong> của tenant khách hàng, và không có quyền trên cả subscription. Việc "dựng lại môi trường" của bạn sẽ là trong resource group được cấp, không phải ở đâu khác.</li>
<li><strong>Nhãn chủ sở hữu, môi trường, chi phí trên mọi tài nguyên</strong>, thường do Azure Policy ép. Một tài nguyên không nhãn là tài nguyên không ai nhận khi hoá đơn tới.</li>
<li><strong>Hai danh tính cho một dây chuyền:</strong> một chỉ-đọc cho plan hoặc what-if, một ghi cho apply chỉ dùng được ở environment có duyệt. Không client secret sống lâu: dùng workload identity federation.</li>
<li><strong>State, hoặc lịch sử deployment, được coi như tài sản nhạy cảm:</strong> container state riêng, quyền đọc hẹp, không commit state vào git.</li>
<li><strong>Truy vết với khách outsourcing:</strong> thay đổi hạ tầng gắn với work item trong Azure Boards qua commit hoặc PR, vì khách hàng hay đòi biết "ai đổi gì, vì việc nào".</li>
</ul>
<p>Tuần đầu của một intern DevOps ở dự án như vậy thường là: đọc repo hạ tầng, chạy what-if hay plan trên một nhánh, hiểu vì sao nó muốn xoá thứ gì đó, và KHÔNG bấm apply cho tới khi có người duyệt. Biết đọc một bản plan có dòng xoá là kỹ năng đáng giá nhất tuần đầu.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "What-if hay terraform plan để làm gì? Khác apply ở đâu?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Chúng cho xem trước hệ thống sẽ đổi thế nào (tạo, sửa, xoá) mà chưa đổi gì. Apply hay create mới thực hiện. Đọc plan trước để bắt thay đổi bất ngờ, nhất là dòng xoá hay thay thế trên thứ giữ dữ liệu.</li>
<li><em>Đào sâu:</em> "Plan xanh có chứng minh apply sẽ thành công không?" Không: plan không bảo đảm quyền, hạn mức hay tên tài nguyên hợp lệ; what-if chỉ xem trước thay đổi, không bảo đảm create thành công: thiếu quyền, hết hạn mức, tên storage đã bị người khác dùng hoặc Azure Policy từ chối đều có thể làm create thất bại dù what-if trông sạch.</li>
<li><em>Lỗi hay gặp:</em> nói "plan là chạy thử, an toàn nên không cần đọc". Plan an toàn, nhưng chỉ có ích khi có người ĐỌC.</li>
</ul>
<p><strong>2. (Fresher) "State của Terraform là gì, vì sao đặt ở Blob Storage và vì sao cần khoá?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> State là sổ ghi tài nguyên thật nào ứng với khối nào trong cấu hình. Đặt ở nơi chung để cả nhóm và pipeline thấy cùng một sổ. Khoá để hai lần apply không ghi đè lên nhau.</li>
<li><em>Đào sâu:</em> "State có gì nhạy cảm?" Có thể chứa giá trị bí mật dạng chữ thường, nên quyền đọc state coi như quyền đọc bí mật.</li>
<li><em>Lỗi hay gặp:</em> commit tệp state vào git, hoặc dùng chung một tên blob state cho mọi môi trường.</li>
</ul>
<p><strong>3. (1–2 năm) "Dây chuyền apply IaC an toàn trông thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Plan chạy trên PR bằng danh tính chỉ-đọc; bản plan được lưu thành artifact; apply nằm ở deployment job gắn environment production có Approval, chỉ chạy trên nhánh chính, nhận đúng tệp plan đã lưu chứ không lập plan mới, dùng danh tính ghi riêng, xác thực bằng workload identity federation.</li>
<li><em>Đào sâu:</em> "Vì sao không để apply tự lập plan lại?" Vì giữa lúc duyệt và lúc apply, hạ tầng có thể đã đổi; bản được duyệt phải là bản chạy.</li>
<li><em>Lỗi hay gặp:</em> <code>-auto-approve</code> trong pipeline và một service principal duy nhất có quyền Owner.</li>
</ul>
<p><strong>4. (3+ năm) "Em chọn Bicep hay Terraform cho khách này? 'Dựng lại được' đã đủ cho khôi phục thảm hoạ chưa?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Bicep nếu dự án thuần Azure và muốn tính năng mới có sớm và không phải giữ state; Terraform nếu đa cloud hoặc đội đã có kinh nghiệm và module. IaC chỉ dựng lại hạ tầng. Dữ liệu, bí mật và phép gán quyền theo danh tính mới cần chiến lược riêng (sao lưu, diễn tập phục hồi, quy trình gán quyền).</li>
<li><em>Đào sâu:</em> "Làm sao biết tài nguyên đang chạy đã lệch khỏi code?" what-if hay plan định kỳ, ghi lại độ lệch, và chính sách chặn sửa tay ở portal trên môi trường production.</li>
<li><em>Lỗi hay gặp:</em> trả lời "đã có Terraform thì khôi phục xong rồi" mà không nhắc dữ liệu.</li>
</ul>

<h3>Góc kẻ xấu: bộ kiểm cũng là bề mặt tấn công, và nó chỉ thấy cái được đưa cho nó</h3>
<p>Bộ kiểm của lab đọc tệp. Kẻ xấu (hay đồng đội lỡ tay) không cần phá bộ kiểm; họ chỉ cần đưa cho nó tệp khác với thứ thật sự chạy: sửa tay trên portal sau khi pipeline xong, đặt một biến bí mật trong thư viện biến thay vì YAML, hay thêm một bước tải script từ mạng về chạy. Không có luật nào ở đây bắt được điều đó. Vì thế bài 10.3 đặt thêm một lớp ở phía Azure (Azure Policy) và khoá quyền ở phía danh tính.</p>
<p>Còn nhớ hai sự cố về danh tính trong khoá này: theo Microsoft, Midnight Blizzard (01/2024) vào được qua một tài khoản thử nghiệm cũ (trang MSRC) không bật MFA (chi tiết này ở Microsoft Security blog 25/01/2024, xem bài 2.4), và Storm-0558 (07/2023) liên quan tới một khoá ký token bị lấy. Điểm chung với lab: thứ nguy hiểm nhất thường là chìa khoá cũ, không ai nhớ, sống lâu. Hai lỗi <code>BE_SECRET</code> và <code>PL_SECRET</code> của lab là họ hàng của chúng ở quy mô nhỏ. Đọc bản gốc ở hai link-card MSRC bên dưới; bài này không thêm chi tiết ngoài bản của họ.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là <code>iac.solution.mjs</code>, bản đã làm đủ ba hàm. Đọc nó SAU khi đã thử, rồi so với bản của bạn: bản của bạn khác không có nghĩa là sai, miễn 29 phép thử xanh và hai báo cáo cho 14 và 0.</p>
<pre><code class="language-javascript">// iac.mjs — LỜI GIẢI THAM KHẢO: ba hàm soát một thay đổi hạ tầng LabFlow trước khi apply.
// Mỗi hàm trả mảng phát hiện { code, where, msg }. Mảng rỗng nghĩa là sạch.
// Đây là bộ luật TỰ ĐẶT của bài (dựa trên các bài 10.1–10.3); KHÔNG phải công cụ chính thức của Microsoft hay HashiCorp.

const arr = (x) =&gt; (x === undefined || x === null || x === '' ? [] : Array.isArray(x) ? x : [x]);
const find = (code, where, msg) =&gt; ({ code, where, msg });

export function stagesOf(doc) {
  return arr(doc?.stages);
}
export function jobsOf(stage) {
  return arr(stage?.jobs);
}
export function stepsOf(job) {
  return arr(job?.steps ?? job?.strategy?.runOnce?.deploy?.steps);
}
export function envName(job) {
  const e = job?.environment;
  return typeof e === 'string' ? e.split('.')[0] : (e?.name ?? '').split('.')[0];
}
export function scriptsOf(step) {
  return [step.script, step.bash, step.pwsh, step.powershell, step.inputs?.inlineScript].filter((x) =&gt; typeof x === 'string');
}
// Dòng lệnh thật: bỏ dòng trống và dòng chú thích bắt đầu bằng #
const linesOf = (text) =&gt; text.split('&#92;n').map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'));

// Phụ thuộc hiệu lực: có khoá dependsOn thì theo nó (rỗng nghĩa là chạy độc lập); không có thì nối đuôi stage đứng trước.
function effectiveDeps(stages) {
  const m = new Map();
  stages.forEach((st, i) =&gt; {
    if (Object.hasOwn(st, 'dependsOn')) m.set(st.stage, arr(st.dependsOn));
    else m.set(st.stage, i &gt; 0 ? [stages[i - 1].stage] : []);
  });
  return m;
}
function ancestors(name, deps, seen = new Set()) {
  for (const d of deps.get(name) ?? []) if (!seen.has(d)) { seen.add(d); ancestors(d, deps, seen); }
  return seen;
}

// ───── Hàm 1: khối backend "azurerm" (bài 10.2)
export function backendProblems(tf) {
  const m = tf.match(/backend&#92;s+"azurerm"&#92;s*&#92;{([&#92;s&#92;S]*?)&#92;n&#92;s*&#92;}/);
  if (!m) return [find('BE_MISSING', 'backend', 'không có khối backend "azurerm": state sẽ nằm trên máy người chạy')];
  const attr = (k) =&gt; m[1].match(new RegExp(&#96;^&#92;&#92;s*&#36;{k}&#92;&#92;s*=&#92;&#92;s*(.+)$&#96;, 'm'))?.[1].trim();
  const out = [];
  for (const k of ['access_key', 'sas_token', 'client_secret'])
    if (attr(k)) out.push(find('BE_SECRET', k, &#96;&#36;{k} gõ thẳng trong tệp: bí mật sống lâu nằm trong git&#96;));
  const key = attr('key')?.replace(/"/g, '');
  if (key === 'terraform.tfstate') out.push(find('BE_KEY_GENERIC', 'key', 'tên blob state mặc định: hai môi trường dễ dùng chung một state'));
  return out;
}

// ───── Hàm 2: plan JSON do "terraform show -json" sinh ra (bài 10.2, 10.3)
export function planProblems(plan, rules) {
  const out = [];
  for (const rc of plan?.resource_changes ?? []) {
    const act = rc.change?.actions ?? [];
    const after = rc.change?.after;
    if (act.includes('delete') &amp;&amp; rules.protectedTypes.includes(rc.type))
      out.push(find('PLAN_DESTROY_PROTECTED', rc.address, &#96;kế hoạch &#36;{act.join('+')} trên tài nguyên giữ dữ liệu&#96;));
    if (!after) continue;
    if (after.allow_nested_items_to_be_public === true) out.push(find('PLAN_PUBLIC_BLOB', rc.address, 'allow_nested_items_to_be_public = true'));
    if (after.https_only === false) out.push(find('PLAN_HTTP', rc.address, 'https_only = false'));
    if (after.location &amp;&amp; !rules.allowedLocations.includes(after.location))
      out.push(find('PLAN_REGION', rc.address, &#96;vùng &#36;{after.location} ngoài danh sách cho phép&#96;));
    if (rules.taggedTypes.includes(rc.type)) {
      const thieu = rules.requiredTags.filter((t) =&gt; !after.tags?.[t]);
      if (thieu.length) out.push(find('PLAN_TAGS', rc.address, &#96;thiếu tag: &#36;{thieu.join(', ')}&#96;));
    }
  }
  return out;
}

// ───── Hàm 3: azure-pipelines.yml chạy IaC (bài 10.3)
const IS_APPLY = /terraform&#92;s+apply&#92;b|az&#92;s+deployment&#92;s+(group|sub|mg|tenant)&#92;s+create&#92;b/;
const IS_PREVIEW = /terraform&#92;s+plan&#92;b|&#92;bwhat-if&#92;b/;
const SECRET_NAME = /(client_?secret|access_?key|password|sas_?token)/i;

function variablesOf(doc) {
  const v = doc?.variables;
  if (Array.isArray(v)) return v.filter((x) =&gt; x?.name).map((x) =&gt; [x.name, x.value]);
  return Object.entries(v ?? {});
}

export function pipelineProblems(doc) {
  const out = [];
  const seen = new Set();
  const add = (code, where, msg) =&gt; {
    if (!seen.has(code + where)) { seen.add(code + where); out.push(find(code, where, msg)); }
  };
  const stages = stagesOf(doc);
  const deps = effectiveDeps(stages);
  const previewStages = new Set();
  const connPreview = new Set();
  const connApply = new Map();

  for (const st of stages) {
    for (const job of jobsOf(st)) {
      for (const step of stepsOf(job)) {
        const conn = step.inputs?.azureSubscription;
        for (const text of scriptsOf(step)) {
          for (const line of linesOf(text)) {
            if (IS_PREVIEW.test(line)) { previewStages.add(st.stage); if (conn) connPreview.add(conn); }
            if (/-lock=false/.test(line)) add('PL_LOCK_OFF', st.stage, 'tắt khoá state: hai lần chạy ghi đè nhau');
            if (/ARM_CLIENT_SECRET&#92;s*=/.test(line)) add('PL_SECRET', st.stage, 'gán ARM_CLIENT_SECRET trong script');
            if (!IS_APPLY.test(line)) continue;
            if (conn) connApply.set(st.stage, conn);
            if (!job.deployment || !envName(job)) add('PL_APPLY_NOT_DEPLOYMENT', &#96;&#36;{st.stage}/&#36;{job.job ?? job.deployment}&#96;, 'apply nằm ngoài deployment job có environment: không có chỗ gắn Approval');
            if (!/refs&#92;/heads&#92;/main/.test(st.condition ?? '')) add('PL_APPLY_ANYBRANCH', st.stage, 'stage apply không giới hạn ở nhánh main');
            if (/terraform&#92;s+apply&#92;b/.test(line)) {
              const args = line.split(/&#92;s+/).slice(line.split(/&#92;s+/).indexOf('apply') + 1);
              if (args.includes('-auto-approve')) add('PL_AUTO_APPROVE', st.stage, '-auto-approve: apply không dừng chờ ai');
              if (!args.some((a) =&gt; !a.startsWith('-'))) add('PL_APPLY_NO_PLANFILE', st.stage, 'apply không nhận tệp plan: sẽ tự lập kế hoạch mới, không phải bản đã duyệt');
            }
          }
        }
      }
    }
  }
  for (const [stage, conn] of connApply) {
    const hasPreview = [...ancestors(stage, deps)].some((a) =&gt; previewStages.has(a));
    if (!hasPreview) add('PL_NO_PREVIEW', stage, 'trước stage apply không có stage plan hoặc what-if');
    if (connPreview.has(conn)) add('PL_SAME_CONNECTION', stage, &#96;plan và apply dùng chung connection "&#36;{conn}": không tách quyền đọc khỏi quyền ghi&#96;);
  }
  for (const [name, value] of variablesOf(doc))
    if (SECRET_NAME.test(name) &amp;&amp; typeof value === 'string' &amp;&amp; value &amp;&amp; !value.startsWith('$(')) add('PL_SECRET', name, 'biến giống bí mật mà giá trị gõ thẳng trong YAML');
  return out;
}</code></pre>
<p>Hai điều đáng nhìn kỹ trong lời giải. Thứ nhất, hàm <code>pipelineProblems</code> kiểm theo từng DÒNG lệnh, không theo cả khối script, và dùng tập <code>seen</code> để một lỗi chỉ báo một lần cho mỗi stage. Thứ hai, <code>PL_NO_PREVIEW</code> và <code>PL_SAME_CONNECTION</code> cần nhìn cả dây chuyền chứ không chỉ một bước, nên chúng được tính sau khi đã đi hết mọi bước. Đây là chỗ hàm kiểm "một dòng một luật" không đủ.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu máy soát báo sạch mà production vẫn hỏng?</strong> Hỏi trước: cái hỏng có nằm trong tệp được đưa cho máy không? Nếu ai đó sửa tay trên portal, tệp và thực tế đã lệch, và máy không biết. Đường ra: chạy what-if hoặc plan định kỳ để thấy độ lệch, và giới hạn quyền sửa tay.</li>
<li><strong>Nếu xoá nhóm tài nguyên nhưng storage trống mà vẫn báo lỗi tên khi dựng lại?</strong> Tên storage phải duy nhất toàn cầu; bài 10.1 nói cách đọc lỗi này. Lab dùng <code>uniqueString</code> để giảm xác suất, không loại trừ nó.</li>
<li><strong>Nếu bạn là intern và plan cho thấy dòng xoá một thứ bạn không hiểu?</strong> Đừng apply, đừng tự sửa cho plan hết dòng đó. Chụp lại dòng đó, gửi người phụ trách kèm câu hỏi "vì sao nó muốn xoá thứ này". Một câu hỏi tốt ở tuần đầu rẻ hơn một database mất.</li>
<li><strong>Nếu khách dùng GitHub Actions chứ không phải Azure Pipelines?</strong> Ba lớp của lab vẫn đúng; chỉ cú pháp YAML đổi (bài 9.8 đã so hai bên). Bạn viết lại <code>pipelineProblems</code> cho cú pháp workflow, các ý (cổng có người, đúng bản plan, hai danh tính) giữ nguyên.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Sao chép <code>plan.fixed/plan.json</code> thành <code>thu.json</code>, đổi <code>azurerm_linux_web_app.api</code> sang <code>"location": "eastus"</code> và xoá tag <code>project</code> của nó; chạy <code>planProblems</code> trên <code>thu.json</code> (qua một script ngắn bạn tự viết) và đoán trước các mã sẽ ra.</li>
<li>Trong <code>plan/azure-pipelines.yml</code>, chỉ sửa MỘT dòng để mất <code>PL_AUTO_APPROVE</code>; chạy <code>node report-iac.mjs plan</code> và nói vì sao <code>PL_APPLY_NO_PLANFILE</code> vẫn còn.</li>
<li>Chạy lại <code>node report-iac.mjs plan.fixed ./iac.mjs</code> với hàm của bạn: đúng 0 phát hiện.</li>
<li>Làm Phần B tới bước xoá và dựng lại, rồi điền <code>moc10.yml</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>29/29 phép thử đạt</code>, báo cáo ra 14 trên <code>plan/</code> và 0 trên <code>plan.fixed/</code>, và <code>check-moc10.mjs</code> in "✓ thẻ Mốc 10 đạt".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">what-if (xem trước thay đổi)</span><span class="v">Lệnh của ARM/Bicep cho xem tài nguyên sẽ được tạo, sửa hay xoá mà chưa đổi gì.</span></div>
<div class="kv"><span class="k">plan (bản kế hoạch)</span><span class="v">Bản xem trước của Terraform; lưu ra tệp để apply đúng bản đã duyệt.</span></div>
<div class="kv"><span class="k">state (sổ trạng thái)</span><span class="v">Sổ Terraform ghi tài nguyên thật nào ứng với khối nào trong cấu hình.</span></div>
<div class="kv"><span class="k">backend (nơi cất state)</span><span class="v">Chỗ đặt state từ xa; với Azure là blob trong một storage account.</span></div>
<div class="kv"><span class="k">deployment job (job triển khai)</span><span class="v">Loại job của Azure Pipelines gắn được với environment để có Approval.</span></div>
<div class="kv"><span class="k">environment (môi trường triển khai)</span><span class="v">Đối tượng của Azure DevOps nơi đặt các cổng duyệt cho production.</span></div>
<div class="kv"><span class="k">tag (nhãn)</span><span class="v">Cặp tên-giá trị gắn lên tài nguyên để biết chủ sở hữu, môi trường, chi phí.</span></div>
<div class="kv"><span class="k">managed identity (danh tính được quản lý)</span><span class="v">Danh tính gắn liền với tài nguyên, không ai giữ bí mật; dựng lại thì ra danh tính mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Máy soát hạ tầng chặn các lỗi dễ thấy (chìa khoá gõ thẳng, xoá thứ giữ dữ liệu, apply không có người gác) để người duyệt tập trung vào lỗi khó.</li>
<li>Phép thử "có lỗi" mới chứng minh một hàm kiểm đúng; phép thử "sạch" xanh thì chưa.</li>
<li>Apply phải nhận đúng bản plan đã duyệt, trong deployment job có environment, bằng danh tính ghi riêng, không bí mật sống lâu.</li>
<li>"Dựng lại được từ tệp" phải được thử bằng cách xoá thật và dựng thật; lúc đó bạn thấy cái gì giống và cái gì đổi (như mã danh tính).</li>
<li>Dựng lại hạ tầng không khôi phục dữ liệu: dữ liệu cần sao lưu riêng và diễn tập phục hồi.</li>
<li>Bộ kiểm chỉ thấy tệp được đưa cho nó, nên cần thêm Azure Policy và quyền hẹp ở phía Azure.</li>
</ul>

<p>📌 Đọc thêm từ nguồn chính thức:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bicep overview (Microsoft Learn)</span><span class="lc-sub">Tài liệu gốc về Bicep: khai báo, what-if và cách nó khác ARM JSON.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Terraform provider azurerm</span><span class="lc-sub">Tra tên tài nguyên và tham số (<code>allow_nested_items_to_be_public</code>, backend azurerm…) trước khi viết luật.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines (Microsoft Learn)</span><span class="lc-sub">Stage, deployment job, environment, Approval: đọc để biết cổng nào máy không thay được.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — báo cáo sau sự cố 31/01/2017</span><span class="lc-sub">Bài học "sao lưu chỉ có giá trị khi đã diễn tập phục hồi", dùng cho phần dựng lại.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Bản gốc của Microsoft về chìa khoá và tài khoản cũ không ai nhớ.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">MSRC — Storm-0558 (07/2023)</span><span class="lc-sub">Bản gốc của Microsoft về khoá ký token bị lấy.</span></span>
</a>
<p>Bài kế tiếp: <a href="/courses/azure-devops/learn?lessonSlug=azd-10-5-quiz">10.5 — Kiểm tra chương 10</a>. Khoá kể trên là nền để học kỹ hơn Terraform ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn) và lộ trình <a href="/roadmap/devops">DevOps</a>.</p>
</div>
`,
    },
    {
      title: "10.5 — Chapter 10 quiz (8 questions)|||10.5 — Kiểm tra chương 10 (8 câu)",
      slug: "azd-10-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 10: what-if và chế độ Complete, tên storage vượt 24 ký tự, Bicep không có state, access_key trong backend, 403 do thiếu role data, Saved plan is stale, Azure Policy lúc apply, dựng lại không phải khôi phục.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Quiz</span>
<h2>Before a client asks "what exactly will this deployment delete, who approved it, and where does the state live", you can say which door each lesson of the chapter closes</h2>
<p class="lead">Eight situations from Chapter 10 (Bicep, Terraform with the azurerm provider, running infrastructure code from Azure Pipelines with an approval, and the lab). You have 12 minutes. Read the command, the code or the message in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a what-if preview and say what each Delete line comes from, and why --mode Complete is the place where a teammate's resources disappear (question 1).</li>
<li>I can count the characters of a generated resource name against the limit, and I know that uniqueString gives the same value for the same input (question 2).</li>
<li>I can say why Bicep has no state file, and what I back up instead: the .bicep files in Git and the data (question 3).</li>
<li>I can explain why an account key must not be pasted into a backend block, and what to use in its place (question 4). Revision from 10.2, not asked below: the provider and the backend authenticate separately, so a pipeline needs both set up.</li>
<li>I can tell a management role from a data role, and I know which one a 403 on a state blob asks for (question 5).</li>
<li>I can say why "Saved plan is stale" is a feature, and why Azure Policy may answer only at apply time (questions 6 and 7). Revision from 10.3, not asked below: plan with -detailed-exitcode returns 0 for no changes and 2 for changes, so a script that treats every non-zero code as a failure stops on exactly the run that has something to apply.</li>
<li>I can say what a rebuild from the same file does not bring back (question 8).</li>
</ul>
<p>If a line is still unclear, reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">10.1 Bicep</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2 Terraform with the azurerm provider</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-3-pipeline-iac">10.3 Running Bicep or Terraform from Azure Pipelines</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-4-lab">10.4 Lab 10</a>.</p>
<h3>The whole chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">What will it change?</span><span class="lz-d">Bicep describes the target; what-if shows Create, Modify and Delete first; Complete mode deletes what the template lacks; no state file.</span></div><div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Where is the memory, and who may read it?</span><span class="lz-d">Terraform state in Blob Storage with a lock; Entra ID instead of an account key; a data role on the container.</span></div><div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Who runs it, and who approves?</span><span class="lz-d">Validate, Plan, Apply; apply exactly the saved plan; two identities; Azure Policy as a gate that stands in Azure.</span></div><div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Can it really be rebuilt?</span><span class="lz-d">Delete the group, deploy again, compare; new identity, empty storage; data needs its own backup.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the preview more than the mode.</strong> Most mistakes of this chapter hide behind something that looks safe: a preview that you read quickly, a plan that was green, a role that sounds big enough, a rebuild that worked. Each of them answers a narrower question than the one you are asking. What-if shows what the chosen mode will do, so the mode matters most; a green plan says nothing about Azure Policy; Contributor says nothing about blob data; a rebuild says nothing about data. Before you choose, ask which question the evidence really answers.</p></div>
<h3>How to use the score</h3>
<p>This is a self-check for learning, not a certification exam. For each wrong answer, write one sentence about why your option was wrong, then reread that lesson or rerun its commands. At work, this is a good first week for an intern on a client project: you may only hold the Reader or Contributor role on one resource group, so you read the template, the what-if, the plan and the checks of the production environment, and you say which layer your claim rests on. In an interview, "I would read every Delete line and check the mode first" is better than "I would ask for more permissions". For your own website, one VPS with a deploy script that one person runs does not need these layers, and that is fine; the questions above are what you will miss when several people may change the infrastructure and a client wants proof.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Bicep overview</span><span class="lc-sub">The official starting point for questions 1 to 3: the language, how it differs from ARM JSON, and why there is no state file.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">HashiCorp — Terraform documentation</span><span class="lc-sub">State, backends, saved plans and locking, to read with questions 4 and 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure role-based access control</span><span class="lc-sub">Roles, scopes and the split between management and data actions, for question 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Pipelines documentation</span><span class="lc-sub">Stages, environments and approvals behind the pipeline in questions 6 and 7.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Kiểm tra</span>
<h2>Trước khi khách hỏi "lần triển khai này sẽ xoá đúng cái gì, ai đã duyệt, và state nằm ở đâu", bạn nói được mỗi bài của chương đã đóng cánh cửa nào</h2>
<p class="lead">Tám tình huống rút từ Chương 10 (Bicep, Terraform với provider azurerm, chạy mã hạ tầng từ Azure Pipelines có duyệt, và lab). Bạn có 12 phút. Đọc kỹ lệnh, đoạn mã hoặc thông báo trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được bản xem trước what-if (xem trước thay đổi) và nói được mỗi dòng Delete (xoá) đến từ đâu, và vì sao --mode Complete là nơi tài nguyên của đồng đội biến mất (câu 1).</li>
<li>Tôi đếm được số ký tự của một tên tài nguyên được sinh ra so với giới hạn, và biết uniqueString (hàm sinh chuỗi định danh) cho cùng giá trị với cùng đầu vào (câu 2).</li>
<li>Tôi nói được vì sao Bicep không có tệp state (tệp trạng thái), và tôi sao lưu cái gì thay vào đó: các tệp .bicep trong Git và dữ liệu (câu 3).</li>
<li>Tôi giải thích được vì sao không dán chìa khoá tài khoản (account key) vào khối backend, và dùng gì thay (câu 4). Ôn lại từ bài 10.2, không có câu hỏi bên dưới: provider (bộ điều khiển dịch vụ) và backend (nơi cất state) xác thực riêng, nên pipeline phải dựng cả hai.</li>
<li>Tôi phân biệt được role tầng quản trị với role data (dữ liệu), và biết lỗi 403 trên blob state đòi cái nào (câu 5).</li>
<li>Tôi nói được vì sao "Saved plan is stale" (bản plan đã lưu bị cũ) là một tính năng, và vì sao Azure Policy (chính sách Azure) có thể chỉ lên tiếng lúc apply (câu 6 và 7). Ôn lại từ bài 10.3, không có câu hỏi bên dưới: plan với -detailed-exitcode trả 0 khi không có thay đổi và 2 khi có thay đổi, nên một script coi mọi mã khác 0 là lỗi sẽ dừng đúng ở lần chạy có việc cần apply.</li>
<li>Tôi nói được dựng lại từ cùng một tệp không mang trở lại những gì (câu 8).</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">10.1 Bicep</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2 Terraform với provider azurerm</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-3-pipeline-iac">10.3 Chạy Bicep hoặc Terraform từ Azure Pipelines</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-10-4-lab">10.4 Lab 10</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Nó sẽ đổi gì?</span><span class="lz-d">Bicep mô tả đích đến; what-if cho thấy Create, Modify, Delete trước; chế độ Complete xoá thứ tệp mẫu không có; không có tệp state.</span></div><div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Trí nhớ nằm đâu, ai được đọc?</span><span class="lz-d">State Terraform trong Blob Storage có khoá; Entra ID thay cho chìa khoá tài khoản; role data trên container.</span></div><div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Ai chạy, ai duyệt?</span><span class="lz-d">Validate, Plan, Apply; áp đúng bản plan đã lưu; hai danh tính; Azure Policy là cổng đứng ở phía Azure.</span></div><div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Dựng lại có thật được không?</span><span class="lz-d">Xoá nhóm, triển khai lại, so sánh; danh tính mới, storage trống; dữ liệu cần sao lưu riêng.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin bản xem trước hơn tin chế độ.</strong> Phần lớn lỗi của chương này nấp sau một thứ trông an toàn: một bản xem trước đọc vội, một plan xanh, một role nghe có vẻ đủ lớn, một lần dựng lại thành công. Mỗi thứ chỉ trả lời một câu hỏi hẹp hơn câu bạn đang hỏi. What-if cho thấy việc mà chế độ đã chọn sẽ làm, nên chế độ mới là chính; plan xanh không nói gì về Azure Policy; Contributor không nói gì về dữ liệu blob; dựng lại thành công không nói gì về dữ liệu. Trước khi chọn, hãy hỏi bằng chứng đang có thật sự trả lời câu hỏi nào.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi đọc lại bài tương ứng hoặc chạy lại lệnh của bài đó. Đi làm, đây là một tuần đầu tốt của intern ở dự án khách hàng: có thể bạn chỉ giữ role Reader hoặc Contributor trên một resource group, nên bạn đọc tệp mẫu, bản what-if, bản plan và các check của environment production, rồi nói rõ khẳng định của mình dựa vào tầng nào. Đi phỏng vấn, trả lời "em sẽ đọc mọi dòng Delete và kiểm chế độ trước" tốt hơn là "em sẽ xin thêm quyền". Với web của bạn, một VPS với script deploy do một người chạy không cần những tầng này, và vậy là ổn; các câu hỏi trên là thứ bạn sẽ thiếu khi nhiều người được đổi hạ tầng và khách hàng đòi bằng chứng.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan về Bicep</span><span class="lc-sub">Điểm khởi đầu chính thức cho câu 1 đến 3: ngôn ngữ, khác gì ARM JSON, và vì sao không có tệp state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">HashiCorp — Tài liệu Terraform</span><span class="lc-sub">State, backend, plan đã lưu và khoá, đọc cùng câu 4 và 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure role-based access control</span><span class="lc-sub">Role, phạm vi và sự tách giữa hành động quản trị với hành động trên dữ liệu, cho câu 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Pipelines</span><span class="lc-sub">Stage, environment và phê duyệt đứng sau pipeline trong câu 6 và 7.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate runs this against the shared resource group rg-team-dev, whose template main.bicep declares only one web app. The what-if preview (schematic extract) is:\n\naz deployment group what-if -g rg-team-dev --template-file main.bicep --mode Complete\n  - Microsoft.Compute/virtualMachines/vm-test-linh\n  + Microsoft.Web/sites/app-labflow-dev\n\nThe teammate says \"the web app is what I wanted, let me just run create\". What do you say?|||Một đồng đội chạy lệnh sau trên resource group dùng chung rg-team-dev, mà tệp main.bicep chỉ khai đúng một web app. Bản xem trước what-if (trích sơ lược) là:\n\naz deployment group what-if -g rg-team-dev --template-file main.bicep --mode Complete\n  - Microsoft.Compute/virtualMachines/vm-test-linh\n  + Microsoft.Web/sites/app-labflow-dev\n\nĐồng đội nói \"web app là cái mình muốn, cứ chạy create đi\". Bạn nói gì?",
            "options": [
              "Go ahead: lines marked with a minus are only a preview of what the template does not manage, and the create command skips them entirely|||Cứ chạy: dòng có dấu trừ chỉ là phần xem trước về thứ mà tệp mẫu không quản lý, và lệnh create sẽ bỏ qua hết chúng",
              "Add the VM to the template as a dependsOn of the web app, so that ARM keeps it safe during the whole deployment|||Thêm VM vào tệp mẫu dưới dạng dependsOn của web app, để ARM giữ nó an toàn trong suốt lần triển khai",
              "Stop: the minus line comes from --mode Complete, which deletes what the template lacks; use the default Incremental mode|||Dừng lại: dòng dấu trừ là do --mode Complete, chế độ xoá thứ tệp mẫu không có; hãy dùng Incremental mặc định",
              "Run create with --rollback-on-error, so Azure can undo the deletion later if the team objects to it afterwards|||Chạy create kèm --rollback-on-error, để Azure hoàn tác việc xoá về sau nếu cả đội phản đối việc đó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The \"-\" line means Delete. In Complete mode ARM removes every resource in the group that the template does not declare, so the VM of a colleague would go; the default is Incremental, which only adds or changes what the template lists. Option A is the tempting one because what-if is \"only a preview\", but it previews exactly what create will do. Option B misreads dependsOn, which only orders resources inside one deployment. Option D misreads the flag: --rollback-on-error reacts when a deployment fails, it is not an undo button for a successful deletion. Habit for week one: read every Delete line of a what-if before anything else, and keep one resource group per project and environment. Lesson 10.1.|||Dòng \"-\" nghĩa là Delete (xoá). Ở chế độ Complete, ARM xoá mọi tài nguyên trong nhóm mà tệp mẫu không khai, nên VM của đồng đội sẽ mất; mặc định là Incremental, chỉ thêm hoặc sửa thứ tệp mẫu liệt kê. Phương án A là cái bẫy dễ chọn vì what-if \"chỉ là xem trước\", nhưng nó xem trước đúng việc create sẽ làm. Phương án B hiểu sai dependsOn, chỉ dùng để xếp thứ tự các tài nguyên trong một lần triển khai. Phương án D hiểu sai cờ: --rollback-on-error phản ứng khi một lần triển khai thất bại, nó không phải nút hoàn tác cho việc xoá đã thành công. Thói quen tuần đầu: đọc mọi dòng Delete của what-if trước tiên, và giữ mỗi dự án, mỗi môi trường một resource group. Bài 10.1."
          },
          {
            "question": "A module builds the storage account name as 'st${prefix}${env}${uniqueString(resourceGroup().id)}' with prefix = 'labflow' and env = 'dev'. uniqueString returns 13 characters. The deployment fails on the name. What is the cause and the fix?|||Một module ghép tên storage account là 'st${prefix}${env}${uniqueString(resourceGroup().id)}' với prefix = 'labflow' và env = 'dev'. uniqueString trả về 13 ký tự. Lần triển khai lỗi ở cái tên. Nguyên nhân và cách sửa là gì?",
            "options": [
              "The name has 2 + 7 + 3 + 13 = 25 characters and the limit is 24; wrap it in take(..., 24) or shorten the prefix|||Tên dài 2 + 7 + 3 + 13 = 25 ký tự mà giới hạn là 24; bọc bằng take(..., 24) hoặc rút ngắn tiền tố",
              "uniqueString gives a different value on each run, so the name was taken by an earlier run; run the deployment again|||uniqueString cho giá trị khác nhau mỗi lần chạy nên tên đã bị lần chạy trước chiếm; cứ chạy triển khai lại",
              "Storage account names must be written in capital letters when they contain a hash; use toUpper() on the whole name|||Tên storage account phải viết hoa khi có chuỗi băm; dùng toUpper() cho cả tên",
              "The name is fine; the real cause is the location, because a storage account name must contain the region code|||Tên không sai; nguyên nhân thật là vùng, vì tên storage account phải chứa mã vùng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Count the characters: \"st\" is 2, \"labflow\" is 7, \"dev\" is 3, and uniqueString adds 13, so 25 against a limit of 24. take(name, 24) cuts the string to at most 24 characters; shortening the prefix works too. Option B is the tempting one: uniqueString is deterministic, the same input gives the same output on every run, which is why a rerun does not change anything. Option C invents a capital-letter rule (names use lowercase letters and digits), and option D invents a region rule. Habit: count the characters of a generated name before you trust it. Lesson 10.1.|||Đếm ký tự: \"st\" là 2, \"labflow\" là 7, \"dev\" là 3, uniqueString thêm 13, tổng 25 so với giới hạn 24. take(tên, 24) cắt chuỗi còn tối đa 24 ký tự; rút ngắn tiền tố cũng được. Phương án B là cái bẫy dễ chọn: uniqueString mang tính xác định, cùng đầu vào cho cùng đầu ra ở mọi lần chạy, nên chạy lại không đổi được gì. Phương án C bịa ra luật chữ hoa (tên dùng chữ thường và chữ số), phương án D bịa ra luật mã vùng. Thói quen: đếm ký tự của cái tên được sinh ra trước khi tin nó chạy được. Bài 10.1."
          },
          {
            "question": "Your team already uses Terraform with a terraform.tfstate file on Blob Storage. A colleague who is new to Bicep asks: \"Where is the Bicep state file, so I can back it up and lock it?\" What is the accurate answer?|||Nhóm bạn đã dùng Terraform với tệp terraform.tfstate trên Blob Storage. Một đồng đội mới học Bicep hỏi: \"Tệp state của Bicep nằm đâu để mình sao lưu và khoá nó?\" Câu trả lời đúng là gì?",
            "options": [
              "It sits in the folder .bicep next to the template; commit that folder to Git to back it up|||Nó nằm trong thư mục .bicep cạnh tệp mẫu; commit thư mục đó vào Git là sao lưu xong",
              "It is the deployment history of the resource group, which ARM reads as the state and locks during each run of a deployment|||Nó chính là lịch sử triển khai của resource group, ARM đọc nó làm state và khoá nó trong mỗi lần triển khai chạy",
              "Bicep stores it in a hidden storage account that Azure creates for the subscription; ask an owner for the key to it|||Bicep cất nó trong một storage account ẩn mà Azure tự tạo cho subscription; hãy xin owner chìa khoá của nó",
              "There is none: Azure is the source of truth, and each deployment compares the template with what already exists there|||Không có: chính Azure là nguồn sự thật, mỗi lần triển khai so tệp mẫu với những gì đang có trên đó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Microsoft's documentation says that with Bicep \"Azure is the source of truth for the state of your resources\": there is no state file to store, lock or repair, which is one real difference from Terraform. The deployment history (option B) is a log of past deployments, not what the next deployment compares against; and no hidden storage account exists (option C), nor a .bicep folder of state (option A). The price of having no state file is that what-if is your main safety net, and that sloppy hand edits in the portal are overwritten by the next deployment. Lesson 10.1, with the Terraform side in 10.2.|||Tài liệu của Microsoft nói với Bicep thì \"Azure is the source of truth for the state of your resources\" (chính Azure là nguồn sự thật về trạng thái tài nguyên): không có tệp state để cất, khoá hay sửa, đây là một khác biệt thật so với Terraform. Lịch sử triển khai (phương án B) chỉ là bản ghi các lần triển khai đã qua, không phải thứ lần sau đem ra so; cũng không có storage account ẩn nào (phương án C), hay thư mục .bicep chứa state (phương án A). Cái giá của việc không có tệp state là what-if thành lưới an toàn chính, và những chỉnh tay cẩu thả trên portal sẽ bị lần triển khai sau ghi đè. Bài 10.1, còn phía Terraform ở bài 10.2."
          },
          {
            "question": "A pull request adds this backend block to a Terraform project, and it works on the first try:\n\nbackend \"azurerm\" {\n  resource_group_name  = \"rg-tfstate\"\n  storage_account_name = \"sttfstate1234\"\n  container_name       = \"tfstate\"\n  key                  = \"terraform.tfstate\"\n  access_key           = \"<account key pasted here>\"\n}\n\nWhat do you ask for, and what do you do if it has already been merged?|||Một pull request thêm khối backend sau vào dự án Terraform, và nó chạy được ngay lần đầu:\n\nbackend \"azurerm\" {\n  resource_group_name  = \"rg-tfstate\"\n  storage_account_name = \"sttfstate1234\"\n  container_name       = \"tfstate\"\n  key                  = \"terraform.tfstate\"\n  access_key           = \"<chìa khoá tài khoản dán ở đây>\"\n}\n\nBạn đòi sửa gì, và nếu nó đã merge rồi thì làm gì?",
            "options": [
              "Move the key into a variable marked sensitive = true and reference it as var.access_key inside the backend block, so it never appears in the file|||Chuyển chìa khoá vào một biến đánh dấu sensitive = true rồi gọi var.access_key trong khối backend, để nó không hiện trong tệp",
              "Remove access_key, use use_azuread_auth = true with a data role, turn off shared-key access; if merged, regenerate the key first|||Bỏ access_key, dùng use_azuread_auth = true cùng một role data, tắt shared key; nếu đã merge thì tạo lại chìa khoá trước",
              "Make the repository private and leave the key in place; a private repository keeps the account key as safe as a vault would|||Chuyển repo sang riêng tư và giữ nguyên chìa khoá tại chỗ; repo riêng tư giữ chìa khoá tài khoản an toàn như một két",
              "Delete the commit with a force push; once the commit is gone from main, nobody else can possibly still have the key|||Xoá commit bằng force push; commit đã biến khỏi main thì không ai khác còn có thể giữ chìa khoá"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "An account key gives full read/write on every blob in the account, for whoever holds it, with no MFA and no trace of who used it. Pasting it into .tf puts it into Git history for good: a force push does not remove copies in other clones (option D), and a private repository is still a place many people and tools can read (option C). A variable does not help (option A): the backend block is read before variables exist, and the secret would still be a shared key. The fix is identity: use_azuread_auth = true plus a data role on the container, shared-key access turned off, and if the key leaked, rotate it first. Lesson 10.2.|||Chìa khoá tài khoản cho toàn quyền đọc/ghi mọi blob trong tài khoản, cho bất cứ ai cầm nó, không MFA và không dấu vết ai đã dùng. Dán vào .tf là đưa nó vào lịch sử Git vĩnh viễn: force push không xoá được bản sao ở các clone khác (phương án D), còn repo riêng tư vẫn là chỗ nhiều người và nhiều công cụ đọc được (phương án C). Dùng biến cũng không giúp (phương án A): khối backend được đọc trước khi biến tồn tại, và bí mật vẫn là một chìa khoá chung. Cách sửa là dùng danh tính: use_azuread_auth = true cộng một role data trên container, tắt truy cập bằng chìa khoá chung, và nếu chìa đã lộ thì xoay (tạo lại) nó trước tiên. Bài 10.2."
          },
          {
            "question": "A pipeline identity has Contributor on the whole subscription, and the backend uses use_azuread_auth = true. terraform init fails with a 403 error while reading the state blob in container tfstate. What is the most accurate fix?|||Danh tính của pipeline có role Contributor trên cả subscription, và backend dùng use_azuread_auth = true. terraform init lỗi 403 khi đọc blob state trong container tfstate. Cách sửa chính xác nhất là gì?",
            "options": [
              "Run az login again and retry terraform init; a 403 only means that the Entra ID token has expired in the meantime|||Chạy lại az login rồi thử init lại; 403 chỉ có nghĩa là token Entra ID đã hết hạn trong lúc đó",
              "Switch back to the account key, because Entra ID cannot be used for reading or writing blob state at all|||Quay lại dùng chìa khoá tài khoản, vì Entra ID hoàn toàn không dùng được để đọc hay ghi state trong blob",
              "Raise the identity to Owner on the whole subscription so that no role can be missing from it any more|||Nâng danh tính lên Owner trên cả subscription để không còn role nào có thể thiếu nữa",
              "Contributor only manages; assign Storage Blob Data Contributor on container tfstate, then wait a few minutes|||Contributor chỉ là role quản trị; gán Storage Blob Data Contributor trên container tfstate, chờ vài phút"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Azure has two layers of permissions. Contributor lets you create and delete the storage account (management plane) but does not read or write blob contents with Entra ID; that needs a data role such as Storage Blob Data Contributor, assigned at the narrowest scope that works (the container). A new role can take a few minutes to take effect. Option A is the tempting one because 403 looks like an authentication problem; here the identity is known but not allowed. Option B throws away the safer design, and option C hands out far more than needed. Lesson 10.2 (roles and scopes were taught in 2.2).|||Azure có hai tầng quyền. Contributor cho bạn tạo và xoá storage account (tầng quản trị) nhưng không cho đọc hay ghi nội dung blob bằng Entra ID; việc đó cần role data như Storage Blob Data Contributor, gán ở phạm vi hẹp nhất còn chạy được (container). Role mới gán có thể mất vài phút mới có hiệu lực. Phương án A là cái bẫy dễ chọn vì 403 trông như lỗi xác thực; ở đây danh tính đã được biết nhưng chưa được phép. Phương án B vứt bỏ thiết kế an toàn hơn, còn phương án C cấp nhiều quyền hơn cần thiết rất nhiều. Bài 10.2 (role và phạm vi đã dạy ở bài 2.2)."
          },
          {
            "question": "A pipeline saves a plan file in stage Plan, a person approves the environment, and stage Apply runs \"terraform apply -input=false tfplan\". It prints:\n\nError: Saved plan is stale\n\nWhile the run waited for approval, a colleague applied another change to the same state from a laptop. What should you do?|||Một pipeline lưu tệp plan ở stage Plan, một người duyệt environment, rồi stage Apply chạy \"terraform apply -input=false tfplan\". Nó in:\n\nError: Saved plan is stale\n\nTrong lúc lần chạy chờ duyệt, một đồng đội đã apply thêm một thay đổi khác lên cùng state từ máy xách tay. Bạn nên làm gì?",
            "options": [
              "Treat it as a safety feature: the reviewed plan no longer matches reality, so plan, review and approve again|||Coi đó là tính năng an toàn: bản plan đã đọc hết khớp thực tế, nên plan lại, đọc lại, duyệt lại",
              "Run terraform force-unlock with the ID in the message, because a stale plan means the state is still locked|||Chạy terraform force-unlock với ID trong thông báo, vì plan cũ nghĩa là state vẫn đang bị khoá",
              "Delete the tfplan artifact and run \"terraform apply -auto-approve\" so that a fresh plan is applied without asking|||Xoá artifact tfplan rồi chạy \"terraform apply -auto-approve\" để một plan mới được áp mà không hỏi",
              "Give the apply identity the Owner role, because \"stale\" is a permission error on the state blob|||Cấp role Owner cho danh tính apply, vì \"stale\" là lỗi quyền trên blob state"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Applying a saved plan file applies exactly what was reviewed, and Terraform refuses the file when the state has changed since the plan was made. That refusal is the point of the design, not a fault. Option C removes it: a fresh plan applied with -auto-approve may differ from what the approver read. Option B confuses two things (a lock is about two runs at the same time, and force-unlock is only for a holder that is surely dead), and option D confuses staleness with permission. Lesson 10.3.|||Apply một tệp plan đã lưu là áp đúng cái đã được đọc, và Terraform từ chối tệp đó khi state đã đổi kể từ lúc plan được tạo. Việc từ chối ấy chính là mục đích của thiết kế, không phải lỗi. Phương án C phá mất nó: một plan mới áp bằng -auto-approve có thể khác với cái người duyệt đã đọc. Phương án B lẫn hai chuyện (khoá là chuyện hai lần chạy cùng lúc, và force-unlock chỉ dành cho bên giữ khoá chắc chắn đã chết), còn phương án D lẫn chuyện plan cũ với chuyện quyền. Bài 10.3."
          },
          {
            "question": "terraform plan was green in the pipeline and the plan was approved. In stage Apply, creating a storage account fails with a 403 Forbidden error that names the policy labflow-require-owner-tag. The code has no tags block. What is the right reaction?|||terraform plan xanh trong pipeline và bản plan đã được duyệt. Ở stage Apply, việc tạo storage account lỗi 403 Forbidden, thông báo nêu tên chính sách labflow-require-owner-tag. Mã không có khối tags. Phản ứng đúng là gì?",
            "options": [
              "Run the pipeline again without changes; a policy error on the first attempt is usually only a temporary glitch|||Chạy lại pipeline không đổi gì; lỗi policy ở lần thử đầu thường chỉ là trục trặc tạm thời",
              "Give the apply identity the Owner role so that it is allowed to override the policy that blocked the request|||Cấp role Owner cho danh tính apply để nó được phép vượt qua chính sách đã chặn yêu cầu",
              "Read the policy name in the error and add the owner tag to the code; plan does not predict every violation|||Đọc tên policy trong lỗi rồi thêm tag owner vào mã cho tuân thủ; plan không báo trước mọi vi phạm",
              "Report a bug in Terraform, because a correct plan must never fail later when the same code is applied|||Báo lỗi cho Terraform, vì một plan đúng thì không bao giờ được lỗi sau đó khi áp cùng đoạn mã"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Azure Policy sits in Azure, not in the pipeline: a deny rule answers when the request reaches ARM, which is at apply time, for every path (portal, CLI, pipeline), and a role does not override it (option B). The documentation does not promise that plan or what-if announce every violation (option D). The error names the policy, so read it and make the code comply. Option A is tempting because the pipeline is usually where trouble starts, but a policy answers the same way every time. Roll out a new policy in audit mode or with DoNotEnforce before turning on deny. Lesson 10.3.|||Azure Policy nằm ở Azure chứ không ở pipeline: một luật deny trả lời khi yêu cầu tới ARM, tức lúc apply, với mọi đường đi (portal, CLI, pipeline), và role không vượt được nó (phương án B). Tài liệu không cam kết plan hay what-if báo trước mọi vi phạm (phương án D). Thông báo lỗi nêu tên policy, nên hãy đọc nó và sửa mã cho tuân thủ. Phương án A hấp dẫn vì pipeline thường là nơi rắc rối bắt đầu, nhưng policy trả lời giống nhau mọi lần. Chính sách mới nên chạy ở chế độ audit hoặc DoNotEnforce trước khi bật deny. Bài 10.3."
          },
          {
            "question": "In the lab you delete resource group rg-labflow-lab10 and deploy the same Bicep file again; the storage account and the managed identity come back. A manager says: \"So infrastructure as code means we no longer need backups.\" What is accurate?|||Trong lab bạn xoá resource group rg-labflow-lab10 rồi triển khai lại đúng tệp Bicep đó; storage account và managed identity trở lại. Một quản lý nói: \"Vậy hạ tầng là mã nghĩa là mình không cần sao lưu nữa.\" Điều nào đúng?",
            "options": [
              "Correct: the template also contains the data, so a redeployment restores blobs and databases as well as the shape|||Đúng: tệp mẫu chứa luôn dữ liệu, nên triển khai lại khôi phục cả blob lẫn cơ sở dữ liệu chứ không chỉ hình dạng",
              "Wrong: the new resources are empty and the identity has a new principalId; data needs backups and a restore drill|||Sai: tài nguyên mới thì trống, principalId cũng mới; dữ liệu cần sao lưu và một lần diễn tập phục hồi",
              "Correct, as long as the deployment used --mode Complete, because that mode also restores data that was deleted|||Đúng, miễn là lần triển khai dùng --mode Complete, vì chế độ đó cũng khôi phục dữ liệu đã bị xoá",
              "Wrong only for databases; blob data does come back, because ARM keeps a copy of it in the deployment history|||Chỉ sai với cơ sở dữ liệu; dữ liệu blob thì quay lại, vì ARM giữ một bản của nó trong lịch sử triển khai"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Infrastructure as code rebuilds the shape of the environment, not what lived in it. A new storage account is empty, and a new managed identity has a new principalId, so any role assignment that pointed at the old one has to be made again. Option A is the tempting claim \"rebuildable means recoverable\": they are different. Option C invents a data-restoring power for Complete (the mode only deletes what the template does not list), and option D invents blob content in the deployment history. The GitLab.com outage of 31 January 2017 is the classic story of backups that nobody had tested. Lab 10.4.|||Hạ tầng là mã dựng lại hình dạng của môi trường, không dựng lại thứ từng sống trong đó. Storage account mới là storage trống, và managed identity mới có principalId mới, nên mọi phép gán quyền từng trỏ vào cái cũ phải gán lại. Phương án A là câu hay nghe \"dựng lại được nghĩa là khôi phục được\": hai việc khác nhau. Phương án C bịa ra khả năng khôi phục dữ liệu cho Complete (chế độ này chỉ xoá thứ tệp mẫu không liệt kê), còn phương án D bịa ra nội dung blob nằm trong lịch sử triển khai. Vụ GitLab.com ngày 31/01/2017 là câu chuyện kinh điển về các bản sao lưu chưa ai thử. Lab 10.4."
          }
        ]
      },
    },
  ],
};
