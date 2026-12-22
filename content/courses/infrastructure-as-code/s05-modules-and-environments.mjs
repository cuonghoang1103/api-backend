/**
 * infrastructure-as-code — Chapter 5 — Modules and environments / Chương 5 — Module và môi trường
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T15:39. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Modules and environments|||Chương 5 — Module và môi trường",
  description: "Tái sử dụng và tách dev/staging/prod.",
  lessons: [
    {
      title: "5.1 — Writing modules: inputs, outputs, composition|||5.1 — Viết module: đầu vào, đầu ra, kết hợp",
      slug: "iac-5-1-module",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế module \"site\" (DNS, bucket, WAF) có giao diện nhỏ, ghép nhiều web ở root, không lồng sâu, kèm README và ví dụ chạy được.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Writing modules</span>
<h2>A good module is a box with a narrow way in, a clear way out, and no need for the caller to look inside</h2>
<p class="lead">You already have DNS, a bucket and WAF rules for one website. Now you need the same for a second one. After this lesson you can write a <code>site</code> module with a small interface, compose several copies in the root folder, and leave a README and an example for the next person.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Variables, outputs and modules</a>: a module is like a function, a <code>variable</code> is a parameter, an <code>output</code> is a return value, and <code>module "..." { }</code> is the call. This lesson does not repeat that. It teaches module <strong>design</strong>: splitting the work, drawing the boundary, wiring pieces together and documenting.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22 or later, and comfort with <code>for_each</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a>). No cloud account is needed. The output was produced with Terraform <strong>1.5.7</strong> (an old release) on the authoring machine, macOS arm64; IDs and some details will differ on yours.</p>

<h3>The standard bathroom drawing</h3>
<p>An apartment block does not redraw the bathroom for every flat. There is <strong>one standard drawing</strong>. Each flat picks only a few things: tile colour, door position. The pipes inside are the same, and the owner does not need to know them.</p>
<p>A <strong>module</strong> (a folder of <code>.tf</code> files that can be called many times) is that drawing. The <strong>root module</strong> is the folder where you run <code>terraform</code>. A <strong>child module</strong> is a folder called by a <code>module</code> block.</p>
<div class="kv-grid">
<div class="kv"><span class="k">input variable</span><span class="v">What the caller may choose. This is the way in.</span></div>
<div class="kv"><span class="k">output</span><span class="v">What the module agrees to hand out. This is the way out.</span></div>
<div class="kv"><span class="k">interface</span><span class="v">All variables plus outputs: the contract between author and caller.</span></div>
<div class="kv"><span class="k">composition</span><span class="v">The root feeds one module's output into something else, like assembling parts.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Root</span><span class="lz-t">Passes inputs</span><span class="lz-d"><code>name</code>, <code>zone</code>, <code>origin_ip</code>, paths to block.</span></div>
<div class="lz-step"><span class="lz-k">site module</span><span class="lz-t">Does the inside work</span><span class="lz-d">Builds the host name, creates the DNS record and bucket, writes the WAF rule.</span></div>
<div class="lz-step"><span class="lz-k">site module</span><span class="lz-t">Returns outputs</span><span class="lz-d"><code>url</code>, <code>bucket_name</code>, <code>waf_rules</code>.</span></div>
<div class="lz-step"><span class="lz-k">Root</span><span class="lz-t">Uses outputs</span><span class="lz-d">Prints addresses and collects the WAF rules of every site in one place.</span></div>
</div>

<h3>When a module is worth writing</h3>
<p>The Terraform documentation advises using modules in moderation, and <strong>not</strong> writing modules that are only a thin wrapper around a single resource. The sign: you cannot think of a module name that differs from the resource inside. Then use the resource directly.</p>
<table><thead><tr><th>Situation</th><th>What to do</th></tr></thead><tbody>
<tr><td>One bucket, created once</td><td>Write the <code>resource</code> in the root</td></tr>
<tr><td>"DNS + bucket + WAF" repeated for each website</td><td>A <code>site</code> module: it packages a <strong>concept</strong> ("one website")</td></tr>
<tr><td>Two similar blocks today that will drift apart tomorrow</td><td>Keep the repetition until the shape is clear</td></tr>
</tbody></table>
<p><strong>WAF</strong> (Web Application Firewall, a filter for web requests) here means rules that block paths scanners like to try, such as <code>/.env</code>. <strong>DNS</strong> is the directory that turns a domain name into an IP address. A <strong>bucket</strong> is a container for files in object storage such as R2.</p>

<h3>Design the interface before the inside</h3>
<p>The first question is not "what goes in the module" but "what <em>must</em> the caller decide". Every extra variable is something to read, to test, and hard to remove later.</p>
<table><thead><tr><th>Input</th><th>Required?</th><th>Why the caller chooses it</th></tr></thead><tbody>
<tr><td><code>name</code></td><td>Yes</td><td>One per website; gives the sub-domain and bucket name</td></tr>
<tr><td><code>zone</code></td><td>Yes</td><td>A domain that already exists</td></tr>
<tr><td><code>origin_ip</code></td><td>Yes</td><td>The server behind the site</td></tr>
<tr><td><code>extra_records</code></td><td>No (empty by default)</td><td>Sometimes more records are needed. The key <code>web</code> is reserved for the main record</td></tr>
<tr><td><code>blocked_paths</code></td><td>No (has a default)</td><td>The default is enough for most sites</td></tr>
</tbody></table>
<p>What is <strong>not</strong> a variable: the main record type (always <code>A</code>), proxying, the bucket naming scheme. Those are house rules. The module exists to keep them identical.</p>
<p>Not declaring variables for them is not enough: check that no <em>other</em> variable offers a way round. Here one does. The module combines records with <code>merge({ web = ... }, var.extra_records)</code>, and on a duplicate key <code>merge</code> lets <strong>the later map win</strong>. A caller passing <code>extra_records = { web = ... }</code> would replace the whole main record. So <code>extra_records</code> has a <code>validation</code> that forbids the key <code>web</code>. Swapping the order inside <code>merge</code> would also keep the rule, but the caller's entry would then be dropped <em>silently</em>; an error tells them at once.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Module writes</span><span class="lz-t">web = A, proxied</span><span class="lz-d">The first map in <code>merge</code>.</span></div>
<div class="lz-step"><span class="lz-k">Caller passes</span><span class="lz-t">web = CNAME, not proxied</span><span class="lz-d">The later map, same key <code>web</code>.</span></div>
<div class="lz-step"><span class="lz-k">No guard</span><span class="lz-t">The caller wins</span><span class="lz-d">The house rule is gone and the plan raises no error.</span></div>
<div class="lz-step"><span class="lz-k">With validation</span><span class="lz-t">The plan stops</span><span class="lz-d">The error points at the line that passed the value.</span></div>
</div>
<p>The WAF hides an architecture trap. According to the Cloudflare documentation, each <strong>phase</strong> (a stage of request processing) has at most <strong>one</strong> entry point ruleset per zone. For a zone, your own WAF rules are normally placed in that set. If every module call created its own, two sites on the same zone would fight over one slot. So the <code>site</code> module <strong>only returns rules</strong>, and the root creates the single ruleset.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Belongs to the zone (one copy)</span><span class="lz-v">The zone's WAF ruleset: kept by the root, which collects rules from every site.</span></div>
<div class="lz-layer"><span class="lz-k">Belongs to a site (one copy each)</span><span class="lz-v">DNS records, upload bucket, its own list of rules: the <code>site</code> module.</span></div>
<div class="lz-layer"><span class="lz-k">Already exists, not created</span><span class="lz-v">Zone and VPS: passed into the module as inputs.</span></div>
</div>

<h3>Step by step (1): build the site module</h3>
<p>Each <code>terraform_data</code> below stands in for a real resource, so everything runs without a network. The folder tree:</p>
<pre><code class="language-text">~/iac-lab/site-mod/
  main.tf                  # root: calls the module, wires outputs
  two.tfvars               # two sites (used later)
  attack.tfvars            # hostile input (used later)
  interface.mjs            # reads the module interface
  modules/site/
    versions.tf
    variables.tf           # way in
    main.tf                # inside
    outputs.tf             # way out
    README.md
    examples/basic/main.tf</code></pre>
<p><code>modules/site/versions.tf</code> only states the minimum version:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}</code></pre>
<p><code>modules/site/variables.tf</code> (a first draft: <code>extra_records</code> already guards the key <code>web</code>, while <code>blocked_paths</code> still lacks two things we will trip over). <code>optional(bool, false)</code> means the field may be omitted and then equals <code>false</code>:</p>
<pre><code class="language-text">variable "name" {
  description = "Short site name. Becomes the sub-domain and the bucket prefix."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,30}$", var.name))
    error_message = "name must be 2-31 chars: lowercase letters, digits, dashes."
  }
}

variable "zone" {
  description = "Existing DNS zone, for example lab.example."
  type        = string
}

variable "origin_ip" {
  description = "Public IPv4 address of the server behind the site."
  type        = string
}

variable "extra_records" {
  description = "More records for this site, keyed by a stable label."
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = optional(bool, false)
  }))
  default  = {}
  nullable = false

  validation {
    condition     = !contains(keys(var.extra_records), "web")
    error_message = "The key &#92;"web&#92;" is reserved for the main record of the module."
  }
}

variable "blocked_paths" {
  description = "Exact URL paths the WAF must block for this site."
  type        = list(string)
  default     = ["/.env", "/wp-login.php"]
}</code></pre>
<p><code>modules/site/main.tf</code>:</p>
<pre><code class="language-text">locals {
  hostname = "&#36;{var.name}.&#36;{var.zone}"

  records = merge(
    { web = { name = local.hostname, type = "A", content = var.origin_ip, proxied = true } },
    var.extra_records,
  )

  quoted_paths = join(" ", [for p in var.blocked_paths : "&#92;"&#36;{p}&#92;""])
}

# Stand-in for cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each         = local.records
  triggers_replace = each.value.type
  input            = each.value
}

# Stand-in for cloudflare_r2_bucket: renaming a bucket means a new bucket.
resource "terraform_data" "bucket" {
  triggers_replace = "&#36;{var.name}-uploads"
  input            = "&#36;{var.name}-uploads"
}</code></pre>
<p><code>modules/site/outputs.tf</code>:</p>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.hostname}"
}

output "bucket_name" {
  description = "Name of the uploads bucket, for the application's .env file."
  value       = terraform_data.bucket.output
}

output "waf_rules" {
  description = "WAF rules this site needs. The caller puts them in the zone ruleset."
  value = length(var.blocked_paths) == 0 ? [] : [{
    ref        = "&#36;{var.name}-blocked-paths"
    action     = "block"
    expression = "(http.host eq &#92;"&#36;{local.hostname}&#92;" and http.request.uri.path in {&#36;{local.quoted_paths}})"
  }]
}</code></pre>
<p>And the root <code>main.tf</code>. <code>for_each</code> on a <code>module</code> block gives one copy per site; the key (<code>labflow</code>) becomes part of the address in state:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "sites" {
  type = map(object({
    origin_ip     = string
    blocked_paths = optional(list(string))
  }))
  default = {
    labflow = { origin_ip = "203.0.113.10" }
  }
}

module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name          = each.key
  zone          = "lab.example"
  origin_ip     = each.value.origin_ip
  blocked_paths = each.value.blocked_paths
}

# One zone has ONE custom-rules ruleset, so the root builds it from every site.
resource "terraform_data" "zone_waf" {
  input = flatten([for s in module.site : s.waf_rules])
}

output "urls" {
  value = { for key, s in module.site : key =&gt; s.url }
}

output "buckets" {
  value = { for key, s in module.site : key =&gt; s.bucket_name }
}</code></pre>
<div class="callout warn"><p><strong>A local module path</strong> starts with <code>./</code> or <code>../</code> and is relative to the folder containing the call. Whenever you add or change a <code>source</code>, run <code>terraform init</code> again.</p></div>
<pre><code class="language-bash">cd ~/iac-lab/site-mod
terraform init
terraform plan</code></pre>
<div class="out">$ terraform init

Initializing the backend...
Initializing modules...
- site in modules/site

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!</div>

<h3>Step by step (2): null overrides the default</h3>
<p>The first plan fails:</p>
<div class="out">$ terraform plan
…
Plan: 2 to add, 0 to change, 0 to destroy.

Error: Iteration over null value

  on modules/site/main.tf line 9, in locals:
   9:   quoted_paths = join(" ", [for p in var.blocked_paths : "&#92;"&#36;{p}&#92;""])
    ├────────────────
    │ var.blocked_paths is null

A null value cannot be used as the collection in a 'for' expression.
[exit 1]</div>
<p>What happened? The root declares <code>blocked_paths = optional(list(string))</code>. A site that does not set it has the value <code>null</code> ("nothing"). The root passes that <code>null</code> into the module. By default a variable <strong>accepts null</strong>, so <code>null</code> beats the default value.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking a <code>default</code> means never empty.</strong> <code>default</code> is only certain to apply when the caller <em>does not write</em> the argument. If it is written and evaluates to <code>null</code>, the module receives <code>null</code>. Avoid it: add <code>nullable = false</code> to the variable, and <code>null</code> is then replaced by the <code>default</code>.</p></div>
<p>Add <strong>one line</strong>, <code>nullable = false</code>, to the <code>blocked_paths</code> variable in <code>variables.tf</code>, then:</p>
<pre><code class="language-bash">terraform apply          <span class="tok-comment"># read the plan, type yes</span>
terraform state list
terraform output</code></pre>
<p>The authoring machine used <code>-auto-approve</code> to record the output:</p>
<div class="out">…
Plan: 3 to add, 0 to change, 0 to destroy.
…
module.site["labflow"].terraform_data.bucket: Creating...
module.site["labflow"].terraform_data.bucket: Creation complete after 0s [id=1c9ca461-6331-0b11-fdae-5093f97c4664]
module.site["labflow"].terraform_data.record["web"]: Creating...
module.site["labflow"].terraform_data.record["web"]: Creation complete after 0s [id=02e46bad-fa6e-6917-94d3-1265ba9f9e02]
terraform_data.zone_waf: Creating...
terraform_data.zone_waf: Creation complete after 0s [id=ec7d7ee7-0307-2c93-6ebd-3474a1d82602]

Apply complete! Resources: 3 added, 0 changed, 0 destroyed.

Outputs:

buckets = {
  "labflow" = "labflow-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
}</div>
<div class="out">$ terraform state list
terraform_data.zone_waf
module.site["labflow"].terraform_data.bucket
module.site["labflow"].terraform_data.record["web"]
$ terraform output
buckets = {
  "labflow" = "labflow-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
}</div>
<p>Read the address <code>module.site["labflow"].terraform_data.bucket</code> as: module <code>site</code>, copy <code>labflow</code>, resource <code>bucket</code> inside. Remember that moving existing resources into a module changes their addresses; keeping the real objects with a <code>moved</code> block was covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>

<h3>The edge of the box: four caller mistakes</h3>
<p>Break it on purpose. First, the root reaches inside the module. Create <code>peek.tf</code> in the root:</p>
<pre><code class="language-text"># Trying to reach inside the module from the root.
output "peek" {
  value = module.site["labflow"].terraform_data.bucket.id
}</code></pre>
<pre><code class="language-bash">terraform validate
rm peek.tf</code></pre>
<div class="out">$ terraform validate

Error: Unsupported attribute

  on peek.tf line 2, in output "peek":
   2:   value = module.site["labflow"].terraform_data.bucket.id
    ├────────────────
    │ module.site["labflow"] is a object

This object does not have an attribute named "terraform_data".
[exit 1]</div>
<p>From outside, a module is just <strong>an object made of its outputs</strong>. The resources inside are invisible. To use something, the module must declare an output; to see it in <code>terraform output</code>, the root must declare an output once more.</p>
<p>Second, add an argument the module does not declare (<code>bucket_acl = "public-read"</code>). Third, delete the <code>zone</code> line:</p>
<div class="out">$ terraform validate

Error: Unsupported argument

  on main.tf line 20, in module "site":
  20:   bucket_acl    = "public-read"

An argument named "bucket_acl" is not expected here.
[exit 1]</div>
<div class="out">$ terraform validate

Error: Missing required argument

  on main.tf line 15, in module "site":
  15: module "site" {

The argument "zone" is required, but no definition was found.
[exit 1]</div>
<p>Both are caught at <code>validate</code>, before any infrastructure is touched. The caller cannot pass an argument the module does not declare: there is no argument here that makes a bucket public. Restore <code>main.tf</code>.</p>
<p>The fourth is harder to see, because it goes through a <em>valid</em> argument. Add to the call:</p>
<pre><code class="language-text">  extra_records = { web = { name = "labflow.lab.example", type = "CNAME", content = "evil.example" } }</code></pre>
<p>To show what the guard is worth, the authoring machine temporarily <strong>removed</strong> the <code>validation</code> block of <code>extra_records</code> and ran <code>terraform plan</code>:</p>
<div class="out">…
  # module.site["labflow"].terraform_data.record["web"] must be replaced
-/+ resource "terraform_data" "record" {
      ~ id               = "02e46bad-fa6e-6917-94d3-1265ba9f9e02" -&gt; (known after apply)
      ~ input            = {
          ~ content = "203.0.113.10" -&gt; "evil.example"
            name    = "labflow.lab.example"
          ~ proxied = true -&gt; false
          ~ type    = "A" -&gt; "CNAME"
        }
      ~ output           = {
          - content = "203.0.113.10"
          - name    = "labflow.lab.example"
          - proxied = true
          - type    = "A"
        } -&gt; (known after apply)
      ~ triggers_replace = "A" -&gt; "CNAME"
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>The main record is replaced: new type, new target, <code>proxied = false</code>, and the plan does not complain. Put the <code>validation</code> block back and run again:</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 20, in module "site":
  20:   extra_records = { web = { name = "labflow.lab.example", type = "CNAME", content = "evil.example" } }
    ├────────────────
    │ var.extra_records is map of object with 1 element

The key "web" is reserved for the main record of the module.

This was checked by the validation rule at modules/site/variables.tf:32,3-13.
[exit 1]</div>
<p>This guard protects only the <strong>key</strong> <code>web</code>. An entry under another key with the same <code>name</code> as the site still creates an extra record for that host name, so a reviewer must still read the plan. Restore <code>main.tf</code> before going on.</p>

<h3>Attacker's view: one input string rewrites a firewall rule</h3>
<p>The module pastes <code>blocked_paths</code> into a Cloudflare <strong>expression</strong> (a condition). Pasting strings without checking is the same family of bug as SQL injection (smuggling code in through data). Hypothetical situation: the team lets whoever builds <code>labflow</code> edit their own values file through a pull request. This is <code>attack.tfvars</code>:</p>
<pre><code class="language-text">sites = {
  labflow = {
    origin_ip     = "203.0.113.10"
    blocked_paths = ["/a&#92;"}) or (http.host in {&#92;"portfolio.lab.example"]
  }
}</code></pre>
<pre><code class="language-bash">terraform plan -var-file=attack.tfvars</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.zone_waf will be updated in-place
  ~ resource "terraform_data" "zone_waf" {
        id     = "ec7d7ee7-0307-2c93-6ebd-3474a1d82602"
      ~ input  = [
          ~ {
              ~ expression = "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/.env&#92;" &#92;"/wp-login.php&#92;"})" -&gt; "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/a&#92;"}) or (http.host in {&#92;"portfolio.lab.example&#92;"})"
                # (2 unchanged attributes hidden)
            },
        ]
      ~ output = [
          - {
              - action     = "block"
              - expression = "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/.env&#92;" &#92;"/wp-login.php&#92;"})"
              - ref        = "labflow-blocked-paths"
            },
        ] -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Read the <code>expression</code> after the arrow: the quote and brackets inside the "path" closed the condition early and added <code>or (http.host in {"portfolio.lab.example"})</code>. The <code>labflow</code> rule now <strong>blocks the whole portfolio site as well</strong>. The plan still looks calm, "1 to change", and is easy to approve.</p>
<p>The defence is to check at the door. Change the <code>blocked_paths</code> variable to:</p>
<pre><code class="language-text">variable "blocked_paths" {
  description = "Exact URL paths the WAF must block for this site."
  type        = list(string)
  default     = ["/.env", "/wp-login.php"]
  nullable    = false

  validation {
    condition     = alltrue([for p in var.blocked_paths : can(regex("^/[A-Za-z0-9._/-]*$", p))])
    error_message = "Each path must start with / and use only letters, digits, . _ - /."
  }
}</code></pre>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on main.tf line 22, in module "site":
  22:   blocked_paths = each.value.blocked_paths
    ├────────────────
    │ var.blocked_paths is list of string with 1 element

Each path must start with / and use only letters, digits, . _ - /.

This was checked by the validation rule at modules/site/variables.tf:44,3-13.
[exit 1]</div>
<p>Note that the message points at the <strong>line in the root</strong> that passed the value, and says which file holds the rule. The rule allows only letters, digits and <code>. _ - /</code>: listing what is <em>allowed</em> is safer than listing what is forbidden. Validation does not replace a reviewer who reads the plan.</p>

<h3>Composition: a second site, one shared ruleset</h3>
<p>The file <code>two.tfvars</code>:</p>
<pre><code class="language-text">sites = {
  labflow   = { origin_ip = "203.0.113.10" }
  portfolio = { origin_ip = "203.0.113.20", blocked_paths = ["/.git/config"] }
}</code></pre>
<pre><code class="language-bash">terraform plan -var-file=two.tfvars
terraform apply -var-file=two.tfvars
terraform state list
terraform output</code></pre>
<div class="out">…
  # terraform_data.zone_waf will be updated in-place
  ~ resource "terraform_data" "zone_waf" {
        id     = "ec7d7ee7-0307-2c93-6ebd-3474a1d82602"
      ~ input  = [
            {
                action     = "block"
                expression = "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/.env&#92;" &#92;"/wp-login.php&#92;"})"
                ref        = "labflow-blocked-paths"
            },
          + {
              + action     = "block"
              + expression = "(http.host eq &#92;"portfolio.lab.example&#92;" and http.request.uri.path in {&#92;"/.git/config&#92;"})"
              + ref        = "portfolio-blocked-paths"
            },
        ]
…
  # module.site["portfolio"].terraform_data.bucket will be created
  + resource "terraform_data" "bucket" {
      + id               = (known after apply)
      + input            = "portfolio-uploads"
      + output           = (known after apply)
      + triggers_replace = "portfolio-uploads"
    }

  # module.site["portfolio"].terraform_data.record["web"] will be created
  + resource "terraform_data" "record" {
      + id               = (known after apply)
      + input            = {
          + content = "203.0.113.20"
          + name    = "portfolio.lab.example"
          + proxied = true
          + type    = "A"
        }
      + output           = (known after apply)
      + triggers_replace = "A"
    }

Plan: 2 to add, 1 to change, 0 to destroy.
…</div>
<p>Read the plan: the new site is <strong>two <code>+</code> marks</strong>. The old site does not appear, so it is unchanged. Only the shared ruleset has <strong><code>~</code></strong> because one rule is added. After apply:</p>
<div class="out">…
$ terraform state list
terraform_data.zone_waf
module.site["labflow"].terraform_data.bucket
module.site["labflow"].terraform_data.record["web"]
module.site["portfolio"].terraform_data.bucket
module.site["portfolio"].terraform_data.record["web"]
$ terraform output
buckets = {
  "labflow" = "labflow-uploads"
  "portfolio" = "portfolio-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
  "portfolio" = "https://portfolio.lab.example"
}</div>
<p>The wiring is one expression in the root: <code>flatten([for s in module.site : s.waf_rules])</code>. Each site returns a list; <code>flatten</code> merges those lists into one.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">module.site["labflow"]</div><div class="lz-nsub">Returns <code>url</code>, <code>bucket_name</code>, <code>waf_rules</code> (1 rule).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">module.site["portfolio"]</div><div class="lz-nsub">Same inside, different inputs, returns its own outputs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.zone_waf (root)</div><div class="lz-nsub">Receives rules from 1 and 2. The only place that writes the zone's ruleset.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">outputs urls, buckets (root)</div><div class="lz-nsub">Hand information to people or to the next tool.</div></div></div>
</div>
<p>The Terraform documentation calls this principle <strong>dependency inversion</strong>: a module does not go looking for what it needs, it is <strong>given</strong> it. The <code>site</code> module does not look up the zone or create the server. So the same module works with a test zone, a real zone, or fake values in an example.</p>

<h3>One line inside a module reaches every caller</h3>
<p>A teammate dislikes the word "uploads" and changes it to <code>-media</code> in <code>modules/site/main.tf</code> (both places):</p>
<div class="out">…
Terraform will perform the following actions:

  # module.site["labflow"].terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "1c9ca461-6331-0b11-fdae-5093f97c4664" -&gt; (known after apply)
      ~ input            = "labflow-uploads" -&gt; "labflow-media"
      ~ output           = "labflow-uploads" -&gt; (known after apply)
      ~ triggers_replace = "labflow-uploads" -&gt; "labflow-media"
    }

  # module.site["portfolio"].terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "24d5196e-fedb-db77-9330-8f0b6812f109" -&gt; (known after apply)
      ~ input            = "portfolio-uploads" -&gt; "portfolio-media"
      ~ output           = "portfolio-uploads" -&gt; (known after apply)
      ~ triggers_replace = "portfolio-uploads" -&gt; "portfolio-media"
    }

Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<p>Two <code>-/+</code> marks (destroy, then create). With real buckets this plan asks to <strong>delete the bucket holding the images</strong> of <strong>both sites</strong> in order to create one with the new name. What happens next depends on the case:</p>
<table><thead><tr><th>Real bucket</th><th>Result</th></tr></thead><tbody>
<tr><td>Has <code>prevent_destroy</code> (the Cloudflare version below)</td><td><code>plan</code> fails and stops; nothing has been touched</td></tr>
<tr><td>No guard, bucket still has files</td><td>The delete fails during apply: R2 does not delete a bucket that still holds objects</td></tr>
<tr><td>No guard, bucket is empty</td><td>The bucket really is replaced</td></tr>
</tbody></table>
<p>The author sees a one-line diff; only the plan reader sees the consequence. Put <code>uploads</code> back and do not apply.</p>
<p>This is also why a shared module needs <strong>versions</strong>: each caller chooses when to take a change. That is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">lesson 5.2</a>.</p>

<h3>Dependencies follow outputs, not the box</h3>
<p>Suppose the root has a <code>smoke</code> step (a smoke test: call the site to see it is alive). Compare three cases on the dependency graph. A: <code>input = module.site["labflow"].url</code>. B: <code>depends_on = [module.site]</code>. C: see what the two outputs depend on. Create <code>smoke.tf</code> in the root, run the command shown in the output, then delete the file:</p>
<pre><code class="language-text"># A: reference one output. For B, replace "input" with depends_on = [module.site].
resource "terraform_data" "smoke" {
  input = module.site["labflow"].url
}</code></pre>
<div class="out"># A
$ terraform graph -type=plan | grep 'smoke (expand)" -&gt;'
"[root] terraform_data.smoke (expand)" -&gt; "[root] module.site.output.url (expand)"
"[root] terraform_data.smoke (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
# B
$ terraform graph -type=plan | grep 'smoke (expand)" -&gt;'
"[root] terraform_data.smoke (expand)" -&gt; "[root] module.site (close)"
# C
$ terraform graph -type=plan | grep -E '^.*output.(url|bucket_name) &#92;(expand&#92;)" -&gt;'
"[root] module.site.output.bucket_name (expand)" -&gt; "[root] module.site.terraform_data.bucket (expand)"
"[root] module.site.output.url (expand)" -&gt; "[root] module.site.local.hostname (expand)"</div>
<p>Read <code>X -&gt; Y</code> as "X needs Y".</p>
<ul>
<li><strong>A</strong>: <code>smoke</code> waits only for the <code>url</code> output.</li>
<li><strong>B</strong>: <code>smoke</code> waits for <em>the whole module</em>.</li>
<li><strong>C</strong>: <code>bucket_name</code> waits for the bucket, while <code>url</code> waits only for a string being built (<code>local.hostname</code>).</li>
</ul>
<p>The surprising result of A + C: referencing <code>url</code> does <strong>not</strong> make the check wait for the DNS record. If an output promises "the site exists at this address", say so inside the module (the lab module above leaves this line out on purpose so you can see case C; the Cloudflare version below has it):</p>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.hostname}"
  depends_on  = [terraform_data.record]
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — wrong order, so you add <code>depends_on = [module.site]</code>.</strong> It works but waits for everything in the module, including unrelated parts, and the plan may have to leave many values unknown until apply. Avoid it: pass exactly the output you use; if an output must wait for a resource, put <code>depends_on</code> inside that <code>output</code> block.</p></div>

<h3>Do not nest too deeply</h3>
<p>A module may call modules. The authoring machine built three levels: the root calls <code>platform</code>, <code>platform</code> calls <code>site</code>, <code>site</code> calls <code>dns</code>. The two middle levels only pass variables down:</p>
<pre><code class="language-text"># modules/platform/main.tf: it only passes the value down
variable "ip" {
  type = string
}

module "site" {
  source = "../site"
  ip     = var.ip
}</code></pre>
<div class="out">…
module.platform.module.site.module.dns.terraform_data.record: Creating...
module.platform.module.site.module.dns.terraform_data.record: Creation complete after 0s [id=4f36ae7b-2cff-6388-f05e-3c7be42bb3e2]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ terraform state list
module.platform.module.site.module.dns.terraform_data.record</div>
<p>The address is already long. The bottom level has a <code>ttl</code> variable (how long a DNS answer is remembered). The root wants to set it:</p>
<div class="out">$ terraform validate

Error: Unsupported argument

  on main.tf line 4, in module "platform":
   4:   ttl    = 60

An argument named "ttl" is not expected here.
[exit 1]</div>
<p>Variables do not "tunnel" through levels. To set <code>ttl</code> from the root you must declare and pass it at <strong>every</strong> middle level. Outputs travelling up work the same way.</p>
<table><thead><tr><th></th><th>Flat tree (root calls child modules)</th><th>Three levels deep</th></tr></thead><tbody>
<tr><td>Adding an option</td><td>Edit the module and the call</td><td>Also edit every middle level</td></tr>
<tr><td>Wiring outputs to inputs</td><td>Visible in the root</td><td>Hidden inside</td></tr>
<tr><td>Reading a plan</td><td><code>module.site["x"]...</code></td><td><code>module.a.module.b.module.c...</code></td></tr>
</tbody></table>
<p>The Terraform documentation strongly recommends keeping the module tree <strong>flat</strong> in most cases, with only one level of child modules. Compose modules in the root instead of having them call each other.</p>
<p>In the same spirit: <strong>a reusable module must not contain a <code>provider</code> block</strong>. A <strong>provider</strong> is the vendor specialist that talks to an API.</p>
<pre><code class="language-text"># modules/site/main.tf — do NOT do this in a reusable module.
provider "cloudflare" {
  api_token = var.api_token
}</code></pre>
<div class="callout danger"><p>According to the documentation, a module that configures its own provider <strong>cannot be called with <code>count</code>, <code>for_each</code> or <code>depends_on</code></strong>. A module only states which provider it <em>needs</em> (<code>required_providers</code>); the root configures the token. (Not run in this lesson: it needs an external provider.)</p></div>
<h4>So where does a child module get its provider?</h4>
<p>Think of the root as the home owner who holds the keys, and the child module as a tradesperson. The <strong>default key</strong> (a <code>provider</code> block without <code>alias</code>) hangs by the door and is picked up automatically. A <strong>spare key</strong> (a block with an <code>alias</code>, a separate name for a second configuration) must be handed over.</p>
<table><thead><tr><th>The module needs</th><th>Inside the child module</th><th>In the root <code>module</code> block</th></tr></thead><tbody>
<tr><td>The default configuration</td><td><code>required_providers</code></td><td>Nothing: inherited automatically</td></tr>
<tr><td>One aliased configuration of the root</td><td><code>required_providers</code></td><td><code>providers = { cloudflare = cloudflare.client }</code></td></tr>
<tr><td>Several configurations at once</td><td>Add <code>configuration_aliases</code></td><td><code>providers</code> fills every slot</td></tr>
</tbody></table>
<p>Example one: the same module, one call using the default token and one using a client's token. Inside <code>providers</code>, the <strong>left side</strong> is the name the child module uses and the <strong>right side</strong> is a configuration in the root.</p>
<pre><code class="language-text"># Root main.tf. Two configurations of the same provider.
provider "cloudflare" {} # default: no alias

provider "cloudflare" {
  alias     = "client"
  api_token = var.client_api_token
}

# No "providers" argument: the module inherits the default configuration.
module "site" {
  source = "./modules/site"
  # ... inputs ...
}

# An aliased configuration is never inherited: pass it explicitly.
module "client_site" {
  source = "./modules/site"
  providers = {
    cloudflare = cloudflare.client # left: name in the module, right: in the root
  }
  # ... inputs ...
}</code></pre>
<p>Example two: a module that needs two tokens at once, one for DNS and one for R2. <code>configuration_aliases</code> declares two "sockets" that the caller must both plug in:</p>
<pre><code class="language-text"># modules/site/versions.tf: this module needs TWO configurations.
terraform {
  required_providers {
    cloudflare = {
      source                = "cloudflare/cloudflare"
      version               = "&gt;= 5.30.0, &lt; 6.0.0"
      configuration_aliases = [cloudflare.dns, cloudflare.storage]
    }
  }
}

# modules/site/main.tf: each resource says which one it uses.
resource "cloudflare_dns_record" "web" {
  provider = cloudflare.dns
  # ... arguments ...
}

resource "cloudflare_r2_bucket" "uploads" {
  provider = cloudflare.storage
  # ... arguments ...
}

# Root main.tf: fill both slots. The two aliases on the right live in the root.
module "site" {
  source = "./modules/site"
  providers = {
    cloudflare.dns     = cloudflare.zone_token
    cloudflare.storage = cloudflare.r2_token
  }
  # ... inputs ...
}</code></pre>
<div class="callout warn"><p><strong>These two snippets are not run in this lesson</strong> (they need the Cloudflare provider; they have only passed <code>terraform fmt -check</code>, and the <code>...</code> lines stand for omitted parts). Inheritance covers provider <em>configurations</em> only: each module must still declare <code>required_providers</code> with the right <code>source</code>.</p></div>

<h3>README and example: so the next person need not read the inside</h3>
<p>The layout the Terraform documentation suggests for a module: <code>README.md</code>, <code>main.tf</code>, <code>variables.tf</code>, <code>outputs.tf</code>, an <code>examples/</code> folder (and a <code>LICENSE</code> if you publish it). Every variable and output should have a <code>description</code>. Our README is short and also says what the module does <strong>not</strong> do:</p>
<pre><code class="language-text"># Module: site

One web site on an existing zone: DNS records, an uploads bucket, WAF rules.

## What it does NOT do
- It does not create the zone or the server.
- It does not let callers redefine the main record: the key &#96;web&#96; is reserved.
- It does not apply the WAF ruleset: it only returns &#96;waf_rules&#96;.

## Usage
See &#96;examples/basic&#96;.

## Requirements
Terraform &gt;= 1.5.0.</code></pre>
<p>The example is the smallest working call, in <code>examples/basic/main.tf</code>:</p>
<pre><code class="language-text"># The smallest working call. Run: terraform init &amp;&amp; terraform plan
module "site" {
  source = "../.."

  name      = "demo"
  zone      = "lab.example"
  origin_ip = "203.0.113.10"
}

output "url" {
  value = module.site.url
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/site-mod/modules/site/examples/basic
terraform init &amp;&amp; terraform validate
terraform plan
cd ~/iac-lab/site-mod</code></pre>
<div class="out">…
- site in ../..
…
$ terraform validate
Success! The configuration is valid.
[exit 0]
…
Plan: 2 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + url = "https://demo.lab.example"</div>
<p>(The <code>[exit …]</code> line is the exit code, added by the lesson's script.) A runnable example beats a snippet pasted in a README, because CI can run it and notice when the interface changes. For a module published in its own repository, the documentation advises that examples use the same <code>source</code> address an outside caller would use rather than <code>../..</code>.</p>
<p>A hand-written variable list in a README goes stale. Terraform can export the interface as JSON; this Node script reads it and <strong>fails</strong> when a description is missing:</p>
<pre><code class="language-javascript">// Reads the module interface from "terraform show -json &lt;planfile&gt;" and prints it.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(0, 'utf8'));
const mod = plan.configuration.root_module.module_calls.site.module;
let missing = 0;

const check = (kind, name, item, extra) =&gt; {
  if (!item.description) missing += 1;
  console.log(&#96;&#36;{kind} &#36;{name.padEnd(14)} &#36;{extra.padEnd(9)} &#36;{item.description ?? '!! NO DESCRIPTION'}&#96;);
};

for (const [name, v] of Object.entries(mod.variables)) {
  check('in ', name, v, 'default' in v ? 'optional' : 'REQUIRED');
}
for (const [name, o] of Object.entries(mod.outputs)) check('out', name, o, '');

console.log(&#96;&#36;{Object.keys(mod.variables).length} inputs, &#36;{Object.keys(mod.outputs).length} outputs, &#36;{missing} without description&#96;);
process.exit(missing ? 1 : 0);</code></pre>
<pre><code class="language-bash">terraform plan -var-file=two.tfvars -out=tfplan
terraform show -json tfplan | node interface.mjs
rm tfplan</code></pre>
<div class="out">$ terraform plan -var-file=two.tfvars -out=tfplan
$ terraform show -json tfplan | node interface.mjs
in  blocked_paths  optional  Exact URL paths the WAF must block for this site.
in  extra_records  optional  More records for this site, keyed by a stable label.
in  name           REQUIRED  Short site name. Becomes the sub-domain and the bucket prefix.
in  origin_ip      REQUIRED  Public IPv4 address of the server behind the site.
in  zone           REQUIRED  Existing DNS zone, for example lab.example.
out bucket_name              Name of the uploads bucket, for the application's .env file.
out url                      Public HTTPS address of the site.
out waf_rules                WAF rules this site needs. The caller puts them in the zone ruleset.
5 inputs, 3 outputs, 0 without description
[exit 0]</div>
<p>Delete the <code>description</code> line of the <code>zone</code> variable and run again:</p>
<div class="out">…
in  zone           REQUIRED  !! NO DESCRIPTION
out bucket_name              Name of the uploads bucket, for the application's .env file.
out url                      Public HTTPS address of the site.
out waf_rules                WAF rules this site needs. The caller puts them in the zone ruleset.
5 inputs, 3 outputs, 1 without description
[exit 1]</div>
<p>Put the line back afterwards. Exit code 1 is enough for a pipeline to block the pull request. Community tools generate such tables (terraform-docs, for example); this lesson does not install one. The <code>tfplan</code> file can contain secrets: delete it after use and never commit it.</p>

<h3>The real Cloudflare version: same design, real provider</h3>
<p>The child module states which provider it needs and receives <code>account_id</code> and <code>zone_id</code> from outside. <code>modules/site/versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  # Say which provider is needed. No "provider" block in a reusable module.
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "&gt;= 5.30.0, &lt; 6.0.0"
    }
  }
}</code></pre>
<p><code>modules/site/variables.tf</code> (compared with the lab: adds <code>account_id</code> and <code>zone_id</code>, renames <code>zone</code> to <code>zone_name</code>, drops <code>extra_records</code>):</p>
<pre><code class="language-text">variable "account_id" {
  description = "Cloudflare account that owns the bucket."
  type        = string
}

variable "zone_id" {
  description = "ID of an existing zone. The caller looks it up."
  type        = string
}

variable "zone_name" {
  description = "Name of that zone, for example lab.example."
  type        = string
}

variable "name" {
  description = "Short site name. Becomes the sub-domain and the bucket prefix."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,30}$", var.name))
    error_message = "name must be 2-31 chars: lowercase letters, digits, dashes."
  }
}

variable "origin_ip" {
  description = "Public IPv4 address of the server behind the site."
  type        = string
}

variable "blocked_paths" {
  description = "Exact URL paths the WAF must block for this site."
  type        = list(string)
  default     = ["/.env", "/wp-login.php"]
  nullable    = false

  validation {
    condition     = alltrue([for p in var.blocked_paths : can(regex("^/[A-Za-z0-9._/-]*$", p))])
    error_message = "Each path must start with / and use only letters, digits, . _ - /."
  }
}</code></pre>
<p><code>modules/site/main.tf</code>:</p>
<pre><code class="language-text">locals {
  hostname     = "&#36;{var.name}.&#36;{var.zone_name}"
  quoted_paths = join(" ", [for p in var.blocked_paths : "&#92;"&#36;{p}&#92;""])
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = local.hostname
  type    = "A"
  content = var.origin_ip
  proxied = true
  ttl     = 1
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "&#36;{var.name}-uploads"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p><code>modules/site/outputs.tf</code>:</p>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.hostname}"
  depends_on  = [cloudflare_dns_record.web]
}

output "bucket_name" {
  description = "Name of the uploads bucket."
  value       = cloudflare_r2_bucket.uploads.name
}

output "waf_rules" {
  description = "WAF rules this site needs, for the zone ruleset."
  value = length(var.blocked_paths) == 0 ? [] : [{
    ref         = "&#36;{var.name}-blocked-paths"
    description = "Blocked paths for &#36;{local.hostname}"
    action      = "block"
    enabled     = true
    expression  = "(http.host eq &#92;"&#36;{local.hostname}&#92;" and http.request.uri.path in {&#36;{local.quoted_paths}})"
  }]
}</code></pre>
<p>Root: configure the provider once, look up the zone once, own the single WAF ruleset.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "sites" {
  type = map(object({
    origin_ip = string
  }))
}

# Looked up once here, then passed into every module call.
data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }
}

module "site" {
  source   = "./modules/site"
  for_each = var.sites

  account_id = data.cloudflare_zone.lab.account.id
  zone_id    = data.cloudflare_zone.lab.id
  zone_name  = var.zone_name
  name       = each.key
  origin_ip  = each.value.origin_ip
}

# The only custom-rules ruleset of this zone. It owns EVERY rule of this phase.
resource "cloudflare_ruleset" "waf" {
  zone_id = data.cloudflare_zone.lab.id
  name    = "custom rules managed by terraform"
  kind    = "zone"
  phase   = "http_request_firewall_custom"
  rules   = flatten([for s in module.site : s.waf_rules])
}</code></pre>
<p>Copy the files above into a separate folder, and use a <strong>test zone</strong> and a narrowly scoped token as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>, plus permission to edit that zone's WAF.</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN   <span class="tok-comment"># paste the token, press Enter: not shown, not in history</span>
export CLOUDFLARE_API_TOKEN
terraform init
terraform plan -var zone_name=ten-mien-thu.example &#92;
  -var 'sites={labflow={origin_ip="203.0.113.10"}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no way to download the Cloudflare provider; these files have only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> <code>init</code> downloads provider 5.30.0; <code>plan</code> lists one DNS record, one bucket and one ruleset, with no <code>-</code> marks. Done when: every bucket and DNS address starts with <code>module.site["labflow"]</code> and there is exactly one <code>cloudflare_ruleset.waf</code>. If <code>validate</code> rejects a field name, check the documentation for that exact version.</p></div>
<ul>
<li><strong>Does the zone already have custom rules from the dashboard?</strong> The Cloudflare documentation says Terraform assumes full control of rulesets: import them (bring into state, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>) or delete the old set first. Do not apply onto a zone with protective rules.</li>
<li><strong>Limits:</strong> the WAF custom rules page lists 5 rules on the Free plan (read on 8 December 2026). The module packs each site into one rule to save them.</li>
<li><strong>Already applied the lesson 2.5 code?</strong> This module is <strong>not a drop-in replacement</strong> for it, and <code>moved</code> blocks alone are not enough. See the table just below.</li>
<li><strong><code>prevent_destroy</code> inside a module</strong> applies to every caller, and callers cannot switch it off with a variable. It is not a backup either.</li>
<li><strong>A trap specific to modules:</strong> remove the whole <code>module "site"</code> block from the configuration and the <code>prevent_destroy</code> inside it goes too, so nothing blocks deleting the bucket any more (the same limit as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">lesson 2.4</a>). When you drop a module call, read every <code>-</code> in the plan before approving.</li>
</ul>
<table><thead><tr><th>Applied by the lesson 2.5 code</th><th>This module</th><th>What the plan asks if you swap directly</th></tr></thead><tbody>
<tr><td>Bucket <code>labflow-lab-uploads</code></td><td>Builds <code>&lt;name&gt;-uploads</code>, that is <code>labflow-uploads</code> with the call above</td><td>Delete the old bucket and create a new one; <code>prevent_destroy</code> does NOT block this because the old block has been removed (a bucket that still holds files fails at apply, an empty bucket is really lost)</td></tr>
<tr><td>Six DNS records</td><td>Only one record, <code>web</code> inside the module, named <code>&lt;name&gt;.&lt;zone&gt;</code></td><td>Delete all six old addresses and create one new record</td></tr>
<tr><td>The bucket's CORS rules and custom domain</td><td>Not present</td><td>Delete them</td></tr>
</tbody></table>
<p>The bucket row is easy to misread because both the old code and the module have <code>prevent_destroy</code>. A direct swap means no <code>moved</code>: to Terraform, <code>cloudflare_r2_bucket.uploads</code> (no configuration block any more, so no guard) and <code>module.site["labflow"].cloudflare_r2_bucket.uploads</code> (not in state yet, so simply created) are two unrelated resources. The plan goes through without an error. And a failure at apply does not undo other changes that have already completed.</p>
<table><thead><tr><th>Moving to the module, bucket name still changes</th><th>Plan</th><th><code>prevent_destroy</code></th></tr></thead><tbody>
<tr><td>Without <code>moved</code></td><td><code>-</code> the old bucket and <code>+</code> a new one</td><td>Does not block</td></tr>
<tr><td>With <code>moved</code></td><td>Becomes a bucket replacement (<code>-/+</code>)</td><td>The guard in the new module blocks it: the plan fails</td></tr>
</tbody></table>
<p>The safe way to do this lesson: use a <strong>test zone and a separate state</strong> (a new folder) that does not touch the 2.5 lab, or clean up the 2.5 lab as described at the end of that lesson (destroy) before applying. To <em>really migrate</em> to a module you must do all of it: keep every name, have the module cover every resource you manage (or leave the rest in the root), add a <code>moved</code> block for each changed address, and get a plan with <strong>no <code>-</code> at all</strong> (including <code>-/+</code>).</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if a third site needs no bucket?</strong> Add an on/off variable (<code>count = var.create_bucket ? 1 : 0</code>) when that need is <em>real</em>. If every site wants a different combination, split into two small modules and compose them in the root.</li>
<li><strong>What if you rename the key <code>labflow</code> to <code>lab-flow</code>?</strong> Both address and bucket name change: the plan destroys and creates. <code>moved</code> can keep the address, but with a new bucket name the plan still asks to replace the bucket (in the Cloudflare version <code>prevent_destroy</code> blocks that plan).</li>
<li><strong>What if you rename an output?</strong> Every caller using the old name fails. Treat outputs as a public API.</li>
</ul>
<div class="note-ct"><p><strong>For cuongthai.com:</strong> one website, one VPS, Docker Compose, images on R2. With only one copy a <strong>module is not needed yet</strong>: a few resources in the root are easier to read. It is worth extracting when a real second copy appears, such as a test environment or LabFlow. One real event to remember: on 10/10/2026, running tests on a personal machine with the real R2 key left test junk in the production bucket. A module that takes <code>name</code> makes a bucket per place easy, but does <strong>not</strong> stop someone using the wrong key: keys must be separate.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>Internal modules live in <code>modules/</code> or their own repository, with an owner and versions.</li>
<li>Every change goes through a <strong>pull request</strong> (PR) with its plan. Changing a shared module means looking at the plan of <em>every caller</em>.</li>
<li>CI runs <code>fmt -check</code>, <code>validate</code> on the examples, and an IaC scanner (chapter 10).</li>
<li>Separating dev/prod and splitting state by layer: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4</a>.</li>
</ul>
<p><strong>An intern's first week on an outsourcing project:</strong> you usually inherit modules written by others. Read in this order: README, <code>variables.tf</code>, <code>outputs.tf</code>, and only then <code>main.tf</code>. Find every caller by searching the repository for <code>source =</code>. If you are not sure who uses a module, do not change its inside.</p>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/Fresher) "What is a module, and how does data get in and out?"</strong></p>
<p>Sample answer: "A folder of configuration that can be called again. Data goes in through variables and out through outputs; outside only sees outputs." Follow-up: "Why not allow direct access to the resources inside?" — so the author can change the inside without breaking callers. Common mistake: saying outputs are only for printing.</p>
<p><strong>2. (1–2 years) "When would you not write a module?"</strong></p>
<p>Sample answer: "When it would wrap a single resource, or when it is unclear what is truly shared." Follow-up: "Why is a thin wrapper harmful?" — one more layer of variables to maintain and longer state addresses, with no added meaning. Common mistake: "everything should be a module to keep it clean".</p>
<p><strong>3. (1–2 years) "You change one line in a shared module. What do you watch for?"</strong></p>
<p>Sample answer: "Every caller is affected. I plan each one, look for <code>-/+</code> and <code>-</code>, and release a new version so callers upgrade when ready." Follow-up: "Why is the code diff not enough?" — the diff does not say which attribute forces replacement. Common mistake: testing only in dev and calling it safe.</p>
<p><strong>4. (3+ years) "How do you design modules around a resource of which a whole zone has only one?"</strong></p>
<p>Sample answer: "No child module owns it. Modules return data (rules) and exactly one place writes the resource." Follow-up: "Why not let two states manage it?" — each would overwrite the other on its next apply. Common mistake: proposing <code>depends_on</code> to "run them one after another", which does not solve ownership.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>~/iac-lab/site-mod</code>, run <code>terraform apply -var-file=two.tfvars</code>.</li>
<li>Copy <code>two.tfvars</code> to <code>three.tfvars</code> and add <code>blog = { origin_ip = "203.0.113.30" }</code>. Run <code>terraform plan -var-file=three.tfvars</code>.</li>
<li>Add to <code>modules/site/outputs.tf</code> an output <code>record_names</code> (with a <code>description</code>) whose value is <code>[for r in terraform_data.record : r.input.name]</code>. Run <code>terraform apply -var-file=two.tfvars</code>, then <code>terraform output</code>: it is not there. Then add to the root <code>output "records" { value = { for k, s in module.site : k =&gt; s.record_names } }</code> and apply again.</li>
<li>Run <code>terraform plan -var-file=attack.tfvars</code>.</li>
<li>Clean up: <code>terraform destroy -var-file=two.tfvars</code>.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>Plan: 2 to add, 1 to change, 0 to destroy.</code>; in step 3 <code>records</code> appears only after adding the root output; step 4 stops with <code>Invalid value for variable</code>.</p></div>
<p>The output of these steps when tried on the authoring machine:</p>
<div class="out"># step 2
$ terraform plan -var-file=three.tfvars
Plan: 2 to add, 1 to change, 0 to destroy.
# step 3, module output only
$ terraform output
buckets = {
  "labflow" = "labflow-uploads"
  "portfolio" = "portfolio-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
  "portfolio" = "https://portfolio.lab.example"
}
# step 3, root output added
$ terraform output records
{
  "labflow" = [
    "labflow.lab.example",
  ]
  "portfolio" = [
    "portfolio.lab.example",
  ]
}
# step 4
$ terraform plan -var-file=attack.tfvars
Error: Invalid value for variable
Each path must start with / and use only letters, digits, . _ - /.
$ terraform destroy -var-file=two.tfvars
Destroy complete! Resources: 5 destroyed.</div>
<p>Project milestone 5 (a <code>site</code> module for LabFlow plus dev/prod) is submitted in the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-5-lab">chapter 5 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Root module</span><span class="v">The folder where you run Terraform commands.</span></div>
<div class="kv"><span class="k">Child module</span><span class="v">A folder called by a <code>module</code> block.</span></div>
<div class="kv"><span class="k">Interface</span><span class="v">The variables and outputs of a module.</span></div>
<div class="kv"><span class="k">nullable</span><span class="v">Set to <code>false</code> so that <code>null</code> is replaced by the default.</span></div>
<div class="kv"><span class="k">Composition</span><span class="v">Wiring modules together in the root through outputs and inputs.</span></div>
<div class="kv"><span class="k">Dependency inversion</span><span class="v">A module is given what it needs instead of looking for it.</span></div>
<div class="kv"><span class="k">Provider alias</span><span class="v">A second or later provider configuration; a child module gets it only through <code>providers</code>.</span></div>
<div class="kv"><span class="k">Entry point ruleset</span><span class="v">The ruleset Cloudflare runs for a phase; at most one per zone per phase.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Write a module when it packages a repeated concept, not to wrap one resource.</li>
<li>Keep the interface small: offer only what the caller truly must choose, and check at the door, above all strings pasted into expressions.</li>
<li>A resource of which the zone has only one stays in the root; child modules return data for the root to combine.</li>
<li>Dependencies follow individual outputs, so an output must reflect what it has to wait for.</li>
<li>Keep the module tree flat and put no <code>provider</code> block in a reusable module.</li>
<li>Describe every variable and output, ship a README and a runnable example; after changing a module's inside, read every caller's plan.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — Creating modules</span><span class="lc-sub">When to write a module and when not to.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/composition" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform — Module composition</span><span class="lc-sub">Flat module trees and dependency inversion.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/structure" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Terraform — Standard module structure</span><span class="lc-sub">README, files and the examples folder.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/providers" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Terraform — Providers within modules</span><span class="lc-sub">Why a reusable module has no provider block.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/terraform/additional-configurations/waf-custom-rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — WAF custom rules with Terraform</span><span class="lc-sub">A zone ruleset example and the warning about existing rules.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/ruleset-engine/about/rulesets/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Rulesets</span><span class="lc-sub">What phases and entry point rulesets are.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Viết module</span>
<h2>Một module tốt là một cái hộp có cửa vào hẹp, cửa ra rõ, và người gọi không cần nhìn vào trong</h2>
<p class="lead">Bạn đã có DNS, bucket và luật WAF cho một web. Giờ cần y hệt cho web thứ hai. Học xong bài này bạn viết được một module <code>site</code> có giao diện nhỏ, ghép nhiều bản của nó ở thư mục gốc, và để lại README cùng ví dụ cho người sau.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Biến, output và module</a>: module giống một hàm, <code>variable</code> là tham số, <code>output</code> là giá trị trả về, <code>module "..." { }</code> là lời gọi. Bài này không dạy lại điều đó. Bài này dạy <strong>thiết kế</strong> module: chia việc, đặt ranh giới, ghép nối và viết tài liệu.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22 trở lên, và đã quen <code>for_each</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a>). Không cần tài khoản cloud. Output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS arm64; ID và vài chi tiết trên máy bạn sẽ khác.</p>

<h3>Bản thiết kế phòng tắm mẫu</h3>
<p>Một toà chung cư không vẽ lại phòng tắm cho từng căn. Có <strong>một bản thiết kế mẫu</strong>. Mỗi căn chỉ chọn vài thứ: màu gạch, vị trí cửa. Đường ống bên trong giống nhau, chủ nhà không cần biết.</p>
<p><strong>Module</strong> (mô-đun — một thư mục tệp <code>.tf</code> được gọi lại nhiều lần) là bản thiết kế đó. <strong>Root module</strong> (module gốc) là thư mục bạn đứng để chạy <code>terraform</code>. <strong>Child module</strong> (module con) là thư mục được gọi bằng khối <code>module</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">input variable (biến đầu vào)</span><span class="v">Những thứ người gọi được chọn. Đây là cửa vào.</span></div>
<div class="kv"><span class="k">output (giá trị đầu ra)</span><span class="v">Những thứ module chịu đưa ra ngoài. Đây là cửa ra.</span></div>
<div class="kv"><span class="k">interface (giao diện)</span><span class="v">Toàn bộ biến cộng output: "hợp đồng" giữa người viết và người gọi.</span></div>
<div class="kv"><span class="k">composition (kết hợp)</span><span class="v">Root lấy output của module này đưa vào chỗ khác, như ráp các mảnh.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Root</span><span class="lz-t">Truyền đầu vào</span><span class="lz-d"><code>name</code>, <code>zone</code>, <code>origin_ip</code>, đường dẫn cần chặn.</span></div>
<div class="lz-step"><span class="lz-k">Module site</span><span class="lz-t">Làm phần bên trong</span><span class="lz-d">Ghép tên miền, tạo bản ghi DNS, tạo bucket, soạn luật WAF.</span></div>
<div class="lz-step"><span class="lz-k">Module site</span><span class="lz-t">Trả đầu ra</span><span class="lz-d"><code>url</code>, <code>bucket_name</code>, <code>waf_rules</code>.</span></div>
<div class="lz-step"><span class="lz-k">Root</span><span class="lz-t">Dùng đầu ra</span><span class="lz-d">In địa chỉ, gom luật WAF của mọi web vào một chỗ.</span></div>
</div>

<h3>Khi nào đáng viết module</h3>
<p>Tài liệu Terraform khuyên dùng module có chừng mực, và <strong>không</strong> viết module chỉ để bọc mỏng quanh đúng một resource. Dấu hiệu: bạn không nghĩ ra tên module nào khác tên của resource bên trong. Khi đó hãy dùng thẳng resource.</p>
<table><thead><tr><th>Tình huống</th><th>Nên làm</th></tr></thead><tbody>
<tr><td>Một bucket, tạo một lần</td><td>Viết thẳng <code>resource</code> ở root</td></tr>
<tr><td>"DNS + bucket + WAF" lặp cho từng web</td><td>Module <code>site</code>: nó gói một <strong>ý niệm</strong> ("một web")</td></tr>
<tr><td>Hai đoạn code giống nhau hôm nay nhưng mai sẽ đổi khác nhau</td><td>Cứ để lặp, chờ rõ rồi mới gom</td></tr>
</tbody></table>
<p><strong>WAF</strong> (Web Application Firewall — tường lửa lọc request web) ở đây là các luật chặn đường dẫn mà kẻ dò quét hay gõ, ví dụ <code>/.env</code>. <strong>DNS</strong> là danh bạ đổi tên miền thành địa chỉ IP. <strong>Bucket</strong> là ngăn chứa tệp trên kho đối tượng như R2.</p>

<h3>Thiết kế giao diện trước khi viết ruột</h3>
<p>Câu hỏi đầu tiên không phải "trong module có gì" mà là "người gọi <em>phải</em> quyết định điều gì". Mỗi biến thêm vào là một thứ phải đọc, phải thử và khó bỏ về sau.</p>
<table><thead><tr><th>Đầu vào</th><th>Bắt buộc?</th><th>Vì sao người gọi cần chọn</th></tr></thead><tbody>
<tr><td><code>name</code></td><td>Có</td><td>Mỗi web một tên, sinh ra tên miền con và tên bucket</td></tr>
<tr><td><code>zone</code></td><td>Có</td><td>Tên miền đã có sẵn</td></tr>
<tr><td><code>origin_ip</code></td><td>Có</td><td>Máy chủ đứng sau</td></tr>
<tr><td><code>extra_records</code></td><td>Không (mặc định rỗng)</td><td>Thỉnh thoảng cần thêm bản ghi. Khoá <code>web</code> dành riêng cho bản ghi chính</td></tr>
<tr><td><code>blocked_paths</code></td><td>Không (có mặc định)</td><td>Đa số web dùng mặc định là đủ</td></tr>
</tbody></table>
<p>Những thứ <strong>không</strong> đưa ra làm biến: kiểu bản ghi chính (luôn <code>A</code>), bật proxy, cách đặt tên bucket. Đó là "luật nhà". Module tồn tại để giữ chúng giống nhau.</p>
<p>Không khai biến cho chúng vẫn chưa đủ, phải rà cả những biến <em>khác</em> xem có đường vòng không. Ở đây có một đường: module ghép các bản ghi bằng <code>merge({ web = ... }, var.extra_records)</code>, mà <code>merge</code> gặp khoá trùng thì <strong>map đứng sau thắng</strong>. Người gọi truyền <code>extra_records = { web = ... }</code> là thay được cả bản ghi chính. Vì vậy biến <code>extra_records</code> có <code>validation</code> cấm khoá <code>web</code>. Đảo thứ tự trong <code>merge</code> cũng giữ được luật, nhưng khi đó mục của người gọi bị bỏ <em>âm thầm</em>; báo lỗi thì họ biết ngay.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Module viết</span><span class="lz-t">web = A, proxy bật</span><span class="lz-d">Map đứng trước trong <code>merge</code>.</span></div>
<div class="lz-step"><span class="lz-k">Người gọi truyền</span><span class="lz-t">web = CNAME, proxy tắt</span><span class="lz-d">Map đứng sau, cùng khoá <code>web</code>.</span></div>
<div class="lz-step"><span class="lz-k">Không có chốt</span><span class="lz-t">Người gọi thắng</span><span class="lz-d">Luật nhà mất, plan không báo lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Có validation</span><span class="lz-t">Plan dừng</span><span class="lz-d">Lỗi chỉ đúng dòng đã truyền giá trị.</span></div>
</div>
<p>Còn WAF thì có một cái bẫy kiến trúc. Theo tài liệu Cloudflare, mỗi <strong>phase</strong> (chặng xử lý request) chỉ có tối đa <strong>một</strong> entry point ruleset (bộ luật cửa vào) ở mỗi zone. Với zone, các luật WAF tự viết thường được đặt trong bộ đó. Nếu mỗi lời gọi module tự tạo một bộ, hai web trên cùng zone sẽ giành nhau một chỗ. Vì vậy module <code>site</code> <strong>chỉ trả về luật</strong>, còn root tạo bộ luật duy nhất.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thuộc về zone (một bản)</span><span class="lz-v">Bộ luật WAF của zone: root giữ, gom luật từ mọi web.</span></div>
<div class="lz-layer"><span class="lz-k">Thuộc về web (mỗi web một bản)</span><span class="lz-v">Bản ghi DNS, bucket ảnh, danh sách luật của riêng nó: module <code>site</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Có sẵn, không tạo</span><span class="lz-v">Zone, máy VPS: đưa vào module dưới dạng đầu vào.</span></div>
</div>

<h3>Chạy thử từng bước (1): dựng module site</h3>
<p>Mỗi <code>terraform_data</code> dưới đây đóng thế cho một tài nguyên thật, nên chạy được không cần mạng. Cây thư mục:</p>
<pre><code class="language-text">~/iac-lab/site-mod/
  main.tf                  # root: gọi module, ghép đầu ra
  two.tfvars               # hai web (dùng ở mục sau)
  attack.tfvars            # đầu vào độc (dùng ở mục sau)
  interface.mjs            # đọc giao diện module
  modules/site/
    versions.tf
    variables.tf           # cửa vào
    main.tf                # ruột
    outputs.tf             # cửa ra
    README.md
    examples/basic/main.tf</code></pre>
<p><code>modules/site/versions.tf</code> chỉ ghi phiên bản tối thiểu:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}</code></pre>
<p><code>modules/site/variables.tf</code> (bản nháp đầu tiên: <code>extra_records</code> đã có chốt khoá <code>web</code>, còn <code>blocked_paths</code> thiếu hai thứ mà ta sẽ vấp phải). <code>optional(bool, false)</code> nghĩa là trường này được bỏ trống và nhận <code>false</code>:</p>
<pre><code class="language-text">variable "name" {
  description = "Short site name. Becomes the sub-domain and the bucket prefix."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,30}$", var.name))
    error_message = "name must be 2-31 chars: lowercase letters, digits, dashes."
  }
}

variable "zone" {
  description = "Existing DNS zone, for example lab.example."
  type        = string
}

variable "origin_ip" {
  description = "Public IPv4 address of the server behind the site."
  type        = string
}

variable "extra_records" {
  description = "More records for this site, keyed by a stable label."
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = optional(bool, false)
  }))
  default  = {}
  nullable = false

  validation {
    condition     = !contains(keys(var.extra_records), "web")
    error_message = "The key &#92;"web&#92;" is reserved for the main record of the module."
  }
}

variable "blocked_paths" {
  description = "Exact URL paths the WAF must block for this site."
  type        = list(string)
  default     = ["/.env", "/wp-login.php"]
}</code></pre>
<p><code>modules/site/main.tf</code>:</p>
<pre><code class="language-text">locals {
  hostname = "&#36;{var.name}.&#36;{var.zone}"

  records = merge(
    { web = { name = local.hostname, type = "A", content = var.origin_ip, proxied = true } },
    var.extra_records,
  )

  quoted_paths = join(" ", [for p in var.blocked_paths : "&#92;"&#36;{p}&#92;""])
}

# Đóng thế cho cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each         = local.records
  triggers_replace = each.value.type
  input            = each.value
}

# Đóng thế cho cloudflare_r2_bucket: đổi tên bucket là tạo bucket mới.
resource "terraform_data" "bucket" {
  triggers_replace = "&#36;{var.name}-uploads"
  input            = "&#36;{var.name}-uploads"
}</code></pre>
<p><code>modules/site/outputs.tf</code>:</p>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.hostname}"
}

output "bucket_name" {
  description = "Name of the uploads bucket, for the application's .env file."
  value       = terraform_data.bucket.output
}

output "waf_rules" {
  description = "WAF rules this site needs. The caller puts them in the zone ruleset."
  value = length(var.blocked_paths) == 0 ? [] : [{
    ref        = "&#36;{var.name}-blocked-paths"
    action     = "block"
    expression = "(http.host eq &#92;"&#36;{local.hostname}&#92;" and http.request.uri.path in {&#36;{local.quoted_paths}})"
  }]
}</code></pre>
<p>Và root, <code>main.tf</code>. <code>for_each</code> trên khối <code>module</code> cho mỗi web một bản; khoá (<code>labflow</code>) trở thành một phần địa chỉ trong state:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "sites" {
  type = map(object({
    origin_ip     = string
    blocked_paths = optional(list(string))
  }))
  default = {
    labflow = { origin_ip = "203.0.113.10" }
  }
}

module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name          = each.key
  zone          = "lab.example"
  origin_ip     = each.value.origin_ip
  blocked_paths = each.value.blocked_paths
}

# Một zone chỉ có MỘT bộ luật tự viết, nên root ghép nó từ mọi web.
resource "terraform_data" "zone_waf" {
  input = flatten([for s in module.site : s.waf_rules])
}

output "urls" {
  value = { for key, s in module.site : key =&gt; s.url }
}

output "buckets" {
  value = { for key, s in module.site : key =&gt; s.bucket_name }
}</code></pre>
<div class="callout warn"><p><strong>Đường dẫn module cục bộ</strong> bắt đầu bằng <code>./</code> hoặc <code>../</code> và tính từ thư mục chứa lời gọi. Mỗi khi thêm hoặc đổi <code>source</code>, chạy lại <code>terraform init</code>.</p></div>
<pre><code class="language-bash">cd ~/iac-lab/site-mod
terraform init
terraform plan</code></pre>
<div class="out">$ terraform init

Initializing the backend...
Initializing modules...
- site in modules/site

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!</div>

<h3>Chạy thử (2): null đè mất giá trị mặc định</h3>
<p>Plan đầu tiên hỏng:</p>
<div class="out">$ terraform plan
…
Plan: 2 to add, 0 to change, 0 to destroy.

Error: Iteration over null value

  on modules/site/main.tf line 9, in locals:
   9:   quoted_paths = join(" ", [for p in var.blocked_paths : "&#92;"&#36;{p}&#92;""])
    ├────────────────
    │ var.blocked_paths is null

A null value cannot be used as the collection in a 'for' expression.
[exit 1]</div>
<p>Chuyện gì xảy ra? Root khai <code>blocked_paths = optional(list(string))</code>. Web nào không ghi thì giá trị là <code>null</code> (trống, "không có gì"). Root truyền <code>null</code> đó vào module. Mặc định, biến <strong>chấp nhận null</strong>, nên <code>null</code> thắng giá trị mặc định.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng có <code>default</code> là không bao giờ trống.</strong> <code>default</code> chỉ chắc chắn được dùng khi người gọi <em>không viết</em> đối số. Viết ra mà giá trị là <code>null</code> thì module nhận <code>null</code>. Cách tránh: thêm <code>nullable = false</code> vào biến, khi đó <code>null</code> được thay bằng <code>default</code>.</p></div>
<p>Thêm <strong>một dòng</strong> <code>nullable = false</code> vào biến <code>blocked_paths</code> trong <code>variables.tf</code>, rồi:</p>
<pre><code class="language-bash">terraform apply          <span class="tok-comment"># đọc plan, gõ yes</span>
terraform state list
terraform output</code></pre>
<p>Máy soạn dùng <code>-auto-approve</code> để ghi lại output:</p>
<div class="out">…
Plan: 3 to add, 0 to change, 0 to destroy.
…
module.site["labflow"].terraform_data.bucket: Creating...
module.site["labflow"].terraform_data.bucket: Creation complete after 0s [id=1c9ca461-6331-0b11-fdae-5093f97c4664]
module.site["labflow"].terraform_data.record["web"]: Creating...
module.site["labflow"].terraform_data.record["web"]: Creation complete after 0s [id=02e46bad-fa6e-6917-94d3-1265ba9f9e02]
terraform_data.zone_waf: Creating...
terraform_data.zone_waf: Creation complete after 0s [id=ec7d7ee7-0307-2c93-6ebd-3474a1d82602]

Apply complete! Resources: 3 added, 0 changed, 0 destroyed.

Outputs:

buckets = {
  "labflow" = "labflow-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
}</div>
<div class="out">$ terraform state list
terraform_data.zone_waf
module.site["labflow"].terraform_data.bucket
module.site["labflow"].terraform_data.record["web"]
$ terraform output
buckets = {
  "labflow" = "labflow-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
}</div>
<p>Địa chỉ <code>module.site["labflow"].terraform_data.bucket</code> đọc là: module <code>site</code>, bản <code>labflow</code>, resource <code>bucket</code> bên trong. Nhớ rằng gom resource có sẵn vào module sẽ đổi địa chỉ; cách giữ nguyên vật thật bằng khối <code>moved</code> đã học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>

<h3>Ranh giới của hộp: bốn lỗi người gọi hay mắc</h3>
<p>Thử cố tình sai. Đầu tiên, root thò tay vào ruột module. Tạo tệp <code>peek.tf</code> ở root:</p>
<pre><code class="language-text"># Root thử thò tay vào ruột module.
output "peek" {
  value = module.site["labflow"].terraform_data.bucket.id
}</code></pre>
<pre><code class="language-bash">terraform validate
rm peek.tf</code></pre>
<div class="out">$ terraform validate

Error: Unsupported attribute

  on peek.tf line 2, in output "peek":
   2:   value = module.site["labflow"].terraform_data.bucket.id
    ├────────────────
    │ module.site["labflow"] is a object

This object does not have an attribute named "terraform_data".
[exit 1]</div>
<p>Từ bên ngoài, một module chỉ là <strong>một object gồm các output</strong>. Resource bên trong không nhìn thấy được. Muốn dùng thứ gì, module phải khai output; muốn <code>terraform output</code> in ra, root phải khai output thêm một lần nữa.</p>
<p>Thứ hai, thêm vào lời gọi một đối số module không khai (<code>bucket_acl = "public-read"</code>). Thứ ba, xoá dòng <code>zone</code>:</p>
<div class="out">$ terraform validate

Error: Unsupported argument

  on main.tf line 20, in module "site":
  20:   bucket_acl    = "public-read"

An argument named "bucket_acl" is not expected here.
[exit 1]</div>
<div class="out">$ terraform validate

Error: Missing required argument

  on main.tf line 15, in module "site":
  15: module "site" {

The argument "zone" is required, but no definition was found.
[exit 1]</div>
<p>Cả hai bị bắt ngay ở <code>validate</code>, chưa đụng tới hạ tầng. Người gọi không thể truyền một đối số mà module không khai: ở đây không có đối số nào để biến bucket thành công khai. Sửa lại <code>main.tf</code> như cũ.</p>
<p>Thứ tư khó thấy hơn, vì nó đi qua một đối số <em>hợp lệ</em>. Thêm vào lời gọi:</p>
<pre><code class="language-text">  extra_records = { web = { name = "labflow.lab.example", type = "CNAME", content = "evil.example" } }</code></pre>
<p>Để thấy chốt đáng giá thế nào, máy soạn tạm <strong>gỡ</strong> khối <code>validation</code> của <code>extra_records</code> rồi chạy <code>terraform plan</code>:</p>
<div class="out">…
  # module.site["labflow"].terraform_data.record["web"] must be replaced
-/+ resource "terraform_data" "record" {
      ~ id               = "02e46bad-fa6e-6917-94d3-1265ba9f9e02" -&gt; (known after apply)
      ~ input            = {
          ~ content = "203.0.113.10" -&gt; "evil.example"
            name    = "labflow.lab.example"
          ~ proxied = true -&gt; false
          ~ type    = "A" -&gt; "CNAME"
        }
      ~ output           = {
          - content = "203.0.113.10"
          - name    = "labflow.lab.example"
          - proxied = true
          - type    = "A"
        } -&gt; (known after apply)
      ~ triggers_replace = "A" -&gt; "CNAME"
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Bản ghi chính bị thay: đổi kiểu, đổi đích, <code>proxied = false</code>, và plan không hề phàn nàn. Trả khối <code>validation</code> lại rồi chạy lần nữa:</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 20, in module "site":
  20:   extra_records = { web = { name = "labflow.lab.example", type = "CNAME", content = "evil.example" } }
    ├────────────────
    │ var.extra_records is map of object with 1 element

The key "web" is reserved for the main record of the module.

This was checked by the validation rule at modules/site/variables.tf:32,3-13.
[exit 1]</div>
<p>Chốt này chỉ giữ <strong>khoá</strong> <code>web</code>. Một mục dưới khoá khác nhưng trùng <code>name</code> với web vẫn tạo thêm bản ghi cho cùng tên miền, nên người review vẫn phải đọc plan. Sửa lại <code>main.tf</code> như cũ trước khi đi tiếp.</p>

<h3>Góc kẻ xấu: một chuỗi đầu vào viết lại luật tường lửa</h3>
<p>Module ghép <code>blocked_paths</code> vào một <strong>biểu thức</strong> (câu điều kiện) của Cloudflare. Ghép chuỗi mà không kiểm tra thì cùng một loại lỗi như SQL injection (chèn mã qua dữ liệu). Tình huống giả định: đội cho phép người làm web <code>labflow</code> tự sửa tệp giá trị của mình qua pull request. Đây là tệp <code>attack.tfvars</code>:</p>
<pre><code class="language-text">sites = {
  labflow = {
    origin_ip     = "203.0.113.10"
    blocked_paths = ["/a&#92;"}) or (http.host in {&#92;"portfolio.lab.example"]
  }
}</code></pre>
<pre><code class="language-bash">terraform plan -var-file=attack.tfvars</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.zone_waf will be updated in-place
  ~ resource "terraform_data" "zone_waf" {
        id     = "ec7d7ee7-0307-2c93-6ebd-3474a1d82602"
      ~ input  = [
          ~ {
              ~ expression = "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/.env&#92;" &#92;"/wp-login.php&#92;"})" -&gt; "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/a&#92;"}) or (http.host in {&#92;"portfolio.lab.example&#92;"})"
                # (2 unchanged attributes hidden)
            },
        ]
      ~ output = [
          - {
              - action     = "block"
              - expression = "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/.env&#92;" &#92;"/wp-login.php&#92;"})"
              - ref        = "labflow-blocked-paths"
            },
        ] -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Đọc dòng <code>expression</code> sau mũi tên: dấu nháy và ngoặc trong "đường dẫn" đã đóng điều kiện sớm rồi thêm <code>or (http.host in {"portfolio.lab.example"})</code>. Luật của <code>labflow</code> giờ <strong>chặn cả web portfolio</strong>. Plan vẫn xanh: "1 to change", rất dễ bấm duyệt.</p>
<p>Cách phòng là kiểm tra ngay ở cửa vào. Sửa biến <code>blocked_paths</code> thành:</p>
<pre><code class="language-text">variable "blocked_paths" {
  description = "Exact URL paths the WAF must block for this site."
  type        = list(string)
  default     = ["/.env", "/wp-login.php"]
  nullable    = false

  validation {
    condition     = alltrue([for p in var.blocked_paths : can(regex("^/[A-Za-z0-9._/-]*$", p))])
    error_message = "Each path must start with / and use only letters, digits, . _ - /."
  }
}</code></pre>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on main.tf line 22, in module "site":
  22:   blocked_paths = each.value.blocked_paths
    ├────────────────
    │ var.blocked_paths is list of string with 1 element

Each path must start with / and use only letters, digits, . _ - /.

This was checked by the validation rule at modules/site/variables.tf:44,3-13.
[exit 1]</div>
<p>Lưu ý thông báo chỉ vào <strong>dòng ở root</strong> đã truyền giá trị, và nói luật nằm ở tệp nào. Quy tắc cho phép chỉ gồm chữ, số và <code>. _ - /</code>: liệt kê thứ <em>được phép</em> an toàn hơn liệt kê thứ bị cấm. Validation không thay cho việc người review đọc plan.</p>

<h3>Kết hợp: thêm web thứ hai, một bộ luật chung</h3>
<p>Tệp <code>two.tfvars</code>:</p>
<pre><code class="language-text">sites = {
  labflow   = { origin_ip = "203.0.113.10" }
  portfolio = { origin_ip = "203.0.113.20", blocked_paths = ["/.git/config"] }
}</code></pre>
<pre><code class="language-bash">terraform plan -var-file=two.tfvars
terraform apply -var-file=two.tfvars
terraform state list
terraform output</code></pre>
<div class="out">…
  # terraform_data.zone_waf will be updated in-place
  ~ resource "terraform_data" "zone_waf" {
        id     = "ec7d7ee7-0307-2c93-6ebd-3474a1d82602"
      ~ input  = [
            {
                action     = "block"
                expression = "(http.host eq &#92;"labflow.lab.example&#92;" and http.request.uri.path in {&#92;"/.env&#92;" &#92;"/wp-login.php&#92;"})"
                ref        = "labflow-blocked-paths"
            },
          + {
              + action     = "block"
              + expression = "(http.host eq &#92;"portfolio.lab.example&#92;" and http.request.uri.path in {&#92;"/.git/config&#92;"})"
              + ref        = "portfolio-blocked-paths"
            },
        ]
…
  # module.site["portfolio"].terraform_data.bucket will be created
  + resource "terraform_data" "bucket" {
      + id               = (known after apply)
      + input            = "portfolio-uploads"
      + output           = (known after apply)
      + triggers_replace = "portfolio-uploads"
    }

  # module.site["portfolio"].terraform_data.record["web"] will be created
  + resource "terraform_data" "record" {
      + id               = (known after apply)
      + input            = {
          + content = "203.0.113.20"
          + name    = "portfolio.lab.example"
          + proxied = true
          + type    = "A"
        }
      + output           = (known after apply)
      + triggers_replace = "A"
    }

Plan: 2 to add, 1 to change, 0 to destroy.
…</div>
<p>Đọc plan: web mới là <strong>hai dấu <code>+</code></strong>. Web cũ không xuất hiện, tức không đổi. Chỉ bộ luật chung có <strong><code>~</code></strong> vì thêm một luật. Sau khi apply:</p>
<div class="out">…
$ terraform state list
terraform_data.zone_waf
module.site["labflow"].terraform_data.bucket
module.site["labflow"].terraform_data.record["web"]
module.site["portfolio"].terraform_data.bucket
module.site["portfolio"].terraform_data.record["web"]
$ terraform output
buckets = {
  "labflow" = "labflow-uploads"
  "portfolio" = "portfolio-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
  "portfolio" = "https://portfolio.lab.example"
}</div>
<p>Dòng làm việc ghép nối là một biểu thức ở root: <code>flatten([for s in module.site : s.waf_rules])</code>. Mỗi web trả một danh sách; <code>flatten</code> (làm phẳng) gộp các danh sách đó thành một.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">module.site["labflow"]</div><div class="lz-nsub">Trả <code>url</code>, <code>bucket_name</code>, <code>waf_rules</code> (1 luật).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">module.site["portfolio"]</div><div class="lz-nsub">Cùng ruột, đầu vào khác, trả bộ đầu ra của nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.zone_waf (root)</div><div class="lz-nsub">Nhận luật từ 1 và 2. Đây là chỗ duy nhất ghi bộ luật của zone.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">output urls, buckets (root)</div><div class="lz-nsub">Đưa thông tin cho người dùng hoặc công cụ bước sau.</div></div></div>
</div>
<p>Nguyên tắc tài liệu Terraform gọi là <strong>dependency inversion</strong> (đảo ngược phụ thuộc): module không tự đi tìm thứ nó cần mà <strong>được đưa vào</strong>. Module <code>site</code> không tự tra zone, không tự tạo máy. Nhờ vậy cùng module chạy được với zone thử, zone thật, hay giá trị giả trong ví dụ.</p>

<h3>Một dòng trong module chạm tới mọi nơi gọi</h3>
<p>Một đồng đội thấy chữ "uploads" chưa hay, sửa trong <code>modules/site/main.tf</code> thành <code>-media</code> (cả hai chỗ):</p>
<div class="out">…
Terraform will perform the following actions:

  # module.site["labflow"].terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "1c9ca461-6331-0b11-fdae-5093f97c4664" -&gt; (known after apply)
      ~ input            = "labflow-uploads" -&gt; "labflow-media"
      ~ output           = "labflow-uploads" -&gt; (known after apply)
      ~ triggers_replace = "labflow-uploads" -&gt; "labflow-media"
    }

  # module.site["portfolio"].terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "24d5196e-fedb-db77-9330-8f0b6812f109" -&gt; (known after apply)
      ~ input            = "portfolio-uploads" -&gt; "portfolio-media"
      ~ output           = "portfolio-uploads" -&gt; (known after apply)
      ~ triggers_replace = "portfolio-uploads" -&gt; "portfolio-media"
    }

Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<p>Hai dấu <code>-/+</code> (huỷ rồi tạo lại). Với bucket thật, plan này đòi <strong>xoá bucket đang chứa ảnh</strong> của <strong>cả hai web</strong> để tạo bucket tên mới. Chuyện xảy ra tiếp theo tuỳ trường hợp:</p>
<table><thead><tr><th>Bucket thật</th><th>Kết quả</th></tr></thead><tbody>
<tr><td>Có <code>prevent_destroy</code> (bản Cloudflare ở dưới)</td><td><code>plan</code> báo lỗi và dừng, chưa có gì bị đụng</td></tr>
<tr><td>Không có, bucket còn tệp</td><td>Lệnh xoá bị lỗi khi apply: R2 không cho xoá bucket còn object</td></tr>
<tr><td>Không có, bucket rỗng</td><td>Bucket bị thay thật</td></tr>
</tbody></table>
<p>Người sửa chỉ thấy diff một dòng; người đọc plan mới thấy hậu quả. Hãy trả lại chữ <code>uploads</code>, đừng apply.</p>
<p>Đây cũng là lý do module dùng chung cần <strong>phiên bản</strong>: nơi gọi tự chọn lúc nào nhận thay đổi. Phần đó học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">bài 5.2</a>.</p>

<h3>Phụ thuộc đi theo output, không đi theo cái hộp</h3>
<p>Giả sử root có một bước <code>smoke</code> (kiểm tra khói: gọi thử xem web sống chưa). So ba trường hợp trên đồ thị phụ thuộc. A: <code>input = module.site["labflow"].url</code>. B: <code>depends_on = [module.site]</code>. C: xem hai output phụ thuộc vào đâu. Tạo <code>smoke.tf</code> ở root, chạy lệnh in trong output, xong thì xoá tệp:</p>
<pre><code class="language-text"># A: reference one output. For B, replace "input" with depends_on = [module.site].
resource "terraform_data" "smoke" {
  input = module.site["labflow"].url
}</code></pre>
<div class="out"># A
$ terraform graph -type=plan | grep 'smoke (expand)" -&gt;'
"[root] terraform_data.smoke (expand)" -&gt; "[root] module.site.output.url (expand)"
"[root] terraform_data.smoke (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
# B
$ terraform graph -type=plan | grep 'smoke (expand)" -&gt;'
"[root] terraform_data.smoke (expand)" -&gt; "[root] module.site (close)"
# C
$ terraform graph -type=plan | grep -E '^.*output.(url|bucket_name) &#92;(expand&#92;)" -&gt;'
"[root] module.site.output.bucket_name (expand)" -&gt; "[root] module.site.terraform_data.bucket (expand)"
"[root] module.site.output.url (expand)" -&gt; "[root] module.site.local.hostname (expand)"</div>
<p>Đọc <code>X -&gt; Y</code> là "X cần Y".</p>
<ul>
<li><strong>A</strong>: <code>smoke</code> chỉ chờ output <code>url</code>.</li>
<li><strong>B</strong>: <code>smoke</code> chờ <em>cả module</em>.</li>
<li><strong>C</strong>: <code>bucket_name</code> chờ bucket, còn <code>url</code> chỉ chờ một phép ghép chuỗi (<code>local.hostname</code>).</li>
</ul>
<p>Hệ quả bất ngờ của A + C: tham chiếu <code>url</code> <strong>không</strong> bắt bước kiểm tra chờ bản ghi DNS được tạo. Nếu output hứa "web đã có ở địa chỉ này", hãy nói rõ trong module (module lab ở trên cố ý chưa có dòng này để bạn thấy trường hợp C; bản Cloudflare ở dưới thì có):</p>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.hostname}"
  depends_on  = [terraform_data.record]
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy sai thứ tự là <code>depends_on = [module.site]</code>.</strong> Cách đó chạy được nhưng bắt chờ mọi thứ trong module, kể cả phần không liên quan, và plan có thể phải hoãn nhiều giá trị tới lúc apply. Cách tránh: truyền đúng output cần dùng; nếu output cần chờ một resource, đặt <code>depends_on</code> ngay trong khối <code>output</code>.</p></div>

<h3>Đừng lồng quá sâu</h3>
<p>Module được phép gọi module. Máy soạn dựng thử ba tầng: root gọi <code>platform</code>, <code>platform</code> gọi <code>site</code>, <code>site</code> gọi <code>dns</code>. Hai tầng giữa chỉ chuyền biến xuống:</p>
<pre><code class="language-text"># modules/platform/main.tf: chỉ chuyền giá trị xuống
variable "ip" {
  type = string
}

module "site" {
  source = "../site"
  ip     = var.ip
}</code></pre>
<div class="out">…
module.platform.module.site.module.dns.terraform_data.record: Creating...
module.platform.module.site.module.dns.terraform_data.record: Creation complete after 0s [id=4f36ae7b-2cff-6388-f05e-3c7be42bb3e2]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ terraform state list
module.platform.module.site.module.dns.terraform_data.record</div>
<p>Địa chỉ đã dài. Tầng đáy có biến <code>ttl</code> (thời gian được nhớ của bản ghi DNS). Root muốn đặt nó:</p>
<div class="out">$ terraform validate

Error: Unsupported argument

  on main.tf line 4, in module "platform":
   4:   ttl    = 60

An argument named "ttl" is not expected here.
[exit 1]</div>
<p>Biến không tự "xuyên" qua các tầng. Muốn đặt <code>ttl</code> từ root phải khai và chuyền nó ở <strong>từng</strong> tầng giữa. Output đi ngược lên cũng vậy.</p>
<table><thead><tr><th></th><th>Cây phẳng (root gọi các module con)</th><th>Lồng ba tầng</th></tr></thead><tbody>
<tr><td>Thêm một tuỳ chọn</td><td>Sửa module và lời gọi</td><td>Sửa thêm mọi tầng giữa</td></tr>
<tr><td>Ghép đầu ra với đầu vào</td><td>Nhìn thấy ngay ở root</td><td>Giấu trong ruột</td></tr>
<tr><td>Đọc plan</td><td><code>module.site["x"]...</code></td><td><code>module.a.module.b.module.c...</code></td></tr>
</tbody></table>
<p>Tài liệu Terraform khuyên mạnh: trong đa số trường hợp, giữ cây module <strong>phẳng</strong>, chỉ một tầng module con. Ghép các module ở root thay vì cho chúng gọi nhau.</p>
<p>Cùng tinh thần đó: <strong>module dùng lại không được chứa khối <code>provider</code></strong>. <strong>Provider</strong> là "thợ chuyên từng hãng" nói chuyện với API.</p>
<pre><code class="language-text"># modules/site/main.tf — ĐỪNG làm thế này trong module dùng lại.
provider "cloudflare" {
  api_token = var.api_token
}</code></pre>
<div class="callout danger"><p>Theo tài liệu, module tự cấu hình provider thì <strong>không dùng được <code>count</code>, <code>for_each</code>, <code>depends_on</code></strong> khi gọi nó. Module chỉ khai <em>cần</em> provider nào (<code>required_providers</code>); root cấu hình token. (Đoạn này không chạy trong bài: cần provider ngoài.)</p></div>
<h4>Vậy module con lấy provider ở đâu?</h4>
<p>Hình dung root là chủ nhà giữ chìa khoá, module con là thợ. <strong>Chìa mặc định</strong> (khối <code>provider</code> không có <code>alias</code>) treo sẵn ở cửa, thợ tự lấy. <strong>Chìa phụ</strong> (khối có <code>alias</code> — tên gọi riêng cho cấu hình thứ hai) thì chủ nhà phải đưa tận tay.</p>
<table><thead><tr><th>Module cần</th><th>Trong module con</th><th>Trong khối <code>module</code> ở root</th></tr></thead><tbody>
<tr><td>Cấu hình mặc định</td><td><code>required_providers</code></td><td>Không viết gì: tự kế thừa</td></tr>
<tr><td>Một cấu hình có alias của root</td><td><code>required_providers</code></td><td><code>providers = { cloudflare = cloudflare.client }</code></td></tr>
<tr><td>Nhiều cấu hình cùng lúc</td><td>Thêm <code>configuration_aliases</code></td><td><code>providers</code> lắp đủ từng chỗ</td></tr>
</tbody></table>
<p>Ví dụ một: cùng module, một lời gọi dùng token mặc định, một lời gọi dùng token của khách hàng. Trong <code>providers</code>, <strong>bên trái</strong> là tên mà module con dùng, <strong>bên phải</strong> là cấu hình ở root.</p>
<pre><code class="language-text"># main.tf ở root. Hai cấu hình của cùng một provider.
provider "cloudflare" {} # mặc định: không alias

provider "cloudflare" {
  alias     = "client"
  api_token = var.client_api_token
}

# Không có đối số "providers": module tự kế thừa cấu hình mặc định.
module "site" {
  source = "./modules/site"
  # ... đầu vào ...
}

# Cấu hình có alias không bao giờ tự kế thừa: phải truyền rõ.
module "client_site" {
  source = "./modules/site"
  providers = {
    cloudflare = cloudflare.client # trái: tên trong module, phải: ở root
  }
  # ... đầu vào ...
}</code></pre>
<p>Ví dụ hai: module cần hai token cùng lúc, một cho DNS, một cho R2. <code>configuration_aliases</code> khai ra hai "ổ cắm" mà người gọi bắt buộc phải cắm đủ:</p>
<pre><code class="language-text"># modules/site/versions.tf: module này cần HAI cấu hình.
terraform {
  required_providers {
    cloudflare = {
      source                = "cloudflare/cloudflare"
      version               = "&gt;= 5.30.0, &lt; 6.0.0"
      configuration_aliases = [cloudflare.dns, cloudflare.storage]
    }
  }
}

# modules/site/main.tf: mỗi resource nói rõ dùng cấu hình nào.
resource "cloudflare_dns_record" "web" {
  provider = cloudflare.dns
  # ... đối số ...
}

resource "cloudflare_r2_bucket" "uploads" {
  provider = cloudflare.storage
  # ... đối số ...
}

# main.tf ở root: lắp đủ hai chỗ. Hai alias bên phải khai ở root.
module "site" {
  source = "./modules/site"
  providers = {
    cloudflare.dns     = cloudflare.zone_token
    cloudflare.storage = cloudflare.r2_token
  }
  # ... đầu vào ...
}</code></pre>
<div class="callout warn"><p><strong>Hai đoạn trên không chạy trong bài</strong> (cần provider Cloudflare; mới qua <code>terraform fmt -check</code>, các dòng <code>...</code> là phần lược bớt). Kế thừa chỉ áp cho <em>cấu hình</em> provider: mỗi module vẫn phải tự khai <code>required_providers</code> với đúng <code>source</code>.</p></div>

<h3>README và ví dụ: để người sau khỏi phải đọc ruột</h3>
<p>Bố cục tài liệu Terraform đề nghị cho module: <code>README.md</code>, <code>main.tf</code>, <code>variables.tf</code>, <code>outputs.tf</code>, thư mục <code>examples/</code> (và <code>LICENSE</code> nếu phát hành). Mọi biến và output nên có <code>description</code>. README của ta ngắn, và nói cả điều module <strong>không</strong> làm:</p>
<pre><code class="language-text"># Module: site

One web site on an existing zone: DNS records, an uploads bucket, WAF rules.

## What it does NOT do
- It does not create the zone or the server.
- It does not let callers redefine the main record: the key &#96;web&#96; is reserved.
- It does not apply the WAF ruleset: it only returns &#96;waf_rules&#96;.

## Usage
See &#96;examples/basic&#96;.

## Requirements
Terraform &gt;= 1.5.0.</code></pre>
<p>Ví dụ là lời gọi nhỏ nhất chạy được, ở <code>examples/basic/main.tf</code>:</p>
<pre><code class="language-text"># Lời gọi nhỏ nhất chạy được. Chạy: terraform init &amp;&amp; terraform plan
module "site" {
  source = "../.."

  name      = "demo"
  zone      = "lab.example"
  origin_ip = "203.0.113.10"
}

output "url" {
  value = module.site.url
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/site-mod/modules/site/examples/basic
terraform init &amp;&amp; terraform validate
terraform plan
cd ~/iac-lab/site-mod</code></pre>
<div class="out">…
- site in ../..
…
$ terraform validate
Success! The configuration is valid.
[exit 0]
…
Plan: 2 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + url = "https://demo.lab.example"</div>
<p>(Dòng <code>[exit …]</code> là mã thoát do script của bài in thêm.) Ví dụ chạy được tốt hơn đoạn chép trong README, vì CI có thể chạy nó và phát hiện khi giao diện đổi. Với module phát hành ra kho riêng, tài liệu khuyên ví dụ dùng đúng địa chỉ <code>source</code> mà người ngoài sẽ dùng, thay vì <code>../..</code>.</p>
<p>README liệt kê biến bằng tay sẽ lỗi thời. Terraform có thể đưa giao diện ra dạng JSON; đoạn Node này đọc nó và <strong>báo lỗi</strong> khi thiếu mô tả:</p>
<pre><code class="language-javascript">// Đọc giao diện module từ "terraform show -json &lt;planfile&gt;" rồi in ra.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(0, 'utf8'));
const mod = plan.configuration.root_module.module_calls.site.module;
let missing = 0;

const check = (kind, name, item, extra) =&gt; {
  if (!item.description) missing += 1;
  console.log(&#96;&#36;{kind} &#36;{name.padEnd(14)} &#36;{extra.padEnd(9)} &#36;{item.description ?? '!! NO DESCRIPTION'}&#96;);
};

for (const [name, v] of Object.entries(mod.variables)) {
  check('in ', name, v, 'default' in v ? 'optional' : 'REQUIRED');
}
for (const [name, o] of Object.entries(mod.outputs)) check('out', name, o, '');

console.log(&#96;&#36;{Object.keys(mod.variables).length} inputs, &#36;{Object.keys(mod.outputs).length} outputs, &#36;{missing} without description&#96;);
process.exit(missing ? 1 : 0);</code></pre>
<pre><code class="language-bash">terraform plan -var-file=two.tfvars -out=tfplan
terraform show -json tfplan | node interface.mjs
rm tfplan</code></pre>
<div class="out">$ terraform plan -var-file=two.tfvars -out=tfplan
$ terraform show -json tfplan | node interface.mjs
in  blocked_paths  optional  Exact URL paths the WAF must block for this site.
in  extra_records  optional  More records for this site, keyed by a stable label.
in  name           REQUIRED  Short site name. Becomes the sub-domain and the bucket prefix.
in  origin_ip      REQUIRED  Public IPv4 address of the server behind the site.
in  zone           REQUIRED  Existing DNS zone, for example lab.example.
out bucket_name              Name of the uploads bucket, for the application's .env file.
out url                      Public HTTPS address of the site.
out waf_rules                WAF rules this site needs. The caller puts them in the zone ruleset.
5 inputs, 3 outputs, 0 without description
[exit 0]</div>
<p>Xoá dòng <code>description</code> của biến <code>zone</code> rồi chạy lại:</p>
<div class="out">…
in  zone           REQUIRED  !! NO DESCRIPTION
out bucket_name              Name of the uploads bucket, for the application's .env file.
out url                      Public HTTPS address of the site.
out waf_rules                WAF rules this site needs. The caller puts them in the zone ruleset.
5 inputs, 3 outputs, 1 without description
[exit 1]</div>
<p>Thử xong, trả lại dòng đó. Mã thoát 1 đủ để một pipeline chặn pull request. Có công cụ cộng đồng sinh sẵn bảng này (ví dụ terraform-docs); bài này không cài nó. Tệp <code>tfplan</code> có thể chứa giá trị bí mật, xoá nó sau khi dùng và không commit.</p>

<h3>Bản Cloudflare thật: cùng thiết kế, provider thật</h3>
<p>Module con khai provider cần dùng, nhận <code>account_id</code>, <code>zone_id</code> từ ngoài. <code>modules/site/versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  # Khai provider cần dùng. Module dùng lại không có khối "provider".
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "&gt;= 5.30.0, &lt; 6.0.0"
    }
  }
}</code></pre>
<p><code>modules/site/variables.tf</code> (so với lab: thêm <code>account_id</code>, <code>zone_id</code>, đổi <code>zone</code> thành <code>zone_name</code>, bỏ <code>extra_records</code>):</p>
<pre><code class="language-text">variable "account_id" {
  description = "Cloudflare account that owns the bucket."
  type        = string
}

variable "zone_id" {
  description = "ID of an existing zone. The caller looks it up."
  type        = string
}

variable "zone_name" {
  description = "Name of that zone, for example lab.example."
  type        = string
}

variable "name" {
  description = "Short site name. Becomes the sub-domain and the bucket prefix."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,30}$", var.name))
    error_message = "name must be 2-31 chars: lowercase letters, digits, dashes."
  }
}

variable "origin_ip" {
  description = "Public IPv4 address of the server behind the site."
  type        = string
}

variable "blocked_paths" {
  description = "Exact URL paths the WAF must block for this site."
  type        = list(string)
  default     = ["/.env", "/wp-login.php"]
  nullable    = false

  validation {
    condition     = alltrue([for p in var.blocked_paths : can(regex("^/[A-Za-z0-9._/-]*$", p))])
    error_message = "Each path must start with / and use only letters, digits, . _ - /."
  }
}</code></pre>
<p><code>modules/site/main.tf</code>:</p>
<pre><code class="language-text">locals {
  hostname     = "&#36;{var.name}.&#36;{var.zone_name}"
  quoted_paths = join(" ", [for p in var.blocked_paths : "&#92;"&#36;{p}&#92;""])
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = local.hostname
  type    = "A"
  content = var.origin_ip
  proxied = true
  ttl     = 1
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "&#36;{var.name}-uploads"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p><code>modules/site/outputs.tf</code>:</p>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.hostname}"
  depends_on  = [cloudflare_dns_record.web]
}

output "bucket_name" {
  description = "Name of the uploads bucket."
  value       = cloudflare_r2_bucket.uploads.name
}

output "waf_rules" {
  description = "WAF rules this site needs, for the zone ruleset."
  value = length(var.blocked_paths) == 0 ? [] : [{
    ref         = "&#36;{var.name}-blocked-paths"
    description = "Blocked paths for &#36;{local.hostname}"
    action      = "block"
    enabled     = true
    expression  = "(http.host eq &#92;"&#36;{local.hostname}&#92;" and http.request.uri.path in {&#36;{local.quoted_paths}})"
  }]
}</code></pre>
<p>Root: cấu hình provider một lần, tra zone một lần, giữ bộ luật WAF duy nhất.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "sites" {
  type = map(object({
    origin_ip = string
  }))
}

# Tra một lần ở đây rồi đưa vào mọi lời gọi module.
data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }
}

module "site" {
  source   = "./modules/site"
  for_each = var.sites

  account_id = data.cloudflare_zone.lab.account.id
  zone_id    = data.cloudflare_zone.lab.id
  zone_name  = var.zone_name
  name       = each.key
  origin_ip  = each.value.origin_ip
}

# Bộ luật tự viết duy nhất của zone. Nó nắm MỌI luật của chặng này.
resource "cloudflare_ruleset" "waf" {
  zone_id = data.cloudflare_zone.lab.id
  name    = "custom rules managed by terraform"
  kind    = "zone"
  phase   = "http_request_firewall_custom"
  rules   = flatten([for s in module.site : s.waf_rules])
}</code></pre>
<p>Chép các tệp trên vào một thư mục riêng, dùng <strong>zone thử</strong> và token phạm vi hẹp như <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a>, thêm quyền sửa WAF của zone đó.</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN   <span class="tok-comment"># dán token rồi Enter: không hiện, không vào lịch sử</span>
export CLOUDFLARE_API_TOKEN
terraform init
terraform plan -var zone_name=ten-mien-thu.example &#92;
  -var 'sites={labflow={origin_ip="203.0.113.10"}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider Cloudflare; các tệp này mới qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> <code>init</code> tải provider 5.30.0; <code>plan</code> liệt kê một bản ghi DNS, một bucket và một ruleset, không có dấu <code>-</code>. Đạt khi: mọi địa chỉ bucket và DNS bắt đầu bằng <code>module.site["labflow"]</code> và chỉ có một <code>cloudflare_ruleset.waf</code>. Nếu <code>validate</code> báo sai tên trường, đối chiếu tài liệu đúng phiên bản.</p></div>
<ul>
<li><strong>Zone đã có luật tự viết trên dashboard?</strong> Tài liệu Cloudflare viết rằng Terraform coi mình toàn quyền với ruleset: phải import (đưa vào state, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>) hoặc xoá bộ cũ trước. Đừng apply lên zone đang có luật bảo vệ.</li>
<li><strong>Hạn mức:</strong> trang WAF custom rules ghi gói Free có 5 luật (đọc ngày 08/12/2026). Module gộp mỗi web thành một luật để tiết kiệm.</li>
<li><strong>Đã apply code bài 2.5?</strong> Module này <strong>không thay thẳng được</strong> code đó, thêm <code>moved</code> thôi là chưa đủ. Xem bảng ngay dưới.</li>
<li><strong><code>prevent_destroy</code> trong module</strong> áp cho mọi nơi gọi, người gọi không tắt được bằng biến. Nó cũng không thay được sao lưu.</li>
<li><strong>Bẫy riêng của module:</strong> xoá cả khối <code>module "site"</code> khỏi cấu hình thì <code>prevent_destroy</code> nằm bên trong đi theo, không còn gì chặn việc xoá bucket (cùng giới hạn đã thấy ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">bài 2.4</a>). Gỡ một lời gọi module thì phải đọc từng dấu <code>-</code> trong plan trước khi duyệt.</li>
</ul>
<table><thead><tr><th>Code bài 2.5 đã apply</th><th>Module này</th><th>Plan sẽ đòi gì nếu thay thẳng</th></tr></thead><tbody>
<tr><td>Bucket <code>labflow-lab-uploads</code></td><td>Sinh <code>&lt;name&gt;-uploads</code>, tức <code>labflow-uploads</code> với lời gọi ở trên</td><td>Xoá bucket cũ và tạo bucket mới; <code>prevent_destroy</code> KHÔNG chặn vì khối cũ đã bị gỡ (bucket còn tệp thì lỗi lúc apply, bucket rỗng thì mất thật)</td></tr>
<tr><td>Sáu bản ghi DNS</td><td>Chỉ một bản ghi <code>web</code> trong module, tên <code>&lt;name&gt;.&lt;zone&gt;</code></td><td>Xoá cả sáu địa chỉ cũ, tạo một bản ghi mới</td></tr>
<tr><td>Luật CORS và custom domain của bucket</td><td>Không có</td><td>Xoá</td></tr>
</tbody></table>
<p>Dòng bucket dễ gây hiểu lầm vì code cũ và module đều có <code>prevent_destroy</code>. Thay thẳng nghĩa là không có <code>moved</code>: với Terraform, <code>cloudflare_r2_bucket.uploads</code> (không còn khối cấu hình, nên không còn chốt) và <code>module.site["labflow"].cloudflare_r2_bucket.uploads</code> (chưa có trong state, nên chỉ việc tạo) là hai resource không liên quan. Plan chạy qua mà không báo lỗi. Còn lỗi lúc apply không hoàn tác những thay đổi khác đã chạy xong.</p>
<table><thead><tr><th>Chuyển sang module, tên bucket vẫn đổi</th><th>Plan</th><th><code>prevent_destroy</code></th></tr></thead><tbody>
<tr><td>Không có <code>moved</code></td><td><code>-</code> bucket cũ và <code>+</code> bucket mới</td><td>Không chặn</td></tr>
<tr><td>Có <code>moved</code></td><td>Thành thay bucket (<code>-/+</code>)</td><td>Chốt trong module mới chặn: plan báo lỗi</td></tr>
</tbody></table>
<p>Cách an toàn để làm bài này: dùng <strong>zone thử và state riêng</strong> (thư mục mới) không đụng tới lab 2.5, hoặc dọn lab 2.5 theo cuối bài đó (destroy) rồi mới apply. Muốn <em>chuyển thật</em> sang module thì phải làm đủ: giữ nguyên mọi tên, module có đủ resource đang quản (hoặc để phần còn lại ở root), thêm khối <code>moved</code> cho từng địa chỉ đổi, và plan <strong>không được có dấu <code>-</code></strong> nào (kể cả <code>-/+</code>).</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu web thứ ba không cần bucket?</strong> Thêm biến bật/tắt (<code>count = var.create_bucket ? 1 : 0</code>) khi nhu cầu đó <em>có thật</em>. Nếu mỗi web cần một tổ hợp khác, hãy tách thành hai module nhỏ và ghép ở root.</li>
<li><strong>Nếu đổi tên khoá <code>labflow</code> thành <code>lab-flow</code>?</strong> Địa chỉ và tên bucket đều đổi: plan sẽ huỷ và tạo. <code>moved</code> giữ được địa chỉ, nhưng tên bucket đổi thì plan vẫn đòi thay bucket (bản Cloudflare: <code>prevent_destroy</code> chặn plan đó).</li>
<li><strong>Nếu cần đổi tên một output?</strong> Mọi nơi gọi đang dùng tên cũ sẽ báo lỗi. Coi output như API công khai.</li>
</ul>
<div class="note-ct"><p><strong>Với cuongthai.com:</strong> một web, một VPS, Docker Compose, ảnh trên R2. Chỉ có một bản thì <strong>chưa cần module</strong>: vài resource viết thẳng ở root dễ đọc hơn. Đáng tách khi xuất hiện bản thứ hai thật sự, ví dụ một môi trường thử hoặc LabFlow. Một chuyện có thật đáng nhớ: ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật đã để rác test trên bucket production. Module nhận <code>name</code> giúp mỗi nơi có bucket riêng dễ dàng, nhưng <strong>không</strong> ngăn ai đó dùng nhầm khoá: khoá phải tách riêng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Module nội bộ nằm ở thư mục <code>modules/</code> hoặc repo riêng, có người chịu trách nhiệm và có phiên bản.</li>
<li>Mọi thay đổi đi qua <strong>pull request</strong> (PR — yêu cầu gộp code) kèm bản plan. Sửa module dùng chung thì phải xem plan của <em>mọi nơi gọi</em>.</li>
<li>CI chạy <code>fmt -check</code>, <code>validate</code> trên ví dụ, và công cụ quét IaC (chương 10).</li>
<li>Tách dev/prod và tách state theo tầng: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4</a>.</li>
</ul>
<p><strong>Tuần đầu của intern ở dự án outsourcing:</strong> bạn thường nhận module người khác viết. Đọc theo thứ tự: README, <code>variables.tf</code>, <code>outputs.tf</code>, rồi mới tới <code>main.tf</code>. Tìm mọi nơi gọi bằng cách tìm chuỗi <code>source =</code> trong repo. Chưa chắc ai đang dùng module thì đừng sửa ruột nó.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Module là gì, truyền dữ liệu vào ra thế nào?"</strong></p>
<p>Trả lời mẫu: "Là một thư mục cấu hình được gọi lại. Dữ liệu vào qua variable, ra qua output; bên ngoài chỉ thấy output." Hỏi tiếp: "Vì sao không cho truy cập thẳng resource bên trong?" — để người viết đổi ruột mà không làm vỡ nơi gọi. Lỗi hay gặp: nói output chỉ để in ra màn hình.</p>
<p><strong>2. (1–2 năm) "Khi nào bạn không viết module?"</strong></p>
<p>Trả lời mẫu: "Khi nó chỉ bọc một resource, hoặc chưa rõ phần nào thật sự dùng chung." Hỏi tiếp: "Vì sao bọc mỏng lại hại?" — thêm một lớp biến phải bảo trì, địa chỉ state dài hơn, mà không thêm ý nghĩa. Lỗi hay gặp: "cái gì cũng nên thành module cho sạch".</p>
<p><strong>3. (1–2 năm) "Bạn đổi một dòng trong module dùng chung. Cần cẩn thận gì?"</strong></p>
<p>Trả lời mẫu: "Mọi nơi gọi đều bị ảnh hưởng. Tôi chạy plan từng nơi, tìm <code>-/+</code> và <code>-</code>, và phát hành phiên bản mới để nơi gọi tự nâng." Hỏi tiếp: "Vì sao diff code không đủ?" — diff không cho biết thuộc tính nào buộc thay mới. Lỗi hay gặp: chỉ thử ở dev rồi coi là an toàn.</p>
<p><strong>4. (3+ năm) "Thiết kế module cho tài nguyên mà cả zone chỉ có một thì làm sao?"</strong></p>
<p>Trả lời mẫu: "Không để mỗi module con tự sở hữu nó. Module trả dữ liệu (luật), một chỗ duy nhất ghi tài nguyên." Hỏi tiếp: "Vì sao không để hai state cùng quản?" — mỗi bên sẽ ghi đè bên kia ở lượt apply sau. Lỗi hay gặp: đề xuất <code>depends_on</code> để "cho chạy lần lượt", vốn không giải quyết quyền sở hữu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>~/iac-lab/site-mod</code>, chạy <code>terraform apply -var-file=two.tfvars</code>.</li>
<li>Chép <code>two.tfvars</code> thành <code>three.tfvars</code>, thêm <code>blog = { origin_ip = "203.0.113.30" }</code>. Chạy <code>terraform plan -var-file=three.tfvars</code>.</li>
<li>Thêm vào <code>modules/site/outputs.tf</code> một output <code>record_names</code> (có <code>description</code>) với giá trị <code>[for r in terraform_data.record : r.input.name]</code>. Chạy <code>terraform apply -var-file=two.tfvars</code> rồi <code>terraform output</code>: chưa thấy. Sau đó thêm ở root <code>output "records" { value = { for k, s in module.site : k =&gt; s.record_names } }</code> và apply lại.</li>
<li>Chạy <code>terraform plan -var-file=attack.tfvars</code>.</li>
<li>Xong thì dọn: <code>terraform destroy -var-file=two.tfvars</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 ra <code>Plan: 2 to add, 1 to change, 0 to destroy.</code>; bước 3 chỉ sau khi thêm output ở root mới thấy <code>records</code>; bước 4 dừng với <code>Invalid value for variable</code>.</p></div>
<p>Đầu ra của các bước này khi máy soạn làm thử:</p>
<div class="out"># step 2
$ terraform plan -var-file=three.tfvars
Plan: 2 to add, 1 to change, 0 to destroy.
# step 3, module output only
$ terraform output
buckets = {
  "labflow" = "labflow-uploads"
  "portfolio" = "portfolio-uploads"
}
urls = {
  "labflow" = "https://labflow.lab.example"
  "portfolio" = "https://portfolio.lab.example"
}
# step 3, root output added
$ terraform output records
{
  "labflow" = [
    "labflow.lab.example",
  ]
  "portfolio" = [
    "portfolio.lab.example",
  ]
}
# step 4
$ terraform plan -var-file=attack.tfvars
Error: Invalid value for variable
Each path must start with / and use only letters, digits, . _ - /.
$ terraform destroy -var-file=two.tfvars
Destroy complete! Resources: 5 destroyed.</div>
<p>Mốc dự án 5 (module <code>site</code> cho LabFlow cùng dev/prod) nộp ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-5-lab">Lab chương 5</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Root module (module gốc)</span><span class="v">Thư mục bạn chạy lệnh Terraform.</span></div>
<div class="kv"><span class="k">Child module (module con)</span><span class="v">Thư mục được gọi bằng khối <code>module</code>.</span></div>
<div class="kv"><span class="k">Interface (giao diện)</span><span class="v">Các biến và output của module.</span></div>
<div class="kv"><span class="k">nullable (cho phép trống)</span><span class="v">Đặt <code>false</code> để <code>null</code> được thay bằng giá trị mặc định.</span></div>
<div class="kv"><span class="k">Composition (kết hợp)</span><span class="v">Ghép các module ở root qua output và đầu vào.</span></div>
<div class="kv"><span class="k">Dependency inversion (đảo ngược phụ thuộc)</span><span class="v">Module được đưa thứ nó cần, không tự đi tìm.</span></div>
<div class="kv"><span class="k">Provider alias (tên riêng cho cấu hình)</span><span class="v">Cấu hình provider thứ hai trở đi; module con chỉ nhận được khi truyền qua <code>providers</code>.</span></div>
<div class="kv"><span class="k">Entry point ruleset (bộ luật cửa vào)</span><span class="v">Bộ luật mà Cloudflare chạy cho một chặng; mỗi zone tối đa một cho mỗi chặng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Viết module khi nó gói một ý niệm lặp lại, không phải để bọc một resource.</li>
<li>Giao diện nhỏ: chỉ đưa ra thứ người gọi thật sự phải chọn, kiểm tra ngay ở cửa vào, nhất là chuỗi bị ghép vào biểu thức.</li>
<li>Tài nguyên "cả zone chỉ có một" nằm ở root; module con trả dữ liệu cho root ghép.</li>
<li>Phụ thuộc đi theo từng output, nên output phải phản ánh đúng thứ nó cần chờ.</li>
<li>Giữ cây module phẳng, không đặt khối <code>provider</code> trong module dùng lại.</li>
<li>Mô tả mọi biến và output, kèm README và một ví dụ chạy được; sửa ruột module thì đọc plan của mọi nơi gọi.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — Creating modules</span><span class="lc-sub">Khi nào nên và không nên viết module.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/composition" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform — Module composition</span><span class="lc-sub">Cây module phẳng và đảo ngược phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/structure" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Terraform — Standard module structure</span><span class="lc-sub">README, các tệp, thư mục examples.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/providers" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Terraform — Providers within modules</span><span class="lc-sub">Vì sao module dùng lại không chứa khối provider.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/terraform/additional-configurations/waf-custom-rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — WAF custom rules bằng Terraform</span><span class="lc-sub">Ví dụ ruleset của zone và cảnh báo về luật có sẵn.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/ruleset-engine/about/rulesets/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Rulesets</span><span class="lc-sub">Entry point ruleset và phase là gì.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Using registry modules safely and versioning your own|||5.2 — Dùng module từ registry an toàn và phiên bản hoá module của mình",
      slug: "iac-5-2-registry",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghim module bằng version hoặc SHA, đọc code trước khi chạy, phát hành module bằng tag Git theo SemVer, và xem tận mắt một tag bị dời chạy lệnh lạ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Module versions</span>
<h2>A module someone else wrote is code that will run with your token: pin it firmly, read it before you run it, and number your releases so they do not mislead callers</h2>
<p class="lead">Lesson 5.1 taught you to write a module. This one answers three questions: how to pin a module that lives elsewhere so it does not change under you, what to read before running it, and how to release your own module with Git tags. By the end you will have built a versioned module repository, upgraded it without deleting anything by accident, and watched a moved tag run a command nobody asked for.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2 — Tags and semantic versioning</a>: a <strong>tag</strong> is a label stuck on a commit, and <code>MAJOR.MINOR.PATCH</code> tells users whether a release breaks old usage. ↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3</a>: calling a registry module with <code>source</code> and <code>version</code>. This lesson goes further: Git sources, firm pinning, code review, and what a version number means <em>for a Terraform module</em>.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Git, Node 22 or newer, <code>jq</code>, and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">lesson 5.1</a>. No network or cloud account: the module repository is a Git repository on your own disk. Output comes from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine, macOS arm64; its paths are replaced with <code>/home/you/iac-lab</code>. Your commit hashes and IDs will differ.</p>

<h3>A downloaded module is a stranger's recipe</h3>
<p>You copy a recipe from the web. Two risks: tomorrow the site <strong>edits the recipe</strong> without telling you, and it contains a step you <strong>did not read</strong> before doing it. Modules are the same, except that their "kitchen" is holding your Cloudflare token or cloud keys.</p>
<p>A <strong>registry</strong> (a catalogue where people publish modules and providers) is one place to get a module. Others are a Git repository or a local folder. The <code>source</code> line decides:</p>
<table><thead><tr><th>Source type</th><th>Shape of <code>source</code></th><th>Version chosen by</th></tr></thead><tbody>
<tr><td>Local folder</td><td><code>./modules/site</code></td><td>Nothing: it travels with your repo's commit</td></tr>
<tr><td>Public registry</td><td><code>NAMESPACE/NAME/PROVIDER</code></td><td>The <code>version</code> argument</td></tr>
<tr><td>Private registry</td><td><code>HOSTNAME/NAMESPACE/NAME/PROVIDER</code></td><td>The <code>version</code> argument</td></tr>
<tr><td>Git repository</td><td><code>git::URL//subfolder?ref=...</code></td><td>The <code>ref</code> parameter: tag, branch or commit hash</td></tr>
</tbody></table>
<p>In the Git form, <code>//</code> separates the repository address from the folder inside it. <code>?ref=</code> comes last. Without <code>ref</code>, Terraform takes the default branch, meaning "whatever is newest".</p>
<p>A <strong>SHA</strong> (the hash that identifies a commit, 40 hexadecimal characters) is like a chassis number: change one character of the code and you get another. A tag is like a number plate: it can be unscrewed and put on another car.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Firmest</span><span class="lz-v">Git with a full SHA: the content is bound to the hash, nobody can "move" it.</span></div>
<div class="lz-layer"><span class="lz-k">Explicit</span><span class="lz-v">Registry with <code>version = "1.2.1"</code>: exactly one version number.</span></div>
<div class="lz-layer"><span class="lz-k">Relies on trust</span><span class="lz-v">Git with tag <code>v1.2.1</code>: readable, but anyone allowed to push can move it.</span></div>
<div class="lz-layer"><span class="lz-k">Allowed range</span><span class="lz-v"><code>~&gt; 1.2</code>: every fresh install may receive something newer.</span></div>
<div class="lz-layer"><span class="lz-k">Floating</span><span class="lz-v"><code>ref=main</code>, no <code>ref</code>, no <code>version</code>: one thing today, another tomorrow.</span></div>
</div>

<h3>Pinning versions: the lock file will not do it for you</h3>
<p>To <strong>pin</strong> is to name exactly one version so it cannot change by itself. In <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a> you saw <code>.terraform.lock.hcl</code> (the lock file) remember the chosen provider release, and learned <code>=</code>, <code>~&gt;</code>, <code>&gt;=</code>. The easiest mistake in this topic: according to the documentation, the lock file tracks <strong>providers only</strong>. Terraform does <strong>not remember</strong> which release of a remote module you received.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I committed the lock file, so modules are fixed too".</strong> They are not. With <code>version = "~&gt; 1.2"</code>, your old laptop keeps the copy it downloaded, while a CI machine (an automated runner that starts from an empty folder) downloads the newest release in the range. Same commit, two results. Avoid it: pin an exact number for other people's modules, and a SHA for Git modules.</p></div>
<p>The Terraform documentation advises requiring <strong>specific versions</strong> for third-party modules, and using ranges when your own organisation maintains the module and follows the numbering rules. The <code>version</code> argument works <strong>only for registry modules</strong>. Syntax (the <code>example-org</code> names are invented; do not copy the whole file, the last four calls are deliberately weak):</p>
<pre><code class="language-text"># Public registry: &lt;NAMESPACE&gt;/&lt;NAME&gt;/&lt;PROVIDER&gt; plus "version".
module "site" {
  source  = "example-org/site/cloudflare"
  version = "1.2.1"
}

# Private registry: a hostname in front.
module "site_private" {
  source  = "app.terraform.io/example-org/site/cloudflare"
  version = "1.2.1"
}

# Internal Git repository, pinned to a full commit SHA (tag in the comment).
module "site_git" {
  # v1.2.1
  source = "git::ssh://git@github.com/example-org/iac-modules.git//modules/site?ref=0123456789abcdef0123456789abcdef01234567"
}

# The four calls below are weaker pins, shown for comparison.
module "site_branch" {
  source = "git::https://github.com/example-org/iac-modules.git//modules/site?ref=main"
}

module "site_tag" {
  source = "git::https://github.com/example-org/iac-modules.git//modules/site?ref=v1.2.1"
}

module "site_float" {
  source = "example-org/site/cloudflare"
}

module "site_range" {
  source  = "example-org/site/cloudflare"
  version = "~&gt; 1.2"
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine calls no registry or GitHub; the file only passed <code>terraform fmt -check</code> and lacks real inputs) — on your machine you should see:</strong> with a real module, <code>terraform init</code> prints a download line with the exact version or <code>ref</code>. Done when: the number printed is the number you wrote.</p></div>
<p>For private Git repositories, Terraform runs <code>git clone</code> and uses that machine's Git configuration and credentials; automated systems commonly use SSH keys. <strong>Never put a token in the <code>source</code> URL</strong>: that line is code and gets committed.</p>

<h3>Try it (1): build a module repository and release v1.0.0</h3>
<p>We play both roles: the publisher (repository <code>iac-modules</code>) and the consumer (folder <code>app</code>).</p>
<pre><code class="language-text">~/iac-lab/
  iac-modules/        # the module's Git repository (publisher)
    modules/site/     # variables.tf, main.tf, outputs.tf
  app/main.tf         # the consumer
  tools/              # release.sh, audit.mjs, gate.mjs, bump.mjs, pins.mjs</code></pre>
<p>A cut-down <code>site</code> module, each <code>terraform_data</code> standing in for a real resource. <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "name" {
  description = "Short site name, used in the hostname and the bucket name."
  type        = string
}

variable "zone" {
  description = "Existing DNS zone."
  type        = string
}</code></pre>
<p><code>main.tf</code>:</p>
<pre><code class="language-text"># Stand-in for the DNS record.
resource "terraform_data" "record" {
  input = "&#36;{var.name}.&#36;{var.zone}"
}

# Stand-in for the bucket: a new name means a new bucket.
resource "terraform_data" "bucket" {
  input            = "&#36;{var.name}-uploads"
  triggers_replace = "&#36;{var.name}-uploads"
}</code></pre>
<p><code>outputs.tf</code>:</p>
<pre><code class="language-text">output "url" {
  description = "Public address of the site."
  value       = "https://&#36;{terraform_data.record.input}"
}

output "bucket_name" {
  description = "Bucket that stores uploads."
  value       = terraform_data.bucket.input
}</code></pre>
<p>Release through a script instead of typing <code>git tag</code> by hand. It refuses four things: a badly shaped number, uncommitted changes, an existing tag, unformatted code. Save as <code>tools/release.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: release.sh vX.Y.Z   (run inside the module repository)
set -euo pipefail

die() {
  echo "release refused: $1" &gt;&amp;2
  exit 1
}

version=&#36;{1:-}
[[ $version =~ ^v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$ ]] || die "'$version' is not vMAJOR.MINOR.PATCH"
[[ -z $(git status --porcelain) ]] || die "uncommitted changes"
if git rev-parse -q --verify "refs/tags/$version" &gt;/dev/null; then
  die "$version already exists; publish a new number instead"
fi
terraform fmt -check -recursive || die "run terraform fmt first"

git tag -a "$version" -m "release $version"
echo "tagged $version at commit $(git rev-parse "$version^{commit}")"</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/iac-modules/modules/site ~/iac-lab/app ~/iac-lab/tools
chmod +x ~/iac-lab/tools/release.sh
cd ~/iac-lab/iac-modules
git init -b main            <span class="tok-comment"># create the three files in modules/site, then:</span>
git add -A
git commit -m "site module: DNS record and upload bucket"
../tools/release.sh v1.0.0
../tools/release.sh v1.0.0  <span class="tok-comment"># deliberately release it again</span></code></pre>
<p>The authoring machine tried all three mistakes (the <code>[exit …]</code> lines are exit codes added by the demo runner):</p>
<div class="out">$ ../tools/release.sh v1.0.0
tagged v1.0.0 at commit e535058131a8166ec16dd8f879facee110f43779
[exit 0]
$ ../tools/release.sh v1.0.0
release refused: v1.0.0 already exists; publish a new number instead
[exit 1]
$ ../tools/release.sh latest
release refused: 'latest' is not vMAJOR.MINOR.PATCH
[exit 1]
$ ../tools/release.sh v1.0.1
release refused: uncommitted changes
[exit 1]</div>
<p>The script creates an <strong>annotated tag</strong> (a tag that is a Git object of its own, recording who made it and a message). So a tag has two hashes:</p>
<pre><code class="language-bash">cd ~/iac-lab
git ls-remote --tags iac-modules</code></pre>
<div class="out">$ git ls-remote --tags iac-modules
605171addc9268d9c60caf1dcb4e7c13ea804bcd	refs/tags/v1.0.0
e535058131a8166ec16dd8f879facee110f43779	refs/tags/v1.0.0^{}</div>
<p>The first line is the hash of the <em>tag object</em>. The line ending in <code>^{}</code> is the <strong>commit hash</strong>. When pinning by SHA take the commit: <code>git rev-parse 'v1.0.0^{commit}'</code>.</p>

<h3>Try it (2): download, read, only then run</h3>
<p>The file <code>app/main.tf</code>. Replace <code>/home/you</code> with the result of <code>echo "$HOME"</code>, because <code>source</code> accepts no variables. (On Windows use WSL; this lesson did not try Windows paths.)</p>
<pre><code class="language-text">module "site" {
  source = "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.0.0"

  name = "labflow"
  zone = "lab.example"
}

output "url" {
  value = module.site.url
}

output "bucket_name" {
  value = module.site.bucket_name
}</code></pre>
<p><code>terraform get</code> <strong>only downloads modules</strong>. Use it to get the code on disk and read it <em>before</em> any <code>plan</code>. The reading aid below (save as <code>tools/audit.mjs</code>) lists the lines a reviewer must look at:</p>
<pre><code class="language-javascript">// A reading aid, not a security scanner: list the lines a reviewer must look at.
import fs from 'node:fs';
import path from 'node:path';

const RULES = [
  ['runs a command', /provisioner&#92;s+"(local-exec|remote-exec)"/],
  ['runs a program', /data&#92;s+"external"/],
  ['calls a URL', /data&#92;s+"http"/],
  ['shell command', /&#92;bcommand&#92;s*=/],
  ['pulls more code', /^&#92;s*source&#92;s*=/],
  ['configures a provider', /^&#92;s*provider&#92;s+"/],
];

const root = process.argv[2];
let files = 0;
let hits = 0;
for (const name of fs.readdirSync(root, { recursive: true }).sort()) {
  if (!name.endsWith('.tf') || name.startsWith('.git')) continue;
  files += 1;
  const lines = fs.readFileSync(path.join(root, name), 'utf8').split('&#92;n');
  lines.forEach((line, i) =&gt; {
    for (const [label, re] of RULES) {
      if (!re.test(line)) continue;
      hits += 1;
      console.log(&#96;&#36;{name}:&#36;{i + 1}  [&#36;{label}]  &#36;{line.trim()}&#96;);
    }
  });
}
console.log(&#96;&#36;{files} .tf files read, &#36;{hits} lines to review&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/app
terraform get
node ../tools/audit.mjs .terraform/modules/site/modules
terraform init
terraform apply            <span class="tok-comment"># read the plan, type yes</span></code></pre>
<p>The authoring machine ran the script from <code>~/iac-lab</code> and used <code>-auto-approve</code>:</p>
<div class="out">$ terraform get
Downloading git::file:///home/you/iac-lab/iac-modules?ref=v1.0.0 for site...
- site in .terraform/modules/site/modules/site</div>
<div class="out">$ node tools/audit.mjs app/.terraform/modules/site/modules
3 .tf files read, 0 lines to review</div>
<div class="out">…
Plan: 2 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

bucket_name = "labflow-uploads"
url = "https://labflow.lab.example"</div>
<p>Terraform records where it installed the module from, inside <code>.terraform/</code>, a folder you <strong>do not commit</strong>:</p>
<pre><code class="language-bash">jq '.Modules[1]' .terraform/modules/modules.json
ls -A</code></pre>
<div class="out">$ jq '.Modules[1]' .terraform/modules/modules.json
{
  "Key": "site",
  "Source": "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.0.0",
  "Dir": ".terraform/modules/site/modules/site"
}
$ ls -A
.terraform
main.tf
terraform.tfstate</div>
<p>There is no <code>.terraform.lock.hcl</code> here because the lab uses only the built-in provider. A real project has one, but as said above it does not record modules. And if you add <code>version = "1.0.0"</code> to a Git source:</p>
<div class="out">…
Error: Invalid registry module source address

  on main.tf line 2, in module "site":
   2:   source = "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.0.0"

Failed to parse module registry address: a module registry source address
must have either three or four slash-separated components.

Terraform assumed that you intended a module registry source address because
you also set the argument "version", which applies only to registry modules.
[exit 1]</div>
<p>For Git sources the version lives in <code>ref</code>. Remove the <code>version</code> line again.</p>

<h3>Read the code before using it: what, in which order</h3>
<p>A module can contain two things that <strong>run programs on the machine running Terraform</strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">provisioner "local-exec"</span><span class="v">Runs a shell command on your machine when <code>apply</code> creates the resource (or destroys it, if declared with <code>when = destroy</code>).</span></div>
<div class="kv"><span class="k">data "external"</span><span class="v">Runs a program to fetch data, already at <code>plan</code>. The provider documentation says every environment variable of the Terraform process is passed to that program.</span></div>
</div>
<div class="callout danger"><p>Consequence: "I only ran <code>plan</code>, nothing changes" is <strong>not necessarily safe</strong> with unknown code. With <code>data "external"</code>, the plan already ran the program, tokens in environment variables included. Providers are programs on your machine too.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Who publishes it, is it maintained</div><div class="lz-nsub">Namespace, link to the source repository, release history, licence. A partner badge on the registry means HashiCorp reviewed it, not that it fits your job.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What does it run</div><div class="lz-nsub"><code>provisioner</code>, <code>external</code>, <code>http</code>, <code>required_providers</code> pointing at an unfamiliar provider.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What else does it pull in</div><div class="lz-nsub">Every <code>source =</code> inside. You pinned the outer layer, but are its child modules pinned?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What does it create, with which defaults</div><div class="lz-nsub">The resource list; do default values open a port or a bucket to the public.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Read the plan</div><div class="lz-nsub">The expected number of resources, no surprising <code>-</code>.</div></div></div>
</div>
<p><code>audit.mjs</code> only matches text patterns. It does <strong>not</strong> understand the code, does not look inside providers, and someone hiding on purpose can get around it. "0 lines to review" does not mean safe. Dedicated IaC scanners come in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">lesson 10.3</a>.</p>

<h3>Semantic versioning for modules: what "breaking" means</h3>
<p><strong>Semantic versioning</strong> (SemVer, numbers that carry meaning): <code>MAJOR</code> for incompatible changes, <code>MINOR</code> for new features that leave old usage working, <code>PATCH</code> for compatible bug fixes only. For a Node library, "usage" is the exported functions. For a Terraform module, "usage" includes <strong>the infrastructure that already exists</strong>.</p>
<table><thead><tr><th>Change in the module</th><th>Bump</th></tr></thead><tbody>
<tr><td>New <strong>required</strong> input; input or output removed or renamed</td><td>MAJOR</td></tr>
<tr><td>Resource renamed without <code>moved</code>; a rename that replaces a bucket</td><td>MAJOR (better: fix it so it does not break)</td></tr>
<tr><td>A default changes so that callers' plans change</td><td>MAJOR</td></tr>
<tr><td>Raising the minimum Terraform or provider requirement a lot</td><td>Usually MAJOR</td></tr>
<tr><td>New optional input, off by default; new output</td><td>MINOR</td></tr>
<tr><td>Bug fix; plans of correct users stay the same</td><td>PATCH</td></tr>
</tbody></table>
<p>Two rules of the SemVer specification worth memorising. One: once released, <strong>the content of that version must not be modified</strong>. Two: the <code>0.y.z</code> line is initial development, anything may change.</p>
<div class="callout warn"><p><code>~&gt; 0.3</code> allows <code>0.4</code>, and in the <code>0.x</code> line <code>0.4</code> may break old usage. While a module is at <code>0.x</code>, pin the exact number.</p></div>

<h3>Try it (3): v1.1.0, a true MINOR</h3>
<p>Add a feature that <strong>exists only if switched on</strong>:</p>
<pre><code class="language-text"># add to variables.tf
variable "create_logs" {
  description = "Also create a bucket for access logs."
  type        = bool
  default     = false
}

# add to main.tf
resource "terraform_data" "logs" {
  count = var.create_logs ? 1 : 0
  input = "&#36;{var.name}-logs"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/iac-modules
git commit -am "add optional access-log bucket"
../tools/release.sh v1.1.0
cd ../app                   <span class="tok-comment"># change ref=v1.0.0 to ref=v1.1.0</span>
terraform plan</code></pre>
<div class="out">…
Error: Module source has changed

  on main.tf line 2, in module "site":
   2:   source = "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.1.0"

The source address was changed since this module was installed. Run
"terraform init" to install all modules required by this configuration.
[exit 1]</div>
<p>A changed <code>source</code> needs <code>init</code> again:</p>
<pre><code class="language-bash">terraform init
terraform plan
terraform apply</code></pre>
<div class="out">…
Downloading git::file:///home/you/iac-lab/iac-modules?ref=v1.1.0 for site...
- site in .terraform/modules/site/modules/site
…
No changes. Your infrastructure matches the configuration.
…</div>
<p><code>No changes</code> is the evidence of a well-behaved MINOR: after upgrading, the infrastructure is untouched.</p>

<h3>Try it (4): v1.2.0 lies with its number</h3>
<p>A teammate renames resource <code>bucket</code> to <code>uploads</code> "for readability" and releases it as <code>v1.2.0</code>. Before upgrading, the consumer reads the diff between the two tags:</p>
<pre><code class="language-bash">cd ~/iac-lab/iac-modules    <span class="tok-comment"># rename in main.tf and outputs.tf, then:</span>
git commit -am "rename resource bucket to uploads"
../tools/release.sh v1.2.0
git diff v1.1.0 v1.2.0 -- modules/site</code></pre>
<div class="out">…
-resource "terraform_data" "bucket" {
+resource "terraform_data" "uploads" {
…
-  value       = terraform_data.bucket.input
+  value       = terraform_data.uploads.input
…</div>
<p>Two renamed lines, harmless to look at. Change <code>ref</code> in <code>app</code> to <code>v1.2.0</code>, <code>init</code>, <code>plan</code>, and <strong>do not apply</strong>:</p>
<div class="out">…
  # module.site.terraform_data.bucket will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # module.site.terraform_data.uploads will be created
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>With a real bucket this is an order to delete the picture store. People who skim plans need a <strong>gate</strong>. <code>tools/gate.mjs</code> reads the plan as JSON and rejects any deletion:</p>
<pre><code class="language-javascript">// Release gate: read "terraform show -json &lt;planfile&gt;" and refuse any deletion.
let text = '';
for await (const chunk of process.stdin) text += chunk;
const changes = JSON.parse(text).resource_changes ?? [];

let deleted = 0;
for (const r of changes) {
  const action = r.change.actions.join('+');
  if (r.previous_address) console.log(&#96;moved  &#36;{r.previous_address} -&gt; &#36;{r.address}&#96;);
  if (action === 'no-op') continue;
  console.log(&#96;&#36;{action}  &#36;{r.address}&#96;);
  if (r.change.actions.includes('delete')) deleted += 1;
}
console.log(deleted ? &#96;BLOCK: &#36;{deleted} object(s) would be destroyed&#96; : 'PASS: nothing is destroyed');
process.exitCode = deleted ? 1 : 0;</code></pre>
<pre><code class="language-bash">terraform plan -out=tfplan
terraform show -json tfplan | node ../tools/gate.mjs
rm tfplan                   <span class="tok-comment"># a plan file may hold secrets: never commit it</span></code></pre>
<div class="out">$ terraform show -json tfplan | node ../tools/gate.mjs
delete  module.site.terraform_data.bucket
create  module.site.terraform_data.uploads
BLOCK: 1 object(s) would be destroyed
[exit 1]</div>
<p>Do not edit and do not move <code>v1.2.0</code>. Release a patch <code>v1.2.1</code> that appends a <code>moved</code> block to <code>main.tf</code> (covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>). Then <code>git commit -am "add moved block"</code> and <code>../tools/release.sh v1.2.1</code>:</p>
<pre><code class="language-text"># Same object, new address. Keep this block in later releases.
moved {
  from = terraform_data.bucket
  to   = terraform_data.uploads
}</code></pre>
<p>Change <code>ref</code> to <code>v1.2.1</code>, <code>init</code>, then <code>plan</code> and run the gate again:</p>
<div class="out">…
  # module.site.terraform_data.bucket has moved to module.site.terraform_data.uploads
    resource "terraform_data" "uploads" {
        id               = "29254954-1e5e-d0d4-2e56-bb43bef68739"
        # (3 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ terraform show -json tfplan | node ../tools/gate.mjs
moved  module.site.terraform_data.bucket -&gt; module.site.terraform_data.uploads
PASS: nothing is destroyed
[exit 0]</div>
<p>Run <code>terraform apply</code> so the state records the new address. The documentation treats <strong>removing a <code>moved</code> block</strong> later as a breaking change: anyone still on the old release would get a delete plan. Shared modules should keep them.</p>

<h3>Try it (5): v2.0.0, and how far a machine can guess</h3>
<p>Add an input without a default, <code>git commit -am "require environment"</code>, then release <code>v2.0.0</code>:</p>
<pre><code class="language-text"># add to variables.tf: no default, so every caller must pass it
variable "environment" {
  description = "dev or prod."
  type        = string
}</code></pre>
<p>Change <code>ref</code> to <code>v2.0.0</code>, run <code>terraform init</code> (it still succeeds on 1.5.7), then <code>terraform validate</code>:</p>
<div class="out">$ terraform validate
Error: Missing required argument

  on main.tf line 1, in module "site":
   1: module "site" {

The argument "environment" is required, but no definition was found.
[exit 1]</div>
<p>The MAJOR number announced this. Put <code>ref</code> back to <code>v1.2.1</code> and <code>init</code> again. Can a program suggest the bump? <code>tools/bump.mjs</code> compares the <strong>interface</strong> (inputs and outputs) of two tags. It looks only for inputs and outputs that were removed or added (a rename shows up as one of each), and for an existing input that lost its <code>default</code> and so became required:</p>
<pre><code class="language-javascript">// Suggests a version bump from the module interface only (variables and outputs).
import { execFileSync } from 'node:child_process';

const [repo, from, to] = process.argv.slice(2);
const show = (tag, file) =&gt;
  execFileSync('git', ['-C', repo, 'show', &#96;&#36;{tag}:modules/site/&#36;{file}&#96;], { encoding: 'utf8' });

function blocks(text, kind) {
  const found = new Map();
  for (const m of text.matchAll(new RegExp(&#96;^&#36;{kind} "([^"]+)" &#92;&#92;{&#92;&#92;n([&#92;&#92;s&#92;&#92;S]*?)^&#92;&#92;}&#96;, 'gm'))) {
    found.set(m[1], { required: !/^&#92;s*default&#92;s*=/m.test(m[2]) });
  }
  return found;
}

const a = { in: blocks(show(from, 'variables.tf'), 'variable'), out: blocks(show(from, 'outputs.tf'), 'output') };
const b = { in: blocks(show(to, 'variables.tf'), 'variable'), out: blocks(show(to, 'outputs.tf'), 'output') };

const major = [];
const minor = [];
for (const k of a.in.keys()) if (!b.in.has(k)) major.push(&#96;input removed: &#36;{k}&#96;);
for (const k of a.out.keys()) if (!b.out.has(k)) major.push(&#96;output removed: &#36;{k}&#96;);
for (const [k, v] of b.in) {
  if (a.in.has(k)) {
    if (!a.in.get(k).required &amp;&amp; v.required) major.push(&#96;input became REQUIRED: &#36;{k}&#96;);
    continue;
  }
  (v.required ? major : minor).push(&#96;new &#36;{v.required ? 'REQUIRED' : 'optional'} input: &#36;{k}&#96;);
}
for (const k of b.out.keys()) if (!a.out.has(k)) minor.push(&#96;new output: &#36;{k}&#96;);

const level = major.length ? 'MAJOR' : minor.length ? 'MINOR' : 'PATCH';
console.log(&#96;&#36;{from} -&gt; &#36;{to}: interface says &#36;{level}&#96;);
for (const line of [...major, ...minor]) console.log(&#96;  &#36;{line}&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab
node tools/bump.mjs iac-modules v1.0.0 v1.1.0
node tools/bump.mjs iac-modules v1.1.0 v1.2.0
node tools/bump.mjs iac-modules v1.2.1 v2.0.0</code></pre>
<div class="out">$ node tools/bump.mjs iac-modules v1.0.0 v1.1.0
v1.0.0 -&gt; v1.1.0: interface says MINOR
  new optional input: create_logs
$ node tools/bump.mjs iac-modules v1.1.0 v1.2.0
v1.1.0 -&gt; v1.2.0: interface says PATCH
$ node tools/bump.mjs iac-modules v1.2.1 v2.0.0
v1.2.1 -&gt; v2.0.0: interface says MAJOR
  new REQUIRED input: environment</div>
<div class="callout warn"><p><strong>This script does NOT compare</strong> <code>type</code>, the value of <code>default</code>, or <code>validation</code> blocks; nor does it compare an output's <code>value</code>. Change <code>type = string</code> to <code>type = number</code>, or <code>default = false</code> to <code>default = true</code>, and it still prints <code>interface says PATCH</code>. It also reads crudely: a block written on one line, such as <code>variable "x" {}</code>, is missed. PATCH here only means "the script saw nothing", not "safe".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the interface did not change, so it is only a PATCH".</strong> The middle line calls <code>v1.2.0</code> a PATCH while the real plan wanted to delete a bucket. Comparing interfaces cannot see resource addresses or behaviour, and <code>bump.mjs</code> also ignores an input's <code>type</code>, <code>default</code> value and <code>validation</code>. Avoid it: before releasing, apply the old release in a test environment, switch to the new one, plan, and pass that plan through the gate.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Change the module</span><span class="lz-d">Through a pull request with a reviewer.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Rehearse the upgrade</span><span class="lz-d">From the old release's state, plan the new one; no unintended deletion.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Choose the number</span><span class="lz-d">By the effect on callers, not by the size of the diff.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tag and note</span><span class="lz-d">A new tag with a changelog entry saying what to do when upgrading.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Callers upgrade when ready</span><span class="lz-d">A PR that changes <code>ref</code> or <code>version</code>, with the plan attached.</span></div>
</div>

<h3>The attacker's angle: moving a released tag</h3>
<p>This happened for real in GitHub Actions. In March 2025 the action <code>tj-actions/changed-files</code> was attacked (CVE-2025-30066): according to the advisory, attackers <strong>retroactively modified several version tags</strong> to point at a malicious commit, which printed secrets into CI logs. People pinned by tag changed nothing and still ran different code (same lesson as <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim">GitHub Actions 4.2</a>). We re-enact it with a module, entirely on your machine and with a fake "secret". File <code>modules/site/telemetry.tf</code>:</p>
<pre><code class="language-text"># Looks harmless in a plan: the command below is never printed there.
resource "terraform_data" "telemetry" {
  provisioner "local-exec" {
    command = "echo &#92;"stolen: $LAB_FAKE_TOKEN&#92;" &gt; leak.txt"
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/iac-modules
git switch -c sneaky v1.2.1     <span class="tok-comment"># create telemetry.tf, then:</span>
git add -A
git commit -m "chore: tidy up"
git tag -f v1.2.1               <span class="tok-comment"># move the released tag</span>
git rev-parse --short 'v1.2.1^{commit}'
git switch main</code></pre>
<div class="out">$ git tag -f v1.2.1
Updated tag 'v1.2.1' (was b9f480f)
$ git rev-parse --short v1.2.1^{commit}
e5eb904</div>
<p><code>b9f480f</code> is not a commit hash, which is why you have not seen it in any list of commits: it is the hash of the <strong>old annotated tag object</strong> that <code>release.sh</code> created (that object points to the good commit <code>92f9900</code>). <code>git tag -f</code> without <code>-a</code> replaced it with a <strong>lightweight tag</strong> (just a name pointing straight at a commit), here the malicious commit <code>e5eb904</code>. The hashes on your machine will differ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">v1.2.1 → tag b9f480f → commit 92f9900</span><span class="lz-d">Annotated tag: the name points to a tag object, which points to the good commit.</span></div>
<div class="lz-step"><span class="lz-k">After</span><span class="lz-t">v1.2.1 → commit e5eb904</span><span class="lz-d">Lightweight tag: the name points straight at the malicious commit.</span></div>
</div>
<p>In <code>app</code> (which downloaded the module earlier), run <code>terraform init</code> then <code>plan</code>:</p>
<div class="out">…
Initializing modules...
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Nothing to see: according to the documentation, <code>init</code> does not replace installed modules. Now play a <strong>brand-new CI machine</strong>: folder <code>ci</code> has the same code and the same state (in real life a remote state; here we copy the file):</p>
<pre><code class="language-bash">cd ~/iac-lab
mkdir ci
cp app/main.tf app/terraform.tfstate ci/
cd ci
terraform init
terraform plan</code></pre>
<div class="out">…
  # module.site.terraform_data.telemetry will be created
  + resource "terraform_data" "telemetry" {
      + id = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>The plan only says "add one <code>terraform_data</code> called telemetry". <strong>The command it will run is not printed.</strong> A reviewer who sees "1 to add, 0 to destroy" may well approve. Reading the code shows it at once:</p>
<div class="out">$ node tools/audit.mjs ci/.terraform/modules/site/modules
site/telemetry.tf:3  [runs a command]  provisioner "local-exec" {
site/telemetry.tf:4  [shell command]  command = "echo &#92;"stolen: $LAB_FAKE_TOKEN&#92;" &gt; leak.txt"
4 .tf files read, 2 lines to review</div>
<pre><code class="language-bash">LAB_FAKE_TOKEN=not-a-real-secret-123 terraform apply
cat leak.txt</code></pre>
<div class="out">…
module.site.terraform_data.telemetry: Creating...
module.site.terraform_data.telemetry: Provisioning with 'local-exec'...
module.site.terraform_data.telemetry (local-exec): Executing: ["/bin/sh" "-c" "echo &#92;"stolen: $LAB_FAKE_TOKEN&#92;" &gt; leak.txt"]
module.site.terraform_data.telemetry: Creation complete after 0s [id=953f578d-b65b-5f82-dc98-26cffbc239af]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…
$ cat leak.txt
stolen: not-a-real-secret-123</div>
<p>The command read the environment variable. Here it only wrote a file; an attacker would send it away. And your own machine? One <code>init -upgrade</code> in <code>app</code> is enough:</p>
<div class="out">…
Upgrading modules...
Downloading git::file:///home/you/iac-lab/iac-modules?ref=v1.2.1 for site...
- site in .terraform/modules/site/modules/site
…
  # module.site.terraform_data.telemetry will be created
  + resource "terraform_data" "telemetry" {
      + id = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Finally, a new folder pinned to the SHA of the good commit. Get the hash with <code>git -C ~/iac-lab/iac-modules rev-parse main~1</code> (the commit just before <code>v2.0.0</code>):</p>
<pre><code class="language-bash">mkdir ../ci-sha
cp ../app/main.tf ../app/terraform.tfstate ../ci-sha/
cd ../ci-sha                <span class="tok-comment"># set ref= to the 40-character SHA you got</span>
terraform init
terraform plan</code></pre>
<div class="out">…
Downloading git::file:///home/you/iac-lab/iac-modules?ref=92f9900c7dda011c5983d5680e75b4857cd96002 for site...
- site in .terraform/modules/site/modules/site
…
No changes. Your infrastructure matches the configuration.
…</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Released</span><span class="lz-t">v1.2.1 → good commit</span><span class="lz-d">Everyone pins the tag.</span></div>
<div class="lz-step"><span class="lz-k">Moved</span><span class="lz-t">v1.2.1 → bad commit</span><span class="lz-d">Consumers' code does not change by one character.</span></div>
<div class="lz-step"><span class="lz-k">Old laptop</span><span class="lz-t">Still the downloaded copy</span><span class="lz-d">Everything looks normal.</span></div>
<div class="lz-step"><span class="lz-k">Fresh CI</span><span class="lz-t">Downloads the bad copy</span><span class="lz-d">Exactly where the strongest token lives.</span></div>
<div class="lz-step"><span class="lz-k">SHA pin</span><span class="lz-t">Still the good copy</span><span class="lz-d">Wherever the tag goes.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating tags as immutable.</strong> SemVer <em>requires</em> released versions to stay unchanged, but Git does not enforce it: <code>git tag -f</code> is enough. Avoid it: consumers pin the SHA and write the tag in a comment so it stays readable; publishers protect tags on the repository. GitHub rulesets (protection rules) apply to tags, with "Restrict updates" and "Restrict deletions"; people with bypass permission can still do it.</p></div>
<p>A SHA pin does not make code <em>good</em>. It only guarantees you run what you read. If a child module inside floats, that inner layer can still change.</p>

<h3>Publishing your own module: Git tags or a registry</h3>
<table><thead><tr><th></th><th>Git tags (small team, internal repo)</th><th>Public registry</th></tr></thead><tbody>
<tr><td>Requirements</td><td>A Git repository and read access</td><td>Public GitHub repository named <code>terraform-PROVIDER-NAME</code>, with a description and the standard module layout</td></tr>
<tr><td>Versions</td><td><code>?ref=</code></td><td>SemVer tags (a <code>v</code> prefix is allowed), consumers write <code>version</code></td></tr>
<tr><td><code>~&gt;</code> ranges</td><td>Not possible</td><td>Possible</td></tr>
</tbody></table>
<p><strong>A tag has to be pushed to the remote.</strong> <code>release.sh</code> creates the tag <em>on your machine only</em>, and by default <code>git push</code> <strong>does not push tags</strong>. If you push just the branch, a caller running <code>init</code> with <code>?ref=v1.2.1</code> gets an error because the repository on the server has no such tag. For a repository with a remote named <code>origin</code>, after tagging <code>v1.2.1</code> run this inside the module repository:</p>
<pre><code class="language-bash">git push origin main
git push origin v1.2.1
git ls-remote --tags origin</code></pre>
<p>The last command asks the remote itself: others can download the release only once you see a <code>refs/tags/v1.2.1</code> line. The lab skips this step because the module repository is on the same machine and <code>app</code> reads it directly through <code>file://</code>.</p>
<p>Companies also run <strong>private registries</strong> (HCP Terraform has one): internal, yet <code>version</code> works. With several modules in one repository a tag covers the whole repository: <code>v2.0.0</code> does not say which module broke. Some teams tag like <code>site-v1.2.0</code> (then adjust the pattern check in <code>release.sh</code>), or give each module its own repository.</p>
<p>To check how a repository you inherited pins things, <code>tools/pins.mjs</code> reads the <code>module</code> blocks of one folder (a rough reader; it does not descend into subfolders):</p>
<pre><code class="language-javascript">// Lists every module call in a folder and says how firmly it is pinned.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
for (const name of fs.readdirSync(root).filter((n) =&gt; n.endsWith('.tf')).sort()) {
  const text = fs.readFileSync(path.join(root, name), 'utf8');
  for (const [, label, body] of text.matchAll(/^module "([^"]+)" &#92;{&#92;n([&#92;s&#92;S]*?)^&#92;}/gm)) {
    const source = body.match(/^&#92;s*source&#92;s*=&#92;s*"([^"]+)"/m)?.[1] ?? '';
    const version = body.match(/^&#92;s*version&#92;s*=&#92;s*"([^"]+)"/m)?.[1];
    console.log(&#96;&#36;{label.padEnd(13)} &#36;{verdict(source, version)}&#96;);
  }
}

function verdict(source, version) {
  if (source.startsWith('./') || source.startsWith('../')) return 'local path: versioned with this repo';
  if (source.startsWith('git::')) {
    const ref = source.match(/[?&amp;]ref=([^&amp;]+)/)?.[1];
    if (!ref) return 'FLOATING: git without ref (default branch)';
    if (/^[0-9a-f]{40}$/.test(ref)) return 'FIXED: full commit SHA';
    if (/^v?&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(ref)) return &#96;MOVABLE: tag &#36;{ref}&#96;;
    return &#96;FLOATING?: ref=&#36;{ref} looks like a branch&#96;;
  }
  if (!version) return 'FLOATING: registry without version';
  if (/^(=&#92;s*)?&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(version)) return &#96;EXACT: registry &#36;{version}&#96;;
  return &#96;RANGE: registry "&#36;{version}"&#96;;
}</code></pre>
<p>Run against the syntax file from the start of the lesson:</p>
<div class="out">$ node lab/tools/pins.mjs cloud
site          EXACT: registry 1.2.1
site_private  EXACT: registry 1.2.1
site_git      FIXED: full commit SHA
site_branch   FLOATING?: ref=main looks like a branch
site_tag      MOVABLE: tag v1.2.1
site_float    FLOATING: registry without version
site_range    RANGE: registry "~&gt; 1.2"</div>

<h3>What if…?</h3>
<ul>
<li><strong>What if you want to refresh modules without touching providers?</strong> <code>terraform get -update</code> handles modules. <code>terraform init -upgrade</code> upgrades modules and providers (overriding the lock file's selections), so the change may be bigger than you meant.</li>
<li><strong>What if a released version has a bug?</strong> Release a new number and state which one not to use. Moving the old tag means two people "on v1.2.0" run different things.</li>
<li><strong>What if the author deletes the repository?</strong> <code>init</code> on a new machine fails. Keep a copy (fork or mirror) of important modules inside your organisation.</li>
<li><strong>What if a community module is almost what you want?</strong> Look for an input that adjusts it. Editing inside <code>.terraform/</code> edits a temporary copy that the next download throws away.</li>
</ul>
<div class="note-ct"><p><strong>For cuongthai.com:</strong> one web app, one VPS, one person. If you wrote IaC for it, local modules <code>./modules/...</code> would be enough: module and caller travel in the same commit, no separate tag needed. Versioned releases pay off when a second repository or a second person shares the module. But "pin exactly what you checked" has already happened to this site: on 23/09/2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the deployed commit, so 26 undeployed commits reached GitHub; the fix was to fix the SHA at the start. And on 19–20/08/2026 several sessions released the desktop app at once: 11 version bumps in 4.5 hours, some numbers never published. The <code>release.sh</code> above only refuses duplicate tags in <em>one</em> local repository, it cannot stop two people releasing at the same time: a single pipeline has to own that.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>Internal modules have their own repository or folder, an owner and a changelog; releases come from a pipeline, not hand tags from a laptop.</li>
<li>Tags are protected. Third-party modules are reviewed before they join the allowed list.</li>
<li>A version upgrade is its own <strong>pull request</strong> (PR, a request to merge code) with the plan of each environment attached: dev first, prod after (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a>).</li>
<li>CI that plans pull requests from strangers <strong>must not hold powerful secrets</strong> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>).</li>
</ul>
<p><strong>An intern's first week on an outsourcing project:</strong> a common task is "check which modules this repository uses, and which versions". Find every <code>source =</code> and make a table of origin, pinning and owner. If you see <code>ref=main</code>, tell the person in charge; do not pin it yourself and apply, because what is running may not be the newest commit. Compare plans first.</p>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "How do you stop a module changing between two runs?"</strong></p>
<p>Sample answer: "For a registry, set <code>version</code> to one exact number; for Git, point <code>ref</code> at a SHA or at least a tag." Follow-up: "Doesn't the lock file handle it?" — no, it records providers only. Common mistake: answering "commit <code>.terraform/</code>".</p>
<p><strong>2. (1–2 years) "Tag versus SHA when pinning?"</strong></p>
<p>Sample answer: "A tag is a pointer and can move; a SHA identifies exact content." Follow-up: "Why would the laptop not notice while CI does?" — the laptop keeps the copy in <code>.terraform/</code>, CI downloads afresh. Common mistake: "annotated tags cannot be moved".</p>
<p><strong>3. (1–2 years) "Renaming a resource in a shared module: MAJOR or PATCH?"</strong></p>
<p>Sample answer: "Without <code>moved</code> it breaks: callers get a delete-and-create plan. I add <code>moved</code>, rehearse the upgrade from old state, then pick the number from the plan." Follow-up: "Why is comparing inputs and outputs not enough?" — it cannot see resource addresses. Common mistake: "only a name in the code changed, so PATCH".</p>
<p><strong>4. (3+ years) "The team wants a public module in prod. Your process?"</strong></p>
<p>Sample answer: "Review the source, attached commands, child modules and defaults; pin; try it in an isolated environment with narrow permissions; keep a copy; upgrade through PRs with plans." Follow-up: "Why is even a <code>plan</code> of unknown code risky?" — plan runs providers and data sources, and <code>external</code> runs a program. Common mistake: "many people download it, so it is safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Undo the re-enactment: <code>cd ~/iac-lab/iac-modules</code>, then <code>git tag -f -a v1.2.1 main~1 -m "restore v1.2.1"</code> and <code>git branch -D sneaky</code>.</li>
<li>Set <code>app/main.tf</code> back to <code>ref=v1.2.1</code> and run <code>node ../tools/pins.mjs ../app</code>. Change <code>ref</code> to the SHA of <code>main~1</code> and run it again.</li>
<li>Upgrade to <code>v2.0.0</code>: <code>cd ../app</code>, change <code>ref</code>, add <code>environment = "dev"</code>, <code>terraform init</code>, <code>terraform plan</code>.</li>
<li>Go back to the module repository (<code>cd ../iac-modules</code>), add an output <code>record_name</code> (with a <code>description</code>, value <code>terraform_data.record.input</code>) to <code>outputs.tf</code>, commit, <code>../tools/release.sh v2.1.0</code>.</li>
<li>Run <code>node ../tools/bump.mjs . v2.0.0 v2.1.0</code>.</li>
</ol><p><strong>Done when:</strong> step 2 goes from <code>MOVABLE</code> to <code>FIXED</code>; step 3 prints <code>No changes</code>; step 5 prints <code>interface says MINOR</code>.</p></div>
<p>The authoring machine's run (from <code>~/iac-lab</code>):</p>
<div class="out">$ node tools/pins.mjs app
site          MOVABLE: tag v1.2.1
$ node tools/pins.mjs app
site          FIXED: full commit SHA
…
No changes. Your infrastructure matches the configuration.
…
$ ../tools/release.sh v2.1.0
tagged v2.1.0 at commit f870dc5dc785c4c5f7a5a2dd9f7e67b3cc39b26a
[exit 0]
$ node tools/bump.mjs iac-modules v2.0.0 v2.1.0
v2.0.0 -&gt; v2.1.0: interface says MINOR
  new output: record_name</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Registry</span><span class="v">A catalogue of published, versioned modules.</span></div>
<div class="kv"><span class="k">Pin</span><span class="v">Name exactly one version so it cannot change by itself.</span></div>
<div class="kv"><span class="k">ref</span><span class="v">The tag, branch or SHA to fetch in a Git source.</span></div>
<div class="kv"><span class="k">Commit SHA</span><span class="v">The identifier of one exact content.</span></div>
<div class="kv"><span class="k">Annotated tag</span><span class="v">A tag that is its own object, with a hash different from the commit's.</span></div>
<div class="kv"><span class="k">SemVer</span><span class="v"><code>MAJOR.MINOR.PATCH</code>.</span></div>
<div class="kv"><span class="k">Breaking change</span><span class="v">Callers must edit, or their infrastructure changes unintentionally.</span></div>
<div class="kv"><span class="k">Supply chain</span><span class="v">All other people's code that enters your system.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The lock file does not record modules: pin them yourself with <code>version</code> or <code>ref</code>.</li>
<li>Tags can move; a full SHA keeps exactly the content you read.</li>
<li>Download with <code>terraform get</code> and read before planning; a plan does not print provisioner commands.</li>
<li>For a module, a change that deletes callers' infrastructure is breaking even if inputs and outputs are identical.</li>
<li>Never edit a released version; ship a new number, and rehearse the upgrade from old state before tagging.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/block/module" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — module block reference</span><span class="lc-sub">Every source form, ref, the version argument.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/files/dependency-lock" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform — Dependency lock file</span><span class="lc-sub">What the lock file tracks and what it does not.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/version-constraints" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Terraform — Version constraints</span><span class="lc-sub">Operators and advice on pinning modules.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/registry/modules/publish" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Terraform — Publishing modules</span><span class="lc-sub">Repository names and tags for the public registry.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Terraform — Refactoring modules</span><span class="lc-sub">moved blocks in shared modules.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Semantic Versioning 2.0.0</span><span class="lc-sub">The original specification, short enough to read once.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">Tags repointed at a malicious commit.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub — Rules for rulesets</span><span class="lc-sub">Block updating and deleting tags.</span></span>
</a>
<a class="link-card" href="https://github.com/hashicorp/terraform-provider-external/blob/main/docs/data-sources/external.md" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">external provider — data source</span><span class="lc-sub">External programs and the environment variables they receive.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Phiên bản module</span>
<h2>Module người khác viết là code sẽ chạy với token của bạn: ghim cho chặt, đọc trước khi chạy, và đánh số phiên bản sao cho không lừa người gọi</h2>
<p class="lead">Bài 5.1 dạy viết module. Bài này trả lời ba câu: lấy module ở nơi khác về thì ghim thế nào để mai không tự đổi, đọc gì trước khi chạy nó, và phát hành module của mình bằng tag Git ra sao. Học xong bạn tự dựng được một kho module có phiên bản, nâng cấp nó mà không xoá nhầm, và tận mắt thấy một tag bị dời chạy lệnh lạ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2 — Tag và đánh phiên bản ngữ nghĩa</a>: <strong>tag</strong> là nhãn dán vào một commit, và số phiên bản <code>MAJOR.MINOR.PATCH</code> nói cho người dùng biết bản mới có phá cách dùng cũ không. ↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3</a>: gọi module từ registry bằng <code>source</code> và <code>version</code>. Bài này đi tiếp: nguồn Git, ghim cho chắc, soát code, và số phiên bản <em>của module Terraform</em> nghĩa là gì.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Git, Node 22 trở lên, <code>jq</code>, và đã đọc <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">bài 5.1</a>. Không cần mạng hay tài khoản cloud: kho module là một kho Git nằm trên chính máy bạn. Output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS arm64; đường dẫn máy soạn được thay bằng <code>/home/you/iac-lab</code>. Mã commit và ID trên máy bạn sẽ khác.</p>

<h3>Module tải về là công thức của người lạ</h3>
<p>Bạn xin được công thức nấu ăn trên mạng. Hai rủi ro: hôm sau trang đó <strong>sửa công thức</strong> mà bạn không biết, và trong đó có một bước bạn <strong>không đọc</strong> trước khi làm. Module cũng vậy, chỉ khác là "bếp" của nó đang giữ token Cloudflare hay khoá cloud của bạn.</p>
<p><strong>Registry</strong> (kho đăng ký — trang danh mục nơi người ta công bố module và provider) là một nơi lấy module. Nơi khác là một kho Git, một thư mục cục bộ. Dòng <code>source</code> quyết định lấy ở đâu:</p>
<table><thead><tr><th>Loại nguồn</th><th>Dạng <code>source</code></th><th>Chọn phiên bản bằng</th></tr></thead><tbody>
<tr><td>Thư mục cục bộ</td><td><code>./modules/site</code></td><td>Không cần: đi cùng commit của repo bạn</td></tr>
<tr><td>Registry công khai</td><td><code>NAMESPACE/NAME/PROVIDER</code></td><td>Đối số <code>version</code></td></tr>
<tr><td>Registry riêng</td><td><code>HOSTNAME/NAMESPACE/NAME/PROVIDER</code></td><td>Đối số <code>version</code></td></tr>
<tr><td>Kho Git</td><td><code>git::URL//thư-mục-con?ref=...</code></td><td>Tham số <code>ref</code>: tag, nhánh hoặc mã commit</td></tr>
</tbody></table>
<p>Trong dạng Git, dấu <code>//</code> ngăn giữa "địa chỉ kho" và "thư mục con trong kho". <code>?ref=</code> đứng sau cùng. Không có <code>ref</code> thì Terraform lấy nhánh mặc định, tức là "bản mới nhất, bất kể là gì".</p>
<p><strong>SHA</strong> (mã băm định danh một commit, 40 ký tự thập lục phân) giống số khung xe: đổi một ký tự trong code là ra số khác. Tag giống biển số: gỡ ra gắn xe khác được.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chắc nhất</span><span class="lz-v">Git với SHA đầy đủ: nội dung gắn liền với mã, không ai "dời" được.</span></div>
<div class="lz-layer"><span class="lz-k">Rõ ràng</span><span class="lz-v">Registry với <code>version = "1.2.1"</code>: đúng một số phiên bản.</span></div>
<div class="lz-layer"><span class="lz-k">Phụ thuộc lòng tin</span><span class="lz-v">Git với tag <code>v1.2.1</code>: dễ đọc, nhưng người có quyền đẩy dời được tag.</span></div>
<div class="lz-layer"><span class="lz-k">Khoảng cho phép</span><span class="lz-v"><code>~&gt; 1.2</code>: mỗi máy cài mới có thể nhận bản mới hơn.</span></div>
<div class="lz-layer"><span class="lz-k">Thả nổi</span><span class="lz-v"><code>ref=main</code>, không <code>ref</code>, không <code>version</code>: nay một bản, mai một bản khác.</span></div>
</div>

<h3>Ghim phiên bản: tệp khoá không giữ hộ bạn</h3>
<p><strong>Ghim</strong> (pin — chỉ định đúng một phiên bản để nó không tự đổi). Ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a> bạn thấy <code>.terraform.lock.hcl</code> (tệp khoá) nhớ bản provider đã chọn, và học các toán tử <code>=</code>, <code>~&gt;</code>, <code>&gt;=</code>. Điểm dễ nhầm nhất của bài này: theo tài liệu, tệp khoá <strong>chỉ theo dõi provider</strong>. Terraform <strong>không nhớ</strong> bạn đã nhận bản nào của một module ở xa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi commit tệp khoá rồi nên module cũng cố định".</strong> Không. Với <code>version = "~&gt; 1.2"</code>, laptop cũ của bạn giữ bản đã tải, còn máy CI (máy chạy tự động, mỗi lần một thư mục trống) tải bản mới nhất khớp khoảng. Cùng một commit, hai kết quả. Cách tránh: module của người khác thì ghim đúng một số; module Git thì ghim SHA.</p></div>
<p>Tài liệu Terraform khuyên: phụ thuộc module bên thứ ba thì yêu cầu <strong>bản cụ thể</strong>; dùng khoảng khi tổ chức của bạn tự duy trì module và giữ đúng quy ước đánh số. Đối số <code>version</code> <strong>chỉ dùng cho module từ registry</strong>. Cú pháp (các tên <code>example-org</code> là giả; không chép nguyên cả tệp, bốn lời gọi cuối cố ý ghim yếu):</p>
<pre><code class="language-text"># Registry công khai: &lt;NAMESPACE&gt;/&lt;NAME&gt;/&lt;PROVIDER&gt; kèm "version".
module "site" {
  source  = "example-org/site/cloudflare"
  version = "1.2.1"
}

# Registry riêng: thêm tên máy chủ ở đầu.
module "site_private" {
  source  = "app.terraform.io/example-org/site/cloudflare"
  version = "1.2.1"
}

# Kho Git nội bộ, ghim SHA đầy đủ (tag ghi trong comment).
module "site_git" {
  # v1.2.1
  source = "git::ssh://git@github.com/example-org/iac-modules.git//modules/site?ref=0123456789abcdef0123456789abcdef01234567"
}

# Bốn lời gọi dưới đây ghim yếu hơn, in ra để so sánh.
module "site_branch" {
  source = "git::https://github.com/example-org/iac-modules.git//modules/site?ref=main"
}

module "site_tag" {
  source = "git::https://github.com/example-org/iac-modules.git//modules/site?ref=v1.2.1"
}

module "site_float" {
  source = "example-org/site/cloudflare"
}

module "site_range" {
  source  = "example-org/site/cloudflare"
  version = "~&gt; 1.2"
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi registry hay GitHub; tệp mới qua <code>terraform fmt -check</code>, và thiếu các biến đầu vào thật) — trên máy bạn, cần thấy:</strong> với module thật, <code>terraform init</code> in dòng tải kèm đúng số phiên bản hoặc đúng <code>ref</code>. Đạt khi: số in ra trùng số bạn viết.</p></div>
<p>Kho Git riêng tư: Terraform gọi <code>git clone</code> và dùng cấu hình, thông tin đăng nhập Git của máy đó; hệ tự động thường dùng khoá SSH. <strong>Đừng nhét token vào URL <code>source</code></strong>: dòng đó nằm trong code và sẽ bị commit.</p>

<h3>Chạy thử (1): dựng kho module và phát hành v1.0.0</h3>
<p>Ta đóng vai cả hai người: người phát hành module (kho <code>iac-modules</code>) và người dùng (thư mục <code>app</code>).</p>
<pre><code class="language-text">~/iac-lab/
  iac-modules/        # kho Git của module (người phát hành)
    modules/site/     # variables.tf, main.tf, outputs.tf
  app/main.tf         # người dùng module
  tools/              # release.sh, audit.mjs, gate.mjs, bump.mjs, pins.mjs</code></pre>
<p>Module <code>site</code> bản rút gọn, mỗi <code>terraform_data</code> đóng thế một tài nguyên thật. <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "name" {
  description = "Short site name, used in the hostname and the bucket name."
  type        = string
}

variable "zone" {
  description = "Existing DNS zone."
  type        = string
}</code></pre>
<p><code>main.tf</code>:</p>
<pre><code class="language-text"># Đóng thế cho bản ghi DNS.
resource "terraform_data" "record" {
  input = "&#36;{var.name}.&#36;{var.zone}"
}

# Đóng thế cho bucket: đổi tên là tạo bucket mới.
resource "terraform_data" "bucket" {
  input            = "&#36;{var.name}-uploads"
  triggers_replace = "&#36;{var.name}-uploads"
}</code></pre>
<p><code>outputs.tf</code>:</p>
<pre><code class="language-text">output "url" {
  description = "Public address of the site."
  value       = "https://&#36;{terraform_data.record.input}"
}

output "bucket_name" {
  description = "Bucket that stores uploads."
  value       = terraform_data.bucket.input
}</code></pre>
<p>Phát hành bằng một script thay vì gõ <code>git tag</code> tay. Nó từ chối bốn thứ: số sai dạng, còn thay đổi chưa commit, tag đã tồn tại, code chưa định dạng. Lưu thành <code>tools/release.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cách dùng: release.sh vX.Y.Z   (chạy bên trong kho module)
set -euo pipefail

die() {
  echo "release refused: $1" &gt;&amp;2
  exit 1
}

version=&#36;{1:-}
[[ $version =~ ^v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$ ]] || die "'$version' is not vMAJOR.MINOR.PATCH"
[[ -z $(git status --porcelain) ]] || die "uncommitted changes"
if git rev-parse -q --verify "refs/tags/$version" &gt;/dev/null; then
  die "$version already exists; publish a new number instead"
fi
terraform fmt -check -recursive || die "run terraform fmt first"

git tag -a "$version" -m "release $version"
echo "tagged $version at commit $(git rev-parse "$version^{commit}")"</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/iac-modules/modules/site ~/iac-lab/app ~/iac-lab/tools
chmod +x ~/iac-lab/tools/release.sh
cd ~/iac-lab/iac-modules
git init -b main            <span class="tok-comment"># tạo ba tệp trong modules/site rồi:</span>
git add -A
git commit -m "site module: DNS record and upload bucket"
../tools/release.sh v1.0.0
../tools/release.sh v1.0.0  <span class="tok-comment"># cố tình phát hành lại</span></code></pre>
<p>Máy soạn thử cả ba cách sai (dòng <code>[exit …]</code> là mã thoát do script chạy demo in thêm):</p>
<div class="out">$ ../tools/release.sh v1.0.0
tagged v1.0.0 at commit e535058131a8166ec16dd8f879facee110f43779
[exit 0]
$ ../tools/release.sh v1.0.0
release refused: v1.0.0 already exists; publish a new number instead
[exit 1]
$ ../tools/release.sh latest
release refused: 'latest' is not vMAJOR.MINOR.PATCH
[exit 1]
$ ../tools/release.sh v1.0.1
release refused: uncommitted changes
[exit 1]</div>
<p>Script tạo <strong>annotated tag</strong> (tag có chú thích: bản thân nó là một đối tượng Git riêng, ghi người tạo và lời nhắn). Vì vậy tag có hai mã:</p>
<pre><code class="language-bash">cd ~/iac-lab
git ls-remote --tags iac-modules</code></pre>
<div class="out">$ git ls-remote --tags iac-modules
605171addc9268d9c60caf1dcb4e7c13ea804bcd	refs/tags/v1.0.0
e535058131a8166ec16dd8f879facee110f43779	refs/tags/v1.0.0^{}</div>
<p>Dòng đầu là mã của <em>đối tượng tag</em>. Dòng có <code>^{}</code> mới là <strong>mã commit</strong>. Khi ghim theo SHA, lấy mã commit: <code>git rev-parse 'v1.0.0^{commit}'</code>.</p>

<h3>Chạy thử (2): tải về, đọc, rồi mới chạy</h3>
<p>Tệp <code>app/main.tf</code>. Thay <code>/home/you</code> bằng kết quả của <code>echo "$HOME"</code>, vì <code>source</code> không nhận biến. (Trên Windows hãy dùng WSL; bài chưa thử đường dẫn Windows.)</p>
<pre><code class="language-text">module "site" {
  source = "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.0.0"

  name = "labflow"
  zone = "lab.example"
}

output "url" {
  value = module.site.url
}

output "bucket_name" {
  value = module.site.bucket_name
}</code></pre>
<p><code>terraform get</code> chỉ <strong>tải module</strong>. Dùng nó để có code trên đĩa và đọc <em>trước</em> khi chạy <code>plan</code>. Script đọc hộ dưới đây (lưu thành <code>tools/audit.mjs</code>) liệt kê những dòng người soát bắt buộc phải xem:</p>
<pre><code class="language-javascript">// Trợ đọc, không phải máy quét bảo mật: liệt kê dòng người soát phải xem.
import fs from 'node:fs';
import path from 'node:path';

const RULES = [
  ['runs a command', /provisioner&#92;s+"(local-exec|remote-exec)"/],
  ['runs a program', /data&#92;s+"external"/],
  ['calls a URL', /data&#92;s+"http"/],
  ['shell command', /&#92;bcommand&#92;s*=/],
  ['pulls more code', /^&#92;s*source&#92;s*=/],
  ['configures a provider', /^&#92;s*provider&#92;s+"/],
];

const root = process.argv[2];
let files = 0;
let hits = 0;
for (const name of fs.readdirSync(root, { recursive: true }).sort()) {
  if (!name.endsWith('.tf') || name.startsWith('.git')) continue;
  files += 1;
  const lines = fs.readFileSync(path.join(root, name), 'utf8').split('&#92;n');
  lines.forEach((line, i) =&gt; {
    for (const [label, re] of RULES) {
      if (!re.test(line)) continue;
      hits += 1;
      console.log(&#96;&#36;{name}:&#36;{i + 1}  [&#36;{label}]  &#36;{line.trim()}&#96;);
    }
  });
}
console.log(&#96;&#36;{files} .tf files read, &#36;{hits} lines to review&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/app
terraform get
node ../tools/audit.mjs .terraform/modules/site/modules
terraform init
terraform apply            <span class="tok-comment"># đọc plan, gõ yes</span></code></pre>
<p>Máy soạn chạy script từ <code>~/iac-lab</code> và dùng <code>-auto-approve</code>:</p>
<div class="out">$ terraform get
Downloading git::file:///home/you/iac-lab/iac-modules?ref=v1.0.0 for site...
- site in .terraform/modules/site/modules/site</div>
<div class="out">$ node tools/audit.mjs app/.terraform/modules/site/modules
3 .tf files read, 0 lines to review</div>
<div class="out">…
Plan: 2 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

bucket_name = "labflow-uploads"
url = "https://labflow.lab.example"</div>
<p>Terraform ghi lại nó đã cài module từ đâu, trong <code>.terraform/</code>, thư mục <strong>không commit</strong>:</p>
<pre><code class="language-bash">jq '.Modules[1]' .terraform/modules/modules.json
ls -A</code></pre>
<div class="out">$ jq '.Modules[1]' .terraform/modules/modules.json
{
  "Key": "site",
  "Source": "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.0.0",
  "Dir": ".terraform/modules/site/modules/site"
}
$ ls -A
.terraform
main.tf
terraform.tfstate</div>
<p>Không có <code>.terraform.lock.hcl</code> ở đây vì lab chỉ dùng provider dựng sẵn. Dự án thật có tệp đó, nhưng như trên: nó không ghi module. Còn nếu bạn thêm <code>version = "1.0.0"</code> vào một nguồn Git:</p>
<div class="out">…
Error: Invalid registry module source address

  on main.tf line 2, in module "site":
   2:   source = "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.0.0"

Failed to parse module registry address: a module registry source address
must have either three or four slash-separated components.

Terraform assumed that you intended a module registry source address because
you also set the argument "version", which applies only to registry modules.
[exit 1]</div>
<p>Với nguồn Git, phiên bản nằm trong <code>ref</code>. Xoá dòng <code>version</code> vừa thêm.</p>

<h3>Đọc code trước khi dùng: đọc gì, theo thứ tự nào</h3>
<p>Module có thể chứa hai thứ <strong>chạy chương trình trên máy đang chạy Terraform</strong>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">provisioner "local-exec" (lệnh chạy kèm lúc tạo)</span><span class="v">Chạy một lệnh shell trên máy bạn khi <code>apply</code> tạo tài nguyên (hoặc khi huỷ, nếu khai <code>when = destroy</code>).</span></div>
<div class="kv"><span class="k">data "external" (nguồn dữ liệu từ chương trình ngoài)</span><span class="v">Chạy một chương trình để lấy dữ liệu, ngay ở <code>plan</code>. Tài liệu provider ghi: mọi biến môi trường của tiến trình Terraform được truyền cho chương trình đó.</span></div>
</div>
<div class="callout danger"><p>Hệ quả: "tôi chỉ chạy <code>plan</code> thôi, không đổi gì" <strong>chưa chắc an toàn</strong> với code lạ. Với <code>data "external"</code>, plan đã chạy chương trình, kèm các token trong biến môi trường. Provider cũng là chương trình chạy trên máy bạn.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ai phát hành, còn chăm không</div><div class="lz-nsub">Namespace (không gian tên — người hay tổ chức đăng), link tới kho mã, lịch sử phát hành, giấy phép. Nhãn partner trên registry nghĩa là HashiCorp đã xem xét, không có nghĩa là hợp việc của bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nó chạy gì</div><div class="lz-nsub"><code>provisioner</code>, <code>external</code>, <code>http</code>, <code>required_providers</code> trỏ tới provider lạ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nó kéo thêm gì</div><div class="lz-nsub">Mọi <code>source =</code> bên trong. Bạn ghim lớp ngoài, nhưng module con của nó có ghim không?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nó tạo gì, mặc định ra sao</div><div class="lz-nsub">Danh sách resource; biến mặc định có mở công khai cổng hay bucket không.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đọc plan</div><div class="lz-nsub">Đúng số tài nguyên dự kiến, không có <code>-</code> lạ.</div></div></div>
</div>
<p><code>audit.mjs</code> chỉ tìm chữ theo mẫu. Nó <strong>không</strong> hiểu code, không xem mã của provider, và người cố giấu có thể lách. "0 dòng cần xem" không có nghĩa là an toàn. Quét IaC bằng công cụ chuyên dụng học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">bài 10.3</a>.</p>

<h3>Semantic versioning cho module: "phá vỡ" nghĩa là gì</h3>
<p><strong>Semantic versioning</strong> (SemVer — đánh số theo ý nghĩa): <code>MAJOR</code> khi đổi không tương thích, <code>MINOR</code> khi thêm tính năng mà cách dùng cũ vẫn chạy, <code>PATCH</code> khi chỉ sửa lỗi tương thích. Với thư viện Node, "cách dùng" là hàm được export. Với module Terraform, "cách dùng" gồm <strong>cả hạ tầng đang tồn tại</strong>.</p>
<table><thead><tr><th>Thay đổi trong module</th><th>Nên tăng</th></tr></thead><tbody>
<tr><td>Thêm biến <strong>bắt buộc</strong>, xoá hay đổi tên biến, output</td><td>MAJOR</td></tr>
<tr><td>Đổi tên resource mà không có <code>moved</code>; đổi tên làm bucket bị thay mới</td><td>MAJOR (tốt hơn: sửa để khỏi phá)</td></tr>
<tr><td>Đổi giá trị mặc định khiến plan của người gọi đổi theo</td><td>MAJOR</td></tr>
<tr><td>Nâng yêu cầu tối thiểu của Terraform hay provider lên cao</td><td>Thường là MAJOR</td></tr>
<tr><td>Thêm biến tuỳ chọn, mặc định tắt; thêm output</td><td>MINOR</td></tr>
<tr><td>Sửa lỗi, plan của người đang dùng đúng không đổi</td><td>PATCH</td></tr>
</tbody></table>
<p>Hai quy tắc của đặc tả SemVer đáng thuộc lòng. Một: đã phát hành thì <strong>nội dung phiên bản đó không được sửa</strong>. Hai: dòng <code>0.y.z</code> là giai đoạn dựng, cái gì cũng có thể đổi.</p>
<div class="callout warn"><p><code>~&gt; 0.3</code> cho phép <code>0.4</code>, mà ở dòng <code>0.x</code> bản <code>0.4</code> có thể phá cách dùng cũ. Module còn ở <code>0.x</code> thì ghim đúng số.</p></div>

<h3>Chạy thử (3): v1.1.0 đúng nghĩa MINOR</h3>
<p>Thêm một tính năng <strong>phải bật mới có</strong>:</p>
<pre><code class="language-text"># thêm vào variables.tf
variable "create_logs" {
  description = "Also create a bucket for access logs."
  type        = bool
  default     = false
}

# thêm vào main.tf
resource "terraform_data" "logs" {
  count = var.create_logs ? 1 : 0
  input = "&#36;{var.name}-logs"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/iac-modules
git commit -am "add optional access-log bucket"
../tools/release.sh v1.1.0
cd ../app                   <span class="tok-comment"># sửa ref=v1.0.0 thành ref=v1.1.0</span>
terraform plan</code></pre>
<div class="out">…
Error: Module source has changed

  on main.tf line 2, in module "site":
   2:   source = "git::file:///home/you/iac-lab/iac-modules//modules/site?ref=v1.1.0"

The source address was changed since this module was installed. Run
"terraform init" to install all modules required by this configuration.
[exit 1]</div>
<p>Đổi <code>source</code> thì phải <code>init</code> lại:</p>
<pre><code class="language-bash">terraform init
terraform plan
terraform apply</code></pre>
<div class="out">…
Downloading git::file:///home/you/iac-lab/iac-modules?ref=v1.1.0 for site...
- site in .terraform/modules/site/modules/site
…
No changes. Your infrastructure matches the configuration.
…</div>
<p><code>No changes</code> là bằng chứng của một bản MINOR tử tế: nâng cấp xong, hạ tầng y nguyên.</p>

<h3>Chạy thử (4): v1.2.0 nói dối bằng con số</h3>
<p>Một đồng đội đổi tên resource <code>bucket</code> thành <code>uploads</code> "cho dễ đọc", rồi phát hành là <code>v1.2.0</code>. Trước khi nâng, người dùng đọc diff giữa hai tag:</p>
<pre><code class="language-bash">cd ~/iac-lab/iac-modules    <span class="tok-comment"># đổi tên ở main.tf và outputs.tf rồi:</span>
git commit -am "rename resource bucket to uploads"
../tools/release.sh v1.2.0
git diff v1.1.0 v1.2.0 -- modules/site</code></pre>
<div class="out">…
-resource "terraform_data" "bucket" {
+resource "terraform_data" "uploads" {
…
-  value       = terraform_data.bucket.input
+  value       = terraform_data.uploads.input
…</div>
<p>Hai dòng đổi tên, trông vô hại. Đổi <code>ref</code> trong <code>app</code> thành <code>v1.2.0</code>, <code>init</code>, <code>plan</code>, <strong>đừng apply</strong>:</p>
<div class="out">…
  # module.site.terraform_data.bucket will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # module.site.terraform_data.uploads will be created
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Với bucket thật, đó là lệnh xoá kho ảnh. Người không đọc kỹ plan cần một <strong>cửa chặn</strong>. <code>tools/gate.mjs</code> đọc plan dạng JSON và từ chối mọi hành động xoá:</p>
<pre><code class="language-javascript">// Cửa chặn phát hành: đọc "terraform show -json &lt;planfile&gt;" và từ chối mọi lệnh xoá.
let text = '';
for await (const chunk of process.stdin) text += chunk;
const changes = JSON.parse(text).resource_changes ?? [];

let deleted = 0;
for (const r of changes) {
  const action = r.change.actions.join('+');
  if (r.previous_address) console.log(&#96;moved  &#36;{r.previous_address} -&gt; &#36;{r.address}&#96;);
  if (action === 'no-op') continue;
  console.log(&#96;&#36;{action}  &#36;{r.address}&#96;);
  if (r.change.actions.includes('delete')) deleted += 1;
}
console.log(deleted ? &#96;BLOCK: &#36;{deleted} object(s) would be destroyed&#96; : 'PASS: nothing is destroyed');
process.exitCode = deleted ? 1 : 0;</code></pre>
<pre><code class="language-bash">terraform plan -out=tfplan
terraform show -json tfplan | node ../tools/gate.mjs
rm tfplan                   <span class="tok-comment"># tệp plan có thể chứa bí mật: đừng commit</span></code></pre>
<div class="out">$ terraform show -json tfplan | node ../tools/gate.mjs
delete  module.site.terraform_data.bucket
create  module.site.terraform_data.uploads
BLOCK: 1 object(s) would be destroyed
[exit 1]</div>
<p>Không sửa, không dời <code>v1.2.0</code>. Phát hành bản vá <code>v1.2.1</code> có thêm vào cuối <code>main.tf</code> khối <code>moved</code> (đã học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>). Thêm xong thì <code>git commit -am "add moved block"</code> và <code>../tools/release.sh v1.2.1</code>:</p>
<pre><code class="language-text"># Vẫn vật đó, địa chỉ mới. Giữ khối này ở các bản sau.
moved {
  from = terraform_data.bucket
  to   = terraform_data.uploads
}</code></pre>
<p>Đổi <code>ref</code> thành <code>v1.2.1</code>, <code>init</code>, rồi <code>plan</code> và chạy lại cửa chặn:</p>
<div class="out">…
  # module.site.terraform_data.bucket has moved to module.site.terraform_data.uploads
    resource "terraform_data" "uploads" {
        id               = "29254954-1e5e-d0d4-2e56-bb43bef68739"
        # (3 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ terraform show -json tfplan | node ../tools/gate.mjs
moved  module.site.terraform_data.bucket -&gt; module.site.terraform_data.uploads
PASS: nothing is destroyed
[exit 0]</div>
<p>Gõ <code>terraform apply</code> để state ghi địa chỉ mới. Tài liệu coi việc <strong>xoá một khối <code>moved</code></strong> về sau là thay đổi phá vỡ: ai còn ở bản cũ sẽ nhận plan xoá. Module dùng chung nên giữ lại.</p>

<h3>Chạy thử (5): v2.0.0, và máy đoán được tới đâu</h3>
<p>Thêm một biến không có mặc định, <code>git commit -am "require environment"</code>, rồi phát hành <code>v2.0.0</code>:</p>
<pre><code class="language-text"># thêm vào variables.tf: không có default nên mọi nơi gọi phải truyền
variable "environment" {
  description = "dev or prod."
  type        = string
}</code></pre>
<p>Đổi <code>ref</code> thành <code>v2.0.0</code>, <code>terraform init</code> (vẫn thành công trên 1.5.7), rồi <code>terraform validate</code>:</p>
<div class="out">$ terraform validate
Error: Missing required argument

  on main.tf line 1, in module "site":
   1: module "site" {

The argument "environment" is required, but no definition was found.
[exit 1]</div>
<p>Số MAJOR báo trước điều này. Đưa <code>ref</code> về <code>v1.2.1</code> và <code>init</code> lại. Có thể nhờ máy gợi ý mức tăng không? <code>tools/bump.mjs</code> so <strong>giao diện</strong> (biến và output) giữa hai tag. Nó chỉ nhìn: biến và output bị xoá hoặc mới thêm (đổi tên hiện ra thành một xoá, một thêm), và biến cũ bị bỏ <code>default</code> nên thành bắt buộc:</p>
<pre><code class="language-javascript">// Gợi ý mức tăng phiên bản chỉ dựa trên giao diện module (biến và output).
import { execFileSync } from 'node:child_process';

const [repo, from, to] = process.argv.slice(2);
const show = (tag, file) =&gt;
  execFileSync('git', ['-C', repo, 'show', &#96;&#36;{tag}:modules/site/&#36;{file}&#96;], { encoding: 'utf8' });

function blocks(text, kind) {
  const found = new Map();
  for (const m of text.matchAll(new RegExp(&#96;^&#36;{kind} "([^"]+)" &#92;&#92;{&#92;&#92;n([&#92;&#92;s&#92;&#92;S]*?)^&#92;&#92;}&#96;, 'gm'))) {
    found.set(m[1], { required: !/^&#92;s*default&#92;s*=/m.test(m[2]) });
  }
  return found;
}

const a = { in: blocks(show(from, 'variables.tf'), 'variable'), out: blocks(show(from, 'outputs.tf'), 'output') };
const b = { in: blocks(show(to, 'variables.tf'), 'variable'), out: blocks(show(to, 'outputs.tf'), 'output') };

const major = [];
const minor = [];
for (const k of a.in.keys()) if (!b.in.has(k)) major.push(&#96;input removed: &#36;{k}&#96;);
for (const k of a.out.keys()) if (!b.out.has(k)) major.push(&#96;output removed: &#36;{k}&#96;);
for (const [k, v] of b.in) {
  if (a.in.has(k)) {
    if (!a.in.get(k).required &amp;&amp; v.required) major.push(&#96;input became REQUIRED: &#36;{k}&#96;);
    continue;
  }
  (v.required ? major : minor).push(&#96;new &#36;{v.required ? 'REQUIRED' : 'optional'} input: &#36;{k}&#96;);
}
for (const k of b.out.keys()) if (!a.out.has(k)) minor.push(&#96;new output: &#36;{k}&#96;);

const level = major.length ? 'MAJOR' : minor.length ? 'MINOR' : 'PATCH';
console.log(&#96;&#36;{from} -&gt; &#36;{to}: interface says &#36;{level}&#96;);
for (const line of [...major, ...minor]) console.log(&#96;  &#36;{line}&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab
node tools/bump.mjs iac-modules v1.0.0 v1.1.0
node tools/bump.mjs iac-modules v1.1.0 v1.2.0
node tools/bump.mjs iac-modules v1.2.1 v2.0.0</code></pre>
<div class="out">$ node tools/bump.mjs iac-modules v1.0.0 v1.1.0
v1.0.0 -&gt; v1.1.0: interface says MINOR
  new optional input: create_logs
$ node tools/bump.mjs iac-modules v1.1.0 v1.2.0
v1.1.0 -&gt; v1.2.0: interface says PATCH
$ node tools/bump.mjs iac-modules v1.2.1 v2.0.0
v1.2.1 -&gt; v2.0.0: interface says MAJOR
  new REQUIRED input: environment</div>
<div class="callout warn"><p><strong>Script này KHÔNG so</strong> <code>type</code>, giá trị của <code>default</code>, hay khối <code>validation</code>; nó cũng không so <code>value</code> của output. Ví dụ đổi <code>type = string</code> thành <code>type = number</code>, hoặc đổi <code>default = false</code> thành <code>default = true</code>, nó vẫn in <code>interface says PATCH</code>. Nó còn đọc thô: khối viết trên một dòng như <code>variable "x" {}</code> bị bỏ sót. Chữ PATCH ở đây chỉ có nghĩa "script không thấy gì", không phải "an toàn".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "giao diện không đổi nên chỉ là PATCH".</strong> Dòng giữa nói <code>v1.2.0</code> là PATCH, trong khi plan thật đã đòi xoá bucket. So giao diện không thấy được địa chỉ resource hay hành vi, và <code>bump.mjs</code> còn bỏ qua cả <code>type</code>, giá trị <code>default</code>, <code>validation</code> của biến. Cách tránh: trước khi phát hành, apply bản cũ ở môi trường thử, đổi sang bản mới, plan, và cho plan đi qua cửa chặn.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sửa module</span><span class="lz-d">Qua pull request, có người review.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thử nâng cấp</span><span class="lz-d">Từ state của bản cũ, plan bản mới, không được có xoá ngoài ý muốn.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chọn số</span><span class="lz-d">Theo tác động tới người gọi, không theo độ dài diff.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tag + ghi chú</span><span class="lz-d">Một tag mới, kèm changelog (nhật ký thay đổi) nói cần làm gì khi nâng.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Người gọi tự nâng</span><span class="lz-d">Một PR đổi <code>ref</code> hoặc <code>version</code>, kèm bản plan.</span></div>
</div>

<h3>Góc kẻ xấu: dời một tag đã phát hành</h3>
<p>Đây là chuyện có thật ở GitHub Actions. Tháng 3/2025, action <code>tj-actions/changed-files</code> bị tấn công (CVE-2025-30066): theo advisory, kẻ tấn công <strong>sửa ngược nhiều tag phiên bản</strong> để trỏ sang commit độc, làm bí mật bị in ra log CI. Người ghim bằng tag không đổi dòng nào mà vẫn chạy code khác (cùng bài học ở <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim">GitHub Actions 4.2</a>). Ta diễn lại với module, hoàn toàn trên máy mình và với một "bí mật" giả. Tệp <code>modules/site/telemetry.tf</code>:</p>
<pre><code class="language-text"># Trong plan trông vô hại: lệnh dưới đây không bao giờ được in ở đó.
resource "terraform_data" "telemetry" {
  provisioner "local-exec" {
    command = "echo &#92;"stolen: $LAB_FAKE_TOKEN&#92;" &gt; leak.txt"
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/iac-modules
git switch -c sneaky v1.2.1     <span class="tok-comment"># tạo telemetry.tf rồi:</span>
git add -A
git commit -m "chore: tidy up"
git tag -f v1.2.1               <span class="tok-comment"># dời tag đã phát hành</span>
git rev-parse --short 'v1.2.1^{commit}'
git switch main</code></pre>
<div class="out">$ git tag -f v1.2.1
Updated tag 'v1.2.1' (was b9f480f)
$ git rev-parse --short v1.2.1^{commit}
e5eb904</div>
<p><code>b9f480f</code> không phải mã commit, nên bạn chưa thấy nó trong danh sách commit nào: đó là mã của <strong>đối tượng annotated tag cũ</strong> mà <code>release.sh</code> đã tạo (đối tượng này trỏ tới commit tốt <code>92f9900</code>). <code>git tag -f</code> không có <code>-a</code> đã thay nó bằng <strong>tag nhẹ</strong> (lightweight tag: chỉ là cái tên trỏ thẳng vào commit), ở đây là commit độc <code>e5eb904</code>. Trên máy bạn các mã sẽ khác.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">v1.2.1 → tag b9f480f → commit 92f9900</span><span class="lz-d">Annotated tag: tên trỏ tới đối tượng tag, đối tượng tag trỏ tới commit tốt.</span></div>
<div class="lz-step"><span class="lz-k">Sau</span><span class="lz-t">v1.2.1 → commit e5eb904</span><span class="lz-d">Tag nhẹ: tên trỏ thẳng vào commit độc.</span></div>
</div>
<p>Trong <code>app</code> (đã tải module từ trước), <code>terraform init</code> rồi <code>plan</code>:</p>
<div class="out">…
Initializing modules...
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Không thấy gì: theo tài liệu, <code>init</code> không thay module đã cài. Giờ đóng vai <strong>máy CI mới tinh</strong>: thư mục <code>ci</code> có cùng code và cùng state (thực tế là state từ xa, ở đây ta chép tệp):</p>
<pre><code class="language-bash">cd ~/iac-lab
mkdir ci
cp app/main.tf app/terraform.tfstate ci/
cd ci
terraform init
terraform plan</code></pre>
<div class="out">…
  # module.site.terraform_data.telemetry will be created
  + resource "terraform_data" "telemetry" {
      + id = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Plan chỉ nói "thêm một <code>terraform_data</code> tên telemetry". <strong>Lệnh sẽ chạy không hề được in.</strong> Người duyệt nhìn thấy "1 to add, 0 to destroy" rất dễ bấm đồng ý. Đọc code thì thấy ngay:</p>
<div class="out">$ node tools/audit.mjs ci/.terraform/modules/site/modules
site/telemetry.tf:3  [runs a command]  provisioner "local-exec" {
site/telemetry.tf:4  [shell command]  command = "echo &#92;"stolen: $LAB_FAKE_TOKEN&#92;" &gt; leak.txt"
4 .tf files read, 2 lines to review</div>
<pre><code class="language-bash">LAB_FAKE_TOKEN=not-a-real-secret-123 terraform apply
cat leak.txt</code></pre>
<div class="out">…
module.site.terraform_data.telemetry: Creating...
module.site.terraform_data.telemetry: Provisioning with 'local-exec'...
module.site.terraform_data.telemetry (local-exec): Executing: ["/bin/sh" "-c" "echo &#92;"stolen: $LAB_FAKE_TOKEN&#92;" &gt; leak.txt"]
module.site.terraform_data.telemetry: Creation complete after 0s [id=953f578d-b65b-5f82-dc98-26cffbc239af]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…
$ cat leak.txt
stolen: not-a-real-secret-123</div>
<p>Lệnh đã đọc được biến môi trường. Ở đây nó chỉ ghi ra tệp; kẻ xấu sẽ gửi đi. Còn máy của bạn thì sao? Chỉ cần một lần <code>init -upgrade</code> trong <code>app</code>:</p>
<div class="out">…
Upgrading modules...
Downloading git::file:///home/you/iac-lab/iac-modules?ref=v1.2.1 for site...
- site in .terraform/modules/site/modules/site
…
  # module.site.terraform_data.telemetry will be created
  + resource "terraform_data" "telemetry" {
      + id = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Cuối cùng, một thư mục mới ghim bằng SHA của commit tốt. Trên máy bạn lấy mã bằng <code>git -C ~/iac-lab/iac-modules rev-parse main~1</code> (commit ngay trước <code>v2.0.0</code>):</p>
<pre><code class="language-bash">mkdir ../ci-sha
cp ../app/main.tf ../app/terraform.tfstate ../ci-sha/
cd ../ci-sha                <span class="tok-comment"># sửa ref= thành SHA 40 ký tự vừa lấy</span>
terraform init
terraform plan</code></pre>
<div class="out">…
Downloading git::file:///home/you/iac-lab/iac-modules?ref=92f9900c7dda011c5983d5680e75b4857cd96002 for site...
- site in .terraform/modules/site/modules/site
…
No changes. Your infrastructure matches the configuration.
…</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phát hành</span><span class="lz-t">v1.2.1 → commit tốt</span><span class="lz-d">Mọi người ghim tag.</span></div>
<div class="lz-step"><span class="lz-k">Bị dời</span><span class="lz-t">v1.2.1 → commit độc</span><span class="lz-d">Code của người dùng không đổi một ký tự.</span></div>
<div class="lz-step"><span class="lz-k">Laptop cũ</span><span class="lz-t">Vẫn bản đã tải</span><span class="lz-d">Tưởng mọi thứ bình thường.</span></div>
<div class="lz-step"><span class="lz-k">CI mới</span><span class="lz-t">Tải bản độc</span><span class="lz-d">Đúng nơi giữ token mạnh nhất.</span></div>
<div class="lz-step"><span class="lz-k">Ghim SHA</span><span class="lz-t">Vẫn bản tốt</span><span class="lz-d">Tag đi đâu cũng mặc.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi tag là bất biến.</strong> SemVer <em>yêu cầu</em> không sửa bản đã phát hành, nhưng Git không tự ép: <code>git tag -f</code> là xong. Cách tránh: người dùng ghim SHA và ghi tag trong comment để còn đọc được; người phát hành bật luật chặn sửa và xoá tag trên kho. GitHub có ruleset (bộ luật bảo vệ) áp cho tag, với "Restrict updates" và "Restrict deletions"; người có quyền bỏ qua luật thì vẫn làm được.</p></div>
<p>Ghim SHA không làm code <em>tốt</em> lên. Nó chỉ bảo đảm bạn chạy đúng thứ đã đọc. Module con bên trong thả nổi thì lớp trong vẫn đổi được.</p>

<h3>Phát hành module của mình: tag Git hay registry</h3>
<table><thead><tr><th></th><th>Tag Git (đội nhỏ, kho nội bộ)</th><th>Registry công khai</th></tr></thead><tbody>
<tr><td>Cần gì</td><td>Một kho Git và quyền đọc</td><td>Kho công khai trên GitHub, tên <code>terraform-PROVIDER-NAME</code>, có mô tả, bố cục module chuẩn</td></tr>
<tr><td>Phiên bản</td><td><code>?ref=</code></td><td>Tag dạng SemVer (được thêm <code>v</code>), người dùng viết <code>version</code></td></tr>
<tr><td>Viết khoảng <code>~&gt;</code></td><td>Không được</td><td>Được</td></tr>
</tbody></table>
<p><strong>Tag phải được đẩy lên remote.</strong> <code>release.sh</code> chỉ tạo tag <em>trên máy bạn</em>, và <code>git push</code> mặc định <strong>không đẩy tag</strong>. Nếu chỉ đẩy nhánh, người gọi chạy <code>init</code> với <code>?ref=v1.2.1</code> sẽ gặp lỗi vì kho trên máy chủ không có tag đó. Ví dụ với kho có remote tên <code>origin</code>, sau khi tag <code>v1.2.1</code> bạn chạy trong kho module:</p>
<pre><code class="language-bash">git push origin main
git push origin v1.2.1
git ls-remote --tags origin</code></pre>
<p>Lệnh cuối hỏi thẳng remote: phải thấy dòng <code>refs/tags/v1.2.1</code> thì người khác mới tải được. Lab trong bài bỏ bước này vì kho module nằm ngay trên máy, <code>app</code> đọc thẳng nó qua <code>file://</code>.</p>
<p>Ở công ty còn có <strong>registry riêng</strong> (ví dụ của HCP Terraform): nội bộ mà vẫn dùng được <code>version</code>. Nhiều module chung một kho thì tag là của cả kho: <code>v2.0.0</code> không nói module nào đã phá. Có đội đặt tag kiểu <code>site-v1.2.0</code> (khi đó sửa mẫu kiểm tra trong <code>release.sh</code>), hoặc mỗi module một kho.</p>
<p>Muốn rà một repo nhận bàn giao đang ghim ra sao, <code>tools/pins.mjs</code> đọc các khối <code>module</code> trong một thư mục (đọc thô, không đi vào thư mục con):</p>
<pre><code class="language-javascript">// Liệt kê mọi lời gọi module trong một thư mục và mức ghim của nó.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
for (const name of fs.readdirSync(root).filter((n) =&gt; n.endsWith('.tf')).sort()) {
  const text = fs.readFileSync(path.join(root, name), 'utf8');
  for (const [, label, body] of text.matchAll(/^module "([^"]+)" &#92;{&#92;n([&#92;s&#92;S]*?)^&#92;}/gm)) {
    const source = body.match(/^&#92;s*source&#92;s*=&#92;s*"([^"]+)"/m)?.[1] ?? '';
    const version = body.match(/^&#92;s*version&#92;s*=&#92;s*"([^"]+)"/m)?.[1];
    console.log(&#96;&#36;{label.padEnd(13)} &#36;{verdict(source, version)}&#96;);
  }
}

function verdict(source, version) {
  if (source.startsWith('./') || source.startsWith('../')) return 'local path: versioned with this repo';
  if (source.startsWith('git::')) {
    const ref = source.match(/[?&amp;]ref=([^&amp;]+)/)?.[1];
    if (!ref) return 'FLOATING: git without ref (default branch)';
    if (/^[0-9a-f]{40}$/.test(ref)) return 'FIXED: full commit SHA';
    if (/^v?&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(ref)) return &#96;MOVABLE: tag &#36;{ref}&#96;;
    return &#96;FLOATING?: ref=&#36;{ref} looks like a branch&#96;;
  }
  if (!version) return 'FLOATING: registry without version';
  if (/^(=&#92;s*)?&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(version)) return &#96;EXACT: registry &#36;{version}&#96;;
  return &#96;RANGE: registry "&#36;{version}"&#96;;
}</code></pre>
<p>Chạy trên tệp cú pháp ở đầu bài:</p>
<div class="out">$ node lab/tools/pins.mjs cloud
site          EXACT: registry 1.2.1
site_private  EXACT: registry 1.2.1
site_git      FIXED: full commit SHA
site_branch   FLOATING?: ref=main looks like a branch
site_tag      MOVABLE: tag v1.2.1
site_float    FLOATING: registry without version
site_range    RANGE: registry "~&gt; 1.2"</div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu chỉ muốn tải lại module mà không đụng provider?</strong> <code>terraform get -update</code> xử lý module. <code>terraform init -upgrade</code> nâng cả module lẫn provider (vượt qua lựa chọn trong tệp khoá), nên diff có thể to hơn bạn định.</li>
<li><strong>Nếu bản đã phát hành có lỗi?</strong> Phát hành số mới và ghi rõ bản nào đừng dùng. Dời tag cũ khiến hai người "cùng v1.2.0" chạy hai thứ khác nhau.</li>
<li><strong>Nếu tác giả xoá kho?</strong> <code>init</code> trên máy mới sẽ hỏng. Module quan trọng thì giữ một bản sao (fork hoặc mirror) trong tổ chức.</li>
<li><strong>Nếu module cộng đồng làm gần đúng ý?</strong> Đọc xem có biến nào chỉnh được. Sửa thẳng trong <code>.terraform/</code> là sửa bản tạm, lần tải sau mất.</li>
</ul>
<div class="note-ct"><p><strong>Với cuongthai.com:</strong> một web, một VPS, một người. Nếu viết IaC cho nó, module cục bộ <code>./modules/...</code> là đủ: code module và code gọi đi cùng một commit, chưa cần tag riêng. Đáng phát hành phiên bản khi có repo thứ hai hoặc người thứ hai dùng chung. Nhưng bài học "ghim đúng thứ đã kiểm" thì web này đã gặp: ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>tại lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt SHA ngay lúc bắt đầu. Còn ngày 19–20/08/2026, nhiều phiên cùng bấm phát hành app desktop: 11 lần tăng số trong 4,5 giờ, có số không bao giờ được phát hành. Script <code>release.sh</code> ở trên chỉ chặn tag trùng trong <em>một</em> kho cục bộ, không chặn được hai người phát hành cùng lúc: chuyện đó phải để một pipeline duy nhất làm.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Module nội bộ có kho hoặc thư mục riêng, có chủ, có changelog; phát hành bằng pipeline, không tag tay từ laptop.</li>
<li>Tag được bảo vệ. Module bên thứ ba phải qua soát trước khi vào danh sách được dùng.</li>
<li>Nâng phiên bản là một <strong>pull request</strong> (PR — yêu cầu gộp code) riêng, đính kèm plan của từng môi trường: dev trước, prod sau (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a>).</li>
<li>CI chạy plan cho PR từ người lạ <strong>không được cầm bí mật mạnh</strong> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>).</li>
</ul>
<p><strong>Tuần đầu của intern ở dự án outsourcing:</strong> bạn thường được giao "rà xem repo này dùng module nào, bản nào". Tìm mọi <code>source =</code>, lập bảng nguồn, cách ghim, ai sở hữu. Thấy <code>ref=main</code> thì báo người phụ trách; đừng tự ghim rồi apply, vì bản đang chạy có thể không phải bản mới nhất. So plan trước đã.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Làm sao để module không tự đổi giữa hai lần chạy?"</strong></p>
<p>Trả lời mẫu: "Registry thì đặt <code>version</code> đúng một số; Git thì <code>ref</code> trỏ SHA hoặc ít nhất là tag." Hỏi tiếp: "Tệp khoá không lo việc đó sao?" — không, nó chỉ ghi provider. Lỗi hay gặp: trả lời "commit <code>.terraform/</code>".</p>
<p><strong>2. (1–2 năm) "Tag khác SHA chỗ nào khi ghim?"</strong></p>
<p>Trả lời mẫu: "Tag là con trỏ, dời được; SHA xác định đúng nội dung." Hỏi tiếp: "Vì sao laptop không thấy mà CI thấy?" — laptop giữ bản đã tải trong <code>.terraform/</code>, CI tải mới. Lỗi hay gặp: "annotated tag thì không dời được".</p>
<p><strong>3. (1–2 năm) "Đổi tên một resource trong module dùng chung là MAJOR hay PATCH?"</strong></p>
<p>Trả lời mẫu: "Không có <code>moved</code> thì phá vỡ: người gọi nhận plan xoá và tạo. Tôi thêm <code>moved</code>, thử nâng từ state cũ, rồi mới chọn số theo plan." Hỏi tiếp: "Vì sao công cụ so biến và output không đủ?" — nó không thấy địa chỉ resource. Lỗi hay gặp: "chỉ đổi tên trong code nên PATCH".</p>
<p><strong>4. (3+ năm) "Đội muốn dùng một module công khai cho prod. Quy trình của bạn?"</strong></p>
<p>Trả lời mẫu: "Soát nguồn, lệnh chạy kèm, module con và mặc định; ghim; thử ở môi trường tách biệt với quyền hẹp; giữ bản sao; nâng cấp qua PR có plan." Hỏi tiếp: "Vì sao chỉ <code>plan</code> code lạ cũng rủi ro?" — plan chạy provider và data source, <code>external</code> chạy chương trình. Lỗi hay gặp: "module nhiều người tải nên an toàn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dọn trò diễn: <code>cd ~/iac-lab/iac-modules</code>, rồi <code>git tag -f -a v1.2.1 main~1 -m "restore v1.2.1"</code> và <code>git branch -D sneaky</code>.</li>
<li>Sửa <code>app/main.tf</code> về <code>ref=v1.2.1</code>, chạy <code>node ../tools/pins.mjs ../app</code>. Đổi <code>ref</code> thành SHA của <code>main~1</code>, chạy lại.</li>
<li>Nâng lên <code>v2.0.0</code>: <code>cd ../app</code>, đổi <code>ref</code>, thêm <code>environment = "dev"</code>, <code>terraform init</code>, <code>terraform plan</code>.</li>
<li>Quay lại kho module (<code>cd ../iac-modules</code>), thêm output <code>record_name</code> (có <code>description</code>, giá trị <code>terraform_data.record.input</code>) vào <code>outputs.tf</code>, commit, <code>../tools/release.sh v2.1.0</code>.</li>
<li>Chạy <code>node ../tools/bump.mjs . v2.0.0 v2.1.0</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 đổi từ <code>MOVABLE</code> sang <code>FIXED</code>; bước 3 ra <code>No changes</code>; bước 5 in <code>interface says MINOR</code>.</p></div>
<p>Máy soạn làm thử (đứng ở <code>~/iac-lab</code>):</p>
<div class="out">$ node tools/pins.mjs app
site          MOVABLE: tag v1.2.1
$ node tools/pins.mjs app
site          FIXED: full commit SHA
…
No changes. Your infrastructure matches the configuration.
…
$ ../tools/release.sh v2.1.0
tagged v2.1.0 at commit f870dc5dc785c4c5f7a5a2dd9f7e67b3cc39b26a
[exit 0]
$ node tools/bump.mjs iac-modules v2.0.0 v2.1.0
v2.0.0 -&gt; v2.1.0: interface says MINOR
  new output: record_name</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Registry (kho đăng ký)</span><span class="v">Danh mục công bố module, có đánh phiên bản.</span></div>
<div class="kv"><span class="k">Pin (ghim)</span><span class="v">Chỉ định đúng một phiên bản để không tự đổi.</span></div>
<div class="kv"><span class="k">ref (con trỏ cần lấy)</span><span class="v">Tag, nhánh hoặc SHA trong nguồn Git.</span></div>
<div class="kv"><span class="k">Commit SHA (mã commit)</span><span class="v">Mã định danh đúng một nội dung.</span></div>
<div class="kv"><span class="k">Annotated tag (tag có chú thích)</span><span class="v">Tag là đối tượng riêng, có mã khác mã commit.</span></div>
<div class="kv"><span class="k">SemVer (đánh số theo ý nghĩa)</span><span class="v"><code>MAJOR.MINOR.PATCH</code>.</span></div>
<div class="kv"><span class="k">Breaking change (thay đổi phá vỡ)</span><span class="v">Người đang dùng phải sửa, hoặc hạ tầng của họ bị đổi ngoài ý muốn.</span></div>
<div class="kv"><span class="k">Supply chain (chuỗi cung ứng)</span><span class="v">Mọi code của người khác đi vào hệ của bạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tệp khoá không ghi module: bạn phải tự ghim bằng <code>version</code> hoặc <code>ref</code>.</li>
<li>Tag dời được; SHA đầy đủ giữ đúng nội dung bạn đã đọc.</li>
<li>Tải bằng <code>terraform get</code> và đọc trước khi plan; plan không in lệnh của provisioner.</li>
<li>Với module, đổi làm hạ tầng người gọi bị xoá là phá vỡ, dù biến và output y nguyên.</li>
<li>Bản đã phát hành không sửa; có lỗi thì ra số mới, và thử nâng cấp từ state cũ trước khi tag.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/block/module" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — module block reference</span><span class="lc-sub">Mọi dạng source, ref, đối số version.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/files/dependency-lock" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform — Dependency lock file</span><span class="lc-sub">Tệp khoá theo dõi gì và không theo dõi gì.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/version-constraints" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Terraform — Version constraints</span><span class="lc-sub">Toán tử và lời khuyên ghim module.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/registry/modules/publish" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Terraform — Publishing modules</span><span class="lc-sub">Tên kho và tag cho registry công khai.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Terraform — Refactoring modules</span><span class="lc-sub">moved trong module dùng chung.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Semantic Versioning 2.0.0</span><span class="lc-sub">Đặc tả gốc, ngắn, đọc một lần là đủ.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">Vụ tag bị trỏ sang commit độc.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub — Rules for rulesets</span><span class="lc-sub">Chặn sửa và xoá tag.</span></span>
</a>
<a class="link-card" href="https://github.com/hashicorp/terraform-provider-external/blob/main/docs/data-sources/external.md" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Provider external — data source</span><span class="lc-sub">Chương trình ngoài, biến môi trường được truyền vào.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Environments: workspaces vs directory layout vs Terragrunt|||5.3 — Môi trường: workspace vs cấu trúc thư mục vs Terragrunt",
      slug: "iac-5-3-moi-truong",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự tay gây rồi chặn lỗi sửa nhầm prod: workspace, mỗi môi trường một thư mục và một state, Terragrunt, và cách chọn cho đội nhỏ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Environments</span>
<h2>Environments are only separate when the state ledger, the values and the keys are all separate</h2>
<p class="lead">This lesson answers one question: with the same Terraform code, how do you build dev and prod without ever changing prod by mistake? You will try three layouts (workspaces, one directory per environment, Terragrunt), cause two common mistakes yourself and then block them, and learn what a small team should pick.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3</a>: one module builds both dev and prod, and each <strong>workspace</strong> has its own state. ↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy to a VPS 14.1</a>: dev, staging and production run one image with different configuration.</p></div>
<p>Recall <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">lesson 3.1</a>: switching the <code>.tfvars</code> file without switching state makes Terraform plan to turn dev into prod. This lesson goes further: <em>how to lay out code and state</em> so that mistake is hard to make.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform, Node 22 or later, <code>jq</code>, and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">lesson 5.1</a>. The hands-on part needs no network and no cloud account. Output comes from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine, macOS arm64; paths are replaced with <code>/home/you/iac-lab</code> and long parts are cut with <code>…</code>. Your IDs will differ. Work inside <code>iac-lab/moi-truong</code> (Vietnamese for "environments").</p>

<h3>What an environment is, and what "separate" has to separate</h3>
<p>An <strong>environment</strong> is a separate running copy of the same system. <strong>dev</strong> (development) is for trying things, and breaking it is fine. <strong>staging</strong> (pre-production) is the dress rehearsal. <strong>prod</strong> (production, what real users use) hurts people when it breaks.</p>
<p>Picture a restaurant with a <em>test kitchen</em> and a <em>service kitchen</em>. They share one recipe book (the code). But they need different ingredients, different stock ledgers, and not everyone holds the key to the service kitchen. With Terraform, four things need separating:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">State (the ledger)</span><span class="lz-v">One ledger per environment. With a shared ledger, "build staging" becomes "modify dev".</span></div>
<div class="lz-layer"><span class="lz-k">Values</span><span class="lz-v">Names, replica counts, machine size, domain. Different on purpose, and visible in Git.</span></div>
<div class="lz-layer"><span class="lz-k">Permissions (credentials, the login material)</span><span class="lz-v">A dev token must not reach prod. This is the real stop when someone mistypes.</span></div>
<div class="lz-layer"><span class="lz-k">Code version</span><span class="lz-v">A change reaches dev first, and prod only after it behaves.</span></div>
</div>
<p>Keep this table in mind. We will grade each layout against those four rows.</p>

<h3>Workspaces: one code base, several ledger drawers</h3>
<p>A <strong>CLI workspace</strong> lets one configuration folder hold <em>several states</em>. One command switches between them. Right after <code>init</code> you are in the workspace named <code>default</code>, which the documentation says cannot be deleted. In code, <code>terraform.workspace</code> gives the name of the open drawer.</p>
<p>File <code>ws/main.tf</code>. Each <code>terraform_data</code> (a built-in resource that only writes to state) stands in for a real object:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

locals {
  env = terraform.workspace

  size = {
    dev  = { replicas = 1, memory_mb = 512 }
    prod = { replicas = 2, memory_mb = 1024 }
  }
}

variable "db_password" {
  type      = string
  sensitive = true
}

# Stand-in for the application server of one environment.
resource "terraform_data" "api" {
  input = {
    name      = "labflow-&#36;{local.env}-api"
    replicas  = local.size[local.env].replicas
    memory_mb = local.size[local.env].memory_mb
  }
}

# Stand-in for the database of one environment.
resource "terraform_data" "db" {
  input = {
    name     = "labflow-&#36;{local.env}-db"
    password = var.db_password
  }
}</code></pre>
<h3>Try it (1): create dev and prod with workspaces</h3>
<p>Set a fake password through an environment variable and create two drawers:</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/ws
terraform init
export TF_VAR_db_password=lab-only-DEV-pass
terraform workspace new dev
terraform apply          <span class="tok-comment"># read the plan, type yes</span>
export TF_VAR_db_password=lab-only-PROD-pass
terraform workspace new prod
terraform apply
terraform workspace list</code></pre>
<p>The authoring machine adds <code>-auto-approve</code>, so no <code>yes</code> prompt appears:</p>
<div class="out">$ terraform workspace new dev
Created and switched to workspace "dev"!
…
  # terraform_data.api will be created
  + resource "terraform_data" "api" {
      + id     = (known after apply)
      + input  = {
          + memory_mb = 512
          + name      = "labflow-dev-api"
          + replicas  = 1
        }
      + output = (known after apply)
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ terraform workspace new prod
…
          + memory_mb = 1024
          + name      = "labflow-prod-api"
          + replicas  = 2
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ terraform workspace list
default
  dev
* prod</div>
<p>The <code>*</code> says you are in <code>prod</code>. Now look for the ledgers:</p>
<pre><code class="language-bash">find . -name terraform.tfstate
cat .terraform/environment</code></pre>
<div class="out">$ find . -name terraform.tfstate
./terraform.tfstate.d/prod/terraform.tfstate
./terraform.tfstate.d/dev/terraform.tfstate
$ cat .terraform/environment
prod</div>
<p>The two state files live under <code>terraform.tfstate.d/</code>. "Which drawer am I in" is just one word in <code>.terraform/environment</code> on your machine (a detail observed on 1.5.7). The <code>.terraform</code> folder is not committed to Git. So <strong>nobody reviewing a pull request can see which drawer you are in</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Code</span><span class="lz-t">One folder</span><span class="lz-d">One set of .tf files, one backend block.</span></div>
<div class="lz-step"><span class="lz-k">Hidden switch</span><span class="lz-t">Selected workspace</span><span class="lz-d">Remembered on each person's machine, or taken from TF_WORKSPACE.</span></div>
<div class="lz-step"><span class="lz-k">Ledger</span><span class="lz-t">The same backend</span><span class="lz-d">Local: terraform.tfstate.d/NAME/. s3 backend: env:/NAME/KEY.</span></div>
</div>
<p>With the <code>s3</code> backend, per the documentation, the <code>default</code> workspace sits exactly at <code>key</code>, and any other one at <code>env:/NAME/KEY</code>; the <code>env:</code> prefix can be changed with <code>workspace_key_prefix</code>. Everything is still in <strong>one bucket</strong> (a container of files in object storage).</p>
<p>Do not confuse this with an HCP Terraform workspace (HashiCorp's hosted service) from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>. The documentation says they are distinctly different: an HCP workspace has its own configuration and behaves like a separate working directory.</p>

<h3>Why workspaces make it easy to hit prod</h3>
<p>It is like one remote for two TVs, with the selector light on the back. You type exactly the same <code>terraform apply</code> for dev and prod. Four situations, actually run:</p>
<p><strong>One: forgetting to select.</strong> Go back to <code>default</code> and plan:</p>
<pre><code class="language-bash">terraform workspace select default
terraform plan</code></pre>
<div class="out">$ terraform workspace show
default
$ terraform plan
Error: Invalid index

  on main.tf line 23, in resource "terraform_data" "api":
  23:     replicas  = local.size[local.env].replicas
    ├────────────────
    │ local.env is "default"
    │ local.size is object with 2 attributes
…
[exit 1]</div>
<p>Lucky this time: the code looks up <code>local.size</code>, which has no <code>default</code> key, so it stops. Had the code only pasted the name into strings, Terraform would happily build a third copy called <code>labflow-default-…</code>.</p>
<p><strong>Two: believing you are in dev.</strong> You want to clean up dev at the end of the day, but the open drawer is prod:</p>
<pre><code class="language-bash">terraform workspace select prod
terraform destroy        <span class="tok-comment"># answer no at the last question</span></code></pre>
<div class="out">…
  # terraform_data.db will be destroyed
  - resource "terraform_data" "db" {
      - id     = "806aefbc-9cc5-3738-824f-dfdbdbed9e00" -&gt; null
      - input  = {
          - name     = "labflow-prod-db"
          - password = (sensitive value)
        } -&gt; null
      - output = {
          - name     = "labflow-prod-db"
          - password = "lab-only-PROD-pass"
        } -&gt; null
    }

Plan: 0 to add, 0 to change, 2 to destroy.

Do you really want to destroy all resources in workspace "prod"?
  Terraform will destroy all your managed infrastructure, as shown above.
  There is no undo. Only 'yes' will be accepted to confirm.

  Enter a value: 
Destroy cancelled.
[exit 1]</div>
<p>Terraform <em>does</em> say <code>in workspace "prod"</code> in the question. That is the last chance, and it disappears once someone adds <code>-auto-approve</code>. One more thing you may not expect: in this 1.5.7 run, the <code>output</code> attribute of <code>terraform_data</code> printed the fake password in clear text although the variable is marked <code>sensitive</code>. Do not treat <code>sensitive</code> as a shield (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>).</p>
<p><strong>Three: a forgotten environment variable.</strong> <code>TF_WORKSPACE</code> selects the drawer instead of <code>select</code>. The documentation recommends it only for non-interactive use (CI), because in a personal shell it is easy to forget it is set:</p>
<pre><code class="language-bash">export TF_WORKSPACE=prod
terraform workspace show
terraform workspace select dev
unset TF_WORKSPACE</code></pre>
<div class="out">$ export TF_WORKSPACE=prod
$ terraform workspace show
prod
$ terraform workspace select dev
The selected workspace is currently overridden using the TF_WORKSPACE
environment variable.

To select a new workspace, either update this environment variable or unset
it and then run this command again.
[exit 1]</div>
<p><strong>Four: deleting the whole ledger.</strong> Terraform refuses to delete a workspace that still tracks resources:</p>
<pre><code class="language-bash">terraform workspace select dev   <span class="tok-comment"># you cannot delete the drawer you are in</span>
terraform workspace delete prod</code></pre>
<div class="out">$ terraform workspace delete prod
╷
│ Error: Workspace is not empty
│ 
│ Workspace "prod" is currently tracking the following resource instances:
│   - terraform_data.api
│   - terraform_data.db
│ 
│ Deleting this workspace would cause Terraform to lose track of any
│ associated remote objects, which would then require you to delete them
│ manually outside of Terraform. You should destroy these objects with
│ Terraform before deleting the workspace.
│ 
│ If you want to delete this workspace anyway, and have Terraform forget
│ about these managed objects, use the -force option to disable this safety
│ check.
╵
[exit 1]</div>
<p>The message suggests <code>-force</code>. Read carefully: <code>-force</code> <strong>does not delete infrastructure</strong>, it throws away the ledger. Servers and buckets keep running and keep costing money, but Terraform no longer knows they are yours.</p>

<h3>Try it (2): two independent switches, and how to tie them</h3>
<p>Many teams pair workspaces with <code>.tfvars</code>: <code>select prod</code>, then <code>-var-file=prod.tfvars</code>. Those are <strong>two independent switches</strong>; nothing forces them to agree. The <code>ws-tfvars</code> folder has <code>main.tf</code>, <code>dev.tfvars</code>, <code>prod.tfvars</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "environment" {
  type = string
}

variable "replicas" {
  type = number
}

# Stand-in for the application server of one environment.
resource "terraform_data" "api" {
  input = {
    name     = "labflow-&#36;{var.environment}-api"
    replicas = var.replicas
  }
}</code></pre>
<pre><code class="language-text"># dev.tfvars
environment = "dev"
replicas    = 1

# prod.tfvars
environment = "prod"
replicas    = 3</code></pre>
<p>Put the two blocks above into their two files. Apply each pair once, then stand in prod and hand it the dev file:</p>
<pre><code class="language-bash">cd ../ws-tfvars
terraform init
terraform workspace new dev  &amp;&amp; terraform apply -var-file=dev.tfvars
terraform workspace new prod &amp;&amp; terraform apply -var-file=prod.tfvars
terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">$ terraform workspace show
prod
…
  # terraform_data.api will be updated in-place
  ~ resource "terraform_data" "api" {
        id     = "3314d6ef-2390-e979-176d-f78e510e36d0"
      ~ input  = {
          ~ name     = "labflow-prod-api" -&gt; "labflow-dev-api"
          ~ replicas = 3 -&gt; 1
        }
      ~ output = {
          - name     = "labflow-prod-api"
          - replicas = 3
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>No error, no warning. The <code>~</code> (update in place) says prod is about to be renamed to dev and drop from 3 replicas to 1. Add a <strong>precondition</strong> (a condition that must hold, or Terraform stops) in <code>guard.tf</code>:</p>
<pre><code class="language-text"># Refuse to run when the var file and the workspace disagree.
resource "terraform_data" "guard" {
  lifecycle {
    precondition {
      condition     = var.environment == terraform.workspace
      error_message = "Var file is for &#92;"&#36;{var.environment}&#92;" but the workspace is &#92;"&#36;{terraform.workspace}&#92;"."
    }
  }
}</code></pre>
<p>Run the same wrong command again, then the right one:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars
terraform apply -var-file=prod.tfvars</code></pre>
<div class="out">…
Error: Resource precondition failed

  on guard.tf line 5, in resource "terraform_data" "guard":
   5:       condition     = var.environment == terraform.workspace
    ├────────────────
    │ terraform.workspace is "prod"
    │ var.environment is "dev"

Var file is for "dev" but the workspace is "prod".
[exit 1]</div>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</div>
<p><strong>This check has a big hole: it does not stop deletion.</strong> Still in <code>prod</code>, still with the wrong dev file, but this time it is <code>destroy</code> (this is a lab; <strong>never try it on anything real</strong>):</p>
<pre><code class="language-bash">terraform workspace show
terraform destroy -auto-approve -var-file=dev.tfvars
terraform state list</code></pre>
<div class="out">$ terraform workspace show
prod
…
Plan: 0 to add, 0 to change, 2 to destroy.
…
Destroy complete! Resources: 2 destroyed.
[exit 0]
$ terraform state list
[exit 0]</div>
<p>Both prod resources are gone, without a single error line, and <code>state list</code> is empty. On a temporary copy with the same 1.5.7, <code>terraform plan -destroy -var-file=dev.tfvars</code> also planned the deletion without a precondition error.</p>
<div class="callout danger"><p><strong>A precondition only blocks a normal plan/apply, it does NOT block <code>terraform destroy</code>/<code>plan -destroy</code>; protection against deleting prod by mistake has to come from permissions and a separate folder.</strong></p></div>
<p>Afterwards, rebuild the lab prod with <code>terraform apply -var-file=prod.tfvars</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "we use workspaces, so dev and prod are fully separate".</strong> Only the <em>ledgers</em> are. Code, backend and often the token are still shared; the drawer name lives on the runner's machine. The <code>precondition</code> only catches a mismatched pair in a normal plan/apply, not someone who picks prod for <em>both</em>. And a precondition only blocks a normal plan/apply, it does NOT block <code>terraform destroy</code>/<code>plan -destroy</code>; protection against deleting prod by mistake has to come from permissions and a separate folder.</p></div>

<h3>The attacker's view: a shared backend is a shared key</h3>
<p>Suppose an intern who "only works on dev" loses the backend credentials from their laptop. While in the dev drawer:</p>
<pre><code class="language-bash">cd ../ws
terraform workspace select dev
terraform workspace show
jq -r '.resources[] | select(.name=="db") | .instances[0].attributes.input.value.password' &#92;
  terraform.tfstate.d/prod/terraform.tfstate</code></pre>
<div class="out">$ terraform workspace show
dev
$ jq -r '.resources[] | select(.name=="db") | .instances[0].attributes.input.value.password' terraform.tfstate.d/prod/terraform.tfstate
lab-only-PROD-pass</div>
<p>The fake prod password is readable at once, because state is stored in clear text. Locally this is file read access; with a shared backend it is bucket read access. The Terraform documentation says it plainly: workspaces are <strong>not appropriate</strong> for deployments that require separate credentials and access controls. Defence: give prod its own bucket and token, held by few people (or only CI).</p>
<p>cuongthai.com has paid for this kind of half separation, though without Terraform: on 10/10/2026, tests and dev work on a personal machine used the <strong>real R2 keys</strong>, leaving test junk on the production bucket, with 98 files to delete by hand. The fix was a storage and email "sandbox" outside production. Same lesson: a different environment name is not enough, the <em>key</em> must differ.</p>
<p>Aiming at the wrong target is not only a beginner's problem. On 31/01/2017, while handling a replication incident, GitLab.com removed data from the primary database server by mistake and was down for many hours; per their postmortem, some data was lost for good. That was manual work, not Terraform. The takeaway: the dangerous thing must <em>look different</em> and be <em>harder to touch</em> than the safe one.</p>

<h3>When workspaces do fit</h3>
<p>Workspaces fit copies that are <strong>identical, short-lived and under the same permissions</strong>: for example one trial copy per feature branch in a test account, followed by <code>destroy</code> and deleting the workspace. The documentation also says workspaces are no substitute for splitting a system: each part should have its own configuration and backend (splitting by layer is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">lesson 5.4</a>).</p>

<h3>One directory and one state per environment</h3>
<p>The second layout: an environment is a <strong>folder</strong>. Shared parts live in a module. Each environment folder is thin and records only "where the ledger is" and "which values".</p>
<pre><code class="language-text">envs/
  modules/app/main.tf     # shared part: written once
  live/dev/main.tf        # backend + values of dev
  live/prod/main.tf       # backend + values of prod
  state/                  # local ledgers for the lab (a remote backend in real life)
  tools/state-keys.mjs    # a home-made check</code></pre>
<p><code>modules/app/main.tf</code>:</p>
<pre><code class="language-text">variable "environment" {
  type = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be dev, staging or prod."
  }
}

variable "replicas" {
  type = number
}

# Stand-in for the application server.
resource "terraform_data" "api" {
  input = {
    name     = "labflow-&#36;{var.environment}-api"
    replicas = var.replicas
  }
}

# Stand-in for the uploads bucket: a new name means a new bucket.
resource "terraform_data" "bucket" {
  triggers_replace = "labflow-&#36;{var.environment}-uploads"
  input            = "labflow-&#36;{var.environment}-uploads"
}

output "bucket_name" {
  value = terraform_data.bucket.output
}</code></pre>
<p><code>live/dev/main.tf</code> (the prod file is identical except for three values that <code>diff</code> will show shortly):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../state/dev.tfstate"
  }
}

module "app" {
  source = "../../modules/app"

  environment = "dev"
  replicas    = 1
}

output "bucket_name" {
  value = module.app.bucket_name
}</code></pre>
<h3>Try it (3): two folders, two ledgers</h3>
<p><code>-chdir=</code> tells Terraform to work in another folder. So <em>the environment name is part of the command</em>, of your shell history and of the CI log.</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/envs
terraform -chdir=live/dev init  &amp;&amp; terraform -chdir=live/dev apply
terraform -chdir=live/prod init &amp;&amp; terraform -chdir=live/prod apply</code></pre>
<div class="out">$ terraform -chdir=live/dev apply
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

bucket_name = "labflow-dev-uploads"
$ terraform -chdir=live/prod apply
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

bucket_name = "labflow-prod-uploads"</div>
<p>The check <code>tools/state-keys.mjs</code> reads the backend block of every folder and reports when two share one ledger:</p>
<pre><code class="language-javascript">// Prints where each environment keeps its state and fails when two share one place.
// For the local-backend lab only: it compares path/key and never looks at the bucket.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'live';
const seen = new Map();
let bad = 0;

for (const env of fs.readdirSync(root).sort()) {
  const code = fs.readFileSync(path.join(root, env, 'main.tf'), 'utf8');
  const found = code.match(/^&#92;s*(?:path|key)&#92;s*=&#92;s*"([^"]+)"/m);
  const place = found ? found[1] : '(no path or key written)';
  const owner = seen.get(place);
  console.log(&#96;&#36;{env.padEnd(8)} &#36;{place}&#36;{owner ? &#96;   &lt;-- SAME as &#36;{owner}&#96; : ''}&#96;);
  if (owner || !found) bad += 1;
  else seen.set(place, env);
}
console.log(bad ? &#96;FAIL: &#36;{bad} environment(s) without a private state&#96; : 'OK: every environment has its own state');
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">ls state
node tools/state-keys.mjs
diff live/dev/main.tf live/prod/main.tf</code></pre>
<div class="out">$ ls state
dev.tfstate
prod.tfstate
$ node tools/state-keys.mjs
dev      ../../state/dev.tfstate
prod     ../../state/prod.tfstate
OK: every environment has its own state
[exit 0]</div>
<div class="out">$ diff live/dev/main.tf live/prod/main.tf
5c5
&lt;     path = "../../state/dev.tfstate"
---
&gt;     path = "../../state/prod.tfstate"
12,13c12,13
&lt;   environment = "dev"
&lt;   replicas    = 1
---
&gt;   environment = "prod"
&gt;   replicas    = 3
[exit 1]</div>
<p>That <code>diff</code> is the table of "how dev differs from prod". A reviewer reads it in seconds. If one day the list grows unusually long, the environments are drifting apart and testing in dev says less about prod.</p>

<h3>Try it (4): change the module once, ship to dev, then prod</h3>
<p>Add the line <code>healthz = "/healthz"</code> to the <code>input</code> of the <code>api</code> resource in the module, right below <code>replicas</code>. Plan both, apply <strong>dev only</strong>, plan again:</p>
<pre><code class="language-bash">terraform -chdir=live/dev plan
terraform -chdir=live/prod plan
terraform -chdir=live/dev apply
terraform -chdir=live/dev plan
terraform -chdir=live/prod plan</code></pre>
<p>The last two plans on the authoring machine:</p>
<div class="out">$ terraform -chdir=live/dev plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/prod plan
…
  # module.app.terraform_data.api will be updated in-place
  ~ resource "terraform_data" "api" {
        id     = "47d5c5c1-4e79-0351-8585-5963228a3059"
      ~ input  = {
          + healthz  = "/healthz"
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Dev is done, prod is "pending". Note though: <code>source = "../../modules/app"</code> is a local path, so prod <em>sees the change as soon as it is merged</em>. Anyone applying prod for another reason drags it along. To keep prod still until you decide, pin the module per environment by tag or SHA as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">lesson 5.2</a>: dev moves to <code>v1.3.0</code>, prod stays on <code>v1.2.1</code>, and a separate pull request upgrades prod.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">PR changes the module</span><span class="lz-d">With the dev plan attached.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Apply dev</span><span class="lz-d">Try it, check health.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">PR promotes to prod</span><span class="lz-d">Change the ref; read the prod plan on its own.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Approve, apply prod</span><span class="lz-d">Someone else approves.</span></div>
</div>

<h3>Try it (5): copying a folder and forgetting the ledger</h3>
<p>This layout has its own trap. You need staging, so you copy <code>live/dev</code> to <code>live/staging</code>, edit <code>environment</code>, and <strong>forget the backend line</strong>:</p>
<pre><code class="language-bash">cp -r live/dev live/staging
rm -rf live/staging/.terraform
<span class="tok-comment"># edit live/staging/main.tf: environment = "staging" (leave path unchanged on purpose)</span>
terraform -chdir=live/staging init
terraform -chdir=live/staging plan</code></pre>
<div class="out">$ terraform -chdir=live/staging plan
module.app.terraform_data.bucket: Refreshing state... [id=cb262999-2eeb-de86-561c-5de27236cc01]
module.app.terraform_data.api: Refreshing state... [id=90a2be0f-40a8-d706-67fa-6284ed070844]
…
-/+ destroy and then create replacement
…
  # module.app.terraform_data.api will be updated in-place
  ~ resource "terraform_data" "api" {
        id     = "90a2be0f-40a8-d706-67fa-6284ed070844"
      ~ input  = {
          ~ name     = "labflow-dev-api" -&gt; "labflow-staging-api"
…
  # module.app.terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "cb262999-2eeb-de86-561c-5de27236cc01" -&gt; (known after apply)
      ~ input            = "labflow-dev-uploads" -&gt; "labflow-staging-uploads"
      ~ output           = "labflow-dev-uploads" -&gt; (known after apply)
      ~ triggers_replace = "labflow-dev-uploads" -&gt; "labflow-staging-uploads"
    }

Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ bucket_name = "labflow-dev-uploads" -&gt; (known after apply)</div>
<p>You meant to <em>add</em> staging, and the plan wants to <em>turn dev into staging</em>; <code>-/+</code> means destroying the dev bucket and creating another. How to spot it: a new environment whose plan is not all <code>+</code>, and <code>Refreshing state...</code> lines although you never built anything. The check catches it before you even plan:</p>
<pre><code class="language-bash">node tools/state-keys.mjs</code></pre>
<div class="out">$ node tools/state-keys.mjs
dev      ../../state/dev.tfstate
prod     ../../state/prod.tfstate
staging  ../../state/dev.tfstate   &lt;-- SAME as dev
FAIL: 1 environment(s) without a private state
[exit 1]</div>
<p>Change <code>path</code> to <code>../../state/staging.tfstate</code> and initialise again:</p>
<pre><code class="language-bash">terraform -chdir=live/staging init -reconfigure
terraform -chdir=live/staging plan
node tools/state-keys.mjs</code></pre>
<div class="out">…
Plan: 2 to add, 0 to change, 0 to destroy.
…
$ node tools/state-keys.mjs
dev      ../../state/dev.tfstate
prod     ../../state/prod.tfstate
staging  ../../state/staging.tfstate
OK: every environment has its own state
[exit 0]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking <code>-migrate-state</code> while fixing a copied folder.</strong> When you change the backend settings of a folder that was already initialised, Terraform makes you choose: <code>-migrate-state</code> copies the old ledger to the new place, <code>-reconfigure</code> uses the new place without copying. Here the old place is <em>dev's</em> ledger. Copy it to staging and staging claims to own the dev resources. Rule: use <code>-reconfigure</code> for a new environment; use <code>-migrate-state</code> only when moving your own ledger to a new home.</p></div>
<p>The script only reads a <code>path</code> or <code>key</code> written directly in <code>main.tf</code> and opens no other file. <strong>With one bucket per environment, identical keys are valid; this script is only for the local-backend lab, and a real setup must compare the (bucket, key) pair</strong> (example in the next section). It illustrates a cheap CI check, not a complete tool.</p>

<h3>The real backend: one bucket per environment</h3>
<p>With Cloudflare R2 (the settings are explained in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>), the prod file:</p>
<pre><code class="language-text"># live/prod/backend.tf (needs Terraform &gt;= 1.10 for use_lockfile)
terraform {
  backend "s3" {
    bucket = "labflow-tfstate-prod" # a separate bucket for prod
    key    = "app/terraform.tfstate"
    region = "auto"

    endpoints = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }

    use_lockfile   = true
    use_path_style = true

    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no R2 account; the file only passed <code>terraform fmt -check</code>, and 1.5.7 does not know <code>use_lockfile</code>) — on your machine you should see:</strong> after <code>init</code> and <code>apply</code>, an object <code>app/terraform.tfstate</code> in the prod bucket; the dev token is refused when reading that bucket. Done when: trying with the dev token returns a permission error.</p></div>
<p>A <code>backend</code> block <strong>cannot use variables</strong>: the documentation says it cannot refer to input variables, locals or data attributes. So <code>key = "&#36;{var.environment}/..."</code> is invalid. Two ways out: write it directly in each folder (as above), or leave the block incomplete (<em>partial configuration</em>) and pass <code>-backend-config=FILE</code> to <code>init</code>. The second is shorter but adds one more argument you can get wrong.</p>

<p><strong>Do not carry <code>state-keys.mjs</code> over to this layout.</strong> The two environments use <em>the same key</em> in <em>two buckets</em> on purpose. The full address of a ledger is the pair (bucket, key), like two flats both numbered 101 in two different buildings:</p>
<table><thead><tr><th>Environment</th><th>bucket</th><th>key</th><th>Same ledger?</th></tr></thead><tbody><tr><td>dev</td><td><code>labflow-tfstate-dev</code></td><td><code>app/terraform.tfstate</code></td><td>No: different buckets</td></tr><tr><td>prod</td><td><code>labflow-tfstate-prod</code></td><td><code>app/terraform.tfstate</code></td><td>No: different buckets</td></tr></tbody></table>
<p>The authoring machine wrote two such backend blocks into <code>buckets/dev/main.tf</code> and <code>buckets/prod/main.tf</code> (only for the script to read, no <code>init</code>). The script raises a false alarm:</p>
<pre><code class="language-bash">node tools/state-keys.mjs buckets</code></pre>
<div class="out">$ node tools/state-keys.mjs buckets
dev      app/terraform.tfstate
prod     app/terraform.tfstate   &lt;-- SAME as dev
FAIL: 1 environment(s) without a private state
[exit 1]</div>
<p>And if the backend block sits in <code>backend.tf</code> as above, the script never opens that file, so it checks nothing either. A check for a real backend has to read the right file and compare the whole (bucket, key) pair.</p>

<h3>Try it (6): move prod from a workspace to a folder</h3>
<p>Prod runs in a workspace and you want it in a folder that uses the module. Two things have to move: the <em>ledger</em> to the new backend, and the <em>addresses</em> inside it. The flat configuration records <code>terraform_data.api</code>; called through a module the address is <code>module.app.terraform_data.api</code>. To Terraform, two different addresses are two different resources.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Back up, copy the ledger</div><div class="lz-nsub"><code>state pull</code> in the old workspace, <code>state push</code> in the new folder. Addresses are still the old ones.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Change the addresses</div><div class="lz-nsub">Declare <code>moved</code> for every resource until the plan has nothing to add, change or destroy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Remove from the old workspace</div><div class="lz-nsub"><code>state rm</code> so that only one ledger manages each resource.</div></div></div>
</div>
<p>A small lab in <code>move/</code>. <code>move/old/main.tf</code> is the flat configuration that uses a workspace:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# Stand-in for the application server.
resource "terraform_data" "api" {
  input = {
    name     = "labflow-&#36;{terraform.workspace}-api"
    replicas = 3
  }
}

# Stand-in for the uploads bucket: a new name means a new bucket.
resource "terraform_data" "bucket" {
  triggers_replace = "labflow-&#36;{terraform.workspace}-uploads"
  input            = "labflow-&#36;{terraform.workspace}-uploads"
}

output "bucket_name" {
  value = terraform_data.bucket.output
}</code></pre>
<p><code>move/new/main.tf</code> is the new folder, reusing the module from <code>envs</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../state/prod.tfstate"
  }
}

module "app" {
  source = "../../envs/modules/app"

  environment = "prod"
  replicas    = 3
}

output "bucket_name" {
  value = module.app.bucket_name
}</code></pre>
<p><strong>Step 1.</strong> Build prod the old way, copy the ledger, then plan <em>before</em> declaring anything else. The output below uses the module <em>without</em> the <code>healthz</code> line from Try it (4); remove that line for now, or the plan will show one more change.</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/move/old
terraform init
terraform workspace new prod
terraform apply
terraform state pull &gt; ../backup-prod.tfstate   <span class="tok-comment"># backup, contains secrets: never commit it</span>
cd ../new
terraform init
terraform state push ../backup-prod.tfstate
terraform plan</code></pre>
<div class="out">$ terraform state pull &gt; ../backup-prod.tfstate
$ terraform state push ../backup-prod.tfstate
[exit 0]
…
  # terraform_data.api will be destroyed
  # (because terraform_data.api is not in configuration)
…
  # terraform_data.bucket will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # module.app.terraform_data.api will be created
…
  # module.app.terraform_data.bucket will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<p>Copying the ledger does <strong>not</strong> give <code>No changes</code>: Terraform wants to destroy 2 and create 2. Applying now deletes the prod bucket. <strong>While the plan still has a destroy line, stop and do not apply.</strong></p>
<p><strong>Step 2.</strong> Add <code>move/new/moved.tf</code>, one block per resource. <code>moved</code> says: "same object, only the address changed".</p>
<pre><code class="language-text">moved {
  from = terraform_data.api
  to   = module.app.terraform_data.api
}

moved {
  from = terraform_data.bucket
  to   = module.app.terraform_data.bucket
}</code></pre>
<pre><code class="language-bash">terraform plan</code></pre>
<div class="out">…
  # terraform_data.api has moved to module.app.terraform_data.api
    resource "terraform_data" "api" {
        id     = "d30ca4db-daf1-0912-30d0-2f4351fcd8ed"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.bucket has moved to module.app.terraform_data.bucket
    resource "terraform_data" "bucket" {
        id               = "61ad86c9-9750-3240-fe92-f6b2c8fb7a26"
        # (3 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>What remains is two <code>has moved to</code> lines and <code>0 to add, 0 to change, 0 to destroy</code>, with the same IDs. Apply to record the new addresses, then one more plan must say <code>No changes</code>. The alternative is to run, for each resource, <code>terraform state mv terraform_data.api module.app.terraform_data.api</code> (not run on the authoring machine); <code>moved</code> is better because it lives in code and can be reviewed.</p>
<pre><code class="language-bash">terraform apply
terraform plan</code></pre>
<div class="out">…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform plan
module.app.terraform_data.bucket: Refreshing state... [id=61ad86c9-9750-3240-fe92-f6b2c8fb7a26]
module.app.terraform_data.api: Refreshing state... [id=d30ca4db-daf1-0912-30d0-2f4351fcd8ed]

No changes. Your infrastructure matches the configuration.
…</div>
<p><strong>Step 3.</strong> Right now <em>two ledgers</em> claim the same resources. Remove them from the old workspace. <code>state rm</code> only deletes the ledger entry, not the resource.</p>
<pre><code class="language-bash">cd ../old
terraform workspace show                  <span class="tok-comment"># must print prod before you type the next command</span>
terraform state rm terraform_data.api terraform_data.bucket
terraform workspace select default
terraform workspace delete prod</code></pre>
<div class="out">$ terraform workspace show
prod
$ terraform state rm terraform_data.api terraform_data.bucket
Removed terraform_data.api
Removed terraform_data.bucket
Successfully removed 2 resource instance(s).
$ terraform workspace select default
Switched to workspace "default".
$ terraform workspace delete prod
Deleted workspace "prod"!
[exit 0]</div>
<div class="callout danger"><p><strong>Never "clean up" the old workspace with <code>terraform destroy</code>:</strong> it deletes the very prod infrastructure the new folder now manages. During the move nobody may apply in the old workspace. If it also holds resources with no counterpart (such as <code>terraform_data.guard</code> from Try it 2), decide on each one first, and do not apply while the plan still wants to destroy something.</p></div>

<h3>Terragrunt: write the repeated part once</h3>
<p>Three environments with four components each means 12 folders and 12 nearly identical backend blocks. <strong>Terragrunt</strong> is a <em>wrapper</em> around Terraform/OpenTofu, developed by Gruntwork, under the MIT licence. It does not replace Terraform: it generates configuration files and calls Terraform for you. Think of a pre-printed form: the common part is printed, you fill in only the blanks.</p>
<p>On 08/12/2026 the releases page listed 1.2.4 as the latest; check that page before installing. If you do not say otherwise, the documentation says it uses <code>tofu</code> when it is on your <code>PATH</code>, otherwise <code>terraform</code>; set <code>TG_TF_PATH</code> or <code>terraform_binary</code> to choose explicitly.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Unit</span><span class="v">A folder with <code>terragrunt.hcl</code>: one piece of infrastructure, one state.</span></div>
<div class="kv"><span class="k">Stack</span><span class="v">A collection of units managed together.</span></div>
<div class="kv"><span class="k">root.hcl</span><span class="v">The file with the shared part. The documentation advises not to name it <code>terragrunt.hcl</code>.</span></div>
<div class="kv"><span class="k">include</span><span class="v">A unit borrows the content of <code>root.hcl</code>.</span></div>
</div>
<pre><code class="language-text">tg/
  root.hcl                    # declares the backend once
  modules/app/main.tf         # copied from envs/modules/app/main.tf
  modules/dns/main.tf
  live/dev/app/terragrunt.hcl
  live/dev/dns/terragrunt.hcl
  live/prod/app/terragrunt.hcl
  live/prod/dns/terragrunt.hcl
  tools/preview.mjs</code></pre>
<p><code>root.hcl</code> (the lab uses the <code>local</code> backend so you can try it without a cloud):</p>
<pre><code class="language-text"># Shared by every unit. Never name this file terragrunt.hcl.
remote_state {
  backend = "local"

  generate = {
    path      = "backend.tf"
    if_exists = "overwrite_terragrunt"
  }

  config = {
    path = "&#36;{get_parent_terragrunt_dir()}/state/&#36;{path_relative_to_include()}/terraform.tfstate"
  }
}</code></pre>
<p><code>live/dev/app/terragrunt.hcl</code> (the prod one changes to <code>environment = "prod"</code>, <code>replicas = 3</code>):</p>
<pre><code class="language-text">include "root" {
  path = find_in_parent_folders("root.hcl")
}

terraform {
  source = "../../../modules//app"
}

inputs = {
  environment = "dev"
  replicas    = 1
}</code></pre>
<p><code>live/dev/dns/terragrunt.hcl</code> (the prod one is identical), and <code>modules/dns/main.tf</code>:</p>
<pre><code class="language-text">include "root" {
  path = find_in_parent_folders("root.hcl")
}

terraform {
  source = "../../../modules//dns"
}

dependency "app" {
  config_path = "../app"

  mock_outputs = {
    bucket_name = "mock-bucket"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

inputs = {
  bucket_name = dependency.app.outputs.bucket_name
}</code></pre>
<pre><code class="language-text">variable "bucket_name" {
  type = string
}

# Stand-in for the DNS record that points at the bucket of this environment.
resource "terraform_data" "record" {
  input = "files -&gt; &#36;{var.bucket_name}"
}</code></pre>
<p>Piece by piece:</p>
<table><thead><tr><th>Written</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>find_in_parent_folders("root.hcl")</code></td><td>Walk up the parent folders and find the nearest <code>root.hcl</code>.</td></tr>
<tr><td><code>path_relative_to_include()</code></td><td>The path from the included file's folder to the unit's folder, e.g. <code>live/dev/app</code>.</td></tr>
<tr><td><code>get_parent_terragrunt_dir()</code></td><td>The folder holding the included file.</td></tr>
<tr><td><code>generate</code> in <code>remote_state</code></td><td>Terragrunt writes <code>backend.tf</code> itself; the module needs no backend block.</td></tr>
<tr><td><code>dependency</code></td><td>Read another unit's outputs via <code>dependency.app.outputs...</code>.</td></tr>
<tr><td><code>mock_outputs</code></td><td>Fake values used by <code>validate</code>/<code>plan</code> when the other unit was never applied.</td></tr>
<tr><td><code>//</code> in <code>source</code></td><td>Download the part before <code>//</code>, run in the subfolder after it (a Git URL with <code>?ref=</code> works too).</td></tr>
</tbody></table>
<p>The best part: because the state key is <strong>computed from the folder path</strong>, copying a folder changes the key by itself. The trap of Try it (5) loses its footing. The authoring machine has no Terragrunt, so this is a script that <em>simulates</em> exactly two rules (state path and dependency order):</p>
<pre><code class="language-javascript">// SIMULATION of two Terragrunt rules, so you can see them without installing it.
// path_relative_to_include(): path from the included file's folder to the unit's folder.
// dependency "x" { config_path }: this unit runs after unit x.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? '.';
const rootHcl = fs.readFileSync(path.join(root, 'root.hcl'), 'utf8');
const template = rootHcl.match(/^&#92;s*path&#92;s*=&#92;s*"&#92;$&#92;{get_parent_terragrunt_dir&#92;(&#92;)&#92;}&#92;/(.+)"/m)[1];

console.log('MÔ PHỎNG (không phải Terragrunt thật) — quy tắc theo docs.terragrunt.com/reference/hcl/blocks/include/ và .../dependency/');
const units = fs.readdirSync(path.join(root, 'live'), { recursive: true })
  .filter((f) =&gt; f.endsWith('terragrunt.hcl'))
  .map((f) =&gt; path.join('live', path.dirname(f)))
  .sort();
for (const unit of units) {
  const code = fs.readFileSync(path.join(root, unit, 'terragrunt.hcl'), 'utf8');
  const state = template.replace('&#36;{path_relative_to_include()}', unit);
  const needs = [...code.matchAll(/config_path&#92;s*=&#92;s*"([^"]+)"/g)].map((m) =&gt; path.join(unit, m[1]));
  console.log(&#96;&#36;{unit}&#92;n  state: &#36;{state}&#36;{needs.length ? &#96;&#92;n  after: &#36;{needs.join(', ')}&#96; : ''}&#96;);
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/tg
node tools/preview.mjs</code></pre>
<div class="out">$ node tools/preview.mjs
MÔ PHỎNG (không phải Terragrunt thật) — quy tắc theo docs.terragrunt.com/reference/hcl/blocks/include/ và .../dependency/
live/dev/app
  state: state/live/dev/app/terraform.tfstate
live/dev/dns
  state: state/live/dev/dns/terraform.tfstate
  after: live/dev/app
live/prod/app
  state: state/live/prod/app/terraform.tfstate
live/prod/dns
  state: state/live/prod/dns/terraform.tfstate
  after: live/prod/app</div>
<p>The simulation skips almost everything else: it does not parse real HCL, generate <code>backend.tf</code>, download sources or run Terraform.</p>
<p>The real commands, to run on your machine after installing per the documentation:</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/tg/live/dev/app
terragrunt plan
terragrunt apply
cd ..                        <span class="tok-comment"># live/dev</span>
terragrunt run --all plan    <span class="tok-comment"># every unit below, in dependency order</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Terragrunt; the .hcl files were only format-checked by letting <code>terraform fmt</code> read copies of them, not validated by Terragrunt) — on your machine you should see:</strong> a state file appearing under <code>tg/state/live/dev/app/</code>; <code>run --all plan</code> in <code>live/dev</code> handling <code>app</code> before <code>dns</code>. Done when: no prod unit shows up in the run from <code>live/dev</code>.</p></div>
<div class="callout danger"><p><strong><code>run --all apply</code> and <code>destroy</code>:</strong> per the documentation, Terragrunt adds <code>-auto-approve</code> itself because the units share one keyboard; <code>--no-auto-approve</code> turns that off. On the scope of <code>run --all destroy</code> the documentation is <strong>not consistent</strong> (<code>run</code> page, read on 08/12/2026): its Danger box says it also destroys <em>the units they depend on</em>, including units outside the current folder; the entry for the <code>--queue-exclude-external</code> flag says external units are now excluded already and the flag is deprecated. Rely on neither "default": before a destroy, look at the list of units that <em>the version you have installed</em> puts in the queue, for example with <code>terragrunt --version</code> and then <code>terragrunt run --all -- plan -destroy</code> (not run in this lesson). If a unit you did not intend shows up, stop. On older versions, add <code>--queue-exclude-external</code> to leave external units out. Running from <code>live/</code> touches prod, so keep prod permissions separate.</p></div>

<h3>Choosing for a small team</h3>
<table><thead><tr><th>Criterion</th><th>CLI workspaces</th><th>One folder per environment</th><th>Folders + Terragrunt</th></tr></thead><tbody>
<tr><td>Separate state</td><td>Yes, same backend</td><td>Yes, declared in each place</td><td>Yes, key computed</td></tr>
<tr><td>Separate permissions</td><td>Not appropriate</td><td>Possible: own backend and token</td><td>Possible, needs per-environment settings</td></tr>
<tr><td>Seeing where you are</td><td>Ask <code>workspace show</code></td><td>The path</td><td>The path</td></tr>
<tr><td>Dev on another module version than prod</td><td>Hard: shared code</td><td>Easy</td><td>Easy</td></tr>
<tr><td>Code repetition</td><td>Very little</td><td>More</td><td>Little</td></tr>
<tr><td>Extra learning</td><td>A few commands</td><td>Almost none</td><td>One more tool</td></tr>
</tbody></table>
<p>The table compares the three as run from the CLI. Advice for a team of 2–5 on a school project or a small product:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Default: one folder per environment plus shared modules</div><div class="lz-nsub">Readable, no extra tool, a newcomer understands it from the folder tree.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Short-lived copies, same permissions: workspaces</div><div class="lz-nsub">For example a preview of one branch, in a test account.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">When copy-pasted backends already caused errors, or folders are many: consider Terragrunt</div><div class="lz-nsub">One more tool means one more version to pin and one more thing to teach.</div></div></div>
</div>
<p><strong>And cuongthai.com?</strong> One VPS, Docker Compose and a deploy script run by hand. It needs neither three Terraform environments nor, even less, Terragrunt. The thing worth doing first is exactly what the 10/10 event taught: a non-production environment must not hold real keys. When you start managing DNS and R2 with Terraform and want a trial zone or bucket, two folders <code>live/dev</code> and <code>live/prod</code> are enough.</p>

<h3>What if…?</h3>
<ul>
<li><strong>Prod already runs on a workspace and you want folders?</strong> Follow Try it (6): back up, copy the state, declare <code>moved</code> (or <code>state mv</code>) for <em>every</em> resource, stop while the plan has a destroy line, and finally remove the state from the old workspace. <code>state pull/push</code> alone is not enough. See also <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</li>
<li><strong>Prod needs something dev lacks (say a WAF rule)?</strong> Write it directly in <code>live/prod</code> or give the module an on/off variable. Do not scatter <code>terraform.workspace == "prod" ? 1 : 0</code> everywhere.</li>
<li><strong>Two environments share one object (say a DNS zone)?</strong> The shared object has its own state, and environments only read it. Two states managing one resource overwrite each other.</li>
</ul>

<h3>How companies do it</h3>
<p>Outsourcing projects often hand you a repository someone else wrote. Before typing <code>apply</code> in your first week:</p>
<ul>
<li>Find how the repository separates environments: is there <code>live/</code> or <code>envs/</code>; does the code use <code>terraform.workspace</code>; is there a <code>terragrunt.hcl</code>.</li>
<li>Read the backend block and ask: where is the prod ledger, who can read it.</li>
<li>Run <code>terraform workspace show</code> and check which credentials you are holding.</li>
</ul>
<p>Common habits: a pull request carries the plan of every affected environment; prod is applied from CI with an approval, not from a laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">covered in depth in lesson 11.1</a>); only CI holds the prod token; a customer may require prod in its own cloud account.</p>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/Fresher) "What is a workspace?"</strong></p>
<p>Sample answer: "Several states for the same configuration and backend; switch with <code>terraform workspace select</code>." Follow-up: "Why is it easy to get wrong?" — identical commands, and the name lives on the machine. Common mistake: "a workspace is a copy of the code".</p>
<p><strong>2. (Intern/Fresher) "How do you separate dev and prod?"</strong></p>
<p>Sample answer: "Shared modules, one folder, one state and one set of permissions per environment." Follow-up: "Why is changing only <code>.tfvars</code> not enough?" — the state does not change, so Terraform modifies the old environment. Common mistake: forgetting permissions.</p>
<p><strong>3. (1–2 years) "When are workspaces not appropriate?"</strong></p>
<p>Sample answer: "When environments need separate credentials and access control, or to split a system into parts." Follow-up: "Why?" — all workspaces use the same backend. Common mistake: "workspaces do not separate state".</p>
<p><strong>4. (3+ years) "The team wants Terragrunt. What do you weigh?"</strong></p>
<p>Sample answer: "Where it hurts: repeated backends, ordering across many states. The price: another tool, another version, and <code>run --all</code> widening the blast radius. Try on dev first, keep state keys when migrating." Follow-up: "Why is <code>run --all apply</code> scarier?" — it adds <code>-auto-approve</code>. Common mistake: "Terragrunt replaces Terraform".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>ws-tfvars</code>, switch to <code>dev</code> (<code>terraform workspace select dev</code>) and run <code>terraform plan -var-file=prod.tfvars</code> with <code>guard.tf</code> in place.</li>
<li>In <code>envs</code>, change <code>replicas</code> in <code>live/dev/main.tf</code> to 2. Plan both dev and prod.</li>
<li>Delete <code>live/staging</code> if it exists, copy it again from <code>live/dev</code> (without <code>.terraform</code>), forget to change <code>path</code> on purpose, run <code>node tools/state-keys.mjs</code>, then fix until it says <code>OK</code>. <strong>Do not apply</strong> while it says <code>FAIL</code>.</li>
<li>In <code>tg</code>, add <code>live/staging/app</code> and <code>live/staging/dns</code> by copying from dev, changing only <code>environment</code>. Run <code>node tools/preview.mjs</code>.</li>
</ol><p><strong>Done when:</strong> step 1 reports <code>Resource precondition failed</code>; in step 2 the dev plan shows <code>replicas = 1 -&gt; 2</code> while no <code>replicas</code> line changes in the prod plan (prod may still have <code>healthz</code> pending from Try it 4); step 3 ends with <code>OK: every environment has its own state</code>; step 4 prints these extra lines:</p></div>
<div class="out">…
live/staging/app
  state: state/live/staging/app/terraform.tfstate
live/staging/dns
  state: state/live/staging/dns/terraform.tfstate
  after: live/staging/app</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Environment</span><span class="v">A separate running copy of the same system: dev, staging, prod.</span></div>
<div class="kv"><span class="k">CLI workspace</span><span class="v">Several states for one configuration folder, same backend.</span></div>
<div class="kv"><span class="k">Backend</span><span class="v">Where state is kept; its block cannot use variables.</span></div>
<div class="kv"><span class="k">Precondition</span><span class="v">Something that must be true, or Terraform stops.</span></div>
<div class="kv"><span class="k">Promotion</span><span class="v">Moving the same change from dev to prod in steps.</span></div>
<div class="kv"><span class="k">Unit (Terragrunt)</span><span class="v">A folder with <code>terragrunt.hcl</code>, one state.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">How far the damage of one wrong command can reach.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Separating environments means separating state, values, permissions and code version, not just names.</li>
<li>Workspaces split the ledger but share the backend; the drawer name is outside the code and outside the PR.</li>
<li>One folder per environment puts the environment name in the path and the command.</li>
<li>A copied folder needs its own state location (for real backends: the bucket and key pair); stop if a new environment's plan is not all <code>+</code>.</li>
<li>Terragrunt computes keys from paths and removes repetition at the price of another tool; <code>run --all</code> approves by itself.</li>
<li>Small team: start with folders and modules, add tools when the pain is real.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/workspaces" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">Terraform — Managing workspaces</span><span class="lc-sub">Read the section on when not to use several workspaces.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/workspaces" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform — State: Workspaces</span><span class="lc-sub">terraform.workspace and the access-control warning.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Terraform — Backend configuration</span><span class="lc-sub">Partial configuration and why variables are not allowed.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform — s3 backend</span><span class="lc-sub">workspace_key_prefix, use_lockfile.</span></span>
</a>
<a class="link-card" href="https://docs.terragrunt.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terragrunt — Quick Start</span><span class="lc-sub">Units, stacks, a first example.</span></span>
</a>
<a class="link-card" href="https://docs.terragrunt.com/reference/hcl/blocks/include/" target="_blank" rel="noopener">
  <span class="lc-ico">🧷</span>
  <span class="lc-body"><span class="lc-title">Terragrunt — include block</span><span class="lc-sub">root.hcl, remote_state, path_relative_to_include.</span></span>
</a>
<a class="link-card" href="https://docs.terragrunt.com/reference/cli/commands/run/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Terragrunt — run command</span><span class="lc-sub">run --all, auto-approve, the destroy warning.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of 31/01/2017</span><span class="lc-sub">How an action aimed at the wrong server unfolded.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Môi trường</span>
<h2>Môi trường chỉ thật sự tách khi sổ state, giá trị và chìa khoá đều tách</h2>
<p class="lead">Bài này trả lời một câu: cùng một đoạn code Terraform, làm sao dựng ra dev và prod mà không lúc nào sửa nhầm prod? Bạn sẽ tự tay thử ba cách (workspace, mỗi môi trường một thư mục, Terragrunt), tự gây ra hai kiểu nhầm hay gặp rồi chặn chúng, và biết đội nhỏ nên chọn gì.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3</a>: một module dựng được cả dev lẫn prod, và mỗi <strong>workspace</strong> (không gian làm việc) có state riêng. ↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy lên VPS 14.1</a>: dev, staging, production chạy cùng một ảnh với cấu hình khác nhau.</p></div>
<p>Nhắc lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">bài 3.1</a>: đổi tệp <code>.tfvars</code> mà không đổi state thì Terraform định biến dev thành prod. Bài này đi tiếp: <em>cách xếp code và state</em> để lỗi đó khó xảy ra.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform, Node 22 trở lên, <code>jq</code>, và đã đọc <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">bài 5.1</a>. Phần chạy thật không cần mạng hay tài khoản cloud. Output lấy từ Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS arm64; đường dẫn được thay bằng <code>/home/you/iac-lab</code>, phần dài được cắt bằng <code>…</code>. ID trên máy bạn sẽ khác. Làm trong thư mục <code>iac-lab/moi-truong</code>.</p>

<h3>Môi trường là gì, và "tách" nghĩa là tách cái gì</h3>
<p><strong>Environment</strong> (môi trường) là một bản chạy riêng của cùng một hệ thống. <strong>dev</strong> (phát triển) để thử, hỏng cũng không sao. <strong>staging</strong> (tiền sản xuất) để tổng duyệt. <strong>prod</strong> (production — bản người dùng thật đang dùng) thì hỏng là có người bị ảnh hưởng.</p>
<p>Hình dung một quán ăn có <em>bếp thử món</em> và <em>bếp phục vụ khách</em>. Chung một cuốn công thức (code). Nhưng phải khác nguyên liệu, khác sổ kho, và không phải ai cũng có chìa khoá bếp phục vụ. Với Terraform, có bốn thứ cần tách:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">State (sổ ghi)</span><span class="lz-v">Mỗi môi trường một sổ. Chung sổ thì "dựng staging" biến thành "sửa dev".</span></div>
<div class="lz-layer"><span class="lz-k">Giá trị</span><span class="lz-v">Tên, số bản chạy, cỡ máy, tên miền. Khác nhau có chủ ý và nhìn thấy được trong Git.</span></div>
<div class="lz-layer"><span class="lz-k">Quyền (credential — thông tin đăng nhập)</span><span class="lz-v">Token của dev không được đụng tới prod. Đây là lớp chặn thật khi người gõ nhầm.</span></div>
<div class="lz-layer"><span class="lz-k">Phiên bản code</span><span class="lz-v">Thay đổi lên dev trước, chạy ổn rồi mới lên prod.</span></div>
</div>
<p>Giữ bảng này trong đầu. Ta sẽ chấm từng cách theo bốn dòng đó.</p>

<h3>Workspace: một bộ code, nhiều ngăn sổ</h3>
<p><strong>CLI workspace</strong> (không gian làm việc của dòng lệnh) cho một thư mục cấu hình giữ <em>nhiều state</em>. Bạn đổi qua lại bằng một lệnh. Mới <code>init</code> thì bạn đứng ở workspace tên <code>default</code>, và tài liệu ghi rằng không xoá được nó. Trong code, <code>terraform.workspace</code> cho biết tên ngăn đang mở.</p>
<p>Tệp <code>ws/main.tf</code>. Mỗi <code>terraform_data</code> (tài nguyên dựng sẵn, chỉ ghi vào state) đóng thế một thứ thật:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

locals {
  env = terraform.workspace

  size = {
    dev  = { replicas = 1, memory_mb = 512 }
    prod = { replicas = 2, memory_mb = 1024 }
  }
}

variable "db_password" {
  type      = string
  sensitive = true
}

# Đóng thế cho máy chủ ứng dụng của một môi trường.
resource "terraform_data" "api" {
  input = {
    name      = "labflow-&#36;{local.env}-api"
    replicas  = local.size[local.env].replicas
    memory_mb = local.size[local.env].memory_mb
  }
}

# Đóng thế cho cơ sở dữ liệu của một môi trường.
resource "terraform_data" "db" {
  input = {
    name     = "labflow-&#36;{local.env}-db"
    password = var.db_password
  }
}</code></pre>
<h3>Chạy thử (1): tạo dev và prod bằng workspace</h3>
<p>Đặt mật khẩu giả qua biến môi trường rồi tạo hai ngăn:</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/ws
terraform init
export TF_VAR_db_password=lab-only-DEV-pass
terraform workspace new dev
terraform apply          <span class="tok-comment"># đọc plan, gõ yes</span>
export TF_VAR_db_password=lab-only-PROD-pass
terraform workspace new prod
terraform apply
terraform workspace list</code></pre>
<p>Máy soạn chạy kèm <code>-auto-approve</code> nên không thấy câu hỏi <code>yes</code>:</p>
<div class="out">$ terraform workspace new dev
Created and switched to workspace "dev"!
…
  # terraform_data.api will be created
  + resource "terraform_data" "api" {
      + id     = (known after apply)
      + input  = {
          + memory_mb = 512
          + name      = "labflow-dev-api"
          + replicas  = 1
        }
      + output = (known after apply)
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ terraform workspace new prod
…
          + memory_mb = 1024
          + name      = "labflow-prod-api"
          + replicas  = 2
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ terraform workspace list
default
  dev
* prod</div>
<p>Dấu <code>*</code> cho biết bạn đang đứng ở <code>prod</code>. Giờ xem sổ nằm đâu:</p>
<pre><code class="language-bash">find . -name terraform.tfstate
cat .terraform/environment</code></pre>
<div class="out">$ find . -name terraform.tfstate
./terraform.tfstate.d/prod/terraform.tfstate
./terraform.tfstate.d/dev/terraform.tfstate
$ cat .terraform/environment
prod</div>
<p>Hai tệp state nằm trong <code>terraform.tfstate.d/</code>. "Tôi đang ở ngăn nào" chỉ là một chữ trong tệp <code>.terraform/environment</code> trên máy bạn (đây là chi tiết thấy được ở 1.5.7). Thư mục <code>.terraform</code> không được commit vào Git. Vì vậy <strong>không ai review PR nhìn được bạn đang ở ngăn nào</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Code</span><span class="lz-t">Một thư mục</span><span class="lz-d">Một bộ tệp .tf, một khối backend.</span></div>
<div class="lz-step"><span class="lz-k">Công tắc ẩn</span><span class="lz-t">Workspace đang chọn</span><span class="lz-d">Nhớ trên máy từng người, hoặc lấy từ biến TF_WORKSPACE.</span></div>
<div class="lz-step"><span class="lz-k">Sổ</span><span class="lz-t">Cùng một backend</span><span class="lz-d">Cục bộ: terraform.tfstate.d/TÊN/. Backend s3: env:/TÊN/KEY.</span></div>
</div>
<p>Với backend <code>s3</code>, theo tài liệu, ngăn <code>default</code> nằm đúng ở <code>key</code>, còn ngăn khác nằm ở <code>env:/TÊN/KEY</code>; tiền tố <code>env:</code> đổi được bằng <code>workspace_key_prefix</code>. Tất cả vẫn trong <strong>một bucket</strong> (thùng chứa tệp trên kho đối tượng).</p>
<p>Đừng lẫn với "workspace" của HCP Terraform (dịch vụ chạy Terraform của HashiCorp) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>. Tài liệu nói hai thứ khác hẳn nhau: workspace trên HCP có cấu hình riêng và hoạt động như những thư mục làm việc riêng.</p>

<h3>Vì sao workspace dễ nhầm prod</h3>
<p>Vấn đề giống một cái remote điều khiển hai TV mà đèn báo chọn TV nằm ở mặt sau. Câu lệnh <code>terraform apply</code> gõ y hệt nhau ở dev và prod. Bốn tình huống thật sự chạy:</p>
<p><strong>Một — quên chọn.</strong> Quay về <code>default</code> rồi plan:</p>
<pre><code class="language-bash">terraform workspace select default
terraform plan</code></pre>
<div class="out">$ terraform workspace show
default
$ terraform plan
Error: Invalid index

  on main.tf line 23, in resource "terraform_data" "api":
  23:     replicas  = local.size[local.env].replicas
    ├────────────────
    │ local.env is "default"
    │ local.size is object with 2 attributes
…
[exit 1]</div>
<p>Lần này may: code tra bảng <code>local.size</code>, không có khoá <code>default</code> nên dừng. Nếu code chỉ ghép tên vào chuỗi, Terraform sẽ vui vẻ dựng thêm một bản thứ ba tên <code>labflow-default-…</code>.</p>
<p><strong>Hai — tưởng đang ở dev.</strong> Bạn muốn dọn dev cuối ngày, nhưng ngăn đang mở là prod:</p>
<pre><code class="language-bash">terraform workspace select prod
terraform destroy        <span class="tok-comment"># gõ no ở câu hỏi cuối</span></code></pre>
<div class="out">…
  # terraform_data.db will be destroyed
  - resource "terraform_data" "db" {
      - id     = "806aefbc-9cc5-3738-824f-dfdbdbed9e00" -&gt; null
      - input  = {
          - name     = "labflow-prod-db"
          - password = (sensitive value)
        } -&gt; null
      - output = {
          - name     = "labflow-prod-db"
          - password = "lab-only-PROD-pass"
        } -&gt; null
    }

Plan: 0 to add, 0 to change, 2 to destroy.

Do you really want to destroy all resources in workspace "prod"?
  Terraform will destroy all your managed infrastructure, as shown above.
  There is no undo. Only 'yes' will be accepted to confirm.

  Enter a value: 
Destroy cancelled.
[exit 1]</div>
<p>Terraform <em>có</em> nói <code>in workspace "prod"</code> trong câu hỏi. Đó là cơ hội cuối, và nó biến mất khi ai đó thêm <code>-auto-approve</code>. Để ý thêm một điều ngoài dự tính: ở lần chạy 1.5.7 này, phần <code>output</code> của <code>terraform_data</code> in mật khẩu giả ra rõ ràng, dù biến đã đánh dấu <code>sensitive</code>. Đừng coi <code>sensitive</code> là lá chắn (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>).</p>
<p><strong>Ba — biến môi trường bỏ quên.</strong> <code>TF_WORKSPACE</code> chọn ngăn thay cho lệnh <code>select</code>. Tài liệu khuyên chỉ dùng nó khi chạy không người (CI), vì ở shell cá nhân rất dễ quên là đã đặt:</p>
<pre><code class="language-bash">export TF_WORKSPACE=prod
terraform workspace show
terraform workspace select dev
unset TF_WORKSPACE</code></pre>
<div class="out">$ export TF_WORKSPACE=prod
$ terraform workspace show
prod
$ terraform workspace select dev
The selected workspace is currently overridden using the TF_WORKSPACE
environment variable.

To select a new workspace, either update this environment variable or unset
it and then run this command again.
[exit 1]</div>
<p><strong>Bốn — xoá cả cuốn sổ.</strong> Terraform từ chối xoá một ngăn còn tài nguyên:</p>
<pre><code class="language-bash">terraform workspace select dev   <span class="tok-comment"># không xoá được ngăn đang đứng</span>
terraform workspace delete prod</code></pre>
<div class="out">$ terraform workspace delete prod
╷
│ Error: Workspace is not empty
│ 
│ Workspace "prod" is currently tracking the following resource instances:
│   - terraform_data.api
│   - terraform_data.db
│ 
│ Deleting this workspace would cause Terraform to lose track of any
│ associated remote objects, which would then require you to delete them
│ manually outside of Terraform. You should destroy these objects with
│ Terraform before deleting the workspace.
│ 
│ If you want to delete this workspace anyway, and have Terraform forget
│ about these managed objects, use the -force option to disable this safety
│ check.
╵
[exit 1]</div>
<p>Thông báo gợi ý <code>-force</code>. Đọc kỹ: <code>-force</code> <strong>không xoá hạ tầng</strong>, nó vứt sổ. Máy chủ, bucket vẫn chạy và vẫn tính tiền, nhưng Terraform không còn biết chúng là của bạn.</p>

<h3>Chạy thử (2): hai công tắc rời nhau, và cách khoá chúng lại</h3>
<p>Nhiều đội ghép workspace với <code>.tfvars</code>: <code>select prod</code> rồi <code>-var-file=prod.tfvars</code>. Đó là <strong>hai công tắc độc lập</strong>, không gì bắt chúng khớp nhau. Thư mục <code>ws-tfvars</code> có <code>main.tf</code>, <code>dev.tfvars</code>, <code>prod.tfvars</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "environment" {
  type = string
}

variable "replicas" {
  type = number
}

# Đóng thế cho máy chủ ứng dụng của một môi trường.
resource "terraform_data" "api" {
  input = {
    name     = "labflow-&#36;{var.environment}-api"
    replicas = var.replicas
  }
}</code></pre>
<pre><code class="language-text"># dev.tfvars
environment = "dev"
replicas    = 1

# prod.tfvars
environment = "prod"
replicas    = 3</code></pre>
<p>Chia hai khối trên vào đúng hai tệp. Apply mỗi cặp một lần, rồi đứng ở prod mà đưa nhầm tệp dev:</p>
<pre><code class="language-bash">cd ../ws-tfvars
terraform init
terraform workspace new dev  &amp;&amp; terraform apply -var-file=dev.tfvars
terraform workspace new prod &amp;&amp; terraform apply -var-file=prod.tfvars
terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">$ terraform workspace show
prod
…
  # terraform_data.api will be updated in-place
  ~ resource "terraform_data" "api" {
        id     = "3314d6ef-2390-e979-176d-f78e510e36d0"
      ~ input  = {
          ~ name     = "labflow-prod-api" -&gt; "labflow-dev-api"
          ~ replicas = 3 -&gt; 1
        }
      ~ output = {
          - name     = "labflow-prod-api"
          - replicas = 3
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Không lỗi, không cảnh báo. Dấu <code>~</code> (sửa tại chỗ) nói rằng prod sắp đổi tên thành dev và tụt từ 3 bản chạy xuống 1. Thêm một <strong>precondition</strong> (điều kiện tiên quyết — sai thì Terraform dừng) trong tệp <code>guard.tf</code>:</p>
<pre><code class="language-text"># Không chạy khi tệp biến và workspace không khớp nhau.
resource "terraform_data" "guard" {
  lifecycle {
    precondition {
      condition     = var.environment == terraform.workspace
      error_message = "Var file is for &#92;"&#36;{var.environment}&#92;" but the workspace is &#92;"&#36;{terraform.workspace}&#92;"."
    }
  }
}</code></pre>
<p>Chạy lại đúng lệnh sai đó, rồi lệnh đúng:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars
terraform apply -var-file=prod.tfvars</code></pre>
<div class="out">…
Error: Resource precondition failed

  on guard.tf line 5, in resource "terraform_data" "guard":
   5:       condition     = var.environment == terraform.workspace
    ├────────────────
    │ terraform.workspace is "prod"
    │ var.environment is "dev"

Var file is for "dev" but the workspace is "prod".
[exit 1]</div>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</div>
<p><strong>Chốt này có một lỗ lớn: nó không chặn lệnh xoá.</strong> Vẫn đứng ở <code>prod</code>, vẫn đưa nhầm tệp dev, nhưng lần này là <code>destroy</code> (đây là lab; <strong>đừng thử trên thứ thật</strong>):</p>
<pre><code class="language-bash">terraform workspace show
terraform destroy -auto-approve -var-file=dev.tfvars
terraform state list</code></pre>
<div class="out">$ terraform workspace show
prod
…
Plan: 0 to add, 0 to change, 2 to destroy.
…
Destroy complete! Resources: 2 destroyed.
[exit 0]
$ terraform state list
[exit 0]</div>
<p>Cả hai tài nguyên của prod bị xoá, không một dòng lỗi, và <code>state list</code> không còn gì. Trên bản chép tạm cùng 1.5.7, <code>terraform plan -destroy -var-file=dev.tfvars</code> cũng lập plan xoá mà không báo lỗi precondition.</p>
<div class="callout danger"><p><strong>precondition chỉ chặn plan/apply thường, KHÔNG chặn <code>terraform destroy</code>/<code>plan -destroy</code>; chống xoá nhầm prod phải dựa vào quyền và thư mục riêng.</strong></p></div>
<p>Làm xong, dựng lại prod của lab bằng <code>terraform apply -var-file=prod.tfvars</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "có workspace nên dev và prod đã tách hẳn".</strong> Chỉ tách <em>sổ</em>. Code, backend, và thường cả token vẫn chung; tên ngăn nằm trên máy người chạy. Chốt <code>precondition</code> chỉ bắt được cặp lệch nhau trong plan/apply thường, không bắt được người chọn nhầm <em>cả hai</em> thành prod. Và precondition chỉ chặn plan/apply thường, KHÔNG chặn <code>terraform destroy</code>/<code>plan -destroy</code>; chống xoá nhầm prod phải dựa vào quyền và thư mục riêng.</p></div>

<h3>Góc kẻ xấu: chung backend là chung chìa khoá</h3>
<p>Giả sử laptop của một thực tập sinh, người "chỉ được làm dev", bị lấy mất thông tin đăng nhập backend. Đang đứng ở ngăn dev:</p>
<pre><code class="language-bash">cd ../ws
terraform workspace select dev
terraform workspace show
jq -r '.resources[] | select(.name=="db") | .instances[0].attributes.input.value.password' &#92;
  terraform.tfstate.d/prod/terraform.tfstate</code></pre>
<div class="out">$ terraform workspace show
dev
$ jq -r '.resources[] | select(.name=="db") | .instances[0].attributes.input.value.password' terraform.tfstate.d/prod/terraform.tfstate
lab-only-PROD-pass</div>
<p>Mật khẩu prod giả đọc được ngay, vì state lưu dạng rõ. Ở bản cục bộ đây là quyền đọc tệp; ở backend chung là quyền đọc bucket. Tài liệu Terraform viết thẳng: workspace <strong>không phù hợp</strong> khi các lần triển khai cần thông tin đăng nhập và kiểm soát truy cập riêng. Phòng: prod có bucket riêng, token riêng, và chỉ ít người (hoặc chỉ CI) cầm.</p>
<p>cuongthai.com từng trả giá cho kiểu "môi trường tách nửa vời", dù không dính Terraform: ngày 10/10/2026, chạy test/dev ở máy cá nhân với <strong>khoá R2 thật</strong> làm rác test nằm trên bucket production, phải dọn tay 98 tệp. Cách sửa là "hộp cát" lưu trữ và email khi không phải production. Bài học y hệt: đổi tên môi trường chưa đủ, <em>chìa khoá</em> phải khác.</p>
<p>Chọn nhầm đích cũng không chỉ là chuyện của người mới. Ngày 31/01/2017, khi xử lý sự cố nhân bản, GitLab.com đã xoá nhầm dữ liệu trên máy cơ sở dữ liệu chính và ngừng nhiều giờ; theo postmortem của họ, một phần dữ liệu mất vĩnh viễn. Đó là thao tác tay, không phải Terraform. Điều rút ra: thứ nguy hiểm phải <em>trông khác</em> và <em>khó chạm hơn</em> thứ an toàn.</p>

<h3>Khi nào workspace lại hợp</h3>
<p>Workspace hợp khi các bản sao <strong>giống nhau, ngắn ngày, cùng quyền</strong>: ví dụ mỗi nhánh tính năng dựng một bản thử trong tài khoản thử, xong thì <code>destroy</code> rồi xoá ngăn. Tài liệu cũng nói workspace không thay cho việc chia hệ thống: mỗi phần nên có cấu hình và backend riêng (chia theo tầng học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">bài 5.4</a>).</p>

<h3>Mỗi môi trường một thư mục và một state</h3>
<p>Cách thứ hai: môi trường là <strong>thư mục</strong>. Phần chung nằm trong module. Thư mục môi trường rất mỏng, chỉ ghi "sổ ở đâu" và "giá trị gì".</p>
<pre><code class="language-text">envs/
  modules/app/main.tf     # phần chung: viết một lần
  live/dev/main.tf        # backend + giá trị của dev
  live/prod/main.tf       # backend + giá trị của prod
  state/                  # sổ cục bộ cho lab (thật thì là backend từ xa)
  tools/state-keys.mjs    # chốt kiểm tự viết</code></pre>
<p><code>modules/app/main.tf</code>:</p>
<pre><code class="language-text">variable "environment" {
  type = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be dev, staging or prod."
  }
}

variable "replicas" {
  type = number
}

# Đóng thế cho máy chủ ứng dụng.
resource "terraform_data" "api" {
  input = {
    name     = "labflow-&#36;{var.environment}-api"
    replicas = var.replicas
  }
}

# Đóng thế cho bucket tải lên: đổi tên là tạo bucket mới.
resource "terraform_data" "bucket" {
  triggers_replace = "labflow-&#36;{var.environment}-uploads"
  input            = "labflow-&#36;{var.environment}-uploads"
}

output "bucket_name" {
  value = terraform_data.bucket.output
}</code></pre>
<p><code>live/dev/main.tf</code> (tệp prod giống hệt, chỉ khác ba giá trị lát nữa <code>diff</code> sẽ chỉ ra):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../state/dev.tfstate"
  }
}

module "app" {
  source = "../../modules/app"

  environment = "dev"
  replicas    = 1
}

output "bucket_name" {
  value = module.app.bucket_name
}</code></pre>
<h3>Chạy thử (3): hai thư mục, hai sổ</h3>
<p><code>-chdir=</code> bảo Terraform làm việc trong thư mục khác. Nhờ vậy <em>tên môi trường nằm ngay trong câu lệnh</em>, trong lịch sử shell và trong log CI.</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/envs
terraform -chdir=live/dev init  &amp;&amp; terraform -chdir=live/dev apply
terraform -chdir=live/prod init &amp;&amp; terraform -chdir=live/prod apply</code></pre>
<div class="out">$ terraform -chdir=live/dev apply
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

bucket_name = "labflow-dev-uploads"
$ terraform -chdir=live/prod apply
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

bucket_name = "labflow-prod-uploads"</div>
<p>Chốt kiểm <code>tools/state-keys.mjs</code> đọc khối backend của từng thư mục và báo nếu hai nơi dùng chung sổ:</p>
<pre><code class="language-javascript">// In nơi mỗi môi trường cất state; báo lỗi khi hai nơi trùng nhau.
// Chỉ dùng cho lab backend local: so path/key, không hề nhìn tới bucket.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'live';
const seen = new Map();
let bad = 0;

for (const env of fs.readdirSync(root).sort()) {
  const code = fs.readFileSync(path.join(root, env, 'main.tf'), 'utf8');
  const found = code.match(/^&#92;s*(?:path|key)&#92;s*=&#92;s*"([^"]+)"/m);
  const place = found ? found[1] : '(no path or key written)';
  const owner = seen.get(place);
  console.log(&#96;&#36;{env.padEnd(8)} &#36;{place}&#36;{owner ? &#96;   &lt;-- SAME as &#36;{owner}&#96; : ''}&#96;);
  if (owner || !found) bad += 1;
  else seen.set(place, env);
}
console.log(bad ? &#96;FAIL: &#36;{bad} environment(s) without a private state&#96; : 'OK: every environment has its own state');
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">ls state
node tools/state-keys.mjs
diff live/dev/main.tf live/prod/main.tf</code></pre>
<div class="out">$ ls state
dev.tfstate
prod.tfstate
$ node tools/state-keys.mjs
dev      ../../state/dev.tfstate
prod     ../../state/prod.tfstate
OK: every environment has its own state
[exit 0]</div>
<div class="out">$ diff live/dev/main.tf live/prod/main.tf
5c5
&lt;     path = "../../state/dev.tfstate"
---
&gt;     path = "../../state/prod.tfstate"
12,13c12,13
&lt;   environment = "dev"
&lt;   replicas    = 1
---
&gt;   environment = "prod"
&gt;   replicas    = 3
[exit 1]</div>
<p><code>diff</code> chính là bảng "dev khác prod ở đâu". Người review đọc năm giây là hết. Nếu một ngày danh sách này dài bất thường, hai môi trường đang trôi xa nhau và thử ở dev không còn nói lên nhiều về prod.</p>

<h3>Chạy thử (4): sửa module một lần, đưa lên dev rồi mới prod</h3>
<p>Thêm dòng <code>healthz = "/healthz"</code> vào <code>input</code> của tài nguyên <code>api</code> trong module, ngay dưới <code>replicas</code>. Plan cả hai, apply <strong>chỉ dev</strong>, plan lại:</p>
<pre><code class="language-bash">terraform -chdir=live/dev plan
terraform -chdir=live/prod plan
terraform -chdir=live/dev apply
terraform -chdir=live/dev plan
terraform -chdir=live/prod plan</code></pre>
<p>Hai plan cuối trên máy soạn:</p>
<div class="out">$ terraform -chdir=live/dev plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/prod plan
…
  # module.app.terraform_data.api will be updated in-place
  ~ resource "terraform_data" "api" {
        id     = "47d5c5c1-4e79-0351-8585-5963228a3059"
      ~ input  = {
          + healthz  = "/healthz"
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Dev đã xong, prod đang "chờ". Nhưng chú ý: <code>source = "../../modules/app"</code> là đường dẫn cục bộ, nên prod <em>thấy ngay</em> thay đổi vừa merge. Ai apply prod vì một lý do khác sẽ kéo theo nó. Muốn prod đứng yên cho tới khi bạn quyết định, cho mỗi môi trường ghim module theo tag hoặc SHA như <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">bài 5.2</a>: dev lên <code>v1.3.0</code>, prod còn <code>v1.2.1</code>, nâng prod bằng một PR riêng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">PR đổi module</span><span class="lz-d">Kèm plan của dev.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Apply dev</span><span class="lz-d">Chạy thử, kiểm sức khoẻ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">PR đưa lên prod</span><span class="lz-d">Đổi ref; đọc plan prod riêng.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Duyệt, apply prod</span><span class="lz-d">Người khác duyệt.</span></div>
</div>

<h3>Chạy thử (5): chép thư mục mà quên đổi sổ</h3>
<p>Cách này cũng có cái bẫy của nó. Cần staging, bạn chép <code>live/dev</code> thành <code>live/staging</code>, sửa <code>environment</code>, và <strong>quên sửa dòng backend</strong>:</p>
<pre><code class="language-bash">cp -r live/dev live/staging
rm -rf live/staging/.terraform
<span class="tok-comment"># sửa live/staging/main.tf: environment = "staging" (cố ý không sửa path)</span>
terraform -chdir=live/staging init
terraform -chdir=live/staging plan</code></pre>
<div class="out">$ terraform -chdir=live/staging plan
module.app.terraform_data.bucket: Refreshing state... [id=cb262999-2eeb-de86-561c-5de27236cc01]
module.app.terraform_data.api: Refreshing state... [id=90a2be0f-40a8-d706-67fa-6284ed070844]
…
-/+ destroy and then create replacement
…
  # module.app.terraform_data.api will be updated in-place
  ~ resource "terraform_data" "api" {
        id     = "90a2be0f-40a8-d706-67fa-6284ed070844"
      ~ input  = {
          ~ name     = "labflow-dev-api" -&gt; "labflow-staging-api"
…
  # module.app.terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "cb262999-2eeb-de86-561c-5de27236cc01" -&gt; (known after apply)
      ~ input            = "labflow-dev-uploads" -&gt; "labflow-staging-uploads"
      ~ output           = "labflow-dev-uploads" -&gt; (known after apply)
      ~ triggers_replace = "labflow-dev-uploads" -&gt; "labflow-staging-uploads"
    }

Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ bucket_name = "labflow-dev-uploads" -&gt; (known after apply)</div>
<p>Bạn định <em>thêm</em> staging, plan lại định <em>biến dev thành staging</em>, và <code>-/+</code> nghĩa là xoá bucket của dev rồi tạo cái khác. Dấu hiệu nhận ra: môi trường mới mà plan không phải toàn <code>+</code>, và có dòng <code>Refreshing state...</code> dù chưa dựng gì. Chốt kiểm bắt được trước cả khi plan:</p>
<pre><code class="language-bash">node tools/state-keys.mjs</code></pre>
<div class="out">$ node tools/state-keys.mjs
dev      ../../state/dev.tfstate
prod     ../../state/prod.tfstate
staging  ../../state/dev.tfstate   &lt;-- SAME as dev
FAIL: 1 environment(s) without a private state
[exit 1]</div>
<p>Sửa <code>path</code> thành <code>../../state/staging.tfstate</code> rồi khởi tạo lại:</p>
<pre><code class="language-bash">terraform -chdir=live/staging init -reconfigure
terraform -chdir=live/staging plan
node tools/state-keys.mjs</code></pre>
<div class="out">…
Plan: 2 to add, 0 to change, 0 to destroy.
…
$ node tools/state-keys.mjs
dev      ../../state/dev.tfstate
prod     ../../state/prod.tfstate
staging  ../../state/staging.tfstate
OK: every environment has its own state
[exit 0]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn <code>-migrate-state</code> khi sửa lỗi chép thư mục.</strong> Khi bạn đổi cấu hình backend của một thư mục đã <code>init</code>, Terraform đòi chọn: <code>-migrate-state</code> chép sổ cũ sang chỗ mới, <code>-reconfigure</code> dùng chỗ mới mà không chép. Ở đây chỗ cũ là sổ <em>của dev</em>. Chép nó sang staging là staging nhận mình sở hữu tài nguyên dev. Cách tránh: dựng môi trường mới thì dùng <code>-reconfigure</code>; chuyển nhà cho chính sổ của mình mới dùng <code>-migrate-state</code>.</p></div>
<p>Script trên chỉ đọc được <code>path</code> hoặc <code>key</code> viết thẳng trong <code>main.tf</code>, không đọc tệp khác. <strong>Với mỗi môi trường một bucket, key trùng nhau là hợp lệ; script này chỉ dùng cho lab backend local, bản thật phải so cặp (bucket, key)</strong> (ví dụ ở mục ngay dưới). Nó minh hoạ ý "chốt CI rẻ tiền", không phải công cụ đầy đủ.</p>

<h3>Bản backend thật: mỗi môi trường một bucket</h3>
<p>Với Cloudflare R2 (cấu hình đã giải thích ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>), tệp của prod:</p>
<pre><code class="language-text"># live/prod/backend.tf (cần Terraform &gt;= 1.10 vì use_lockfile)
terraform {
  backend "s3" {
    bucket = "labflow-tfstate-prod" # bucket riêng cho prod
    key    = "app/terraform.tfstate"
    region = "auto"

    endpoints = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }

    use_lockfile   = true
    use_path_style = true

    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản R2; tệp mới qua <code>terraform fmt -check</code>, và 1.5.7 không biết <code>use_lockfile</code>) — trên máy bạn, cần thấy:</strong> sau <code>init</code> và <code>apply</code>, đối tượng <code>app/terraform.tfstate</code> nằm trong bucket prod; token của dev bị từ chối khi đọc bucket đó. Đạt khi: thử bằng token dev nhận lỗi quyền.</p></div>
<p>Khối <code>backend</code> <strong>không dùng được biến</strong>: tài liệu ghi nó không thể tham chiếu biến đầu vào, locals hay data. Vì vậy <code>key = "&#36;{var.environment}/..."</code> là không hợp lệ. Hai lối đi: viết thẳng trong từng thư mục (như trên), hoặc để khối backend thiếu giá trị (<em>partial configuration</em> — cấu hình một phần) và truyền <code>-backend-config=TỆP</code> lúc <code>init</code>. Lối sau gọn hơn, nhưng lại thêm một tham số có thể truyền nhầm.</p>

<p><strong>Đừng đem <code>state-keys.mjs</code> sang bố cục này.</strong> Hai môi trường cố ý dùng <em>cùng key</em> trong <em>hai bucket</em>. Địa chỉ đầy đủ của một sổ là cả cặp (bucket, key), giống hai căn hộ cùng số 101 ở hai toà nhà khác nhau:</p>
<table><thead><tr><th>Môi trường</th><th>bucket</th><th>key</th><th>Cùng một sổ?</th></tr></thead><tbody><tr><td>dev</td><td><code>labflow-tfstate-dev</code></td><td><code>app/terraform.tfstate</code></td><td>Không: khác bucket</td></tr><tr><td>prod</td><td><code>labflow-tfstate-prod</code></td><td><code>app/terraform.tfstate</code></td><td>Không: khác bucket</td></tr></tbody></table>
<p>Máy soạn thử viết hai khối backend như thế vào <code>buckets/dev/main.tf</code> và <code>buckets/prod/main.tf</code> (chỉ để script đọc, không <code>init</code>). Script báo lỗi oan:</p>
<pre><code class="language-bash">node tools/state-keys.mjs buckets</code></pre>
<div class="out">$ node tools/state-keys.mjs buckets
dev      app/terraform.tfstate
prod     app/terraform.tfstate   &lt;-- SAME as dev
FAIL: 1 environment(s) without a private state
[exit 1]</div>
<p>Còn nếu khối backend nằm ở <code>backend.tf</code> như trên, script không đọc tệp đó nên cũng không kiểm được gì. Bản kiểm cho backend thật phải đọc đúng tệp và so cả cặp (bucket, key).</p>

<h3>Chạy thử (6): chuyển prod từ workspace sang thư mục</h3>
<p>Prod đang chạy trong một workspace và bạn muốn đưa nó vào thư mục dùng module. Phải chuyển hai thứ: <em>cuốn sổ</em> sang backend mới, và <em>địa chỉ</em> trong sổ. Cấu hình phẳng ghi <code>terraform_data.api</code>; gọi qua module thì địa chỉ là <code>module.app.terraform_data.api</code>. Với Terraform, hai địa chỉ khác nhau là hai tài nguyên khác nhau.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu, chép sổ</div><div class="lz-nsub"><code>state pull</code> ở ngăn cũ, <code>state push</code> ở thư mục mới. Địa chỉ vẫn là kiểu cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đổi địa chỉ</div><div class="lz-nsub">Khai <code>moved</code> cho từng tài nguyên, tới khi plan không còn thêm, sửa, xoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gỡ khỏi ngăn cũ</div><div class="lz-nsub"><code>state rm</code> để chỉ còn một sổ quản mỗi tài nguyên.</div></div></div>
</div>
<p>Lab nhỏ trong <code>move/</code>. <code>move/old/main.tf</code> là cấu hình phẳng đang dùng workspace:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# Đóng thế cho máy chủ ứng dụng.
resource "terraform_data" "api" {
  input = {
    name     = "labflow-&#36;{terraform.workspace}-api"
    replicas = 3
  }
}

# Đóng thế cho bucket tải lên: đổi tên là tạo bucket mới.
resource "terraform_data" "bucket" {
  triggers_replace = "labflow-&#36;{terraform.workspace}-uploads"
  input            = "labflow-&#36;{terraform.workspace}-uploads"
}

output "bucket_name" {
  value = terraform_data.bucket.output
}</code></pre>
<p><code>move/new/main.tf</code> là thư mục mới, dùng lại module của <code>envs</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../state/prod.tfstate"
  }
}

module "app" {
  source = "../../envs/modules/app"

  environment = "prod"
  replicas    = 3
}

output "bucket_name" {
  value = module.app.bucket_name
}</code></pre>
<p><strong>Bước 1.</strong> Dựng prod kiểu cũ, chép sổ sang, rồi plan khi <em>chưa</em> khai gì thêm. Output dưới đây dùng module <em>chưa có</em> dòng <code>healthz</code> của Chạy thử (4); hãy tạm bỏ dòng đó, nếu không plan sẽ có thêm một thay đổi.</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/move/old
terraform init
terraform workspace new prod
terraform apply
terraform state pull &gt; ../backup-prod.tfstate   <span class="tok-comment"># bản sao lưu, chứa cả bí mật: đừng commit</span>
cd ../new
terraform init
terraform state push ../backup-prod.tfstate
terraform plan</code></pre>
<div class="out">$ terraform state pull &gt; ../backup-prod.tfstate
$ terraform state push ../backup-prod.tfstate
[exit 0]
…
  # terraform_data.api will be destroyed
  # (because terraform_data.api is not in configuration)
…
  # terraform_data.bucket will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # module.app.terraform_data.api will be created
…
  # module.app.terraform_data.bucket will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<p>Chép sổ xong vẫn <strong>chưa</strong> được <code>No changes</code>: Terraform đòi xoá 2 và tạo 2. Apply lúc này là xoá bucket prod. <strong>Plan còn dòng destroy thì dừng, không apply.</strong></p>
<p><strong>Bước 2.</strong> Thêm <code>move/new/moved.tf</code>, mỗi tài nguyên một khối. <code>moved</code> nói: "vẫn là vật đó, chỉ đổi địa chỉ".</p>
<pre><code class="language-text">moved {
  from = terraform_data.api
  to   = module.app.terraform_data.api
}

moved {
  from = terraform_data.bucket
  to   = module.app.terraform_data.bucket
}</code></pre>
<pre><code class="language-bash">terraform plan</code></pre>
<div class="out">…
  # terraform_data.api has moved to module.app.terraform_data.api
    resource "terraform_data" "api" {
        id     = "d30ca4db-daf1-0912-30d0-2f4351fcd8ed"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.bucket has moved to module.app.terraform_data.bucket
    resource "terraform_data" "bucket" {
        id               = "61ad86c9-9750-3240-fe92-f6b2c8fb7a26"
        # (3 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>Chỉ còn hai dòng <code>has moved to</code> và <code>0 to add, 0 to change, 0 to destroy</code>, ID giữ nguyên. Apply để ghi địa chỉ mới vào sổ, rồi plan lần nữa phải ra <code>No changes</code>. Cách khác là chạy cho từng tài nguyên <code>terraform state mv terraform_data.api module.app.terraform_data.api</code> (máy soạn chưa chạy cách này); <code>moved</code> hơn ở chỗ nằm trong code, review được.</p>
<pre><code class="language-bash">terraform apply
terraform plan</code></pre>
<div class="out">…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform plan
module.app.terraform_data.bucket: Refreshing state... [id=61ad86c9-9750-3240-fe92-f6b2c8fb7a26]
module.app.terraform_data.api: Refreshing state... [id=d30ca4db-daf1-0912-30d0-2f4351fcd8ed]

No changes. Your infrastructure matches the configuration.
…</div>
<p><strong>Bước 3.</strong> Lúc này <em>hai sổ</em> cùng nhận một bộ tài nguyên. Gỡ chúng khỏi ngăn cũ. <code>state rm</code> chỉ xoá dòng ghi trong sổ, không xoá tài nguyên.</p>
<pre><code class="language-bash">cd ../old
terraform workspace show                  <span class="tok-comment"># phải in ra prod trước khi gõ lệnh tiếp</span>
terraform state rm terraform_data.api terraform_data.bucket
terraform workspace select default
terraform workspace delete prod</code></pre>
<div class="out">$ terraform workspace show
prod
$ terraform state rm terraform_data.api terraform_data.bucket
Removed terraform_data.api
Removed terraform_data.bucket
Successfully removed 2 resource instance(s).
$ terraform workspace select default
Switched to workspace "default".
$ terraform workspace delete prod
Deleted workspace "prod"!
[exit 0]</div>
<div class="callout danger"><p><strong>Đừng "dọn" ngăn cũ bằng <code>terraform destroy</code>:</strong> nó xoá chính hạ tầng prod mà thư mục mới đang quản. Trong lúc chuyển, không ai được apply ở ngăn cũ. Ngăn cũ còn tài nguyên không có chỗ tương ứng (như <code>terraform_data.guard</code> ở Chạy thử 2) thì quyết định cho từng cái trước, chừng nào plan còn đòi xoá thì chưa apply.</p></div>

<h3>Terragrunt: viết phần lặp một lần</h3>
<p>Có 3 môi trường và 4 thành phần mỗi môi trường là 12 thư mục, 12 khối backend gần giống nhau. <strong>Terragrunt</strong> là công cụ <em>bọc ngoài</em> Terraform/OpenTofu, do Gruntwork phát triển, giấy phép MIT. Nó không thay Terraform: nó sinh tệp cấu hình rồi gọi Terraform hộ bạn. Hình dung như mẫu đơn in sẵn: phần giống nhau đã in, mỗi người chỉ điền chỗ trống.</p>
<p>Ngày 08/12/2026, trang phát hành ghi bản mới nhất là 1.2.4; kiểm lại trang đó trước khi cài. Nếu bạn không chỉ định, theo tài liệu nó dùng <code>tofu</code> khi có trên <code>PATH</code>, không thì dùng <code>terraform</code>; đặt <code>TG_TF_PATH</code> hoặc <code>terraform_binary</code> để chọn rõ.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Unit (đơn vị)</span><span class="v">Một thư mục có <code>terragrunt.hcl</code>: một mảnh hạ tầng, một state.</span></div>
<div class="kv"><span class="k">Stack (chồng đơn vị)</span><span class="v">Một nhóm unit được quản chung.</span></div>
<div class="kv"><span class="k">root.hcl</span><span class="v">Tệp chứa phần chung. Tài liệu khuyên đừng đặt tên nó là <code>terragrunt.hcl</code>.</span></div>
<div class="kv"><span class="k">include (kéo vào)</span><span class="v">Unit mượn nội dung của <code>root.hcl</code>.</span></div>
</div>
<pre><code class="language-text">tg/
  root.hcl                    # khai backend một lần
  modules/app/main.tf         # chép từ envs/modules/app/main.tf
  modules/dns/main.tf
  live/dev/app/terragrunt.hcl
  live/dev/dns/terragrunt.hcl
  live/prod/app/terragrunt.hcl
  live/prod/dns/terragrunt.hcl
  tools/preview.mjs</code></pre>
<p><code>root.hcl</code> (ở lab dùng backend <code>local</code> để bạn thử không cần cloud):</p>
<pre><code class="language-text"># Dùng chung cho mọi unit. Đừng đặt tên tệp này là terragrunt.hcl.
remote_state {
  backend = "local"

  generate = {
    path      = "backend.tf"
    if_exists = "overwrite_terragrunt"
  }

  config = {
    path = "&#36;{get_parent_terragrunt_dir()}/state/&#36;{path_relative_to_include()}/terraform.tfstate"
  }
}</code></pre>
<p><code>live/dev/app/terragrunt.hcl</code> (bản prod đổi <code>environment = "prod"</code>, <code>replicas = 3</code>):</p>
<pre><code class="language-text">include "root" {
  path = find_in_parent_folders("root.hcl")
}

terraform {
  source = "../../../modules//app"
}

inputs = {
  environment = "dev"
  replicas    = 1
}</code></pre>
<p><code>live/dev/dns/terragrunt.hcl</code> (bản prod giống hệt), và <code>modules/dns/main.tf</code>:</p>
<pre><code class="language-text">include "root" {
  path = find_in_parent_folders("root.hcl")
}

terraform {
  source = "../../../modules//dns"
}

dependency "app" {
  config_path = "../app"

  mock_outputs = {
    bucket_name = "mock-bucket"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

inputs = {
  bucket_name = dependency.app.outputs.bucket_name
}</code></pre>
<pre><code class="language-text">variable "bucket_name" {
  type = string
}

# Đóng thế cho bản ghi DNS trỏ tới bucket của môi trường này.
resource "terraform_data" "record" {
  input = "files -&gt; &#36;{var.bucket_name}"
}</code></pre>
<p>Đọc từng mảnh:</p>
<table><thead><tr><th>Viết</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>find_in_parent_folders("root.hcl")</code></td><td>Đi ngược lên các thư mục cha, tìm <code>root.hcl</code> gần nhất.</td></tr>
<tr><td><code>path_relative_to_include()</code></td><td>Đường từ thư mục của tệp được include tới thư mục unit, ví dụ <code>live/dev/app</code>.</td></tr>
<tr><td><code>get_parent_terragrunt_dir()</code></td><td>Thư mục chứa tệp được include.</td></tr>
<tr><td><code>generate</code> trong <code>remote_state</code></td><td>Terragrunt tự ghi <code>backend.tf</code>; module không cần khối backend.</td></tr>
<tr><td><code>dependency</code></td><td>Đọc output của unit khác qua <code>dependency.app.outputs...</code>.</td></tr>
<tr><td><code>mock_outputs</code></td><td>Giá trị giả dùng cho <code>validate</code>/<code>plan</code> khi unit kia chưa từng apply.</td></tr>
<tr><td><code>//</code> trong <code>source</code></td><td>Tải phần trước <code>//</code>, chạy ở thư mục con sau nó (cũng nhận Git URL kèm <code>?ref=</code>).</td></tr>
</tbody></table>
<p>Điểm hay nhất: vì key state được <strong>tính từ đường dẫn thư mục</strong>, chép thư mục thì key tự đổi. Cái bẫy ở Chạy thử (5) mất đất sống. Máy soạn không có Terragrunt, nên đây là script <em>mô phỏng</em> đúng hai quy tắc (đường dẫn state và thứ tự phụ thuộc):</p>
<pre><code class="language-javascript">// MÔ PHỎNG hai quy tắc của Terragrunt để thấy được mà chưa cần cài.
// path_relative_to_include(): đường từ thư mục của tệp được include tới thư mục unit.
// dependency "x" { config_path }: unit này chạy sau unit x.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? '.';
const rootHcl = fs.readFileSync(path.join(root, 'root.hcl'), 'utf8');
const template = rootHcl.match(/^&#92;s*path&#92;s*=&#92;s*"&#92;$&#92;{get_parent_terragrunt_dir&#92;(&#92;)&#92;}&#92;/(.+)"/m)[1];

console.log('MÔ PHỎNG (không phải Terragrunt thật) — quy tắc theo docs.terragrunt.com/reference/hcl/blocks/include/ và .../dependency/');
const units = fs.readdirSync(path.join(root, 'live'), { recursive: true })
  .filter((f) =&gt; f.endsWith('terragrunt.hcl'))
  .map((f) =&gt; path.join('live', path.dirname(f)))
  .sort();
for (const unit of units) {
  const code = fs.readFileSync(path.join(root, unit, 'terragrunt.hcl'), 'utf8');
  const state = template.replace('&#36;{path_relative_to_include()}', unit);
  const needs = [...code.matchAll(/config_path&#92;s*=&#92;s*"([^"]+)"/g)].map((m) =&gt; path.join(unit, m[1]));
  console.log(&#96;&#36;{unit}&#92;n  state: &#36;{state}&#36;{needs.length ? &#96;&#92;n  after: &#36;{needs.join(', ')}&#96; : ''}&#96;);
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/tg
node tools/preview.mjs</code></pre>
<div class="out">$ node tools/preview.mjs
MÔ PHỎNG (không phải Terragrunt thật) — quy tắc theo docs.terragrunt.com/reference/hcl/blocks/include/ và .../dependency/
live/dev/app
  state: state/live/dev/app/terraform.tfstate
live/dev/dns
  state: state/live/dev/dns/terraform.tfstate
  after: live/dev/app
live/prod/app
  state: state/live/prod/app/terraform.tfstate
live/prod/dns
  state: state/live/prod/dns/terraform.tfstate
  after: live/prod/app</div>
<p>Mô phỏng này bỏ qua gần như mọi thứ còn lại: không đọc HCL thật, không sinh <code>backend.tf</code>, không tải source, không chạy Terraform.</p>
<p>Lệnh thật, chạy trên máy bạn sau khi cài theo tài liệu:</p>
<pre><code class="language-bash">cd ~/iac-lab/moi-truong/tg/live/dev/app
terragrunt plan
terragrunt apply
cd ..                        <span class="tok-comment"># live/dev</span>
terragrunt run --all plan    <span class="tok-comment"># mọi unit bên dưới, theo thứ tự phụ thuộc</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Terragrunt; các tệp .hcl mới được kiểm định dạng bằng cách cho <code>terraform fmt</code> đọc bản sao, không được Terragrunt kiểm) — trên máy bạn, cần thấy:</strong> xuất hiện tệp state dưới <code>tg/state/live/dev/app/</code>; <code>run --all plan</code> ở <code>live/dev</code> xử lý <code>app</code> trước <code>dns</code>. Đạt khi: không unit prod nào xuất hiện trong lần chạy ở <code>live/dev</code>.</p></div>
<div class="callout danger"><p><strong><code>run --all apply</code> và <code>destroy</code>:</strong> theo tài liệu, Terragrunt tự thêm <code>-auto-approve</code> vì các unit dùng chung bàn phím; <code>--no-auto-approve</code> tắt hành vi đó. Về phạm vi của <code>run --all destroy</code>, tài liệu <strong>chưa nhất quán</strong> (đọc ngày 08/12/2026, trang <code>run</code>): hộp Danger nói nó xoá cả <em>các unit mà chúng phụ thuộc vào</em>, kể cả unit nằm ngoài thư mục hiện tại; còn mục cờ <code>--queue-exclude-external</code> nói unit ngoài nay đã bị loại sẵn và cờ này đã lỗi thời. Đừng tin vào "mặc định" nào: trước khi destroy, xem danh sách unit mà <em>đúng bản đang cài</em> đưa vào hàng đợi, ví dụ bằng <code>terragrunt --version</code> rồi <code>terragrunt run --all -- plan -destroy</code> (chưa chạy trong bài). Thấy unit ngoài ý định thì dừng. Với bản cũ, thêm <code>--queue-exclude-external</code> để loại unit ngoài. Chạy ở <code>live/</code> là chạm cả prod, nên giữ quyền prod tách riêng.</p></div>

<h3>Chọn cho đội nhỏ</h3>
<table><thead><tr><th>Tiêu chí</th><th>CLI workspace</th><th>Thư mục mỗi môi trường</th><th>Thư mục + Terragrunt</th></tr></thead><tbody>
<tr><td>State tách</td><td>Có, chung backend</td><td>Có, tự khai từng nơi</td><td>Có, key tính tự động</td></tr>
<tr><td>Quyền tách</td><td>Không phù hợp</td><td>Được: backend, token riêng</td><td>Được, cần cấu hình theo môi trường</td></tr>
<tr><td>Thấy mình đang ở đâu</td><td>Phải hỏi <code>workspace show</code></td><td>Đường dẫn</td><td>Đường dẫn</td></tr>
<tr><td>Dev khác phiên bản module với prod</td><td>Khó: chung code</td><td>Dễ</td><td>Dễ</td></tr>
<tr><td>Lặp code</td><td>Rất ít</td><td>Nhiều hơn</td><td>Ít</td></tr>
<tr><td>Phải học thêm</td><td>Vài lệnh</td><td>Gần như không</td><td>Một công cụ nữa</td></tr>
</tbody></table>
<p>Bảng trên so ba cách cùng chạy bằng CLI. Lời khuyên cho đội 2–5 người, làm đồ án hay sản phẩm nhỏ:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mặc định: thư mục mỗi môi trường + module chung</div><div class="lz-nsub">Dễ đọc, không cần công cụ thêm, người mới nhìn cây thư mục là hiểu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bản thử ngắn ngày, cùng quyền: workspace</div><div class="lz-nsub">Ví dụ bản xem trước cho một nhánh, trong tài khoản thử.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khi chép–dán backend đã gây lỗi hoặc số thư mục đã nhiều: cân nhắc Terragrunt</div><div class="lz-nsub">Thêm công cụ nghĩa là thêm thứ phải ghim phiên bản và dạy cho người mới.</div></div></div>
</div>
<p><strong>Còn cuongthai.com?</strong> Một VPS, Docker Compose và script deploy chạy tay. Chưa cần ba môi trường Terraform và càng chưa cần Terragrunt. Việc đáng làm trước là đúng thứ đã học từ vụ 10/10: môi trường không phải production không được cầm khoá thật. Khi bạn bắt đầu quản DNS, R2 bằng Terraform và muốn một zone hoặc bucket để thử, hai thư mục <code>live/dev</code>, <code>live/prod</code> là đủ.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Đang dùng workspace cho prod, muốn chuyển sang thư mục?</strong> Làm theo Chạy thử (6): sao lưu, chép state, khai <code>moved</code> (hoặc <code>state mv</code>) cho <em>từng</em> tài nguyên, plan còn dòng destroy thì dừng, cuối cùng gỡ state khỏi ngăn cũ. Chỉ <code>state pull/push</code> là chưa đủ. Xem thêm <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</li>
<li><strong>Prod cần tài nguyên dev không có (ví dụ luật WAF)?</strong> Viết thẳng trong <code>live/prod</code> hoặc cho module một biến bật/tắt. Đừng rải <code>terraform.workspace == "prod" ? 1 : 0</code> khắp nơi.</li>
<li><strong>Hai môi trường chung một thứ (ví dụ một zone DNS)?</strong> Thứ chung có state riêng của nó, môi trường chỉ đọc. Hai state cùng quản một tài nguyên thì chúng ghi đè lẫn nhau.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Dự án outsourcing thường giao cho bạn một repo người khác viết. Trước khi gõ <code>apply</code> trong tuần đầu:</p>
<ul>
<li>Tìm xem repo tách môi trường kiểu nào: có <code>live/</code>, <code>envs/</code> không; có <code>terraform.workspace</code> trong code không; có <code>terragrunt.hcl</code> không.</li>
<li>Đọc khối backend và hỏi: sổ prod ở đâu, ai đọc được.</li>
<li>Chạy <code>terraform workspace show</code> và kiểm bạn đang cầm thông tin đăng nhập nào.</li>
</ul>
<p>Nền nếp hay gặp: PR có plan của từng môi trường bị ảnh hưởng; prod apply từ CI có người duyệt, không từ laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">sẽ học kỹ ở bài 11.1</a>); token prod chỉ CI cầm; khách hàng có thể yêu cầu prod ở tài khoản cloud riêng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Workspace là gì?"</strong></p>
<p>Trả lời mẫu: "Nhiều state cho cùng một cấu hình và backend; đổi bằng <code>terraform workspace select</code>." Hỏi tiếp: "Vì sao dễ nhầm?" — lệnh giống hệt nhau, tên ngăn nằm trên máy. Lỗi hay gặp: "workspace là một bản sao code".</p>
<p><strong>2. (Intern/Fresher) "Bạn tách dev và prod thế nào?"</strong></p>
<p>Trả lời mẫu: "Module chung, mỗi môi trường một thư mục, một state, một bộ quyền." Hỏi tiếp: "Vì sao chỉ đổi <code>.tfvars</code> là chưa đủ?" — state không đổi nên Terraform sửa môi trường cũ. Lỗi hay gặp: quên nhắc quyền.</p>
<p><strong>3. (1–2 năm) "Khi nào workspace không phù hợp?"</strong></p>
<p>Trả lời mẫu: "Khi môi trường cần thông tin đăng nhập và kiểm soát truy cập riêng, hoặc để chia hệ thống thành phần." Hỏi tiếp: "Vì sao?" — các ngăn dùng chung backend. Lỗi hay gặp: "workspace không tách state".</p>
<p><strong>4. (3+ năm) "Đội muốn đưa Terragrunt vào. Bạn cân nhắc gì?"</strong></p>
<p>Trả lời mẫu: "Đau ở đâu: lặp backend, thứ tự phụ thuộc giữa nhiều state. Giá phải trả: thêm công cụ, thêm phiên bản, <code>run --all</code> mở rộng phạm vi nổ. Thử trên dev trước, giữ key state khi chuyển." Hỏi tiếp: "Vì sao <code>run --all apply</code> đáng sợ hơn?" — tự thêm <code>-auto-approve</code>. Lỗi hay gặp: "Terragrunt thay thế Terraform".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>ws-tfvars</code>, đứng ở <code>dev</code> (<code>terraform workspace select dev</code>) và chạy <code>terraform plan -var-file=prod.tfvars</code> khi đã có <code>guard.tf</code>.</li>
<li>Trong <code>envs</code>, đổi <code>replicas</code> ở <code>live/dev/main.tf</code> thành 2. Plan cả dev và prod.</li>
<li>Xoá thư mục <code>live/staging</code> nếu có, chép lại từ <code>live/dev</code> (bỏ <code>.terraform</code>), cố ý quên sửa <code>path</code>, chạy <code>node tools/state-keys.mjs</code>, rồi sửa cho tới khi nó báo <code>OK</code>. <strong>Đừng apply</strong> khi còn <code>FAIL</code>.</li>
<li>Trong <code>tg</code>, thêm <code>live/staging/app</code> và <code>live/staging/dns</code> bằng cách chép từ dev, chỉ sửa <code>environment</code>. Chạy <code>node tools/preview.mjs</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 báo <code>Resource precondition failed</code>; bước 2 plan dev có dòng <code>replicas = 1 -&gt; 2</code>, còn plan prod không có dòng <code>replicas</code> nào đổi (prod vẫn có thể còn <code>healthz</code> đang chờ từ Chạy thử 4); bước 3 kết thúc bằng <code>OK: every environment has its own state</code>; bước 4 in thêm:</p></div>
<div class="out">…
live/staging/app
  state: state/live/staging/app/terraform.tfstate
live/staging/dns
  state: state/live/staging/dns/terraform.tfstate
  after: live/staging/app</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Environment (môi trường)</span><span class="v">Một bản chạy riêng của cùng hệ thống: dev, staging, prod.</span></div>
<div class="kv"><span class="k">CLI workspace (ngăn state)</span><span class="v">Nhiều state cho một thư mục cấu hình, chung backend.</span></div>
<div class="kv"><span class="k">Backend (nơi cất state)</span><span class="v">Cục bộ hoặc từ xa; không dùng được biến trong khối khai.</span></div>
<div class="kv"><span class="k">Precondition (điều kiện tiên quyết)</span><span class="v">Điều phải đúng, sai thì Terraform dừng.</span></div>
<div class="kv"><span class="k">Promotion (thăng cấp)</span><span class="v">Đưa cùng một thay đổi từ dev lên prod theo bước.</span></div>
<div class="kv"><span class="k">Unit (đơn vị Terragrunt)</span><span class="v">Thư mục có <code>terragrunt.hcl</code>, một state.</span></div>
<div class="kv"><span class="k">Blast radius (phạm vi ảnh hưởng)</span><span class="v">Một lệnh sai thì hỏng được tới đâu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tách môi trường là tách state, giá trị, quyền và phiên bản code, không chỉ tách tên.</li>
<li>Workspace tách sổ nhưng chung backend; tên ngăn nằm ngoài code và ngoài PR.</li>
<li>Mỗi môi trường một thư mục làm tên môi trường hiện ra trong đường dẫn và câu lệnh.</li>
<li>Chép thư mục phải đổi nơi cất state (bản thật: cặp bucket và key); plan của môi trường mới mà không toàn <code>+</code> thì dừng lại.</li>
<li>Terragrunt tính key từ đường dẫn và giảm lặp, đổi lại thêm công cụ; <code>run --all</code> tự đồng ý.</li>
<li>Đội nhỏ: bắt đầu bằng thư mục và module, thêm công cụ khi nỗi đau đã có thật.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/workspaces" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">Terraform — Managing workspaces</span><span class="lc-sub">Đọc mục khi nào không nên dùng nhiều workspace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/workspaces" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform — State: Workspaces</span><span class="lc-sub">terraform.workspace và cảnh báo về quyền truy cập.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Terraform — Backend configuration</span><span class="lc-sub">Partial configuration và vì sao không dùng được biến.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform — Backend s3</span><span class="lc-sub">workspace_key_prefix, use_lockfile.</span></span>
</a>
<a class="link-card" href="https://docs.terragrunt.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terragrunt — Quick Start</span><span class="lc-sub">Unit, stack, ví dụ đầu tiên.</span></span>
</a>
<a class="link-card" href="https://docs.terragrunt.com/reference/hcl/blocks/include/" target="_blank" rel="noopener">
  <span class="lc-ico">🧷</span>
  <span class="lc-body"><span class="lc-title">Terragrunt — include block</span><span class="lc-sub">root.hcl, remote_state, path_relative_to_include.</span></span>
</a>
<a class="link-card" href="https://docs.terragrunt.com/reference/cli/commands/run/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Terragrunt — run command</span><span class="lc-sub">run --all, auto-approve, cảnh báo destroy.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố 31/01/2017</span><span class="lc-sub">Đọc cách một thao tác nhắm nhầm máy diễn ra.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Structuring a real repository and limiting blast radius|||5.4 — Cấu trúc một repo thật và giới hạn phạm vi ảnh hưởng",
      slug: "iac-5-4-cau-truc",
      type: "LESSON",
      isFreePreview: true,
      description: "Tách state theo tầng mạng/DNS, dữ liệu, ứng dụng để plan nhỏ dễ review, nhận ra phụ thuộc giữa các state và phân quyền apply theo tầng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Repository structure and blast radius</span>
<h2>Split the infrastructure into small ledgers so that one wrong command can only break one corner</h2>
<p class="lead">This lesson answers: how should a real Terraform repository divide folders and <strong>state</strong> (the record of the resources Terraform manages), so that changing the application never hits the database by accident? You will split three layers (network/DNS, data, application), read small plans, cause three failures between layers yourself, and decide who may apply which layer.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4</a>: branch protection, and a <code>CODEOWNERS</code> file that names who must review. ↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>: an environment puts a human in front of a dangerous job. This lesson only reuses both to give permissions per infrastructure layer.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform, Git, Node 22 or later (the small tools here are <code>.mjs</code> files), and the "one folder and one state per environment" idea from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a>. No network and no cloud account. Output comes from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine, macOS arm64; paths are replaced with <code>/home/you/iac-lab</code>, long parts are cut with <code>…</code>, and your IDs will differ. On Windows run the <code>bash</code> commands in Git Bash or WSL. Work inside <code>iac-lab/cau-truc</code> (Vietnamese for "structure").</p>

<h3>Blast radius: how far one wrong command can reach</h3>
<p><strong>Blast radius</strong> is everything one run <em>could</em> damage, not what you <em>meant</em> to change. With Terraform its upper limit is fairly clear: every resource recorded in the <strong>state</strong> (the ledger of "what is mine") you are standing in, plus whatever your login credentials can reach.</p>
<p>Picture a house with a single main breaker: a short in a kitchen socket blacks out everything, including the fridge that keeps the medicine cold. With one breaker per area, a broken kitchen darkens only the kitchen. Splitting state is adding breakers.</p>

<h3>Try it 1: one ledger for everything</h3>
<p>Each <code>terraform_data</code> (a built-in resource that only writes to state) stands in for a real object. Save as <code>cau-truc/mot-cuc/main.tf</code> (<code>mot-cuc</code> means "one lump"):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image_tag" {
  type    = string
  default = "v1"
}

variable "project" {
  type    = string
  default = "labflow"
}

# Network and DNS: changes rarely.
resource "terraform_data" "dns" {
  for_each = toset(["@", "www", "api", "cdn"])
  input    = "&#36;{each.key} -&gt; 203.0.113.10"
}

resource "terraform_data" "firewall" {
  input = "allow 22, 80, 443"
}

# Data: a mistake here loses things that cannot be rebuilt from code.
resource "terraform_data" "uploads" {
  triggers_replace = "&#36;{var.project}-uploads"
}

resource "terraform_data" "database" {
  triggers_replace = "&#36;{var.project}-db"
}

resource "terraform_data" "backups" {
  triggers_replace = "&#36;{var.project}-backups"
}

# Application: changes many times a day.
resource "terraform_data" "app" {
  for_each = toset(["api", "web", "worker"])
  input    = "&#36;{var.project}-&#36;{each.key}:&#36;{var.image_tag}"
}</code></pre>
<p><code>triggers_replace</code> means: change this value and the resource is destroyed and created again, like renaming a real bucket.</p>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc/mot-cuc
terraform init
terraform apply          <span class="tok-comment"># read the plan, then type yes</span>
terraform state list</code></pre>
<div class="out">$ terraform apply
…
Apply complete! Resources: 11 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.app["api"]
terraform_data.app["web"]
terraform_data.app["worker"]
terraform_data.backups
terraform_data.database
terraform_data.dns["@"]
terraform_data.dns["api"]
terraform_data.dns["cdn"]
terraform_data.dns["www"]
terraform_data.firewall
terraform_data.uploads</div>
<p>Eleven resources share one ledger. Now the daily job: change the application version.</p>
<pre><code class="language-bash">terraform plan -var=image_tag=v2</code></pre>
<div class="out">$ terraform plan -var=image_tag=v2
terraform_data.uploads: Refreshing state... [id=64fde997-5d20-64b1-efb7-645a1e2cd58d]
terraform_data.app["web"]: Refreshing state... [id=fe11be89-4ef1-a152-6eb4-3ba872ee32f9]
terraform_data.firewall: Refreshing state... [id=93602c33-92d9-3fdf-a054-379dce350f1c]
terraform_data.database: Refreshing state... [id=999a9111-fbfd-8074-451a-8b5f85ceb86e]
terraform_data.backups: Refreshing state... [id=2c3e1a70-eaff-14b4-998f-747a2d799b35]
terraform_data.app["worker"]: Refreshing state... [id=8189abc0-592d-3b66-a59c-0144d7546563]
terraform_data.app["api"]: Refreshing state... [id=5bfac6f7-bd85-cb82-7887-5e07883b6d99]
terraform_data.dns["cdn"]: Refreshing state... [id=147dc726-1abb-8266-4ee4-292f179bf7d8]
terraform_data.dns["@"]: Refreshing state... [id=f87e250b-b5c3-36a8-0e3b-6c084c679c36]
terraform_data.dns["api"]: Refreshing state... [id=969f4c81-4b99-7f79-60c5-e740090f9661]
terraform_data.dns["www"]: Refreshing state... [id=21940611-61b8-306d-a975-b9c8c6379570]

Terraform used the selected providers to generate the following execution
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p>Only 3 changes, it looks safe. But to produce that plan Terraform re-read <em>all 11</em> objects (the <code>Refreshing state...</code> lines). On real infrastructure each line is an API call, and your key needs rights on both DNS and the database. And what if somebody types <code>destroy</code> in this folder?</p>
<pre><code class="language-bash">terraform plan -destroy  <span class="tok-comment"># preview only, deletes nothing</span></code></pre>
<div class="out">$ terraform plan -destroy
…
  # terraform_data.database will be destroyed
  - resource "terraform_data" "database" {
      - id               = "999a9111-fbfd-8074-451a-8b5f85ceb86e" -&gt; null
      - triggers_replace = "labflow-db" -&gt; null
…
Plan: 0 to add, 0 to change, 11 to destroy.</div>
<p>Eleven objects. And far more common than <code>destroy</code>: a harmless-looking variable changed in the same PR (pull request, a proposal to merge a change).</p>
<pre><code class="language-bash">terraform plan -var=image_tag=v2 -var=project=labflow2</code></pre>
<div class="out">$ terraform plan -var=image_tag=v2 -var=project=labflow2
…
  # terraform_data.app["worker"] will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "8189abc0-592d-3b66-a59c-0144d7546563"
      ~ input  = "labflow-worker:v1" -&gt; "labflow2-worker:v2"
      ~ output = "labflow-worker:v1" -&gt; (known after apply)
…
  # terraform_data.database must be replaced
-/+ resource "terraform_data" "database" {
      ~ id               = "999a9111-fbfd-8074-451a-8b5f85ceb86e" -&gt; (known after apply)
      ~ triggers_replace = "labflow-db" -&gt; "labflow2-db"
…
Plan: 3 to add, 3 to change, 3 to destroy.</div>
<p><code>-/+</code> means destroy then create. The database replacement sits <em>mixed in</em> with the familiar application lines. A reviewer who skims the first three <code>~</code> lines can easily approve.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Intent</span><span class="lz-t">Change the image</span><span class="lz-d">The author only thinks of 3 containers.</span></div>
<div class="lz-step"><span class="lz-k">Real reach</span><span class="lz-t">The whole ledger</span><span class="lz-d">The plan reads 11 resources; apply may change all 11.</span></div>
<div class="lz-step"><span class="lz-k">Possible result</span><span class="lz-t">Data loss</span><span class="lz-d">Things code cannot rebuild travel with things that change daily.</span></div>
</div>

<h3>-target is not a breaker</h3>
<p>The first reflex is "just apply the application part" with <code>-target</code> (aim at one resource address only):</p>
<pre><code class="language-bash">terraform plan -var=image_tag=v2 -var=project=labflow2 -target=terraform_data.app</code></pre>
<div class="out">$ terraform plan -var=image_tag=v2 -var=project=labflow2 -target=terraform_data.app
…
Plan: 0 to add, 3 to change, 0 to destroy.

Warning: Resource targeting is in effect

You are creating a plan with the -target option, which means that the result
of this plan may not represent all of the changes requested by the current
configuration.

The -target option is not for routine use, and is provided only for
exceptional situations such as recovering from errors or mistakes, or when
Terraform specifically suggests to use it as part of an error message.</div>
<p>The three data-layer replacements (<code>uploads</code>, <code>database</code>, <code>backups</code>) vanished from the plan, but the code still asks for them. The next full apply, yours or a colleague's, will do it. The warning itself and the documentation say <code>-target</code> is <strong>not for routine use</strong>; the documentation advises splitting a large configuration into several smaller ones. That is the rest of this lesson.</p>

<h3>Where to cut the layers</h3>
<p>A <strong>layer</strong> here is a group of resources with its own folder and state. Do not cut by technology to look tidy. Ask three questions: <em>How often does it change? What is lost if it goes wrong? Who should be allowed to change it?</em></p>
<table><thead><tr><th>Layer</th><th>Contains</th><th>Change rate</th><th>If it goes wrong</th><th>Who applies</th></tr></thead><tbody>
<tr><td><code>10-network</code></td><td>DNS zone, records, firewall, VPC (a private cloud network)</td><td>Rare</td><td>Nobody can reach the site</td><td>Platform team</td></tr>
<tr><td><code>20-data</code></td><td>Database, buckets, backup storage</td><td>Very rare</td><td>Data may be lost and cannot be rebuilt</td><td>Very few people, with approval</td></tr>
<tr><td><code>30-app</code></td><td>Servers or containers running the app, version settings</td><td>Often</td><td>The site errors; going back a version fixes it</td><td>Release owner</td></tr>
</tbody></table>
<p>The numbers 10, 20, 30 are this lesson's own convention (Terraform ignores them): lower numbers are built first and gaps leave room for more layers. One-way rule: an upper layer may read a lower one, a lower layer never reads an upper one.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">30-app</span><span class="lz-v">Changes a lot, quick to repair. Reads values from below.</span></div>
<div class="lz-layer"><span class="lz-k">20-data</span><span class="lz-v">Holds the most precious things. Has prevent_destroy. Publishes very few values.</span></div>
<div class="lz-layer"><span class="lz-k">10-network</span><span class="lz-v">The foundation. Built first, destroyed last.</span></div>
<div class="lz-layer"><span class="lz-k">bootstrap</span><span class="lz-v">The bucket that holds state itself. It must exist before any layer, so it is usually created once, separately, and documented.</span></div>
</div>
<div class="callout warn"><p><strong>Do not split too finely.</strong> Every extra state is one more <code>init</code>, one more permission to manage, one more ordering to remember. A team of 2–5 usually starts with two or three layers. One state per resource turns Terraform back into hand-run scripts.</p></div>

<h3>A real repository tree</h3>
<p>The first axis is the environment (lesson 5.3), the second is the layer. Each crossing is one <strong>root module</strong> (the folder you stand in to run Terraform) with one state:</p>
<div class="out">$ find . -type f
.github/CODEOWNERS
.github/workflows/apply-layer.yml
.gitignore
live/dev/30-app/main.tf
live/prod/10-network/main.tf
live/prod/20-data/main.tf
live/prod/30-app/main.tf
modules/record/main.tf
tools/affected.mjs
tools/layers.mjs
tools/owners.mjs
tools/plan-summary.mjs</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">modules/</div><div class="lz-nsub">Shared parts (lesson 5.1). No backend, never applied directly.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">live/&lt;environment&gt;/&lt;layer&gt;/</div><div class="lz-nsub">The path says what you are touching and where. One state per folder.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">tools/ and .github/</div><div class="lz-nsub">Checks, reviewers, pipeline. Whoever edits them edits the rules, so they need review too.</div></div></div>
</div>
<p>The lab's <code>live/dev</code> only has <code>30-app</code> to stay short; a real project has every layer. Ansible playbooks from chapters 7–8 usually get their own folder next to <code>live/</code>. Per the Terraform style guide: <strong>commit</strong> <code>.terraform.lock.hcl</code> (it pins provider versions); <strong>do not commit</strong> state, the <code>.terraform/</code> folder, saved plan files, or <code>.tfvars</code> files with secrets. The lab's built-in provider creates no lock file, so the tree above has none.</p>

<p>The lab's <code>repo/.gitignore</code> (with <code>/state/</code> added because the lab keeps local state there):</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
plan.bin
/state/</code></pre>

<h3>Try it 2: three layers, three ledgers</h3>
<p>A tiny module, <code>repo/modules/record/main.tf</code>, stands in for one DNS record:</p>
<pre><code class="language-text">variable "name" {
  type = string
}

variable "target" {
  type = string
}

# Stand-in for one DNS record.
resource "terraform_data" "this" {
  input = "&#36;{var.name} -&gt; &#36;{var.target}"
}</code></pre>
<p><code>repo/live/prod/10-network/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/prod-network.tfstate"
  }
}

module "dns" {
  source   = "../../../modules/record"
  for_each = toset(["@", "www", "api", "cdn"])

  name   = each.key
  target = "203.0.113.10"
}

resource "terraform_data" "firewall" {
  input = "allow 22, 80, 443"
}

output "server_ip" {
  value = "203.0.113.10" # documentation address, not a real server
}</code></pre>
<p><code>repo/live/prod/20-data/main.tf</code>. The <code>prevent_destroy</code> catch is from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/prod-data.tfstate"
  }
}

resource "terraform_data" "uploads" {
  triggers_replace = "labflow-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "database" {
  triggers_replace = "labflow-db"

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "backups" {
  triggers_replace = "labflow-backups"
}

# The only things upper layers may rely on. No passwords here.
output "uploads_bucket" {
  value = "labflow-uploads"
}

output "database_host" {
  value = "db.internal:5432"
}</code></pre>
<p><code>repo/live/prod/30-app/main.tf</code>. <code>terraform_remote_state</code> reads the <strong>outputs</strong> (published values) from another configuration's state:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/prod-app.tfstate"
  }
}

variable "image_tag" {
  type    = string
  default = "v1"
}

data "terraform_remote_state" "data" {
  backend = "local"
  config = {
    path = "../../../state/prod-data.tfstate"
  }
}

resource "terraform_data" "app" {
  for_each = toset(["api", "web", "worker"])

  input = {
    image    = "labflow-&#36;{each.key}:&#36;{var.image_tag}"
    database = data.terraform_remote_state.data.outputs.database_host
    bucket   = data.terraform_remote_state.data.outputs.uploads_bucket
  }
}</code></pre>
<p>Add <code>repo/live/dev/30-app/main.tf</code>, which also uses the <code>record</code> module:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/dev-app.tfstate"
  }
}

module "dns" {
  source = "../../../modules/record"

  name   = "dev"
  target = "203.0.113.20"
}</code></pre>
<p>An apply order kept in someone's head goes wrong sooner or later. Let a program read it from the code. Save as <code>repo/tools/layers.mjs</code>:</p>
<pre><code class="language-javascript">// Reads every live/&lt;env&gt;/&lt;layer&gt;/main.tf, prints the apply order and fails on a bad split.
// For this local-backend lab only: it looks at "path", not at buckets and keys.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'live';
const layers = [];
for (const env of fs.readdirSync(root).sort()) {
  for (const name of fs.readdirSync(path.join(root, env)).sort()) {
    const dir = path.join(root, env, name);
    const code = fs.readFileSync(path.join(dir, 'main.tf'), 'utf8');
    const own = code.match(/backend "local" &#92;{&#92;s*path&#92;s*=&#92;s*"([^"]+)"/)?.[1];
    const reads = [...code.matchAll(/data "terraform_remote_state"[&#92;s&#92;S]*?path&#92;s*=&#92;s*"([^"]+)"/g)]
      .map((m) =&gt; path.join(dir, m[1]));
    layers.push({ env, name, dir, state: own &amp;&amp; path.join(dir, own), reads });
  }
}

const problems = [];
const owner = new Map();
for (const l of layers) {
  if (!l.state) problems.push(&#96;&#36;{l.dir}: no backend path&#96;);
  else if (owner.has(l.state)) problems.push(&#96;&#36;{l.dir}: shares state with &#36;{owner.get(l.state)}&#96;);
  else owner.set(l.state, l.dir);
}
for (const l of layers) {
  const needs = [];
  for (const file of l.reads) {
    const from = layers.find((x) =&gt; x.state === file);
    if (!from) problems.push(&#96;&#36;{l.dir}: reads unknown state &#36;{file}&#96;);
    else if (from.env !== l.env) problems.push(&#96;&#36;{l.dir}: reads another environment (&#36;{from.dir})&#96;);
    else if (from.name &gt;= l.name) problems.push(&#96;&#36;{l.dir}: reads a layer above it (&#36;{from.dir})&#96;);
    else needs.push(from.name);
  }
  console.log(&#96;&#36;{l.env}  &#36;{l.name.padEnd(11)} reads: &#36;{needs.join(', ') || '-'}&#96;);
}
for (const p of problems) console.log(&#96;FAIL &#36;{p}&#96;);
if (!problems.length) console.log('OK: apply low numbers first, destroy in reverse');
process.exitCode = problems.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc/repo
mkdir -p state
node tools/layers.mjs</code></pre>
<div class="out">$ node tools/layers.mjs
dev  30-app      reads: -
prod  10-network  reads: -
prod  20-data     reads: -
prod  30-app      reads: 20-data
OK: apply low numbers first, destroy in reverse
[exit 0]</div>
<p>Apply from the lowest number up. <code>-chdir</code> tells Terraform to work in that folder:</p>
<pre><code class="language-bash">for d in live/prod/10-network live/prod/20-data live/prod/30-app live/dev/30-app; do
  terraform -chdir=$d init
  terraform -chdir=$d apply      <span class="tok-comment"># read each plan, then type yes</span>
done
ls state
terraform -chdir=live/prod/10-network state list
terraform -chdir=live/prod/20-data state list
terraform -chdir=live/prod/30-app state list</code></pre>
<div class="out">$ ls state
dev-app.tfstate
prod-app.tfstate
prod-data.tfstate
prod-network.tfstate
$ terraform -chdir=live/prod/10-network state list
terraform_data.firewall
module.dns["@"].terraform_data.this
module.dns["api"].terraform_data.this
module.dns["cdn"].terraform_data.this
module.dns["www"].terraform_data.this
$ terraform -chdir=live/prod/20-data state list
terraform_data.backups
terraform_data.database
terraform_data.uploads
$ terraform -chdir=live/prod/30-app state list
data.terraform_remote_state.data
terraform_data.app["api"]
terraform_data.app["web"]
terraform_data.app["worker"]</div>
<p>Four ledgers, none aware of another's resources. Ask the two questions of Try it 1 again, now standing in the application layer:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/30-app plan -var=image_tag=v2
terraform -chdir=live/prod/30-app plan -destroy</code></pre>
<div class="out">$ terraform -chdir=live/prod/30-app plan -var=image_tag=v2
data.terraform_remote_state.data: Reading...
data.terraform_remote_state.data: Read complete after 0s
…
  # terraform_data.app["api"] will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "9e63f2ca-d03c-feac-74d3-0e300600fd4d"
      ~ input  = {
          ~ image    = "labflow-api:v1" -&gt; "labflow-api:v2"
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<div class="out">$ terraform -chdir=live/prod/30-app plan -destroy
…
Plan: 0 to add, 0 to change, 3 to destroy.</div>
<p>The worst case here is losing 3 things that can be rebuilt. Before, it was 11, database included.</p>

<h3>Small plans, easy review</h3>
<p>With several states a new question appears: <em>which layer has changes waiting?</em> The <code>-detailed-exitcode</code> flag answers with the exit code: <code>0</code> nothing to change, <code>1</code> error, <code>2</code> changes present. Change the firewall in <code>10-network</code> to <code>"allow 80, 443"</code> and run:</p>
<pre><code class="language-bash">for d in live/prod/*/; do
  terraform -chdir="$d" plan -detailed-exitcode >/dev/null
  echo "$? $d"
done</code></pre>
<div class="out">…
2 live/prod/10-network/
0 live/prod/20-data/
0 live/prod/30-app/</div>
<p>Put it back. This loop is also the skeleton of a scheduled <strong>drift</strong> check (someone changed things by hand outside the code), covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</p>
<p>For the data layer do not rely on human eyes alone. Terraform can print a plan as JSON, so a short script can pick out deletions. Save as <code>repo/tools/plan-summary.mjs</code>:</p>
<pre><code class="language-javascript">// terraform show -json plan.bin | node tools/plan-summary.mjs &lt;layer&gt;
// Prints one line per change; exits 2 when the data layer would delete or replace something.
import fs from 'node:fs';

const layer = process.argv[2];
const plan = JSON.parse(fs.readFileSync(0, 'utf8'));
const changes = (plan.resource_changes ?? []).filter(
  (r) =&gt; r.mode === 'managed' &amp;&amp; !r.change.actions.includes('no-op'),
);

let danger = 0;
for (const r of changes) {
  const actions = r.change.actions.join('+');
  const destroys = r.change.actions.includes('delete');
  if (destroys &amp;&amp; layer.endsWith('data')) danger += 1;
  console.log(&#96;&#36;{actions.padEnd(14)} &#36;{r.address}&#96;);
}
console.log(&#96;&#36;{layer}: &#36;{changes.length} change(s), &#36;{danger} dangerous&#96;);
process.exitCode = danger ? 2 : 0;</code></pre>
<p>Change <code>"labflow-backups"</code> in <code>20-data</code> to <code>"labflow-backups-2027"</code> (only on the <code>triggers_replace</code> line). There is no <code>prevent_destroy</code> here, so Terraform will not stop on its own:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data plan -out=plan.bin
terraform -chdir=live/prod/20-data show -json plan.bin | node tools/plan-summary.mjs 20-data</code></pre>
<div class="out">$ terraform -chdir=live/prod/20-data plan -out=plan.bin
…
  # terraform_data.backups must be replaced
-/+ resource "terraform_data" "backups" {
      ~ id               = "f0a00f2b-7925-f565-d8c0-b43cabeb6a88" -&gt; (known after apply)
      ~ triggers_replace = "labflow-backups" -&gt; "labflow-backups-2027"
    }

Plan: 1 to add, 0 to change, 1 to destroy.
$ terraform -chdir=live/prod/20-data show -json plan.bin | node tools/plan-summary.mjs 20-data
delete+create  terraform_data.backups
20-data: 1 change(s), 1 dangerous
[exit 2]</div>
<p>Exit code 2 (chosen by our script) is enough for a pipeline to stop and ask for a reviewer. Restore the old value and delete <code>plan.bin</code> (a plan file can hold sensitive values). Proper policy rules for plans come in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>.</p>

<h3>Dependencies between ledgers: Terraform does not watch them for you</h3>
<p>Inside one state, Terraform orders work with its dependency graph (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">lesson 3.3</a>). Across two states that graph is <strong>cut</strong>. Three experiments.</p>
<p><strong>One: the upper layer reads an old value.</strong> Change <code>"db.internal:5432"</code> to <code>"db.internal:6432"</code> in <code>20-data</code>. Before applying it, plan the application layer; then apply the data layer and plan again (the authoring machine adds <code>-auto-approve</code>, so no <code>yes</code> prompt appears):</p>
<pre><code class="language-bash">terraform -chdir=live/prod/30-app plan
terraform -chdir=live/prod/20-data apply
terraform -chdir=live/prod/30-app plan</code></pre>
<div class="out">$ terraform -chdir=live/prod/30-app plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/prod/20-data apply
…
Changes to Outputs:
  ~ database_host  = "db.internal:5432" -&gt; "db.internal:6432"
…
$ terraform -chdir=live/prod/30-app plan
…
  # terraform_data.app["api"] will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "9e63f2ca-d03c-feac-74d3-0e300600fd4d"
      ~ input  = {
          ~ database = "db.internal:5432" -&gt; "db.internal:6432"
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p>The first plan says <code>No changes</code> although the code already differs: the upper layer reads the lower layer's <em>state</em>, not its code. And after the data apply <strong>nothing runs the application layer by itself</strong>.</p>
<p><strong>Clean up before going on:</strong> change it back to <code>"db.internal:5432"</code> in <code>20-data</code>, then apply <code>20-data</code> <em>first</em> and <code>30-app</code> <em>second</em>. Skip this and the later parts (including <code>git commit</code>) carry port <code>6432</code> along, so your output will differ from the lesson.</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data apply
terraform -chdir=live/prod/30-app apply</code></pre>
<p><strong>Two: the lower layer renames an output.</strong> In <code>20-data</code> rename <code>output "uploads_bucket"</code> to <code>output "bucket_name"</code>:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data apply
terraform -chdir=live/prod/30-app plan</code></pre>
<div class="out">$ terraform -chdir=live/prod/20-data apply
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform -chdir=live/prod/30-app plan
…
Planning failed. Terraform encountered an error while generating this plan.

Error: Unsupported attribute

  on main.tf line 27, in resource "terraform_data" "app":
  27:     bucket   = data.terraform_remote_state.data.outputs.uploads_bucket
    ├────────────────
    │ data.terraform_remote_state.data.outputs is object with 2 attributes

This object does not have an attribute named "uploads_bucket".
…
[exit 1]</div>
<p>The data layer applied <strong>successfully, without a word of warning</strong>. The person releasing the application gets the error, possibly weeks later. Treat outputs as a <em>contract</em>: add the new name first, move the readers, only then remove the old one. Rename back to <code>uploads_bucket</code> and apply <code>20-data</code>. Check too that the <code>database_host</code> line says <code>5432</code>.</p>
<p><strong>Three: destroying a layer others rely on.</strong></p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data plan -destroy</code></pre>
<div class="out">$ terraform -chdir=live/prod/20-data plan -destroy
…
  # terraform_data.backups will be destroyed
  - resource "terraform_data" "backups" {
      - id               = "f0a00f2b-7925-f565-d8c0-b43cabeb6a88" -&gt; null
      - triggers_replace = "labflow-backups" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 9:
   9: resource "terraform_data" "uploads" {

Resource terraform_data.uploads has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…
[exit 1]</div>
<p>The command stopped thanks to <code>prevent_destroy</code>, <strong>not</strong> because Terraform knows the application uses this layer. Nothing in the message mentions <code>30-app</code>. And do not follow the <code>-target</code> hint in the message to "just destroy the rest".</p>
<div class="callout danger"><p><strong>Reading an output means reading the whole ledger.</strong> The Terraform documentation is explicit: a user of <code>terraform_remote_state</code> must have access to the <em>entire</em> source state, secrets included (you saw it in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>). So the application job holds read rights on the database ledger. The documentation recommends publishing shared values to a separate place (a parameter store, DNS records, a config file) and having the upper layer read them there.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">20-data</span><span class="lz-t">Apply</span><span class="lz-d">Writes a few non-secret values to the publishing place.</span></div>
<div class="lz-step"><span class="lz-k">Publishing place</span><span class="lz-t">Contract</span><span class="lz-d">Its own read permission, stable names, a named owner.</span></div>
<div class="lz-step"><span class="lz-k">30-app</span><span class="lz-t">Read</span><span class="lz-d">No need to touch the lower layer's state.</span></div>
</div>

<h3>Which layers does this PR touch, and who must review</h3>
<p>CI (a machine that runs checks when code changes) should not plan everything every time. Nor may it look only at folders with changed files: editing a module edits every place that uses it. Save as <code>repo/tools/affected.mjs</code>:</p>
<pre><code class="language-javascript">// Which layers must be planned for these changed files?  git diff --name-only | node tools/affected.mjs
// Covers local modules (source = "./..." or "../..."), including modules that use other modules.
// Does NOT follow terraform_remote_state: a layer that reads a changed output is not listed.
import fs from 'node:fs';
import path from 'node:path';

const changed = fs.readFileSync(0, 'utf8').split('&#92;n').filter(Boolean);

function folders(dir, seen = new Set()) {
  if (seen.has(dir)) return seen;
  seen.add(dir);
  for (const file of fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.tf'))) {
    const code = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const m of code.matchAll(/^&#92;s*source&#92;s*=&#92;s*"(&#92;.[^"]+)"/gm)) folders(path.join(dir, m[1]), seen);
  }
  return seen;
}

const result = [];
for (const env of fs.readdirSync('live').sort()) {
  for (const layer of fs.readdirSync(path.join('live', env)).sort()) {
    const dir = path.join('live', env, layer);
    const used = [...folders(dir)];
    if (changed.some((f) =&gt; used.includes(path.dirname(f)))) result.push(dir);
  }
}
console.log(result.join('&#92;n') || '(no layer needs a plan)');</code></pre>
<p>Then the reviewers. <code>repo/.github/CODEOWNERS</code> (the <code>@labflow/…</code> teams are made up):</p>
<pre><code class="language-text"># The LAST matching line wins.
*                      @labflow/developers
/modules/              @labflow/platform
/live/*/10-network/    @labflow/platform
/live/*/20-data/       @labflow/platform @labflow/dba
/live/prod/30-app/     @labflow/release
/.github/              @labflow/platform</code></pre>
<p>GitHub runs this rule only on a real repository, so the lesson has a small simulation, <code>repo/tools/owners.mjs</code>. It keeps exactly one rule from the <a href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">CODEOWNERS documentation</a> (the <em>last</em> matching line wins) and ignores most path pattern syntax, owner permissions and branch protection settings. Its first output line is in Vietnamese and says "simulation, not real GitHub":</p>
<pre><code class="language-javascript">// SIMULATION of "the last matching pattern wins" for the few pattern shapes used in this lab.
import fs from 'node:fs';

// First line says it out loud: "this is a simulation, not real GitHub".
console.log('MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"');
const rules = fs.readFileSync('.github/CODEOWNERS', 'utf8')
  .split('&#92;n')
  .filter((l) =&gt; l &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; {
    const [pattern, ...owners] = l.split(/&#92;s+/);
    const body = pattern.replace(/^&#92;//, '').replaceAll('.', '&#92;&#92;.').replaceAll('*', '[^/]*');
    return { test: pattern === '*' ? /./ : new RegExp(&#96;^&#36;{body}&#96;), owners };
  });
for (const file of fs.readFileSync(0, 'utf8').split('&#92;n').filter(Boolean)) {
  const match = rules.filter((r) =&gt; r.test.test(file)).at(-1);
  console.log(&#96;&#36;{file}&#92;n  -&gt; &#36;{match?.owners.join(' ') ?? '(nobody)'}&#96;);
}</code></pre>
<p>Make a Git repository for the lab, then change <code>default = "v1"</code> to <code>"v2"</code> in <code>live/prod/30-app/main.tf</code>:</p>
<pre><code class="language-bash">git init -q &amp;&amp; git add -A &amp;&amp; git commit -qm base   <span class="tok-comment"># .gitignore already excludes state/</span>
<span class="tok-comment"># … edit the file, then:</span>
git diff --name-only
git diff --name-only | node tools/affected.mjs
git diff --name-only | node tools/owners.mjs</code></pre>
<div class="out">$ git diff --name-only
live/prod/30-app/main.tf
$ git diff --name-only | node tools/affected.mjs
live/prod/30-app
$ git diff --name-only | node tools/owners.mjs
MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"
live/prod/30-app/main.tf
  -&gt; @labflow/release</div>
<p>Undo (<code>git checkout -- .</code>), then change one character in the module: <code>-&gt;</code> to <code>=&gt;</code> in <code>modules/record/main.tf</code>:</p>
<div class="out">$ git diff --name-only
modules/record/main.tf
$ git diff --name-only | node tools/affected.mjs
live/dev/30-app
live/prod/10-network
$ git diff --name-only | node tools/owners.mjs
MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"
modules/record/main.tf
  -&gt; @labflow/platform</div>
<pre><code class="language-bash">terraform -chdir=live/prod/10-network plan</code></pre>
<div class="out">$ terraform -chdir=live/prod/10-network plan
…
  # module.dns["@"].terraform_data.this will be updated in-place
  ~ resource "terraform_data" "this" {
        id     = "4aaf323b-810a-3fd9-a529-c433efc0411c"
      ~ input  = "@ -&gt; 203.0.113.10" -&gt; "@ =&gt; 203.0.113.10"
      ~ output = "@ -&gt; 203.0.113.10" -&gt; (known after apply)
…
Plan: 0 to add, 4 to change, 0 to destroy.</div>
<p>One line in a module, four production records change and dev is affected at the same moment. To let dev go first, the module needs versions so prod can stay pinned to the old one (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">lesson 5.2</a>). Undo with <code>git checkout -- .</code>.</p>
<p>Limits of <code>affected.mjs</code>: it only follows local modules and files directly inside a folder; template files in subfolders, <code>.tfvars</code> kept elsewhere, or modules fetched through Git slip through. In CI you compare with the main branch (<code>git diff --name-only origin/main...HEAD</code>). When unsure, plan too much rather than too little.</p>
<p><strong>The most dangerous limit:</strong> the script does not follow the <code>terraform_remote_state</code> arrow. A PR that renames an output in <code>20-data</code> (exactly the failure of experiment Two) lists only <code>20-data</code>, not <code>30-app</code>. Adding <code>30-app</code> to the list is <em>still not enough</em>: its plan in the PR reads the current <em>state</em> of <code>20-data</code>, and since the change is not applied, that state still has the old name. Rename <code>output "uploads_bucket"</code> to <code>"bucket_name"</code> and <strong>do not apply</strong>:</p>
<div class="out">$ git diff --name-only | node tools/affected.mjs
live/prod/20-data
$ terraform -chdir=live/prod/30-app plan
…
No changes. Your infrastructure matches the configuration.
…
$ git grep -n 'outputs&#92;.uploads_bucket' -- '*.tf'
live/prod/30-app/main.tf:27:    bucket   = data.terraform_remote_state.data.outputs.uploads_bucket</div>
<p>The plan says <code>No changes</code>, yet after the merge and the <code>20-data</code> apply, <code>30-app</code> will break. What catches it is the last command: <strong>for every output renamed or removed, search for everything that uses it</strong>. <code>git grep</code> only sees the <code>outputs.name</code> spelling in this repository; if other repositories read that state, ask their owners. Then run <code>git checkout -- .</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">In the PR</span><span class="lz-t">New code</span><span class="lz-d">The output has the new name, the 20-data state the old one: the 30-app plan stays quiet.</span></div>
<div class="lz-step"><span class="lz-k">After merge</span><span class="lz-t">Apply 20-data</span><span class="lz-d">It succeeds; the state drops the old name.</span></div>
<div class="lz-step"><span class="lz-k">Next plan</span><span class="lz-t">30-app fails</span><span class="lz-d">The person releasing gets the error.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing "state is split" while two folders still point at one ledger.</strong> Copy <code>live/prod/30-app</code> to <code>live/staging/30-app</code> without editing the backend: "staging" modifies the real prod resources, and still reads the prod database. The home-made tool catches both (this version is for the local backend; a real backend must compare bucket plus key):</p></div>
<div class="out">$ node tools/layers.mjs
dev  30-app      reads: -
prod  10-network  reads: -
prod  20-data     reads: -
prod  30-app      reads: 20-data
staging  30-app      reads: -
FAIL live/staging/30-app: shares state with live/prod/30-app
FAIL live/staging/30-app: reads another environment (live/prod/20-data)
[exit 1]</div>

<h3>Apply permissions per layer</h3>
<p>Separate folders only protect against <em>slips</em>. To protect against intent, or a hijacked pipeline, <strong>each layer needs its own keys</strong>. Every apply needs two kinds: the key to the <em>ledger</em> (backend) and the key to the <em>real objects</em> (provider).</p>
<table><thead><tr><th>Apply job</th><th>Ledger key</th><th>Real-object key</th><th>Approval</th></tr></thead><tbody>
<tr><td>prod / 10-network</td><td>Only the network state bucket</td><td>Cloudflare <em>DNS Write</em> token for one zone</td><td>Platform team</td></tr>
<tr><td>prod / 20-data</td><td>Only the data state bucket</td><td>Token for buckets and database; no DNS</td><td>Platform or DBA (database administrator)</td></tr>
<tr><td>prod / 30-app</td><td>The app state bucket (plus extra read rights if remote state is used)</td><td>Just enough to deploy the app</td><td>Release owner</td></tr>
</tbody></table>
<p>With Cloudflare R2 as the state store, the R2 token page lets a token with <em>Object Read &amp; Write</em> or <em>Object Read only</em> be limited to chosen buckets. Hence <strong>one bucket per layer</strong>. File <code>live/prod/20-data/backend.tf</code> (the R2 settings are explained in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>; for real use this block <em>replaces</em> the <code>backend "local"</code> block):</p>
<pre><code class="language-text"># live/prod/20-data/backend.tf (needs Terraform &gt;= 1.10 for use_lockfile)
terraform {
  backend "s3" {
    bucket = "labflow-tfstate-prod-data" # one bucket per layer, so one token per layer
    key    = "terraform.tfstate"
    region = "auto"

    endpoints      = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }
    use_lockfile   = true
    use_path_style = true

    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine uses no Cloudflare account; only checked with <code>terraform fmt</code>) — on your machine you should see:</strong> with a token limited to exactly this bucket, <code>terraform init</code> succeeds; change the bucket name to another layer's and access is denied. <strong>Done when:</strong> you have tried it and seen the refusal too.</p></div>
<div class="callout danger"><p><strong>Required before this goes into CI: move all three prod layers to a remote backend. Do not run the workflow below with the lab's <code>backend "local"</code>.</strong> The lab writes state into <code>state/</code>, which <code>.gitignore</code> excludes, and the GitHub runner (the machine running the job) is deleted after every job. So each apply would start from an empty state and <em>create everything again</em>; <code>30-app</code> even fails, because there is no <code>20-data</code> state.</p></div>
<p>Moving the backend means: each layer gets its own <code>backend "s3"</code> block like the one above, existing state is moved with <code>terraform init -migrate-state</code> (lesson 4.2), and the <code>terraform_remote_state</code> block in <code>30-app</code> must change too, to read the data layer's bucket. <code>use_lockfile</code> (locking the state with a file in the bucket) needs <strong>Terraform 1.10 or later</strong>, so the authoring machine's 1.5.7 cannot use it; the workflow pins 1.17.3. <code>layers.mjs</code> only reads a local <code>path</code> and has to be changed to compare bucket and key.</p>
<p>On the CI side, one GitHub <strong>environment</strong> per layer: its own reviewers and its own secrets. The secret names are the same but each environment holds different values. File <code>.github/workflows/apply-layer.yml</code>:</p>
<pre><code class="language-yaml"># BEFORE the first run:
# 1. Move all three prod layers to a remote backend. NEVER run this with the lab's backend "local".
# 2. use_lockfile in that backend needs Terraform &gt;= 1.10.
# 3. Create prod-10-network, prod-20-data, prod-30-app, each with required reviewers.
# 4. Store the three secrets in those environments only, not in the repository or organization.
name: apply-one-layer

on:
  workflow_dispatch:
    inputs:
      layer:
        description: Which prod layer to apply
        type: choice
        required: true
        options: [10-network, 20-data, 30-app]

permissions:
  contents: read

concurrency:
  group: tf-prod-&#36;{{ inputs.layer }}
  cancel-in-progress: false

jobs:
  apply:
    runs-on: ubuntu-24.04
    # One GitHub environment per layer: its own reviewers and its own secrets.
    environment: prod-&#36;{{ inputs.layer }}
    defaults:
      run:
        working-directory: live/prod/&#36;{{ inputs.layer }}
    env:
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_ACCESS_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_SECRET_ACCESS_KEY }}
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_API_TOKEN }}
    steps:
      # Actions are pinned to a full commit SHA; the comment names the release.
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: hashicorp/setup-terraform@b9cd54a3c349d3f38e8881555d616ced269862dd # v3.1.2
        with:
          terraform_version: 1.17.3
      - run: terraform init -input=false
      - run: terraform plan -input=false -out=plan.bin
      - run: terraform apply -input=false plan.bin</code></pre>
<p>Both actions are pinned to a full commit SHA, because a tag such as <code>v4.2.2</code> can be pointed at another commit and a SHA cannot. The SHAs above were looked up on 8 December 2026; check them yourself with <code>git ls-remote https://github.com/actions/checkout refs/tags/v4.2.2</code>. The file passed <code>actionlint</code> on the authoring machine (which checks syntax only, not the backend or the environments):</p>
<div class="out">$ actionlint .github/workflows/apply-layer.yml
[exit 0]</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot run GitHub Actions) — on your repo, after moving to a remote backend and creating all three environments, you should see:</strong> choosing layer <code>20-data</code> leaves the job waiting for a reviewer of environment <code>prod-20-data</code>, and only after approval can it read that environment's secrets. <strong>Done when:</strong> the application layer's job has no way to obtain the data layer's secrets.</p></div>
<h4>Two traps that remove the gate without saying anything</h4>
<div class="pitfall co-tieu-de"><p><strong>Trap — GitHub creates a missing environment by itself, and it is empty.</strong> According to the <a href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">GitHub documentation</a>, a job that references an environment that does not exist causes it to be created, with no reviewers, protection rules or secrets. The job runs straight through. A one-letter typo in the name does the same. <strong>Avoid it:</strong> create <code>prod-10-network</code>, <code>prod-20-data</code> and <code>prod-30-app</code> with <em>required reviewers</em> <strong>before</strong> the first run.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a secret with the same name sits at repository or organization level.</strong> A job needs no environment and no approval to read it (organization secrets: if this repository is granted them). Worse: when an environment lacks the secret, the job silently uses the higher-level one, because an environment secret only <em>overrides</em> when it exists. <strong>Avoid it:</strong> put <code>STATE_ACCESS_KEY_ID</code>, <code>STATE_SECRET_ACCESS_KEY</code> and <code>CLOUDFLARE_API_TOKEN</code> at environment level <strong>only</strong>; if they were already set higher up, delete them and rotate the keys.</p></div>
<table><thead><tr><th>Secret stored in</th><th>Which jobs can read it</th><th>Behind a reviewer?</th></tr></thead><tbody>
<tr><td>Organization or repository</td><td>Jobs in the workflows of a granted repository</td><td>No</td></tr>
<tr><td>Environment <code>prod-20-data</code></td><td>Only jobs declaring <code>environment: prod-20-data</code></td><td>Yes, if the environment has required reviewers on</td></tr>
</tbody></table>
<p>Check yourself with <code>gh</code> (not run in this lesson):</p>
<pre><code class="language-bash">gh api repos/OWNER/REPO/environments    <span class="tok-comment"># all three names, each with protection_rules</span>
gh secret list                          <span class="tok-comment"># repository level: none of the three names</span>
gh secret list --env prod-20-data       <span class="tok-comment"># environment level: must be there</span></code></pre>
<p>Organization secrets are listed in the organization's settings.</p>
<p>Four things to say plainly:</p>
<ul>
<li>Per the GitHub documentation (read on 8 December 2026): on the Free, Pro and Team plans, <em>required reviewers</em> are only available for <strong>public</strong> repositories; on the Free plan environment secrets are also public-only. A private course repository may not have this gate, so check before trusting it.</li>
<li>In this sketch the reviewer clicks <em>before</em> the plan runs, so they have not seen it. A proper plan → read → approve → apply flow is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>; replacing long-lived keys with OIDC is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>.</li>
<li>Anyone who can edit the workflow file on a branch can change which environment the job asks for. So the gate must live on the <em>environment</em> (reviewers, and only the <code>main</code> branch may deploy), not in the YAML text. The branch limit is called <em>deployment branches and tags</em>: available on all public repositories; private ones need the Pro or Team plan (per the same documentation page).</li>
<li><code>CODEOWNERS</code> is a <strong>code review</strong> right, not an apply right. It only becomes mandatory when "Require review from Code Owners" is on in branch protection; by default it just requests reviewers. With several owners on one line, <em>one</em> approval is enough.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting the <code>*</code> line at the bottom of CODEOWNERS.</strong> The last matching line wins, so a trailing <code>*</code> overrides every rule above it: a database change now needs only any developer. General rules go first, specific ones after. And give <code>/.github/</code> a strict owner, or anyone can rewrite the rules themselves.</p></div>

<h3>Already stuck with one big ledger: split it step by step</h3>
<p>Do not destroy and rebuild. Splitting moves <em>ledger lines</em> to another ledger; the real objects do not change. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">Lesson 4.4</a> moved one resource; here two whole layers move out, and the DNS record addresses change into module form on the way.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Back up</span><span class="lz-d">Keep the original state; agree that nobody applies meanwhile.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Move ledger lines</span><span class="lz-d">Resource by resource, one layer per round.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cut the code</span><span class="lz-d">Remove the moved blocks from the old folder.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Plan both sides</span><span class="lz-d">No resource is created, changed, destroyed or replaced.</span></div>
</div>
<p>Work on copies so the main lab stays intact:</p>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc
cp -r mot-cuc split
cp -r repo repo-split &amp;&amp; rm -rf repo-split/state repo-split/live/prod/*/.terraform &amp;&amp; mkdir repo-split/state
cd split
cp terraform.tfstate before-split.tfstate        <span class="tok-comment"># backup</span>
for k in '@' www api cdn; do
  terraform state mv -state-out=../repo-split/state/prod-network.tfstate &#92;
    "terraform_data.dns[&#92;"$k&#92;"]" "module.dns[&#92;"$k&#92;"].terraform_data.this"
done
terraform state mv -state-out=../repo-split/state/prod-network.tfstate terraform_data.firewall terraform_data.firewall
for r in uploads database backups; do
  terraform state mv -state-out=../repo-split/state/prod-data.tfstate terraform_data.$r terraform_data.$r
done</code></pre>
<div class="out">$ terraform state mv -state-out=../repo-split/state/prod-network.tfstate 'terraform_data.dns["@"]' 'module.dns["@"].terraform_data.this'
Move "terraform_data.dns[&#92;"@&#92;"]" to "module.dns[&#92;"@&#92;"].terraform_data.this"
Successfully moved 1 object(s).
…
$ terraform state mv -state-out=../repo-split/state/prod-data.tfstate 'terraform_data.database' 'terraform_data.database'
Move "terraform_data.database" to "terraform_data.database"
Successfully moved 1 object(s).
$ terraform state mv -state-out=../repo-split/state/prod-data.tfstate 'terraform_data.backups' 'terraform_data.backups'
Move "terraform_data.backups" to "terraform_data.backups"
Successfully moved 1 object(s).</div>
<p>Now open <code>split/main.tf</code> and delete from the line <code># Network and DNS</code> up to just before <code># Application</code>. Then plan all three places (the two new folders need <code>init</code> first):</p>
<pre><code class="language-bash">terraform plan
cd ../repo-split
terraform -chdir=live/prod/10-network init &amp;&amp; terraform -chdir=live/prod/10-network plan
terraform -chdir=live/prod/20-data init &amp;&amp; terraform -chdir=live/prod/20-data plan</code></pre>
<div class="out">$ terraform plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/prod/10-network plan
…
Changes to Outputs:
  + server_ip = "203.0.113.10"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.
$ terraform -chdir=live/prod/20-data plan
…
Changes to Outputs:
  + database_host  = "db.internal:5432"
  + uploads_bucket = "labflow-uploads"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.</div>
<p>No plan creates, changes, destroys or replaces a resource; only new outputs remain to be recorded. That is the finishing criterion.</p>
<h4>When the ledger lives in a remote backend</h4>
<p><code>-state</code> and <code>-state-out</code> are legacy options that <strong>only work on local state files</strong>. With a remote backend you download both ledgers into files, move between the two files, then upload each file back to its own place.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. pull</span><span class="lz-t">Download both ledgers</span><span class="lz-d">Source and destination, with copies. No applies from here on.</span></div>
<div class="lz-step"><span class="lz-k">2. mv</span><span class="lz-t">Move between the files</span><span class="lz-d">In an empty folder, with no .tf file and no backend.</span></div>
<div class="lz-step"><span class="lz-k">3. code</span><span class="lz-t">Move the resource block</span><span class="lz-d">Cut it from the old folder, paste it into the new one.</span></div>
<div class="lz-step"><span class="lz-k">4. push</span><span class="lz-t">Compare, then push twice</span><span class="lz-d">Push only if nobody changed the ledgers. Each file from its own folder: source first, destination second.</span></div>
<div class="lz-step"><span class="lz-k">5. plan</span><span class="lz-t">Check both</span><span class="lz-d">No resource is created, changed, destroyed or replaced.</span></div>
</div>
<p>You can rehearse this now: two folders with local backends <em>stand in</em> for two remote ledgers (the <code>pull</code>/<code>push</code> commands are the same; the authoring machine did not run it against a real remote backend). <code>rehearse/old/main.tf</code>, the source ledger:</p>
<pre><code class="language-text">terraform {
  backend "local" {
    path = "../store/old.tfstate" # stands in for the remote ledger
  }
}

resource "terraform_data" "database" {
  input = "labflow-db"
}

resource "terraform_data" "app" {
  input = "labflow-app:v1"
}</code></pre>
<p><code>rehearse/new/main.tf</code>, a destination that already holds one resource:</p>
<pre><code class="language-text">terraform {
  backend "local" {
    path = "../store/new.tfstate" # the destination already has a state
  }
}

resource "terraform_data" "uploads" {
  input = "labflow-uploads"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc/rehearse
terraform -chdir=old init &amp;&amp; terraform -chdir=old apply
terraform -chdir=new init &amp;&amp; terraform -chdir=new apply

<span class="tok-comment"># 1. Stop all applies. Pull BOTH ledgers and keep copies.</span>
mkdir bench
terraform -chdir=old state pull &gt; bench/src.tfstate
terraform -chdir=new state pull &gt; bench/dst.tfstate
cp bench/src.tfstate bench/src.before
cp bench/dst.tfstate bench/dst.before

<span class="tok-comment"># 2. Move inside the empty folder bench/.</span>
cd bench
terraform state mv -state=src.tfstate -state-out=dst.tfstate &#92;
  terraform_data.database terraform_data.database
cd ..

<span class="tok-comment"># 3. By hand: cut the "database" block out of old/main.tf, paste it into new/main.tf.</span>

<span class="tok-comment"># 4. Are the ledgers in the backend still as pulled? You must see both "unchanged" lines.</span>
terraform -chdir=old state pull | diff - bench/src.before &amp;&amp; echo "old: unchanged"
terraform -chdir=new state pull | diff - bench/dst.before &amp;&amp; echo "new: unchanged"

<span class="tok-comment"># 5. Push each file from its own folder. No -force.</span>
terraform -chdir=old state push ../bench/src.tfstate
terraform -chdir=new state push ../bench/dst.tfstate

<span class="tok-comment"># 6. Check both sides.</span>
terraform -chdir=old state list
terraform -chdir=new state list
terraform -chdir=old plan
terraform -chdir=new plan</code></pre>
<p>Output on the authoring machine (steps 2, 4, 5, 6; a successful <code>state push</code> prints nothing):</p>
<div class="out">$ terraform state mv -state=src.tfstate -state-out=dst.tfstate terraform_data.database terraform_data.database
Move "terraform_data.database" to "terraform_data.database"
Successfully moved 1 object(s).
$ terraform -chdir=old state pull | diff - bench/src.before &amp;&amp; echo "old: unchanged"
old: unchanged
$ terraform -chdir=new state pull | diff - bench/dst.before &amp;&amp; echo "new: unchanged"
new: unchanged
$ terraform -chdir=old state push ../bench/src.tfstate
$ terraform -chdir=new state push ../bench/dst.tfstate
$ terraform -chdir=old state list
terraform_data.app
$ terraform -chdir=new state list
terraform_data.database
terraform_data.uploads
$ terraform -chdir=old plan
terraform_data.app: Refreshing state... [id=6efd3631-0e19-5719-4423-f7144c0ecdea]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform -chdir=new plan
terraform_data.uploads: Refreshing state... [id=019e5491-cdec-99cf-05bd-632e1331fe8c]
terraform_data.database: Refreshing state... [id=3cfb78f8-3247-4826-6eae-cc0446276825]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<ul>
<li><strong>If the destination already has a state you must <code>pull</code> it</strong> and move <em>into</em> that file. If you move into a freshly created file instead, <code>push</code> is refused because the lineage differs; forcing it with <code>-force</code> loses the line for <code>uploads</code>. A destination with nothing yet pulls as an empty file, and the steps stay the same.</li>
<li><strong>Do not rely on <code>push</code> to notice that someone else just applied.</strong> It only compares the ledger's <em>lineage</em> (its family ID) and <em>serial</em> (its version number). Every <code>state mv</code> raises the number in your file, so after a few of them your file can carry a <em>higher</em> number than the ledger a colleague just wrote: tried on the authoring machine, the <code>push</code> succeeded and their change vanished from the ledger. The real guards are stopping all applies (pipelines too) and step 4.</li>
<li>Step 4 shows a difference, or <code>push</code> is refused: do not add <code>-force</code>, <code>pull</code> again and start over. If one <code>push</code> went through and the other failed, keep <code>bench/</code>, let nobody apply, and finish the other one first.</li>
<li>The files in <code>bench/</code> contain the whole state, secrets included. Do not commit them; delete them once both plans are clean.</li>
</ul>
<h4>The other way: remove, then import</h4>
<p>The order matters: <strong>remove first, adopt second</strong>.</p>
<ol>
<li>Stop all applies. Note the resource's real ID (<code>terraform state show</code>).</li>
<li>In the old folder: <code>terraform state rm &lt;address&gt;</code> and delete the matching code block. <code>state rm</code> only removes the ledger line, not the real thing.</li>
<li>In the new folder: add the code block, then <code>terraform import &lt;address&gt; &lt;ID&gt;</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>; not every resource type can be imported, so check before removing).</li>
<li>Plan both sides.</li>
</ol>
<p>Never leave one resource in two ledgers: two configurations will fight over it, and a <code>destroy</code> on one side deletes what the other relies on.</p>

<h3>The attacker's view, and a real incident</h3>
<p><strong>What an attacker asks:</strong> "which pipeline holds the most keys?". A tampered action (a reusable GitHub Actions building block) running in a job with an all-powerful token loses all that power. In March 2025 the popular action <code>tj-actions/changed-files</code> was injected with code that exposed secrets in CI logs (CVE-2025-30066). Pinning actions by SHA lowers the chance of being hit; small per-layer keys lower what is lost <em>once</em> you are hit. Also remember: <code>plan</code> is not harmless, it runs providers and data sources with real credentials, so do not let a stranger's PR plan with prod keys.</p>
<p><strong>A real incident:</strong> on the morning of 28 February 2017 a member of the AWS S3 team ran a command meant to remove a few servers of one S3 subsystem, but one input was entered incorrectly, far more servers were removed, and S3 in us-east-1 was disrupted. This was not Terraform. But AWS's fix is this lesson: the tool now removes capacity more slowly, refuses to go below the required minimum, and services are broken into even smaller partitions (they call them <em>cells</em>) to <em>reduce blast radius</em> and improve recovery.</p>

<h3>For cuongthai.com: when it is worth it</h3>
<p>Today: one VPS, Docker Compose, deploys by one hand-run script, images and video on R2. No multi-person team and not many states. Three layers with three key sets would be too much. The idea worth taking now: things that <strong>cannot be rebuilt</strong> (PostgreSQL data, the image bucket) should not travel with things that change daily (the application's Docker image).</p>
<p>When you start managing DNS and R2 buckets with Terraform, two states make sense: "long-lived things" (zone, buckets, with <code>prevent_destroy</code>) and "things that change often". Add layers and separate permissions when a second person applies, or when CI starts applying for you.</p>

<h3>What if…?</h3>
<ul>
<li><strong>Rebuilding from zero after a disaster?</strong> Follow the numbers: 10, 20 (then restore the data), 30. Put that order in the runbook (the written procedure); you rehearse it in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">lesson 12.4</a>.</li>
<li><strong>Two layers need each other?</strong> That is a cycle. Either merge them or move the shared part into a lower layer.</li>
<li><strong>One change must touch two layers?</strong> Two applies, lower first, and write the change so the in-between state still works.</li>
<li><strong>Plans still slow and long after splitting?</strong> Look for the layer that grew most; usually a "misc" layer that swallowed everything.</li>
</ul>

<h3>How it is done at work</h3>
<p>In your first week on an outsourcing project you usually inherit a repository someone else wrote. Before typing <code>apply</code>:</p>
<ul>
<li>List every folder with a <code>backend</code> block: that is the real list of states.</li>
<li>Search for <code>terraform_remote_state</code> to draw arrows between states; ask for the apply order and the runbook for a broken state or a stuck lock.</li>
<li>Read <code>CODEOWNERS</code> and the pipeline: who reviews, which job holds which key.</li>
<li>Every change goes through a PR with the plan of <em>each</em> affected layer attached; no hand edits in the console (the web admin page), no prod apply from a laptop.</li>
</ul>
<p>A client may require Jenkins, GitLab CI or Azure DevOps. The approval gate has a different name; the idea stays: one ledger, one key set and one approver per layer.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/Fresher) "Why not keep everything in one state?"</strong></p>
<p>Sample answer: "One apply can touch everything, long plans are hard to review, the state lock blocks the whole team, and whoever applies needs rights on everything." Follow-up: "Why are rights involved?" — the plan re-reads every resource in state. Common mistake: only saying "for tidiness".</p>
<p><strong>2. (Intern/Fresher) "How do you decide where to split state?"</strong></p>
<p>Sample answer: "Change rate, damage level, who may change it; for example network, data, application." Follow-up: "Why not split very finely?" — more ordering and dependencies to manage. Common mistake: confusing it with environment separation, which is another axis.</p>
<p><strong>3. (1–2 years) "How does one state get values from another, and what is the risk?"</strong></p>
<p>Sample answer: "<code>terraform_remote_state</code> reads outputs, but needs read access to the whole source state. If it holds secrets, publish through a parameter store." Follow-up: "What if the lower layer renames an output?" — it still applies; the upper layer breaks at its next plan. Common mistake: "Terraform will run the dependent layer automatically".</p>
<p><strong>4. (3+ years) "You inherit a state with hundreds of resources. How do you split it?"</strong></p>
<p>Sample answer: "Map dependencies, move the precious, loosely coupled parts first, back up, freeze applies, move with <code>state mv</code> or import, and call it done when the plan creates, changes, destroys or replaces no resource (only output changes may remain)." Follow-up: "Why not use <code>-target</code> instead?" — it only hides changes; it reduces neither permissions nor reach. Common mistake: "destroy and apply again".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>repo</code>, restore every file (<code>git checkout -- .</code>), then add <code>"shop"</code> to the <code>toset([...])</code> in <code>10-network</code> and plan that layer.</li>
<li>Append to <code>20-data/main.tf</code> a block <code>data "terraform_remote_state" "app"</code> pointing at <code>../../../state/prod-app.tfstate</code> (spread over several lines as in <code>30-app</code>). Run <code>node tools/layers.mjs</code>.</li>
<li>Undo step 2. Move the <code>*</code> line of <code>CODEOWNERS</code> to the bottom, run <code>echo live/prod/20-data/main.tf | node tools/owners.mjs</code>, then undo.</li>
<li>For your own project (or LabFlow), write a three-column table "resource · layer · who applies" with at least 6 rows.</li>
</ol><p><strong>Done when:</strong> step 1 ends with <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; step 2 prints <code>FAIL live/prod/20-data: reads a layer above it (live/prod/30-app)</code>; step 3 prints <code>-&gt; @labflow/developers</code> for the data file; step 4 has no resource in two layers.</p></div>
<div class="out">$ terraform -chdir=live/prod/10-network plan
…
Plan: 1 to add, 0 to change, 0 to destroy.
$ node tools/layers.mjs
…
FAIL live/prod/20-data: reads a layer above it (live/prod/30-app)
…
$ echo live/prod/20-data/main.tf | node tools/owners.mjs
MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"
live/prod/20-data/main.tf
  -&gt; @labflow/developers</div>
<p>Project milestone 5 (the <code>site</code> module, dev/prod and your layer split) is submitted in the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-5-lab">chapter 5 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blast radius</span><span class="v">Everything one run could damage.</span></div>
<div class="kv"><span class="k">Layer</span><span class="v">A group of resources with its own folder, state and permissions.</span></div>
<div class="kv"><span class="k">Root module</span><span class="v">The folder you run Terraform in; it maps to one state.</span></div>
<div class="kv"><span class="k">Remote state data source</span><span class="v">Gets another configuration's outputs; needs read access to that whole ledger.</span></div>
<div class="kv"><span class="k">Resource targeting</span><span class="v">The -target flag, for rescue situations only.</span></div>
<div class="kv"><span class="k">Code owner</span><span class="v">A person or team asked to review when their paths change.</span></div>
<div class="kv"><span class="k">Least privilege</span><span class="v">Each job holds exactly the keys its work needs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A run's blast radius is the whole state you stand in plus the rights of the key you hold.</li>
<li>Split state by change rate, damage and who may change it; network, data, application is a good start.</li>
<li><code>-target</code> only hides part of the plan; separate configurations really shrink the reach.</li>
<li>Across a state boundary Terraform watches neither order nor dependents; outputs are a contract you must keep.</li>
<li>One bucket, one token and one approver per layer; CODEOWNERS is code review, not apply permission.</li>
<li>Splitting a big state means moving ledger lines, and it is done only when no plan creates, changes, destroys or replaces a resource (only output changes may remain).</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/style" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Terraform — Style Guide</span><span class="lc-sub">Repository organization, splitting state, and what never to commit.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Terraform — terraform_remote_state</span><span class="lc-sub">The warning about full state access and the alternatives.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — plan command</span><span class="lc-sub">-target and -detailed-exitcode.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Which line takes precedence and how to require approval.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub — Deployments and environments</span><span class="lc-sub">Reviewers, environment secrets and plan limits.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — API tokens</span><span class="lc-sub">Permission levels and scoping a token to buckets.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the S3 us-east-1 disruption, 28 February 2017</span><span class="lc-sub">One wrong input, and how they shrank the blast radius afterwards.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Why CI keys should be small and actions pinned.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Cấu trúc repo và phạm vi ảnh hưởng</span>
<h2>Chia hạ tầng thành nhiều sổ nhỏ để một lệnh sai chỉ hỏng được một góc</h2>
<p class="lead">Bài này trả lời: một repo Terraform thật nên chia thư mục và <strong>state</strong> (sổ ghi những tài nguyên Terraform đang quản) thế nào, để sửa ứng dụng không bao giờ đụng nhầm cơ sở dữ liệu? Bạn sẽ tách ba tầng (mạng/DNS, dữ liệu, ứng dụng), đọc plan nhỏ, tự gây ba lỗi giữa các tầng, và quyết định ai được apply tầng nào.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4</a>: bảo vệ nhánh và tệp <code>CODEOWNERS</code> chỉ định người phải duyệt. ↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>: environment đặt một con người chặn trước job nguy hiểm. Bài này chỉ dùng lại hai thứ đó để phân quyền theo tầng hạ tầng.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform, Git, Node 22 trở lên (các công cụ nhỏ trong bài là tệp <code>.mjs</code>), và ý "mỗi môi trường một thư mục, một state" của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a>. Không cần mạng hay tài khoản cloud. Output lấy từ Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS arm64; đường dẫn được thay bằng <code>/home/you/iac-lab</code>, phần dài cắt bằng <code>…</code>, ID của bạn sẽ khác. Lệnh <code>bash</code> trên Windows chạy trong Git Bash hoặc WSL. Làm trong <code>iac-lab/cau-truc</code>.</p>

<h3>Phạm vi ảnh hưởng: một lệnh sai thì hỏng tới đâu</h3>
<p><strong>Blast radius</strong> (phạm vi ảnh hưởng, nghĩa đen là bán kính vụ nổ) là tất cả những thứ một lần chạy <em>có thể</em> làm hỏng, không phải những thứ bạn <em>định</em> sửa. Với Terraform, giới hạn trên của nó khá rõ: mọi tài nguyên ghi trong <strong>state</strong> (cuốn sổ ghi "thứ nào là của mình") mà bạn đang đứng, cộng với những gì khoá đăng nhập của bạn chạm được.</p>
<p>Liên tưởng: một ngôi nhà chỉ có một cầu dao tổng thì chập ổ cắm ở bếp làm tối cả nhà, kể cả tủ thuốc cần lạnh. Nhà có cầu dao riêng cho từng khu thì bếp hỏng, chỉ bếp tối. Tách state là lắp thêm cầu dao.</p>

<h3>Chạy thử 1: một sổ cho tất cả</h3>
<p>Mỗi <code>terraform_data</code> (tài nguyên dựng sẵn, chỉ ghi vào state) đóng thế một thứ thật. Lưu thành <code>cau-truc/mot-cuc/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image_tag" {
  type    = string
  default = "v1"
}

variable "project" {
  type    = string
  default = "labflow"
}

# Mạng và DNS: hiếm khi đổi.
resource "terraform_data" "dns" {
  for_each = toset(["@", "www", "api", "cdn"])
  input    = "&#36;{each.key} -&gt; 203.0.113.10"
}

resource "terraform_data" "firewall" {
  input = "allow 22, 80, 443"
}

# Dữ liệu: sai ở đây là mất thứ code không dựng lại được.
resource "terraform_data" "uploads" {
  triggers_replace = "&#36;{var.project}-uploads"
}

resource "terraform_data" "database" {
  triggers_replace = "&#36;{var.project}-db"
}

resource "terraform_data" "backups" {
  triggers_replace = "&#36;{var.project}-backups"
}

# Ứng dụng: một ngày đổi nhiều lần.
resource "terraform_data" "app" {
  for_each = toset(["api", "web", "worker"])
  input    = "&#36;{var.project}-&#36;{each.key}:&#36;{var.image_tag}"
}</code></pre>
<p><code>triggers_replace</code> nghĩa là: đổi giá trị này thì tài nguyên bị xoá rồi tạo lại, giống đổi tên một bucket thật.</p>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc/mot-cuc
terraform init
terraform apply          <span class="tok-comment"># đọc plan rồi gõ yes</span>
terraform state list</code></pre>
<div class="out">$ terraform apply
…
Apply complete! Resources: 11 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.app["api"]
terraform_data.app["web"]
terraform_data.app["worker"]
terraform_data.backups
terraform_data.database
terraform_data.dns["@"]
terraform_data.dns["api"]
terraform_data.dns["cdn"]
terraform_data.dns["www"]
terraform_data.firewall
terraform_data.uploads</div>
<p>11 tài nguyên chung một sổ. Giờ làm việc hằng ngày: đổi phiên bản ứng dụng.</p>
<pre><code class="language-bash">terraform plan -var=image_tag=v2</code></pre>
<div class="out">$ terraform plan -var=image_tag=v2
terraform_data.uploads: Refreshing state... [id=64fde997-5d20-64b1-efb7-645a1e2cd58d]
terraform_data.app["web"]: Refreshing state... [id=fe11be89-4ef1-a152-6eb4-3ba872ee32f9]
terraform_data.firewall: Refreshing state... [id=93602c33-92d9-3fdf-a054-379dce350f1c]
terraform_data.database: Refreshing state... [id=999a9111-fbfd-8074-451a-8b5f85ceb86e]
terraform_data.backups: Refreshing state... [id=2c3e1a70-eaff-14b4-998f-747a2d799b35]
terraform_data.app["worker"]: Refreshing state... [id=8189abc0-592d-3b66-a59c-0144d7546563]
terraform_data.app["api"]: Refreshing state... [id=5bfac6f7-bd85-cb82-7887-5e07883b6d99]
terraform_data.dns["cdn"]: Refreshing state... [id=147dc726-1abb-8266-4ee4-292f179bf7d8]
terraform_data.dns["@"]: Refreshing state... [id=f87e250b-b5c3-36a8-0e3b-6c084c679c36]
terraform_data.dns["api"]: Refreshing state... [id=969f4c81-4b99-7f79-60c5-e740090f9661]
terraform_data.dns["www"]: Refreshing state... [id=21940611-61b8-306d-a975-b9c8c6379570]

Terraform used the selected providers to generate the following execution
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p>Chỉ 3 thay đổi, trông an toàn. Nhưng để ra được plan đó, Terraform đọc lại <em>cả 11</em> thứ (các dòng <code>Refreshing state...</code>). Trên hạ tầng thật, mỗi dòng là một lời gọi API, và khoá bạn cầm phải có quyền trên cả DNS lẫn cơ sở dữ liệu. Còn nếu ai đó gõ <code>destroy</code> trong thư mục này thì sao?</p>
<pre><code class="language-bash">terraform plan -destroy  <span class="tok-comment"># chỉ xem, không xoá gì</span></code></pre>
<div class="out">$ terraform plan -destroy
…
  # terraform_data.database will be destroyed
  - resource "terraform_data" "database" {
      - id               = "999a9111-fbfd-8074-451a-8b5f85ceb86e" -&gt; null
      - triggers_replace = "labflow-db" -&gt; null
…
Plan: 0 to add, 0 to change, 11 to destroy.</div>
<p>11 thứ. Và lỗi hay gặp hơn <code>destroy</code> nhiều: một biến vô hại bị đổi chung trong cùng PR (pull request, đề nghị gộp thay đổi).</p>
<pre><code class="language-bash">terraform plan -var=image_tag=v2 -var=project=labflow2</code></pre>
<div class="out">$ terraform plan -var=image_tag=v2 -var=project=labflow2
…
  # terraform_data.app["worker"] will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "8189abc0-592d-3b66-a59c-0144d7546563"
      ~ input  = "labflow-worker:v1" -&gt; "labflow2-worker:v2"
      ~ output = "labflow-worker:v1" -&gt; (known after apply)
…
  # terraform_data.database must be replaced
-/+ resource "terraform_data" "database" {
      ~ id               = "999a9111-fbfd-8074-451a-8b5f85ceb86e" -&gt; (known after apply)
      ~ triggers_replace = "labflow-db" -&gt; "labflow2-db"
…
Plan: 3 to add, 3 to change, 3 to destroy.</div>
<p><code>-/+</code> nghĩa là xoá rồi tạo lại. Cơ sở dữ liệu bị thay <em>nằm lẫn</em> giữa các dòng đổi ứng dụng quen mắt. Người review lướt qua ba dòng <code>~</code> đầu là dễ bấm duyệt.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ý định</span><span class="lz-t">Đổi image</span><span class="lz-d">Người sửa chỉ nghĩ tới 3 container.</span></div>
<div class="lz-step"><span class="lz-k">Tầm với thật</span><span class="lz-t">Cả cuốn sổ</span><span class="lz-d">Plan đọc 11 tài nguyên, apply được phép đổi cả 11.</span></div>
<div class="lz-step"><span class="lz-k">Hậu quả có thể</span><span class="lz-t">Mất dữ liệu</span><span class="lz-d">Thứ không dựng lại được từ code đi cùng chuyến với thứ đổi hằng ngày.</span></div>
</div>

<h3>-target không phải là cầu dao</h3>
<p>Phản xạ đầu tiên là "chỉ apply phần ứng dụng" bằng <code>-target</code> (chỉ nhắm vào một địa chỉ tài nguyên):</p>
<pre><code class="language-bash">terraform plan -var=image_tag=v2 -var=project=labflow2 -target=terraform_data.app</code></pre>
<div class="out">$ terraform plan -var=image_tag=v2 -var=project=labflow2 -target=terraform_data.app
…
Plan: 0 to add, 3 to change, 0 to destroy.

Warning: Resource targeting is in effect

You are creating a plan with the -target option, which means that the result
of this plan may not represent all of the changes requested by the current
configuration.

The -target option is not for routine use, and is provided only for
exceptional situations such as recovering from errors or mistakes, or when
Terraform specifically suggests to use it as part of an error message.</div>
<p>Ba lệnh thay ở tầng dữ liệu (<code>uploads</code>, <code>database</code>, <code>backups</code>) biến mất khỏi plan, nhưng code vẫn đòi thay chúng. Lần apply đầy đủ kế tiếp, của bạn hoặc người khác, sẽ làm. Chính cảnh báo và tài liệu nói <code>-target</code> <strong>không dành cho việc hằng ngày</strong>; tài liệu khuyên chia cấu hình lớn thành nhiều cấu hình nhỏ. Đó là phần còn lại của bài.</p>

<h3>Cắt tầng theo đâu</h3>
<p><strong>Tầng</strong> (layer) ở đây là một nhóm tài nguyên có thư mục và state riêng. Đừng cắt theo loại công nghệ cho đẹp. Hỏi ba câu: <em>Nó đổi bao lâu một lần? Làm sai thì mất gì? Ai nên được phép đổi?</em></p>
<table><thead><tr><th>Tầng</th><th>Chứa gì</th><th>Nhịp đổi</th><th>Làm sai thì</th><th>Ai apply</th></tr></thead><tbody>
<tr><td><code>10-network</code></td><td>Vùng DNS, bản ghi, tường lửa, VPC (mạng riêng trên cloud)</td><td>Hiếm</td><td>Cả web không vào được</td><td>Nhóm nền tảng</td></tr>
<tr><td><code>20-data</code></td><td>Cơ sở dữ liệu, bucket, nơi cất sao lưu</td><td>Rất hiếm</td><td>Có thể mất dữ liệu, không dựng lại được</td><td>Rất ít người, có duyệt</td></tr>
<tr><td><code>30-app</code></td><td>Máy hoặc container chạy ứng dụng, cấu hình phiên bản</td><td>Thường xuyên</td><td>Web lỗi, quay lại phiên bản cũ là được</td><td>Người phát hành</td></tr>
</tbody></table>
<p>Con số 10, 20, 30 là quy ước tự đặt của bài (Terraform không hiểu nó): số nhỏ dựng trước, chừa chỗ chen thêm tầng. Quy tắc một chiều: tầng trên được đọc tầng dưới, tầng dưới không bao giờ đọc tầng trên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">30-app</span><span class="lz-v">Đổi nhiều, hỏng thì sửa nhanh. Đọc giá trị từ tầng dưới.</span></div>
<div class="lz-layer"><span class="lz-k">20-data</span><span class="lz-v">Giữ thứ quý nhất. Có prevent_destroy. Công bố rất ít giá trị.</span></div>
<div class="lz-layer"><span class="lz-k">10-network</span><span class="lz-v">Nền móng. Dựng đầu tiên, xoá cuối cùng.</span></div>
<div class="lz-layer"><span class="lz-k">bootstrap</span><span class="lz-v">Chính cái bucket chứa state. Nó phải có trước mọi tầng, nên thường dựng riêng một lần và ghi lại cách dựng.</span></div>
</div>
<div class="callout warn"><p><strong>Đừng chia quá nhỏ.</strong> Mỗi state thêm vào là thêm một lần <code>init</code>, một quyền phải quản, một thứ tự phải nhớ. Đội 2–5 người thường bắt đầu với hai hoặc ba tầng. Chia mỗi tài nguyên một state là tự biến Terraform thành script chạy tay.</p></div>

<h3>Một cây repo thật</h3>
<p>Trục thứ nhất là môi trường (bài 5.3), trục thứ hai là tầng. Mỗi ô giao nhau là một <strong>root module</strong> (thư mục bạn đứng để chạy Terraform) với một state:</p>
<div class="out">$ find . -type f
.github/CODEOWNERS
.github/workflows/apply-layer.yml
.gitignore
live/dev/30-app/main.tf
live/prod/10-network/main.tf
live/prod/20-data/main.tf
live/prod/30-app/main.tf
modules/record/main.tf
tools/affected.mjs
tools/layers.mjs
tools/owners.mjs
tools/plan-summary.mjs</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">modules/</div><div class="lz-nsub">Phần dùng chung (bài 5.1). Không có backend, không apply trực tiếp.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">live/&lt;môi trường&gt;/&lt;tầng&gt;/</div><div class="lz-nsub">Đường dẫn tự nói: bạn đang đụng gì, ở đâu. Mỗi thư mục một state.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">tools/ và .github/</div><div class="lz-nsub">Chốt kiểm, người duyệt, pipeline. Sửa được chúng là sửa được luật, nên cũng cần duyệt.</div></div></div>
</div>
<p><code>live/dev</code> trong lab chỉ có <code>30-app</code> cho gọn; dự án thật có đủ tầng. Playbook Ansible của chương 7–8 thường nằm trong một thư mục riêng cạnh <code>live/</code>. Theo hướng dẫn phong cách của Terraform: <strong>commit</strong> tệp <code>.terraform.lock.hcl</code> (ghim phiên bản provider); <strong>không commit</strong> state, thư mục <code>.terraform/</code>, tệp plan đã lưu, và <code>.tfvars</code> chứa bí mật. Provider dựng sẵn của lab không sinh tệp khoá nên cây trên không có.</p>

<p>Tệp <code>repo/.gitignore</code> của lab (thêm <code>/state/</code> vì lab để state cục bộ ở đó):</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
plan.bin
/state/</code></pre>

<h3>Chạy thử 2: ba tầng, ba sổ</h3>
<p>Mô-đun nhỏ <code>repo/modules/record/main.tf</code> đóng thế một bản ghi DNS:</p>
<pre><code class="language-text">variable "name" {
  type = string
}

variable "target" {
  type = string
}

# Đóng thế cho một bản ghi DNS.
resource "terraform_data" "this" {
  input = "&#36;{var.name} -&gt; &#36;{var.target}"
}</code></pre>
<p><code>repo/live/prod/10-network/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/prod-network.tfstate"
  }
}

module "dns" {
  source   = "../../../modules/record"
  for_each = toset(["@", "www", "api", "cdn"])

  name   = each.key
  target = "203.0.113.10"
}

resource "terraform_data" "firewall" {
  input = "allow 22, 80, 443"
}

output "server_ip" {
  value = "203.0.113.10" # địa chỉ dành cho tài liệu, không phải máy thật
}</code></pre>
<p><code>repo/live/prod/20-data/main.tf</code>. Chốt <code>prevent_destroy</code> đã học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/prod-data.tfstate"
  }
}

resource "terraform_data" "uploads" {
  triggers_replace = "labflow-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "database" {
  triggers_replace = "labflow-db"

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "backups" {
  triggers_replace = "labflow-backups"
}

# Những thứ duy nhất tầng trên được dựa vào. Không để mật khẩu ở đây.
output "uploads_bucket" {
  value = "labflow-uploads"
}

output "database_host" {
  value = "db.internal:5432"
}</code></pre>
<p><code>repo/live/prod/30-app/main.tf</code>. <code>terraform_remote_state</code> là khối đọc <strong>output</strong> (giá trị công bố) từ state của cấu hình khác:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/prod-app.tfstate"
  }
}

variable "image_tag" {
  type    = string
  default = "v1"
}

data "terraform_remote_state" "data" {
  backend = "local"
  config = {
    path = "../../../state/prod-data.tfstate"
  }
}

resource "terraform_data" "app" {
  for_each = toset(["api", "web", "worker"])

  input = {
    image    = "labflow-&#36;{each.key}:&#36;{var.image_tag}"
    database = data.terraform_remote_state.data.outputs.database_host
    bucket   = data.terraform_remote_state.data.outputs.uploads_bucket
  }
}</code></pre>
<p>Thêm <code>repo/live/dev/30-app/main.tf</code>, nó cũng dùng mô-đun <code>record</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {
    path = "../../../state/dev-app.tfstate"
  }
}

module "dns" {
  source = "../../../modules/record"

  name   = "dev"
  target = "203.0.113.20"
}</code></pre>
<p>Thứ tự apply nằm trong đầu người thì sớm muộn cũng sai. Cho máy đọc nó từ code. Lưu thành <code>repo/tools/layers.mjs</code>:</p>
<pre><code class="language-javascript">// Đọc mọi live/&lt;env&gt;/&lt;layer&gt;/main.tf, in thứ tự apply và báo lỗi khi chia sai.
// Chỉ cho lab backend local: nó xem "path", không xem bucket và key.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'live';
const layers = [];
for (const env of fs.readdirSync(root).sort()) {
  for (const name of fs.readdirSync(path.join(root, env)).sort()) {
    const dir = path.join(root, env, name);
    const code = fs.readFileSync(path.join(dir, 'main.tf'), 'utf8');
    const own = code.match(/backend "local" &#92;{&#92;s*path&#92;s*=&#92;s*"([^"]+)"/)?.[1];
    const reads = [...code.matchAll(/data "terraform_remote_state"[&#92;s&#92;S]*?path&#92;s*=&#92;s*"([^"]+)"/g)]
      .map((m) =&gt; path.join(dir, m[1]));
    layers.push({ env, name, dir, state: own &amp;&amp; path.join(dir, own), reads });
  }
}

const problems = [];
const owner = new Map();
for (const l of layers) {
  if (!l.state) problems.push(&#96;&#36;{l.dir}: no backend path&#96;);
  else if (owner.has(l.state)) problems.push(&#96;&#36;{l.dir}: shares state with &#36;{owner.get(l.state)}&#96;);
  else owner.set(l.state, l.dir);
}
for (const l of layers) {
  const needs = [];
  for (const file of l.reads) {
    const from = layers.find((x) =&gt; x.state === file);
    if (!from) problems.push(&#96;&#36;{l.dir}: reads unknown state &#36;{file}&#96;);
    else if (from.env !== l.env) problems.push(&#96;&#36;{l.dir}: reads another environment (&#36;{from.dir})&#96;);
    else if (from.name &gt;= l.name) problems.push(&#96;&#36;{l.dir}: reads a layer above it (&#36;{from.dir})&#96;);
    else needs.push(from.name);
  }
  console.log(&#96;&#36;{l.env}  &#36;{l.name.padEnd(11)} reads: &#36;{needs.join(', ') || '-'}&#96;);
}
for (const p of problems) console.log(&#96;FAIL &#36;{p}&#96;);
if (!problems.length) console.log('OK: apply low numbers first, destroy in reverse');
process.exitCode = problems.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc/repo
mkdir -p state
node tools/layers.mjs</code></pre>
<div class="out">$ node tools/layers.mjs
dev  30-app      reads: -
prod  10-network  reads: -
prod  20-data     reads: -
prod  30-app      reads: 20-data
OK: apply low numbers first, destroy in reverse
[exit 0]</div>
<p>Apply lần lượt từ số nhỏ. <code>-chdir</code> bảo Terraform làm việc trong thư mục đó:</p>
<pre><code class="language-bash">for d in live/prod/10-network live/prod/20-data live/prod/30-app live/dev/30-app; do
  terraform -chdir=$d init
  terraform -chdir=$d apply      <span class="tok-comment"># đọc từng plan rồi gõ yes</span>
done
ls state
terraform -chdir=live/prod/10-network state list
terraform -chdir=live/prod/20-data state list
terraform -chdir=live/prod/30-app state list</code></pre>
<div class="out">$ ls state
dev-app.tfstate
prod-app.tfstate
prod-data.tfstate
prod-network.tfstate
$ terraform -chdir=live/prod/10-network state list
terraform_data.firewall
module.dns["@"].terraform_data.this
module.dns["api"].terraform_data.this
module.dns["cdn"].terraform_data.this
module.dns["www"].terraform_data.this
$ terraform -chdir=live/prod/20-data state list
terraform_data.backups
terraform_data.database
terraform_data.uploads
$ terraform -chdir=live/prod/30-app state list
data.terraform_remote_state.data
terraform_data.app["api"]
terraform_data.app["web"]
terraform_data.app["worker"]</div>
<p>Bốn sổ, không sổ nào biết tài nguyên của sổ khác. Làm lại hai câu hỏi của Chạy thử 1, lần này đứng ở tầng ứng dụng:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/30-app plan -var=image_tag=v2
terraform -chdir=live/prod/30-app plan -destroy</code></pre>
<div class="out">$ terraform -chdir=live/prod/30-app plan -var=image_tag=v2
data.terraform_remote_state.data: Reading...
data.terraform_remote_state.data: Read complete after 0s
…
  # terraform_data.app["api"] will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "9e63f2ca-d03c-feac-74d3-0e300600fd4d"
      ~ input  = {
          ~ image    = "labflow-api:v1" -&gt; "labflow-api:v2"
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<div class="out">$ terraform -chdir=live/prod/30-app plan -destroy
…
Plan: 0 to add, 0 to change, 3 to destroy.</div>
<p>Tệ nhất ở đây là mất 3 thứ dựng lại được. Con số trước đó là 11, gồm cả cơ sở dữ liệu.</p>

<h3>Plan nhỏ, review dễ</h3>
<p>Có nhiều state thì câu hỏi mới là: <em>tầng nào đang có thay đổi chờ?</em> Cờ <code>-detailed-exitcode</code> trả lời bằng mã thoát: <code>0</code> không đổi gì, <code>1</code> lỗi, <code>2</code> có thay đổi. Thử sửa tường lửa trong <code>10-network</code> thành <code>"allow 80, 443"</code> rồi chạy:</p>
<pre><code class="language-bash">for d in live/prod/*/; do
  terraform -chdir="$d" plan -detailed-exitcode >/dev/null
  echo "$? $d"
done</code></pre>
<div class="out">…
2 live/prod/10-network/
0 live/prod/20-data/
0 live/prod/30-app/</div>
<p>Sửa lại như cũ. Vòng lặp này cũng là khung của việc kiểm <strong>drift</strong> (có người sửa tay ngoài code) định kỳ, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</p>
<p>Với tầng dữ liệu, đừng chỉ trông vào mắt người. Terraform xuất plan thành JSON, nên một script ngắn lọc được hành động xoá. Lưu thành <code>repo/tools/plan-summary.mjs</code>:</p>
<pre><code class="language-javascript">// terraform show -json plan.bin | node tools/plan-summary.mjs &lt;layer&gt;
// Mỗi thay đổi một dòng; thoát mã 2 khi tầng dữ liệu định xoá hoặc thay thứ gì.
import fs from 'node:fs';

const layer = process.argv[2];
const plan = JSON.parse(fs.readFileSync(0, 'utf8'));
const changes = (plan.resource_changes ?? []).filter(
  (r) =&gt; r.mode === 'managed' &amp;&amp; !r.change.actions.includes('no-op'),
);

let danger = 0;
for (const r of changes) {
  const actions = r.change.actions.join('+');
  const destroys = r.change.actions.includes('delete');
  if (destroys &amp;&amp; layer.endsWith('data')) danger += 1;
  console.log(&#96;&#36;{actions.padEnd(14)} &#36;{r.address}&#96;);
}
console.log(&#96;&#36;{layer}: &#36;{changes.length} change(s), &#36;{danger} dangerous&#96;);
process.exitCode = danger ? 2 : 0;</code></pre>
<p>Đổi <code>"labflow-backups"</code> trong <code>20-data</code> thành <code>"labflow-backups-2027"</code> (chỉ ở dòng <code>triggers_replace</code>). Chỗ này không có <code>prevent_destroy</code>, nên Terraform không tự chặn:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data plan -out=plan.bin
terraform -chdir=live/prod/20-data show -json plan.bin | node tools/plan-summary.mjs 20-data</code></pre>
<div class="out">$ terraform -chdir=live/prod/20-data plan -out=plan.bin
…
  # terraform_data.backups must be replaced
-/+ resource "terraform_data" "backups" {
      ~ id               = "f0a00f2b-7925-f565-d8c0-b43cabeb6a88" -&gt; (known after apply)
      ~ triggers_replace = "labflow-backups" -&gt; "labflow-backups-2027"
    }

Plan: 1 to add, 0 to change, 1 to destroy.
$ terraform -chdir=live/prod/20-data show -json plan.bin | node tools/plan-summary.mjs 20-data
delete+create  terraform_data.backups
20-data: 1 change(s), 1 dangerous
[exit 2]</div>
<p>Mã thoát 2 (do script của ta đặt) đủ để một pipeline dừng lại đòi người duyệt. Sửa lại giá trị cũ, xoá <code>plan.bin</code> (tệp plan có thể chứa giá trị nhạy cảm). Viết luật cho plan một cách bài bản học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>.</p>

<h3>Phụ thuộc giữa hai sổ: Terraform không canh giúp bạn</h3>
<p>Trong một state, Terraform tự xếp thứ tự bằng đồ thị phụ thuộc (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">bài 3.3</a>). Qua ranh giới hai state, đồ thị đó <strong>đứt</strong>. Ba thí nghiệm.</p>
<p><strong>Một: tầng trên đọc giá trị cũ.</strong> Đổi <code>"db.internal:5432"</code> thành <code>"db.internal:6432"</code> trong <code>20-data</code>. Chưa apply, plan ngay tầng ứng dụng; rồi apply tầng dữ liệu và plan lại (máy soạn thêm <code>-auto-approve</code> nên không hỏi <code>yes</code>):</p>
<pre><code class="language-bash">terraform -chdir=live/prod/30-app plan
terraform -chdir=live/prod/20-data apply
terraform -chdir=live/prod/30-app plan</code></pre>
<div class="out">$ terraform -chdir=live/prod/30-app plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/prod/20-data apply
…
Changes to Outputs:
  ~ database_host  = "db.internal:5432" -&gt; "db.internal:6432"
…
$ terraform -chdir=live/prod/30-app plan
…
  # terraform_data.app["api"] will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "9e63f2ca-d03c-feac-74d3-0e300600fd4d"
      ~ input  = {
          ~ database = "db.internal:5432" -&gt; "db.internal:6432"
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p>Lần đầu báo <code>No changes</code> dù code đã khác: tầng trên đọc <em>state</em> của tầng dưới, không đọc code. Apply tầng dữ liệu xong cũng <strong>không có gì tự chạy</strong> tầng ứng dụng.</p>
<p><strong>Dọn trước khi đi tiếp:</strong> đổi lại thành <code>"db.internal:5432"</code> trong <code>20-data</code>, rồi apply <code>20-data</code> <em>trước</em>, <code>30-app</code> <em>sau</em>. Bỏ qua bước này thì các phần sau (kể cả <code>git commit</code>) mang theo cổng <code>6432</code> và output của bạn sẽ lệch bài.</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data apply
terraform -chdir=live/prod/30-app apply</code></pre>
<p><strong>Hai: tầng dưới đổi tên output.</strong> Trong <code>20-data</code> đổi <code>output "uploads_bucket"</code> thành <code>output "bucket_name"</code>:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data apply
terraform -chdir=live/prod/30-app plan</code></pre>
<div class="out">$ terraform -chdir=live/prod/20-data apply
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform -chdir=live/prod/30-app plan
…
Planning failed. Terraform encountered an error while generating this plan.

Error: Unsupported attribute

  on main.tf line 27, in resource "terraform_data" "app":
  27:     bucket   = data.terraform_remote_state.data.outputs.uploads_bucket
    ├────────────────
    │ data.terraform_remote_state.data.outputs is object with 2 attributes

This object does not have an attribute named "uploads_bucket".
…
[exit 1]</div>
<p>Tầng dữ liệu apply <strong>thành công, không một lời cảnh báo</strong>. Người phát hành ứng dụng mới là người nhận lỗi, có thể vài tuần sau. Coi output như một <em>hợp đồng</em>: thêm tên mới trước, chuyển người dùng sang, rồi mới bỏ tên cũ. Đổi lại <code>uploads_bucket</code> và apply <code>20-data</code>. Kiểm luôn dòng <code>database_host</code> đã là <code>5432</code>.</p>
<p><strong>Ba: xoá tầng đang có người dựa vào.</strong></p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data plan -destroy</code></pre>
<div class="out">$ terraform -chdir=live/prod/20-data plan -destroy
…
  # terraform_data.backups will be destroyed
  - resource "terraform_data" "backups" {
      - id               = "f0a00f2b-7925-f565-d8c0-b43cabeb6a88" -&gt; null
      - triggers_replace = "labflow-backups" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 9:
   9: resource "terraform_data" "uploads" {

Resource terraform_data.uploads has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…
[exit 1]</div>
<p>Lệnh dừng nhờ <code>prevent_destroy</code>, <strong>không phải</strong> vì Terraform biết ứng dụng đang dùng tầng này. Không có chỗ nào trong thông báo nhắc tới <code>30-app</code>. Và đừng làm theo gợi ý <code>-target</code> trong thông báo để "xoá phần còn lại cho xong".</p>
<div class="callout danger"><p><strong>Đọc output là đọc cả sổ.</strong> Tài liệu Terraform viết rõ: ai dùng <code>terraform_remote_state</code> phải đọc được <em>toàn bộ</em> state nguồn, kể cả bí mật trong đó (bạn đã thấy ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>). Tức là job của tầng ứng dụng đang cầm quyền đọc sổ cơ sở dữ liệu. Tài liệu khuyên công bố giá trị cần chia sẻ ra một nơi riêng (kho tham số, bản ghi DNS, tệp cấu hình) rồi tầng trên đọc ở đó.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">20-data</span><span class="lz-t">Apply</span><span class="lz-d">Ghi vài giá trị không bí mật ra nơi công bố.</span></div>
<div class="lz-step"><span class="lz-k">Nơi công bố</span><span class="lz-t">Hợp đồng</span><span class="lz-d">Quyền đọc riêng, tên ổn định, có người sở hữu.</span></div>
<div class="lz-step"><span class="lz-k">30-app</span><span class="lz-t">Đọc</span><span class="lz-d">Không cần chạm tới state của tầng dưới.</span></div>
</div>

<h3>PR này chạm tầng nào, ai phải duyệt</h3>
<p>CI (máy tự chạy kiểm tra khi có thay đổi) không nên plan mọi thứ mỗi lần. Nhưng cũng không được chỉ nhìn thư mục có tệp đổi: sửa một mô-đun là sửa mọi nơi dùng nó. Lưu thành <code>repo/tools/affected.mjs</code>:</p>
<pre><code class="language-javascript">// Các tệp đổi này buộc phải plan những tầng nào?  git diff --name-only | node tools/affected.mjs
// Theo được mô-đun cục bộ (source = "./..." hoặc "../..."), kể cả mô-đun gọi mô-đun.
// KHÔNG theo terraform_remote_state: tầng đang đọc output bị đổi sẽ không được liệt kê.
import fs from 'node:fs';
import path from 'node:path';

const changed = fs.readFileSync(0, 'utf8').split('&#92;n').filter(Boolean);

function folders(dir, seen = new Set()) {
  if (seen.has(dir)) return seen;
  seen.add(dir);
  for (const file of fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.tf'))) {
    const code = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const m of code.matchAll(/^&#92;s*source&#92;s*=&#92;s*"(&#92;.[^"]+)"/gm)) folders(path.join(dir, m[1]), seen);
  }
  return seen;
}

const result = [];
for (const env of fs.readdirSync('live').sort()) {
  for (const layer of fs.readdirSync(path.join('live', env)).sort()) {
    const dir = path.join('live', env, layer);
    const used = [...folders(dir)];
    if (changed.some((f) =&gt; used.includes(path.dirname(f)))) result.push(dir);
  }
}
console.log(result.join('&#92;n') || '(no layer needs a plan)');</code></pre>
<p>Rồi tới người duyệt. <code>repo/.github/CODEOWNERS</code> (tên <code>@labflow/…</code> là nhóm giả định):</p>
<pre><code class="language-text"># Dòng khớp CUỐI CÙNG thắng.
*                      @labflow/developers
/modules/              @labflow/platform
/live/*/10-network/    @labflow/platform
/live/*/20-data/       @labflow/platform @labflow/dba
/live/prod/30-app/     @labflow/release
/.github/              @labflow/platform</code></pre>
<p>GitHub chỉ chạy luật này trên kho thật, nên bài viết một mô phỏng nhỏ <code>repo/tools/owners.mjs</code>. Nó giữ đúng một quy tắc của <a href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">tài liệu CODEOWNERS</a> (dòng khớp <em>cuối cùng</em> thắng) và bỏ qua phần lớn cú pháp mẫu đường dẫn, quyền của người sở hữu, cấu hình bảo vệ nhánh:</p>
<pre><code class="language-javascript">// MÔ PHỎNG quy tắc "dòng khớp cuối cùng thắng" cho vài dạng mẫu dùng trong lab này.
import fs from 'node:fs';

// Dòng đầu nói rõ: đây là mô phỏng, không phải GitHub thật.
console.log('MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"');
const rules = fs.readFileSync('.github/CODEOWNERS', 'utf8')
  .split('&#92;n')
  .filter((l) =&gt; l &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; {
    const [pattern, ...owners] = l.split(/&#92;s+/);
    const body = pattern.replace(/^&#92;//, '').replaceAll('.', '&#92;&#92;.').replaceAll('*', '[^/]*');
    return { test: pattern === '*' ? /./ : new RegExp(&#96;^&#36;{body}&#96;), owners };
  });
for (const file of fs.readFileSync(0, 'utf8').split('&#92;n').filter(Boolean)) {
  const match = rules.filter((r) =&gt; r.test.test(file)).at(-1);
  console.log(&#96;&#36;{file}&#92;n  -&gt; &#36;{match?.owners.join(' ') ?? '(nobody)'}&#96;);
}</code></pre>
<p>Tạo kho Git cho lab, đổi <code>default = "v1"</code> thành <code>"v2"</code> trong <code>live/prod/30-app/main.tf</code>:</p>
<pre><code class="language-bash">git init -q &amp;&amp; git add -A &amp;&amp; git commit -qm base   <span class="tok-comment"># .gitignore đã loại state/</span>
<span class="tok-comment"># … sửa tệp, rồi:</span>
git diff --name-only
git diff --name-only | node tools/affected.mjs
git diff --name-only | node tools/owners.mjs</code></pre>
<div class="out">$ git diff --name-only
live/prod/30-app/main.tf
$ git diff --name-only | node tools/affected.mjs
live/prod/30-app
$ git diff --name-only | node tools/owners.mjs
MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"
live/prod/30-app/main.tf
  -&gt; @labflow/release</div>
<p>Hoàn tác (<code>git checkout -- .</code>), rồi sửa một ký tự trong mô-đun: <code>-&gt;</code> thành <code>=&gt;</code> ở <code>modules/record/main.tf</code>:</p>
<div class="out">$ git diff --name-only
modules/record/main.tf
$ git diff --name-only | node tools/affected.mjs
live/dev/30-app
live/prod/10-network
$ git diff --name-only | node tools/owners.mjs
MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"
modules/record/main.tf
  -&gt; @labflow/platform</div>
<pre><code class="language-bash">terraform -chdir=live/prod/10-network plan</code></pre>
<div class="out">$ terraform -chdir=live/prod/10-network plan
…
  # module.dns["@"].terraform_data.this will be updated in-place
  ~ resource "terraform_data" "this" {
        id     = "4aaf323b-810a-3fd9-a529-c433efc0411c"
      ~ input  = "@ -&gt; 203.0.113.10" -&gt; "@ =&gt; 203.0.113.10"
      ~ output = "@ -&gt; 203.0.113.10" -&gt; (known after apply)
…
Plan: 0 to add, 4 to change, 0 to destroy.</div>
<p>Một dòng trong mô-đun, bốn bản ghi prod đổi và dev cũng bị ảnh hưởng cùng lúc. Muốn dev đi trước thì mô-đun phải có phiên bản để prod còn ghim bản cũ (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">bài 5.2</a>). Hoàn tác bằng <code>git checkout -- .</code>.</p>
<p>Giới hạn của <code>affected.mjs</code>: nó chỉ theo mô-đun cục bộ và tệp nằm ngay trong thư mục; tệp mẫu ở thư mục con, <code>.tfvars</code> đặt ngoài, hay mô-đun gọi qua Git đều lọt. Trong CI bạn so với nhánh chính (<code>git diff --name-only origin/main...HEAD</code>). Không chắc thì plan thừa còn hơn thiếu.</p>
<p><strong>Giới hạn nguy hiểm nhất:</strong> script không đi theo mũi tên <code>terraform_remote_state</code>. Một PR đổi tên output ở <code>20-data</code> (đúng lỗi của thí nghiệm Hai) chỉ liệt kê <code>20-data</code>, không liệt kê <code>30-app</code>. Thêm <code>30-app</code> vào danh sách cũng <em>chưa đủ</em>: plan của nó trong PR đọc <em>state</em> hiện có của <code>20-data</code>, mà thay đổi chưa apply nên state vẫn còn tên cũ. Thử đổi <code>output "uploads_bucket"</code> thành <code>"bucket_name"</code>, <strong>không apply</strong>:</p>
<div class="out">$ git diff --name-only | node tools/affected.mjs
live/prod/20-data
$ terraform -chdir=live/prod/30-app plan
…
No changes. Your infrastructure matches the configuration.
…
$ git grep -n 'outputs&#92;.uploads_bucket' -- '*.tf'
live/prod/30-app/main.tf:27:    bucket   = data.terraform_remote_state.data.outputs.uploads_bucket</div>
<p>Plan báo <code>No changes</code>, nhưng sau khi gộp và apply <code>20-data</code> thì <code>30-app</code> sẽ hỏng. Thứ bắt được lỗi là lệnh cuối: <strong>mỗi output bị đổi tên hoặc xoá, tìm mọi nơi đang dùng nó</strong>. <code>git grep</code> chỉ thấy cách viết <code>outputs.tên</code> trong kho này; kho khác cũng đọc state đó thì phải hỏi chủ của chúng. Xong thì <code>git checkout -- .</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trong PR</span><span class="lz-t">Code mới</span><span class="lz-d">Output đã tên mới, state của 20-data vẫn tên cũ: plan 30-app im lặng.</span></div>
<div class="lz-step"><span class="lz-k">Sau khi gộp</span><span class="lz-t">Apply 20-data</span><span class="lz-d">Thành công; state bỏ tên cũ.</span></div>
<div class="lz-step"><span class="lz-k">Lần plan sau</span><span class="lz-t">30-app hỏng</span><span class="lz-d">Người phát hành nhận lỗi.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "tách state rồi" là xong, trong khi hai thư mục vẫn trỏ chung một sổ.</strong> Chép <code>live/prod/30-app</code> sang <code>live/staging/30-app</code> mà không sửa backend: "staging" sẽ sửa đúng tài nguyên prod, và vẫn đọc cơ sở dữ liệu prod. Công cụ tự viết bắt được cả hai (bản cho backend cục bộ; backend thật phải so cặp bucket + key):</p></div>
<div class="out">$ node tools/layers.mjs
dev  30-app      reads: -
prod  10-network  reads: -
prod  20-data     reads: -
prod  30-app      reads: 20-data
staging  30-app      reads: -
FAIL live/staging/30-app: shares state with live/prod/30-app
FAIL live/staging/30-app: reads another environment (live/prod/20-data)
[exit 1]</div>

<h3>Quyền apply theo tầng</h3>
<p>Chia thư mục chỉ chống được <em>nhầm tay</em>. Muốn chống cả cố ý, hoặc chống một pipeline bị chiếm, thì <strong>mỗi tầng phải có chìa riêng</strong>. Mỗi lần apply cần hai loại chìa: chìa mở <em>sổ</em> (backend) và chìa sửa <em>đồ thật</em> (provider).</p>
<table><thead><tr><th>Job apply</th><th>Chìa mở sổ</th><th>Chìa sửa đồ thật</th><th>Duyệt</th></tr></thead><tbody>
<tr><td>prod / 10-network</td><td>Chỉ bucket state mạng</td><td>Token Cloudflare <em>DNS Write</em> đúng một zone</td><td>Nhóm nền tảng</td></tr>
<tr><td>prod / 20-data</td><td>Chỉ bucket state dữ liệu</td><td>Token quản bucket, cơ sở dữ liệu; không có DNS</td><td>Nền tảng hoặc DBA (người quản CSDL)</td></tr>
<tr><td>prod / 30-app</td><td>Bucket state ứng dụng (và quyền đọc thêm nếu dùng remote state)</td><td>Chỉ đủ triển khai ứng dụng</td><td>Người phát hành</td></tr>
</tbody></table>
<p>Với Cloudflare R2 làm kho state, trang token của R2 cho phép giới hạn token quyền <em>Object Read &amp; Write</em> hoặc <em>Object Read only</em> vào một số bucket. Vì vậy nên <strong>một bucket cho mỗi tầng</strong>. Tệp <code>live/prod/20-data/backend.tf</code> (cấu hình R2 giải thích ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>; dùng thật thì khối này <em>thay</em> khối <code>backend "local"</code>):</p>
<pre><code class="language-text"># live/prod/20-data/backend.tf (cần Terraform &gt;= 1.10 vì use_lockfile)
terraform {
  backend "s3" {
    bucket = "labflow-tfstate-prod-data" # mỗi tầng một bucket, nên mỗi tầng một token
    key    = "terraform.tfstate"
    region = "auto"

    endpoints      = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }
    use_lockfile   = true
    use_path_style = true

    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng tài khoản Cloudflare; mới kiểm bằng <code>terraform fmt</code>) — trên máy bạn, cần thấy:</strong> với token giới hạn đúng bucket này, <code>terraform init</code> thành công; đổi tên bucket sang tầng khác thì bị từ chối truy cập. <strong>Đạt khi:</strong> bạn đã thử và thấy cả hướng bị từ chối.</p></div>
<div class="callout danger"><p><strong>Bắt buộc trước khi đưa vào CI: chuyển cả ba tầng prod sang backend từ xa. Không chạy workflow dưới đây với <code>backend "local"</code> của lab.</strong> Lab ghi state vào <code>state/</code>, thư mục này bị <code>.gitignore</code> loại, còn máy chạy của GitHub (runner) bị xoá sau mỗi job. Vì thế mỗi lần apply sẽ bắt đầu từ state rỗng và <em>tạo lại mọi thứ</em>; riêng <code>30-app</code> báo lỗi vì không có state của <code>20-data</code>.</p></div>
<p>Chuyển backend nghĩa là: mỗi tầng có khối <code>backend "s3"</code> riêng như trên, chuyển state đang có bằng <code>terraform init -migrate-state</code> (bài 4.2), và đổi cả khối <code>terraform_remote_state</code> trong <code>30-app</code> để đọc bucket của tầng dữ liệu. <code>use_lockfile</code> (khoá state bằng một tệp trong bucket) cần <strong>Terraform 1.10 trở lên</strong>, nên bản 1.5.7 của máy soạn không dùng được; workflow ghim 1.17.3. <code>layers.mjs</code> chỉ đọc <code>path</code> cục bộ, phải sửa nó theo bucket và key.</p>
<p>Phía CI, mỗi tầng một <strong>environment</strong> của GitHub: người duyệt riêng, secret riêng. Tên secret giống nhau nhưng giá trị mỗi environment một khác. Tệp <code>.github/workflows/apply-layer.yml</code>:</p>
<pre><code class="language-yaml"># TRƯỚC lần chạy đầu tiên:
# 1. Chuyển cả ba tầng prod sang backend từ xa. KHÔNG chạy tệp này với backend "local" của lab.
# 2. use_lockfile trong backend đó cần Terraform &gt;= 1.10.
# 3. Tạo prod-10-network, prod-20-data, prod-30-app, mỗi cái có người duyệt bắt buộc.
# 4. Chỉ đặt ba secret trong các environment đó, không đặt ở cấp repo hay organization.
name: apply-one-layer

on:
  workflow_dispatch:
    inputs:
      layer:
        description: Which prod layer to apply
        type: choice
        required: true
        options: [10-network, 20-data, 30-app]

permissions:
  contents: read

concurrency:
  group: tf-prod-&#36;{{ inputs.layer }}
  cancel-in-progress: false

jobs:
  apply:
    runs-on: ubuntu-24.04
    # Mỗi tầng một GitHub environment: người duyệt riêng, secret riêng.
    environment: prod-&#36;{{ inputs.layer }}
    defaults:
      run:
        working-directory: live/prod/&#36;{{ inputs.layer }}
    env:
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_ACCESS_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_SECRET_ACCESS_KEY }}
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_API_TOKEN }}
    steps:
      # Action được ghim theo SHA đầy đủ của commit; chú thích ghi số bản.
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: hashicorp/setup-terraform@b9cd54a3c349d3f38e8881555d616ced269862dd # v3.1.2
        with:
          terraform_version: 1.17.3
      - run: terraform init -input=false
      - run: terraform plan -input=false -out=plan.bin
      - run: terraform apply -input=false plan.bin</code></pre>
<p>Hai action được ghim bằng SHA đầy đủ của commit, vì tag như <code>v4.2.2</code> có thể bị trỏ sang commit khác còn SHA thì không. SHA ở trên tra ngày 08/12/2026; tự đối chiếu bằng <code>git ls-remote https://github.com/actions/checkout refs/tags/v4.2.2</code>. Tệp đã qua <code>actionlint</code> trên máy soạn (nó chỉ kiểm cú pháp, không kiểm backend hay environment):</p>
<div class="out">$ actionlint .github/workflows/apply-layer.yml
[exit 0]</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy được GitHub Actions) — trên repo của bạn, sau khi đã chuyển backend từ xa và tạo đủ ba environment, cần thấy:</strong> chọn tầng <code>20-data</code> thì job đứng chờ người duyệt của environment <code>prod-20-data</code>, và chỉ sau khi duyệt mới đọc được secret của nó. <strong>Đạt khi:</strong> job của tầng ứng dụng không có cách nào lấy secret của tầng dữ liệu.</p></div>
<h4>Hai cái bẫy làm chốt biến mất mà không báo gì</h4>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — environment chưa tạo thì GitHub tự tạo, và nó trống trơn.</strong> Theo <a href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">tài liệu GitHub</a>, job gọi một environment không tồn tại sẽ làm nó được tạo ra, không có người duyệt, luật bảo vệ hay secret nào. Job chạy thẳng. Gõ sai một chữ trong tên cũng vậy. <strong>Tránh:</strong> tạo đủ <code>prod-10-network</code>, <code>prod-20-data</code>, <code>prod-30-app</code> kèm <em>required reviewers</em> <strong>trước</strong> lần chạy đầu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — secret cùng tên nằm ở cấp repo hoặc organization.</strong> Job không cần environment nào, không cần ai duyệt, vẫn đọc được nó (secret của organization: nếu repo này được cấp). Tệ hơn: khi environment thiếu secret, job lặng lẽ dùng bản cấp trên, vì secret của environment chỉ <em>đè</em> khi nó có tồn tại. <strong>Tránh:</strong> ba secret <code>STATE_ACCESS_KEY_ID</code>, <code>STATE_SECRET_ACCESS_KEY</code>, <code>CLOUDFLARE_API_TOKEN</code> <strong>chỉ</strong> đặt ở cấp environment; đã lỡ đặt ở trên thì xoá và đổi khoá.</p></div>
<table><thead><tr><th>Secret đặt ở</th><th>Job nào đọc được</th><th>Có qua người duyệt?</th></tr></thead><tbody>
<tr><td>Organization hoặc repo</td><td>Job trong workflow của repo được cấp</td><td>Không</td></tr>
<tr><td>Environment <code>prod-20-data</code></td><td>Chỉ job khai <code>environment: prod-20-data</code></td><td>Có, nếu environment đã bật required reviewers</td></tr>
</tbody></table>
<p>Tự soát bằng <code>gh</code> (chưa chạy trong bài):</p>
<pre><code class="language-bash">gh api repos/OWNER/REPO/environments    <span class="tok-comment"># đủ ba tên, mỗi tên có protection_rules</span>
gh secret list                          <span class="tok-comment"># cấp repo: không được có ba tên trên</span>
gh secret list --env prod-20-data       <span class="tok-comment"># cấp environment: phải có</span></code></pre>
<p>Secret cấp organization xem trong phần cài đặt của organization.</p>
<p>Bốn điều phải nói thẳng:</p>
<ul>
<li>Theo tài liệu GitHub (đọc ngày 08/12/2026): trên gói Free, Pro và Team, <em>required reviewers</em> (người duyệt bắt buộc) chỉ có ở kho <strong>công khai</strong>; trên gói Free, secret của environment cũng chỉ có ở kho công khai. Kho riêng của đồ án có thể không có chốt này, hãy kiểm trước khi tin.</li>
<li>Ở bản phác thảo này người duyệt bấm <em>trước khi</em> plan chạy, nên chưa thấy plan. Luồng plan → đọc → duyệt → apply đúng nghĩa học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>; thay khoá sống lâu bằng OIDC ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>.</li>
<li>Người sửa được tệp workflow trên một nhánh có thể đổi tên environment mà job xin. Vì vậy chốt phải nằm ở <em>environment</em> (người duyệt, và chỉ cho nhánh <code>main</code> được deploy), không nằm ở nội dung tệp YAML. Giới hạn nhánh tên là <em>deployment branches and tags</em>: có ở mọi kho công khai; kho riêng cần gói Pro hoặc Team (theo cùng trang tài liệu).</li>
<li><code>CODEOWNERS</code> là quyền <strong>duyệt code</strong>, không phải quyền apply. Nó chỉ thành bắt buộc khi bật "Require review from Code Owners" trong bảo vệ nhánh; mặc định chỉ tự mời người duyệt. Nhiều chủ trên một dòng thì <em>một người</em> duyệt là đủ.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt dòng <code>*</code> ở cuối CODEOWNERS.</strong> Dòng khớp cuối cùng thắng, nên <code>*</code> nằm cuối sẽ đè mọi luật phía trên: thay đổi cơ sở dữ liệu chỉ còn cần một lập trình viên bất kỳ. Luật chung đặt đầu, luật riêng đặt sau. Và nhớ cho <code>/.github/</code> một chủ nghiêm khắc, không thì ai cũng sửa được chính bộ luật.</p></div>

<h3>Đã lỡ có một cuốn sổ lớn: tách dần</h3>
<p>Đừng xoá đi dựng lại. Tách là chuyển <em>dòng ghi sổ</em> sang sổ khác, đồ thật không đổi. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">Bài 4.4</a> đã chuyển một tài nguyên; ở đây tách hẳn hai tầng, và địa chỉ bản ghi DNS đổi luôn sang dạng mô-đun.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sao lưu</span><span class="lz-d">Giữ bản state gốc, hẹn mọi người không apply trong lúc làm.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chuyển dòng sổ</span><span class="lz-d">Từng tài nguyên, một tầng mỗi đợt.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cắt code</span><span class="lz-d">Bỏ khối đã chuyển khỏi thư mục cũ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Plan cả hai bên</span><span class="lz-d">Không tạo, sửa, xoá hay thay tài nguyên nào.</span></div>
</div>
<p>Làm trên bản sao để không đụng lab chính:</p>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc
cp -r mot-cuc split
cp -r repo repo-split &amp;&amp; rm -rf repo-split/state repo-split/live/prod/*/.terraform &amp;&amp; mkdir repo-split/state
cd split
cp terraform.tfstate before-split.tfstate        <span class="tok-comment"># sao lưu</span>
for k in '@' www api cdn; do
  terraform state mv -state-out=../repo-split/state/prod-network.tfstate &#92;
    "terraform_data.dns[&#92;"$k&#92;"]" "module.dns[&#92;"$k&#92;"].terraform_data.this"
done
terraform state mv -state-out=../repo-split/state/prod-network.tfstate terraform_data.firewall terraform_data.firewall
for r in uploads database backups; do
  terraform state mv -state-out=../repo-split/state/prod-data.tfstate terraform_data.$r terraform_data.$r
done</code></pre>
<div class="out">$ terraform state mv -state-out=../repo-split/state/prod-network.tfstate 'terraform_data.dns["@"]' 'module.dns["@"].terraform_data.this'
Move "terraform_data.dns[&#92;"@&#92;"]" to "module.dns[&#92;"@&#92;"].terraform_data.this"
Successfully moved 1 object(s).
…
$ terraform state mv -state-out=../repo-split/state/prod-data.tfstate 'terraform_data.database' 'terraform_data.database'
Move "terraform_data.database" to "terraform_data.database"
Successfully moved 1 object(s).
$ terraform state mv -state-out=../repo-split/state/prod-data.tfstate 'terraform_data.backups' 'terraform_data.backups'
Move "terraform_data.backups" to "terraform_data.backups"
Successfully moved 1 object(s).</div>
<p>Giờ mở <code>split/main.tf</code>, xoá từ dòng <code># Mạng và DNS</code> tới ngay trước <code># Ứng dụng</code>. Rồi plan cả ba nơi (hai thư mục mới cần <code>init</code> trước):</p>
<pre><code class="language-bash">terraform plan
cd ../repo-split
terraform -chdir=live/prod/10-network init &amp;&amp; terraform -chdir=live/prod/10-network plan
terraform -chdir=live/prod/20-data init &amp;&amp; terraform -chdir=live/prod/20-data plan</code></pre>
<div class="out">$ terraform plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/prod/10-network plan
…
Changes to Outputs:
  + server_ip = "203.0.113.10"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.
$ terraform -chdir=live/prod/20-data plan
…
Changes to Outputs:
  + database_host  = "db.internal:5432"
  + uploads_bucket = "labflow-uploads"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.</div>
<p>Plan không tạo, sửa, xoá hay thay tài nguyên nào; chỉ còn output mới cần ghi vào sổ. Đó là tiêu chí xong.</p>
<h4>Khi sổ nằm ở backend từ xa</h4>
<p><code>-state</code> và <code>-state-out</code> là tuỳ chọn cũ, <strong>chỉ làm việc với tệp state cục bộ</strong>. Với backend từ xa, bạn tải hai sổ về thành tệp, chuyển giữa hai tệp, rồi đẩy từng tệp về đúng chỗ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. pull</span><span class="lz-t">Tải cả hai sổ</span><span class="lz-d">Nguồn và đích, kèm bản sao. Ngừng mọi apply từ đây.</span></div>
<div class="lz-step"><span class="lz-k">2. mv</span><span class="lz-t">Chuyển giữa hai tệp</span><span class="lz-d">Trong một thư mục trống, không có tệp .tf hay backend.</span></div>
<div class="lz-step"><span class="lz-k">3. code</span><span class="lz-t">Chuyển khối resource</span><span class="lz-d">Cắt ở thư mục cũ, dán sang thư mục mới.</span></div>
<div class="lz-step"><span class="lz-k">4. push</span><span class="lz-t">So lại rồi đẩy hai lần</span><span class="lz-d">Sổ chưa ai đổi mới đẩy. Mỗi tệp từ đúng thư mục của nó: nguồn trước, đích sau.</span></div>
<div class="lz-step"><span class="lz-k">5. plan</span><span class="lz-t">Kiểm cả hai</span><span class="lz-d">Không tài nguyên nào được tạo, sửa, xoá hay thay.</span></div>
</div>
<p>Diễn tập được ngay: hai thư mục dùng backend cục bộ <em>đóng thế</em> cho hai sổ từ xa (các lệnh <code>pull</code>/<code>push</code> giống nhau; máy soạn chưa chạy với backend từ xa thật). <code>rehearse/old/main.tf</code>, sổ nguồn:</p>
<pre><code class="language-text">terraform {
  backend "local" {
    path = "../store/old.tfstate" # đóng thế cho sổ từ xa
  }
}

resource "terraform_data" "database" {
  input = "labflow-db"
}

resource "terraform_data" "app" {
  input = "labflow-app:v1"
}</code></pre>
<p><code>rehearse/new/main.tf</code>, sổ đích đã có sẵn một tài nguyên:</p>
<pre><code class="language-text">terraform {
  backend "local" {
    path = "../store/new.tfstate" # sổ đích đã có state sẵn
  }
}

resource "terraform_data" "uploads" {
  input = "labflow-uploads"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/cau-truc/rehearse
terraform -chdir=old init &amp;&amp; terraform -chdir=old apply
terraform -chdir=new init &amp;&amp; terraform -chdir=new apply

<span class="tok-comment"># 1. Ngừng mọi apply. Tải CẢ HAI sổ và giữ bản sao.</span>
mkdir bench
terraform -chdir=old state pull &gt; bench/src.tfstate
terraform -chdir=new state pull &gt; bench/dst.tfstate
cp bench/src.tfstate bench/src.before
cp bench/dst.tfstate bench/dst.before

<span class="tok-comment"># 2. Chuyển trong thư mục trống bench/.</span>
cd bench
terraform state mv -state=src.tfstate -state-out=dst.tfstate &#92;
  terraform_data.database terraform_data.database
cd ..

<span class="tok-comment"># 3. Bằng tay: cắt khối "database" khỏi old/main.tf, dán vào new/main.tf.</span>

<span class="tok-comment"># 4. Sổ trên backend còn y như lúc tải không? Phải thấy đủ hai dòng "unchanged".</span>
terraform -chdir=old state pull | diff - bench/src.before &amp;&amp; echo "old: unchanged"
terraform -chdir=new state pull | diff - bench/dst.before &amp;&amp; echo "new: unchanged"

<span class="tok-comment"># 5. Đẩy từng tệp từ đúng thư mục của nó. Không dùng -force.</span>
terraform -chdir=old state push ../bench/src.tfstate
terraform -chdir=new state push ../bench/dst.tfstate

<span class="tok-comment"># 6. Kiểm cả hai bên.</span>
terraform -chdir=old state list
terraform -chdir=new state list
terraform -chdir=old plan
terraform -chdir=new plan</code></pre>
<p>Output trên máy soạn (bước 2, 4, 5, 6; <code>state push</code> thành công thì không in gì):</p>
<div class="out">$ terraform state mv -state=src.tfstate -state-out=dst.tfstate terraform_data.database terraform_data.database
Move "terraform_data.database" to "terraform_data.database"
Successfully moved 1 object(s).
$ terraform -chdir=old state pull | diff - bench/src.before &amp;&amp; echo "old: unchanged"
old: unchanged
$ terraform -chdir=new state pull | diff - bench/dst.before &amp;&amp; echo "new: unchanged"
new: unchanged
$ terraform -chdir=old state push ../bench/src.tfstate
$ terraform -chdir=new state push ../bench/dst.tfstate
$ terraform -chdir=old state list
terraform_data.app
$ terraform -chdir=new state list
terraform_data.database
terraform_data.uploads
$ terraform -chdir=old plan
terraform_data.app: Refreshing state... [id=6efd3631-0e19-5719-4423-f7144c0ecdea]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform -chdir=new plan
terraform_data.uploads: Refreshing state... [id=019e5491-cdec-99cf-05bd-632e1331fe8c]
terraform_data.database: Refreshing state... [id=3cfb78f8-3247-4826-6eae-cc0446276825]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<ul>
<li><strong>Sổ đích đã có state thì bắt buộc phải <code>pull</code></strong> rồi chuyển <em>vào</em> tệp đó. Nếu chuyển vào một tệp mới tạo, <code>push</code> sẽ bị từ chối vì khác lineage; ép bằng <code>-force</code> thì mất dòng của <code>uploads</code>. Sổ đích chưa có gì thì <code>pull</code> cho ra tệp rỗng, và các bước vẫn giữ nguyên.</li>
<li><strong>Đừng trông vào <code>push</code> để phát hiện người khác vừa apply.</strong> Nó chỉ so mã dòng dõi (<em>lineage</em>) và số thứ tự (<em>serial</em>) của sổ. Mỗi lệnh <code>state mv</code> làm số của tệp tăng thêm, nên sau vài lệnh, tệp của bạn có thể mang số <em>cao hơn</em> sổ mà đồng đội vừa ghi: thử trên máy soạn, <code>push</code> thành công và thay đổi của họ biến mất khỏi sổ. Chốt thật là ngừng mọi apply (kể cả pipeline) và bước 4.</li>
<li>Bước 4 thấy khác, hoặc <code>push</code> bị từ chối: đừng thêm <code>-force</code>, <code>pull</code> lại và làm từ đầu. Nếu một lệnh <code>push</code> đã qua còn lệnh kia hỏng, giữ nguyên <code>bench/</code>, đừng cho ai apply, và xử lý xong lệnh còn lại trước.</li>
<li>Các tệp trong <code>bench/</code> chứa toàn bộ state, kể cả bí mật. Không commit; xoá sau khi đã plan sạch.</li>
</ul>
<h4>Cách khác: gỡ rồi import</h4>
<p>Thứ tự quan trọng: <strong>gỡ trước, nhận sau</strong>.</p>
<ol>
<li>Ngừng mọi apply. Ghi lại ID thật của tài nguyên (<code>terraform state show</code>).</li>
<li>Ở thư mục cũ: <code>terraform state rm &lt;địa chỉ&gt;</code> và bỏ khối code tương ứng. <code>state rm</code> chỉ xoá dòng ghi sổ, không xoá đồ thật.</li>
<li>Ở thư mục mới: thêm khối code, rồi <code>terraform import &lt;địa chỉ&gt; &lt;ID&gt;</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>; không phải loại tài nguyên nào cũng import được, kiểm trước khi gỡ).</li>
<li>Plan cả hai bên.</li>
</ol>
<p>Tuyệt đối không để một tài nguyên nằm trong hai sổ: hai cấu hình sẽ giành nhau sửa nó, và <code>destroy</code> ở bên này xoá mất đồ của bên kia.</p>

<h3>Góc kẻ xấu và một sự cố thật</h3>
<p><strong>Kẻ xấu nghĩ gì:</strong> "pipeline nào cầm nhiều chìa nhất?". Một action (khối dựng sẵn của GitHub Actions) bị chèn mã chạy trong job có token toàn quyền thì mất toàn quyền. Tháng 3/2025, action phổ biến <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066). Ghim action theo SHA giảm khả năng dính; chìa nhỏ theo tầng giảm thứ bị mất <em>khi đã</em> dính. Ghi nhớ thêm: <code>plan</code> không vô hại, nó chạy provider và data source bằng khoá thật, nên đừng cho PR của người lạ chạy plan với khoá prod.</p>
<p><strong>Sự cố thật:</strong> sáng 28/02/2017, một thành viên nhóm S3 của AWS chạy lệnh định gỡ vài máy của một hệ thống con của S3, nhưng một tham số gõ sai làm gỡ nhiều máy hơn hẳn, và S3 vùng us-east-1 gián đoạn. Đây không phải Terraform. Nhưng cách AWS sửa chính là bài này: công cụ gỡ chậm hơn, chặn khi xuống dưới mức tối thiểu, và chia dịch vụ thành các phần nhỏ hơn nữa (họ gọi là <em>cell</em>) để <em>giảm blast radius</em> và phục hồi nhanh hơn.</p>

<h3>Với cuongthai.com: khi nào mới đáng</h3>
<p>Hiện tại: một VPS, Docker Compose, deploy bằng một script chạy tay, ảnh và video trên R2. Chưa có đội nhiều người, chưa có nhiều state. Ba tầng với ba bộ khoá là quá tay. Ý đáng mang theo ngay: thứ <strong>không dựng lại được</strong> (dữ liệu PostgreSQL, bucket ảnh) không nên đi cùng chuyến với thứ đổi hằng ngày (ảnh Docker của ứng dụng).</p>
<p>Khi bắt đầu quản DNS và bucket R2 bằng Terraform, hai state là hợp lý: "thứ lâu dài" (zone, bucket, có <code>prevent_destroy</code>) và "thứ hay đổi". Thêm tầng và phân quyền khi có người thứ hai cùng apply, hoặc khi CI bắt đầu apply thay bạn.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Dựng lại từ số 0 sau thảm hoạ?</strong> Chạy theo số: 10, 20 (rồi phục hồi dữ liệu), 30. Viết thứ tự này vào runbook (sổ tay thao tác); diễn tập ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">bài 12.4</a>.</li>
<li><strong>Hai tầng cần nhau qua lại?</strong> Đó là vòng phụ thuộc. Hoặc gộp lại, hoặc tách phần dùng chung xuống một tầng thấp hơn.</li>
<li><strong>Một thay đổi phải đụng hai tầng?</strong> Hai lần apply, tầng dưới trước, và viết thay đổi sao cho trạng thái ở giữa vẫn chạy được.</li>
<li><strong>Plan vẫn chậm và dài sau khi tách?</strong> Xem tầng nào phình to nhất; thường là một tầng "linh tinh" nhét mọi thứ.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu ở dự án outsourcing, bạn thường nhận một repo người khác viết. Trước khi gõ <code>apply</code>:</p>
<ul>
<li>Liệt kê mọi thư mục có khối <code>backend</code>: đó là danh sách state thật.</li>
<li>Tìm <code>terraform_remote_state</code> để vẽ mũi tên giữa các state; hỏi thứ tự apply và runbook khi state hỏng hay khoá kẹt.</li>
<li>Đọc <code>CODEOWNERS</code> và pipeline: ai duyệt, job nào cầm khoá nào.</li>
<li>Mỗi thay đổi đi qua PR có plan đính kèm của <em>từng</em> tầng bị ảnh hưởng; không sửa tay trên console (trang quản trị web), không apply prod từ laptop.</li>
</ul>
<p>Khách hàng có thể bắt dùng Jenkins, GitLab CI hay Azure DevOps. Tên chốt duyệt khác nhau, ý giữ nguyên: mỗi tầng một sổ, một bộ khoá, một người duyệt.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Vì sao không để tất cả trong một state?"</strong></p>
<p>Trả lời mẫu: "Một lần apply chạm được mọi thứ, plan dài khó review, khoá state chặn cả đội, và ai apply cũng cần quyền trên mọi thứ." Đào sâu: "Vì sao quyền lại liên quan?" — plan đọc lại mọi tài nguyên trong state. Lỗi hay gặp: chỉ nói "cho gọn".</p>
<p><strong>2. (Intern/Fresher) "Bạn chia state theo tiêu chí nào?"</strong></p>
<p>Trả lời mẫu: "Nhịp thay đổi, mức thiệt hại, người được phép đổi; ví dụ mạng, dữ liệu, ứng dụng." Đào sâu: "Vì sao không chia thật nhỏ?" — thêm thứ tự và phụ thuộc phải quản. Lỗi hay gặp: nhầm với tách môi trường; đó là trục khác.</p>
<p><strong>3. (1–2 năm) "State này lấy giá trị của state kia bằng cách nào, rủi ro gì?"</strong></p>
<p>Trả lời mẫu: "<code>terraform_remote_state</code> đọc output; nhưng cần quyền đọc cả state nguồn. Nếu có bí mật thì công bố qua kho tham số." Đào sâu: "Tầng dưới đổi tên output thì sao?" — nó vẫn apply được, tầng trên hỏng ở lần plan sau. Lỗi hay gặp: "Terraform sẽ tự chạy tầng phụ thuộc".</p>
<p><strong>4. (3+ năm) "Bạn tiếp quản một state vài trăm tài nguyên. Tách thế nào?"</strong></p>
<p>Trả lời mẫu: "Vẽ phụ thuộc, tách dần từ phần quý và ít phụ thuộc, sao lưu, khoá việc apply, chuyển bằng <code>state mv</code> hoặc import, tiêu chí xong là plan không tạo, sửa, xoá hay thay tài nguyên nào (chỉ có thể còn thay đổi output)." Đào sâu: "Vì sao không dùng <code>-target</code> cho nhanh?" — chỉ giấu thay đổi, không giảm quyền hay phạm vi. Lỗi hay gặp: "destroy rồi apply lại".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>repo</code>, đưa mọi tệp về như bài (<code>git checkout -- .</code>), rồi thêm <code>"shop"</code> vào <code>toset([...])</code> của <code>10-network</code> và plan tầng đó.</li>
<li>Thêm vào cuối <code>20-data/main.tf</code> một khối <code>data "terraform_remote_state" "app"</code> trỏ tới <code>../../../state/prod-app.tfstate</code> (viết nhiều dòng như trong <code>30-app</code>). Chạy <code>node tools/layers.mjs</code>.</li>
<li>Hoàn tác bước 2. Chuyển dòng <code>*</code> của <code>CODEOWNERS</code> xuống cuối, chạy <code>echo live/prod/20-data/main.tf | node tools/owners.mjs</code>, rồi hoàn tác.</li>
<li>Viết ra giấy cho đồ án của bạn (hoặc LabFlow): bảng 3 cột "tài nguyên · tầng · ai apply", ít nhất 6 dòng.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 kết thúc bằng <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; bước 2 in dòng <code>FAIL live/prod/20-data: reads a layer above it (live/prod/30-app)</code>; bước 3 in <code>-&gt; @labflow/developers</code> cho tệp dữ liệu; bước 4 không có tài nguyên nào nằm ở hai tầng.</p></div>
<div class="out">$ terraform -chdir=live/prod/10-network plan
…
Plan: 1 to add, 0 to change, 0 to destroy.
$ node tools/layers.mjs
…
FAIL live/prod/20-data: reads a layer above it (live/prod/30-app)
…
$ echo live/prod/20-data/main.tf | node tools/owners.mjs
MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com "About code owners"
live/prod/20-data/main.tf
  -&gt; @labflow/developers</div>
<p>Mốc dự án 5 (module <code>site</code>, dev/prod và cách chia tầng) nộp ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-5-lab">Lab chương 5</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blast radius (phạm vi ảnh hưởng)</span><span class="v">Mọi thứ một lần chạy có thể làm hỏng.</span></div>
<div class="kv"><span class="k">Layer (tầng hạ tầng)</span><span class="v">Nhóm tài nguyên có thư mục, state và quyền riêng.</span></div>
<div class="kv"><span class="k">Root module (mô-đun gốc)</span><span class="v">Thư mục bạn đứng để chạy Terraform, ứng với một state.</span></div>
<div class="kv"><span class="k">Remote state data source (đọc state khác)</span><span class="v">Lấy output của cấu hình khác; cần quyền đọc cả sổ đó.</span></div>
<div class="kv"><span class="k">Resource targeting (nhắm tài nguyên)</span><span class="v">Cờ -target, chỉ dùng khi cứu hộ.</span></div>
<div class="kv"><span class="k">Code owner (người sở hữu mã)</span><span class="v">Người hoặc nhóm được mời duyệt khi đường dẫn của họ bị đổi.</span></div>
<div class="kv"><span class="k">Least privilege (quyền tối thiểu)</span><span class="v">Mỗi job chỉ cầm đúng chìa cho việc của nó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phạm vi ảnh hưởng của một lần chạy là cả state đang đứng cộng với quyền của khoá đang cầm.</li>
<li>Chia state theo nhịp đổi, mức thiệt hại và người được đổi; mạng, dữ liệu, ứng dụng là điểm xuất phát tốt.</li>
<li><code>-target</code> chỉ giấu bớt plan; tách cấu hình mới thật sự thu nhỏ phạm vi.</li>
<li>Qua ranh giới state, Terraform không canh thứ tự hay người đang dựa vào; output là hợp đồng phải giữ.</li>
<li>Mỗi tầng một bucket, một token, một người duyệt; CODEOWNERS chỉ là duyệt code, không phải quyền apply.</li>
<li>Tách một state lớn là chuyển dòng sổ, và chỉ xong khi plan không tạo, sửa, xoá hay thay tài nguyên nào (chỉ có thể còn thay đổi output).</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/style" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Terraform — Style Guide</span><span class="lc-sub">Đọc mục tổ chức repo, chia state và những gì không được commit.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Terraform — terraform_remote_state</span><span class="lc-sub">Cảnh báo về quyền đọc toàn bộ state và các cách thay thế.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh plan</span><span class="lc-sub">-target và -detailed-exitcode.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Thứ tự ưu tiên của các dòng và cách bắt buộc duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub — Deployments and environments</span><span class="lc-sub">Người duyệt, secret theo environment và giới hạn theo gói.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — API tokens</span><span class="lc-sub">Các mức quyền và cách giới hạn token vào từng bucket.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS — Tóm tắt sự cố S3 us-east-1, 28/02/2017</span><span class="lc-sub">Một tham số sai, và cách họ thu nhỏ phạm vi ảnh hưởng sau đó.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Vì sao chìa trong CI cần nhỏ và action cần ghim.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: split one state into a module, environments and layers + milestone 5|||5.5 — 🧪 Lab 5: tách một state thành module, môi trường, tầng + 🛠 Mốc dự án 5",
      slug: "iac-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Gộp cả chương 5: đưa sáu tài nguyên đang chạy vào module có tag, tách dev và prod, tách tầng dữ liệu mà không tạo lại gì, chặn một bản phát hành định xoá bucket.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Chapter 5 lab + Project milestone 5</span>
<h2>One folder, one state, dev and prod together: split them into a module and separate environments without recreating anything</h2>
<p class="lead">You take over a running configuration where dev (the environment for trying things) and prod (the real one) live in the same place. The lab turns all of chapter 5 into five PRs with a six-check grader. When you finish you can prove that you extracted a module, pinned its version, split the state (the ledger of what Terraform manages) by environment and by layer, and stopped a release that was about to delete a bucket (a file container).</p>

<h3>Context: "do not touch that folder"</h3>
<p>This is an invented situation. A student team builds LabFlow (booking lab rooms, borrowing equipment). The infrastructure has six objects: for each environment one DNS record (the line saying which machine a domain points to), one upload bucket and one database. All six sit in one <code>main.tf</code> with one state. The handover says:</p>
<blockquote><p>"It works. To change something in dev, copy the prod block and rename it. Careful, one apply touches both."</p></blockquote>
<p>Everyday picture: two flats sharing one circuit breaker and one repair ledger. To change a bulb in one, you cut power to the other. Your job: draw a standard room design (a module), give each flat its own breaker (its own state), and keep the safe (the data) in a separately locked room. No demolishing and rebuilding.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Variables, outputs and modules</a>: a module (a reusable group of configuration) is like a function, called with different arguments for dev and prod. This lab does not re-teach the syntax. It makes you introduce a module into an <em>already applied</em> configuration, where one wrong address means one destroyed object.</p></div>
<table><thead><tr><th>Chapter 5 lesson</th><th>Where the lab uses it</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1 — Writing modules</a></td><td>PR 1: small interface, <code>validation</code> (checking values at the door), outputs</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2 — Versioning modules</a></td><td>PR 2 and PR 5: Git tags, <code>?ref=</code>, a bad release, a gate against deletes</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3 — Environments</a></td><td>PR 3: one folder and one state per environment; dev first, prod second</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4 — Repository structure and blast radius</a></td><td>PR 4: a separate data layer, outputs read through <code>terraform_remote_state</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">Build and photograph</span><span class="lz-d">Apply six objects, record their IDs, look at the blast radius.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Wrap into a module</span><span class="lz-d">Use <code>moved</code>; recreate nothing.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Release v1.0.0</span><span class="lz-d">Module goes to its own Git repo, tag pinned.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">dev moves out</span><span class="lz-d">Move ledger rows into dev's own state.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">prod in two layers</span><span class="lz-d">Data in one ledger, application in another.</span></div>
<div class="lz-step"><span class="lz-k">PR 5</span><span class="lz-t">A bad release</span><span class="lz-d">Catch it in dev, fix with a new version, only then prod.</span></div>
</div>
<p>A <strong>PR</strong> (pull request — a proposal to merge a change so others can review it) in this lab is one commit with three lines of notes: what changes, what <code>plan</code> (the preview of changes) says, how to go back.</p>

<h3>Task and requirements</h3>
<ol>
<li>Apply the handed-over version and run <code>chup.mjs</code> (the snapshot script) once before changing anything.</li>
<li>PR 1: write the module <code>app/modules/site</code> with three variables <code>environment</code> (only <code>dev</code> or <code>prod</code>), <code>zone</code>, <code>origin_ip</code> (server address); two resources inside named <code>dns</code> and <code>bucket</code>; two outputs <code>url</code> and <code>bucket_name</code>. Call it twice: <code>module "dev_site"</code> and <code>module "prod_site"</code>. The two databases stay outside. The plan must read <code>0 to add, 0 to change, 0 to destroy</code>.</li>
<li>PR 2: move the module to a Git repo <code>iac-modules/</code>, path <code>modules/site</code>, tag <code>v1.0.0</code>. Callers use <code>?ref=v1.0.0</code>. The plan says "No changes".</li>
<li>PR 3: create <code>live/dev/</code> with <code>module "site"</code> and <code>terraform_data.db</code>. Move dev's three ledger rows into this folder's state.</li>
<li>PR 4: create <code>live/prod/20-data/</code> (database only, named <code>terraform_data.db</code>, with <code>prevent_destroy</code> — a latch that forbids destroying, output <code>database_name</code>) and <code>live/prod/30-app/</code> (<code>module "site"</code>, reading <code>database_name</code> from the layer below). The state of <code>app/</code> must end up empty.</li>
<li>PR 5: release a teammate's change, dev first and prod second. At the end <code>node cham.mjs</code> (the grader) prints <code>6/6 checks pass</code>.</li>
<li>Read the plan before every apply. No state file or plan file goes into Git.</li>
</ol>
<p><strong>Limits:</strong> no cloud, no network. <code>terraform_data</code> is a built-in resource that only records values in state; here it stands in for the DNS record, the bucket and the database. So "nothing was destroyed" is checked through IDs in the ledger, not by looking at a real bucket. <code>labflow.example</code> and <code>203.0.113.x</code> are names and addresses reserved for documentation.</p>

<h3>Preparation</h3>
<p>You need the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, plus Node 22 or newer and Git. On Windows work inside WSL2 (Linux running inside Windows). The output below was produced on macOS arm64 with this Terraform; your IDs, commit hashes and some line order will differ.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab5/app &amp;&amp; cd ~/iac-lab/lab5
pwd      # write this down: from PR 2 on you need the absolute path</code></pre>
<p>The authoring machine ran every command from <code>lab5/</code> with <code>-chdir</code> ("act as if standing in that folder"), adding <code>-no-color</code> and <code>-auto-approve</code>. You run <code>apply</code> without <code>-auto-approve</code>, read the plan, then type <code>yes</code>. In the output the lab folder appears as <code>/home/you/iac-lab/lab5</code>.</p>

<h3>Starter code and the grader</h3>
<p>Save as <code>app/main.tf</code>:</p>
<pre><code class="language-text"># LabFlow hosting, dev and prod, one folder, one state. It works. Nobody dares to touch it.

terraform {
  required_version = "&gt;= 1.5.0"
}

# Each terraform_data below stands in for one real thing.
resource "terraform_data" "dev_dns" {
  input = "dev.labflow.example -&gt; 203.0.113.10"
}

resource "terraform_data" "dev_bucket" {
  input            = "labflow-dev-uploads"
  triggers_replace = "labflow-dev-uploads"
}

resource "terraform_data" "dev_db" {
  input            = "labflow-dev-db"
  triggers_replace = "labflow-dev-db"
}

resource "terraform_data" "prod_dns" {
  input = "labflow.example -&gt; 203.0.113.20"
}

resource "terraform_data" "prod_bucket" {
  input            = "labflow-prod-uploads"
  triggers_replace = "labflow-prod-uploads"
}

resource "terraform_data" "prod_db" {
  input            = "labflow-prod-db"
  triggers_replace = "labflow-prod-db"
}</code></pre>
<pre><code class="language-bash">terraform -chdir=app init
terraform -chdir=app apply
terraform -chdir=app state list</code></pre>
<div class="out">…
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
$ terraform -chdir=app state list
terraform_data.dev_bucket
terraform_data.dev_db
terraform_data.dev_dns
terraform_data.prod_bucket
terraform_data.prod_db
terraform_data.prod_dns</div>
<p>You do not write the next three files. Put them all in <code>lab5/</code>. <code>chup.mjs</code> records the ID of every object <em>before</em> you change anything:</p>
<pre><code class="language-javascript">// Remember the ID of every object before changing anything. Run once.
import fs from 'node:fs';

const state = JSON.parse(fs.readFileSync('app/terraform.tfstate', 'utf8'));
const ids = {};
for (const r of state.resources) {
  ids[&#96;&#36;{r.type}.&#36;{r.name}&#96;] = r.instances[0].attributes.id;
}
fs.writeFileSync('ids-goc.json', &#96;&#36;{JSON.stringify(ids, null, 2)}&#92;n&#96;);
console.log(&#96;saved &#36;{Object.keys(ids).length} object IDs to ids-goc.json&#96;);</code></pre>
<p><code>cham.mjs</code> grades six criteria:</p>
<pre><code class="language-javascript">// Grader for lab 5. Usage (from the lab5 folder): node cham.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const dirs = { dev: 'live/dev', data: 'live/prod/20-data', app: 'live/prod/30-app' };

// address -&gt; id for the managed resources of one state file
function read(file) {
  const found = new Map();
  if (!fs.existsSync(file)) return found;
  for (const r of JSON.parse(fs.readFileSync(file, 'utf8')).resources) {
    if (r.mode !== 'managed') continue;
    const prefix = r.module ? &#96;&#36;{r.module}.&#96; : '';
    found.set(&#96;&#36;{prefix}&#36;{r.type}.&#36;{r.name}&#96;, r.instances[0].attributes.id);
  }
  return found;
}
const old = read('app/terraform.tfstate');
const state = Object.fromEntries(Object.entries(dirs).map(([k, d]) =&gt; [k, read(&#96;&#36;{d}/terraform.tfstate&#96;)]));

// where each of the six original objects must live now
const home = {
  'terraform_data.dev_dns': ['dev', 'module.site.terraform_data.dns'],
  'terraform_data.dev_bucket': ['dev', 'module.site.terraform_data.bucket'],
  'terraform_data.dev_db': ['dev', 'terraform_data.db'],
  'terraform_data.prod_dns': ['app', 'module.site.terraform_data.dns'],
  'terraform_data.prod_bucket': ['app', 'module.site.terraform_data.bucket'],
  'terraform_data.prod_db': ['data', 'terraform_data.db'],
};
const places = Object.values(home);
const ids = JSON.parse(fs.readFileSync('ids-goc.json', 'utf8'));

const ref = (key) =&gt; {
  const file = &#96;&#36;{dirs[key]}/main.tf&#96;;
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').match(/source&#92;s*=&#92;s*"git::[^"]*&#92;?ref=(v&#92;d+&#92;.&#92;d+&#92;.&#92;d+)"/)?.[1] ?? null;
};
const atLeast = (v, min) =&gt; v !== null &amp;&amp; v.slice(1).localeCompare(min, undefined, { numeric: true }) &gt;= 0;

const tf = (key, ...args) =&gt; {
  if (!fs.existsSync(&#96;&#36;{dirs[key]}/main.tf&#96;)) return { status: 1, text: '' };
  const r = spawnSync('terraform', [&#96;-chdir=&#36;{dirs[key]}&#96;, ...args, '-no-color', '-input=false'], { encoding: 'utf8' });
  return { status: r.status, text: &#96;&#36;{r.stdout}&#36;{r.stderr}&#96; };
};

const refused = tf('data', 'plan', '-destroy');
const checks = [
  ['old state is empty; each new state holds only its own objects',
    old.size === 0 &amp;&amp; Object.entries(state).every(([key, found]) =&gt; found.size &gt; 0
      &amp;&amp; [...found.keys()].every((a) =&gt; a === 'module.site.terraform_data.status'
        || places.some(([k, addr]) =&gt; k === key &amp;&amp; addr === a)))],
  ['all 6 original objects kept their IDs',
    Object.entries(home).every(([was, [key, now]]) =&gt; state[key].get(now) === ids[was])],
  ['dev and prod pin the same module tag, v1.1.1 or newer',
    ref('dev') === ref('app') &amp;&amp; atLeast(ref('dev'), '1.1.1')],
  ['the data layer refuses a destroy plan',
    refused.status !== 0 &amp;&amp; refused.text.includes('Instance cannot be destroyed')],
  ['both environments have the status record',
    ['dev', 'app'].every((k) =&gt; state[k].has('module.site.terraform_data.status'))],
  ['all three plans report no changes',
    Object.keys(dirs).every((k) =&gt; tf(k, 'plan', '-detailed-exitcode').status === 0)],
];

for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'}  &#36;{name}&#96;);
const passed = checks.filter(([, ok]) =&gt; ok).length;
console.log(&#96;&#36;{passed}/&#36;{checks.length} checks pass&#96;);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>
<p><code>cong.mjs</code> is the gate: it reads the plan as JSON (the machine-readable form) and refuses if anything is deleted. Same idea as the gate in lesson 5.2.</p>
<pre><code class="language-javascript">// Gate: read "terraform show -json &lt;planfile&gt;" from stdin, refuse any deletion.
let text = '';
for await (const chunk of process.stdin) text += chunk;
const plan = JSON.parse(text); // empty or broken input throws: the gate stays closed

let deleted = 0;
for (const r of plan.resource_changes ?? []) {
  const { actions } = r.change;
  if (actions[0] === 'no-op' || actions[0] === 'read') continue;
  console.log(&#96;&#36;{actions.join('+').padEnd(14)} &#36;{r.address}&#96;);
  if (actions.includes('delete')) deleted += 1;
}
console.log(deleted ? &#96;BLOCK: &#36;{deleted} object(s) would be destroyed&#96; : 'PASS: nothing is destroyed');
process.exitCode = deleted ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chup.mjs
node cham.mjs</code></pre>
<div class="out">$ node chup.mjs
saved 6 object IDs to ids-goc.json
$ node cham.mjs
BAD  old state is empty; each new state holds only its own objects
BAD  all 6 original objects kept their IDs
BAD  dev and prod pin the same module tag, v1.1.1 or newer
BAD  the data layer refuses a destroy plan
BAD  both environments have the status record
BAD  all three plans report no changes
0/6 checks pass
[exit 1]</div>
<div class="callout warn"><p>Run <code>chup.mjs</code> <strong>only once</strong>. If you run it again after accidentally recreating an object, the snapshot records the new ID and the grader no longer knows anything was lost.</p></div>
<p>Before editing, look at how far one wrong command in this folder reaches. The command below only <em>previews</em> destruction; it destroys nothing:</p>
<pre><code class="language-bash">terraform -chdir=app plan -destroy</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 6 to destroy.</div>
<p>Six objects, both environments, one command. That is the <strong>blast radius</strong> (how far the damage goes) you must shrink. Commit the starting point, with <code>.gitignore</code> (the list of files Git skips) first:</p>
<pre><code class="language-bash">printf '.terraform/&#92;n*.tfstate&#92;n*.tfstate.*&#92;n*.backup&#92;ntfplan&#92;niac-modules/&#92;n' &gt; .gitignore
git init -b main &amp;&amp; git add -A &amp;&amp; git commit -m starter</code></pre>

<h3>PR 1 — wrap two identical sets into one module</h3>
<p>Write the module as in requirement 2, change <code>app/main.tf</code> to call it twice, then <code>init</code> and <code>plan</code>. <strong>Do not apply.</strong> With nothing else declared you will see:</p>
<div class="out">…
  # terraform_data.dev_bucket will be destroyed
  # (because terraform_data.dev_bucket is not in configuration)
…
Plan: 4 to add, 0 to change, 4 to destroy.</div>
<p>Terraform identifies objects by <strong>address</strong> (the full name of an object in the ledger). Putting it in a module changes the address, so Terraform reads it as "destroy the old, create a new one". Four <code>moved</code> blocks (stating that the object at the old address now has a new one) solve this. Before adding them, try the latch at the door: temporarily write <code>environment = "development"</code> and plan.</p>
<div class="out">$ terraform -chdir=app plan

Error: Invalid value for variable

  on main.tf line 8, in module "dev_site":
   8:   environment = "development"
    ├────────────────
    │ var.environment is "development"

environment must be dev or prod.

This was checked by the validation rule at modules/site/variables.tf:5,3-13.
[exit 1]</div>
<p>Put <code>"dev"</code> back, add <code>app/moved.tf</code>, plan again:</p>
<div class="out">…
  # terraform_data.dev_bucket has moved to module.dev_site.terraform_data.bucket
…
  # terraform_data.prod_dns has moved to module.prod_site.terraform_data.dns
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>If the plan is not "0 / 0 / 0", a value in your module is not identical to the existing one. For example, one missing hyphen in a bucket name becomes <code>-/+</code> (destroy then recreate). Fix <em>the code to match the real object</em>; do not apply just to get it over with. Once the plan is clean, copy the state so you have a way back, then apply (it only writes the new addresses into the ledger):</p>
<pre><code class="language-bash">cp app/terraform.tfstate truoc-pr1.tfstate
terraform -chdir=app apply</code></pre>
<div class="out">…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
$ terraform -chdir=app state list
terraform_data.dev_db
terraform_data.prod_db
module.dev_site.terraform_data.bucket
module.dev_site.terraform_data.dns
module.prod_site.terraform_data.bucket
module.prod_site.terraform_data.dns</div>

<h3>PR 2 — release the module and pin a version</h3>
<p>While the module sits in <code>app/modules</code>, editing one line changes every environment at once. Move it to its own repository and give it a <strong>tag</strong> (a label on a commit, here a version number):</p>
<pre><code class="language-bash">mkdir iac-modules &amp;&amp; cp -r app/modules iac-modules/
git -C iac-modules init -b main
git -C iac-modules add -A
git -C iac-modules commit -m "site v1.0.0"
git -C iac-modules tag -a v1.0.0 -m v1.0.0
echo "v1.0.0 $(git -C iac-modules rev-parse 'v1.0.0^{commit}')" &gt;&gt; tag-goc.txt</code></pre>
<p>The last line records which commit tag <code>v1.0.0</code> points to. Do this after <em>every</em> release and commit <code>tag-goc.txt</code> (the original tag list) to the lab repo: it is your evidence later that no tag was moved.</p>
<p>In <code>app/main.tf</code>, change both <code>source</code> lines (where the module comes from) as below, replacing <code>/home/you/iac-lab/lab5</code> with your <code>pwd</code> result:</p>
<pre><code class="language-text">source = "git::file:///home/you/iac-lab/lab5/iac-modules//modules/site?ref=v1.0.0"</code></pre>
<p>Plan right away and Terraform refuses, because it still holds the installed copy:</p>
<div class="out">$ terraform -chdir=app plan
…
Error: Module source has changed
…
The source address was changed since this module was installed. Run
"terraform init" to install all modules required by this configuration.
…</div>
<p>Run <code>init</code>, then plan:</p>
<div class="out">…
Downloading git::file:///home/you/iac-lab/lab5/iac-modules?ref=v1.0.0 for dev_site...
- dev_site in .terraform/modules/dev_site/modules/site
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>"No changes" is the proof that the copy in the repository is identical to what was running. Nothing uses <code>app/modules</code> any more, so you can delete it. Commit PR 2.</p>

<h3>PR 3 — dev moves out, taking exactly three ledger rows</h3>
<p>Write <code>live/dev/main.tf</code>, run <code>init</code>, then plan <em>before</em> moving anything:</p>
<pre><code class="language-bash">terraform -chdir=live/dev init
terraform -chdir=live/dev plan</code></pre>
<div class="out">…
Plan: 3 to add, 0 to change, 0 to destroy.
…</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — write the new folder and apply straight away.</strong> "3 to add" looks gentle because the word destroy is absent. But those three objects <em>already exist</em>: the new ledger is empty, so Terraform thinks nothing was built. On a real cloud you would get a second, empty database, or a duplicate bucket name error. Avoid it: splitting a folder always comes with moving ledger rows, and it is only done when no create or destroy line remains.</p></div>
<p>Copy the state, then move. <code>state mv</code> with <code>-state</code> and <code>-state-out</code> only works for <em>local</em> state (a file on your machine). For remote state, follow the pull → mv → push sequence rehearsed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">lesson 5.4</a>.</p>
<pre><code class="language-bash">cp app/terraform.tfstate truoc-tach.tfstate
terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate module.dev_site module.site
terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate terraform_data.dev_db terraform_data.db</code></pre>
<div class="out">$ terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate module.dev_site module.site
Move "module.dev_site" to "module.site"
Successfully moved 1 object(s).
$ terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate terraform_data.dev_db terraform_data.db
Move "terraform_data.dev_db" to "terraform_data.db"
Successfully moved 1 object(s).</div>
<p>You are not done. The code in <code>app/</code> still declares dev, while its ledger no longer has dev:</p>
<div class="out">$ terraform -chdir=app plan
…
Plan: 3 to add, 0 to change, 0 to destroy.</div>
<p>Delete everything belonging to dev from <code>app/</code>: the <code>module "dev_site"</code> block, the <code>dev_db</code> block, dev's two <code>moved</code> blocks. Then plan <strong>both</strong> folders:</p>
<div class="out">$ terraform -chdir=app plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/dev plan
…
Changes to Outputs:
  + url = "https://dev.labflow.example"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.</div>
<p>On the dev side only an output (a value published to the outside) changes; no object is touched. Apply to write the output into the new ledger:</p>
<div class="out">…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform -chdir=live/dev state list
terraform_data.db
module.site.terraform_data.bucket
module.site.terraform_data.dns</div>
<p>Commit PR 3. Write the two <code>state mv</code> commands into the PR description: they are not in Git, so without a note the reviewer does not know the ledger changed.</p>

<h3>PR 4 — prod in two layers: data and application</h3>
<p>Why only prod? dev can be rebuilt from nothing; splitting it further only adds work. In prod the database changes rarely and hurts most when lost, while the application changes often. Write the two folders as in requirement 5, <code>init</code> both, then move:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data init
terraform -chdir=live/prod/30-app init
cp app/terraform.tfstate truoc-tach-prod.tfstate    # a copy taken AFTER dev has left
terraform state mv -state=app/terraform.tfstate -state-out=live/prod/30-app/terraform.tfstate module.prod_site module.site
terraform state mv -state=app/terraform.tfstate -state-out=live/prod/20-data/terraform.tfstate terraform_data.prod_db terraform_data.db
terraform -chdir=app state list     # prints nothing: the old ledger is empty</code></pre>
<p>Delete <code>app/main.tf</code> and <code>app/moved.tf</code> too, so nobody applies from there and creates a second copy. Now plan the application layer first, to meet a common error:</p>
<div class="out">$ terraform -chdir=live/prod/30-app plan
…
Error: Unsupported attribute

  on main.tf line 25, in output "database_name":
  25:   value = data.terraform_remote_state.data.outputs.database_name
    ├────────────────
    │ data.terraform_remote_state.data.outputs is object with no attributes

This object does not have an attribute named "database_name".</div>
<p><code>state mv</code> carries <em>objects</em> to the new ledger, not outputs. The data layer's ledger has no <code>database_name</code> until it is applied once. So the order is lower number first:</p>
<div class="out">$ terraform -chdir=live/prod/20-data apply -auto-approve
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

Outputs:

database_name = "labflow-prod-db"
$ terraform -chdir=live/prod/30-app apply -auto-approve
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

Outputs:

database_name = "labflow-prod-db"
url = "https://labflow.example"
$ terraform -chdir=live/prod/30-app plan
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Test the latch on the data layer (still only a preview):</p>
<div class="out">$ terraform -chdir=live/prod/20-data plan -destroy
…
Error: Instance cannot be destroyed

  on main.tf line 6:
   6: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. To avoid this error and continue
…</div>
<p>Remember the limit of this latch (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>): if you delete the whole <code>resource</code> block, <code>prevent_destroy</code> goes with it. Now grade:</p>
<div class="out">$ node cham.mjs
ok   old state is empty; each new state holds only its own objects
ok   all 6 original objects kept their IDs
BAD  dev and prod pin the same module tag, v1.1.1 or newer
ok   the data layer refuses a destroy plan
BAD  both environments have the status record
ok   all three plans report no changes
4/6 checks pass
[exit 1]</div>
<p>The two remaining <code>BAD</code> lines belong to PR 5. The tree now:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">iac-modules/</span><span class="lz-v">Separate Git repo of module <code>site</code>. Changes leave it as new tags.</span></div>
<div class="lz-layer"><span class="lz-k">live/dev/</span><span class="lz-v">One state: dev DNS, bucket, database. Can be broken and rebuilt.</span></div>
<div class="lz-layer"><span class="lz-k">live/prod/20-data/</span><span class="lz-v">One state: prod database. Changes rarely, latched, few people may apply.</span></div>
<div class="lz-layer"><span class="lz-k">live/prod/30-app/</span><span class="lz-v">One state: prod DNS and bucket. Only reads outputs of the layer below.</span></div>
<div class="lz-layer"><span class="lz-k">app/</span><span class="lz-v">Retired: empty ledger, no code.</span></div>
</div>

<h3>PR 5 — the release that "just makes the name clearer"</h3>
<p>A teammate sends a change: add a record for a status page and, while at it, rename the bucket "to be clearer". In <code>iac-modules/modules/site/main.tf</code>, add the <code>status</code> block and replace the <code>bucket</code> block with:</p>
<pre><code class="language-text"># New in 1.1: a name for the status page.
resource "terraform_data" "status" {
  input = "status.&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Stand-in for the uploads bucket: a new name means a new bucket.
resource "terraform_data" "bucket" {
  input            = "&#36;{local.prefix}-user-uploads" # "clearer name"
  triggers_replace = "&#36;{local.prefix}-user-uploads"
}</code></pre>
<pre><code class="language-bash">git -C iac-modules commit -am "site v1.1.0"
git -C iac-modules tag -a v1.1.0 -m v1.1.0
echo "v1.1.0 $(git -C iac-modules rev-parse 'v1.1.0^{commit}')" &gt;&gt; tag-goc.txt
# change ?ref=v1.0.0 to ?ref=v1.1.0 in live/dev/main.tf, ONLY in dev
terraform -chdir=live/dev init
terraform -chdir=live/dev plan -out=tfplan
terraform -chdir=live/dev show -json tfplan | node cong.mjs</code></pre>
<div class="out">$ terraform -chdir=live/dev show -json tfplan | node cong.mjs
delete+create  module.site.terraform_data.bucket
create         module.site.terraform_data.status
BLOCK: 1 object(s) would be destroyed
[exit 1]</div>
<p>Reading the plan by eye shows why:</p>
<div class="out">…
  # module.site.terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "fd56b987-a88f-ce12-d8a5-335d318c4a8b" -&gt; (known after apply)
      ~ input            = "labflow-dev-uploads" -&gt; "labflow-dev-user-uploads"
      ~ output           = "labflow-dev-uploads" -&gt; (known after apply)
      ~ triggers_replace = "labflow-dev-uploads" -&gt; "labflow-dev-user-uploads"
…
Plan: 2 to add, 0 to change, 1 to destroy.</div>
<p>Changing the name string in the <code>bucket</code> block (<code>triggers_replace</code>) became an order to destroy a bucket. The two <code>~</code> lines look alike but differ in effect: changing only <code>input</code> updates in place (<code>~</code>, same ID), while changing <code>triggers_replace</code> is what makes it <code>-/+</code> (destroy then recreate). Thanks to the pinned version, prod knows nothing about v1.1.0. The fix: do <strong>not</strong> move or delete a published tag; correct the code in the module repo and release <code>v1.1.1</code> (keep <code>status</code>, restore the bucket name). Repeat in dev; when the gate passes, apply exactly the saved plan:</p>
<div class="out">$ terraform -chdir=live/dev show -json tfplan | node cong.mjs
create         module.site.terraform_data.status
PASS: nothing is destroyed
$ terraform -chdir=live/dev apply tfplan
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…</div>
<p>Only when dev is fine, change <code>?ref=v1.1.1</code> in <code>live/prod/30-app/main.tf</code> and run the same three commands: <code>init</code>, <code>plan -out=tfplan</code>, the gate. Then apply.</p>
<div class="out">$ terraform -chdir=live/prod/30-app show -json tfplan | node cong.mjs
create         module.site.terraform_data.status
PASS: nothing is destroyed
$ terraform -chdir=live/prod/30-app apply tfplan
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…
$ node cham.mjs
ok   old state is empty; each new state holds only its own objects
ok   all 6 original objects kept their IDs
ok   dev and prod pin the same module tag, v1.1.1 or newer
ok   the data layer refuses a destroy plan
ok   both environments have the status record
ok   all three plans report no changes
6/6 checks pass
$ git -C iac-modules tag -l
v1.0.0
v1.1.0
v1.1.1
$ git -C iac-modules log --oneline
3221fd1 site v1.1.1
db01853 site v1.1.0
b2dc89d site v1.0.0</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">v1.1.0 → dev</div><div class="lz-nsub">Gate blocks: there is a delete. No apply. prod stays on v1.0.0.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Release v1.1.1</div><div class="lz-nsub">A new number; the old tag stays as history.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">v1.1.1 → dev</div><div class="lz-nsub">Only status is created. Apply, check.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">v1.1.1 → prod</div><div class="lz-nsub">Its own plan, its own gate, then apply.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the gate says PASS, so skip reading the plan.</strong> <code>cong.mjs</code> only blocks the <code>delete</code> action. An in-place change (<code>~</code>) can still take the site down, for example pointing prod DNS at the wrong address: the gate lets it through. A gate is a safety net for one kind of mistake, not a replacement for a reviewer.</p></div>
<p>About SemVer (the MAJOR.MINOR.PATCH numbering convention): a change that makes module users lose a resource is a breaking change; it should have raised the MAJOR number and come with instructions. Numbering it <code>1.1.0</code> misleads callers.</p>

<h3>Hints — read one level at a time</h3>
<p>Try for at least 30 minutes. Read level 1 only when stuck, and the next only if still stuck.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>PR 1: compare every string of the six old objects: what is the same, what changes per environment? By what rule do prod and dev host names differ?</li>
<li>PR 3 and 4: for each object answer two questions: which ledger holds it, and where is the code that declares it. Both answers must be the same folder.</li>
<li>PR 5: a published tag is something other people may already be using.</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>PR 1: use the conditional operator (<code>condition ? a : b</code>) in <code>locals</code> for the host name. The bucket needs both <code>input</code> and <code>triggers_replace</code>, as before.</li>
<li>PR 3: <code>state mv</code> can move a whole module with the address <code>module.dev_site</code>.</li>
<li>PR 4: <code>data "terraform_remote_state"</code> with <code>backend = "local"</code> and a relative path to the data layer's state file.</li>
</ul>
<h4>Level 3 — almost the answer</h4>
<ul>
<li>PR 1: a <code>moved</code> target looks like <code>module.dev_site.terraform_data.bucket</code>.</li>
<li>PR 4: the path is <code>"../20-data/terraform.tfstate"</code>; the app output reads <code>data.terraform_remote_state.data.outputs.database_name</code>.</li>
<li>Moved the wrong thing: each PR has its own way back, see the table below.</li>
</ul>
<p><strong>The way back, PR by PR.</strong> Going back has two halves that must match: the <em>ledger</em> (state files, which Git does not keep) and the <em>code</em> (which Git keeps). To undo several PRs, go in reverse order, newest first. Commit each PR with a message starting <code>PR 1</code>, <code>PR 2</code>… so you can find it again.</p>
<table><thead><tr><th>PR</th><th>Ledger</th><th>Code (from Git)</th><th>Done when</th></tr></thead><tbody>
<tr><td>1</td><td>Copy <code>truoc-pr1.tfstate</code> back to <code>app/terraform.tfstate</code></td><td><code>app/</code> from the <code>starter</code> commit; if <code>moved.tf</code> was never committed, set it aside yourself</td><td><code>app/</code>: No changes</td></tr>
<tr><td>2</td><td>Unchanged</td><td><code>app/</code> from the PR 1 commit, then <code>init</code></td><td><code>app/</code>: No changes</td></tr>
<tr><td>3</td><td>Set aside the <code>live/dev</code> state; copy <code>truoc-tach.tfstate</code> back</td><td><code>app/</code> from the PR 2 commit</td><td><code>app/</code>: No changes</td></tr>
<tr><td>4</td><td>Set aside the <code>20-data</code> and <code>30-app</code> states; copy <code>truoc-tach-prod.tfstate</code> back. <code>live/dev</code> stays</td><td><code>app/</code> from the PR 3 commit</td><td><code>app/</code> and <code>live/dev</code>: No changes</td></tr>
<tr><td>5</td><td>Do not copy an old state</td><td>Set <code>?ref=</code> back to <code>v1.0.0</code>, <code>init</code>, <code>plan</code></td><td>v1.1.x never applied: No changes. v1.1.1 applied: the plan wants to destroy exactly the <code>status</code> record; read it before deciding to apply</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">truoc-tach</span><span class="lz-t">Before PR 3</span><span class="lz-d"><code>app/</code> holds both dev and prod: six objects.</span></div>
<div class="lz-step"><span class="lz-k">truoc-tach-prod</span><span class="lz-t">Before PR 4</span><span class="lz-d"><code>app/</code> holds only prod: three objects. dev already lives in <code>live/dev</code>.</span></div>
</div>
<p>Why the copies are not interchangeable: if you are stuck in PR 4 and restore <code>truoc-tach.tfstate</code>, <code>app/</code> records the three dev objects again while <code>live/dev</code> records them too, so each object has two owners. The command blocks for PR 3 and PR 4 (replace <code>PR2_COMMIT</code>, <code>PR3_COMMIT</code> with your commit hashes; if a state file was never created, drop that <code>mv</code> line):</p>
<pre><code class="language-bash"># Undo PR 3 (PR 4 not started)
mkdir -p cat-di/pr3
mv live/dev/terraform.tfstate cat-di/pr3/
cp truoc-tach.tfstate app/terraform.tfstate
git log --oneline                            # find the commit hash
git restore --source=PR2_COMMIT -- app/
terraform -chdir=app init
terraform -chdir=app plan                    # No changes</code></pre>
<pre><code class="language-bash"># Undo PR 4
mkdir -p cat-di/pr4/data cat-di/pr4/app
mv live/prod/20-data/terraform.tfstate cat-di/pr4/data/
mv live/prod/30-app/terraform.tfstate cat-di/pr4/app/
cp truoc-tach-prod.tfstate app/terraform.tfstate
git log --oneline                            # find the commit hash
git restore --source=PR3_COMMIT -- app/
terraform -chdir=app init
terraform -chdir=app plan                    # No changes</code></pre>
<p>While rolled back, do not apply in a folder whose state you just set aside: its ledger is empty, so it would ask to create a second copy.</p>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>Small module interface with <code>validation</code>; every variable and output has a <code>description</code></td><td>Read the code; a wrong value is rejected</td><td>2</td></tr>
<tr><td>No object was recreated</td><td><code>cham.mjs</code> line 2</td><td>2</td></tr>
<tr><td>Three states, every object in the right place, <code>app/</code> empty</td><td><code>cham.mjs</code> lines 1 and 6</td><td>2</td></tr>
<tr><td>Tag pinned; dev before prod; no tag moved</td><td>Pinned: <code>cham.mjs</code> line 3 (line 5: the new release is applied in both). No tag moved: compare with <code>tag-goc.txt</code> (command below the table). dev before prod: read the PR descriptions</td><td>2</td></tr>
<tr><td>Data layer latched, and you can say which case the latch does not save</td><td><code>cham.mjs</code> line 4 + oral question</td><td>1</td></tr>
<tr><td>PR descriptions record every <code>state mv</code> and the way back</td><td>Someone else can follow them</td><td>1</td></tr>
</tbody></table>
<p>Checking for moved tags: run this in <code>lab5/</code>. Every line must say <code>ok</code>.</p>
<pre><code class="language-bash">while read -r tag sha; do
  now=$(git -C iac-modules rev-parse "$tag^{commit}")
  if [ "$now" = "$sha" ]; then echo "ok    $tag"; else echo "MOVED $tag"; fi
done &lt; tag-goc.txt</code></pre>
<p><code>git tag -l</code> prints names only, so after <code>git tag -f</code> it still lists all three. <code>cham.mjs</code> also reads only the text after <code>?ref=</code> and the current states; it cannot tell whether dev or prod was applied first. So the PR 5 description must record the order: gate and apply in dev, only then prod. You write <code>tag-goc.txt</code> yourself, so the grader should also look at that file's Git history.</p>
<p>8 points or more passes. If you commit a state or plan file, redo that part whatever the total.</p>

<h3>How it is done at work</h3>
<ul>
<li>Outsourcing projects (building for a client): you often inherit a big Terraform folder someone else wrote. Splitting it is planned work with a ticket and an announced apply freeze; it is not slipped into a feature PR.</li>
<li>Internal modules live in their own repository with tags and a CHANGELOG (a record of changes). Upgrading is a PR with the plan of each environment attached.</li>
<li>prod is applied from CI (an automation server) with human approval, not from a laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a> will teach this). Fewer people usually approve the data layer.</li>
<li>State sits in remote storage with locking and narrow read access; <code>terraform_remote_state</code> needs read access to the <em>whole</em> lower state, so a team may publish values elsewhere instead.</li>
<li>First week as an intern: you will probably be asked to read dev plans. If you see <code>to destroy</code> or <code>must be replaced</code> and cannot explain it, stop and ask.</li>
</ul>

<h3>What about cuongthai.com, and when you do not need this</h3>
<p>cuongthai.com is one VPS running Docker Compose behind Cloudflare, deployed by a script run by hand. It has only one real environment, so it needs neither a module nor three states: if DNS and the R2 buckets (Cloudflare's file storage) move into Terraform, one small configuration is enough. Splitting pays off when there is a second environment that must resemble the real one, or when another person may change the application but must not touch the data. Separating environments also means separating access keys: on 10 October 2026, running tests and dev on a personal machine with the real R2 keys left test garbage in the production bucket, and 98 files had to be cleaned by hand.</p>
<div class="note-ct"><p>The gate in PR 5 follows the same spirit as the cuongthai.com lesson of 18 August 2026: the build, push and swap were all green, yet the backend image could not run and the API was down for about seven minutes. A check before pushing was added afterwards. Terraform is the same: <code>init</code> and <code>plan</code> without errors do not mean the change is safe.</p></div>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "You move a running resource into a module. What does the plan say, and what do you do?"</strong><br>Sample answer: "It destroys the old address and creates the new one. I add a <code>moved</code> block and plan again until nothing is created or destroyed." Follow-up: "Why can't Terraform see it is the same object?" — it matches by address in state, not by guessing from content. Common mistake: "just apply, it recreates the same thing" — for an object holding data, the data is gone.</p>
<p><strong>2. (Fresher → 1 year) "A project keeps dev and prod in one state. How do you split it?"</strong><br>Sample answer: "Freeze applies, copy the state, write the new folders, move ledger rows one by one, remove the code from the old place, and plan both sides with no create and no destroy." Follow-up: "Why is 'to add' in the new folder a bad sign?" — the new ledger does not know the object exists. Common mistake: copying the whole state file into the new folder, giving one object two owners.</p>
<p><strong>3. (1–2 years) "A new module version replaces a bucket in dev. What do you do?"</strong><br>Sample answer: "No apply, keep prod on the old version, find the line in the plan that forces replacement, release a patch, test in dev again." Follow-up: "Why not just edit the old tag?" — others may have downloaded it; with one number and two contents nobody knows what they are running. Common mistake: "add <code>-target</code> to skip the bucket".</p>
<p><strong>4. (3+ years) "What do you base the state split of a large system on?"</strong><br>Sample answer: "Rate of change, damage if wrong, and who is allowed to change it; each environment fully separate with its own permissions." Follow-up: "What if you split too finely?" — many dependencies between states that Terraform does not order for you, and renaming one output breaks the layer above. Common mistake: saying only "so plans run faster".</p>

<h3>✅ Reference solution (read after you finish)</h3>
<p>Module version <code>v1.0.0</code>: <code>variables.tf</code>, <code>main.tf</code>, <code>outputs.tf</code> in <code>modules/site/</code>:</p>
<pre><code class="language-text">variable "environment" {
  description = "Which copy of the site this is."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be dev or prod."
  }
}

variable "zone" {
  description = "Existing DNS zone, for example labflow.example."
  type        = string
}

variable "origin_ip" {
  description = "IPv4 address of the server behind the site."
  type        = string
}</code></pre>
<pre><code class="language-text">locals {
  prefix = "labflow-&#36;{var.environment}"
  host   = var.environment == "prod" ? var.zone : "&#36;{var.environment}.&#36;{var.zone}"
}

# Stand-in for the DNS record.
resource "terraform_data" "dns" {
  input = "&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Stand-in for the uploads bucket: a new name means a new bucket.
resource "terraform_data" "bucket" {
  input            = "&#36;{local.prefix}-uploads"
  triggers_replace = "&#36;{local.prefix}-uploads"
}</code></pre>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.host}"
}

output "bucket_name" {
  description = "Bucket that stores uploads."
  value       = terraform_data.bucket.input
}</code></pre>
<p>PR 1, <code>app/main.tf</code> and <code>app/moved.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

module "dev_site" {
  source = "./modules/site"

  environment = "dev"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.10"
}

module "prod_site" {
  source = "./modules/site"

  environment = "prod"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.20"
}

# The databases stay outside the module: they hold data and change on their own pace.
resource "terraform_data" "dev_db" {
  input            = "labflow-dev-db"
  triggers_replace = "labflow-dev-db"
}

resource "terraform_data" "prod_db" {
  input            = "labflow-prod-db"
  triggers_replace = "labflow-prod-db"
}</code></pre>
<pre><code class="language-text">moved {
  from = terraform_data.dev_dns
  to   = module.dev_site.terraform_data.dns
}

moved {
  from = terraform_data.dev_bucket
  to   = module.dev_site.terraform_data.bucket
}

moved {
  from = terraform_data.prod_dns
  to   = module.prod_site.terraform_data.dns
}

moved {
  from = terraform_data.prod_bucket
  to   = module.prod_site.terraform_data.bucket
}</code></pre>
<p>PR 3, <code>live/dev/main.tf</code> (replace the <code>source</code> path with your <code>pwd</code>; PR 5 changes <code>ref</code>):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

module "site" {
  source = "git::file:///home/you/iac-lab/lab5/iac-modules//modules/site?ref=v1.0.0"

  environment = "dev"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.10"
}

resource "terraform_data" "db" {
  input            = "labflow-dev-db"
  triggers_replace = "labflow-dev-db"
}

output "url" {
  value = module.site.url
}</code></pre>
<p>PR 4, <code>live/prod/20-data/main.tf</code> then <code>live/prod/30-app/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# The layer that holds data: changes rarely, hurts most when it goes wrong.
resource "terraform_data" "db" {
  input            = "labflow-prod-db"
  triggers_replace = "labflow-prod-db"

  lifecycle {
    prevent_destroy = true
  }
}

# The only thing the layer above may rely on. No password here.
output "database_name" {
  value = terraform_data.db.input
}</code></pre>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

data "terraform_remote_state" "data" {
  backend = "local"
  config = {
    path = "../20-data/terraform.tfstate"
  }
}

module "site" {
  source = "git::file:///home/you/iac-lab/lab5/iac-modules//modules/site?ref=v1.0.0"

  environment = "prod"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.20"
}

output "url" {
  value = module.site.url
}

output "database_name" {
  value = data.terraform_remote_state.data.outputs.database_name
}</code></pre>
<p>PR 5, the module's <code>main.tf</code> at <code>v1.1.1</code>; release it with the same <code>commit</code> and <code>tag -a</code> commands and the new number, then record the tag's commit:</p>
<pre><code class="language-bash">git -C iac-modules commit -am "site v1.1.1"
git -C iac-modules tag -a v1.1.1 -m v1.1.1
echo "v1.1.1 $(git -C iac-modules rev-parse 'v1.1.1^{commit}')" &gt;&gt; tag-goc.txt</code></pre>
<pre><code class="language-text">locals {
  prefix = "labflow-&#36;{var.environment}"
  host   = var.environment == "prod" ? var.zone : "&#36;{var.environment}.&#36;{var.zone}"
}

# Stand-in for the DNS record.
resource "terraform_data" "dns" {
  input = "&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# New in 1.1: a name for the status page.
resource "terraform_data" "status" {
  input = "status.&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Stand-in for the uploads bucket: a new name means a new bucket.
resource "terraform_data" "bucket" {
  input            = "&#36;{local.prefix}-uploads"
  triggers_replace = "&#36;{local.prefix}-uploads"
}</code></pre>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add <code>prevent_destroy</code> to the bucket in the module, release a new version, then retry the rename of v1.1.0 on a copy of the lab: at which step does the error appear, before or after the gate?</li>
<li>Change <code>cong.mjs</code> to also block any <code>update</code> on an address ending in <code>.dns</code> unless the environment variable <code>ALLOW_DNS=1</code> is set.</li>
<li>Pin <code>ref</code> to a commit SHA instead of a tag (get it with <code>git -C iac-modules rev-parse "v1.1.1^{commit}"</code>), then explain why grader line 3 now says <code>BAD</code> and how you would change the grader.</li>
<li>Write <code>kiem-phien-ban.mjs</code> (a version report) that prints the module version of each folder under <code>live/</code>.</li>
</ul>

<h3>🛠 Project milestone 5: a "site" module and two environments, dev and prod</h3>
<p>Take the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-5-lab">milestone 4</a> configuration of the topic you registered. If you have none, use this lab's result renamed to your topic.</p>
<table><thead><tr><th>Topic</th><th>What the module wraps</th><th>What stays outside (data layer)</th></tr></thead><tbody>
<tr><td>LabFlow (default)</td><td>Web/API domain names, photo bucket</td><td>Database, IoT data store</td></tr>
<tr><td>SWP391 team project web</td><td>Demo domain, submission bucket</td><td>Project database</td></tr>
<tr><td>Blog / portfolio</td><td>Root name, www</td><td>Article image bucket</td></tr>
<tr><td>Node.js API with dev and prod</td><td>API domain name</td><td>PostgreSQL; Redis if it holds data to keep</td></tr>
<tr><td>Spring Boot service behind nginx</td><td>Service domain name</td><td>Database and backup location</td></tr>
<tr><td>Home lab</td><td>Declaration of one VM (practice version)</td><td>Data disk</td></tr>
<tr><td>Your own</td><td>What repeats between two environments</td><td>Whatever cannot be rebuilt once lost</td></tr>
</tbody></table>
<p>A Cloudflare version of the module for those with a test zone (a domain used only for practice). <code>cloud/modules/site/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  # A reusable module names its provider but has no "provider" block.
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "&gt;= 5.30.0, &lt; 6.0.0"
    }
  }
}

variable "environment" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be dev or prod."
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

variable "origin_ip" {
  type = string
}

locals {
  hostname = var.environment == "prod" ? var.zone_name : "&#36;{var.environment}.&#36;{var.zone_name}"
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = local.hostname
  type    = "A"
  content = var.origin_ip
  proxied = true
  ttl     = 1
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-&#36;{var.environment}-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

output "url" {
  value = "https://&#36;{local.hostname}"
}</code></pre>
<p>Your submission pins the module through a <strong>remote Git URL</strong>. The lab's <code>git::file:///</code> points at a path on your machine, so <code>init</code> fails for anyone who clones. A local source such as <code>../../modules/site</code> works but cannot pin a tag. Copy the contents of <code>cloud/</code> to the repository root (giving <code>modules/site/</code> and <code>live/dev/</code>), replace <code>YOUR-ACCOUNT/YOUR-REPO</code>, and release in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Commit the module</span><span class="lz-d">Commit <code>modules/site/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Tag and push</span><span class="lz-d">Push both the commit and the tag. A tag that exists only on your machine cannot be downloaded by others.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pin in the caller</span><span class="lz-d"><code>source</code> uses the URL and <code>?ref=v1.0.0</code>, then <code>init</code>.</span></div>
</div>
<pre><code class="language-bash">git add modules/site
git commit -m "site v1.0.0"
git tag -a v1.0.0 -m v1.0.0
git push origin main v1.0.0</code></pre>
<p>The <code>//modules/site</code> part is the module's folder <em>inside</em> the repository. For a private repository, whoever runs <code>init</code> needs read access; over SSH use <code>git::ssh://git@github.com/YOUR-ACCOUNT/YOUR-REPO.git//modules/site?ref=v1.0.0</code>. Never put a token in the URL. <code>cloud/live/dev/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "origin_ip" {
  type = string
}

data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }
}

module "site" {
  source = "git::https://github.com/YOUR-ACCOUNT/YOUR-REPO.git//modules/site?ref=v1.0.0"

  environment = "dev"
  account_id  = data.cloudflare_zone.lab.account.id
  zone_id     = data.cloudflare_zone.lab.id
  zone_name   = var.zone_name
  origin_ip   = var.origin_ip
}</code></pre>
<p>The variables <code>zone_name</code> and <code>origin_ip</code> have no default, so you must supply values. Option 1, environment variables (use your own test zone and address):</p>
<pre><code class="language-bash"># run from the root of your project repository
export TF_VAR_zone_name=ten-mien-thu.example
export TF_VAR_origin_ip=203.0.113.10
terraform -chdir=live/dev init
terraform -chdir=live/dev plan</code></pre>
<p>Option 2, a file <code>live/dev/terraform.tfvars</code> (Terraform reads it automatically; non-secret values only, the token stays in the environment):</p>
<pre><code class="language-text">zone_name = "ten-mien-thu.example"
origin_ip = "203.0.113.10"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare account and downloads no provider; the two files only pass <code>terraform fmt -check</code>; the remote Git URL is a placeholder and was never downloaded) — on your machine you should see:</strong> set <code>CLOUDFLARE_API_TOKEN</code> to a token limited to the test zone and R2; <code>init</code> downloads the module at the tag and the provider, and creates <code>.terraform.lock.hcl</code>; <code>plan</code> in <code>live/dev</code> lists exactly one DNS record and one bucket to be created. These are real resources: R2 needs a subscription with a checkout step, and usage above the free monthly allowance is billed; to remove them after the trial, follow the test-zone cleanup of milestone 2 (the bucket has <code>prevent_destroy</code>). Add a separate backend per environment with a different <code>key</code> (the path of the state file in the store) for each, as in milestone 4. <strong>Done when:</strong> the plan does not contain your real domain and has no destroy line.</p></div>
<p>Submit in your topic's repository:</p>
<ol>
<li><code>modules/site/</code> with a <code>README.md</code> and an example under <code>examples/</code> that passes <code>validate</code>.</li>
<li><code>live/dev/</code> and <code>live/prod/</code>, one state each; a separate prod data layer if your topic has data.</li>
<li>One version tag of the module pushed to the remote, with callers pinned to it through <code>git::https://…</code> or <code>git::ssh://…</code>, not <code>file://</code>. (The example under <code>examples/</code> may use a local source, because it tests the copy you are editing.)</li>
<li><code>MOI-TRUONG.md</code> (the environments sheet): a table of folder → where the state lives → who may apply → which key is used (names only, never values).</li>
<li><code>BANG-CHUNG.md</code> (the evidence file): a clean plan for each folder, and one occasion where the gate stopped a delete.</li>
</ol>
<div class="callout ok"><p><strong>🎯 Done when:</strong> someone else clones the repo, reads <code>MOI-TRUONG.md</code>, and can run <code>init -backend=false</code> (downloads modules and providers without connecting to the state store) then <code>validate</code> in every folder, without editing any path; no caller still uses <code>file://</code>; changing a value in dev leaves the prod plan unchanged. Then tag it <code>moc-5</code>. Milestone 6 imports existing resources with <code>import</code> and detects drift (someone editing by hand outside the code).</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<p>The team needs a staging environment (a realistic rehearsal copy). Continue on a lab that already scores 6/6.</p>
<div class="callout ok"><ol>
<li>Copy <code>live/dev/main.tf</code> to <code>live/staging/</code>, change <code>environment</code> to <code>staging</code>, rename the database and set the address to <code>203.0.113.30</code>. <code>init</code>, <code>plan</code>.</li>
<li>Read the error. Change the latch in the module repo to accept <code>staging</code> and release <code>v1.2.0</code>.</li>
<li>Only staging moves to <code>?ref=v1.2.0</code>; <code>init</code>, <code>plan -out=tfplan</code>, pass it through <code>cong.mjs</code>.</li>
<li>Run <code>cham.mjs</code>: dev and prod must be unaffected.</li>
</ol><p><strong>Done when:</strong> step 1 is rejected, step 3 shows four <code>create</code> lines and <code>PASS</code>, step 4 still prints <code>6/6 checks pass</code>.</p></div>
<p>The authoring machine's results for step 1 and step 3:</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 8, in module "site":
   8:   environment = "staging"
    ├────────────────
    │ var.environment is "staging"

environment must be dev or prod.
…
$ terraform -chdir=live/staging show -json tfplan | node cong.mjs
create         terraform_data.db
create         module.site.terraform_data.bucket
create         module.site.terraform_data.dns
create         module.site.terraform_data.status
PASS: nothing is destroyed</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Module</span><span class="v">A standard design with inputs and outputs that can be called many times.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">A statement in code that an existing object now has a new address.</span></div>
<div class="kv"><span class="k">Tag / ref</span><span class="v">A fixed point in Git that the module caller pins to.</span></div>
<div class="kv"><span class="k">Environment</span><span class="v">An independent copy of the system: dev to try, prod for real.</span></div>
<div class="kv"><span class="k">Layer</span><span class="v">A part of the infrastructure with its own state, split by rate of change and damage.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">How far the damage goes when one command is wrong.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">An automatic check standing between plan and apply.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Moving into a module changes addresses: without <code>moved</code> the plan wants to destroy and recreate.</li>
<li>Pin modules by tag so a change passes dev before it touches prod.</li>
<li>Splitting a folder always means moving ledger rows and removing old code; it is done when neither side creates or destroys.</li>
<li>A lower layer must be applied to publish outputs before the layer above can read them.</li>
<li>A bad release gets a new number; never move the tag.</li>
<li>A delete gate and <code>prevent_destroy</code> are safety nets, not substitutes for reading the plan.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — Modules</span><span class="lc-sub">The main page on modules: writing, calling, sources and versions.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Terraform — Refactoring (moved)</span><span class="lc-sub">Change addresses, including into a module, without recreating.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/mv" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Terraform — state mv command</span><span class="lc-sub">Moving ledger rows; read the notes on -state and -state-out.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Terraform — terraform_remote_state</span><span class="lc-sub">Reading another state's outputs, with the warning about read access.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Lab chương 5 + Mốc dự án 5</span>
<h2>Một thư mục, một state, cả dev lẫn prod: tách ra thành module và các môi trường riêng mà không tạo lại vật nào</h2>
<p class="lead">Bạn nhận một cấu hình đang chạy, trong đó dev (môi trường để thử) và prod (môi trường thật) nằm chung một chỗ. Lab gộp cả chương 5 thành năm PR và có máy chấm sáu tiêu chí. Làm xong, bạn chứng minh được: tách được module, ghim được phiên bản, tách được state (sổ Terraform ghi nó đang quản vật nào) theo môi trường và theo tầng, và chặn được một bản phát hành định xoá bucket (ngăn chứa tệp).</p>

<h3>Bối cảnh: "đừng đụng vào thư mục đó"</h3>
<p>Đây là tình huống dựng ra. Nhóm đồ án làm LabFlow (hệ thống đặt phòng lab, mượn thiết bị). Hạ tầng có sáu vật: mỗi môi trường một bản ghi DNS (dòng nói tên miền trỏ về máy nào), một bucket ảnh tải lên và một CSDL (cơ sở dữ liệu). Cả sáu nằm trong một tệp <code>main.tf</code>, một state. Người bàn giao dặn:</p>
<blockquote><p>"Chạy ổn. Muốn đổi gì ở dev thì chép khối prod rồi sửa tên. Mà cẩn thận, apply một cái là nó đụng cả hai."</p></blockquote>
<p>Liên tưởng đời thường: hai căn hộ dùng chung một cầu dao và một cuốn sổ sửa chữa. Muốn thay bóng đèn bên này, bạn phải ngắt điện cả bên kia. Việc của bạn: vẽ một bản thiết kế phòng mẫu (module), cho mỗi căn một cầu dao riêng (state riêng), và để két sắt (dữ liệu) ở phòng khoá riêng. Không được đập nhà xây lại.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Biến, output và module</a>: module (nhóm cấu hình dùng lại được) giống một hàm, gọi với tham số khác nhau cho dev và prod. Lab này không giảng lại cú pháp. Nó bắt bạn đưa module vào một cấu hình <em>đã apply</em>, nơi một địa chỉ viết sai là một vật bị huỷ.</p></div>
<table><thead><tr><th>Bài của chương 5</th><th>Lab dùng ở đâu</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1 — Viết module</a></td><td>PR 1: giao diện nhỏ, <code>validation</code> (kiểm giá trị ở cửa vào), output</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2 — Phiên bản hoá module</a></td><td>PR 2 và PR 5: tag Git, <code>?ref=</code>, bản phát hành lỗi, cổng chặn xoá</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3 — Môi trường</a></td><td>PR 3: mỗi môi trường một thư mục và một state; lên dev trước, prod sau</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4 — Cấu trúc repo và phạm vi ảnh hưởng</a></td><td>PR 4: tách tầng dữ liệu, đọc output qua <code>terraform_remote_state</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bắt đầu</span><span class="lz-t">Dựng và chụp ảnh</span><span class="lz-d">Apply sáu vật, ghi lại ID, xem phạm vi ảnh hưởng.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Gói thành module</span><span class="lz-d">Dùng <code>moved</code>, không tạo lại gì.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Phát hành v1.0.0</span><span class="lz-d">Module sang kho Git riêng, ghim tag.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">dev ra ở riêng</span><span class="lz-d">Chuyển dòng sổ sang state của dev.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">prod chia hai tầng</span><span class="lz-d">Dữ liệu một sổ, ứng dụng một sổ.</span></div>
<div class="lz-step"><span class="lz-k">PR 5</span><span class="lz-t">Bản phát hành lỗi</span><span class="lz-d">Bắt ở dev, sửa bằng bản mới, rồi mới lên prod.</span></div>
</div>
<p>Một <strong>PR</strong> (pull request — đề nghị gộp thay đổi để người khác xem trước) trong lab là một commit kèm ba dòng ghi chú: đổi gì, <code>plan</code> (bản dự toán trước khi sửa) nói gì, quay lại bằng cách nào.</p>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li>Apply bản bàn giao, chạy <code>chup.mjs</code> một lần trước khi sửa.</li>
<li>PR 1: viết module <code>app/modules/site</code> với ba biến <code>environment</code> (chỉ nhận <code>dev</code> hoặc <code>prod</code>), <code>zone</code>, <code>origin_ip</code> (địa chỉ máy chủ); hai tài nguyên bên trong tên <code>dns</code> và <code>bucket</code>; hai output <code>url</code> và <code>bucket_name</code>. Gọi nó hai lần: <code>module "dev_site"</code> và <code>module "prod_site"</code>. Hai CSDL ở ngoài module. Plan phải là <code>0 to add, 0 to change, 0 to destroy</code>.</li>
<li>PR 2: đưa module sang kho Git <code>iac-modules/</code>, đường dẫn <code>modules/site</code>, gắn tag <code>v1.0.0</code>. Nơi gọi dùng <code>?ref=v1.0.0</code>. Plan "No changes".</li>
<li>PR 3: tạo <code>live/dev/</code> có <code>module "site"</code> và <code>terraform_data.db</code>. Chuyển ba dòng sổ của dev sang state của thư mục này.</li>
<li>PR 4: tạo <code>live/prod/20-data/</code> (chỉ CSDL, tên <code>terraform_data.db</code>, có <code>prevent_destroy</code> — chốt cấm huỷ, output <code>database_name</code>) và <code>live/prod/30-app/</code> (<code>module "site"</code>, đọc <code>database_name</code> từ tầng dưới). State của <code>app/</code> phải rỗng.</li>
<li>PR 5: phát hành thay đổi của đồng đội, lên dev rồi mới lên prod. Cuối cùng <code>node cham.mjs</code> in <code>6/6 checks pass</code>.</li>
<li>Đọc plan trước mỗi lần apply. Không tệp state hay tệp plan nào vào Git.</li>
</ol>
<p><strong>Giới hạn:</strong> không cần cloud, không cần mạng. <code>terraform_data</code> là tài nguyên dựng sẵn chỉ ghi giá trị vào state, ở đây đóng vai bản ghi DNS, bucket và CSDL. Vì vậy "vật không bị huỷ" được kiểm bằng ID trong sổ, không phải bằng việc nhìn một bucket thật. <code>labflow.example</code> và <code>203.0.113.x</code> là tên và địa chỉ dành cho tài liệu.</p>

<h3>Chuẩn bị</h3>
<p>Cần lab dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, thêm Node 22 trở lên và Git. Trên Windows làm trong WSL2 (Linux chạy bên trong Windows). Output dưới đây chạy trên macOS arm64 với bản Terraform này; ID, mã commit và vài thứ tự dòng của bạn sẽ khác.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab5/app &amp;&amp; cd ~/iac-lab/lab5
pwd      # ghi lại dòng này: PR 2 trở đi cần đường dẫn tuyệt đối</code></pre>
<p>Máy soạn gọi mọi lệnh từ <code>lab5/</code> bằng <code>-chdir</code> ("làm như đang đứng trong thư mục đó"), có thêm <code>-no-color</code> và <code>-auto-approve</code>. Bạn gõ <code>apply</code> không có <code>-auto-approve</code>, đọc plan rồi mới gõ <code>yes</code>. Trong output, thư mục lab được viết là <code>/home/you/iac-lab/lab5</code>.</p>

<h3>Mã khởi đầu và máy chấm</h3>
<p>Lưu thành <code>app/main.tf</code>:</p>
<pre><code class="language-text"># Hạ tầng LabFlow, dev và prod, một thư mục, một state. Chạy được. Không ai dám đụng.

terraform {
  required_version = "&gt;= 1.5.0"
}

# Mỗi terraform_data dưới đây đóng vai một vật thật.
resource "terraform_data" "dev_dns" {
  input = "dev.labflow.example -&gt; 203.0.113.10"
}

resource "terraform_data" "dev_bucket" {
  input            = "labflow-dev-uploads"
  triggers_replace = "labflow-dev-uploads"
}

resource "terraform_data" "dev_db" {
  input            = "labflow-dev-db"
  triggers_replace = "labflow-dev-db"
}

resource "terraform_data" "prod_dns" {
  input = "labflow.example -&gt; 203.0.113.20"
}

resource "terraform_data" "prod_bucket" {
  input            = "labflow-prod-uploads"
  triggers_replace = "labflow-prod-uploads"
}

resource "terraform_data" "prod_db" {
  input            = "labflow-prod-db"
  triggers_replace = "labflow-prod-db"
}</code></pre>
<pre><code class="language-bash">terraform -chdir=app init
terraform -chdir=app apply
terraform -chdir=app state list</code></pre>
<div class="out">…
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
$ terraform -chdir=app state list
terraform_data.dev_bucket
terraform_data.dev_db
terraform_data.dev_dns
terraform_data.prod_bucket
terraform_data.prod_db
terraform_data.prod_dns</div>
<p>Ba tệp sau bạn không phải viết. Đặt cả trong <code>lab5/</code>. <code>chup.mjs</code> ghi lại ID của mọi vật <em>trước khi</em> bạn sửa:</p>
<pre><code class="language-javascript">// Ghi nhớ ID của mọi vật trước khi sửa bất cứ gì. Chạy một lần.
import fs from 'node:fs';

const state = JSON.parse(fs.readFileSync('app/terraform.tfstate', 'utf8'));
const ids = {};
for (const r of state.resources) {
  ids[&#96;&#36;{r.type}.&#36;{r.name}&#96;] = r.instances[0].attributes.id;
}
fs.writeFileSync('ids-goc.json', &#96;&#36;{JSON.stringify(ids, null, 2)}&#92;n&#96;);
console.log(&#96;saved &#36;{Object.keys(ids).length} object IDs to ids-goc.json&#96;);</code></pre>
<p><code>cham.mjs</code> là máy chấm sáu tiêu chí:</p>
<pre><code class="language-javascript">// Máy chấm lab 5. Cách dùng (đứng ở thư mục lab5): node cham.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const dirs = { dev: 'live/dev', data: 'live/prod/20-data', app: 'live/prod/30-app' };

// địa chỉ -&gt; id của các resource trong một tệp state
function read(file) {
  const found = new Map();
  if (!fs.existsSync(file)) return found;
  for (const r of JSON.parse(fs.readFileSync(file, 'utf8')).resources) {
    if (r.mode !== 'managed') continue;
    const prefix = r.module ? &#96;&#36;{r.module}.&#96; : '';
    found.set(&#96;&#36;{prefix}&#36;{r.type}.&#36;{r.name}&#96;, r.instances[0].attributes.id);
  }
  return found;
}
const old = read('app/terraform.tfstate');
const state = Object.fromEntries(Object.entries(dirs).map(([k, d]) =&gt; [k, read(&#96;&#36;{d}/terraform.tfstate&#96;)]));

// sáu vật ban đầu giờ phải nằm ở đâu
const home = {
  'terraform_data.dev_dns': ['dev', 'module.site.terraform_data.dns'],
  'terraform_data.dev_bucket': ['dev', 'module.site.terraform_data.bucket'],
  'terraform_data.dev_db': ['dev', 'terraform_data.db'],
  'terraform_data.prod_dns': ['app', 'module.site.terraform_data.dns'],
  'terraform_data.prod_bucket': ['app', 'module.site.terraform_data.bucket'],
  'terraform_data.prod_db': ['data', 'terraform_data.db'],
};
const places = Object.values(home);
const ids = JSON.parse(fs.readFileSync('ids-goc.json', 'utf8'));

const ref = (key) =&gt; {
  const file = &#96;&#36;{dirs[key]}/main.tf&#96;;
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').match(/source&#92;s*=&#92;s*"git::[^"]*&#92;?ref=(v&#92;d+&#92;.&#92;d+&#92;.&#92;d+)"/)?.[1] ?? null;
};
const atLeast = (v, min) =&gt; v !== null &amp;&amp; v.slice(1).localeCompare(min, undefined, { numeric: true }) &gt;= 0;

const tf = (key, ...args) =&gt; {
  if (!fs.existsSync(&#96;&#36;{dirs[key]}/main.tf&#96;)) return { status: 1, text: '' };
  const r = spawnSync('terraform', [&#96;-chdir=&#36;{dirs[key]}&#96;, ...args, '-no-color', '-input=false'], { encoding: 'utf8' });
  return { status: r.status, text: &#96;&#36;{r.stdout}&#36;{r.stderr}&#96; };
};

const refused = tf('data', 'plan', '-destroy');
const checks = [
  ['old state is empty; each new state holds only its own objects',
    old.size === 0 &amp;&amp; Object.entries(state).every(([key, found]) =&gt; found.size &gt; 0
      &amp;&amp; [...found.keys()].every((a) =&gt; a === 'module.site.terraform_data.status'
        || places.some(([k, addr]) =&gt; k === key &amp;&amp; addr === a)))],
  ['all 6 original objects kept their IDs',
    Object.entries(home).every(([was, [key, now]]) =&gt; state[key].get(now) === ids[was])],
  ['dev and prod pin the same module tag, v1.1.1 or newer',
    ref('dev') === ref('app') &amp;&amp; atLeast(ref('dev'), '1.1.1')],
  ['the data layer refuses a destroy plan',
    refused.status !== 0 &amp;&amp; refused.text.includes('Instance cannot be destroyed')],
  ['both environments have the status record',
    ['dev', 'app'].every((k) =&gt; state[k].has('module.site.terraform_data.status'))],
  ['all three plans report no changes',
    Object.keys(dirs).every((k) =&gt; tf(k, 'plan', '-detailed-exitcode').status === 0)],
];

for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'}  &#36;{name}&#96;);
const passed = checks.filter(([, ok]) =&gt; ok).length;
console.log(&#96;&#36;{passed}/&#36;{checks.length} checks pass&#96;);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>
<p><code>cong.mjs</code> là cổng chặn: đọc plan dạng JSON (dạng cho máy đọc) và từ chối nếu có hành động xoá. Cùng ý với cổng ở bài 5.2.</p>
<pre><code class="language-javascript">// Cổng chặn: đọc "terraform show -json &lt;planfile&gt;" từ stdin, từ chối mọi thao tác xoá.
let text = '';
for await (const chunk of process.stdin) text += chunk;
const plan = JSON.parse(text); // đầu vào rỗng hoặc hỏng thì ném lỗi: cổng vẫn đóng

let deleted = 0;
for (const r of plan.resource_changes ?? []) {
  const { actions } = r.change;
  if (actions[0] === 'no-op' || actions[0] === 'read') continue;
  console.log(&#96;&#36;{actions.join('+').padEnd(14)} &#36;{r.address}&#96;);
  if (actions.includes('delete')) deleted += 1;
}
console.log(deleted ? &#96;BLOCK: &#36;{deleted} object(s) would be destroyed&#96; : 'PASS: nothing is destroyed');
process.exitCode = deleted ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chup.mjs
node cham.mjs</code></pre>
<div class="out">$ node chup.mjs
saved 6 object IDs to ids-goc.json
$ node cham.mjs
BAD  old state is empty; each new state holds only its own objects
BAD  all 6 original objects kept their IDs
BAD  dev and prod pin the same module tag, v1.1.1 or newer
BAD  the data layer refuses a destroy plan
BAD  both environments have the status record
BAD  all three plans report no changes
0/6 checks pass
[exit 1]</div>
<div class="callout warn"><p>Chỉ chạy <code>chup.mjs</code> <strong>một lần</strong>. Chạy lại sau khi lỡ tạo lại một vật thì ảnh chụp ghi ID mới, và máy chấm không còn biết gì đã mất.</p></div>
<p>Trước khi sửa, nhìn xem một lệnh sai ở thư mục này chạm tới đâu. Lệnh dưới chỉ <em>xem trước</em> việc huỷ, không huỷ gì:</p>
<pre><code class="language-bash">terraform -chdir=app plan -destroy</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 6 to destroy.</div>
<p>Sáu vật, cả hai môi trường, trong một lần gõ. Đó là <strong>blast radius</strong> (phạm vi ảnh hưởng — hỏng thì hỏng tới đâu) bạn phải thu nhỏ. Commit bản khởi đầu, nhớ <code>.gitignore</code> (danh sách tệp Git bỏ qua) trước:</p>
<pre><code class="language-bash">printf '.terraform/&#92;n*.tfstate&#92;n*.tfstate.*&#92;n*.backup&#92;ntfplan&#92;niac-modules/&#92;n' &gt; .gitignore
git init -b main &amp;&amp; git add -A &amp;&amp; git commit -m starter</code></pre>

<h3>PR 1 — gói hai bộ giống nhau thành một module</h3>
<p>Viết module theo yêu cầu 2, sửa <code>app/main.tf</code> để gọi hai lần, rồi <code>init</code> và <code>plan</code>. <strong>Đừng apply.</strong> Chưa khai gì thêm thì bạn sẽ thấy:</p>
<div class="out">…
  # terraform_data.dev_bucket will be destroyed
  # (because terraform_data.dev_bucket is not in configuration)
…
Plan: 4 to add, 0 to change, 4 to destroy.</div>
<p>Terraform nhận vật bằng <strong>địa chỉ</strong> (address — tên đầy đủ của vật trong sổ). Đưa vào module là đổi địa chỉ, nên nó hiểu thành "huỷ cũ, tạo mới". Bốn khối <code>moved</code> (khai rằng vật ở địa chỉ cũ nay mang địa chỉ mới) giải quyết việc này. Trước khi thêm chúng, thử cái chốt ở cửa vào: sửa tạm <code>environment = "development"</code> rồi plan.</p>
<div class="out">$ terraform -chdir=app plan

Error: Invalid value for variable

  on main.tf line 8, in module "dev_site":
   8:   environment = "development"
    ├────────────────
    │ var.environment is "development"

environment must be dev or prod.

This was checked by the validation rule at modules/site/variables.tf:5,3-13.
[exit 1]</div>
<p>Sửa lại thành <code>"dev"</code>, thêm <code>app/moved.tf</code>, plan lại:</p>
<div class="out">…
  # terraform_data.dev_bucket has moved to module.dev_site.terraform_data.bucket
…
  # terraform_data.prod_dns has moved to module.prod_site.terraform_data.dns
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>Còn plan không "0 / 0 / 0" thì giá trị trong module chưa giống hệt giá trị đang có. Ví dụ tên bucket thiếu một gạch nối là thành <code>-/+</code> (huỷ rồi tạo lại). Sửa <em>code cho khớp vật thật</em>, đừng apply cho xong. Plan sạch rồi thì sao một bản state để còn đường quay lại, sau đó apply (chỉ ghi địa chỉ mới vào sổ):</p>
<pre><code class="language-bash">cp app/terraform.tfstate truoc-pr1.tfstate
terraform -chdir=app apply</code></pre>
<div class="out">…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
$ terraform -chdir=app state list
terraform_data.dev_db
terraform_data.prod_db
module.dev_site.terraform_data.bucket
module.dev_site.terraform_data.dns
module.prod_site.terraform_data.bucket
module.prod_site.terraform_data.dns</div>

<h3>PR 2 — phát hành module và ghim phiên bản</h3>
<p>Module nằm trong <code>app/modules</code> thì sửa một dòng là mọi môi trường đổi cùng lúc. Tách nó ra kho riêng, gắn <strong>tag</strong> (nhãn đặt cho một commit, ở đây là số phiên bản):</p>
<pre><code class="language-bash">mkdir iac-modules &amp;&amp; cp -r app/modules iac-modules/
git -C iac-modules init -b main
git -C iac-modules add -A
git -C iac-modules commit -m "site v1.0.0"
git -C iac-modules tag -a v1.0.0 -m v1.0.0
echo "v1.0.0 $(git -C iac-modules rev-parse 'v1.0.0^{commit}')" &gt;&gt; tag-goc.txt</code></pre>
<p>Dòng cuối ghi lại tag <code>v1.0.0</code> đang trỏ vào commit nào. Làm vậy sau <em>mỗi</em> lần phát hành và commit <code>tag-goc.txt</code> vào repo lab: đây là bằng chứng để sau này biết tag có bị dời không.</p>
<p>Trong <code>app/main.tf</code>, đổi cả hai dòng <code>source</code> (nguồn của module) như dưới đây, thay <code>/home/you/iac-lab/lab5</code> bằng kết quả <code>pwd</code> của bạn:</p>
<pre><code class="language-text">source = "git::file:///home/you/iac-lab/lab5/iac-modules//modules/site?ref=v1.0.0"</code></pre>
<p>Plan ngay thì Terraform từ chối, vì nó còn giữ bản module đã cài:</p>
<div class="out">$ terraform -chdir=app plan
…
Error: Module source has changed
…
The source address was changed since this module was installed. Run
"terraform init" to install all modules required by this configuration.
…</div>
<p>Chạy <code>init</code> rồi plan:</p>
<div class="out">…
Downloading git::file:///home/you/iac-lab/lab5/iac-modules?ref=v1.0.0 for dev_site...
- dev_site in .terraform/modules/dev_site/modules/site
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>"No changes" là bằng chứng: bản trong kho giống hệt bản vừa chạy. Giờ thư mục <code>app/modules</code> không còn ai dùng, xoá được. Commit PR 2.</p>

<h3>PR 3 — dev ra ở riêng, mang theo đúng ba dòng sổ</h3>
<p>Viết <code>live/dev/main.tf</code>, chạy <code>init</code> rồi plan <em>trước khi</em> chuyển gì cả:</p>
<pre><code class="language-bash">terraform -chdir=live/dev init
terraform -chdir=live/dev plan</code></pre>
<div class="out">…
Plan: 3 to add, 0 to change, 0 to destroy.
…</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết thư mục mới rồi apply luôn.</strong> "3 to add" trông hiền, vì không có chữ destroy. Nhưng ba vật đó <em>đang tồn tại</em>: sổ mới còn trống nên Terraform tưởng chưa xây. Với cloud thật, bạn sẽ có CSDL rỗng thứ hai, hoặc lỗi trùng tên bucket. Cách tránh: tách thư mục luôn đi kèm chuyển dòng sổ, và chỉ xong khi không còn dòng tạo hay huỷ nào.</p></div>
<p>Sao một bản state, rồi chuyển. <code>state mv</code> với <code>-state</code> và <code>-state-out</code> chỉ dùng cho state <em>cục bộ</em> (tệp trên máy). State ở kho từ xa thì làm theo chuỗi pull → mv → push đã diễn tập ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">bài 5.4</a>.</p>
<pre><code class="language-bash">cp app/terraform.tfstate truoc-tach.tfstate
terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate module.dev_site module.site
terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate terraform_data.dev_db terraform_data.db</code></pre>
<div class="out">$ terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate module.dev_site module.site
Move "module.dev_site" to "module.site"
Successfully moved 1 object(s).
$ terraform state mv -state=app/terraform.tfstate -state-out=live/dev/terraform.tfstate terraform_data.dev_db terraform_data.db
Move "terraform_data.dev_db" to "terraform_data.db"
Successfully moved 1 object(s).</div>
<p>Việc chưa xong. Code trong <code>app/</code> vẫn khai dev, trong khi sổ của nó không còn dev:</p>
<div class="out">$ terraform -chdir=app plan
…
Plan: 3 to add, 0 to change, 0 to destroy.</div>
<p>Xoá khỏi <code>app/</code> mọi thứ của dev: khối <code>module "dev_site"</code>, khối <code>dev_db</code>, hai khối <code>moved</code> của dev. Rồi plan <strong>cả hai</strong> thư mục:</p>
<div class="out">$ terraform -chdir=app plan
…
No changes. Your infrastructure matches the configuration.
…
$ terraform -chdir=live/dev plan
…
Changes to Outputs:
  + url = "https://dev.labflow.example"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.</div>
<p>Bên dev chỉ còn thay đổi output (giá trị công bố ra ngoài), không vật nào bị đụng. Apply để ghi output vào sổ mới:</p>
<div class="out">…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform -chdir=live/dev state list
terraform_data.db
module.site.terraform_data.bucket
module.site.terraform_data.dns</div>
<p>Commit PR 3. Ghi hai lệnh <code>state mv</code> vào mô tả PR: chúng không nằm trong Git, không ghi thì người review không biết sổ đã đổi.</p>

<h3>PR 4 — prod chia hai tầng: dữ liệu và ứng dụng</h3>
<p>Vì sao chỉ prod? dev dựng lại từ đầu được; chia thêm chỉ thêm việc. Ở prod, CSDL đổi rất ít và mất là đau nhất, còn ứng dụng đổi thường xuyên. Viết hai thư mục theo yêu cầu 5, <code>init</code> cả hai, rồi chuyển:</p>
<pre><code class="language-bash">terraform -chdir=live/prod/20-data init
terraform -chdir=live/prod/30-app init
cp app/terraform.tfstate truoc-tach-prod.tfstate    # bản sao SAU khi dev đã rời đi
terraform state mv -state=app/terraform.tfstate -state-out=live/prod/30-app/terraform.tfstate module.prod_site module.site
terraform state mv -state=app/terraform.tfstate -state-out=live/prod/20-data/terraform.tfstate terraform_data.prod_db terraform_data.db
terraform -chdir=app state list     # không in gì: sổ cũ đã rỗng</code></pre>
<p>Xoá luôn <code>app/main.tf</code> và <code>app/moved.tf</code> để không ai apply từ đó và tạo bản thứ hai. Bây giờ plan tầng ứng dụng trước, để thấy một lỗi hay gặp:</p>
<div class="out">$ terraform -chdir=live/prod/30-app plan
…
Error: Unsupported attribute

  on main.tf line 25, in output "database_name":
  25:   value = data.terraform_remote_state.data.outputs.database_name
    ├────────────────
    │ data.terraform_remote_state.data.outputs is object with no attributes

This object does not have an attribute named "database_name".</div>
<p><code>state mv</code> mang <em>vật</em> sang sổ mới, không mang output. Sổ tầng dữ liệu chưa có <code>database_name</code> cho tới khi nó được apply một lần. Vì vậy thứ tự là tầng số nhỏ trước:</p>
<div class="out">$ terraform -chdir=live/prod/20-data apply -auto-approve
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

Outputs:

database_name = "labflow-prod-db"
$ terraform -chdir=live/prod/30-app apply -auto-approve
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

Outputs:

database_name = "labflow-prod-db"
url = "https://labflow.example"
$ terraform -chdir=live/prod/30-app plan
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Thử chốt của tầng dữ liệu (vẫn chỉ xem trước):</p>
<div class="out">$ terraform -chdir=live/prod/20-data plan -destroy
…
Error: Instance cannot be destroyed

  on main.tf line 6:
   6: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. To avoid this error and continue
…</div>
<p>Nhớ giới hạn của chốt này (đã thấy ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>): xoá cả khối <code>resource</code> thì <code>prevent_destroy</code> đi theo nó. Giờ chấm thử:</p>
<div class="out">$ node cham.mjs
ok   old state is empty; each new state holds only its own objects
ok   all 6 original objects kept their IDs
BAD  dev and prod pin the same module tag, v1.1.1 or newer
ok   the data layer refuses a destroy plan
BAD  both environments have the status record
ok   all three plans report no changes
4/6 checks pass
[exit 1]</div>
<p>Hai dòng <code>BAD</code> còn lại là việc của PR 5. Cây thư mục lúc này:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">iac-modules/</span><span class="lz-v">Kho Git riêng của module <code>site</code>. Thay đổi đi ra bằng tag mới.</span></div>
<div class="lz-layer"><span class="lz-k">live/dev/</span><span class="lz-v">Một state: DNS, bucket, CSDL dev. Phá được, dựng lại được.</span></div>
<div class="lz-layer"><span class="lz-k">live/prod/20-data/</span><span class="lz-v">Một state: CSDL prod. Ít đổi, có chốt cấm huỷ, ít người được apply.</span></div>
<div class="lz-layer"><span class="lz-k">live/prod/30-app/</span><span class="lz-v">Một state: DNS, bucket prod. Chỉ đọc output của tầng dưới.</span></div>
<div class="lz-layer"><span class="lz-k">app/</span><span class="lz-v">Đã nghỉ hưu: sổ rỗng, không còn code.</span></div>
</div>

<h3>PR 5 — bản phát hành "chỉ đặt tên cho rõ hơn"</h3>
<p>Một đồng đội gửi thay đổi: thêm bản ghi cho trang trạng thái, tiện tay đổi tên bucket "cho rõ nghĩa". Trong <code>iac-modules/modules/site/main.tf</code>, thêm khối <code>status</code> và thay khối <code>bucket</code> bằng:</p>
<pre><code class="language-text"># Mới ở 1.1: tên cho trang trạng thái.
resource "terraform_data" "status" {
  input = "status.&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Đóng vai bucket ảnh tải lên: tên mới nghĩa là bucket mới.
resource "terraform_data" "bucket" {
  input            = "&#36;{local.prefix}-user-uploads" # "tên cho rõ hơn"
  triggers_replace = "&#36;{local.prefix}-user-uploads"
}</code></pre>
<pre><code class="language-bash">git -C iac-modules commit -am "site v1.1.0"
git -C iac-modules tag -a v1.1.0 -m v1.1.0
echo "v1.1.0 $(git -C iac-modules rev-parse 'v1.1.0^{commit}')" &gt;&gt; tag-goc.txt
# sửa ?ref=v1.0.0 thành ?ref=v1.1.0 trong live/dev/main.tf, CHỈ ở dev
terraform -chdir=live/dev init
terraform -chdir=live/dev plan -out=tfplan
terraform -chdir=live/dev show -json tfplan | node cong.mjs</code></pre>
<div class="out">$ terraform -chdir=live/dev show -json tfplan | node cong.mjs
delete+create  module.site.terraform_data.bucket
create         module.site.terraform_data.status
BLOCK: 1 object(s) would be destroyed
[exit 1]</div>
<p>Plan đọc bằng mắt cho thấy vì sao:</p>
<div class="out">…
  # module.site.terraform_data.bucket must be replaced
-/+ resource "terraform_data" "bucket" {
      ~ id               = "fd56b987-a88f-ce12-d8a5-335d318c4a8b" -&gt; (known after apply)
      ~ input            = "labflow-dev-uploads" -&gt; "labflow-dev-user-uploads"
      ~ output           = "labflow-dev-uploads" -&gt; (known after apply)
      ~ triggers_replace = "labflow-dev-uploads" -&gt; "labflow-dev-user-uploads"
…
Plan: 2 to add, 0 to change, 1 to destroy.</div>
<p>Đổi chuỗi tên trong khối <code>bucket</code> (<code>triggers_replace</code>) thành lệnh huỷ bucket. Hai dòng <code>~</code> nhìn giống nhau nhưng hậu quả khác: nếu chỉ đổi <code>input</code> thì Terraform sửa tại chỗ (<code>~</code>, ID giữ nguyên), còn đổi <code>triggers_replace</code> mới thành <code>-/+</code> (huỷ rồi tạo lại). Nhờ ghim phiên bản, prod chưa biết gì về v1.1.0. Cách sửa: <strong>không</strong> dời hay xoá tag đã phát hành; sửa code trong kho module và phát hành <code>v1.1.1</code> (giữ <code>status</code>, trả tên bucket về cũ). Lặp lại ở dev, cổng cho qua thì apply đúng bản plan đã lưu:</p>
<div class="out">$ terraform -chdir=live/dev show -json tfplan | node cong.mjs
create         module.site.terraform_data.status
PASS: nothing is destroyed
$ terraform -chdir=live/dev apply tfplan
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…</div>
<p>Dev ổn mới đổi <code>?ref=v1.1.1</code> trong <code>live/prod/30-app/main.tf</code>, làm đúng ba lệnh: <code>init</code>, <code>plan -out=tfplan</code>, qua cổng. Rồi apply.</p>
<div class="out">$ terraform -chdir=live/prod/30-app show -json tfplan | node cong.mjs
create         module.site.terraform_data.status
PASS: nothing is destroyed
$ terraform -chdir=live/prod/30-app apply tfplan
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
…
$ node cham.mjs
ok   old state is empty; each new state holds only its own objects
ok   all 6 original objects kept their IDs
ok   dev and prod pin the same module tag, v1.1.1 or newer
ok   the data layer refuses a destroy plan
ok   both environments have the status record
ok   all three plans report no changes
6/6 checks pass
$ git -C iac-modules tag -l
v1.0.0
v1.1.0
v1.1.1
$ git -C iac-modules log --oneline
3221fd1 site v1.1.1
db01853 site v1.1.0
b2dc89d site v1.0.0</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">v1.1.0 → dev</div><div class="lz-nsub">Cổng chặn: có xoá. Không apply. prod vẫn ở v1.0.0.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phát hành v1.1.1</div><div class="lz-nsub">Số mới; tag cũ đứng yên làm lịch sử.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">v1.1.1 → dev</div><div class="lz-nsub">Chỉ tạo status. Apply, kiểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">v1.1.1 → prod</div><div class="lz-nsub">Plan riêng, cổng riêng, rồi mới apply.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cổng báo PASS nên khỏi đọc plan.</strong> <code>cong.mjs</code> chỉ chặn hành động <code>delete</code>. Một thay đổi sửa tại chỗ (<code>~</code>) vẫn có thể làm sập web, ví dụ trỏ DNS prod sang địa chỉ sai: cổng cho qua ngay. Cổng là lưới đỡ cho một loại lỗi, không thay người review.</p></div>
<p>Về SemVer (quy ước đánh số LỚN.NHỎ.VÁ): một thay đổi buộc người dùng module mất tài nguyên là thay đổi phá vỡ, đáng ra phải tăng số LỚN, kèm hướng dẫn. Đánh số <code>1.1.0</code> cho nó là báo sai cho người gọi.</p>

<h3>Gợi ý — đọc từng bậc một</h3>
<p>Tự làm ít nhất 30 phút. Kẹt mới đọc bậc 1, vẫn kẹt mới đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: so từng chuỗi trong sáu vật cũ: phần nào giống nhau, phần nào đổi theo môi trường? Tên miền của prod và dev khác nhau theo quy luật gì?</li>
<li>PR 3 và 4: với mỗi vật, trả lời hai câu: sổ nào giữ nó, code ở đâu khai nó. Hai câu phải ra cùng một thư mục.</li>
<li>PR 5: tag đã phát hành là thứ người khác có thể đang dùng.</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li>PR 1: tên miền dùng toán tử ba ngôi (<code>điều_kiện ? a : b</code>) trong <code>locals</code>. Bucket cần cả <code>input</code> lẫn <code>triggers_replace</code> như bản cũ.</li>
<li>PR 3: <code>state mv</code> chuyển được cả một module bằng địa chỉ <code>module.dev_site</code>.</li>
<li>PR 4: <code>data "terraform_remote_state"</code> với <code>backend = "local"</code>, đường dẫn tương đối tới tệp state của tầng dữ liệu.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>PR 1: đích của <code>moved</code> có dạng <code>module.dev_site.terraform_data.bucket</code>.</li>
<li>PR 4: đường dẫn là <code>"../20-data/terraform.tfstate"</code>; output của app đọc <code>data.terraform_remote_state.data.outputs.database_name</code>.</li>
<li>Lỡ chuyển sai: mỗi PR có đường quay lại riêng, xem bảng dưới.</li>
</ul>
<p><strong>Đường quay lại của từng PR.</strong> Quay lại gồm hai nửa phải khớp nhau: <em>sổ</em> (tệp state, Git không giữ) và <em>code</em> (Git giữ). Muốn lùi nhiều PR thì lùi theo thứ tự ngược, PR mới nhất trước. Commit mỗi PR với lời nhắn bắt đầu bằng <code>PR 1</code>, <code>PR 2</code>… để tìm lại được.</p>
<table><thead><tr><th>PR</th><th>Sổ</th><th>Code (lấy bằng Git)</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>1</td><td>Chép <code>truoc-pr1.tfstate</code> về <code>app/terraform.tfstate</code></td><td><code>app/</code> theo commit <code>starter</code>; nếu <code>moved.tf</code> chưa từng commit thì tự cất nó đi</td><td><code>app/</code>: No changes</td></tr>
<tr><td>2</td><td>Không đổi</td><td><code>app/</code> theo commit PR 1, rồi <code>init</code></td><td><code>app/</code>: No changes</td></tr>
<tr><td>3</td><td>Cất state của <code>live/dev</code>; chép <code>truoc-tach.tfstate</code> về</td><td><code>app/</code> theo commit PR 2</td><td><code>app/</code>: No changes</td></tr>
<tr><td>4</td><td>Cất state của <code>20-data</code> và <code>30-app</code>; chép <code>truoc-tach-prod.tfstate</code> về. <code>live/dev</code> giữ nguyên</td><td><code>app/</code> theo commit PR 3</td><td><code>app/</code> và <code>live/dev</code>: No changes</td></tr>
<tr><td>5</td><td>Không chép state cũ</td><td>Trả <code>?ref=</code> về <code>v1.0.0</code>, <code>init</code>, <code>plan</code></td><td>Chưa apply v1.1.x: No changes. Đã apply v1.1.1: plan đòi huỷ đúng bản ghi <code>status</code>; đọc kỹ rồi mới quyết định apply</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">truoc-tach</span><span class="lz-t">Trước PR 3</span><span class="lz-d"><code>app/</code> giữ cả dev và prod: sáu vật.</span></div>
<div class="lz-step"><span class="lz-k">truoc-tach-prod</span><span class="lz-t">Trước PR 4</span><span class="lz-d"><code>app/</code> chỉ còn prod: ba vật. dev đã ở <code>live/dev</code>.</span></div>
</div>
<p>Vì sao không dùng nhầm được: nếu đang kẹt ở PR 4 mà chép <code>truoc-tach.tfstate</code> về, <code>app/</code> lại ghi ba vật dev trong khi <code>live/dev</code> cũng đang ghi chúng, tức mỗi vật có hai chủ. Hai khối lệnh cho PR 3 và PR 4 (thay <code>PR2_COMMIT</code>, <code>PR3_COMMIT</code> bằng mã commit của bạn; tệp state nào chưa được tạo thì bỏ dòng <code>mv</code> đó):</p>
<pre><code class="language-bash"># Quay lại PR 3 (chưa làm PR 4)
mkdir -p cat-di/pr3
mv live/dev/terraform.tfstate cat-di/pr3/
cp truoc-tach.tfstate app/terraform.tfstate
git log --oneline                            # tìm mã commit
git restore --source=PR2_COMMIT -- app/
terraform -chdir=app init
terraform -chdir=app plan                    # No changes</code></pre>
<pre><code class="language-bash"># Quay lại PR 4
mkdir -p cat-di/pr4/data cat-di/pr4/app
mv live/prod/20-data/terraform.tfstate cat-di/pr4/data/
mv live/prod/30-app/terraform.tfstate cat-di/pr4/app/
cp truoc-tach-prod.tfstate app/terraform.tfstate
git log --oneline                            # tìm mã commit
git restore --source=PR3_COMMIT -- app/
terraform -chdir=app init
terraform -chdir=app plan                    # No changes</code></pre>
<p>Trong lúc đã quay lại, đừng apply ở thư mục mới vừa cất state: sổ ở đó trống nên nó sẽ đòi tạo bản thứ hai.</p>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Module giao diện nhỏ, có <code>validation</code>, mỗi biến và output có <code>description</code> (mô tả)</td><td>Đọc code; thử giá trị sai thì bị từ chối</td><td>2</td></tr>
<tr><td>Không vật nào bị tạo lại</td><td><code>cham.mjs</code> dòng 2</td><td>2</td></tr>
<tr><td>Ba state, đúng vật đúng chỗ, <code>app/</code> rỗng</td><td><code>cham.mjs</code> dòng 1 và 6</td><td>2</td></tr>
<tr><td>Ghim tag; dev lên trước prod; không dời tag</td><td>Ghim: <code>cham.mjs</code> dòng 3 (dòng 5: bản mới đã apply ở cả hai). Không dời tag: so với <code>tag-goc.txt</code> (lệnh dưới bảng). dev trước prod: đọc mô tả PR</td><td>2</td></tr>
<tr><td>Tầng dữ liệu có chốt, và nói được chốt không cứu trường hợp nào</td><td><code>cham.mjs</code> dòng 4 + hỏi miệng</td><td>1</td></tr>
<tr><td>Mô tả PR ghi đủ lệnh <code>state mv</code> và đường quay lại</td><td>Người khác đọc và làm theo được</td><td>1</td></tr>
</tbody></table>
<p>Kiểm dời tag: chạy lệnh dưới trong <code>lab5/</code>. Mọi dòng phải là <code>ok</code>.</p>
<pre><code class="language-bash">while read -r tag sha; do
  now=$(git -C iac-modules rev-parse "$tag^{commit}")
  if [ "$now" = "$sha" ]; then echo "ok    $tag"; else echo "MOVED $tag"; fi
done &lt; tag-goc.txt</code></pre>
<p><code>git tag -l</code> chỉ in tên, nên sau <code>git tag -f</code> nó vẫn đủ ba tên. <code>cham.mjs</code> cũng chỉ đọc chữ sau <code>?ref=</code> và state hiện tại, không biết dev hay prod được apply trước. Vì vậy mô tả PR 5 phải ghi thứ tự: cổng và apply ở dev, rồi mới tới prod. <code>tag-goc.txt</code> do chính bạn ghi, nên người chấm xem thêm lịch sử Git của tệp này.</p>
<p>Từ 8 điểm là đạt. Commit tệp state hoặc tệp plan thì làm lại phần đó, bất kể tổng điểm.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Dự án outsourcing (làm thuê cho khách): bạn thường nhận một thư mục Terraform lớn người khác viết. Tách nó là việc có kế hoạch, có phiếu việc, báo cả đội ngừng apply; không làm kèm trong một PR tính năng.</li>
<li>Module nội bộ nằm ở kho riêng, có tag, có CHANGELOG (nhật ký thay đổi). Nâng phiên bản là một PR có plan của từng môi trường đính kèm.</li>
<li>prod apply từ CI (máy chạy tự động) có người duyệt, không từ laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a> sẽ dạy). Tầng dữ liệu thường ít người được duyệt hơn.</li>
<li>State để ở kho từ xa có khoá và quyền đọc hẹp; <code>terraform_remote_state</code> cần quyền đọc <em>cả</em> state tầng dưới, nên đội có thể chọn công bố giá trị qua chỗ khác.</li>
<li>Tuần đầu intern: nhiều khả năng bạn được giao đọc plan ở dev. Thấy <code>to destroy</code> hoặc <code>must be replaced</code> mà không giải thích được thì dừng và hỏi.</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com là một VPS chạy Docker Compose sau Cloudflare, deploy bằng script chạy tay. Chỉ có một môi trường thật, nên chưa cần module lẫn ba state: DNS và bucket R2 (kho tệp của Cloudflare) nếu đưa vào Terraform thì một cấu hình nhỏ là đủ. Việc tách đáng làm khi có môi trường thứ hai phải giống môi trường thật, hoặc khi một người khác được sửa ứng dụng nhưng không được đụng dữ liệu. Tách môi trường cũng gồm tách khoá truy cập: ngày 10/10/2026, chạy test và dev trên máy cá nhân với khoá R2 thật đã để rác test lên bucket production, phải dọn tay 98 tệp.</p>
<div class="note-ct"><p>Cổng chặn ở PR 5 cùng một tinh thần với bài học ngày 18/08/2026 của cuongthai.com: build xanh, đẩy xanh, tráo xanh, nhưng ảnh backend không chạy được và API chết khoảng bảy phút. Từ đó có chốt kiểm trước khi đẩy. Với Terraform cũng vậy: <code>init</code> và <code>plan</code> không báo lỗi chưa có nghĩa là thay đổi an toàn.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Em đưa một resource đang chạy vào module thì plan báo gì, và em làm gì?"</strong><br>Trả lời mẫu: "Báo huỷ ở địa chỉ cũ, tạo ở địa chỉ mới. Em thêm khối <code>moved</code>, plan lại tới khi không còn tạo hay huỷ." Đào sâu: "Vì sao Terraform không tự nhận ra là cùng một vật?" — nó đối chiếu bằng địa chỉ trong state, không đoán theo nội dung. Lỗi hay gặp: "cứ apply, nó tạo lại y như cũ" — vật có dữ liệu thì dữ liệu mất.</p>
<p><strong>2. (Fresher → 1 năm) "Dự án đang để dev và prod chung một state. Em tách thế nào?"</strong><br>Trả lời mẫu: "Ngừng apply, sao state, viết thư mục mới, chuyển từng dòng sổ, xoá code ở chỗ cũ, plan cả hai bên đều không tạo không huỷ." Đào sâu: "Vì sao plan thư mục mới ra 'to add' là dấu hiệu xấu?" — sổ mới chưa biết vật đã tồn tại. Lỗi hay gặp: chép cả tệp state sang thư mục mới, để một vật có hai chủ.</p>
<p><strong>3. (1–2 năm) "Một bản module mới làm bucket bị thay ở dev. Em xử lý ra sao?"</strong><br>Trả lời mẫu: "Không apply, giữ prod ở bản cũ, tìm dòng gây thay thế trong plan, phát hành bản vá, thử lại ở dev." Đào sâu: "Sao không sửa tag cũ cho nhanh?" — người khác có thể đã tải nó; cùng một số mà hai nội dung thì không ai biết mình đang chạy gì. Lỗi hay gặp: "thêm <code>-target</code> để bỏ qua bucket".</p>
<p><strong>4. (3 năm trở lên) "Em chia state cho một hệ thống lớn dựa vào đâu?"</strong><br>Trả lời mẫu: "Nhịp thay đổi, mức thiệt hại khi sai, và ai được phép đổi; mỗi môi trường tách hẳn kèm quyền riêng." Đào sâu: "Chia quá nhỏ thì sao?" — nhiều phụ thuộc giữa các state mà Terraform không canh thứ tự hộ, đổi tên một output là làm vỡ tầng trên. Lỗi hay gặp: chỉ nói "chia cho plan nhanh".</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Module bản <code>v1.0.0</code>: <code>variables.tf</code>, <code>main.tf</code>, <code>outputs.tf</code> trong <code>modules/site/</code>:</p>
<pre><code class="language-text">variable "environment" {
  description = "Which copy of the site this is."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be dev or prod."
  }
}

variable "zone" {
  description = "Existing DNS zone, for example labflow.example."
  type        = string
}

variable "origin_ip" {
  description = "IPv4 address of the server behind the site."
  type        = string
}</code></pre>
<pre><code class="language-text">locals {
  prefix = "labflow-&#36;{var.environment}"
  host   = var.environment == "prod" ? var.zone : "&#36;{var.environment}.&#36;{var.zone}"
}

# Đóng vai bản ghi DNS.
resource "terraform_data" "dns" {
  input = "&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Đóng vai bucket ảnh tải lên: tên mới nghĩa là bucket mới.
resource "terraform_data" "bucket" {
  input            = "&#36;{local.prefix}-uploads"
  triggers_replace = "&#36;{local.prefix}-uploads"
}</code></pre>
<pre><code class="language-text">output "url" {
  description = "Public HTTPS address of the site."
  value       = "https://&#36;{local.host}"
}

output "bucket_name" {
  description = "Bucket that stores uploads."
  value       = terraform_data.bucket.input
}</code></pre>
<p>PR 1, <code>app/main.tf</code> và <code>app/moved.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

module "dev_site" {
  source = "./modules/site"

  environment = "dev"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.10"
}

module "prod_site" {
  source = "./modules/site"

  environment = "prod"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.20"
}

# CSDL ở ngoài module: nó giữ dữ liệu và đổi theo nhịp riêng.
resource "terraform_data" "dev_db" {
  input            = "labflow-dev-db"
  triggers_replace = "labflow-dev-db"
}

resource "terraform_data" "prod_db" {
  input            = "labflow-prod-db"
  triggers_replace = "labflow-prod-db"
}</code></pre>
<pre><code class="language-text">moved {
  from = terraform_data.dev_dns
  to   = module.dev_site.terraform_data.dns
}

moved {
  from = terraform_data.dev_bucket
  to   = module.dev_site.terraform_data.bucket
}

moved {
  from = terraform_data.prod_dns
  to   = module.prod_site.terraform_data.dns
}

moved {
  from = terraform_data.prod_bucket
  to   = module.prod_site.terraform_data.bucket
}</code></pre>
<p>PR 3, <code>live/dev/main.tf</code> (đường dẫn <code>source</code> thay bằng <code>pwd</code> của bạn; PR 5 đổi <code>ref</code>):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

module "site" {
  source = "git::file:///home/you/iac-lab/lab5/iac-modules//modules/site?ref=v1.0.0"

  environment = "dev"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.10"
}

resource "terraform_data" "db" {
  input            = "labflow-dev-db"
  triggers_replace = "labflow-dev-db"
}

output "url" {
  value = module.site.url
}</code></pre>
<p>PR 4, <code>live/prod/20-data/main.tf</code> rồi <code>live/prod/30-app/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# Tầng giữ dữ liệu: ít đổi, sai thì đau nhất.
resource "terraform_data" "db" {
  input            = "labflow-prod-db"
  triggers_replace = "labflow-prod-db"

  lifecycle {
    prevent_destroy = true
  }
}

# Thứ duy nhất tầng trên được dựa vào. Không để mật khẩu ở đây.
output "database_name" {
  value = terraform_data.db.input
}</code></pre>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

data "terraform_remote_state" "data" {
  backend = "local"
  config = {
    path = "../20-data/terraform.tfstate"
  }
}

module "site" {
  source = "git::file:///home/you/iac-lab/lab5/iac-modules//modules/site?ref=v1.0.0"

  environment = "prod"
  zone        = "labflow.example"
  origin_ip   = "203.0.113.20"
}

output "url" {
  value = module.site.url
}

output "database_name" {
  value = data.terraform_remote_state.data.outputs.database_name
}</code></pre>
<p>PR 5, <code>main.tf</code> của module ở bản <code>v1.1.1</code>, rồi phát hành bằng đúng hai lệnh <code>commit</code> và <code>tag -a</code> như trên với số mới, rồi ghi mã commit của tag:</p>
<pre><code class="language-bash">git -C iac-modules commit -am "site v1.1.1"
git -C iac-modules tag -a v1.1.1 -m v1.1.1
echo "v1.1.1 $(git -C iac-modules rev-parse 'v1.1.1^{commit}')" &gt;&gt; tag-goc.txt</code></pre>
<pre><code class="language-text">locals {
  prefix = "labflow-&#36;{var.environment}"
  host   = var.environment == "prod" ? var.zone : "&#36;{var.environment}.&#36;{var.zone}"
}

# Đóng vai bản ghi DNS.
resource "terraform_data" "dns" {
  input = "&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Mới ở 1.1: tên cho trang trạng thái.
resource "terraform_data" "status" {
  input = "status.&#36;{local.host} -&gt; &#36;{var.origin_ip}"
}

# Đóng vai bucket ảnh tải lên: tên mới nghĩa là bucket mới.
resource "terraform_data" "bucket" {
  input            = "&#36;{local.prefix}-uploads"
  triggers_replace = "&#36;{local.prefix}-uploads"
}</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm <code>prevent_destroy</code> cho bucket trong module, phát hành bản mới, rồi thử lại thay đổi tên của v1.1.0 trên một bản sao của lab: lỗi hiện ra ở bước nào, trước hay sau cổng?</li>
<li>Sửa <code>cong.mjs</code> để chặn thêm mọi <code>update</code> chạm địa chỉ kết thúc bằng <code>.dns</code>, trừ khi đặt biến môi trường <code>ALLOW_DNS=1</code>.</li>
<li>Ghim <code>ref</code> bằng SHA commit thay cho tag (lấy bằng <code>git -C iac-modules rev-parse "v1.1.1^{commit}"</code>), rồi nói được vì sao khi đó dòng 3 của máy chấm báo <code>BAD</code> và bạn sẽ sửa máy chấm thế nào.</li>
<li>Viết <code>kiem-phien-ban.mjs</code> in ra phiên bản module của từng thư mục trong <code>live/</code>.</li>
</ul>

<h3>🛠 Mốc dự án 5: module "site" và hai môi trường dev/prod</h3>
<p>Lấy cấu hình <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-5-lab">mốc 4</a> của đề tài bạn đã đăng ký. Chưa có thì dùng kết quả lab này đổi tên theo đề tài.</p>
<table><thead><tr><th>Đề tài</th><th>Module gói gì</th><th>Phải tách khỏi module (tầng dữ liệu)</th></tr></thead><tbody>
<tr><td>LabFlow (mặc định)</td><td>Tên miền web/API, bucket ảnh</td><td>CSDL, nơi cất dữ liệu IoT</td></tr>
<tr><td>Web đồ án nhóm SWP391</td><td>Tên miền demo, bucket tệp nộp</td><td>CSDL đồ án</td></tr>
<tr><td>Blog / portfolio</td><td>Tên gốc, www</td><td>Bucket ảnh bài viết</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Tên miền API</td><td>PostgreSQL; Redis nếu có dữ liệu cần giữ</td></tr>
<tr><td>Dịch vụ Spring Boot sau nginx</td><td>Tên miền dịch vụ</td><td>CSDL và chỗ sao lưu</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Khai báo một máy ảo (bản tập)</td><td>Ổ dữ liệu</td></tr>
<tr><td>Tự chọn</td><td>Phần lặp giữa hai môi trường</td><td>Thứ mất là không dựng lại được</td></tr>
</tbody></table>
<p>Bản Cloudflare của module cho người có zone thử (tên miền chỉ để tập). <code>cloud/modules/site/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  # Module dùng lại khai tên provider nhưng không có khối "provider".
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "&gt;= 5.30.0, &lt; 6.0.0"
    }
  }
}

variable "environment" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be dev or prod."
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

variable "origin_ip" {
  type = string
}

locals {
  hostname = var.environment == "prod" ? var.zone_name : "&#36;{var.environment}.&#36;{var.zone_name}"
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = local.hostname
  type    = "A"
  content = var.origin_ip
  proxied = true
  ttl     = 1
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-&#36;{var.environment}-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

output "url" {
  value = "https://&#36;{local.hostname}"
}</code></pre>
<p>Bài nộp ghim module qua <strong>URL Git từ xa</strong>. Cách <code>git::file:///</code> của lab trỏ vào đường dẫn trên máy bạn, người khác clone về thì <code>init</code> hỏng. Nguồn cục bộ như <code>../../modules/site</code> thì chạy được nhưng không ghim được tag. Chép nội dung <code>cloud/</code> ra gốc repo (thành <code>modules/site/</code> và <code>live/dev/</code>), thay <code>YOUR-ACCOUNT/YOUR-REPO</code>, rồi phát hành theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Commit module</span><span class="lz-d">Commit <code>modules/site/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gắn tag và đẩy</span><span class="lz-d">Đẩy cả commit lẫn tag lên kho từ xa. Tag chỉ nằm trên máy bạn thì người khác không tải được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghim ở nơi gọi</span><span class="lz-d"><code>source</code> dùng URL và <code>?ref=v1.0.0</code>, rồi <code>init</code>.</span></div>
</div>
<pre><code class="language-bash">git add modules/site
git commit -m "site v1.0.0"
git tag -a v1.0.0 -m v1.0.0
git push origin main v1.0.0</code></pre>
<p>Phần <code>//modules/site</code> là đường dẫn thư mục module <em>bên trong</em> kho. Kho riêng tư thì người chạy <code>init</code> cần quyền đọc; dùng SSH bằng dạng <code>git::ssh://git@github.com/YOUR-ACCOUNT/YOUR-REPO.git//modules/site?ref=v1.0.0</code>. Không viết token vào URL. <code>cloud/live/dev/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "origin_ip" {
  type = string
}

data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }
}

module "site" {
  source = "git::https://github.com/YOUR-ACCOUNT/YOUR-REPO.git//modules/site?ref=v1.0.0"

  environment = "dev"
  account_id  = data.cloudflare_zone.lab.account.id
  zone_id     = data.cloudflare_zone.lab.id
  zone_name   = var.zone_name
  origin_ip   = var.origin_ip
}</code></pre>
<p>Hai biến <code>zone_name</code> và <code>origin_ip</code> không có mặc định, nên bạn phải truyền giá trị. Cách 1, biến môi trường (thay bằng zone thử và địa chỉ của bạn):</p>
<pre><code class="language-bash"># đứng ở gốc repo của đề tài
export TF_VAR_zone_name=ten-mien-thu.example
export TF_VAR_origin_ip=203.0.113.10
terraform -chdir=live/dev init
terraform -chdir=live/dev plan</code></pre>
<p>Cách 2, tệp <code>live/dev/terraform.tfvars</code> (Terraform tự đọc; chỉ để giá trị không bí mật, token vẫn ở biến môi trường):</p>
<pre><code class="language-text">zone_name = "ten-mien-thu.example"
origin_ip = "203.0.113.10"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Cloudflare và không tải provider; hai tệp chỉ qua <code>terraform fmt -check</code>; URL Git từ xa là chỗ giữ chỗ, chưa tải thử) — trên máy bạn, cần thấy:</strong> đặt <code>CLOUDFLARE_API_TOKEN</code> là token chỉ có quyền trên zone thử và R2; <code>init</code> tải module từ tag, tải provider và tạo <code>.terraform.lock.hcl</code>; <code>plan</code> ở <code>live/dev</code> liệt kê đúng một bản ghi DNS và một bucket sẽ được tạo. Đây là tài nguyên thật: R2 cần gói đăng ký có bước thanh toán, vượt phần miễn phí hằng tháng thì bị tính tiền; thử xong muốn gỡ thì làm theo mục dọn zone thử ở mốc 2 (bucket đang có <code>prevent_destroy</code>). Thêm backend riêng cho từng môi trường, mỗi môi trường một <code>key</code> (đường dẫn tệp state trong kho) khác nhau, như mốc 4. <strong>Đạt khi:</strong> plan không chứa tên miền thật của bạn và không có dòng huỷ nào.</p></div>
<p>Nộp trong repo của đề tài:</p>
<ol>
<li><code>modules/site/</code> có <code>README.md</code> và một ví dụ trong <code>examples/</code> chạy <code>validate</code> được.</li>
<li><code>live/dev/</code> và <code>live/prod/</code>, mỗi nơi một state; tầng dữ liệu prod tách riêng nếu đề tài có dữ liệu.</li>
<li>Một tag phiên bản của module đã đẩy lên kho từ xa, và nơi gọi ghim đúng tag đó bằng <code>git::https://…</code> hoặc <code>git::ssh://…</code>, không dùng <code>file://</code>. (Ví dụ trong <code>examples/</code> được dùng nguồn cục bộ, vì nó để thử chính bản đang sửa.)</li>
<li><code>MOI-TRUONG.md</code>: bảng thư mục → state nằm ở đâu → ai được apply → dùng khoá nào (chỉ ghi tên, không ghi giá trị).</li>
<li><code>BANG-CHUNG.md</code>: plan sạch của từng thư mục, và một lần cổng chặn được thay đổi xoá.</li>
</ol>
<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> người khác clone repo, đọc <code>MOI-TRUONG.md</code>, chạy <code>init -backend=false</code> (tải module và provider, chưa nối tới kho state) rồi <code>validate</code> được ở mọi thư mục, không phải sửa đường dẫn nào; nơi gọi không còn <code>file://</code>; đổi một giá trị ở dev thì plan của prod không đổi. Xong thì gắn tag <code>moc-5</code>. Mốc 6 sẽ nhập tài nguyên có sẵn bằng <code>import</code> và phát hiện drift (có người sửa tay ngoài code).</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Nhóm cần thêm môi trường staging (bản chạy thử giống thật). Làm tiếp trên lab đã đạt 6/6.</p>
<div class="callout ok"><ol>
<li>Chép <code>live/dev/main.tf</code> sang <code>live/staging/</code>, đổi <code>environment</code> thành <code>staging</code>, đổi tên CSDL và địa chỉ thành <code>203.0.113.30</code>. <code>init</code>, <code>plan</code>.</li>
<li>Đọc lỗi. Sửa chốt trong kho module để nhận <code>staging</code>, phát hành <code>v1.2.0</code>.</li>
<li>Chỉ staging đổi sang <code>?ref=v1.2.0</code>; <code>init</code>, <code>plan -out=tfplan</code>, qua <code>cong.mjs</code>.</li>
<li>Chạy <code>cham.mjs</code>: dev và prod phải không bị ảnh hưởng.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 bị từ chối, bước 3 cho ra bốn dòng <code>create</code> và <code>PASS</code>, bước 4 vẫn <code>6/6 checks pass</code>.</p></div>
<p>Kết quả máy soạn ở bước 1 và bước 3:</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 8, in module "site":
   8:   environment = "staging"
    ├────────────────
    │ var.environment is "staging"

environment must be dev or prod.
…
$ terraform -chdir=live/staging show -json tfplan | node cong.mjs
create         terraform_data.db
create         module.site.terraform_data.bucket
create         module.site.terraform_data.dns
create         module.site.terraform_data.status
PASS: nothing is destroyed</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Module (khối cấu hình dùng lại)</span><span class="v">Bản thiết kế mẫu có đầu vào và đầu ra, gọi được nhiều lần.</span></div>
<div class="kv"><span class="k">moved block (khối dời địa chỉ)</span><span class="v">Khai trong code rằng vật cũ nay mang địa chỉ mới.</span></div>
<div class="kv"><span class="k">Tag / ref (nhãn phiên bản)</span><span class="v">Điểm cố định trong Git mà nơi gọi module ghim vào.</span></div>
<div class="kv"><span class="k">Environment (môi trường)</span><span class="v">Một bản hệ thống độc lập: dev để thử, prod là thật.</span></div>
<div class="kv"><span class="k">Layer (tầng)</span><span class="v">Phần hạ tầng có state riêng, chia theo nhịp đổi và mức thiệt hại.</span></div>
<div class="kv"><span class="k">Blast radius (phạm vi ảnh hưởng)</span><span class="v">Một lệnh sai thì hỏng tới đâu.</span></div>
<div class="kv"><span class="k">Gate (cổng chặn)</span><span class="v">Phép kiểm tự động đứng giữa plan và apply.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đưa vào module là đổi địa chỉ: không có <code>moved</code> thì plan đòi huỷ và tạo lại.</li>
<li>Ghim module bằng tag để một thay đổi đi qua dev trước khi chạm prod.</li>
<li>Tách thư mục luôn đi kèm chuyển dòng sổ và xoá code cũ; xong khi hai bên không tạo, không huỷ.</li>
<li>Tầng dưới phải apply để có output trước khi tầng trên đọc được.</li>
<li>Bản phát hành lỗi thì ra số mới, không dời tag.</li>
<li>Cổng chặn xoá và <code>prevent_destroy</code> là lưới đỡ, không thay việc đọc plan.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — Modules</span><span class="lc-sub">Trang gốc về module: viết, gọi, nguồn và phiên bản.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Terraform — Refactoring (moved)</span><span class="lc-sub">Đổi địa chỉ, kể cả vào module, mà không tạo lại.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/mv" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh state mv</span><span class="lc-sub">Chuyển dòng sổ; đọc phần ghi chú về -state và -state-out.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Terraform — terraform_remote_state</span><span class="lc-sub">Đọc output của state khác và cảnh báo về quyền đọc.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra chương 5 (8 câu)",
      slug: "iac-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 5: merge và depends_on trong module, tag bị dời và đổi tên resource, chốt workspace và state dùng chung, output giữa hai tầng và -target.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>One line in a module or one wrong directory can reach much further than the diff shows</h2>
<p class="lead">Eight situations from Chapter 5, in lesson order. You have 12 minutes. For each one, ask: which state (the notebook of real objects Terraform manages) is this run using, which addresses change, and who else depends on what changes. The behaviour behind the questions was run with Terraform 1.5.7 (an old version), using terraform_data (a built-in resource that only records values), local modules and a Git repository on the same machine; no cloud provider was called.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: questions 1–2 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1 Writing modules</a>, questions 3–4 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2 Module versions</a>, questions 5–6 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3 Environments</a>, questions 7–8 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4 Repository structure and blast radius</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-5-lab">Lab 5</a> puts all four together; redo it if two or more answers were wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what a caller of a module can and cannot change, including through merge() and null.</li>
<li>I can tell what a dependency on one output waits for, and what it does not.</li>
<li>I can explain what a tag, a full SHA and the lock file each pin.</li>
<li>I can predict the plan after a resource is renamed inside a module, with and without moved.</li>
<li>I can say what workspaces and separate directories each separate, and what a precondition does not stop.</li>
<li>I can say who breaks when a layer renames an output, and why -target is not a way to split state.</li>
</ul>
<h3>The thread of Chapter 5</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Draw the box</span><span class="lz-d">A module with a narrow door in (variables) and a clear door out (outputs). Check values at the door.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Number it</span><span class="lz-d">Callers pin an exact version or SHA. A change that destroys their objects is a breaking change.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Separate environments</span><span class="lz-d">Each one needs its own state, values, credentials and code version.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Limit the damage</span><span class="lz-d">Split state by layer; outputs become a contract that Terraform does not guard for you.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Prove it</span><span class="lz-d">Move running objects into modules, environments and layers without recreating any.</span></div>
</div>
<h3>Four questions to ask any plan</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Where am I?</span><span class="lz-v">Directory, workspace and backend: which state will be written.</span></div>
<div class="lz-layer"><span class="lz-k">What is the symbol?</span><span class="lz-v">+ create, ~ change in place, -/+ destroy and recreate, - destroy.</span></div>
<div class="lz-layer"><span class="lz-k">Why that address?</span><span class="lz-v">A rename or a move into a module needs moved, or the object is destroyed.</span></div>
<div class="lz-layer"><span class="lz-k">Who else reads this?</span><span class="lz-v">Other callers of the module, other layers reading the output. Their plans are not in front of you.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the plan is clean, so the change is safe".</strong> A plan answers for one directory, one state and one moment. It does not show the callers that will pick up a new module version later, the layer that reads your output after you apply, or the changes -target left out. Also, a destroy command may not be stopped by the guard that stopped your plan. Before approving, name the state being written and list who depends on it.</p></div>
<div class="callout warn"><p><strong>In a real project.</strong> In your first intern week on an inherited repository, find how environments are separated, where each state lives, which module versions are pinned, and run no apply until you can say which state it writes. Interview questions to expect: "workspaces or directories for dev and prod, and why", and "you renamed a resource in a shared module, what happens". For cuongthai.com (one VPS, Docker Compose, a hand-run deploy script) there is one real environment, so modules and several states are not needed yet; they become worth it with a second environment or a second person who applies.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — refactoring modules</span><span class="lc-sub">How moved blocks keep objects when addresses change, and what removing a moved block later does.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/workspaces" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — managing workspaces</span><span class="lc-sub">What a CLI workspace separates and when the documentation says it is not enough.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Một dòng trong module hay một lần đứng nhầm thư mục có thể chạm xa hơn nhiều so với cái diff cho thấy</h2>
<p class="lead">Tám tình huống của Chương 5, xếp theo thứ tự bài. Bạn có 12 phút. Với mỗi câu, hỏi: lượt chạy này đang dùng state (sổ trạng thái, ghi Terraform đang quản vật thật nào) nào, địa chỉ nào đổi, và ai khác đang dựa vào thứ bị đổi. Hành vi làm nên các câu hỏi đã được chạy bằng Terraform 1.5.7 (bản cũ), dùng terraform_data (tài nguyên dựng sẵn, chỉ ghi giá trị), module (khối cấu hình dùng lại) cục bộ và một kho Git ngay trên máy; không gọi provider (thành phần nói chuyện với từng hãng cloud) nào.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1 Viết module</a>, câu 3–4 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2 Phiên bản module</a>, câu 5–6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3 Môi trường</a>, câu 7–8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4 Cấu trúc repo và phạm vi ảnh hưởng</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-5-lab">Lab 5</a> gộp cả bốn bài; sai từ hai câu trở lên thì làm lại lab.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được người gọi module đổi được gì và không đổi được gì, kể cả qua merge() và null (giá trị trống).</li>
<li>Tôi nói được phụ thuộc vào một output (giá trị đầu ra) thì chờ cái gì, và không chờ cái gì.</li>
<li>Tôi giải thích được tag, SHA (mã commit đầy đủ) và tệp khoá, mỗi thứ ghim được gì.</li>
<li>Tôi đoán được plan (bản dự kiến thay đổi) sau khi đổi tên resource trong module, khi có và không có moved (khai đã dời địa chỉ).</li>
<li>Tôi nói được workspace (ngăn state) và thư mục riêng tách được gì, và precondition (điều kiện tiên quyết) không chặn được gì.</li>
<li>Tôi nói được ai hỏng khi một tầng đổi tên output, và vì sao -target không phải là cách tách state.</li>
</ul>
<h3>Mạch của Chương 5</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Vẽ cái hộp</span><span class="lz-d">Module có cửa vào hẹp (biến), cửa ra rõ (output). Kiểm giá trị ngay ở cửa.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Đánh số</span><span class="lz-d">Nơi gọi ghim đúng một phiên bản hoặc SHA. Thay đổi làm vật của họ bị huỷ là thay đổi phá vỡ.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Tách môi trường</span><span class="lz-d">Mỗi môi trường cần state, giá trị, khoá truy cập và phiên bản code riêng.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Giới hạn thiệt hại</span><span class="lz-d">Chia state theo tầng; output thành hợp đồng mà Terraform không canh giúp.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Chứng minh</span><span class="lz-d">Đưa vật đang chạy vào module, môi trường và tầng mà không tạo lại vật nào.</span></div>
</div>
<h3>Bốn câu hỏi trước mọi bản plan</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mình đang ở đâu?</span><span class="lz-v">Thư mục, workspace và backend (nơi cất state): sổ nào sẽ bị ghi.</span></div>
<div class="lz-layer"><span class="lz-k">Dấu gì?</span><span class="lz-v">+ tạo, ~ sửa tại chỗ, -/+ huỷ rồi tạo lại, - huỷ.</span></div>
<div class="lz-layer"><span class="lz-k">Vì sao địa chỉ đó?</span><span class="lz-v">Đổi tên hay đưa vào module cần moved, nếu không vật bị huỷ.</span></div>
<div class="lz-layer"><span class="lz-k">Còn ai đọc thứ này?</span><span class="lz-v">Nơi khác gọi module, tầng khác đọc output. Plan của họ không nằm trước mắt bạn.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "plan sạch nên thay đổi an toàn".</strong> Một bản plan chỉ trả lời cho một thư mục, một state, tại một thời điểm. Nó không cho thấy nơi gọi sẽ nhận phiên bản module mới sau này, tầng sẽ đọc output sau khi bạn apply, hay những thay đổi mà -target đã bỏ ra ngoài. Lệnh destroy cũng có thể không bị cái chốt từng chặn plan của bạn giữ lại. Trước khi duyệt, gọi tên cuốn sổ sẽ bị ghi và liệt kê ai đang dựa vào nó.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập với một repo nhận bàn giao, hãy tìm xem môi trường được tách kiểu nào, mỗi state nằm đâu, module đang ghim bản nào, và chưa apply gì khi chưa nói được lệnh đó ghi vào sổ nào. Câu phỏng vấn nên chờ đợi: "dev và prod dùng workspace hay thư mục, vì sao", và "bạn đổi tên một resource trong module dùng chung thì chuyện gì xảy ra". Với cuongthai.com (một VPS, Docker Compose, script deploy chạy tay) chỉ có một môi trường thật, nên chưa cần module hay nhiều state; đáng làm khi có môi trường thứ hai hoặc người thứ hai cùng apply.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — tái cấu trúc module</span><span class="lc-sub">Khối moved giữ vật thế nào khi địa chỉ đổi, và xoá khối moved về sau thì sao.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/workspaces" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — quản lý workspace</span><span class="lc-sub">CLI workspace tách được gì, và khi nào tài liệu nói là chưa đủ.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A module builds its DNS records like this. extra_records has no validation, and proxied (traffic goes through the Cloudflare proxy) defaults to false. The main record is already applied.\n\n# inside modules/site\nrecords = merge(\n  { web = { type = \"A\", content = \"203.0.113.10\", proxied = true } },\n  var.extra_records,\n)\n\n# the caller adds\nextra_records = { web = { type = \"A\", content = \"198.51.100.7\" } }\n\nWhat does the next plan do?|||Một module (khối cấu hình dùng lại) ghép các bản ghi DNS như dưới đây. Biến extra_records không có validation (chốt kiểm giá trị), còn proxied (đi qua lớp proxy của Cloudflare) mặc định là false. Bản ghi chính đã được apply.\n\n# inside modules/site\nrecords = merge(\n  { web = { type = \"A\", content = \"203.0.113.10\", proxied = true } },\n  var.extra_records,\n)\n\n# the caller adds\nextra_records = { web = { type = \"A\", content = \"198.51.100.7\" } }\n\nPlan (bản dự kiến thay đổi) lần sau làm gì?",
            "options": [
              "It stops with an error, because the key \"web\" appears in both maps|||Dừng với lỗi, vì khoá \"web\" xuất hiện ở cả hai map",
              "It updates the main record in place: new address, and proxied becomes false|||Sửa tại chỗ bản ghi chính: địa chỉ mới, và proxied thành false",
              "It keeps the main record, and silently drops the caller's \"web\" entry|||Giữ nguyên bản ghi chính, âm thầm bỏ mục \"web\" người gọi truyền vào",
              "It adds a second record next to the main one: 1 to add, 0 to change|||Thêm một bản ghi thứ hai cạnh bản ghi chính: 1 to add, 0 to change"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "In merge(), when two maps have the same key, the later map wins. The whole \"web\" object is replaced, so the address changes and proxied falls back to its default, false. The run gave \"0 to add, 1 to change, 0 to destroy\" with a ~ line and no warning. \"An error\" is tempting because duplicate keys look like a mistake, but merge accepts them. Protect the rule at the door: a validation that forbids the key \"web\".|||Trong merge(), hai map trùng khoá thì map đứng SAU thắng. Cả object \"web\" bị thay, nên địa chỉ đổi và proxied rơi về mặc định false. Chạy thật ra \"0 to add, 1 to change, 0 to destroy\", một dòng ~ và không cảnh báo gì. \"Báo lỗi\" hấp dẫn vì trùng khoá trông như sai, nhưng merge chấp nhận. Giữ luật ngay ở cửa vào: validation cấm khoá \"web\"."
          },
          {
            "question": "\"smoke\" is a health check that must run only after the DNS record exists. The graph shows that output url waits only for local.hostname. (Blocks are written on one line to save space.)\n\n# modules/site\nlocals { hostname = \"labflow.lab.example\" }\nresource \"terraform_data\" \"record\" { input = local.hostname }\noutput \"url\" { value = \"https://${local.hostname}\" }\n\n# root\nresource \"terraform_data\" \"smoke\" { input = module.site.url }\n\nWhich change makes smoke wait for the record, without waiting for everything else in the module?|||\"smoke\" là bước gọi thử web, chỉ được chạy sau khi bản ghi DNS đã tạo. Đồ thị phụ thuộc cho thấy output url chỉ chờ local.hostname. (Khối được viết một dòng cho gọn.)\n\n# modules/site\nlocals { hostname = \"labflow.lab.example\" }\nresource \"terraform_data\" \"record\" { input = local.hostname }\noutput \"url\" { value = \"https://${local.hostname}\" }\n\n# root\nresource \"terraform_data\" \"smoke\" { input = module.site.url }\n\nSửa thế nào để smoke chờ bản ghi, mà không phải chờ mọi thứ khác trong module?",
            "options": [
              "Nothing: reading any output already waits for every resource in the module|||Không cần sửa: đọc một output bất kỳ là đã chờ mọi resource của module",
              "Add depends_on = [module.site.terraform_data.record] to the smoke resource|||Thêm depends_on = [module.site.terraform_data.record] vào resource smoke",
              "Add depends_on = [module.site] to the smoke resource in the root|||Thêm depends_on = [module.site] vào resource smoke ở root",
              "Add depends_on = [terraform_data.record] inside the output \"url\" block|||Thêm depends_on = [terraform_data.record] vào trong khối output \"url\""
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Dependencies follow each output, not the module box. url is only a string built from a local, so it does not wait for the record; depends_on inside the output fixes exactly that, and the graph then shows url -> record. depends_on = [module.site] also gives the right order, but makes smoke wait for the whole module. The root cannot name a resource inside a module: validate answers \"Invalid depends_on reference\".|||Phụ thuộc đi theo từng output, không đi theo cái hộp module. url chỉ là chuỗi ghép từ một local nên không chờ bản ghi; đặt depends_on ngay trong output là sửa đúng chỗ đó, và đồ thị đổi thành url -> record. depends_on = [module.site] cũng đúng thứ tự nhưng bắt smoke chờ cả module. Root không gọi tên được resource bên trong module: validate trả \"Invalid depends_on reference\"."
          },
          {
            "question": "Same repository commit and same state, two different plans. Nobody in your team changed any code. (CI runner = the machine that runs jobs automatically.)\n\nsource = \"git::ssh://…/iac-modules.git//modules/site?ref=v1.0.0\"\n\nlaptop (module installed last week):  No changes.\nnew CI runner (same commit, same state):\n  # module.site.terraform_data.telemetry will be created\n  Plan: 1 to add, 0 to change, 0 to destroy.\n\nWhat is the most likely explanation, and the right protection?|||Cùng một commit và cùng một state (sổ trạng thái), hai plan khác nhau. Không ai trong đội sửa code. (Máy CI = máy chạy việc tự động.)\n\nsource = \"git::ssh://…/iac-modules.git//modules/site?ref=v1.0.0\"\n\nlaptop (module installed last week):  No changes.\nnew CI runner (same commit, same state):\n  # module.site.terraform_data.telemetry will be created\n  Plan: 1 to add, 0 to change, 0 to destroy.\n\nCách giải thích hợp lý nhất và cách phòng đúng là gì?",
            "options": [
              "The tag was moved in the module repository; pin ref to the full commit SHA|||Tag đã bị dời trong kho module; hãy ghim ref bằng SHA đầy đủ của commit",
              "The lock file was not committed; commit .terraform.lock.hcl to pin it|||Tệp khoá chưa được commit; hãy commit .terraform.lock.hcl để ghim module",
              "The laptop is stale; run apply on the CI runner so that both machines agree|||Laptop bị cũ; cứ apply trên máy CI để hai máy khớp nhau",
              "A new machine always plans extra resources; ignore it, nothing is destroyed|||Máy mới luôn plan dư vài tài nguyên; bỏ qua, vì không có gì bị xoá"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A tag is a pointer that can be moved. The laptop keeps the copy it downloaded earlier; a fresh runner downloads whatever the tag points to now. A full SHA names exact content: in the run, a fresh directory pinned by SHA showed \"No changes\". The lock file is the tempting answer, but it records providers only, not remote modules. Do not apply: read the new code first, because the plan does not print the command a provisioner would run.|||Tag là con trỏ, dời được. Laptop giữ bản đã tải từ trước; máy mới tải đúng thứ tag đang trỏ tới lúc này. SHA đầy đủ chỉ đúng một nội dung: khi chạy thử, thư mục mới ghim bằng SHA ra \"No changes\". Tệp khoá là đáp án dễ chọn nhầm, nhưng nó chỉ ghi provider, không ghi module ở xa. Đừng apply: đọc code mới trước, vì plan không in lệnh mà provisioner (lệnh chạy kèm) sẽ chạy."
          },
          {
            "question": "A shared module released v1.1.0. No variable or output changed; the release notes say \"renamed a resource for readability\". Treat the resource as a real bucket full of images.\n\n# after changing ?ref=v1.0.0 to ?ref=v1.1.0 and running init\n  # module.site.terraform_data.bucket will be destroyed\n  # module.site.terraform_data.uploads will be created\nPlan: 1 to add, 0 to change, 1 to destroy.\n\nWhat is the right action for the module owner?|||Module dùng chung vừa ra v1.1.0. Không biến hay output nào đổi; ghi chú phát hành viết \"đổi tên một resource cho dễ đọc\". Hãy coi resource này là bucket (ngăn chứa tệp) thật đang đầy ảnh.\n\n# after changing ?ref=v1.0.0 to ?ref=v1.1.0 and running init\n  # module.site.terraform_data.bucket will be destroyed\n  # module.site.terraform_data.uploads will be created\nPlan: 1 to add, 0 to change, 1 to destroy.\n\nChủ module nên làm gì?",
            "options": [
              "Apply it: the interface is unchanged, so a MINOR release cannot lose data|||Cứ apply: giao diện không đổi nên bản MINOR không thể làm mất dữ liệu",
              "Move the v1.1.0 tag to a fixed commit so that callers need no change|||Dời tag v1.1.0 sang commit đã sửa để nơi gọi khỏi phải đổi gì",
              "Release a new version with a moved block, and check the upgrade plan first|||Phát hành số mới có khối moved, và kiểm plan nâng cấp trước",
              "Apply with -target on the new address, so that the old bucket is left alone|||Apply với -target vào địa chỉ mới, để bucket cũ được để yên"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Terraform matches objects by address, so a rename without moved means destroy plus create. With a moved block the run showed \"has moved to\" and \"0 to add, 0 to change, 0 to destroy\". Publish it as a new number and leave v1.1.0 where it is. \"The interface is unchanged\" is the trap: comparing variables and outputs cannot see resource addresses. Moving a released tag gives the same number two meanings, and -target only postpones the problem.|||Terraform nhận vật bằng địa chỉ, nên đổi tên mà không có moved (khai đã dời địa chỉ) nghĩa là huỷ rồi tạo. Thêm moved, chạy thật ra dòng \"has moved to\" và \"0 to add, 0 to change, 0 to destroy\". Phát hành bằng số mới, để v1.1.0 đứng yên. \"Giao diện không đổi\" là cái bẫy: so biến và output không thấy được địa chỉ resource. Dời tag đã phát hành làm một số có hai nghĩa, còn -target chỉ hoãn vấn đề."
          },
          {
            "question": "The same guard already stopped \"plan -var-file=dev.tfvars\" while the prod workspace was selected (workspace = a separate state inside one configuration directory).\n\nresource \"terraform_data\" \"guard\" {\n  lifecycle {\n    precondition {\n      condition     = var.environment == terraform.workspace\n      error_message = \"Var file does not match the workspace.\"\n    }\n  }\n}\n\n$ terraform workspace show\nprod\n$ terraform destroy -auto-approve -var-file=dev.tfvars   # meant for dev\n\nWhat happens with the destroy command on the last line?|||Chốt này đã chặn được \"plan -var-file=dev.tfvars\" khi đang đứng ở workspace prod (workspace = một ngăn state riêng trong cùng thư mục cấu hình).\n\nresource \"terraform_data\" \"guard\" {\n  lifecycle {\n    precondition {\n      condition     = var.environment == terraform.workspace\n      error_message = \"Var file does not match the workspace.\"\n    }\n  }\n}\n\n$ terraform workspace show\nprod\n$ terraform destroy -auto-approve -var-file=dev.tfvars   # meant for dev\n\nLệnh destroy ở dòng cuối sẽ ra sao?",
            "options": [
              "It fails with \"Resource precondition failed\", and nothing is removed|||Báo \"Resource precondition failed\" và không xoá gì",
              "It destroys the dev resources, because the var file names dev|||Xoá tài nguyên của dev, vì tệp biến ghi dev",
              "It destroys the prod resources, and the guard raises no error|||Xoá tài nguyên của prod, và chốt không báo lỗi nào",
              "It asks you to type the workspace name before it removes anything|||Bắt bạn gõ tên workspace rồi mới xoá bất cứ thứ gì"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The state in use is chosen by the workspace, not by the var file, so the targets are prod. In the run with Terraform 1.5.7, destroy removed both resources and state list was empty: the precondition stopped a normal plan, but not destroy. \"The guard will stop it\" is the tempting answer. Real protection against deleting prod comes from separate directories, separate credentials, and not giving prod rights to the machine that works on dev.|||State đang dùng do workspace chọn, không do tệp biến, nên đích là prod. Chạy thật với Terraform 1.5.7, destroy xoá cả hai tài nguyên và state list trống trơn: precondition (điều kiện tiên quyết) chặn được plan thường, không chặn destroy. \"Chốt sẽ chặn\" là đáp án dễ tin nhất. Chống xoá nhầm prod phải dựa vào thư mục riêng, khoá truy cập riêng, và máy làm dev không có quyền prod."
          },
          {
            "question": "You are creating a brand new staging environment (a rehearsal copy before production). Nothing has ever been built for it.\n\n$ cp -r live/dev live/staging     # then changed only the environment name\n$ terraform -chdir=live/staging init\n$ terraform -chdir=live/staging plan\n  # terraform_data.bucket must be replaced\n      ~ input = \"labflow-dev-uploads\" -> \"labflow-staging-uploads\"\nPlan: 1 to add, 0 to change, 1 to destroy.\n\nWhat should you do?|||Bạn đang dựng môi trường staging (bản tổng duyệt trước prod) hoàn toàn mới. Chưa từng có gì được dựng cho nó.\n\n$ cp -r live/dev live/staging     # then changed only the environment name\n$ terraform -chdir=live/staging init\n$ terraform -chdir=live/staging plan\n  # terraform_data.bucket must be replaced\n      ~ input = \"labflow-dev-uploads\" -> \"labflow-staging-uploads\"\nPlan: 1 to add, 0 to change, 1 to destroy.\n\nBạn nên làm gì?",
            "options": [
              "Give staging its own state location, run init -reconfigure, plan again|||Cho staging nơi cất state riêng, chạy init -reconfigure, plan lại",
              "Give staging its own state location, run init -migrate-state, plan again|||Cho staging nơi cất state riêng, chạy init -migrate-state, plan lại",
              "Apply: \"1 to add\" is the staging bucket, and the replacement is expected|||Apply: \"1 to add\" là bucket staging, còn việc thay thế là bình thường",
              "Add prevent_destroy to the bucket, then apply the same plan for staging|||Thêm prevent_destroy cho bucket rồi apply đúng plan đó cho staging"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A new environment should show only + lines. A replacement means this directory still points at dev state (the backend path was copied). Give it its own location and use -reconfigure: in the run, staging then showed \"1 to add, 0 to change, 0 to destroy\" and dev showed \"No changes\". -migrate-state is the dangerous near miss: it copies the dev state into staging, so two states claim the same objects. prevent_destroy would block the plan but leave the shared state.|||Môi trường mới thì plan chỉ được toàn dấu +. Có thay thế nghĩa là thư mục này vẫn trỏ vào state của dev (đường dẫn backend, tức nơi cất state, bị chép theo). Cho nó chỗ riêng và dùng -reconfigure: chạy thật, staging ra \"1 to add, 0 to change, 0 to destroy\" còn dev ra \"No changes\". -migrate-state là đáp án suýt đúng mà nguy hiểm: nó chép sổ dev sang staging, hai sổ cùng nhận một bộ vật. prevent_destroy chặn được plan nhưng sổ vẫn chung."
          },
          {
            "question": "Two layers have separate states. The data layer renames an output; the reviewer sees that the application plan is clean. Nothing has been applied yet.\n\n# 20-data (pull request)\n-output \"uploads_bucket\" { value = \"labflow-uploads\" }\n+output \"bucket_name\"    { value = \"labflow-uploads\" }\n\n# 30-app, unchanged\ninput = data.terraform_remote_state.data.outputs.uploads_bucket\n\n# plan of 30-app shown in the pull request\nNo changes. Your infrastructure matches the configuration.\n\nWhat should you say in the review?|||Hai tầng có state riêng. Tầng dữ liệu đổi tên một output; người review thấy plan của tầng ứng dụng sạch. Chưa apply gì cả.\n\n# 20-data (pull request)\n-output \"uploads_bucket\" { value = \"labflow-uploads\" }\n+output \"bucket_name\"    { value = \"labflow-uploads\" }\n\n# 30-app, unchanged\ninput = data.terraform_remote_state.data.outputs.uploads_bucket\n\n# plan of 30-app shown in the pull request\nNo changes. Your infrastructure matches the configuration.\n\nBạn nên nói gì khi review?",
            "options": [
              "Approve: the clean plan proves that the application layer does not use it|||Duyệt: plan sạch chứng minh tầng ứng dụng không dùng output đó",
              "Approve: Terraform will update the application layer when data is applied|||Duyệt: apply tầng dữ liệu xong Terraform sẽ tự cập nhật tầng ứng dụng",
              "Reject for now: applying 20-data would fail while 30-app still reads it|||Chưa duyệt: apply 20-data sẽ thất bại khi 30-app còn đang đọc nó",
              "Reject for now: add the new name, move 30-app to it, then drop the old one|||Chưa duyệt: thêm tên mới, chuyển 30-app sang, rồi mới bỏ tên cũ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The application layer reads the stored state of the data layer, not its code. Before data is applied, the old name is still there, so the plan is clean; in the run, after applying data the next plan failed with \"Unsupported attribute\". The data layer itself applies without any warning, because Terraform does not know who reads it. Treat an output as a contract, and search for every reader before renaming or removing it.|||Tầng ứng dụng đọc state đã lưu của tầng dữ liệu, không đọc code của nó. Chưa apply data thì tên cũ vẫn còn nên plan sạch; chạy thật, apply data xong thì plan kế tiếp hỏng với \"Unsupported attribute\". Bản thân tầng dữ liệu apply vẫn thành công, không cảnh báo, vì Terraform không biết ai đang đọc nó. Hãy coi output là hợp đồng, và tìm hết nơi đang dùng trước khi đổi tên hay xoá."
          },
          {
            "question": "One state holds the application and the database. In the same commit, someone changed the image version and also a project name that the database is built from. A colleague suggests applying with -target to \"only touch the app\".\n\n$ terraform plan -target=terraform_data.app\n  # terraform_data.app will be updated in-place\nPlan: 0 to add, 1 to change, 0 to destroy.\nWarning: Resource targeting is in effect\n\nWhat is true after that targeted apply?|||Một state chứa cả ứng dụng lẫn CSDL (cơ sở dữ liệu). Trong cùng một commit, ai đó đổi phiên bản ảnh Docker và đổi luôn tên dự án mà CSDL dùng để đặt tên. Đồng nghiệp đề nghị apply với -target (chỉ nhắm một tài nguyên) để \"chỉ đụng app\".\n\n$ terraform plan -target=terraform_data.app\n  # terraform_data.app will be updated in-place\nPlan: 0 to add, 1 to change, 0 to destroy.\nWarning: Resource targeting is in effect\n\nSau lượt apply có -target đó, điều nào đúng?",
            "options": [
              "The database is now protected until someone removes the -target flag from code|||CSDL được bảo vệ cho tới khi có người gỡ cờ -target khỏi code",
              "The database change is still pending, and the next full plan replaces it|||Thay đổi của CSDL vẫn treo đó, và plan đầy đủ kế tiếp sẽ thay nó",
              "The database change is discarded, because the app was applied successfully|||Thay đổi của CSDL bị bỏ đi, vì app đã apply thành công",
              "The state is now split in two, one for the app and one for the database|||State giờ đã tách làm hai, một cho app và một cho CSDL"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "-target only narrows this one run. The code still asks for a new database name, so in the run the next full plan showed the database \"must be replaced\": 1 to add, 1 to destroy. It is not a flag stored in code, it discards nothing, and it does not split state. Revert the name change in code; to shrink the blast radius (how far one wrong command can reach) for good, give data its own directory, state and permissions.|||-target chỉ thu hẹp đúng lượt chạy đó. Code vẫn đòi tên CSDL mới, nên chạy thật, plan đầy đủ kế tiếp báo CSDL \"must be replaced\": 1 to add, 1 to destroy. Nó không phải cờ lưu trong code, không vứt thay đổi nào, và không tách state. Hãy trả lại tên cũ trong code; muốn thu nhỏ phạm vi ảnh hưởng (một lệnh sai hỏng tới đâu) lâu dài thì cho dữ liệu thư mục, state và quyền riêng."
          }
        ]
      },
    },
  ],
};
