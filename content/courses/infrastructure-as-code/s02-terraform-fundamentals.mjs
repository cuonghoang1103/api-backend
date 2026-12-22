/**
 * infrastructure-as-code — Chapter 2 — Terraform fundamentals / Chương 2 — Terraform căn bản
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T11:54. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Terraform fundamentals|||Chương 2 — Terraform căn bản",
  description: "HCL, provider, resource và vòng đời plan/apply.",
  lessons: [
    {
      title: "2.1 — If you took Cloud AWS: the Terraform chapter in ten minutes|||2.1 — Nếu đã học khoá Cloud AWS: chương Terraform trong mười phút",
      slug: "iac-2-1-neu-da-hoc-aws",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhắc nhanh init/plan/apply rồi đi tiếp ngoài AWS: chạy thật một site bằng terraform_data, đọc plan đủ bốn dấu, bẫy nguồn provider và phiên bản khi sang Cloudflare và VPS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · A bridge from the Cloud AWS course</span>
<h2>The Terraform you learned on AWS still works: the core stays, the provider and the delivery address change</h2>
<p class="lead">You have run <code>init</code>, <code>plan</code> and <code>apply</code> against AWS. When you leave AWS for Cloudflare and a VPS, what stays, what changes, and where do people trip? Ten minutes of recap, then only the differences, with commands run for real and no cloud account.</p>
<div class="callout ok"><p>↪ Already covered in Chapter 11 of the <a href="/courses/cloud-aws">Cloud AWS course</a>: <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">lesson 11.2 — Terraform basics</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">11.3 — variables, outputs, modules</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — state</a>: the init → plan → apply → destroy loop, plan symbols, references becoming dependencies, a module being like a function, state being the record of what Terraform manages. We do not teach them again; we use them as a springboard.</p></div>
<p><strong>Skipped the Cloud AWS course?</strong> You can still continue: lessons 2.2 → 2.5 teach from the start. Read "Ten-minute recap" as a preview map.</p>
<p><strong>You need:</strong> Terraform 1.5 or newer, <code>jq</code> (a command-line JSON reader), and the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. No cloud account.</p>
<p>Lesson 0.1 did not install <code>jq</code>, so install it now. Pick the one line for your machine, then check:</p>
<pre><code class="language-bash">brew install jq          # macOS
sudo apt install jq      # Ubuntu or WSL
jq --version             # a version number such as jq-1.x means it works</code></pre>

<h3>A different car, the same driving licence</h3>
<p>You learn to drive in an automatic from maker A. In maker B's car, the road rules and the steering are the same; only the buttons and the fuel differ. Terraform is like that:</p>
<ul>
<li><strong>Core</strong>: the <code>terraform</code> program. It reads <code>.tf</code> files, keeps state, builds the dependency graph and computes the plan. The core does not know what AWS or Cloudflare is.</li>
<li><strong>Provider</strong> (a plugin for one platform): a tradesperson specialised in one brand. The AWS provider calls the AWS API, the Cloudflare provider calls the Cloudflare API.</li>
<li><strong>Resource</strong>: the concrete thing that gets built, such as a DNS record.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your .tf files</span><span class="lz-v">Describe what you want. This part is rewritten when the platform changes.</span></div>
<div class="lz-layer"><span class="lz-k">Terraform core + state</span><span class="lz-v">Unchanged: HCL, plan, apply, graph, modules, state.</span></div>
<div class="lz-layer"><span class="lz-k">Provider</span><span class="lz-v">Swapped: <code>hashicorp/aws</code> → <code>cloudflare/cloudflare</code>, each with its own resources and authentication.</span></div>
<div class="lz-layer"><span class="lz-k">Platform API</span><span class="lz-v">Swapped: AWS is organised by Region; Cloudflare by account and zone (domain).</span></div>
<div class="lz-layer"><span class="lz-k">Real things</span><span class="lz-v">Buckets, DNS records, a VPS. Some are created by Terraform, some already existed.</span></div>
</div>

<h3>Ten-minute recap: init, plan, apply, destroy</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">init</span><span class="lz-t">Get the tools ready</span><span class="lz-d">Download providers and modules, connect the backend (where state lives), write the lock file <code>.terraform.lock.hcl</code>.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">The quote</span><span class="lz-d">Compare code with state and reality, print what would happen. Nothing in the real world changes.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">The workers start</span><span class="lz-d">Carry out the plan in dependency order, then record the result in state.</span></div>
<div class="lz-step"><span class="lz-k">destroy</span><span class="lz-t">Demolition</span><span class="lz-d">Delete what is in state, in reverse order.</span></div>
</div>
<table>
<thead><tr><th>Plan symbol</th><th>Meaning</th><th>The reviewer asks</th></tr></thead>
<tbody>
<tr><td><code>+</code></td><td>Create</td><td>Is this what was asked for?</td></tr>
<tr><td><code>~</code></td><td>Update in place, the object survives</td><td>Is the new value right?</td></tr>
<tr><td><code>-/+</code></td><td>Destroy, then create again</td><td>Data loss, new ID, downtime?</td></tr>
<tr><td><code>-</code></td><td>Destroy</td><td>Why delete it? Who uses it?</td></tr>
</tbody>
</table>
<p>Quick self-check. Reopen the matching lesson for any question you cannot answer:</p>
<ul>
<li>Why commit <code>.terraform.lock.hcl</code> but not <code>.terraform/</code>? (11.2)</li>
<li>Why is <code>for_each</code> safer than <code>count</code> when you remove a middle element? (11.3)</li>
<li>Why does <code>sensitive = true</code> not hide a password inside state? (11.4)</li>
<li>Why should two people not apply at once, and what stops them? (11.4)</li>
</ul>

<h3>What carries over and what you relearn</h3>
<table>
<thead><tr><th>Topic</th><th>In the Cloud AWS Terraform chapter</th><th>In this course</th></tr></thead>
<tbody>
<tr><td>Practice ground</td><td>LocalStack (a fake AWS on your machine)</td><td><code>terraform_data</code> with no network, then a Cloudflare test zone and virtual machines</td></tr>
<tr><td>Provider</td><td><code>hashicorp/aws</code></td><td><code>cloudflare/cloudflare</code> and others</td></tr>
<tr><td>Authentication</td><td>Profile, role, OIDC</td><td>A narrow API token in the <code>CLOUDFLARE_API_TOKEN</code> environment variable</td></tr>
<tr><td>"Where"</td><td>Region</td><td><code>account_id</code> (account) and <code>zone_id</code> (domain)</td></tr>
<tr><td>Common labels</td><td><code>default_tags</code> on the AWS provider</td><td>The Cloudflare provider 5.30.0 has no <code>default_tags</code>; use a naming convention</td></tr>
<tr><td>State</td><td>S3 backend on (emulated) AWS</td><td>s3 backend pointed at R2, other backends, encryption, state surgery (Chapter 4)</td></tr>
<tr><td>Modules</td><td>A network module, a community module</td><td>A "site" module, versioning, separate environments (Chapter 5)</td></tr>
<tr><td>Servers</td><td>AWS creates them through its API</td><td>An existing VPS: Terraform points DNS at it, Ansible configures the inside (Chapter 7)</td></tr>
</tbody>
</table>

<h3>Step by step: a "site" that belongs to no cloud</h3>
<p>To watch the core work without AWS we use <code>terraform_data</code>. It is a built-in resource: it goes through the whole create, update, destroy lifecycle but only writes values into state and touches nothing outside. Treat each <code>terraform_data</code> as a cardboard stand-in for a bucket or a DNS record.</p>
<pre><code class="language-bash">cd iac-lab                       # the lab folder from lesson 0.1
mkdir -p bridge/modules/site
cd bridge</code></pre>
<p>File <code>main.tf</code> (the root module):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  type = map(object({
    type    = string
    content = string
  }))
  default = {
    app = { type = "A", content = "203.0.113.10" }
    www = { type = "CNAME", content = "app.labflow.example" }
    old = { type = "TXT", content = "temporary-check" }
  }
}

module "site" {
  source  = "./modules/site"
  zone    = "labflow.example"
  records = var.records
}

output "names" {
  value = module.site.names
}</code></pre>
<p>File <code>modules/site/main.tf</code> (the child module). The <code>record</code> resource reads the <code>output</code> of <code>bucket</code>: that is a reference, and a reference is a dependency. <code>triggers_replace</code> means "if this value changes, replace the resource", playing the part of the <code>forces replacement</code> arguments you have met.</p>
<pre><code class="language-text">variable "zone" {
  type = string
}

variable "records" {
  type = map(object({
    type    = string
    content = string
  }))
}

resource "terraform_data" "bucket" {
  input = "uploads.&#36;{var.zone}"
}

resource "terraform_data" "record" {
  for_each = var.records

  triggers_replace = each.value.type

  input = {
    name    = "&#36;{each.key}.&#36;{var.zone}"
    content = each.value.content
    bucket  = terraform_data.bucket.output
  }
}

output "names" {
  value = [for r in terraform_data.record : r.input.name]
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply          # read the plan, then type yes</code></pre>
<div class="out">$ terraform init

Initializing the backend...
Initializing modules...
- site in modules/site

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!</div>
<p>The line to notice: <code>terraform.io/builtin/terraform is built in</code>. Nothing to download. The authoring machine ran <code>apply -auto-approve</code> (no question asked) to record the output; the end looks like this:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.
…
module.site.terraform_data.bucket: Creating...
module.site.terraform_data.bucket: Creation complete after 0s [id=0065747e-6306-f4b1-a972-06ada3b6b93f]
module.site.terraform_data.record["old"]: Creating...
module.site.terraform_data.record["app"]: Creating...
module.site.terraform_data.record["www"]: Creating...
module.site.terraform_data.record["old"]: Creation complete after 0s [id=6925f450-9e59-3a35-2f44-2f7f1dc0952d]
module.site.terraform_data.record["app"]: Creation complete after 0s [id=952dbf03-c847-abfb-70cc-ed1ff8340065]
module.site.terraform_data.record["www"]: Creation complete after 0s [id=9a74da10-9e6f-1ff3-bc4d-72c7b7095c5f]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.</div>
<p>The bucket finishes before the three records start. You never wrote that order. IDs are random, so yours will differ. The order among the three records may differ too, because they run in parallel.</p>
<div class="out">$ terraform state list
module.site.terraform_data.bucket
module.site.terraform_data.record["app"]
module.site.terraform_data.record["old"]
module.site.terraform_data.record["www"]</div>
<p>Read an address from the left: module <code>site</code>, type <code>terraform_data</code>, name <code>record</code>, key <code>"app"</code>. With real Cloudflare you read it the same way; only the type changes.</p>
<p>Since Terraform 1.7, <code>terraform graph</code> with no flag draws only a simplified graph between resources: no <code>[root]</code>, <code>var.zone</code> or outputs. The detailed graph below needs <code>-type=plan</code>. This output comes from 1.5.7; a newer release may print a few lines differently.</p>
<pre><code class="language-bash">terraform graph -type=plan | grep -- ' -&gt; ' | grep terraform_data</code></pre>
<div class="out">$ terraform graph -type=plan | grep -- ' -&gt; ' | grep terraform_data
		"[root] module.site.output.names (expand)" -&gt; "[root] module.site.terraform_data.record (expand)"
		"[root] module.site.terraform_data.bucket (expand)" -&gt; "[root] module.site.var.zone (expand)"
		"[root] module.site.terraform_data.bucket (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] module.site.terraform_data.record (expand)" -&gt; "[root] module.site.terraform_data.bucket (expand)"
		"[root] module.site.terraform_data.record (expand)" -&gt; "[root] module.site.var.records (expand)"
		"[root] provider[&#92;"terraform.io/builtin/terraform&#92;"] (close)" -&gt; "[root] module.site.terraform_data.record (expand)"</div>
<p>Each <code>A -&gt; B</code> line means "A needs B". The fourth line is the one we care about: <code>record</code> needs <code>bucket</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">var.zone</div><div class="lz-nsub">The domain passed into the module.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.bucket</div><div class="lz-nsub">Needs var.zone, so it is created first.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.record (app, old, www)</div><div class="lz-nsub">Needs the bucket and var.records; the three do not need each other.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">output names</div><div class="lz-nsub">Needs the records. Destroy walks backwards: records first, bucket last.</div></div></div>
</div>

<h3>One plan with all four symbols</h3>
<p>First, plan again with nothing changed. The <code>-detailed-exitcode</code> flag makes Terraform report through the exit code (the number a program returns): 0 no changes, 2 changes, 1 error. Type <code>echo $?</code> right after the command to see it; the <code>[exit …]</code> line in the output was added by the lesson's script.</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[exit 0]</div>
<p>Now create <code>change.tfvars</code> (a file of variable values). Compared with the defaults: <code>app</code> gets a new address, <code>www</code> changes type from CNAME to A, <code>old</code> is gone, <code>api</code> is new.</p>
<pre><code class="language-text">records = {
  app = { type = "A", content = "203.0.113.20" }
  www = { type = "A", content = "203.0.113.20" }
  api = { type = "A", content = "203.0.113.20" }
}</code></pre>
<p>Before running it, guess: which symbol will each key get?</p>
<pre><code class="language-bash">terraform plan -var-file=change.tfvars -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -var-file=change.tfvars -detailed-exitcode
…
plan. Resource actions are indicated with the following symbols:
  + create
  ~ update in-place
  - destroy
-/+ destroy and then create replacement
…
  # module.site.terraform_data.record["api"] will be created
  + resource "terraform_data" "record" {
…
          + name    = "api.labflow.example"
…
  # module.site.terraform_data.record["app"] will be updated in-place
  ~ resource "terraform_data" "record" {
…
          ~ content = "203.0.113.10" -&gt; "203.0.113.20"
…
  # module.site.terraform_data.record["old"] will be destroyed
  # (because key ["old"] is not in for_each map)
  - resource "terraform_data" "record" {
…
          - name    = "old.labflow.example"
…
  # module.site.terraform_data.record["www"] must be replaced
-/+ resource "terraform_data" "record" {
…
          ~ content = "app.labflow.example" -&gt; "203.0.113.20"
…
      ~ triggers_replace = "CNAME" -&gt; "A"
…
Plan: 2 to add, 1 to change, 2 to destroy.
…
[exit 2]</div>
<p>Four keys, four symbols. The total <code>2 to add, 1 to change, 2 to destroy</code> is easy to misread. A <code>-/+</code> is counted under both "add" and "destroy". So here: add = <code>api</code> + the new <code>www</code>; destroy = <code>old</code> + the old <code>www</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "1 to change" and relaxing.</strong> The dangerous number is "to destroy". With a real resource, <code>-/+</code> can mean a period in which a record does not exist, or data lost with a store. Always find every <code>must be replaced</code> and <code>will be destroyed</code> line, read its name, and only then type <code>yes</code>. This plan was not applied, so state is unchanged.</p></div>

<h3>State is still the record book, with or without AWS</h3>
<p>With no backend declared, state is the file <code>terraform.tfstate</code> in the folder. It is JSON, so <code>jq</code> can show its skeleton:</p>
<pre><code class="language-bash">jq '{version, terraform_version, serial, lineage,
     resources: [.resources[] | {module, type, name, instances: (.instances | length)}]}' terraform.tfstate</code></pre>
<div class="out">$ jq '{version, terraform_version, serial, lineage, resources: [.resources[] | {module, type, name, instances: (.instances | length)}]}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 5,
  "lineage": "afd1fb6c-165f-84fe-a899-4759c14e6dbb",
  "resources": [
    {
      "module": "module.site",
      "type": "terraform_data",
      "name": "bucket",
      "instances": 1
    },
    {
      "module": "module.site",
      "type": "terraform_data",
      "name": "record",
      "instances": 3
    }
  ]
}</div>
<div class="kv-grid">
<div class="kv"><span class="k">serial</span><span class="v">Goes up when a new version of state is written.</span></div>
<div class="kv"><span class="k">lineage</span><span class="v">The identity of this "book", so another project's book does not overwrite it by mistake.</span></div>
<div class="kv"><span class="k">terraform_version</span><span class="v">The Terraform release that wrote the state.</span></div>
<div class="kv"><span class="k">resources</span><span class="v">What Terraform considers its own.</span></div>
</div>
<p>Now hide the book (rename it, <strong>do not delete it</strong>), plan, then put it back. Only do this in this practice folder.</p>
<p>The second command has <code>-no-color</code> because Terraform still colours its output when it goes through a pipe (<code>|</code>). The invisible colour codes stop <code>grep</code> from finding the line that starts with <code>Plan:</code>.</p>
<pre><code class="language-bash">mv terraform.tfstate saved.tfstate
terraform plan -no-color | grep -E '^Plan:|will be created'
mv saved.tfstate terraform.tfstate
terraform plan -detailed-exitcode</code></pre>
<div class="out">$ mv terraform.tfstate saved.tfstate
…
$ terraform plan -no-color | grep -E '^Plan:|will be created'
  # module.site.terraform_data.bucket will be created
  # module.site.terraform_data.record["app"] will be created
  # module.site.terraform_data.record["old"] will be created
  # module.site.terraform_data.record["www"] will be created
Plan: 4 to add, 0 to change, 0 to destroy.
…
$ mv saved.tfstate terraform.tfstate
…
$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.
…
[exit 0]</div>
<p>Without the book, Terraform believes nothing was built and wants to create all four. With it back, everything matches. On real infrastructure, applying with lost state may be rejected by the API as "already exists" or may create duplicates, depending on the resource type. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">Lesson 4.1</a> dissects state; for now remember that changing cloud does not make state less important.</p>
<pre><code class="language-bash">terraform destroy        # read the plan, type yes</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 4 to destroy.
…
module.site.terraform_data.record["old"]: Destroying... [id=6925f450-9e59-3a35-2f44-2f7f1dc0952d]
module.site.terraform_data.record["app"]: Destroying... [id=952dbf03-c847-abfb-70cc-ed1ff8340065]
module.site.terraform_data.record["app"]: Destruction complete after 0s
module.site.terraform_data.record["old"]: Destruction complete after 0s
module.site.terraform_data.record["www"]: Destroying... [id=9a74da10-9e6f-1ff3-bc4d-72c7b7095c5f]
module.site.terraform_data.record["www"]: Destruction complete after 0s
module.site.terraform_data.bucket: Destroying... [id=0065747e-6306-f4b1-a972-06ada3b6b93f]
module.site.terraform_data.bucket: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.</div>

<h3>The first stumble after leaving AWS: the provider's full name</h3>
<p>Create a folder <code>no-source</code> (next to <code>bridge</code>) with a <code>main.tf</code> that declares no <code>required_providers</code>:</p>
<pre><code class="language-text">resource "cloudflare_r2_bucket" "uploads" {
  account_id = "replace-me"
  name       = "labflow-lab-uploads"
}</code></pre>
<pre><code class="language-bash">terraform providers      # lists the providers the configuration asks for; no init, no download</code></pre>
<div class="out">$ terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/hashicorp/cloudflare]</div>
<p>Terraform guesses <code>hashicorp/cloudflare</code>. With no source declared, it takes the prefix of the resource name (<code>cloudflare_…</code>) and puts it in the <code>hashicorp</code> namespace. For AWS that guess happens to be right (<code>hashicorp/aws</code>). The Cloudflare provider, however, is published by Cloudflare itself as <code>cloudflare/cloudflare</code>. Add the declaration (folder <code>with-source</code>):</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = "replace-me"
  name       = "labflow-lab-uploads"
}</code></pre>
<div class="out">$ terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>
<p>Right source, pinned version. The Terraform documentation also requires <strong>each module</strong> to declare the providers it uses, child modules included. That is why the child module below has its own <code>required_providers</code> block.</p>
<div class="callout danger"><p><strong>The attacker's view.</strong> A provider is a program that runs on your machine and receives your token. A mistyped or copy-pasted source could be a stranger's code. Defend: read <code>source</code> carefully in every PR, use providers only from publishers you recognise, commit the lock file, grant the token only what is needed.</p></div>

<h3>The same "site" on Cloudflare and a VPS</h3>
<p>This configuration lives in its own folder, <code>iac-lab/cloudflare</code> (not the <code>cloudflare-lab</code> of lesson 0.1). You are standing in <code>bridge</code>, <code>no-source</code> or <code>with-source</code>, so leave it first. Otherwise <code>init</code> and <code>plan</code> run against the wrong configuration.</p>
<pre><code class="language-bash">cd ..                    # from bridge, no-source or with-source back to iac-lab
pwd                      # must end in /iac-lab
mkdir -p cloudflare/modules/site &amp;&amp; cd cloudflare</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">iac-lab/</span><span class="lz-v">Already holds <code>preflight.sh</code> from lesson 0.1.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/cloudflare/</span><span class="lz-v">You stand here. Holds the root <code>main.tf</code>; every Terraform command in this section runs here.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/cloudflare/modules/site/</span><span class="lz-v">Holds the child module's <code>main.tf</code>.</span></div>
</div>
<p>Here is the "real" version of the module: two A records pointing at a VPS and an R2 bucket (Cloudflare's object storage). The VPS is <strong>not</strong> created by this configuration: it already exists and you only pass its IP address in a variable. Root file <code>cloudflare/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {}

variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "vps_ip" {
  type = string
}

module "site" {
  source     = "./modules/site"
  account_id = var.account_id
  zone_id    = var.zone_id
  zone_name  = var.zone_name
  vps_ip     = var.vps_ip
  hosts      = toset(["app", "api"])
}</code></pre>
<p>Child module <code>cloudflare/modules/site/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source = "cloudflare/cloudflare"
    }
  }
}

variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string
}

variable "vps_ip" {
  type = string
}

variable "hosts" {
  type = set(string)
}

resource "cloudflare_dns_record" "host" {
  for_each = var.hosts

  zone_id = var.zone_id
  name    = "&#36;{each.key}.&#36;{var.zone_name}"
  type    = "A"
  content = var.vps_ip
  ttl     = 1
  proxied = true
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-lab-uploads"
}</code></pre>
<p>Put the token into an environment variable without leaving it in your shell history, as in lesson 0.1. Run the first line on its own, paste the token and press Enter (nothing shows on screen). Use a narrow token for the TEST account and zone only.</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN</code></pre>
<p>Before <code>plan</code>, repeat the safety check from lesson 0.1: use only the test zone, and run <code>preflight.sh</code>. Set <code>TF_VAR_zone_name</code> to <code>"&#36;LAB_ZONE"</code> so the domain that is checked and the domain that is used are the same.</p>
<pre><code class="language-bash">export LAB_ZONE="your-test-domain"          # the TEST zone, never a real one
export LAB_HOST="YOUR_VM_IP"                # private IP of the lab VM; preflight requires it
export TF_VAR_account_id="..." TF_VAR_zone_id="..."      # from the TEST zone
export TF_VAR_zone_name="&#36;LAB_ZONE" TF_VAR_vps_ip="203.0.113.10"   # example IP
terraform init
../preflight.sh &amp;&amp; terraform plan          # a STOP line means plan does not run</code></pre>
<p>Preflight does not read <code>TF_VAR_zone_id</code> or <code>TF_VAR_vps_ip</code>. Compare <code>zone_id</code> with the test zone's overview page yourself before running.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no way to download the Cloudflare provider and no account) — on your machine you should see:</strong> <code>init</code> installing <code>cloudflare/cloudflare</code> at 5.30.0; <code>plan</code> proposing two DNS records and one bucket, with nothing updated or destroyed. Done when the total line contains only "add". The files above were checked with <code>terraform fmt -check</code> only, not against the provider schema. The token needs permission to edit DNS in the test zone and R2 permission on the account; with less, apply reports a permission error.</p></div>
<p>Each argument is taught in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>. What to see now: the skeleton is identical to the <code>terraform_data</code> version — module, <code>for_each</code>, variables, validation.</p>

<h3>Code copied from the AWS course may not run: versions</h3>
<p>The AWS course's Terraform chapter writes <code>required_version = "&gt;= 1.10"</code> and uses some newer features. This lesson's machine still runs the old 1.5.7. This is what happens when an old binary meets a new requirement:</p>
<div class="callout warn"><p><strong>The two errors printed below appear only with old releases such as 1.5.7.</strong> On 1.10 or newer (for example the 1.17.3 installed in lesson 0.1) you will not see them; just read them.</p></div>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.10"
}</code></pre>
<div class="out">$ terraform init
…
Error: Unsupported Terraform Core version

  on main.tf line 2, in terraform:
   2:   required_version = "&gt;= 1.10"

This configuration does not support Terraform version 1.5.7. To proceed,
either choose another supported Terraform version or update this version
constraint. Version constraints are normally set for good reason, so updating
the constraint may lead to other errors or unexpected behavior.
[exit 1]</div>
<p>This is a good error: clear and early. Without a <code>required_version</code>, the message is more puzzling. For example the <code>removed</code> block (stop managing without deleting, available from 1.7):</p>
<pre><code class="language-text">removed {
  from = terraform_data.legacy

  lifecycle {
    destroy = false
  }
}</code></pre>
<div class="out">$ terraform validate

Error: Unsupported block type

  on main.tf line 1:
   1: removed {

Blocks of type "removed" are not expected here. Did you mean "moved"?
[exit 1]</div>
<table>
<thead><tr><th>Feature</th><th>Needs Terraform</th></tr></thead>
<tbody>
<tr><td><code>import</code> block, <code>check</code> block</td><td>1.5</td></tr>
<tr><td><code>terraform test</code> command</td><td>1.6</td></tr>
<tr><td><code>removed</code> block</td><td>1.7</td></tr>
<tr><td><code>use_lockfile</code> on the s3 backend, <code>ephemeral</code> values</td><td>1.10 (as stated in Cloud AWS 11.4)</td></tr>
<tr><td>Write-only arguments</td><td>1.11 (as stated in Cloud AWS 11.4)</td></tr>
</tbody>
</table>
<p>On 8 December 2026 the current release was 1.17.3. First job when opening an unfamiliar repository: <code>terraform version</code>, then read <code>required_version</code> and the lock file. Safe upgrading is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">lesson 6.3</a>. One more thing: the current s3 backend documentation marks DynamoDB-based locking as deprecated, so do not copy it into a new project.</p>

<h3>Where this course goes next</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chapters 2–3</span><span class="lz-t">Write well</span><span class="lz-d">HCL, providers, real Cloudflare, variables, loops, lifecycle.</span></div>
<div class="lz-step"><span class="lz-k">Chapters 4–6</span><span class="lz-t">Live with state</span><span class="lz-d">Backends, security, state surgery, modules, environments, import, drift.</span></div>
<div class="lz-step"><span class="lz-k">Chapters 7–9</span><span class="lz-t">Inside the machine</span><span class="lz-d">Ansible, roles, secrets, then cloud-init and Packer.</span></div>
<div class="lz-step"><span class="lz-k">Chapters 10–12</span><span class="lz-t">Operate like a real team</span><span class="lz-d">Tests, policy, CI with approval, GitOps, rebuild from zero.</span></div>
</div>
<p>For the <strong>LabFlow infrastructure as code</strong> project, today's <code>bridge</code> folder is a draft of milestone 2 and of the "site" module in milestone 5.</p>

<h3>cuongthai.com: what it does today, and when this pays off</h3>
<div class="note-ct"><p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS and deploys with a script. Terraform fits what sits <em>outside</em> the machine: DNS records, Cloudflare settings, R2 buckets. It does not replace the deploy script. The story of "<code>deploy-nha.sh</code> never deployed nginx changes" (a bind-mounted file, attached straight from the host and therefore outside the Docker image) is machine configuration, which belongs to Ansible more than to Terraform.</p></div>
<p>A real incident that matters when you change practice ground: on 10 October 2026, running tests on a personal machine with the real R2 key left test junk in the production bucket, and 98 files had to be removed by hand. In the AWS course, LocalStack kept you away from real things. With Cloudflare you must do that yourself: a test zone, a test bucket, a token that can only see test objects.</p>
<p><strong>When you do not need it yet:</strong> a few DNS records, one editor, a change every few months — the Cloudflare dashboard plus a notes file is enough. It pays off with several environments, several editors, or when you must rebuild quickly and know who changed what.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if the domain already has records?</strong> Writing a resource and applying does not "adopt" the old record. You must import it (bring an existing object into state), covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>. Until then, practise only on a test zone.</li>
<li><strong>What if someone edits a record in the dashboard?</strong> That is drift (code and reality disagree). You read it as in 11.4; handling it systematically is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</li>
<li><strong>What if the company uses OpenTofu?</strong> The command is <code>tofu</code> instead of <code>terraform</code>. Do not assume every feature matches; check the documentation of the right tool and version. See <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">lesson 1.3</a>.</li>
</ul>

<h3>How it is done at work</h3>
<p>At an outsourcing company you usually inherit someone else's repository in week one, and the provider depends on the client: AWS, Azure, Cloudflare. Do these in order:</p>
<ol>
<li>Read <code>required_version</code>, <code>required_providers</code> and the lock file. Install the matching release; do not upgrade on the side.</li>
<li>Find the backend: where each environment's state lives and who can read it.</li>
<li>Ask about the process: changes go through a PR with the plan attached, someone else reviews, CI applies after approval, nobody applies from a laptop or edits in the console.</li>
<li>Run only <code>plan</code>, with the access you were given. If your first plan is not empty, tell the owner; do not apply.</li>
</ol>
<p>A sentence you can say in week one: "I know the plan/apply loop from AWS. This project uses another provider, so I will read the provider docs for each resource before changing it, especially which arguments force replacement."</p>

<h3>Interview questions</h3>
<p><strong>1. (Intern/fresher) "Is Terraform an AWS tool?"</strong><br>
Sample answer: "No. Terraform comes from HashiCorp. The core reads configuration and manages state; providers talk to each platform. AWS has its own tool, CloudFormation."<br>
Follow-up: "So does the same code run on both AWS and Azure?" — No. Syntax and workflow match, but resources and arguments belong to each provider.<br>
Common mistake: saying "multi-cloud means write once, run anywhere".</p>
<p><strong>2. (Intern → 1 year) "What happens without required_providers?"</strong><br>
Sample answer: "Terraform implies the source <code>hashicorp/&lt;name&gt;</code>. A third-party provider is then looked up in the wrong place. I always declare <code>source</code> and pin the version, in child modules too."<br>
Follow-up: "Why does AWS often work without the block?" — because the AWS provider really is under <code>hashicorp</code>.<br>
Common mistake: believing the <code>cloudflare_…</code> prefix leads to the right publisher on its own.</p>
<p><strong>3. (1–2 years) "The plan says 2 to add, 1 to change, 2 to destroy. How do you review it?"</strong><br>
Sample answer: "Not by the counts. I find each <code>-/+</code> and <code>-</code> line, check which argument forces replacement, and compare with the PR description."<br>
Follow-up: "Why is one replacement counted twice?" — it is one destroy plus one create.<br>
Common mistake: reading "2 to destroy" as two resources disappearing for good.</p>
<p><strong>4. (3+ years) "The team wants to move hand-edited DNS into Terraform. Your plan?"</strong><br>
Sample answer: "Inventory the records, set up a locked backend first, import in small groups, require an empty plan before calling a group done, narrow manual access, check drift on a schedule."<br>
Follow-up: "Why not write the code and apply?" — Terraform does not know the existing objects; apply would try to create them, failing or duplicating.<br>
Common mistake: no fallback, and doing the whole production zone at once.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Rebuild the <code>bridge</code> folder as above, then <code>terraform init</code> and <code>apply</code>.</li>
<li>On paper, guess the symbol for each key of <code>change.tfvars</code>, then run <code>plan -var-file=change.tfvars</code> to compare.</li>
<li>In <code>change.tfvars</code>, set <code>www</code> back to <code>type = "CNAME"</code> (keep the new <code>content</code>) and plan again. Explain why <code>-/+</code> became <code>~</code>.</li>
<li>Create <code>no-source</code> and run <code>terraform providers</code>; add the <code>required_providers</code> block and run it again.</li>
<li><code>terraform destroy</code> inside <code>bridge</code>.</li>
</ol><p><strong>Done when:</strong> step 2 shows <code>Plan: 2 to add, 1 to change, 2 to destroy.</code>; step 3 shows <code>Plan: 1 to add, 2 to change, 1 to destroy.</code>; step 4 prints <code>hashicorp/cloudflare</code> first and then <code>cloudflare/cloudflare</code> with 5.30.0; step 5 reports 4 destroyed.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Core</span><span class="v">The Terraform program: reads configuration, keeps state, computes plans.</span></div>
<div class="kv"><span class="k">Provider</span><span class="v">The part that talks to one specific API.</span></div>
<div class="kv"><span class="k">Source address</span><span class="v">A provider's full name, such as cloudflare/cloudflare.</span></div>
<div class="kv"><span class="k">terraform_data</span><span class="v">A built-in stand-in resource that only writes to state.</span></div>
<div class="kv"><span class="k">State</span><span class="v">The mapping between addresses in code and real objects.</span></div>
<div class="kv"><span class="k">Replacement</span><span class="v">Destroy and create again, shown as -/+.</span></div>
<div class="kv"><span class="k">Zone</span><span class="v">A domain and its DNS records on Cloudflare.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The Terraform core (HCL, plan, state, modules) does not depend on AWS; providers, authentication and resources change.</li>
<li>A <code>-/+</code> replacement is counted under both "add" and "destroy", so read line by line.</li>
<li>Lose state and Terraform plans to create everything again, on any cloud.</li>
<li>A provider not published by HashiCorp needs an explicit <code>source</code>, in child modules too.</li>
<li>Check the Terraform version before copying configuration from another lesson or repository.</li>
<li>With an existing VPS, Terraform handles what surrounds the machine; Ansible handles the inside.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Primary reference for the configuration language: resources, modules, variables, providers.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/providers/requirements" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Provider Requirements</span><span class="lc-sub">Source addresses, version pins, and why every module declares them.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource used here, with triggers_replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">s3 backend</span><span class="lc-sub">Read the locking section: use_lockfile and the deprecation of DynamoDB locking.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Look up each resource's arguments; pick the version you pinned.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Cầu nối từ khoá Cloud AWS</span>
<h2>Terraform bạn học trên AWS vẫn dùng được: lõi giữ nguyên, thợ (provider) và địa chỉ giao hàng thay đổi</h2>
<p class="lead">Bạn đã chạy <code>init</code>, <code>plan</code>, <code>apply</code> với AWS. Vậy rời AWS sang Cloudflare và một VPS thì còn lại gì, phải đổi gì, và dễ vấp ở đâu? Bài này nhắc lại trong mười phút rồi chỉ đúng những chỗ khác, bằng lệnh chạy thật không cần tài khoản cloud.</p>
<div class="callout ok"><p>↪ Đã học ở Chương 11 của <a href="/courses/cloud-aws">khoá Cloud AWS</a>: <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">bài 11.2 — Terraform cơ bản</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">11.3 — biến, output, module</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — state</a>: vòng init → plan → apply → destroy, ký hiệu trong plan, tham chiếu tạo thành phụ thuộc, module giống một hàm, state là cuốn sổ ghi những gì Terraform đang quản. Bài này không giảng lại, chỉ dùng chúng làm bàn đạp.</p></div>
<p><strong>Chưa học khoá Cloud AWS?</strong> Bạn vẫn học tiếp được: các bài 2.2 → 2.5 dạy từ đầu. Hãy đọc mục "Mười phút nhắc lại" như một bản đồ xem trước.</p>
<p><strong>Cần có:</strong> Terraform từ 1.5 trở lên và <code>jq</code> (công cụ đọc JSON ở dòng lệnh), thư mục <code>iac-lab</code> dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Không cần tài khoản cloud nào.</p>
<p>Bài 0.1 chưa cài <code>jq</code>, nên cài ngay bây giờ. Chọn đúng một dòng theo máy bạn, rồi kiểm:</p>
<pre><code class="language-bash">brew install jq          # macOS
sudo apt install jq      # Ubuntu hoặc WSL
jq --version             # in ra số bản, dạng jq-1.x, là được</code></pre>

<h3>Đổi xe, không phải thi lại bằng lái</h3>
<p>Bạn học lái trên một chiếc xe số tự động của hãng A. Sang xe hãng B, luật đường và cách đánh lái vẫn vậy. Chỉ vị trí nút bấm và loại xăng khác. Terraform cũng thế:</p>
<ul>
<li><strong>Core (phần lõi)</strong>: chương trình <code>terraform</code>. Nó đọc tệp <code>.tf</code>, giữ state, vẽ đồ thị phụ thuộc, tính plan. Lõi không biết AWS hay Cloudflare là gì.</li>
<li><strong>Provider (plugin cho một nền tảng)</strong>: "thợ chuyên một hãng". Provider AWS biết gọi API của AWS, provider Cloudflare biết gọi API của Cloudflare.</li>
<li><strong>Resource (tài nguyên)</strong>: thứ cụ thể thợ dựng ra, ví dụ một bản ghi DNS.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tệp .tf của bạn</span><span class="lz-v">Mô tả thứ muốn có. Phần này viết lại khi đổi nền tảng.</span></div>
<div class="lz-layer"><span class="lz-k">Core Terraform + state</span><span class="lz-v">Giữ nguyên: HCL, plan, apply, đồ thị, module, state.</span></div>
<div class="lz-layer"><span class="lz-k">Provider</span><span class="lz-v">Thay: <code>hashicorp/aws</code> → <code>cloudflare/cloudflare</code>, mỗi cái một bộ tài nguyên và cách xác thực.</span></div>
<div class="lz-layer"><span class="lz-k">API của nền tảng</span><span class="lz-v">Thay: AWS theo Region; Cloudflare theo tài khoản và zone (tên miền).</span></div>
<div class="lz-layer"><span class="lz-k">Thứ thật</span><span class="lz-v">Bucket, bản ghi DNS, máy VPS. Có thứ Terraform tạo, có thứ đã tồn tại từ trước.</span></div>
</div>

<h3>Mười phút nhắc lại: init, plan, apply, destroy</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">init</span><span class="lz-t">Chuẩn bị đồ nghề</span><span class="lz-d">Tải provider và module, nối tới backend (nơi cất state), ghi tệp khoá phiên bản <code>.terraform.lock.hcl</code>.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">Bảng dự toán</span><span class="lz-d">So mã với state và với thực tế, in việc sẽ làm. Chưa đổi gì ngoài đời.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Thợ bắt đầu làm</span><span class="lz-d">Làm đúng plan, theo thứ tự phụ thuộc, rồi ghi kết quả vào state.</span></div>
<div class="lz-step"><span class="lz-k">destroy</span><span class="lz-t">Tháo dỡ</span><span class="lz-d">Xoá những gì có trong state, theo thứ tự ngược lại.</span></div>
</div>
<table>
<thead><tr><th>Ký hiệu trong plan</th><th>Nghĩa</th><th>Người duyệt tự hỏi</th></tr></thead>
<tbody>
<tr><td><code>+</code></td><td>Tạo mới</td><td>Có đúng là thứ mình xin không?</td></tr>
<tr><td><code>~</code></td><td>Sửa tại chỗ, giữ nguyên vật cũ</td><td>Giá trị mới có đúng không?</td></tr>
<tr><td><code>-/+</code></td><td>Xoá rồi tạo lại</td><td>Mất dữ liệu, đổi ID, gián đoạn không?</td></tr>
<tr><td><code>-</code></td><td>Xoá</td><td>Vì sao phải xoá? Ai đang dùng?</td></tr>
</tbody>
</table>
<p>Tự kiểm nhanh. Câu nào chưa trả lời được thì mở lại đúng bài đó:</p>
<ul>
<li>Vì sao phải commit <code>.terraform.lock.hcl</code> mà không commit <code>.terraform/</code>? (11.2)</li>
<li>Vì sao <code>for_each</code> an toàn hơn <code>count</code> khi bỏ một phần tử ở giữa? (11.3)</li>
<li>Vì sao <code>sensitive = true</code> không giấu được mật khẩu trong state? (11.4)</li>
<li>Vì sao hai người không nên apply cùng lúc, và cái gì ngăn họ? (11.4)</li>
</ul>

<h3>Mang theo được gì, phải học lại gì</h3>
<table>
<thead><tr><th>Chuyện</th><th>Ở chương Terraform của Cloud AWS</th><th>Ở khoá này</th></tr></thead>
<tbody>
<tr><td>Nơi tập</td><td>LocalStack (AWS giả chạy ở máy bạn)</td><td><code>terraform_data</code> không cần mạng, rồi zone thử Cloudflare và máy ảo</td></tr>
<tr><td>Provider</td><td><code>hashicorp/aws</code></td><td><code>cloudflare/cloudflare</code> và các provider khác</td></tr>
<tr><td>Xác thực</td><td>Profile, role, OIDC</td><td>API token trong biến môi trường <code>CLOUDFLARE_API_TOKEN</code>, phạm vi hẹp</td></tr>
<tr><td>"Ở đâu"</td><td>Region</td><td><code>account_id</code> (tài khoản) và <code>zone_id</code> (tên miền)</td></tr>
<tr><td>Gắn nhãn chung</td><td><code>default_tags</code> trên provider AWS</td><td>Provider Cloudflare 5.30.0 không có <code>default_tags</code>; đặt quy ước tên</td></tr>
<tr><td>State</td><td>Backend S3 trên AWS (giả lập)</td><td>Backend s3 trỏ vào R2, backend khác, mã hoá, "phẫu thuật" state (Chương 4)</td></tr>
<tr><td>Module</td><td>Một module mạng, module cộng đồng</td><td>Module "site", phiên bản hoá, tách môi trường (Chương 5)</td></tr>
<tr><td>Máy chủ</td><td>AWS tạo giúp bằng API</td><td>VPS có sẵn: Terraform trỏ DNS tới nó, Ansible cấu hình bên trong (Chương 7)</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước: một "site" không thuộc cloud nào</h3>
<p>Để thấy lõi Terraform chạy mà không cần AWS, ta dùng <code>terraform_data</code>. Đây là tài nguyên dựng sẵn: nó đi đủ vòng đời tạo, sửa, xoá nhưng chỉ ghi giá trị vào state, không đụng gì bên ngoài. Hãy coi mỗi <code>terraform_data</code> là một tấm bìa đóng thế cho bucket hay bản ghi DNS.</p>
<pre><code class="language-bash">cd iac-lab                       # thư mục lab của bài 0.1
mkdir -p bridge/modules/site
cd bridge</code></pre>
<p>Tệp <code>main.tf</code> (module gốc):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  type = map(object({
    type    = string
    content = string
  }))
  default = {
    app = { type = "A", content = "203.0.113.10" }
    www = { type = "CNAME", content = "app.labflow.example" }
    old = { type = "TXT", content = "temporary-check" }
  }
}

module "site" {
  source  = "./modules/site"
  zone    = "labflow.example"
  records = var.records
}

output "names" {
  value = module.site.names
}</code></pre>
<p>Tệp <code>modules/site/main.tf</code> (module con). Tài nguyên <code>record</code> lấy <code>output</code> của <code>bucket</code>: đó là một tham chiếu, và tham chiếu chính là phụ thuộc. <code>triggers_replace</code> là "đổi giá trị này thì phải thay mới", đóng vai tham số <code>forces replacement</code> bạn đã gặp.</p>
<pre><code class="language-text">variable "zone" {
  type = string
}

variable "records" {
  type = map(object({
    type    = string
    content = string
  }))
}

resource "terraform_data" "bucket" {
  input = "uploads.&#36;{var.zone}"
}

resource "terraform_data" "record" {
  for_each = var.records

  triggers_replace = each.value.type

  input = {
    name    = "&#36;{each.key}.&#36;{var.zone}"
    content = each.value.content
    bucket  = terraform_data.bucket.output
  }
}

output "names" {
  value = [for r in terraform_data.record : r.input.name]
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply          # đọc plan, rồi gõ yes</code></pre>
<div class="out">$ terraform init

Initializing the backend...
Initializing modules...
- site in modules/site

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!</div>
<p>Dòng đáng chú ý: <code>terraform.io/builtin/terraform is built in</code>. Không có gì phải tải. Máy soạn chạy <code>apply -auto-approve</code> (không hỏi lại) để ghi output; đoạn cuối trông thế này:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.
…
module.site.terraform_data.bucket: Creating...
module.site.terraform_data.bucket: Creation complete after 0s [id=0065747e-6306-f4b1-a972-06ada3b6b93f]
module.site.terraform_data.record["old"]: Creating...
module.site.terraform_data.record["app"]: Creating...
module.site.terraform_data.record["www"]: Creating...
module.site.terraform_data.record["old"]: Creation complete after 0s [id=6925f450-9e59-3a35-2f44-2f7f1dc0952d]
module.site.terraform_data.record["app"]: Creation complete after 0s [id=952dbf03-c847-abfb-70cc-ed1ff8340065]
module.site.terraform_data.record["www"]: Creation complete after 0s [id=9a74da10-9e6f-1ff3-bc4d-72c7b7095c5f]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.</div>
<p>Bucket xong trước, ba bản ghi mới bắt đầu. Bạn không viết thứ tự đó ở đâu cả. ID là ngẫu nhiên nên máy bạn sẽ khác. Thứ tự giữa ba bản ghi cũng có thể khác, vì chúng chạy song song.</p>
<div class="out">$ terraform state list
module.site.terraform_data.bucket
module.site.terraform_data.record["app"]
module.site.terraform_data.record["old"]
module.site.terraform_data.record["www"]</div>
<p>Địa chỉ đọc từ trái sang: module <code>site</code>, kiểu <code>terraform_data</code>, tên <code>record</code>, khoá <code>"app"</code>. Với Cloudflare thật, cách đọc y hệt, chỉ kiểu tài nguyên đổi.</p>
<p>Từ Terraform 1.7, <code>terraform graph</code> không kèm cờ chỉ vẽ đồ thị rút gọn giữa các resource: không có <code>[root]</code>, <code>var.zone</code> hay output. Muốn đồ thị chi tiết như dưới đây phải thêm <code>-type=plan</code>. Output này chạy bằng 1.5.7, bản mới hơn có thể in khác vài dòng.</p>
<pre><code class="language-bash">terraform graph -type=plan | grep -- ' -&gt; ' | grep terraform_data</code></pre>
<div class="out">$ terraform graph -type=plan | grep -- ' -&gt; ' | grep terraform_data
		"[root] module.site.output.names (expand)" -&gt; "[root] module.site.terraform_data.record (expand)"
		"[root] module.site.terraform_data.bucket (expand)" -&gt; "[root] module.site.var.zone (expand)"
		"[root] module.site.terraform_data.bucket (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] module.site.terraform_data.record (expand)" -&gt; "[root] module.site.terraform_data.bucket (expand)"
		"[root] module.site.terraform_data.record (expand)" -&gt; "[root] module.site.var.records (expand)"
		"[root] provider[&#92;"terraform.io/builtin/terraform&#92;"] (close)" -&gt; "[root] module.site.terraform_data.record (expand)"</div>
<p>Mỗi dòng <code>A -&gt; B</code> nghĩa là "A cần B". Dòng thứ tư là cái ta quan tâm: <code>record</code> cần <code>bucket</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">var.zone</div><div class="lz-nsub">Tên miền đưa vào module.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.bucket</div><div class="lz-nsub">Cần var.zone, nên tạo trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.record (app, old, www)</div><div class="lz-nsub">Cần bucket và var.records; ba cái này không cần nhau.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">output names</div><div class="lz-nsub">Cần record. Khi destroy, thứ tự đi ngược: record trước, bucket sau.</div></div></div>
</div>

<h3>Một plan có đủ bốn dấu</h3>
<p>Trước hết, chạy lại plan khi chưa đổi gì. Cờ <code>-detailed-exitcode</code> bắt Terraform trả mã thoát (con số chương trình trả về): 0 là không đổi, 2 là có thay đổi, 1 là lỗi. Gõ <code>echo $?</code> ngay sau lệnh để xem; dòng <code>[exit …]</code> trong output là do script của bài in thêm.</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[exit 0]</div>
<p>Giờ tạo tệp <code>change.tfvars</code> (tệp giá trị biến). So với giá trị mặc định: <code>app</code> đổi địa chỉ, <code>www</code> đổi kiểu từ CNAME sang A, <code>old</code> bị bỏ, <code>api</code> mới thêm.</p>
<pre><code class="language-text">records = {
  app = { type = "A", content = "203.0.113.20" }
  www = { type = "A", content = "203.0.113.20" }
  api = { type = "A", content = "203.0.113.20" }
}</code></pre>
<p>Trước khi chạy, hãy đoán: mỗi khoá sẽ mang dấu nào?</p>
<pre><code class="language-bash">terraform plan -var-file=change.tfvars -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -var-file=change.tfvars -detailed-exitcode
…
plan. Resource actions are indicated with the following symbols:
  + create
  ~ update in-place
  - destroy
-/+ destroy and then create replacement
…
  # module.site.terraform_data.record["api"] will be created
  + resource "terraform_data" "record" {
…
          + name    = "api.labflow.example"
…
  # module.site.terraform_data.record["app"] will be updated in-place
  ~ resource "terraform_data" "record" {
…
          ~ content = "203.0.113.10" -&gt; "203.0.113.20"
…
  # module.site.terraform_data.record["old"] will be destroyed
  # (because key ["old"] is not in for_each map)
  - resource "terraform_data" "record" {
…
          - name    = "old.labflow.example"
…
  # module.site.terraform_data.record["www"] must be replaced
-/+ resource "terraform_data" "record" {
…
          ~ content = "app.labflow.example" -&gt; "203.0.113.20"
…
      ~ triggers_replace = "CNAME" -&gt; "A"
…
Plan: 2 to add, 1 to change, 2 to destroy.
…
[exit 2]</div>
<p>Bốn khoá, bốn dấu. Dòng tổng <code>2 to add, 1 to change, 2 to destroy</code> dễ đọc nhầm. Một lần <code>-/+</code> được đếm ở cả "add" lẫn "destroy". Nên ở đây: thêm = <code>api</code> + <code>www</code> mới; xoá = <code>old</code> + <code>www</code> cũ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhìn "1 to change" rồi yên tâm.</strong> Con số nguy hiểm nằm ở "to destroy". Với tài nguyên thật, <code>-/+</code> có thể nghĩa là một khoảng thời gian bản ghi không tồn tại, hoặc mất dữ liệu trong một kho. Luôn tìm từng dòng <code>must be replaced</code> và <code>will be destroyed</code>, đọc tên của nó, rồi mới gõ <code>yes</code>. Plan ở đây chưa được apply, nên state vẫn như cũ.</p></div>

<h3>State vẫn là cuốn sổ, dù không có AWS</h3>
<p>Chưa khai backend thì state là tệp <code>terraform.tfstate</code> ngay trong thư mục. Nó là JSON, nên <code>jq</code> đọc được phần khung:</p>
<pre><code class="language-bash">jq '{version, terraform_version, serial, lineage,
     resources: [.resources[] | {module, type, name, instances: (.instances | length)}]}' terraform.tfstate</code></pre>
<div class="out">$ jq '{version, terraform_version, serial, lineage, resources: [.resources[] | {module, type, name, instances: (.instances | length)}]}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 5,
  "lineage": "afd1fb6c-165f-84fe-a899-4759c14e6dbb",
  "resources": [
    {
      "module": "module.site",
      "type": "terraform_data",
      "name": "bucket",
      "instances": 1
    },
    {
      "module": "module.site",
      "type": "terraform_data",
      "name": "record",
      "instances": 3
    }
  ]
}</div>
<div class="kv-grid">
<div class="kv"><span class="k">serial (số lần ghi)</span><span class="v">Tăng khi state được ghi bản mới.</span></div>
<div class="kv"><span class="k">lineage (dòng dõi)</span><span class="v">Mã nhận dạng của "cuốn sổ" này, giúp không ghi đè nhầm bằng sổ của dự án khác.</span></div>
<div class="kv"><span class="k">terraform_version</span><span class="v">Bản Terraform đã ghi state.</span></div>
<div class="kv"><span class="k">resources</span><span class="v">Những gì Terraform coi là của mình.</span></div>
</div>
<p>Bây giờ giấu cuốn sổ đi (đổi tên, <strong>không xoá</strong>), plan, rồi trả lại. Chỉ làm trong thư mục tập này.</p>
<p>Lệnh thứ hai có <code>-no-color</code> vì Terraform vẫn tô màu khi đầu ra đi qua pipe (<code>|</code>). Các mã màu vô hình làm <code>grep</code> không còn thấy dòng bắt đầu bằng <code>Plan:</code>.</p>
<pre><code class="language-bash">mv terraform.tfstate saved.tfstate
terraform plan -no-color | grep -E '^Plan:|will be created'
mv saved.tfstate terraform.tfstate
terraform plan -detailed-exitcode</code></pre>
<div class="out">$ mv terraform.tfstate saved.tfstate
…
$ terraform plan -no-color | grep -E '^Plan:|will be created'
  # module.site.terraform_data.bucket will be created
  # module.site.terraform_data.record["app"] will be created
  # module.site.terraform_data.record["old"] will be created
  # module.site.terraform_data.record["www"] will be created
Plan: 4 to add, 0 to change, 0 to destroy.
…
$ mv saved.tfstate terraform.tfstate
…
$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.
…
[exit 0]</div>
<p>Mất sổ, Terraform tưởng chưa xây gì và định tạo lại cả bốn. Trả sổ, mọi thứ khớp. Trên hạ tầng thật, apply lúc mất state có thể bị API từ chối vì "đã tồn tại", hoặc tạo ra bản trùng, tuỳ loại tài nguyên. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">Bài 4.1</a> mổ xẻ state; ở đây chỉ cần nhớ: đổi cloud không làm state bớt quan trọng.</p>
<pre><code class="language-bash">terraform destroy        # đọc plan, gõ yes</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 4 to destroy.
…
module.site.terraform_data.record["old"]: Destroying... [id=6925f450-9e59-3a35-2f44-2f7f1dc0952d]
module.site.terraform_data.record["app"]: Destroying... [id=952dbf03-c847-abfb-70cc-ed1ff8340065]
module.site.terraform_data.record["app"]: Destruction complete after 0s
module.site.terraform_data.record["old"]: Destruction complete after 0s
module.site.terraform_data.record["www"]: Destroying... [id=9a74da10-9e6f-1ff3-bc4d-72c7b7095c5f]
module.site.terraform_data.record["www"]: Destruction complete after 0s
module.site.terraform_data.bucket: Destroying... [id=0065747e-6306-f4b1-a972-06ada3b6b93f]
module.site.terraform_data.bucket: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.</div>

<h3>Chỗ vấp đầu tiên khi rời AWS: tên đầy đủ của provider</h3>
<p>Tạo thư mục <code>no-source</code> (cạnh <code>bridge</code>) với một tệp <code>main.tf</code> không khai <code>required_providers</code>:</p>
<pre><code class="language-text">resource "cloudflare_r2_bucket" "uploads" {
  account_id = "replace-me"
  name       = "labflow-lab-uploads"
}</code></pre>
<pre><code class="language-bash">terraform providers      # liệt kê provider mà cấu hình đòi; không cần init, không tải gì</code></pre>
<div class="out">$ terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/hashicorp/cloudflare]</div>
<p>Terraform đoán <code>hashicorp/cloudflare</code>. Không được khai nguồn, nó lấy tiền tố của tên tài nguyên (<code>cloudflare_…</code>) rồi gắn vào không gian tên <code>hashicorp</code>. Với AWS, cái đoán đó tình cờ đúng (<code>hashicorp/aws</code>). Provider của Cloudflare lại do chính Cloudflare phát hành, ở <code>cloudflare/cloudflare</code>. Thêm khối khai báo (thư mục <code>with-source</code>):</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = "replace-me"
  name       = "labflow-lab-uploads"
}</code></pre>
<div class="out">$ terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>
<p>Đúng nguồn, đúng bản đã ghim. Tài liệu Terraform còn yêu cầu <strong>mỗi module</strong> tự khai provider nó dùng, kể cả module con. Vì vậy module con ở mục dưới cũng có khối <code>required_providers</code>.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Provider là một chương trình chạy trên máy bạn và nhận token của bạn. Một nguồn viết sai hoặc chép từ đâu đó có thể là mã của người lạ. Phòng: đọc kỹ <code>source</code> trong mọi PR, chỉ dùng provider từ nhà phát hành bạn nhận ra, commit tệp khoá phiên bản, cấp token đúng quyền cần.</p></div>

<h3>Cùng "site" đó trên Cloudflare và VPS</h3>
<p>Cấu hình này nằm ở thư mục riêng <code>iac-lab/cloudflare</code> (không phải <code>cloudflare-lab</code> của bài 0.1). Bạn đang đứng trong <code>bridge</code>, <code>no-source</code> hoặc <code>with-source</code>, nên phải ra khỏi đó trước. Nếu không, <code>init</code> và <code>plan</code> sẽ chạy nhầm cấu hình.</p>
<pre><code class="language-bash">cd ..                    # từ bridge, no-source hoặc with-source về iac-lab
pwd                      # phải kết thúc bằng /iac-lab
mkdir -p cloudflare/modules/site &amp;&amp; cd cloudflare</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">iac-lab/</span><span class="lz-v">Có sẵn <code>preflight.sh</code> từ bài 0.1.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/cloudflare/</span><span class="lz-v">Bạn đứng ở đây. Chứa <code>main.tf</code> gốc; mọi lệnh Terraform của mục này chạy tại đây.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/cloudflare/modules/site/</span><span class="lz-v">Chứa <code>main.tf</code> của module con.</span></div>
</div>
<p>Đây là bản "thật" của module: hai bản ghi A trỏ về VPS và một bucket R2 (kho lưu tệp của Cloudflare). Máy VPS <strong>không</strong> do cấu hình này tạo: nó đã tồn tại, bạn chỉ đưa địa chỉ IP vào biến. Tệp gốc <code>cloudflare/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {}

variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "vps_ip" {
  type = string
}

module "site" {
  source     = "./modules/site"
  account_id = var.account_id
  zone_id    = var.zone_id
  zone_name  = var.zone_name
  vps_ip     = var.vps_ip
  hosts      = toset(["app", "api"])
}</code></pre>
<p>Module con <code>cloudflare/modules/site/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source = "cloudflare/cloudflare"
    }
  }
}

variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string
}

variable "vps_ip" {
  type = string
}

variable "hosts" {
  type = set(string)
}

resource "cloudflare_dns_record" "host" {
  for_each = var.hosts

  zone_id = var.zone_id
  name    = "&#36;{each.key}.&#36;{var.zone_name}"
  type    = "A"
  content = var.vps_ip
  ttl     = 1
  proxied = true
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-lab-uploads"
}</code></pre>
<p>Đưa token vào biến môi trường mà không để nó nằm lại trong lịch sử shell, đúng cách của bài 0.1. Chạy riêng dòng đầu, dán token rồi Enter (màn hình không hiện gì). Dùng token hẹp, chỉ cho tài khoản và zone THỬ.</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN</code></pre>
<p>Trước <code>plan</code>, làm lại bước kiểm an toàn của bài 0.1: chỉ dùng zone thử, và chạy <code>preflight.sh</code>. Đặt <code>TF_VAR_zone_name</code> bằng <code>"&#36;LAB_ZONE"</code> để tên miền được kiểm và tên miền đem dùng là một.</p>
<pre><code class="language-bash">export LAB_ZONE="ten-mien-thu-cua-ban"      # zone THỬ, không bao giờ là zone thật
export LAB_HOST="IP_CUA_VM"                 # IP riêng của máy ảo lab; preflight bắt buộc có
export TF_VAR_account_id="..." TF_VAR_zone_id="..."      # lấy từ zone THỬ
export TF_VAR_zone_name="&#36;LAB_ZONE" TF_VAR_vps_ip="203.0.113.10"   # IP ví dụ
terraform init
../preflight.sh &amp;&amp; terraform plan          # có dòng STOP thì plan không chạy</code></pre>
<p>Preflight không đọc <code>TF_VAR_zone_id</code> hay <code>TF_VAR_vps_ip</code>. Tự so <code>zone_id</code> với trang tổng quan của zone thử trước khi chạy.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider Cloudflare và không có tài khoản) — trên máy bạn, cần thấy:</strong> <code>init</code> cài <code>cloudflare/cloudflare</code> đúng bản 5.30.0; <code>plan</code> đề nghị tạo hai bản ghi DNS và một bucket, không sửa hay xoá gì. Đạt khi dòng tổng chỉ có "add". Tệp trên mới được kiểm bằng <code>terraform fmt -check</code>, chưa kiểm với lược đồ provider. Token cần quyền sửa DNS của zone thử và quyền R2 của tài khoản; quyền hẹp hơn thì apply sẽ báo lỗi quyền.</p></div>
<p>Chi tiết từng tham số học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a>. Điều cần thấy bây giờ: khung giống hệt bản <code>terraform_data</code> — module, <code>for_each</code>, biến, validation.</p>

<h3>Mã chép từ khoá AWS có thể không chạy: phiên bản</h3>
<p>Chương Terraform của khoá AWS ghi <code>required_version = "&gt;= 1.10"</code> và dùng vài tính năng mới. Máy soạn bài này còn dùng bản cũ 1.5.7. Đây là điều xảy ra khi máy cũ gặp yêu cầu mới:</p>
<div class="callout warn"><p><strong>Hai lỗi in dưới đây chỉ xuất hiện với bản cũ như 1.5.7.</strong> Trên 1.10 trở lên (ví dụ 1.17.3 cài ở bài 0.1) bạn sẽ không thấy chúng, chỉ cần đọc.</p></div>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.10"
}</code></pre>
<div class="out">$ terraform init
…
Error: Unsupported Terraform Core version

  on main.tf line 2, in terraform:
   2:   required_version = "&gt;= 1.10"

This configuration does not support Terraform version 1.5.7. To proceed,
either choose another supported Terraform version or update this version
constraint. Version constraints are normally set for good reason, so updating
the constraint may lead to other errors or unexpected behavior.
[exit 1]</div>
<p>Lỗi này tốt: rõ ràng và dừng sớm. Còn nếu cấu hình không ghi <code>required_version</code>, bạn nhận lỗi khó hiểu hơn. Ví dụ khối <code>removed</code> (bỏ quản lý mà không xoá, có từ 1.7):</p>
<pre><code class="language-text">removed {
  from = terraform_data.legacy

  lifecycle {
    destroy = false
  }
}</code></pre>
<div class="out">$ terraform validate

Error: Unsupported block type

  on main.tf line 1:
   1: removed {

Blocks of type "removed" are not expected here. Did you mean "moved"?
[exit 1]</div>
<table>
<thead><tr><th>Tính năng</th><th>Cần Terraform</th></tr></thead>
<tbody>
<tr><td>Khối <code>import</code>, khối <code>check</code></td><td>1.5</td></tr>
<tr><td>Lệnh <code>terraform test</code></td><td>1.6</td></tr>
<tr><td>Khối <code>removed</code></td><td>1.7</td></tr>
<tr><td><code>use_lockfile</code> của backend s3, giá trị <code>ephemeral</code></td><td>1.10 (theo bài Cloud AWS 11.4)</td></tr>
<tr><td>Tham số write-only</td><td>1.11 (theo bài Cloud AWS 11.4)</td></tr>
</tbody>
</table>
<p>Ngày 08/12/2026, bản hiện hành là 1.17.3. Việc đầu tiên khi mở một repo lạ: <code>terraform version</code>, rồi đọc <code>required_version</code> và tệp khoá. Nâng cấp cho an toàn học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">bài 6.3</a>. Một điểm nữa: tài liệu backend s3 hiện hành ghi cách khoá bằng DynamoDB đã bị đánh dấu sẽ bỏ, nên đừng chép nó vào dự án mới.</p>

<h3>Khoá này đi tiếp tới đâu</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chương 2–3</span><span class="lz-t">Viết cho vững</span><span class="lz-d">HCL, provider, Cloudflare thật, biến, vòng lặp, lifecycle.</span></div>
<div class="lz-step"><span class="lz-k">Chương 4–6</span><span class="lz-t">Sống chung với state</span><span class="lz-d">Backend, bảo mật, phẫu thuật state, module, môi trường, import, drift.</span></div>
<div class="lz-step"><span class="lz-k">Chương 7–9</span><span class="lz-t">Bên trong máy</span><span class="lz-d">Ansible, role, bí mật, rồi cloud-init và Packer.</span></div>
<div class="lz-step"><span class="lz-k">Chương 10–12</span><span class="lz-t">Vận hành như đội thật</span><span class="lz-d">Kiểm thử, policy, CI có duyệt, GitOps, dựng lại từ số 0.</span></div>
</div>
<p>Với dự án <strong>Hạ tầng LabFlow bằng code</strong>, thư mục <code>bridge</code> hôm nay là bản nháp của mốc 2 và của module "site" ở mốc 5.</p>

<h3>cuongthai.com: đang làm gì, và khi nào mới đáng</h3>
<div class="note-ct"><p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS, deploy bằng script. Terraform hợp với phần nằm <em>ngoài</em> máy: bản ghi DNS, cấu hình Cloudflare, bucket R2. Nó không thay script deploy. Chuyện "<code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx" (tệp được bind-mount, tức gắn thẳng từ máy chủ, nằm ngoài ảnh Docker) là việc cấu hình máy, thuộc phần Ansible hơn là Terraform.</p></div>
<p>Một chuyện thật liên quan trực tiếp tới việc đổi nơi tập: ngày 10/10/2026, chạy test ở máy cá nhân bằng khoá R2 thật khiến rác test nằm trên bucket production, phải dọn tay 98 tệp. Trên khoá AWS, LocalStack giữ bạn tránh xa hàng thật. Sang Cloudflare, bạn phải tự giữ: zone thử, bucket thử, token chỉ thấy đồ thử.</p>
<p><strong>Khi nào chưa cần:</strong> vài bản ghi DNS, một người sửa, đổi vài tháng một lần thì bảng điều khiển Cloudflare cộng một tệp ghi chú vẫn đủ. Đáng dùng khi có nhiều môi trường, nhiều người cùng sửa, hoặc bạn cần dựng lại nhanh và biết ai đổi gì.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu tên miền đã có sẵn bản ghi?</strong> Viết resource rồi apply không "nhận" bản ghi cũ. Phải import (đưa vật có sẵn vào state), học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>. Trong lúc chờ, chỉ tập trên zone thử.</li>
<li><strong>Nếu ai đó sửa bản ghi trên bảng điều khiển?</strong> Đó là drift (lệch giữa mã và thực tế). Cách đọc giống 11.4; cách xử lý có hệ thống ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</li>
<li><strong>Nếu công ty dùng OpenTofu?</strong> Lệnh là <code>tofu</code> thay cho <code>terraform</code>. Đừng giả định mọi tính năng của hai bên giống nhau; kiểm tài liệu của đúng công cụ và đúng bản. Xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">bài 1.3</a>.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty outsourcing, tuần đầu bạn thường nhận một repo người khác viết, và provider tuỳ khách: AWS, Azure, Cloudflare. Việc nên làm theo thứ tự:</p>
<ol>
<li>Đọc <code>required_version</code>, <code>required_providers</code>, tệp khoá. Cài đúng bản, đừng nâng cấp tiện tay.</li>
<li>Tìm backend: state của từng môi trường nằm ở đâu, ai đọc được.</li>
<li>Hỏi quy trình: đổi qua PR có đính plan, người khác review, CI apply sau khi duyệt, không apply từ laptop, không sửa tay trên console.</li>
<li>Chỉ chạy <code>plan</code> với quyền được cấp. Plan đầu tiên mà không rỗng thì báo người phụ trách, đừng apply.</li>
</ol>
<p>Câu nói được trong tuần đầu: "Em đã quen vòng plan/apply trên AWS. Provider ở dự án khác, nên em đọc tài liệu provider cho từng tài nguyên trước khi sửa, nhất là tham số nào buộc thay mới."</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Terraform có phải công cụ của AWS không?"</strong><br>
Trả lời mẫu: "Không. Terraform là công cụ của HashiCorp. Lõi đọc cấu hình và quản state, còn việc nói chuyện với từng nền tảng do provider. AWS có công cụ riêng là CloudFormation."<br>
Đào sâu: "Vậy cùng một mã chạy được cả AWS và Azure không?" — Không. Cú pháp và quy trình giống, nhưng tài nguyên và tham số theo từng provider.<br>
Lỗi hay gặp: nói "đa cloud nghĩa là viết một lần chạy mọi nơi".</p>
<p><strong>2. (Intern → 1 năm) "Không khai required_providers thì sao?"</strong><br>
Trả lời mẫu: "Terraform ngầm hiểu nguồn là <code>hashicorp/&lt;tên&gt;</code>. Provider do bên khác phát hành sẽ bị tìm sai chỗ. Tôi luôn khai <code>source</code>, ghim phiên bản, ở cả module con."<br>
Đào sâu: "Vì sao AWS thiếu khối đó vẫn thường chạy?" — vì provider AWS đúng là nằm trong <code>hashicorp</code>.<br>
Lỗi hay gặp: nghĩ tên <code>cloudflare_…</code> tự dẫn tới đúng nhà phát hành.</p>
<p><strong>3. (1–2 năm) "Plan ghi 2 to add, 1 to change, 2 to destroy. Bạn duyệt thế nào?"</strong><br>
Trả lời mẫu: "Không duyệt theo con số. Tôi tìm từng dòng <code>-/+</code> và <code>-</code>, xem tham số nào buộc thay, đối chiếu với mô tả PR."<br>
Đào sâu: "Vì sao một thay thế được đếm hai lần?" — vì nó gồm một lần xoá và một lần tạo.<br>
Lỗi hay gặp: hiểu "2 to destroy" là hai tài nguyên biến mất hẳn.</p>
<p><strong>4. (3+ năm) "Đội chuyển phần DNS bấm tay sang Terraform. Kế hoạch của bạn?"</strong><br>
Trả lời mẫu: "Kiểm kê bản ghi, tạo backend có khoá trước, import từng nhóm, plan phải rỗng rồi mới coi là xong, thu hẹp quyền sửa tay, kiểm drift định kỳ."<br>
Đào sâu: "Vì sao không viết mã rồi apply luôn?" — Terraform chưa biết vật có sẵn; apply sẽ cố tạo mới, có thể lỗi hoặc tạo trùng.<br>
Lỗi hay gặp: quên nói đường lui và làm một lần cho cả zone production.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng lại thư mục <code>bridge</code> như bài, <code>terraform init</code> và <code>apply</code>.</li>
<li>Trên giấy, đoán dấu cho từng khoá của <code>change.tfvars</code>, rồi chạy <code>plan -var-file=change.tfvars</code> để đối chiếu.</li>
<li>Trong <code>change.tfvars</code>, đổi <code>www</code> về <code>type = "CNAME"</code> (giữ <code>content</code> mới), plan lại. Giải thích vì sao <code>-/+</code> thành <code>~</code>.</li>
<li>Tạo thư mục <code>no-source</code>, chạy <code>terraform providers</code>; thêm khối <code>required_providers</code>, chạy lại.</li>
<li><code>terraform destroy</code> trong <code>bridge</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 ra <code>Plan: 2 to add, 1 to change, 2 to destroy.</code>; bước 3 ra <code>Plan: 1 to add, 2 to change, 1 to destroy.</code>; bước 4 lần đầu in <code>hashicorp/cloudflare</code>, lần sau in <code>cloudflare/cloudflare</code> kèm 5.30.0; bước 5 báo 4 destroyed.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Core (phần lõi)</span><span class="v">Chương trình Terraform: đọc cấu hình, giữ state, tính plan.</span></div>
<div class="kv"><span class="k">Provider (plugin nền tảng)</span><span class="v">Phần nói chuyện với một API cụ thể.</span></div>
<div class="kv"><span class="k">Source address (địa chỉ nguồn)</span><span class="v">Tên đầy đủ của provider, ví dụ cloudflare/cloudflare.</span></div>
<div class="kv"><span class="k">terraform_data (tài nguyên đóng thế)</span><span class="v">Tài nguyên dựng sẵn, chỉ ghi vào state.</span></div>
<div class="kv"><span class="k">State (sổ ghi chép)</span><span class="v">Ánh xạ giữa địa chỉ trong mã và vật thật.</span></div>
<div class="kv"><span class="k">Replacement (thay mới)</span><span class="v">Xoá rồi tạo lại, ký hiệu -/+.</span></div>
<div class="kv"><span class="k">Zone (vùng tên miền)</span><span class="v">Một tên miền cùng các bản ghi DNS của nó trên Cloudflare.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lõi Terraform (HCL, plan, state, module) không phụ thuộc AWS; thứ đổi là provider, xác thực và tài nguyên.</li>
<li>Một thay thế <code>-/+</code> được đếm ở cả "add" và "destroy", nên phải đọc từng dòng.</li>
<li>Mất state thì Terraform định tạo lại mọi thứ, trên cloud nào cũng vậy.</li>
<li>Provider không phải của HashiCorp phải khai <code>source</code>, ở cả module con.</li>
<li>Kiểm phiên bản Terraform trước khi chép cấu hình từ bài khác hay repo khác.</li>
<li>VPS có sẵn thì Terraform lo phần quanh máy; bên trong máy để Ansible.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Tài liệu gốc về ngôn ngữ cấu hình: resource, module, biến, provider.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/providers/requirements" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Provider Requirements</span><span class="lc-sub">Địa chỉ nguồn, ghim phiên bản, và vì sao module nào cũng phải khai.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng trong bài, cùng triggers_replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Backend s3</span><span class="lc-sub">Đọc phần khoá state: use_lockfile và việc DynamoDB bị đánh dấu sẽ bỏ.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Provider Cloudflare</span><span class="lc-sub">Tra tham số của từng tài nguyên; chọn đúng phiên bản bạn ghim.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — HCL: blocks, arguments, expressions, types|||2.2 — HCL: block, đối số, biểu thức, kiểu dữ liệu",
      slug: "iac-2-2-hcl",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc và viết được HCL: năm loại block, kiểu list/map/object, biểu thức, chuỗi nội suy, và biết terraform fmt/validate bắt được gì, bỏ lọt gì — bằng lệnh chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · The HCL language</span>
<h2>HCL is a typed declaration form: each block declares one thing, each value has a type, and Terraform wires them together</h2>
<p class="lead">Open an unfamiliar Terraform repository and you see <code>resource</code>, <code>data</code>, <code>variable</code>, <code>locals</code>, <code>output</code>, curly braces and <code>&#36;{...}</code> everywhere. After this lesson you can read every line, follow where a value comes from, guess its type, and say which mistakes <code>fmt</code> and <code>validate</code> catch and which they let through.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">11.3 — Variables, outputs and modules</a>: a configuration has <code>terraform</code>, <code>provider</code> and <code>resource</code> blocks; <code>variable</code> is input, <code>output</code> is output, <code>locals</code> holds computed values; <code>fmt</code> fixes layout and <code>validate</code> catches a misspelled block before AWS is called. This lesson does not repeat the lifecycle or modules. It studies the <em>language</em> itself: syntax, types, expressions, strings, and the <em>limits</em> of the two check commands. You can follow without that course, because every concept is explained here.</p></div>
<p><strong>You need:</strong> Terraform 1.5 or later and the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. No cloud account and no network. The outputs here come from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine; newer releases may print a few lines differently. If you arrive from the AWS course, skim <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">lesson 2.1</a> first.</p>

<h3>HCL is a form: a block is a section, an argument is a filled-in line</h3>
<p><strong>HCL</strong> (HashiCorp Configuration Language) is the language inside <code>.tf</code> files. Picture a residence registration form. It is split into sections ("Applicant", "Address"). Each section has lines of "field = content". The "year of birth" field accepts only numbers. You do not write "step 1, step 2"; you only state the facts you want to be true.</p>
<p>HCL has just two bricks:</p>
<ul>
<li><strong>Argument</strong>: assigns a value to a name, written <code>name = value</code>.</li>
<li><strong>Block</strong>: a box holding arguments and nested blocks. It has a <em>type</em>, zero or more <em>labels</em> (quoted strings), then a body inside <code>{ }</code>.</li>
</ul>
<pre><code class="language-text">variable "services" {
  type    = set(string)
  default = ["web"]
}

resource "terraform_data" "service" { # block type "resource" and 2 labels
  for_each = var.services             # argument

  lifecycle {               # nested block, no "="
    prevent_destroy = false # argument inside it
  }

  input = { # argument whose VALUE is an object
    port = 3000
  }
}</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">resource</span><span class="lz-v">Block type. It decides how many labels are required.</span></div>
<div class="lz-layer"><span class="lz-k">"terraform_data"</span><span class="lz-v">Label 1: the resource type, defined by Terraform or a provider.</span></div>
<div class="lz-layer"><span class="lz-k">"service"</span><span class="lz-v">Label 2: your name for it. The address is <code>terraform_data.service</code>; because of <code>for_each</code>, each instance is <code>terraform_data.service["web"]</code>.</span></div>
<div class="lz-layer"><span class="lz-k">{ … }</span><span class="lz-v">Body: arguments (with <code>=</code>) and nested blocks (without <code>=</code>).</span></div>
</div>
<p>Two things in the example are studied properly later: <code>for_each</code> (one copy per element) in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a>, and <code>lifecycle</code> (rules about a resource's life cycle) in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>. For now only look at the shape of their syntax.</p>
<p>Telling <code>input = { … }</code> apart from <code>lifecycle { … }</code> is where beginners stumble. An <code>=</code> means "this is a <em>value</em> and I put it in a field". No <code>=</code> means "this is a <em>sub-section</em> of the form". The resource type decides which is which; you do not choose. Look it up in the documentation of that exact resource type.</p>
<p>A few small rules you need right away:</p>
<ul>
<li><strong>Names</strong> (identifiers) contain letters, digits, underscores and hyphens, and cannot start with a digit. HashiCorp's convention: use a noun, join words with underscores (<code>proxy_config</code>), and do not repeat the type in the name.</li>
<li><strong>Comments</strong> use <code>#</code> (the recommended style). <code>//</code> and <code>/* */</code> also work.</li>
<li><strong>All <code>.tf</code> files in one folder are merged into one configuration.</strong> File names only help readers. A common split is <code>variables.tf</code>, <code>main.tf</code>, <code>outputs.tf</code>.</li>
<li><strong>Writing order does not decide running order.</strong> Terraform looks at who references whom and orders the work itself.</li>
</ul>

<h3>The five block types you meet every day</h3>
<table>
<thead><tr><th>Block</th><th>Question it answers</th><th>Referred to as</th><th>Creates anything?</th></tr></thead>
<tbody>
<tr><td><code>variable "x"</code></td><td>What may outsiders change?</td><td><code>var.x</code></td><td>No</td></tr>
<tr><td><code>locals { y = … }</code></td><td>Which value is computed once and used often?</td><td><code>local.y</code> (singular)</td><td>No</td></tr>
<tr><td><code>data "T" "n"</code></td><td>What existing thing must be read?</td><td><code>data.T.n.attribute</code></td><td>No, read only</td></tr>
<tr><td><code>resource "T" "n"</code></td><td>What must Terraform create and manage?</td><td><code>T.n.attribute</code></td><td>Yes</td></tr>
<tr><td><code>output "o"</code></td><td>What is handed to people or other configurations?</td><td><code>module.m.o</code>, <code>terraform output o</code></td><td>No</td></tr>
</tbody>
</table>
<p>Note one mismatch: the block is <code>locals</code> (plural) but you refer to <code>local.y</code> (singular). The <code>variable</code> block is referred to as <code>var.x</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">variable</span><span class="lz-t">Input</span><span class="lz-d">Defaults, <code>-var</code>, <code>.tfvars</code> files (files holding variable values).</span></div>
<div class="lz-step"><span class="lz-k">data</span><span class="lz-t">Read reality</span><span class="lz-d">Fetch existing facts, such as an IP published by another team.</span></div>
<div class="lz-step"><span class="lz-k">locals</span><span class="lz-t">Shape</span><span class="lz-d">Build names, filter collections, sum numbers.</span></div>
<div class="lz-step"><span class="lz-k">resource</span><span class="lz-t">Create</span><span class="lz-d">Use those values as arguments.</span></div>
<div class="lz-step"><span class="lz-k">output</span><span class="lz-t">Return</span><span class="lz-d">Printed after apply, or read by a parent module.</span></div>
</div>
<p>In Node.js terms: <code>variable</code> is like a function parameter, <code>locals</code> like <code>const</code>, <code>output</code> like <code>return</code>. One big difference: no line "runs first" just because it is written higher up.</p>

<h3>Step by step: one configuration with all five</h3>
<p>We describe three services of LabFlow (the lab-booking project): <code>web</code>, <code>api</code>, <code>db</code>. Instead of real resources we use <code>terraform_data</code>, a built-in resource that only records values in state (the ledger of what Terraform manages). There are two folders: <code>base</code> plays the "infrastructure team" publishing facts, and <code>app</code> reads them.</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p hcl/base hcl/app
cd hcl</code></pre>
<p>File <code>base/main.tf</code>:</p>
<pre><code class="language-text"># Pretend another team owns this configuration. It only publishes facts.
output "vps_ip" {
  value = "203.0.113.10"
}

output "zone_name" {
  value = "labflow.example"
}</code></pre>
<p>File <code>app/variables.tf</code>. The <code>type</code> part is the "mould" of the field, explained in a later section:</p>
<pre><code class="language-text">variable "environment" {
  description = "Environment name, used as a prefix"
  type        = string
  default     = "dev"
}

variable "services" {
  description = "Services of the LabFlow site, keyed by name"
  type = map(object({
    port      = number
    public    = bool
    memory_mb = optional(number, 256)
  }))
  default = {
    web = { port = 3000, public = true }
    api = { port = 4000, public = true, memory_mb = 512 }
    db  = { port = 5432, public = false, memory_mb = 1024 }
  }
}</code></pre>
<p>File <code>app/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# data: READ something that already exists. Nothing is created.
data "terraform_remote_state" "base" {
  backend = "local"

  config = {
    path = "&#36;{path.module}/../base/terraform.tfstate"
  }
}

# locals: name a computed value once, reuse it everywhere.
locals {
  zone   = data.terraform_remote_state.base.outputs.zone_name
  vps_ip = data.terraform_remote_state.base.outputs.vps_ip
  prefix = "labflow-&#36;{var.environment}"

  public_services = { for name, s in var.services : name =&gt; s if s.public }
  total_memory_mb = sum([for s in var.services : s.memory_mb])
  proxy_lines     = [for name, s in local.public_services : "&#36;{name}.&#36;{local.zone} -&gt; 127.0.0.1:&#36;{s.port}"]
}

# resource: something Terraform creates and then owns.
resource "terraform_data" "service" {
  for_each = var.services

  input = {
    name      = "&#36;{local.prefix}-&#36;{each.key}"
    url       = each.value.public ? "https://&#36;{each.key}.&#36;{local.zone}" : null
    port      = each.value.port
    memory_mb = each.value.memory_mb
  }
}

resource "terraform_data" "proxy_config" {
  input = &lt;&lt;-EOT
    # generated for &#36;{local.prefix}
    &#36;{join("&#92;n", local.proxy_lines)}
    image: labflow-web:$&#36;{TAG}
  EOT
}</code></pre>
<p>File <code>app/outputs.tf</code>:</p>
<pre><code class="language-text">output "urls" {
  description = "Address of each public service"
  value       = { for name, s in local.public_services : name =&gt; terraform_data.service[name].output.url }
}

output "dns_target" {
  value = local.vps_ip
}

output "total_memory_mb" {
  value = local.total_memory_mb
}

output "proxy_config" {
  value = terraform_data.proxy_config.output
}</code></pre>
<p>A quick read: <code>for_each</code> makes one copy per map key, and inside that block <code>each.key</code> is the service name and <code>each.value</code> its settings (details in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a>). <code>path.module</code> is the path of the folder containing the current file.</p>
<p>Run <code>base</code> first so that it has state:</p>
<pre><code class="language-bash">cd base
terraform init
terraform apply          # read the plan, type yes
cd ../app
terraform init
terraform validate
terraform plan</code></pre>
<div class="out">…
Changes to Outputs:
  + vps_ip    = "203.0.113.10"
  + zone_name = "labflow.example"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.

Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

Outputs:

vps_ip = "203.0.113.10"
zone_name = "labflow.example"</div>
<p><code>base</code> creates no resources; it only stores two outputs in its state. Now <code>app</code>:</p>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!

$ terraform validate
Success! The configuration is valid.</div>
<div class="out">$ terraform plan
data.terraform_remote_state.base: Reading...
data.terraform_remote_state.base: Read complete after 0s
…
  # terraform_data.service["api"] will be created
  + resource "terraform_data" "service" {
      + id     = (known after apply)
      + input  = {
          + memory_mb = 512
          + name      = "labflow-dev-api"
          + port      = 4000
          + url       = "https://api.labflow.example"
        }
      + output = (known after apply)
    }

  # terraform_data.service["db"] will be created
  + resource "terraform_data" "service" {
      + id     = (known after apply)
      + input  = {
          + memory_mb = 1024
          + name      = "labflow-dev-db"
          + port      = 5432
          + url       = null
        }
      + output = (known after apply)
    }
…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + dns_target      = "203.0.113.10"
  + proxy_config    = (known after apply)
  + total_memory_mb = 1792
  + urls            = {
      + api = (known after apply)
      + web = (known after apply)
    }</div>
<p>Read this plan like the result of a program's calculation:</p>
<ul>
<li>First lines: <code>data</code> is <strong>read during plan</strong>, which is why <code>dns_target</code> already has a real value.</li>
<li><code>db</code> has <code>url = null</code> because <code>public = false</code>.</li>
<li><code>total_memory_mb = 1792</code> is known immediately: 256 (the default for <code>web</code>) + 512 + 1024.</li>
<li><code>(known after apply)</code> means "unknown until the work is done". Here it is the <code>id</code> and <code>output</code> of resources that do not exist yet.</li>
</ul>
<pre><code class="language-bash">terraform apply          # read the plan, type yes
terraform state list</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

dns_target = "203.0.113.10"
proxy_config = &lt;&lt;EOT
# generated for labflow-dev
api.labflow.example -&gt; 127.0.0.1:4000
web.labflow.example -&gt; 127.0.0.1:3000
image: labflow-web:&#36;{TAG}

EOT
total_memory_mb = 1792
urls = {
  "api" = "https://api.labflow.example"
  "web" = "https://web.labflow.example"
}</div>
<div class="out">$ terraform state list
data.terraform_remote_state.base
terraform_data.proxy_config
terraform_data.service["api"]
terraform_data.service["db"]
terraform_data.service["web"]</div>
<p>One line carries the <code>data.</code> prefix: Terraform remembers what it read but does not "own" it. Destroying <code>app</code> does not touch <code>base</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">base: outputs zone_name, vps_ip</div><div class="lz-nsub">Stored in the state of the base configuration.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">data.terraform_remote_state.base + var.services</div><div class="lz-nsub">One read from outside, one input.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">local.zone, local.prefix, local.public_services</div><div class="lz-nsub">Joining and filtering.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.service, terraform_data.proxy_config</div><div class="lz-nsub">What gets created.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">outputs urls, dns_target, total_memory_mb</div><div class="lz-nsub">What is handed out.</div></div></div>
</div>
<div class="callout danger"><p><strong>Careful with <code>terraform_remote_state</code>.</strong> It only shows you root-module outputs, but according to the Terraform documentation, anyone with enough access to read those outputs can also read the <em>whole</em> state, which may contain plain-text passwords. We use it here because it is a data source that runs without a network. In real projects, prefer publishing the shared values separately. See <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>.</p></div>

<h3>Types: which field accepts what</h3>
<p>Every HCL value has a <strong>type</strong>. Three simple types: <code>string</code>, <code>number</code>, <code>bool</code>. The rest collect several values:</p>
<table>
<thead><tr><th>Type</th><th>What it is</th><th>Everyday picture</th><th>Access</th></tr></thead>
<tbody>
<tr><td><code>list(string)</code></td><td>Ordered sequence, one element type, duplicates allowed</td><td>A numbered queue</td><td><code>x[0]</code></td></tr>
<tr><td><code>set(string)</code></td><td>Unordered, no duplicates</td><td>A bunch of keys</td><td>No access by position</td></tr>
<tr><td><code>map(number)</code></td><td>Key → value, all values the same type; you invent the keys</td><td>A phone book</td><td><code>x["api"]</code></td></tr>
<tr><td><code>object({…})</code></td><td>Fixed attribute names, each with its own type</td><td>A pre-printed form</td><td><code>x.port</code></td></tr>
<tr><td><code>tuple([…])</code></td><td>Fixed-length sequence, a type per position</td><td>A tray with compartments</td><td><code>x[0]</code></td></tr>
</tbody>
</table>
<p>For a Node.js developer, <code>map</code> is close to <code>Record&lt;string, T&gt;</code> and <code>object</code> close to a TypeScript <code>interface</code>. Declaring <code>map(object({…}))</code>, as the <code>services</code> variable does, means "a phone book where every entry fills the same form". <code>optional(number, 256)</code> is a field you may leave empty, in which case it takes 256.</p>
<p>You will also meet <code>any</code> where a type is declared. <code>any</code> = let Terraform infer the type from the value passed in; you lose the ability to reject wrongly shaped data, so avoid it for variables that other people fill in.</p>
<p>To ask the type of anything, use <strong><code>terraform console</code></strong>: a scratchpad for expressions, like the Node REPL. Run it inside <code>app</code>, type each line after the <code>&gt;</code> sign, leave with <code>exit</code>. The <code>type()</code> function works only in the console.</p>
<pre><code class="language-bash">terraform console</code></pre>
<div class="out">&gt; type(["web", "api"])
tuple([
    string,
    string,
])

&gt; type(toset(["web", "api", "web"]))
set(string)

&gt; toset(["web", "api", "web"])
toset([
  "api",
  "web",
])

&gt; type({port = 4000, public = true})
object({
    port: number,
    public: bool,
})

&gt; type(var.services)
map(
    object({
        memory_mb: number,
        port: number,
        public: bool,
    }),
)

&gt; keys(var.services)
tolist([
  "api",
  "db",
  "web",
])</div>
<p>Three things to remember from that output:</p>
<ul>
<li>Writing <code>["web", "api"]</code> gives a <code>tuple</code>, not yet a <code>list</code>. It is converted when assigned to a field declared <code>list(string)</code>. Same for <code>{…}</code>: naturally an <code>object</code>, converted to a map when the field is <code>map(…)</code>.</li>
<li><code>toset</code> removes duplicates.</li>
<li><code>keys()</code> of a map returns alphabetical order (<code>api, db, web</code>), not the order you wrote.</li>
</ul>
<p><strong><code>null</code></strong> means "no value". If you set an argument to <code>null</code>, Terraform behaves as if you had not written it. That is how to write "set only when needed": <code>comment = var.note != "" ? var.note : null</code>.</p>

<h3>Expressions: computing values inside the form</h3>
<p>An <strong>expression</strong> is anything to the right of <code>=</code> that produces a value. Common forms:</p>
<ul>
<li>References: <code>var.services["api"].port</code>, <code>local.zone</code>.</li>
<li>Arithmetic and comparison: <code>+ - * / %</code>, <code>== != &lt; &gt;</code>, <code>&amp;&amp; || !</code>.</li>
<li>Conditional: <code>condition ? if_true : if_false</code>.</li>
<li><code>for</code> inside an expression: <code>[ for … ]</code> yields a sequence, <code>{ for … : key =&gt; value }</code> yields a map; add <code>if</code> to filter. Like JavaScript <code>filter</code> then <code>map</code>.</li>
<li>Built-in functions: <code>upper</code>, <code>join</code>, <code>format</code>, <code>lookup</code>, <code>try</code>, <code>sum</code>… HCL does not let you write your own function in the configuration as you would in JavaScript.</li>
<li><strong>Splat</strong> <code>[*]</code> (take the same attribute from every element): <code>var.list_of_objects[*].port</code> is equivalent to <code>[for s in var.list_of_objects : s.port]</code>. Use it on lists, sets and tuples. For a map (or a resource using <code>for_each</code>) write <code>values(x)[*].attr</code> or a <code>for</code>.</li>
</ul>
<div class="out">&gt; var.services["api"].port
4000

&gt; "5" + 1
6

&gt; "5" == 5
false

&gt; tonumber("5") == 5
true

&gt; tonumber("abc")

Error: Invalid function argument

  on &lt;console-input&gt; line 1:
  (source code not available)

Invalid value for "v" parameter: cannot convert "abc" to number; given string
must be a decimal representation of a number.

&gt; [for name, s in var.services : upper(name) if s.public]
[
  "API",
  "WEB",
]

&gt; format("%s:%d", "api", 4000)
"api:4000"

&gt; lookup({web = 3000}, "cache", 6379)
6379

&gt; try(var.services["cache"].port, 6379)
6379</div>
<p>Try splat in the console. <code>var.services</code> is a map, so wrap it in <code>values()</code> to get the sequence of values (ordered by key: <code>api, db, web</code>):</p>
<div class="out">&gt; values(var.services)[*].port
tolist([
  4000,
  5432,
  3000,
])

&gt; [for s in values(var.services) : s.port]
[
  4000,
  5432,
  3000,
]</div>
<p>Forget <code>values()</code> and Terraform looks for a key named <code>port</code> in the map, then fails:</p>
<div class="out">&gt; var.services[*].port

Error: Missing map element

  on &lt;console-input&gt; line 1:
  (source code not available)

This map does not have an element with the key "port".</div>
<p>Terraform <strong>converts types automatically</strong> when it is safe: the string <code>"5"</code> in an addition becomes the number 5. But the <code>==</code> operator <strong>does not convert</strong>: a string and a number are never equal, so <code>"5" == 5</code> is <code>false</code>. Convert first with <code>tonumber</code>.</p>
<p><code>lookup</code> reads a map key and returns a fallback when it is missing. <code>try</code> evaluates the first expression and, if it errors, uses the next. Do not wrap everything in <code>try</code>: it also hides typos you should have seen.</p>

<h3>String interpolation, heredoc, and the life-saving $$</h3>
<p><strong>Interpolation</strong> inserts a value into a string with <code>&#36;{ … }</code>, like a JavaScript template literal but with double quotes: <code>"labflow-&#36;{var.environment}"</code>. Only simple values can be inserted:</p>
<div class="out">&gt; "url: &#36;{null}"

Error: Invalid template interpolation value

  on &lt;console-input&gt; line 1:
  (source code not available)

The expression result is null. Cannot include a null value in a string
template.

&gt; "hosts: &#36;{["web", "api"]}"

Error: Invalid template interpolation value

  on &lt;console-input&gt; line 1:
  (source code not available)

Cannot include the given value in a string template: string required.

&gt; "hosts: &#36;{join(", ", ["web", "api"])}"
"hosts: web, api"</div>
<p><code>null</code> cannot be inserted into a string. Neither can a list: join it with <code>join</code>.</p>
<p>A <strong>heredoc</strong> is a multi-line string, opened with <code>&lt;&lt;-EOT</code> and closed with <code>EOT</code>. With the <code>-</code>, Terraform finds the least indented line and trims that many spaces from every line, so you can indent for readability without indenting the content. Look at <code>proxy_config</code>:</p>
<pre><code class="language-bash">terraform output urls
terraform output -raw proxy_config</code></pre>
<div class="out">$ terraform output urls
{
  "api" = "https://api.labflow.example"
  "web" = "https://web.labflow.example"
}

$ terraform output -raw proxy_config
# generated for labflow-dev
api.labflow.example -&gt; 127.0.0.1:4000
web.labflow.example -&gt; 127.0.0.1:3000
image: labflow-web:&#36;{TAG}</div>
<p>The last line is the key point. The code says <code>&#36;&#36;{TAG}</code> and the result is <code>&#36;{TAG}</code>. Two <code>$</code> signs mean "leave it alone, do not interpolate". You need this whenever you generate a file with its own <code>&#36;{…}</code> syntax: Docker Compose, shell scripts, CI workflows. Likewise <code>%%{</code> produces a literal <code>%{</code>.</p>
<p>HCL also has <strong>template directives</strong>, <code>%{ if … }</code> and <code>%{ for … }</code>, to loop inside a string, with <code>~</code> to strip extra whitespace. Mixed with an indented heredoc the result can differ from what you expect, so print it with the console or <code>plan</code>. This lesson uses <code>join</code> because it is easier to predict. And if the target is JSON or YAML, do not glue strings: use <code>jsonencode</code> / <code>yamlencode</code> (why: see "The attacker's angle").</p>

<h3>Change one value, plan again, read the ~</h3>
<p>Raise <code>api</code> memory from 512 to 768 without editing files, using the <code>-var</code> flag (passes a variable value on the command line). A map variable must be passed <em>whole</em>; you cannot patch one key:</p>
<pre><code class="language-bash">terraform plan -var 'services={web={port=3000,public=true},api={port=4000,public=true,memory_mb=768},db={port=5432,public=false,memory_mb=1024}}'</code></pre>
<div class="out">$ terraform plan -var 'services={web={port=3000,public=true},api={port=4000,public=true,memory_mb=768},db={port=5432,public=false,memory_mb=1024}}'
…
  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "36f0a457-5efd-ed1a-e261-d0a2affd9404"
      ~ input  = {
          ~ memory_mb = 512 -&gt; 768
            name      = "labflow-dev-api"
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - memory_mb = 512
          - name      = "labflow-dev-api"
          - port      = 4000
          - url       = "https://api.labflow.example"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.

Changes to Outputs:
  ~ total_memory_mb = 1792 -&gt; 2048
  ~ urls            = {
      ~ api = "https://api.labflow.example" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }</div>
<p>Only <code>api</code> gets a <code>~</code> (update in place). Two dependent outputs follow: total memory 1792 → 2048. You wrote no line that "updates the total"; Terraform recomputes it because it references the value.</p>
<p>Now misspell an attribute: <code>memroy_mb</code> instead of <code>memory_mb</code>, intending to set 2048.</p>
<pre><code class="language-bash">terraform plan -var 'services={web={port=3000,public=true},api={port=4000,public=true,memroy_mb=2048},db={port=5432,public=false,memory_mb=1024}}'</code></pre>
<div class="out">…
  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "36f0a457-5efd-ed1a-e261-d0a2affd9404"
      ~ input  = {
          ~ memory_mb = 512 -&gt; 256
            name      = "labflow-dev-api"
            # (2 unchanged attributes hidden)
        }
…
Plan: 0 to add, 1 to change, 0 to destroy.

Changes to Outputs:
  ~ total_memory_mb = 1792 -&gt; 1536
  ~ urls            = {
      ~ api = "https://api.labflow.example" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a misspelled optional attribute inside an object is silently dropped.</strong> No error, no warning. You meant to raise memory to 2048, yet the plan <em>lowers</em> it from 512 to 256. Reason: when a value is converted to an <code>object</code> type, extra attributes are discarded; <code>memory_mb</code> is then "missing" and takes the <code>optional</code> default. How to avoid it: read the plan and check <em>the exact number</em> you meant to change, not just "1 to change". Give important attributes no default, because a required attribute is still reported as missing: type <code>prot</code> instead of <code>port</code> and <code>plan</code> stops with <code>attribute "port" is required</code>.</p></div>
<div class="out">$ terraform plan -var 'services={web={prot=3000,public=true}}'
…
Error: Invalid value for input variable

  on variables.tf line 7:
   7: variable "services" {

Unsuitable value for var.services set using -var="services=...": element
"web": attribute "port" is required.</div>

<h3>fmt and validate: the two cheapest checks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">fmt</span><span class="lz-t">Layout</span><span class="lz-d">Mostly indentation and aligned <code>=</code> signs. No init needed.</span></div>
<div class="lz-step"><span class="lz-k">validate</span><span class="lz-t">Grammatical and consistent</span><span class="lz-d">Reference names, argument names, types written in the code. Needs init first.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">Right for these values and this state</span><span class="lz-d">Checks passed variables, reads data sources, computes changes.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Right for the real world</span><span class="lz-d">The platform API has the final word.</span></div>
</div>
<p><strong><code>terraform fmt</code></strong> rewrites files in the standard style, like Prettier. Create a new folder <code>iac-lab/messy</code> with a deliberately messy <code>main.tf</code>:</p>
<pre><code class="language-text">resource "terraform_data" "note"   {
input={
   owner="cuong"
      purpose =    "fmt demo"
}
    triggers_replace=var.version_label
}
variable "version_label" {
default="v1"
      type=string
}</code></pre>
<pre><code class="language-bash">terraform fmt -check -diff   # only check and show differences, write nothing
terraform fmt                # rewrite files, print the names it fixed
terraform fmt -check</code></pre>
<div class="out">$ terraform fmt -check -diff
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,11 +1,11 @@
-resource "terraform_data" "note"   {
-input={
-   owner="cuong"
-      purpose =    "fmt demo"
+resource "terraform_data" "note" {
+  input = {
+    owner   = "cuong"
+    purpose = "fmt demo"
+  }
+  triggers_replace = var.version_label
 }
-    triggers_replace=var.version_label
-}
 variable "version_label" {
-default="v1"
-      type=string
+  default = "v1"
+  type    = string
 }
[exit 3]

$ terraform fmt
main.tf
[exit 0]

$ terraform fmt -check

[exit 0]</div>
<p><code>-check</code> returns a non-zero exit status (the number a program returns when it ends) if any file is not formatted; on this 1.5.7 it is 3. CI uses that code to block a pull request. Add <code>-recursive</code> to enter subfolders. Notice that <code>fmt</code> mostly fixes whitespace and occasionally normalises old spellings (such as removing a redundant <code>"&#36;{…}"</code>); in this example it adds no blank line between the two blocks, it does not reorder <code>default</code> and <code>type</code>, and it does not check whether the configuration is right (it only needs to parse it).</p>
<p>An example of normalising old spellings, run on another test file:</p>
<div class="out">$ terraform fmt -diff
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,7 +1,7 @@
 variable "a" {
-  type = "list"
+  type = list(string)
 }
-variable b {}
+variable "b" {}
 output "c" {
-  value = "&#36;{var.b}"
+  value = var.b
 }</div>
<p><strong><code>terraform validate</code></strong> checks validity. Folder <code>iac-lab/refs</code> holds three very common mistakes:</p>
<pre><code class="language-text">variable "environment" {
  type    = string
  default = "dev"
}

resource "terraform_data" "a" {
  input = "labflow-&#36;{var.enviroment}"
}

resource "terraform_data" "b" {
  inptu = "typo in the argument name"
}

resource "terraform_data" "c" {
  input {
    port = 3000
  }
}</code></pre>
<pre><code class="language-bash">terraform fmt -check
terraform init
terraform validate</code></pre>
<div class="out">$ terraform fmt -check

[exit 0]

$ terraform validate

Error: Reference to undeclared input variable

  on main.tf line 7, in resource "terraform_data" "a":
   7:   input = "labflow-&#36;{var.enviroment}"

An input variable with the name "enviroment" has not been declared. Did you
mean "environment"?

Error: Unsupported argument

  on main.tf line 11, in resource "terraform_data" "b":
  11:   inptu = "typo in the argument name"

An argument named "inptu" is not expected here. Did you mean "input"?

Error: Unsupported block type

  on main.tf line 15, in resource "terraform_data" "c":
  15:   input {

Blocks of type "input" are not expected here. Did you mean to define argument
"input"? If so, use the equals sign to assign it a value.
[exit 1]</div>
<p><code>fmt</code> passes all three (exit status 0): tidy layout does not mean correct. <code>validate</code> names the file and line and even suggests what you meant. The third error is the argument-versus-block confusion from the start of the lesson.</p>
<p>With a missing <code>}</code>, even <code>fmt</code> cannot read the file:</p>
<div class="out">$ terraform fmt

Error: Unclosed configuration block

  on main.tf line 1, in resource "terraform_data" "a":
   1: resource "terraform_data" "a" {

There is no closing brace for this block before the end of the file. This may
be caused by incorrect brace nesting elsewhere in this file.
[exit 2]</div>
<p>And because all <code>.tf</code> files are merged, declaring the same name in two files is an error (<code>main.tf</code> and <code>web.tf</code> both declare <code>terraform_data.web</code>):</p>
<div class="out">$ terraform init
…
Error: Duplicate resource "terraform_data" configuration

  on web.tf line 1:
   1: resource "terraform_data" "web" {

A terraform_data resource named "web" was already declared at main.tf:1,1-32.
Resource names must be unique per type in each module.</div>

<h3>A green validate does not mean correct</h3>
<p><code>validate</code> checks the configuration regardless of which variables you will pass and what state holds. The Terraform documentation states that it does not validate remote services. Back in the <code>app</code> folder:</p>
<div class="out">$ terraform validate
Success! The configuration is valid.
[exit 0]</div>
<p>Text in a number field is only stopped by <code>plan</code>:</p>
<div class="out">…
$ terraform plan -var 'services={web={port="abc",public=true},api={port=4000,public=true,memory_mb=512},db={port=5432,public=false,memory_mb=1024}}'
…
Error: Invalid value for input variable

  on variables.tf line 7:
   7: variable "services" {

Unsuitable value for var.services set using -var="services=...": a number is
required.
[exit 1]</div>
<p>A missing required attribute is also stopped by <code>plan</code>:</p>
<div class="out">…
$ terraform plan -var 'services={web={public=true},api={port=4000,public=true,memory_mb=512},db={port=5432,public=false,memory_mb=1024}}'
…
Error: Invalid value for input variable

  on variables.tf line 7:
   7: variable "services" {

Unsuitable value for var.services set using -var="services=...": element
"web": attribute "port" is required.
[exit 1]</div>
<p>But port 99999 (TCP ports stop at 65535) passes everything, because it really is a number:</p>
<div class="out">…
$ terraform plan -var 'services={web={port=99999,public=true},api={port=4000,public=true,memory_mb=512},db={port=5432,public=false,memory_mb=1024}}'
…
          - web.labflow.example -&gt; 127.0.0.1:3000
          + web.labflow.example -&gt; 127.0.0.1:99999
…
          ~ port      = 3000 -&gt; 99999
…
Plan: 0 to add, 2 to change, 0 to destroy.</div>
<table>
<thead><tr><th>Mistake</th><th>fmt</th><th>validate</th><th>plan</th></tr></thead>
<tbody>
<tr><td>Messy indentation</td><td>Catches and fixes</td><td>Does not care</td><td>Does not care</td></tr>
<tr><td>Missing brace</td><td>Catches</td><td>Catches</td><td>Catches</td></tr>
<tr><td>Misspelled variable or argument name</td><td>Misses</td><td>Catches</td><td>Catches</td></tr>
<tr><td>Wrong type in a value passed with <code>-var</code></td><td>Misses</td><td>Misses</td><td>Catches</td></tr>
<tr><td>Misspelled <em>optional</em> attribute inside an object</td><td>Misses</td><td>Misses</td><td>Misses; only a person reading the plan sees it</td></tr>
<tr><td>Right type, wrong meaning (port 99999)</td><td>Misses</td><td>Misses</td><td>Misses, unless a <code>validation</code> rule exists</td></tr>
</tbody>
</table>
<p>The "optional attribute" row does not apply to required attributes: a required attribute is still reported as missing.</p>
<p>The same goes for <code>memroy_mb</code> written directly in the <code>default</code> inside <code>variables.tf</code>: tried on the authoring machine, <code>validate</code> still reports success.</p>
<p>To stop port 99999 you must write your own rule with a <code>validation</code> block inside <code>variable</code>, covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">lesson 3.1</a>. It echoes a real cuongthai.com incident on 18/08/2026: the backend image was built from the wrong Dockerfile, build green, push green, swap green, then the API returned 502 for about seven minutes. <em>Each gate proves only what it checks.</em></p>
<p>When done, clean up with <code>terraform destroy</code> in <code>app</code>:</p>
<div class="out">…
Destroy complete! Resources: 4 destroyed.</div>

<h3>The attacker's angle: building JSON by gluing strings</h3>
<p>Many resources accept JSON as a string (permission policies, configuration). If you glue it with interpolation and the value comes from someone else (a variable in a pull request, a name chosen by a customer), that person can "close the quote" and add fields. Folder <code>iac-lab/inject</code>:</p>
<pre><code class="language-text">variable "display_name" {
  type    = string
  default = "an&#92;", &#92;"role&#92;": &#92;"admin"
}

output "glued_by_hand" {
  value = "{&#92;"user&#92;": &#92;"&#36;{var.display_name}&#92;", &#92;"role&#92;": &#92;"viewer&#92;"}"
}

output "glued_other_order" {
  value = "{&#92;"role&#92;": &#92;"viewer&#92;", &#92;"user&#92;": &#92;"&#36;{var.display_name}&#92;"}"
}

output "encoded" {
  value = jsonencode({ role = "viewer", user = var.display_name })
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply          # outputs only, type yes
terraform output -raw glued_by_hand
terraform output -raw glued_other_order
terraform output -raw encoded</code></pre>
<div class="out">$ terraform output -raw glued_by_hand
{"user": "an", "role": "admin", "role": "viewer"}

$ terraform output -raw glued_other_order
{"role": "viewer", "user": "an", "role": "admin"}

$ terraform output -raw encoded
{"role":"viewer","user":"an&#92;", &#92;"role&#92;": &#92;"admin"}</div>
<p>The two hand-glued strings now contain <strong>two</strong> <code>role</code> fields. Read all three with Node's <code>JSON.parse</code> and the later duplicate wins:</p>
<div class="out">glued_by_hand      role = "viewer"
glued_other_order  role = "admin"
encoded            role = "viewer"</div>
<p>In the second order, someone who was only allowed to set a display name made themselves <code>admin</code>. The <code>jsonencode</code> version escapes characters correctly, so the whole payload remains just a strange name. Defence: use <code>jsonencode</code>/<code>yamlencode</code> for all structured data, and review carefully wherever an outside value is interpolated. This is the same family as SQL injection, which you know from working with Prisma and PostgreSQL.</p>

<h3>The same syntax with Cloudflare</h3>
<p>Everything you just learned applies unchanged to real resources. Only resource types and argument names differ. Create folder <code>iac-lab/hcl-cloudflare</code> with a <code>main.tf</code> declaring a map of DNS records, with an optional attribute <code>proxied</code> (whether traffic goes through Cloudflare's proxy):</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "records" {
  type = map(object({
    type    = string
    content = string
    proxied = optional(bool, false)
  }))
  default = {
    app = { type = "A", content = "203.0.113.10", proxied = true }
    api = { type = "A", content = "203.0.113.10" }
  }
}

resource "cloudflare_dns_record" "site" {
  for_each = var.records

  zone_id = var.zone_id
  name    = "&#36;{each.key}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = 1
}</code></pre>
<pre><code class="language-bash">terraform fmt -check
read -rs CLOUDFLARE_API_TOKEN      # paste the token, press Enter; nothing is shown
export CLOUDFLARE_API_TOKEN
export LAB_ZONE=ten-mien-thu LAB_HOST=IP_VM     # TEST domain and the private IP of the lesson 0.1 VM
export TF_VAR_zone_name="$LAB_ZONE"             # the zone checked is the zone used
export TF_VAR_zone_id="..."                     # ID of the TEST zone
terraform init
terraform validate
../preflight.sh &amp;&amp; terraform plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no way to download the Cloudflare provider and no account) — on your machine you should see:</strong> <code>init</code> installs <code>cloudflare/cloudflare</code> 5.30.0, <code>validate</code> reports success, <code>plan</code> proposes creating two records and changing or destroying nothing. Done when the summary line only has "add". The file as a whole has only been checked with <code>terraform fmt -check</code>; its <code>validation</code> block alone was run separately on 1.5.7 and does reject <code>cuongthai.com</code>. Use only a test zone and a narrowly scoped token as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>; The last command reruns that lesson's <code>preflight.sh</code> (it sits in <code>iac-lab/</code>); <code>plan</code> runs only if the script reports no STOP. The script demands both <code>LAB_ZONE</code> and <code>LAB_HOST</code> even though this file uses no VM, and it only checks the values in its own environment variables: it does not read <code>TF_VAR_zone_name</code> (which is why we set that from <code>LAB_ZONE</code>) and it <strong>does not check <code>zone_id</code></strong>, so compare the ID with your test zone yourself. The <code>validation</code> block in the file is a second guard; change <code>cuongthai.com</code> to <em>your own</em> real domain. Each argument is covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if you rename <code>"service"</code> to <code>"svc"</code>?</strong> The address changes, so Terraform plans to destroy the old one and create a new one. You need a <code>moved</code> block, see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</li>
<li><strong>What if two locals reference each other?</strong> Terraform cannot tell which to compute first and reports a dependency cycle. See <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">lesson 3.3</a>.</li>
<li><strong>What if you move a block from <code>main.tf</code> to another file in the same folder?</strong> Nothing changes, because files are merged. Moving it to a <em>subfolder</em> is different: that is another module.</li>
<li><strong>What if a variable holds a password?</strong> <code>sensitive = true</code> hides it on screen, but the value is still plain text in state. Details in lesson 3.1.</li>
</ul>

<h3>cuongthai.com: what it does today, and when this pays off</h3>
<div class="note-ct"><p>cuongthai.com describes the services on its VPS with Docker Compose and deploys with a script. The Compose file is already a "declaration form" for the containers, and there is no need to copy it into HCL. HCL pays off for what Compose cannot describe: DNS records, R2 buckets, Cloudflare settings, the things currently clicked by hand in a dashboard.</p></div>
<p><code>map(object(…))</code> variables, <code>locals</code> and <code>for</code> loops are worth it only when something repeats. For two fixed DNS records, two plain blocks read better than a map plus a loop. With three environments and ten look-alike records, the map starts to pay.</p>

<h3>How teams do it at work</h3>
<p>On an outsourcing project, your first week often means inheriting someone else's Terraform. How to read it:</p>
<ol>
<li>Open <code>variables.tf</code> first to see what can be changed. Then <code>outputs.tf</code> to see what it hands out. Only then <code>main.tf</code>.</li>
<li>Faced with a hard expression, do not guess: open <code>terraform console</code> and type it piece by piece. The console reads real state, so run it only if you are allowed to read that state.</li>
<li>Before committing, run <code>terraform fmt -recursive</code> and <code>terraform validate</code>, as HashiCorp's style guide says. CI runs them again with <code>-check</code>.</li>
<li>Open a pull request with the plan attached. The reviewer compares the numbers in the plan with the described change. No hand edits in the platform console.</li>
</ol>
<p>To check in CI without any access to where state is stored, use <code>init -backend=false</code>:</p>
<pre><code class="language-bash">terraform fmt -check -recursive
terraform init -backend=false
terraform validate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no CI system for this course) — on your machine you should see:</strong> all three commands end with exit status 0 on a clean repository. Done when deliberately breaking the indentation of one line makes the first command fail. Wiring this into pre-commit and CI is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">lesson 10.1</a>.</p></div>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How does resource differ from data?"</strong><br>
Sample answer: "<code>resource</code> is something Terraform creates, updates, destroys and tracks in state. <code>data</code> only reads something that already exists and is managed elsewhere."<br>
Follow-up: "Why not declare that existing thing as a resource?" — Terraform does not know it yet, so apply would try to create a new one; to manage it you must import it.<br>
Common mistake: saying "data is a variable".</p>
<p><strong>2. (Intern → 1 year) "variable, local, output: what is the difference, and when do you use a local?"</strong><br>
Sample answer: "A variable is an input the caller can set. A local is computed inside and the caller cannot set it. An output hands a value out. I use a local when an expression repeats or is hard to read."<br>
Follow-up: "Why not make everything a variable?" — every variable is a knob someone can turn wrongly; a smaller interface is safer.<br>
Common mistake: writing <code>locals.x</code>.</p>
<p><strong>3. (1–2 years) "CI shows a green validate, yet apply fails. Why can that happen?"</strong><br>
Sample answer: "<code>validate</code> does not use real variable values, does not read state and does not ask the API. Meaningless values, missing permissions or an already taken name only show at plan or apply."<br>
Follow-up: "What would you add to catch it earlier?" — a plan on the pull request, <code>validation</code> on variables, a linter (a tool that scans for mistakes) such as tflint.<br>
Common mistake: treating validate as a dry run.</p>
<p><strong>4. (3+ years) "Design the type of a variable describing many services. List or map, any or object?"</strong><br>
Sample answer: "<code>map(object)</code> keyed by name: keys stay stable when entries are added or removed. A concrete type, no <code>any</code> on a public interface. <code>optional</code> only where the default is genuinely safe."<br>
Follow-up: "What is the weakness of object?" — extra attributes are silently discarded, so a typo in an optional attribute raises nothing.<br>
Common mistake: using a list and creating by position, so removing a middle element shifts everything after it.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Type out <code>hcl/base</code> and <code>hcl/app</code> and apply both (if you destroyed <code>app</code>, apply it again).</li>
<li>In <code>app/variables.tf</code>, change <code>memory_mb</code> of <code>api</code> to 768 and run <code>terraform plan</code>. Do not apply.</li>
<li>Restore 512. Add <code>cache = { port = 6379, public = false }</code> to <code>default</code> and plan. Switch to <code>public = true</code>, plan again and explain why one extra <code>~</code> appears.</li>
<li>Remove the <code>cache</code> line. Change <code>memory_mb</code> of <code>api</code> to <code>memroy_mb = 768</code>, plan, and find the number that gives the typo away. Fix it.</li>
<li>In <code>main.tf</code>, change <code>var.environment</code> to <code>var.enviroment</code>, run <code>fmt -check</code> then <code>validate</code>. Fix it. Finally run <code>terraform destroy</code> in <code>app</code>.</li>
</ol><p><strong>Done when:</strong> step 2 shows <code>Plan: 0 to add, 1 to change, 0 to destroy.</code> and total memory 1792 → 2048; step 3 shows <code>1 to add, 0 to change</code> first and <code>1 to add, 1 to change</code> second (that <code>~</code> is <code>terraform_data.proxy_config</code>: a public <code>cache</code> gets into <code>local.public_services</code>, so <code>proxy_lines</code> gains a line; the <code>urls</code> output gains <code>cache</code> too); step 4 shows total memory 1792 → 1536; in step 5 <code>fmt</code> is silent while <code>validate</code> reports <code>Reference to undeclared input variable</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Block</span><span class="v">A box with a type, labels and a body in braces.</span></div>
<div class="kv"><span class="k">Argument</span><span class="v">A name = value assignment inside a block.</span></div>
<div class="kv"><span class="k">Expression</span><span class="v">A piece of code that produces a value.</span></div>
<div class="kv"><span class="k">Interpolation</span><span class="v">Inserting a value into a string with &#36;{ }.</span></div>
<div class="kv"><span class="k">Type constraint</span><span class="v">Declares which type a field accepts, for example map(object).</span></div>
<div class="kv"><span class="k">Data source</span><span class="v">A data block: reads something existing without managing it.</span></div>
<div class="kv"><span class="k">Heredoc</span><span class="v">A multi-line string opened with &lt;&lt;EOT and closed with EOT.</span></div>
<div class="kv"><span class="k">Unknown value</span><span class="v">Shown as (known after apply) in a plan.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>HCL has only blocks and arguments; all <code>.tf</code> files in a folder are one configuration, and writing order is not running order.</li>
<li><code>variable</code> takes in, <code>data</code> reads, <code>locals</code> computes, <code>resource</code> creates, <code>output</code> returns.</li>
<li>Extra attributes in an <code>object</code> are silently dropped, so a misspelled optional attribute raises no error (a required one is still reported as missing): check the numbers in the plan.</li>
<li><code>==</code> does not convert types; <code>null</code> and lists cannot be interpolated; <code>&#36;&#36;{</code> keeps text literal.</li>
<li><code>fmt</code> mostly handles layout, <code>validate</code> handles consistency, real values are only tested by plan and apply.</li>
<li>Use <code>jsonencode</code> for structured data; never glue strings.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/syntax/configuration" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Configuration syntax</span><span class="lc-sub">The source definition of blocks, arguments, names and comments.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/type-constraints" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Type Constraints</span><span class="lc-sub">list, set, map, object, tuple, optional() and conversion rules, including discarded extra attributes.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/strings" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Strings and Templates</span><span class="lc-sub">Interpolation, heredoc, $&#36;{ and the ~ marker.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/validate" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">terraform validate</span><span class="lc-sub">What it checks, what it does not, and init -backend=false.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/style" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Terraform Style Guide</span><span class="lc-sub">File names, resource names and running fmt + validate before committing.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">terraform_remote_state</span><span class="lc-sub">The warning about access to the whole state, and other ways to share data.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Ngôn ngữ HCL</span>
<h2>HCL là một tờ khai có kiểu: mỗi block khai một thứ, mỗi giá trị có kiểu, và Terraform tự nối chúng lại</h2>
<p class="lead">Mở một repo Terraform lạ, bạn thấy <code>resource</code>, <code>data</code>, <code>variable</code>, <code>locals</code>, <code>output</code>, ngoặc nhọn và <code>&#36;{...}</code> khắp nơi. Học xong bài này bạn đọc được từng dòng, biết giá trị đi từ đâu tới đâu, đoán được kiểu của nó, và biết <code>fmt</code>, <code>validate</code> bắt được lỗi nào, bỏ lọt lỗi nào.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">11.3 — Biến, output và module</a>: một cấu hình có block <code>terraform</code>, <code>provider</code>, <code>resource</code>; <code>variable</code> là đầu vào, <code>output</code> là đầu ra, <code>locals</code> là giá trị tính sẵn; <code>fmt</code> sửa trình bày còn <code>validate</code> bắt tên block viết sai trước khi gọi AWS. Bài này không giảng lại vòng đời hay module. Nó đi vào chính <em>ngôn ngữ</em>: cú pháp, kiểu, biểu thức, chuỗi, và <em>giới hạn</em> của hai lệnh kiểm. Chưa học khoá đó vẫn theo được, vì mọi khái niệm đều giải thích tại chỗ.</p></div>
<p><strong>Cần có:</strong> Terraform 1.5 trở lên và thư mục <code>iac-lab</code> dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Không cần tài khoản cloud, không cần mạng. Output trong bài chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn; bản mới có thể in khác vài dòng. Bạn chuyển từ khoá AWS sang thì đọc nhanh <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">bài 2.1</a> trước.</p>

<h3>HCL là tờ khai: block là một mục, argument là một dòng đã điền</h3>
<p><strong>HCL</strong> (HashiCorp Configuration Language — ngôn ngữ cấu hình của HashiCorp) là ngôn ngữ trong các tệp đuôi <code>.tf</code>. Hãy hình dung tờ khai đăng ký tạm trú. Tờ khai chia thành từng mục ("Người khai", "Chỗ ở"). Trong mỗi mục có các dòng "tên ô = nội dung". Ô "năm sinh" chỉ nhận số. Bạn không viết "bước 1 làm gì, bước 2 làm gì"; bạn chỉ khai sự thật muốn có.</p>
<p>HCL chỉ có hai viên gạch:</p>
<ul>
<li><strong>Argument</strong> (đối số): gán một giá trị cho một tên, viết <code>tên = giá_trị</code>.</li>
<li><strong>Block</strong> (khối): một cái hộp chứa argument và block con. Nó có <em>loại</em>, không hoặc nhiều <em>nhãn</em> (label, chuỗi trong ngoặc kép), rồi thân nằm trong <code>{ }</code>.</li>
</ul>
<pre><code class="language-text">variable "services" {
  type    = set(string)
  default = ["web"]
}

resource "terraform_data" "service" { # loại block "resource" và 2 nhãn
  for_each = var.services             # argument (đối số)

  lifecycle {               # block con, không có "="
    prevent_destroy = false # argument nằm trong nó
  }

  input = { # argument có GIÁ TRỊ là một object
    port = 3000
  }
}</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">resource</span><span class="lz-v">Loại block. Nó quyết định phải có mấy nhãn.</span></div>
<div class="lz-layer"><span class="lz-k">"terraform_data"</span><span class="lz-v">Nhãn 1: kiểu tài nguyên, do Terraform hoặc provider định nghĩa.</span></div>
<div class="lz-layer"><span class="lz-k">"service"</span><span class="lz-v">Nhãn 2: tên bạn đặt. Địa chỉ là <code>terraform_data.service</code>; vì có <code>for_each</code>, từng bản là <code>terraform_data.service["web"]</code>.</span></div>
<div class="lz-layer"><span class="lz-k">{ … }</span><span class="lz-v">Thân: argument (có <code>=</code>) và block con (không có <code>=</code>).</span></div>
</div>
<p>Trong ví dụ có hai thứ sẽ học kỹ sau: <code>for_each</code> (tạo một bản cho mỗi phần tử) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a>, và <code>lifecycle</code> (quy tắc về vòng đời của tài nguyên) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>. Giờ chỉ cần nhìn hình dạng cú pháp của chúng.</p>
<p>Phân biệt <code>input = { … }</code> với <code>lifecycle { … }</code> là chỗ người mới hay vấp. Có dấu <code>=</code> nghĩa là "đây là một <em>giá trị</em>, tôi gán nó vào ô". Không có dấu <code>=</code> nghĩa là "đây là một <em>mục con</em> của tờ khai". Cái nào là cái nào do kiểu tài nguyên quy định, bạn không tự chọn được. Tra trong tài liệu của đúng kiểu tài nguyên.</p>
<p>Vài luật nhỏ cần biết ngay:</p>
<ul>
<li><strong>Tên</strong> (identifier) gồm chữ, số, gạch dưới, gạch nối, và không được bắt đầu bằng số. Quy ước của HashiCorp: dùng danh từ, nối bằng gạch dưới (<code>proxy_config</code>), không lặp kiểu vào tên.</li>
<li><strong>Ghi chú</strong> dùng <code>#</code> (kiểu nên dùng). <code>//</code> và <code>/* */</code> cũng chạy.</li>
<li><strong>Mọi tệp <code>.tf</code> trong cùng một thư mục được gộp thành một cấu hình.</strong> Tên tệp chỉ để người đọc dễ tìm. Thường chia <code>variables.tf</code>, <code>main.tf</code>, <code>outputs.tf</code>.</li>
<li><strong>Thứ tự viết không quyết định thứ tự chạy.</strong> Terraform nhìn xem ai tham chiếu ai rồi tự sắp.</li>
</ul>

<h3>Năm loại block bạn gặp mỗi ngày</h3>
<table>
<thead><tr><th>Block</th><th>Trả lời câu hỏi</th><th>Gọi lại bằng</th><th>Có tạo gì không?</th></tr></thead>
<tbody>
<tr><td><code>variable "x"</code></td><td>Người ngoài được chỉnh gì?</td><td><code>var.x</code></td><td>Không</td></tr>
<tr><td><code>locals { y = … }</code></td><td>Giá trị nào tính một lần, dùng nhiều lần?</td><td><code>local.y</code> (số ít)</td><td>Không</td></tr>
<tr><td><code>data "T" "n"</code></td><td>Cần đọc gì đã có sẵn?</td><td><code>data.T.n.thuộc_tính</code></td><td>Không, chỉ đọc</td></tr>
<tr><td><code>resource "T" "n"</code></td><td>Terraform phải tạo và quản gì?</td><td><code>T.n.thuộc_tính</code></td><td>Có</td></tr>
<tr><td><code>output "o"</code></td><td>Đưa gì ra cho người hoặc cấu hình khác?</td><td><code>module.m.o</code>, <code>terraform output o</code></td><td>Không</td></tr>
</tbody>
</table>
<p>Chú ý một chỗ lệch: block tên là <code>locals</code> (số nhiều) nhưng khi gọi viết <code>local.y</code> (số ít). Block <code>variable</code> thì gọi là <code>var.x</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">variable</span><span class="lz-t">Đầu vào</span><span class="lz-d">Mặc định, <code>-var</code>, tệp <code>.tfvars</code> (tệp chứa giá trị biến).</span></div>
<div class="lz-step"><span class="lz-k">data</span><span class="lz-t">Đọc thực tế</span><span class="lz-d">Lấy thông tin đã có, ví dụ địa chỉ IP do đội khác công bố.</span></div>
<div class="lz-step"><span class="lz-k">locals</span><span class="lz-t">Nhào nặn</span><span class="lz-d">Ghép tên, lọc danh sách, cộng tổng.</span></div>
<div class="lz-step"><span class="lz-k">resource</span><span class="lz-t">Tạo thật</span><span class="lz-d">Dùng các giá trị trên làm argument.</span></div>
<div class="lz-step"><span class="lz-k">output</span><span class="lz-t">Trả kết quả</span><span class="lz-d">In ra sau apply, hoặc cho module cha đọc.</span></div>
</div>
<p>Liên tưởng với Node.js: <code>variable</code> giống tham số hàm, <code>locals</code> giống <code>const</code>, <code>output</code> giống <code>return</code>. Khác một điểm lớn: không có dòng nào "chạy trước" vì nó đứng trên.</p>

<h3>Chạy thử từng bước: một cấu hình đủ cả năm loại</h3>
<p>Ta mô tả ba dịch vụ của LabFlow (đề tài đặt phòng lab): <code>web</code>, <code>api</code>, <code>db</code>. Thay cho tài nguyên thật là <code>terraform_data</code>, tài nguyên dựng sẵn chỉ ghi giá trị vào state (sổ ghi những gì Terraform đang quản). Có hai thư mục: <code>base</code> đóng vai "đội hạ tầng" công bố thông tin, <code>app</code> đọc thông tin đó.</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p hcl/base hcl/app
cd hcl</code></pre>
<p>Tệp <code>base/main.tf</code>:</p>
<pre><code class="language-text"># Coi như đội khác giữ cấu hình này. Nó chỉ công bố vài thông tin.
output "vps_ip" {
  value = "203.0.113.10"
}

output "zone_name" {
  value = "labflow.example"
}</code></pre>
<p>Tệp <code>app/variables.tf</code>. Phần <code>type</code> là "khuôn" của ô, mục sau giải thích kỹ:</p>
<pre><code class="language-text">variable "environment" {
  description = "Environment name, used as a prefix"
  type        = string
  default     = "dev"
}

variable "services" {
  description = "Services of the LabFlow site, keyed by name"
  type = map(object({
    port      = number
    public    = bool
    memory_mb = optional(number, 256)
  }))
  default = {
    web = { port = 3000, public = true }
    api = { port = 4000, public = true, memory_mb = 512 }
    db  = { port = 5432, public = false, memory_mb = 1024 }
  }
}</code></pre>
<p>Tệp <code>app/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# data: ĐỌC thứ đã có sẵn. Không tạo gì cả.
data "terraform_remote_state" "base" {
  backend = "local"

  config = {
    path = "&#36;{path.module}/../base/terraform.tfstate"
  }
}

# locals: đặt tên cho giá trị tính ra một lần, dùng lại khắp nơi.
locals {
  zone   = data.terraform_remote_state.base.outputs.zone_name
  vps_ip = data.terraform_remote_state.base.outputs.vps_ip
  prefix = "labflow-&#36;{var.environment}"

  public_services = { for name, s in var.services : name =&gt; s if s.public }
  total_memory_mb = sum([for s in var.services : s.memory_mb])
  proxy_lines     = [for name, s in local.public_services : "&#36;{name}.&#36;{local.zone} -&gt; 127.0.0.1:&#36;{s.port}"]
}

# resource: thứ Terraform tạo ra và từ đó chịu trách nhiệm.
resource "terraform_data" "service" {
  for_each = var.services

  input = {
    name      = "&#36;{local.prefix}-&#36;{each.key}"
    url       = each.value.public ? "https://&#36;{each.key}.&#36;{local.zone}" : null
    port      = each.value.port
    memory_mb = each.value.memory_mb
  }
}

resource "terraform_data" "proxy_config" {
  input = &lt;&lt;-EOT
    # generated for &#36;{local.prefix}
    &#36;{join("&#92;n", local.proxy_lines)}
    image: labflow-web:$&#36;{TAG}
  EOT
}</code></pre>
<p>Tệp <code>app/outputs.tf</code>:</p>
<pre><code class="language-text">output "urls" {
  description = "Address of each public service"
  value       = { for name, s in local.public_services : name =&gt; terraform_data.service[name].output.url }
}

output "dns_target" {
  value = local.vps_ip
}

output "total_memory_mb" {
  value = local.total_memory_mb
}

output "proxy_config" {
  value = terraform_data.proxy_config.output
}</code></pre>
<p>Đọc lướt một lượt: <code>for_each</code> tạo một bản cho mỗi khoá của map, và trong block đó <code>each.key</code> là tên dịch vụ, <code>each.value</code> là thông số của nó (học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a>). <code>path.module</code> là đường dẫn thư mục chứa tệp đang viết.</p>
<p>Chạy <code>base</code> trước để nó có state:</p>
<pre><code class="language-bash">cd base
terraform init
terraform apply          # đọc plan, gõ yes
cd ../app
terraform init
terraform validate
terraform plan</code></pre>
<div class="out">…
Changes to Outputs:
  + vps_ip    = "203.0.113.10"
  + zone_name = "labflow.example"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.

Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

Outputs:

vps_ip = "203.0.113.10"
zone_name = "labflow.example"</div>
<p><code>base</code> không tạo tài nguyên nào, chỉ ghi hai output vào state. Sang <code>app</code>:</p>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!

$ terraform validate
Success! The configuration is valid.</div>
<div class="out">$ terraform plan
data.terraform_remote_state.base: Reading...
data.terraform_remote_state.base: Read complete after 0s
…
  # terraform_data.service["api"] will be created
  + resource "terraform_data" "service" {
      + id     = (known after apply)
      + input  = {
          + memory_mb = 512
          + name      = "labflow-dev-api"
          + port      = 4000
          + url       = "https://api.labflow.example"
        }
      + output = (known after apply)
    }

  # terraform_data.service["db"] will be created
  + resource "terraform_data" "service" {
      + id     = (known after apply)
      + input  = {
          + memory_mb = 1024
          + name      = "labflow-dev-db"
          + port      = 5432
          + url       = null
        }
      + output = (known after apply)
    }
…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + dns_target      = "203.0.113.10"
  + proxy_config    = (known after apply)
  + total_memory_mb = 1792
  + urls            = {
      + api = (known after apply)
      + web = (known after apply)
    }</div>
<p>Đọc plan này như đọc kết quả tính của chương trình:</p>
<ul>
<li>Dòng đầu: <code>data</code> được <strong>đọc ngay lúc plan</strong>, nhờ vậy <code>dns_target</code> đã có giá trị thật.</li>
<li><code>db</code> có <code>url = null</code> vì <code>public = false</code>.</li>
<li><code>total_memory_mb = 1792</code> tính được ngay: 256 (mặc định của <code>web</code>) + 512 + 1024.</li>
<li><code>(known after apply)</code> nghĩa là "chưa biết, làm xong mới có". Ở đây là <code>id</code> và <code>output</code> của tài nguyên chưa tồn tại.</li>
</ul>
<pre><code class="language-bash">terraform apply          # đọc plan, gõ yes
terraform state list</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

dns_target = "203.0.113.10"
proxy_config = &lt;&lt;EOT
# generated for labflow-dev
api.labflow.example -&gt; 127.0.0.1:4000
web.labflow.example -&gt; 127.0.0.1:3000
image: labflow-web:&#36;{TAG}

EOT
total_memory_mb = 1792
urls = {
  "api" = "https://api.labflow.example"
  "web" = "https://web.labflow.example"
}</div>
<div class="out">$ terraform state list
data.terraform_remote_state.base
terraform_data.proxy_config
terraform_data.service["api"]
terraform_data.service["db"]
terraform_data.service["web"]</div>
<p>Dòng <code>data.…</code> có tiền tố <code>data.</code>: Terraform nhớ nó đã đọc gì, nhưng không "sở hữu" nó. Destroy cấu hình <code>app</code> không đụng tới <code>base</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">base: output zone_name, vps_ip</div><div class="lz-nsub">Nằm trong state của cấu hình base.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">data.terraform_remote_state.base + var.services</div><div class="lz-nsub">Một cái đọc từ ngoài, một cái là đầu vào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">local.zone, local.prefix, local.public_services</div><div class="lz-nsub">Ghép và lọc.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.service, terraform_data.proxy_config</div><div class="lz-nsub">Thứ được tạo.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">output urls, dns_target, total_memory_mb</div><div class="lz-nsub">Thứ đưa ra ngoài.</div></div></div>
</div>
<div class="callout danger"><p><strong>Cẩn thận với <code>terraform_remote_state</code>.</strong> Nó chỉ cho bạn thấy output của module gốc, nhưng theo tài liệu Terraform, ai đủ quyền đọc output đó thì cũng đọc được <em>toàn bộ</em> state, trong đó có thể có mật khẩu dạng rõ. Ở đây dùng nó vì là data source (nguồn dữ liệu) chạy được không cần mạng. Ở dự án thật, ưu tiên công bố riêng những giá trị cần chia sẻ. Chuyện này học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>.</p></div>

<h3>Kiểu dữ liệu: ô nào nhận gì</h3>
<p>Mỗi giá trị trong HCL có một <strong>kiểu</strong> (type). Ba kiểu đơn: <code>string</code> (chuỗi), <code>number</code> (số), <code>bool</code> (đúng/sai). Còn lại là các kiểu gom nhiều giá trị:</p>
<table>
<thead><tr><th>Kiểu</th><th>Là gì</th><th>Liên tưởng</th><th>Lấy phần tử</th></tr></thead>
<tbody>
<tr><td><code>list(string)</code></td><td>Dãy có thứ tự, cùng kiểu, cho phép trùng</td><td>Hàng người xếp theo số</td><td><code>x[0]</code></td></tr>
<tr><td><code>set(string)</code></td><td>Tập không thứ tự, không trùng</td><td>Chùm chìa khoá</td><td>Không lấy theo vị trí</td></tr>
<tr><td><code>map(number)</code></td><td>Khoá → giá trị, mọi giá trị cùng kiểu; khoá tự đặt</td><td>Danh bạ</td><td><code>x["api"]</code></td></tr>
<tr><td><code>object({…})</code></td><td>Các thuộc tính cố định tên, mỗi cái một kiểu riêng</td><td>Mẫu đơn in sẵn ô</td><td><code>x.port</code></td></tr>
<tr><td><code>tuple([…])</code></td><td>Dãy dài cố định, mỗi vị trí một kiểu</td><td>Khay cơm chia ngăn</td><td><code>x[0]</code></td></tr>
</tbody>
</table>
<p>Với Node.js, <code>map</code> gần với <code>Record&lt;string, T&gt;</code>, <code>object</code> gần với một <code>interface</code> của TypeScript. Khai <code>map(object({…}))</code> như biến <code>services</code> là "danh bạ, mỗi mục điền cùng một mẫu đơn". <code>optional(number, 256)</code> là ô không bắt buộc, bỏ trống thì nhận 256.</p>
<p>Bạn cũng sẽ gặp <code>any</code> ở chỗ khai kiểu. <code>any</code> = để Terraform tự suy ra kiểu từ giá trị truyền vào; mất khả năng chặn dữ liệu sai hình dạng, nên tránh dùng cho biến người khác truyền vào.</p>
<p>Muốn hỏi kiểu của bất cứ thứ gì, dùng <strong><code>terraform console</code></strong>: chỗ gõ thử biểu thức, giống REPL của Node. Chạy trong thư mục <code>app</code>, gõ từng dòng sau dấu <code>&gt;</code>, thoát bằng <code>exit</code>. Hàm <code>type()</code> chỉ dùng được trong console.</p>
<pre><code class="language-bash">terraform console</code></pre>
<div class="out">&gt; type(["web", "api"])
tuple([
    string,
    string,
])

&gt; type(toset(["web", "api", "web"]))
set(string)

&gt; toset(["web", "api", "web"])
toset([
  "api",
  "web",
])

&gt; type({port = 4000, public = true})
object({
    port: number,
    public: bool,
})

&gt; type(var.services)
map(
    object({
        memory_mb: number,
        port: number,
        public: bool,
    }),
)

&gt; keys(var.services)
tolist([
  "api",
  "db",
  "web",
])</div>
<p>Ba điều đáng nhớ từ output trên:</p>
<ul>
<li>Viết <code>["web", "api"]</code> thì Terraform hiểu là <code>tuple</code>, chưa phải <code>list</code>. Khi gán vào ô khai <code>list(string)</code> nó mới đổi sang. <code>{…}</code> cũng vậy: tự nhiên là <code>object</code>, gán vào ô <code>map(…)</code> thì thành map.</li>
<li><code>toset</code> bỏ phần tử trùng.</li>
<li><code>keys()</code> của một map trả về theo thứ tự chữ cái (<code>api, db, web</code>), không theo thứ tự bạn viết.</li>
</ul>
<p><strong><code>null</code></strong> nghĩa là "không có giá trị". Gán một argument bằng <code>null</code> thì Terraform coi như bạn không viết argument đó. Đây là cách viết "chỉ đặt khi cần": <code>comment = var.note != "" ? var.note : null</code>.</p>

<h3>Biểu thức: tính ra giá trị ngay trong tờ khai</h3>
<p><strong>Biểu thức</strong> (expression) là bất cứ thứ gì đứng bên phải dấu <code>=</code> và tính ra được một giá trị. Hay gặp:</p>
<ul>
<li>Tham chiếu: <code>var.services["api"].port</code>, <code>local.zone</code>.</li>
<li>Phép tính và so sánh: <code>+ - * / %</code>, <code>== != &lt; &gt;</code>, <code>&amp;&amp; || !</code>.</li>
<li>Điều kiện: <code>đk ? nếu_đúng : nếu_sai</code>.</li>
<li>Vòng <code>for</code> trong biểu thức: <code>[ for … ]</code> ra một dãy, <code>{ for … : khoá =&gt; giá_trị }</code> ra một map; thêm <code>if</code> để lọc. Giống <code>filter</code> rồi <code>map</code> của JavaScript.</li>
<li>Hàm dựng sẵn: <code>upper</code>, <code>join</code>, <code>format</code>, <code>lookup</code>, <code>try</code>, <code>sum</code>… HCL không cho bạn tự viết hàm trong cấu hình như ở JavaScript.</li>
<li><strong>Splat</strong> <code>[*]</code> (lấy cùng một thuộc tính của mọi phần tử): <code>var.list_of_objects[*].port</code> tương đương <code>[for s in var.list_of_objects : s.port]</code>. Dùng cho list, set, tuple. Với map (hoặc resource dùng <code>for_each</code>) thì viết <code>values(x)[*].attr</code> hoặc <code>for</code>.</li>
</ul>
<div class="out">&gt; var.services["api"].port
4000

&gt; "5" + 1
6

&gt; "5" == 5
false

&gt; tonumber("5") == 5
true

&gt; tonumber("abc")

Error: Invalid function argument

  on &lt;console-input&gt; line 1:
  (source code not available)

Invalid value for "v" parameter: cannot convert "abc" to number; given string
must be a decimal representation of a number.

&gt; [for name, s in var.services : upper(name) if s.public]
[
  "API",
  "WEB",
]

&gt; format("%s:%d", "api", 4000)
"api:4000"

&gt; lookup({web = 3000}, "cache", 6379)
6379

&gt; try(var.services["cache"].port, 6379)
6379</div>
<p>Thử splat trong console. <code>var.services</code> là map, nên phải bọc <code>values()</code> để lấy ra dãy các giá trị (xếp theo khoá: <code>api, db, web</code>):</p>
<div class="out">&gt; values(var.services)[*].port
tolist([
  4000,
  5432,
  3000,
])

&gt; [for s in values(var.services) : s.port]
[
  4000,
  5432,
  3000,
]</div>
<p>Quên <code>values()</code> thì Terraform đi tìm khoá tên <code>port</code> trong map và báo lỗi:</p>
<div class="out">&gt; var.services[*].port

Error: Missing map element

  on &lt;console-input&gt; line 1:
  (source code not available)

This map does not have an element with the key "port".</div>
<p>Terraform <strong>tự đổi kiểu</strong> (type conversion) khi chắc chắn: chuỗi <code>"5"</code> đem cộng thì thành số 5. Nhưng toán tử <code>==</code> <strong>không đổi kiểu</strong>: một chuỗi và một số luôn khác nhau, nên <code>"5" == 5</code> ra <code>false</code>. Muốn so thì đổi trước bằng <code>tonumber</code>.</p>
<p><code>lookup</code> lấy một khoá của map và trả giá trị dự phòng nếu thiếu. <code>try</code> thử biểu thức đầu, lỗi thì dùng biểu thức sau. Đừng bọc <code>try</code> khắp nơi: nó che luôn cả lỗi gõ sai mà bạn đáng ra nên thấy.</p>

<h3>Chuỗi nội suy, heredoc và dấu $$ cứu mạng</h3>
<p><strong>Nội suy</strong> (interpolation) là chèn giá trị vào giữa chuỗi bằng <code>&#36;{ … }</code>, giống template literal của JavaScript nhưng dùng ngoặc kép: <code>"labflow-&#36;{var.environment}"</code>. Chỉ có giá trị đơn mới chèn được:</p>
<div class="out">&gt; "url: &#36;{null}"

Error: Invalid template interpolation value

  on &lt;console-input&gt; line 1:
  (source code not available)

The expression result is null. Cannot include a null value in a string
template.

&gt; "hosts: &#36;{["web", "api"]}"

Error: Invalid template interpolation value

  on &lt;console-input&gt; line 1:
  (source code not available)

Cannot include the given value in a string template: string required.

&gt; "hosts: &#36;{join(", ", ["web", "api"])}"
"hosts: web, api"</div>
<p><code>null</code> không chèn được vào chuỗi. Danh sách cũng không: phải nối bằng <code>join</code>.</p>
<p><strong>Heredoc</strong> là cách viết chuỗi nhiều dòng, mở bằng <code>&lt;&lt;-EOT</code> và đóng bằng <code>EOT</code>. Có dấu <code>-</code> thì Terraform tìm dòng thụt ít nhất và cắt đúng chừng đó dấu cách ở mọi dòng, nên bạn thụt lề cho đẹp mà nội dung không bị thụt theo. Xem kết quả của <code>proxy_config</code>:</p>
<pre><code class="language-bash">terraform output urls
terraform output -raw proxy_config</code></pre>
<div class="out">$ terraform output urls
{
  "api" = "https://api.labflow.example"
  "web" = "https://web.labflow.example"
}

$ terraform output -raw proxy_config
# generated for labflow-dev
api.labflow.example -&gt; 127.0.0.1:4000
web.labflow.example -&gt; 127.0.0.1:3000
image: labflow-web:&#36;{TAG}</div>
<p>Dòng cuối là điểm mấu chốt. Trong mã ta viết <code>&#36;&#36;{TAG}</code>, kết quả ra <code>&#36;{TAG}</code>. Hai dấu <code>$</code> nghĩa là "để nguyên, đừng nội suy". Bạn cần nó mỗi khi sinh tệp có cú pháp <code>&#36;{…}</code> riêng: Docker Compose, script shell, workflow CI. Tương tự, <code>%%{</code> cho ra <code>%{</code> nguyên văn.</p>
<p>HCL còn có <strong>chỉ thị mẫu</strong> (template directive) <code>%{ if … }</code> và <code>%{ for … }</code> để lặp ngay trong chuỗi, kèm dấu <code>~</code> để bỏ khoảng trắng thừa. Khi trộn với heredoc thụt lề, kết quả dễ khác bạn tưởng, nên in thử bằng console hoặc <code>plan</code>. Bài này dùng <code>join</code> vì dễ đoán hơn. Còn nếu đích là JSON hay YAML, đừng ghép chuỗi: dùng <code>jsonencode</code> / <code>yamlencode</code> (lý do ở mục "Góc kẻ xấu").</p>

<h3>Đổi một giá trị, plan lại, đọc dấu ~</h3>
<p>Tăng RAM của <code>api</code> từ 512 lên 768 mà không sửa tệp, bằng cờ <code>-var</code> (truyền giá trị biến ngay trên dòng lệnh). Biến kiểu map phải truyền <em>cả map</em>, không vá được một khoá:</p>
<pre><code class="language-bash">terraform plan -var 'services={web={port=3000,public=true},api={port=4000,public=true,memory_mb=768},db={port=5432,public=false,memory_mb=1024}}'</code></pre>
<div class="out">$ terraform plan -var 'services={web={port=3000,public=true},api={port=4000,public=true,memory_mb=768},db={port=5432,public=false,memory_mb=1024}}'
…
  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "36f0a457-5efd-ed1a-e261-d0a2affd9404"
      ~ input  = {
          ~ memory_mb = 512 -&gt; 768
            name      = "labflow-dev-api"
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - memory_mb = 512
          - name      = "labflow-dev-api"
          - port      = 4000
          - url       = "https://api.labflow.example"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.

Changes to Outputs:
  ~ total_memory_mb = 1792 -&gt; 2048
  ~ urls            = {
      ~ api = "https://api.labflow.example" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }</div>
<p>Chỉ <code>api</code> mang dấu <code>~</code> (sửa tại chỗ). Hai output phụ thuộc đổi theo: tổng RAM 1792 → 2048. Bạn không viết dòng nào để "cập nhật tổng"; Terraform tự tính lại vì nó tham chiếu.</p>
<p>Giờ gõ sai tên thuộc tính: <code>memroy_mb</code> thay cho <code>memory_mb</code>, định đặt 2048.</p>
<pre><code class="language-bash">terraform plan -var 'services={web={port=3000,public=true},api={port=4000,public=true,memroy_mb=2048},db={port=5432,public=false,memory_mb=1024}}'</code></pre>
<div class="out">…
  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "36f0a457-5efd-ed1a-e261-d0a2affd9404"
      ~ input  = {
          ~ memory_mb = 512 -&gt; 256
            name      = "labflow-dev-api"
            # (2 unchanged attributes hidden)
        }
…
Plan: 0 to add, 1 to change, 0 to destroy.

Changes to Outputs:
  ~ total_memory_mb = 1792 -&gt; 1536
  ~ urls            = {
      ~ api = "https://api.labflow.example" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ sai tên thuộc tính tuỳ chọn (optional) trong object, Terraform im lặng bỏ qua.</strong> Không lỗi, không cảnh báo. Bạn định tăng RAM lên 2048 nhưng plan lại <em>giảm</em> từ 512 xuống 256. Lý do: khi đổi một giá trị sang kiểu <code>object</code>, thuộc tính thừa bị bỏ đi; <code>memory_mb</code> thành "thiếu" và nhận mặc định của <code>optional</code>. Cách tránh: đọc plan và đối chiếu <em>đúng con số</em> bạn định đổi, không chỉ nhìn "1 to change". Hạn chế đặt mặc định cho thuộc tính quan trọng, vì thuộc tính bắt buộc thì vẫn bị báo thiếu: gõ <code>prot</code> thay cho <code>port</code>, <code>plan</code> dừng với <code>attribute "port" is required</code>.</p></div>
<div class="out">$ terraform plan -var 'services={web={prot=3000,public=true}}'
…
Error: Invalid value for input variable

  on variables.tf line 7:
   7: variable "services" {

Unsuitable value for var.services set using -var="services=...": element
"web": attribute "port" is required.</div>

<h3>fmt và validate: hai lớp kiểm rẻ nhất</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">fmt</span><span class="lz-t">Trình bày</span><span class="lz-d">Chủ yếu căn lề, dóng dấu <code>=</code>. Không cần init.</span></div>
<div class="lz-step"><span class="lz-k">validate</span><span class="lz-t">Đúng ngữ pháp và nhất quán</span><span class="lz-d">Tên tham chiếu, tên argument, kiểu viết sẵn trong mã. Cần init trước.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">Đúng với giá trị và state lần này</span><span class="lz-d">Kiểm biến truyền vào, đọc data source, tính thay đổi.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Đúng với thế giới thật</span><span class="lz-d">API của nền tảng mới là người phán cuối.</span></div>
</div>
<p><strong><code>terraform fmt</code></strong> (format — định dạng) viết lại tệp theo kiểu chuẩn, giống Prettier. Tạo thư mục mới <code>iac-lab/messy</code> với tệp <code>main.tf</code> cố ý lộn xộn:</p>
<pre><code class="language-text">resource "terraform_data" "note"   {
input={
   owner="cuong"
      purpose =    "fmt demo"
}
    triggers_replace=var.version_label
}
variable "version_label" {
default="v1"
      type=string
}</code></pre>
<pre><code class="language-bash">terraform fmt -check -diff   # chỉ kiểm và cho xem khác biệt, không ghi
terraform fmt                # ghi đè tệp, in tên tệp đã sửa
terraform fmt -check</code></pre>
<div class="out">$ terraform fmt -check -diff
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,11 +1,11 @@
-resource "terraform_data" "note"   {
-input={
-   owner="cuong"
-      purpose =    "fmt demo"
+resource "terraform_data" "note" {
+  input = {
+    owner   = "cuong"
+    purpose = "fmt demo"
+  }
+  triggers_replace = var.version_label
 }
-    triggers_replace=var.version_label
-}
 variable "version_label" {
-default="v1"
-      type=string
+  default = "v1"
+  type    = string
 }
[exit 3]

$ terraform fmt
main.tf
[exit 0]

$ terraform fmt -check

[exit 0]</div>
<p><code>-check</code> trả mã thoát (con số chương trình trả về khi kết thúc) khác 0 nếu còn tệp chưa chuẩn; trên bản 1.5.7 ở đây là 3. CI dùng chính mã này để chặn PR. Thêm <code>-recursive</code> để đi vào thư mục con. Để ý <code>fmt</code> chủ yếu sửa khoảng trắng, thỉnh thoảng chuẩn hoá cách viết cũ (như bỏ <code>"&#36;{…}"</code> thừa); nó không thêm dòng trống giữa hai block ở ví dụ này, không đảo <code>default</code> và <code>type</code>, và không kiểm cấu hình đúng hay sai (chỉ cần đọc được cú pháp).</p>
<p>Ví dụ về chuẩn hoá cách viết cũ, chạy trên một tệp thử khác:</p>
<div class="out">$ terraform fmt -diff
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,7 +1,7 @@
 variable "a" {
-  type = "list"
+  type = list(string)
 }
-variable b {}
+variable "b" {}
 output "c" {
-  value = "&#36;{var.b}"
+  value = var.b
 }</div>
<p><strong><code>terraform validate</code></strong> (kiểm tính hợp lệ). Thư mục <code>iac-lab/refs</code> có ba lỗi rất thường gặp:</p>
<pre><code class="language-text">variable "environment" {
  type    = string
  default = "dev"
}

resource "terraform_data" "a" {
  input = "labflow-&#36;{var.enviroment}"
}

resource "terraform_data" "b" {
  inptu = "typo in the argument name"
}

resource "terraform_data" "c" {
  input {
    port = 3000
  }
}</code></pre>
<pre><code class="language-bash">terraform fmt -check
terraform init
terraform validate</code></pre>
<div class="out">$ terraform fmt -check

[exit 0]

$ terraform validate

Error: Reference to undeclared input variable

  on main.tf line 7, in resource "terraform_data" "a":
   7:   input = "labflow-&#36;{var.enviroment}"

An input variable with the name "enviroment" has not been declared. Did you
mean "environment"?

Error: Unsupported argument

  on main.tf line 11, in resource "terraform_data" "b":
  11:   inptu = "typo in the argument name"

An argument named "inptu" is not expected here. Did you mean "input"?

Error: Unsupported block type

  on main.tf line 15, in resource "terraform_data" "c":
  15:   input {

Blocks of type "input" are not expected here. Did you mean to define argument
"input"? If so, use the equals sign to assign it a value.
[exit 1]</div>
<p><code>fmt</code> cho qua cả ba (mã thoát 0): trình bày đẹp không có nghĩa là đúng. <code>validate</code> chỉ đúng tệp, đúng dòng, còn gợi ý tên bạn định gõ. Lỗi thứ ba là nhầm argument với block ở đầu bài.</p>
<p>Thiếu một dấu <code>}</code> thì ngay <code>fmt</code> cũng không đọc nổi tệp:</p>
<div class="out">$ terraform fmt

Error: Unclosed configuration block

  on main.tf line 1, in resource "terraform_data" "a":
   1: resource "terraform_data" "a" {

There is no closing brace for this block before the end of the file. This may
be caused by incorrect brace nesting elsewhere in this file.
[exit 2]</div>
<p>Và vì mọi tệp <code>.tf</code> được gộp làm một, khai trùng tên ở hai tệp khác nhau là lỗi (<code>main.tf</code> và <code>web.tf</code> cùng có <code>terraform_data.web</code>):</p>
<div class="out">$ terraform init
…
Error: Duplicate resource "terraform_data" configuration

  on web.tf line 1:
   1: resource "terraform_data" "web" {

A terraform_data resource named "web" was already declared at main.tf:1,1-32.
Resource names must be unique per type in each module.</div>

<h3>validate xanh chưa có nghĩa là đúng</h3>
<p><code>validate</code> kiểm cấu hình mà không quan tâm bạn sẽ truyền biến gì và state đang có gì. Tài liệu Terraform nói rõ nó không kiểm dịch vụ từ xa. Quay lại thư mục <code>app</code>:</p>
<div class="out">$ terraform validate
Success! The configuration is valid.
[exit 0]</div>
<p>Truyền chữ vào ô số thì <code>plan</code> mới chặn:</p>
<div class="out">…
$ terraform plan -var 'services={web={port="abc",public=true},api={port=4000,public=true,memory_mb=512},db={port=5432,public=false,memory_mb=1024}}'
…
Error: Invalid value for input variable

  on variables.tf line 7:
   7: variable "services" {

Unsuitable value for var.services set using -var="services=...": a number is
required.
[exit 1]</div>
<p>Thiếu thuộc tính bắt buộc cũng bị chặn ở <code>plan</code>:</p>
<div class="out">…
$ terraform plan -var 'services={web={public=true},api={port=4000,public=true,memory_mb=512},db={port=5432,public=false,memory_mb=1024}}'
…
Error: Invalid value for input variable

  on variables.tf line 7:
   7: variable "services" {

Unsuitable value for var.services set using -var="services=...": element
"web": attribute "port" is required.
[exit 1]</div>
<p>Còn cổng 99999 (cổng TCP chỉ tới 65535) thì lọt hết, vì nó đúng là một số:</p>
<div class="out">…
$ terraform plan -var 'services={web={port=99999,public=true},api={port=4000,public=true,memory_mb=512},db={port=5432,public=false,memory_mb=1024}}'
…
          - web.labflow.example -&gt; 127.0.0.1:3000
          + web.labflow.example -&gt; 127.0.0.1:99999
…
          ~ port      = 3000 -&gt; 99999
…
Plan: 0 to add, 2 to change, 0 to destroy.</div>
<table>
<thead><tr><th>Lỗi</th><th>fmt</th><th>validate</th><th>plan</th></tr></thead>
<tbody>
<tr><td>Lề lộn xộn</td><td>Bắt và sửa</td><td>Không quan tâm</td><td>Không quan tâm</td></tr>
<tr><td>Thiếu ngoặc</td><td>Bắt</td><td>Bắt</td><td>Bắt</td></tr>
<tr><td>Gõ sai tên biến, tên argument</td><td>Lọt</td><td>Bắt</td><td>Bắt</td></tr>
<tr><td>Sai kiểu trong giá trị truyền bằng <code>-var</code></td><td>Lọt</td><td>Lọt</td><td>Bắt</td></tr>
<tr><td>Gõ sai tên thuộc tính <em>tuỳ chọn</em> (optional) trong object</td><td>Lọt</td><td>Lọt</td><td>Lọt, chỉ người đọc plan thấy</td></tr>
<tr><td>Đúng kiểu, sai nghĩa (cổng 99999)</td><td>Lọt</td><td>Lọt</td><td>Lọt, trừ khi có luật <code>validation</code></td></tr>
</tbody>
</table>
<p>Dòng "thuộc tính tuỳ chọn" không áp dụng cho thuộc tính bắt buộc: thuộc tính bắt buộc thì vẫn bị báo thiếu.</p>
<p>Gõ sai <code>memroy_mb</code> ngay trong <code>default</code> của <code>variables.tf</code> cũng vậy: máy soạn đã thử và <code>validate</code> vẫn báo thành công.</p>
<p>Muốn chặn cổng 99999 phải tự viết luật bằng block <code>validation</code> trong <code>variable</code>, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">bài 3.1</a>. Bài học này giống chuyện thật của cuongthai.com ngày 18/08/2026: ảnh backend dựng nhầm Dockerfile, build xanh, đẩy xanh, tráo xanh, rồi API chết 502 khoảng bảy phút. <em>Mỗi cửa kiểm chỉ chứng minh đúng điều nó kiểm.</em></p>
<p>Kết thúc phần chạy, dọn bằng <code>terraform destroy</code> trong <code>app</code>:</p>
<div class="out">…
Destroy complete! Resources: 4 destroyed.</div>

<h3>Góc kẻ xấu: ghép chuỗi để tạo JSON</h3>
<p>Nhiều tài nguyên nhận JSON dưới dạng chuỗi (chính sách quyền, cấu hình). Nếu bạn ghép bằng nội suy và giá trị đến từ người khác (một biến trong PR, tên do khách tự đặt), người đó có thể "đóng ngoặc kép" rồi chèn thêm trường. Thư mục <code>iac-lab/inject</code>:</p>
<pre><code class="language-text">variable "display_name" {
  type    = string
  default = "an&#92;", &#92;"role&#92;": &#92;"admin"
}

output "glued_by_hand" {
  value = "{&#92;"user&#92;": &#92;"&#36;{var.display_name}&#92;", &#92;"role&#92;": &#92;"viewer&#92;"}"
}

output "glued_other_order" {
  value = "{&#92;"role&#92;": &#92;"viewer&#92;", &#92;"user&#92;": &#92;"&#36;{var.display_name}&#92;"}"
}

output "encoded" {
  value = jsonencode({ role = "viewer", user = var.display_name })
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply          # chỉ có output, gõ yes
terraform output -raw glued_by_hand
terraform output -raw glued_other_order
terraform output -raw encoded</code></pre>
<div class="out">$ terraform output -raw glued_by_hand
{"user": "an", "role": "admin", "role": "viewer"}

$ terraform output -raw glued_other_order
{"role": "viewer", "user": "an", "role": "admin"}

$ terraform output -raw encoded
{"role":"viewer","user":"an&#92;", &#92;"role&#92;": &#92;"admin"}</div>
<p>Hai chuỗi ghép tay giờ có <strong>hai</strong> trường <code>role</code>. Đọc ba chuỗi bằng <code>JSON.parse</code> của Node thì trường trùng đứng sau thắng:</p>
<div class="out">glued_by_hand      role = "viewer"
glued_other_order  role = "admin"
encoded            role = "viewer"</div>
<p>Ở thứ tự thứ hai, người chỉ được đặt tên hiển thị đã tự phong mình làm <code>admin</code>. Bản <code>jsonencode</code> thoát ký tự đúng, nên cả đoạn phá hoại vẫn chỉ là một cái tên kỳ cục. Phòng: dùng <code>jsonencode</code>/<code>yamlencode</code> cho mọi dữ liệu có cấu trúc, và review kỹ chỗ nào nội suy giá trị từ bên ngoài. Đây cùng họ với SQL injection bạn đã biết khi dùng Prisma và PostgreSQL.</p>

<h3>Cùng cú pháp đó với Cloudflare</h3>
<p>Mọi thứ vừa học dùng nguyên cho tài nguyên thật. Chỉ kiểu tài nguyên và tên argument đổi. Tạo thư mục <code>iac-lab/hcl-cloudflare</code> với tệp <code>main.tf</code> khai một map bản ghi DNS, có thuộc tính tuỳ chọn <code>proxied</code> (cho đi qua proxy của Cloudflare hay không):</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "records" {
  type = map(object({
    type    = string
    content = string
    proxied = optional(bool, false)
  }))
  default = {
    app = { type = "A", content = "203.0.113.10", proxied = true }
    api = { type = "A", content = "203.0.113.10" }
  }
}

resource "cloudflare_dns_record" "site" {
  for_each = var.records

  zone_id = var.zone_id
  name    = "&#36;{each.key}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = 1
}</code></pre>
<pre><code class="language-bash">terraform fmt -check
read -rs CLOUDFLARE_API_TOKEN      # dán token, Enter; màn hình không hiện gì
export CLOUDFLARE_API_TOKEN
export LAB_ZONE=ten-mien-thu LAB_HOST=IP_VM     # tên miền THỬ và IP riêng của VM ở bài 0.1
export TF_VAR_zone_name="$LAB_ZONE"             # zone được kiểm và zone đem dùng là một
export TF_VAR_zone_id="..."                     # ID của zone THỬ
terraform init
terraform validate
../preflight.sh &amp;&amp; terraform plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider Cloudflare và không có tài khoản) — trên máy bạn, cần thấy:</strong> <code>init</code> cài <code>cloudflare/cloudflare</code> 5.30.0, <code>validate</code> báo hợp lệ, <code>plan</code> đề nghị tạo hai bản ghi và không sửa hay xoá gì. Đạt khi dòng tổng chỉ có "add". Cả tệp mới được kiểm bằng <code>terraform fmt -check</code>; riêng khối <code>validation</code> đã chạy thử tách riêng trên 1.5.7 và chặn được <code>cuongthai.com</code>. Chỉ dùng zone thử và token phạm vi hẹp như <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>; Lệnh cuối chạy lại <code>preflight.sh</code> của bài đó (nằm ở <code>iac-lab/</code>); <code>plan</code> chỉ chạy khi script không báo STOP. Script đòi cả <code>LAB_ZONE</code> lẫn <code>LAB_HOST</code> dù tệp này không dùng VM, và chỉ kiểm giá trị trong các biến môi trường của nó: nó không đọc <code>TF_VAR_zone_name</code> (vì vậy ta gán biến này từ <code>LAB_ZONE</code>) và <strong>không kiểm <code>zone_id</code></strong>, nên hãy tự đối chiếu ID với zone thử. Khối <code>validation</code> trong tệp chặn thêm một lần; đổi <code>cuongthai.com</code> thành tên miền thật <em>của bạn</em>. Từng argument học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a>.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu đổi tên <code>"service"</code> thành <code>"svc"</code> cho gọn?</strong> Địa chỉ đổi, Terraform hiểu là xoá cái cũ, tạo cái mới. Phải khai block <code>moved</code>, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</li>
<li><strong>Nếu hai local tham chiếu vòng nhau?</strong> Terraform không biết tính cái nào trước và báo lỗi vòng phụ thuộc (cycle). Đọc ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">bài 3.3</a>.</li>
<li><strong>Nếu chuyển một block từ <code>main.tf</code> sang tệp khác cùng thư mục?</strong> Không có gì đổi, vì các tệp được gộp. Chuyển sang <em>thư mục con</em> thì khác: đó là module khác.</li>
<li><strong>Nếu biến chứa mật khẩu?</strong> Có <code>sensitive = true</code> để che trên màn hình, nhưng giá trị vẫn nằm dạng rõ trong state. Chi tiết ở bài 3.1.</li>
</ul>

<h3>cuongthai.com: đang làm gì, và khi nào mới đáng</h3>
<div class="note-ct"><p>cuongthai.com mô tả các dịch vụ trên VPS bằng Docker Compose và deploy bằng script. Tệp Compose đã là một "tờ khai" cho phần chạy container, và không cần chép nó sang HCL. HCL đáng dùng cho phần Compose không mô tả được: bản ghi DNS, bucket R2, cấu hình Cloudflare, tức những thứ đang bấm tay trên bảng điều khiển.</p></div>
<p>Biến kiểu <code>map(object(…))</code>, <code>locals</code> hay vòng <code>for</code> chỉ đáng khi có thứ lặp lại. Với hai bản ghi DNS cố định, viết thẳng hai block còn dễ đọc hơn một map cộng một vòng lặp. Khi có ba môi trường và mười bản ghi giống khuôn thì map bắt đầu trả công.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing, tuần đầu bạn hay nhận lại Terraform người khác viết. Cách đọc:</p>
<ol>
<li>Mở <code>variables.tf</code> trước: biết cấu hình này cho chỉnh gì. Rồi <code>outputs.tf</code>: nó đưa ra gì. Sau cùng mới tới <code>main.tf</code>.</li>
<li>Gặp biểu thức khó, đừng đoán: mở <code>terraform console</code>, gõ từng mảnh. Console đọc state thật, nên chỉ chạy khi bạn được cấp quyền đọc state đó.</li>
<li>Trước khi commit chạy <code>terraform fmt -recursive</code> và <code>terraform validate</code>, đúng như hướng dẫn kiểu viết của HashiCorp. CI chạy lại với <code>-check</code>.</li>
<li>Gửi PR kèm bản plan. Người review so con số trong plan với mô tả thay đổi. Không sửa tay trên console của nền tảng.</li>
</ol>
<p>Kiểm trong CI mà không cần quyền vào nơi cất state thì dùng <code>init -backend=false</code>:</p>
<pre><code class="language-bash">terraform fmt -check -recursive
terraform init -backend=false
terraform validate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có hệ thống CI cho khoá này) — trên máy bạn, cần thấy:</strong> cả ba lệnh kết thúc với mã thoát 0 trên một repo sạch. Đạt khi cố ý làm lệch lề một dòng thì lệnh đầu fail. Cách đưa vào pre-commit và CI học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">bài 10.1</a>.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "resource khác data ở đâu?"</strong><br>
Trả lời mẫu: "<code>resource</code> là thứ Terraform tạo, sửa, xoá và giữ trong state. <code>data</code> chỉ đọc thứ đã tồn tại do nơi khác quản."<br>
Đào sâu: "Vì sao không khai thứ có sẵn đó bằng resource?" — Terraform chưa biết nó, apply sẽ cố tạo mới; muốn quản thì phải import.<br>
Lỗi hay gặp: nói "data là biến".</p>
<p><strong>2. (Intern → 1 năm) "variable, local, output khác nhau thế nào, và khi nào dùng local?"</strong><br>
Trả lời mẫu: "Variable là đầu vào người gọi chỉnh được. Local là giá trị tính bên trong, người gọi không chỉnh. Output đưa giá trị ra. Tôi dùng local khi một biểu thức lặp lại hoặc dài khó đọc."<br>
Đào sâu: "Vì sao không biến mọi thứ thành variable?" — mỗi biến là một nút người khác có thể vặn sai; giao diện càng nhỏ càng an toàn.<br>
Lỗi hay gặp: viết <code>locals.x</code>.</p>
<p><strong>3. (1–2 năm) "CI chạy validate xanh, apply vẫn lỗi. Vì sao có thể?"</strong><br>
Trả lời mẫu: "<code>validate</code> không dùng giá trị biến thật, không đọc state, không hỏi API. Giá trị sai nghĩa, thiếu quyền, tên đã bị lấy chỉ lộ ra ở plan hoặc apply."<br>
Đào sâu: "Vậy thêm gì để bắt sớm hơn?" — plan trên PR, <code>validation</code> cho biến, linter (công cụ soi lỗi) như tflint.<br>
Lỗi hay gặp: coi validate là chạy thử.</p>
<p><strong>4. (3+ năm) "Thiết kế kiểu cho biến mô tả nhiều dịch vụ. Chọn list hay map, any hay object?"</strong><br>
Trả lời mẫu: "<code>map(object)</code> với khoá là tên: khoá ổn định khi thêm bớt. Khai kiểu cụ thể, không dùng <code>any</code> cho giao diện công khai. Chỉ cho <code>optional</code> với giá trị mặc định thật sự an toàn."<br>
Đào sâu: "Object có điểm yếu nào?" — thuộc tính thừa bị bỏ im lặng, nên lỗi gõ ở thuộc tính tuỳ chọn không báo.<br>
Lỗi hay gặp: dùng list rồi tạo theo vị trí, bỏ một phần tử ở giữa làm cả dãy phía sau bị đổi.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gõ lại <code>hcl/base</code> và <code>hcl/app</code>, apply cả hai (destroy rồi thì apply lại <code>app</code>).</li>
<li>Trong <code>app/variables.tf</code>, đổi <code>memory_mb</code> của <code>api</code> thành 768, chạy <code>terraform plan</code>. Chưa apply.</li>
<li>Trả lại 512. Thêm <code>cache = { port = 6379, public = false }</code> vào <code>default</code>, plan. Đổi <code>public = true</code>, plan lại và giải thích vì sao có thêm một <code>~</code>.</li>
<li>Bỏ dòng <code>cache</code>. Sửa <code>memory_mb</code> của <code>api</code> thành <code>memroy_mb = 768</code>, plan, tìm con số tố cáo lỗi. Sửa lại cho đúng.</li>
<li>Trong <code>main.tf</code>, sửa <code>var.environment</code> thành <code>var.enviroment</code>, chạy <code>fmt -check</code> rồi <code>validate</code>. Sửa lại. Cuối cùng <code>terraform destroy</code> trong <code>app</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 ra <code>Plan: 0 to add, 1 to change, 0 to destroy.</code> và tổng RAM 1792 → 2048; bước 3 lần đầu <code>1 to add, 0 to change</code>, lần sau <code>1 to add, 1 to change</code> (<code>~</code> đó là <code>terraform_data.proxy_config</code>: <code>cache</code> public lọt vào <code>local.public_services</code>, nên <code>proxy_lines</code> có thêm một dòng; output <code>urls</code> cũng có thêm <code>cache</code>); bước 4 tổng RAM 1792 → 1536; bước 5 <code>fmt</code> im lặng còn <code>validate</code> báo <code>Reference to undeclared input variable</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Block (khối)</span><span class="v">Hộp có loại, nhãn và thân trong ngoặc nhọn.</span></div>
<div class="kv"><span class="k">Argument (đối số)</span><span class="v">Phép gán tên = giá trị trong một block.</span></div>
<div class="kv"><span class="k">Expression (biểu thức)</span><span class="v">Đoạn tính ra một giá trị.</span></div>
<div class="kv"><span class="k">Interpolation (nội suy)</span><span class="v">Chèn giá trị vào chuỗi bằng &#36;{ }.</span></div>
<div class="kv"><span class="k">Type constraint (ràng buộc kiểu)</span><span class="v">Khai ô này nhận kiểu gì, ví dụ map(object).</span></div>
<div class="kv"><span class="k">Data source (nguồn dữ liệu)</span><span class="v">Block data: đọc thứ đã có, không quản nó.</span></div>
<div class="kv"><span class="k">Heredoc (chuỗi nhiều dòng)</span><span class="v">Chuỗi mở bằng &lt;&lt;EOT và đóng bằng EOT.</span></div>
<div class="kv"><span class="k">Unknown value (giá trị chưa biết)</span><span class="v">Hiện là (known after apply) trong plan.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>HCL chỉ có block và argument; mọi tệp <code>.tf</code> trong một thư mục là một cấu hình, thứ tự viết không phải thứ tự chạy.</li>
<li><code>variable</code> nhận vào, <code>data</code> đọc, <code>locals</code> tính, <code>resource</code> tạo, <code>output</code> trả ra.</li>
<li>Thuộc tính thừa trong <code>object</code> bị bỏ im lặng, nên gõ sai tên thuộc tính tuỳ chọn không báo lỗi (thuộc tính bắt buộc thì vẫn bị báo thiếu): phải đối chiếu con số trong plan.</li>
<li><code>==</code> không đổi kiểu; <code>null</code> và danh sách không nội suy được; <code>&#36;&#36;{</code> để giữ nguyên.</li>
<li><code>fmt</code> chủ yếu lo trình bày, <code>validate</code> lo nhất quán, giá trị thật chỉ được thử ở plan và apply.</li>
<li>Dữ liệu có cấu trúc thì dùng <code>jsonencode</code>, đừng ghép chuỗi.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/syntax/configuration" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Cú pháp cấu hình</span><span class="lc-sub">Định nghĩa gốc của block, argument, tên và ghi chú.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/type-constraints" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Type Constraints</span><span class="lc-sub">list, set, map, object, tuple, optional() và luật đổi kiểu, kể cả chuyện thuộc tính thừa bị bỏ.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/strings" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Strings and Templates</span><span class="lc-sub">Nội suy, heredoc, $&#36;{ và dấu ~.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/validate" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">terraform validate</span><span class="lc-sub">Nó kiểm gì, không kiểm gì, và init -backend=false.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/style" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Terraform Style Guide</span><span class="lc-sub">Cách đặt tên tệp, tên tài nguyên và thói quen fmt + validate trước khi commit.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">terraform_remote_state</span><span class="lc-sub">Cảnh báo về quyền đọc toàn bộ state và cách chia sẻ dữ liệu thay thế.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Providers and the registry: Cloudflare, a VPS provider, random, tls|||2.3 — Provider và registry: Cloudflare, một nhà cung cấp VPS, random, tls",
      slug: "iac-2-3-provider",
      type: "LESSON",
      isFreePreview: true,
      description: "Khai báo required_providers, ghim phiên bản, hiểu .terraform.lock.hcl bằng thí nghiệm chạy thật không cần mạng, xác thực bằng biến môi trường và tự đọc tài liệu provider.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Providers and the registry</span>
<h2>A provider is someone else's program, running on your machine and holding your token — so pick the right source, pin the right version and hand over the token through the right door</h2>
<p class="lead">Terraform has no idea what Cloudflare or a VPS vendor is; it relies on a <strong>provider</strong> (a plugin for one platform). After this lesson you can declare <code>required_providers</code>, read <code>.terraform.lock.hcl</code> and the <code>init</code> errors around it, pass a token through an environment variable without leaking it, and look up an unfamiliar resource in provider documentation.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a>: <code>init</code> downloads providers listed in <code>required_providers</code> and records the chosen version and checksums in <code>.terraform.lock.hcl</code>; you commit that file but not the <code>.terraform/</code> folder. This lesson goes further: you make the lock file change, break and refuse; several platforms; authentication; <code>random</code>, <code>tls</code>, a VPS; reading the docs. You can follow without the AWS course.</p></div>
<p>A reminder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">lesson 2.1</a>: you must declare <code>cloudflare/cloudflare</code>, otherwise Terraform wrongly guesses <code>hashicorp/cloudflare</code>.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or later, <code>jq</code>, Node 22+, a bash or zsh shell (Windows: use WSL). The hands-on part needs no network and no account. Outputs come from Terraform <strong>1.5.7</strong> on macOS arm64; newer releases (1.17.3 was current when this was written) may print a few lines differently.</p>

<h3>A provider is a specialist tradesperson, the registry is the directory</h3>
<p>You are renovating a house. The general contractor keeps the drawings and the site log, but does not wire brand A's panel or install brand B's air conditioner. The contractor calls that brand's specialist. In Terraform:</p>
<ul>
<li><strong>Core</strong> (the <code>terraform</code> program) is the contractor: it reads <code>.tf</code> files, computes the plan, keeps the state.</li>
<li><strong>Provider</strong> is the specialist: a separate program that knows which resources exist and how to call the platform's API.</li>
<li><strong>Registry</strong> (publishing catalogue, <code>registry.terraform.io</code> by default) is the directory: where <code>init</code> finds specialists and where you read their documentation.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Core reads the configuration</span><span class="lz-d">It sees which providers and versions are needed.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">init fetches them</span><span class="lz-d">Asks the registry (or a mirror), downloads the package for your OS into <code>.terraform/providers</code>, writes the lock file.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">plan/apply call them</span><span class="lz-d">Core runs the provider as a child process and talks to it over the plugin protocol.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The provider calls the API</span><span class="lz-d">It uses your token to create, read, change and delete real things.</span></div>
</div>
<p>A provider's full address is <code>[HOSTNAME/]NAMESPACE/TYPE</code> (registry host / publisher namespace / type). With no hostname it defaults to <code>registry.terraform.io</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">registry.terraform.io</span><span class="lz-v">Which directory. Usually omitted. (OpenTofu has its own registry: <code>registry.opentofu.org</code>.)</span></div>
<div class="lz-layer"><span class="lz-k">cloudflare</span><span class="lz-v">Namespace: WHO publishes it. Read this part most carefully.</span></div>
<div class="lz-layer"><span class="lz-k">cloudflare</span><span class="lz-v">Type: which platform.</span></div>
</div>
<p>The registry labels each provider. The label answers "who is responsible":</p>
<table>
<thead><tr><th>Tier</th><th>Who maintains it (per the registry docs)</th><th>In this lesson</th></tr></thead>
<tbody>
<tr><td>Official</td><td>Owned and maintained by HashiCorp (the docs list namespaces such as <code>hashicorp</code>)</td><td><code>hashicorp/random</code>, <code>hashicorp/tls</code></td></tr>
<tr><td>Partner / Partner Premier</td><td>Third-party companies writing against their own APIs, through the partner programme</td><td>Check the provider's current badge on its registry page</td></tr>
<tr><td>Community</td><td>Published by individuals or groups</td><td>Read the code and history first</td></tr>
<tr><td>Archived</td><td>No longer maintained</td><td>Do not start new work on it</td></tr>
</tbody>
</table>

<h3>Declaring required_providers: three facts per provider</h3>
<p>Each entry in <code>required_providers</code> has a <strong>local name</strong> (what this module calls it, e.g. <code>cloudflare</code>), a <strong><code>source</code></strong> (the address above) and a <strong><code>version</code></strong> (constraint). A common convention is a <code>versions.tf</code> file. This one declares the four providers of the lesson:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~&gt; 1.71"
    }
    random = {
      source  = "hashicorp/random"
      version = "~&gt; 3.9"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~&gt; 4.4"
    }
  }
}</code></pre>
<p>The <code>provider "…" { }</code> block is something else. One says "whom to hire", the other "which account to work with":</p>
<div class="kv-grid">
<div class="kv"><span class="k">required_providers (what is needed)</span><span class="v">Source and version. Every module that uses a provider declares it, child modules too.</span></div>
<div class="kv"><span class="k">provider "x" { } (configuration)</span><span class="v">Region, endpoint, credentials. Put it only in the root module.</span></div>
<div class="kv"><span class="k">required_version (Terraform itself)</span><span class="v">Constrains the <code>terraform</code> program, not the providers.</span></div>
</div>
<p><code>terraform providers</code> lists what the configuration asks for, downloading nothing. Give it its own folder (used again near the end), save the file above as <code>versions.tf</code>, then run the command:</p>
<pre><code class="language-bash">mkdir -p iac-lab/multi &amp;&amp; cd iac-lab/multi    # from the folder that contains iac-lab
# save the file above here as versions.tf, then:
terraform providers
cd ../..                                      # go back for the next part</code></pre>
<p>The order of the lines in the tree may differ between runs.</p>
<div class="out">$ terraform providers

Providers required by configuration:
.
├── provider[registry.terraform.io/hetznercloud/hcloud] ~&gt; 1.71
├── provider[registry.terraform.io/hashicorp/random] ~&gt; 3.9
├── provider[registry.terraform.io/hashicorp/tls] ~&gt; 4.4
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>

<h3>Run it for real with no network: your own "registry" on disk</h3>
<p>To see the lock file work you need a provider to install. Terraform can install from a <strong>filesystem mirror</strong> (a copy of the provider catalogue on disk; companies use it for machines without internet access). We create a few <em>fake</em> packages named <code>lab.invalid/demo/greet</code> with several version numbers. <code>.invalid</code> is a reserved domain ending that never exists.</p>
<div class="callout warn"><p><strong>To avoid any confusion.</strong> This "provider" is just a tiny script. It <strong>cannot</strong> create resources or run a <code>plan</code>. What is real in the experiment is the machinery of <code>init</code>: version selection, checksum calculation, writing and verifying the lock file. A real registry also adds signature checks, so where you see <code>(unauthenticated)</code> here you would see a "signed by …" note.</p></div>
<pre><code class="language-bash">cd iac-lab
mkdir -p providers23/app
cd providers23
# create make-mirror.sh with the content below, then:
chmod +x make-mirror.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Build FAKE provider packages in ./mirror so that "terraform init" can be studied offline.
# Usage: ./make-mirror.sh VERSION [VERSION ...]
set -euo pipefail

here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
mine=$(terraform version -json | jq -r .platform)

for version in "$@"; do
  for platform in $(printf '%s&#92;n' darwin_arm64 linux_amd64 "$mine" | sort -u); do
    dir="$here/mirror/lab.invalid/demo/greet/$version/$platform"
    file="$dir/terraform-provider-greet_v$version"
    mkdir -p "$dir"
    printf '#!/bin/sh&#92;necho "fake provider %s for %s"&#92;n' "$version" "$platform" &gt;"$file"
    chmod +x "$file"
  done
  echo "published lab.invalid/demo/greet $version"
done

# A CLI config file with ONLY a filesystem mirror: Terraform will not contact any registry.
cat &gt;"$here/lab.tfrc" &lt;&lt;TFRC
provider_installation {
  filesystem_mirror {
    path = "$here/mirror"
  }
}
TFRC</code></pre>
<pre><code class="language-bash">./make-mirror.sh 1.0.0 1.0.5 1.2.0 2.0.0 2.1.0-beta1
export TF_CLI_CONFIG_FILE="$PWD/lab.tfrc"    # only affects this terminal window
cd app</code></pre>
<div class="out">$ ./make-mirror.sh 1.0.0 1.0.5 1.2.0 2.0.0 2.1.0-beta1
published lab.invalid/demo/greet 1.0.0
published lab.invalid/demo/greet 1.0.5
published lab.invalid/demo/greet 1.2.0
published lab.invalid/demo/greet 2.0.0
published lab.invalid/demo/greet 2.1.0-beta1</div>
<p><code>TF_CLI_CONFIG_FILE</code> tells Terraform to use another CLI configuration file instead of the default (<code>~/.terraformrc</code>). In <code>app/</code>, create <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    greet = {
      source  = "lab.invalid/demo/greet"
      version = "~&gt; 1.0"
    }
  }
}</code></pre>
<pre><code class="language-bash">terraform providers
terraform init</code></pre>
<div class="out">$ terraform providers

Providers required by configuration:
.
└── provider[lab.invalid/demo/greet] ~&gt; 1.0</div>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0"...
- Installing lab.invalid/demo/greet v1.2.0...
- Installed lab.invalid/demo/greet v1.2.0 (unauthenticated)

Terraform has created a lock file .terraform.lock.hcl to record the provider
selections it made above. Include this file in your version control repository
so that Terraform can guarantee to make the same selections by default when
you run "terraform init" in the future.


Warning: Incomplete lock file information for providers

Due to your customized provider installation methods, Terraform was forced to
calculate lock file checksums locally for the following providers:
  - lab.invalid/demo/greet

The current .terraform.lock.hcl file only includes checksums for
darwin_arm64, so Terraform running on another platform will fail to install
these providers.

To calculate additional checksums for another platform, run:
  terraform providers lock -platform=linux_amd64
(where linux_amd64 is the platform to generate)

Terraform has been successfully initialized!</div>
<p>Read the three middle lines: <em>find</em> versions matching <code>~&gt; 1.0</code>, <em>choose</em> 1.2.0, <em>install</em>. Version 2.0.0 is in the mirror but was not chosen. The warning at the end is about platforms; we deal with it below.</p>

<h3>Version constraints: how "new" are you willing to accept</h3>
<p>A version reads <code>major.minor.patch</code>. Under semantic versioning, a new major number may break the old usage.</p>
<table>
<thead><tr><th>You write</th><th>It allows</th></tr></thead>
<tbody>
<tr><td><code>"5.30.0"</code> or <code>"= 5.30.0"</code></td><td>Exactly that release</td></tr>
<tr><td><code>"~&gt; 5.30"</code></td><td>5.30 and up, below 6.0 (only the right-most component may grow)</td></tr>
<tr><td><code>"~&gt; 5.30.0"</code></td><td>5.30.0, 5.30.1, …; never 5.31</td></tr>
<tr><td><code>"&gt;= 5.30"</code></td><td>Anything newer, including the next major</td></tr>
<tr><td><code>"&gt;= 5.30, &lt; 6.0"</code></td><td>Several conditions, separated by commas</td></tr>
<tr><td><code>"!= 5.31.0"</code></td><td>Excludes one bad release (combined with another condition)</td></tr>
</tbody>
</table>
<p>Do not trust the table, test it. Still inside <code>app/</code>:</p>
<pre><code class="language-bash">for c in "1.0.5" "~&gt; 1.0.0" "~&gt; 1.0" "&gt;= 1.0" "&gt;= 1.0, &lt; 1.2" "2.1.0-beta1"; do
  rm -rf ../c &amp;&amp; mkdir ../c &amp;&amp; sed "s/&#92;"~&gt; 1.0&#92;"/&#92;"$c&#92;"/" main.tf &gt; ../c/main.tf
  printf '%-18s ' "$c"; (cd ../c &amp;&amp; terraform init -no-color | grep -o 'Installed .* v[^ ]*')
done</code></pre>
<p>The results, condensed by the lesson's script (the loop above prints the same versions in a different layout):</p>
<div class="out">version = "1.0.5"            -&gt; 1.0.5
version = "~&gt; 1.0.0"         -&gt; 1.0.5
version = "~&gt; 1.0"           -&gt; 1.2.0
version = "&gt;= 1.0"           -&gt; 2.0.0
version = "&gt;= 1.0, &lt; 1.2"    -&gt; 1.0.5
version = "2.1.0-beta1"      -&gt; 2.1.0-beta1</div>
<p>Two things to remember. <code>&gt;= 1.0</code> jumps straight to 2.0.0. And <code>2.1.0-beta1</code> (a pre-release) is <em>not</em> picked by <code>&gt;=</code> or <code>~&gt;</code>; only naming it exactly selects it.</p>
<p>What to choose? The Terraform docs advise: the <strong>root module</strong> (where you run commands) sets both a lower and an upper bound, usually with <code>~&gt;</code>; a <strong>reusable module</strong> sets only a minimum (<code>&gt;= …</code>) so it does not tie its callers down. This course pins Cloudflare to exactly <code>5.30.0</code> so everyone sees the same arguments.</p>

<h3>.terraform.lock.hcl: the record of "we hired exactly this one"</h3>
<p>The constraint is the <em>job advert</em>. The lock file is the <em>file of the person actually hired</em>: one exact version plus the package's "fingerprint".</p>
<div class="out">$ cat .terraform.lock.hcl
# This file is maintained automatically by "terraform init".
# Manual edits may be lost in future updates.

provider "lab.invalid/demo/greet" {
  version     = "1.2.0"
  constraints = "~&gt; 1.0"
  hashes = [
    "h1:0ftowp5vWPYCvSbQX+iu6Tesft9zFDMCi2tsuzjnfTI=",
  ]
}</div>
<div class="kv-grid">
<div class="kv"><span class="k">version</span><span class="v">The selected release. The next <code>init</code> takes this one again.</span></div>
<div class="kv"><span class="k">constraints</span><span class="v">The constraint at selection time, for comparison.</span></div>
<div class="kv"><span class="k">h1: (content hash)</span><span class="v">SHA256 computed over the package contents. Change one byte and it is completely different.</span></div>
<div class="kv"><span class="k">zh: (zip hash)</span><span class="v">Older scheme over the official <code>.zip</code>; appears for registry installs.</span></div>
</div>
<p>Where you install from decides how many hashes the lock file gets. Installing <em>directly from the registry</em>, <code>init</code> usually records <code>zh:</code> for the packages of <strong>every platform</strong> (from the publisher's signed checksum list), but <code>h1:</code> only for the package your machine installed. This lesson's experiment uses a mirror, hence a single <code>h1:</code>.</p>
<p>Now simulate "the vendor just released": publish 1.3.0, delete <code>.terraform</code> (like a clean CI machine), then <code>init</code> again.</p>
<pre><code class="language-bash">cp .terraform.lock.hcl ../lock.before
../make-mirror.sh 1.3.0
rm -rf .terraform
terraform init</code></pre>
<div class="out">$ ../make-mirror.sh 1.3.0
published lab.invalid/demo/greet 1.3.0
$ rm -rf .terraform
$ terraform init

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file
- Installing lab.invalid/demo/greet v1.2.0...
- Installed lab.invalid/demo/greet v1.2.0 (unauthenticated)

Terraform has been successfully initialized!</div>
<p><code>Reusing previous version … from the dependency lock file</code>: a newer release matches the constraint, yet Terraform stays on 1.2.0. That is the whole job of the lock file. To upgrade you must say so:</p>
<pre><code class="language-bash">terraform init -upgrade
diff ../lock.before .terraform.lock.hcl</code></pre>
<div class="out">$ terraform init -upgrade

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0"...
- Installing lab.invalid/demo/greet v1.3.0...
- Installed lab.invalid/demo/greet v1.3.0 (unauthenticated)

Terraform has made some changes to the provider dependency selections recorded
in the .terraform.lock.hcl file. Review those changes and commit them to your
version control system if they represent changes you intended to make.


Warning: Incomplete lock file information for providers

Due to your customized provider installation methods, Terraform was forced to
calculate lock file checksums locally for the following providers:
  - lab.invalid/demo/greet

The current .terraform.lock.hcl file only includes checksums for
darwin_arm64, so Terraform running on another platform will fail to install
these providers.

To calculate additional checksums for another platform, run:
  terraform providers lock -platform=linux_amd64
(where linux_amd64 is the platform to generate)

Terraform has been successfully initialized!</div>
<div class="out">$ diff ../lock.before .terraform.lock.hcl
5c5
&lt;   version     = "1.2.0"
---
&gt;   version     = "1.3.0"
8c8
&lt;     "h1:0ftowp5vWPYCvSbQX+iu6Tesft9zFDMCi2tsuzjnfTI=",
---
&gt;     "h1:+AvZyjksEXTBGnuNH5HsaMJdfcbokuWNCPaY1pirpaY=",
[exit 1]</div>
<p>Two lines changed: the version and the checksum. At work this is its own pull request, and the reviewer reads the provider changelog and the plan. (Exit code 1 from <code>diff</code> only means "the files differ".)</p>
<div class="callout warn"><p><strong><code>-upgrade</code> to a new release replaces the whole checksum list.</strong> Checksums belong to one specific version. The ones you added for other platforms on the old release are no use for the new one, and Terraform does not add the full set back by itself. The <code>Incomplete lock file information</code> warning in the output above says exactly that. The rule: <strong>after every <code>init -upgrade</code>, rerun <code>terraform providers lock -platform=…</code> for all platforms, and only then commit.</strong></p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">init, no lock file</div><div class="lz-nsub">Pick the newest matching release and record it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">init, lock file present</div><div class="lz-nsub">Reuse the recorded release, verify checksums.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">init -upgrade</div><div class="lz-nsub">Ignore the old selection, pick the newest matching release, overwrite.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">providers lock, git diff, commit</div><div class="lz-nsub">After <code>-upgrade</code>, lock all platforms again; then a human reviews lock file changes like code.</div></div></div>
</div>
<p>One important limit: the lock file currently tracks only <strong>providers</strong>, not the versions of remote modules. Pin a module in its own <code>version</code> or ref (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">lesson 5.2</a>).</p>

<h3>Mac at home, Linux in CI: the lock file must know both</h3>
<p>Each operating system and CPU type has its own package (<code>darwin_arm64</code>, <code>linux_amd64</code>…), hence its own checksum. The warning during <code>init</code> said exactly that: installing from a mirror, Terraform could only compute the checksum for the machine it was on. Add the CI platform:</p>
<pre><code class="language-bash">terraform providers lock -fs-mirror=../mirror -platform=darwin_arm64 -platform=linux_amd64
cat .terraform.lock.hcl</code></pre>
<div class="out">$ terraform providers lock -fs-mirror=../mirror -platform=darwin_arm64 -platform=linux_amd64
- Fetching lab.invalid/demo/greet 1.3.0 for darwin_arm64...
- Retrieved lab.invalid/demo/greet 1.3.0 for darwin_arm64 (unauthenticated)
- Fetching lab.invalid/demo/greet 1.3.0 for linux_amd64...
- Retrieved lab.invalid/demo/greet 1.3.0 for linux_amd64 (unauthenticated)
- Obtained lab.invalid/demo/greet checksums for linux_amd64; Additional checksums for this platform are now tracked in the lock file
- Obtained lab.invalid/demo/greet checksums for darwin_arm64; All checksums for this platform were already tracked in the lock file

Success! Terraform has updated the lock file.

Review the changes in .terraform.lock.hcl and then commit to your
version control system to retain the new checksums.</div>
<div class="out">$ cat .terraform.lock.hcl
# This file is maintained automatically by "terraform init".
# Manual edits may be lost in future updates.

provider "lab.invalid/demo/greet" {
  version     = "1.3.0"
  constraints = "~&gt; 1.0"
  hashes = [
    "h1:+AvZyjksEXTBGnuNH5HsaMJdfcbokuWNCPaY1pirpaY=",
    "h1:T3h1jqExjsxJmh13twgOOY0y7rHe29GVVSiHDyRAUtk=",
  ]
}</div>
<p>Now there are two <code>h1:</code> lines. With a real registry drop <code>-fs-mirror</code>: <code>terraform providers lock -platform=linux_amd64 -platform=darwin_arm64</code>. "It works on my machine" may sound familiar: on 18/08/2026 cuongthai.com built a backend image that was green but could not run because the Prisma engine did not match the image's base, and the API returned 502 for about seven minutes. Different tool, same lesson: binaries depend on the platform, so think about the machine that will <em>run</em> them.</p>
<p><strong>Does skipping <code>providers lock</code> always break CI?</strong> No. It depends on where the provider was installed from:</p>
<table>
<thead><tr><th>Installation when the lock was written</th><th>The lock file usually holds</th><th>CI on another platform</th></tr></thead>
<tbody>
<tr><td>Directly from the registry</td><td><code>zh:</code> for every platform, <code>h1:</code> for the installing machine</td><td>Usually passes, thanks to <code>zh:</code></td></tr>
<tr><td>Mirror (as in this experiment)</td><td>Possibly only the current platform's hashes</td><td>Checksum mismatch</td></tr>
<tr><td>Plugin cache (<code>TF_PLUGIN_CACHE_DIR</code>)</td><td>By default the first install still comes from the origin, so it is complete; with <code>TF_PLUGIN_CACHE_MAY_BREAK_DEPENDENCY_LOCK_FILE</code> set it may hold only the current platform</td><td>May report a checksum mismatch</td></tr>
</tbody>
</table>
<p>Whichever way you install, still run <code>providers lock</code> to record hashes for every platform the team uses. And rerun it after every <code>init -upgrade</code>: if you added a platform and then upgrade, you will see the <code>h1:</code> count drop from 2 back to 1.</p>

<h3>When init refuses: five errors worth causing once</h3>
<p><strong>1. The package was swapped, the version number was not.</strong> Add one line to the 1.3.0 file:</p>
<pre><code class="language-bash">P=$(terraform version -json | jq -r .platform)
echo '# one extra line added by someone else' &gt;&gt; ../mirror/lab.invalid/demo/greet/1.3.0/$P/terraform-provider-greet_v1.3.0
rm -rf .terraform
terraform init</code></pre>
<div class="out">$ rm -rf .terraform
$ terraform init

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file
- Installing lab.invalid/demo/greet v1.3.0...

Error: Failed to install provider

Error while installing lab.invalid/demo/greet v1.3.0: the local package for
lab.invalid/demo/greet 1.3.0 doesn't match any of the checksums previously
recorded in the dependency lock file (this might be because the available
checksums are for packages targeting different platforms); for more
information: https://www.terraform.io/language/provider-checksum-verification
[exit 1]</div>
<p>The checksum does not match, so <code>init</code> stops. This is the lock file saving you. Restore the original with <code>../make-mirror.sh 1.3.0</code>.</p>
<p><strong>2. The constraint changed while the lock still holds the old release.</strong> Set <code>version</code> in <code>main.tf</code> to <code>"~&gt; 2.0"</code>, then <code>terraform init</code>:</p>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file

Error: Failed to query available provider packages

Could not retrieve the list of available versions for provider
lab.invalid/demo/greet: locked provider lab.invalid/demo/greet 1.3.0 does not
match configured version constraint ~&gt; 2.0; must use terraform init -upgrade
to allow selection of new versions
[exit 1]</div>
<p>The message names the way forward: <code>terraform init -upgrade</code>. Do not rush; a major upgrade means reading the upgrade guide (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">lesson 6.3</a>). Put <code>"~&gt; 1.0"</code> back.</p>
<p><strong>3. CI must not rewrite the lock file.</strong> <code>-lockfile=readonly</code> still verifies checksums but forbids writing. With a correct lock file it passes; delete the lock file (as if someone forgot to commit it) and it stops:</p>
<pre><code class="language-bash">terraform init -lockfile=readonly       # passes
rm .terraform.lock.hcl; rm -rf .terraform
terraform init -lockfile=readonly       # stops
terraform init                          # recreate the lock file for later experiments</code></pre>
<div class="out">$ terraform init -lockfile=readonly

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file
- Installing lab.invalid/demo/greet v1.3.0...
- Installed lab.invalid/demo/greet v1.3.0 (unauthenticated)

Terraform has been successfully initialized!
[exit 0]</div>
<div class="out">$ rm .terraform.lock.hcl
$ terraform init -lockfile=readonly

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0"...
- Installing lab.invalid/demo/greet v1.3.0...
- Installed lab.invalid/demo/greet v1.3.0 (unauthenticated)

Error: Provider dependency changes detected

Changes to the required provider dependencies were detected, but the lock
file is read-only. To use and record these requirements, run "terraform init"
without the "-lockfile=readonly" flag.
[exit 1]</div>
<p><strong>4. Root and child module demand releases that do not overlap.</strong> Create <code>../clash/main.tf</code> (like <code>app/main.tf</code> plus a module call) and <code>../clash/modules/site/main.tf</code> (demanding <code>&gt;= 2.0</code>):</p>
<pre><code class="language-text">terraform {
  required_providers {
    greet = {
      source  = "lab.invalid/demo/greet"
      version = "~&gt; 1.0"
    }
  }
}

module "site" {
  source = "./modules/site"
}</code></pre>
<pre><code class="language-text">terraform {
  required_providers {
    greet = {
      source  = "lab.invalid/demo/greet"
      version = "&gt;= 2.0"
    }
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../clash/modules/site     # create the two files above in it, then:
cd ../clash
terraform init -backend=false
terraform providers        # who is asking for which version?</code></pre>
<div class="out">$ terraform init
Initializing modules...
- site in modules/site

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0, &gt;= 2.0.0"...

Error: Failed to query available provider packages

Could not retrieve the list of available versions for provider
lab.invalid/demo/greet: no available releases match the given constraints ~&gt;
1.0, &gt;= 2.0.0
[exit 1]</div>
<div class="out">$ terraform providers

Providers required by configuration:
.
├── provider[lab.invalid/demo/greet] ~&gt; 1.0
└── module.site
    └── provider[lab.invalid/demo/greet] &gt;= 2.0.0</div>
<p>All constraints in the module tree are <em>added together</em> and must hold at once. The <code>terraform providers</code> tree shows the culprit.</p>
<p><strong>5. A misspelled source.</strong> Create <code>../typo/main.tf</code> like <code>app/main.tf</code> but with <code>demo/gret</code> instead of <code>demo/greet</code>. You are still inside <code>clash</code>, so move to a new folder, or you will just get error 4 again:</p>
<pre><code class="language-bash">mkdir -p ../typo &amp;&amp; cd ../typo
# create main.tf (with the misspelled source) here, then:
terraform init</code></pre>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/gret versions matching "~&gt; 1.0"...

Error: Failed to query available provider packages

Could not retrieve the list of available versions for provider
lab.invalid/demo/gret: provider lab.invalid/demo/gret was not found in any of
the search locations

  - …/providers23/mirror
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "init failed, just delete the lock file".</strong> Deleting <code>.terraform.lock.hcl</code> makes the error vanish because you threw away the evidence. The next <code>init</code> picks the newest release and trusts whatever package arrives. Instead, read the error. Checksum error: ask why the package differs (no hash for this platform, or the package really changed). Constraint error: run <code>init -upgrade</code> deliberately and review the diff.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving TF_CLI_CONFIG_FILE set after the experiment.</strong> While it is set, this terminal only knows the fake mirror, and <code>init</code> on a real Cloudflare project will report the provider as not found. When you finish this part, go back to <code>providers23</code> and run <code>unset TF_CLI_CONFIG_FILE</code> (<code>export</code> it again for the practice).</p></div>

<h3>The attacker's angle: a version label can be moved, a checksum cannot</h3>
<p>A provider runs with your rights on your machine and can read the environment variables passed to it. An attacker does not need to break Cloudflare, only to get you to run their package.</p>
<p>A comparable case next door: in March 2025 the GitHub Actions action <code>tj-actions/changed-files</code> was compromised (CVE-2025-30066). According to advisory GHSA-mrrh-fwg8-r2c3, attackers retroactively modified several version tags to point at a malicious commit, exposing CI secrets in logs. Anyone pinning by <em>tag name</em> received new code without changing a line. It was not a Terraform incident, but it shows why pinning by <em>content</em> (a hash) is stronger than pinning by <em>name</em>.</p>
<ul>
<li>Commit the lock file; any checksum change without a <code>version</code> change needs an explanation.</li>
<li>Read <code>source</code> carefully in pull requests: one different letter in the namespace is a different publisher.</li>
<li>Give tokens only the rights needed, so even a bad package can do as little as possible.</li>
<li>The lock file does <strong>not</strong> protect the first selection: if the first release you pin is already bad, it locks that bad release.</li>
</ul>

<h3>Authentication by environment variable: hand over the key, do not tape it to the drawing</h3>
<p>A <code>.tf</code> file is the drawing; everyone with the repository reads it. You do not tape the house key to the drawing; you hand it to the tradesperson when work happens. Here that hand-over is an <strong>environment variable</strong> (a name–value pair that child processes inherit — <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">more in Linux 8.3</a>).</p>
<table>
<thead><tr><th>Provider</th><th>Environment variable</th><th>Note (per provider docs)</th></tr></thead>
<tbody>
<tr><td><code>cloudflare/cloudflare</code></td><td><code>CLOUDFLARE_API_TOKEN</code></td><td>The recommended way. <code>api_key</code> + <code>email</code> is legacy; do not combine with a token.</td></tr>
<tr><td><code>hetznercloud/hcloud</code></td><td><code>HCLOUD_TOKEN</code></td><td>Token of one Hetzner Cloud project.</td></tr>
<tr><td><code>hashicorp/random</code>, <code>hashicorp/tls</code></td><td>None needed</td><td>The parts used here generate values locally.</td></tr>
</tbody>
</table>
<p>So the provider blocks stay empty:</p>
<pre><code class="language-text"># No token in these blocks: each provider reads its own environment variable.
provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

provider "hcloud" {} # HCLOUD_TOKEN

# The random and tls resources used here generate values locally: no credentials needed.</code></pre>
<p>Load a token without putting it in shell history (the method of lesson 0.1). Run the first line, paste, press Enter, then run the second:</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN
export CLOUDFLARE_API_TOKEN
# when you are done:
unset CLOUDFLARE_API_TOKEN</code></pre>
<p>Why <code>export</code>? A plain assignment keeps the variable inside the shell; <code>terraform</code> (a child process) cannot see it. <code>demo.sh</code> uses a fake token, with Node as the child:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
peek() {
  node -e 'const t = process.env.CLOUDFLARE_API_TOKEN; console.log(t ? "child sees a token, length " + t.length : "child sees NOTHING")'
}
CLOUDFLARE_API_TOKEN=fake-token-for-demo
peek
export CLOUDFLARE_API_TOKEN
peek
unset CLOUDFLARE_API_TOKEN
peek</code></pre>
<p>From <code>providers23</code> (if you are in <code>typo</code>, <code>cd ..</code>), create an <code>env</code> folder, save the file above in it as <code>demo.sh</code>, and run it:</p>
<pre><code class="language-bash">mkdir -p env &amp;&amp; cd env     # from providers23
# save the file above here as demo.sh, then:
bash demo.sh
cd ..                      # back to providers23</code></pre>
<div class="out">$ bash demo.sh
child sees NOTHING
child sees a token, length 19
child sees NOTHING</div>
<p><strong>What about passing the token as a Terraform variable</strong> (<code>variable</code> + <code>TF_VAR_…</code>)? Watch this experiment, using only the built-in provider and a fake token:</p>
<pre><code class="language-text">variable "api_token" {
  type      = string
  sensitive = true
}

resource "terraform_data" "api" {
  input = "configured"
}</code></pre>
<pre><code class="language-bash">mkdir -p planleak &amp;&amp; cd planleak     # from providers23; save the file above as main.tf
terraform init
TF_VAR_api_token=fake-token-for-demo terraform plan -out=tfplan
terraform show -json tfplan | jq -c .variables
rm tfplan</code></pre>
<div class="out">$ TF_VAR_api_token=fake-token-for-demo terraform plan -out=tfplan

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.api will be created
  + resource "terraform_data" "api" {
      + id     = (known after apply)
      + input  = "configured"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ terraform show -json tfplan | jq -c .variables
{"api_token":{"value":"fake-token-for-demo"}}</div>
<p>The screen never printed the token, yet <strong>the saved plan file holds it in clear text</strong>, despite <code>sensitive = true</code>. A CI job that uploads the plan as an artifact (a file attached to the run) uploads the token with it. <code>CLOUDFLARE_API_TOKEN</code> is read by the provider itself; it is not a Terraform variable, so it is not in this list. Even so, treat plan files and state as confidential (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>). In CI, short-lived credentials beat long-lived tokens (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>).</p>

<h3>One provider, two accounts: alias</h3>
<p>On an outsourcing internship you may manage your company's zone and the client's zone in one configuration. An <strong>alias</strong> creates a second configuration of the same provider: "still a Cloudflare specialist, but this one carries the client's keys".</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

variable "client_token" {
  type      = string
  sensitive = true
}

# Default configuration: reads CLOUDFLARE_API_TOKEN.
provider "cloudflare" {}

# Second configuration of the SAME provider, for another account.
provider "cloudflare" {
  alias     = "client"
  api_token = var.client_token
}

variable "own_zone_id" {
  type = string
}

variable "client_zone_id" {
  type = string
}

module "own_site" {
  source  = "./modules/site"
  zone_id = var.own_zone_id
  host    = "check.own-lab.example"
}

module "client_site" {
  source  = "./modules/site"
  zone_id = var.client_zone_id
  host    = "check.client-lab.example"

  providers = {
    cloudflare = cloudflare.client
  }
}</code></pre>
<p>The child module <code>modules/site/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "&gt;= 5.30.0" # a reusable module states only the minimum
    }
  }
}

variable "zone_id" {
  type = string
}

variable "host" {
  type = string
}

# No "provider" block here: the caller decides which configuration is used.
resource "cloudflare_dns_record" "check" {
  zone_id = var.zone_id
  name    = var.host
  type    = "A"
  content = "192.0.2.10"
  ttl     = 1
}</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">provider "cloudflare" (default)</div><div class="lz-nsub">module own_site inherits it automatically.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">provider "cloudflare" alias = "client"</div><div class="lz-nsub">module client_site receives it through <code>providers = { cloudflare = cloudflare.client }</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">a single resource</div><div class="lz-nsub">Choose with <code>provider = cloudflare.client</code>. Without it the default configuration is used.</div></div></div>
</div>
<p>The second account cannot share the environment variable, so here the token travels through <code>var.client_token</code>. You just saw that it will sit in a saved plan file, so protect that file. Terraform 1.10 and later has <code>ephemeral</code> variables (not written to plan or state); the authoring machine runs 1.5.7, so this was not tried.</p>
<p>One more rule: values in a <code>provider</code> block must be known <em>before</em> apply. You cannot configure a provider with a value that only appears after another resource is created.</p>
<p>(The two files above only passed <code>terraform fmt -check</code>; running them needs the real provider.)</p>

<h3>random and tls: the resources here generate values locally, but keep secrets in state</h3>
<p><code>random</code> generates random values and <em>remembers</em> them in state, so the next plan does not change them. <code>tls</code> generates keys and certificates. The resources used in this lesson generate values on your machine and need no credentials. Do not conclude that the whole provider never touches the network: its <code>data "tls_certificate"</code>, when given a <code>url</code>, connects to that server to read its certificates.</p>
<table>
<thead><tr><th>Resource</th><th>Used for</th><th>Remember</th></tr></thead>
<tbody>
<tr><td><code>random_id</code></td><td>Suffix against name collisions (<code>.hex</code>)</td><td><code>byte_length</code> is required</td></tr>
<tr><td><code>random_pet</code></td><td>Human-readable names</td><td><code>length</code> defaults to 2</td></tr>
<tr><td><code>random_password</code></td><td>Passwords (<code>.result</code>)</td><td>Hidden on screen, <strong>still in state</strong></td></tr>
<tr><td><code>tls_private_key</code></td><td>SSH/TLS key pairs</td><td>The private key sits <strong>unencrypted</strong> in state</td></tr>
</tbody>
</table>
<pre><code class="language-text"># Both results end up UNENCRYPTED in the state file. Lab use only.
resource "random_password" "db" {
  length  = 32
  special = false
}

resource "tls_private_key" "lab" {
  algorithm = "ED25519"
}

output "lab_public_key" {
  value = tls_private_key.lab.public_key_openssh
}</code></pre>
<p>The <code>keepers</code> argument (a map): change a value in it and the resource is regenerated, like <code>triggers_replace</code> of <code>terraform_data</code> in lesson 2.1. The docs state that <code>keepers</code> values are not hidden on screen, so never put secrets there.</p>
<div class="callout danger"><p><strong>The tls provider's own documentation says:</strong> a private key generated by <code>tls_private_key</code> is stored unencrypted in the state file, and using the resource for production is not recommended. For real SSH keys, run <code>ssh-keygen</code> on your machine and give Terraform only the <em>public</em> key.</p></div>

<h3>Putting it together: a VPS, a DNS record, an R2 bucket</h3>
<p>A VPS has a provider too, if the vendor offers one. The example here is Hetzner Cloud (<code>hetznercloud/hcloud</code>). Notice that the new machine's IP flows straight into the DNS record; nobody copies it by hand.</p>
<pre><code class="language-text">variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "ssh_public_key_file" {
  type = string
}

# A short suffix so that lab names do not collide.
resource "random_id" "suffix" {
  byte_length = 3
}

resource "hcloud_ssh_key" "admin" {
  name       = "labflow-&#36;{random_id.suffix.hex}"
  public_key = file(var.ssh_public_key_file)
}

resource "hcloud_server" "web" {
  name        = "labflow-&#36;{random_id.suffix.hex}"
  server_type = "cx23"
  image       = "ubuntu-24.04"
  location    = "nbg1"
  ssh_keys    = [hcloud_ssh_key.admin.id]
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = "web-&#36;{random_id.suffix.hex}.&#36;{var.zone_name}"
  type    = "A"
  content = hcloud_server.web.ipv4_address
  ttl     = 1
  proxied = false
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-uploads-&#36;{random_id.suffix.hex}"
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">random</span><span class="lz-t">random_id.suffix</span><span class="lz-d">Suffix for the server, bucket and record names.</span></div>
<div class="lz-step"><span class="lz-k">hcloud</span><span class="lz-t">ssh_key → server</span><span class="lz-d">Upload the public key, create a machine that uses it.</span></div>
<div class="lz-step"><span class="lz-k">cloudflare</span><span class="lz-t">dns_record</span><span class="lz-d"><code>content = hcloud_server.web.ipv4_address</code> — this reference creates the ordering.</span></div>
<div class="lz-step"><span class="lz-k">cloudflare</span><span class="lz-t">r2_bucket</span><span class="lz-d">Independent of the server, can be created in parallel.</span></div>
</div>
<p>Put <code>versions.tf</code>, <code>providers.tf</code>, <code>main.tf</code> (and <code>secrets.tf</code> if you want to try it) in the <code>iac-lab/multi</code> folder you created earlier. Use only a test account and a test zone.</p>
<p>The last command calls <code>preflight.sh</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, so you need to know the two variables it requires:</p>
<div class="kv-grid">
<div class="kv"><span class="k">LAB_ZONE</span><span class="v">Your test domain.</span></div>
<div class="kv"><span class="k">LAB_HOST</span><span class="v"><strong>The private IP of the lab VM from lesson 0.1</strong> (<code>10.</code>, <code>192.168.</code>, <code>172.16–31.</code>), <em>not</em> the Hetzner VPS about to be created. With no VM, enter an example private IP such as <code>192.168.64.5</code>.</span></div>
</div>
<p>The script prints <code>STOP</code> (exit 1, and <code>&amp;&amp;</code> keeps <code>plan</code> from running) only when <code>LAB_ZONE</code> belongs to <code>cuongthai.com</code>, <code>LAB_HOST</code> is not a private IP (including placeholder text such as <code>VM_IP</code>, or a public IP), or the shell has <code>CLOUDFLARE_API_KEY</code> set. It does <strong>not</strong> detect placeholder text left in <code>LAB_ZONE</code>, and it does not check <code>zone_id</code>/<code>account_id</code>: replace and verify all three yourself before running. For <code>LAB_HOST</code>, the script also looks only at the start of the address, so <code>192.168.x.y</code> still gets through. Find the two IDs in the Cloudflare dashboard: select the test domain → <em>Overview</em> page → scroll to the bottom, <em>API</em> section, where <em>Zone ID</em> and <em>Account ID</em> have copy buttons.</p>
<pre><code class="language-bash">cd ../../multi     # if you are in iac-lab/providers23/planleak; otherwise cd to iac-lab/multi
# load CLOUDFLARE_API_TOKEN and HCLOUD_TOKEN with read -rs + export as above
# LAB_HOST: private IP of the lab VM (lesson 0.1), NOT the Hetzner VPS; use your own
export LAB_ZONE="your-test-domain" LAB_HOST="192.168.64.5"
# replace the sample domain above and both "..." below: preflight will NOT catch them, verify yourself
export TF_VAR_zone_name="$LAB_ZONE" TF_VAR_account_id="..." TF_VAR_zone_id="..."
export TF_VAR_ssh_public_key_file="$HOME/.ssh/id_ed25519.pub"
terraform init
terraform providers lock -platform=darwin_arm64 -platform=linux_amd64
../preflight.sh &amp;&amp; terraform plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no real provider and has no account) — on your machine you should see:</strong> <code>init</code> installing four providers within their constraints, with signature information, and a lock file containing both <code>h1:</code> and <code>zh:</code> lines; <code>plan</code> proposing only <em>creations</em>. Done when the summary has no "change" or "destroy". The files only passed <code>terraform fmt -check</code>, not provider schema validation. <strong>Applying rents a real server and costs money</strong>: the lesson does not ask you to apply; if you do, <code>destroy</code> right away and check the vendor's dashboard. Server type and location (<code>cx23</code>, <code>nbg1</code>) come from the documentation examples and may change over time.</p></div>
<p>Your VPS vendor has no provider (or only an abandoned community one)? That is fine: create the machine once on the vendor's site, pass its IP as a variable so Terraform handles DNS and R2, and leave the inside of the machine to Ansible (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">Chapter 7</a>).</p>

<h3>Reading provider docs like a medicine label</h3>
<p>Nobody remembers every argument. The real skill is looking it up quickly and correctly. Open the provider page on the registry and go in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Select the right version</span><span class="lz-d">The page defaults to the latest. Switch to the one in your lock file.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Front page: authentication</span><span class="lz-d">Which environment variable, which permissions.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Example Usage</span><span class="lz-d">A working shape, but its values are not recommendations.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Required / Optional / Read-Only</span><span class="lz-d">Must write / may write / can only read.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">The small print</span><span class="lz-d">Which change forces replacement, which fields are deprecated, how to import.</span></div>
</div>
<p>The small print is what pays. Three examples read on 08/12/2026:</p>
<ul>
<li><code>hcloud_server.ssh_keys</code>: injected only at creation; changing the list means <strong>destroying and recreating the server</strong>.</li>
<li><code>cloudflare_r2_bucket.location</code>: honoured only when the bucket is first created.</li>
<li><code>cloudflare_dns_record</code>: <code>name</code>, <code>ttl</code>, <code>type</code>, <code>zone_id</code> are required; <code>content</code>, <code>proxied</code> are optional; <code>id</code>, <code>created_on</code> are read-only.</li>
</ul>
<p>The docs follow the provider's <strong>schema</strong> (the list of fields and types). After <code>init</code> you can ask for the schema directly; this is the one for <code>terraform_data</code>, run in the <code>planleak</code> folder:</p>
<pre><code class="language-bash">terraform providers schema -json | jq -r '.provider_schemas[].resource_schemas.terraform_data.block.attributes
  | to_entries[] | [.key, (if .value.required then "required" elif .value.optional then "optional"
  else "computed (read only)" end)] | @tsv'</code></pre>
<div class="out">$ terraform providers schema -json | jq -r '…'
id	computed (read only)
input	optional
output	computed (read only)
triggers_replace	optional</div>

<h3>What if…?</h3>
<ul>
<li><strong>A teammate forgets to commit the lock file?</strong> Each machine may pick a different release within the constraint. Your plan and CI's plan differ although the code is identical.</li>
<li><strong>Two branches both changed the lock file and Git reports a conflict?</strong> Do not merge hashes by hand. Keep one side, rerun <code>init</code> (or <code>providers lock</code>), review the diff.</li>
<li><strong>The registry is unreachable?</strong> A machine that already ran <code>init</code> still has its packages in <code>.terraform</code>; a clean CI machine cannot download providers. Companies solve this with an internal mirror, the mechanism you just tried.</li>
<li><strong>Provider folders eat the disk?</strong> Point <code>TF_PLUGIN_CACHE_DIR</code> at a directory that <em>already exists</em> so projects share it. Terraform never cleans this cache for you.</li>
</ul>

<h3>Does cuongthai.com need this yet?</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS, images and video in R2, deployed by a script. You already know "pinning dependencies" from npm's <code>package-lock.json</code>; <code>.terraform.lock.hcl</code> is the same idea for providers.</p>
<ul>
<li><strong>Worth it when</strong>: DNS and buckets must be rebuilt fast, you need a realistic test environment, or every DNS change should have a reviewer and a history.</li>
<li><strong>Not needed when</strong>: there is one existing VPS and a few rarely changed records. Do not add a VPS provider just to "manage" a running production machine; a wrong import is a real risk (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>).</li>
<li><strong>With or without Terraform</strong>: keep test and real tokens apart. On 10/10/2026, running tests on a personal machine with the real R2 keys left junk in the production bucket. An environment variable is only safe when it holds the right key.</li>
</ul>

<h3>How it is done at work</h3>
<ul>
<li><strong>An intern's first week</strong>: you inherit someone else's Terraform repository. First read <code>versions.tf</code> and the lock file, check your <code>terraform</code> version against <code>required_version</code>, then <code>init</code> <em>without</em> <code>-upgrade</code>. If <code>git status</code> shows the lock file changed, ask before committing.</li>
<li>A provider upgrade is its own pull request: after every <code>init -upgrade</code>, rerun <code>terraform providers lock -platform=…</code> for all platforms before committing; attach the lock file diff, changelog link and plan. Not mixed with features.</li>
<li>The lock file holds checksums for every platform the team uses; CI runs <code>terraform init -lockfile=readonly</code>.</li>
<li>Tokens live in the CI secret store, split per environment, narrowly scoped; nobody sends them over chat.</li>
<li>Some clients require an internal mirror or an allow-list of providers. Ask before adding a community provider.</li>
<li>Runbook (incident handbook) for a checksum mismatch: stop, do not delete the lock file, tell the owner.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern). "What is a provider? How does it differ from a resource?"</strong><br>Sample: "A provider is a plugin that knows how to call a platform's API; a resource is one concrete thing that provider manages, such as a DNS record."<br>Follow-up: "Why not build every provider into Terraform core?" — so each vendor releases on its own schedule and a project downloads only what it uses.<br>Common mistake: saying a provider is "a cloud vendor". <code>random</code> and <code>tls</code> are providers tied to no cloud.</p>
<p><strong>2 (intern/fresher). "What is .terraform.lock.hcl for, and do you commit it?"</strong><br>Sample: "It records the selected provider versions and their checksums so every machine installs the same release and the same package. Yes, commit it."<br>Follow-up: "You already pin the version, why bother?" — a range still allows many releases; and a version number does not verify package contents, a checksum does.<br>Common mistake: thinking it locks modules too, or confusing it with <em>state</em> locking (which stops two people applying at once, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>).</p>
<p><strong>3 (1–2 years). "init works on your laptop but CI reports a checksum mismatch. Why?"</strong><br>Sample: "Usually the lock file only has hashes for my platform, for example after installing through a mirror. I run <code>terraform providers lock -platform=…</code> for each platform and commit. If all platforms are present and it still fails, I treat the package as changed and investigate."<br>Follow-up: "Why not delete the lock file in CI?" — you lose integrity checking and each run may use a different release.<br>Common mistake: suggesting <code>init -upgrade</code> in CI.</p>
<p><strong>4 (3+ years). "How do you handle a major provider upgrade across many projects?"</strong><br>Sample: "Reusable modules set only lower bounds, root modules set upper bounds. Read the upgrade guide, try it in dev, require a plan with no unintended deletions, roll through projects one by one; lock file changes go through pull requests."<br>Follow-up: "And rolling back?" — restore the code and the lock file, but state may already have been written with the new schema, so keep a state copy before applying.<br>Common mistake: treating a provider upgrade as just changing a number.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>providers23/app</code> (after <code>export TF_CLI_CONFIG_FILE="$PWD/../lab.tfrc"</code>, <code>main.tf</code> at <code>"~&gt; 1.0"</code>, lock file at 1.3.0): run <code>../make-mirror.sh 1.4.0</code>, predict which release <code>init</code> picks, then run it. Then <code>terraform init -upgrade</code>.</li>
<li>Count with <code>grep -c h1: .terraform.lock.hcl</code>. Add platforms with <code>terraform providers lock -fs-mirror=../mirror -platform=darwin_arm64 -platform=linux_amd64</code> and count again.</li>
<li>Change the constraint to <code>"~&gt; 1.0.0"</code>, predict the error, run <code>init</code>, then <code>init -upgrade</code>. Which release gets installed?</li>
<li>Open the <code>cloudflare_r2_bucket</code> page of the provider docs for version 5.30.0 and write down the two required arguments and one optional argument.</li>
<li>Clean up: <code>unset TF_CLI_CONFIG_FILE</code>.</li>
</ol><p><strong>Done when:</strong> step 1: plain <code>init</code> stays on 1.3.0 (the "Reusing previous version" line) and <code>-upgrade</code> installs 1.4.0. Step 2: the count goes 1 then 2 (1 then 3 if your machine is neither of those platforms). Step 3: the "locked provider … does not match configured version constraint" error, then 1.0.5 after <code>-upgrade</code>. Step 4: <code>account_id</code>, <code>name</code> and for instance <code>location</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Provider</span><span class="v">A program that teaches Terraform to manage one platform or one kind of job.</span></div>
<div class="kv"><span class="k">Registry</span><span class="v">Where providers, modules and their documentation are published.</span></div>
<div class="kv"><span class="k">Version constraint</span><span class="v">The allowed range of releases, e.g. <code>~&gt; 5.30</code>.</span></div>
<div class="kv"><span class="k">Dependency lock file</span><span class="v"><code>.terraform.lock.hcl</code>: the selected release and its checksums.</span></div>
<div class="kv"><span class="k">Checksum / hash</span><span class="v">A package fingerprint; changed contents give a changed fingerprint.</span></div>
<div class="kv"><span class="k">Mirror</span><span class="v">A source of providers other than the registry: a folder or an internal server.</span></div>
<div class="kv"><span class="k">Alias</span><span class="v">A second configuration of the same provider.</span></div>
<div class="kv"><span class="k">Schema</span><span class="v">The fields of a resource, their types, and whether they are required or read-only.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A provider is the publisher's program running with your token; read <code>source</code> before trusting it.</li>
<li><code>required_providers</code> gives source and version range; the <code>provider</code> block gives connection settings.</li>
<li>The lock file holds the exact release and checksums; <code>init</code> reuses them, only <code>-upgrade</code> changes them; commit it.</li>
<li>Teams on several platforms record all checksums with <code>terraform providers lock</code>.</li>
<li>Pass tokens through the provider's environment variable; Terraform variables sit in clear text in a saved plan.</li>
<li>Read the docs of the version you use, including the "changing this replaces it" notes.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/providers/requirements" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Provider Requirements</span><span class="lc-sub">required_providers, source addresses, constraints for root and reusable modules.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/files/dependency-lock" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform — Dependency Lock File</span><span class="lc-sub">When the lock file changes, h1 and zh, checksums for several platforms.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/version-constraints" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Terraform — Version Constraints</span><span class="lc-sub">What every operator means and how pre-releases are treated.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Registry — Cloudflare provider</span><span class="lc-sub">Authentication and every resource. Switch to the version you pinned.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Official advisory on version tags redirected to a malicious commit (2025).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Provider và registry</span>
<h2>Provider là chương trình người khác viết, chạy trên máy bạn, cầm token của bạn — nên phải chọn đúng nguồn, ghim đúng bản và đưa token đúng cửa</h2>
<p class="lead">Terraform không tự biết Cloudflare hay một hãng VPS là gì; nó nhờ <strong>provider</strong> (trình cắm cho một nền tảng). Học xong bài này bạn khai được <code>required_providers</code>, đọc được tệp <code>.terraform.lock.hcl</code> và các lỗi <code>init</code> quanh nó, đưa token qua biến môi trường mà không rò, và tự tra được một tài nguyên lạ trong tài liệu provider.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản</a>: <code>init</code> tải provider theo <code>required_providers</code>, ghi phiên bản đã chọn kèm mã băm vào <code>.terraform.lock.hcl</code>; tệp khoá được commit, thư mục <code>.terraform/</code> thì không. Bài này đi tiếp: tự tay làm tệp khoá đổi, hỏng, từ chối; nhiều nền tảng; xác thực; <code>random</code>, <code>tls</code>, VPS; cách đọc tài liệu. Chưa học khoá AWS vẫn theo được.</p></div>
<p>Nhắc từ <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">bài 2.1</a>: phải khai <code>cloudflare/cloudflare</code>, nếu không Terraform đoán nhầm <code>hashicorp/cloudflare</code>.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, <code>jq</code>, Node 22+, shell bash hoặc zsh (Windows: dùng WSL). Phần chạy thử không cần mạng, không cần tài khoản. Output trong bài chạy bằng Terraform <strong>1.5.7</strong> trên macOS arm64; bản mới hơn (hiện hành là 1.17.3 theo ngày soạn) có thể in khác vài dòng.</p>

<h3>Provider là "thợ chuyên một hãng", registry là danh bạ thợ</h3>
<p>Bạn sửa nhà. Chủ thầu giữ bản vẽ và sổ công trình, nhưng không tự đấu điện của hãng A hay lắp máy lạnh của hãng B. Chủ thầu gọi thợ chuyên hãng đó. Trong Terraform:</p>
<ul>
<li><strong>Core</strong> (phần lõi, chương trình <code>terraform</code>) là chủ thầu: đọc <code>.tf</code>, tính plan, giữ state.</li>
<li><strong>Provider</strong> là thợ: một chương trình riêng, biết tài nguyên nào tồn tại và gọi API của nền tảng ra sao.</li>
<li><strong>Registry</strong> (kho công bố, mặc định <code>registry.terraform.io</code>) là danh bạ: nơi <code>init</code> tìm thợ và nơi bạn đọc tài liệu của thợ.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Core đọc cấu hình</span><span class="lz-d">Thấy cần provider nào, bản nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">init lấy thợ về</span><span class="lz-d">Hỏi registry (hoặc mirror), tải gói đúng hệ điều hành vào <code>.terraform/providers</code>, ghi tệp khoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">plan/apply gọi thợ</span><span class="lz-d">Core chạy provider như một tiến trình con và nói chuyện với nó qua giao thức plugin.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thợ gọi API</span><span class="lz-d">Provider dùng token của bạn để tạo, đọc, sửa, xoá thứ thật.</span></div>
</div>
<p>Địa chỉ đầy đủ của một provider có dạng <code>[HOSTNAME/]NAMESPACE/TYPE</code> (máy chủ registry / không gian tên của người phát hành / loại). Bỏ trống hostname thì mặc định là <code>registry.terraform.io</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">registry.terraform.io</span><span class="lz-v">Danh bạ nào. Thường được bỏ qua khi viết. (OpenTofu có registry riêng: <code>registry.opentofu.org</code>.)</span></div>
<div class="lz-layer"><span class="lz-k">cloudflare</span><span class="lz-v">Namespace: AI phát hành. Đây là phần phải đọc kỹ nhất.</span></div>
<div class="lz-layer"><span class="lz-k">cloudflare</span><span class="lz-v">Type: nền tảng nào.</span></div>
</div>
<p>Registry gắn nhãn cho từng provider. Nhãn trả lời câu "ai chịu trách nhiệm":</p>
<table>
<thead><tr><th>Nhãn</th><th>Ai duy trì (theo tài liệu registry)</th><th>Ví dụ trong bài</th></tr></thead>
<tbody>
<tr><td>Official (chính chủ)</td><td>HashiCorp sở hữu và duy trì (tài liệu liệt kê các namespace như <code>hashicorp</code>)</td><td><code>hashicorp/random</code>, <code>hashicorp/tls</code></td></tr>
<tr><td>Partner / Partner Premier (đối tác)</td><td>Công ty bên thứ ba viết cho API của chính họ, đã qua chương trình đối tác</td><td>Xem nhãn hiện tại của provider trên trang registry</td></tr>
<tr><td>Community (cộng đồng)</td><td>Cá nhân hoặc nhóm tự đăng</td><td>Đọc mã và lịch sử trước khi dùng</td></tr>
<tr><td>Archived (đã ngừng)</td><td>Không còn được duy trì</td><td>Đừng bắt đầu dự án mới với nó</td></tr>
</tbody>
</table>

<h3>Khai báo required_providers: mỗi thợ ba thông tin</h3>
<p>Mỗi mục trong <code>required_providers</code> có: <strong>local name</strong> (tên gọi trong module này, ví dụ <code>cloudflare</code>), <strong><code>source</code></strong> (địa chỉ ở trên) và <strong><code>version</code></strong> (ràng buộc phiên bản). Quy ước hay gặp là tệp <code>versions.tf</code>. Đây là tệp khai bốn provider của bài:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~&gt; 1.71"
    }
    random = {
      source  = "hashicorp/random"
      version = "~&gt; 3.9"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~&gt; 4.4"
    }
  }
}</code></pre>
<p>Còn block <code>provider "…" { }</code> là chuyện khác. Một bên là "tuyển thợ nào", bên kia là "dặn thợ làm với tài khoản nào":</p>
<div class="kv-grid">
<div class="kv"><span class="k">required_providers (cần thợ nào)</span><span class="v">Nguồn và phiên bản. Module nào dùng provider cũng phải khai, kể cả module con.</span></div>
<div class="kv"><span class="k">provider "x" { } (cấu hình thợ)</span><span class="v">Region, endpoint, thông tin xác thực. Chỉ đặt ở module gốc.</span></div>
<div class="kv"><span class="k">required_version (bản Terraform)</span><span class="v">Ràng buộc cho chính chương trình <code>terraform</code>, không phải cho provider.</span></div>
</div>
<p>Lệnh <code>terraform providers</code> liệt kê những gì cấu hình đang đòi, không tải gì. Hãy tạo một thư mục riêng cho nó (cuối bài còn dùng lại), lưu tệp trên thành <code>versions.tf</code> rồi chạy lệnh:</p>
<pre><code class="language-bash">mkdir -p iac-lab/multi &amp;&amp; cd iac-lab/multi    # đứng ở thư mục đang chứa iac-lab
# lưu tệp trên thành versions.tf tại đây, rồi:
terraform providers
cd ../..                                      # quay về chỗ cũ cho phần sau</code></pre>
<p>Thứ tự các dòng trong cây có thể khác nhau giữa các lần chạy.</p>
<div class="out">$ terraform providers

Providers required by configuration:
.
├── provider[registry.terraform.io/hetznercloud/hcloud] ~&gt; 1.71
├── provider[registry.terraform.io/hashicorp/random] ~&gt; 3.9
├── provider[registry.terraform.io/hashicorp/tls] ~&gt; 4.4
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>

<h3>Chạy thật không cần mạng: tự làm một "registry" trên đĩa</h3>
<p>Muốn thấy tệp khoá hoạt động thì phải có provider để tải. Terraform cho phép lấy provider từ một <strong>filesystem mirror</strong> (bản sao kho provider nằm trên đĩa; công ty dùng nó cho máy không ra internet). Ta tạo vài gói <em>giả</em> tên <code>lab.invalid/demo/greet</code> với nhiều số phiên bản. Đuôi <code>.invalid</code> là tên miền dành riêng, không bao giờ tồn tại thật.</p>
<div class="callout warn"><p><strong>Nói rõ để không hiểu nhầm.</strong> "Provider" này chỉ là một script tí hon. Nó <strong>không</strong> tạo được tài nguyên, không chạy được <code>plan</code>. Thứ thật trong thí nghiệm là bộ máy của <code>init</code>: chọn phiên bản, tính mã băm, ghi và kiểm tệp khoá. Với registry thật còn có thêm kiểm chữ ký, nên chỗ ta thấy <code>(unauthenticated)</code> (chưa xác thực được người phát hành) bạn sẽ thấy dòng "signed by …".</p></div>
<pre><code class="language-bash">cd iac-lab
mkdir -p providers23/app
cd providers23
# tạo tệp make-mirror.sh với nội dung bên dưới, rồi:
chmod +x make-mirror.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tạo các gói provider GIẢ trong ./mirror để học "terraform init" mà không cần mạng.
# Cách dùng: ./make-mirror.sh PHIÊN_BẢN [PHIÊN_BẢN ...]
set -euo pipefail

here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
mine=$(terraform version -json | jq -r .platform)

for version in "$@"; do
  for platform in $(printf '%s&#92;n' darwin_arm64 linux_amd64 "$mine" | sort -u); do
    dir="$here/mirror/lab.invalid/demo/greet/$version/$platform"
    file="$dir/terraform-provider-greet_v$version"
    mkdir -p "$dir"
    printf '#!/bin/sh&#92;necho "fake provider %s for %s"&#92;n' "$version" "$platform" &gt;"$file"
    chmod +x "$file"
  done
  echo "published lab.invalid/demo/greet $version"
done

# Tệp cấu hình CLI CHỈ có mirror trên đĩa: Terraform không liên hệ registry nào.
cat &gt;"$here/lab.tfrc" &lt;&lt;TFRC
provider_installation {
  filesystem_mirror {
    path = "$here/mirror"
  }
}
TFRC</code></pre>
<pre><code class="language-bash">./make-mirror.sh 1.0.0 1.0.5 1.2.0 2.0.0 2.1.0-beta1
export TF_CLI_CONFIG_FILE="$PWD/lab.tfrc"    # chỉ có tác dụng trong cửa sổ terminal này
cd app</code></pre>
<div class="out">$ ./make-mirror.sh 1.0.0 1.0.5 1.2.0 2.0.0 2.1.0-beta1
published lab.invalid/demo/greet 1.0.0
published lab.invalid/demo/greet 1.0.5
published lab.invalid/demo/greet 1.2.0
published lab.invalid/demo/greet 2.0.0
published lab.invalid/demo/greet 2.1.0-beta1</div>
<p>Biến <code>TF_CLI_CONFIG_FILE</code> bảo Terraform dùng tệp cấu hình CLI khác thay cho tệp mặc định (<code>~/.terraformrc</code>). Trong <code>app/</code>, tạo <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    greet = {
      source  = "lab.invalid/demo/greet"
      version = "~&gt; 1.0"
    }
  }
}</code></pre>
<pre><code class="language-bash">terraform providers
terraform init</code></pre>
<div class="out">$ terraform providers

Providers required by configuration:
.
└── provider[lab.invalid/demo/greet] ~&gt; 1.0</div>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0"...
- Installing lab.invalid/demo/greet v1.2.0...
- Installed lab.invalid/demo/greet v1.2.0 (unauthenticated)

Terraform has created a lock file .terraform.lock.hcl to record the provider
selections it made above. Include this file in your version control repository
so that Terraform can guarantee to make the same selections by default when
you run "terraform init" in the future.


Warning: Incomplete lock file information for providers

Due to your customized provider installation methods, Terraform was forced to
calculate lock file checksums locally for the following providers:
  - lab.invalid/demo/greet

The current .terraform.lock.hcl file only includes checksums for
darwin_arm64, so Terraform running on another platform will fail to install
these providers.

To calculate additional checksums for another platform, run:
  terraform providers lock -platform=linux_amd64
(where linux_amd64 is the platform to generate)

Terraform has been successfully initialized!</div>
<p>Đọc ba dòng giữa: <em>tìm</em> các bản khớp <code>~&gt; 1.0</code>, <em>chọn</em> 1.2.0, <em>cài</em>. Bản 2.0.0 có sẵn trong mirror nhưng không được chọn. Phần cảnh báo cuối là chuyện nền tảng, ta xử lý ở dưới.</p>

<h3>Ràng buộc phiên bản: bạn cho phép thợ "mới" tới đâu</h3>
<p>Số phiên bản đọc là <code>lớn.nhỏ.vá</code> (major.minor.patch). Theo quy ước phiên bản ngữ nghĩa, đổi số lớn là có thể phá cách dùng cũ.</p>
<table>
<thead><tr><th>Viết</th><th>Cho phép</th></tr></thead>
<tbody>
<tr><td><code>"5.30.0"</code> hoặc <code>"= 5.30.0"</code></td><td>Đúng một bản đó</td></tr>
<tr><td><code>"~&gt; 5.30"</code></td><td>5.30 trở lên, dưới 6.0 (chỉ số ngoài cùng bên phải được tăng)</td></tr>
<tr><td><code>"~&gt; 5.30.0"</code></td><td>5.30.0, 5.30.1, …; không lên 5.31</td></tr>
<tr><td><code>"&gt;= 5.30"</code></td><td>Mọi bản mới hơn, kể cả bản lớn kế tiếp</td></tr>
<tr><td><code>"&gt;= 5.30, &lt; 6.0"</code></td><td>Nhiều điều kiện, cách nhau bằng dấu phẩy</td></tr>
<tr><td><code>"!= 5.31.0"</code></td><td>Loại riêng một bản lỗi (dùng kèm điều kiện khác)</td></tr>
</tbody>
</table>
<p>Đừng tin bảng, hãy thử. Vẫn đứng trong <code>app/</code>:</p>
<pre><code class="language-bash">for c in "1.0.5" "~&gt; 1.0.0" "~&gt; 1.0" "&gt;= 1.0" "&gt;= 1.0, &lt; 1.2" "2.1.0-beta1"; do
  rm -rf ../c &amp;&amp; mkdir ../c &amp;&amp; sed "s/&#92;"~&gt; 1.0&#92;"/&#92;"$c&#92;"/" main.tf &gt; ../c/main.tf
  printf '%-18s ' "$c"; (cd ../c &amp;&amp; terraform init -no-color | grep -o 'Installed .* v[^ ]*')
done</code></pre>
<p>Kết quả, được script của bài in gọn lại (lệnh trên in cùng số phiên bản, khác cách trình bày):</p>
<div class="out">version = "1.0.5"            -&gt; 1.0.5
version = "~&gt; 1.0.0"         -&gt; 1.0.5
version = "~&gt; 1.0"           -&gt; 1.2.0
version = "&gt;= 1.0"           -&gt; 2.0.0
version = "&gt;= 1.0, &lt; 1.2"    -&gt; 1.0.5
version = "2.1.0-beta1"      -&gt; 2.1.0-beta1</div>
<p>Hai điều đáng nhớ. <code>&gt;= 1.0</code> nhảy thẳng lên 2.0.0. Và <code>2.1.0-beta1</code> (bản thử nghiệm) <em>không</em> được <code>&gt;=</code> hay <code>~&gt;</code> chọn; chỉ khi viết đúng tên bản đó.</p>
<p>Chọn gì? Tài liệu Terraform khuyên: <strong>module gốc</strong> (nơi bạn chạy lệnh) đặt cả cận dưới lẫn cận trên, thường bằng <code>~&gt;</code>; <strong>module dùng lại</strong> chỉ đặt bản tối thiểu (<code>&gt;= …</code>) để không trói người gọi. Khoá này ghim hẳn <code>5.30.0</code> cho Cloudflare để mọi người thấy cùng tham số.</p>

<h3>.terraform.lock.hcl: biên bản "đã chọn đúng người này"</h3>
<p>Ràng buộc là <em>yêu cầu tuyển dụng</em>. Tệp khoá là <em>hồ sơ người đã được nhận</em>: đúng một phiên bản, kèm "dấu vân tay" của gói.</p>
<div class="out">$ cat .terraform.lock.hcl
# This file is maintained automatically by "terraform init".
# Manual edits may be lost in future updates.

provider "lab.invalid/demo/greet" {
  version     = "1.2.0"
  constraints = "~&gt; 1.0"
  hashes = [
    "h1:0ftowp5vWPYCvSbQX+iu6Tesft9zFDMCi2tsuzjnfTI=",
  ]
}</div>
<div class="kv-grid">
<div class="kv"><span class="k">version</span><span class="v">Bản đã chọn. Lần sau <code>init</code> lấy lại đúng bản này.</span></div>
<div class="kv"><span class="k">constraints</span><span class="v">Ràng buộc tại lúc chọn, để đối chiếu.</span></div>
<div class="kv"><span class="k">h1: (mã băm nội dung)</span><span class="v">SHA256 tính trên nội dung gói. Đổi một byte là mã khác hẳn.</span></div>
<div class="kv"><span class="k">zh: (mã băm tệp zip)</span><span class="v">Dạng cũ, băm trên tệp <code>.zip</code> chính thức; xuất hiện khi cài từ registry.</span></div>
</div>
<p>Cài từ đâu quyết định tệp khoá nhận được bao nhiêu mã. Cài <em>trực tiếp từ registry</em>, <code>init</code> thường ghi <code>zh:</code> cho gói của <strong>mọi nền tảng</strong> (lấy từ danh sách mã mà người phát hành đã ký), còn <code>h1:</code> chỉ cho gói máy bạn đã cài. Thí nghiệm của bài dùng mirror nên chỉ có một <code>h1:</code>.</p>
<p>Giờ giả lập "hãng vừa ra bản mới": công bố 1.3.0, xoá thư mục <code>.terraform</code> (như một máy CI sạch), rồi <code>init</code> lại.</p>
<pre><code class="language-bash">cp .terraform.lock.hcl ../lock.before
../make-mirror.sh 1.3.0
rm -rf .terraform
terraform init</code></pre>
<div class="out">$ ../make-mirror.sh 1.3.0
published lab.invalid/demo/greet 1.3.0
$ rm -rf .terraform
$ terraform init

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file
- Installing lab.invalid/demo/greet v1.2.0...
- Installed lab.invalid/demo/greet v1.2.0 (unauthenticated)

Terraform has been successfully initialized!</div>
<p><code>Reusing previous version … from the dependency lock file</code>: có bản mới hơn khớp ràng buộc, Terraform vẫn dùng 1.2.0. Đây chính là việc của tệp khoá. Muốn nâng thì phải nói ra:</p>
<pre><code class="language-bash">terraform init -upgrade
diff ../lock.before .terraform.lock.hcl</code></pre>
<div class="out">$ terraform init -upgrade

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0"...
- Installing lab.invalid/demo/greet v1.3.0...
- Installed lab.invalid/demo/greet v1.3.0 (unauthenticated)

Terraform has made some changes to the provider dependency selections recorded
in the .terraform.lock.hcl file. Review those changes and commit them to your
version control system if they represent changes you intended to make.


Warning: Incomplete lock file information for providers

Due to your customized provider installation methods, Terraform was forced to
calculate lock file checksums locally for the following providers:
  - lab.invalid/demo/greet

The current .terraform.lock.hcl file only includes checksums for
darwin_arm64, so Terraform running on another platform will fail to install
these providers.

To calculate additional checksums for another platform, run:
  terraform providers lock -platform=linux_amd64
(where linux_amd64 is the platform to generate)

Terraform has been successfully initialized!</div>
<div class="out">$ diff ../lock.before .terraform.lock.hcl
5c5
&lt;   version     = "1.2.0"
---
&gt;   version     = "1.3.0"
8c8
&lt;     "h1:0ftowp5vWPYCvSbQX+iu6Tesft9zFDMCi2tsuzjnfTI=",
---
&gt;     "h1:+AvZyjksEXTBGnuNH5HsaMJdfcbokuWNCPaY1pirpaY=",
[exit 1]</div>
<p>Hai dòng đổi: số phiên bản và mã băm. Trong công ty, đây là một pull request riêng, người duyệt đọc changelog của provider và bản plan. (Mã thoát 1 của <code>diff</code> chỉ nghĩa là "hai tệp khác nhau".)</p>
<div class="callout warn"><p><strong><code>-upgrade</code> sang bản mới thì thay cả danh sách mã băm.</strong> Mã băm thuộc về một phiên bản cụ thể. Mã của nền tảng khác mà bạn đã thêm cho bản cũ không dùng được cho bản mới, và Terraform không tự thêm lại cho đủ. Cảnh báo <code>Incomplete lock file information</code> ở output trên nói đúng điều đó. Quy tắc: <strong>sau mỗi <code>init -upgrade</code>, chạy lại <code>terraform providers lock -platform=…</code> cho mọi nền tảng rồi mới commit.</strong></p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">init, chưa có tệp khoá</div><div class="lz-nsub">Chọn bản mới nhất khớp ràng buộc rồi ghi lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">init, đã có tệp khoá</div><div class="lz-nsub">Dùng lại bản đã ghi, kiểm mã băm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">init -upgrade</div><div class="lz-nsub">Bỏ qua lựa chọn cũ, chọn bản mới nhất khớp ràng buộc, ghi đè.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">providers lock, git diff, commit</div><div class="lz-nsub">Sau <code>-upgrade</code>, khoá lại mọi nền tảng; rồi con người duyệt thay đổi của tệp khoá như duyệt mã.</div></div></div>
</div>
<p>Một giới hạn quan trọng: tệp khoá hiện chỉ theo dõi <strong>provider</strong>, không khoá phiên bản module tải từ xa. Module phải ghim ngay ở <code>version</code> hoặc ref của nó (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">bài 5.2</a>).</p>

<h3>Mac ở nhà, Linux trên CI: tệp khoá phải biết cả hai</h3>
<p>Mỗi hệ điều hành và kiểu chip có một gói riêng (<code>darwin_arm64</code>, <code>linux_amd64</code>…), nên có mã băm riêng. Cảnh báo lúc <code>init</code> nói đúng chuyện đó: vì cài từ mirror, Terraform chỉ tự tính được mã cho máy đang đứng. Thêm nền tảng của CI:</p>
<pre><code class="language-bash">terraform providers lock -fs-mirror=../mirror -platform=darwin_arm64 -platform=linux_amd64
cat .terraform.lock.hcl</code></pre>
<div class="out">$ terraform providers lock -fs-mirror=../mirror -platform=darwin_arm64 -platform=linux_amd64
- Fetching lab.invalid/demo/greet 1.3.0 for darwin_arm64...
- Retrieved lab.invalid/demo/greet 1.3.0 for darwin_arm64 (unauthenticated)
- Fetching lab.invalid/demo/greet 1.3.0 for linux_amd64...
- Retrieved lab.invalid/demo/greet 1.3.0 for linux_amd64 (unauthenticated)
- Obtained lab.invalid/demo/greet checksums for linux_amd64; Additional checksums for this platform are now tracked in the lock file
- Obtained lab.invalid/demo/greet checksums for darwin_arm64; All checksums for this platform were already tracked in the lock file

Success! Terraform has updated the lock file.

Review the changes in .terraform.lock.hcl and then commit to your
version control system to retain the new checksums.</div>
<div class="out">$ cat .terraform.lock.hcl
# This file is maintained automatically by "terraform init".
# Manual edits may be lost in future updates.

provider "lab.invalid/demo/greet" {
  version     = "1.3.0"
  constraints = "~&gt; 1.0"
  hashes = [
    "h1:+AvZyjksEXTBGnuNH5HsaMJdfcbokuWNCPaY1pirpaY=",
    "h1:T3h1jqExjsxJmh13twgOOY0y7rHe29GVVSiHDyRAUtk=",
  ]
}</div>
<p>Giờ có hai dòng <code>h1:</code>. Với registry thật, bỏ <code>-fs-mirror</code>: <code>terraform providers lock -platform=linux_amd64 -platform=darwin_arm64</code>. Ai quen chuyện "chạy được trên máy em" sẽ thấy quen: cuongthai.com từng có lần (18/08/2026) ảnh backend dựng xanh nhưng không chạy được vì engine Prisma không hợp nền của ảnh, API trả 502 khoảng bảy phút. Khác công cụ, cùng bài học: thứ nhị phân phụ thuộc nền tảng, phải nghĩ tới máy sẽ <em>chạy</em> nó.</p>
<p><strong>Có phải cứ không chạy <code>providers lock</code> là CI hỏng?</strong> Không. Còn tuỳ provider được cài từ đâu:</p>
<table>
<thead><tr><th>Cách cài lúc ghi tệp khoá</th><th>Tệp khoá thường có</th><th>CI chạy nền tảng khác</th></tr></thead>
<tbody>
<tr><td>Trực tiếp từ registry</td><td><code>zh:</code> của mọi nền tảng, <code>h1:</code> của máy đã cài</td><td>Thường qua, nhờ <code>zh:</code></td></tr>
<tr><td>Mirror (như thí nghiệm này)</td><td>Có thể chỉ có mã của nền tảng hiện tại</td><td>Báo sai mã băm</td></tr>
<tr><td>Plugin cache (<code>TF_PLUGIN_CACHE_DIR</code>)</td><td>Mặc định lần đầu vẫn lấy từ nguồn gốc nên đủ; nếu bật <code>TF_PLUGIN_CACHE_MAY_BREAK_DEPENDENCY_LOCK_FILE</code> thì có thể chỉ có mã của nền tảng hiện tại</td><td>Có thể báo sai mã băm</td></tr>
</tbody>
</table>
<p>Dù cài kiểu nào, vẫn nên chạy <code>providers lock</code> để ghi đủ mã cho mọi nền tảng đội dùng. Và nhớ chạy lại sau mỗi lần <code>init -upgrade</code>: bạn sẽ thấy số dòng <code>h1:</code> tụt từ 2 về 1 nếu đã thêm nền tảng rồi mới nâng bản.</p>

<h3>Khi init từ chối: năm lỗi nên tự gây ra một lần</h3>
<p><strong>1. Gói bị tráo, số phiên bản giữ nguyên.</strong> Thêm một dòng vào tệp của bản 1.3.0:</p>
<pre><code class="language-bash">P=$(terraform version -json | jq -r .platform)
echo '# one extra line added by someone else' &gt;&gt; ../mirror/lab.invalid/demo/greet/1.3.0/$P/terraform-provider-greet_v1.3.0
rm -rf .terraform
terraform init</code></pre>
<div class="out">$ rm -rf .terraform
$ terraform init

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file
- Installing lab.invalid/demo/greet v1.3.0...

Error: Failed to install provider

Error while installing lab.invalid/demo/greet v1.3.0: the local package for
lab.invalid/demo/greet 1.3.0 doesn't match any of the checksums previously
recorded in the dependency lock file (this might be because the available
checksums are for packages targeting different platforms); for more
information: https://www.terraform.io/language/provider-checksum-verification
[exit 1]</div>
<p>Mã băm không khớp, <code>init</code> dừng. Đây là lúc tệp khoá cứu bạn. Khôi phục gói gốc bằng <code>../make-mirror.sh 1.3.0</code>.</p>
<p><strong>2. Đổi ràng buộc mà tệp khoá vẫn giữ bản cũ.</strong> Sửa <code>version</code> trong <code>main.tf</code> thành <code>"~&gt; 2.0"</code> rồi <code>terraform init</code>:</p>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file

Error: Failed to query available provider packages

Could not retrieve the list of available versions for provider
lab.invalid/demo/greet: locked provider lab.invalid/demo/greet 1.3.0 does not
match configured version constraint ~&gt; 2.0; must use terraform init -upgrade
to allow selection of new versions
[exit 1]</div>
<p>Thông báo chỉ luôn cách đi: <code>terraform init -upgrade</code>. Đừng chạy vội; lên bản lớn là việc phải đọc hướng dẫn nâng cấp (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">bài 6.3</a>). Sửa lại <code>"~&gt; 1.0"</code>.</p>
<p><strong>3. CI không được tự sửa tệp khoá.</strong> Cờ <code>-lockfile=readonly</code> (chỉ đọc) vẫn kiểm mã băm nhưng cấm ghi. Có tệp khoá đúng thì qua; xoá tệp khoá đi (giả như quên commit) thì dừng:</p>
<pre><code class="language-bash">terraform init -lockfile=readonly       # qua
rm .terraform.lock.hcl; rm -rf .terraform
terraform init -lockfile=readonly       # dừng
terraform init                          # tạo lại tệp khoá cho các thử nghiệm sau</code></pre>
<div class="out">$ terraform init -lockfile=readonly

Initializing the backend...

Initializing provider plugins...
- Reusing previous version of lab.invalid/demo/greet from the dependency lock file
- Installing lab.invalid/demo/greet v1.3.0...
- Installed lab.invalid/demo/greet v1.3.0 (unauthenticated)

Terraform has been successfully initialized!
[exit 0]</div>
<div class="out">$ rm .terraform.lock.hcl
$ terraform init -lockfile=readonly

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0"...
- Installing lab.invalid/demo/greet v1.3.0...
- Installed lab.invalid/demo/greet v1.3.0 (unauthenticated)

Error: Provider dependency changes detected

Changes to the required provider dependencies were detected, but the lock
file is read-only. To use and record these requirements, run "terraform init"
without the "-lockfile=readonly" flag.
[exit 1]</div>
<p><strong>4. Module gốc và module con đòi hai bản không giao nhau.</strong> Tạo <code>../clash/main.tf</code> (giống <code>app/main.tf</code> cộng một lời gọi module) và <code>../clash/modules/site/main.tf</code> (đòi <code>&gt;= 2.0</code>):</p>
<pre><code class="language-text">terraform {
  required_providers {
    greet = {
      source  = "lab.invalid/demo/greet"
      version = "~&gt; 1.0"
    }
  }
}

module "site" {
  source = "./modules/site"
}</code></pre>
<pre><code class="language-text">terraform {
  required_providers {
    greet = {
      source  = "lab.invalid/demo/greet"
      version = "&gt;= 2.0"
    }
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../clash/modules/site     # tạo hai tệp trên trong đó, rồi:
cd ../clash
terraform init -backend=false
terraform providers        # ai đang đòi bản nào?</code></pre>
<div class="out">$ terraform init
Initializing modules...
- site in modules/site

Initializing provider plugins...
- Finding lab.invalid/demo/greet versions matching "~&gt; 1.0, &gt;= 2.0.0"...

Error: Failed to query available provider packages

Could not retrieve the list of available versions for provider
lab.invalid/demo/greet: no available releases match the given constraints ~&gt;
1.0, &gt;= 2.0.0
[exit 1]</div>
<div class="out">$ terraform providers

Providers required by configuration:
.
├── provider[lab.invalid/demo/greet] ~&gt; 1.0
└── module.site
    └── provider[lab.invalid/demo/greet] &gt;= 2.0.0</div>
<p>Mọi ràng buộc trong cây module được <em>cộng lại</em> và phải cùng thoả. Cây của <code>terraform providers</code> chỉ ra thủ phạm.</p>
<p><strong>5. Gõ sai source.</strong> Tạo <code>../typo/main.tf</code> giống <code>app/main.tf</code> nhưng viết <code>demo/gret</code> thay vì <code>demo/greet</code>. Bạn đang đứng trong <code>clash</code>, nên phải sang thư mục mới, nếu không sẽ gặp lại lỗi của mục 4:</p>
<pre><code class="language-bash">mkdir -p ../typo &amp;&amp; cd ../typo
# tạo main.tf (source viết sai) tại đây, rồi:
terraform init</code></pre>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- Finding lab.invalid/demo/gret versions matching "~&gt; 1.0"...

Error: Failed to query available provider packages

Could not retrieve the list of available versions for provider
lab.invalid/demo/gret: provider lab.invalid/demo/gret was not found in any of
the search locations

  - …/providers23/mirror
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "init lỗi thì xoá tệp khoá cho nhanh".</strong> Xoá <code>.terraform.lock.hcl</code> làm lỗi biến mất vì bạn đã vứt luôn bằng chứng. Lần <code>init</code> sau chọn bản mới nhất và tin bất cứ gói nào nhận được. Cách đúng: đọc lỗi. Lỗi mã băm: hỏi vì sao gói khác (thiếu mã cho nền tảng này, hay gói thật sự đổi). Lỗi ràng buộc: <code>init -upgrade</code> có chủ đích, rồi duyệt diff.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bỏ TF_CLI_CONFIG_FILE sau khi thử.</strong> Biến còn đó thì terminal này chỉ biết mirror giả, và <code>init</code> một dự án Cloudflare thật sẽ báo không tìm thấy provider. Làm xong phần này, quay về <code>providers23</code> và chạy <code>unset TF_CLI_CONFIG_FILE</code> (bài Thực hành cần thì <code>export</code> lại).</p></div>

<h3>Góc kẻ xấu: cái nhãn phiên bản có thể bị dời, mã băm thì không</h3>
<p>Provider chạy với quyền của bạn trên máy bạn, đọc được biến môi trường được truyền cho nó. Kẻ xấu không cần phá Cloudflare, chỉ cần bạn chạy gói của chúng.</p>
<p>Chuyện tương tự ở hệ sinh thái bên cạnh: tháng 3/2025, action <code>tj-actions/changed-files</code> của GitHub Actions bị tấn công (CVE-2025-30066). Theo khuyến cáo GHSA-mrrh-fwg8-r2c3, kẻ tấn công sửa lại nhiều thẻ phiên bản đã có để trỏ vào một commit độc, làm lộ bí mật CI vào log. Người ghim theo <em>tên thẻ</em> nhận mã mới mà không đổi dòng nào. Đó không phải sự cố của Terraform, nhưng cho thấy vì sao ghim theo <em>nội dung</em> (mã băm) mạnh hơn ghim theo <em>tên</em>.</p>
<ul>
<li>Commit tệp khoá; mọi thay đổi mã băm mà không đổi <code>version</code> phải được giải thích.</li>
<li>Đọc kỹ <code>source</code> trong PR: một chữ khác ở namespace là một người phát hành khác.</li>
<li>Token chỉ đủ quyền cần, để gói xấu cũng làm được ít nhất có thể.</li>
<li>Tệp khoá <strong>không</strong> bảo vệ lần chọn đầu tiên: nếu bản đầu tiên bạn ghim đã xấu, nó khoá đúng bản xấu đó.</li>
</ul>

<h3>Xác thực bằng biến môi trường: đưa chìa tận tay, đừng dán lên bản vẽ</h3>
<p>Tệp <code>.tf</code> là bản vẽ, ai có repo đều đọc. Chìa khoá nhà không dán lên bản vẽ; bạn đưa tận tay thợ lúc làm. "Đưa tận tay" ở đây là <strong>environment variable</strong> (biến môi trường: cặp tên–giá trị mà tiến trình con được thừa hưởng — <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">đọc thêm ở Linux 8.3</a>).</p>
<table>
<thead><tr><th>Provider</th><th>Biến môi trường</th><th>Ghi chú (theo tài liệu provider)</th></tr></thead>
<tbody>
<tr><td><code>cloudflare/cloudflare</code></td><td><code>CLOUDFLARE_API_TOKEN</code></td><td>Cách được khuyên dùng. <code>api_key</code> + <code>email</code> là kiểu cũ; không dùng đồng thời với token.</td></tr>
<tr><td><code>hetznercloud/hcloud</code></td><td><code>HCLOUD_TOKEN</code></td><td>Token của một project Hetzner Cloud.</td></tr>
<tr><td><code>hashicorp/random</code>, <code>hashicorp/tls</code></td><td>Không cần</td><td>Phần dùng trong bài tạo giá trị ngay tại máy.</td></tr>
</tbody>
</table>
<p>Nhờ vậy block provider để trống:</p>
<pre><code class="language-text"># Không có token trong các block này: mỗi provider tự đọc biến môi trường của nó.
provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

provider "hcloud" {} # HCLOUD_TOKEN

# Tài nguyên random và tls dùng ở đây sinh giá trị ngay tại máy: không cần thông tin xác thực.</code></pre>
<p>Nạp token mà không để nó vào lịch sử shell (cách của bài 0.1). Chạy dòng đầu, dán token, Enter, rồi chạy dòng hai:</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN
export CLOUDFLARE_API_TOKEN
# làm xong việc:
unset CLOUDFLARE_API_TOKEN</code></pre>
<p>Vì sao cần <code>export</code>? Gán không thì biến chỉ ở trong shell; <code>terraform</code> (tiến trình con) không thấy. Tệp <code>demo.sh</code> dùng token giả, con của shell là Node:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
peek() {
  node -e 'const t = process.env.CLOUDFLARE_API_TOKEN; console.log(t ? "child sees a token, length " + t.length : "child sees NOTHING")'
}
CLOUDFLARE_API_TOKEN=fake-token-for-demo
peek
export CLOUDFLARE_API_TOKEN
peek
unset CLOUDFLARE_API_TOKEN
peek</code></pre>
<p>Từ thư mục <code>providers23</code> (đang ở <code>typo</code> thì <code>cd ..</code>), tạo thư mục <code>env</code>, lưu tệp trên thành <code>demo.sh</code> trong đó rồi chạy:</p>
<pre><code class="language-bash">mkdir -p env &amp;&amp; cd env     # đứng từ providers23
# lưu tệp trên thành demo.sh tại đây, rồi:
bash demo.sh
cd ..                      # về lại providers23</code></pre>
<div class="out">$ bash demo.sh
child sees NOTHING
child sees a token, length 19
child sees NOTHING</div>
<p><strong>Còn đưa token qua biến Terraform</strong> (<code>variable</code> + <code>TF_VAR_…</code>) thì sao? Nhìn thí nghiệm này, dùng đúng provider dựng sẵn, token giả:</p>
<pre><code class="language-text">variable "api_token" {
  type      = string
  sensitive = true
}

resource "terraform_data" "api" {
  input = "configured"
}</code></pre>
<pre><code class="language-bash">mkdir -p planleak &amp;&amp; cd planleak     # đứng trong providers23; lưu tệp trên thành main.tf
terraform init
TF_VAR_api_token=fake-token-for-demo terraform plan -out=tfplan
terraform show -json tfplan | jq -c .variables
rm tfplan</code></pre>
<div class="out">$ TF_VAR_api_token=fake-token-for-demo terraform plan -out=tfplan

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.api will be created
  + resource "terraform_data" "api" {
      + id     = (known after apply)
      + input  = "configured"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ terraform show -json tfplan | jq -c .variables
{"api_token":{"value":"fake-token-for-demo"}}</div>
<p>Màn hình không hề in token, nhưng <strong>tệp plan lưu nó dạng chữ rõ</strong>, dù đã <code>sensitive = true</code>. CI mà đính tệp plan làm artifact (tệp đính kèm của lượt chạy) là đính luôn token. <code>CLOUDFLARE_API_TOKEN</code> thì provider tự đọc, nó không phải biến Terraform nên không nằm trong danh sách này. Dù vậy, vẫn coi tệp plan và state là tài liệu mật (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>). Trong CI, cách tốt hơn token sống lâu là cấp quyền ngắn hạn (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>).</p>

<h3>Một provider, hai tài khoản: alias</h3>
<p>Đi OJT outsourcing, bạn có thể phải quản zone của công ty và zone của khách trong cùng cấu hình. <strong>alias</strong> (biệt danh) tạo cấu hình thứ hai cho cùng một provider: "vẫn thợ Cloudflare, nhưng đây là người cầm chìa nhà khách".</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

variable "client_token" {
  type      = string
  sensitive = true
}

# Cấu hình mặc định: đọc CLOUDFLARE_API_TOKEN.
provider "cloudflare" {}

# Cấu hình thứ hai của CÙNG provider, cho một tài khoản khác.
provider "cloudflare" {
  alias     = "client"
  api_token = var.client_token
}

variable "own_zone_id" {
  type = string
}

variable "client_zone_id" {
  type = string
}

module "own_site" {
  source  = "./modules/site"
  zone_id = var.own_zone_id
  host    = "check.own-lab.example"
}

module "client_site" {
  source  = "./modules/site"
  zone_id = var.client_zone_id
  host    = "check.client-lab.example"

  providers = {
    cloudflare = cloudflare.client
  }
}</code></pre>
<p>Module con <code>modules/site/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "&gt;= 5.30.0" # module dùng lại chỉ nêu bản tối thiểu
    }
  }
}

variable "zone_id" {
  type = string
}

variable "host" {
  type = string
}

# Không có block "provider" ở đây: bên gọi quyết định dùng cấu hình nào.
resource "cloudflare_dns_record" "check" {
  zone_id = var.zone_id
  name    = var.host
  type    = "A"
  content = "192.0.2.10"
  ttl     = 1
}</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">provider "cloudflare" (mặc định)</div><div class="lz-nsub">module own_site tự thừa hưởng cấu hình này.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">provider "cloudflare" alias = "client"</div><div class="lz-nsub">module client_site nhận qua <code>providers = { cloudflare = cloudflare.client }</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">resource riêng lẻ</div><div class="lz-nsub">Chọn bằng <code>provider = cloudflare.client</code>. Không ghi thì dùng cấu hình mặc định.</div></div></div>
</div>
<p>Tài khoản thứ hai không dùng chung được biến môi trường, nên ở đây token đi qua <code>var.client_token</code>. Bạn vừa thấy nó sẽ nằm trong tệp plan đã lưu, nên phải bảo vệ tệp đó. Terraform từ 1.10 có biến <code>ephemeral</code> (tạm thời, không ghi vào plan/state); máy soạn là 1.5.7 nên không thử ở đây.</p>
<p>Một luật nữa: giá trị trong block <code>provider</code> phải biết được <em>trước</em> khi apply. Không thể cấu hình provider bằng một giá trị chỉ xuất hiện sau khi tài nguyên khác được tạo.</p>
<p>(Hai tệp trên mới qua <code>terraform fmt -check</code>; chạy chúng cần provider thật.)</p>

<h3>random và tls: tài nguyên trong bài sinh giá trị tại máy, nhưng giữ bí mật trong state</h3>
<p><code>random</code> sinh giá trị ngẫu nhiên và <em>nhớ</em> nó trong state, nên lần plan sau không đổi. <code>tls</code> sinh khoá và chứng chỉ. Các tài nguyên dùng trong bài sinh giá trị ngay tại máy, không cần thông tin xác thực. Đừng suy ra cả provider không bao giờ ra mạng: <code>data "tls_certificate"</code> của <code>tls</code>, khi được cho một <code>url</code>, kết nối tới máy chủ đó để đọc chứng chỉ.</p>
<table>
<thead><tr><th>Tài nguyên</th><th>Dùng để</th><th>Nhớ</th></tr></thead>
<tbody>
<tr><td><code>random_id</code></td><td>Hậu tố tránh trùng tên (<code>.hex</code>)</td><td>Bắt buộc <code>byte_length</code></td></tr>
<tr><td><code>random_pet</code></td><td>Tên đọc được bằng chữ</td><td><code>length</code> mặc định 2</td></tr>
<tr><td><code>random_password</code></td><td>Mật khẩu (<code>.result</code>)</td><td>Che trên màn hình, <strong>vẫn nằm trong state</strong></td></tr>
<tr><td><code>tls_private_key</code></td><td>Cặp khoá SSH/TLS</td><td>Khoá riêng nằm <strong>không mã hoá</strong> trong state</td></tr>
</tbody>
</table>
<pre><code class="language-text"># Cả hai kết quả nằm KHÔNG MÃ HOÁ trong tệp state. Chỉ dùng trong lab.
resource "random_password" "db" {
  length  = 32
  special = false
}

resource "tls_private_key" "lab" {
  algorithm = "ED25519"
}

output "lab_public_key" {
  value = tls_private_key.lab.public_key_openssh
}</code></pre>
<p>Tham số <code>keepers</code> (một map): đổi giá trị trong đó thì tài nguyên được sinh lại, giống <code>triggers_replace</code> của <code>terraform_data</code> ở bài 2.1. Tài liệu ghi rõ <code>keepers</code> không được che trên màn hình, đừng bỏ bí mật vào đó.</p>
<div class="callout danger"><p><strong>Tài liệu của chính provider tls viết:</strong> khoá riêng do <code>tls_private_key</code> sinh ra được lưu không mã hoá trong tệp state, và không khuyến nghị dùng tài nguyên này cho production. Khoá SSH thật: tạo bằng <code>ssh-keygen</code> trên máy bạn, chỉ đưa <em>khoá công khai</em> cho Terraform.</p></div>

<h3>Ghép lại: một VPS, một bản ghi DNS, một bucket R2</h3>
<p>VPS cũng có provider nếu hãng cung cấp một cái. Ví dụ ở đây là Hetzner Cloud (<code>hetznercloud/hcloud</code>). Để ý: IP của máy mới chảy thẳng vào bản ghi DNS, không ai chép tay.</p>
<pre><code class="language-text">variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "ssh_public_key_file" {
  type = string
}

# Hậu tố ngắn để tên trong lab không đụng nhau.
resource "random_id" "suffix" {
  byte_length = 3
}

resource "hcloud_ssh_key" "admin" {
  name       = "labflow-&#36;{random_id.suffix.hex}"
  public_key = file(var.ssh_public_key_file)
}

resource "hcloud_server" "web" {
  name        = "labflow-&#36;{random_id.suffix.hex}"
  server_type = "cx23"
  image       = "ubuntu-24.04"
  location    = "nbg1"
  ssh_keys    = [hcloud_ssh_key.admin.id]
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = "web-&#36;{random_id.suffix.hex}.&#36;{var.zone_name}"
  type    = "A"
  content = hcloud_server.web.ipv4_address
  ttl     = 1
  proxied = false
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-uploads-&#36;{random_id.suffix.hex}"
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">random</span><span class="lz-t">random_id.suffix</span><span class="lz-d">Hậu tố cho tên máy, bucket, bản ghi.</span></div>
<div class="lz-step"><span class="lz-k">hcloud</span><span class="lz-t">ssh_key → server</span><span class="lz-d">Đưa khoá công khai lên, tạo máy dùng khoá đó.</span></div>
<div class="lz-step"><span class="lz-k">cloudflare</span><span class="lz-t">dns_record</span><span class="lz-d"><code>content = hcloud_server.web.ipv4_address</code> — tham chiếu này tạo thứ tự.</span></div>
<div class="lz-step"><span class="lz-k">cloudflare</span><span class="lz-t">r2_bucket</span><span class="lz-d">Không phụ thuộc máy, có thể tạo song song.</span></div>
</div>
<p>Ba tệp <code>versions.tf</code>, <code>providers.tf</code>, <code>main.tf</code> (và <code>secrets.tf</code> nếu muốn thử) đặt chung trong thư mục <code>iac-lab/multi</code> bạn đã tạo ở đầu bài. Chỉ dùng tài khoản thử và zone thử.</p>
<p>Lệnh cuối gọi <code>preflight.sh</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, nên cần hiểu hai biến nó đòi:</p>
<div class="kv-grid">
<div class="kv"><span class="k">LAB_ZONE</span><span class="v">Tên miền thử của bạn.</span></div>
<div class="kv"><span class="k">LAB_HOST</span><span class="v"><strong>IP riêng của máy ảo lab ở bài 0.1</strong> (dạng <code>10.</code>, <code>192.168.</code>, <code>172.16–31.</code>), <em>không phải</em> VPS Hetzner sắp tạo. Không có máy ảo thì điền một IP riêng ví dụ như <code>192.168.64.5</code>.</span></div>
</div>
<p>Script chỉ in <code>STOP</code> (thoát mã 1, và <code>&amp;&amp;</code> khiến <code>plan</code> không chạy) khi <code>LAB_ZONE</code> thuộc <code>cuongthai.com</code>, <code>LAB_HOST</code> không phải IP riêng (kể cả chữ mẫu như <code>VM_IP</code> hay IP công khai), hoặc shell đang có <code>CLOUDFLARE_API_KEY</code>. Nó <strong>không</strong> phát hiện chữ mẫu còn sót ở <code>LAB_ZONE</code>, và không kiểm <code>zone_id</code>/<code>account_id</code>: tự thay và đối chiếu cả ba trước khi chạy. Với <code>LAB_HOST</code>, script cũng chỉ xét phần đầu địa chỉ, nên <code>192.168.x.y</code> vẫn lọt. Lấy hai ID này trên trang quản trị Cloudflare: chọn tên miền thử → trang <em>Overview</em> → kéo xuống cuối, mục <em>API</em>, có <em>Zone ID</em> và <em>Account ID</em> kèm nút sao chép.</p>
<pre><code class="language-bash">cd ../../multi     # nếu đang ở iac-lab/providers23/planleak; ở chỗ khác thì cd tới iac-lab/multi
# nạp CLOUDFLARE_API_TOKEN và HCLOUD_TOKEN bằng read -rs + export như trên
# LAB_HOST: IP riêng của máy ảo lab (bài 0.1), KHÔNG phải VPS Hetzner; thay bằng IP của bạn
export LAB_ZONE="ten-mien-thu-cua-ban" LAB_HOST="192.168.64.5"
# thay tên miền mẫu ở trên và hai "..." dưới đây: preflight KHÔNG bắt được, tự đối chiếu
export TF_VAR_zone_name="$LAB_ZONE" TF_VAR_account_id="..." TF_VAR_zone_id="..."
export TF_VAR_ssh_public_key_file="$HOME/.ssh/id_ed25519.pub"
terraform init
terraform providers lock -platform=darwin_arm64 -platform=linux_amd64
../preflight.sh &amp;&amp; terraform plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider thật và không có tài khoản) — trên máy bạn, cần thấy:</strong> <code>init</code> cài bốn provider đúng ràng buộc, kèm thông tin chữ ký, và tạo tệp khoá có cả dòng <code>h1:</code> lẫn <code>zh:</code>; <code>plan</code> chỉ đề nghị <em>tạo</em> mới. Đạt khi dòng tổng không có "change" hay "destroy". Các tệp mới qua <code>terraform fmt -check</code>, chưa được kiểm với lược đồ provider. <strong>Apply là thuê máy thật và mất tiền</strong>: bài không yêu cầu apply; nếu apply thì <code>destroy</code> ngay và kiểm lại trên trang quản trị. Loại máy và địa điểm (<code>cx23</code>, <code>nbg1</code>) lấy từ ví dụ tài liệu, có thể đổi theo thời gian.</p></div>
<p>Hãng VPS của bạn không có provider (hoặc chỉ có bản cộng đồng bỏ hoang)? Vẫn ổn: tạo máy một lần trên trang của hãng, đưa IP vào biến để Terraform lo DNS và R2, còn bên trong máy giao cho Ansible (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">Chương 7</a>).</p>

<h3>Đọc tài liệu provider như đọc nhãn thuốc</h3>
<p>Không ai nhớ hết tham số. Kỹ năng thật là tra nhanh và đúng. Mở trang provider trên registry, rồi đi theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chọn đúng phiên bản</span><span class="lz-d">Trang mặc định là bản mới nhất. Đổi sang bản trong tệp khoá của bạn.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Trang đầu: xác thực</span><span class="lz-d">Biến môi trường nào, quyền gì.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Example Usage</span><span class="lz-d">Ví dụ chạy được, nhưng giá trị trong đó không phải khuyến nghị.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Required / Optional / Read-Only</span><span class="lz-d">Phải viết / có thể viết / chỉ đọc ra.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Ghi chú nhỏ</span><span class="lz-d">Đổi trường nào thì phải thay mới, trường nào đã deprecated (sắp bỏ), cách import.</span></div>
</div>
<p>Những ghi chú nhỏ mới đáng tiền. Ba ví dụ đọc ngày 08/12/2026:</p>
<ul>
<li><code>hcloud_server.ssh_keys</code>: chỉ được đưa vào lúc tạo máy; đổi danh sách là <strong>xoá máy rồi tạo lại</strong>.</li>
<li><code>cloudflare_r2_bucket.location</code>: chỉ có tác dụng lúc bucket được tạo lần đầu.</li>
<li><code>cloudflare_dns_record</code>: bắt buộc <code>name</code>, <code>ttl</code>, <code>type</code>, <code>zone_id</code>; <code>content</code>, <code>proxied</code> là tuỳ chọn; <code>id</code>, <code>created_on</code> chỉ đọc.</li>
</ul>
<p>Tài liệu được viết theo <strong>schema</strong> (lược đồ: danh sách trường và kiểu) của provider. Bạn hỏi thẳng được schema sau <code>init</code>; đây là bản của <code>terraform_data</code>, trong thư mục <code>planleak</code>:</p>
<pre><code class="language-bash">terraform providers schema -json | jq -r '.provider_schemas[].resource_schemas.terraform_data.block.attributes
  | to_entries[] | [.key, (if .value.required then "required" elif .value.optional then "optional"
  else "computed (read only)" end)] | @tsv'</code></pre>
<div class="out">$ terraform providers schema -json | jq -r '…'
id	computed (read only)
input	optional
output	computed (read only)
triggers_replace	optional</div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu đồng đội quên commit tệp khoá?</strong> Mỗi máy có thể chọn một bản khác nhau trong khoảng ràng buộc. Plan trên máy bạn và trên CI lệch nhau mà mã giống hệt.</li>
<li><strong>Nếu hai nhánh cùng sửa tệp khoá và bị xung đột Git?</strong> Đừng ghép tay các mã băm. Giữ một phía, chạy lại <code>init</code> (hoặc <code>providers lock</code>), xem diff.</li>
<li><strong>Nếu registry không vào được?</strong> Máy đã <code>init</code> vẫn còn gói trong <code>.terraform</code> để chạy; máy CI sạch thì không tải được provider. Công ty giải bằng mirror nội bộ, đúng cơ chế bạn vừa thử.</li>
<li><strong>Nếu thư mục provider ngốn đĩa?</strong> Đặt <code>TF_PLUGIN_CACHE_DIR</code> tới một thư mục <em>đã tạo sẵn</em> để các dự án dùng chung. Terraform không tự dọn bộ đệm này.</li>
</ul>

<h3>Với cuongthai.com thì đã cần chưa?</h3>
<p>cuongthai.com hiện chạy Cloudflare → nginx → Docker Compose trên một VPS, ảnh và video ở R2, deploy bằng script. Phần "ghim phụ thuộc" bạn đã quen từ <code>package-lock.json</code> của npm; <code>.terraform.lock.hcl</code> là cùng ý tưởng cho provider.</p>
<ul>
<li><strong>Đáng làm khi</strong>: cần dựng lại DNS và bucket nhanh, cần môi trường thử giống thật, hoặc muốn mỗi thay đổi DNS có người xem và có lịch sử.</li>
<li><strong>Chưa cần khi</strong>: chỉ có một VPS đã tồn tại và vài bản ghi hiếm đổi. Không nên thêm provider VPS chỉ để "quản" một máy đang chạy production; import sai là rủi ro thật (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>).</li>
<li><strong>Bất kể có dùng Terraform hay không</strong>: tách token thử và token thật. Ngày 10/10/2026, chạy test ở máy cá nhân bằng khoá R2 thật đã để rác lên bucket production. Biến môi trường chỉ an toàn khi trong nó là đúng chìa.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của intern</strong>: nhận một repo Terraform người khác viết. Việc đầu tiên là đọc <code>versions.tf</code> và tệp khoá, kiểm bản <code>terraform</code> trên máy khớp <code>required_version</code>, rồi <code>init</code> <em>không</em> <code>-upgrade</code>. Thấy <code>git status</code> báo tệp khoá đổi thì hỏi trước khi commit.</li>
<li>Nâng provider là một PR riêng: sau mỗi <code>init -upgrade</code>, chạy lại <code>terraform providers lock -platform=…</code> cho mọi nền tảng rồi mới commit; kèm diff tệp khoá, link changelog, bản plan. Không trộn với tính năng.</li>
<li>Tệp khoá có mã băm cho mọi nền tảng đội dùng; CI chạy <code>terraform init -lockfile=readonly</code>.</li>
<li>Token nằm trong kho bí mật của CI, tách theo môi trường, phạm vi hẹp; không ai gửi token qua chat.</li>
<li>Có khách hàng yêu cầu mirror nội bộ hoặc danh sách provider được phép. Hỏi trước khi thêm provider cộng đồng.</li>
<li>Runbook (sổ tay xử lý) khi <code>init</code> báo sai mã băm: dừng, không xoá tệp khoá, báo người phụ trách.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Provider là gì? Khác resource thế nào?"</strong><br>Mẫu: "Provider là plugin biết gọi API của một nền tảng; resource là một thứ cụ thể provider đó quản, ví dụ một bản ghi DNS."<br>Hỏi tiếp: "Vì sao không gộp hết provider vào lõi Terraform?" — để mỗi hãng phát hành và nâng cấp theo nhịp riêng, dự án chỉ tải thứ nó dùng.<br>Lỗi hay gặp: nói provider là "nhà cung cấp cloud". Provider còn có <code>random</code>, <code>tls</code>, không gắn với cloud nào.</p>
<p><strong>2 (intern/fresher). "Tệp .terraform.lock.hcl để làm gì, có commit không?"</strong><br>Mẫu: "Ghi phiên bản provider đã chọn và mã băm, để mọi máy cài đúng bản và đúng gói. Có commit."<br>Hỏi tiếp: "Đã ghim version rồi thì cần gì nữa?" — ràng buộc dạng khoảng vẫn cho nhiều bản; và ghim số không kiểm được nội dung gói, mã băm thì kiểm.<br>Lỗi hay gặp: tưởng nó khoá cả module, hoặc nhầm với khoá <em>state</em> (chặn hai người apply cùng lúc, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>).</p>
<p><strong>3 (1–2 năm). "Máy bạn init được, CI báo sai checksum. Vì sao?"</strong><br>Mẫu: "Thường là tệp khoá chỉ có mã cho nền tảng của tôi, ví dụ khi cài qua mirror. Tôi chạy <code>terraform providers lock -platform=…</code> cho các nền tảng rồi commit. Nếu đã đủ nền tảng mà vẫn sai thì coi là gói bị đổi và điều tra."<br>Hỏi tiếp: "Sao không xoá tệp khoá trong CI?" — mất kiểm tra toàn vẹn và mỗi lượt chạy có thể dùng bản khác.<br>Lỗi hay gặp: đề xuất <code>init -upgrade</code> trong CI.</p>
<p><strong>4 (3+ năm). "Bạn quản việc nâng provider lớn cho nhiều dự án thế nào?"</strong><br>Mẫu: "Module dùng lại chỉ đặt cận dưới, module gốc đặt cận trên. Đọc hướng dẫn nâng cấp, thử ở môi trường dev, đòi plan không có xoá ngoài ý muốn, nâng dần từng dự án; tệp khoá đổi qua PR."<br>Hỏi tiếp: "Nâng xong muốn lùi?" — khôi phục mã và tệp khoá, nhưng state có thể đã được ghi theo lược đồ mới, nên phải có bản sao state trước khi apply.<br>Lỗi hay gặp: coi nâng provider chỉ là đổi một con số.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>providers23/app</code> (đã <code>export TF_CLI_CONFIG_FILE="$PWD/../lab.tfrc"</code>, <code>main.tf</code> đang là <code>"~&gt; 1.0"</code>, tệp khoá đang ở 1.3.0): chạy <code>../make-mirror.sh 1.4.0</code>, đoán <code>init</code> chọn bản nào, rồi chạy. Sau đó <code>terraform init -upgrade</code>.</li>
<li>Đếm <code>grep -c h1: .terraform.lock.hcl</code>. Thêm nền tảng bằng <code>terraform providers lock -fs-mirror=../mirror -platform=darwin_arm64 -platform=linux_amd64</code> rồi đếm lại.</li>
<li>Đổi ràng buộc thành <code>"~&gt; 1.0.0"</code>, đoán lỗi, chạy <code>init</code>, rồi <code>init -upgrade</code>. Bản nào được cài?</li>
<li>Mở trang <code>cloudflare_r2_bucket</code> trong tài liệu provider đúng bản 5.30.0, ghi ra hai tham số bắt buộc và một tham số tuỳ chọn.</li>
<li>Dọn: <code>unset TF_CLI_CONFIG_FILE</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1: <code>init</code> thường vẫn giữ 1.3.0 (dòng "Reusing previous version"), <code>-upgrade</code> cài 1.4.0. Bước 2: đếm ra 1 rồi 2 (máy bạn không phải một trong hai nền tảng đó thì là 1 rồi 3). Bước 3: lỗi "locked provider … does not match configured version constraint", sau <code>-upgrade</code> cài 1.0.5. Bước 4: <code>account_id</code>, <code>name</code> và ví dụ <code>location</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Provider (trình cắm cho nền tảng)</span><span class="v">Chương trình dạy Terraform quản tài nguyên của một nền tảng hoặc một loại việc.</span></div>
<div class="kv"><span class="k">Registry (kho công bố)</span><span class="v">Nơi phát hành provider, module và tài liệu của chúng.</span></div>
<div class="kv"><span class="k">Version constraint (ràng buộc phiên bản)</span><span class="v">Khoảng bản được phép, ví dụ <code>~&gt; 5.30</code>.</span></div>
<div class="kv"><span class="k">Dependency lock file (tệp khoá phụ thuộc)</span><span class="v"><code>.terraform.lock.hcl</code>: bản đã chọn và mã băm của nó.</span></div>
<div class="kv"><span class="k">Checksum / hash (mã băm kiểm toàn vẹn)</span><span class="v">Dấu vân tay của gói; nội dung đổi thì dấu đổi.</span></div>
<div class="kv"><span class="k">Mirror (bản sao kho)</span><span class="v">Nơi lấy provider thay cho registry: thư mục hoặc máy chủ nội bộ.</span></div>
<div class="kv"><span class="k">Alias (biệt danh provider)</span><span class="v">Cấu hình thứ hai của cùng một provider.</span></div>
<div class="kv"><span class="k">Schema (lược đồ)</span><span class="v">Danh sách trường, kiểu, bắt buộc hay chỉ đọc của một tài nguyên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Provider là chương trình của bên phát hành, chạy với token của bạn; đọc kỹ <code>source</code> trước khi tin.</li>
<li><code>required_providers</code> nói nguồn và khoảng bản; block <code>provider</code> nói cách kết nối.</li>
<li>Tệp khoá giữ đúng bản và mã băm; <code>init</code> dùng lại, chỉ <code>-upgrade</code> mới đổi; commit nó.</li>
<li>Đội dùng nhiều nền tảng thì khoá mã băm cho đủ bằng <code>terraform providers lock</code>.</li>
<li>Token đi qua biến môi trường của provider; biến Terraform nằm dạng rõ trong tệp plan đã lưu.</li>
<li>Đọc tài liệu đúng bản đang dùng, và đọc cả ghi chú "đổi cái này là thay mới".</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/providers/requirements" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Provider Requirements</span><span class="lc-sub">required_providers, địa chỉ nguồn, cách đặt ràng buộc cho module gốc và module dùng lại.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/files/dependency-lock" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform — Dependency Lock File</span><span class="lc-sub">Khi nào tệp khoá đổi, h1 và zh, khoá mã băm cho nhiều nền tảng.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/version-constraints" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Terraform — Version Constraints</span><span class="lc-sub">Ý nghĩa từng toán tử và cách xử lý bản thử nghiệm.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Registry — provider Cloudflare</span><span class="lc-sub">Tài liệu xác thực và mọi tài nguyên. Nhớ đổi sang đúng phiên bản bạn ghim.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Khuyến cáo chính thức về vụ thẻ phiên bản bị trỏ sang commit độc (2025).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — The lifecycle: init, plan, apply, destroy, and reading a plan|||2.4 — Vòng đời: init, plan, apply, destroy, và đọc một bản plan",
      slug: "iac-2-4-vong-doi",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc bản plan tới từng ký hiệu: vì sao một tài nguyên bị thay mới, plan lưu ra tệp chứa gì, và thay đổi nào làm mất dữ liệu — chạy thật bằng Terraform không cần tài khoản cloud.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Lifecycle and reading a plan</span>
<h2>Before you type yes, you must be able to say what gets created, what gets changed, what gets destroyed, and which data goes with it</h2>
<p class="lead">One changed value in a configuration may edit a single line, or delete a disk. This lesson takes apart <code>init</code>, <code>plan</code>, <code>apply</code> and <code>destroy</code>. Afterwards you can read every symbol, explain why a resource is being replaced, use a saved plan correctly, and stop a change that would lose data.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a>: the <code>init</code> → <code>plan</code> → <code>apply</code> → <code>destroy</code> loop, apply following the dependency graph, destroy walking it backwards. Not repeated here. This lesson goes deeper: the roads that lead to <em>replacement</em>, what is inside a plan file, and which changes destroy data. You can follow without the AWS course.</p></div>
<p>Inside this course, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">lesson 1.4</a> taught the symbol table, the pull request review flow and the <code>Saved plan is stale</code> error; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">lesson 2.1</a> showed a plan with all four basic symbols and the <code>-detailed-exitcode</code> flag.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or later, <code>jq</code> (a JSON reader), <code>unzip</code>, Node 22+, a bash or zsh shell (on Windows use WSL). No network and no cloud account needed. The output was produced with Terraform <strong>1.5.7</strong> on macOS arm64; newer versions (1.17.3 was current at writing time) may print a few lines differently.</p>

<h3>Renovating a house: estimate, signature, hammer, and the site logbook</h3>
<p>A decent renovation has four steps. The crew brings its tools (<code>init</code>). They hand you an estimate (<code>plan</code>). You sign, and only then do they start breaking walls (<code>apply</code>). When the contract ends they dismantle (<code>destroy</code>). Throughout, they keep a logbook of what they installed: that is the <strong>state</strong> (the file <code>terraform.tfstate</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">init</span><span class="lz-t">Prepare the tools</span><span class="lz-d">Install providers and modules, connect to where state is kept. Infrastructure is not read yet.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">Compare three things</span><span class="lz-d">Your code, the state, and the real objects (read again: refresh). Print what would be done.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Do it</span><span class="lz-d">Carry out the plan and record the result in state.</span></div>
<div class="lz-step"><span class="lz-k">destroy</span><span class="lz-t">Take it all down</span><span class="lz-d">A special plan: everything in state is destroyed.</span></div>
</div>
<table>
<thead><tr><th>Command</th><th>Changes real infrastructure?</th><th>Writes state?</th><th>Safe to repeat?</th></tr></thead>
<tbody>
<tr><td><code>init</code></td><td>No</td><td>No (unless you migrate the backend, where state is kept)</td><td>Yes; the docs say it never deletes your configuration or state</td></tr>
<tr><td><code>plan</code></td><td>No</td><td>No</td><td>Yes</td></tr>
<tr><td><code>apply</code></td><td>Yes</td><td>Yes</td><td>Safe when the plan is empty; otherwise read first</td></tr>
<tr><td><code>destroy</code></td><td>Destroys</td><td>Yes</td><td>No single command undoes it</td></tr>
</tbody>
</table>

<h3>The lab: a tiny "LabFlow" with a data disk</h3>
<p>We use <code>terraform_data</code>: a built-in resource that goes through the full lifecycle but only stores values in state. Treat each one as a cardboard stand-in for a server, a disk, a DNS record and a bucket. The argument <code>triggers_replace</code> means "if this value changes, replace the whole resource".</p>
<pre><code class="language-bash">cd iac-lab                      # the lab folder from lesson 0.1
mkdir -p vongdoi &amp;&amp; cd vongdoi  # save the file below as main.tf</code></pre>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "labflow-api:1.0"
}

variable "region" {
  type    = string
  default = "sin"
}

resource "terraform_data" "server" {
  input            = { image = var.image }
  triggers_replace = var.region
}

# The database disk belongs to one particular server.
resource "terraform_data" "db_disk" {
  input            = { size_gb = 20 }
  triggers_replace = terraform_data.server.id
}

resource "terraform_data" "dns" {
  input = {
    name      = "app.labflow.example"
    server_id = terraform_data.server.id
  }
}

resource "terraform_data" "uploads" {
  input = "labflow-uploads"
}

output "server_id" {
  value = terraform_data.server.id
}</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">server</div><div class="lz-nsub">Depends on variable <code>image</code> (editable) and <code>region</code> (a change replaces it).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">db_disk → server.id</div><div class="lz-nsub">New server ID means the disk must be replaced too.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">dns → server.id</div><div class="lz-nsub">New server ID only means editing the record content.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">uploads</div><div class="lz-nsub">Stands alone, depends on nothing.</div></div></div>
</div>
<pre><code class="language-bash">terraform init
terraform apply        # read the plan, this time type: no</code></pre>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!</div>
<p>Type <code>no</code> (or anything other than <code>yes</code>) and nothing happens:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + server_id = (known after apply)

Do you want to perform these actions?
  Terraform will perform the actions described above.
  Only 'yes' will be accepted to approve.

  Enter a value: 
Apply cancelled.
[exit 1]</div>
<p><code>Only 'yes' will be accepted</code> is the last human gate. Now run <code>terraform apply</code> again and type <code>yes</code> (the authoring machine used <code>-auto-approve</code>, which skips the question, to capture the output):</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + server_id = (known after apply)
terraform_data.uploads: Creating...
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=73585bfe-e84f-a5ae-27b3-8dbeb91a842f]
terraform_data.uploads: Creation complete after 0s [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.dns: Creating...
terraform_data.db_disk: Creating...
terraform_data.dns: Creation complete after 0s [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Creation complete after 0s [id=b6920d5f-3d34-a770-8181-760a7a2f94b9]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f"</div>
<p><code>(known after apply)</code> means the value does not exist yet, such as an ID. During apply, <code>server</code> and <code>uploads</code> run in parallel because neither needs the other; <code>dns</code> and <code>db_disk</code> wait for <code>server</code>. IDs are random, so yours will differ.</p>

<h3>plan only looks, apply writes in the logbook</h3>
<p>To believe it, measure it. State has a <strong>serial</strong> number (a write counter). After each step, check the serial and the file's hash (a fingerprint of its content):</p>
<pre><code class="language-bash">jq .serial terraform.tfstate; shasum -a 256 terraform.tfstate
terraform plan -var image=labflow-api:1.1
jq .serial terraform.tfstate; shasum -a 256 terraform.tfstate
terraform apply -var image=labflow-api:1.1     # type yes
terraform apply                                # back to 1.0, type yes</code></pre>
<p>The lesson script measured after each step and printed it compactly (first 12 characters of the hash):</p>
<div class="out">after first apply:        serial=4 sha256=cb31f8f6bb1e
after plan:               serial=4 sha256=cb31f8f6bb1e
after apply (1 change):   serial=6 sha256=13b7c1f6ce2f
after apply (back again): serial=8 sha256=5e0cbe86ad3b</div>
<p>After <code>plan</code> the file is identical to the byte. After each <code>apply</code> the serial goes up. To be precise: <code>plan</code> does re-read real objects and uses the result in its calculation, but does not save it into the state file.</p>

<h3>Anatomy of a plan block: the ~ symbol (update in place)</h3>
<pre><code class="language-bash">terraform plan -var image=labflow-api:1.1</code></pre>
<div class="out">$ terraform plan -var image=labflow-api:1.1
terraform_data.uploads: Refreshing state... [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.server: Refreshing state... [id=73585bfe-e84f-a5ae-27b3-8dbeb91a842f]
terraform_data.dns: Refreshing state... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Refreshing state... [id=b6920d5f-3d34-a770-8181-760a7a2f94b9]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.server will be updated in-place
  ~ resource "terraform_data" "server" {
        id               = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f"
      ~ input            = {
          ~ image = "labflow-api:1.0" -&gt; "labflow-api:1.1"
        }
      ~ output           = {
          - image = "labflow-api:1.0"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Read top down; each part answers one question:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Refreshing state...</span><span class="v">Terraform is asking each object in the logbook what it looks like now.</span></div>
<div class="kv"><span class="k">Symbol legend</span><span class="v">Lists only symbols present in this plan. A <code>-</code> or <code>-/+</code> here means slow down.</span></div>
<div class="kv"><span class="k"># … will be updated in-place</span><span class="v">Header line: resource address and the action, in words.</span></div>
<div class="kv"><span class="k">id without a symbol</span><span class="v">The ID stays: it is still the same object.</span></div>
<div class="kv"><span class="k">old -&gt; new</span><span class="v">Before and after of each changed attribute.</span></div>
<div class="kv"><span class="k"># (1 unchanged attribute hidden)</span><span class="v">Unchanged parts are hidden to keep it short.</span></div>
<div class="kv"><span class="k">Plan: 0 to add, 1 to change…</span><span class="v">The summary. Read it first, but never only it.</span></div>
</div>
<p>Analogy: <code>~</code> is repainting a wall. Same wall, nothing hanging on it falls. But "in place" does not promise "no interruption": changing a real machine's settings may still restart it, depending on the provider. There is no note about <code>-out</code> here because the authoring machine set <code>TF_IN_AUTOMATION=1</code>; you will also see a note saying the plan was not saved.</p>

<h3>One value changes, two resources are replaced: the -/+ symbol</h3>
<pre><code class="language-bash">terraform plan -var region=hkg</code></pre>
<div class="out">…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.db_disk must be replaced
-/+ resource "terraform_data" "db_disk" {
      ~ id               = "b6920d5f-3d34-a770-8181-760a7a2f94b9" -&gt; (known after apply)
      ~ output           = {
          - size_gb = 20
        } -&gt; (known after apply)
      ~ triggers_replace = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply) # forces replacement
        # (1 unchanged attribute hidden)
    }

  # terraform_data.dns will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "8985efa3-024b-22b2-4b75-d85ff123ecd8"
      ~ input  = {
            name      = "app.labflow.example"
          ~ server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply)
        }
      ~ output = {
          - name      = "app.labflow.example"
          - server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f"
        } -&gt; (known after apply)
    }

  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply)
      ~ output           = {
          - image = "labflow-api:1.0"
        } -&gt; (known after apply)
      ~ triggers_replace = "sin" -&gt; "hkg"
        # (1 unchanged attribute hidden)
    }

Plan: 2 to add, 1 to change, 2 to destroy.

Changes to Outputs:
  ~ server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply)</div>
<p>You only changed the server's region. The plan says three different things:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">-/+ server</span><span class="lz-t">Destroy, then create</span><span class="lz-d"><code>triggers_replace</code> went from <code>sin</code> to <code>hkg</code>.</span></div>
<div class="lz-step"><span class="lz-k">-/+ db_disk</span><span class="lz-t">Dragged along</span><span class="lz-d">It points at the server ID, and a new server has a new ID.</span></div>
<div class="lz-step"><span class="lz-k">~ dns</span><span class="lz-t">Only edited</span><span class="lz-d">It also points at the server ID, but this attribute can be edited.</span></div>
</div>
<p>One event (the ID changes), two outcomes. Whether a change is destructive <em>is decided by the resource receiving the value</em>, not by the value. Analogy: a new house number only means new business cards, but a foundation poured for the old plot cannot be carried away.</p>
<p>Two places need care:</p>
<ul>
<li><code># forces replacement</code> marks the attribute that causes the replacement. Here it appears on <code>db_disk</code>. The <code>server</code> block does <em>not</em> print it although it is also replaced, at least for <code>terraform_data</code> on 1.5.7. Never read "no forces replacement line" as "not replaced": the <code>-/+</code> symbol and the <code>must be replaced</code> line decide. To be sure which attribute caused it, read the JSON plan (below).</li>
<li><code>Plan: 2 to add, 1 to change, 2 to destroy</code>: every <code>-/+</code> is counted in both "add" and "destroy".</li>
</ul>
<p>With real providers, who decides which attribute forces replacement? The provider's author. In the SDKv2 toolkit for writing providers the flag is called <strong><code>ForceNew</code></strong>: the docs define it as any change in the field requiring the resource to be destroyed and recreated. The reason lives in the platform's API: some things have no "edit" call, only "create" and "delete".</p>

<h3>Four roads to replacement</h3>
<table>
<thead><tr><th>Header line in the plan</th><th>Cause</th><th><code>action_reason</code> in JSON</th></tr></thead>
<tbody>
<tr><td><code>must be replaced</code></td><td>An attribute that cannot be updated in place changed</td><td><code>replace_because_cannot_update</code></td></tr>
<tr><td><code>will be replaced, as requested</code></td><td>You asked with <code>-replace=ADDRESS</code></td><td><code>replace_by_request</code></td></tr>
<tr><td><code>is tainted, so must be replaced</code></td><td>An earlier creation failed half way and was marked suspect</td><td><code>replace_because_tainted</code></td></tr>
<tr><td><code>due to changes in replace_triggered_by</code></td><td>The code says "replace me when that changes"</td><td><code>replace_by_triggers</code> (seen on 1.5.7; not in the documented list, and the docs say to treat unfamiliar reasons as unspecified)</td></tr>
</tbody>
</table>
<p><strong>Replacing on purpose.</strong> A machine misbehaves and you want to rebuild exactly one thing without editing code:</p>
<pre><code class="language-bash">terraform plan -replace=terraform_data.uploads</code></pre>
<div class="out">…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.uploads will be replaced, as requested
-/+ resource "terraform_data" "uploads" {
      ~ id     = "ed4c58b4-2ea3-7968-7423-2d04515d61b8" -&gt; (known after apply)
      ~ output = "labflow-uploads" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>It is only a <code>plan</code>, so nothing happened. But notice that <code>uploads</code> plays the user-files bucket. One mistyped address is enough.</p>
<p><strong>Tainted.</strong> A <code>provisioner</code> is a command run when a resource is created. If it fails, the object exists but may be wrong. Use a separate folder next to <code>vongdoi</code>:</p>
<pre><code class="language-text">variable "setup_command" {
  type    = string
  default = "exit 1"
}

resource "terraform_data" "bootstrap" {
  provisioner "local-exec" {
    command = var.setup_command
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../taint &amp;&amp; cd ../taint     # save the file above as main.tf
terraform init
terraform apply -auto-approve        # fails on purpose</code></pre>
<div class="out">…
terraform_data.bootstrap: Creating...
terraform_data.bootstrap: Provisioning with 'local-exec'...
terraform_data.bootstrap (local-exec): Executing: ["/bin/sh" "-c" "exit 1"]

Error: local-exec provisioner error

  with terraform_data.bootstrap,
  on main.tf line 7, in resource "terraform_data" "bootstrap":
   7:   provisioner "local-exec" {

Error running command 'exit 1': exit status 1. Output: 
[exit 1]</div>
<pre><code class="language-bash">terraform plan -var 'setup_command=echo ok'</code></pre>
<div class="out">…

Terraform will perform the following actions:

  # terraform_data.bootstrap is tainted, so must be replaced
-/+ resource "terraform_data" "bootstrap" {
      ~ id = "382d8f7e-a5ec-9181-1374-b5fec109a8b3" -&gt; (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Terraform does not try to "finish the rest". It proposes throwing away the half-made object and starting over.</p>
<p><strong>Deliberate chain replacement.</strong> <code>replace_triggered_by</code> lives in the <code>lifecycle</code> block. Example: the configuration is only edited in place, but the process that reads it must be rebuilt.</p>
<pre><code class="language-text">variable "config_version" {
  type    = number
  default = 1
}

resource "terraform_data" "config" {
  input = var.config_version
}

resource "terraform_data" "worker" {
  input = "queue-worker"

  lifecycle {
    replace_triggered_by = [terraform_data.config]
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../trigger &amp;&amp; cd ../trigger   # save the file above as main.tf
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -var config_version=2
cd ../vongdoi</code></pre>
<div class="out">…
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.config will be updated in-place
  ~ resource "terraform_data" "config" {
        id     = "1bc66cb8-78cb-8395-6dea-0935e16351cf"
      ~ input  = 1 -&gt; 2
      ~ output = 1 -&gt; (known after apply)
    }

  # terraform_data.worker will be replaced due to changes in replace_triggered_by
-/+ resource "terraform_data" "worker" {
      ~ id     = "70576762-9b46-ae42-bb05-5df653a82e25" -&gt; (known after apply)
      ~ output = "queue-worker" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.</div>

<h3>-/+ or +/-: destroy first or create first</h3>
<p>By default Terraform destroys the old object before creating the new one: between the two steps <em>nothing is serving</em>. The <code>create_before_destroy</code> rule reverses the order, and the symbol reverses with it:</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

resource "terraform_data" "web" {
  input            = var.image
  triggers_replace = var.image

  lifecycle {
    create_before_destroy = true
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../cbd &amp;&amp; cd ../cbd     # save the file above as main.tf
terraform init &amp;&amp; terraform apply -auto-approve
terraform apply -auto-approve -var image=web:2
cd ../vongdoi</code></pre>
<div class="out">…
+/- create replacement and then destroy

Terraform will perform the following actions:

  # terraform_data.web must be replaced
+/- resource "terraform_data" "web" {
      ~ id               = "c3e0dfed-29b3-f7b7-f653-a0c0ca9bebe1" -&gt; (known after apply)
      ~ input            = "web:1" -&gt; "web:2"
      ~ output           = "web:1" -&gt; (known after apply)
      ~ triggers_replace = "web:1" -&gt; "web:2"
    }

Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.web: Creating...
terraform_data.web: Creation complete after 0s [id=cfbdc081-853f-712a-a11e-984608f2b063]
terraform_data.web (deposed object f6f6d541): Destroying... [id=c3e0dfed-29b3-f7b7-f653-a0c0ca9bebe1]
terraform_data.web: Destruction complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.</div>
<p>The new one is created, then the old one is destroyed (Terraform calls it a <em>deposed object</em>). Like renting the new flat before handing back the old one. Do not confuse two things: <code>+/-</code> <strong>still destroys the old object and the data on it</strong>; and the platform must allow both to exist at once (a name that must be unique will collide). More in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>.</p>

<h3>The - symbol: why something is destroyed</h3>
<p>Temporarily delete the whole <code>resource "terraform_data" "uploads"</code> block from <code>main.tf</code> and plan. Your lab is still in region <code>sin</code>, so no <code>-var</code> is needed. (The authoring machine ran this step after the later sections, so some IDs in the output differ from its first apply.)</p>
<pre><code class="language-bash">terraform plan           # after removing the uploads block; paste it back afterwards</code></pre>
<div class="out">…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy

Terraform will perform the following actions:

  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
  - resource "terraform_data" "uploads" {
      - id     = "ed4c58b4-2ea3-7968-7423-2d04515d61b8" -&gt; null
      - input  = "labflow-uploads" -&gt; null
      - output = "labflow-uploads" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>The line in parentheses is the reason. Nobody typed "delete"; the code simply stopped mentioning it. This is the deletion most likely to slip through review: the diff looks like "tidying up".</p>
<table>
<thead><tr><th>What you do in code</th><th><code>action_reason</code></th></tr></thead>
<tbody>
<tr><td>Remove (or rename) a resource block</td><td><code>delete_because_no_resource_config</code></td></tr>
<tr><td>Remove a whole module call</td><td><code>delete_because_no_module</code></td></tr>
<tr><td>Drop a key from <code>for_each</code></td><td><code>delete_because_each_key</code></td></tr>
<tr><td>Lower <code>count</code></td><td><code>delete_because_count_index</code></td></tr>
<tr><td>Switch between <code>count</code>, <code>for_each</code> and neither</td><td><code>delete_because_wrong_repetition</code></td></tr>
</tbody>
</table>
<p>If you only want to rename something in code, use a <code>moved</code> block (tried in lesson 1.4, studied in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>).</p>

<h3>Saved plan files: the sealed estimate</h3>
<pre><code class="language-bash">terraform plan -var region=hkg -out=region.tfplan
unzip -Z1 region.tfplan     # lists names only, extracts nothing</code></pre>
<p>The screen output of the first command matches the <code>-/+</code> plan above. The difference is that there is now a file, and it is a zip archive:</p>
<div class="out">$ unzip -Z1 region.tfplan
tfplan
tfstate
tfstate-prev
tfconfig/m-/main.tf
tfconfig/modules.json
.terraform.lock.hcl</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">tfplan</span><span class="lz-v">The list of changes and the variable values used.</span></div>
<div class="lz-layer"><span class="lz-k">tfstate, tfstate-prev</span><span class="lz-v">State snapshots: after refresh, and before it.</span></div>
<div class="lz-layer"><span class="lz-k">tfconfig/</span><span class="lz-v">A snapshot of the <code>.tf</code> code.</span></div>
<div class="lz-layer"><span class="lz-k">.terraform.lock.hcl</span><span class="lz-v">The selected provider versions.</span></div>
</div>
<p>The entry names are internal details of 1.5.7; do not build tools on them. The point is that a plan file <strong>carries everything it needs</strong>. So you cannot change variables at apply time:</p>
<pre><code class="language-bash">terraform apply -var region=sin region.tfplan   # refused</code></pre>
<div class="out">$ terraform apply -var region=sin region.tfplan

Error: Can't set variables when applying a saved plan

The -var and -var-file options cannot be used when applying a saved plan
file, because a saved plan includes the variable values that were set when it
was created.
[exit 1]</div>
<pre><code class="language-bash">terraform apply region.tfplan    # does NOT ask for yes
terraform apply region.tfplan    # run it a second time</code></pre>
<div class="out">$ terraform apply region.tfplan
terraform_data.db_disk: Destroying... [id=b6920d5f-3d34-a770-8181-760a7a2f94b9]
terraform_data.db_disk: Destruction complete after 0s
terraform_data.server: Destroying... [id=73585bfe-e84f-a5ae-27b3-8dbeb91a842f]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=e0dfc9d6-85d6-d1c7-0331-e359db475903]
terraform_data.db_disk: Creating...
terraform_data.dns: Modifying... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.dns: Modifications complete after 0s [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Creation complete after 0s [id=067a6fb0-1db7-c8e8-8e71-bef000f11e0a]

Apply complete! Resources: 2 added, 1 changed, 2 destroyed.

Outputs:

server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903"</div>
<p>Read the order: <code>db_disk</code> is destroyed before <code>server</code> (child first, parent after), then <code>server</code> is created before <code>db_disk</code>. Between those two groups neither the machine nor the disk exists. The second run:</p>
<div class="out">$ terraform apply region.tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
[exit 1]</div>
<p>A plan file is a single-use ticket: once state changes, it expires.</p>
<div class="callout warn"><p><strong><code>Saved plan is stale</code> does not watch your real infrastructure.</strong> It only detects that <em>state</em> changed since the plan was made. If someone edits something by hand in the web console after you plan, state stays the same, so this error does not appear. Applying a plan file also <em>does not plan again</em>: Terraform carries out what was computed earlier. The result can be that the manual edit is overwritten, or that the apply fails halfway.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9:00</span><span class="lz-t">Make the plan</span><span class="lz-d">Captures reality as of 9:00 and saves it to a file.</span></div>
<div class="lz-step"><span class="lz-k">10:00</span><span class="lz-t">Someone edits by hand</span><span class="lz-d">The real infrastructure changes. State does not.</span></div>
<div class="lz-step"><span class="lz-k">11:00</span><span class="lz-t">Apply the plan file</span><span class="lz-d">No stale error for this reason, and nothing is recomputed against the new reality.</span></div>
</div>
<p>(The times are an illustration; the <code>terraform_data</code> lab has no outside object to edit by hand.) So apply soon after approval. If a plan has been waiting a long time, or you suspect someone just touched the infrastructure, <strong>make a new plan and review it again</strong>.</p>
<p>HashiCorp's automation tutorial adds that it must be applied on the <strong>same operating system and CPU architecture</strong> where it was made, and that upgrading Terraform or a provider in between produces an error.</p>
<p><strong>From here the lab is in region <code>hkg</code></strong>: add <code>-var region=hkg</code> to later commands unless the text says otherwise.</p>

<h3>Attacker's view: whoever picks up a plan file can read the logbook</h3>
<p>A plan file holds a state snapshot even when the plan <em>changes nothing</em>. Try it with a fake password, in its own folder, with <code>sensitive = true</code>:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
  default   = "fake-password-only-for-demo"
}

resource "terraform_data" "db_user" {
  input = var.db_password
}</code></pre>
<pre><code class="language-bash">mkdir -p ../secret &amp;&amp; cd ../secret     # save the file above as main.tf
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -out=empty.tfplan
unzip -p empty.tfplan tfstate | jq -c '.resources[].instances[].attributes.input'
rm empty.tfplan; cd ../vongdoi</code></pre>
<div class="out">$ terraform plan -out=empty.tfplan
terraform_data.db_user: Refreshing state... [id=32158536-b3e7-e817-3365-4a22ccdfd1e4]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ unzip -p empty.tfplan tfstate | jq -c '.resources[].instances[].attributes.input'
{"value":"fake-password-only-for-demo","type":"string"}</div>
<p><code>No changes</code>, yet the password sits in the file, readable with two ordinary commands. The <code>terraform plan</code> documentation also says to treat saved plan files as potentially sensitive, since sensitive data is stored in cleartext. Defences:</p>
<ul>
<li>Never commit <code>*.tfplan</code>. Put it in <code>.gitignore</code>.</li>
<li>The same goes for the JSON form: <code>terraform show -json</code> prints <code>sensitive</code> values in clear text. Treat <code>plan.json</code> as a secret, exactly like the plan file (next section).</li>
<li>In CI (automated pipelines), if the plan file must travel from the plan step to the apply step, restrict who can download it and delete it early.</li>
<li>Whoever can <em>modify</em> the plan file before apply decides what happens. Protect write access, not just read access.</li>
</ul>

<h3>Let a program read the plan: who gets destroyed, and why</h3>
<p><code>terraform show -json</code> turns a plan file into JSON. Each resource has <code>change.actions</code>, <code>action_reason</code> (sometimes absent) and <code>change.replace_paths</code> (attributes forcing replacement). Lesson 1.4 counted changes; this script answers <em>why</em> and <em>does it touch data</em>. Save it as <code>plan-why.mjs</code>:</p>
<pre><code class="language-javascript">// Explain a saved plan: what happens to each resource, why, and whether data is at risk.
// Usage: terraform show -json x.tfplan &gt; plan.json &amp;&amp; node plan-why.mjs plan.json ADDRESS...
// ADDRESS... = resources that hold data; the tool cannot guess them, a human lists them.
import fs from 'node:fs';

const [file, ...holdsData] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
let atRisk = 0;

for (const rc of plan.resource_changes ?? []) {
  const actions = rc.change.actions.join(',');
  if (actions === 'no-op' || actions === 'read') continue;
  const destroys = actions.includes('delete');
  const risk = destroys &amp;&amp; holdsData.includes(rc.address);
  if (risk) atRisk += 1;

  console.log(&#96;&#36;{rc.address}&#96;);
  console.log(&#96;  actions: &#36;{actions}&#96;);
  if (rc.action_reason) console.log(&#96;  reason:  &#36;{rc.action_reason}&#96;);
  for (const path of rc.change.replace_paths ?? []) console.log(&#96;  forced by: &#36;{path.join('.')}&#96;);
  if (risk) console.log('  &gt;&gt;&gt; DATA AT RISK: this resource holds data and will be destroyed');
}

console.log(atRisk ? &#96;BLOCK: &#36;{atRisk} data resource(s) would be destroyed&#96; : 'PASS: no listed data resource is destroyed');
process.exitCode = atRisk ? 2 : 0;</code></pre>
<p>Ideally run it on <code>region.tfplan</code> <em>before</em> applying. If you already applied, <code>show</code> can still read the old file:</p>
<pre><code class="language-bash">terraform show -json region.tfplan &gt; plan.json
node plan-why.mjs plan.json terraform_data.db_disk terraform_data.uploads
echo $?
rm plan.json</code></pre>
<div class="callout danger"><p><strong><code>plan.json</code> is a secret, like the plan file.</strong> <code>terraform show -json</code> prints <code>sensitive</code> values in clear text. Do not commit it (add <code>plan.json</code> to <code>.gitignore</code>), do not print it to CI logs, do not attach it as a public artifact (a file kept with the run), and delete it as soon as you have read it. In a CI script remember that <code>plan-why.mjs</code> exits with 2 when it blocks: the delete step must run even when the previous step failed.</p></div>
<div class="out">…
$ node plan-why.mjs plan.json terraform_data.db_disk terraform_data.uploads
terraform_data.db_disk
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
  &gt;&gt;&gt; DATA AT RISK: this resource holds data and will be destroyed
terraform_data.dns
  actions: update
terraform_data.server
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
BLOCK: 1 data resource(s) would be destroyed</div>
<p><code>server</code> is destroyed too but not blocked, because we did not declare that it holds data. A program only knows what you tell it. If a real server runs PostgreSQL on its own local disk, you must add it to the list. Full policies come in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing PASS and relaxing.</strong> The script compares addresses as <em>exact strings</em>. One wrong character, a missing <code>module.…</code> prefix, or a missing index <code>[0]</code> / <code>["key"]</code> means that resource counts as not listed, and the script still prints <code>PASS</code>. Copy addresses verbatim from the plan or from <code>terraform state list</code>; wrap an address with square brackets in single quotes in the shell. <code>PASS</code> only means "no address <em>on your list</em> is destroyed"; it does <strong>not</strong> mean the plan is safe.</p></div>
<p>See it yourself: the same plan file that was just <code>BLOCK</code>ed, with only the underscore missing from <code>db_disk</code>:</p>
<pre><code class="language-bash">terraform show -json region.tfplan &gt; plan.json
node plan-why.mjs plan.json terraform_data.dbdisk     # wrong: should be db_disk
echo $?
rm plan.json</code></pre>
<div class="out">$ node plan-why.mjs plan.json terraform_data.dbdisk; echo "exit code: $?"
terraform_data.db_disk
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
terraform_data.dns
  actions: update
terraform_data.server
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
PASS: no listed data resource is destroyed
exit code: 0</div>
<p><code>db_disk</code> still says <code>delete,create</code>, yet the last line is <code>PASS</code> and the exit code is 0.</p>

<h3>Which changes lose data</h3>
<p>The question is not "is the plan red" but "does anything that disappears <strong>hold something that cannot be recreated</strong>".</p>
<table>
<thead><tr><th>Kind</th><th>Examples</th><th>If destroyed and recreated</th></tr></thead>
<tbody>
<tr><td>Holds data</td><td>Database, disk, bucket, a server with PostgreSQL inside</td><td>The new object is <strong>empty</strong>. Code does not bring data back.</td></tr>
<tr><td>Holds identity</td><td>Public IP, generated key, token</td><td>New value; anything still using the old one breaks.</td></tr>
<tr><td>Configuration only</td><td>DNS record, firewall rule</td><td>Recreatable, but with a service gap.</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read the summary</div><div class="lz-nsub">"to destroy" above zero means no skim approval.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Find destroyed and replaced</div><div class="lz-nsub">Write down each address.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ask what it holds</div><div class="lz-nsub">Data, identity, or only configuration.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Data: stop</div><div class="lz-nsub">Back up, <em>test the restore</em>, move the data, and only then delete.</div></div></div>
</div>
<p>Why insist on testing the restore? According to GitLab.com's postmortem, on 31 January 2017 data on the primary database server was removed by mistake while engineers were handling a replication problem. Several backup mechanisms did not work as expected; the usable copy was a snapshot an engineer had taken by hand about 6 hours earlier, and some data changes were lost for good. Terraform was not involved. The lesson applies directly: before a plan that deletes a data store, "we probably have a backup" is not enough.</p>

<h3>prevent_destroy: a safety catch, and its gap</h3>
<p>Add this inside the <code>db_disk</code> block in <code>main.tf</code>:</p>
<pre><code class="language-text">  lifecycle {
    prevent_destroy = true
  }</code></pre>
<p>Run <code>terraform plan</code> <em>without</em> <code>-var</code>, asking for region <code>sin</code> again, which forces the machine and disk to be replaced:</p>
<pre><code class="language-bash">terraform plan
terraform plan -destroy</code></pre>
<div class="out">…
Terraform planned the following actions, but then encountered a problem:
…
Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; (known after apply)

Error: Instance cannot be destroyed

  on main.tf line 21:
  21: resource "terraform_data" "db_disk" {

Resource terraform_data.db_disk has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Do not jump to the summary line. The first sentence, <code>Terraform planned the following actions, but then encountered a problem</code>, means "this much was worked out before an error". This is an <strong>incomplete plan</strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">1 to change</span><span class="v">That is <code>dns</code>.</span></div>
<div class="kv"><span class="k">1 to add, 1 to destroy</span><span class="v">That is <code>server</code> being replaced.</span></div>
<div class="kv"><span class="k">db_disk (missing)</span><span class="v">Neither listed nor counted, because it is the one causing the error. Its absence here does <em>not</em> mean it is unaffected.</span></div>
</div>
<p>Never approve from this summary line. Fix the error, plan again, and only then read it.</p>
<p>The plan stops with exit code 1, so <code>apply</code> cannot continue. <code>plan -destroy</code> is blocked as well:</p>
<div class="out">…

Error: Instance cannot be destroyed

  on main.tf line 21:
  21: resource "terraform_data" "db_disk" {

Resource terraform_data.db_disk has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Now "tidy up": delete the <em>whole</em> <code>db_disk</code> block (and its comment) and run <code>terraform plan -var region=hkg</code>:</p>
<div class="out">…
  # terraform_data.db_disk will be destroyed
  # (because terraform_data.db_disk is not in configuration)
  - resource "terraform_data" "db_disk" {
      - id               = "067a6fb0-1db7-c8e8-8e71-bef000f11e0a" -&gt; null
      - input            = {
          - size_gb = 20
        } -&gt; null
      - output           = {
          - size_gb = 20
        } -&gt; null
      - triggers_replace = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it has prevent_destroy, so it cannot be deleted".</strong> The catch lives <em>inside</em> the resource block. Remove the block and the catch goes with it, and the plan happily proposes deleting the disk. The Terraform docs state this limitation. It also does not stop anyone clicking delete in the web console. You also need reviewers who watch for removed blocks, the platform's own deletion protection if it has one, and a backup whose restore you have tested.</p></div>
<p>Restore <code>main.tf</code> (remove <code>lifecycle</code>, paste the block back) before going on. The error message suggests <code>-target</code>; the next section explains why not to rush into it.</p>

<h3>-target: a torch that lights only one corner</h3>
<p><code>-target=ADDRESS</code> tells Terraform to plan only that resource (and what it depends on):</p>
<pre><code class="language-bash">terraform plan -var region=sin -target=terraform_data.server</code></pre>
<div class="out">…

Plan: 1 to add, 0 to change, 1 to destroy.

Changes to Outputs:
  ~ server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; (known after apply)

Warning: Resource targeting is in effect

You are creating a plan with the -target option, which means that the result
of this plan may not represent all of the changes requested by the current
configuration.

The -target option is not for routine use, and is provided only for
exceptional situations such as recovering from errors or mistakes, or when
Terraform specifically suggests to use it as part of an error message.</div>
<p>This plan reports only one replacement. <code>db_disk</code> and <code>dns</code> sit <em>downstream</em> of the server, so they are absent even though they will be affected. Terraform itself prints the warning: the flag is for exceptional situations such as recovering from mistakes.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a plan that looks clean thanks to -target.</strong> A partial apply leaves state and code out of step; the next full plan reveals the rest. After using it, run a <code>plan</code> without <code>-target</code> and read all of it.</p></div>

<h3>When you must run init again</h3>
<p>Add a local module. Two new files, inside <code>vongdoi</code>:</p>
<pre><code class="language-bash">mkdir -p modules/backup</code></pre>
<p>File <code>backup.tf</code>:</p>
<pre><code class="language-text">module "backup" {
  source = "./modules/backup"
}</code></pre>
<p>File <code>modules/backup/main.tf</code>:</p>
<pre><code class="language-text">resource "terraform_data" "job" {
  input = "pg_dump every night"
}</code></pre>
<pre><code class="language-bash">terraform plan -var region=hkg    # error
terraform init
terraform plan -var region=hkg
rm backup.tf                      # drop the experimental module</code></pre>
<div class="out">$ terraform plan -var region=hkg

Error: Module not installed

  on backup.tf line 1:
   1: module "backup" {

This module is not yet installed. Run "terraform init" to install all modules
required by this configuration.
[exit 1]</div>
<div class="out">$ terraform init

Initializing the backend...
Initializing modules...
- backup in modules/backup

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
$ terraform plan -var region=hkg
terraform_data.server: Refreshing state... [id=e0dfc9d6-85d6-d1c7-0331-e359db475903]
terraform_data.uploads: Refreshing state... [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.dns: Refreshing state... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Refreshing state... [id=067a6fb0-1db7-c8e8-8e71-bef000f11e0a]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # module.backup.terraform_data.job will be created
  + resource "terraform_data" "job" {
      + id     = (known after apply)
      + input  = "pg_dump every night"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Easy rule: change the <em>tools</em>, run init again. Tools means providers and their versions (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>), modules, and the backend. Changing variable values or resource attributes does not need it. When the backend changes, <code>init</code> makes you choose <code>-migrate-state</code> (copy state to the new place) or <code>-reconfigure</code> (disregard the old one); do not pick at random (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>).</p>
<div class="callout warn"><p><strong>One exception: changing a <code>version</code> constraint.</strong> If the release recorded in <code>.terraform.lock.hcl</code> no longer satisfies the new constraint, <code>terraform init</code> usually fails instead of picking another release by itself. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">Lesson 2.3</a> ran into that error: <code>locked provider … does not match configured version constraint …; must use terraform init -upgrade</code>. In that case:</p>
<ol>
<li>Run <code>terraform init -upgrade</code>. Note: used on its own, the flag considers upgrading <em>every</em> provider (and module) within its constraint, not only the one you edited.</li>
<li>Read the lock file diff (<code>git diff .terraform.lock.hcl</code>): which provider changed version, which hashes changed.</li>
<li>Run <code>plan</code> and read all of it before committing. For locking hashes for several platforms again, see ↪ lesson 2.3.</li>
</ol></div>

<h3>destroy: reverse order, and you can preview it</h3>
<p><code>terraform destroy</code> is just a convenience alias for <code>terraform apply -destroy</code>. To preview without doing anything: <code>terraform plan -destroy</code>.</p>
<pre><code class="language-bash">terraform plan -destroy -var region=hkg     # look only
terraform destroy -var region=hkg           # read, then type yes
terraform state list
terraform plan -detailed-exitcode -var region=hkg; echo $?</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 4 to destroy.

Changes to Outputs:
  - server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; null
terraform_data.uploads: Destroying... [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.uploads: Destruction complete after 0s
terraform_data.db_disk: Destroying... [id=067a6fb0-1db7-c8e8-8e71-bef000f11e0a]
terraform_data.dns: Destroying... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Destruction complete after 0s
terraform_data.dns: Destruction complete after 0s
terraform_data.server: Destroying... [id=e0dfc9d6-85d6-d1c7-0331-e359db475903]
terraform_data.server: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.</div>
<p><code>dns</code> and <code>db_disk</code> go before <code>server</code>. Afterwards <code>state list</code> prints nothing, and a new plan proposes all four again:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + server_id = (known after apply)
[exit 2]</div>
<p>The <em>shape</em> can be rebuilt: four resources, new IDs. Data that lived on a real disk does not come back with it. In a lab destroying is good practice, so you stop paying. On production this command should almost never be allowed.</p>
<p><code>destroy</code> only removes what is <em>in state</em>. Something created by hand, absent from the logbook, stays.</p>

<h3>The same ideas with real providers</h3>
<p>The block below passes <code>terraform fmt -check</code>; it has not been validated against provider schemas:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~&gt; 1.71"
    }
  }
}

variable "account_id" {
  type = string
}

# Holds user uploads: refuse any plan that would destroy it.
resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-lab-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

# Per the provider docs, changing ssh_keys destroys and recreates the server.
resource "hcloud_server" "web" {
  name        = "labflow-lab-web"
  server_type = "cx23"
  image       = "ubuntu-24.04"
  location    = "nbg1"
  ssh_keys    = []
}</code></pre>
<pre><code class="language-bash">terraform init
terraform plan -var account_id="..." -out=cloud.tfplan
terraform show cloud.tfplan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no real providers and has no account) — on your machine you should see:</strong> use a test account and narrowly scoped tokens passed as environment variables (<code>CLOUDFLARE_API_TOKEN</code>, <code>HCLOUD_TOKEN</code>, as in lesson 2.3). There are two levels; only level 1 is required.</p></div>
<p><strong>Level 1 — no apply, no resources created.</strong> Run the three commands above. State holds nothing yet, so there is nothing to update or replace. <strong>Done when:</strong> the plan has only <code>+</code>, and the summary line says <code>0 to change, 0 to destroy</code>.</p>
<p><strong>Level 2 — optional, costs real money.</strong> To see a server replacement, the server has to exist first:</p>
<ol>
<li>Apply for the first time (rents a real machine, creates a real bucket).</li>
<li>Create an SSH key <em>inside that same Hetzner project</em>: paste your <em>public</em> key in the web console. <code>ssh_keys</code> only accepts keys that already exist in the project.</li>
<li>In <code>main.tf</code>, change <code>ssh_keys = []</code> to a list holding that key's name or ID.</li>
<li>Run <code>plan</code> only, do <strong>not</strong> apply. The plan should show <code>hcloud_server.web</code> being replaced (<code>must be replaced</code>), and may mark <code># forces replacement</code> next to <code>ssh_keys</code>.</li>
<li>Clean up: restore <code>ssh_keys = []</code>, deliberately remove the bucket's <code>lifecycle</code> block, run <code>terraform destroy -var account_id="..."</code> and read carefully before typing <code>yes</code>. The SSH key you made by hand is not in state, so delete it by hand.</li>
</ol>
<pre><code class="language-bash">terraform apply cloud.tfplan                           # step 1: costs money from here
# steps 2 and 3: create an SSH key in the project, put its name or ID in ssh_keys
terraform plan -var account_id="..."                   # step 4: look only, do not apply
rm -f cloud.tfplan                                     # a plan file is a secret, delete it</code></pre>
<p><strong>Done when (level 2):</strong> you can point to <code>ssh_keys</code> as what forces the replacement without applying that change, and after cleanup <code>terraform state list</code> prints nothing.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if apply stops half way?</strong> What succeeded is recorded in state; there is no automatic rollback. Read the error and plan again (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">lesson 1.1</a>).</li>
<li><strong>What if yesterday's plan was clean and today shows changes with the same code?</strong> Someone edited by hand, or the provider version changed. Do not apply just to make it quiet (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>).</li>
<li><strong>What if plan is slow because it refreshes thousands of resources?</strong> <code>-refresh=false</code> exists, at the price of planning from old memory. The lasting fix is smaller states (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">lesson 5.4</a>).</li>
<li><strong>What if the CI script always uses -auto-approve?</strong> Acceptable when it applies <em>the exact reviewed plan file</em> (which needs no such flag). Dangerous when it makes a fresh plan and approves itself.</li>
</ul>

<h3>What about cuongthai.com, and when is it worth it</h3>
<p>cuongthai.com currently deploys with a script on one VPS: Docker images are built at home, the VPS pulls and swaps them. The script says <em>which steps will run</em>, not <em>what will disappear</em>. On 18 August 2026 the backend image built green, pushed green and swapped green, yet the API returned 502 for about seven minutes. After that incident the project added an image check <em>before</em> pushing, alongside the smoke test <em>after</em> deploy (which calls the core routes). Neither tells you in advance which infrastructure will be deleted or replaced, as <code>plan</code> does. Conversely, a clean plan does not promise a working service, so <code>plan</code> does not replace those two checks.</p>
<ul>
<li><strong>Not worth it</strong>: swapping containers on each deploy. That is Compose's and the script's job.</li>
<li><strong>Worth it</strong>: DNS, R2 buckets, servers — things that rarely change, hurt when wrong, and whose consequences you want to read first.</li>
<li><strong>With or without Terraform</strong>: PostgreSQL lives on that same VPS, so any "rebuild the machine" work must start from a backup whose restore has been tested.</li>
</ul>

<h3>How it is done at work</h3>
<ul>
<li><strong>An intern's first week</strong>: usually allowed to run <code>init</code> and <code>plan</code> on dev, not apply. A typical task: paste the summary line and the list of destroyed or replaced resources into the PR, explaining each. If you cannot explain one, ask; do not guess.</li>
<li>Apply runs from CI, using the exact reviewed plan file, after a human approves (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>).</li>
<li>A <code>delete</code> on a data-holding resource type is blocked by a machine rule and needs an extra approver.</li>
<li>Data resources carry <code>prevent_destroy</code> and often live in a state separate from frequently changing parts.</li>
<li><code>-target</code>, <code>-replace</code> and <code>destroy</code> on prod are recorded in a ticket: who, why, when.</li>
<li>Inheriting someone else's repo: run <code>plan</code> before editing a line. If it is not empty, report it, so nobody later thinks you caused it.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern). "How do plan and apply differ?"</strong><br>Sample: "plan compares code with state and reality and prints what it would do, changing nothing. apply does it and writes state."<br>Follow-up: "Why save the plan to a file?" — to apply exactly what was reviewed; a bare apply makes a new plan.<br>Common mistake: saying plan "only checks syntax". Syntax checking is <code>validate</code>.</p>
<p><strong>2 (intern/fresher). "What is the difference between ~ and -/+? Which worries you?"</strong><br>Sample: "~ edits in place and keeps the object. -/+ destroys and recreates: new ID, data on the old object is gone. -/+ is the bigger worry, but ~ can still cause a restart."<br>Follow-up: "Why can some attributes not be edited in place?" — the platform API does not support it; the provider marks the field as requiring replacement.<br>Common mistake: believing <code>+/-</code> keeps the data.</p>
<p><strong>3 (1–2 years). "A one-line PR makes the plan replace the database. What do you do?"</strong><br>Sample: "Do not apply. Find the attribute forcing it, including chains from other resources. Look for a way to reach the goal without replacing. If unavoidable: back up, test the restore, plan the data move and the downtime."<br>Follow-up: "Is prevent_destroy enough?" — no: removing the block removes the catch, and it does not stop actions outside Terraform.<br>Common mistake: proposing <code>-target</code> to dodge the red lines.</p>
<p><strong>4 (3+ years). "How would you design the apply flow for a team of ten?"</strong><br>Sample: "Remote state with locking. A PR produces a plan; after merge CI applies that plan file with approval. A machine rule blocks deletion of data resources. State is split by layer so plans stay small. Plan files are treated as secrets."<br>Follow-up: "And a stale plan file?" — Terraform refuses it once state has changed; make a new plan and review again, no workaround.<br>Common mistake: listing tools without saying who may approve and what happens on failure.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>vongdoi</code>, with the original <code>main.tf</code> and after <code>destroy</code>: run <code>terraform apply -var region=sin</code>.</li>
<li>Before running, write down your prediction for <code>terraform plan -var image=labflow-api:2.0 -var region=hkg</code>: the symbol for each of the four resources, and the summary line. Then run it.</li>
<li>Edit <code>main.tf</code>: set <code>db_disk</code>'s <code>triggers_replace</code> to <code>"keep"</code> and apply with <code>region=sin</code> (read carefully: this very apply replaces <code>db_disk</code> once, because its forcing value just changed). Then plan again with <code>region=hkg</code>. Is <code>db_disk</code> still replaced?</li>
<li>Save the step 3 plan as <code>x.tfplan</code> and run <code>plan-why.mjs</code> with the <code>db_disk</code> address.</li>
<li>Clean up: <code>terraform destroy</code>, <code>rm -f x.tfplan plan.json</code>.</li>
</ol><p><strong>Done when:</strong> step 2: <code>server</code> and <code>db_disk</code> carry <code>-/+</code>, <code>dns</code> carries <code>~</code>, <code>uploads</code> does not appear, and the summary is <code>2 to add, 1 to change, 2 to destroy</code>. Step 3: <code>db_disk</code> is no longer in the region plan (the chain is cut). Step 4: the last line is <code>PASS: no listed data resource is destroyed</code>. You can explain that cutting the chain in code is safe only if the real object can also outlive the machine.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Update in-place</span><span class="v">Attributes change; object and ID stay.</span></div>
<div class="kv"><span class="k">Replacement</span><span class="v">Old object destroyed and a new one created; <code>-/+</code> or <code>+/-</code>.</span></div>
<div class="kv"><span class="k">ForceNew</span><span class="v">A provider's flag for a field whose change requires replacement.</span></div>
<div class="kv"><span class="k">Tainted</span><span class="v">A half-made object that the next apply will replace.</span></div>
<div class="kv"><span class="k">Saved plan</span><span class="v">The file from <code>-out</code>; applied exactly, without prompting.</span></div>
<div class="kv"><span class="k">Refresh</span><span class="v">Reading real objects in state before comparing with code.</span></div>
<div class="kv"><span class="k">prevent_destroy</span><span class="v">Makes a destroying plan fail, as long as the block stays in code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>init</code> prepares tools, <code>plan</code> only looks, <code>apply</code> changes things and writes state, <code>destroy</code> is apply in destroy mode.</li>
<li><code>~</code> keeps the object; <code>-/+</code> and <code>+/-</code> both destroy the old one, only the order differs.</li>
<li>Replacement comes from forcing attributes, <code>-replace</code>, tainted, <code>replace_triggered_by</code>, and ID chains.</li>
<li>A plan file is a single-use ticket that contains state: apply exactly it and guard it like a secret.</li>
<li>Before any deletion ask what the object holds; if data, stop until a restore has been tested.</li>
<li><code>prevent_destroy</code> helps but disappears with its block; <code>-target</code> is for exceptions only.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — plan command</span><span class="lc-sub">Planning modes, -out, -replace, -target and the warning about plan files.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/apply" target="_blank" rel="noopener">
  <span class="lc-ico">▶️</span>
  <span class="lc-body"><span class="lc-title">Terraform — apply command</span><span class="lc-sub">How automatic planning differs from applying a saved plan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle</span><span class="lc-sub">prevent_destroy and its limit, create_before_destroy, replace_triggered_by.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON plan format</span><span class="lc-sub">actions, action_reason, replace_paths.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem of 31 January 2017</span><span class="lc-sub">Accidental data removal and backups that did not behave as expected.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Vòng đời và đọc plan</span>
<h2>Trước khi gõ yes, bạn phải nói được: cái gì được tạo, cái gì bị sửa, cái gì bị xoá, và dữ liệu nào đi theo</h2>
<p class="lead">Một chữ đổi trong cấu hình có thể chỉ sửa một dòng, cũng có thể xoá một ổ đĩa. Bài này mổ xẻ bốn lệnh <code>init</code>, <code>plan</code> (bản dự kiến), <code>apply</code> (thực hiện), <code>destroy</code> (tháo dỡ). Học xong bạn đọc được từng ký hiệu, biết vì sao một tài nguyên bị thay mới, dùng plan lưu ra tệp đúng cách, và chặn được thay đổi làm mất dữ liệu.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản</a>: vòng <code>init</code> → <code>plan</code> → <code>apply</code> → <code>destroy</code>, apply đi theo đồ thị phụ thuộc, destroy đi ngược lại. Không giảng lại. Bài này đi sâu: các con đường dẫn tới <em>thay mới</em>, bên trong tệp plan, và thay đổi nào xoá dữ liệu. Chưa học khoá AWS vẫn theo được.</p></div>
<p>Trong khoá này, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">bài 1.4</a> đã dạy bảng ký hiệu, quy trình duyệt PR và lỗi <code>Saved plan is stale</code>; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">bài 2.1</a> đã cho xem một plan đủ bốn dấu và cờ <code>-detailed-exitcode</code>.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, <code>jq</code> (công cụ đọc JSON), <code>unzip</code>, Node 22+, shell bash hoặc zsh (Windows: dùng WSL). Không cần mạng, không cần tài khoản cloud. Output trong bài chạy bằng Terraform <strong>1.5.7</strong> trên macOS arm64; bản mới hơn (hiện hành 1.17.3 theo ngày soạn) có thể in khác vài dòng.</p>

<h3>Sửa nhà: dự toán, ký, đục tường, và cuốn sổ công trình</h3>
<p>Thuê thợ sửa nhà tử tế gồm bốn việc. Chở đồ nghề tới (<code>init</code>). Đưa bảng dự toán (<code>plan</code>). Bạn ký rồi thợ mới đục (<code>apply</code>). Hết hợp đồng thì tháo dỡ (<code>destroy</code>). Suốt quá trình, thợ giữ một cuốn sổ ghi mình đã lắp những gì: đó là <strong>state</strong> (trạng thái, tệp <code>terraform.tfstate</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">init</span><span class="lz-t">Chuẩn bị đồ nghề</span><span class="lz-d">Tải provider và module, nối nơi cất state. Chưa đọc hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">So ba thứ</span><span class="lz-d">Mã bạn viết, state, và vật thật (đọc lại, gọi là refresh). In việc sẽ làm.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Làm thật</span><span class="lz-d">Thực hiện theo plan, ghi kết quả vào state.</span></div>
<div class="lz-step"><span class="lz-k">destroy</span><span class="lz-t">Tháo hết</span><span class="lz-d">Plan đặc biệt: mọi thứ trong state đều bị xoá.</span></div>
</div>
<table>
<thead><tr><th>Lệnh</th><th>Đổi hạ tầng thật?</th><th>Ghi state?</th><th>Chạy lại nhiều lần?</th></tr></thead>
<tbody>
<tr><td><code>init</code></td><td>Không</td><td>Không (trừ khi bạn chuyển backend, tức nơi cất state)</td><td>An toàn; tài liệu ghi nó không bao giờ xoá cấu hình hay state</td></tr>
<tr><td><code>plan</code></td><td>Không</td><td>Không</td><td>An toàn</td></tr>
<tr><td><code>apply</code></td><td>Có</td><td>Có</td><td>An toàn khi plan rỗng; còn lại phải đọc</td></tr>
<tr><td><code>destroy</code></td><td>Xoá</td><td>Có</td><td>Không hoàn tác được bằng một lệnh</td></tr>
</tbody>
</table>

<h3>Dựng lab: một "LabFlow thu nhỏ" có ổ đĩa dữ liệu</h3>
<p>Ta dùng <code>terraform_data</code>: tài nguyên dựng sẵn, đi đủ vòng đời nhưng chỉ ghi giá trị vào state. Hãy coi mỗi cái là tấm bìa đóng thế cho máy chủ, ổ đĩa, bản ghi DNS, bucket. Đối số <code>triggers_replace</code> nghĩa là "giá trị này đổi thì thay cả tài nguyên".</p>
<pre><code class="language-bash">cd iac-lab                      # thư mục lab của bài 0.1
mkdir -p vongdoi &amp;&amp; cd vongdoi  # lưu tệp dưới đây thành main.tf</code></pre>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "labflow-api:1.0"
}

variable "region" {
  type    = string
  default = "sin"
}

resource "terraform_data" "server" {
  input            = { image = var.image }
  triggers_replace = var.region
}

# Ổ đĩa CSDL gắn với đúng một máy chủ cụ thể.
resource "terraform_data" "db_disk" {
  input            = { size_gb = 20 }
  triggers_replace = terraform_data.server.id
}

resource "terraform_data" "dns" {
  input = {
    name      = "app.labflow.example"
    server_id = terraform_data.server.id
  }
}

resource "terraform_data" "uploads" {
  input = "labflow-uploads"
}

output "server_id" {
  value = terraform_data.server.id
}</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">server</div><div class="lz-nsub">Phụ thuộc biến <code>image</code> (sửa được) và <code>region</code> (đổi là thay mới).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">db_disk → server.id</div><div class="lz-nsub">ID máy đổi thì ổ đĩa cũng phải thay.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">dns → server.id</div><div class="lz-nsub">ID máy đổi thì chỉ cần sửa nội dung bản ghi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">uploads</div><div class="lz-nsub">Đứng riêng, không phụ thuộc ai.</div></div></div>
</div>
<pre><code class="language-bash">terraform init
terraform apply        # đọc plan, lần này gõ: no</code></pre>
<div class="out">$ terraform init

Initializing the backend...

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!</div>
<p>Gõ <code>no</code> (hoặc bất cứ chữ gì khác <code>yes</code>) thì không có gì xảy ra:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + server_id = (known after apply)

Do you want to perform these actions?
  Terraform will perform the actions described above.
  Only 'yes' will be accepted to approve.

  Enter a value: 
Apply cancelled.
[exit 1]</div>
<p>Câu <code>Only 'yes' will be accepted</code> là chốt cuối cùng của con người. Giờ chạy <code>terraform apply</code> lần nữa và gõ <code>yes</code> (máy soạn dùng <code>-auto-approve</code>, tức bỏ qua câu hỏi, để ghi output):</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + server_id = (known after apply)
terraform_data.uploads: Creating...
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=73585bfe-e84f-a5ae-27b3-8dbeb91a842f]
terraform_data.uploads: Creation complete after 0s [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.dns: Creating...
terraform_data.db_disk: Creating...
terraform_data.dns: Creation complete after 0s [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Creation complete after 0s [id=b6920d5f-3d34-a770-8181-760a7a2f94b9]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f"</div>
<p><code>(known after apply)</code> trong plan nghĩa là "chỉ biết sau khi làm", ví dụ ID chưa tồn tại. Khi apply, <code>server</code> và <code>uploads</code> chạy song song vì không cần nhau; <code>dns</code> và <code>db_disk</code> đợi <code>server</code> xong. ID là ngẫu nhiên nên máy bạn sẽ khác.</p>

<h3>plan chỉ nhìn, apply mới viết vào sổ</h3>
<p>Muốn tin thì đo. State có số <strong>serial</strong> (số thứ tự lần ghi). Sau mỗi bước, xem serial và mã băm (dấu vân tay nội dung) của tệp:</p>
<pre><code class="language-bash">jq .serial terraform.tfstate; shasum -a 256 terraform.tfstate
terraform plan -var image=labflow-api:1.1
jq .serial terraform.tfstate; shasum -a 256 terraform.tfstate
terraform apply -var image=labflow-api:1.1     # gõ yes
terraform apply                                # đưa về 1.0, gõ yes</code></pre>
<p>Script của bài đo sau từng bước và in gọn (12 ký tự đầu của mã băm):</p>
<div class="out">after first apply:        serial=4 sha256=cb31f8f6bb1e
after plan:               serial=4 sha256=cb31f8f6bb1e
after apply (1 change):   serial=6 sha256=13b7c1f6ce2f
after apply (back again): serial=8 sha256=5e0cbe86ad3b</div>
<p>Sau <code>plan</code>, tệp y nguyên từng byte. Sau mỗi <code>apply</code>, serial tăng. Nói chính xác hơn: <code>plan</code> có đọc lại vật thật và dùng kết quả đó để tính, nhưng không lưu vào tệp state.</p>

<h3>Giải phẫu một khối plan: dấu ~ (sửa tại chỗ)</h3>
<pre><code class="language-bash">terraform plan -var image=labflow-api:1.1</code></pre>
<div class="out">$ terraform plan -var image=labflow-api:1.1
terraform_data.uploads: Refreshing state... [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.server: Refreshing state... [id=73585bfe-e84f-a5ae-27b3-8dbeb91a842f]
terraform_data.dns: Refreshing state... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Refreshing state... [id=b6920d5f-3d34-a770-8181-760a7a2f94b9]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.server will be updated in-place
  ~ resource "terraform_data" "server" {
        id               = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f"
      ~ input            = {
          ~ image = "labflow-api:1.0" -&gt; "labflow-api:1.1"
        }
      ~ output           = {
          - image = "labflow-api:1.0"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Đọc từ trên xuống, mỗi phần trả lời một câu:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Refreshing state... (đọc lại)</span><span class="v">Terraform đang hỏi từng vật trong sổ xem giờ ra sao.</span></div>
<div class="kv"><span class="k">Bảng chú giải ký hiệu</span><span class="v">Chỉ liệt kê ký hiệu có mặt trong plan này. Thấy <code>-</code> hay <code>-/+</code> ở đây là phải chậm lại.</span></div>
<div class="kv"><span class="k"># … will be updated in-place</span><span class="v">Dòng tiêu đề: địa chỉ tài nguyên và việc sẽ làm, bằng lời.</span></div>
<div class="kv"><span class="k">id không có dấu</span><span class="v">ID giữ nguyên: vẫn là vật cũ.</span></div>
<div class="kv"><span class="k">cũ -&gt; mới</span><span class="v">Giá trị trước và sau của từng thuộc tính bị đổi.</span></div>
<div class="kv"><span class="k"># (1 unchanged attribute hidden)</span><span class="v">Phần không đổi được giấu cho gọn.</span></div>
<div class="kv"><span class="k">Plan: 0 to add, 1 to change…</span><span class="v">Dòng tổng. Đọc đầu tiên, nhưng đừng chỉ đọc nó.</span></div>
</div>
<p>Liên tưởng: <code>~</code> là sơn lại tường. Vẫn bức tường đó, đồ treo trên tường không rơi. Nhưng "sửa tại chỗ" không hứa "không gián đoạn": đổi cấu hình một máy thật vẫn có thể khiến nó khởi động lại, tuỳ provider. Và trong plan này không có dòng nhắc <code>-out</code> vì máy soạn đặt <code>TF_IN_AUTOMATION=1</code>; máy bạn sẽ thấy thêm một ghi chú rằng plan chưa được lưu.</p>

<h3>Đổi một giá trị, hai tài nguyên bị thay: dấu -/+</h3>
<pre><code class="language-bash">terraform plan -var region=hkg</code></pre>
<div class="out">…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.db_disk must be replaced
-/+ resource "terraform_data" "db_disk" {
      ~ id               = "b6920d5f-3d34-a770-8181-760a7a2f94b9" -&gt; (known after apply)
      ~ output           = {
          - size_gb = 20
        } -&gt; (known after apply)
      ~ triggers_replace = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply) # forces replacement
        # (1 unchanged attribute hidden)
    }

  # terraform_data.dns will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "8985efa3-024b-22b2-4b75-d85ff123ecd8"
      ~ input  = {
            name      = "app.labflow.example"
          ~ server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply)
        }
      ~ output = {
          - name      = "app.labflow.example"
          - server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f"
        } -&gt; (known after apply)
    }

  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply)
      ~ output           = {
          - image = "labflow-api:1.0"
        } -&gt; (known after apply)
      ~ triggers_replace = "sin" -&gt; "hkg"
        # (1 unchanged attribute hidden)
    }

Plan: 2 to add, 1 to change, 2 to destroy.

Changes to Outputs:
  ~ server_id = "73585bfe-e84f-a5ae-27b3-8dbeb91a842f" -&gt; (known after apply)</div>
<p>Bạn chỉ đổi vùng của máy chủ. Plan nói ba việc khác nhau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">-/+ server</span><span class="lz-t">Xoá rồi tạo lại</span><span class="lz-d"><code>triggers_replace</code> đổi từ <code>sin</code> sang <code>hkg</code>.</span></div>
<div class="lz-step"><span class="lz-k">-/+ db_disk</span><span class="lz-t">Bị kéo theo</span><span class="lz-d">Nó trỏ vào ID máy, mà máy mới có ID mới.</span></div>
<div class="lz-step"><span class="lz-k">~ dns</span><span class="lz-t">Chỉ sửa</span><span class="lz-d">Cũng trỏ vào ID máy, nhưng thuộc tính này sửa được.</span></div>
</div>
<p>Cùng một sự kiện (ID đổi), hai hậu quả khác nhau. Việc đổi có phá huỷ hay không <em>do tài nguyên nhận giá trị quyết định</em>, không do giá trị. Liên tưởng: đổi số nhà thì chỉ cần sửa danh thiếp, nhưng móng nhà đúc cho đất cũ thì không bê đi được.</p>
<p>Hai chỗ cần nhìn kỹ:</p>
<ul>
<li><code># forces replacement</code> (buộc thay mới) đánh dấu thuộc tính gây ra việc thay. Ở đây nó hiện ở <code>db_disk</code>. Khối <code>server</code> <em>không</em> in dấu đó dù cũng bị thay, ít nhất với <code>terraform_data</code> trên 1.5.7. Đừng coi "không thấy dòng forces replacement" là "không bị thay": dấu <code>-/+</code> và dòng <code>must be replaced</code> mới là thứ quyết định. Muốn chắc thuộc tính nào gây ra, đọc plan dạng JSON (mục dưới).</li>
<li><code>Plan: 2 to add, 1 to change, 2 to destroy</code>: mỗi <code>-/+</code> được đếm ở cả "add" lẫn "destroy".</li>
</ul>
<p>Với provider thật, ai quyết định thuộc tính nào buộc thay? Người viết provider. Trong bộ công cụ viết provider SDKv2, cờ đó tên là <strong><code>ForceNew</code></strong>: tài liệu định nghĩa mọi thay đổi ở trường này đòi xoá và tạo lại tài nguyên. Lý do nằm ở API của nền tảng: có thứ không có lệnh "sửa", chỉ có "tạo" và "xoá".</p>

<h3>Bốn con đường dẫn tới thay mới</h3>
<table>
<thead><tr><th>Dòng tiêu đề trong plan</th><th>Nguyên nhân</th><th><code>action_reason</code> trong JSON</th></tr></thead>
<tbody>
<tr><td><code>must be replaced</code></td><td>Đổi thuộc tính không sửa tại chỗ được</td><td><code>replace_because_cannot_update</code></td></tr>
<tr><td><code>will be replaced, as requested</code></td><td>Bạn yêu cầu bằng <code>-replace=ĐỊA_CHỈ</code></td><td><code>replace_by_request</code></td></tr>
<tr><td><code>is tainted, so must be replaced</code></td><td>Lần tạo trước hỏng dở, bị đánh dấu nghi ngờ</td><td><code>replace_because_tainted</code></td></tr>
<tr><td><code>due to changes in replace_triggered_by</code></td><td>Mã khai "thay tôi khi thứ kia đổi"</td><td><code>replace_by_triggers</code> (thấy trên 1.5.7; trang tài liệu không liệt kê, và dặn coi lý do lạ là "không rõ")</td></tr>
</tbody>
</table>
<p><strong>Chủ động thay.</strong> Máy chạy lạ, muốn dựng lại đúng một thứ mà không sửa mã:</p>
<pre><code class="language-bash">terraform plan -replace=terraform_data.uploads</code></pre>
<div class="out">…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.uploads will be replaced, as requested
-/+ resource "terraform_data" "uploads" {
      ~ id     = "ed4c58b4-2ea3-7968-7423-2d04515d61b8" -&gt; (known after apply)
      ~ output = "labflow-uploads" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Đây chỉ là <code>plan</code> nên không có gì xảy ra. Nhưng để ý: <code>uploads</code> đóng vai bucket tệp người dùng. Một cờ gõ nhầm địa chỉ là đủ.</p>
<p><strong>Tainted (bị nghi hỏng).</strong> <code>provisioner</code> là đoạn lệnh chạy lúc tạo tài nguyên. Nếu nó thất bại, vật đã được tạo nhưng chưa chắc đúng. Làm một thư mục riêng cạnh <code>vongdoi</code>:</p>
<pre><code class="language-text">variable "setup_command" {
  type    = string
  default = "exit 1"
}

resource "terraform_data" "bootstrap" {
  provisioner "local-exec" {
    command = var.setup_command
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../taint &amp;&amp; cd ../taint     # lưu tệp trên thành main.tf
terraform init
terraform apply -auto-approve        # cố tình hỏng</code></pre>
<div class="out">…
terraform_data.bootstrap: Creating...
terraform_data.bootstrap: Provisioning with 'local-exec'...
terraform_data.bootstrap (local-exec): Executing: ["/bin/sh" "-c" "exit 1"]

Error: local-exec provisioner error

  with terraform_data.bootstrap,
  on main.tf line 7, in resource "terraform_data" "bootstrap":
   7:   provisioner "local-exec" {

Error running command 'exit 1': exit status 1. Output: 
[exit 1]</div>
<pre><code class="language-bash">terraform plan -var 'setup_command=echo ok'</code></pre>
<div class="out">…

Terraform will perform the following actions:

  # terraform_data.bootstrap is tainted, so must be replaced
-/+ resource "terraform_data" "bootstrap" {
      ~ id = "382d8f7e-a5ec-9181-1374-b5fec109a8b3" -&gt; (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Terraform không cố "chạy tiếp phần dở". Nó đề nghị bỏ vật nửa vời và làm lại từ đầu.</p>
<p><strong>Thay theo nhau có chủ ý.</strong> <code>replace_triggered_by</code> nằm trong khối <code>lifecycle</code> (quy tắc vòng đời). Ví dụ: cấu hình chỉ sửa tại chỗ, nhưng tiến trình đọc cấu hình phải được dựng lại.</p>
<pre><code class="language-text">variable "config_version" {
  type    = number
  default = 1
}

resource "terraform_data" "config" {
  input = var.config_version
}

resource "terraform_data" "worker" {
  input = "queue-worker"

  lifecycle {
    replace_triggered_by = [terraform_data.config]
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../trigger &amp;&amp; cd ../trigger   # lưu tệp trên thành main.tf
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -var config_version=2
cd ../vongdoi</code></pre>
<div class="out">…
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.config will be updated in-place
  ~ resource "terraform_data" "config" {
        id     = "1bc66cb8-78cb-8395-6dea-0935e16351cf"
      ~ input  = 1 -&gt; 2
      ~ output = 1 -&gt; (known after apply)
    }

  # terraform_data.worker will be replaced due to changes in replace_triggered_by
-/+ resource "terraform_data" "worker" {
      ~ id     = "70576762-9b46-ae42-bb05-5df653a82e25" -&gt; (known after apply)
      ~ output = "queue-worker" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.</div>

<h3>-/+ hay +/-: xoá trước hay tạo trước</h3>
<p>Mặc định Terraform xoá cũ rồi mới tạo mới: giữa hai bước <em>không có gì phục vụ</em>. Quy tắc <code>create_before_destroy</code> đảo thứ tự, và ký hiệu đảo theo:</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

resource "terraform_data" "web" {
  input            = var.image
  triggers_replace = var.image

  lifecycle {
    create_before_destroy = true
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ../cbd &amp;&amp; cd ../cbd     # lưu tệp trên thành main.tf
terraform init &amp;&amp; terraform apply -auto-approve
terraform apply -auto-approve -var image=web:2
cd ../vongdoi</code></pre>
<div class="out">…
+/- create replacement and then destroy

Terraform will perform the following actions:

  # terraform_data.web must be replaced
+/- resource "terraform_data" "web" {
      ~ id               = "c3e0dfed-29b3-f7b7-f653-a0c0ca9bebe1" -&gt; (known after apply)
      ~ input            = "web:1" -&gt; "web:2"
      ~ output           = "web:1" -&gt; (known after apply)
      ~ triggers_replace = "web:1" -&gt; "web:2"
    }

Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.web: Creating...
terraform_data.web: Creation complete after 0s [id=cfbdc081-853f-712a-a11e-984608f2b063]
terraform_data.web (deposed object f6f6d541): Destroying... [id=c3e0dfed-29b3-f7b7-f653-a0c0ca9bebe1]
terraform_data.web: Destruction complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.</div>
<p>Tạo xong cái mới, rồi mới xoá cái cũ (Terraform gọi nó là <em>deposed object</em>, vật bị phế). Giống thuê nhà mới xong mới trả nhà cũ. Hai điều đừng nhầm: <code>+/-</code> <strong>vẫn xoá vật cũ cùng dữ liệu trên nó</strong>; và nền tảng phải cho hai bản cùng tồn tại (một tên bắt buộc duy nhất sẽ đụng nhau). Học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>.</p>

<h3>Dấu -: bị xoá vì đâu</h3>
<p>Tạm xoá cả khối <code>resource "terraform_data" "uploads"</code> trong <code>main.tf</code> rồi plan. Lab lúc này vẫn ở vùng <code>sin</code> nên không cần <code>-var</code> nào. (Máy soạn chạy bước này sau các mục dưới, nên ID trong output khác lần apply đầu của máy soạn.)</p>
<pre><code class="language-bash">terraform plan           # sau khi tạm xoá khối uploads; xong thì dán khối đó lại</code></pre>
<div class="out">…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy

Terraform will perform the following actions:

  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
  - resource "terraform_data" "uploads" {
      - id     = "ed4c58b4-2ea3-7968-7423-2d04515d61b8" -&gt; null
      - input  = "labflow-uploads" -&gt; null
      - output = "labflow-uploads" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Dòng trong ngoặc là lý do. Không ai gõ chữ "delete", chỉ là mã không còn nhắc tới nó. Đây là cách xoá hay lọt qua review nhất: diff trông như "dọn dẹp".</p>
<table>
<thead><tr><th>Bạn làm gì trong mã</th><th><code>action_reason</code></th></tr></thead>
<tbody>
<tr><td>Xoá (hoặc đổi tên) khối resource</td><td><code>delete_because_no_resource_config</code></td></tr>
<tr><td>Xoá cả lời gọi module</td><td><code>delete_because_no_module</code></td></tr>
<tr><td>Bỏ một khoá trong <code>for_each</code></td><td><code>delete_because_each_key</code></td></tr>
<tr><td>Giảm <code>count</code></td><td><code>delete_because_count_index</code></td></tr>
<tr><td>Đổi giữa <code>count</code>, <code>for_each</code> và không dùng cả hai</td><td><code>delete_because_wrong_repetition</code></td></tr>
</tbody>
</table>
<p>Chỉ muốn đổi tên trong mã thì dùng khối <code>moved</code> (đã thử ở bài 1.4, học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>).</p>

<h3>Plan lưu ra tệp: tờ dự toán đã niêm phong</h3>
<pre><code class="language-bash">terraform plan -var region=hkg -out=region.tfplan
unzip -Z1 region.tfplan     # chỉ liệt kê tên, không giải nén</code></pre>
<p>Màn hình của lệnh đầu giống plan <code>-/+</code> ở trên. Khác ở chỗ giờ có một tệp, và nó là một tệp zip:</p>
<div class="out">$ unzip -Z1 region.tfplan
tfplan
tfstate
tfstate-prev
tfconfig/m-/main.tf
tfconfig/modules.json
.terraform.lock.hcl</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">tfplan</span><span class="lz-v">Danh sách thay đổi và giá trị biến lúc lập plan.</span></div>
<div class="lz-layer"><span class="lz-k">tfstate, tfstate-prev</span><span class="lz-v">Bản chụp state: sau khi đọc lại, và trước đó.</span></div>
<div class="lz-layer"><span class="lz-k">tfconfig/</span><span class="lz-v">Bản chụp mã <code>.tf</code>.</span></div>
<div class="lz-layer"><span class="lz-k">.terraform.lock.hcl</span><span class="lz-v">Phiên bản provider đã chọn.</span></div>
</div>
<p>Tên các mục bên trong là chi tiết nội bộ của bản 1.5.7, đừng viết công cụ dựa vào chúng. Điều cần rút ra: tệp plan <strong>tự mang đủ mọi thứ</strong>. Vì vậy không đổi biến lúc apply được:</p>
<pre><code class="language-bash">terraform apply -var region=sin region.tfplan   # bị từ chối</code></pre>
<div class="out">$ terraform apply -var region=sin region.tfplan

Error: Can't set variables when applying a saved plan

The -var and -var-file options cannot be used when applying a saved plan
file, because a saved plan includes the variable values that were set when it
was created.
[exit 1]</div>
<pre><code class="language-bash">terraform apply region.tfplan    # KHÔNG hỏi yes
terraform apply region.tfplan    # chạy lại lần nữa</code></pre>
<div class="out">$ terraform apply region.tfplan
terraform_data.db_disk: Destroying... [id=b6920d5f-3d34-a770-8181-760a7a2f94b9]
terraform_data.db_disk: Destruction complete after 0s
terraform_data.server: Destroying... [id=73585bfe-e84f-a5ae-27b3-8dbeb91a842f]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=e0dfc9d6-85d6-d1c7-0331-e359db475903]
terraform_data.db_disk: Creating...
terraform_data.dns: Modifying... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.dns: Modifications complete after 0s [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Creation complete after 0s [id=067a6fb0-1db7-c8e8-8e71-bef000f11e0a]

Apply complete! Resources: 2 added, 1 changed, 2 destroyed.

Outputs:

server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903"</div>
<p>Đọc thứ tự: xoá <code>db_disk</code> trước <code>server</code> (con trước, cha sau), rồi tạo <code>server</code> trước <code>db_disk</code>. Giữa hai nhóm đó, cả máy lẫn ổ đĩa đều không tồn tại. Lần chạy thứ hai:</p>
<div class="out">$ terraform apply region.tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
[exit 1]</div>
<p>Tệp plan là vé dùng một lần: state đã đổi thì vé hết hạn.</p>
<div class="callout warn"><p><strong><code>Saved plan is stale</code> không canh hạ tầng thật.</strong> Nó chỉ phát hiện <em>state</em> đã đổi kể từ lúc lập plan. Ai đó sửa tay trên trang quản trị sau khi bạn plan thì state vẫn y nguyên, nên lỗi này không xuất hiện. Apply tệp plan cũng <em>không lập lại plan</em>: Terraform làm theo những gì đã tính từ trước. Hậu quả có thể là ghi đè chỗ sửa tay, hoặc hỏng giữa chừng.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9:00</span><span class="lz-t">Lập plan</span><span class="lz-d">Chụp lại thực tế lúc 9:00, lưu ra tệp.</span></div>
<div class="lz-step"><span class="lz-k">10:00</span><span class="lz-t">Ai đó sửa tay</span><span class="lz-d">Hạ tầng thật đổi. State không đổi.</span></div>
<div class="lz-step"><span class="lz-k">11:00</span><span class="lz-t">Apply tệp plan</span><span class="lz-d">Không báo stale vì lý do này, và không tính lại theo thực tế mới.</span></div>
</div>
<p>(Ví dụ giờ giấc là minh hoạ; lab <code>terraform_data</code> không có vật thật bên ngoài để sửa tay.) Vì vậy: apply sớm ngay sau khi duyệt. Plan để lâu, hoặc nghi có người vừa đụng vào hạ tầng, thì <strong>lập plan mới và duyệt lại</strong>.</p>
<p>Theo hướng dẫn tự động hoá của HashiCorp, còn phải apply trên <strong>cùng hệ điều hành và kiểu chip</strong> với lúc plan, và báo lỗi nếu Terraform hoặc provider được nâng ở giữa.</p>
<p><strong>Từ đây lab đang ở vùng <code>hkg</code></strong>: thêm <code>-var region=hkg</code> vào các lệnh sau, trừ khi bài nói khác.</p>

<h3>Góc kẻ xấu: nhặt được tệp plan là đọc được sổ</h3>
<p>Tệp plan chứa cả bản chụp state, kể cả khi plan <em>không đổi gì</em>. Thử với một mật khẩu giả, ở thư mục riêng, biến có <code>sensitive = true</code>:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
  default   = "fake-password-only-for-demo"
}

resource "terraform_data" "db_user" {
  input = var.db_password
}</code></pre>
<pre><code class="language-bash">mkdir -p ../secret &amp;&amp; cd ../secret     # lưu tệp trên thành main.tf
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -out=empty.tfplan
unzip -p empty.tfplan tfstate | jq -c '.resources[].instances[].attributes.input'
rm empty.tfplan; cd ../vongdoi</code></pre>
<div class="out">$ terraform plan -out=empty.tfplan
terraform_data.db_user: Refreshing state... [id=32158536-b3e7-e817-3365-4a22ccdfd1e4]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ unzip -p empty.tfplan tfstate | jq -c '.resources[].instances[].attributes.input'
{"value":"fake-password-only-for-demo","type":"string"}</div>
<p><code>No changes</code>, vậy mà mật khẩu nằm trong tệp, đọc bằng hai lệnh phổ thông. Tài liệu <code>terraform plan</code> cũng dặn coi tệp plan đã lưu là thứ có thể chứa dữ liệu nhạy cảm dạng chữ rõ. Cách phòng:</p>
<ul>
<li>Không commit <code>*.tfplan</code>. Đưa vào <code>.gitignore</code>.</li>
<li>Bản JSON cũng vậy: <code>terraform show -json</code> in cả giá trị <code>sensitive</code> dạng chữ rõ. Coi <code>plan.json</code> là bí mật y như tệp plan (mục kế tiếp).</li>
<li>Trong CI (hệ thống chạy tự động), nếu phải chuyển tệp plan từ bước plan sang bước apply thì giới hạn người tải được và xoá sớm.</li>
<li>Ai <em>sửa</em> được tệp plan trước khi apply là quyết định được việc sẽ làm. Bảo vệ cả quyền ghi, không chỉ quyền đọc.</li>
</ul>

<h3>Cho máy đọc plan: ai bị xoá, vì sao</h3>
<p><code>terraform show -json</code> đổi tệp plan thành JSON. Mỗi tài nguyên có <code>change.actions</code> (việc làm), <code>action_reason</code> (lý do, có khi vắng) và <code>change.replace_paths</code> (thuộc tính buộc thay). Bài 1.4 đã đếm số lượng; script này trả lời "<em>vì sao</em>" và "<em>có đụng dữ liệu không</em>". Lưu thành <code>plan-why.mjs</code>:</p>
<pre><code class="language-javascript">// Giải thích một plan đã lưu: mỗi tài nguyên bị làm gì, vì sao, dữ liệu có nguy cơ không.
// Cách dùng: terraform show -json x.tfplan &gt; plan.json &amp;&amp; node plan-why.mjs plan.json ĐỊA_CHỈ...
// ĐỊA_CHỈ... = tài nguyên đang giữ dữ liệu; máy không đoán được, con người phải liệt kê.
import fs from 'node:fs';

const [file, ...holdsData] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
let atRisk = 0;

for (const rc of plan.resource_changes ?? []) {
  const actions = rc.change.actions.join(',');
  if (actions === 'no-op' || actions === 'read') continue;
  const destroys = actions.includes('delete');
  const risk = destroys &amp;&amp; holdsData.includes(rc.address);
  if (risk) atRisk += 1;

  console.log(&#96;&#36;{rc.address}&#96;);
  console.log(&#96;  actions: &#36;{actions}&#96;);
  if (rc.action_reason) console.log(&#96;  reason:  &#36;{rc.action_reason}&#96;);
  for (const path of rc.change.replace_paths ?? []) console.log(&#96;  forced by: &#36;{path.join('.')}&#96;);
  if (risk) console.log('  &gt;&gt;&gt; DATA AT RISK: this resource holds data and will be destroyed');
}

console.log(atRisk ? &#96;BLOCK: &#36;{atRisk} data resource(s) would be destroyed&#96; : 'PASS: no listed data resource is destroyed');
process.exitCode = atRisk ? 2 : 0;</code></pre>
<p>Script cần chạy trên tệp plan <code>region.tfplan</code> <em>trước</em> khi bạn apply nó. Nếu đã apply, tệp cũ vẫn đọc được bằng <code>show</code>:</p>
<pre><code class="language-bash">terraform show -json region.tfplan &gt; plan.json
node plan-why.mjs plan.json terraform_data.db_disk terraform_data.uploads
echo $?
rm plan.json</code></pre>
<div class="callout danger"><p><strong><code>plan.json</code> là bí mật, như tệp plan.</strong> <code>terraform show -json</code> in cả giá trị <code>sensitive</code> dạng chữ rõ. Không commit nó (thêm <code>plan.json</code> vào <code>.gitignore</code>), không in nó ra log CI, không đính làm artifact (tệp kèm theo lượt chạy) công khai, và xoá ngay sau khi đọc. Trong script CI, nhớ rằng <code>plan-why.mjs</code> trả mã 2 khi chặn: bước xoá phải chạy cả khi bước trước lỗi.</p></div>
<div class="out">…
$ node plan-why.mjs plan.json terraform_data.db_disk terraform_data.uploads
terraform_data.db_disk
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
  &gt;&gt;&gt; DATA AT RISK: this resource holds data and will be destroyed
terraform_data.dns
  actions: update
terraform_data.server
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
BLOCK: 1 data resource(s) would be destroyed</div>
<p><code>server</code> cũng bị xoá nhưng không bị chặn, vì ta không khai nó giữ dữ liệu. Máy chỉ biết điều bạn nói cho nó. Nếu máy chủ thật có PostgreSQL ghi thẳng lên đĩa trong của nó, bạn phải thêm nó vào danh sách. Viết chính sách đầy đủ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy PASS là yên tâm.</strong> Script so địa chỉ bằng <em>chuỗi chính xác</em>. Gõ sai một ký tự, thiếu tiền tố <code>module.…</code>, hay thiếu chỉ số <code>[0]</code> / <code>["key"]</code> thì tài nguyên đó coi như không được khai, và script vẫn in <code>PASS</code>. Chép địa chỉ nguyên văn từ plan hoặc từ <code>terraform state list</code>; địa chỉ có ngoặc vuông thì bọc trong nháy đơn khi gõ vào shell. <code>PASS</code> chỉ nghĩa là "không địa chỉ nào <em>trong danh sách</em> bị xoá", <strong>không</strong> nghĩa là plan an toàn.</p></div>
<p>Xem tận mắt: cùng tệp plan vừa bị <code>BLOCK</code>, chỉ gõ thiếu dấu gạch dưới trong <code>db_disk</code>:</p>
<pre><code class="language-bash">terraform show -json region.tfplan &gt; plan.json
node plan-why.mjs plan.json terraform_data.dbdisk     # sai: đúng phải là db_disk
echo $?
rm plan.json</code></pre>
<div class="out">$ node plan-why.mjs plan.json terraform_data.dbdisk; echo "exit code: $?"
terraform_data.db_disk
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
terraform_data.dns
  actions: update
terraform_data.server
  actions: delete,create
  reason:  replace_because_cannot_update
  forced by: triggers_replace
PASS: no listed data resource is destroyed
exit code: 0</div>
<p><code>db_disk</code> vẫn ghi <code>delete,create</code>, nhưng dòng cuối là <code>PASS</code> và mã thoát là 0.</p>

<h3>Thay đổi nào làm mất dữ liệu</h3>
<p>Câu hỏi không phải "plan có đỏ không" mà là "vật nào biến mất có <strong>giữ thứ không tạo lại được</strong> không".</p>
<table>
<thead><tr><th>Loại</th><th>Ví dụ</th><th>Xoá rồi tạo lại thì</th></tr></thead>
<tbody>
<tr><td>Giữ dữ liệu</td><td>CSDL, ổ đĩa, bucket, máy có PostgreSQL cài trong</td><td>Vật mới <strong>rỗng</strong>. Mã không mang dữ liệu về.</td></tr>
<tr><td>Giữ danh tính</td><td>IP công khai, khoá sinh ra, token</td><td>Giá trị mới; nơi nào còn dùng giá trị cũ sẽ hỏng.</td></tr>
<tr><td>Chỉ là cấu hình</td><td>Bản ghi DNS, quy tắc tường lửa</td><td>Tạo lại được, nhưng có khoảng trống phục vụ.</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc dòng tổng</div><div class="lz-nsub">"to destroy" lớn hơn 0 thì không duyệt lướt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm destroyed và replaced</div><div class="lz-nsub">Ghi ra từng địa chỉ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi: nó giữ gì?</div><div class="lz-nsub">Dữ liệu, danh tính, hay chỉ cấu hình.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có dữ liệu: dừng</div><div class="lz-nsub">Sao lưu, <em>thử phục hồi</em>, chuyển dữ liệu, rồi mới xoá.</div></div></div>
</div>
<p>Vì sao nhấn "thử phục hồi"? Theo bản phân tích sau sự cố của GitLab.com, ngày 31/01/2017 dữ liệu trên máy CSDL chính bị xoá nhầm khi đang xử lý sự cố nhân bản. Nhiều cơ chế sao lưu không chạy được như tưởng; bản dùng được là một snapshot (bản chụp) kỹ sư tạo tay khoảng 6 giờ trước đó, và một phần thay đổi dữ liệu mất vĩnh viễn. Sự cố này không liên quan Terraform. Bài học áp thẳng vào đây: trước một plan có xoá kho dữ liệu, "chắc có backup" chưa đủ.</p>

<h3>prevent_destroy: chốt an toàn, và chỗ nó hở</h3>
<p>Thêm vào khối <code>db_disk</code> trong <code>main.tf</code>:</p>
<pre><code class="language-text">  lifecycle {
    prevent_destroy = true
  }</code></pre>
<p>Chạy <code>terraform plan</code> <em>không</em> kèm <code>-var</code>, tức đòi vùng quay về <code>sin</code>, buộc thay máy và ổ đĩa:</p>
<pre><code class="language-bash">terraform plan
terraform plan -destroy</code></pre>
<div class="out">…
Terraform planned the following actions, but then encountered a problem:
…
Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; (known after apply)

Error: Instance cannot be destroyed

  on main.tf line 21:
  21: resource "terraform_data" "db_disk" {

Resource terraform_data.db_disk has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Đừng đọc dòng tổng vội. Câu đầu tiên, <code>Terraform planned the following actions, but then encountered a problem</code>, nghĩa là "đã tính được ngần này việc thì gặp lỗi". Đây là <strong>plan dở dang</strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">1 to change</span><span class="v">Là <code>dns</code>.</span></div>
<div class="kv"><span class="k">1 to add, 1 to destroy</span><span class="v">Là <code>server</code> bị thay.</span></div>
<div class="kv"><span class="k">db_disk (vắng mặt)</span><span class="v">Không được liệt kê, cũng không được đếm, vì chính nó gây lỗi. Vắng mặt ở đây <em>không</em> có nghĩa là nó không bị ảnh hưởng.</span></div>
</div>
<p>Không dùng dòng tổng này để duyệt. Sửa cho hết lỗi, lập plan lại, rồi mới đọc.</p>
<p>Plan dừng với mã thoát 1, nên <code>apply</code> không đi tiếp được. <code>plan -destroy</code> cũng bị chặn:</p>
<div class="out">…

Error: Instance cannot be destroyed

  on main.tf line 21:
  21: resource "terraform_data" "db_disk" {

Resource terraform_data.db_disk has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Giờ thử "dọn dẹp": xoá <em>cả khối</em> <code>db_disk</code> (cùng dòng ghi chú) rồi <code>terraform plan -var region=hkg</code>:</p>
<div class="out">…
  # terraform_data.db_disk will be destroyed
  # (because terraform_data.db_disk is not in configuration)
  - resource "terraform_data" "db_disk" {
      - id               = "067a6fb0-1db7-c8e8-8e71-bef000f11e0a" -&gt; null
      - input            = {
          - size_gb = 20
        } -&gt; null
      - output           = {
          - size_gb = 20
        } -&gt; null
      - triggers_replace = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã có prevent_destroy thì không xoá được nữa".</strong> Chốt nằm <em>trong</em> khối resource. Xoá cả khối là xoá luôn chốt, và plan vui vẻ đề nghị xoá ổ đĩa. Tài liệu Terraform ghi rõ giới hạn này. Nó cũng không chặn ai bấm xoá trên trang quản trị. Cần thêm: người review để ý mọi khối bị gỡ, tính năng chống xoá của chính nền tảng nếu có, và bản sao lưu đã thử phục hồi.</p></div>
<p>Trả <code>main.tf</code> về nguyên bản (bỏ <code>lifecycle</code>, dán lại khối) trước khi đi tiếp. Thông báo lỗi có gợi ý <code>-target</code>; mục sau giải thích vì sao đừng vội nghe.</p>

<h3>-target: đèn pin chỉ soi một góc</h3>
<p><code>-target=ĐỊA_CHỈ</code> bảo Terraform chỉ tính cho tài nguyên đó (và những gì nó phụ thuộc):</p>
<pre><code class="language-bash">terraform plan -var region=sin -target=terraform_data.server</code></pre>
<div class="out">…

Plan: 1 to add, 0 to change, 1 to destroy.

Changes to Outputs:
  ~ server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; (known after apply)

Warning: Resource targeting is in effect

You are creating a plan with the -target option, which means that the result
of this plan may not represent all of the changes requested by the current
configuration.

The -target option is not for routine use, and is provided only for
exceptional situations such as recovering from errors or mistakes, or when
Terraform specifically suggests to use it as part of an error message.</div>
<p>Plan này báo chỉ 1 thứ bị thay. Còn <code>db_disk</code> và <code>dns</code> đứng <em>phía sau</em> server nên không có mặt, dù chúng sẽ bị ảnh hưởng. Chính Terraform in cảnh báo: cờ này dành cho tình huống ngoại lệ như cứu sau lỗi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — plan "đẹp" nhờ -target.</strong> Apply một phần làm state và mã lệch nhau; lần plan đầy đủ sau mới lộ phần còn lại. Dùng xong phải chạy một <code>plan</code> không có <code>-target</code> và đọc hết.</p></div>

<h3>Khi nào phải init lại</h3>
<p>Thêm một module cục bộ. Hai tệp mới, trong <code>vongdoi</code>:</p>
<pre><code class="language-bash">mkdir -p modules/backup</code></pre>
<p>Tệp <code>backup.tf</code>:</p>
<pre><code class="language-text">module "backup" {
  source = "./modules/backup"
}</code></pre>
<p>Tệp <code>modules/backup/main.tf</code>:</p>
<pre><code class="language-text">resource "terraform_data" "job" {
  input = "pg_dump every night"
}</code></pre>
<pre><code class="language-bash">terraform plan -var region=hkg    # lỗi
terraform init
terraform plan -var region=hkg
rm backup.tf                      # bỏ module thử nghiệm</code></pre>
<div class="out">$ terraform plan -var region=hkg

Error: Module not installed

  on backup.tf line 1:
   1: module "backup" {

This module is not yet installed. Run "terraform init" to install all modules
required by this configuration.
[exit 1]</div>
<div class="out">$ terraform init

Initializing the backend...
Initializing modules...
- backup in modules/backup

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
$ terraform plan -var region=hkg
terraform_data.server: Refreshing state... [id=e0dfc9d6-85d6-d1c7-0331-e359db475903]
terraform_data.uploads: Refreshing state... [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.dns: Refreshing state... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Refreshing state... [id=067a6fb0-1db7-c8e8-8e71-bef000f11e0a]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # module.backup.terraform_data.job will be created
  + resource "terraform_data" "job" {
      + id     = (known after apply)
      + input  = "pg_dump every night"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Quy tắc dễ nhớ: đổi <em>đồ nghề</em> thì init lại. Đồ nghề gồm provider và phiên bản (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>), module, và backend. Đổi giá trị biến hay thuộc tính tài nguyên thì không cần. Riêng đổi backend, <code>init</code> đòi bạn chọn <code>-migrate-state</code> (chép state sang chỗ mới) hoặc <code>-reconfigure</code> (bỏ qua chỗ cũ); đừng chọn bừa (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>).</p>
<div class="callout warn"><p><strong>Một ngoại lệ: đổi ràng buộc <code>version</code>.</strong> Nếu bản đã ghi trong <code>.terraform.lock.hcl</code> không còn thoả ràng buộc mới, <code>terraform init</code> thường báo lỗi chứ không tự chọn bản khác. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">Bài 2.3</a> đã chạy ra lỗi đó: <code>locked provider … does not match configured version constraint …; must use terraform init -upgrade</code>. Khi đó:</p>
<ol>
<li>Chạy <code>terraform init -upgrade</code>. Lưu ý: không kèm gì thêm, cờ này xét nâng <em>mọi</em> provider (và module) trong phạm vi ràng buộc, không chỉ cái bạn vừa sửa.</li>
<li>Xem diff của lock file (<code>git diff .terraform.lock.hcl</code>): provider nào đổi phiên bản, mã băm nào đổi.</li>
<li>Chạy <code>plan</code> và đọc hết trước khi commit. Việc khoá lại mã băm cho nhiều nền tảng xem ↪ bài 2.3.</li>
</ol></div>

<h3>destroy: tháo theo thứ tự ngược, và xem trước được</h3>
<p><code>terraform destroy</code> chỉ là cách viết gọn của <code>terraform apply -destroy</code>. Muốn xem trước mà không làm gì: <code>terraform plan -destroy</code>.</p>
<pre><code class="language-bash">terraform plan -destroy -var region=hkg     # chỉ xem
terraform destroy -var region=hkg           # đọc, rồi gõ yes
terraform state list
terraform plan -detailed-exitcode -var region=hkg; echo $?</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 4 to destroy.

Changes to Outputs:
  - server_id = "e0dfc9d6-85d6-d1c7-0331-e359db475903" -&gt; null
terraform_data.uploads: Destroying... [id=ed4c58b4-2ea3-7968-7423-2d04515d61b8]
terraform_data.uploads: Destruction complete after 0s
terraform_data.db_disk: Destroying... [id=067a6fb0-1db7-c8e8-8e71-bef000f11e0a]
terraform_data.dns: Destroying... [id=8985efa3-024b-22b2-4b75-d85ff123ecd8]
terraform_data.db_disk: Destruction complete after 0s
terraform_data.dns: Destruction complete after 0s
terraform_data.server: Destroying... [id=e0dfc9d6-85d6-d1c7-0331-e359db475903]
terraform_data.server: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.</div>
<p><code>dns</code> và <code>db_disk</code> đi trước <code>server</code>. Sau đó <code>state list</code> không in gì, và plan lại đề nghị tạo đủ bốn:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + server_id = (known after apply)
[exit 2]</div>
<p>Dựng lại được <em>hình dạng</em>: bốn tài nguyên, ID mới. Dữ liệu từng nằm trong ổ đĩa thật thì không quay về cùng. Trong lab đây là việc tốt, nhớ dọn để khỏi tốn tiền. Trên production, lệnh này gần như không bao giờ nên được phép.</p>
<p><code>destroy</code> chỉ xoá thứ <em>có trong state</em>. Thứ ai đó tạo tay không nằm trong sổ thì ở lại.</p>

<h3>Cùng ý đó với provider thật</h3>
<p>Đoạn dưới qua <code>terraform fmt -check</code>, chưa được kiểm với lược đồ provider:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~&gt; 1.71"
    }
  }
}

variable "account_id" {
  type = string
}

# Giữ tệp người dùng tải lên: từ chối mọi plan định xoá nó.
resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-lab-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

# Theo tài liệu provider, đổi ssh_keys là xoá máy rồi tạo lại.
resource "hcloud_server" "web" {
  name        = "labflow-lab-web"
  server_type = "cx23"
  image       = "ubuntu-24.04"
  location    = "nbg1"
  ssh_keys    = []
}</code></pre>
<pre><code class="language-bash">terraform init
terraform plan -var account_id="..." -out=cloud.tfplan
terraform show cloud.tfplan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider thật và không có tài khoản) — trên máy bạn, cần thấy:</strong> dùng tài khoản thử, token phạm vi hẹp đưa qua biến môi trường (<code>CLOUDFLARE_API_TOKEN</code>, <code>HCLOUD_TOKEN</code>, cách làm ở bài 2.3). Bài có hai mức; chỉ mức 1 là bắt buộc.</p></div>
<p><strong>Mức 1 — không apply, không tạo tài nguyên.</strong> Chạy ba lệnh trên. Chưa có gì trong state nên chưa có gì để sửa hay thay. <strong>Đạt khi:</strong> plan chỉ có <code>+</code>, và dòng tổng ghi <code>0 to change, 0 to destroy</code>.</p>
<p><strong>Mức 2 — tuỳ chọn, tốn tiền thật.</strong> Muốn thấy một lần thay máy thì máy phải tồn tại trước:</p>
<ol>
<li>Apply lần đầu (thuê máy thật, tạo bucket thật).</li>
<li>Tạo một khoá SSH <em>trong chính project Hetzner đó</em>: dán khoá <em>công khai</em> trên trang quản trị. <code>ssh_keys</code> chỉ nhận khoá đã có sẵn trong project.</li>
<li>Trong <code>main.tf</code>, đổi <code>ssh_keys = []</code> thành danh sách chứa tên hoặc ID của khoá đó.</li>
<li>Chỉ chạy <code>plan</code>, <strong>không</strong> apply. Plan phải ghi <code>hcloud_server.web</code> bị thay (<code>must be replaced</code>), và có thể đánh dấu <code># forces replacement</code> cạnh <code>ssh_keys</code>.</li>
<li>Dọn: trả <code>ssh_keys = []</code>, gỡ khối <code>lifecycle</code> của bucket một cách chủ ý, chạy <code>terraform destroy -var account_id="..."</code> và đọc kỹ trước khi gõ <code>yes</code>. Khoá SSH bạn tạo tay không nằm trong state nên phải xoá tay.</li>
</ol>
<pre><code class="language-bash">terraform apply cloud.tfplan                           # bước 1: mất tiền từ đây
# bước 2 và 3: tạo khoá SSH trong project, ghi tên hoặc ID vào ssh_keys
terraform plan -var account_id="..."                   # bước 4: chỉ xem, không apply
rm -f cloud.tfplan                                     # tệp plan là bí mật, xoá đi</code></pre>
<p><strong>Đạt khi (mức 2):</strong> bạn chỉ ra được <code>ssh_keys</code> là thứ khiến máy bị thay mà không apply thay đổi đó, và sau khi dọn thì <code>terraform state list</code> không in gì.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu apply đứt giữa chừng?</strong> Phần đã làm được ghi vào state, không tự quay lui. Đọc lỗi, chạy <code>plan</code> lại (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">bài 1.1</a>).</li>
<li><strong>Nếu plan sạch hôm qua, hôm nay có thay đổi dù mã không đổi?</strong> Có người sửa tay, hoặc provider đổi phiên bản. Đừng apply cho "hết đỏ" (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>).</li>
<li><strong>Nếu plan chậm vì refresh hàng nghìn tài nguyên?</strong> Có cờ <code>-refresh=false</code>, đổi lại bạn plan trên trí nhớ cũ. Cách bền là tách state nhỏ (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">bài 5.4</a>).</li>
<li><strong>Nếu script CI luôn dùng -auto-approve?</strong> Chấp nhận được khi nó apply <em>đúng tệp plan đã duyệt</em> (lúc đó không cần cờ này). Nguy hiểm khi nó plan mới rồi tự duyệt chính mình.</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào mới đáng</h3>
<p>cuongthai.com hiện deploy bằng script trên một VPS: ảnh Docker build ở máy nhà, VPS kéo về và tráo. Script nói <em>sẽ chạy bước nào</em>, không nói trước <em>cái gì sẽ biến mất</em>. Ngày 18/08/2026, ảnh backend dựng xanh, đẩy xanh, tráo xanh mà API vẫn trả 502 khoảng bảy phút. Sau sự cố đó, dự án đã thêm một chốt kiểm ảnh <em>trước</em> khi đẩy, bên cạnh smoke-test <em>sau</em> deploy (gọi thử các route cốt lõi). Cả hai đều không cho biết trước hạ tầng nào sẽ bị xoá hay thay như <code>plan</code>. Ngược lại, một plan sạch cũng không hứa dịch vụ chạy được, nên <code>plan</code> không thay hai chốt kia.</p>
<ul>
<li><strong>Chưa đáng</strong>: tráo container mỗi lần deploy. Đó là việc của Compose và script.</li>
<li><strong>Đáng</strong>: DNS, bucket R2, máy chủ — thứ ít đổi, đổi sai thì đau, và bạn muốn đọc trước hậu quả.</li>
<li><strong>Dù không dùng Terraform</strong>: PostgreSQL nằm trên chính VPS đó, nên mọi thao tác "dựng lại máy" phải bắt đầu bằng bản sao lưu đã thử phục hồi.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của intern</strong>: thường được chạy <code>init</code> và <code>plan</code> trên dev, không có quyền apply. Việc hay gặp: dán dòng tổng và danh sách tài nguyên bị xoá/thay vào PR, giải thích từng cái. Không giải thích được thì hỏi, đừng đoán.</li>
<li>Apply chạy từ CI, dùng đúng tệp plan đã duyệt, có người bấm đồng ý (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>).</li>
<li>Plan có <code>delete</code> trên loại tài nguyên giữ dữ liệu thì máy chặn, cần thêm một người duyệt.</li>
<li>Tài nguyên dữ liệu có <code>prevent_destroy</code>, và thường nằm ở state riêng với phần hay thay đổi.</li>
<li><code>-target</code>, <code>-replace</code>, <code>destroy</code> trên prod phải ghi vào phiếu việc: ai, vì sao, lúc nào.</li>
<li>Nhận lại repo của người khác: chạy <code>plan</code> trước khi sửa dòng nào. Plan không rỗng thì báo ngay, để sau này không ai nghĩ đó là lỗi của bạn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "plan và apply khác gì nhau?"</strong><br>Mẫu: "plan so mã với state và thực tế rồi in việc sẽ làm, không đổi gì. apply thực hiện và ghi state."<br>Hỏi tiếp: "Vì sao phải lưu plan ra tệp?" — để apply đúng thứ đã duyệt; apply trơn sẽ lập plan mới.<br>Lỗi hay gặp: nói plan "chỉ kiểm cú pháp". Kiểm cú pháp là <code>validate</code>.</p>
<p><strong>2 (intern/fresher). "~ và -/+ khác nhau thế nào? Cái nào đáng lo?"</strong><br>Mẫu: "~ sửa tại chỗ, giữ vật cũ. -/+ xoá rồi tạo lại, ID mới, dữ liệu trên vật cũ mất. -/+ đáng lo hơn, nhưng ~ cũng có thể gây khởi động lại."<br>Hỏi tiếp: "Vì sao có thuộc tính không sửa tại chỗ được?" — API của nền tảng không hỗ trợ; provider đánh dấu trường đó là phải thay.<br>Lỗi hay gặp: tưởng <code>+/-</code> thì giữ được dữ liệu.</p>
<p><strong>3 (1–2 năm). "PR đổi một dòng mà plan đòi thay CSDL. Bạn làm gì?"</strong><br>Mẫu: "Không apply. Tìm thuộc tính buộc thay, kể cả do dây chuyền từ tài nguyên khác. Xem có cách đạt mục tiêu mà không thay. Nếu bắt buộc: sao lưu, thử phục hồi, lên kế hoạch chuyển dữ liệu và thời gian dừng."<br>Hỏi tiếp: "prevent_destroy đủ chưa?" — chưa, gỡ khối là mất chốt, và không chặn thao tác ngoài Terraform.<br>Lỗi hay gặp: đề xuất <code>-target</code> để né dòng đỏ.</p>
<p><strong>4 (3+ năm). "Thiết kế luồng apply cho đội 10 người thế nào?"</strong><br>Mẫu: "State từ xa có khoá. PR sinh plan; merge xong CI apply đúng tệp plan, có duyệt. Luật máy chặn xoá tài nguyên dữ liệu. Tách state theo tầng để mỗi plan nhỏ. Tệp plan coi là bí mật."<br>Hỏi tiếp: "Tệp plan cũ thì sao?" — Terraform từ chối khi state đã đổi; khi đó lập plan mới và duyệt lại, không lách.<br>Lỗi hay gặp: chỉ kể công cụ, không nói ai được duyệt và hỏng thì làm gì.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>vongdoi</code>, với <code>main.tf</code> nguyên bản và đã <code>destroy</code>: chạy <code>terraform apply -var region=sin</code>.</li>
<li>Trước khi chạy, viết ra giấy dự đoán cho <code>terraform plan -var image=labflow-api:2.0 -var region=hkg</code>: dấu của từng tài nguyên trong bốn cái, và dòng tổng. Rồi chạy.</li>
<li>Sửa <code>main.tf</code>: đổi <code>triggers_replace</code> của <code>db_disk</code> thành <code>"keep"</code>, apply với <code>region=sin</code> (đọc kỹ: chính lần này <code>db_disk</code> bị thay một lần, vì giá trị buộc thay vừa đổi). Sau đó plan lại với <code>region=hkg</code>. <code>db_disk</code> còn bị thay không?</li>
<li>Lưu plan ở bước 3 ra <code>x.tfplan</code>, chạy <code>plan-why.mjs</code> với địa chỉ <code>db_disk</code>.</li>
<li>Dọn: <code>terraform destroy</code>, <code>rm -f x.tfplan plan.json</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2: <code>server</code> và <code>db_disk</code> mang <code>-/+</code>, <code>dns</code> mang <code>~</code>, <code>uploads</code> không xuất hiện, dòng tổng <code>2 to add, 1 to change, 2 to destroy</code>. Bước 3: <code>db_disk</code> không còn trong plan region (dây chuyền đã cắt). Bước 4: dòng cuối là <code>PASS: no listed data resource is destroyed</code>. Giải thích được: cắt dây chuyền trong mã chỉ an toàn khi vật thật cũng sống được độc lập với máy.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Update in-place (sửa tại chỗ)</span><span class="v">Đổi thuộc tính, giữ nguyên vật và ID.</span></div>
<div class="kv"><span class="k">Replacement (thay mới)</span><span class="v">Xoá vật cũ và tạo vật mới; <code>-/+</code> hoặc <code>+/-</code>.</span></div>
<div class="kv"><span class="k">ForceNew (cờ buộc tạo mới)</span><span class="v">Provider khai trường mà đổi nó thì phải thay.</span></div>
<div class="kv"><span class="k">Tainted (bị nghi hỏng)</span><span class="v">Vật tạo dở, sẽ bị thay ở lần apply sau.</span></div>
<div class="kv"><span class="k">Saved plan (plan đã lưu)</span><span class="v">Tệp từ <code>-out</code>; apply đúng nó, không hỏi lại.</span></div>
<div class="kv"><span class="k">Refresh (đọc lại thực tế)</span><span class="v">Hỏi vật thật trong state trước khi so với mã.</span></div>
<div class="kv"><span class="k">prevent_destroy (chống xoá)</span><span class="v">Làm plan báo lỗi nếu định xoá, chừng nào khối còn trong mã.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>init</code> chuẩn bị đồ nghề, <code>plan</code> chỉ nhìn, <code>apply</code> mới đổi thật và ghi state, <code>destroy</code> là apply ở chế độ xoá.</li>
<li><code>~</code> giữ vật cũ; <code>-/+</code> và <code>+/-</code> đều xoá vật cũ, chỉ khác thứ tự.</li>
<li>Thay mới đến từ thuộc tính buộc thay, <code>-replace</code>, tainted, <code>replace_triggered_by</code>, và dây chuyền ID.</li>
<li>Tệp plan là vé dùng một lần, chứa cả state: apply đúng nó và giữ nó như bí mật.</li>
<li>Trước mọi dòng xoá, hỏi vật đó giữ gì; có dữ liệu thì dừng tới khi đã thử phục hồi.</li>
<li><code>prevent_destroy</code> hữu ích nhưng mất theo khối; <code>-target</code> chỉ dành cho ngoại lệ.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh plan</span><span class="lc-sub">Các chế độ plan, -out, -replace, -target và cảnh báo về tệp plan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/apply" target="_blank" rel="noopener">
  <span class="lc-ico">▶️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh apply</span><span class="lc-sub">Apply tự lập plan và apply từ tệp đã lưu khác nhau ra sao.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle</span><span class="lc-sub">prevent_destroy (và giới hạn của nó), create_before_destroy, replace_triggered_by.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — định dạng JSON của plan</span><span class="lc-sub">actions, action_reason, replace_paths.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">GitLab — phân tích sau sự cố 31/01/2017</span><span class="lc-sub">Xoá nhầm dữ liệu và những bản sao lưu không như tưởng.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — First real resources: Cloudflare DNS records and an R2 bucket|||2.5 — Tài nguyên thật đầu tiên: bản ghi DNS Cloudflare và một bucket R2",
      slug: "iac-2-5-cloudflare",
      type: "LESSON",
      isFreePreview: true,
      description: "Tra zone có sẵn bằng data source, viết bản ghi A/CNAME/MX/TXT, chọn proxied hay DNS only, tạo bucket R2 kèm luật CORS, và đọc plan trước khi đụng tên miền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Cloudflare DNS and R2</span>
<h2>Your first real resources are not hard because of syntax: they are hard because you must know what is only read, what is managed, and who is hurt by one wrong record</h2>
<p class="lead">This lesson puts four kinds of DNS record (A, CNAME, MX, TXT), an R2 bucket (Cloudflare's file store) and its CORS rules into code. You will look up an existing zone with a data source, decide which records to proxy, and read the plan before touching a domain.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or later, Node 22+, bash/zsh (Windows: WSL). The hands-on part needs <strong>no network and no account</strong>. The real Cloudflare part near the end needs a test zone. Providers and tokens were taught in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>; plan symbols in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">lesson 2.4</a>. Outputs come from Terraform <strong>1.5.7</strong> on macOS arm64; newer releases may print a few lines differently.</p>

<h3>A directory, a front desk and a warehouse: the three things we will manage</h3>
<p>Picture an office building:</p>
<ul>
<li>A <strong>zone</strong> (all the records of one domain) is the building directory. It already exists.</li>
<li>A <strong>DNS record</strong> is one line in it: "this name is in that room".</li>
<li>A <strong>proxy</strong> (a machine in the middle that receives and forwards) is the front desk: visitors see the desk, not the real room number.</li>
<li>An <strong>R2 bucket</strong> (a container of objects, meaning files plus metadata) is a warehouse, locked by default.</li>
<li><strong>CORS</strong> (Cross-Origin Resource Sharing) is the note on the warehouse door: which web pages may ask a browser to fetch goods.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Existing zone — READ only</div><div class="lz-nsub">data "cloudflare_zone": get the zone ID and account ID.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Six records — MANAGED</div><div class="lz-nsub">cloudflare_dns_record with for_each: web, www, ssh, mail, MX, SPF.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bucket — MANAGED, with a safety catch</div><div class="lz-nsub">cloudflare_r2_bucket with prevent_destroy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CORS rules — MANAGED</div><div class="lz-nsub">cloudflare_r2_bucket_cors pointing at the bucket name from item 3.</div></div></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-2-ban-ghi">Networking 3.2 — record types</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">3.3 — TTL and caching</a>: A maps a name to an IPv4 address, CNAME maps a name to another name, MX names the mail receiver, TXT holds text; TTL is how many seconds an answer may be cached. This lesson does not re-teach DNS, only how to <em>write it as code</em> on Cloudflare.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4 — CORS, CSRF and the browser</a>: CORS is enforced by the <em>browser</em>, based on headers the server returns. Here the "server" is an R2 bucket and the rule is a Terraform resource.</p></div>

<h3>The key first, the code second</h3>
<p>The token goes in the <code>CLOUDFLARE_API_TOKEN</code> environment variable, never in a <code>.tf</code> file (lesson 2.3). The DNS token from lesson 0.1 is not enough for R2. Create <strong>a new token for this lesson</strong> with a short expiry:</p>
<table>
<thead><tr><th>Permission</th><th>Scope</th><th>Used for</th></tr></thead>
<tbody>
<tr><td>Zone Read</td><td>Test zone only</td><td>The data source looking the zone up by name</td></tr>
<tr><td>DNS Write</td><td>Test zone only</td><td>Create, change, delete records</td></tr>
<tr><td>Workers R2 Storage Write (the dashboard says "Edit")</td><td><strong>Whole account</strong></td><td>Create buckets, set CORS, attach a domain</td></tr>
</tbody>
</table>
<div class="callout danger"><p><strong>The third row is more dangerous than it looks.</strong> An account-level R2 permission does not stop at the lab bucket: it reaches <em>every</em> bucket in that account, including one holding real images. Cloudflare has bucket-scoped tokens ("Object Read &amp; Write"), but the R2 docs say those work only with the S3-compatible API, not the REST API that bucket management needs. The safest route: run the lab in a <strong>Cloudflare account that holds nothing important</strong>.</p></div>
<p>A real story from cuongthai.com, 10 October 2026: tests and development ran on a personal machine with the real R2 key, test junk landed in the production bucket, and 98 files had to be cleaned by hand. That was the application's key, not Terraform. The lesson carries over: <strong>a test environment needs its own store and its own key</strong>.</p>

<h3>The zone already exists: a data source reads without owning</h3>
<p>Your domain was on Cloudflare before you wrote any code. We do not want Terraform to create it, and certainly not <code>destroy</code> to delete it. Terraform has two kinds of block:</p>
<table>
<thead><tr><th></th><th><code>resource</code> (managed)</th><th><code>data</code> (data source, read only)</th></tr></thead>
<tbody>
<tr><td>Analogy</td><td>An office you rent and refit</td><td>The sign in the lobby you only read</td></tr>
<tr><td>apply</td><td>Creates, changes, replaces</td><td>Changes nothing outside</td></tr>
<tr><td>destroy</td><td>Deletes the real object</td><td>The real object stays</td></tr>
<tr><td>Address</td><td><code>cloudflare_dns_record.site</code></td><td><code>data.cloudflare_zone.lab</code></td></tr>
</tbody>
</table>
<p><code>zone.tf</code> for real Cloudflare (provider 5.30.0):</p>
<pre><code class="language-text"># The zone already exists: look it up, do not manage it.
data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }

  lifecycle {
    postcondition {
      condition     = self.status == "active"
      error_message = "The zone is not active yet: check the name servers."
    }
  }
}</code></pre>
<p>Piece by piece. <code>filter</code> is the search condition: here, by domain name. <code>data.cloudflare_zone.lab.id</code> is the zone ID and <code>...lab.account.id</code> the ID of the owning account, so you never copy two long strings by hand. The <code>postcondition</code> (a check after reading) stops you when the zone is not active, for example because you have not changed name servers at your registrar.</p>
<p>(This snippet is not run in the lesson — it needs a Cloudflare account; the file passes <code>terraform fmt -check</code>. Equivalent behaviour is run in the demo below.)</p>

<h3>Step by step: a "zone" and a "site" with no account</h3>
<p>We build two folders. <code>zone/</code> plays <em>someone else</em> who created the zone. <code>site/</code> is your code, reading that zone through the built-in <code>terraform_remote_state</code> data source (reads outputs from another configuration's state). Records and bucket are replaced by <code>terraform_data</code>, a resource that keeps values in state without calling anything.</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p cf25/zone cf25/site &amp;&amp; cd cf25</code></pre>
<p><code>zone/main.tf</code>:</p>
<pre><code class="language-text"># This folder plays the part of "someone else": the zone existed before our code.
resource "terraform_data" "zone" {
  input = {
    name   = "lab.example"
    status = "active"
  }
}

output "name" {
  value = terraform_data.zone.output.name
}

output "status" {
  value = terraform_data.zone.output.status
}</code></pre>
<p><code>site/main.tf</code> — skim it once, the parts are explained as we go:</p>
<pre><code class="language-text"># Read the zone. A data source never creates, changes or deletes it.
data "terraform_remote_state" "zone" {
  backend = "local"
  config = {
    path = "&#36;{path.module}/../zone/terraform.tfstate"
  }

  lifecycle {
    postcondition {
      condition     = self.outputs.status == "active"
      error_message = "The zone is not active yet."
    }
  }
}

locals {
  zone = data.terraform_remote_state.zone.outputs.name

  fqdn = {
    for k, r in var.records :
    k =&gt; r.name == "@" ? local.zone : "&#36;{r.name}.&#36;{local.zone}"
  }
}

# Stand-in for cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each = var.records

  input = {
    name     = local.fqdn[each.key]
    type     = each.value.type
    content  = each.value.content
    ttl      = each.value.ttl
    proxied  = each.value.proxied
    priority = each.value.priority
  }

  lifecycle {
    precondition {
      condition     = !each.value.proxied || contains(["A", "AAAA", "CNAME"], each.value.type)
      error_message = "&#36;{each.key}: only A, AAAA and CNAME records can be proxied."
    }
    precondition {
      condition     = !each.value.proxied || each.value.ttl == 1
      error_message = "&#36;{each.key}: a proxied record has TTL Auto, write ttl = 1."
    }
    precondition {
      condition     = each.value.type != "MX" || each.value.priority != null
      error_message = "&#36;{each.key}: an MX record needs a priority."
    }
    precondition {
      condition     = each.value.type != "TXT" || startswith(each.value.content, "&#92;"")
      error_message = "&#36;{each.key}: wrap TXT content in double quotes."
    }
  }
}

# A warning, not a stop: mail cannot pass through the HTTP proxy.
check "mx_target_is_dns_only" {
  assert {
    condition = alltrue([
      for mx in var.records : alltrue([
        for k, r in var.records : !(local.fqdn[k] == mx.content &amp;&amp; r.proxied)
      ]) if mx.type == "MX"
    ])
    error_message = "An MX record points at a proxied name."
  }
}

# Stand-ins for cloudflare_r2_bucket and cloudflare_r2_bucket_cors.
resource "terraform_data" "bucket" {
  input = var.bucket_name
}

resource "terraform_data" "cors" {
  input = {
    bucket = terraform_data.bucket.output
    rules  = var.cors_rules
  }
}

output "records" {
  value = { for k, r in terraform_data.record : k =&gt; r.output }
}

output "cors_rules" {
  value = terraform_data.cors.output.rules
}</code></pre>
<p><code>site/variables.tf</code>:</p>
<pre><code class="language-text">variable "records" {
  type = map(object({
    name     = string
    type     = string
    content  = string
    ttl      = optional(number, 1)
    proxied  = optional(bool, false)
    priority = optional(number)
  }))

  validation {
    condition = alltrue([
      for r in var.records : r.type != "CNAME" || length([
        for o in var.records : o
        if o.name == r.name &amp;&amp; contains(["A", "AAAA", "CNAME"], o.type)
      ]) == 1
    ])
    error_message = "A CNAME cannot share its name with an A, AAAA or another CNAME."
  }
}

variable "bucket_name" {
  type    = string
  default = "labflow-lab-uploads"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$", var.bucket_name))
    error_message = "R2 bucket names: 3-63 characters, a-z, 0-9, hyphen, no hyphen at either end."
  }
}

variable "cors_rules" {
  type = list(object({
    origins = list(string)
    methods = list(string)
    headers = optional(list(string), [])
    expose  = optional(list(string), [])
    max_age = optional(number, 0)
  }))

  validation {
    condition = alltrue(flatten([
      for rule in var.cors_rules : [
        for o in rule.origins : can(regex("^https?://[^/]+$", o))
      ]
    ]))
    error_message = "An origin is scheme://host[:port], with no path and no trailing slash."
  }
}</code></pre>
<p><code>site/records.auto.tfvars</code> (Terraform loads every <code>*.auto.tfvars</code> file by itself). You will edit this file several times:</p>
<pre><code class="language-text">records = {
  web_a     = { name = "web", type = "A", content = "203.0.113.10", proxied = true }
  www_cname = { name = "www", type = "CNAME", content = "web.lab.example", proxied = true }
  ssh_a     = { name = "ssh", type = "A", content = "203.0.113.10" }
  mail_a    = { name = "mail", type = "A", content = "203.0.113.25" }
  apex_mx   = { name = "@", type = "MX", content = "mail.lab.example", priority = 10 }
  apex_spf  = { name = "@", type = "TXT", content = "&#92;"v=spf1 mx -all&#92;"", ttl = 3600 }
}

cors_rules = [
  {
    origins = ["https://web.lab.example", "http://localhost:3000"]
    methods = ["GET", "PUT"]
    headers = ["content-type"]
    expose  = ["ETag"]
    max_age = 3600
  }
]</code></pre>
<pre><code class="language-bash">(cd zone &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve)
cd site
terraform init
terraform apply          # read the plan, then type yes
terraform state list</code></pre>
<p><code>zone</code> creates one object, <code>site</code> eight. The state of <code>site</code>:</p>
<div class="out">$ terraform state list
data.terraform_remote_state.zone
terraform_data.bucket
terraform_data.cors
terraform_data.record["apex_mx"]
terraform_data.record["apex_spf"]
terraform_data.record["mail_a"]
terraform_data.record["ssh_a"]
terraform_data.record["web_a"]
terraform_data.record["www_cname"]</div>
<p>The first line starts with <code>data.</code>: Terraform records what it read, but does not manage it. The other eight are six records, one bucket and one CORS set.</p>

<h3>Four record types: A, CNAME, MX, TXT</h3>
<table>
<thead><tr><th>Type</th><th>What <code>content</code> holds</th><th>Common mistake in code</th></tr></thead>
<tbody>
<tr><td>A</td><td>An IPv4 address</td><td>One name may have <em>several</em> A records; adding one does not replace the old one</td></tr>
<tr><td>CNAME</td><td>Another host name (no <code>https://</code>)</td><td>Cannot share its name with any other record, MX and TXT included (exception at the domain root, see below the table)</td></tr>
<tr><td>MX</td><td>The mail server's name</td><td>Needs <code>priority</code> (lower is tried first)</td></tr>
<tr><td>TXT</td><td>A string in double quotes</td><td>In HCL you write <code>"&#92;"...&#92;""</code></td></tr>
</tbody>
</table>
<p><strong>A CNAME stands alone:</strong> the DNS standard (RFC 1034) does not let a CNAME sit beside other data on the same name, and that is not limited to A or AAAA. For example, once <code>www</code> is a CNAME you do not also give <code>www</code> an MX or a TXT. At the domain root, Cloudflare uses <strong>CNAME flattening</strong> (it follows the CNAME itself and answers with the IP addresses), which is why a CNAME there can coexist with MX and TXT. The lab's <code>validation</code> rule only catches a CNAME sharing its name with an A, AAAA or another CNAME; a CNAME sharing a name with an MX or TXT gets past it.</p>
<p>In the plan, the two records at the domain root (<code>@</code>, called the apex) look like this. Note that <code>name</code> has become the full name:</p>
<div class="out">…
  # terraform_data.record["apex_mx"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content  = "mail.lab.example"
          + name     = "lab.example"
          + priority = 10
          + proxied  = false
          + ttl      = 1
          + type     = "MX"
        }
      + output = (known after apply)
    }

  # terraform_data.record["apex_spf"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content  = "&#92;"v=spf1 mx -all&#92;""
          + name     = "lab.example"
          + priority = null
          + proxied  = false
          + ttl      = 3600
          + type     = "TXT"
        }
      + output = (known after apply)
    }</div>
<p>This TXT record is <strong>SPF</strong> (declares which machines may send mail for the domain): <code>v=spf1 mx -all</code> means "only the MX hosts may send, reject the rest". Per RFC 7208, one name must not have several SPF records. So when you add a mail service you <em>edit</em> the existing string instead of adding a second SPF record.</p>
<p>The quotes are not decoration. Cloudflare's docs say TXT content is one or more strings delimited by double quotes, and if you save a new record without them Cloudflare adds them. Writing them yourself keeps what you declare equal to what is stored.</p>
<p>The real Cloudflare version, <code>dns.tf</code>. One <code>resource</code> block plus <code>for_each</code> (one instance per map element; studied in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a>) produces all six records:</p>
<pre><code class="language-text">locals {
  records = {
    web_a     = { name = "web", type = "A", content = var.server_ipv4, ttl = 1, proxied = true, priority = null }
    www_cname = { name = "www", type = "CNAME", content = "web.&#36;{var.zone_name}", ttl = 1, proxied = true, priority = null }
    ssh_a     = { name = "ssh", type = "A", content = var.server_ipv4, ttl = 1, proxied = false, priority = null }
    mail_a    = { name = "mail", type = "A", content = "203.0.113.25", ttl = 1, proxied = false, priority = null }
    apex_mx   = { name = "@", type = "MX", content = "mail.&#36;{var.zone_name}", ttl = 3600, proxied = false, priority = 10 }
    apex_spf  = { name = "@", type = "TXT", content = "&#92;"v=spf1 mx -all&#92;"", ttl = 3600, proxied = false, priority = null }
  }
}

resource "cloudflare_dns_record" "site" {
  for_each = local.records

  zone_id  = data.cloudflare_zone.lab.id
  name     = each.value.name == "@" ? var.zone_name : "&#36;{each.value.name}.&#36;{var.zone_name}"
  type     = each.value.type
  content  = each.value.content
  ttl      = each.value.ttl
  proxied  = each.value.proxied
  priority = each.value.priority
  comment  = "managed by terraform (iac lab)"
}</code></pre>
<ul>
<li><code>name</code>: this lesson always writes the full name (<code>web.your-domain</code>). For the root, use the domain itself.</li>
<li><code>ttl = 1</code>: per the provider docs it means "Auto". Other values must be 60–86400 (Enterprise zones may go down to 30).</li>
<li><code>priority</code>: required for MX; other types use <code>null</code> (same as not writing it).</li>
<li><code>comment</code>: an internal note with no effect on DNS answers. Worth having: someone on the dashboard learns not to edit by hand.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "this name already has a hand-made record, apply will surely overwrite it".</strong> It will not. Terraform only knows what is in state. If <code>web</code> already has a hand-made A record pointing at the old server, creating another A record for the new one can leave you with <em>two</em> A records on the same name (Cloudflare allows it), and visitors reach one server or the other. Before the first apply, open the zone's record list and compare. A record you want to keep must be <strong>imported</strong> (an existing object brought into state) — see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>.</p></div>

<h3>Proxied or not: the orange cloud and the grey cloud</h3>
<p>On the dashboard a <strong>proxied</strong> record has an orange cloud; a <strong>DNS only</strong> record (resolution only) has a grey one. In code that is <code>proxied = true</code> or <code>false</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Proxied · 1</span><span class="lz-t">Client asks DNS</span><span class="lz-d">Gets a Cloudflare anycast address (one address served from many places), not your server's IP.</span></div>
<div class="lz-step"><span class="lz-k">Proxied · 2</span><span class="lz-t">Cloudflare receives HTTP/HTTPS</span><span class="lz-d">Caching, filtering and protection apply here, then it forwards to your server.</span></div>
<div class="lz-step"><span class="lz-k">DNS only · 1</span><span class="lz-t">Client asks DNS</span><span class="lz-d">Gets your server's real IP.</span></div>
<div class="lz-step"><span class="lz-k">DNS only · 2</span><span class="lz-t">Client connects directly</span><span class="lz-d">Any protocol works, but Cloudflare neither caches nor shields.</span></div>
</div>
<table>
<thead><tr><th>Question</th><th>Proxied</th><th>DNS only</th></tr></thead>
<tbody>
<tr><td>Allowed record types</td><td>A, AAAA, CNAME</td><td>All (MX and TXT are always here)</td></tr>
<tr><td>TTL</td><td>Auto (300 seconds), not editable</td><td>Your choice</td></tr>
<tr><td>Ports that get through</td><td>HTTP: 80, 8080, 8880, 2052, 2082, 2086, 2095 · HTTPS: 443, 2053, 2083, 2087, 2096, 8443</td><td>Any port your server opens</td></tr>
<tr><td>Suits</td><td>Web, APIs</td><td>SSH, mail, verification records</td></tr>
</tbody>
</table>
<p>This small simulation reads the <em>actual output</em> of the configuration you applied and applies the two rules above. It ignores DNS caching, IPv6, Spectrum (Cloudflare's service for proxying other ports) and everything on the server. Create <code>site/dns.mjs</code>:</p>
<pre><code class="language-javascript">// What a client gets for each A/CNAME name, and which TCP port gets through.
// Usage: terraform output -json records &gt; records.json &amp;&amp; node dns.mjs records.json
import fs from 'node:fs';

const records = Object.values(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
const HTTP_PORTS = [80, 8080, 8880, 2052, 2082, 2086, 2095];
const HTTPS_PORTS = [443, 2053, 2083, 2087, 2096, 8443];
const address = (name) =&gt; records.find((r) =&gt; r.name === name &amp;&amp; (r.type === 'A' || r.type === 'CNAME'));

function resolve(name) {
  const record = address(name);
  if (record.proxied) return { answer: 'Cloudflare anycast IP', proxied: true };
  if (record.type === 'CNAME') return resolve(record.content);
  return { answer: record.content, proxied: false };
}

console.log('MÔ PHỎNG (không phải Cloudflare thật / not real Cloudflare)');
console.log('quy tắc theo developers.cloudflare.com: proxy-status, network-ports');
console.log('name              port   DNS answer              result');
for (const [name, port] of [
  ['web.lab.example', 443], ['web.lab.example', 22], ['www.lab.example', 443],
  ['ssh.lab.example', 22], ['mail.lab.example', 25],
]) {
  const { answer, proxied } = resolve(name);
  const passes = !proxied || HTTP_PORTS.includes(port) || HTTPS_PORTS.includes(port);
  const result = !proxied ? 'straight to your server' : passes ? 'through the proxy' : 'port not proxied: fails';
  console.log(name.padEnd(18) + String(port).padEnd(7) + answer.padEnd(24) + result);
}</code></pre>
<pre><code class="language-bash">terraform output -json records &gt; records.json
node dns.mjs records.json</code></pre>
<div class="out">$ node dns.mjs records.json
MÔ PHỎNG (không phải Cloudflare thật / not real Cloudflare)
quy tắc theo developers.cloudflare.com: proxy-status, network-ports
name              port   DNS answer              result
web.lab.example   443    Cloudflare anycast IP   through the proxy
web.lab.example   22     Cloudflare anycast IP   port not proxied: fails
www.lab.example   443    Cloudflare anycast IP   through the proxy
ssh.lab.example   22     203.0.113.10            straight to your server
mail.lab.example  25     203.0.113.25            straight to your server</div>
<p>The second row is what beginners hit: <code>ssh ubuntu@web.your-domain</code> hangs, because port 22 does not pass the HTTP proxy. That is why there is a separate DNS only name, <code>ssh</code>.</p>
<div class="callout warn"><p><strong>The price of DNS only:</strong> <code>ssh</code> points at the same IP as <code>web</code>, so anyone resolving <code>ssh.your-domain</code> learns the web server's IP and can call it directly, bypassing Cloudflare. On a real server, consider giving SSH no public name, and let the firewall accept 80/443 only from Cloudflare's IP ranges (the <a href="/courses/ddos-protection">DDoS protection</a> course, still being written, will cover this).</p></div>
<p>The proxy also affects the application twice. First, your server receives connections from Cloudflare; the visitor's address is in the <code>CF-Connecting-IP</code> header. Second, long waits are cut. cuongthai.com has hit error 524 on requests past roughly 100–125 seconds, so long AI work must stream (send gradually) or run in the background.</p>

<h3>Read the plan before touching DNS: changing a value is not renaming a key</h3>
<p>In <code>records.auto.tfvars</code>, change the IP on the <code>web_a</code> line to <code>203.0.113.99</code> and run <code>terraform plan</code>:</p>
<div class="out">…
  # terraform_data.record["web_a"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "a3667524-def7-9303-dae8-6820869032fa"
      ~ input  = {
          ~ content  = "203.0.113.10" -&gt; "203.0.113.99"
            name     = "web.lab.example"
            # (4 unchanged attributes hidden)
        }
      ~ output = {
          - content  = "203.0.113.10"
          - name     = "web.lab.example"
          - priority = null
          - proxied  = true
          - ttl      = 1
          - type     = "A"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>The <code>~</code> mark: updated in place, one attribute changes. Put the IP back. Now rename the <em>key</em> <code>web_a</code> to <code>web_ipv4</code> — you only wanted a nicer name:</p>
<div class="out">…
  # terraform_data.record["web_a"] will be destroyed
  # (because key ["web_a"] is not in for_each map)
  - resource "terraform_data" "record" {
      - id     = "a3667524-def7-9303-dae8-6820869032fa" -&gt; null
      - input  = {
          - content  = "203.0.113.10"
          - name     = "web.lab.example"
          - priority = null
          - proxied  = true
          - ttl      = 1
          - type     = "A"
        } -&gt; null
…
  # terraform_data.record["web_ipv4"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content  = "203.0.113.10"
          + name     = "web.lab.example"
          + priority = null
          + proxied  = true
          + ttl      = 1
          + type     = "A"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>One destroyed, one created, although every value is identical. The state address is <code>terraform_data.record["web_a"]</code>; a new key is a new address. With real DNS, between deletion and creation the name <code>web</code> may not answer, and resolvers may cache that "not found". To rename without deleting, declare a <code>moved</code> block (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>). Restore the key <code>web_a</code>.</p>

<h3>Let the machine stop a bad configuration before it calls the API</h3>
<p>The provider and API reject some mistakes, but often during apply, after other resources already exist. Our own rules surface the error at plan time. The lab code uses three tools:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">validation (inside variable)</span><span class="lz-v">Checks input data: CNAME sharing a name with A, AAAA or CNAME; bucket name, origin format. Failure stops.</span></div>
<div class="lz-layer"><span class="lz-k">precondition / postcondition (inside lifecycle)</span><span class="lz-v">Checks each resource before acting, or a data source's result. Failure stops.</span></div>
<div class="lz-layer"><span class="lz-k">check (its own block)</span><span class="lz-v">Checks relationships between things. Failure only warns; apply continues.</span></div>
</div>
<p><strong>Try 1:</strong> add <code>, proxied = true</code> to the <code>apex_mx</code> line.</p>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Resource precondition failed

  on main.tf line 40, in resource "terraform_data" "record":
  40:       condition     = !each.value.proxied || contains(["A", "AAAA", "CNAME"], each.value.type)
    ├────────────────
    │ each.value.proxied is true
    │ each.value.type is "MX"

apex_mx: only A, AAAA and CNAME records can be proxied.</div>
<p><strong>Try 2:</strong> (undo try 1) add an A record with the same name <code>www</code> as the existing CNAME:</p>
<pre><code class="language-text">  www_a     = { name = "www", type = "A", content = "203.0.113.10" }</code></pre>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on variables.tf line 1:
   1: variable "records" {
    ├────────────────
    │ var.records is map of object with 7 elements

A CNAME cannot share its name with an A, AAAA or another CNAME.

This was checked by the validation rule at variables.tf:11,3-13.</div>
<p><strong>Try 3:</strong> (undo) set <code>proxied = true</code> on <code>mail_a</code>. That A record is valid by itself, but the MX points at it. Mail cannot pass the HTTP proxy, so this is a configuration error:</p>
<div class="out">…
Plan: 0 to add, 1 to change, 0 to destroy.
…
Warning: Check block assertion failed

  on main.tf line 61, in check "mx_target_is_dns_only":
…
An MX record points at a proxied name.</div>
<p>It is only a <code>Warning</code>. Type <code>yes</code> and it applies, and it is still a wrong configuration: the mail name must be DNS only. Mail programs that use that name (IMAP/SMTP) cannot connect through the proxy. For the name an MX points to, Cloudflare may insert a <code>_dc-mx…</code> record that resolves to the origin IP so that mail still reaches the machine, but that exposes the origin IP; do not rely on it. Whoever reviews a plan must read the warnings too. A rule that must never be bypassed belongs in a <code>precondition</code>.</p>

<h3>The R2 bucket: a warehouse locked by default</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS 2.2 — the S3 protocol and R2</a>: R2 speaks the S3 protocol, and a Node app uses <code>@aws-sdk/client-s3</code> to read and write objects. Here Terraform manages only <em>the warehouse and its rules</em>, not each file users upload.</p></div>
<p><code>r2.tf</code>:</p>
<pre><code class="language-text">resource "cloudflare_r2_bucket" "uploads" {
  account_id = data.cloudflare_zone.lab.account.id
  name       = "labflow-lab-uploads"
  location   = "apac" # a hint, honoured only when the bucket is first created

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket_cors" "uploads" {
  account_id  = data.cloudflare_zone.lab.account.id
  bucket_name = cloudflare_r2_bucket.uploads.name

  rules = [{
    id = "browser-upload"
    allowed = {
      origins = var.app_origins
      methods = ["GET", "PUT"]
      headers = ["content-type"]
    }
    expose_headers  = ["ETag"]
    max_age_seconds = 3600
  }]
}

output "bucket_name" {
  value = cloudflare_r2_bucket.uploads.name
}</code></pre>
<ul>
<li><strong>Bucket name:</strong> 3–63 characters, only lowercase letters, digits and hyphens; no hyphen at the start or end. In the lab, try <code>terraform plan -var=bucket_name=LabFlow_Uploads</code>:</li>
</ul>
<div class="out">…
Error: Invalid value for variable

  on variables.tf line 22:
  22: variable "bucket_name" {
    ├────────────────
    │ var.bucket_name is "LabFlow_Uploads"

R2 bucket names: 3-63 characters, a-z, 0-9, hyphen, no hyphen at either end.

This was checked by the validation rule at variables.tf:26,3-13.</div>
<ul>
<li><strong><code>location</code></strong> hints where data should live (<code>apac</code>, <code>wnam</code>, <code>enam</code>, <code>weur</code>, <code>eeur</code>, <code>oc</code>). The docs are clear: best effort, not a guarantee, and honoured only the first time a bucket of that name is created. Editing this line later is not a way to move data.</li>
<li><strong><code>prevent_destroy</code></strong> rejects any plan that would delete the bucket. It no longer protects if you remove the whole resource block (seen in lesson 2.4).</li>
</ul>
<p>A new bucket is <strong>not public</strong>. Three ways to let outsiders fetch files:</p>
<table>
<thead><tr><th>Way</th><th>Who can fetch</th><th>Use it for</th></tr></thead>
<tbody>
<tr><td>Presigned URL (signed link with an expiry)</td><td>Whoever holds the link, until it expires</td><td>A user's private files</td></tr>
<tr><td>Custom domain (your own domain)</td><td>Everyone</td><td>Public images and video; allows caching and WAF (web application firewall) rules</td></tr>
<tr><td>The <code>r2.dev</code> address</td><td>Everyone</td><td>Testing only: rate-limited, and the docs say not for production</td></tr>
</tbody>
</table>
<p><code>domain.tf</code> (optional; leave the file out if nothing should be public yet). The domain must be a zone in the same account as the bucket:</p>
<pre><code class="language-text"># Optional: publish the bucket on a name inside your zone. EVERY object becomes public.
resource "cloudflare_r2_custom_domain" "files" {
  account_id  = data.cloudflare_zone.lab.account.id
  bucket_name = cloudflare_r2_bucket.uploads.name
  domain      = "files.&#36;{var.zone_name}"
  zone_id     = data.cloudflare_zone.lab.id
  enabled     = true
}</code></pre>
<div class="callout danger"><p><strong>Do not do this with a bucket that holds users' files.</strong> To keep the lab short, <code>domain.tf</code> attaches the domain to <code>labflow-lab-uploads</code> itself, the bucket that receives uploads through presigned URLs. Once attached, <em>every</em> object in it, private files included, can be downloaded by anyone who knows the path. Presigned URLs no longer protect reading: nobody needs a signature, they just call the public domain.</p>
<p>Example: An uploads <code>cv/an.pdf</code>. The app only hands An a signed link that expires after 5 minutes. Yet <code>https://files.your-domain/cv/an.pdf</code> still opens, with no signature and no expiry (unless you added a barrier such as WAF or Cloudflare Access).</p></div>
<p>A real project uses two buckets and attaches the domain only to the public one:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">public bucket (cover images, intro videos)</span><span class="lz-v">Has the custom domain. Holds only what anyone may see.</span></div>
<div class="lz-layer"><span class="lz-k">private bucket (users' files)</span><span class="lz-v">No custom domain, no r2.dev. Read and write through presigned URLs that the backend issues after checking permission.</span></div>
</div>
<p>In this lab, upload only test files that you do not mind anyone seeing.</p>

<h3>CORS: the browser asks before it sends</h3>
<p>A real situation: a page on <code>web.your-domain</code> asks the backend for a presigned URL, then <code>PUT</code>s a picture straight to R2 (covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-4-presigned">Cloud AWS 2.4 — presigned URLs</a>). The page's <strong>origin</strong> (scheme + host + port) differs from the store's, so the browser first sends an <code>OPTIONS</code> request, the <strong>preflight</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Preflight</span><span class="lz-d">The browser sends OPTIONS: "I come from origin X, I want PUT, with a content-type header".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Bucket matches rules</span><span class="lz-d">If origin, method and headers all fit one rule, it returns allow headers.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Browser decides</span><span class="lz-d">Allowed: it sends the real PUT. Otherwise it blocks and logs a CORS error in the Console.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">JavaScript reads the result</span><span class="lz-d">It can read the ETag header only if the rule has expose_headers.</span></div>
</div>
<p>A rule has four fields: <code>origins</code>, <code>methods</code>, <code>headers</code> (request headers that may be sent), <code>expose_headers</code> (response headers JavaScript may read). Plus <code>max_age_seconds</code>: how long the browser remembers the preflight answer (the docs note browsers may cap it at 2 hours or less).</p>
<p>An origin must be exactly <code>scheme://host[:port]</code>. One extra trailing slash and it does not match. Change the first origin to <code>"https://web.lab.example/"</code>:</p>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on variables.tf line 32:
  32: variable "cors_rules" {
    ├────────────────
    │ var.cors_rules is list of object with 1 element

An origin is scheme://host[:port], with no path and no trailing slash.

This was checked by the validation rule at variables.tf:41,3-13.</div>
<p>The simulation below runs a tiny "bucket" with <code>node:http</code> on 127.0.0.1:20300, reads the rules from your output, then plays the browser sending preflights. It matches strings exactly, does <strong>not</strong> handle wildcards (<code>*</code>), checks no signature or permission, and the 403 on refusal is the simulation's own choice. Create <code>site/cors.mjs</code>:</p>
<pre><code class="language-javascript">// A tiny "bucket" that applies your CORS rules, and a "browser" that checks the answers.
// Usage: terraform output -json cors_rules &gt; cors.json &amp;&amp; node cors.mjs cors.json
import fs from 'node:fs';
import http from 'node:http';

const rules = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const PORT = 20300;

function match(origin, method, headers) {
  return rules.find((r) =&gt; r.origins.includes(origin) &amp;&amp; r.methods.includes(method)
    &amp;&amp; headers.every((h) =&gt; r.headers.includes(h)));
}

const server = http.createServer((req, res) =&gt; {
  const preflight = req.method === 'OPTIONS';
  const method = preflight ? req.headers['access-control-request-method'] : req.method;
  const asked = (req.headers['access-control-request-headers'] ?? '').split(',').filter(Boolean);
  const rule = match(req.headers.origin, method, preflight ? asked : []);
  if (rule) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Access-Control-Allow-Methods', rule.methods.join(', '));
    res.setHeader('Access-Control-Allow-Headers', rule.headers.join(', '));
    if (rule.expose.length) res.setHeader('Access-Control-Expose-Headers', rule.expose.join(', '));
  }
  res.writeHead(rule || !preflight ? 200 : 403, { ETag: '"demo"' });
  res.end();
});

async function browser(origin, method, headers = []) {
  const url = &#96;http://127.0.0.1:&#36;{PORT}/photo.png&#96;;
  const pre = await fetch(url, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': method,
      'Access-Control-Request-Headers': headers.join(','),
    },
  });
  const list = (name) =&gt; (pre.headers.get(name) ?? '').split(', ');
  const allowed = pre.headers.get('access-control-allow-origin') === origin
    &amp;&amp; list('access-control-allow-methods').includes(method)
    &amp;&amp; headers.every((h) =&gt; list('access-control-allow-headers').includes(h));
  const label = &#96;&#36;{method.padEnd(7)}&#36;{origin.padEnd(28)}&#36;{(headers.join(',') || '-').padEnd(26)}&#96;;
  console.log(&#96;&#36;{label}&#36;{pre.status}  &#36;{allowed ? 'browser sends the request' : 'BLOCKED by the browser'}&#96;);
}

console.log('MÔ PHỎNG (không phải R2 thật / not real R2) - quy tắc theo developers.cloudflare.com/r2/buckets/cors');
console.log('method origin                      extra request headers     preflight');
const timer = setTimeout(() =&gt; process.exit(1), 10000);
try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  await browser('https://web.lab.example', 'PUT', ['content-type']);
  await browser('http://localhost:3000', 'PUT', ['content-type']);
  await browser('http://localhost:5173', 'PUT', ['content-type']);
  await browser('https://web.lab.example', 'DELETE');
  await browser('https://web.lab.example', 'PUT', ['content-type', 'x-user-id']);
  const direct = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/photo.png&#96;);
  console.log(&#96;no Origin header (curl, a script): GET -&gt; &#36;{direct.status}, CORS never stops it&#96;);
} finally {
  server.closeAllConnections();
  server.close();
  clearTimeout(timer);
}</code></pre>
<pre><code class="language-bash">terraform output -json cors_rules &gt; cors.json
node cors.mjs cors.json</code></pre>
<div class="out">$ node cors.mjs cors.json
MÔ PHỎNG (không phải R2 thật / not real R2) - quy tắc theo developers.cloudflare.com/r2/buckets/cors
method origin                      extra request headers     preflight
PUT    https://web.lab.example     content-type              200  browser sends the request
PUT    http://localhost:3000       content-type              200  browser sends the request
PUT    http://localhost:5173       content-type              403  BLOCKED by the browser
DELETE https://web.lab.example     -                         403  BLOCKED by the browser
PUT    https://web.lab.example     content-type,x-user-id    403  BLOCKED by the browser
no Origin header (curl, a script): GET -&gt; 200, CORS never stops it</div>
<p>Read the three blocked rows: port 5173 (Vite) is not listed although 3000 is; <code>DELETE</code> is not allowed; one extra header, <code>x-user-id</code>, blocks the whole request. The last line matters most.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "CORS is restricted, so strangers cannot fetch the files".</strong> CORS binds only browsers. <code>curl</code>, a Node script or a native mobile app sends no preflight. Read and write access is decided by whether the bucket is public, by tokens and by URL signatures. Loose CORS still hurts in other ways, see <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2 — CORS misconfiguration</a>.</p></div>
<p>Two details for debugging real R2, per the docs: a new rule can occasionally take up to about 30 seconds to propagate; and on a custom domain, files already cached do not carry the new CORS headers until the cache is refreshed (purged).</p>

<h3>Destroy the site, the zone stays — and the dependency order</h3>
<p><code>terraform graph -type=plan</code> prints the dependency graph (since Terraform 1.7, without that flag you only get resources and data sources, no <code>local.*</code>). The main edges:</p>
<div class="out">…
		"[root] local.fqdn (expand)" -&gt; "[root] local.zone (expand)"
…
		"[root] local.zone (expand)" -&gt; "[root] data.terraform_remote_state.zone (expand)"
…
		"[root] terraform_data.cors (expand)" -&gt; "[root] terraform_data.bucket (expand)"
…
		"[root] terraform_data.record (expand)" -&gt; "[root] local.fqdn (expand)"</div>
<p>An arrow <code>A -&gt; B</code> reads "A needs B". You wrote no order anywhere: references between blocks create it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">First</span><span class="lz-t">Zone</span><span class="lz-d">local.zone needs the data source.</span></div>
<div class="lz-step"><span class="lz-k">Then</span><span class="lz-t">Records</span><span class="lz-d">record needs local.fqdn.</span></div>
<div class="lz-step"><span class="lz-k">In parallel</span><span class="lz-t">Bucket, then CORS</span><span class="lz-d">cors needs bucket; destroy goes the other way.</span></div>
</div>
<p>Now destroy the whole <code>site</code> and look at <code>zone</code>:</p>
<pre><code class="language-bash">terraform destroy              # type yes
(cd ../zone &amp;&amp; terraform state list)</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 8 to destroy.</div>
<div class="out">$ terraform state list
terraform_data.zone</div>
<p>Eight managed things are gone, the zone is still there: it never belonged to <code>site</code>. Finally, change <code>status = "active"</code> in <code>zone/main.tf</code> to <code>"pending"</code>, apply in <code>zone</code>, then plan in <code>site</code>:</p>
<div class="out">…
Error: Resource postcondition failed

  on main.tf line 10, in data "terraform_remote_state" "zone":
  10:       condition     = self.outputs.status == "active"
    ├────────────────
    │ self.outputs.status is "pending"

The zone is not active yet.</div>
<p>Terraform still prints what it could plan, but reports an error and will not apply. Restore <code>"active"</code> and apply <code>zone</code>.</p>

<h3>Running against real Cloudflare, on a test zone</h3>
<p>Create <code>cf25/cloud</code> with <code>zone.tf</code>, <code>dns.tf</code>, <code>r2.tf</code>, <code>domain.tf</code> from above, plus these two files.</p>
<p><code>versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<p><code>variables.tf</code> — with a fence around the production zone:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

# A test server you own. 203.0.113.10 is a documentation address: it answers nobody.
variable "server_ipv4" {
  type    = string
  default = "203.0.113.10"
}

variable "app_origins" {
  type    = list(string)
  default = ["http://localhost:3000"]
}</code></pre>
<p>Before running: the test zone has <em>no</em> records with these names (<code>web</code>, <code>www</code>, <code>ssh</code>, <code>mail</code>, MX, SPF) and does not use Cloudflare Email Routing (the provider docs say records held by that feature make the API return error 1046). R2 must already be enabled on the account: you add an R2 subscription in the dashboard (R2 → Overview → checkout). It has free monthly usage and <strong>anything above that is billed</strong>, so keep only a few small test files and clean up as described below.</p>
<pre><code class="language-bash">cd ../cloud                         # you are in cf25/site
read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   # paste the token, Enter
export TF_VAR_zone_name="your-test-domain"
terraform init
terraform plan -out=cf.tfplan       # read it carefully
terraform apply cf.tfplan
dig +short web."$TF_VAR_zone_name"
dig +short ssh."$TF_VAR_zone_name"
dig +short MX "$TF_VAR_zone_name"
dig +short TXT "$TF_VAR_zone_name"
<span class="tok-comment"># upload a test image a.png (nothing private) to the bucket on the dashboard, then:</span>
curl -s -D - -o /dev/null -H "Origin: http://localhost:3000" "https://files.$TF_VAR_zone_name/a.png"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not download the Cloudflare provider and has no test account; the files are only format-checked) — on your machine you should see:</strong> a plan that adds six <code>cloudflare_dns_record</code>, one bucket, one CORS set and one custom domain, changing and destroying nothing. <code>dig</code> on <code>web</code> returns addresses that are <em>not</em> 203.0.113.10 (they are Cloudflare's); <code>ssh</code> returns exactly 203.0.113.10; MX and TXT return what you declared. The headers <code>curl</code> prints include <code>access-control-allow-origin</code> (a new domain and certificate may need a while to be ready). The command sends <code>GET</code>, a method the CORS rule lists (<code>-D -</code> prints the headers, <code>-o /dev/null</code> drops the file body). Do not swap in <code>curl -I</code>: that sends <code>HEAD</code>, and the rule allows only <code>GET</code> and <code>PUT</code>. The site on <code>web.</code> will not open, because 203.0.113.10 is a documentation address with no machine behind it. <strong>Done when:</strong> a second <code>terraform plan</code> says <code>No changes</code>. If it keeps wanting to edit a record, compare character by character what you declared with what the plan prints.</p></div>
<p>Clean up: delete the file you uploaded, remove the <code>prevent_destroy</code> line (you are deleting <em>on purpose</em>), run <code>terraform destroy</code>, then revoke the token.</p>
<p>Remember for later lessons: a record is imported by the ID <code>zone_id/dns_record_id</code>, a bucket by <code>account_id/bucket_name/jurisdiction</code> (jurisdiction is the legal region for data, <code>default</code> unless set); <code>cloudflare_r2_bucket_cors</code> in provider 5.30.0 <strong>does not support import yet</strong>.</p>

<h3>The attacker's angle: one forgotten DNS line</h3>
<p>You point <code>demo.your-domain</code> with a CNAME at an external service for your project defence. Afterwards you delete the service and forget the record. The record now points at nothing: a <strong>dangling record</strong>. With services that let someone else register that same name, a stranger can claim it and serve their content on <em>your domain</em> (subdomain takeover).</p>
<p>Defence: keep the service and the record in one configuration, with <code>content</code> referencing the resource's attribute (as lesson 2.3 pointed an A record at the server's IP) so they leave together; use <code>comment</code> to say who made it and why; review records that are not in code on a schedule. The <a href="/courses/network-security">Network Security</a> course (still being written) will go deeper in its DNS chapter.</p>

<h3>What if…</h3>
<ul>
<li><strong>Someone edits an IP on the dashboard?</strong> The next plan reads reality, sees the difference and proposes restoring what the code says. That is drift, studied in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</li>
<li><strong>Someone adds a new record by hand?</strong> Terraform does not see it, because it is not in state. IaC does not automatically detect everything in a zone.</li>
<li><strong>The state file is lost?</strong> The records are still on Cloudflare, but the plan wants to create them again. Apply may be rejected by the API because an identical record exists, or add another one if the values differ.</li>
<li><strong>You rename the bucket in code?</strong> Do not think of it as a rename. Read the plan: <code>-/+</code> means the old store is deleted and the new one is empty. <code>prevent_destroy</code> will reject that plan.</li>
</ul>

<h3>What about cuongthai.com</h3>
<p>cuongthai.com goes Cloudflare (DNS + proxy) → nginx → Docker Compose on one VPS, with images and video on R2. If records and bucket rules are edited by hand on the dashboard, then for a few rarely changing records and one operator that is still enough. Code pays off when a second person edits too, when you need an identical staging environment, or when you must rebuild after an incident without remembering what was set. Then proceed in order: practise on a test zone, learn import (6.1), import the real records, and apply only once the plan says <code>No changes</code>. <strong>Never</strong> point this lab code at the real zone. Terraform also does not touch nginx's content or the files in the bucket: those still need their own process.</p>

<h3>How it is done at work</h3>
<ul>
<li>Every DNS change goes through a pull request with the plan attached. Reviewers look at <code>-</code>, <code>-/+</code>, warnings, and what <code>proxied</code> changes from and to.</li>
<li>DNS and data stores are often kept in separate states, so deleting one by mistake does not drag the other along (lesson 5.4).</li>
<li>One token per environment, narrow rights, stored in the CI secret store; apply from CI with approval (11.1, 11.2).</li>
<li>Before changing the IP of a DNS only record, people lower its TTL well in advance so clients pick up the new value sooner, then raise it again.</li>
<li>A first-week intern often gets a small task such as "add the client's domain verification record": add one map element, open a PR, paste a plan with exactly one <code>to add</code>.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1. (Intern) How does a resource differ from a data source?</strong><br>Sample: a resource is something Terraform creates, changes and deletes; a data source only reads something that exists to get values. <em>Follow-up:</em> why not declare the production zone as a resource in a web project? Because one destroy, or deleting the resource block from the code, could take the whole zone; zones are usually owned by another configuration or team. <em>Common mistake:</em> "a data source is a variable".</p>
<p><strong>2. (Intern/Fresher) What changes when you proxy a record? Can you SSH to that name?</strong><br>Sample: DNS returns Cloudflare addresses and HTTP/HTTPS flows through Cloudflare; port 22 does not pass the ordinary HTTP proxy. <em>Follow-up:</em> why can MX not be proxied? Only A, AAAA and CNAME can, and the name an MX points to must also be DNS only. <em>Common mistake:</em> "the proxy is just a cache".</p>
<p><strong>3. (1–2 years) A zone has 50 hand-made records. How do you bring it under Terraform?</strong><br>Sample: take an inventory, write configuration, import each record by ID, adjust code until the plan says No changes, only then change things. <em>Follow-up:</em> why not just apply? Terraform does not know the old records, so it adds more, causing duplicates or errors. <em>Common mistake:</em> deleting everything by hand and re-applying, causing an outage.</p>
<p><strong>4. (3+ years) Design permissions for Terraform managing DNS and R2 across environments.</strong><br>Sample: separate accounts, or at least separate zones and tokens; DNS tokens limited to a zone; R2 management rights are account-level, so important environments need their own account; separate states; approved applies. <em>Follow-up:</em> why is a validation that blocks the production domain not enough? Whoever can edit the code can remove it; the token's rights are the real fence. <em>Common mistake:</em> one Global API Key for everything.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>cf25/site</code> (apply again if you destroyed), add a record <code>api_a</code>: name <code>api</code>, type A, <code>203.0.113.10</code>, <code>proxied = true</code>. The plan must say exactly 1 to add. Apply.</li>
<li>Also set <code>ttl = 120</code> on <code>api_a</code>. Read the error, then remove it.</li>
<li>In <code>cors_rules</code>, add <code>"http://localhost:5173"</code> to <code>origins</code>, apply, export <code>cors.json</code> again, run <code>node cors.mjs cors.json</code>.</li>
<li>Add the pairs <code>['api.lab.example', 8443]</code> and <code>['api.lab.example', 5432]</code> to the array in <code>dns.mjs</code>, export <code>records.json</code> again, and predict the result before running.</li>
</ol><p><strong>Done when:</strong> step 2 says <code>a proxied record has TTL Auto</code>; in step 3 the port 5173 row becomes <code>browser sends the request</code>; in step 4 the 8443 row goes <code>through the proxy</code> and 5432 shows <code>port not proxied: fails</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Zone</span><span class="v">The set of records of a domain, managed in one place.</span></div>
<div class="kv"><span class="k">Data source</span><span class="v">A block that only reads something that already exists.</span></div>
<div class="kv"><span class="k">Proxied</span><span class="v">DNS returns Cloudflare's address; HTTP/HTTPS flows through Cloudflare.</span></div>
<div class="kv"><span class="k">Apex</span><span class="v">The domain itself with no subdomain; abbreviated <code>@</code>.</span></div>
<div class="kv"><span class="k">SPF</span><span class="v">A TXT record starting <code>v=spf1</code> that lists who may send mail.</span></div>
<div class="kv"><span class="k">Origin</span><span class="v">A web page's scheme + host + port.</span></div>
<div class="kv"><span class="k">Preflight</span><span class="v">The OPTIONS request a browser sends to ask permission.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Read an existing zone with <code>data</code>; destroy never touches it.</li>
<li>Only A, AAAA and CNAME can be proxied; SSH and mail use DNS only names.</li>
<li>Terraform does not know hand-made records: check the zone first, import what you keep.</li>
<li>Changing a <code>for_each</code> key destroys and creates, even with identical values.</li>
<li>A bucket is private by default; CORS binds browsers and is not access control.</li>
<li>R2 management rights are account-level: do the lab where no real data lives.</li>
</ul>

<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider documentation</span><span class="lc-sub">Look up cloudflare_zone, cloudflare_dns_record, cloudflare_r2_bucket; pick the right version.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/dns/proxy-status/" target="_blank" rel="noopener">
  <span class="lc-ico">🟠</span>
  <span class="lc-body"><span class="lc-title">Cloudflare DNS: proxy status</span><span class="lc-sub">Which records can be proxied and what proxying changes.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/reference/network-ports/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Ports Cloudflare proxies</span><span class="lc-sub">The HTTP/HTTPS ports that get through.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/cors/" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">R2: configure CORS</span><span class="lc-sub">Origin format, presigned URLs, caching and troubleshooting.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/public-buckets/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">R2: public buckets</span><span class="lc-sub">How a custom domain differs from r2.dev.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc7208" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 7208 — SPF</span><span class="lc-sub">The SPF standard, including the rule against several records on one name.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · DNS Cloudflare và R2</span>
<h2>Tài nguyên thật đầu tiên không khó ở cú pháp: khó ở chỗ biết cái gì chỉ được đọc, cái gì được quản, và một bản ghi sai thì ai bị ảnh hưởng</h2>
<p class="lead">Bài này đưa bốn loại bản ghi DNS (A, CNAME, MX, TXT), một bucket R2 (kho tệp của Cloudflare) và luật CORS của nó vào code. Học xong bạn tra được zone có sẵn bằng data source, quyết định được bản ghi nào bật proxy, và đọc plan trước khi đụng tới tên miền.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, Node 22+, bash/zsh (Windows dùng WSL). Phần chạy thử <strong>không cần mạng hay tài khoản</strong>. Phần Cloudflare thật ở gần cuối cần một zone thử. Khai báo provider và token đã dạy ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>; đọc ký hiệu plan ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">bài 2.4</a>. Output trong bài là của Terraform <strong>1.5.7</strong> trên macOS arm64; bản mới hơn có thể in khác vài dòng.</p>

<h3>Danh bạ, lễ tân và nhà kho: ba thứ ta sắp quản</h3>
<p>Hình dung một toà nhà văn phòng:</p>
<ul>
<li><strong>Zone</strong> (vùng DNS: toàn bộ bản ghi của một tên miền) là cuốn danh bạ của toà nhà. Cuốn danh bạ đã có từ trước.</li>
<li><strong>DNS record</strong> (bản ghi DNS) là một dòng trong danh bạ: "tên này ở phòng kia".</li>
<li><strong>Proxy</strong> (máy đứng giữa, nhận thay rồi chuyển tiếp) là quầy lễ tân: khách chỉ thấy quầy, không thấy số phòng thật.</li>
<li><strong>R2 bucket</strong> (thùng chứa object, tức là tệp kèm thông tin mô tả) là nhà kho, mặc định khoá cửa.</li>
<li><strong>CORS</strong> (Cross-Origin Resource Sharing, chia sẻ tài nguyên khác nguồn) là tờ dặn dán ở kho: trang web nào được nhờ trình duyệt vào lấy hàng.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Zone có sẵn — chỉ ĐỌC</div><div class="lz-nsub">data "cloudflare_zone": lấy ID zone và ID tài khoản.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sáu bản ghi — QUẢN</div><div class="lz-nsub">cloudflare_dns_record với for_each: web, www, ssh, mail, MX, SPF.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bucket — QUẢN, có khoá an toàn</div><div class="lz-nsub">cloudflare_r2_bucket kèm prevent_destroy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Luật CORS — QUẢN</div><div class="lz-nsub">cloudflare_r2_bucket_cors trỏ vào tên bucket ở mục 3.</div></div></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-2-ban-ghi">Networking 3.2 — Các loại bản ghi</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">3.3 — TTL, cache</a>: A trỏ tên tới địa chỉ IPv4, CNAME trỏ tên tới tên khác, MX chỉ máy nhận thư, TXT chứa chữ; TTL là số giây bản trả lời được nhớ đệm. Bài này không dạy lại DNS, chỉ dạy cách <em>viết chúng thành code</em> trên Cloudflare.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4 — CORS, CSRF và trình duyệt</a>: CORS là luật do <em>trình duyệt</em> thi hành, dựa trên header máy chủ trả về. Ở đây "máy chủ" là bucket R2, và luật là một tài nguyên Terraform.</p></div>

<h3>Chìa khoá trước, code sau</h3>
<p>Token đặt trong biến môi trường <code>CLOUDFLARE_API_TOKEN</code>, không nằm trong tệp <code>.tf</code> (bài 2.3). Token DNS của bài 0.1 không đủ cho R2. Hãy tạo <strong>một token mới cho bài này</strong>, có hạn ngắn:</p>
<table>
<thead><tr><th>Quyền</th><th>Phạm vi</th><th>Để làm gì</th></tr></thead>
<tbody>
<tr><td>Zone Read</td><td>Chỉ zone thử</td><td>data source tra zone theo tên</td></tr>
<tr><td>DNS Write</td><td>Chỉ zone thử</td><td>Tạo, sửa, xoá bản ghi</td></tr>
<tr><td>Workers R2 Storage Write (dashboard ghi "Edit")</td><td><strong>Cả tài khoản</strong></td><td>Tạo bucket, đặt CORS, gắn tên miền</td></tr>
</tbody>
</table>
<div class="callout danger"><p><strong>Dòng thứ ba nguy hiểm hơn bạn tưởng.</strong> Quyền R2 cấp tài khoản không dừng ở bucket lab: nó với tới <em>mọi</em> bucket trong tài khoản đó, kể cả bucket đang giữ ảnh thật. Cloudflare có loại token giới hạn theo bucket ("Object Read &amp; Write"), nhưng theo tài liệu R2, loại đó chỉ dùng cho API tương thích S3, không dùng cho REST API mà việc quản bucket cần. Cách chắc nhất: làm lab trong một <strong>tài khoản Cloudflare không chứa gì quan trọng</strong>.</p></div>
<p>Chuyện thật của cuongthai.com, ngày 10/10/2026: chạy test và dev ở máy cá nhân với khoá R2 thật, rác test nằm trên bucket production, phải dọn tay 98 tệp. Đó là lỗi ở khoá của ứng dụng, chưa phải Terraform. Bài học áp nguyên: <strong>môi trường thử phải có kho riêng và chìa riêng</strong>.</p>

<h3>Zone đã có sẵn: data source đọc mà không sở hữu</h3>
<p>Tên miền của bạn đã nằm trên Cloudflare trước khi bạn viết dòng code nào. Ta không muốn Terraform tạo nó, càng không muốn <code>destroy</code> xoá nó. Terraform có hai loại khối:</p>
<table>
<thead><tr><th></th><th><code>resource</code> (tài nguyên được quản)</th><th><code>data</code> (nguồn dữ liệu, chỉ đọc)</th></tr></thead>
<tbody>
<tr><td>Liên tưởng</td><td>Phòng bạn thuê và tự sửa</td><td>Bảng tên ngoài sảnh bạn chỉ đọc</td></tr>
<tr><td>apply</td><td>Tạo, sửa, thay</td><td>Không đổi gì ở ngoài</td></tr>
<tr><td>destroy</td><td>Xoá vật thật</td><td>Vật thật còn nguyên</td></tr>
<tr><td>Cách gọi</td><td><code>cloudflare_dns_record.site</code></td><td><code>data.cloudflare_zone.lab</code></td></tr>
</tbody>
</table>
<p>Tệp <code>zone.tf</code> cho Cloudflare thật (provider 5.30.0):</p>
<pre><code class="language-text"># Zone đã có sẵn: tra cứu nó, đừng quản nó.
data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }

  lifecycle {
    postcondition {
      condition     = self.status == "active"
      error_message = "The zone is not active yet: check the name servers."
    }
  }
}</code></pre>
<p>Đọc từng phần. <code>filter</code> là điều kiện tìm: ở đây tìm theo tên miền. <code>data.cloudflare_zone.lab.id</code> là ID zone, <code>...lab.account.id</code> là ID tài khoản sở hữu zone, nên bạn không phải chép tay hai chuỗi dài. <code>postcondition</code> (điều kiện kiểm sau khi đọc) chặn trường hợp zone chưa kích hoạt, ví dụ bạn chưa đổi name server ở nơi mua tên miền.</p>
<p>(Đoạn này không chạy trong bài — cần tài khoản Cloudflare; tệp đã qua <code>terraform fmt -check</code>. Hành vi tương đương chạy ở demo ngay dưới.)</p>

<h3>Chạy thử từng bước: một "zone" và một "site" không cần tài khoản</h3>
<p>Ta dựng hai thư mục. <code>zone/</code> đóng vai <em>người khác</em> đã tạo zone. <code>site/</code> là code của bạn, đọc zone đó bằng data source dựng sẵn <code>terraform_remote_state</code> (đọc output từ state của cấu hình khác). Bản ghi và bucket được thay bằng <code>terraform_data</code>, tài nguyên giữ giá trị trong state mà không gọi ra ngoài.</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p cf25/zone cf25/site &amp;&amp; cd cf25</code></pre>
<p>Tệp <code>zone/main.tf</code>:</p>
<pre><code class="language-text"># Thư mục này đóng vai "người khác": zone đã có trước code của ta.
resource "terraform_data" "zone" {
  input = {
    name   = "lab.example"
    status = "active"
  }
}

output "name" {
  value = terraform_data.zone.output.name
}

output "status" {
  value = terraform_data.zone.output.status
}</code></pre>
<p>Tệp <code>site/main.tf</code> — đọc lướt một lượt, các phần sẽ được giải thích dần:</p>
<pre><code class="language-text"># Đọc zone. Data source không bao giờ tạo, sửa hay xoá nó.
data "terraform_remote_state" "zone" {
  backend = "local"
  config = {
    path = "&#36;{path.module}/../zone/terraform.tfstate"
  }

  lifecycle {
    postcondition {
      condition     = self.outputs.status == "active"
      error_message = "The zone is not active yet."
    }
  }
}

locals {
  zone = data.terraform_remote_state.zone.outputs.name

  fqdn = {
    for k, r in var.records :
    k =&gt; r.name == "@" ? local.zone : "&#36;{r.name}.&#36;{local.zone}"
  }
}

# Đóng thế cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each = var.records

  input = {
    name     = local.fqdn[each.key]
    type     = each.value.type
    content  = each.value.content
    ttl      = each.value.ttl
    proxied  = each.value.proxied
    priority = each.value.priority
  }

  lifecycle {
    precondition {
      condition     = !each.value.proxied || contains(["A", "AAAA", "CNAME"], each.value.type)
      error_message = "&#36;{each.key}: only A, AAAA and CNAME records can be proxied."
    }
    precondition {
      condition     = !each.value.proxied || each.value.ttl == 1
      error_message = "&#36;{each.key}: a proxied record has TTL Auto, write ttl = 1."
    }
    precondition {
      condition     = each.value.type != "MX" || each.value.priority != null
      error_message = "&#36;{each.key}: an MX record needs a priority."
    }
    precondition {
      condition     = each.value.type != "TXT" || startswith(each.value.content, "&#92;"")
      error_message = "&#36;{each.key}: wrap TXT content in double quotes."
    }
  }
}

# Chỉ cảnh báo, không chặn: thư không đi qua proxy HTTP được.
check "mx_target_is_dns_only" {
  assert {
    condition = alltrue([
      for mx in var.records : alltrue([
        for k, r in var.records : !(local.fqdn[k] == mx.content &amp;&amp; r.proxied)
      ]) if mx.type == "MX"
    ])
    error_message = "An MX record points at a proxied name."
  }
}

# Đóng thế cloudflare_r2_bucket và cloudflare_r2_bucket_cors.
resource "terraform_data" "bucket" {
  input = var.bucket_name
}

resource "terraform_data" "cors" {
  input = {
    bucket = terraform_data.bucket.output
    rules  = var.cors_rules
  }
}

output "records" {
  value = { for k, r in terraform_data.record : k =&gt; r.output }
}

output "cors_rules" {
  value = terraform_data.cors.output.rules
}</code></pre>
<p>Tệp <code>site/variables.tf</code>:</p>
<pre><code class="language-text">variable "records" {
  type = map(object({
    name     = string
    type     = string
    content  = string
    ttl      = optional(number, 1)
    proxied  = optional(bool, false)
    priority = optional(number)
  }))

  validation {
    condition = alltrue([
      for r in var.records : r.type != "CNAME" || length([
        for o in var.records : o
        if o.name == r.name &amp;&amp; contains(["A", "AAAA", "CNAME"], o.type)
      ]) == 1
    ])
    error_message = "A CNAME cannot share its name with an A, AAAA or another CNAME."
  }
}

variable "bucket_name" {
  type    = string
  default = "labflow-lab-uploads"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$", var.bucket_name))
    error_message = "R2 bucket names: 3-63 characters, a-z, 0-9, hyphen, no hyphen at either end."
  }
}

variable "cors_rules" {
  type = list(object({
    origins = list(string)
    methods = list(string)
    headers = optional(list(string), [])
    expose  = optional(list(string), [])
    max_age = optional(number, 0)
  }))

  validation {
    condition = alltrue(flatten([
      for rule in var.cors_rules : [
        for o in rule.origins : can(regex("^https?://[^/]+$", o))
      ]
    ]))
    error_message = "An origin is scheme://host[:port], with no path and no trailing slash."
  }
}</code></pre>
<p>Tệp <code>site/records.auto.tfvars</code> (Terraform tự nạp mọi tệp <code>*.auto.tfvars</code>). Đây là tệp bạn sẽ sửa nhiều lần:</p>
<pre><code class="language-text">records = {
  web_a     = { name = "web", type = "A", content = "203.0.113.10", proxied = true }
  www_cname = { name = "www", type = "CNAME", content = "web.lab.example", proxied = true }
  ssh_a     = { name = "ssh", type = "A", content = "203.0.113.10" }
  mail_a    = { name = "mail", type = "A", content = "203.0.113.25" }
  apex_mx   = { name = "@", type = "MX", content = "mail.lab.example", priority = 10 }
  apex_spf  = { name = "@", type = "TXT", content = "&#92;"v=spf1 mx -all&#92;"", ttl = 3600 }
}

cors_rules = [
  {
    origins = ["https://web.lab.example", "http://localhost:3000"]
    methods = ["GET", "PUT"]
    headers = ["content-type"]
    expose  = ["ETag"]
    max_age = 3600
  }
]</code></pre>
<pre><code class="language-bash">(cd zone &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve)
cd site
terraform init
terraform apply          # đọc plan rồi gõ yes
terraform state list</code></pre>
<p><code>zone</code> tạo một đối tượng, <code>site</code> tạo tám. Sổ state của <code>site</code>:</p>
<div class="out">$ terraform state list
data.terraform_remote_state.zone
terraform_data.bucket
terraform_data.cors
terraform_data.record["apex_mx"]
terraform_data.record["apex_spf"]
terraform_data.record["mail_a"]
terraform_data.record["ssh_a"]
terraform_data.record["web_a"]
terraform_data.record["www_cname"]</div>
<p>Dòng đầu có tiền tố <code>data.</code>: Terraform ghi lại kết quả đọc, nhưng đó không phải thứ nó quản. Tám dòng còn lại là sáu bản ghi, một bucket và một bộ CORS.</p>

<h3>Bốn loại bản ghi: A, CNAME, MX, TXT</h3>
<table>
<thead><tr><th>Loại</th><th><code>content</code> chứa gì</th><th>Điều hay sai khi viết code</th></tr></thead>
<tbody>
<tr><td>A</td><td>Địa chỉ IPv4</td><td>Một tên có thể có <em>nhiều</em> bản ghi A; tạo thêm không thay cái cũ</td></tr>
<tr><td>CNAME</td><td>Tên máy khác (không có <code>https://</code>)</td><td>Không đứng chung tên với bản ghi nào khác, kể cả MX, TXT (ngoại lệ ở gốc tên miền, xem dưới bảng)</td></tr>
<tr><td>MX</td><td>Tên máy nhận thư</td><td>Cần <code>priority</code> (số nhỏ được thử trước)</td></tr>
<tr><td>TXT</td><td>Chuỗi trong dấu ngoặc kép</td><td>Trong HCL phải viết <code>"&#92;"...&#92;""</code></td></tr>
</tbody>
</table>
<p><strong>CNAME đứng một mình:</strong> chuẩn DNS (RFC 1034) không cho CNAME đứng chung với dữ liệu khác trên cùng một tên, không riêng gì A hay AAAA. Ví dụ <code>www</code> đã là CNAME thì không đặt thêm MX hay TXT cho <code>www</code>. Ở gốc tên miền, Cloudflare dùng <strong>CNAME flattening</strong> (tự đi theo CNAME rồi trả thẳng địa chỉ IP) nên CNAME ở đó mới có thể đứng cùng MX, TXT. Luật <code>validation</code> của lab chỉ bắt trường hợp CNAME trùng tên với A, AAAA hay CNAME khác; CNAME chung tên với MX hay TXT sẽ lọt qua nó.</p>
<p>Trong plan, hai bản ghi ở gốc tên miền (<code>@</code>, gọi là apex) hiện ra như sau. Chú ý <code>name</code> đã được ghép thành tên đầy đủ:</p>
<div class="out">…
  # terraform_data.record["apex_mx"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content  = "mail.lab.example"
          + name     = "lab.example"
          + priority = 10
          + proxied  = false
          + ttl      = 1
          + type     = "MX"
        }
      + output = (known after apply)
    }

  # terraform_data.record["apex_spf"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content  = "&#92;"v=spf1 mx -all&#92;""
          + name     = "lab.example"
          + priority = null
          + proxied  = false
          + ttl      = 3600
          + type     = "TXT"
        }
      + output = (known after apply)
    }</div>
<p>Bản ghi TXT này là <strong>SPF</strong> (khai máy nào được gửi thư nhân danh tên miền): <code>v=spf1 mx -all</code> nghĩa là "chỉ các máy trong MX được gửi, còn lại từ chối". Theo RFC 7208, một tên không được có nhiều bản ghi SPF. Vì vậy khi thêm một dịch vụ gửi thư, bạn <em>sửa</em> chuỗi cũ, không thêm bản ghi SPF thứ hai.</p>
<p>Dấu ngoặc kép không phải để cho đẹp. Tài liệu Cloudflare nói nội dung TXT là một hay nhiều chuỗi bọc ngoặc kép, và nếu bạn lưu bản ghi mới không có ngoặc thì Cloudflare tự thêm. Viết sẵn ngoặc thì cái bạn khai giống cái được lưu.</p>
<p>Bản thật cho Cloudflare, tệp <code>dns.tf</code>. Một khối <code>resource</code> cộng <code>for_each</code> (tạo một bản cho mỗi phần tử của map; học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a>) sinh cả sáu bản ghi:</p>
<pre><code class="language-text">locals {
  records = {
    web_a     = { name = "web", type = "A", content = var.server_ipv4, ttl = 1, proxied = true, priority = null }
    www_cname = { name = "www", type = "CNAME", content = "web.&#36;{var.zone_name}", ttl = 1, proxied = true, priority = null }
    ssh_a     = { name = "ssh", type = "A", content = var.server_ipv4, ttl = 1, proxied = false, priority = null }
    mail_a    = { name = "mail", type = "A", content = "203.0.113.25", ttl = 1, proxied = false, priority = null }
    apex_mx   = { name = "@", type = "MX", content = "mail.&#36;{var.zone_name}", ttl = 3600, proxied = false, priority = 10 }
    apex_spf  = { name = "@", type = "TXT", content = "&#92;"v=spf1 mx -all&#92;"", ttl = 3600, proxied = false, priority = null }
  }
}

resource "cloudflare_dns_record" "site" {
  for_each = local.records

  zone_id  = data.cloudflare_zone.lab.id
  name     = each.value.name == "@" ? var.zone_name : "&#36;{each.value.name}.&#36;{var.zone_name}"
  type     = each.value.type
  content  = each.value.content
  ttl      = each.value.ttl
  proxied  = each.value.proxied
  priority = each.value.priority
  comment  = "managed by terraform (iac lab)"
}</code></pre>
<ul>
<li><code>name</code>: bài này luôn viết tên đầy đủ (<code>web.ten-mien</code>). Gốc tên miền thì dùng chính tên miền.</li>
<li><code>ttl = 1</code>: theo tài liệu provider nghĩa là "Auto". Số khác phải nằm trong khoảng 60–86400 (zone Enterprise được xuống 30).</li>
<li><code>priority</code>: bắt buộc với MX; loại khác để <code>null</code> (coi như không viết).</li>
<li><code>comment</code>: ghi chú nội bộ, không ảnh hưởng câu trả lời DNS. Rất đáng có: người mở dashboard biết đừng sửa tay.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tên này đã có bản ghi tạo tay, apply chắc sẽ ghi đè".</strong> Không. Terraform chỉ biết những gì có trong state. Nếu <code>web</code> đã có một bản ghi A tạo tay trỏ máy cũ, tạo thêm bản A trỏ máy mới có thể cho bạn <em>hai</em> bản A cùng tên (Cloudflare cho phép), và khách lúc vào máy này lúc vào máy kia. Trước lần apply đầu, mở danh sách bản ghi của zone và đối chiếu. Bản ghi muốn giữ thì phải <strong>import</strong> (đưa vật có sẵn vào state) — học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>.</p></div>

<h3>Proxied hay không: đám mây cam và đám mây xám</h3>
<p>Trên dashboard, bản ghi <strong>proxied</strong> (đi qua proxy) có đám mây cam; <strong>DNS only</strong> (chỉ phân giải) có đám mây xám. Trong code đó là <code>proxied = true</code> hay <code>false</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Proxied · 1</span><span class="lz-t">Khách hỏi DNS</span><span class="lz-d">Nhận địa chỉ anycast của Cloudflare (một địa chỉ được phục vụ từ nhiều nơi), không phải IP máy bạn.</span></div>
<div class="lz-step"><span class="lz-k">Proxied · 2</span><span class="lz-t">Cloudflare nhận HTTP/HTTPS</span><span class="lz-d">Cache, lọc và bảo vệ được áp ở đây, rồi chuyển về máy bạn.</span></div>
<div class="lz-step"><span class="lz-k">DNS only · 1</span><span class="lz-t">Khách hỏi DNS</span><span class="lz-d">Nhận thẳng IP thật của máy bạn.</span></div>
<div class="lz-step"><span class="lz-k">DNS only · 2</span><span class="lz-t">Khách nối thẳng</span><span class="lz-d">Giao thức nào cũng được, nhưng Cloudflare không cache, không che chắn.</span></div>
</div>
<table>
<thead><tr><th>Câu hỏi</th><th>Proxied</th><th>DNS only</th></tr></thead>
<tbody>
<tr><td>Loại bản ghi được phép</td><td>A, AAAA, CNAME</td><td>Mọi loại (MX, TXT luôn ở đây)</td></tr>
<tr><td>TTL</td><td>Auto (300 giây), không sửa được</td><td>Tự chọn</td></tr>
<tr><td>Cổng đi qua được</td><td>HTTP: 80, 8080, 8880, 2052, 2082, 2086, 2095 · HTTPS: 443, 2053, 2083, 2087, 2096, 8443</td><td>Mọi cổng máy bạn mở</td></tr>
<tr><td>Hợp với</td><td>Web, API</td><td>SSH, thư, bản ghi xác minh</td></tr>
</tbody>
</table>
<p>Mô phỏng nhỏ sau đọc <em>chính output</em> của cấu hình bạn vừa apply và áp hai quy tắc trên. Nó bỏ qua cache DNS, IPv6, gói Spectrum (dịch vụ proxy cổng khác của Cloudflare) và mọi thứ ở máy chủ. Tạo <code>site/dns.mjs</code>:</p>
<pre><code class="language-javascript">// Khách nhận gì với mỗi tên A/CNAME, và cổng TCP nào đi qua được.
// Cách dùng: terraform output -json records &gt; records.json &amp;&amp; node dns.mjs records.json
import fs from 'node:fs';

const records = Object.values(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
const HTTP_PORTS = [80, 8080, 8880, 2052, 2082, 2086, 2095];
const HTTPS_PORTS = [443, 2053, 2083, 2087, 2096, 8443];
const address = (name) =&gt; records.find((r) =&gt; r.name === name &amp;&amp; (r.type === 'A' || r.type === 'CNAME'));

function resolve(name) {
  const record = address(name);
  if (record.proxied) return { answer: 'Cloudflare anycast IP', proxied: true };
  if (record.type === 'CNAME') return resolve(record.content);
  return { answer: record.content, proxied: false };
}

console.log('MÔ PHỎNG (không phải Cloudflare thật / not real Cloudflare)');
console.log('quy tắc theo developers.cloudflare.com: proxy-status, network-ports');
console.log('name              port   DNS answer              result');
for (const [name, port] of [
  ['web.lab.example', 443], ['web.lab.example', 22], ['www.lab.example', 443],
  ['ssh.lab.example', 22], ['mail.lab.example', 25],
]) {
  const { answer, proxied } = resolve(name);
  const passes = !proxied || HTTP_PORTS.includes(port) || HTTPS_PORTS.includes(port);
  const result = !proxied ? 'straight to your server' : passes ? 'through the proxy' : 'port not proxied: fails';
  console.log(name.padEnd(18) + String(port).padEnd(7) + answer.padEnd(24) + result);
}</code></pre>
<pre><code class="language-bash">terraform output -json records &gt; records.json
node dns.mjs records.json</code></pre>
<div class="out">$ node dns.mjs records.json
MÔ PHỎNG (không phải Cloudflare thật / not real Cloudflare)
quy tắc theo developers.cloudflare.com: proxy-status, network-ports
name              port   DNS answer              result
web.lab.example   443    Cloudflare anycast IP   through the proxy
web.lab.example   22     Cloudflare anycast IP   port not proxied: fails
www.lab.example   443    Cloudflare anycast IP   through the proxy
ssh.lab.example   22     203.0.113.10            straight to your server
mail.lab.example  25     203.0.113.25            straight to your server</div>
<p>Dòng thứ hai là cảnh người mới hay gặp: gõ <code>ssh ubuntu@web.ten-mien</code> và nó treo, vì cổng 22 không đi qua proxy HTTP. Vì thế ta có thêm tên <code>ssh</code> để DNS only.</p>
<div class="callout warn"><p><strong>Cái giá của DNS only:</strong> tên <code>ssh</code> trỏ cùng IP với <code>web</code>, nên ai hỏi <code>ssh.ten-mien</code> cũng biết IP máy chủ web và có thể gọi thẳng, đi vòng qua Cloudflare. Với máy thật, cân nhắc không đặt tên công khai cho SSH, và dùng tường lửa chỉ nhận 80/443 từ dải IP của Cloudflare (khoá <a href="/courses/ddos-protection">chống DDoS</a>, đang soạn, sẽ học kỹ).</p></div>
<p>Proxy còn kéo theo hai chuyện ở phía ứng dụng. Một: máy chủ của bạn nhận kết nối từ Cloudflare, địa chỉ khách nằm trong header <code>CF-Connecting-IP</code>. Hai: request chờ quá lâu bị cắt. cuongthai.com từng gặp lỗi 524 khi request quá khoảng 100–125 giây, nên việc AI chạy lâu phải stream (trả dần) hoặc chạy nền.</p>

<h3>Đọc plan trước khi đụng DNS: sửa giá trị khác đổi tên khoá</h3>
<p>Trong <code>records.auto.tfvars</code>, đổi IP của dòng <code>web_a</code> thành <code>203.0.113.99</code> rồi <code>terraform plan</code>:</p>
<div class="out">…
  # terraform_data.record["web_a"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "a3667524-def7-9303-dae8-6820869032fa"
      ~ input  = {
          ~ content  = "203.0.113.10" -&gt; "203.0.113.99"
            name     = "web.lab.example"
            # (4 unchanged attributes hidden)
        }
      ~ output = {
          - content  = "203.0.113.10"
          - name     = "web.lab.example"
          - priority = null
          - proxied  = true
          - ttl      = 1
          - type     = "A"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Dấu <code>~</code>: sửa tại chỗ, một thuộc tính đổi. Trả IP về như cũ. Bây giờ đổi <em>tên khoá</em> <code>web_a</code> thành <code>web_ipv4</code> — bạn chỉ muốn đặt tên đẹp hơn:</p>
<div class="out">…
  # terraform_data.record["web_a"] will be destroyed
  # (because key ["web_a"] is not in for_each map)
  - resource "terraform_data" "record" {
      - id     = "a3667524-def7-9303-dae8-6820869032fa" -&gt; null
      - input  = {
          - content  = "203.0.113.10"
          - name     = "web.lab.example"
          - priority = null
          - proxied  = true
          - ttl      = 1
          - type     = "A"
        } -&gt; null
…
  # terraform_data.record["web_ipv4"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content  = "203.0.113.10"
          + name     = "web.lab.example"
          + priority = null
          + proxied  = true
          + ttl      = 1
          + type     = "A"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Xoá một, tạo một, dù mọi giá trị giống hệt. Địa chỉ trong state là <code>terraform_data.record["web_a"]</code>; đổi khoá là đổi địa chỉ. Với DNS thật, giữa lúc xoá và lúc tạo, tên <code>web</code> có thể không trả lời, và resolver có thể nhớ đệm câu "không có" đó. Muốn đổi tên mà không xoá thì khai khối <code>moved</code> (học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>). Trả tên khoá về <code>web_a</code>.</p>

<h3>Để máy chặn cấu hình sai trước khi gọi API</h3>
<p>Provider và API sẽ từ chối một số lỗi, nhưng thường là lúc apply, khi vài tài nguyên khác đã tạo xong. Ta viết luật của mình để lỗi lộ ra ngay ở plan. Có ba công cụ trong code lab:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">validation (trong variable)</span><span class="lz-v">Kiểm dữ liệu đầu vào: CNAME trùng tên với A, AAAA, CNAME; tên bucket, định dạng origin. Sai thì dừng.</span></div>
<div class="lz-layer"><span class="lz-k">precondition / postcondition (trong lifecycle)</span><span class="lz-v">Kiểm từng tài nguyên trước khi làm, hoặc kiểm kết quả data source. Sai thì dừng.</span></div>
<div class="lz-layer"><span class="lz-k">check (khối riêng)</span><span class="lz-v">Kiểm quan hệ giữa nhiều thứ. Sai chỉ cảnh báo, apply vẫn chạy.</span></div>
</div>
<p><strong>Thử 1:</strong> thêm <code>, proxied = true</code> vào dòng <code>apex_mx</code>.</p>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Resource precondition failed

  on main.tf line 40, in resource "terraform_data" "record":
  40:       condition     = !each.value.proxied || contains(["A", "AAAA", "CNAME"], each.value.type)
    ├────────────────
    │ each.value.proxied is true
    │ each.value.type is "MX"

apex_mx: only A, AAAA and CNAME records can be proxied.</div>
<p><strong>Thử 2:</strong> (hoàn tác thử 1) thêm một bản A cùng tên <code>www</code> với CNAME đang có:</p>
<pre><code class="language-text">  www_a     = { name = "www", type = "A", content = "203.0.113.10" }</code></pre>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on variables.tf line 1:
   1: variable "records" {
    ├────────────────
    │ var.records is map of object with 7 elements

A CNAME cannot share its name with an A, AAAA or another CNAME.

This was checked by the validation rule at variables.tf:11,3-13.</div>
<p><strong>Thử 3:</strong> (hoàn tác) bật <code>proxied = true</code> cho <code>mail_a</code>. Bản A này hợp lệ, nhưng MX đang trỏ vào nó. Thư không đi qua proxy HTTP được, nên đây là lỗi cấu hình:</p>
<div class="out">…
Plan: 0 to add, 1 to change, 0 to destroy.
…
Warning: Check block assertion failed

  on main.tf line 61, in check "mx_target_is_dns_only":
…
An MX record points at a proxied name.</div>
<p>Chỉ là <code>Warning</code>. Gõ <code>yes</code> là nó apply thật, và đây vẫn là cấu hình sai: tên mail phải để DNS only. Chương trình thư dùng tên đó (IMAP/SMTP) sẽ không nối được qua proxy. Với tên mà MX trỏ tới, Cloudflare có thể tự chèn một bản ghi <code>_dc-mx…</code> trỏ về IP gốc để thư vẫn tới máy, nhưng như vậy là lộ IP gốc; đừng dựa vào nó. Người review plan phải đọc cả phần cảnh báo. Luật nào không được phép lọt thì viết bằng <code>precondition</code>.</p>

<h3>Bucket R2: nhà kho khoá cửa mặc định</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS 2.2 — Giao thức S3 và R2</a>: R2 nói giao thức S3, ứng dụng Node dùng <code>@aws-sdk/client-s3</code> để đọc ghi object. Ở bài này Terraform chỉ quản <em>cái kho và luật của kho</em>, không quản từng tệp người dùng tải lên.</p></div>
<p>Tệp <code>r2.tf</code>:</p>
<pre><code class="language-text">resource "cloudflare_r2_bucket" "uploads" {
  account_id = data.cloudflare_zone.lab.account.id
  name       = "labflow-lab-uploads"
  location   = "apac" # chỉ là gợi ý, có tác dụng khi tạo bucket lần đầu

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket_cors" "uploads" {
  account_id  = data.cloudflare_zone.lab.account.id
  bucket_name = cloudflare_r2_bucket.uploads.name

  rules = [{
    id = "browser-upload"
    allowed = {
      origins = var.app_origins
      methods = ["GET", "PUT"]
      headers = ["content-type"]
    }
    expose_headers  = ["ETag"]
    max_age_seconds = 3600
  }]
}

output "bucket_name" {
  value = cloudflare_r2_bucket.uploads.name
}</code></pre>
<ul>
<li><strong>Tên bucket:</strong> 3–63 ký tự, chỉ chữ thường, số, gạch nối; không bắt đầu hay kết thúc bằng gạch nối. Thử <code>terraform plan -var=bucket_name=LabFlow_Uploads</code> trong lab:</li>
</ul>
<div class="out">…
Error: Invalid value for variable

  on variables.tf line 22:
  22: variable "bucket_name" {
    ├────────────────
    │ var.bucket_name is "LabFlow_Uploads"

R2 bucket names: 3-63 characters, a-z, 0-9, hyphen, no hyphen at either end.

This was checked by the validation rule at variables.tf:26,3-13.</div>
<ul>
<li><strong><code>location</code></strong> là gợi ý nơi đặt dữ liệu (<code>apac</code>, <code>wnam</code>, <code>enam</code>, <code>weur</code>, <code>eeur</code>, <code>oc</code>). Tài liệu nói rõ: cố gắng hết mức chứ không bảo đảm, và chỉ có tác dụng ở lần đầu tạo bucket mang tên đó. Đổi dòng này về sau không phải là cách dời dữ liệu.</li>
<li><strong><code>prevent_destroy</code></strong> khiến mọi plan định xoá bucket bị từ chối. Nó mất tác dụng nếu bạn xoá luôn cả khối resource (đã thấy ở bài 2.4).</li>
</ul>
<p>Bucket mới <strong>không công khai</strong>. Ba cách cho người ngoài lấy tệp:</p>
<table>
<thead><tr><th>Cách</th><th>Ai lấy được</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>Presigned URL (đường dẫn ký sẵn, có hạn)</td><td>Ai cầm đường dẫn, tới khi hết hạn</td><td>Tệp riêng của người dùng</td></tr>
<tr><td>Custom domain (tên miền của bạn)</td><td>Mọi người</td><td>Ảnh, video công khai; dùng được cache và luật WAF (tường lửa web)</td></tr>
<tr><td>Địa chỉ <code>r2.dev</code></td><td>Mọi người</td><td>Chỉ để thử: bị giới hạn tốc độ, tài liệu ghi không dùng cho production</td></tr>
</tbody>
</table>
<p>Tệp <code>domain.tf</code> (tuỳ chọn; bỏ tệp này nếu chưa muốn công khai gì). Tên miền phải là một zone trong cùng tài khoản với bucket:</p>
<pre><code class="language-text"># Tuỳ chọn: đưa bucket lên một tên trong zone. MỌI object thành công khai.
resource "cloudflare_r2_custom_domain" "files" {
  account_id  = data.cloudflare_zone.lab.account.id
  bucket_name = cloudflare_r2_bucket.uploads.name
  domain      = "files.&#36;{var.zone_name}"
  zone_id     = data.cloudflare_zone.lab.id
  enabled     = true
}</code></pre>
<div class="callout danger"><p><strong>Đừng làm thế này với bucket chứa tệp của người dùng.</strong> Để lab ngắn, <code>domain.tf</code> gắn tên miền vào chính <code>labflow-lab-uploads</code>, bucket nhận tệp tải lên qua presigned URL. Gắn xong, <em>mọi</em> object trong đó, kể cả tệp riêng, ai biết đường dẫn cũng tải được. Presigned URL lúc này không còn bảo vệ việc đọc: người ta không cần chữ ký, chỉ cần gọi tên miền công khai.</p>
<p>Ví dụ: An tải lên <code>cv/an.pdf</code>. Ứng dụng chỉ đưa cho An một đường dẫn ký sẵn hết hạn sau 5 phút. Nhưng <code>https://files.ten-mien/cv/an.pdf</code> vẫn mở được, không chữ ký, không hết hạn (trừ khi bạn đã đặt thêm lớp chặn như WAF hay Cloudflare Access).</p></div>
<p>Dự án thật tách hai bucket và chỉ gắn tên miền vào bucket công khai:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">bucket công khai (ảnh bìa, video giới thiệu)</span><span class="lz-v">Gắn custom domain. Chỉ chứa thứ ai xem cũng được.</span></div>
<div class="lz-layer"><span class="lz-k">bucket riêng (tệp người dùng)</span><span class="lz-v">Không custom domain, không r2.dev. Đọc và ghi bằng presigned URL do backend cấp sau khi kiểm quyền.</span></div>
</div>
<p>Trong lab này, chỉ tải vào bucket những tệp thử mà ai xem cũng không sao.</p>

<h3>CORS: trình duyệt hỏi trước khi gửi</h3>
<p>Tình huống thật: trang web ở <code>web.ten-mien</code> xin backend một presigned URL rồi <code>PUT</code> ảnh thẳng lên R2 (đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-4-presigned">Cloud AWS 2.4 — URL ký sẵn</a>). <strong>Origin</strong> (nguồn: giao thức + tên máy + cổng) của trang khác với của kho, nên trình duyệt hỏi trước bằng một request <code>OPTIONS</code>, gọi là <strong>preflight</strong> (hỏi thăm trước).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Preflight</span><span class="lz-d">Trình duyệt gửi OPTIONS: "tôi từ origin X, muốn PUT, kèm header content-type".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bucket đối chiếu luật</span><span class="lz-d">Origin, method, header đều nằm trong một luật thì trả header cho phép.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Trình duyệt quyết định</span><span class="lz-d">Được phép thì gửi PUT thật; không thì chặn và báo lỗi CORS ở Console.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">JavaScript đọc kết quả</span><span class="lz-d">Chỉ đọc được header ETag nếu luật có expose_headers.</span></div>
</div>
<p>Bốn trường của luật: <code>origins</code>, <code>methods</code>, <code>headers</code> (header request được gửi kèm), <code>expose_headers</code> (header trả về mà JavaScript được đọc). Thêm <code>max_age_seconds</code>: trình duyệt nhớ câu trả lời preflight bao lâu (tài liệu ghi trình duyệt có thể giới hạn 2 giờ hoặc ít hơn).</p>
<p>Origin phải đúng dạng <code>scheme://host[:port]</code>. Thừa một dấu gạch chéo cuối là không khớp. Thử sửa origin đầu thành <code>"https://web.lab.example/"</code>:</p>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on variables.tf line 32:
  32: variable "cors_rules" {
    ├────────────────
    │ var.cors_rules is list of object with 1 element

An origin is scheme://host[:port], with no path and no trailing slash.

This was checked by the validation rule at variables.tf:41,3-13.</div>
<p>Mô phỏng dưới dựng một "bucket" nhỏ bằng <code>node:http</code> trên 127.0.0.1:20300, đọc luật từ output của bạn, rồi đóng vai trình duyệt hỏi preflight. Nó so khớp chuỗi chính xác, <strong>không</strong> làm wildcard (ký tự <code>*</code>), không kiểm chữ ký hay quyền, và mã 403 khi từ chối là lựa chọn của mô phỏng. Tạo <code>site/cors.mjs</code>:</p>
<pre><code class="language-javascript">// Một "bucket" tí hon áp luật CORS của bạn, và một "trình duyệt" kiểm câu trả lời.
// Cách dùng: terraform output -json cors_rules &gt; cors.json &amp;&amp; node cors.mjs cors.json
import fs from 'node:fs';
import http from 'node:http';

const rules = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const PORT = 20300;

function match(origin, method, headers) {
  return rules.find((r) =&gt; r.origins.includes(origin) &amp;&amp; r.methods.includes(method)
    &amp;&amp; headers.every((h) =&gt; r.headers.includes(h)));
}

const server = http.createServer((req, res) =&gt; {
  const preflight = req.method === 'OPTIONS';
  const method = preflight ? req.headers['access-control-request-method'] : req.method;
  const asked = (req.headers['access-control-request-headers'] ?? '').split(',').filter(Boolean);
  const rule = match(req.headers.origin, method, preflight ? asked : []);
  if (rule) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Access-Control-Allow-Methods', rule.methods.join(', '));
    res.setHeader('Access-Control-Allow-Headers', rule.headers.join(', '));
    if (rule.expose.length) res.setHeader('Access-Control-Expose-Headers', rule.expose.join(', '));
  }
  res.writeHead(rule || !preflight ? 200 : 403, { ETag: '"demo"' });
  res.end();
});

async function browser(origin, method, headers = []) {
  const url = &#96;http://127.0.0.1:&#36;{PORT}/photo.png&#96;;
  const pre = await fetch(url, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': method,
      'Access-Control-Request-Headers': headers.join(','),
    },
  });
  const list = (name) =&gt; (pre.headers.get(name) ?? '').split(', ');
  const allowed = pre.headers.get('access-control-allow-origin') === origin
    &amp;&amp; list('access-control-allow-methods').includes(method)
    &amp;&amp; headers.every((h) =&gt; list('access-control-allow-headers').includes(h));
  const label = &#96;&#36;{method.padEnd(7)}&#36;{origin.padEnd(28)}&#36;{(headers.join(',') || '-').padEnd(26)}&#96;;
  console.log(&#96;&#36;{label}&#36;{pre.status}  &#36;{allowed ? 'browser sends the request' : 'BLOCKED by the browser'}&#96;);
}

console.log('MÔ PHỎNG (không phải R2 thật / not real R2) - quy tắc theo developers.cloudflare.com/r2/buckets/cors');
console.log('method origin                      extra request headers     preflight');
const timer = setTimeout(() =&gt; process.exit(1), 10000);
try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  await browser('https://web.lab.example', 'PUT', ['content-type']);
  await browser('http://localhost:3000', 'PUT', ['content-type']);
  await browser('http://localhost:5173', 'PUT', ['content-type']);
  await browser('https://web.lab.example', 'DELETE');
  await browser('https://web.lab.example', 'PUT', ['content-type', 'x-user-id']);
  const direct = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/photo.png&#96;);
  console.log(&#96;no Origin header (curl, a script): GET -&gt; &#36;{direct.status}, CORS never stops it&#96;);
} finally {
  server.closeAllConnections();
  server.close();
  clearTimeout(timer);
}</code></pre>
<pre><code class="language-bash">terraform output -json cors_rules &gt; cors.json
node cors.mjs cors.json</code></pre>
<div class="out">$ node cors.mjs cors.json
MÔ PHỎNG (không phải R2 thật / not real R2) - quy tắc theo developers.cloudflare.com/r2/buckets/cors
method origin                      extra request headers     preflight
PUT    https://web.lab.example     content-type              200  browser sends the request
PUT    http://localhost:3000       content-type              200  browser sends the request
PUT    http://localhost:5173       content-type              403  BLOCKED by the browser
DELETE https://web.lab.example     -                         403  BLOCKED by the browser
PUT    https://web.lab.example     content-type,x-user-id    403  BLOCKED by the browser
no Origin header (curl, a script): GET -&gt; 200, CORS never stops it</div>
<p>Đọc ba dòng bị chặn: cổng 5173 (Vite) không có trong danh sách dù 3000 thì có; <code>DELETE</code> không được cho; thêm một header lạ <code>x-user-id</code> làm cả request bị chặn. Dòng cuối quan trọng nhất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã giới hạn CORS nên người lạ không lấy được tệp".</strong> CORS chỉ ràng buộc trình duyệt. <code>curl</code>, một script Node hay ứng dụng di động gốc không hỏi preflight. Quyền đọc ghi do việc bucket có công khai không, token và chữ ký URL quyết định. Cấu hình CORS rộng tay vẫn có hại theo kiểu khác, xem <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Web Security 5.2 — Cấu hình CORS sai</a>.</p></div>
<p>Hai chi tiết khi gỡ lỗi trên R2 thật, theo tài liệu: luật mới đôi khi cần tới khoảng 30 giây để lan ra; và với custom domain, tệp đã nằm trong cache chưa mang header CORS mới cho tới khi cache được làm mới (xoá cache — purge).</p>

<h3>Xoá site, zone còn nguyên — và thứ tự phụ thuộc</h3>
<p><code>terraform graph -type=plan</code> in đồ thị phụ thuộc (từ Terraform 1.7, thiếu cờ này thì chỉ có resource và data source, không có <code>local.*</code>). Rút các cạnh chính ra:</p>
<div class="out">…
		"[root] local.fqdn (expand)" -&gt; "[root] local.zone (expand)"
…
		"[root] local.zone (expand)" -&gt; "[root] data.terraform_remote_state.zone (expand)"
…
		"[root] terraform_data.cors (expand)" -&gt; "[root] terraform_data.bucket (expand)"
…
		"[root] terraform_data.record (expand)" -&gt; "[root] local.fqdn (expand)"</div>
<p>Mũi tên <code>A -&gt; B</code> đọc là "A cần B". Bạn không viết thứ tự ở đâu cả: tham chiếu giữa các khối tạo ra nó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đọc trước</span><span class="lz-t">Zone</span><span class="lz-d">local.zone cần data source.</span></div>
<div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Bản ghi</span><span class="lz-d">record cần local.fqdn.</span></div>
<div class="lz-step"><span class="lz-k">Song song</span><span class="lz-t">Bucket rồi CORS</span><span class="lz-d">cors cần bucket; khi xoá thì ngược lại.</span></div>
</div>
<p>Giờ xoá toàn bộ <code>site</code> rồi nhìn sang <code>zone</code>:</p>
<pre><code class="language-bash">terraform destroy              # gõ yes
(cd ../zone &amp;&amp; terraform state list)</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 8 to destroy.</div>
<div class="out">$ terraform state list
terraform_data.zone</div>
<p>Tám thứ được quản biến mất, zone vẫn còn: nó chưa bao giờ thuộc <code>site</code>. Cuối cùng, sửa <code>status = "active"</code> trong <code>zone/main.tf</code> thành <code>"pending"</code>, apply ở <code>zone</code>, rồi plan ở <code>site</code>:</p>
<div class="out">…
Error: Resource postcondition failed

  on main.tf line 10, in data "terraform_remote_state" "zone":
  10:       condition     = self.outputs.status == "active"
    ├────────────────
    │ self.outputs.status is "pending"

The zone is not active yet.</div>
<p>Terraform vẫn in phần plan tính được, nhưng báo lỗi và không cho apply. Trả lại <code>"active"</code> và apply <code>zone</code>.</p>

<h3>Chạy với Cloudflare thật, trên zone thử</h3>
<p>Tạo thư mục <code>cf25/cloud</code> với <code>zone.tf</code>, <code>dns.tf</code>, <code>r2.tf</code>, <code>domain.tf</code> ở trên, cộng hai tệp sau.</p>
<p><code>versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<p><code>variables.tf</code> — có rào chặn zone production:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

# Máy thử của bạn. 203.0.113.10 là địa chỉ dành cho tài liệu: không ai trả lời.
variable "server_ipv4" {
  type    = string
  default = "203.0.113.10"
}

variable "app_origins" {
  type    = list(string)
  default = ["http://localhost:3000"]
}</code></pre>
<p>Trước khi chạy: zone thử <em>không</em> có bản ghi trùng tên (<code>web</code>, <code>www</code>, <code>ssh</code>, <code>mail</code>, MX, SPF) và không dùng Cloudflare Email Routing (tài liệu provider ghi các bản ghi do tính năng đó giữ sẽ làm API trả lỗi 1046). R2 phải đã được bật trong tài khoản: bạn đăng ký gói R2 trên dashboard (R2 → Overview → checkout). Gói có phần miễn phí mỗi tháng, <strong>dùng vượt thì bị tính tiền</strong>, nên chỉ để vài tệp thử nhỏ và dọn như hướng dẫn bên dưới.</p>
<pre><code class="language-bash">cd ../cloud                         # đang ở cf25/site
read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   # dán token, Enter
export TF_VAR_zone_name="ten-mien-thu-cua-ban"
terraform init
terraform plan -out=cf.tfplan       # đọc kỹ
terraform apply cf.tfplan
dig +short web."$TF_VAR_zone_name"
dig +short ssh."$TF_VAR_zone_name"
dig +short MX "$TF_VAR_zone_name"
dig +short TXT "$TF_VAR_zone_name"
<span class="tok-comment"># tải một ảnh thử a.png (không riêng tư) vào bucket trên dashboard rồi:</span>
curl -s -D - -o /dev/null -H "Origin: http://localhost:3000" "https://files.$TF_VAR_zone_name/a.png"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare và không có tài khoản thử; các tệp mới chỉ kiểm định dạng) — trên máy bạn, cần thấy:</strong> plan định thêm sáu <code>cloudflare_dns_record</code>, một bucket, một bộ CORS và một custom domain, không sửa hay xoá gì. <code>dig</code> tên <code>web</code> trả địa chỉ <em>không phải</em> 203.0.113.10 (địa chỉ của Cloudflare); tên <code>ssh</code> trả đúng 203.0.113.10; MX và TXT trả giá trị đã khai. Header mà <code>curl</code> in ra có <code>access-control-allow-origin</code> (tên miền và chứng chỉ mới có thể cần một lúc mới sẵn sàng). Lệnh này gửi <code>GET</code>, một method có trong luật CORS (<code>-D -</code> in header, <code>-o /dev/null</code> bỏ nội dung tệp). Đừng thay bằng <code>curl -I</code>: nó gửi <code>HEAD</code>, mà luật chỉ cho <code>GET</code> và <code>PUT</code>. Web ở <code>web.</code> sẽ không mở được vì 203.0.113.10 là địa chỉ tài liệu, không có máy. <strong>Đạt khi:</strong> <code>terraform plan</code> lần hai báo <code>No changes</code>. Nếu nó cứ đòi sửa một bản ghi, so từng ký tự giữa giá trị bạn khai và giá trị plan in ra.</p></div>
<p>Dọn dẹp: xoá tệp đã tải lên bucket, bỏ dòng <code>prevent_destroy</code> (bạn đang <em>cố ý</em> xoá), chạy <code>terraform destroy</code>, rồi thu hồi token.</p>
<p>Ghi nhớ cho các bài sau: bản ghi import theo ID <code>zone_id/dns_record_id</code>, bucket theo <code>account_id/ten_bucket/jurisdiction</code> (jurisdiction là vùng pháp lý lưu dữ liệu, mặc định là <code>default</code>); còn <code>cloudflare_r2_bucket_cors</code> ở provider 5.30.0 <strong>chưa hỗ trợ import</strong>.</p>

<h3>Góc kẻ xấu: một dòng DNS bị bỏ quên</h3>
<p>Bạn trỏ <code>demo.ten-mien</code> bằng CNAME tới một dịch vụ bên ngoài cho buổi bảo vệ đồ án. Xong, bạn xoá dịch vụ nhưng quên bản ghi. Bản ghi giờ trỏ vào chỗ trống, gọi là <strong>dangling record</strong> (bản ghi treo). Với những dịch vụ cho người khác đăng ký lại đúng tên đó, kẻ lạ chiếm được và đưa nội dung của họ lên <em>tên miền của bạn</em> (subdomain takeover — chiếm tên miền con).</p>
<p>Phòng: để dịch vụ và bản ghi trong cùng cấu hình, <code>content</code> tham chiếu thuộc tính của tài nguyên (như bài 2.3 trỏ A vào IP của máy chủ) để chúng ra đi cùng nhau; ghi <code>comment</code> cho biết ai tạo, để làm gì; định kỳ rà bản ghi không có trong code. Khoá <a href="/courses/network-security">Network Security</a> (đang soạn) sẽ học kỹ ở chương DNS.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Ai đó sửa IP trên dashboard?</strong> Lần plan sau, Terraform đọc thực tế, thấy lệch và đề xuất sửa về như code. Đó là drift (lệch cấu hình), học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</li>
<li><strong>Ai đó thêm tay một bản ghi mới?</strong> Terraform không thấy, vì nó không có trong state. IaC không tự phát hiện mọi thứ trong zone.</li>
<li><strong>Mất tệp state?</strong> Bản ghi vẫn còn trên Cloudflare, nhưng plan sẽ đòi tạo lại từ đầu. Apply có thể bị API từ chối vì bản ghi trùng hệt đã có, hoặc tạo thêm một bản nếu giá trị đã khác.</li>
<li><strong>Đổi tên bucket trong code?</strong> Đừng coi là đổi tên. Hãy đọc plan: nếu có <code>-/+</code> nghĩa là kho cũ bị xoá, kho mới rỗng. <code>prevent_destroy</code> sẽ chặn plan đó.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com đi Cloudflare (DNS + proxy) → nginx → Docker Compose trên một VPS, ảnh và video trên R2. Nếu bản ghi và luật bucket được chỉnh bằng tay trên dashboard, thì với vài bản ghi ít đổi và một người vận hành, như vậy vẫn đủ. Đáng đưa vào code khi: có người thứ hai cùng sửa; cần dựng thêm môi trường staging giống hệt; hoặc phải dựng lại sau sự cố mà không nhớ đã đặt gì. Khi đó làm theo thứ tự: tập trên zone thử, học import (6.1), import bản ghi thật, chỉ apply khi plan ra <code>No changes</code>. <strong>Đừng</strong> trỏ code lab này vào zone thật. Terraform cũng không đụng tới nội dung nginx hay tệp trong bucket: những thứ đó vẫn cần quy trình riêng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mọi thay đổi DNS đi qua PR (pull request — đề nghị gộp mã) có bản plan đính kèm. Người review nhìn <code>-</code>, <code>-/+</code>, phần cảnh báo, và <code>proxied</code> đổi từ gì sang gì.</li>
<li>DNS và kho dữ liệu thường tách state: xoá nhầm một bên không kéo theo bên kia (bài 5.4).</li>
<li>Token riêng cho từng môi trường, quyền hẹp, cất trong kho bí mật của CI; apply từ CI có duyệt (11.1, 11.2).</li>
<li>Trước khi đổi IP của một bản ghi DNS only, người ta hạ TTL từ sớm để khách nhận giá trị mới nhanh hơn, xong mới nâng lại.</li>
<li>Intern tuần đầu hay nhận việc nhỏ kiểu "thêm bản ghi xác minh tên miền cho khách": thêm một phần tử vào map, mở PR, dán plan có đúng một dòng <code>to add</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) resource khác data source thế nào?</strong><br>Mẫu: resource là thứ Terraform tạo, sửa, xoá; data source chỉ đọc thứ đã có để lấy giá trị. <em>Đào sâu:</em> vì sao không khai zone production bằng resource trong dự án web? Vì một lần destroy hay xoá khối có thể kéo theo cả zone; zone thường do một cấu hình khác hoặc đội khác quản. <em>Lỗi hay gặp:</em> nói "data source là biến".</p>
<p><strong>2. (Intern/Fresher) Bật proxy cho bản ghi thì đổi gì? SSH qua tên đó được không?</strong><br>Mẫu: DNS trả địa chỉ Cloudflare, HTTP/HTTPS đi qua Cloudflare; cổng 22 không đi qua proxy HTTP thông thường. <em>Đào sâu:</em> vì sao MX không bật được? MX không phải bản ghi trỏ địa chỉ cho lưu lượng web; chỉ A, AAAA, CNAME proxy được, và tên mà MX trỏ tới cũng phải DNS only. <em>Lỗi hay gặp:</em> "proxy chỉ là cache".</p>
<p><strong>3. (1–2 năm) Zone đã có 50 bản ghi tạo tay, bạn đưa vào Terraform thế nào?</strong><br>Mẫu: kiểm kê, viết cấu hình, import từng bản ghi theo ID, sửa code tới khi plan ra No changes rồi mới đổi gì. <em>Đào sâu:</em> vì sao không apply luôn? Terraform chưa biết bản cũ nên sẽ tạo thêm, gây trùng hoặc lỗi. <em>Lỗi hay gặp:</em> xoá tay hết rồi apply lại, gây gián đoạn.</p>
<p><strong>4. (3+ năm) Thiết kế quyền cho Terraform quản DNS và R2 của nhiều môi trường?</strong><br>Mẫu: tách tài khoản hoặc ít nhất tách zone và token; token DNS giới hạn zone; quyền quản R2 là cấp tài khoản nên môi trường quan trọng cần tài khoản riêng; tách state; apply có duyệt. <em>Đào sâu:</em> vì sao validation chặn tên miền production trong code chưa đủ? Vì ai sửa code được thì bỏ được; quyền của token mới là rào thật. <em>Lỗi hay gặp:</em> dùng một Global API Key cho mọi thứ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>cf25/site</code> (apply lại nếu đã destroy), thêm bản ghi <code>api_a</code>: tên <code>api</code>, loại A, <code>203.0.113.10</code>, <code>proxied = true</code>. Plan phải báo đúng 1 to add. Apply.</li>
<li>Đặt thêm <code>ttl = 120</code> cho <code>api_a</code>. Đọc lỗi, rồi bỏ đi.</li>
<li>Trong <code>cors_rules</code>, thêm <code>"http://localhost:5173"</code> vào <code>origins</code>, apply, xuất lại <code>cors.json</code>, chạy <code>node cors.mjs cors.json</code>.</li>
<li>Thêm cặp <code>['api.lab.example', 8443]</code> và <code>['api.lab.example', 5432]</code> vào mảng trong <code>dns.mjs</code>, xuất lại <code>records.json</code>, đoán kết quả trước khi chạy.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 báo <code>a proxied record has TTL Auto</code>; bước 3 dòng cổng 5173 đổi thành <code>browser sends the request</code>; bước 4 dòng 8443 đi <code>through the proxy</code> còn 5432 <code>port not proxied: fails</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Zone (vùng DNS)</span><span class="v">Tập bản ghi của một tên miền do một nơi quản.</span></div>
<div class="kv"><span class="k">Data source (nguồn dữ liệu)</span><span class="v">Khối chỉ đọc thứ đã tồn tại.</span></div>
<div class="kv"><span class="k">Proxied (đi qua proxy)</span><span class="v">DNS trả địa chỉ Cloudflare, HTTP/HTTPS đi qua Cloudflare.</span></div>
<div class="kv"><span class="k">Apex (gốc tên miền)</span><span class="v">Chính tên miền, không có phần con; viết tắt là <code>@</code>.</span></div>
<div class="kv"><span class="k">SPF (khai máy được gửi thư)</span><span class="v">Một bản ghi TXT bắt đầu bằng <code>v=spf1</code>.</span></div>
<div class="kv"><span class="k">Origin (nguồn)</span><span class="v">Giao thức + tên máy + cổng của trang web.</span></div>
<div class="kv"><span class="k">Preflight (hỏi trước)</span><span class="v">Request OPTIONS trình duyệt gửi để xin phép.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Zone có sẵn thì đọc bằng <code>data</code>; destroy không đụng tới nó.</li>
<li>Chỉ A, AAAA, CNAME proxy được; SSH và thư đi bằng tên DNS only.</li>
<li>Terraform không biết bản ghi tạo tay: kiểm zone trước, muốn giữ thì import.</li>
<li>Đổi khoá <code>for_each</code> là xoá rồi tạo, dù giá trị không đổi.</li>
<li>Bucket mặc định riêng tư; CORS chỉ ràng buộc trình duyệt, không phải quyền truy cập.</li>
<li>Quyền quản R2 là cấp tài khoản: làm lab ở nơi không có dữ liệu thật.</li>
</ul>

<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu provider Cloudflare</span><span class="lc-sub">Tra cloudflare_zone, cloudflare_dns_record, cloudflare_r2_bucket; nhớ chọn đúng phiên bản.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/dns/proxy-status/" target="_blank" rel="noopener">
  <span class="lc-ico">🟠</span>
  <span class="lc-body"><span class="lc-title">Cloudflare DNS: proxy status</span><span class="lc-sub">Bản ghi nào proxy được và proxy đổi những gì.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/reference/network-ports/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Các cổng Cloudflare proxy</span><span class="lc-sub">Danh sách cổng HTTP/HTTPS đi qua được.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/cors/" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">R2: cấu hình CORS</span><span class="lc-sub">Định dạng origin, presigned URL, cache và cách gỡ lỗi.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/public-buckets/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">R2: bucket công khai</span><span class="lc-sub">Custom domain khác r2.dev ở đâu.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc7208" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 7208 — SPF</span><span class="lc-sub">Chuẩn của bản ghi SPF, gồm luật không đặt nhiều bản trên một tên.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: first Terraform configuration in four pull requests + project milestone 2|||2.6 — 🧪 Lab 2: cấu hình Terraform đầu tiên qua bốn pull request + 🛠 Mốc dự án 2",
      slug: "iac-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa một cấu hình apply xanh mà sai: gộp bằng for_each không xoá gì, dựng chốt chặn có kiểm ngược, đọc plan đã lưu, rồi viết cấu hình đầu tiên cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Chapter 2 lab + Project milestone 2</span>
<h2>A green apply is not a correct one: fix a hurried configuration through four pull requests without deleting anything by mistake</h2>
<p class="lead">You receive a Terraform file that runs without errors and is wrong in several places. Your job: merge the duplicated code without destroying anything, build guardrails and prove they really stop things, and read the plan before every apply. At the end you write the first Terraform configuration for your own project.</p>

<h3>Scenario: "please clean this file up"</h3>
<p>This is a made-up situation that follows <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-lab">lab 1.6</a>. The map of the badminton-court booking server has been approved: DNS records (where a domain name points) belong to Terraform. A teammate wrote a <code>main.tf</code> in a hurry and applied it. Your mentor says: "It works, but nobody dares to touch it. Clean it up, do not drop any record. And add a bucket (a container for files) for the court photos."</p>
<p>Everyday picture: you are asked to rewire a house <em>while people live in it</em>. Tidy wiring is good, but one wrong cut and the whole house goes dark. So you change one small piece at a time, and before the cutters come out you say which wire will be cut. <code>plan</code> is that sentence.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics on AWS</a>: <code>init</code> prepares, <code>plan</code> previews, <code>apply</code> does the work, <code>destroy</code> removes. This lab does not re-teach those four commands and needs no AWS; it practises what comes after: changing an <em>already applied</em> configuration safely.</p></div>
<table><thead><tr><th>Taught in chapter 2</th><th>Where the lab uses it</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">2.1 — Leaving AWS</a></td><td>Terraform handles what surrounds the machine; losing a resource from state is serious</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2 — HCL</a></td><td><code>map(object)</code>, <code>optional</code>, <code>for</code> expressions, the mistyped-attribute trap, <code>fmt</code> and <code>validate</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3 — Providers</a></td><td>Version pinning in the Cloudflare version; the token travels in an environment variable</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4 — Lifecycle</a></td><td>Reading <code>~</code>, <code>-/+</code>, <code>-</code>; saved plan files; <code>prevent_destroy</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5 — Cloudflare</a></td><td>A data source reads what someone else owns; proxied or not; <code>precondition</code> and <code>check</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">Green apply, red grade</span><span class="lz-d">Run the hurried file, then let the grader read its plan.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Merge, destroy nothing</span><span class="lz-d">Three hand-copied blocks become one for_each block.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Guardrails, then fixes</span><span class="lz-d">A wrong configuration must make plan fail.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Add one record</span><span class="lz-d">Save the plan, apply exactly that file.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Refuse and explain</span><span class="lz-d">Two dangerous "just a rename" requests.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 2</span><span class="lz-t">Your project</span><span class="lz-d">A runnable version and a Cloudflare version.</span></div>
</div>
<p>A <strong>pull request</strong> (PR — a proposal to merge a change that someone else reviews first) in this lab is a commit with a three-line note, as in lab 1.6: what changed, what the plan said, how to roll back.</p>

<h3>Task and requirements</h3>
<ol>
<li>Run the starter code and write down every problem the grader finds, <em>before</em> fixing anything.</li>
<li>PR 1: replace the three hand-copied blocks with one <code>terraform_data.record</code> using <code>for_each</code>, fed by a typed variable. The plan must say <code>0 to destroy</code>. Remove the password variable.</li>
<li>PR 2: write <code>validation</code>, <code>precondition</code>, <code>prevent_destroy</code> and one <code>check</code> block so that the four bad inputs in <code>bad/</code> are all rejected. Then correct the three records.</li>
<li>PR 3: add an SPF record (which states who may send mail for the domain) and apply exactly the plan file you reviewed.</li>
<li>PR 4: answer two requests with real plans: rename the bucket, and rename the key <code>ssh</code> to <code>admin</code>.</li>
<li>Close the lab: every item the map gives to Terraform has a resource, the plan is clean, and no state or plan file is in Git.</li>
</ol>
<p><strong>Limits:</strong> no cloud account, no real domain. <code>terraform_data</code> is a resource built into Terraform that only records values in state (Terraform's ledger); here it stands in for DNS records and a bucket. The domain <code>sancau.example</code> and the address <code>203.0.113.40</code> are reserved for documentation and point at nobody.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">platform/</span><span class="lz-v">Someone else's: the domain and server that already exist, published as outputs. Its own state.</span></div>
<div class="lz-layer"><span class="lz-k">data source</span><span class="lz-v">A read-only window: the site reads the domain and server address and cannot change them.</span></div>
<div class="lz-layer"><span class="lz-k">site/</span><span class="lz-v">Yours: DNS records and the photo bucket, its own state. Every PR happens here.</span></div>
<div class="lz-layer"><span class="lz-k">graders</span><span class="lz-v">cham-plan.mjs judges the result, thu-sai.mjs tries bad input, phu-ban-do.mjs compares with the map.</span></div>
</div>

<h3>Setup</h3>
<p>You need Node 22 or later, Git, and Terraform as installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. On Windows use WSL or Git Bash. The outputs here come from the version below; newer ones may print slightly differently. The file names are Vietnamese: <code>cham-plan</code> = grade the plan, <code>thu-sai</code> = try wrong input, <code>phu-ban-do</code> = map coverage, <code>ban-do</code> = map.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p lab2/platform lab2/site lab2/bad lab2/map &amp;&amp; cd lab2
git init -b main
printf '%s&#92;n' '.terraform/' '*.tfstate' '*.tfstate.*' 'tfplan' '*.tfplan' 'plan.json' &gt; .gitignore
npm init -y &amp;&amp; npm install js-yaml@4
printf '%s&#92;n' 'node_modules/' &gt;&gt; .gitignore</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine installs no npm packages) — on your machine you should see:</strong> a <code>node_modules/js-yaml</code> folder plus <code>package.json</code> and <code>package-lock.json</code>. Done when: <code>git status</code> does not list <code>node_modules/</code>.</p></div>

<h3>Starter code: someone else's part and the hurried part</h3>
<p>Save <code>platform/main.tf</code>:</p>
<pre><code class="language-text"># Owned by "someone else": the domain and the server existed before your code.
resource "terraform_data" "platform" {
  input = {
    zone        = "sancau.example"
    server_ipv4 = "203.0.113.40"
  }
}

output "zone" {
  value = terraform_data.platform.output.zone
}

output "server_ipv4" {
  value = terraform_data.platform.output.server_ipv4
}</code></pre>
<p>Save <code>site/main.tf</code>. Keep the odd-looking parts exactly as they are:</p>
<pre><code class="language-text"># Written in a hurry. It applies without a single error.
variable "db_password" {
  default = "demo-only-not-a-real-password"
}

resource "terraform_data" "api" {
  input = {
    name = "api.sancau.example"
    type = "A"
    content = "203.0.113.40"
    ttl = 300
    proxied = true
  }
}

resource "terraform_data" "www" {
  input = {
    name = "www.sancau.example"
    type = "CNAME"
    content = "api.sancau.example"
    ttl = 1
    proxed = true
  }
}

resource "terraform_data" "ssh" {
  input = {
    name = "ssh.sancau.example"
    type = "A"
    content = "203.0.113.40"
    ttl = 1
    proxied = true
  }
}

resource "terraform_data" "photos" {
  input            = "sancau-photos"
  triggers_replace = "sancau-photos"
}</code></pre>
<p>Build the platform first, then the site:</p>
<pre><code class="language-bash">cd platform &amp;&amp; terraform init &amp;&amp; terraform apply     # type yes
cd ../site &amp;&amp; terraform fmt -check ; terraform init &amp;&amp; terraform validate
terraform apply                                       # type yes</code></pre>
<div class="out">$ terraform fmt -check
main.tf
[exit 3]
…
$ terraform validate
Success! The configuration is valid.
…
  # terraform_data.www will be created
  + resource "terraform_data" "www" {
      + id     = (known after apply)
      + input  = {
          + content = "api.sancau.example"
          + name    = "www.sancau.example"
          + proxed  = true
          + ttl     = 1
          + type    = "CNAME"
        }
      + output = (known after apply)
    }

Plan: 4 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.</div>
<p><code>fmt -check</code> only complains about layout (exit code 3, and it names the file). <code>validate</code> says valid. Apply creates all four things. Plan again and it is spotless:</p>
<div class="out">No changes. Your infrastructure matches the configuration.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "No changes" means the infrastructure is right.</strong> It only means that what was applied <em>matches the code</em>. If the code is wrong, the infrastructure is wrong in the same way, and the plan is still clean. Avoid it by checking the result against your own rules (the grader below, or <code>precondition</code>); a clean plan is not a compliment.</p></div>

<h3>The graders: a program reads the plan for you</h3>
<p>These files are given; you do not write them. Save <code>cham-plan.mjs</code> in <code>lab2/</code>:</p>
<pre><code class="language-javascript">// Lab grader. Reads the JSON of a saved plan and judges the RESULT you are about to apply.
// Usage: terraform plan -out=tfplan &amp;&amp; terraform show -json tfplan &gt; plan.json &amp;&amp; node ../cham-plan.mjs plan.json
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const planned = plan.planned_values.root_module.resources ?? [];
const changes = plan.resource_changes ?? [];
const KNOWN = ['name', 'type', 'content', 'ttl', 'proxied'];
const problems = [];

for (const c of changes) {
  if (c.change.actions.includes('delete')) problems.push(&#96;&#36;{c.address}: the plan destroys it&#96;);
}

for (const r of planned) {
  if (r.name === 'photos') continue;
  if (r.name !== 'record') {
    problems.push(&#96;&#36;{r.address}: copy-pasted resource, expected terraform_data.record["..."]&#96;);
  }
  const v = r.values.input;
  for (const key of Object.keys(v)) {
    if (!KNOWN.includes(key)) problems.push(&#96;&#36;{r.address}: unknown field "&#36;{key}" (typo?)&#96;);
  }
  if (v.proxied &amp;&amp; v.ttl !== 1) problems.push(&#96;&#36;{r.address}: proxied but ttl = &#36;{v.ttl}&#96;);
  if (v.proxied &amp;&amp; v.name.startsWith('ssh.')) problems.push(&#96;&#36;{r.address}: SSH behind the HTTP proxy&#96;);
}

if (!planned.some((r) =&gt; r.name === 'photos')) problems.push('terraform_data.photos is missing');

for (const [name, v] of Object.entries(plan.variables ?? {})) {
  if (/password|secret|token/i.test(name)) problems.push(&#96;variable "&#36;{name}": value is readable in plan.json (&#36;{String(v.value).length} characters)&#96;);
}

for (const p of problems) console.log(&#96;✗ &#36;{p}&#96;);
console.log(problems.length ? &#96;NOT YET: &#36;{problems.length} problem(s)&#96; : &#96;OK: &#36;{planned.length} resources, nothing destroyed, no known problem&#96;);
process.exitCode = problems.length ? 2 : 0;</code></pre>
<p>It reads the <strong>JSON form of a plan</strong> (<code>terraform show -json</code> turns the binary plan file into machine-readable data). Run it on the starter code, from inside <code>site/</code>:</p>
<pre><code class="language-bash">terraform plan -out=tfplan
terraform show -json tfplan &gt; plan.json
node ../cham-plan.mjs plan.json
jq -r '.variables.db_password.value' plan.json     # if you have jq</code></pre>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../cham-plan.mjs plan.json
✗ terraform_data.api: copy-pasted resource, expected terraform_data.record["..."]
✗ terraform_data.api: proxied but ttl = 300
✗ terraform_data.ssh: copy-pasted resource, expected terraform_data.record["..."]
✗ terraform_data.ssh: SSH behind the HTTP proxy
✗ terraform_data.www: copy-pasted resource, expected terraform_data.record["..."]
✗ terraform_data.www: unknown field "proxed" (typo?)
✗ variable "db_password": value is readable in plan.json (29 characters)
NOT YET: 7 problem(s)
[exit 2]
$ jq -r '.variables.db_password.value' plan.json
demo-only-not-a-real-password</div>
<p>Seven problems in a configuration that "works". The ones that matter most:</p>
<table><thead><tr><th>Message</th><th>Why Terraform does not catch it</th><th>With real DNS</th></tr></thead><tbody>
<tr><td><code>unknown field "proxed"</code></td><td>The <code>input</code> of <code>terraform_data</code> accepts any shape</td><td>The www record is not proxied, although you think it is</td></tr>
<tr><td><code>SSH behind the HTTP proxy</code></td><td><code>true</code> is a valid value</td><td>You cannot SSH through that name</td></tr>
<tr><td><code>value is readable in plan.json</code></td><td>A plan stores variable values, even of unused variables</td><td>Whoever picks up the file reads the password</td></tr>
</tbody></table>
<p>The password here is a fake string. With a real one, remember: deleting the line from the file does <strong>not</strong> delete it from Git history; once committed, the password must be changed.</p>
<p>Next, four bad inputs, one mistake per file, saved in <code>bad/</code>:</p>
<pre><code class="language-text"># bad/ssh-proxied.tfvars
records = {
  ssh = { name = "ssh", type = "A", proxied = true }
}

# bad/ttl.tfvars
records = {
  api = { name = "api", type = "A", proxied = true, ttl = 300 }
}

# bad/type.tfvars
records = {
  mail = { name = "@", type = "MX", content = "mail.sancau.example" }
}

# bad/bucket.tfvars
bucket_name = "SanCau_Photos"</code></pre>
<p>And the runner, saved as <code>thu-sai.mjs</code>. The idea is a <strong>negative test</strong>: feed in wrong input, and the test passes when Terraform <em>refuses</em>.</p>
<pre><code class="language-javascript">// Negative tests: every file in ../bad must make "terraform plan" FAIL.
// Run it from inside the site folder: node ../thu-sai.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const expected = {
  'bucket.tfvars': 'Bucket name',
  'ssh-proxied.tfvars': 'SSH does not pass',
  'ttl.tfvars': 'TTL Auto',
  'type.tfvars': 'only manages A, CNAME and TXT',
};
let failed = 0;

for (const file of fs.readdirSync('../bad').sort()) {
  const r = spawnSync('terraform', ['plan', '-no-color', &#96;-var-file=../bad/&#36;{file}&#96;], { encoding: 'utf8' });
  // Terraform wraps long messages, so join the lines before searching.
  const text = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.replace(/&#92;s+/g, ' ');
  const ok = r.status === 1 &amp;&amp; text.includes(expected[file]);
  if (!ok) failed += 1;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{file.padEnd(20)} plan exit &#36;{r.status}, expected message: "&#36;{expected[file]}"&#96;);
}

console.log(failed ? &#96;&#36;{failed} guardrail(s) missing&#96; : 'all guardrails fire');
process.exitCode = failed ? 1 : 0;</code></pre>
<p>Last, the draft map <code>map/ban-do-nhap.yml</code> and the program that compares a map with state, <code>phu-ban-do.mjs</code>:</p>
<pre><code class="language-yaml"># Draft: what lab 1.6 gave to Terraform, plus ssh, SPF and a photo bucket.
items:
  - { id: vm, layer: provision, owner: terraform, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: dns-ssh, layer: provision, owner: terraform, desired: ssh name reaches the server directly }
  - { id: dns-spf, layer: provision, owner: terraform, desired: the zone says it sends no mail }
  - { id: bucket-photos, layer: provision, owner: terraform, desired: a private bucket for court photos }</code></pre>
<pre><code class="language-javascript">// Does every item that the map gives to Terraform have a resource in state?
// Usage (inside the site folder): terraform state list | node ../phu-ban-do.mjs ../map/ban-do.yml
import fs from 'node:fs';
import yaml from 'js-yaml';

const items = yaml.load(fs.readFileSync(process.argv[2], 'utf8')).items;
const state = fs.readFileSync(0, 'utf8').split('&#92;n');
let missing = 0;

for (const item of items.filter((i) =&gt; i.owner === 'terraform')) {
  // Convention of this lab: map id "dns-api" is record["api"], "bucket-photos" is photos.
  const [kind, key] = item.id.split('-');
  const address = kind === 'dns' ? &#96;terraform_data.record["&#36;{key}"]&#96; : kind === 'bucket' ? &#96;terraform_data.&#36;{key}&#96; : null;
  const found = address !== null &amp;&amp; state.includes(address);
  if (!found) missing += 1;
  console.log(&#96;&#36;{found ? 'ok     ' : 'MISSING'} &#36;{item.id.padEnd(14)} &#36;{found ? address : 'no resource in state'}&#96;);
}

console.log(missing ? &#96;&#36;{missing} item(s) of the map are not covered&#96; : 'the map and the code agree');
process.exitCode = missing ? 1 : 0;</code></pre>
<p>Then commit the starter from <code>lab2/</code> (<code>git add -A &amp;&amp; git commit -m "starter"</code>) and run <code>git ls-files</code>: you must not see any state file, <code>tfplan</code> or <code>plan.json</code>.</p>

<h3>PR 1 — three blocks into one, destroying nothing</h3>
<p>The rule of a <strong>refactoring</strong> PR (reorganising code without changing behaviour): the infrastructure does not change. Your task in <code>site/</code>:</p>
<ul>
<li>A variable <code>records</code> of type <code>map(object)</code> with <code>name</code>, <code>type</code>, <code>content</code> (optional; when empty use the server address), <code>ttl</code> (default 1), <code>proxied</code> (default false).</li>
<li>Values go in <code>records.auto.tfvars</code> (a variable file loaded automatically). Copy <em>what is true today</em>, including <code>ttl = 300</code> and the proxied SSH. Fix no bugs in this PR.</li>
<li>Read the domain and server address with <code>data "terraform_remote_state"</code> pointing at the state of <code>platform/</code>.</li>
<li>One <code>resource "terraform_data" "record"</code> with <code>for_each</code> (one resource per key of the map). Change the bucket block as you like, but its address stays <code>terraform_data.photos</code>.</li>
<li>No more <code>db_password</code> variable: the map gives the password to a human, not to Terraform.</li>
</ul>
<p>When you have written it, run a plan. You will almost certainly see this:</p>
<div class="out">  # terraform_data.api will be destroyed
  # (because terraform_data.api is not in configuration)
…
Plan: 3 to add, 0 to change, 3 to destroy.</div>
<p>To Terraform, the <strong>address</strong> (<code>terraform_data.api</code>) is a resource's identity card. An old address that disappears means "delete"; a new one means "create". The two addresses are independent, so Terraform does not promise to finish the delete before the create: they may run in parallel or in the opposite order. With real DNS, the order is not guaranteed: there may be a moment when the name does not resolve, or the API may reject the create because the old record is still there, leaving a half-finished apply. <strong>Do not apply.</strong> Use a <code>moved</code> block to say "these two addresses are one object" (met in lab 1.6; studied in depth in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>). The correct plan looks like this:</p>
<div class="out">  # terraform_data.api has moved to terraform_data.record["api"]
    resource "terraform_data" "record" {
        id     = "9fadb89b-a9bd-831c-d0ca-be15e6f52554"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.ssh has moved to terraform_data.record["ssh"]
    resource "terraform_data" "record" {
        id     = "0893a498-bb4f-134d-f5b1-f035bdd5b6dc"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record["www"] will be updated in-place
  # (moved from terraform_data.www)
  ~ resource "terraform_data" "record" {
        id     = "3737f3f2-1c86-b241-b693-575ace90bc06"
      ~ input  = {
            name    = "www.sancau.example"
          - proxed  = true
          + proxied = false
            # (3 unchanged attributes hidden)
        }
      ~ output = {
          - content = "api.sancau.example"
          - name    = "www.sancau.example"
          - proxed  = true
          - ttl     = 1
          - type    = "CNAME"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Two records only change address. The www record shows <code>~</code>: the refactor just <em>exposed</em> the <code>proxed</code> typo. The stray field goes away, and <code>proxied = false</code> is what had been true all along. Now go through one full loop: save the plan, grade it, apply, commit.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Plan to a file</span><span class="lz-d">Read every symbol and the summary line.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Grade</span><span class="lz-d">Turn the plan file into JSON for the grader.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Apply</span><span class="lz-d">Exactly the file you read; Terraform does not ask for yes.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Commit</span><span class="lz-d">Close the PR before starting anything else.</span></div>
</div>
<p>Inside <code>site/</code>, run <em>one line at a time</em> and read the result before the next one:</p>
<pre><code class="language-bash">terraform plan -out=tfplan                  # 1. read it; stop if anything is destroyed
terraform show -json tfplan &gt; plan.json     # 2. turn the plan into JSON
node ../cham-plan.mjs plan.json             #    grade what you are about to apply
terraform apply tfplan                      # 3. apply exactly that file
git add -A &amp;&amp; git commit -m "PR 1: one for_each instead of three copies"   # 4</code></pre>
<p>The later PRs repeat this loop with their own commit message (PR 4 is the exception: plan only, no apply). In PR 1 the grader still reports problems and exits with a non-zero code. That is expected:</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../cham-plan.mjs plan.json
✗ terraform_data.record["api"]: proxied but ttl = 300
✗ terraform_data.record["ssh"]: SSH behind the HTTP proxy
NOT YET: 2 problem(s)
[exit 2]
…
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</div>
<p>Two problems remain, as planned: they belong to PR 2. Do not mix a refactor and a behaviour fix in one PR, because the reviewer cannot tell which <code>~</code> is intended. Commit PR 1 before going on.</p>

<h3>PR 2 — guardrails first, values second</h3>
<p>Before writing any guardrail, run <code>node ../thu-sai.mjs</code> in <code>site/</code>. A test must be <em>red</em> before you make it green:</p>
<div class="out">$ node ../thu-sai.mjs
FAIL  bucket.tfvars        plan exit 0, expected message: "Bucket name"
FAIL  ssh-proxied.tfvars   plan exit 0, expected message: "SSH does not pass"
FAIL  ttl.tfvars           plan exit 0, expected message: "TTL Auto"
FAIL  type.tfvars          plan exit 0, expected message: "only manages A, CNAME and TXT"
4 guardrail(s) missing
[exit 1]</div>
<p>All four bad inputs get through. The tools you have (met in lessons 2.4 and 2.5):</p>
<div class="kv-grid">
<div class="kv"><span class="k">validation</span><span class="v">Lives in a variable block. Bad input makes plan fail.</span></div>
<div class="kv"><span class="k">precondition</span><span class="v">Lives in a resource's lifecycle and sees computed values. When false, plan fails.</span></div>
<div class="kv"><span class="k">check</span><span class="v">A block of its own. When false it only prints a Warning; apply still works.</span></div>
<div class="kv"><span class="k">prevent_destroy</span><span class="v">Any plan that would destroy that resource ends in an error.</span></div>
</div>
<p>With the guardrails written but the values <em>not yet</em> fixed, plan must point at exactly the two wrong records (line numbers in your file will differ):</p>
<div class="out">Error: Resource precondition failed

  on main.tf line 36, in resource "terraform_data" "record":
  36:       condition     = !each.value.proxied || each.value.ttl == 1
    ├────────────────
    │ each.value.proxied is true
    │ each.value.ttl is 300

api: a proxied record has TTL Auto, write ttl = 1.
…
  40:       condition     = !each.value.proxied || !startswith(each.value.name, "ssh.")
    ├────────────────
    │ each.value.name is "ssh.sancau.example"
    │ each.value.proxied is true

ssh: SSH does not pass through the HTTP proxy.</div>
<p>Now fix three values: drop <code>ttl = 300</code> from api, drop <code>proxied</code> from ssh, turn <code>proxied</code> on for www (what the author meant by typing <code>proxed</code>).</p>
<div class="out">  # terraform_data.record["api"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "9fadb89b-a9bd-831c-d0ca-be15e6f52554"
      ~ input  = {
            name    = "api.sancau.example"
          ~ ttl     = 300 -&gt; 1
…
  # terraform_data.record["ssh"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "0893a498-bb4f-134d-f5b1-f035bdd5b6dc"
      ~ input  = {
            name    = "ssh.sancau.example"
          ~ proxied = true -&gt; false
…
  # terraform_data.record["www"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "3737f3f2-1c86-b241-b693-575ace90bc06"
      ~ input  = {
            name    = "www.sancau.example"
          ~ proxied = false -&gt; true
…
Plan: 0 to add, 3 to change, 0 to destroy.
…
Warning: Check block assertion failed
…
The zone has no SPF record: receivers are not told who may send its mail.</div>
<p>The SPF warning is the <code>check</code> block at work: it reminds, it does not block. Apply, then run the negative tests again:</p>
<div class="out">$ node ../thu-sai.mjs
PASS  bucket.tfvars        plan exit 1, expected message: "Bucket name"
PASS  ssh-proxied.tfvars   plan exit 1, expected message: "SSH does not pass"
PASS  ttl.tfvars           plan exit 1, expected message: "TTL Auto"
PASS  type.tfvars          plan exit 1, expected message: "only manages A, CNAME and TXT"
all guardrails fire</div>
<p>The commands are the PR 1 loop again: <code>plan -out=tfplan</code>, <code>show -json</code>, the grader, <code>apply tfplan</code>, then <code>git add -A &amp;&amp; git commit -m "PR 2: guardrails, then fix the three records"</code>.</p>

<h3>PR 3 — add a record, apply exactly what you saw</h3>
<p>Add the record <code>spf</code>: name <code>@</code> (the domain itself), type TXT, content <code>"v=spf1 -all"</code>, meaning "this domain sends mail from no machine at all". The TXT content contains double quotes, so in HCL you write <code>&#92;"</code>. SPF alone does not stop all forged mail (there are also DKIM and DMARC), but those are outside this lab.</p>
<div class="out">  # terraform_data.record["spf"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "&#92;"v=spf1 -all&#92;""
          + name    = "sancau.example"
          + proxied = false
          + ttl     = 3600
          + type    = "TXT"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…
$ terraform show -json tfplan &gt; plan.json
$ node ../cham-plan.mjs plan.json
OK: 5 resources, nothing destroyed, no known problem</div>
<p>Apply the <code>tfplan</code> file, then try to apply <em>that same file again</em>:</p>
<div class="out">Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…
Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
[exit 1]</div>
<p>A plan file is a single-use ticket: state changed after the plan was made, so Terraform refuses. In a team this stops you from applying an outdated estimate after a colleague applied first (when the team shares one state). Commit PR 3 (<code>git add -A &amp;&amp; git commit -m "PR 3: SPF record"</code>) <em>before</em> starting PR 4, because PR 4 discards uncommitted changes.</p>
<div class="note-ct"><p>The same idea, from cuongthai.com itself: on 23 September 2026 the deploy script pushed <code>HEAD</code> <em>as it was at push time</em> instead of the commit that had been deployed, and 26 undeployed commits reached GitHub. The fix was to pin the commit hash at the very start and push only that one. A plan file is how Terraform "pins" what was reviewed.</p></div>

<h3>PR 4 — two "it is only a rename" requests</h3>
<p><strong>Request A:</strong> "Rename the bucket to <code>sancau-photos-lab</code> to match the environment name." Try it without editing any file: <code>-var</code> sets one variable for this run only. Inside <code>site/</code>:</p>
<pre><code class="language-bash">terraform plan -var="bucket_name=sancau-photos-lab"</code></pre>
<p>The plan stops with an error:</p>
<div class="out">Error: Instance cannot be destroyed

  on main.tf line 47:
  47: resource "terraform_data" "photos" {

Resource terraform_data.photos has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Renaming a bucket means <em>creating a new empty bucket and deleting the old one</em>. <code>prevent_destroy</code> stops it. The message suggests <code>-target</code> or disabling the guard; do neither until you can say where the old photos go. Your answer to the requester: "This is not a rename. It needs a second bucket, a data copy, verification, switching the application, and only then removing the old bucket." The guard is not a backup either. GitLab.com's postmortem of 31 January 2017 shows that after data was removed by mistake, several backup mechanisms did not work as assumed: only a restore you have tried deserves trust.</p>
<p><strong>Request B:</strong> "Rename the key <code>ssh</code> to <code>admin</code> to make it clearer." The subdomain stays <code>ssh</code>; only the map key changes. In <code>records.auto.tfvars</code>, change <code>ssh = {</code> to <code>admin = {</code> (leave what is inside the braces), then run <code>terraform plan</code>:</p>
<div class="out">  # terraform_data.record["admin"] will be created
…
  # terraform_data.record["ssh"] will be destroyed
  # (because key ["ssh"] is not in for_each map)
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>A <code>for_each</code> key is part of the address, so changing the key changes the identity card. Add one more <code>moved</code> block at the end of <code>moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.record["ssh"]
  to   = terraform_data.record["admin"]
}</code></pre>
<p>Run <code>terraform plan</code> again:</p>
<div class="out">  # terraform_data.record["ssh"] has moved to terraform_data.record["admin"]
    resource "terraform_data" "record" {
        id     = "0893a498-bb4f-134d-f5b1-f035bdd5b6dc"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>In this lab, <strong>do not apply it</strong>: the map checker expects the key <code>ssh</code>. Put the code back (the <code>git restore</code> below throws away every uncommitted change in <code>site/</code>, so read <code>git status</code> first). Your PR 4 is a note: the verdict on A and B with the two plan excerpts as evidence. The note lives in the message of an empty commit (no file changes). Still inside <code>site/</code>:</p>
<pre><code class="language-bash">git status                 # see what is about to be thrown away
git restore .              # the dot = the current folder (site/)
git commit --allow-empty   # an editor opens: write the verdicts on A and B, paste both plan excerpts</code></pre>

<h3>Closing the lab: graph, map, clean plan, cleanup</h3>
<pre><code class="language-bash">terraform plan -detailed-exitcode ; echo $?    # 0 = clean, 2 = changes pending, 1 = error
terraform state list
terraform graph
terraform state list | node ../phu-ban-do.mjs ../map/ban-do-nhap.yml</code></pre>
<div class="out">No changes. Your infrastructure matches the configuration.
…
$ terraform state list
data.terraform_remote_state.platform
terraform_data.photos
terraform_data.record["api"]
terraform_data.record["spf"]
terraform_data.record["ssh"]
terraform_data.record["www"]</div>
<p><code>terraform graph</code> prints the dependencies. Read an arrow as "left needs right". These are a few edges from 1.5.7 (newer versions draw a much simpler graph by default):</p>
<div class="out">		"[root] local.records (expand)" -&gt; "[root] local.server_ip (expand)"
		"[root] local.records (expand)" -&gt; "[root] local.zone (expand)"
		"[root] local.records (expand)" -&gt; "[root] var.records"
		"[root] local.server_ip (expand)" -&gt; "[root] data.terraform_remote_state.platform (expand)"
		"[root] local.zone (expand)" -&gt; "[root] data.terraform_remote_state.platform (expand)"
…
		"[root] terraform_data.record (expand)" -&gt; "[root] local.records (expand)"</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">data.terraform_remote_state.platform</div><div class="lz-nsub">Read first: the domain and the server address.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">local.zone, local.server_ip → local.records</div><div class="lz-nsub">Combined with var.records into a fully computed list.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.record</div><div class="lz-nsub">Possible only once local.records exists.</div></div></div>
<div class="lz-node"><span class="lz-badge">∥</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.photos</div><div class="lz-nsub">Needs only var.bucket_name; it does not wait for the records branch.</div></div></div>
</div>
<p>Now compare with the draft map:</p>
<div class="out">$ terraform state list | node ../phu-ban-do.mjs ../map/ban-do-nhap.yml
MISSING vm             no resource in state
ok      dns-api        terraform_data.record["api"]
ok      dns-www        terraform_data.record["www"]
ok      dns-ssh        terraform_data.record["ssh"]
ok      dns-spf        terraform_data.record["spf"]
ok      bucket-photos  terraform_data.photos
1 item(s) of the map are not covered
[exit 1]</div>
<p>The map says the server belongs to Terraform, but you never wrote it: the server was bought by hand. There are two honest ways out: write a resource for it (which needs <code>import</code> — taking over something that already exists, taught in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>), or change the map to <code>external</code> with a reason. Take the second, save it as <code>map/ban-do.yml</code>, and run again:</p>
<div class="out">$ terraform state list | node ../phu-ban-do.mjs ../map/ban-do.yml
ok      dns-api        terraform_data.record["api"]
ok      dns-www        terraform_data.record["www"]
ok      dns-ssh        terraform_data.record["ssh"]
ok      dns-spf        terraform_data.record["spf"]
ok      bucket-photos  terraform_data.photos
the map and the code agree</div>
<p>Commit, and inspect the history. Lines starting with <code>!!</code> are files that <code>.gitignore</code> skips; your commit hashes will differ. The sample run did not create the PR 4 note commit; your log will have that extra commit, between <code>map: …</code> (above) and <code>PR 3: SPF record</code> (below), with the message you wrote yourself.</p>
<div class="out">$ git add -A
$ git commit -q -m "map: the server stays external for now"
$ git log --oneline
8204c32 map: the server stays external for now
d1d6c4c PR 3: SPF record
c915183 PR 2: guardrails, then fix the three records
679e1aa PR 1: one for_each instead of three copies
5de9bff starter: hand-copied records
$ git status --short --ignored
!! platform/terraform.tfstate
!! site/plan.json
!! site/terraform.tfstate
!! site/terraform.tfstate.backup
!! site/tfplan</div>
<p>Finally, preview the cleanup. <code>plan -destroy</code> lists the four records and then stops at the bucket:</p>
<div class="out">Plan: 0 to add, 0 to change, 4 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 47:
  47: resource "terraform_data" "photos" {

Resource terraform_data.photos has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>This bucket is fake, so removing the guard is allowed: change <code>prevent_destroy</code> to <code>false</code>, run <code>terraform destroy</code>, then restore the code with <code>git restore main.tf</code>. The state of <code>platform/</code> is untouched, because the site only <em>reads</em> it:</p>
<div class="out">Destroy complete! Resources: 5 destroyed.
$ terraform state list
terraform_data.platform</div>

<h3>Hints — one level at a time</h3>
<p>Work alone for at least 30 minutes. Read level 1 only when stuck, and go further only if still stuck.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>PR 1: after the change, the <em>values</em> reaching <code>input</code> must be identical to the old ones. Changed addresses must be declared.</li>
<li>PR 2: for each file in <code>bad/</code>, ask "is this visible from the variable alone, or only from the combined value?".</li>
<li>PR 4: ask "which real object disappears?", not "how many lines of code change?".</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li><code>optional(string)</code> without a default gives <code>null</code>; test it with <code>r.content == null ? … : …</code>.</li>
<li>Full name: <code>"&#36;{r.name}.&#36;{local.zone}"</code>, unless the name is <code>@</code>.</li>
<li>Record type and bucket name go in <code>validation</code> (<code>alltrue</code>, <code>contains</code>, <code>can(regex(...))</code>). TTL and SSH go in <code>precondition</code>.</li>
<li>Bucket: <code>triggers_replace = var.bucket_name</code> so that "a new name means a replacement", as with a real bucket.</li>
</ul>
<h4>Level 3 — almost the answer</h4>
<ul>
<li>The address move: <code>moved { from = terraform_data.api  to = terraform_data.record["api"] }</code>, one argument per line.</li>
<li>"If proxied then TTL is 1" is written <code>!each.value.proxied || each.value.ttl == 1</code>.</li>
<li>The <code>check</code> block: <code>anytrue</code> over <code>local.records</code>, looking for a TXT at the apex containing <code>v=spf1</code> (function <code>strcontains</code>).</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How it is checked</th><th>Points</th></tr></thead><tbody>
<tr><td>PR 1 merges with for_each, 0 destroy, and the <code>~</code> on www is explained</td><td>Plan excerpt in the PR note</td><td>2</td></tr>
<tr><td>All four guardrails work</td><td><code>node ../thu-sai.mjs</code> prints <code>all guardrails fire</code></td><td>2</td></tr>
<tr><td>The three records are right</td><td><code>cham-plan.mjs</code> prints a line starting with <code>OK:</code></td><td>2</td></tr>
<tr><td>PR 3 applied from a plan file; you can say why the old file is refused</td><td>Oral question</td><td>1</td></tr>
<tr><td>PR 4: verdicts for A and B with plans, nothing dangerous applied</td><td>PR note</td><td>1</td></tr>
<tr><td>Map and code agree</td><td><code>phu-ban-do.mjs</code> exits 0</td><td>1</td></tr>
<tr><td>Clean history, three lines per PR</td><td><code>git log</code>, <code>git ls-files</code></td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. Committing a state file, a plan file or a secret means redoing that part, whatever the total.</p>

<h3>🚀 Stretch challenges</h3>
<p><strong>1. The grader has holes too.</strong> Add <code>shop = { name = "shop", type = "CNAME" }</code> and forget <code>content</code>:</p>
<div class="out">  # terraform_data.record["shop"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "203.0.113.40"
          + name    = "shop.sancau.example"
          + proxied = false
          + ttl     = 1
          + type    = "CNAME"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…
$ node ../cham-plan.mjs plan.json
OK: 6 resources, nothing destroyed, no known problem</div>
<p>A CNAME (a record pointing one name at <em>another name</em>) now carries an IP address, and every guard nods. The rule "empty means the server address" was your own invention, and it only suits A records. Add a precondition for this case and a <code>bad/cname.tfvars</code> file to test it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the grader is green, so no need to read the plan.</strong> A program only catches mistakes somebody already thought of. The line <code>content = "203.0.113.40"</code> on a CNAME is plainly visible in the plan; a reader can see it, the grader cannot. Avoid it: turn every escaped mistake into a new rule, and still read the plan.</p></div>
<p><strong>2.</strong> Make <code>cham-plan.mjs</code> also report <code>update</code> actions on apex records: an in-place change can also take a service down.</p>
<p><strong>3.</strong> Write a script that runs <code>terraform plan -detailed-exitcode</code> and warns on exit code 2. That is the seed of drift detection (real infrastructure wandering away from code) in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>. Note that <code>terraform_data</code> has no outside object that could drift.</p>

<h3>🛠 Project milestone 2: the first Terraform configuration for your project</h3>
<p>Open <code>moc-1/map/ban-do.yml</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-lab">milestone 1</a>. Milestone 2 writes code for its <code>owner: terraform</code> items, twice: a practice version that runs without any account, and a Cloudflare version for your <em>test</em> zone (a domain and its records).</p>
<table><thead><tr><th>Project</th><th>Records and bucket to have</th><th>Question to answer</th></tr></thead><tbody>
<tr><td>LabFlow (default topic)</td><td>Names for web and API; a bucket for equipment photos</td><td>Which name do IoT devices send to, and can it go through the proxy?</td></tr>
<tr><td>SWP391 team project web</td><td>A demo name and a staging name</td><td>Who holds the token, who may apply?</td></tr>
<tr><td>Blog / portfolio</td><td>Apex, www, an image bucket</td><td>Does the bucket need to be public?</td></tr>
<tr><td>Node.js API with dev and prod</td><td>Two names, two buckets</td><td>How do you keep them apart for now (chapter 5 does it properly)?</td></tr>
<tr><td>Spring Boot service behind nginx</td><td>An API name, a DNS-only SSH name</td><td>Which ports can pass through the proxy?</td></tr>
<tr><td>Home lab</td><td>Mainly the practice version; Cloudflare only with a test domain</td><td>Which addresses are internal and should not be in public DNS?</td></tr>
<tr><td>Your own choice</td><td>At least three records and one thing that holds data</td><td>What protects the thing that holds data?</td></tr>
</tbody></table>
<p>The Cloudflare version below uses the same variable model as the practice one. Save <code>moc-2/cloudflare/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # reads CLOUDFLARE_API_TOKEN

# Same data model as the practice folder: your records.auto.tfvars moves over.
data "cloudflare_zone" "this" {
  filter = {
    name = var.zone_name
  }
}

resource "cloudflare_dns_record" "record" {
  for_each = var.records

  zone_id = data.cloudflare_zone.this.id
  name    = each.value.name == "@" ? var.zone_name : "&#36;{each.value.name}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content == null ? var.server_ipv4 : each.value.content
  ttl     = each.value.ttl
  proxied = each.value.proxied
  comment = "managed by terraform"
}

resource "cloudflare_r2_bucket" "photos" {
  account_id = data.cloudflare_zone.this.account.id
  name       = var.bucket_name

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>And <code>moc-2/cloudflare/variables.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string # your TEST zone

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at a production zone."
  }
}

variable "server_ipv4" {
  type = string
}

variable "bucket_name" {
  type = string
}

variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = optional(string)
    ttl     = optional(number, 1)
    proxied = optional(bool, false)
  }))
}</code></pre>
<p>Both passed <code>terraform fmt -check</code>, and Terraform reads the right provider requirement from them (nothing downloaded, no API called). The block below uses the folder names of the authoring machine (<code>cloud</code> = your <code>moc-2/cloudflare</code>, <code>final</code> = <code>site</code> after PR 3; <code>pr1</code> is the version after PR 1); on your machine, just go into <code>moc-2/cloudflare/</code> and run <code>terraform fmt -check</code> and <code>terraform providers</code>:</p>
<div class="out">$ terraform fmt -check -recursive pr1 final cloud bad platform; echo "exit code $?"
exit code 0
$ cd cloud &amp;&amp; terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>
<p>Before the first <code>init</code>, keep state and plan files out of the project repo. In <code>moc-2/</code> run:</p>
  <pre><code class="language-bash">printf '%s\\n' .terraform/ '*.tfstate' '*.tfstate.*' '*.tfplan' tfplan plan.json node_modules/ &gt; .gitignore</code></pre>
  <p><strong>Cost:</strong> to create a bucket you must first add an R2 subscription in the Cloudflare dashboard (a checkout step). There is a free monthly allowance (10 GB-month of Standard storage, read on 22/12/2026); usage above it is billed. If you do not want that, remove the <code>cloudflare_r2_bucket</code> block and create DNS records only.</p>
  <p>Copy your <code>records.auto.tfvars</code> over, change every <code>sancau.example</code> name to your test zone, then:</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   # paste the token, it is not echoed
export TF_VAR_zone_name="your-test-zone.example"
export TF_VAR_server_ipv4="203.0.113.40"
export TF_VAR_bucket_name="my-test-bucket"
terraform init
terraform plan -out=tfplan      # read all of it before deciding
terraform apply tfplan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no provider and has no Cloudflare account for lessons) — on your machine you should see:</strong> <code>init</code> downloads provider 5.30.0 and writes <code>.terraform.lock.hcl</code> (commit that file); <code>plan</code> intends to create exactly the records in your tfvars plus one bucket, with no change or destroy lines. Before that, open the DNS table of the test zone: Terraform knows nothing about hand-made records, and a domain must not have two SPF records. The token needs three permissions: DNS Edit and Zone Read, both limited to the test zone, plus "Workers R2 Storage Write" (the dashboard says "Edit") at <em>account level</em>; without the third one the bucket cannot be created. That R2 permission reaches <em>every</em> bucket in the account, so work in a Cloudflare account that holds no important data (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>). Done when: after apply, <code>terraform plan</code> reports no changes.</p></div>
<p>This Cloudflare version has <em>no</em> preconditions yet. Porting the PR 2 guardrails is part of the milestone.</p>
<h4>Clean up the test zone, or keep it properly</h4>
<p>These are real resources, so decide: remove or keep. Either way, first read what removal would do (inside <code>moc-2/cloudflare/</code>, with the token and the three <code>TF_VAR_</code> variables still set):</p>
<pre><code class="language-bash">terraform plan -destroy      # read only, deletes nothing</code></pre>
<p>It will stop with <code>Instance cannot be destroyed</code> on the bucket, as in the practice version: <code>prevent_destroy</code> blocks <code>terraform destroy</code> too. If you really want to remove everything, go in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Check the bucket is empty</span><span class="lz-d">Open the bucket in the R2 dashboard. Copy out any file you need before deleting the objects.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Drop the guard on purpose</span><span class="lz-d">In main.tf, change prevent_destroy = true to false.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Read, then remove</span><span class="lz-d">plan -destroy must list exactly the test records and bucket; only then destroy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Restore code, revoke token</span><span class="lz-d">Put the guard back to true, then delete the token in Cloudflare.</span></div>
</div>
<pre><code class="language-bash">terraform plan -destroy      # with the guard off: read every line that will be deleted
terraform destroy            # type yes when the list is right
# set prevent_destroy back to true in main.tf
unset CLOUDFLARE_API_TOKEN   # then revoke the token in the Cloudflare dashboard</code></pre>
<p>If you keep the resources for the next milestone, you <strong>must keep the local state</strong>: do not delete <code>terraform.tfstate</code> or the <code>moc-2/cloudflare/</code> folder. Without state, Terraform no longer knows which records and bucket it manages. State still must not be committed; if you want a spare copy, keep it somewhere private. Revoke the token anyway and create a new one next time.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare account for lessons) — on your machine you should see:</strong> the summary of <code>plan -destroy</code> (guard off) has only <code>to destroy</code>, equal to the number of records plus one bucket; <code>data.cloudflare_zone</code> is only read, the zone is not deleted. Done when: after destroy, <code>terraform state list</code> shows no <code>cloudflare_dns_record</code> or <code>cloudflare_r2_bucket</code> resource.</p></div>
<p><strong>Submit</strong> in <code>moc-2/</code> of your project repository: <code>lab/</code> (runnable platform + site, with <code>bad/</code> and <code>thu-sai.mjs</code>), <code>cloudflare/</code>, and a <code>README.md</code> with how to run it, a table "map item ↔ Terraform address", and a plan excerpt of your latest PR. If your ids do not follow the <code>dns-…</code> / <code>bucket-…</code> convention, change the convention line in <code>phu-ban-do.mjs</code>.</p>
<p><strong>🎯 Done when:</strong> in <code>moc-2/lab/site/</code> an apply from scratch succeeds, <code>plan -detailed-exitcode</code> exits 0, and <code>thu-sai.mjs</code> prints <code>all guardrails fire</code>; in <code>moc-2/cloudflare/</code>, <code>terraform fmt -check</code> is silent; no state, plan or token is in Git history. Then tag it <code>moc-2</code>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-5-lab">Milestone 3</a> uses variables and <code>for_each</code> for more records.</p>

<h3>How companies do it</h3>
<ul>
<li>An intern's first week often brings exactly this: a Terraform repository somebody else wrote and "please add a record". Ask first: where is the state, which folder is which environment, which commands may I run.</li>
<li>Every change goes through a PR with the plan attached; refactors are separate from behaviour changes; every destroy line needs someone to explain it.</li>
<li>Apply runs from CI (an automated runner) with a human approval, not from a laptop. State is remote, locked and encrypted. This lab uses local state for learning; do not bring that into a team (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>).</li>
<li>Negative and static checks run automatically in the pipeline; the dedicated tools come in chapter 10.</li>
<li>Attacker's view: whoever can edit the repository can also edit <code>cham-plan.mjs</code> or remove <code>prevent_destroy</code> in the same PR. Guardrail files need an owner who reviews them.</li>
</ul>

<h3>And cuongthai.com — and when you do not need this yet</h3>
<p>cuongthai.com is one VPS running Docker Compose behind Cloudflare, deployed by script. This lab touches exactly the part around the machine that is still done by hand: DNS records and the R2 bucket. In code, every change gets a preview and a history. It does <em>not</em> touch pulling images and swapping containers, and it does not back up PostgreSQL.</p>
<p>For a handful of records that hardly change, the dashboard plus a notes file is still enough. It pays off when you no longer remember why a record exists, when a second environment appears, or when a second person may edit. And do not bring a live zone into Terraform before chapter 6.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "<code>terraform validate</code> is green. Is the configuration correct?"</strong> Sample answer: "Not necessarily. validate checks syntax and internal consistency; it does not know my intent. A value of the right type but wrong still passes, so I read the plan and add validation and preconditions." <em>Follow-up:</em> "An example that slips through?" — the proxy turned on for the SSH name. <em>Common mistake:</em> claiming validate asks the cloud whether values are right.</p>
<p><strong>2. (Intern → 1 year) "You rename a resource and plan says 1 destroy, 1 create. What now?"</strong> Sample answer: "Stop. The address changed, so Terraform treats it as another object. I add a moved block and re-plan until it says 0 to destroy." <em>Follow-up:</em> "Why not just apply, it gets recreated?" — a service gap, a new ID, data inside lost. <em>Common mistake:</em> editing the state file by hand.</p>
<p><strong>3. (1–2 years) "How do you turn ten separate records into for_each in production?"</strong> Sample answer: "A refactor-only PR: data copies the current reality, each old address gets a moved block, the plan has no create or destroy. Behaviour fixes come in a later PR. Back up state first." <em>Follow-up:</em> "Why for_each with keys rather than count?" — removing an element in the middle makes count renumber the later ones. <em>Common mistake:</em> mixing refactor and value fixes.</p>
<p><strong>4. (3+ years) "Is prevent_destroy enough to protect data?"</strong> Sample answer: "No. It only blocks Terraform plans while the block is still in code; it does not stop someone deleting in the dashboard. I add narrow permissions, review, and a backup whose restore has been tested." <em>Follow-up:</em> "What if the whole resource block is removed?" — the guard leaves with the block, and plan proposes the deletion. <em>Common mistake:</em> treating the guard as a backup.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<p>This is the state after PR 3. <code>site/versions.tf</code> holds only <code>terraform { required_version = ">= 1.5.0" }</code> on three lines. <code>site/variables.tf</code>:</p>
<pre><code class="language-text">variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = optional(string) # empty means: the server's address
    ttl     = optional(number, 1)
    proxied = optional(bool, false)
  }))

  validation {
    condition     = alltrue([for r in var.records : contains(["A", "CNAME", "TXT"], r.type)])
    error_message = "This project only manages A, CNAME and TXT records."
  }
}

variable "bucket_name" {
  type    = string
  default = "sancau-photos"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$", var.bucket_name))
    error_message = "Bucket name: 3-63 characters, a-z, 0-9 and hyphen, no hyphen at either end."
  }
}</code></pre>
<p><code>site/records.auto.tfvars</code>:</p>
<pre><code class="language-text">records = {
  api = { name = "api", type = "A", proxied = true }
  www = { name = "www", type = "CNAME", content = "api.sancau.example", proxied = true }
  ssh = { name = "ssh", type = "A" }
  spf = { name = "@", type = "TXT", content = "&#92;"v=spf1 -all&#92;"", ttl = 3600 }
}</code></pre>
<p><code>site/main.tf</code>:</p>
<pre><code class="language-text"># Read what the platform owner publishes. Reading never changes it.
data "terraform_remote_state" "platform" {
  backend = "local"
  config = {
    path = "&#36;{path.module}/../platform/terraform.tfstate"
  }
}

locals {
  zone      = data.terraform_remote_state.platform.outputs.zone
  server_ip = data.terraform_remote_state.platform.outputs.server_ipv4

  records = {
    for key, r in var.records : key =&gt; {
      name    = r.name == "@" ? local.zone : "&#36;{r.name}.&#36;{local.zone}"
      type    = r.type
      content = r.content == null ? local.server_ip : r.content
      ttl     = r.ttl
      proxied = r.proxied
    }
  }
}

# Stand-in for cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each = local.records

  input = each.value

  lifecycle {
    precondition {
      condition     = !each.value.proxied || contains(["A", "CNAME"], each.value.type)
      error_message = "&#36;{each.key}: only A and CNAME records can be proxied here."
    }
    precondition {
      condition     = !each.value.proxied || each.value.ttl == 1
      error_message = "&#36;{each.key}: a proxied record has TTL Auto, write ttl = 1."
    }
    precondition {
      condition     = !each.value.proxied || !startswith(each.value.name, "ssh.")
      error_message = "&#36;{each.key}: SSH does not pass through the HTTP proxy."
    }
  }
}

# Stand-in for cloudflare_r2_bucket. A new name means a new, empty bucket.
resource "terraform_data" "photos" {
  input            = var.bucket_name
  triggers_replace = var.bucket_name

  lifecycle {
    prevent_destroy = true
  }
}

# A warning, not a stop.
check "apex_has_spf" {
  assert {
    condition = anytrue([
      for r in local.records : r.type == "TXT" &amp;&amp; r.name == local.zone &amp;&amp; strcontains(r.content, "v=spf1")
    ])
    error_message = "The zone has no SPF record: receivers are not told who may send its mail."
  }
}</code></pre>
<p><code>site/outputs.tf</code> and <code>site/moved.tf</code>:</p>
<pre><code class="language-text">output "records" {
  value = {
    for key, r in terraform_data.record :
    r.output.name =&gt; "&#36;{r.output.type} &#36;{r.output.content}&#36;{r.output.proxied ? " (proxied)" : ""}"
  }
}

moved {
  from = terraform_data.api
  to   = terraform_data.record["api"]
}

moved {
  from = terraform_data.www
  to   = terraform_data.record["www"]
}

moved {
  from = terraform_data.ssh
  to   = terraform_data.record["ssh"]
}</code></pre>
<p><code>map/ban-do.yml</code>:</p>
<pre><code class="language-yaml"># After this lab: the map says what is true today.
items:
  - { id: vm, layer: provision, owner: external, why: bought by hand and imported in chapter 6, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: dns-ssh, layer: provision, owner: terraform, desired: ssh name reaches the server directly }
  - { id: dns-spf, layer: provision, owner: terraform, desired: the zone says it sends no mail }
  - { id: bucket-photos, layer: provision, owner: terraform, desired: a private bucket for court photos }</code></pre>
<p>The PR 1 version is these same files without <code>validation</code>, <code>lifecycle</code> and <code>check</code>, with a tfvars that still has <code>ttl = 300</code>, SSH proxied, www not proxied and no spf.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>From the finished version (if you just destroyed, check that <code>prevent_destroy</code> is back to <code>true</code> and apply <code>site/</code> again), add <code>docs = { name = "docs", type = "CNAME", content = "api.sancau.example", proxied = true }</code>. Predict the summary line, then <code>plan -out=tfplan</code> and apply.</li>
<li>Add <code>ttl = 120</code> to <code>docs</code>, plan, read the error, then remove it.</li>
<li>Delete the whole <code>docs</code> line, plan into <code>tfplan</code>, pass it through <code>cham-plan.mjs</code>. After reading, apply (this deletion is intended).</li>
<li>Change the SPF content to <code>"&#92;"hello&#92;""</code> and plan. Is it blocked? Put it back.</li>
</ol>
<p><strong>Done when:</strong> step 1 prints <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; step 2 says <code>docs: a proxied record has TTL Auto, write ttl = 1.</code>; in step 3 the grader says <code>the plan destroys it</code>; in step 4 the plan still runs (<code>1 to change</code>) and only prints <code>Warning: Check block assertion failed</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Refactor</span><span class="v">Changing how code is written while the infrastructure stays the same.</span></div>
<div class="kv"><span class="k">Resource address</span><span class="v">The name Terraform uses to recognise an object, including its for_each key.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Declares that an old and a new address are the same object.</span></div>
<div class="kv"><span class="k">Guardrail</span><span class="v">An automatic rule that stops a wrong configuration from going further.</span></div>
<div class="kv"><span class="k">Negative test</span><span class="v">A test that passes when bad input is rejected.</span></div>
<div class="kv"><span class="k">Saved plan</span><span class="v">The file from -out; once state changes it is stale and refused.</span></div>
<div class="kv"><span class="k">External</span><span class="v">Something real that this code does not manage; the reason must be written down.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>fmt, validate, apply and even a clean plan do not tell you the configuration matches your intent.</li>
<li>A refactor is its own PR, and its goal is no create and no destroy.</li>
<li>Renaming a resource or a for_each key changes the address: without moved it becomes delete and create.</li>
<li>A guardrail is trustworthy only after you have watched it reject bad input.</li>
<li>prevent_destroy buys you time to think; it does not replace a backup.</li>
<li>A green grader can still let a mistake through: reading the plan is a human job.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in practice resource used here: input, output, triggers_replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">The -out, -destroy, -detailed-exitcode and -var-file options.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">JSON output format</span><span class="lc-sub">The planned_values, resource_changes and variables structure the grader reads.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Checks</span><span class="lc-sub">The check block only warns; the page compares it with preconditions.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Look up field names for the version you pin (this lab uses 5.30.0).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab.com, 31/01/2017</span><span class="lc-sub">The official postmortem: a backup you never restored does not count yet.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Lab chương 2 + Mốc dự án 2</span>
<h2>Apply xanh chưa có nghĩa là đúng: sửa một cấu hình viết vội qua bốn pull request mà không xoá nhầm thứ gì</h2>
<p class="lead">Bạn nhận một tệp Terraform chạy không lỗi nhưng sai nhiều chỗ. Việc của bạn: gộp mã lặp mà không xoá gì, dựng chốt chặn và chứng minh chốt có chặn thật, đọc plan trước từng lần apply. Cuối lab, bạn viết cấu hình Terraform đầu tiên cho đề tài của mình.</p>

<h3>Bối cảnh: "em dọn giúp tệp này"</h3>
<p>Đây là tình huống giả định, nối tiếp <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-lab">lab 1.6</a>. Bản đồ của server đặt sân cầu lông đã được duyệt: bản ghi DNS (tên miền trỏ đi đâu) thuộc về Terraform. Một bạn trong đội đã viết vội một tệp <code>main.tf</code> và apply được. Người hướng dẫn nói: "Nó chạy rồi đấy, nhưng anh chị không dám sửa. Em dọn giúp, đừng làm rớt bản ghi nào. Thêm một bucket (thùng chứa tệp) cho ảnh sân."</p>
<p>Liên tưởng đời thường: bạn được giao đi lại dây điện trong một căn nhà <em>đang có người ở</em>. Đi dây cho gọn là tốt, nhưng cắt nhầm một sợi là cả nhà mất điện. Vì vậy bạn đổi từng đoạn nhỏ, và trước mỗi lần đụng kéo thì nói rõ sợi nào sẽ bị cắt. <code>plan</code> chính là câu nói đó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản trên AWS</a>: <code>init</code> chuẩn bị, <code>plan</code> xem trước, <code>apply</code> làm thật, <code>destroy</code> gỡ. Lab này không giảng lại bốn lệnh đó và không cần AWS; nó luyện cái phần sau: sửa một cấu hình <em>đã apply</em> sao cho an toàn.</p></div>
<table><thead><tr><th>Đã học trong chương 2</th><th>Dùng lại ở đâu trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">2.1 — Rời AWS</a></td><td>Terraform lo phần quanh máy; mất tài nguyên khỏi state là chuyện lớn</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2 — HCL</a></td><td><code>map(object)</code>, <code>optional</code>, biểu thức <code>for</code>, bẫy gõ sai tên thuộc tính, <code>fmt</code> và <code>validate</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3 — Provider</a></td><td>Ghim phiên bản ở bản Cloudflare; token (chuỗi khoá truy cập) đi qua biến môi trường</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4 — Vòng đời</a></td><td>Đọc <code>~</code>, <code>-/+</code>, <code>-</code>; plan lưu ra tệp; <code>prevent_destroy</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5 — Cloudflare</a></td><td>Data source đọc thứ của người khác; proxied (đi qua proxy — trạm trung gian của Cloudflare) hay không; <code>precondition</code> và <code>check</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Khởi đầu</span><span class="lz-t">Apply xanh, chấm đỏ</span><span class="lz-d">Chạy tệp viết vội, rồi cho bộ chấm đọc plan của nó.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Gộp, không xoá</span><span class="lz-d">Ba khối chép tay thành một khối for_each.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Chốt chặn, rồi sửa</span><span class="lz-d">Cấu hình sai phải làm plan thất bại.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Thêm một bản ghi</span><span class="lz-d">Lưu plan, apply đúng tệp đó.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Từ chối và giải thích</span><span class="lz-d">Hai yêu cầu "chỉ đổi tên" nguy hiểm.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 2</span><span class="lz-t">Đề tài của bạn</span><span class="lz-d">Bản chạy được và bản Cloudflare.</span></div>
</div>
<p><strong>Pull request</strong> (PR — đề nghị gộp thay đổi để người khác xem trước) trong lab này là một commit kèm ghi chú ba dòng như lab 1.6: đổi gì, plan nói gì, quay lui ra sao.</p>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li>Chạy mã khởi đầu và ghi lại mọi vấn đề bộ chấm tìm ra, <em>trước khi</em> sửa.</li>
<li>PR 1: thay ba khối chép tay bằng một <code>terraform_data.record</code> dùng <code>for_each</code>, đọc dữ liệu từ biến có kiểu. Plan phải là <code>0 to destroy</code>. Gỡ biến mật khẩu.</li>
<li>PR 2: viết <code>validation</code>, <code>precondition</code>, <code>prevent_destroy</code> và một khối <code>check</code> để bốn đầu vào sai trong <code>bad/</code> đều bị từ chối. Rồi sửa ba bản ghi cho đúng.</li>
<li>PR 3: thêm bản ghi SPF (khai máy nào được gửi thư cho tên miền), apply đúng tệp plan đã xem.</li>
<li>PR 4: trả lời bằng plan thật cho hai yêu cầu: đổi tên bucket, và đổi khoá <code>ssh</code> thành <code>admin</code>.</li>
<li>Đóng lab: mọi mục bản đồ giao cho Terraform đều có tài nguyên, plan sạch, không tệp state hay plan nào lọt vào Git.</li>
</ol>
<p><strong>Giới hạn:</strong> không cần tài khoản cloud, không đụng tên miền thật. <code>terraform_data</code> là tài nguyên có sẵn trong Terraform, chỉ ghi giá trị vào state (sổ ghi chép của Terraform); ở đây nó đóng vai bản ghi DNS và bucket. Tên miền <code>sancau.example</code> và địa chỉ <code>203.0.113.40</code> là loại dành riêng cho tài liệu, không trỏ tới ai.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">platform/</span><span class="lz-v">Của "người khác": tên miền và máy chủ đã có sẵn, công bố qua output (giá trị đưa ra ngoài). Có state riêng.</span></div>
<div class="lz-layer"><span class="lz-k">data source</span><span class="lz-v">Cửa sổ chỉ đọc: site đọc tên miền và địa chỉ máy, không sửa được chúng.</span></div>
<div class="lz-layer"><span class="lz-k">site/</span><span class="lz-v">Của bạn: bản ghi DNS và bucket ảnh, state riêng. Mọi PR nằm ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">bộ chấm</span><span class="lz-v">cham-plan.mjs xét kết quả, thu-sai.mjs thử đầu vào sai, phu-ban-do.mjs so với bản đồ.</span></div>
</div>

<h3>Chuẩn bị</h3>
<p>Cần Node 22 trở lên, Git, và Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Trên Windows dùng WSL hoặc Git Bash. Output trong bài chạy ở bản sau; bản mới hơn có thể in khác đôi chút.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p lab2/platform lab2/site lab2/bad lab2/map &amp;&amp; cd lab2
git init -b main
printf '%s&#92;n' '.terraform/' '*.tfstate' '*.tfstate.*' 'tfplan' '*.tfplan' 'plan.json' &gt; .gitignore
npm init -y &amp;&amp; npm install js-yaml@4
printf '%s&#92;n' 'node_modules/' &gt;&gt; .gitignore</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài gói npm) — trên máy bạn, cần thấy:</strong> thư mục <code>node_modules/js-yaml</code> và hai tệp <code>package.json</code>, <code>package-lock.json</code>. Đạt khi: <code>git status</code> không liệt kê <code>node_modules/</code>.</p></div>

<h3>Mã khởi đầu: phần của người khác và phần viết vội</h3>
<p>Lưu <code>platform/main.tf</code>:</p>
<pre><code class="language-text"># Của "người khác": tên miền và máy chủ đã có trước khi bạn viết code.
resource "terraform_data" "platform" {
  input = {
    zone        = "sancau.example"
    server_ipv4 = "203.0.113.40"
  }
}

output "zone" {
  value = terraform_data.platform.output.zone
}

output "server_ipv4" {
  value = terraform_data.platform.output.server_ipv4
}</code></pre>
<p>Lưu <code>site/main.tf</code>. Giữ nguyên cả những chỗ trông kỳ:</p>
<pre><code class="language-text"># Viết vội. Apply không báo một lỗi nào.
variable "db_password" {
  default = "demo-only-not-a-real-password"
}

resource "terraform_data" "api" {
  input = {
    name = "api.sancau.example"
    type = "A"
    content = "203.0.113.40"
    ttl = 300
    proxied = true
  }
}

resource "terraform_data" "www" {
  input = {
    name = "www.sancau.example"
    type = "CNAME"
    content = "api.sancau.example"
    ttl = 1
    proxed = true
  }
}

resource "terraform_data" "ssh" {
  input = {
    name = "ssh.sancau.example"
    type = "A"
    content = "203.0.113.40"
    ttl = 1
    proxied = true
  }
}

resource "terraform_data" "photos" {
  input            = "sancau-photos"
  triggers_replace = "sancau-photos"
}</code></pre>
<p>Dựng nền trước, rồi dựng site:</p>
<pre><code class="language-bash">cd platform &amp;&amp; terraform init &amp;&amp; terraform apply     # gõ yes
cd ../site &amp;&amp; terraform fmt -check ; terraform init &amp;&amp; terraform validate
terraform apply                                       # gõ yes</code></pre>
<div class="out">$ terraform fmt -check
main.tf
[exit 3]
…
$ terraform validate
Success! The configuration is valid.
…
  # terraform_data.www will be created
  + resource "terraform_data" "www" {
      + id     = (known after apply)
      + input  = {
          + content = "api.sancau.example"
          + name    = "www.sancau.example"
          + proxed  = true
          + ttl     = 1
          + type    = "CNAME"
        }
      + output = (known after apply)
    }

Plan: 4 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.</div>
<p><code>fmt -check</code> chỉ chê trình bày (mã thoát 3, in tên tệp cần sửa). <code>validate</code> nói hợp lệ. Apply tạo đủ bốn thứ. Chạy plan lần nữa còn sạch bong:</p>
<div class="out">No changes. Your infrastructure matches the configuration.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "No changes" nghĩa là hạ tầng đúng.</strong> Nó chỉ nghĩa là thứ đã apply <em>khớp với mã</em>. Mã sai thì hạ tầng sai theo, và plan vẫn sạch. Cách tránh: kiểm kết quả bằng luật riêng (bộ chấm dưới đây, hoặc <code>precondition</code>), đừng coi plan sạch là lời khen.</p></div>

<h3>Bộ chấm: máy đọc plan thay mắt bạn</h3>
<p>Hai tệp này được cho sẵn, bạn không phải viết. Lưu <code>cham-plan.mjs</code> ở thư mục <code>lab2/</code>:</p>
<pre><code class="language-javascript">// Bộ chấm của lab. Đọc JSON của plan đã lưu và xét KẾT QUẢ bạn sắp apply.
// Cách dùng: terraform plan -out=tfplan &amp;&amp; terraform show -json tfplan &gt; plan.json &amp;&amp; node ../cham-plan.mjs plan.json
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const planned = plan.planned_values.root_module.resources ?? [];
const changes = plan.resource_changes ?? [];
const KNOWN = ['name', 'type', 'content', 'ttl', 'proxied'];
const problems = [];

for (const c of changes) {
  if (c.change.actions.includes('delete')) problems.push(&#96;&#36;{c.address}: the plan destroys it&#96;);
}

for (const r of planned) {
  if (r.name === 'photos') continue;
  if (r.name !== 'record') {
    problems.push(&#96;&#36;{r.address}: copy-pasted resource, expected terraform_data.record["..."]&#96;);
  }
  const v = r.values.input;
  for (const key of Object.keys(v)) {
    if (!KNOWN.includes(key)) problems.push(&#96;&#36;{r.address}: unknown field "&#36;{key}" (typo?)&#96;);
  }
  if (v.proxied &amp;&amp; v.ttl !== 1) problems.push(&#96;&#36;{r.address}: proxied but ttl = &#36;{v.ttl}&#96;);
  if (v.proxied &amp;&amp; v.name.startsWith('ssh.')) problems.push(&#96;&#36;{r.address}: SSH behind the HTTP proxy&#96;);
}

if (!planned.some((r) =&gt; r.name === 'photos')) problems.push('terraform_data.photos is missing');

for (const [name, v] of Object.entries(plan.variables ?? {})) {
  if (/password|secret|token/i.test(name)) problems.push(&#96;variable "&#36;{name}": value is readable in plan.json (&#36;{String(v.value).length} characters)&#96;);
}

for (const p of problems) console.log(&#96;✗ &#36;{p}&#96;);
console.log(problems.length ? &#96;NOT YET: &#36;{problems.length} problem(s)&#96; : &#96;OK: &#36;{planned.length} resources, nothing destroyed, no known problem&#96;);
process.exitCode = problems.length ? 2 : 0;</code></pre>
<p>Nó đọc <strong>JSON của plan</strong> (<code>terraform show -json</code> đổi tệp plan nhị phân thành dữ liệu máy đọc được). Chạy trên mã khởi đầu, đứng trong <code>site/</code>:</p>
<pre><code class="language-bash">terraform plan -out=tfplan
terraform show -json tfplan &gt; plan.json
node ../cham-plan.mjs plan.json
jq -r '.variables.db_password.value' plan.json     # nếu máy có jq</code></pre>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../cham-plan.mjs plan.json
✗ terraform_data.api: copy-pasted resource, expected terraform_data.record["..."]
✗ terraform_data.api: proxied but ttl = 300
✗ terraform_data.ssh: copy-pasted resource, expected terraform_data.record["..."]
✗ terraform_data.ssh: SSH behind the HTTP proxy
✗ terraform_data.www: copy-pasted resource, expected terraform_data.record["..."]
✗ terraform_data.www: unknown field "proxed" (typo?)
✗ variable "db_password": value is readable in plan.json (29 characters)
NOT YET: 7 problem(s)
[exit 2]
$ jq -r '.variables.db_password.value' plan.json
demo-only-not-a-real-password</div>
<p>Bảy vấn đề trong một cấu hình "chạy được". Đáng chú ý nhất:</p>
<table><thead><tr><th>Dòng báo</th><th>Vì sao Terraform không tự bắt</th><th>Với DNS thật</th></tr></thead><tbody>
<tr><td><code>unknown field "proxed"</code></td><td><code>input</code> của <code>terraform_data</code> nhận mọi hình dạng</td><td>Bản ghi www không đi qua proxy như bạn tưởng</td></tr>
<tr><td><code>SSH behind the HTTP proxy</code></td><td><code>true</code> là giá trị hợp lệ</td><td>Không SSH được bằng tên đó</td></tr>
<tr><td><code>value is readable in plan.json</code></td><td>Plan lưu cả giá trị biến, kể cả biến không dùng</td><td>Ai nhặt được tệp là đọc được mật khẩu</td></tr>
</tbody></table>
<p>Mật khẩu ở đây là chuỗi giả. Với mật khẩu thật, nhớ thêm: xoá dòng đó khỏi tệp <strong>không</strong> xoá nó khỏi lịch sử Git; đã commit thì phải đổi mật khẩu.</p>
<p>Giờ cho sẵn bốn đầu vào sai. Mỗi tệp một lỗi, lưu trong <code>bad/</code>:</p>
<pre><code class="language-text"># bad/ssh-proxied.tfvars
records = {
  ssh = { name = "ssh", type = "A", proxied = true }
}

# bad/ttl.tfvars
records = {
  api = { name = "api", type = "A", proxied = true, ttl = 300 }
}

# bad/type.tfvars
records = {
  mail = { name = "@", type = "MX", content = "mail.sancau.example" }
}

# bad/bucket.tfvars
bucket_name = "SanCau_Photos"</code></pre>
<p>Và trình thử, lưu <code>thu-sai.mjs</code>. Ý tưởng gọi là <strong>kiểm ngược</strong> (negative test): đưa đầu vào sai vào, bài thử đạt khi Terraform <em>từ chối</em>.</p>
<pre><code class="language-javascript">// Kiểm ngược: mỗi tệp trong ../bad phải làm "terraform plan" THẤT BẠI.
// Chạy khi đang đứng trong thư mục site: node ../thu-sai.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const expected = {
  'bucket.tfvars': 'Bucket name',
  'ssh-proxied.tfvars': 'SSH does not pass',
  'ttl.tfvars': 'TTL Auto',
  'type.tfvars': 'only manages A, CNAME and TXT',
};
let failed = 0;

for (const file of fs.readdirSync('../bad').sort()) {
  const r = spawnSync('terraform', ['plan', '-no-color', &#96;-var-file=../bad/&#36;{file}&#96;], { encoding: 'utf8' });
  // Terraform tự xuống dòng câu dài, nên nối dòng lại rồi mới tìm.
  const text = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.replace(/&#92;s+/g, ' ');
  const ok = r.status === 1 &amp;&amp; text.includes(expected[file]);
  if (!ok) failed += 1;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{file.padEnd(20)} plan exit &#36;{r.status}, expected message: "&#36;{expected[file]}"&#96;);
}

console.log(failed ? &#96;&#36;{failed} guardrail(s) missing&#96; : 'all guardrails fire');
process.exitCode = failed ? 1 : 0;</code></pre>
<p>Cuối cùng là bản đồ nháp <code>map/ban-do-nhap.yml</code> và trình so bản đồ với state, <code>phu-ban-do.mjs</code>:</p>
<pre><code class="language-yaml"># Bản nháp: phần lab 1.6 giao cho Terraform, thêm ssh, SPF và bucket ảnh.
items:
  - { id: vm, layer: provision, owner: terraform, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: dns-ssh, layer: provision, owner: terraform, desired: ssh name reaches the server directly }
  - { id: dns-spf, layer: provision, owner: terraform, desired: the zone says it sends no mail }
  - { id: bucket-photos, layer: provision, owner: terraform, desired: a private bucket for court photos }</code></pre>
<pre><code class="language-javascript">// Mục nào bản đồ giao cho Terraform cũng đã có tài nguyên trong state chưa?
// Cách dùng (đứng trong thư mục site): terraform state list | node ../phu-ban-do.mjs ../map/ban-do.yml
import fs from 'node:fs';
import yaml from 'js-yaml';

const items = yaml.load(fs.readFileSync(process.argv[2], 'utf8')).items;
const state = fs.readFileSync(0, 'utf8').split('&#92;n');
let missing = 0;

for (const item of items.filter((i) =&gt; i.owner === 'terraform')) {
  // Quy ước của lab: id "dns-api" trong bản đồ là record["api"], "bucket-photos" là photos.
  const [kind, key] = item.id.split('-');
  const address = kind === 'dns' ? &#96;terraform_data.record["&#36;{key}"]&#96; : kind === 'bucket' ? &#96;terraform_data.&#36;{key}&#96; : null;
  const found = address !== null &amp;&amp; state.includes(address);
  if (!found) missing += 1;
  console.log(&#96;&#36;{found ? 'ok     ' : 'MISSING'} &#36;{item.id.padEnd(14)} &#36;{found ? address : 'no resource in state'}&#96;);
}

console.log(missing ? &#96;&#36;{missing} item(s) of the map are not covered&#96; : 'the map and the code agree');
process.exitCode = missing ? 1 : 0;</code></pre>
<p>Xong thì commit mã khởi đầu từ <code>lab2/</code> (<code>git add -A &amp;&amp; git commit -m "starter"</code>) rồi chạy <code>git ls-files</code>: không được thấy tệp state, <code>tfplan</code> hay <code>plan.json</code>.</p>

<h3>PR 1 — gộp ba khối thành một, không xoá gì</h3>
<p>Quy tắc của một PR <strong>refactor</strong> (sắp xếp lại mã mà không đổi hành vi): hạ tầng không đổi. Việc của bạn trong <code>site/</code>:</p>
<ul>
<li>Biến <code>records</code> kiểu <code>map(object)</code> với <code>name</code>, <code>type</code>, <code>content</code> (tuỳ chọn, bỏ trống thì lấy địa chỉ máy), <code>ttl</code> (mặc định 1), <code>proxied</code> (mặc định false).</li>
<li>Giá trị đặt trong <code>records.auto.tfvars</code> (tệp biến được nạp tự động). Chép <em>đúng sự thật hôm nay</em>, kể cả <code>ttl = 300</code> và SSH đang proxied. Chưa sửa lỗi ở PR này.</li>
<li>Đọc tên miền và địa chỉ máy bằng <code>data "terraform_remote_state"</code> trỏ tới state của <code>platform/</code>.</li>
<li>Một <code>resource "terraform_data" "record"</code> có <code>for_each</code> (tạo một tài nguyên cho mỗi khoá của map). Bucket đổi gì cũng được, miễn địa chỉ vẫn là <code>terraform_data.photos</code>.</li>
<li>Không còn biến <code>db_password</code>: bản đồ đã giao mật khẩu cho người đặt, không phải Terraform.</li>
</ul>
<p>Viết xong, plan thử. Gần như chắc bạn thấy cảnh này:</p>
<div class="out">  # terraform_data.api will be destroyed
  # (because terraform_data.api is not in configuration)
…
Plan: 3 to add, 0 to change, 3 to destroy.</div>
<p>Với Terraform, <strong>địa chỉ</strong> (<code>terraform_data.api</code>) là chứng minh thư của tài nguyên. Địa chỉ cũ biến mất nghĩa là "xoá"; địa chỉ mới nghĩa là "tạo". Hai địa chỉ này độc lập với nhau, nên Terraform không hứa xoá xong rồi mới tạo: hai việc có thể chạy song song hoặc theo thứ tự ngược. Với DNS thật, thứ tự không được bảo đảm: có thể có lúc tên không phân giải được, hoặc lệnh tạo bị API từ chối vì bản ghi cũ còn đó, để lại apply dở dang. <strong>Đừng apply.</strong> Dùng khối <code>moved</code> để nói "hai địa chỉ này là một vật" (đã gặp ở lab 1.6; học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>). Plan đúng phải trông thế này:</p>
<div class="out">  # terraform_data.api has moved to terraform_data.record["api"]
    resource "terraform_data" "record" {
        id     = "9fadb89b-a9bd-831c-d0ca-be15e6f52554"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.ssh has moved to terraform_data.record["ssh"]
    resource "terraform_data" "record" {
        id     = "0893a498-bb4f-134d-f5b1-f035bdd5b6dc"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record["www"] will be updated in-place
  # (moved from terraform_data.www)
  ~ resource "terraform_data" "record" {
        id     = "3737f3f2-1c86-b241-b693-575ace90bc06"
      ~ input  = {
            name    = "www.sancau.example"
          - proxed  = true
          + proxied = false
            # (3 unchanged attributes hidden)
        }
      ~ output = {
          - content = "api.sancau.example"
          - name    = "www.sancau.example"
          - proxed  = true
          - ttl     = 1
          - type    = "CNAME"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Hai bản ghi chỉ đổi địa chỉ. Bản ghi www có <code>~</code>: refactor vừa <em>lộ ra</em> lỗi gõ <code>proxed</code>. Trường lạ biến mất, và <code>proxied = false</code> là điều vẫn đúng từ trước tới giờ. Giờ đi hết một vòng: lưu plan, chấm, apply, commit.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Plan ra tệp</span><span class="lz-d">Đọc từng dấu và dòng tổng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chấm</span><span class="lz-d">Đổi tệp plan sang JSON cho bộ chấm đọc.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Apply</span><span class="lz-d">Đúng tệp vừa đọc; Terraform không hỏi yes nữa.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Commit</span><span class="lz-d">Chốt PR trước khi sang việc khác.</span></div>
</div>
<p>Đứng trong <code>site/</code>, chạy <em>từng dòng</em> và đọc kết quả rồi mới chạy dòng kế:</p>
<pre><code class="language-bash">terraform plan -out=tfplan                  # 1. đọc kỹ; còn dòng xoá thì dừng
terraform show -json tfplan &gt; plan.json     # 2. đổi plan sang JSON
node ../cham-plan.mjs plan.json             #    chấm kết quả sắp apply
terraform apply tfplan                      # 3. apply đúng tệp đó
git add -A &amp;&amp; git commit -m "PR 1: one for_each instead of three copies"   # 4</code></pre>
<p>Các PR sau lặp lại vòng này với thông điệp commit riêng (PR 4 là ngoại lệ: chỉ plan, không apply). Ở PR 1, bộ chấm vẫn báo lỗi và thoát với mã khác 0. Đó là điều đã tính trước:</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../cham-plan.mjs plan.json
✗ terraform_data.record["api"]: proxied but ttl = 300
✗ terraform_data.record["ssh"]: SSH behind the HTTP proxy
NOT YET: 2 problem(s)
[exit 2]
…
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</div>
<p>Còn hai vấn đề, và đó là đúng kế hoạch: chúng thuộc PR 2. Đừng trộn refactor với sửa hành vi trong một PR, vì người review (người xem duyệt) không biết dấu <code>~</code> nào là cố ý. Commit PR 1 rồi mới đi tiếp.</p>

<h3>PR 2 — dựng chốt chặn trước, sửa giá trị sau</h3>
<p>Trước khi viết chốt, chạy <code>node ../thu-sai.mjs</code> trong <code>site/</code>. Bài thử phải <em>đỏ</em> trước khi bạn làm nó xanh:</p>
<div class="out">$ node ../thu-sai.mjs
FAIL  bucket.tfvars        plan exit 0, expected message: "Bucket name"
FAIL  ssh-proxied.tfvars   plan exit 0, expected message: "SSH does not pass"
FAIL  ttl.tfvars           plan exit 0, expected message: "TTL Auto"
FAIL  type.tfvars          plan exit 0, expected message: "only manages A, CNAME and TXT"
4 guardrail(s) missing
[exit 1]</div>
<p>Bốn đầu vào sai đều lọt. Bốn loại chốt bạn có (đã gặp ở bài 2.4 và 2.5):</p>
<div class="kv-grid">
<div class="kv"><span class="k">validation (kiểm biến)</span><span class="v">Nằm trong khối variable. Đầu vào sai thì plan thất bại.</span></div>
<div class="kv"><span class="k">precondition (điều kiện trước)</span><span class="v">Nằm trong lifecycle của tài nguyên, thấy được giá trị đã tính. Sai thì plan thất bại.</span></div>
<div class="kv"><span class="k">check (kiểm cảnh báo)</span><span class="v">Khối riêng. Sai thì chỉ in Warning, vẫn apply được.</span></div>
<div class="kv"><span class="k">prevent_destroy (chống xoá)</span><span class="v">Plan nào định huỷ tài nguyên đó thì báo lỗi.</span></div>
</div>
<p>Viết xong chốt nhưng <em>chưa</em> sửa giá trị, plan phải chỉ đúng hai bản ghi sai (số dòng trong tệp của bạn sẽ khác):</p>
<div class="out">Error: Resource precondition failed

  on main.tf line 36, in resource "terraform_data" "record":
  36:       condition     = !each.value.proxied || each.value.ttl == 1
    ├────────────────
    │ each.value.proxied is true
    │ each.value.ttl is 300

api: a proxied record has TTL Auto, write ttl = 1.
…
  40:       condition     = !each.value.proxied || !startswith(each.value.name, "ssh.")
    ├────────────────
    │ each.value.name is "ssh.sancau.example"
    │ each.value.proxied is true

ssh: SSH does not pass through the HTTP proxy.</div>
<p>Giờ sửa ba giá trị: bỏ <code>ttl = 300</code> của api, bỏ <code>proxied</code> của ssh, bật <code>proxied</code> cho www (đây là điều tác giả muốn khi gõ <code>proxed</code>).</p>
<div class="out">  # terraform_data.record["api"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "9fadb89b-a9bd-831c-d0ca-be15e6f52554"
      ~ input  = {
            name    = "api.sancau.example"
          ~ ttl     = 300 -&gt; 1
…
  # terraform_data.record["ssh"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "0893a498-bb4f-134d-f5b1-f035bdd5b6dc"
      ~ input  = {
            name    = "ssh.sancau.example"
          ~ proxied = true -&gt; false
…
  # terraform_data.record["www"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "3737f3f2-1c86-b241-b693-575ace90bc06"
      ~ input  = {
            name    = "www.sancau.example"
          ~ proxied = false -&gt; true
…
Plan: 0 to add, 3 to change, 0 to destroy.
…
Warning: Check block assertion failed
…
The zone has no SPF record: receivers are not told who may send its mail.</div>
<p>Cảnh báo SPF là khối <code>check</code> đang làm việc: nó nhắc, không chặn. Apply, rồi thử ngược lại:</p>
<div class="out">$ node ../thu-sai.mjs
PASS  bucket.tfvars        plan exit 1, expected message: "Bucket name"
PASS  ssh-proxied.tfvars   plan exit 1, expected message: "SSH does not pass"
PASS  ttl.tfvars           plan exit 1, expected message: "TTL Auto"
PASS  type.tfvars          plan exit 1, expected message: "only manages A, CNAME and TXT"
all guardrails fire</div>
<p>Thứ tự lệnh vẫn là vòng của PR 1: <code>plan -out=tfplan</code>, <code>show -json</code>, bộ chấm, <code>apply tfplan</code>, rồi <code>git add -A &amp;&amp; git commit -m "PR 2: guardrails, then fix the three records"</code>.</p>

<h3>PR 3 — thêm một bản ghi, apply đúng thứ đã xem</h3>
<p>Thêm bản ghi <code>spf</code>: tên <code>@</code> (chính tên miền), loại TXT, nội dung <code>"v=spf1 -all"</code> nghĩa là "tên miền này không gửi thư từ máy nào cả". Nội dung TXT có cặp ngoặc kép bên trong, nên trong HCL phải viết <code>&#92;"</code>. SPF một mình chưa chống được hết thư giả mạo (còn DKIM và DMARC), nhưng đó không thuộc lab này.</p>
<div class="out">  # terraform_data.record["spf"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "&#92;"v=spf1 -all&#92;""
          + name    = "sancau.example"
          + proxied = false
          + ttl     = 3600
          + type    = "TXT"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…
$ terraform show -json tfplan &gt; plan.json
$ node ../cham-plan.mjs plan.json
OK: 5 resources, nothing destroyed, no known problem</div>
<p>Apply tệp <code>tfplan</code>, rồi thử apply <em>chính tệp đó lần nữa</em>:</p>
<div class="out">Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…
Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
[exit 1]</div>
<p>Tệp plan là vé dùng một lần: state đã đổi sau khi plan được tạo, nên Terraform từ chối. Trong đội, điều này chặn được chuyện bạn apply một bản dự toán đã cũ vì đồng nghiệp vừa apply trước (khi cả đội dùng chung một state). Commit PR 3 (<code>git add -A &amp;&amp; git commit -m "PR 3: SPF record"</code>) <em>trước khi</em> sang PR 4, vì PR 4 sẽ bỏ các thay đổi chưa commit.</p>
<div class="note-ct"><p>Cùng một ý, từ chính cuongthai.com: ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, và 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt mã commit ngay lúc bắt đầu và chỉ đẩy đúng mã đó. Tệp plan là cách Terraform "chốt" thứ đã được xem.</p></div>

<h3>PR 4 — hai yêu cầu "chỉ đổi tên thôi mà"</h3>
<p><strong>Yêu cầu A:</strong> "Đổi bucket thành <code>sancau-photos-lab</code> cho khớp tên môi trường." Thử mà không sửa tệp nào: <code>-var</code> đặt giá trị cho một biến, chỉ trong lần chạy này. Đứng trong <code>site/</code>:</p>
<pre><code class="language-bash">terraform plan -var="bucket_name=sancau-photos-lab"</code></pre>
<p>Plan dừng với lỗi:</p>
<div class="out">Error: Instance cannot be destroyed

  on main.tf line 47:
  47: resource "terraform_data" "photos" {

Resource terraform_data.photos has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Đổi tên bucket nghĩa là <em>tạo bucket mới rỗng và xoá bucket cũ</em>. <code>prevent_destroy</code> chặn lại. Thông báo gợi ý <code>-target</code> hoặc tắt chốt; đừng làm theo khi chưa trả lời được ảnh cũ đi đâu. Câu trả lời cho người yêu cầu: "Đây không phải đổi tên. Muốn vậy phải tạo bucket thứ hai, chép dữ liệu, kiểm, chuyển ứng dụng, rồi mới bỏ bucket cũ." Chốt này cũng không phải bản sao lưu. Biên bản sự cố của GitLab.com ngày 31/01/2017 cho thấy sau khi xoá nhầm dữ liệu, nhiều cơ chế sao lưu không chạy được như tưởng: chỉ bản phục hồi đã thử mới đáng tin.</p>
<p><strong>Yêu cầu B:</strong> "Đổi khoá <code>ssh</code> thành <code>admin</code> cho dễ hiểu." Tên miền con vẫn là <code>ssh</code>, chỉ khoá trong map đổi. Trong <code>records.auto.tfvars</code>, đổi <code>ssh = {</code> thành <code>admin = {</code> (giữ nguyên phần trong ngoặc), rồi chạy <code>terraform plan</code>:</p>
<div class="out">  # terraform_data.record["admin"] will be created
…
  # terraform_data.record["ssh"] will be destroyed
  # (because key ["ssh"] is not in for_each map)
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Khoá của <code>for_each</code> nằm trong địa chỉ, nên đổi khoá là đổi chứng minh thư. Thêm một khối <code>moved</code> nữa vào cuối <code>moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.record["ssh"]
  to   = terraform_data.record["admin"]
}</code></pre>
<p>Chạy <code>terraform plan</code> lần nữa:</p>
<div class="out">  # terraform_data.record["ssh"] has moved to terraform_data.record["admin"]
    resource "terraform_data" "record" {
        id     = "0893a498-bb4f-134d-f5b1-f035bdd5b6dc"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>Trong lab, <strong>đừng apply</strong>: trình so bản đồ đang chờ khoá <code>ssh</code>. Trả mã về (lệnh <code>git restore</code> dưới đây bỏ mọi thay đổi chưa commit trong <code>site/</code>, nên đọc <code>git status</code> trước). PR 4 của bạn là một ghi chú: kết luận cho A và B, kèm hai đoạn plan làm bằng chứng. Ghi chú nằm trong thông điệp của một commit rỗng (không đổi tệp nào). Vẫn đứng trong <code>site/</code>:</p>
<pre><code class="language-bash">git status                 # xem sắp bỏ những gì
git restore .              # dấu chấm = thư mục đang đứng (site/)
git commit --allow-empty   # trình soạn thảo mở ra: viết kết luận A, B và dán hai đoạn plan</code></pre>

<h3>Đóng lab: đồ thị, bản đồ, plan sạch, dọn dẹp</h3>
<pre><code class="language-bash">terraform plan -detailed-exitcode ; echo $?    # 0 = sạch, 2 = còn thay đổi, 1 = lỗi
terraform state list
terraform graph
terraform state list | node ../phu-ban-do.mjs ../map/ban-do-nhap.yml</code></pre>
<div class="out">No changes. Your infrastructure matches the configuration.
…
$ terraform state list
data.terraform_remote_state.platform
terraform_data.photos
terraform_data.record["api"]
terraform_data.record["spf"]
terraform_data.record["ssh"]
terraform_data.record["www"]</div>
<p><code>terraform graph</code> in ra quan hệ phụ thuộc. Đọc mũi tên là "bên trái cần bên phải". Đây là vài cạnh từ bản 1.5.7 (bản mới hơn mặc định vẽ gọn hơn nhiều):</p>
<div class="out">		"[root] local.records (expand)" -&gt; "[root] local.server_ip (expand)"
		"[root] local.records (expand)" -&gt; "[root] local.zone (expand)"
		"[root] local.records (expand)" -&gt; "[root] var.records"
		"[root] local.server_ip (expand)" -&gt; "[root] data.terraform_remote_state.platform (expand)"
		"[root] local.zone (expand)" -&gt; "[root] data.terraform_remote_state.platform (expand)"
…
		"[root] terraform_data.record (expand)" -&gt; "[root] local.records (expand)"</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">data.terraform_remote_state.platform</div><div class="lz-nsub">Đọc trước tiên: tên miền và địa chỉ máy.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">local.zone, local.server_ip → local.records</div><div class="lz-nsub">Ghép với var.records thành danh sách đã tính xong.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.record</div><div class="lz-nsub">Chỉ làm được khi local.records đã có.</div></div></div>
<div class="lz-node"><span class="lz-badge">∥</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.photos</div><div class="lz-nsub">Chỉ cần var.bucket_name, không chờ nhánh bản ghi.</div></div></div>
</div>
<p>Giờ so với bản đồ nháp:</p>
<div class="out">$ terraform state list | node ../phu-ban-do.mjs ../map/ban-do-nhap.yml
MISSING vm             no resource in state
ok      dns-api        terraform_data.record["api"]
ok      dns-www        terraform_data.record["www"]
ok      dns-ssh        terraform_data.record["ssh"]
ok      dns-spf        terraform_data.record["spf"]
ok      bucket-photos  terraform_data.photos
1 item(s) of the map are not covered
[exit 1]</div>
<p>Bản đồ nói máy chủ thuộc Terraform, nhưng bạn chưa viết nó: máy được mua tay. Có hai cách trung thực: viết tài nguyên cho nó (cần <code>import</code> — nhận quản một thứ đã có, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>), hoặc sửa bản đồ thành <code>external</code> kèm lý do. Chọn cách hai, lưu thành <code>map/ban-do.yml</code>, rồi chạy lại:</p>
<div class="out">$ terraform state list | node ../phu-ban-do.mjs ../map/ban-do.yml
ok      dns-api        terraform_data.record["api"]
ok      dns-www        terraform_data.record["www"]
ok      dns-ssh        terraform_data.record["ssh"]
ok      dns-spf        terraform_data.record["spf"]
ok      bucket-photos  terraform_data.photos
the map and the code agree</div>
<p>Commit, và kiểm lịch sử. Các dòng <code>!!</code> là tệp bị <code>.gitignore</code> bỏ qua; mã commit trên máy bạn sẽ khác. Bản chạy mẫu không tạo commit ghi chú PR 4; log của bạn sẽ có thêm commit đó, nằm giữa <code>map: …</code> (trên) và <code>PR 3: SPF record</code> (dưới), với thông điệp bạn tự viết.</p>
<div class="out">$ git add -A
$ git commit -q -m "map: the server stays external for now"
$ git log --oneline
8204c32 map: the server stays external for now
d1d6c4c PR 3: SPF record
c915183 PR 2: guardrails, then fix the three records
679e1aa PR 1: one for_each instead of three copies
5de9bff starter: hand-copied records
$ git status --short --ignored
!! platform/terraform.tfstate
!! site/plan.json
!! site/terraform.tfstate
!! site/terraform.tfstate.backup
!! site/tfplan</div>
<p>Cuối cùng, xem trước việc dọn. <code>plan -destroy</code> liệt kê bốn bản ghi rồi dừng ở bucket:</p>
<div class="out">Plan: 0 to add, 0 to change, 4 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 47:
  47: resource "terraform_data" "photos" {

Resource terraform_data.photos has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Đây là bucket giả nên được phép gỡ chốt: đổi <code>prevent_destroy</code> thành <code>false</code>, chạy <code>terraform destroy</code>, rồi trả mã về bằng <code>git restore main.tf</code>. State của <code>platform/</code> vẫn nguyên, vì site chỉ <em>đọc</em> nó:</p>
<div class="out">Destroy complete! Resources: 5 destroyed.
$ terraform state list
terraform_data.platform</div>

<h3>Gợi ý — đọc từng bậc một</h3>
<p>Tự làm ít nhất 30 phút. Kẹt mới đọc bậc 1, vẫn kẹt mới đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: sau khi đổi, <em>giá trị</em> đi vào <code>input</code> phải giống hệt giá trị cũ. Địa chỉ đổi thì phải khai báo.</li>
<li>PR 2: với mỗi tệp trong <code>bad/</code>, hỏi "lỗi này nhìn thấy được từ biến, hay phải chờ giá trị đã ghép?".</li>
<li>PR 4: hỏi "vật thật nào biến mất?", đừng hỏi "mã đổi mấy dòng?".</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li><code>optional(string)</code> không có mặc định cho giá trị <code>null</code>; kiểm bằng <code>r.content == null ? … : …</code>.</li>
<li>Tên đầy đủ: <code>"&#36;{r.name}.&#36;{local.zone}"</code>, trừ khi tên là <code>@</code>.</li>
<li>Loại bản ghi và tên bucket kiểm bằng <code>validation</code> (<code>alltrue</code>, <code>contains</code>, <code>can(regex(...))</code>). TTL và SSH kiểm bằng <code>precondition</code>.</li>
<li>Bucket: <code>triggers_replace = var.bucket_name</code> để "đổi tên là thay mới" giống bucket thật.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Khối chuyển địa chỉ: <code>moved { from = terraform_data.api  to = terraform_data.record["api"] }</code>, mỗi đối số một dòng.</li>
<li>Điều kiện "nếu proxied thì TTL là 1" viết là <code>!each.value.proxied || each.value.ttl == 1</code>.</li>
<li>Khối <code>check</code>: <code>anytrue</code> trên <code>local.records</code>, tìm một TXT ở tên gốc có chuỗi <code>v=spf1</code> (hàm <code>strcontains</code>).</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>PR 1 gộp bằng for_each, 0 destroy, giải thích được dấu <code>~</code> của www</td><td>Đoạn plan trong ghi chú PR</td><td>2</td></tr>
<tr><td>Bốn chốt chặn hoạt động</td><td><code>node ../thu-sai.mjs</code> in <code>all guardrails fire</code></td><td>2</td></tr>
<tr><td>Ba bản ghi đúng</td><td><code>cham-plan.mjs</code> in dòng bắt đầu bằng <code>OK:</code></td><td>2</td></tr>
<tr><td>PR 3 apply từ tệp plan; nói được vì sao tệp cũ bị từ chối</td><td>Hỏi miệng</td><td>1</td></tr>
<tr><td>PR 4: kết luận A và B kèm plan, không apply gì nguy hiểm</td><td>Ghi chú PR</td><td>1</td></tr>
<tr><td>Bản đồ và code khớp</td><td><code>phu-ban-do.mjs</code> thoát mã 0</td><td>1</td></tr>
<tr><td>Lịch sử sạch, mỗi PR đủ ba dòng</td><td><code>git log</code>, <code>git ls-files</code></td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm là đạt. Commit tệp state, tệp plan hoặc bí mật thì làm lại phần đó, bất kể tổng điểm.</p>

<h3>🚀 Thử thách thêm</h3>
<p><strong>1. Bộ chấm cũng có lỗ.</strong> Thêm <code>shop = { name = "shop", type = "CNAME" }</code> và quên <code>content</code>:</p>
<div class="out">  # terraform_data.record["shop"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "203.0.113.40"
          + name    = "shop.sancau.example"
          + proxied = false
          + ttl     = 1
          + type    = "CNAME"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…
$ node ../cham-plan.mjs plan.json
OK: 6 resources, nothing destroyed, no known problem</div>
<p>Một CNAME (bản ghi trỏ tên này sang <em>tên khác</em>) lại mang địa chỉ IP, mà mọi chốt đều gật. Quy tắc "bỏ trống thì lấy địa chỉ máy" là do bạn đặt ra, và nó chỉ hợp với bản ghi A. Hãy thêm một precondition cho trường hợp này và một tệp <code>bad/cname.tfvars</code> để thử.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bộ chấm xanh nên khỏi đọc plan.</strong> Máy chỉ bắt lỗi mà ai đó đã nghĩ tới. Dòng <code>content = "203.0.113.40"</code> trên một CNAME hiện rõ trong plan; người đọc thấy được, bộ chấm thì không. Cách tránh: mỗi lỗi lọt qua thành một luật mới, và vẫn đọc plan.</p></div>
<p><strong>2.</strong> Cho <code>cham-plan.mjs</code> in cả các <code>update</code> trên bản ghi gốc tên miền: sửa tại chỗ cũng làm mất dịch vụ được.</p>
<p><strong>3.</strong> Viết script chạy <code>terraform plan -detailed-exitcode</code> và in cảnh báo khi mã thoát là 2. Đó là mầm của việc phát hiện drift (hạ tầng thật trôi khỏi mã) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>. Lưu ý <code>terraform_data</code> không có vật thật bên ngoài để trôi.</p>

<h3>🛠 Mốc dự án 2: cấu hình Terraform đầu tiên cho đề tài của bạn</h3>
<p>Mở <code>moc-1/map/ban-do.yml</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-lab">Mốc 1</a>. Mốc 2 viết mã cho những mục <code>owner: terraform</code> trong đó, ở hai bản: bản tập chạy được không cần tài khoản, và bản Cloudflare cho zone (vùng tên miền) <em>thử</em> của bạn.</p>
<table><thead><tr><th>Đề tài</th><th>Bản ghi và bucket nên có</th><th>Câu phải trả lời</th></tr></thead><tbody>
<tr><td>LabFlow (đề mặc định)</td><td>Tên cho web và API; bucket cho ảnh thiết bị</td><td>Thiết bị IoT gửi dữ liệu qua tên nào, có qua được proxy không?</td></tr>
<tr><td>Web đồ án nhóm SWP391</td><td>Tên demo và tên cho máy staging (môi trường chạy thử)</td><td>Ai trong nhóm giữ token, ai được apply?</td></tr>
<tr><td>Blog / portfolio</td><td>Tên gốc, www, bucket ảnh</td><td>Bucket có cần công khai không?</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Hai tên, hai bucket</td><td>Tạm thời tách thế nào để không nhầm (chương 5 làm kỹ)?</td></tr>
<tr><td>Dịch vụ Spring Boot sau nginx</td><td>Tên cho API, tên SSH DNS only</td><td>Cổng nào đi được qua proxy?</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Bản tập là chính; Cloudflare chỉ khi có tên miền thử</td><td>Địa chỉ nào là địa chỉ nội bộ, không nên đưa lên DNS công khai?</td></tr>
<tr><td>Tự chọn</td><td>Ít nhất ba bản ghi và một thứ giữ dữ liệu</td><td>Thứ giữ dữ liệu được bảo vệ bằng gì?</td></tr>
</tbody></table>
<p>Bản Cloudflare bên dưới dùng cùng mô hình biến với bản tập. Lưu <code>moc-2/cloudflare/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # đọc CLOUDFLARE_API_TOKEN

# Cùng mô hình dữ liệu với thư mục tập: records.auto.tfvars của bạn mang sang được.
data "cloudflare_zone" "this" {
  filter = {
    name = var.zone_name
  }
}

resource "cloudflare_dns_record" "record" {
  for_each = var.records

  zone_id = data.cloudflare_zone.this.id
  name    = each.value.name == "@" ? var.zone_name : "&#36;{each.value.name}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content == null ? var.server_ipv4 : each.value.content
  ttl     = each.value.ttl
  proxied = each.value.proxied
  comment = "managed by terraform"
}

resource "cloudflare_r2_bucket" "photos" {
  account_id = data.cloudflare_zone.this.account.id
  name       = var.bucket_name

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Và <code>moc-2/cloudflare/variables.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string # zone THỬ của bạn

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at a production zone."
  }
}

variable "server_ipv4" {
  type = string
}

variable "bucket_name" {
  type = string
}

variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = optional(string)
    ttl     = optional(number, 1)
    proxied = optional(bool, false)
  }))
}</code></pre>
<p>Hai tệp này đã qua <code>terraform fmt -check</code>, và Terraform đọc ra đúng provider cần tải (chưa tải, chưa gọi API). Khối dưới dùng tên thư mục trên máy soạn (<code>cloud</code> = <code>moc-2/cloudflare</code> của bạn, <code>final</code> = <code>site</code> sau PR 3; <code>pr1</code> là bản sau PR 1); trên máy bạn, chỉ cần đứng trong <code>moc-2/cloudflare/</code> rồi chạy <code>terraform fmt -check</code> và <code>terraform providers</code>:</p>
<div class="out">$ terraform fmt -check -recursive pr1 final cloud bad platform; echo "exit code $?"
exit code 0
$ cd cloud &amp;&amp; terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>
<p>Trước lần <code>init</code> đầu tiên, chặn tệp state và plan lọt vào repo dự án. Đứng trong <code>moc-2/</code>, chạy:</p>
  <pre><code class="language-bash">printf '%s\\n' .terraform/ '*.tfstate' '*.tfstate.*' '*.tfplan' tfplan plan.json node_modules/ &gt; .gitignore</code></pre>
  <p><strong>Chi phí:</strong> muốn tạo bucket, bạn phải thêm gói đăng ký R2 trong dashboard Cloudflare trước (có bước thanh toán). Mỗi tháng có phần miễn phí (10 GB-tháng lưu trữ Standard, đọc ngày 22/12/2026); dùng quá thì bị tính tiền. Không muốn thì bỏ khối <code>cloudflare_r2_bucket</code> và chỉ tạo bản ghi DNS.</p>
  <p>Chép <code>records.auto.tfvars</code> sang, đổi mọi tên <code>sancau.example</code> thành zone thử của bạn, rồi:</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   # dán token, không hiện trên màn hình
export TF_VAR_zone_name="your-test-zone.example"
export TF_VAR_server_ipv4="203.0.113.40"
export TF_VAR_bucket_name="my-test-bucket"
terraform init
terraform plan -out=tfplan      # đọc hết rồi mới quyết
terraform apply tfplan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider và không có tài khoản Cloudflare cho bài học) — trên máy bạn, cần thấy:</strong> <code>init</code> tải provider 5.30.0 và tạo <code>.terraform.lock.hcl</code> (commit tệp này); <code>plan</code> định tạo đúng số bản ghi trong tfvars cộng một bucket, không có dòng sửa hay xoá. Trước đó, mở bảng DNS của zone thử: Terraform không biết bản ghi tạo tay, và một tên miền không được có hai bản ghi SPF. Token cần ba quyền: DNS Edit và Zone Read, cả hai giới hạn ở zone thử, cộng "Workers R2 Storage Write" (dashboard ghi "Edit") ở <em>cấp tài khoản</em>; thiếu quyền thứ ba thì không tạo được bucket. Quyền R2 này với tới <em>mọi</em> bucket trong tài khoản, nên hãy làm trong một tài khoản Cloudflare không chứa dữ liệu quan trọng (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a>). Đạt khi: apply xong, <code>terraform plan</code> báo không còn thay đổi.</p></div>
<p>Bản Cloudflare trên đây <em>chưa có</em> precondition. Chép các chốt của PR 2 sang là một phần của mốc.</p>
<h4>Dọn zone thử, hoặc giữ lại cho đúng cách</h4>
<p>Đây là tài nguyên thật, nên quyết định rõ: gỡ hay giữ. Dù chọn gì, đọc trước việc gỡ sẽ làm những gì (đứng trong <code>moc-2/cloudflare/</code>, token và ba biến <code>TF_VAR_</code> còn được đặt):</p>
<pre><code class="language-bash">terraform plan -destroy      # chỉ đọc, không xoá gì</code></pre>
<p>Lệnh này sẽ dừng với <code>Instance cannot be destroyed</code> ở bucket, giống bản tập: <code>prevent_destroy</code> chặn cả <code>terraform destroy</code>. Nếu muốn gỡ thật, làm lần lượt:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kiểm bucket rỗng</span><span class="lz-d">Mở bucket trên dashboard R2. Còn tệp cần giữ thì chép ra trước, rồi mới xoá tệp trong bucket.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chủ ý bỏ chốt</span><span class="lz-d">Trong main.tf, đổi prevent_destroy = true thành false.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đọc rồi gỡ</span><span class="lz-d">plan -destroy phải liệt kê đúng các bản ghi và bucket thử; sau đó mới destroy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Trả mã, thu hồi token</span><span class="lz-d">Đặt chốt về true, rồi xoá token trên Cloudflare.</span></div>
</div>
<pre><code class="language-bash">terraform plan -destroy      # sau khi đã bỏ chốt: đọc từng dòng sẽ bị xoá
terraform destroy            # gõ yes khi danh sách đúng
# đổi prevent_destroy về true trong main.tf
unset CLOUDFLARE_API_TOKEN   # rồi thu hồi token trên dashboard Cloudflare</code></pre>
<p>Nếu giữ tài nguyên cho mốc sau thì <strong>phải giữ state cục bộ</strong>: đừng xoá <code>terraform.tfstate</code> hay cả thư mục <code>moc-2/cloudflare/</code>. Mất state, Terraform không còn biết nó đang quản bản ghi và bucket nào. State vẫn không được commit; nếu cần bản dự phòng, cất ở nơi riêng tư. Token thì vẫn nên thu hồi, lần sau tạo cái mới.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Cloudflare cho bài học) — trên máy bạn, cần thấy:</strong> dòng tổng của <code>plan -destroy</code> (sau khi bỏ chốt) chỉ có <code>to destroy</code>, đúng bằng số bản ghi cộng một bucket; <code>data.cloudflare_zone</code> chỉ được đọc, zone không bị xoá. Đạt khi: sau destroy, <code>terraform state list</code> không còn tài nguyên <code>cloudflare_dns_record</code> hay <code>cloudflare_r2_bucket</code> nào.</p></div>
<p><strong>Nộp</strong> trong <code>moc-2/</code> của repo dự án: <code>lab/</code> (platform + site chạy được, có <code>bad/</code> và <code>thu-sai.mjs</code>), <code>cloudflare/</code>, <code>README.md</code> ghi cách chạy, bảng "mục bản đồ ↔ địa chỉ Terraform", và một đoạn plan của PR gần nhất. Nếu đề tài đặt id khác quy ước <code>dns-…</code> / <code>bucket-…</code>, sửa dòng quy ước trong <code>phu-ban-do.mjs</code>.</p>
<p><strong>🎯 Đạt khi:</strong> trong <code>moc-2/lab/site/</code>, apply từ đầu thành công, <code>plan -detailed-exitcode</code> thoát mã 0, <code>thu-sai.mjs</code> in <code>all guardrails fire</code>; trong <code>moc-2/cloudflare/</code>, <code>terraform fmt -check</code> im lặng; không có state, plan hay token trong lịch sử Git. Xong thì gắn tag <code>moc-2</code>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-5-lab">Mốc 3</a> sẽ dùng biến và <code>for_each</code> cho nhiều bản ghi hơn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu intern thường nhận đúng loại việc này: một repo Terraform người khác viết, "thêm giúp một bản ghi". Hỏi trước: state ở đâu, thư mục nào là môi trường nào, em được chạy tới lệnh nào.</li>
<li>Mọi thay đổi qua PR có bản plan đính kèm; refactor tách khỏi thay đổi hành vi; dòng xoá nào cũng phải có người giải thích.</li>
<li>Apply từ CI (máy chạy tự động) có người duyệt, không từ laptop. State ở xa, có khoá và mã hoá. Lab này dùng state cục bộ để học; đừng mang cách đó vào đội (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>).</li>
<li>Kiểm ngược và kiểm tĩnh chạy tự động trong pipeline (chuỗi bước tự động của CI); công cụ chuyên cho việc đó học ở chương 10.</li>
<li>Góc kẻ xấu: người sửa được repo cũng sửa được <code>cham-plan.mjs</code> hay gỡ <code>prevent_destroy</code> ngay trong PR. Tệp chốt chặn phải có người sở hữu review.</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com là một VPS chạy Docker Compose sau Cloudflare, deploy bằng script. Lab này đụng tới đúng phần đang làm tay quanh máy: bản ghi DNS và bucket R2. Đưa chúng vào mã thì mỗi thay đổi có bản xem trước và lịch sử. Nó <em>không</em> chạm tới việc kéo ảnh và tráo container, và cũng không sao lưu PostgreSQL.</p>
<p>Chỉ vài bản ghi gần như không đổi thì bảng điều khiển cộng một tệp ghi chú vẫn đủ. Đáng làm khi bạn không còn nhớ vì sao một bản ghi tồn tại, khi có môi trường thứ hai, hoặc khi người thứ hai được quyền sửa. Và đừng nhập zone đang chạy thật vào Terraform trước khi học chương 6.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "<code>terraform validate</code> đã xanh, cấu hình đúng chưa?"</strong> Trả lời mẫu: "Chưa chắc. validate kiểm cú pháp và tính nhất quán bên trong; nó không biết ý định của em. Giá trị hợp kiểu nhưng sai vẫn lọt, nên em đọc plan và thêm validation, precondition." <em>Đào sâu:</em> "Cho ví dụ lỗi lọt qua?" — proxy bật cho tên SSH. <em>Lỗi hay gặp:</em> nói validate sẽ hỏi cloud xem giá trị có đúng không.</p>
<p><strong>2. (Intern → 1 năm) "Em đổi tên một resource, plan báo xoá 1 tạo 1. Làm gì?"</strong> Trả lời mẫu: "Dừng. Địa chỉ đổi nên Terraform coi là vật khác. Em thêm khối moved, plan lại tới khi 0 to destroy." <em>Đào sâu:</em> "Vì sao không apply luôn, nó tạo lại mà?" — có khoảng trống dịch vụ, ID đổi, dữ liệu bên trong mất. <em>Lỗi hay gặp:</em> sửa tay tệp state.</p>
<p><strong>3. (1–2 năm) "Đưa mười bản ghi viết rời thành for_each trên production thế nào?"</strong> Trả lời mẫu: "PR chỉ refactor: dữ liệu giữ đúng hiện trạng, mỗi địa chỉ cũ có một moved, plan không được có create hay destroy. Sửa hành vi để PR sau. Sao lưu state trước." <em>Đào sâu:</em> "Vì sao dùng for_each theo khoá chứ không count?" — bỏ một phần tử giữa danh sách làm count đánh số lại các phần tử sau. <em>Lỗi hay gặp:</em> gộp refactor và sửa giá trị làm một.</p>
<p><strong>4. (3 năm trở lên) "prevent_destroy đã đủ bảo vệ dữ liệu chưa?"</strong> Trả lời mẫu: "Chưa. Nó chỉ chặn plan của Terraform khi khối còn trong mã; không chặn người xoá trên bảng điều khiển. Em thêm quyền hẹp, review, bản sao lưu đã phục hồi thử." <em>Đào sâu:</em> "Xoá cả khối resource thì sao?" — chốt đi theo khối, plan sẽ đề xuất xoá. <em>Lỗi hay gặp:</em> coi chốt là bản sao lưu.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là bản sau PR 3. <code>site/versions.tf</code> chỉ có <code>terraform { required_version = ">= 1.5.0" }</code> viết trên ba dòng. <code>site/variables.tf</code>:</p>
<pre><code class="language-text">variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = optional(string) # bỏ trống nghĩa là: địa chỉ máy chủ
    ttl     = optional(number, 1)
    proxied = optional(bool, false)
  }))

  validation {
    condition     = alltrue([for r in var.records : contains(["A", "CNAME", "TXT"], r.type)])
    error_message = "This project only manages A, CNAME and TXT records."
  }
}

variable "bucket_name" {
  type    = string
  default = "sancau-photos"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$", var.bucket_name))
    error_message = "Bucket name: 3-63 characters, a-z, 0-9 and hyphen, no hyphen at either end."
  }
}</code></pre>
<p><code>site/records.auto.tfvars</code>:</p>
<pre><code class="language-text">records = {
  api = { name = "api", type = "A", proxied = true }
  www = { name = "www", type = "CNAME", content = "api.sancau.example", proxied = true }
  ssh = { name = "ssh", type = "A" }
  spf = { name = "@", type = "TXT", content = "&#92;"v=spf1 -all&#92;"", ttl = 3600 }
}</code></pre>
<p><code>site/main.tf</code>:</p>
<pre><code class="language-text"># Đọc thứ chủ nền tảng công bố. Đọc thì không làm nó đổi.
data "terraform_remote_state" "platform" {
  backend = "local"
  config = {
    path = "&#36;{path.module}/../platform/terraform.tfstate"
  }
}

locals {
  zone      = data.terraform_remote_state.platform.outputs.zone
  server_ip = data.terraform_remote_state.platform.outputs.server_ipv4

  records = {
    for key, r in var.records : key =&gt; {
      name    = r.name == "@" ? local.zone : "&#36;{r.name}.&#36;{local.zone}"
      type    = r.type
      content = r.content == null ? local.server_ip : r.content
      ttl     = r.ttl
      proxied = r.proxied
    }
  }
}

# Đóng thế cho cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each = local.records

  input = each.value

  lifecycle {
    precondition {
      condition     = !each.value.proxied || contains(["A", "CNAME"], each.value.type)
      error_message = "&#36;{each.key}: only A and CNAME records can be proxied here."
    }
    precondition {
      condition     = !each.value.proxied || each.value.ttl == 1
      error_message = "&#36;{each.key}: a proxied record has TTL Auto, write ttl = 1."
    }
    precondition {
      condition     = !each.value.proxied || !startswith(each.value.name, "ssh.")
      error_message = "&#36;{each.key}: SSH does not pass through the HTTP proxy."
    }
  }
}

# Đóng thế cho cloudflare_r2_bucket. Tên mới nghĩa là bucket mới, rỗng.
resource "terraform_data" "photos" {
  input            = var.bucket_name
  triggers_replace = var.bucket_name

  lifecycle {
    prevent_destroy = true
  }
}

# Chỉ cảnh báo, không chặn.
check "apex_has_spf" {
  assert {
    condition = anytrue([
      for r in local.records : r.type == "TXT" &amp;&amp; r.name == local.zone &amp;&amp; strcontains(r.content, "v=spf1")
    ])
    error_message = "The zone has no SPF record: receivers are not told who may send its mail."
  }
}</code></pre>
<p><code>site/outputs.tf</code> và <code>site/moved.tf</code>:</p>
<pre><code class="language-text">output "records" {
  value = {
    for key, r in terraform_data.record :
    r.output.name =&gt; "&#36;{r.output.type} &#36;{r.output.content}&#36;{r.output.proxied ? " (proxied)" : ""}"
  }
}

moved {
  from = terraform_data.api
  to   = terraform_data.record["api"]
}

moved {
  from = terraform_data.www
  to   = terraform_data.record["www"]
}

moved {
  from = terraform_data.ssh
  to   = terraform_data.record["ssh"]
}</code></pre>
<p><code>map/ban-do.yml</code>:</p>
<pre><code class="language-yaml"># Sau lab này: bản đồ nói đúng sự thật hôm nay.
items:
  - { id: vm, layer: provision, owner: external, why: bought by hand and imported in chapter 6, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: dns-ssh, layer: provision, owner: terraform, desired: ssh name reaches the server directly }
  - { id: dns-spf, layer: provision, owner: terraform, desired: the zone says it sends no mail }
  - { id: bucket-photos, layer: provision, owner: terraform, desired: a private bucket for court photos }</code></pre>
<p>Bản PR 1 là chính các tệp trên khi chưa có <code>validation</code>, <code>lifecycle</code>, <code>check</code>, và tfvars còn giữ <code>ttl = 300</code>, SSH proxied, www không proxied, chưa có spf.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Từ bản đã xong (nếu vừa destroy thì kiểm <code>prevent_destroy</code> đã về <code>true</code> rồi apply lại <code>site/</code>), thêm <code>docs = { name = "docs", type = "CNAME", content = "api.sancau.example", proxied = true }</code>. Đoán dòng tổng, rồi <code>plan -out=tfplan</code> và apply.</li>
<li>Thêm <code>ttl = 120</code> vào <code>docs</code>, plan, đọc lỗi, rồi bỏ đi.</li>
<li>Xoá cả dòng <code>docs</code>, plan ra <code>tfplan</code>, cho qua <code>cham-plan.mjs</code>. Đọc xong thì apply (đây là xoá có chủ ý).</li>
<li>Đổi nội dung SPF thành <code>"&#92;"hello&#92;""</code>, plan. Nó có bị chặn không? Trả lại như cũ.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 ra <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; bước 2 báo <code>docs: a proxied record has TTL Auto, write ttl = 1.</code>; bước 3 bộ chấm báo <code>the plan destroys it</code>; bước 4 plan vẫn chạy (<code>1 to change</code>) và chỉ in <code>Warning: Check block assertion failed</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Refactor (sắp xếp lại mã)</span><span class="v">Đổi cách viết mà hạ tầng không đổi.</span></div>
<div class="kv"><span class="k">Resource address (địa chỉ tài nguyên)</span><span class="v">Tên Terraform dùng để nhận ra một vật, gồm cả khoá for_each.</span></div>
<div class="kv"><span class="k">moved block (khối chuyển địa chỉ)</span><span class="v">Khai rằng địa chỉ cũ và mới là cùng một vật.</span></div>
<div class="kv"><span class="k">Guardrail (chốt chặn)</span><span class="v">Luật tự động ngăn cấu hình sai đi tiếp.</span></div>
<div class="kv"><span class="k">Negative test (kiểm ngược)</span><span class="v">Bài thử đạt khi đầu vào sai bị từ chối.</span></div>
<div class="kv"><span class="k">Saved plan (plan đã lưu)</span><span class="v">Tệp từ -out; state đổi thì thành cũ và bị từ chối.</span></div>
<div class="kv"><span class="k">External (bên ngoài repo này)</span><span class="v">Thứ có thật nhưng mã này không quản; phải ghi lý do.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>fmt, validate, apply và cả plan sạch đều không nói cấu hình có đúng ý bạn hay không.</li>
<li>Refactor là một PR riêng, và đích của nó là không create, không destroy.</li>
<li>Đổi tên resource hay khoá for_each là đổi địa chỉ: thiếu moved thì thành xoá và tạo.</li>
<li>Chốt chặn chỉ đáng tin khi bạn đã thấy nó từ chối một đầu vào sai.</li>
<li>prevent_destroy mua cho bạn thời gian để nghĩ, không thay bản sao lưu.</li>
<li>Bộ chấm xanh vẫn có thể lọt lỗi: đọc plan là việc của người.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng để tập trong lab: input, output, triggers_replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Các tuỳ chọn -out, -destroy, -detailed-exitcode, -var-file.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">JSON output format</span><span class="lc-sub">Cấu trúc planned_values, resource_changes, variables mà bộ chấm đọc.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Checks</span><span class="lc-sub">Khối check chỉ cảnh báo; tài liệu so nó với precondition.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Tra đúng tên trường theo đúng bản đang ghim (lab dùng 5.30.0).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab.com, 31/01/2017</span><span class="lc-sub">Biên bản sự cố chính thức: sao lưu chưa phục hồi thử thì chưa tính.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra chương 2 (8 câu)",
      slug: "iac-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 2: đoán nguồn provider, thuộc tính gõ sai, tệp khoá, dây chuyền thay mới, prevent_destroy, bản ghi tạo tay, bucket công khai và refactor bằng moved.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Read the configuration and say what Terraform will do, before Terraform says it</h2>
<p class="lead">Eight situations from Chapter 2, in lesson order. You have 12 minutes. For each one, work out which resources are touched and why, then pick. Read every explanation afterwards, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: question 1 is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">2.1 From Cloud AWS</a>, question 2 is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2 HCL</a>, question 3 is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3 Providers</a>, questions 4–5 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4 The lifecycle</a>, questions 6–7 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5 Cloudflare DNS and R2</a>, question 8 is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-6-lab">2.6 Lab 2</a>.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say where Terraform looks for a provider (the plugin that talks to one platform) when the configuration names no source.</li>
<li>I can say what fmt, validate and plan each catch, and what all three let through.</li>
<li>I can explain which version init installs when a lock file (the record of chosen provider versions) exists and a newer release is out.</li>
<li>I can read ~ , -/+ and - in a plan, and follow a replacement along its dependencies.</li>
<li>I can say what a plan does and does not know about records and files that were created outside Terraform.</li>
<li>I can change resource addresses in code and prove with a plan that nothing is destroyed.</li>
</ul>
<h3>The thread of Chapter 2</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Same core, other providers</span><span class="lz-d">HCL, plan and state carry over from AWS. Resources and authentication change with the platform.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Typed values</span><span class="lz-d">Blocks and arguments; each check proves only what it looks at.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Pin the tool maker</span><span class="lz-d">Source, version constraint, lock file, token in an environment variable.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Read before yes</span><span class="lz-d">Which object changes in place, which is replaced, which holds data.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Real objects</span><span class="lz-d">Terraform manages what is in its state. A DNS record or a bucket has effects outside the code.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Change safely</span><span class="lz-d">Refactor without destroying, build guardrails, and see them refuse bad input.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is green, so it is right".</strong> fmt, validate, a successful apply and a clean plan each answer a narrow question. None of them knows what you meant. Compare the exact values and addresses in the plan with the change you intended to make.</p></div>
<div class="callout warn"><p><strong>In a real project.</strong> In your first week you will probably be asked to add one record to a repository someone else wrote: check the Terraform version and the lock file, run plan before editing, and report a plan that is not empty. For cuongthai.com (one VPS, Docker Compose, a deploy script), a few rarely changed records can stay manual; the code pays off when a second person edits them or a second environment appears.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">How a plan is built, saved to a file and applied.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform language</span><span class="lc-sub">Blocks, arguments, expressions, lifecycle rules and moved blocks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Đọc cấu hình rồi nói Terraform sẽ làm gì, trước khi Terraform nói ra</h2>
<p class="lead">Tám tình huống của Chương 2, xếp theo thứ tự bài. Bạn có 12 phút. Với mỗi câu, tự tính xem tài nguyên nào bị đụng tới và vì sao, rồi mới chọn. Làm xong đọc hết phần giải thích, kể cả câu đã đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">2.1 Nếu đã học Cloud AWS</a>, câu 2 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2 HCL</a>, câu 3 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3 Provider</a>, câu 4–5 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4 Vòng đời</a>, câu 6–7 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5 DNS Cloudflare và R2</a>, câu 8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-6-lab">2.6 Lab 2</a>.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được Terraform đi tìm provider (trình cắm nói chuyện với một nền tảng) ở đâu khi cấu hình không ghi source (địa chỉ nguồn).</li>
<li>Tôi nói được fmt (chỉnh trình bày), validate (kiểm hợp lệ) và plan (bản dự kiến thay đổi) mỗi cái bắt lỗi gì, và lỗi nào lọt cả ba.</li>
<li>Tôi giải thích được init (chuẩn bị) cài bản nào khi đã có lock file (tệp khoá ghi phiên bản đã chọn) mà hãng vừa ra bản mới hơn.</li>
<li>Tôi đọc được ~ , -/+ và - trong plan, và lần theo một lần thay mới qua các phụ thuộc.</li>
<li>Tôi nói được plan biết gì và không biết gì về bản ghi, tệp được tạo bên ngoài Terraform.</li>
<li>Tôi đổi được địa chỉ tài nguyên trong code và dùng plan chứng minh không có gì bị xoá.</li>
</ul>
<h3>Mạch của Chương 2</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Lõi cũ, thợ mới</span><span class="lz-d">HCL, plan và state (sổ ghi thứ đang quản) mang từ AWS sang được. Tài nguyên và cách xác thực đổi theo nền tảng.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Giá trị có kiểu</span><span class="lz-d">Block (khối) và argument (đối số); mỗi lớp kiểm chỉ chứng minh đúng điều nó xét.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Ghim người làm</span><span class="lz-d">Nguồn, ràng buộc phiên bản, tệp khoá, token (chuỗi khoá truy cập) nằm trong biến môi trường.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Đọc rồi mới yes</span><span class="lz-d">Vật nào sửa tại chỗ, vật nào bị thay, vật nào đang giữ dữ liệu.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Vật thật</span><span class="lz-d">Terraform chỉ quản thứ có trong state. Bản ghi DNS (tên miền trỏ đi đâu) hay bucket (thùng chứa tệp) tác động ra ngoài code.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Sửa cho an toàn</span><span class="lz-d">Refactor (sắp xếp lại code) mà không xoá, dựng chốt chặn, và tận mắt thấy chốt từ chối đầu vào sai.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh hết rồi, chắc đúng".</strong> fmt, validate, apply (bước làm thật) thành công và plan sạch, mỗi cái chỉ trả lời một câu hỏi hẹp. Không cái nào biết ý bạn muốn gì. Hãy so đúng từng giá trị, từng địa chỉ trong plan với thay đổi bạn định làm.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu, bạn dễ được giao thêm một bản ghi vào repo (kho mã) người khác viết: kiểm phiên bản Terraform và tệp khoá, chạy plan trước khi sửa, plan không rỗng thì báo. Với cuongthai.com (một VPS, Docker Compose, một script deploy), vài bản ghi hiếm đổi vẫn sửa tay được; code bắt đầu đáng công khi có người thứ hai cùng sửa hoặc có thêm một môi trường.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">Plan được tính, lưu ra tệp và apply như thế nào.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ngôn ngữ Terraform</span><span class="lc-sub">Block, đối số, biểu thức, quy tắc lifecycle (vòng đời) và khối moved.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You join a project and find main.tf with one block, resource \"cloudflare_r2_bucket\" \"files\", and no required_providers. The machine already has CLOUDFLARE_API_TOKEN. Which provider address does Terraform ask for?|||Bạn vào dự án và thấy main.tf chỉ có một khối resource \"cloudflare_r2_bucket\" \"files\", không có required_providers (danh sách provider cần dùng). Máy đã có CLOUDFLARE_API_TOKEN. Terraform sẽ đòi provider ở địa chỉ nào?",
            "options": [
              "cloudflare/cloudflare, taken from the prefix of the resource type name|||cloudflare/cloudflare, suy ra từ tiền tố của tên loại tài nguyên",
              "cloudflare/cloudflare, because the token variable names that publisher|||cloudflare/cloudflare, vì tên biến token đã chỉ ra nhà phát hành đó",
              "hashicorp/cloudflare, an address guessed from the prefix of the type|||hashicorp/cloudflare, địa chỉ được đoán từ tiền tố của tên loại",
              "None: it stops and asks you to type the publisher before doing anything|||Không địa chỉ nào: nó dừng và bắt bạn gõ tên nhà phát hành trước"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "With no source, Terraform takes the prefix \"cloudflare\" and puts it in the hashicorp namespace; \"terraform providers\" shows registry.terraform.io/hashicorp/cloudflare. The tempting cloudflare/cloudflare is the publisher you want, but you must write it in required_providers, in child modules too. The token variable is read later by the provider itself and chooses nothing.|||Không ghi source thì Terraform lấy tiền tố \"cloudflare\" rồi đặt vào không gian tên hashicorp; \"terraform providers\" in ra registry.terraform.io/hashicorp/cloudflare. Phương án hấp dẫn cloudflare/cloudflare đúng là nhà phát hành bạn cần, nhưng bạn phải tự ghi trong required_providers, kể cả ở module con (cấu hình được gọi từ cấu hình khác). Biến token do chính provider đọc về sau, nó không chọn gì cả."
          },
          {
            "question": "variable \"jobs\" is a map(object({ every_min = number, retries = optional(number, 3) })). It is used by this resource, which has been applied:\n\nresource \"terraform_data\" \"job\" {\n  for_each = var.jobs\n  input    = each.value\n}\n\nJob \"backup\" currently has retries = 5. A colleague raises it to 8 in the default but types retrys = 8. What do validate and plan report?|||variable \"jobs\" có kiểu map(object({ every_min = number, retries = optional(number, 3) })); optional là thuộc tính tuỳ chọn, có giá trị mặc định. Biến này được dùng bởi tài nguyên sau, đã apply:\n\nresource \"terraform_data\" \"job\" {\n  for_each = var.jobs\n  input    = each.value\n}\n\nJob \"backup\" hiện có retries = 5. Đồng nghiệp muốn tăng lên 8 trong default nhưng gõ nhầm retrys = 8. validate và plan báo gì?",
            "options": [
              "validate succeeds, and plan changes retries from 5 to 3 in place|||validate thành công, còn plan sửa tại chỗ retries từ 5 thành 3",
              "validate fails and suggests retries, so no plan can be produced at all|||validate báo lỗi và gợi ý retries, nên không lập được plan nào",
              "validate succeeds, and plan keeps 5 because the unknown name is skipped|||validate thành công, plan giữ nguyên 5 vì tên lạ bị bỏ qua",
              "validate succeeds, and plan adds a retrys field next to retries = 5|||validate thành công, plan thêm trường retrys cạnh retries = 5"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Converting to the object type drops the extra attribute without a word. retries is then missing, so it takes the optional default 3: \"retries = 5 -> 3\". \"Keeps 5\" is tempting, but Terraform does not remember the old value for a missing attribute; it computes the value from the current code. Only a person comparing 3 with the intended 8 catches this.|||Khi đổi giá trị sang kiểu object, thuộc tính thừa bị bỏ đi mà không báo. retries thành ra \"thiếu\" nên nhận mặc định 3 của optional: \"retries = 5 -> 3\". \"Giữ nguyên 5\" dễ chọn, nhưng Terraform không lấy giá trị cũ bù cho thuộc tính thiếu; nó tính từ mã hiện tại. Chỉ người đọc plan, so số 3 với số 8 mình định đặt, mới bắt được."
          },
          {
            "question": "The constraint is \"~> 2.4\" and the committed lock file records 2.4.0 with checksums for every platform in use. Releases 2.7.0 and 3.0.0 are then published. A clean CI machine runs \"terraform init -lockfile=readonly\". What happens?|||Ràng buộc là \"~> 2.4\", tệp khoá đã commit ghi bản 2.4.0 kèm mã băm (dấu vân tay của gói) cho đủ mọi nền tảng đang dùng. Sau đó hãng phát hành 2.7.0 và 3.0.0. Một máy CI (máy chạy tự động) sạch chạy \"terraform init -lockfile=readonly\" (chỉ đọc tệp khoá). Chuyện gì xảy ra?",
            "options": [
              "It installs 2.7.0, the newest release that still satisfies the constraint|||Cài 2.7.0, bản mới nhất vẫn còn thoả ràng buộc đã ghi",
              "It stops with an error, since the lock file is older than the newest release|||Dừng với lỗi, vì tệp khoá đã cũ so với bản phát hành mới nhất",
              "It installs 3.0.0 and leaves the lock file as it was, because it is read-only|||Cài 3.0.0 và để nguyên tệp khoá, vì tệp đó đang ở chế độ chỉ đọc",
              "It installs 2.4.0, the version recorded in the lock file, and succeeds|||Cài 2.4.0, đúng bản ghi trong tệp khoá, và chạy thành công"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "init reuses the recorded version and checks its checksum. A newer release alone changes nothing. 2.7.0 is what \"init -upgrade\" would select; that is a deliberate step, followed by locking all platforms again and reviewing the diff. 3.0.0 is outside \"~> 2.4\" in every case.|||init dùng lại đúng bản đã ghi và kiểm mã băm của nó. Có bản mới hơn không làm gì thay đổi. 2.7.0 là bản mà \"init -upgrade\" sẽ chọn; đó là bước chủ động, sau đó phải khoá lại mã băm cho mọi nền tảng và review (soát) phần đổi. Còn 3.0.0 nằm ngoài \"~> 2.4\" trong mọi trường hợp."
          },
          {
            "question": "vm has triggers_replace = var.zone. data_disk has triggers_replace = terraform_data.vm.id. monitor has input = { target_id = terraform_data.vm.id }. All three are terraform_data and already applied. You plan with a different zone. Which plan appears?|||vm có triggers_replace = var.zone (giá trị này đổi thì thay cả tài nguyên). data_disk có triggers_replace = terraform_data.vm.id. monitor có input = { target_id = terraform_data.vm.id }. Cả ba là terraform_data và đã apply. Bạn plan với zone khác. Plan nào hiện ra?",
            "options": [
              "Only vm is replaced; the other two keep pointing at the same address|||Chỉ vm bị thay; hai cái kia vẫn trỏ vào đúng địa chỉ đó",
              "vm and data_disk are replaced, monitor is updated: 2 add, 1 change, 2 destroy|||vm và data_disk bị thay, monitor được sửa: 2 add, 1 change, 2 destroy",
              "All three are replaced, because every one of them reads vm.id: 3 add, 0 change, 3 destroy|||Cả ba đều bị thay, vì cái nào cũng đọc vm.id: 3 add, 0 change, 3 destroy",
              "vm is replaced and the others are updated: 1 add, 2 change, 1 destroy|||vm bị thay, hai cái còn lại được sửa: 1 add, 2 change, 1 destroy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A new vm means a new id. In data_disk that id sits in triggers_replace, so it is -/+. In monitor it sits in input, which can change in place, so it is ~. Each -/+ counts in both add and destroy. \"All three replaced\" is tempting, but the effect of a changed value depends on the argument that receives it. If data_disk held real data, you would stop here.|||vm mới nghĩa là id mới. Ở data_disk, id đó nằm trong triggers_replace nên là -/+ (xoá rồi tạo lại). Ở monitor nó nằm trong input, sửa tại chỗ được, nên là ~. Mỗi -/+ được đếm ở cả add lẫn destroy. \"Thay cả ba\" dễ chọn, nhưng hậu quả của một giá trị đổi tuỳ vào đối số nhận nó. Nếu data_disk giữ dữ liệu thật, bạn phải dừng ở đây."
          },
          {
            "question": "terraform_data.ledger has lifecycle { prevent_destroy = true } and is applied. A \"cleanup\" pull request deletes the whole resource block, lifecycle included. What does \"terraform plan\" do?|||terraform_data.ledger có lifecycle { prevent_destroy = true } (chống xoá) và đã apply. Một pull request (đề nghị gộp mã) \"dọn dẹp\" xoá cả khối resource, gồm luôn phần lifecycle. \"terraform plan\" làm gì?",
            "options": [
              "It plans to destroy ledger: 1 to destroy, because the guard left with the block|||Đề xuất xoá ledger: 1 to destroy, vì chốt đã đi theo khối",
              "It fails with \"Instance cannot be destroyed\", as the state remembers the guard|||Báo \"Instance cannot be destroyed\", vì state còn nhớ chốt",
              "It reports no changes, because a protected object is dropped from state only|||Báo không đổi, vì vật được bảo vệ chỉ bị gỡ khỏi state",
              "It fails and asks for -target, which is the only way to remove such a block|||Báo lỗi và đòi -target, cách duy nhất để gỡ một khối như vậy"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "prevent_destroy is a rule written inside the resource block. Remove the block and the rule is gone, so the plan says ledger \"is not in configuration\" and proposes destroying it. The error answer is the tempting one: it happens when the block is still there, for example with \"plan -destroy\". Protect data with review of removed blocks, platform safeguards and a restore you have tested.|||prevent_destroy là luật viết bên trong khối resource. Gỡ khối là mất luật, nên plan ghi ledger \"is not in configuration\" (không còn trong cấu hình) và đề xuất xoá. Phương án báo lỗi là cái dễ chọn nhất: lỗi đó chỉ xảy ra khi khối vẫn còn, ví dụ lúc chạy \"plan -destroy\". Bảo vệ dữ liệu bằng việc review mọi khối bị gỡ, chốt chống xoá của chính nền tảng, và bản sao lưu đã thử phục hồi."
          },
          {
            "question": "A test zone already has a hand-made DNS-only A record \"shop\" pointing at the old server. Your new configuration declares a cloudflare_dns_record for \"shop\" with the new server's IP. Nothing was imported. What should you expect?|||Zone (vùng tên miền) thử đã có một bản ghi A tạo tay, tên \"shop\", kiểu DNS only (chỉ phân giải tên, không qua proxy là trạm trung gian), trỏ máy cũ. Cấu hình mới của bạn khai một cloudflare_dns_record cho \"shop\" với IP máy mới. Chưa import (đưa vật có sẵn vào state) gì cả. Nên chờ đợi điều gì?",
            "options": [
              "The plan shows ~ on the old record, since the name and type are the same|||Plan ghi ~ trên bản ghi cũ, vì trùng cả tên lẫn loại",
              "The plan shows -/+, removing the hand-made record before creating your new one|||Plan ghi -/+, gỡ bản ghi tạo tay trước rồi mới tạo bản ghi của bạn",
              "The plan shows 1 to add; after apply the name can answer with two A records|||Plan ghi 1 to add; apply xong tên đó có thể mang hai bản ghi A",
              "The plan stops early, because Terraform lists the zone and finds the clash|||Plan dừng sớm, vì Terraform rà cả zone và thấy bị trùng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Terraform compares the code with what is in its state; the hand-made record is not there, so the plan is a plain create. Cloudflare allows several A records with different addresses on one name, so some visitors may still reach the old server. \"~\" is tempting because a person sees one record to change. List the zone first, then import the records you want to keep (lesson 6.1).|||Terraform so mã với những gì có trong state; bản ghi tạo tay không nằm trong đó nên plan chỉ là tạo mới. Cloudflare cho phép nhiều bản ghi A khác địa chỉ trên cùng một tên, nên có khách vẫn vào máy cũ. \"~\" dễ chọn vì con người thấy đó là một bản ghi cần sửa. Hãy xem danh sách bản ghi của zone trước, bản nào muốn giữ thì import (bài 6.1)."
          },
          {
            "question": "Private CVs are uploaded to an R2 bucket with presigned URLs, and CORS allows only your web origin. A teammate adds cloudflare_r2_custom_domain on that same bucket to serve avatars. There is no WAF or Access rule. What is the result?|||CV riêng tư được tải lên một bucket R2 bằng presigned URL (đường dẫn ký sẵn, có hạn), CORS (luật cho trình duyệt gọi khác nguồn) chỉ cho origin (nguồn) của web bạn. Đồng đội thêm cloudflare_r2_custom_domain (tên miền công khai) cho chính bucket đó để phục vụ ảnh đại diện. Không có luật WAF (tường lửa web) hay Access (lớp đăng nhập) nào. Kết quả?",
            "options": [
              "CVs stay private, because CORS refuses every origin other than your own site|||CV vẫn riêng tư, vì CORS từ chối mọi nguồn khác ngoài trang web của bạn",
              "Anyone who knows or guesses a CV path can download it without a signature|||Ai biết hoặc đoán được đường dẫn CV đều tải được, không cần chữ ký",
              "Only avatars become public, since the CVs were uploaded with signed URLs|||Chỉ ảnh đại diện công khai, vì CV đã tải lên bằng URL ký sẵn",
              "CVs stay private until a presigned URL for that same file is created|||CV vẫn riêng tư cho tới khi có URL ký sẵn cho đúng tệp đó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A custom domain makes every object in the bucket publicly readable, whatever way it was uploaded. CORS is the tempting defence, but it only restricts browsers running another site's script; curl or opening the link directly is not stopped. Use two buckets: a public one with the domain, and a private one read through presigned URLs that the backend issues after checking permission.|||Gắn tên miền riêng là mọi object (tệp trong kho) của bucket đọc được công khai, bất kể tải lên bằng cách nào. CORS là lá chắn dễ tin nhầm, nhưng nó chỉ ràng buộc trình duyệt đang chạy mã của trang khác; curl hay mở thẳng đường dẫn không bị chặn. Hãy tách hai bucket: bucket công khai gắn tên miền, bucket riêng chỉ đọc qua presigned URL do backend (máy chủ ứng dụng) cấp sau khi kiểm quyền."
          },
          {
            "question": "State holds terraform_data.blog and terraform_data.shop. A refactor replaces both with one terraform_data.site using for_each = toset([\"blog\", \"shop\"]), same inputs. The author adds a moved block for blog only. What is the plan summary?|||State đang có terraform_data.blog và terraform_data.shop. Một refactor thay cả hai bằng một terraform_data.site dùng for_each = toset([\"blog\", \"shop\"]), giá trị input giữ nguyên. Người viết chỉ thêm khối moved (khai địa chỉ cũ nay là địa chỉ mới) cho blog. Dòng tổng của plan là gì?",
            "options": [
              "0 to add, 0 to change, 0 to destroy: one moved block covers the whole for_each|||0 to add, 0 to change, 0 to destroy: một moved bao cả for_each",
              "2 to add, 0 to change, 2 to destroy: a partial set of moved blocks is ignored|||2 to add, 0 to change, 2 to destroy: moved thiếu thì bị bỏ qua hết",
              "0 to add, 1 to change, 0 to destroy: shop is renamed in place by Terraform|||0 to add, 1 to change, 0 to destroy: Terraform tự đổi tên shop tại chỗ",
              "1 to add, 0 to change, 1 to destroy: blog moves, shop is destroyed and created|||1 to add, 0 to change, 1 to destroy: blog được chuyển, shop bị xoá rồi tạo"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Each moved block links exactly one old address to one new address here. blog keeps its id; shop still looks like \"an address that disappeared\" plus \"a new address\". The all-zero answer is what you get after adding the second block. A refactor is finished only when the plan has no create and no destroy.|||Ở đây mỗi khối moved nối đúng một địa chỉ cũ với một địa chỉ mới. blog giữ nguyên id; còn shop vẫn là \"một địa chỉ biến mất\" cộng \"một địa chỉ mới\". Dòng toàn số 0 chỉ có sau khi thêm khối moved thứ hai. Refactor chỉ xong khi plan không còn create (tạo) và destroy (xoá) nào."
          }
        ]
      },
    },
  ],
};
