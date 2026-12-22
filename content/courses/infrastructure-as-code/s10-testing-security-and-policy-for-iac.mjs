/**
 * infrastructure-as-code — Chapter 10 — Testing, security and policy for IaC / Chương 10 — Kiểm thử, bảo mật và chính sách cho IaC
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T07:07. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Testing, security and policy for IaC|||Chương 10 — Kiểm thử, bảo mật và chính sách cho IaC",
  description: "Hạ tầng cũng cần test như code.",
  lessons: [
    {
      title: "10.1 — Static checks: fmt, validate, tflint, ansible-lint|||10.1 — Kiểm tĩnh: fmt, validate, tflint, ansible-lint",
      slug: "iac-10-1-kiem-tra",
      type: "LESSON",
      isFreePreview: true,
      description: "Bốn máy soát đọc tệp mà không chạm hạ tầng thật — fmt, validate, tflint, ansible-lint — thấy bắt được gì, bỏ sót gì, và gắn vào hook pre-commit lẫn CI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Testing, security and policy for IaC</span>
<h2>Catch infrastructure mistakes the moment you type them: four checkers that run in seconds and never touch a real machine</h2>
<p class="lead">You have edited a <code>.tf</code> file or a playbook and you want to know "is this file wrong?" without touching real DNS or a real VPS. This lesson teaches four "checkers" that read files and <strong>run nothing against infrastructure</strong>: <code>terraform fmt</code>, <code>terraform validate</code>, <code>tflint</code> and <code>ansible-lint</code>. You will see what each one catches, what it misses, and then wire them into a pre-commit hook and into CI (the hook can carry all four; the CI workflow in this lesson runs the three Terraform checkers, while ansible-lint has its own workflow taught in lesson 8.3), so mistakes are stopped at the door instead of reaching <code>apply</code>.</p>

<h3>What a "static" check is, and why it comes first</h3>
<p>A <strong>static check</strong> reads a file and gives a verdict without running anything. Everyday picture: spell-checking before you print a thousand copies. No paper wasted, no ink wasted, and a typo is caught in seconds. <code>terraform apply</code>, by contrast, is "the builder has already drilled into the wall": a mistake there costs money, hours, and sometimes data.</p>
<p>For infrastructure a static check has one more advantage: it <strong>needs no Cloudflare token, no AWS key, no state</strong>. So anyone — a pull request from a newcomer, a CI machine with no permissions at all — can run it. That is why it is the cheapest layer and should run first.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git — Hooks: catch the mistake before it exists</a>: a hook is a file that Git runs automatically at certain moments (for example right before a commit) and that can refuse the commit. This lesson uses exactly that mechanism, only the "check" is now four IaC tools. For why a hook on your own machine can be skipped and CI is the real gate, see <a href="/courses/git/learn?lessonSlug=git-12-4-chinh-sach-may-chu">Git — Real enforcement: server-side hooks, rulesets and CI</a>.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · fmt (formatting)</span><span class="lz-v">One indentation style, aligned equals signs. Reads no meaning. Fastest, needs no init.</span></div>
<div class="lz-layer"><span class="lz-k">2 · validate</span><span class="lz-v">Syntax is right, references exist, types match. Needs init (only to fetch plugins/modules), needs no token.</span></div>
<div class="lz-layer"><span class="lz-k">3 · tflint / ansible-lint (convention rules)</span><span class="lz-v">Variables declared but unused, missing type, missing version pin; for playbooks: outdated modules, unnamed tasks…</span></div>
<div class="lz-layer"><span class="lz-k">4 · plan (reads state + asks the provider)</span><span class="lz-v">Now real permissions are needed. From here on it is the territory of lessons 10.2 (tests), 10.3 (security scanning), 10.4 (policy).</span></div>
</div>
<p>Read top to bottom: the lower you go, the more it costs and the more access it needs. The rule of the whole lesson: <strong>a mistake that can be caught on a cheap layer should never fall to an expensive one</strong>.</p>

<table>
<thead><tr><th>Checker</th><th>Catches</th><th>Does NOT catch</th><th>Needs</th></tr></thead>
<tbody>
<tr><td><code>terraform fmt -check</code></td><td>A file that differs from the canonical style</td><td>Every meaning-level error</td><td>Only Terraform</td></tr>
<tr><td><code>terraform validate</code></td><td>Syntax errors, references to things that do not exist, wrong types</td><td>Unused variables; values that violate a variable's <code>validation</code> rule (see the demo below)</td><td>Terraform + <code>init</code> (no token)</td></tr>
<tr><td><code>tflint</code></td><td>Conventions (unused variables, missing type…) and, with a provider ruleset, wrong values (e.g. a machine type that does not exist)</td><td>The real state of the infrastructure</td><td>Install <code>tflint</code></td></tr>
<tr><td><code>ansible-lint</code></td><td>Playbooks/roles written with bad habits</td><td>What state the real machine is in</td><td>Install <code>ansible-lint</code></td></tr>
</tbody></table>

<h4>Lab repository used throughout</h4>
<p>The demos for fmt (the second command), validate, the hook and the <code>-recursive</code> trap all run on one small repository named <code>good</code> (a root calling one module). Here are all of its files so you can rebuild it; the <code>#</code> line at the top of each part is the file name:</p>
<pre><code class="language-hcl"># --- main.tf ---
module "record" {
  source   = "./modules/record"
  for_each = var.records

  zone    = var.zone
  name    = each.key
  content = each.value
}

# --- variables.tf ---
variable "zone" {
  description = "Domain name of the test zone"
  type        = string
  default     = "example.test"
}

variable "records" {
  description = "DNS records: name =&gt; address"
  type        = map(string)
  default = {
    "@"   = "203.0.113.10"
    "www" = "203.0.113.10"
  }
}

# --- outputs.tf ---
output "fqdns" {
  description = "Full name of each record"
  value       = [for r in module.record : r.fqdn]
}

# --- versions.tf ---
terraform {
  required_version = "&gt;= 1.5.0"
}

# --- modules/record/main.tf ---
locals {
  fqdn = var.name == "@" ? var.zone : "&#36;{var.name}.&#36;{var.zone}"
}

resource "terraform_data" "dns" {
  input = {
    fqdn    = local.fqdn
    content = var.content
  }
}

# --- modules/record/variables.tf ---
variable "zone" {
  description = "Zone"
  type        = string
}

variable "name" {
  description = "Record name"
  type        = string
}

variable "content" {
  description = "Record value"
  type        = string
}

# --- modules/record/outputs.tf ---
output "fqdn" {
  description = "Full name"
  value       = local.fqdn
}
# --- modules/record/versions.tf ---
terraform {
  required_version = ">= 1.5.0"
}</code></pre>

<h3>Checker 1 — terraform fmt: one writing style for the whole team</h3>
<p>A <strong>formatter</strong> fixes the look of the text, not its meaning. Why run it? When two people use two indentation styles, every pull request drags along dozens of "whitespace changed" lines that bury the line that really changed. The reviewer goes blind. Force one style and the diff contains only meaningful changes.</p>
<p>The lab file below is deliberately badly written (missing indentation, equals signs not aligned):</p>
<pre><code class="language-hcl">variable "zone" {
type = string
  default   = "example.test"
}

resource "terraform_data" "dns" {
    input = {
      fqdn="www.&#36;{var.zone}"
      content   = "203.0.113.10"
    }
}</code></pre>
<p>The mode used in hooks and CI is <code>-check</code> (only check, do not rewrite) together with <code>-diff</code> (print what would change). Measured on the authoring machine with Terraform 1.5.7 (true for that version; yours may be newer):</p>
<div class="out">$ terraform fmt -check -diff -no-color
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,11 +1,11 @@
 variable "zone" {
-type = string
-  default   = "example.test"
+  type    = string
+  default = "example.test"
 }
 
 resource "terraform_data" "dns" {
-    input = {
-      fqdn="www.&#36;{var.zone}"
-      content   = "203.0.113.10"
-    }
+  input = {
+    fqdn    = "www.&#36;{var.zone}"
+    content = "203.0.113.10"
+  }
 }
(exit code 3)

$ terraform fmt -check -recursive -no-color

(exit code 0)</div>
<p>Two things to read carefully. One: <strong>the exit code is 3</strong> when a file differs (and 0 when clean); in the outputs, the line <code>(exit code N)</code> is printed by the demo code so you can see this number. Hooks and CI block on a non-zero exit code, not by reading text. Two: the offending file is listed together with a diff, so the author knows exactly where. To fix it automatically, drop <code>-check</code>: <code>terraform fmt</code> rewrites the file.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>-recursive</code>, so subfolders are never checked.</strong> By default <code>terraform fmt</code> handles only the current directory. A module under <code>modules/record/</code> can be badly formatted and CI stays green. Real demo: the same repo, one file inside the module written badly.</p></div>
<div class="out">$ terraform fmt -check

(exit code 0)

$ terraform fmt -check -recursive
modules/record/main.tf
(exit code 3)</div>
<p>The first command (no flag) exits 0 — "clean" — while the badly formatted file is still there. Only the second, with <code>-recursive</code>, finds it. Every <code>fmt</code> command in this lesson's hook and CI has <code>-recursive</code>.</p>

<h3>Checker 2 — terraform validate: do the references exist?</h3>
<p><code>validate</code> answers: "is this configuration internally consistent?" It catches a mistyped variable name, a <code>local</code> that was never declared, a reference to a resource that does not exist. According to the Terraform documentation it does <strong>not</strong> ask the provider and does not read state, so it needs no permissions. It does need <code>init</code> to get plugins and modules — in CI use <code>terraform init -backend=false</code> so it never touches a remote backend or state.</p>
<p>The second lab has three typing mistakes:</p>
<pre><code class="language-hcl">variable "zone" {
  type    = string
  default = "example.test"
}

resource "terraform_data" "dns" {
  input = {
    fqdn    = "www.&#36;{var.zon}"
    content = local.addr
  }
}

output "id" {
  value = terraform_data.dnss.id
}</code></pre>
<p>Run <code>terraform validate</code> in that folder, then run it again on the correct configuration:</p>
<div class="out">$ terraform validate -no-color

Error: Reference to undeclared input variable

  on main.tf line 8, in resource "terraform_data" "dns":
   8:     fqdn    = "www.&#36;{var.zon}"

An input variable with the name "zon" has not been declared. Did you mean
"zone"?

Error: Reference to undeclared local value

  on main.tf line 9, in resource "terraform_data" "dns":
   9:     content = local.addr

A local value with the name "addr" has not been declared.

Error: Reference to undeclared resource

  on main.tf line 14, in output "id":
  14:   value = terraform_data.dnss.id

A managed resource "terraform_data" "dnss" has not been declared in the root
module.
(exit code 1)

$ terraform validate -no-color
Success! The configuration is valid.
(exit code 0)</div>
<p>Notice it reports <strong>all three errors in one pass</strong> and even suggests <code>Did you mean "zone"?</code>. For CI the machine-readable form is <code>terraform validate -json</code>. Filter it with <code>jq</code> to get severity, file and line:</p>
<pre><code class="language-bash">terraform validate -json | jq -r '.diagnostics[] | "&#92;(.severity) &#92;(.range.filename):&#92;(.range.start.line) &#92;(.summary)"'</code></pre>
<div class="out">error main.tf:8 Reference to undeclared input variable
error main.tf:9 Reference to undeclared local value
error main.tf:14 Reference to undeclared resource</div>
<p><strong>An important limit: <code>validate</code> checks one folder at a time.</strong> It checks the folder you stand in (a <em>root module</em>) plus the modules that folder calls through <code>module</code> blocks. Two consequences. (1) A module sitting in <code>modules/x/</code> that no root in the repository calls is never checked from a root — to check it you must run <code>validate</code> in its own folder (and <code>init</code> there). A repository with several separate roots (<code>envs/prod</code>, <code>envs/stage</code>…) is the same: each root needs its own <code>init</code> and <code>validate</code>. That is why the CI <code>while</code> loop visits every folder with <code>.tf</code> files. (2) A module checked <em>on its own</em> does not know what values a root will pass in, so a module variable's <code>validation</code> rule has nothing to evaluate. When the value passed is a <strong>constant</strong> written straight into the <code>module</code> block, <code>validate</code> at the root catches it (measured on 1.5.7); when the value comes from a root <strong>variable</strong>, it does not. A real test with one module that has the rule <code>ttl &gt;= 60</code>:</p>
<pre><code class="language-hcl">variable "ttl" {
  type = number

  validation {
    condition     = var.ttl &gt;= 60
    error_message = "ttl must be at least 60."
  }
}

resource "terraform_data" "x" {
  input = var.ttl
}</code></pre>
<pre><code class="language-hcl">variable "t" {
  type    = number
  default = 5
}

module "m" {
  source = "./modules/m"
  ttl    = var.t
}</code></pre>
<pre><code class="language-hcl">module "m" {
  source = "../modvar/modules/m"
  ttl    = 5
}</code></pre>
<div class="out">$ terraform validate -no-color   # dir: modvar
Success! The configuration is valid.
(exit code 0)

$ terraform plan -no-color -input=false   # dir: modvar

Planning failed. Terraform encountered an error while generating this plan.


Error: Invalid value for variable

  on main.tf line 8, in module "m":
   8:   ttl    = var.t
    ├────────────────
    │ var.ttl is 5

ttl must be at least 60.

This was checked by the validation rule at modules/m/main.tf:4,3-13.
(exit code 1)

$ terraform validate -no-color   # dir: modlit

Error: Invalid value for variable

  on main.tf line 3, in module "m":
   3:   ttl    = 5
    ├────────────────
    │ var.ttl is 5

ttl must be at least 60.

This was checked by the validation rule at
../modvar/modules/m/main.tf:4,3-13.
(exit code 1)

$ terraform validate -no-color   # dir: modvar/modules/m
Success! The configuration is valid.
(exit code 0)</div>
<p>Read in order: root <code>modvar</code> passes <code>var.t</code> (default 5) ⇒ <code>validate</code> green, <code>plan</code> red; root <code>modlit</code> passes a literal <code>5</code> ⇒ <code>validate</code> is already red; and the module <code>modvar/modules/m</code> validated alone is green because it has no value yet. In short: checking folder by folder is necessary but not sufficient — the real values still only show up at <code>plan</code>.</p>

<h3>Green is not correct: two things validate misses</h3>
<p>This is where newcomers trust too much. Two real experiments, both running <code>validate</code> on a configuration with a "hidden" fault:</p>
<ul>
<li><strong>A variable declared but never used</strong> (the <code>unused</code> folder, printed in a later section): <code>validate</code> still says valid.</li>
<li><strong>A variable value that breaks its <code>validation</code> rule</strong> (the <code>late</code> folder, printed right below: variable <code>ttl</code> has <code>default = 99999</code> but the rule allows 60–86400): <code>validate</code> is green, only <code>plan</code> turns red.</li>
</ul>
<p>The <code>late</code> configuration is short, so you can rebuild it:</p>
<pre><code class="language-hcl">variable "ttl" {
  description = "TTL in seconds"
  type        = number
  default     = 99999

  validation {
    condition     = var.ttl &gt;= 60 &amp;&amp; var.ttl &lt;= 86400
    error_message = "ttl must be between 60 and 86400 seconds."
  }
}

variable "count_records" {
  description = "Number of records"
  type        = number
  default     = 2
}

resource "terraform_data" "dns" {
  count = var.count_records
  input = "ttl=&#36;{var.ttl}"
}</code></pre>
<p>Each command below carries, after <code>#</code>, the folder it ran in, so the two <code>Success</code> blocks no longer blur together: the first is <code>unused</code>, the second is <code>late</code> — and on <code>late</code> it is the <code>plan</code> command that turns red.</p>
<div class="out">$ terraform validate -no-color   # dir: unused
Success! The configuration is valid.
(exit code 0)

$ terraform validate -no-color   # dir: late
Success! The configuration is valid.
(exit code 0)

$ terraform plan -no-color -input=false   # dir: late

Planning failed. Terraform encountered an error while generating this plan.


Error: Invalid value for variable

  on main.tf line 1:
   1: variable "ttl" {
    ├────────────────
    │ var.ttl is 99999

ttl must be between 60 and 86400 seconds.

This was checked by the validation rule at main.tf:6,3-13.
(exit code 1)</div>
<p>The reason: <code>validate</code> does not depend on variable values (the documentation says its result is independent of any provided variables), while a <code>validation</code> rule only runs when there is a concrete value — that is, at <code>plan</code> time. The practical consequence: <strong>a pipeline with only validate is not enough</strong>; value errors still slip through to plan, and convention errors (surplus variables) slip through completely.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "Success! The configuration is valid." and believing the configuration is right.</strong> "Valid" only means "internally consistent", not "what you meant" or "the provider will accept it". A malformed IP address, a TTL outside the allowed range, a bucket name someone else already owns — all green here. Treat <code>validate</code> as the lowest gate, not as proof.</p></div>

<h3>Checker 3 — tflint: the convention reviewer that also knows the provider</h3>
<p>A <strong>linter</strong> reads code against a set of rules and points at places that "smell", even though the code would run. <strong>tflint</strong> is the linter for Terraform. It splits its rules into <strong>rulesets</strong> that work as plugins:</p>
<ul>
<li>The <code>terraform</code> ruleset: rules for the language itself (unused variables, missing <code>type</code>, missing version pins…), bundled with the tool.</li>
<li>Provider rulesets: they know the valid values of each resource. The <code>terraform-linters</code> organization has rulesets for AWS, Azure (<code>azurerm</code>) and Google. For example AWS has the rule <code>aws_instance_invalid_type</code>: writing <code>instance_type = "t1.2xlarge"</code> (which does not exist) is flagged at the static stage, instead of dying at <code>apply</code> with an API error.</li>
</ul>
<p>For our infrastructure: <strong>I could not find an official Cloudflare ruleset</strong> in the repository list of the <code>terraform-linters</code> organization (read on 09/12/2026 — re-check the organization page, the list can change). So for DNS/R2 on Cloudflare, the "wrong value according to the provider" part is carried by <code>validate</code> (once the provider is initialized it checks attribute names against the provider's schema) and by <code>plan</code>; tflint only does the language-wide rules. If you learn AWS in the <a href="/courses/cloud-aws">Cloud AWS</a> course, the <code>aws</code> ruleset is where tflint shines.</p>
<p>The default config file is named <code>.tflint.hcl</code>. The version below enables the <code>terraform</code> ruleset with the <code>recommended</code> preset, and by hand also switches on one rule that is <strong>not</strong> in that preset (<code>terraform_documented_variables</code>) so you can see how:</p>
<pre><code class="language-hcl">plugin "terraform" {
  enabled = true
  preset  = "recommended"
}

# Not part of the "recommended" preset: switched on by hand
rule "terraform_documented_variables" {
  enabled = true
}</code></pre>
<p>And an example plugin block for AWS users (the version number comes from the example in the ruleset's README — replace it with the newest one from the releases page):</p>
<pre><code class="language-hcl"># Example for learners on AWS; Cloudflare has no ruleset of its own
plugin "aws" {
  enabled = true
  version = "0.50.0"
  source  = "github.com/terraform-linters/tflint-ruleset-aws"
}</code></pre>
<p>The two files above cannot go through <code>terraform fmt</code> directly: that command accepts only <code>.tf</code> and <code>.tfvars</code>. I tried it for real — and copied the content into temporary <code>.tf</code> files to check the formatting:</p>
<div class="out">$ terraform fmt -check .tflint.hcl

Error: Only .tf and .tfvars files can be processed with terraform fmt
(exit code 2)

$ cp .tflint.hcl tflint.tf; cp tflint-aws-vi-du.hcl tflint-aws-vi-du.tf; terraform fmt -check

(exit code 0)</div>
<p>How to run it on your machine (macOS: <code>brew install tflint</code>; Linux/Windows see the tflint README):</p>
<pre><code class="language-bash">tflint --init                 # download the plugins listed in .tflint.hcl
tflint --recursive            # check every subfolder that has .tf files
tflint --recursive --minimum-failure-severity=warning --config "$(pwd)/.tflint.hcl"
echo $?                       # 0 clean · 1 error while running · 2 findings</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no tflint) — on your machine you should see:</strong> for the <code>unused</code> folder in the next section, tflint (recommended preset) lists warnings like "variable/local declared but not used" and "variable has no type" (plus "variable has no description", because that rule was switched on by hand in the <code>.tflint.hcl</code> above), then exits with code 2 (per the documentation: 2 = no run error but there are findings). Done when: tflint exits 2 on the faulty folder and 0 on the <code>good</code> folder (with <code>--recursive</code>, tflint checks every folder as its own root, so <code>modules/record</code> needs its own <code>versions.tf</code> too). A note from the documentation: with <code>--recursive</code> the <code>format</code> and <code>force</code> settings in the config file are ignored and must be given as command-line flags; use an absolute path for <code>--config</code>.</p></div>
<p><code>--minimum-failure-severity</code> decides which level makes the exit code non-zero (<code>error</code>, <code>warning</code> or <code>notice</code>). It is the dial for introducing tflint into an old repository full of warnings: start at <code>error</code>, tighten gradually.</p>
<p><strong>Two things people on the job often trip over when putting tflint into CI.</strong> One: <code>tflint --init</code> downloads plugins from GitHub (release assets), through GitHub's API. With no token the calls count against the anonymous quota — very low (per GitHub's documentation, 60 requests per hour per IP address) and runners share IPs — so the init step sometimes goes red from <em>rate limiting</em>, not from a mistake of yours. The cure is to hand the workflow's built-in token to exactly that step: <code>env: GITHUB_TOKEN: &#36;{{ github.token }}</code>. That token still fits the <code>permissions: contents: read</code> at the top of the workflow, because it only reads public releases and needs no extra permission. Two: downloaded plugins live in <code>~/.tflint.d/plugins</code>; cache that folder (the workflow in this lesson uses <code>actions/cache</code> with a key built from the hash of <code>.tflint.hcl</code>), and pin each plugin's <code>version</code> in that same file — change a version ⇒ the hash changes ⇒ a fresh cache, so a stale build is never reused by mistake. An honest note: the <code>terraform</code> ruleset ships inside tflint, so nothing is downloaded for it; both problems only show up once you add an outside plugin such as <code>aws</code>, but configuring them from the start saves a fix later.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pick rulesets</div><div class="lz-nsub">The <code>terraform</code> ruleset is always there. Add the provider's ruleset if one exists (aws, azurerm, google). Cloudflare: none found.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pin the plugin version</div><div class="lz-nsub">Write <code>version</code> and <code>source</code> in <code>.tflint.hcl</code>; <code>tflint --init</code> downloads exactly that. Same rules for the whole team.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Try it on the old repo</div><div class="lz-nsub">Use <code>--minimum-failure-severity=error</code> first so CI does not turn red all at once.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tighten gradually</div><div class="lz-nsub">Fix all warnings of one kind → lower the threshold to <code>warning</code> → enable more rules.</div></div></div>
</div>

<h3>Blocking unused variables — a small mistake that causes a real misunderstanding</h3>
<p>A surplus variable sounds harmless. But it is a <strong>switch with no wire</strong>: the reader sees <code>old_ttl</code>, thinks "change this number to change the TTL", changes it — and nothing happens. Here is the lab file with three smells: <code>region</code> (unused, no type, no description), <code>old_ttl</code> (unused), and the local <code>spare</code> (unused):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    terraform = {
      source = "terraform.io/builtin/terraform"
    }
  }
}

variable "zone" {
  type    = string
  default = "example.test"
}

variable "region" {
  default = "sgn"
}

variable "old_ttl" {
  description = "Nobody uses this any more"
  type        = number
  default     = 300
}

locals {
  fqdn  = "www.&#36;{var.zone}"
  spare = "spare"
}

resource "terraform_data" "dns" {
  input = local.fqdn
}</code></pre>
<p>Try it for real: apply this file, then plan again with <code>-var old_ttl=60</code> — you "change the TTL" from 300 to 60:</p>
<div class="out">$ terraform apply -auto-approve

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.dns will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = "www.example.test"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
terraform_data.dns: Creating...
terraform_data.dns: Creation complete after 0s [id=7fd436f7-93c5-7b30-9363-c960ffb42d3c]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan -var old_ttl=60
terraform_data.dns: Refreshing state... [id=7fd436f7-93c5-7b30-9363-c960ffb42d3c]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit code 0)</div>
<p>The plan says <strong>No changes</strong>. The person reading the code believes the TTL is now 60; in reality nothing changed. In a real project this is the argument "I already changed it, why is DNS the same?" that eats half a morning.</p>
<p>The rule that blocks it is <code>terraform_unused_declarations</code> (tflint-ruleset-terraform): "disallow variables, data sources, and locals that are declared but never used". The same ruleset has <code>terraform_typed_variables</code> (forbids variables with no type) and <code>terraform_required_version</code> (forbids a <code>terraform</code> block without <code>required_version</code>). All three belong to the <code>recommended</code> preset. <code>terraform_documented_variables</code> (every variable needs a <code>description</code>) and <code>terraform_naming_convention</code> are <strong>not</strong> in <code>recommended</code> — you must enable them yourself with a <code>rule</code> block, exactly as the sample <code>.tflint.hcl</code> above did for <code>terraform_documented_variables</code>. <strong>A <code>documented_variables</code> line shows up only when you switch that rule on</strong>; with the <code>recommended</code> preset alone you will not see it.</p>
<p>The authoring machine has no tflint, so below is a <strong>Node simulation</strong> (it reads the exact <code>unused/main.tf</code> above and applies the meaning of four rules per the ruleset's <code>docs/rules</code> pages). The simulation <em>keeps</em>: the meaning of the four rules. It <em>skips</em>: a real HCL parser (it uses regexes and brace counting), data sources, child modules, ignore annotations, severity levels, tflint's real message format. The simulation runs with the sample <code>.tflint.hcl</code> above (with <code>documented_variables</code> switched on), which is why it has two lines of that kind; with only the <code>recommended</code> preset it would be 5 lines instead of 7. The "7 issues" figure belongs to the simulation: real tflint parses real HCL and may print a different number. This output is <strong>not</strong> tflint output:</p>
<div class="out">$ node lint-sim.mjs unused
SIMULATION (not the real tflint) — rules follow the docs/rules page of tflint-ruleset-terraform
main.tf:1  [terraform_required_version]  terraform block has no required_version
main.tf:9  [terraform_documented_variables]  variable "zone" has no description
main.tf:14  [terraform_unused_declarations]  variable "region" declared but never used
main.tf:14  [terraform_typed_variables]  variable "region" has no type
main.tf:14  [terraform_documented_variables]  variable "region" has no description
main.tf:18  [terraform_unused_declarations]  variable "old_ttl" declared but never used
main.tf:26  [terraform_unused_declarations]  local "spare" declared but never used
7 issues
(exit code 2)

$ node lint-sim.mjs good
SIMULATION (not the real tflint) — rules follow the docs/rules page of tflint-ruleset-terraform
0 issues
(exit code 0)</div>
<p>When you deliberately keep a finding (e.g. a variable that is only there for an outside caller), tflint lets you ignore exactly one rule with an annotation right above the block: <code># tflint-ignore: terraform_unused_declarations</code>, followed by a line giving the reason. An exception must come <strong>with a written reason</strong>, just like <code>noqa</code> in ansible-lint from lesson 8.3 — see the next section.</p>

<h3>Checker 4 — ansible-lint: the same idea, for playbooks</h3>
<div class="callout ok"><p>Recap from lesson 8.3 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">Testing roles with Molecule and ansible-lint</a>) already taught ansible-lint: the profiles from <code>min</code> to <code>production</code>, how to read each rule and why an exception needs a reason. We do not repeat that here — we only plug it into the same rails as the other three.</p></div>
<p>What this lesson adds is about <strong>wiring</strong>. According to the <code>.pre-commit-hooks.yaml</code> file in the ansible-lint repository (read on 09/12/2026), the hook id is <code>ansible-lint</code> and it runs with <code>pass_filenames: false</code> and <code>always_run: true</code>: on every commit it checks the <strong>whole repository</strong>, not only the file you just changed. For a small repo that is good (every error is seen); for a large playbook repo it adds some seconds to every commit — worth weighing.</p>
<p>The cheapest Ansible layer also includes <code>ansible-playbook --syntax-check</code> (a syntax check, the counterpart of <code>validate</code>). The authoring machine has no Ansible, so the lesson only names it and does not run it.</p>

<h3>Wiring it into the path: three gates</h3>
<p>Four checkers are useless if nobody runs them. The most durable way is <strong>not to rely on memory</strong>: let a machine run them for people, at three consecutive gates.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">In the editor</span><span class="lz-d">Underlines while you type. Fastest, but nobody enforces it.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Pre-commit hook</span><span class="lz-d">Blocks a bad commit on your machine. Can be skipped with <code>--no-verify</code>.</span></div>
<div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">CI on the pull request</span><span class="lz-d">Runs the three Terraform checkers (fmt, validate, tflint) on a clean machine; ansible-lint has its own workflow (lesson 8.3). Mark it a required check ⇒ no merge while it is red.</span></div>
<div class="lz-step"><span class="lz-k">After that</span><span class="lz-t">Review + plan</span><span class="lz-d">People only read what has meaning: what the plan changes.</span></div>
</div>

<h4>Gate 2a — a hand-written hook (to see the mechanism)</h4>
<p>Before using a framework, write a hook yourself to see what happens. This file is clean under <code>shellcheck</code>; save it as <code>.git/hooks/pre-commit</code> and run <code>chmod +x</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A hand-written git "pre-commit" hook: blocks the commit if fmt or validate fails
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

echo "[hook] terraform fmt -check"
terraform fmt -check -diff -recursive

echo "[hook] terraform validate"
git diff --cached --name-only --diff-filter=ACM -- '*.tf' |
  xargs -r -n1 dirname | sort -u |
  while IFS= read -r d; do
    terraform -chdir="$d" init -backend=false -input=false &gt;/dev/null
    terraform -chdir="$d" validate -no-color
  done
echo "[hook] done, commit allowed"</code></pre>
<div class="out">$ shellcheck hook-pre-commit.sh

(exit code 0)</div>
<p>Two details in the hook that people on the job often trip over. <strong>One: <code>xargs -r</code>.</strong> When a commit stages no <code>.tf</code> file (say, only docs changed), the list handed to <code>xargs</code> is empty. GNU <code>xargs</code> (Linux, WSL) then still runs <code>dirname</code> once <em>with no argument</em>; <code>dirname</code> prints <code>missing operand</code> and <code>set -euo pipefail</code> makes the hook fail — a docs-only commit is blocked for no reason. BSD <code>xargs</code> (macOS) runs nothing on empty input by default, so a macOS machine never shows this bug, and the demo below (run on macOS) does not show it either. The <code>-r</code> flag (<code>--no-run-if-empty</code>) makes both behave the same; macOS accepts <code>-r</code> for GNU compatibility. I have no Linux machine to re-run the GNU failure; the GNU behaviour is taken from the <code>findutils</code> documentation, while the fact that macOS runs fine with <code>-r</code> I tested for real. <strong>Two: <code>fmt -check</code> scans the working tree, not the staged version.</strong> If you edit a file and <code>git add</code> only part of it, the hook checks what is on disk, not what is about to be committed (<code>git stash --keep-index</code> helps check exactly the staged part). That is one more reason CI — which runs on a clean checkout — remains the real gate.</p>
<p>Run for real in a temporary git repository (the repository's files are printed in the "Lab repository" section above): attempt 1 has a badly formatted file; attempt 2 is formatted but <code>outputs.tf</code> points at the wrong <code>module.records</code>; attempt 3 fixes everything; attempt 4 only adds a <code>NOTES.md</code> file (no <code>.tf</code> staged) and the hook lets it through thanks to <code>-r</code>. Read each attempt — every blocked commit is stopped at exactly the gate it failed:</p>
<div class="out">$ git add -A &amp;&amp; git commit -m "initial"
[hook] terraform fmt -check
[hook] terraform validate
Success! The configuration is valid.

Success! The configuration is valid.

[hook] done, commit allowed
(exit code 0)

$ git add -A &amp;&amp; git commit -m "add ttl"   # main.tf is badly formatted
[hook] terraform fmt -check
main.tf
--- old/main.tf
+++ new/main.tf
@@ -8,5 +8,5 @@
 }
 
 locals {
-ttl   =   300
+  ttl = 300
 }
(exit code 1)

$ terraform fmt -recursive
main.tf
(exit code 0)

$ git add -A &amp;&amp; git commit -m "add ttl"   # outputs.tf points at module.records
[hook] terraform fmt -check
[hook] terraform validate

Error: Reference to undeclared module

  on outputs.tf line 3, in output "fqdns":
   3:   value       = [for r in module.records : r.fqdn]

No module call named "records" is declared in the root module. Did you mean
"record"?
(exit code 1)

$ git add -A &amp;&amp; git commit -m "add ttl"   # both fixed
[hook] terraform fmt -check
[hook] terraform validate
Success! The configuration is valid.

[hook] done, commit allowed
(exit code 0)

$ git add -A &amp;&amp; git commit -m "docs only"   # no .tf file staged
[hook] terraform fmt -check
[hook] terraform validate
[hook] done, commit allowed
(exit code 0)

$ git log --oneline
16e0de7 docs only
d873e10 add ttl
08cedcd initial
(exit code 0)</div>
<p>Attempt 2 is worth noticing: <code>fmt</code> passed, <code>validate</code> blocked, and the message says <code>Did you mean "record"?</code>. Not one <code>plan</code> was spent.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing the hook is a barrier.</strong> A hook lives on each person's machine; nobody is forced to install it, and <code>git commit --no-verify</code> skips it. Tried for real: committing a badly formatted file with <code>--no-verify</code> succeeds, and only <code>fmt -check</code> run afterwards (as CI would) catches it.</p></div>
<div class="out">$ git add -A &amp;&amp; git commit --no-verify -m "skip hook"

(exit code 0)

$ git log --oneline | head -3
2fe10a9 skip hook
16e0de7 docs only
d873e10 add ttl
(exit code 0)

$ terraform fmt -check -recursive   # CI runs exactly this
main.tf
(exit code 3)</div>
<p>Design conclusion: <strong>the hook is convenience for people, CI is the law of the repository</strong>. The hook moves feedback from "wait for CI to finish" down to a few seconds; only CI guarantees nobody sidesteps it.</p>

<h4>Gate 2b — the pre-commit framework (shared by the whole team)</h4>
<p>A hand-written hook is hard to share (the <code>.git/hooks</code> folder is not part of the repository). The <strong>pre-commit</strong> framework solves that: you list the hooks in <code>.pre-commit-config.yaml</code> (this file lives in the repository), and whoever clones runs <code>pre-commit install</code> once. Two popular repositories for our job: <code>antonbabenko/pre-commit-terraform</code> (hooks <code>terraform_fmt</code>, <code>terraform_validate</code>, <code>terraform_tflint</code>) and <code>ansible/ansible-lint</code> (hook <code>ansible-lint</code>). The <code>rev</code> numbers below are the newest tags I could read on 09/12/2026 — re-check the releases pages and run <code>pre-commit autoupdate</code> to refresh them:</p>
<pre><code class="language-yaml">repos:
  - repo: https://github.com/antonbabenko/pre-commit-terraform
    rev: v1.109.6
    hooks:
      - id: terraform_fmt
      - id: terraform_validate
      - id: terraform_tflint
  - repo: https://github.com/ansible/ansible-lint
    rev: v26.11.1
    hooks:
      - id: ansible-lint</code></pre>
<p>The file was read back with js-yaml to make sure the indentation is valid (pre-commit itself was not run — the authoring machine does not have it):</p>
<div class="out">pre-commit: 2 repos -&gt; antonbabenko/pre-commit-terraform@v1.109.6 [terraform_fmt, terraform_validate, terraform_tflint] | ansible/ansible-lint@v26.11.1 [ansible-lint]</div>
<pre><code class="language-bash">pre-commit install            # install the hook into .git/hooks (once per machine)
pre-commit run --all-files    # run by hand on the whole repo (useful in CI)
pre-commit autoupdate         # bump every hook's rev to its newest tag</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no pre-commit, tflint or ansible-lint) — on your machine you should see:</strong> each hook prints one line, <code>Passed</code> or <code>Failed</code>; the commit goes through only when every hook says <code>Passed</code>. The <code>terraform_tflint</code> and <code>terraform_validate</code> hooks need the matching tools installed on your machine. Done when: you edit a badly formatted <code>.tf</code> file and <code>git commit</code> is refused with <code>terraform_fmt</code> reporting <code>Failed</code>.</p></div>

<h4>Gate 3 — CI on the pull request</h4>
<p>The GitHub Actions workflow below runs the <strong>three Terraform checkers</strong>: <code>fmt</code>, <code>validate</code> in every folder that has <code>.tf</code> files, then <code>tflint</code> (plus a few set-up steps: checkout, installing Terraform and tflint, caching plugins). <strong>ansible-lint is not in it</strong>: this workflow's <code>paths</code> filter matches only <code>*.tf</code> and <code>.tflint.hcl</code>, not Ansible's <code>*.yml</code>, so a playbook change does not even trigger it. The fourth checker runs in a separate workflow (with <code>paths</code> for the Ansible files) that lesson 8.3 already taught. This workflow passed <code>actionlint</code> (see the output right under the file). Every action is pinned by the <strong>full commit SHA</strong>, with the tag in a comment (<code># v7.0.1</code>) for readability, the way lesson 8.3 does it. I cross-checked with <code>git ls-remote</code> on 09/12/2026 that each SHA matches the tag written next to it; the version numbers are still the ones I saw at writing time, so re-check the releases pages and bump on purpose (read the diff); do not edit a SHA by hand without verifying it.</p>
<pre><code class="language-yaml">name: iac-static
on:
  pull_request:
    paths:
      - "**.tf"
      - ".tflint.hcl"
      - ".github/workflows/iac-static.yml"
permissions:
  contents: read
jobs:
  static:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: hashicorp/setup-terraform@dfe3c3f87815947d99a8997f908cb6525fc44e9e # v4.0.1
        with:
          terraform_version: 1.5.7
      - uses: terraform-linters/setup-tflint@6ffdbaa3be476b3431f7275c26966ef32ff60337 # v6.3.2
        with:
          tflint_version: v0.66.0
      - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
        with:
          path: ~/.tflint.d/plugins
          key: tflint-plugins-&#36;{{ hashFiles('.tflint.hcl') }}
      - name: fmt
        run: terraform fmt -check -diff -recursive
      - name: validate every directory
        run: |
          set -euo pipefail
          while IFS= read -r d; do
            terraform -chdir="$d" init -backend=false -input=false
            terraform -chdir="$d" validate
          done &lt; &lt;(find . -name '*.tf' -not -path '*/.terraform/*' -exec dirname {} ';' | sort -u)
      - name: tflint init
        env:
          GITHUB_TOKEN: &#36;{{ github.token }}
        run: tflint --init
      - name: tflint
        run: tflint --recursive --minimum-failure-severity=warning --config "$GITHUB_WORKSPACE/.tflint.hcl"</code></pre>
<div class="out">$ actionlint -no-color -verbose .github/workflows/iac-static.yml
verbose: Linting .github/workflows/iac-static.yml
verbose: Found 0 parse errors in 0 ms for .github/workflows/iac-static.yml
verbose: Rule "pyflakes" was disabled: exec: "pyflakes": executable file not found in $PATH
verbose: Found total 0 errors in 93 ms for .github/workflows/iac-static.yml
(exit code 0)</div>
<p>Five details worth learning in this file:</p>
<ul>
<li><code>terraform init -backend=false</code>: init only fetches plugins/modules and does <strong>not</strong> touch the backend, so the job needs no access to remote state. It matches <code>permissions: contents: read</code> at the top — the job only reads code.</li>
<li>The <code>while</code> loop visits every folder containing <code>.tf</code> (modules included): <code>validate</code> runs per folder, not per repository — the reason is in the "Checker 2" section above.</li>
<li>The <code>paths:</code> filter avoids running when only docs change. But if you make this job a <strong>required check</strong>, a pull request that changes no <code>.tf</code> never triggers it and sits at "waiting" forever. The fix (an umbrella job that always runs, filtering with <code>if:</code>) was built in lesson 8.3 — reuse it from there.</li>
<li>Every <code>uses:</code> is a full SHA plus a tag comment. A tag is a pointer that can be moved to another commit; a SHA cannot (see the attacker's corner).</li>
<li>The two things around <code>tflint --init</code> (token and cache) — explained in the "Checker 3" section above.</li>
</ul>
<p>Reading the workflow's top-level YAML back with js-yaml:</p>
<div class="out">workflow top-level keys: name, on, permissions, jobs
steps of job static: actions/checkout -&gt; hashicorp/setup-terraform -&gt; terraform-linters/setup-tflint -&gt; actions/cache -&gt; fmt -&gt; validate every directory -&gt; tflint init -&gt; tflint</div>

<h3>Step-by-step trial (repeatable on your machine)</h3>
<p>You do not have my <code>chay/</code> folder, so build it from the files printed in this lesson. You need Terraform (this course used 1.5.7 on the authoring machine; newer versions run the commands below too) — install it by following <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1 — Lab setup</a>.</p>
<ol>
<li><strong>fmt:</strong> create a folder <code>kiem-tinh/</code> and copy the <code>bad-fmt/main.tf</code> file from above into it. Run <code>terraform fmt -check -diff</code>, then <code>echo $?</code> (Windows PowerShell: <code>$LASTEXITCODE</code>). You should see the diff and code 3. Run <code>terraform fmt</code> and check again: code 0.</li>
<li><strong>validate:</strong> replace it with the <code>bad-validate/main.tf</code> file. Run <code>terraform init</code> then <code>terraform validate</code>. You should see three errors and the hint <code>Did you mean "zone"?</code>. Fix them one by one until it is green.</li>
<li><strong>Green but still wrong (surplus variable):</strong> replace it with <code>unused/main.tf</code>, run <code>validate</code> (green), <code>apply</code>, then <code>terraform plan -var old_ttl=60</code>. You should see <code>No changes</code>.</li>
<li><strong>Green but still wrong (value outside the rule):</strong> a new folder, copy <code>late/main.tf</code>, run <code>init</code>, <code>validate</code> (green), then <code>plan</code>. You should see <code>plan</code> go red with <code>var.ttl is 99999</code>. Change the <code>default</code> to 300 and <code>plan</code> is green.</li>
<li><strong>Hook:</strong> rebuild the <code>good</code> repository (its files are printed in the "Lab repository" section), <code>git init</code> and make one clean commit; save <code>hook-pre-commit.sh</code> as <code>.git/hooks/pre-commit</code>, <code>chmod +x</code>. Then: (a) add a badly written <code>locals { ttl   =   300 }</code> block to <code>main.tf</code> and commit ⇒ <code>fmt</code> blocks; run <code>terraform fmt -recursive</code>; (b) change <code>outputs.tf</code> to <code>module.records</code> and commit ⇒ <code>validate</code> blocks with <code>Did you mean "record"?</code>; (c) fix it and commit ⇒ it goes through. If you do not want to build the module, replace step (b) with adding <code>output "x" { value = local.nonexistent }</code> — <code>validate</code> blocks that too.</li>
</ol>

<h3>The attacker's corner and the limits: what static checks stop and what they cannot</h3>
<p><strong>They stop:</strong> mistyped names, surplus configuration, bad habits — errors that live <em>inside the file</em>. <strong>They cannot stop:</strong> anything outside the file. The S3 us-east-1 outage of February 2017 (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's official report</a>) began with an operational command typed with a wrong parameter — the kind of error that is in no configuration file for a checker to read. Static checks also cannot see someone <em>editing by hand in the console</em> (drift — lesson 6.2). They are the first layer, not the whole defense.</p>
<p><strong>The checking rails are a target too.</strong> The workflow above calls <code>uses: actions/checkout@…</code>; if someone slips malicious code into an action and you follow a floating tag, that code runs in your CI. The <code>tj-actions/changed-files</code> incident (CVE-2025-30066, <a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GitHub Advisory</a>, March 2025) exposed secrets in CI logs precisely because of this kind of dependency. Defense: pin actions by their full SHA (the workflow above already does), keep <code>permissions</code> minimal (a static-check job needs read only), and never put cloud tokens into a static-check job — it does not need them.</p>
<p>The same goes for <code>.pre-commit-config.yaml</code>: each <code>repo</code> is code you let run on your own machine. Pin a concrete <code>rev</code> (no floating branch), upgrade with <code>pre-commit autoupdate</code> and read the diff.</p>

<h3>For cuongthai.com: when it is worth doing</h3>
<p>Today cuongthai.com's GitHub Actions only runs lint and typecheck for the Node code, and the infrastructure is one VPS with Docker Compose deployed by the <code>deploy-nha.sh</code> script. The static check that fits right now is <code>shellcheck</code> on that very script (the authoring machine has shellcheck 0.11.0 and used it for the hook above). With no <code>.tf</code> files yet, there is nothing for <code>tflint</code> to do.</p>
<p>Add a static IaC job when (1) the repository gets its first Terraform/Ansible file — the job takes seconds and costs nothing; (2) a second person edits the same repository, because then clean diffs and shared conventions start to pay off. With one person and one VPS, <code>fmt</code> + <code>validate</code> in a hook is enough; do not add tools just to have tools.</p>

<h3>How companies do it</h3>
<p>On an outsourcing project, an intern DevOps' first week is often inheriting a Terraform/Ansible repository someone else wrote. The real tasks: clone it, read <code>.pre-commit-config.yaml</code> and <code>.tflint.hcl</code> to learn the team's rules, run <code>pre-commit install</code>, then make a small change and watch CI go red on <code>fmt</code> — perfectly normal. Common conventions: every infrastructure change goes through a pull request; the static check is required; the <code>plan</code> is attached to the PR for the reviewer; exceptions (<code>tflint-ignore</code>, <code>noqa</code>) carry a comment with the reason and the reviewer must agree. Do not switch off a rule to make CI green: ask why the rule exists.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How are terraform fmt and terraform validate different?"</strong></p>
<p><em>Sample answer:</em> fmt only adjusts the look of the text (indentation, aligned equals signs) and reads no meaning; validate checks whether the configuration is internally consistent — references exist, types match. Neither needs a token or state. <em>Follow-up:</em> "Which exit code do hooks/CI use to block?" — fmt <code>-check</code> exits 3 when a file differs. <em>Common mistake:</em> saying "validate checks the configuration is correct" — it does not catch surplus variables or values that break a rule.</p>
<p><strong>2. (Intern/fresher) "Why does CI run again when there is already a pre-commit hook?"</strong></p>
<p><em>Sample:</em> a hook runs on each person's machine and can be missing or skipped with <code>--no-verify</code>; CI runs on a clean machine and, as a required check, cannot be sidestepped. <em>Follow-up:</em> "What does the hook add if CI is enough?" — feedback in seconds instead of waiting for CI. <em>Mistake:</em> treating the hook as the only barrier.</p>
<p><strong>3. (1–2 years) "What does tflint catch that validate does not?"</strong></p>
<p><em>Sample:</em> convention rules (unused variables, missing type, missing <code>required_version</code>) and, with a provider ruleset, wrong values such as a machine type that does not exist — before any API call. <em>Follow-up:</em> "How do you introduce tflint into an old repo full of warnings?" — start with <code>--minimum-failure-severity=error</code>, tighten gradually. <em>Mistake:</em> enabling every rule on day one, turning the whole team's CI red until the check gets switched off.</p>
<p><strong>4. (3+ years) "Design the static-check path for a monorepo with dozens of Terraform modules and many Ansible roles."</strong></p>
<p><em>Sample:</em> pre-commit for fast feedback; CI runs fmt/validate/tflint per folder (matrix or loop); tool versions pinned in one place; a required check through one umbrella job to avoid the stuck state when filtering by <code>paths</code>; <code>init -backend=false</code> and read-only permissions; actions pinned by SHA. <em>Follow-up:</em> "Cost?" — seconds per folder, but <code>init</code> downloads plugins so you need caching. <em>Mistake:</em> putting cloud tokens into the static-check job.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do the four steps in "Step-by-step trial" with the <code>kiem-tinh/</code> folder.</li>
<li>Add to your "LabFlow infrastructure" repository a <code>.pre-commit-config.yaml</code> with only <code>terraform_fmt</code> and <code>terraform_validate</code>, run <code>pre-commit install</code>, then deliberately commit a badly formatted file.</li>
<li>Copy the <code>iac-static.yml</code> workflow into <code>.github/workflows/</code>, open a trial pull request and watch the job run; if you have <code>actionlint</code>, run it before pushing.</li>
<li>Deliberately use <code>--no-verify</code> once and watch CI catch the mistake.</li>
</ol><p><strong>Done when:</strong> you have seen (a) <code>fmt -check</code> exit 3 and then 0 after the fix, (b) <code>validate</code> report exactly three errors and then go green, (c) <code>plan -var old_ttl=60</code> report <code>No changes</code> on the <code>unused</code> configuration with its surplus variable, <em>and</em> on the <code>late</code> configuration <code>validate</code> green but <code>plan</code> red with <code>var.ttl is 99999</code> (note: <code>old_ttl</code> only proves the surplus variable; it is the <code>ttl</code> variable of <code>late</code> that proves the <code>validation</code> rule is missed), (d) a commit refused by the hook, and then a docs-only commit going through.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">static check</span><span class="v">Reads files and gives a verdict, without running anything against real infrastructure.</span></div>
<div class="kv"><span class="k">formatter</span><span class="v">Fixes the look of the text, not its meaning; here <code>terraform fmt</code>.</span></div>
<div class="kv"><span class="k">linter</span><span class="v">Reads code against a rule set and points at smells; here tflint and ansible-lint.</span></div>
<div class="kv"><span class="k">ruleset</span><span class="v">A tflint rule package installed as a plugin; there is a <code>terraform</code> one and provider-specific ones.</span></div>
<div class="kv"><span class="k">pre-commit hook</span><span class="v">A file that runs automatically before Git records a commit and can refuse it.</span></div>
<div class="kv"><span class="k">exit code</span><span class="v">The number a program returns; non-zero is the signal for a hook/CI to block.</span></div>
<div class="kv"><span class="k">severity</span><span class="v">error, warning, notice — the level you pick decides what turns CI red.</span></div>
<div class="kv"><span class="k">required check</span><span class="v">A CI job that GitHub requires to be green before a merge.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A static check reads files, touches no real infrastructure and needs no token — it runs first because it is cheapest.</li>
<li><code>terraform fmt -check -diff -recursive</code> exits 3 when a file differs; without <code>-recursive</code> child modules slip through.</li>
<li><code>terraform validate</code> catches wrong references/types but misses surplus variables and a variable's <code>validation</code> rule, and it checks one folder at a time so CI must visit every folder — "valid" does not mean "correct".</li>
<li>tflint adds convention rules (<code>terraform_unused_declarations</code>…) and provider rulesets (AWS, azurerm, google; Cloudflare none found); ansible-lint was learned in lesson 8.3.</li>
<li>A hook is convenience for people and can be skipped; CI on the pull request, set as a required check, is the repository's law (the workflow here runs the three Terraform checkers; ansible-lint has its own).</li>
<li>The checking rails must be safe too: pin versions/SHAs, minimal permissions, no cloud tokens in a static-check job.</li>
</ul>
<a class="link-card" href="https://github.com/terraform-linters/tflint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">tflint — README and configuration guide</span><span class="lc-sub">Installation, the .tflint.hcl file, plugins, the --recursive flag and exit codes.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/validate" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform validate — official documentation</span><span class="lc-sub">What validate checks, what it needs, and the -json form for machines.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/fmt" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform fmt — official documentation</span><span class="lc-sub">The -check, -diff and -recursive flags.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ansible-lint — documentation</span><span class="lc-sub">The rule list, profiles and how to integrate it.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">actionlint — checks GitHub Actions workflows</span><span class="lc-sub">The very tool that checked the workflow file in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Kiểm thử, bảo mật và chính sách cho IaC</span>
<h2>Bắt lỗi hạ tầng ngay khi gõ xong: bốn máy soát chạy trong vài giây, không chạm máy thật</h2>
<p class="lead">Sửa tệp <code>.tf</code> hay playbook xong, bạn muốn biết "tệp này có sai không" mà chưa muốn đụng vào DNS hay VPS thật. Bài này dạy bốn "máy soát" đọc tệp mà <strong>không chạy gì lên hạ tầng</strong>: <code>terraform fmt</code>, <code>terraform validate</code>, <code>tflint</code> và <code>ansible-lint</code>. Bạn sẽ thấy từng máy bắt được gì, bỏ sót gì, rồi gắn chúng vào hook trước khi commit và vào CI (hook gắn được cả bốn; workflow CI trong bài chạy ba máy của Terraform, còn ansible-lint có workflow riêng đã dạy ở bài 8.3) — để lỗi bị chặn ở cửa chứ không lọt tới <code>apply</code>.</p>

<h3>Kiểm "tĩnh" là gì, và vì sao đáng làm trước tiên</h3>
<p><strong>Kiểm tĩnh (static check)</strong> là đọc tệp rồi phán, không chạy gì cả. Liên tưởng đời thường: soát chính tả trước khi in cả nghìn tờ. Bạn chưa tốn giấy, chưa tốn mực, và lỗi gõ nhầm bị bắt trong vài giây. Ngược lại, <code>terraform apply</code> là "thợ đã đục tường": sai lúc đó thì tốn tiền, tốn giờ, đôi khi mất dữ liệu.</p>
<p>Với hạ tầng, kiểm tĩnh còn có lợi thế riêng: nó <strong>không cần token Cloudflare, không cần khoá AWS, không cần state</strong>. Nghĩa là bất kỳ ai (kể cả pull request từ người mới, kể cả máy CI không có quyền gì) cũng chạy được. Đó là vì sao nó là lớp kiểm rẻ nhất và nên chạy đầu tiên.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git — Hook: bắt lỗi trước khi nó tồn tại</a>: hook là một tệp chạy tự động ở các mốc của Git (ví dụ ngay trước khi commit) và có thể từ chối commit. Bài này dùng đúng cơ chế đó, chỉ thay "việc kiểm" bằng bốn công cụ IaC; còn chuyện hook phía máy tính bạn có thể bị bỏ qua và CI mới là cửa thật thì xem thêm <a href="/courses/git/learn?lessonSlug=git-12-4-chinh-sach-may-chu">Git — Cưỡng chế thật: hook phía máy chủ, ruleset và CI</a>.</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · fmt (định dạng)</span><span class="lz-v">Cùng một kiểu thụt lề, căn dấu bằng. Không đọc nghĩa. Nhanh nhất, không cần init.</span></div>
<div class="lz-layer"><span class="lz-k">2 · validate (hợp lệ)</span><span class="lz-v">Cú pháp đúng, tham chiếu có thật, kiểu dữ liệu khớp. Cần init (chỉ để tải plugin/module), không cần token.</span></div>
<div class="lz-layer"><span class="lz-k">3 · tflint / ansible-lint (luật quy ước)</span><span class="lz-v">Biến khai báo mà không dùng, thiếu type, thiếu ghi phiên bản; với playbook: module cũ, thiếu tên task…</span></div>
<div class="lz-layer"><span class="lz-k">4 · plan (đọc state + hỏi nhà cung cấp)</span><span class="lz-v">Đã cần quyền thật. Từ đây là phạm vi các bài 10.2 (test), 10.3 (quét bảo mật), 10.4 (chính sách).</span></div>
</div>
<p>Đọc từ trên xuống: càng xuống càng đắt và càng cần quyền. Nguyên tắc cả bài: <strong>lỗi nào bắt được ở tầng rẻ thì đừng để xuống tầng đắt</strong>.</p>

<table>
<thead><tr><th>Máy soát</th><th>Bắt gì</th><th>KHÔNG bắt gì</th><th>Cần gì</th></tr></thead>
<tbody>
<tr><td><code>terraform fmt -check</code></td><td>Tệp lệch kiểu định dạng chuẩn</td><td>Mọi lỗi nghĩa</td><td>Chỉ có Terraform</td></tr>
<tr><td><code>terraform validate</code></td><td>Sai cú pháp, tham chiếu tới thứ không tồn tại, sai kiểu</td><td>Biến không dùng; giá trị biến vi phạm luật <code>validation</code> (xem demo dưới)</td><td>Terraform + <code>init</code> (không cần token)</td></tr>
<tr><td><code>tflint</code></td><td>Quy ước (biến không dùng, thiếu type…) và, nếu có ruleset của nhà cung cấp, giá trị sai (vd loại máy không tồn tại)</td><td>Trạng thái thật của hạ tầng</td><td>Cài thêm <code>tflint</code></td></tr>
<tr><td><code>ansible-lint</code></td><td>Playbook/role viết theo thói quen xấu</td><td>Máy thật đang ở trạng thái nào</td><td>Cài thêm <code>ansible-lint</code></td></tr>
</tbody></table>

<h4>Kho lab dùng xuyên bài</h4>
<p>Các demo ở fmt (lệnh thứ hai), validate, hook và bẫy <code>-recursive</code> đều chạy trên một kho nhỏ tên <code>good</code> (một root gọi một module). Đây là toàn bộ tệp của nó, để bạn dựng lại được; dòng <code>#</code> đầu mỗi đoạn là tên tệp:</p>
<pre><code class="language-hcl"># --- main.tf ---
module "record" {
  source   = "./modules/record"
  for_each = var.records

  zone    = var.zone
  name    = each.key
  content = each.value
}

# --- variables.tf ---
variable "zone" {
  description = "Domain name of the test zone"
  type        = string
  default     = "example.test"
}

variable "records" {
  description = "DNS records: name =&gt; address"
  type        = map(string)
  default = {
    "@"   = "203.0.113.10"
    "www" = "203.0.113.10"
  }
}

# --- outputs.tf ---
output "fqdns" {
  description = "Full name of each record"
  value       = [for r in module.record : r.fqdn]
}

# --- versions.tf ---
terraform {
  required_version = "&gt;= 1.5.0"
}

# --- modules/record/main.tf ---
locals {
  fqdn = var.name == "@" ? var.zone : "&#36;{var.name}.&#36;{var.zone}"
}

resource "terraform_data" "dns" {
  input = {
    fqdn    = local.fqdn
    content = var.content
  }
}

# --- modules/record/variables.tf ---
variable "zone" {
  description = "Zone"
  type        = string
}

variable "name" {
  description = "Record name"
  type        = string
}

variable "content" {
  description = "Record value"
  type        = string
}

# --- modules/record/outputs.tf ---
output "fqdn" {
  description = "Full name"
  value       = local.fqdn
}
# --- modules/record/versions.tf ---
terraform {
  required_version = ">= 1.5.0"
}</code></pre>

<h3>Máy soát 1 — terraform fmt: một kiểu viết cho cả đội</h3>
<p><strong>Formatter (máy định dạng)</strong> sửa dáng chữ, không sửa nghĩa. Vì sao đáng chạy? Khi hai người dùng hai kiểu thụt lề, mỗi pull request kéo theo hàng chục dòng "đổi khoảng trắng" làm chìm dòng thật sự đổi. Người review bị mù. Ép một kiểu duy nhất thì diff chỉ còn chứa thay đổi có nghĩa.</p>
<p>Tệp lab dưới đây cố tình viết lệch (thiếu thụt lề, dấu bằng không thẳng hàng):</p>
<pre><code class="language-hcl">variable "zone" {
type = string
  default   = "example.test"
}

resource "terraform_data" "dns" {
    input = {
      fqdn="www.&#36;{var.zone}"
      content   = "203.0.113.10"
    }
}</code></pre>
<p>Chế độ dùng trong hook và CI là <code>-check</code> (chỉ kiểm, không sửa) cùng <code>-diff</code> (in ra chỗ sẽ đổi). Đo trên máy soạn với Terraform 1.5.7 (kết quả đúng với phiên bản đó; máy bạn có thể mới hơn):</p>
<div class="out">$ terraform fmt -check -diff -no-color
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,11 +1,11 @@
 variable "zone" {
-type = string
-  default   = "example.test"
+  type    = string
+  default = "example.test"
 }
 
 resource "terraform_data" "dns" {
-    input = {
-      fqdn="www.&#36;{var.zone}"
-      content   = "203.0.113.10"
-    }
+  input = {
+    fqdn    = "www.&#36;{var.zone}"
+    content = "203.0.113.10"
+  }
 }
(exit code 3)

$ terraform fmt -check -recursive -no-color

(exit code 0)</div>
<p>Hai điều cần đọc kỹ ở output. Một: <strong>mã thoát (exit code) là 3</strong> khi có tệp lệch (và 0 khi sạch); trong output, dòng <code>(exit code N)</code> do mã demo in thêm để bạn thấy con số này. Hook và CI dựa vào mã thoát khác 0 để chặn, không dựa vào việc đọc chữ. Hai: tên tệp lệch được liệt kê, kèm diff — người sửa biết ngay chỗ nào. Muốn tự sửa thì bỏ <code>-check</code>: <code>terraform fmt</code> ghi đè luôn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>-recursive</code>, thư mục con không được kiểm.</strong> Mặc định <code>terraform fmt</code> chỉ xử lý thư mục hiện tại. Module nằm ở <code>modules/record/</code> lệch định dạng mà CI vẫn xanh. Demo thật: cùng một kho, một tệp trong module bị viết lệch.</p></div>
<div class="out">$ terraform fmt -check

(exit code 0)

$ terraform fmt -check -recursive
modules/record/main.tf
(exit code 3)</div>
<p>Lệnh đầu (không cờ) báo mã 0 — "sạch" — trong khi tệp lệch vẫn nằm đó. Lệnh sau có <code>-recursive</code> mới tìm ra nó. Mọi lệnh <code>fmt</code> trong hook và CI của bài này đều có <code>-recursive</code>.</p>

<h3>Máy soát 2 — terraform validate: tham chiếu có thật không</h3>
<p><code>validate</code> trả lời: "cấu hình này có tự nhất quán không?" Nó bắt tên biến gõ sai, <code>local</code> chưa khai báo, tài nguyên được tham chiếu mà không tồn tại. Theo tài liệu Terraform, nó <strong>không</strong> hỏi nhà cung cấp và không đọc state, nên không cần quyền gì. Nhưng nó cần <code>init</code> để có plugin và module — dùng <code>terraform init -backend=false</code> trong CI để khỏi chạm backend/state từ xa.</p>
<p>Lab thứ hai có ba lỗi gõ nhầm:</p>
<pre><code class="language-hcl">variable "zone" {
  type    = string
  default = "example.test"
}

resource "terraform_data" "dns" {
  input = {
    fqdn    = "www.&#36;{var.zon}"
    content = local.addr
  }
}

output "id" {
  value = terraform_data.dnss.id
}</code></pre>
<p>Chạy <code>terraform validate</code> trong thư mục đó, rồi chạy lại trên cấu hình đúng:</p>
<div class="out">$ terraform validate -no-color

Error: Reference to undeclared input variable

  on main.tf line 8, in resource "terraform_data" "dns":
   8:     fqdn    = "www.&#36;{var.zon}"

An input variable with the name "zon" has not been declared. Did you mean
"zone"?

Error: Reference to undeclared local value

  on main.tf line 9, in resource "terraform_data" "dns":
   9:     content = local.addr

A local value with the name "addr" has not been declared.

Error: Reference to undeclared resource

  on main.tf line 14, in output "id":
  14:   value = terraform_data.dnss.id

A managed resource "terraform_data" "dnss" has not been declared in the root
module.
(exit code 1)

$ terraform validate -no-color
Success! The configuration is valid.
(exit code 0)</div>
<p>Chú ý: nó báo <strong>cả ba lỗi một lượt</strong> và còn gợi ý <code>Did you mean "zone"?</code>. Với CI, dạng máy đọc được là <code>terraform validate -json</code>. Lọc bằng <code>jq</code> để lấy ra mức độ, tệp, dòng:</p>
<pre><code class="language-bash">terraform validate -json | jq -r '.diagnostics[] | "&#92;(.severity) &#92;(.range.filename):&#92;(.range.start.line) &#92;(.summary)"'</code></pre>
<div class="out">error main.tf:8 Reference to undeclared input variable
error main.tf:9 Reference to undeclared local value
error main.tf:14 Reference to undeclared resource</div>
<p><strong>Một giới hạn quan trọng: <code>validate</code> chỉ soát từng thư mục một.</strong> Nó kiểm thư mục bạn đang đứng (một <em>root module</em>) cùng các module mà thư mục đó gọi bằng khối <code>module</code>. Hai hệ quả. (1) Một module nằm ở <code>modules/x/</code> mà không root nào trong kho gọi tới sẽ không bao giờ được soát từ root — muốn soát nó phải chạy <code>validate</code> ngay trong thư mục của nó (và <code>init</code> ở đó). Kho có nhiều root riêng (<code>envs/prod</code>, <code>envs/stage</code>…) cũng vậy: mỗi root phải <code>init</code> và <code>validate</code> riêng. Đó là lý do vòng <code>while</code> trong CI đi từng thư mục có <code>.tf</code>. (2) Một module soát <em>đứng một mình</em> không biết root sẽ truyền giá trị gì vào, nên luật <code>validation</code> của biến module không có gì để đánh giá. Khi giá trị truyền vào là một <strong>hằng số</strong> viết thẳng trong khối <code>module</code>, <code>validate</code> ở root bắt được (đo ở 1.5.7); khi giá trị đến từ một <strong>biến</strong> của root, nó không thấy. Thử thật với cùng một module có luật <code>ttl &gt;= 60</code>:</p>
<pre><code class="language-hcl">variable "ttl" {
  type = number

  validation {
    condition     = var.ttl &gt;= 60
    error_message = "ttl must be at least 60."
  }
}

resource "terraform_data" "x" {
  input = var.ttl
}</code></pre>
<pre><code class="language-hcl">variable "t" {
  type    = number
  default = 5
}

module "m" {
  source = "./modules/m"
  ttl    = var.t
}</code></pre>
<pre><code class="language-hcl">module "m" {
  source = "../modvar/modules/m"
  ttl    = 5
}</code></pre>
<div class="out">$ terraform validate -no-color   # dir: modvar
Success! The configuration is valid.
(exit code 0)

$ terraform plan -no-color -input=false   # dir: modvar

Planning failed. Terraform encountered an error while generating this plan.


Error: Invalid value for variable

  on main.tf line 8, in module "m":
   8:   ttl    = var.t
    ├────────────────
    │ var.ttl is 5

ttl must be at least 60.

This was checked by the validation rule at modules/m/main.tf:4,3-13.
(exit code 1)

$ terraform validate -no-color   # dir: modlit

Error: Invalid value for variable

  on main.tf line 3, in module "m":
   3:   ttl    = 5
    ├────────────────
    │ var.ttl is 5

ttl must be at least 60.

This was checked by the validation rule at
../modvar/modules/m/main.tf:4,3-13.
(exit code 1)

$ terraform validate -no-color   # dir: modvar/modules/m
Success! The configuration is valid.
(exit code 0)</div>
<p>Đọc theo thứ tự: root <code>modvar</code> truyền <code>var.t</code> (mặc định 5) ⇒ <code>validate</code> xanh, <code>plan</code> đỏ; root <code>modlit</code> truyền thẳng <code>5</code> ⇒ <code>validate</code> đã đỏ; còn module <code>modvar/modules/m</code> validate một mình thì xanh vì chưa có giá trị nào. Tóm lại: soát từng thư mục là cần, nhưng không đủ — giá trị thật vẫn chỉ lộ ở <code>plan</code>.</p>

<h3>Xanh chưa phải đúng: hai thứ validate bỏ sót</h3>
<p>Đây là chỗ người mới hay tin quá. Hai thí nghiệm thật, cùng chạy <code>validate</code> trên cấu hình có lỗi "ngầm":</p>
<ul>
<li><strong>Biến khai báo mà không ai dùng</strong> (thư mục <code>unused</code>, in ở mục sau): <code>validate</code> vẫn báo hợp lệ.</li>
<li><strong>Giá trị biến vi phạm luật <code>validation</code></strong> (thư mục <code>late</code>, in ngay dưới: biến <code>ttl</code> có <code>default = 99999</code> nhưng luật cho phép 60–86400): <code>validate</code> xanh, <code>plan</code> mới đỏ.</li>
</ul>
<p>Cấu hình <code>late</code> ngắn, bạn dựng lại được:</p>
<pre><code class="language-hcl">variable "ttl" {
  description = "TTL in seconds"
  type        = number
  default     = 99999

  validation {
    condition     = var.ttl &gt;= 60 &amp;&amp; var.ttl &lt;= 86400
    error_message = "ttl must be between 60 and 86400 seconds."
  }
}

variable "count_records" {
  description = "Number of records"
  type        = number
  default     = 2
}

resource "terraform_data" "dns" {
  count = var.count_records
  input = "ttl=&#36;{var.ttl}"
}</code></pre>
<p>Mỗi lệnh dưới đây ghi sau <code>#</code> thư mục nó chạy, nên hai khối <code>Success</code> không còn lẫn nhau: khối đầu là <code>unused</code>, khối thứ hai là <code>late</code> — và trên <code>late</code>, lệnh <code>plan</code> mới là lệnh đỏ.</p>
<div class="out">$ terraform validate -no-color   # dir: unused
Success! The configuration is valid.
(exit code 0)

$ terraform validate -no-color   # dir: late
Success! The configuration is valid.
(exit code 0)

$ terraform plan -no-color -input=false   # dir: late

Planning failed. Terraform encountered an error while generating this plan.


Error: Invalid value for variable

  on main.tf line 1:
   1: variable "ttl" {
    ├────────────────
    │ var.ttl is 99999

ttl must be between 60 and 86400 seconds.

This was checked by the validation rule at main.tf:6,3-13.
(exit code 1)</div>
<p>Hiểu vì sao: <code>validate</code> không phụ thuộc giá trị biến (tài liệu nói rõ kết quả của nó "không phụ thuộc biến được cung cấp"), còn luật <code>validation</code> chỉ chạy khi có giá trị cụ thể — tức lúc <code>plan</code>. Hệ quả thực tế: <strong>pipeline chỉ có validate là chưa đủ</strong>; lỗi giá trị vẫn lọt tới bước plan, và lỗi quy ước (biến thừa) lọt hẳn qua.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "Success! The configuration is valid." rồi tưởng cấu hình đúng.</strong> Chữ "valid" chỉ nghĩa là "tự nhất quán", không phải "đúng ý bạn" hay "provider chịu". Một địa chỉ IP sai định dạng, một TTL ngoài khoảng cho phép, một tên bucket đã bị người khác dùng — đều xanh ở đây. Coi <code>validate</code> là cửa gác cổng thấp nhất, không phải bằng chứng.</p></div>

<h3>Máy soát 3 — tflint: người soát quy ước, biết cả nhà cung cấp</h3>
<p><strong>Linter</strong> là máy đọc mã theo một bộ luật rồi chỉ ra chỗ "ngửi thấy có mùi", dù mã vẫn chạy được. <strong>tflint</strong> là linter cho Terraform. Nó chia luật thành các <strong>ruleset (bộ luật)</strong> dạng plugin:</p>
<ul>
<li>Bộ <code>terraform</code>: luật cho chính ngôn ngữ (biến không dùng, thiếu <code>type</code>, thiếu ghi phiên bản…), đi kèm sẵn.</li>
<li>Bộ theo nhà cung cấp: biết giá trị hợp lệ của từng tài nguyên. Tổ chức <code>terraform-linters</code> có ruleset cho AWS, Azure (<code>azurerm</code>) và Google. Ví dụ AWS có luật <code>aws_instance_invalid_type</code>: ghi <code>instance_type = "t1.2xlarge"</code> (không tồn tại) là bị chỉ ra ngay ở bước kiểm tĩnh, thay vì chết ở <code>apply</code> với lỗi từ API.</li>
</ul>
<p>Với hạ tầng của chúng ta: <strong>tôi không thấy ruleset chính thức nào cho Cloudflare</strong> trong danh sách kho của tổ chức <code>terraform-linters</code> (đọc ngày 09/12/2026 — bạn kiểm lại trang tổ chức vì danh sách có thể đổi). Nghĩa là với DNS/R2 trên Cloudflare, phần "giá trị sai theo nhà cung cấp" do <code>validate</code> (khi provider đã được init, nó kiểm tên thuộc tính theo schema của provider) và <code>plan</code> gánh; tflint chỉ làm phần luật chung của ngôn ngữ. Học AWS ở khoá <a href="/courses/cloud-aws">Cloud AWS</a> thì ruleset <code>aws</code> mới phát huy.</p>
<p>Tệp cấu hình mặc định tên <code>.tflint.hcl</code>. Bản dưới bật bộ <code>terraform</code> với preset <code>recommended</code>, và bật thêm riêng một luật <strong>không</strong> thuộc preset đó (<code>terraform_documented_variables</code>) để bạn thấy cách bật:</p>
<pre><code class="language-hcl">plugin "terraform" {
  enabled = true
  preset  = "recommended"
}

# Khong thuoc preset recommended: bat rieng bang tay
rule "terraform_documented_variables" {
  enabled = true
}</code></pre>
<p>Và ví dụ khối plugin cho người dùng AWS (số phiên bản lấy từ ví dụ trong README của ruleset — bạn thay bằng bản mới nhất ở trang phát hành):</p>
<pre><code class="language-hcl"># Vi du cho nguoi hoc dung AWS; Cloudflare khong co ruleset rieng
plugin "aws" {
  enabled = true
  version = "0.50.0"
  source  = "github.com/terraform-linters/tflint-ruleset-aws"
}</code></pre>
<p>Hai tệp trên không chạy qua <code>terraform fmt</code> trực tiếp: lệnh này chỉ nhận <code>.tf</code> và <code>.tfvars</code>. Tôi đã thử thật — và chép nội dung sang tệp <code>.tf</code> tạm để kiểm định dạng:</p>
<div class="out">$ terraform fmt -check .tflint.hcl

Error: Only .tf and .tfvars files can be processed with terraform fmt
(exit code 2)

$ cp .tflint.hcl tflint.tf; cp tflint-aws-vi-du.hcl tflint-aws-vi-du.tf; terraform fmt -check

(exit code 0)</div>
<p>Cách chạy trên máy bạn (macOS: <code>brew install tflint</code>; Linux/Windows xem README của tflint):</p>
<pre><code class="language-bash">tflint --init                 # tải plugin ghi trong .tflint.hcl
tflint --recursive            # kiểm mọi thư mục con có tệp .tf
tflint --recursive --minimum-failure-severity=warning --config "$(pwd)/.tflint.hcl"
echo $?                       # 0 sạch · 1 có lỗi khi chạy · 2 có phát hiện</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tflint) — trên máy bạn, cần thấy:</strong> với thư mục <code>unused</code> ở mục sau, tflint (preset recommended) liệt kê các cảnh báo kiểu "biến/local khai báo mà không dùng" và "biến không có type" (cùng "biến thiếu description", vì luật đó đã được bật riêng trong <code>.tflint.hcl</code> ở trên), rồi thoát với mã 2 (theo tài liệu: 2 = không có lỗi chạy nhưng có phát hiện). Đạt khi: tflint thoát mã 2 trên thư mục lỗi và mã 0 trên thư mục <code>good</code> (với <code>--recursive</code>, tflint soát mỗi thư mục như một root riêng, nên <code>modules/record</code> cũng phải có <code>versions.tf</code>). Lưu ý từ tài liệu: khi dùng <code>--recursive</code> thì <code>format</code> và <code>force</code> trong tệp cấu hình bị bỏ qua, phải đặt bằng cờ dòng lệnh; nên dùng đường dẫn tuyệt đối cho <code>--config</code>.</p></div>
<p><code>--minimum-failure-severity</code> quyết định mức nào thì mã thoát khác 0 (<code>error</code>, <code>warning</code> hay <code>notice</code>). Đó là núm vặn để đưa tflint vào một kho cũ đầy cảnh báo: bắt đầu ở <code>error</code>, siết dần.</p>
<p><strong>Khi đưa tflint vào CI, có hai chỗ người đi làm hay vấp.</strong> Một: <code>tflint --init</code> tải plugin từ GitHub (các bản phát hành), qua API của GitHub. Không có token thì lời gọi tính vào hạn mức của người dùng ẩn danh — rất thấp (theo tài liệu GitHub, 60 yêu cầu mỗi giờ cho mỗi địa chỉ IP) và các runner dùng chung IP — nên thỉnh thoảng bước init đỏ vì <em>rate limit</em> chứ không phải vì lỗi của bạn. Cách chữa là đưa token có sẵn của workflow vào đúng bước đó: <code>env: GITHUB_TOKEN: &#36;{{ github.token }}</code>. Token này vẫn khớp với <code>permissions: contents: read</code> ở đầu workflow, vì chỉ đọc bản phát hành công khai, không cần thêm quyền. Hai: plugin tải về nằm ở <code>~/.tflint.d/plugins</code>; hãy cache thư mục đó (workflow trong bài dùng <code>actions/cache</code> với khoá lấy từ hash của <code>.tflint.hcl</code>), và ghim <code>version</code> của từng plugin trong chính tệp đó — đổi phiên bản ⇒ hash đổi ⇒ cache mới, không bao giờ dùng nhầm bản cũ. Lưu ý trung thực: bộ <code>terraform</code> đi kèm sẵn trong tflint nên không phải tải; hai vấn đề trên chỉ nổi lên khi bạn thêm plugin ngoài như <code>aws</code>, nhưng cấu hình sẵn từ đầu thì khỏi phải sửa khi thêm.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn ruleset</div><div class="lz-nsub">Luôn có bộ <code>terraform</code>. Thêm bộ của nhà cung cấp nếu có (aws, azurerm, google). Cloudflare: chưa thấy.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghim phiên bản plugin</div><div class="lz-nsub">Ghi <code>version</code> và <code>source</code> trong <code>.tflint.hcl</code>; <code>tflint --init</code> tải đúng bản đó. Cùng luật cho cả đội.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy thử trên kho cũ</div><div class="lz-nsub">Dùng <code>--minimum-failure-severity=error</code> trước để CI không đỏ ngay hàng loạt.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Siết dần</div><div class="lz-nsub">Sửa hết cảnh báo cùng loại → hạ ngưỡng xuống <code>warning</code> → bật thêm luật.</div></div></div>
</div>

<h3>Chặn biến không dùng — một lỗi nhỏ gây hiểu lầm thật</h3>
<p>Biến thừa nghe vô hại. Nhưng nó là <strong>công tắc không nối dây</strong>: người đọc thấy <code>old_ttl</code>, nghĩ "chỉnh số này là đổi TTL", rồi chỉnh — và chẳng có gì xảy ra. Đây là tệp lab có ba mùi: <code>region</code> (không dùng, không type, không mô tả), <code>old_ttl</code> (không dùng), local <code>spare</code> (không dùng):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    terraform = {
      source = "terraform.io/builtin/terraform"
    }
  }
}

variable "zone" {
  type    = string
  default = "example.test"
}

variable "region" {
  default = "sgn"
}

variable "old_ttl" {
  description = "Nobody uses this any more"
  type        = number
  default     = 300
}

locals {
  fqdn  = "www.&#36;{var.zone}"
  spare = "spare"
}

resource "terraform_data" "dns" {
  input = local.fqdn
}</code></pre>
<p>Thử thật: apply tệp này, rồi plan lại với <code>-var old_ttl=60</code> — bạn "đổi TTL" từ 300 xuống 60:</p>
<div class="out">$ terraform apply -auto-approve

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.dns will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = "www.example.test"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
terraform_data.dns: Creating...
terraform_data.dns: Creation complete after 0s [id=7fd436f7-93c5-7b30-9363-c960ffb42d3c]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan -var old_ttl=60
terraform_data.dns: Refreshing state... [id=7fd436f7-93c5-7b30-9363-c960ffb42d3c]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit code 0)</div>
<p>Plan báo <strong>No changes</strong>. Kẻ đọc code tin rằng TTL đã là 60; thực tế không có gì thay đổi. Trong dự án thật, chỗ này là cuộc tranh cãi "sao em đã sửa mà DNS vẫn vậy" kéo dài nửa buổi.</p>
<p>Luật chặn là <code>terraform_unused_declarations</code> (tflint-ruleset-terraform): "disallow variables, data sources, and locals that are declared but never used". Cùng bộ luật có <code>terraform_typed_variables</code> (cấm biến không khai báo type) và <code>terraform_required_version</code> (cấm khối <code>terraform</code> không ghi <code>required_version</code>). Cả ba thuộc preset <code>recommended</code>. Còn <code>terraform_documented_variables</code> (bắt mỗi biến có <code>description</code>) và <code>terraform_naming_convention</code> thì <strong>không</strong> nằm trong <code>recommended</code> — muốn dùng phải bật riêng bằng khối <code>rule</code>, đúng như <code>.tflint.hcl</code> mẫu ở trên đã làm với <code>terraform_documented_variables</code>. <strong>Dòng <code>documented_variables</code> chỉ xuất hiện khi bạn tự bật luật đó</strong>; chỉ với preset <code>recommended</code> thì bạn sẽ không thấy nó.</p>
<p>Máy soạn không có tflint, nên dưới đây là <strong>mô phỏng bằng Node</strong> (đọc đúng tệp <code>unused/main.tf</code> ở trên, áp ý nghĩa của bốn luật theo trang <code>docs/rules</code> của ruleset). Mô phỏng <em>giữ</em>: ý nghĩa bốn luật. Mô phỏng <em>bỏ qua</em>: parser HCL thật (dùng regex + đếm ngoặc), data source, module con, chú thích bỏ qua, mức độ nghiêm trọng, định dạng thông báo thật của tflint. Mô phỏng chạy với <code>.tflint.hcl</code> mẫu ở trên (có bật <code>documented_variables</code>), nên có hai dòng loại đó; chỉ với preset <code>recommended</code> sẽ còn 5 dòng thay vì 7. Con số "7 issues" là của mô phỏng: tflint thật phân tích HCL thật và có thể in số khác. Output này <strong>không phải</strong> output tflint:</p>
<div class="out">$ node lint-sim.mjs unused
SIMULATION (not the real tflint) — rules follow the docs/rules page of tflint-ruleset-terraform
main.tf:1  [terraform_required_version]  terraform block has no required_version
main.tf:9  [terraform_documented_variables]  variable "zone" has no description
main.tf:14  [terraform_unused_declarations]  variable "region" declared but never used
main.tf:14  [terraform_typed_variables]  variable "region" has no type
main.tf:14  [terraform_documented_variables]  variable "region" has no description
main.tf:18  [terraform_unused_declarations]  variable "old_ttl" declared but never used
main.tf:26  [terraform_unused_declarations]  local "spare" declared but never used
7 issues
(exit code 2)

$ node lint-sim.mjs good
SIMULATION (not the real tflint) — rules follow the docs/rules page of tflint-ruleset-terraform
0 issues
(exit code 0)</div>
<p>Khi có phát hiện cố ý giữ (vd biến chỉ để module bên ngoài truyền vào), tflint cho phép chú thích bỏ qua đúng một luật ngay trên khối: <code># tflint-ignore: terraform_unused_declarations</code>, kèm một dòng lý do. Bỏ qua phải <strong>có lý do viết ra</strong>, giống <code>noqa</code> của ansible-lint ở bài 8.3 — xem mục dưới.</p>

<h3>Máy soát 4 — ansible-lint: cùng ý, cho playbook</h3>
<div class="callout ok"><p>Nhắc lại từ bài 8.3 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">Kiểm thử role với Molecule và ansible-lint</a>) đã dạy ansible-lint: các profile từ <code>min</code> đến <code>production</code>, cách đọc từng luật và vì sao ngoại lệ phải có lý do. Ở đây không dạy lại — chỉ cắm nó vào cùng đường ray với ba máy kia.</p></div>
<p>Điều cần thêm ở bài này nằm ở chỗ <strong>gắn</strong>. Theo tệp <code>.pre-commit-hooks.yaml</code> của kho ansible-lint (đọc ngày 09/12/2026), hook id là <code>ansible-lint</code>, chạy với <code>pass_filenames: false</code> và <code>always_run: true</code>: tức mỗi lần commit nó soát <strong>cả kho</strong>, không chỉ tệp vừa sửa. Với kho nhỏ thì tốt (lỗi nào cũng bị thấy); với kho playbook lớn thì thêm vài giây mỗi lần commit — đáng cân nhắc.</p>
<p>Tầng rẻ nhất của Ansible còn có <code>ansible-playbook --syntax-check</code> (kiểm cú pháp, tương đương <code>validate</code>). Máy soạn không có Ansible nên bài chỉ nhắc tên, không chạy.</p>

<h3>Gắn vào đường đi: ba cửa chặn</h3>
<p>Bốn máy soát vô dụng nếu không ai chạy. Cách bền nhất là <strong>không cần nhớ</strong>: để máy chạy thay người, ở ba cửa liên tiếp.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Trong editor</span><span class="lz-d">Gợi ý gạch chân lúc gõ. Nhanh nhất, nhưng không ai ép.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Hook pre-commit</span><span class="lz-d">Chặn commit xấu trên máy bạn. Có thể bị bỏ qua bằng <code>--no-verify</code>.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">CI trên pull request</span><span class="lz-d">Chạy lại ba máy Terraform (fmt, validate, tflint) trên máy sạch; ansible-lint có workflow riêng (bài 8.3). Đặt làm check bắt buộc ⇒ không merge được nếu đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Review + plan</span><span class="lz-d">Người chỉ còn đọc phần có nghĩa: plan đổi gì.</span></div>
</div>

<h4>Cửa 2a — hook tự viết (thấy được cơ chế)</h4>
<p>Trước khi dùng framework, hãy tự viết một hook để thấy chuyện gì xảy ra. Tệp này qua <code>shellcheck</code> sạch; bạn lưu thành <code>.git/hooks/pre-commit</code> và <code>chmod +x</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hook git "pre-commit" tu viet: chan commit neu fmt hoac validate do
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

echo "[hook] terraform fmt -check"
terraform fmt -check -diff -recursive

echo "[hook] terraform validate"
git diff --cached --name-only --diff-filter=ACM -- '*.tf' |
  xargs -r -n1 dirname | sort -u |
  while IFS= read -r d; do
    terraform -chdir="$d" init -backend=false -input=false &gt;/dev/null
    terraform -chdir="$d" validate -no-color
  done
echo "[hook] done, commit allowed"</code></pre>
<div class="out">$ shellcheck hook-pre-commit.sh

(exit code 0)</div>
<p>Hai chi tiết trong hook mà người đi làm hay vấp. <strong>Một: <code>xargs -r</code>.</strong> Khi commit không có tệp <code>.tf</code> nào được stage (ví dụ chỉ sửa tài liệu), danh sách đưa cho <code>xargs</code> rỗng. <code>xargs</code> của GNU (Linux, WSL) khi đó vẫn chạy <code>dirname</code> một lần <em>không đối số</em>; <code>dirname</code> báo <code>missing operand</code> và <code>set -euo pipefail</code> làm hook thất bại — commit chỉ-sửa-tài-liệu bị chặn oan. <code>xargs</code> của BSD (macOS) mặc định không chạy gì khi đầu vào rỗng nên máy macOS không bao giờ lộ lỗi này, và demo bên dưới (chạy trên macOS) cũng không lộ. Cờ <code>-r</code> (<code>--no-run-if-empty</code>) làm cả hai hệ hành xử giống nhau; macOS chấp nhận <code>-r</code> để tương thích với GNU. Tôi không có máy Linux để chạy lại lỗi GNU; mô tả hành vi GNU lấy từ tài liệu <code>findutils</code>, còn việc macOS chạy được với <code>-r</code> thì tôi đã thử thật. <strong>Hai: <code>fmt -check</code> quét cây làm việc, không quét bản đã stage.</strong> Nếu bạn sửa tệp rồi chỉ <code>git add</code> một phần, hook kiểm bản trên đĩa chứ không phải thứ sắp được commit (<code>git stash --keep-index</code> giúp kiểm đúng phần đã stage). Đó cũng là một lý do CI — chạy trên bản đã checkout sạch — vẫn là cửa thật.</p>
<p>Chạy thật trong một kho git tạm (các tệp của kho in ở mục "Kho lab" phía trên): lần 1 tệp sai định dạng; lần 2 đã format nhưng <code>outputs.tf</code> trỏ nhầm <code>module.records</code>; lần 3 sửa hết; lần 4 chỉ thêm một tệp <code>NOTES.md</code> (không có <code>.tf</code> nào được stage) và hook vẫn cho qua nhờ <code>-r</code>. Đọc từng lượt — mỗi lần commit bị chặn chỉ ở đúng cửa mà nó vướng:</p>
<div class="out">$ git add -A &amp;&amp; git commit -m "initial"
[hook] terraform fmt -check
[hook] terraform validate
Success! The configuration is valid.

Success! The configuration is valid.

[hook] done, commit allowed
(exit code 0)

$ git add -A &amp;&amp; git commit -m "add ttl"   # main.tf is badly formatted
[hook] terraform fmt -check
main.tf
--- old/main.tf
+++ new/main.tf
@@ -8,5 +8,5 @@
 }
 
 locals {
-ttl   =   300
+  ttl = 300
 }
(exit code 1)

$ terraform fmt -recursive
main.tf
(exit code 0)

$ git add -A &amp;&amp; git commit -m "add ttl"   # outputs.tf points at module.records
[hook] terraform fmt -check
[hook] terraform validate

Error: Reference to undeclared module

  on outputs.tf line 3, in output "fqdns":
   3:   value       = [for r in module.records : r.fqdn]

No module call named "records" is declared in the root module. Did you mean
"record"?
(exit code 1)

$ git add -A &amp;&amp; git commit -m "add ttl"   # both fixed
[hook] terraform fmt -check
[hook] terraform validate
Success! The configuration is valid.

[hook] done, commit allowed
(exit code 0)

$ git add -A &amp;&amp; git commit -m "docs only"   # no .tf file staged
[hook] terraform fmt -check
[hook] terraform validate
[hook] done, commit allowed
(exit code 0)

$ git log --oneline
16e0de7 docs only
d873e10 add ttl
08cedcd initial
(exit code 0)</div>
<p>Lượt 2 đáng chú ý: <code>fmt</code> qua rồi, <code>validate</code> mới chặn, và thông điệp lỗi nói rõ <code>Did you mean "record"?</code>. Chưa tốn một lần <code>plan</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng hook là chốt chặn.</strong> Hook sống trên máy từng người; không ai ép cài, và <code>git commit --no-verify</code> bỏ qua nó. Thử thật: commit lệch định dạng với <code>--no-verify</code> thành công, chỉ <code>fmt -check</code> chạy sau (như CI sẽ làm) mới bắt được.</p></div>
<div class="out">$ git add -A &amp;&amp; git commit --no-verify -m "skip hook"

(exit code 0)

$ git log --oneline | head -3
2fe10a9 skip hook
16e0de7 docs only
d873e10 add ttl
(exit code 0)

$ terraform fmt -check -recursive   # CI runs exactly this
main.tf
(exit code 3)</div>
<p>Kết luận thiết kế: <strong>hook là tiện cho người, CI là luật cho kho</strong>. Hook đưa phản hồi từ "chờ CI chạy xong" xuống vài giây; CI mới bảo đảm không ai lách.</p>

<h4>Cửa 2b — framework pre-commit (cho cả đội dùng chung)</h4>
<p>Hook tự viết khó chia sẻ (thư mục <code>.git/hooks</code> không nằm trong kho). Framework <strong>pre-commit</strong> giải quyết: bạn ghi các hook vào <code>.pre-commit-config.yaml</code> (tệp này nằm trong kho), ai clone về cũng chạy <code>pre-commit install</code> một lần là có. Hai kho phổ biến cho việc của chúng ta: <code>antonbabenko/pre-commit-terraform</code> (có hook <code>terraform_fmt</code>, <code>terraform_validate</code>, <code>terraform_tflint</code>) và <code>ansible/ansible-lint</code> (hook <code>ansible-lint</code>). Số <code>rev</code> dưới đây là tag mới nhất tôi đọc được ngày 09/12/2026 — bạn kiểm lại trang releases rồi chạy <code>pre-commit autoupdate</code> để cập nhật:</p>
<pre><code class="language-yaml">repos:
  - repo: https://github.com/antonbabenko/pre-commit-terraform
    rev: v1.109.6
    hooks:
      - id: terraform_fmt
      - id: terraform_validate
      - id: terraform_tflint
  - repo: https://github.com/ansible/ansible-lint
    rev: v26.11.1
    hooks:
      - id: ansible-lint</code></pre>
<p>Tệp được đọc lại bằng js-yaml để chắc không lỗi thụt lề (không phải chạy pre-commit — máy soạn không có):</p>
<div class="out">pre-commit: 2 repos -&gt; antonbabenko/pre-commit-terraform@v1.109.6 [terraform_fmt, terraform_validate, terraform_tflint] | ansible/ansible-lint@v26.11.1 [ansible-lint]</div>
<pre><code class="language-bash">pre-commit install            # cài hook vào .git/hooks (làm một lần mỗi máy)
pre-commit run --all-files    # chạy tay trên cả kho (hữu ích khi dùng trong CI)
pre-commit autoupdate         # nâng rev của từng hook lên tag mới nhất</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có pre-commit, tflint, ansible-lint) — trên máy bạn, cần thấy:</strong> mỗi hook in một dòng <code>Passed</code> hoặc <code>Failed</code>; commit chỉ qua khi mọi hook <code>Passed</code>. Hook <code>terraform_tflint</code> và <code>terraform_validate</code> cần các công cụ tương ứng đã cài trên máy bạn. Đạt khi: sửa một tệp <code>.tf</code> lệch định dạng và <code>git commit</code> bị từ chối với <code>terraform_fmt</code> báo <code>Failed</code>.</p></div>

<h4>Cửa 3 — CI trên pull request</h4>
<p>Workflow GitHub Actions dưới đây chạy <strong>ba máy soát của Terraform</strong>: <code>fmt</code>, <code>validate</code> trên từng thư mục có <code>.tf</code>, rồi <code>tflint</code> (cộng vài bước chuẩn bị: checkout, cài Terraform và tflint, cache plugin). <strong>ansible-lint không nằm ở đây</strong>: bộ lọc <code>paths</code> của workflow này chỉ bắt <code>*.tf</code> và <code>.tflint.hcl</code>, không bắt <code>*.yml</code> của Ansible, nên playbook đổi cũng không kích hoạt nó. Máy thứ tư chạy ở một workflow riêng (có <code>paths</code> cho tệp Ansible) đã dạy ở bài 8.3. Workflow này đã qua <code>actionlint</code> (xem output ngay dưới tệp). Mỗi action được ghim bằng <strong>mã SHA đầy đủ của commit</strong>, tag ghi ở comment (<code># v7.0.1</code>) cho dễ đọc, đúng cách bài 8.3 làm. Tôi đã tự đối chiếu bằng <code>git ls-remote</code> ngày 09/12/2026 rằng từng SHA khớp đúng tag ghi cạnh nó; số bản vẫn là bản tôi thấy lúc soạn, nên bạn kiểm lại trang phát hành và nâng bản có chủ đích (đọc diff), đừng sửa SHA bằng tay khi chưa đối chiếu.</p>
<pre><code class="language-yaml">name: iac-static
on:
  pull_request:
    paths:
      - "**.tf"
      - ".tflint.hcl"
      - ".github/workflows/iac-static.yml"
permissions:
  contents: read
jobs:
  static:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: hashicorp/setup-terraform@dfe3c3f87815947d99a8997f908cb6525fc44e9e # v4.0.1
        with:
          terraform_version: 1.5.7
      - uses: terraform-linters/setup-tflint@6ffdbaa3be476b3431f7275c26966ef32ff60337 # v6.3.2
        with:
          tflint_version: v0.66.0
      - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
        with:
          path: ~/.tflint.d/plugins
          key: tflint-plugins-&#36;{{ hashFiles('.tflint.hcl') }}
      - name: fmt
        run: terraform fmt -check -diff -recursive
      - name: validate every directory
        run: |
          set -euo pipefail
          while IFS= read -r d; do
            terraform -chdir="$d" init -backend=false -input=false
            terraform -chdir="$d" validate
          done &lt; &lt;(find . -name '*.tf' -not -path '*/.terraform/*' -exec dirname {} ';' | sort -u)
      - name: tflint init
        env:
          GITHUB_TOKEN: &#36;{{ github.token }}
        run: tflint --init
      - name: tflint
        run: tflint --recursive --minimum-failure-severity=warning --config "$GITHUB_WORKSPACE/.tflint.hcl"</code></pre>
<div class="out">$ actionlint -no-color -verbose .github/workflows/iac-static.yml
verbose: Linting .github/workflows/iac-static.yml
verbose: Found 0 parse errors in 0 ms for .github/workflows/iac-static.yml
verbose: Rule "pyflakes" was disabled: exec: "pyflakes": executable file not found in $PATH
verbose: Found total 0 errors in 93 ms for .github/workflows/iac-static.yml
(exit code 0)</div>
<p>Năm chi tiết đáng học trong tệp này:</p>
<ul>
<li><code>terraform init -backend=false</code>: init chỉ để tải plugin/module, <strong>không</strong> đụng backend, nên job không cần quyền vào state từ xa. Khớp với <code>permissions: contents: read</code> ở đầu — job chỉ đọc mã.</li>
<li>Vòng <code>while</code> đi từng thư mục chứa <code>.tf</code> (kể cả module): <code>validate</code> chạy theo thư mục, không theo cả kho — lý do ở mục "Máy soát 2" phía trên.</li>
<li>Bộ lọc <code>paths:</code> giúp khỏi chạy khi chỉ sửa tài liệu. Nhưng nếu bạn đặt job này làm <strong>check bắt buộc</strong>, một pull request không đổi <code>.tf</code> sẽ không bao giờ kích hoạt nó và bị kẹt "đang chờ". Cách xử lý (job tổng luôn chạy, lọc bằng <code>if:</code>) đã làm ở bài 8.3 — dùng lại ở đó.</li>
<li>Mọi <code>uses:</code> là SHA đầy đủ kèm comment tag. Tag là con trỏ có thể bị đẩy sang commit khác; SHA thì không (xem góc kẻ xấu).</li>
<li>Hai thứ quanh <code>tflint --init</code> (token và cache) — giải thích ở mục "Máy soát 3" phía trên.</li>
</ul>
<p>Kiểm lại YAML cấp cao của workflow bằng js-yaml:</p>
<div class="out">workflow top-level keys: name, on, permissions, jobs
steps of job static: actions/checkout -&gt; hashicorp/setup-terraform -&gt; terraform-linters/setup-tflint -&gt; actions/cache -&gt; fmt -&gt; validate every directory -&gt; tflint init -&gt; tflint</div>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Bạn không có thư mục <code>chay/</code> của tôi, nên tự dựng từ các tệp in trong bài. Cần Terraform (khoá này dùng 1.5.7 ở máy soạn; bản mới hơn cũng chạy được các lệnh bên dưới) — cài theo bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1 — Dựng lab</a>.</p>
<ol>
<li><strong>fmt:</strong> tạo thư mục <code>kiem-tinh/</code>, chép tệp <code>bad-fmt/main.tf</code> ở trên vào. Chạy <code>terraform fmt -check -diff</code>, rồi <code>echo $?</code> (Windows PowerShell: <code>$LASTEXITCODE</code>). Cần thấy diff và mã 3. Chạy <code>terraform fmt</code> rồi kiểm lại: mã 0.</li>
<li><strong>validate:</strong> thay bằng tệp <code>bad-validate/main.tf</code>. Chạy <code>terraform init</code> rồi <code>terraform validate</code>. Cần thấy ba lỗi và gợi ý <code>Did you mean "zone"?</code>. Sửa từng lỗi cho tới khi xanh.</li>
<li><strong>Xanh mà vẫn sai (biến thừa):</strong> thay bằng tệp <code>unused/main.tf</code>, chạy <code>validate</code> (xanh), <code>apply</code>, rồi <code>terraform plan -var old_ttl=60</code>. Cần thấy <code>No changes</code>.</li>
<li><strong>Xanh mà vẫn sai (giá trị ngoài luật):</strong> thư mục mới, chép <code>late/main.tf</code>, chạy <code>init</code>, <code>validate</code> (xanh), rồi <code>plan</code>. Cần thấy <code>plan</code> đỏ với <code>var.ttl is 99999</code>. Đổi <code>default</code> thành 300 thì <code>plan</code> xanh.</li>
<li><strong>Hook:</strong> dựng lại kho <code>good</code> (các tệp in ở mục "Kho lab"), <code>git init</code> và commit một lần cho sạch; lưu <code>hook-pre-commit.sh</code> thành <code>.git/hooks/pre-commit</code>, <code>chmod +x</code>. Rồi: (a) thêm khối <code>locals { ttl   =   300 }</code> viết lệch vào <code>main.tf</code> và commit ⇒ <code>fmt</code> chặn; chạy <code>terraform fmt -recursive</code>; (b) sửa <code>outputs.tf</code> thành <code>module.records</code> và commit ⇒ <code>validate</code> chặn, gợi ý <code>Did you mean "record"?</code>; (c) sửa lại cho đúng và commit ⇒ qua. Nếu chưa muốn dựng module, thay bước (b) bằng thêm <code>output "x" { value = local.nonexistent }</code> — cũng bị <code>validate</code> chặn.</li>
</ol>

<h3>Góc kẻ xấu và giới hạn: kiểm tĩnh chặn được gì, không chặn được gì</h3>
<p><strong>Chặn được:</strong> gõ nhầm tên, cấu hình thừa, thói quen xấu — những lỗi nằm <em>trong tệp</em>. <strong>Không chặn được:</strong> mọi thứ nằm ngoài tệp. Vụ S3 us-east-1 tháng 2/2017 (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">báo cáo chính thức của AWS</a>) bắt nguồn từ một lệnh vận hành gõ sai tham số — loại lỗi không nằm trong tệp cấu hình nào để máy soát đọc. Kiểm tĩnh cũng không thấy ai đó <em>sửa tay trên console</em> (drift — bài 6.2). Nó là lớp đầu, không phải cả hệ phòng thủ.</p>
<p><strong>Chính đường ray kiểm cũng là mục tiêu.</strong> Workflow ở trên gọi <code>uses: actions/checkout@…</code>; nếu ai đó chèn mã độc vào một action rồi bạn đang theo tag trôi, mã đó chạy trong CI của bạn. Vụ <code>tj-actions/changed-files</code> (CVE-2025-30066, <a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GitHub Advisory</a>, 03/2025) làm lộ bí mật trong log CI chính vì kiểu phụ thuộc này. Phòng: ghim action theo mã SHA đầy đủ (workflow ở trên đã làm vậy), quyền <code>permissions</code> tối thiểu (job kiểm tĩnh chỉ cần đọc), và đừng đưa token cloud vào job kiểm tĩnh — nó không cần.</p>
<p>Tương tự với <code>.pre-commit-config.yaml</code>: mỗi <code>repo</code> là mã bạn cho chạy trên máy mình. Ghim <code>rev</code> cụ thể (không nhánh trôi), nâng bằng <code>pre-commit autoupdate</code> rồi đọc diff.</p>

<h3>Với cuongthai.com: lúc nào đáng làm</h3>
<p>Hiện nay GitHub Actions của cuongthai.com chỉ chạy lint và typecheck cho code Node, còn hạ tầng là một VPS với Docker Compose, deploy bằng script <code>deploy-nha.sh</code>. Bước kiểm tĩnh tương đương ngay lúc này là <code>shellcheck</code> cho chính script đó (máy soạn có shellcheck 0.11.0 và đã dùng cho hook ở trên). Chưa có tệp <code>.tf</code> thì chưa có gì cho <code>tflint</code> làm.</p>
<p>Đáng thêm job kiểm tĩnh IaC khi (1) kho có tệp Terraform/Ansible đầu tiên — job chỉ vài giây, không tốn gì; (2) có người thứ hai sửa cùng kho, vì lúc đó diff sạch và quy ước chung bắt đầu có giá trị. Với một người, một VPS: <code>fmt</code> + <code>validate</code> trong hook là đủ; đừng dựng thêm công cụ chỉ để có công cụ.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing, tuần đầu của intern DevOps thường là nhận một kho Terraform/Ansible người khác viết. Việc thực tế: clone, đọc <code>.pre-commit-config.yaml</code> và <code>.tflint.hcl</code> để biết luật của đội, chạy <code>pre-commit install</code>, rồi sửa một việc nhỏ và thấy CI đỏ vì <code>fmt</code> — rất bình thường. Quy ước hay gặp: mọi thay đổi hạ tầng qua pull request; check kiểm tĩnh là bắt buộc; <code>plan</code> được đính vào PR cho người review; ngoại lệ (<code>tflint-ignore</code>, <code>noqa</code>) có comment lý do và người review phải đồng ý. Đừng tự tắt luật để CI xanh: hỏi vì sao luật đó có.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "terraform fmt và terraform validate khác nhau thế nào?"</strong></p>
<p><em>Trả lời mẫu:</em> fmt chỉ chỉnh dáng chữ (thụt lề, căn dấu bằng), không đọc nghĩa; validate kiểm cấu hình có tự nhất quán không — tham chiếu có thật, kiểu khớp. Cả hai không cần token hay state. <em>Đào sâu:</em> "Hook/CI dùng mã thoát nào để chặn?" — fmt <code>-check</code> thoát 3 khi có tệp lệch. <em>Lỗi hay gặp:</em> nói "validate kiểm cấu hình đúng" — nó không bắt biến thừa hay giá trị sai luật.</p>
<p><strong>2. (Intern/fresher) "Vì sao đã có hook pre-commit mà CI vẫn chạy lại?"</strong></p>
<p><em>Mẫu:</em> hook chạy trên máy từng người, có thể không cài hoặc bị <code>--no-verify</code>; CI chạy trên máy sạch và là check bắt buộc nên không lách được. <em>Đào sâu:</em> "Hook mang lại gì nếu CI đã đủ?" — phản hồi trong vài giây thay vì chờ CI. <em>Lỗi:</em> coi hook là chốt chặn duy nhất.</p>
<p><strong>3. (1–2 năm) "tflint bắt được gì mà validate không bắt?"</strong></p>
<p><em>Mẫu:</em> luật quy ước (biến không dùng, thiếu type, thiếu <code>required_version</code>) và, với ruleset của nhà cung cấp, giá trị sai như loại máy không tồn tại — trước khi gọi API. <em>Đào sâu:</em> "Đưa tflint vào kho cũ đầy cảnh báo thế nào?" — bắt đầu <code>--minimum-failure-severity=error</code>, siết dần. <em>Lỗi:</em> bật mọi luật ngay ngày đầu làm CI đỏ cả đội rồi bị tắt hẳn.</p>
<p><strong>4. (3+ năm) "Thiết kế đường kiểm tĩnh cho monorepo có vài chục module Terraform và nhiều role Ansible."</strong></p>
<p><em>Mẫu:</em> pre-commit cho phản hồi nhanh; CI chạy fmt/validate/tflint theo từng thư mục (matrix hoặc vòng lặp); phiên bản công cụ ghim ở một nơi; check bắt buộc bằng một job tổng để tránh kẹt khi lọc <code>paths</code>; <code>init -backend=false</code> và quyền chỉ đọc; action ghim SHA. <em>Đào sâu:</em> "Chi phí?" — vài giây mỗi thư mục, nhưng <code>init</code> tải plugin nên cần cache. <em>Lỗi:</em> đưa token cloud vào job kiểm tĩnh.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm bốn bước ở "Chạy thử từng bước" với thư mục <code>kiem-tinh/</code>.</li>
<li>Thêm vào kho "Hạ tầng LabFlow" của bạn một tệp <code>.pre-commit-config.yaml</code> chỉ với <code>terraform_fmt</code> và <code>terraform_validate</code>, chạy <code>pre-commit install</code>, rồi cố ý commit một tệp lệch định dạng.</li>
<li>Sao chép workflow <code>iac-static.yml</code> vào <code>.github/workflows/</code>, mở pull request thử và xem job chạy; nếu có <code>actionlint</code>, chạy nó trước khi push.</li>
<li>Cố ý dùng <code>--no-verify</code> một lần và quan sát CI bắt lỗi.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy (a) <code>fmt -check</code> thoát mã 3 rồi mã 0 sau khi sửa, (b) <code>validate</code> báo đúng ba lỗi rồi xanh, (c) <code>plan -var old_ttl=60</code> báo <code>No changes</code> trên cấu hình <code>unused</code> có biến thừa <em>và</em> trên cấu hình <code>late</code> thì <code>validate</code> xanh nhưng <code>plan</code> đỏ với <code>var.ttl is 99999</code> (chú ý: <code>old_ttl</code> chỉ chứng minh biến thừa; chính biến <code>ttl</code> của <code>late</code> mới chứng minh luật <code>validation</code> bị bỏ sót), (d) commit bị hook từ chối, rồi commit chỉ-sửa-tài-liệu thì qua.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">static check (kiểm tĩnh)</span><span class="v">Đọc tệp rồi phán, không chạy lên hạ tầng thật.</span></div>
<div class="kv"><span class="k">formatter (máy định dạng)</span><span class="v">Sửa dáng chữ chứ không sửa nghĩa; ở đây là <code>terraform fmt</code>.</span></div>
<div class="kv"><span class="k">linter (máy soát quy ước)</span><span class="v">Đọc mã theo bộ luật và chỉ ra chỗ có mùi; ở đây là tflint và ansible-lint.</span></div>
<div class="kv"><span class="k">ruleset (bộ luật)</span><span class="v">Gói luật của tflint, cài như plugin; có bộ <code>terraform</code> và bộ theo nhà cung cấp.</span></div>
<div class="kv"><span class="k">pre-commit hook (móc trước khi commit)</span><span class="v">Tệp chạy tự động trước khi Git ghi commit, có thể từ chối.</span></div>
<div class="kv"><span class="k">exit code (mã thoát)</span><span class="v">Con số chương trình trả về; khác 0 là tín hiệu để hook/CI chặn.</span></div>
<div class="kv"><span class="k">severity (mức nghiêm trọng)</span><span class="v">error, warning, notice — chọn mức nào thì làm CI đỏ.</span></div>
<div class="kv"><span class="k">required check (check bắt buộc)</span><span class="v">Job CI mà GitHub đòi xanh mới cho merge.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm tĩnh đọc tệp, không chạm hạ tầng thật và không cần token — chạy trước nhất vì rẻ nhất.</li>
<li><code>terraform fmt -check -diff -recursive</code> thoát mã 3 khi có tệp lệch; thiếu <code>-recursive</code> thì module con lọt.</li>
<li><code>terraform validate</code> bắt tham chiếu/kiểu sai nhưng bỏ sót biến thừa và luật <code>validation</code> của biến, và chỉ soát từng thư mục nên CI phải duyệt từng thư mục — "valid" không nghĩa là "đúng".</li>
<li>tflint bổ sung luật quy ước (<code>terraform_unused_declarations</code>…) và ruleset nhà cung cấp (AWS, azurerm, google; Cloudflare chưa thấy); ansible-lint đã học ở bài 8.3.</li>
<li>Hook là tiện cho người và bị lách được; CI trên pull request, đặt làm check bắt buộc, mới là luật của kho (workflow trong bài chạy ba máy Terraform; ansible-lint có workflow riêng).</li>
<li>Đường ray kiểm cũng phải an toàn: ghim phiên bản/SHA, quyền tối thiểu, không đưa token cloud vào job kiểm tĩnh.</li>
</ul>
<a class="link-card" href="https://github.com/terraform-linters/tflint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">tflint — README và hướng dẫn cấu hình</span><span class="lc-sub">Cài đặt, tệp .tflint.hcl, plugin, cờ --recursive và mã thoát.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/validate" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform validate — tài liệu chính thức</span><span class="lc-sub">Validate kiểm gì, cần gì, và dạng -json cho máy đọc.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/fmt" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform fmt — tài liệu chính thức</span><span class="lc-sub">Các cờ -check, -diff, -recursive.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ansible-lint — tài liệu</span><span class="lc-sub">Danh sách luật, profile và cách tích hợp.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">actionlint — kiểm workflow GitHub Actions</span><span class="lc-sub">Chính máy đã soát tệp workflow trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Testing Terraform: terraform test, Terratest and ephemeral environments|||10.2 — Kiểm thử Terraform: terraform test, Terratest và môi trường tạm",
      slug: "iac-10-2-test",
      type: "LESSON",
      isFreePreview: true,
      description: "Kiểm thử hạ tầng theo tầng: đọc plan JSON, terraform test với mock provider, Terratest dựng thật rồi huỷ trong môi trường tạm, tính chi phí và chọn thứ đáng test.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Testing, security and policy for IaC</span>
<h2>Testing Terraform: try it on a draft first, build it for real and tear it down later, and pick the right things to test</h2>
<p class="lead">Lesson 10.1 only <em>read</em> your files. This lesson starts <em>running</em> them: read the plan with a program to assert "three records, correct TTL"; write tests with <code>terraform test</code> and a mock provider; then build real infrastructure in a throwaway environment with Terratest and tear it down at once. You will see a test catch a planted bug, a plan that is green while apply is red, a test run that dies halfway and leaves litter behind — and learn how to choose what is worth testing and what is not.</p>

<h3>Why testing infrastructure is hard</h3>
<p>Testing a JavaScript function is cheap: call it, compare the result, a few milliseconds, run it again if it breaks. Infrastructure differs in three ways. It is <strong>slow</strong>: creating a VM, a DNS record or a bucket means calling the provider's API and waiting. It <strong>costs money</strong>: real resources are billed for as long as they live. It is <strong>not cleanly reversible</strong>: if a test dies halfway, the resources are still there. Think of trying out a recipe. Proofreading the recipe for missing steps (lesson 10.1) is free; cooking with pretend ingredients (a mock) is cheap; cooking a real meal for the whole family costs ingredients and cleanup time.</p>
<p>So infrastructure tests are arranged in layers: cheap and fast at the bottom, real and expensive at the top, with many tests at the bottom and few at the top.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap">Testing — The test pyramid</a>: many fast tests at the base, few slow ones at the top. And in <a href="/courses/testing/learn?lessonSlug=tst-3-3-qua-da">When mocks make a test worthless</a>: with too many fakes the test is green and proves nothing. Both ideas apply to infrastructure unchanged; this lesson just swaps "function" for "resource" and "mock" for "fake provider".</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Post-deploy check (smoke)</span><span class="lz-v">Call the real running system. Few, fast, but already production. cuongthai.com already has this gate in deploy-nha.sh.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Build for real, then destroy (Terratest, terraform test apply)</span><span class="lz-v">Apply for real into a throwaway environment, assert, destroy. Slow, costs money, but it is the only proof that the real API accepts this configuration.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Plan checks / fake provider</span><span class="lz-v">Run plan (or apply against a fake provider) and assert on values in the plan. Seconds, no token, no money. Most of this lesson lives here.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Static checks</span><span class="lz-v">fmt, validate, tflint (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1</a>). Runs nothing, cheapest of all.</span></div>
</div>

<h3>Layer 2 — Plan checks: read the "cost estimate" with a program</h3>
<p>Recall: <code>plan</code> is the cost estimate before the builder breaks the wall — it says what Terraform <em>intends</em> to do without doing it. Good news: the estimate can be exported as JSON (<code>terraform show -json</code>), and a program that reads that JSON and asserts "a proxied record must have TTL 1" is already a test. Nothing extra to install, works on every Terraform version, including the 1.5.7 on the authoring machine.</p>
<p>To have something to test we use a small module modelled on cuongthai.com: it takes a list of DNS records, computes the full name (<code>fqdn</code>), forces TTL = 1 (automatic, the Cloudflare convention from lesson 2.5) when a record goes through the proxy, and rejects a few kinds of bad input. It uses <code>terraform_data</code> instead of a real record so it runs on your machine without a token; a real Cloudflare version is printed further down.</p>
<p>The variables (with two <code>validation</code> rules, learned in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">lesson 3.1</a>):</p>
<pre><code class="language-hcl">variable "zone_name" {
  description = "Domain name of the test zone"
  type        = string
  default     = "example.test"
}

variable "env" {
  description = "Environment: dev or prod"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env must be dev or prod."
  }
}

variable "records" {
  description = "DNS records: name =&gt; settings"
  type = map(object({
    type    = string
    content = string
    proxied = optional(bool, false)
    ttl     = optional(number, 300)
  }))
  default = {
    "web" = { type = "A", content = "203.0.113.10", proxied = true }
    "ssh" = { type = "A", content = "203.0.113.10" }
    "@"   = { type = "TXT", content = "v=spf1 -all", ttl = 3600 }
  }

  validation {
    condition     = alltrue([for r in values(var.records) : contains(["A", "CNAME", "TXT"], r.type)])
    error_message = "Record type must be A, CNAME or TXT."
  }

  validation {
    condition = alltrue([
      for r in values(var.records) :
      r.type != "A" || (can(regex("^[0-9.]+$", r.content)) &amp;&amp; can(cidrhost("&#36;{r.content}/32", 0)))
    ])
    error_message = "An A record needs a valid IPv4 address as content."
  }
}</code></pre>
<p>The main logic. The two <code>precondition</code> blocks are "conditions that must hold before creating": a rule that needs to look at <em>two variables at once</em> (<code>env</code> and the record name) goes here, because in Terraform 1.5.7 a variable's <code>validation</code> block may only look at that variable itself. (From Terraform 1.9 a <code>validation</code> block may reference other variables, so this rule could live there; we use <code>precondition</code> because the module must still run on 1.5 — which is also why <code>versions.tf</code> says <code>&gt;= 1.5.0</code>.)</p>
<pre><code class="language-hcl">locals {
  records = {
    for name, r in var.records : name =&gt; merge(r, {
      fqdn = name == "@" ? var.zone_name : "&#36;{name}.&#36;{var.zone_name}"
      ttl  = r.proxied ? 1 : r.ttl
    })
  }
}

resource "terraform_data" "record" {
  for_each = local.records

  input = each.value

  lifecycle {
    precondition {
      condition     = !(var.env == "prod" &amp;&amp; startswith(each.key, "*"))
      error_message = "Wildcard records are not allowed in prod."
    }

    precondition {
      condition     = !each.value.proxied || contains(["A", "CNAME"], each.value.type)
      error_message = "Only A and CNAME records can be proxied."
    }
  }
}</code></pre>
<pre><code class="language-hcl">output "fqdns" {
  description = "Full name of each record"
  value       = { for k, v in local.records : k =&gt; v.fqdn }
}

output "ttls" {
  description = "TTL of each record (1 = automatic)"
  value       = { for k, v in local.records : k =&gt; v.ttl }
}</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">plan -out</span><span class="lz-d">Terraform computes the plan and saves it to a binary file. Nothing is created.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">show -json</span><span class="lz-d">Turns the plan into JSON: a resource_changes list where each item has an action (create, update, delete) and the values after the change.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Assert</span><span class="lz-d">Your program (Node, jq, Go…) checks the values. If wrong it exits non-zero and CI turns red.</span></div>
</div>
<p>The first two steps, really run on the authoring machine (Terraform 1.5.7). The last line uses <code>jq</code> to pull out exactly what we want to check:</p>
<pre><code class="language-bash">terraform -chdir=dns-set init
terraform -chdir=dns-set plan -out=tfplan
terraform -chdir=dns-set show -json tfplan | jq -c '.resource_changes[] | {address, actions: .change.actions, ttl: .change.after.input.ttl}'</code></pre>
<div class="out">{"address":"terraform_data.record[&#92;"@&#92;"]","actions":["create"],"ttl":3600}
{"address":"terraform_data.record[&#92;"ssh&#92;"]","actions":["create"],"ttl":300}
{"address":"terraform_data.record[&#92;"web&#92;"]","actions":["create"],"ttl":1}</div>
<p>The <code>web</code> record (proxied) has <code>ttl</code> 1; the other two keep their own TTL. That is exactly what we want to assert. Now wrap this in a small Node test suite: each test runs <code>plan</code> with different variables, reads the JSON and asserts. A "must be rejected" test checks that <code>plan</code> <em>fails</em> with the right message. You will copy this file in "Step-by-step practice":</p>
<pre><code class="language-javascript">// plan-test.mjs — run: node plan-test.mjs &lt;module-dir&gt;
// Plans the module several times, reads "terraform show -json" and asserts.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? 'dns-set');
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'tfdata-')) };

function tf(args) {
  const r = spawnSync('terraform', [&#96;-chdir=&#36;{dir}&#96;, ...args], { encoding: 'utf8', env });
  return { ok: r.status === 0, text: &#96;&#36;{r.stdout}&#36;{r.stderr}&#96; };
}

// plan(vars) =&gt; { ok, json | error }; vars is passed as TF_VAR_* in JSON form
function plan(vars = {}) {
  const e = { ...env };
  for (const [k, v] of Object.entries(vars)) e[&#96;TF_VAR_&#36;{k}&#96;] = typeof v === 'string' ? v : JSON.stringify(v);
  const file = path.join(env.TF_DATA_DIR, 'plan.bin');
  const r = spawnSync('terraform', [&#96;-chdir=&#36;{dir}&#96;, 'plan', '-no-color', &#96;-out=&#36;{file}&#96;], { encoding: 'utf8', env: e });
  if (r.status !== 0) return { ok: false, error: &#96;&#36;{r.stdout}&#36;{r.stderr}&#96; };
  const j = spawnSync('terraform', [&#96;-chdir=&#36;{dir}&#96;, 'show', '-json', file], { encoding: 'utf8', env: e });
  return { ok: true, json: JSON.parse(j.stdout) };
}

const tests = [];
const test = (name, fn) =&gt; tests.push([name, fn]);
const assert = (cond, msg) =&gt; { if (!cond) throw new Error(msg); };
const inputOf = (p, key) =&gt; p.json.resource_changes.find((c) =&gt; c.address === &#96;terraform_data.record["&#36;{key}"]&#96;).change.after.input;

test('default plan creates 3 records', () =&gt; {
  const p = plan();
  const creates = p.json.resource_changes.filter((c) =&gt; c.change.actions.join() === 'create').length;
  assert(creates === 3, &#96;expected 3 creates, got &#36;{creates}&#96;);
});
test('proxied record gets automatic TTL (1)', () =&gt; {
  const ttl = inputOf(plan(), 'web').ttl;
  assert(ttl === 1, &#96;expected ttl 1, got &#36;{ttl}&#96;);
});
test('apex "@" has the zone name as fqdn', () =&gt; {
  const fqdn = inputOf(plan({ zone_name: 'lab.example.test' }), '@').fqdn;
  assert(fqdn === 'lab.example.test', &#96;got &#36;{fqdn}&#96;);
});
test('A record with 999.1.1.1 is rejected', () =&gt; {
  const p = plan({ records: { web: { type: 'A', content: '999.1.1.1' } } });
  assert(!p.ok &amp;&amp; p.error.includes('valid IPv4'), 'plan should fail with the IPv4 message');
});
test('wildcard record is rejected in prod but fine in dev', () =&gt; {
  const recs = { '*': { type: 'A', content: '203.0.113.10' } };
  const prod = plan({ env: 'prod', records: recs });
  const dev = plan({ env: 'dev', records: recs });
  assert(!prod.ok &amp;&amp; prod.error.includes('Wildcard'), 'prod should fail');
  assert(dev.ok, 'dev should pass');
});

tf(['init', '-no-color', '-backend=false']);
let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log(&#96;PASS  &#36;{name}&#96;); } catch (e) { failed++; console.log(&#96;FAIL  &#36;{name} -&gt; &#36;{e.message}&#96;); }
}
console.log(&#96;&#36;{tests.length - failed} passed, &#36;{failed} failed&#96;);
process.exit(failed ? 1 : 0);</code></pre>
<p>The result of one run (measured on the authoring machine: macOS arm64, Node 26.8.1, Terraform 1.5.7 — your machine will differ in timing, not in PASS/FAIL):</p>
<div class="out">$ node plan-test.mjs dns-set
PASS  default plan creates 3 records
PASS  proxied record gets automatic TTL (1)
PASS  apex "@" has the zone name as fqdn
PASS  A record with 999.1.1.1 is rejected
PASS  wildcard record is rejected in prod but fine in dev
5 passed, 0 failed
(exit code 0)</div>
<p>This is "layer 2" proper: five assertions, no token, nothing real created. One easily missed point: the "rejected" tests check <em>both sides</em> (prod is blocked, dev still passes) — if a test only checks the "block" side, a rule that blocks <em>everything</em> would also be green.</p>

<h3>Does your test really catch bugs? Plant one and see</h3>
<p>A green test is only worth something if it <em>would turn red</em> when the code is wrong. The cheapest check is to plant a deliberate bug and see whether the test complains — the technique is called mutation testing, taught for application code in the Testing course. Here we do it by hand: copy the module, delete exactly one piece of the TTL line (<code>r.proxied ? 1 : r.ttl</code> becomes <code>r.ttl</code>), and run the same suite:</p>
<div class="out">$ node plan-test.mjs dns-set-bug
PASS  default plan creates 3 records
FAIL  proxied record gets automatic TTL (1) -&gt; expected ttl 1, got 300
PASS  apex "@" has the zone name as fqdn
PASS  A record with 999.1.1.1 is rejected
PASS  wildcard record is rejected in prod but fine in dev
4 passed, 1 failed
(exit code 1)</div>
<p>The test "proxied record gets automatic TTL" turns red in exactly the right place: the planted bug is caught. If it had stayed green, you would know that test is useless and must be rewritten before you trust it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting a test you have never seen fail.</strong> A test that is green on its first run proves nothing: it may not check what you think (comparing the wrong object, an empty loop, <code>expect_failures</code> pointing at the wrong place). Always show it a real bug at least once: change a line in the module, watch it go red, put the line back.</p></div>

<h3>terraform test: the same idea, built into Terraform</h3>
<p>Writing a Node runner like the one above works on every version, but since <strong>Terraform 1.6</strong> HashiCorp ships a built-in <code>terraform test</code> command (OpenTofu has the matching <code>tofu test</code>). You write tests in HCL itself, in files ending <code>.tftest.hcl</code> (or <code>.tftest.json</code>), each test being one <code>run</code> block. Below are exactly the five assertions from above, rewritten that way:</p>
<pre><code class="language-hcl"># Needs Terraform &gt;= 1.6 (not available on the authoring machine, which has 1.5.7)
run "defaults_create_three_records" {
  command = plan

  assert {
    condition     = length(terraform_data.record) == 3
    error_message = "Expected 3 records with the default input."
  }
}

run "proxied_record_gets_automatic_ttl" {
  command = plan

  assert {
    condition     = terraform_data.record["web"].input.ttl == 1
    error_message = "A proxied record must have ttl 1 (automatic)."
  }
}

run "apex_uses_zone_name" {
  command = plan

  variables {
    zone_name = "lab.example.test"
  }

  assert {
    condition     = output.fqdns["@"] == "lab.example.test"
    error_message = "The apex record must be named after the zone."
  }
}

run "bad_ipv4_is_rejected" {
  command = plan

  variables {
    records = {
      web = { type = "A", content = "999.1.1.1" }
    }
  }

  expect_failures = [var.records]
}

run "wildcard_is_rejected_in_prod" {
  command = plan

  variables {
    env = "prod"
    records = {
      "*" = { type = "A", content = "203.0.113.10" }
    }
  }

  expect_failures = [terraform_data.record]
}</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">run "name"</span><span class="v">One test. Runs in order, top to bottom, against the configuration under test.</span></div>
<div class="kv"><span class="k">command = plan | apply</span><span class="v">The default is <code>apply</code> (builds for REAL, then destroys at the end of the file). Set <code>plan</code> to only plan: fast, creates nothing.</span></div>
<div class="kv"><span class="k">variables { … }</span><span class="v">Overrides variable values for that <code>run</code> block only (or at the top of the file, for all blocks).</span></div>
<div class="kv"><span class="k">assert { condition, error_message }</span><span class="v">An assertion. If the condition is false the test fails and prints <code>error_message</code>.</span></div>
<div class="kv"><span class="k">expect_failures = [ … ]</span><span class="v">The test <em>expects</em> that object to fail (a variable violating <code>validation</code>, a resource violating <code>precondition</code>…). Failing as expected makes the test pass.</span></div>
</div>
<p>Two version facts from the official documentation: the test framework exists from <strong>1.6.0</strong>; the ability to mock data returned by providers exists from <strong>1.7.0</strong>. The authoring machine only has 1.5.7, so <strong>I could not run <code>terraform test</code></strong>; the file above was only syntax-checked with <code>terraform fmt</code> (copied to a <code>.tf</code> extension, because <code>fmt</code> in 1.5.7 only reads <code>.tf</code>):</p>
<div class="out">$ terraform fmt -check -recursive (all .tf)

(exit code 0)

$ terraform fmt -check dns-set/tests/dns.tftest.hcl (copied to .tf)

(exit code 0)

$ terraform fmt -check cloudflare/tests/cloudflare.tftest.hcl (copied to .tf)

(exit code 0)

$ shellcheck dns-set-api/fake-api.sh

(exit code 0)</div>
<pre><code class="language-bash">terraform -chdir=dns-set init
terraform -chdir=dns-set test
terraform -chdir=dns-set test -verbose   # also prints the plan/state of each run block</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has Terraform 1.5.7, which has no <code>terraform test</code>) — on your machine you should see:</strong> Terraform lists the file <code>tests/dns.tftest.hcl</code> and each <code>run</code> block with "pass", and finally reports the total of passed/failed tests. Change <code>ttl = r.proxied ? 1 : r.ttl</code> to <code>ttl = r.ttl</code> and the block <code>proxied_record_gets_automatic_ttl</code> must report "fail" with your own <code>error_message</code>. <strong>Done when:</strong> before the edit every block passes, after the edit exactly one block fails, and the command exits non-zero.</p></div>
<p>Compared with the Node suite: <code>terraform test</code> needs no Node, understands variables and <code>expect_failures</code> natively, and with <code>command = apply</code> it destroys what it created by itself (per the documentation: it tries to destroy every resource created at the end of the test file). The Node suite works on every version and can also read the plan JSON (to count resources being deleted, for instance). Real projects often use both.</p>

<h3>Mock provider: hire a "stunt double" so you need no token</h3>
<p>The real cuongthai.com module uses <code>cloudflare_dns_record</code>. Planning or applying it needs a Cloudflare token and network. A <strong>mock provider</strong> (a fake provider, Terraform 1.7+) replaces the real Cloudflare worker with a stand-in: it accepts every request, makes no network call, fills the fields the provider would return (computed) with fake values, and you can force specific values with <code>defaults</code>. That way even <code>command = apply</code> runs without touching anything.</p>
<p>The Cloudflare module (provider version 5.30.0, as in lesson 2.5) and its test:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.7.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string
}

variable "records" {
  type = map(object({
    type    = string
    content = string
    proxied = optional(bool, false)
    ttl     = optional(number, 300)
  }))
}

resource "cloudflare_dns_record" "site" {
  for_each = var.records

  zone_id = var.zone_id
  name    = each.key == "@" ? var.zone_name : "&#36;{each.key}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = each.value.proxied ? 1 : each.value.ttl
}

output "record_ids" {
  value = { for k, r in cloudflare_dns_record.site : k =&gt; r.id }
}</code></pre>
<pre><code class="language-hcl"># Needs Terraform &gt;= 1.7 (mock_provider). No token, no network, nothing is created.
mock_provider "cloudflare" {
  mock_resource "cloudflare_dns_record" {
    defaults = {
      id = "mock-record-id"
    }
  }
}

variables {
  zone_id   = "mock-zone-id"
  zone_name = "example.test"
  records = {
    web = { type = "A", content = "203.0.113.10", proxied = true }
    ssh = { type = "A", content = "203.0.113.10" }
  }
}

run "proxied_gets_ttl_one" {
  command = apply

  assert {
    condition     = cloudflare_dns_record.site["web"].ttl == 1
    error_message = "A proxied record must have ttl 1."
  }

  assert {
    condition     = cloudflare_dns_record.site["ssh"].ttl == 300
    error_message = "A plain record keeps its own ttl."
  }

  assert {
    condition     = output.record_ids["web"] == "mock-record-id"
    error_message = "The output must carry the provider id."
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has Terraform 1.5.7 and must not download the Cloudflare provider) — on your machine you should see:</strong> run <code>terraform -chdir=cloudflare init</code> then <code>terraform -chdir=cloudflare test</code> (needs Terraform 1.7 or newer). No token needed, nothing appears in Cloudflare. <strong>Done when:</strong> the block <code>proxied_gets_ttl_one</code> reports pass; change <code>each.value.proxied ? 1 : each.value.ttl</code> to <code>each.value.ttl</code> and it reports fail. The syntax of <code>mock_provider</code>/<code>mock_resource</code>/<code>defaults</code> was checked with <code>fmt</code> above, not run.</p></div>
<p>OpenTofu also has <code>mock_provider</code>, <code>mock_resource</code> and <code>override_resource</code>; its <code>tofu test</code> page does not say from which version, so if you use OpenTofu read that page against the version you installed.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — A green mock does not mean the real API accepts it.</strong> A fake provider accepts everything. It does not know that Cloudflare rejects an odd TTL, a name that is too long, or a duplicate record. A mock proves only that <em>your logic</em> (computing TTL, joining names, conditions) is right; it does not prove the <em>provider</em> agrees. It is the same lesson as cuongthai.com on 18/08/2026, "a green build does not mean the image runs": a gate is worth exactly the scope it really tries.</p></div>

<h3>Plan green, apply red: why you still need a real build</h3>
<p>To see that gap with your own eyes, we add a "fake API" written for this lesson: a bash script that rejects any TTL from 2 to 59 (it accepts only 1 or 60 and above), called at apply time through <code>local-exec</code>. This is the rule of <em>this script</em>, not of Cloudflare or any real provider; it plays the part of "a provider with its own rule that we do not know yet":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Fake DNS API: accepts ttl = 1 (automatic) or ttl &gt;= 60, rejects the rest.
set -euo pipefail
name="$1"
ttl="$2"
if [ "$ttl" -ne 1 ] &amp;&amp; [ "$ttl" -lt 60 ]; then
  echo "API error 400 for &#36;{name}: ttl must be 1 or &gt;= 60 (got &#36;{ttl})" &gt;&amp;2
  exit 1
fi
echo "API ok: &#36;{name} ttl=&#36;{ttl}"</code></pre>
<p>Give one record a TTL of 30. None of our rules (type, IPv4, name) forbids TTL 30, so <code>plan</code> is green, and so would be every layer-2 test:</p>
<div class="out">$ terraform plan (record with ttl 30)

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.record["web"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "203.0.113.10"
          + fqdn    = "web.example.test"
          + proxied = false
          + ttl     = 30
          + type    = "A"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + fqdns = {
      + web = "web.example.test"
    }
  + ttls  = {
      + web = 30
    }
(exit code 0)</div>
<p>Only on a real apply does the "API" speak up. The output in the Node Terratest section just below (the second block) shows exactly that.</p>

<h3>Layer 3 — Build for real, then destroy: Terratest and a mini version in Node</h3>
<p><strong>Terratest</strong> is a Go library from Gruntwork for infrastructure tests: a test is a Go function run by <code>go test</code>; it calls real Terraform, reads outputs, asserts, then destroys. Because it is Go you can use loops, HTTP, SSH, anything, to check the system you just built. A test for our module:</p>
<pre><code class="language-go">package test

import (
	"strings"
	"testing"

	"github.com/gruntwork-io/terratest/modules/random"
	"github.com/gruntwork-io/terratest/modules/terraform"
	test_structure "github.com/gruntwork-io/terratest/modules/test-structure"
	"github.com/stretchr/testify/assert"
)

func TestDnsSetApplies(t *testing.T) {
	t.Parallel()

	// A unique zone name per run, so parallel runs never share a name
	zone := "tt-" + strings.ToLower(random.UniqueID()) + ".example.test"

	// A private copy of the module per run: its own terraform.tfstate and .terraform/
	moduleDir := test_structure.CopyTerraformFolderToTemp(t, "..", "dns-set")

	opts := terraform.WithDefaultRetryableErrors(t, &amp;terraform.Options{
		TerraformDir: moduleDir,
		Vars: map[string]interface{}{
			"zone_name": zone,
		},
	})

	// defer runs even when an assertion below fails
	defer terraform.Destroy(t, opts)

	terraform.InitAndApply(t, opts)

	fqdns := terraform.OutputMap(t, opts, "fqdns")
	assert.Equal(t, zone, fqdns["@"])
	assert.Equal(t, "web."+zone, fqdns["web"])
}</code></pre>
<p>Four ideas make the whole technique: a zone name with a <strong>random suffix</strong> and a <strong>temporary copy of the module folder</strong> (the random name keeps names from clashing, the temporary folder keeps state from clashing: <code>test_structure.CopyTerraformFolderToTemp</code> gives every run its own <code>terraform.tfstate</code> and <code>.terraform/</code>, whereas pointing <code>TerraformDir</code> straight at <code>../dns-set</code> would make parallel runs overwrite one shared state), <code>defer terraform.Destroy</code> placed <em>before</em> the apply (the destroy always runs, even if an assertion below fails), and <code>InitAndApply</code> followed by reading the output. The function <code>terraform.WithDefaultRetryableErrors</code> adds automatic retries for a few known transient errors. To use OpenTofu instead of Terraform set <code>TerraformBinary: "tofu"</code> in <code>terraform.Options</code> (per Terratest's Quick start page). Run it with <code>go test -v -timeout 30m</code>: Go cuts a test off after 10 minutes by default, so a real apply needs a longer limit.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Go) — on your machine you should see:</strong> inside the <code>terratest/</code> folder run <code>go mod init labflow-test</code>, <code>go mod tidy</code>, then <code>go test -v -timeout 30m</code>. Terratest calls <code>terraform init</code>, <code>apply</code>, <code>output</code>, <code>destroy</code> and prints each command; at the end <code>PASS</code>. The function and package names in the file were checked against Terratest's Go package documentation (pkg.go.dev) on the day of writing; Terratest changes quickly, so read its Quick start page for the right version and the Go version it requires. The file was not compiled here. <strong>Done when:</strong> the test PASSes and afterwards <code>terraform state list</code> in the temporary folder shows nothing.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Unique names</span><span class="lz-d">A random suffix for everything with a globally unique name (test zone, bucket).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Schedule cleanup first (defer)</span><span class="lz-d">Record "will destroy" BEFORE creating anything.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Real apply</span><span class="lz-d">Slowest, most expensive. The real provider may refuse.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert</span><span class="lz-d">Read outputs, call the service you just built.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Destroy + sweep litter</span><span class="lz-d">Destroy in every case; keep a sweeper in case the whole process dies.</span></div>
</div>
<p>Since the authoring machine has no Go, I wrote the same procedure in Node (<code>apply-test.mjs</code>, printed in full in "Step-by-step practice") and ran it with real Terraform. It builds a copy of the module in a temporary folder with a random name, really applies, asserts, and destroys in a <code>finally</code> block. Two runs: the normal module, and the module with the "fake API" and a record with TTL 30:</p>
<div class="out">$ node apply-test.mjs ok dns-set RUNS
workdir run-ddf7d7, zone tt-ddf7d7.example.test
init     25 ms
apply    61 ms exit 0
assert   apex fqdn is the zone name: PASS
destroy  56 ms exit 0, resources left: 0
(exit code 0)

$ node apply-test.mjs api dns-set-api RUNS
workdir run-f9e98a, zone tt-f9e98a.example.test
init     26 ms
apply    147 ms exit 1
API error 400 for web.tt-f9e98a.example.test: ttl must be 1 or &gt;= 60 (got 30)
destroy  44 ms exit 0, resources left: 0
(exit code 1)</div>
<p>First run: apply, assertion PASS, destroy, 0 resources left. Second run: apply is refused by the "API" (the script's exact error line), yet the <code>finally</code> block still destroys and cleans up — that is why <code>defer</code> goes first. The milliseconds here are tiny because <code>terraform_data</code> calls nobody; with a real provider the time is usually considerably longer. This is one run on the authoring machine; yours will differ.</p>

<h3>Ephemeral environments: where tests are allowed to make a mess</h3>
<p>Building for real means building somewhere. The rule: an <strong>ephemeral environment</strong> is a place born to be thrown away, isolated from production at every level.</p>
<table>
<thead><tr><th>What to isolate</th><th>How</th><th>If you forget</th></tr></thead>
<tbody>
<tr><td>Account / zone / project</td><td>A separate account or zone only for testing, narrow-scope tokens valid only there</td><td>A test edits production by mistake</td></tr>
<tr><td>Resource names</td><td>A random suffix on every run</td><td>Parallel runs trample each other; global name clashes</td></tr>
<tr><td>State</td><td>One state per run (temporary folder, or a separate state key) — see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a></td><td>Two runs write the same state and destroy each other's resources</td></tr>
<tr><td>Lifetime</td><td>Tag every test resource with an "expires at…" label</td><td>The sweeper cannot tell which ones it may delete</td></tr>
<tr><td>Cost ceiling</td><td>A separate budget/quota on the test account</td><td>One leaked run keeps going</td></tr>
</tbody></table>
<p>Now the case of a test dying halfway: a cancelled CI job, a power cut, a killed process — the <code>finally</code> block never gets to run. Here we simulate exactly that (the program exits right after apply) and then let a <strong>sweeper</strong> run afterwards, finding every test folder whose state still holds resources and destroying them:</p>
<div class="out">$ node apply-test.mjs crash dns-set RUNS
workdir run-c2bfde, zone tt-c2bfde.example.test
init     27 ms
apply    53 ms exit 0
assert   apex fqdn is the zone name: PASS
simulated crash: process dies before destroy (like a killed CI job)
(exit code 2)

$ node apply-test.mjs sweep dns-set RUNS
sweeper: run-c2bfde still holds 3 resources -&gt; destroy
sweeper: destroy exit 0, resources left: 0
(exit code 0)</div>
<p>The test died (exit code 2) leaving three resources; the sweeper found and destroyed them. In a real cloud the sweeper does the same job but looks for the <em>expiry label</em> in the test account and runs on a schedule (every night, say), because the state of the dead run may have no owner left.</p>
<div class="callout danger"><p><strong>A real cuongthai.com incident — 10/10/2026.</strong> Running tests/dev on a personal machine with the real R2 keys left test litter in the production bucket (98 files cleaned by hand), and an automated run sent a real report email outwards. The fix: a storage and email "sandbox" whenever not in production, mandatory and automatic for tests. For IaC this means tests must <strong>never</strong> hold production's keys: separate token, separate zone, separate bucket.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Pointing layer-3 tests at the real zone/account "to be quick".</strong> A test's <code>destroy</code> removes exactly what the test's state knows about, but one wrong variable (forgetting to set <code>zone_name</code> and using a default that is the real zone) is enough for the test to <em>edit</em> production. Put a guard in the test module itself: lesson 2.5 did this with a <code>zone_name</code> variable that refuses the production zone's name.</p></div>

<h3>Cost and time: calculate before you switch it on</h3>
<p>The higher the layer, the more it costs in both money and waiting time, so you need to know how much <em>before</em> attaching it to every pull request. This is a back-of-the-envelope estimate, not a price list: every input below is an <strong>assumption I picked for the example</strong>, and you replace it with your own numbers by passing arguments to the script. Formula: money = price per hour × (minutes alive ÷ 60) × number of runs.</p>
<pre><code class="language-javascript">// cost.mjs — back-of-the-envelope for ephemeral test environments.
// run: node cost.mjs [usdPerHour] [minutesAlive] [runsPerPr] [prsPerWeek] [leakHours]
// Every default below is an ASSUMPTION chosen for the example, not a real price list.
const [usdPerHour = 0.02, minutesAlive = 12, runsPerPr = 3, prsPerWeek = 15, leakHours = 72] = process.argv.slice(2).map(Number);

const perRun = usdPerHour * (minutesAlive / 60);
const perWeek = perRun * runsPerPr * prsPerWeek;
const oneLeak = usdPerHour * leakHours;
const waitMinutesPerWeek = minutesAlive * runsPerPr * prsPerWeek;

console.log('ASSUMPTIONS (edit them): ' + JSON.stringify({ usdPerHour, minutesAlive, runsPerPr, prsPerWeek, leakHours }));
console.log(&#96;one test run alive for &#36;{minutesAlive} min costs   &#36;{perRun.toFixed(4)} USD&#96;);
console.log(&#96;&#36;{runsPerPr} runs x &#36;{prsPerWeek} PRs per week costs      &#36;{perWeek.toFixed(2)} USD&#96;);
console.log(&#96;one leaked environment for &#36;{leakHours} h costs &#36;{oneLeak.toFixed(2)} USD&#96;);
console.log(&#96;leak / one run = &#36;{(oneLeak / perRun).toFixed(0)}x&#96;);
console.log(&#96;people-time waiting on CI per week: &#36;{(waitMinutesPerWeek / 60).toFixed(1)} h (if runs were serial)&#96;);</code></pre>
<div class="out">$ node cost.mjs
ASSUMPTIONS (edit them): {"usdPerHour":0.02,"minutesAlive":12,"runsPerPr":3,"prsPerWeek":15,"leakHours":72}
one test run alive for 12 min costs   0.0040 USD
3 runs x 15 PRs per week costs      0.18 USD
one leaked environment for 72 h costs 1.44 USD
leak / one run = 360x
people-time waiting on CI per week: 9.0 h (if runs were serial)
(exit code 0)

$ node cost.mjs 0.05 20 4 10 48
ASSUMPTIONS (edit them): {"usdPerHour":0.05,"minutesAlive":20,"runsPerPr":4,"prsPerWeek":10,"leakHours":48}
one test run alive for 20 min costs   0.0167 USD
4 runs x 10 PRs per week costs      0.67 USD
one leaked environment for 48 h costs 2.40 USD
leak / one run = 144x
people-time waiting on CI per week: 13.3 h (if runs were serial)
(exit code 0)</div>
<p>Two takeaways that hold for any set of numbers you try. First, <strong>the money for correct testing is usually small</strong>; the real cost is the time people wait on CI and the <strong>leaks</strong>: one environment that was never destroyed costs many times a normal run (360 times with the default numbers). Second, that is why the sweeper and the expiry labels are not "nice to have": they keep the bill from growing. A pragmatic rule: layer 2 runs on every pull request; layer 3 runs when the module changes (filtered by path), on a nightly schedule, or when a label is added; run in parallel but with a cap on the number of runs.</p>
<table>
<thead><tr><th>Layer</th><th>Token needed?</th><th>Speed</th><th>Catches</th><th>Misses</th></tr></thead>
<tbody>
<tr><td>1 · Static (fmt/validate/tflint)</td><td>No</td><td>Fastest</td><td>Syntax, references, conventions</td><td>Every error about values and behaviour</td></tr>
<tr><td>2 · Plan / fake provider</td><td>No</td><td>Fast</td><td>Your logic: names, TTL, conditions, input rules</td><td>The provider refusing or interpreting differently</td></tr>
<tr><td>3 · Build for real, destroy</td><td>Yes (narrow scope)</td><td>Slow, costs money</td><td>The real provider accepts the configuration; real outputs are usable</td><td>Anything outside the scenario you wrote; real load</td></tr>
<tr><td>4 · Post-deploy smoke</td><td>Usually no</td><td>Fast but already production</td><td>The running system answers correctly</td><td>Errors that only appear with real load or data</td></tr>
</tbody></table>

<h3>What is worth testing</h3>
<p>There are two ways to get this wrong: testing nothing, and testing everything. Every test costs maintenance; each one must <em>answer a question worth asking</em>. A usable filter:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Test: your own logic</span><span class="v">Expressions, <code>for_each</code>, conditions, name joining, defaults. This is where <em>you</em> are wrong; layer 2 catches it cheaply.</span></div>
<div class="kv"><span class="k">Test: the module's contract</span><span class="v">Which outputs exist, of what type, which variables are rejected. The module's users (including you in three months) rely on it. Change the contract and the test goes red, as intended.</span></div>
<div class="kv"><span class="k">Test: what causes big damage</span><span class="v">"No resource labelled prod may be deleted", "no port opened to the world". The consequence is big, so it deserves a layer-3 test, or a policy rule (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4</a>).</span></div>
<div class="kv"><span class="k">DO NOT test: provider behaviour</span><span class="v">Do not write a test just to prove Cloudflare can create a record: that is their job. You only need to know <em>your configuration</em> is accepted by them (one layer-3 run is enough).</span></div>
<div class="kv"><span class="k">DO NOT test: one-line configuration</span><span class="v">A single <code>cloudflare_dns_record</code> with literal values needs only <code>plan</code> plus a reviewer; a test would just repeat the same line.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A test that copies the configuration.</strong> A test <code>assert ttl == 300</code> for the line <code>ttl = 300</code> catches nothing except you editing that line (and then having to edit the test too). A test has value when it asserts a <em>rule</em> ("proxied means TTL is 1"), not when it copies a <em>value</em>.</p></div>

<h3>Attacker's corner and limits: what tests stop, and what they do not</h3>
<ul>
<li><strong>They stop:</strong> logic errors in the module, bad input rules, regressions (someone edits the module and breaks old behaviour), and — at layer 3 — the provider refusing a configuration.</li>
<li><strong>They do not stop: one wrong command in the hands of someone with the permission.</strong> The S3 us-east-1 incident of February 2017: one command with a mistyped parameter removed more servers than intended; read <a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's official post-incident summary</a> to see what they say. A module test would not have saved this; what helps is a guard on the <em>plan</em> (for example asserting "number of resources deleted ≤ N", lesson 10.4) and narrow permissions.</li>
<li><strong>Not rehearsed = not known.</strong> GitLab.com on 31/01/2017 lost data because of a deletion on the primary server and several backup mechanisms did not work as people assumed (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">the post-incident report</a>); the Deploy VPS course taught that the only real test is an actual restore (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">lesson 10.4</a>). Infrastructure is the same: "rebuild from zero, timed" (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">12.4</a>) is the biggest layer-3 test of the whole course.</li>
<li><strong>The test's own supply-chain exposure:</strong> layer-3 tests hold a token. Give CI a narrow-scope token valid only in the test environment (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>).</li>
</ul>

<h3>For cuongthai.com: when it is worth doing</h3>
<p>Today cuongthai.com has just one infrastructure test gate, at the top layer: the <strong>post-deploy smoke test</strong> (call the core GET routes; any route returning 404 makes the deploy count as broken) — born after the incident of 02/07/2026. That is layer 4 and it is in the right place. No Terraform yet ⇒ nothing to test at layers 2–3.</p>
<p>When you move Cloudflare DNS into Terraform (chapters 2–3), a module of a few lines needs only <code>plan</code> plus a review; do not write tests for show. It becomes worth testing when it has <em>logic</em> (computing TTL, <code>for_each</code> across environments) or when <em>many people/repos</em> share it. One VPS and one <code>deploy-nha.sh</code> script is still enough if infrastructure rarely changes; the machinery in this lesson starts to pay off when you worry "does changing this module break something elsewhere".</p>

<h3>Step-by-step practice (reproducible on your machine)</h3>
<p>You need: Terraform (or OpenTofu) installed in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1</a>, Node 22+, and <code>jq</code> (optional). No token or cloud account needed.</p>
<ol>
<li>Create the folder <code>kiem-thu/dns-set/</code> and save the three files <code>variables.tf</code>, <code>main.tf</code>, <code>outputs.tf</code> from the "Layer 2" section (a fourth file <code>versions.tf</code> holds just <code>terraform { required_version = "&gt;= 1.5.0" }</code>). Save <code>plan-test.mjs</code> into <code>kiem-thu/</code>.</li>
<li>Run <code>terraform -chdir=dns-set init</code> then <code>node plan-test.mjs dns-set</code>. You should see five PASS lines and "5 passed, 0 failed".</li>
<li>Plant a bug: in <code>main.tf</code> change <code>ttl  = r.proxied ? 1 : r.ttl</code> to <code>ttl  = r.ttl</code> and run again. You should see exactly one FAIL line and exit code 1. Put the original line back.</li>
<li>Save the file below as <code>kiem-thu/apply-test.mjs</code>, then run <code>mkdir runs</code> and <code>node apply-test.mjs ok dns-set runs</code>. You should see apply, PASS, destroy, "resources left: 0". Try <code>crash</code> then <code>sweep</code> to watch the sweeper clean up the litter.</li>
</ol>
<pre><code class="language-javascript">// apply-test.mjs — a tiny "Terratest in Node": really apply, assert, always destroy.
// run: node apply-test.mjs &lt;ok|api|crash|sweep&gt; &lt;module-dir&gt; &lt;base-dir&gt;
// (base-dir must exist; sweep ignores module-dir)
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2];
const moduleDir = path.resolve(process.argv[3]);
const base = path.resolve(process.argv[4]);
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const tf = (cwd, args, extra = {}) =&gt; spawnSync('terraform', args, { cwd, encoding: 'utf8', env: { ...env, ...extra } });
const ms = (t0) =&gt; &#96;&#36;{Math.round(performance.now() - t0)} ms&#96;;
const stateCount = (d) =&gt; tf(d, ['state', 'list']).stdout.split('&#92;n').filter(Boolean).length;

if (mode === 'sweep') {
  // Sweeper: destroy every leftover workdir that still has resources in its state
  for (const name of fs.readdirSync(base)) {
    const d = path.join(base, name);
    if (!fs.existsSync(path.join(d, 'terraform.tfstate'))) continue;
    const n = stateCount(d);
    if (n === 0) continue;
    console.log(&#96;sweeper: &#36;{name} still holds &#36;{n} resources -&gt; destroy&#96;);
    const r = tf(d, ['destroy', '-auto-approve', '-no-color']);
    console.log(&#96;sweeper: destroy exit &#36;{r.status}, resources left: &#36;{stateCount(d)}&#96;);
  }
  process.exit(0);
}

const id = crypto.randomBytes(3).toString('hex');
const work = path.join(base, &#96;run-&#36;{id}&#96;);
fs.cpSync(moduleDir, work, { recursive: true, filter: (s) =&gt; !s.includes('.terraform') });
const zone = &#96;tt-&#36;{id}.example.test&#96;;
console.log(&#96;workdir run-&#36;{id}, zone &#36;{zone}&#96;);

let t0 = performance.now();
tf(work, ['init', '-no-color']);
console.log(&#96;init     &#36;{ms(t0)}&#96;);

const vars = { TF_VAR_zone_name: zone };
if (mode === 'api') vars.TF_VAR_records = JSON.stringify({ web: { type: 'A', content: '203.0.113.10', ttl: 30 } });

let failed = false;
try {
  t0 = performance.now();
  const a = tf(work, ['apply', '-auto-approve', '-no-color'], vars);
  console.log(&#96;apply    &#36;{ms(t0)} exit &#36;{a.status}&#96;);
  if (a.status !== 0) {
    failed = true;
    console.log(a.stderr.replace(/&#92;s+/g, ' ').match(/API error 400.*?&#92;(got &#92;d+&#92;)/)?.[0] ?? a.stderr);
  } else {
    const out = JSON.parse(tf(work, ['output', '-json'], vars).stdout);
    const ok = out.fqdns.value['@'] === zone;
    console.log(&#96;assert   apex fqdn is the zone name: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
    failed = !ok;
  }
  if (mode === 'crash') {
    console.log('simulated crash: process dies before destroy (like a killed CI job)');
    process.exit(2);
  }
} finally {
  t0 = performance.now();
  const d = tf(work, ['destroy', '-auto-approve', '-no-color'], vars);
  console.log(&#96;destroy  &#36;{ms(t0)} exit &#36;{d.status}, resources left: &#36;{stateCount(work)}&#96;);
}
process.exit(failed ? 1 : 0);</code></pre>
<p>If your Terraform is 1.6 or newer, also add <code>dns-set/tests/dns.tftest.hcl</code> from above and run <code>terraform -chdir=dns-set test</code> (see the "Not run in this lesson" callout in the <code>terraform test</code> section).</p>

<h3>How it works at a company</h3>
<p>On an outsourcing project an intern DevOps often spends the first week inheriting a Terraform repo someone else wrote. A good first move: open the module's <code>tests/</code> or <code>test/</code> folder before editing anything — it is a living "description of behaviour". Common conventions: every change goes through a pull request; CI runs static checks and layer-2 tests on every PR, with the <code>plan</code> attached for the reviewer; layer-3 tests run in a separate test account (on a schedule or when a label is added), with resources tagged with an expiry and a sweeper running every night; shared modules are versioned and the tests are part of releasing them. Ask before running layer-3 tests on your own machine: which credentials they need, which account, and who pays. Never use production keys to "just try it quickly".</p>

<h3>Interview questions you will get</h3>
<p><strong>1. (Intern/fresher) "How do you know a Terraform change will not break anything before applying it?"</strong></p>
<p><em>Model answer:</em> run fmt/validate, read the <code>plan</code> (it says what will be added/changed/deleted), have someone else review the plan in the pull request; if there are tests, CI runs them. <em>Follow-up:</em> "Is the plan enough?" — no: values known only after apply and the provider refusing something are invisible to plan. <em>Common mistake:</em> saying "a green plan means it is safe".</p>
<p><strong>2. (Intern/fresher) "What is terraform test for? How is it different from running plan by hand?"</strong></p>
<p><em>Model:</em> you write tests in HCL (<code>run</code>, <code>assert</code>), run automatically and repeatably; <code>command = plan</code> only plans, <code>apply</code> builds for real then destroys. <em>Follow-up:</em> "Which version?" — from 1.6, mocks from 1.7. <em>Mistake:</em> forgetting that the default is <code>apply</code>, which can create real resources.</p>
<p><strong>3. (1–2 years) "What does a mock provider give you, and what are its limits?"</strong></p>
<p><em>Model:</em> logic tests with no token, fast, free; but a fake provider accepts everything so it cannot catch the real API refusing. <em>Follow-up:</em> "How do you make up for it?" — a few layer-3 tests in a throwaway environment for the important paths. <em>Mistake:</em> believing a green mock test proves it works.</p>
<p><strong>4. (3+ years) "Design a test strategy for a module shared by many repos."</strong></p>
<p><em>Model:</em> the pyramid: static and layer 2 on every PR; layer 3 when the module changes or nightly, in a test account with random names, expiry labels, a sweeper and a budget; contract tests (outputs/variables); a versioned module so users upgrade deliberately. <em>Follow-up:</em> "Cost and flaky tests?" — measure time, run in parallel with a cap, bounded retries, isolated state. <em>Mistake:</em> running every real test on every PR and then having it switched off for being slow.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do the four steps in "Step-by-step practice" until you see "5 passed, 0 failed".</li>
<li>Add a sixth test to <code>plan-test.mjs</code>: a record of type <code>MX</code> is rejected (the <code>validation</code> rule only allows A, CNAME, TXT). Run it and see it green.</li>
<li>Plant a bug: change the type rule to allow MX. Does the sixth test go red? If not, fix the test until it does.</li>
<li>Run <code>node apply-test.mjs crash dns-set runs</code> then <code>sweep</code>; afterwards <code>terraform -chdir=runs/&lt;folder&gt; state list</code> (use the folder name from the output) and confirm it is empty.</li>
<li>Run <code>node cost.mjs</code> with your own numbers (price per hour, minutes, runs) and write down: how many times more expensive is one leaked run than a normal one?</li>
</ol>
<p><strong>Done when:</strong> you have a test that went red because of a bug you planted yourself, a test folder that was swept clean (empty state), and one line recording the "leak / normal" ratio computed from your own numbers.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">terraform test</span><span class="v">The command, available since Terraform 1.6, that runs the <code>run</code> blocks in <code>.tftest.hcl</code> files.</span></div>
<div class="kv"><span class="k">assert</span><span class="v">A condition that must hold; if false the test fails and prints an error message.</span></div>
<div class="kv"><span class="k">mock provider</span><span class="v">A stand-in for the real provider: no network, fills in fake values (Terraform 1.7+).</span></div>
<div class="kv"><span class="k">Terratest</span><span class="v">A Go library that builds real infrastructure, asserts and destroys inside one <code>go test</code>.</span></div>
<div class="kv"><span class="k">ephemeral environment</span><span class="v">An environment made to be tried and thrown away, isolated from production.</span></div>
<div class="kv"><span class="k">sweeper</span><span class="v">A periodic job that finds and destroys leftover test resources.</span></div>
<div class="kv"><span class="k">mutation test</span><span class="v">Planting a deliberate bug to see whether the tests go red.</span></div>
<div class="kv"><span class="k">smoke test</span><span class="v">A quick call to the running system to learn "is it alive".</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Infrastructure tests come in layers: static, plan/fake provider, build-for-real-then-destroy, post-deploy smoke; many at the bottom, few at the top.</li>
<li><code>plan</code> exports JSON and you assert on it; <code>terraform test</code> (1.6+) and mock providers (1.7+) do the same inside HCL.</li>
<li>A green test cannot be trusted until you have seen it go red because of a planted bug.</li>
<li>Mocks and a green plan do not prove the real API accepts it; you need a few real builds, in a throwaway environment with random names, expiry labels, narrow tokens and a sweeper.</li>
<li>A leak costs more than a correct run: calculate cost and time up front with your own assumptions.</li>
<li>Test logic and contracts, not provider behaviour or a copy of the configuration.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/tests" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Tests</span><span class="lc-sub">The official page on .tftest.hcl files, run blocks, assert, expect_failures and mocks.</span></span>
</a>
<a class="link-card" href="https://terratest.gruntwork.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Terratest — documentation</span><span class="lc-sub">Quick start, test timeouts and how to choose OpenTofu.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/cli/commands/test/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenTofu — the tofu test command</span><span class="lc-sub">The same idea as terraform test; read it for OpenTofu's flags and mock syntax.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS — summary of the S3 incident, February 2017</span><span class="lc-sub">One command with a wrong parameter caused a big outage: why module tests are not enough.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Kiểm thử, bảo mật và chính sách cho IaC</span>
<h2>Kiểm thử Terraform: thử trên bản nháp trước, dựng thật rồi huỷ sau, và chọn đúng thứ để thử</h2>
<p class="lead">Bài 10.1 chỉ <em>đọc</em> tệp. Bài này bắt đầu <em>chạy</em> nó: đọc kế hoạch (<code>plan</code>) bằng máy để khẳng định "ba bản ghi, TTL đúng"; viết bài test bằng <code>terraform test</code> với nhà cung cấp giả (mock provider); rồi dựng hạ tầng thật trong môi trường tạm bằng Terratest và huỷ ngay. Bạn sẽ thấy tận mắt một bài test bắt được lỗi cài sẵn, một kế hoạch xanh nhưng apply đỏ, một lượt test chết giữa chừng để lại rác — và học cách chọn thứ nào đáng test, thứ nào không.</p>

<h3>Test hạ tầng khó ở đâu</h3>
<p>Test một hàm JavaScript thì rẻ: gọi hàm, so kết quả, vài mili-giây, hỏng thì chạy lại. Hạ tầng thì khác ba điều. <strong>Chậm</strong>: tạo máy ảo, bản ghi DNS, bucket là gọi API của nhà cung cấp, chờ nó xong. <strong>Tốn tiền</strong>: tài nguyên thật sống bao lâu thì tính tiền bấy lâu. <strong>Không hoàn tác sạch</strong>: test chết giữa chừng thì tài nguyên vẫn nằm đó. Liên tưởng: thử một công thức nấu ăn. Đọc công thức xem có thiếu bước (bài 10.1) thì miễn phí; nấu thử bằng nguyên liệu giả (mock) thì rẻ; nấu thật cho cả nhà ăn thử thì tốn nguyên liệu và công dọn bếp.</p>
<p>Vì vậy người ta xếp test hạ tầng thành các tầng, rẻ và nhanh ở dưới, thật và đắt ở trên, và chạy nhiều ở dưới, ít ở trên.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap">Kiểm thử — Kim tự tháp test</a>: nhiều test nhanh ở đáy, ít test chậm ở đỉnh. Và ở <a href="/courses/testing/learn?lessonSlug=tst-3-3-qua-da">Khi mock làm test vô giá trị</a>: đồ giả quá đà thì test xanh mà chẳng chứng minh gì. Cả hai ý áp nguyên cho hạ tầng; bài này chỉ đổi "hàm" thành "tài nguyên" và "mock" thành "provider giả".</p></div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Kiểm sau deploy (smoke)</span><span class="lz-v">Gọi thử hệ thống đang chạy thật. Ít, nhanh, nhưng đã là production. cuongthai.com đã có cửa này ở deploy-nha.sh.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Dựng thật rồi huỷ (Terratest, terraform test apply)</span><span class="lz-v">Apply thật vào môi trường tạm, khẳng định, destroy. Chậm, tốn tiền, nhưng là bằng chứng duy nhất rằng API thật chịu cấu hình này.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Kiểm kế hoạch / provider giả</span><span class="lz-v">Chạy plan (hoặc apply lên provider giả), khẳng định giá trị trong kế hoạch. Giây, không token, không tiền. Bài này phần lớn nằm ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Kiểm tĩnh</span><span class="lz-v">fmt, validate, tflint (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1</a>). Không chạy gì, rẻ nhất.</span></div>
</div>

<h3>Tầng 2 — Kiểm kế hoạch: đọc "bảng dự toán" bằng máy</h3>
<p>Nhắc lại: <code>plan</code> là bảng dự toán trước khi thợ đục tường — nó cho biết Terraform <em>định</em> làm gì mà chưa làm. Tin tốt: bảng dự toán có thể xuất ra JSON (<code>terraform show -json</code>), và một chương trình đọc JSON rồi khẳng định (assert) "TTL của bản ghi proxied phải là 1" thì đó đã là một bài test. Không cần cài thêm gì, chạy được ở mọi phiên bản Terraform, kể cả bản 1.5.7 của máy soạn bài này.</p>
<p>Để có cái mà test, ta dùng một mô-đun nhỏ bám cuongthai.com: nhận danh sách bản ghi DNS, tính tên đầy đủ (<code>fqdn</code>), ép TTL = 1 (tự động, theo quy ước Cloudflare đã học ở bài 2.5) khi bản ghi đi qua proxy, và chặn vài kiểu nhập sai. Nó dùng <code>terraform_data</code> thay cho bản ghi thật nên chạy được trên máy bạn không cần token; ở dưới có bản Cloudflare thật để in.</p>
<p>Biến (kèm hai luật kiểm giá trị <code>validation</code> đã học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">bài 3.1</a>):</p>
<pre><code class="language-hcl">variable "zone_name" {
  description = "Domain name of the test zone"
  type        = string
  default     = "example.test"
}

variable "env" {
  description = "Environment: dev or prod"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env must be dev or prod."
  }
}

variable "records" {
  description = "DNS records: name =&gt; settings"
  type = map(object({
    type    = string
    content = string
    proxied = optional(bool, false)
    ttl     = optional(number, 300)
  }))
  default = {
    "web" = { type = "A", content = "203.0.113.10", proxied = true }
    "ssh" = { type = "A", content = "203.0.113.10" }
    "@"   = { type = "TXT", content = "v=spf1 -all", ttl = 3600 }
  }

  validation {
    condition     = alltrue([for r in values(var.records) : contains(["A", "CNAME", "TXT"], r.type)])
    error_message = "Record type must be A, CNAME or TXT."
  }

  validation {
    condition = alltrue([
      for r in values(var.records) :
      r.type != "A" || (can(regex("^[0-9.]+$", r.content)) &amp;&amp; can(cidrhost("&#36;{r.content}/32", 0)))
    ])
    error_message = "An A record needs a valid IPv4 address as content."
  }
}</code></pre>
<p>Logic chính. Hai khối <code>precondition</code> là "điều kiện phải đúng trước khi tạo": luật nào cần nhìn <em>hai biến cùng lúc</em> (<code>env</code> và tên bản ghi) thì đặt ở đây, vì ở Terraform 1.5.7 khối <code>validation</code> của một biến chỉ được nhìn chính biến đó. (Từ Terraform 1.9, <code>validation</code> được tham chiếu biến khác nên luật này có thể đặt ở đó; ta dùng <code>precondition</code> vì mô-đun còn phải chạy được trên 1.5 — cũng là lý do <code>versions.tf</code> ghi <code>&gt;= 1.5.0</code>.)</p>
<pre><code class="language-hcl">locals {
  records = {
    for name, r in var.records : name =&gt; merge(r, {
      fqdn = name == "@" ? var.zone_name : "&#36;{name}.&#36;{var.zone_name}"
      ttl  = r.proxied ? 1 : r.ttl
    })
  }
}

resource "terraform_data" "record" {
  for_each = local.records

  input = each.value

  lifecycle {
    precondition {
      condition     = !(var.env == "prod" &amp;&amp; startswith(each.key, "*"))
      error_message = "Wildcard records are not allowed in prod."
    }

    precondition {
      condition     = !each.value.proxied || contains(["A", "CNAME"], each.value.type)
      error_message = "Only A and CNAME records can be proxied."
    }
  }
}</code></pre>
<pre><code class="language-hcl">output "fqdns" {
  description = "Full name of each record"
  value       = { for k, v in local.records : k =&gt; v.fqdn }
}

output "ttls" {
  description = "TTL of each record (1 = automatic)"
  value       = { for k, v in local.records : k =&gt; v.ttl }
}</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">plan -out</span><span class="lz-d">Terraform tính kế hoạch và lưu vào tệp nhị phân. Chưa tạo gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">show -json</span><span class="lz-d">Đổi kế hoạch thành JSON: danh sách resource_changes, mỗi mục có hành động (create, update, delete) và giá trị sau thay đổi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khẳng định</span><span class="lz-d">Chương trình của bạn (Node, jq, Go…) kiểm giá trị. Sai thì thoát mã khác 0 và CI đỏ.</span></div>
</div>
<p>Hai bước đầu, chạy thật trên máy soạn (Terraform 1.5.7). Dòng cuối dùng <code>jq</code> rút từ JSON đúng thứ ta muốn kiểm:</p>
<pre><code class="language-bash">terraform -chdir=dns-set init
terraform -chdir=dns-set plan -out=tfplan
terraform -chdir=dns-set show -json tfplan | jq -c '.resource_changes[] | {address, actions: .change.actions, ttl: .change.after.input.ttl}'</code></pre>
<div class="out">{"address":"terraform_data.record[&#92;"@&#92;"]","actions":["create"],"ttl":3600}
{"address":"terraform_data.record[&#92;"ssh&#92;"]","actions":["create"],"ttl":300}
{"address":"terraform_data.record[&#92;"web&#92;"]","actions":["create"],"ttl":1}</div>
<p>Bản ghi <code>web</code> (proxied) có <code>ttl</code> bằng 1, hai bản kia giữ TTL riêng. Đó chính là điều ta muốn khẳng định. Giờ gói việc này vào một bộ test nhỏ viết bằng Node: mỗi test chạy <code>plan</code> với một bộ biến khác nhau, đọc JSON, khẳng định. Test "phải bị từ chối" kiểm rằng <code>plan</code> <em>thất bại</em> và thông báo lỗi đúng câu. Tệp này bạn sẽ chép nguyên ở phần "Chạy thử từng bước":</p>
<pre><code class="language-javascript">// plan-test.mjs — run: node plan-test.mjs &lt;module-dir&gt;
// Lập kế hoạch cho mô-đun nhiều lần, đọc "terraform show -json" rồi khẳng định.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? 'dns-set');
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'tfdata-')) };

function tf(args) {
  const r = spawnSync('terraform', [&#96;-chdir=&#36;{dir}&#96;, ...args], { encoding: 'utf8', env });
  return { ok: r.status === 0, text: &#96;&#36;{r.stdout}&#36;{r.stderr}&#96; };
}

// plan(vars) =&gt; { ok, json | error }; vars is passed as TF_VAR_* in JSON form
function plan(vars = {}) {
  const e = { ...env };
  for (const [k, v] of Object.entries(vars)) e[&#96;TF_VAR_&#36;{k}&#96;] = typeof v === 'string' ? v : JSON.stringify(v);
  const file = path.join(env.TF_DATA_DIR, 'plan.bin');
  const r = spawnSync('terraform', [&#96;-chdir=&#36;{dir}&#96;, 'plan', '-no-color', &#96;-out=&#36;{file}&#96;], { encoding: 'utf8', env: e });
  if (r.status !== 0) return { ok: false, error: &#96;&#36;{r.stdout}&#36;{r.stderr}&#96; };
  const j = spawnSync('terraform', [&#96;-chdir=&#36;{dir}&#96;, 'show', '-json', file], { encoding: 'utf8', env: e });
  return { ok: true, json: JSON.parse(j.stdout) };
}

const tests = [];
const test = (name, fn) =&gt; tests.push([name, fn]);
const assert = (cond, msg) =&gt; { if (!cond) throw new Error(msg); };
const inputOf = (p, key) =&gt; p.json.resource_changes.find((c) =&gt; c.address === &#96;terraform_data.record["&#36;{key}"]&#96;).change.after.input;

test('default plan creates 3 records', () =&gt; {
  const p = plan();
  const creates = p.json.resource_changes.filter((c) =&gt; c.change.actions.join() === 'create').length;
  assert(creates === 3, &#96;expected 3 creates, got &#36;{creates}&#96;);
});
test('proxied record gets automatic TTL (1)', () =&gt; {
  const ttl = inputOf(plan(), 'web').ttl;
  assert(ttl === 1, &#96;expected ttl 1, got &#36;{ttl}&#96;);
});
test('apex "@" has the zone name as fqdn', () =&gt; {
  const fqdn = inputOf(plan({ zone_name: 'lab.example.test' }), '@').fqdn;
  assert(fqdn === 'lab.example.test', &#96;got &#36;{fqdn}&#96;);
});
test('A record with 999.1.1.1 is rejected', () =&gt; {
  const p = plan({ records: { web: { type: 'A', content: '999.1.1.1' } } });
  assert(!p.ok &amp;&amp; p.error.includes('valid IPv4'), 'plan should fail with the IPv4 message');
});
test('wildcard record is rejected in prod but fine in dev', () =&gt; {
  const recs = { '*': { type: 'A', content: '203.0.113.10' } };
  const prod = plan({ env: 'prod', records: recs });
  const dev = plan({ env: 'dev', records: recs });
  assert(!prod.ok &amp;&amp; prod.error.includes('Wildcard'), 'prod should fail');
  assert(dev.ok, 'dev should pass');
});

tf(['init', '-no-color', '-backend=false']);
let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log(&#96;PASS  &#36;{name}&#96;); } catch (e) { failed++; console.log(&#96;FAIL  &#36;{name} -&gt; &#36;{e.message}&#96;); }
}
console.log(&#96;&#36;{tests.length - failed} passed, &#36;{failed} failed&#96;);
process.exit(failed ? 1 : 0);</code></pre>
<p>Kết quả một lần chạy (đo trên máy soạn: macOS arm64, Node 26.8.1, Terraform 1.5.7 — máy bạn sẽ khác về thời gian, không khác về PASS/FAIL):</p>
<div class="out">$ node plan-test.mjs dns-set
PASS  default plan creates 3 records
PASS  proxied record gets automatic TTL (1)
PASS  apex "@" has the zone name as fqdn
PASS  A record with 999.1.1.1 is rejected
PASS  wildcard record is rejected in prod but fine in dev
5 passed, 0 failed
(exit code 0)</div>
<p>Đây là "tầng 2" đúng nghĩa: năm khẳng định, không token, không tạo gì thật. Lưu ý một điều dễ bỏ qua: các test "bị từ chối" kiểm cả <em>hai phía</em> (prod bị chặn, dev vẫn qua) — test chỉ kiểm phía "chặn" thì một luật chặn <em>mọi thứ</em> cũng xanh.</p>

<h3>Bài test của bạn có thật sự bắt lỗi không? Thử cài lỗi vào</h3>
<p>Test xanh chỉ có giá trị nếu nó <em>sẽ đỏ</em> khi code sai. Cách kiểm rẻ nhất là cài một lỗi cố ý rồi xem test có kêu không — kỹ thuật này tên là kiểm thử đột biến (mutation testing), khoá Kiểm thử đã dạy cho mã ứng dụng. Ở đây ta làm thủ công: sao chép mô-đun, xoá đúng một chữ trong dòng tính TTL (<code>r.proxied ? 1 : r.ttl</code> thành <code>r.ttl</code>), chạy lại cùng bộ test:</p>
<div class="out">$ node plan-test.mjs dns-set-bug
PASS  default plan creates 3 records
FAIL  proxied record gets automatic TTL (1) -&gt; expected ttl 1, got 300
PASS  apex "@" has the zone name as fqdn
PASS  A record with 999.1.1.1 is rejected
PASS  wildcard record is rejected in prod but fine in dev
4 passed, 1 failed
(exit code 1)</div>
<p>Test "proxied record gets automatic TTL" đỏ đúng chỗ: lỗi cài vào đã bị bắt. Nếu nó vẫn xanh, bạn biết bài test đó vô dụng và cần viết lại trước khi tin nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin một bài test chưa từng thấy nó đỏ.</strong> Test viết xong chạy xanh ngay lần đầu thì chưa chứng minh gì: có thể nó không kiểm đúng thứ bạn nghĩ (so sánh nhầm đối tượng, vòng lặp rỗng, <code>expect_failures</code> trỏ sai chỗ). Luôn cho nó thấy một lỗi thật ít nhất một lần: đổi một dòng trong mô-đun, xem nó đỏ, trả lại.</p></div>

<h3>terraform test: cùng ý, công cụ có sẵn trong Terraform</h3>
<p>Viết bộ chạy bằng Node như trên là cách làm được ở mọi phiên bản, nhưng từ <strong>Terraform 1.6</strong> HashiCorp đã tích hợp sẵn lệnh <code>terraform test</code> (OpenTofu có lệnh tương ứng <code>tofu test</code>). Bạn viết bài test bằng chính HCL, trong tệp đuôi <code>.tftest.hcl</code> (hoặc <code>.tftest.json</code>), mỗi bài là một khối <code>run</code>. Dưới đây là đúng năm khẳng định ở trên, viết lại theo kiểu đó:</p>
<pre><code class="language-hcl"># Cần Terraform &gt;= 1.6 (máy soạn bài chỉ có 1.5.7 nên không chạy được)
run "defaults_create_three_records" {
  command = plan

  assert {
    condition     = length(terraform_data.record) == 3
    error_message = "Expected 3 records with the default input."
  }
}

run "proxied_record_gets_automatic_ttl" {
  command = plan

  assert {
    condition     = terraform_data.record["web"].input.ttl == 1
    error_message = "A proxied record must have ttl 1 (automatic)."
  }
}

run "apex_uses_zone_name" {
  command = plan

  variables {
    zone_name = "lab.example.test"
  }

  assert {
    condition     = output.fqdns["@"] == "lab.example.test"
    error_message = "The apex record must be named after the zone."
  }
}

run "bad_ipv4_is_rejected" {
  command = plan

  variables {
    records = {
      web = { type = "A", content = "999.1.1.1" }
    }
  }

  expect_failures = [var.records]
}

run "wildcard_is_rejected_in_prod" {
  command = plan

  variables {
    env = "prod"
    records = {
      "*" = { type = "A", content = "203.0.113.10" }
    }
  }

  expect_failures = [terraform_data.record]
}</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">run "tên"</span><span class="v">Một bài test. Chạy lần lượt từ trên xuống, dùng chung cấu hình đang test.</span></div>
<div class="kv"><span class="k">command = plan | apply</span><span class="v">Mặc định là <code>apply</code> (dựng THẬT, rồi huỷ khi hết tệp test). Đặt <code>plan</code> để chỉ lập kế hoạch: nhanh, không tạo gì.</span></div>
<div class="kv"><span class="k">variables { … }</span><span class="v">Đè giá trị biến cho riêng khối <code>run</code> đó (hoặc ở đầu tệp, cho mọi khối).</span></div>
<div class="kv"><span class="k">assert { condition, error_message }</span><span class="v">Khẳng định. Điều kiện sai thì bài test đỏ và in <code>error_message</code>.</span></div>
<div class="kv"><span class="k">expect_failures = [ … ]</span><span class="v">Bài test <em>mong</em> đối tượng đó thất bại (biến vi phạm <code>validation</code>, resource vi phạm <code>precondition</code>…). Thất bại đúng như mong thì test xanh.</span></div>
</div>
<p>Hai điều cần nhớ về phiên bản, theo trang tài liệu chính thức: khung test có từ <strong>1.6.0</strong>; khả năng giả dữ liệu trả về của provider (mock) có từ <strong>1.7.0</strong>. Máy soạn bài này chỉ có 1.5.7 nên <strong>tôi không chạy được <code>terraform test</code></strong>; tệp trên chỉ được kiểm cú pháp bằng <code>terraform fmt</code> (sao chép sang đuôi <code>.tf</code>, vì <code>fmt</code> ở 1.5.7 chỉ đọc <code>.tf</code>):</p>
<div class="out">$ terraform fmt -check -recursive (all .tf)

(exit code 0)

$ terraform fmt -check dns-set/tests/dns.tftest.hcl (copied to .tf)

(exit code 0)

$ terraform fmt -check cloudflare/tests/cloudflare.tftest.hcl (copied to .tf)

(exit code 0)

$ shellcheck dns-set-api/fake-api.sh

(exit code 0)</div>
<pre><code class="language-bash">terraform -chdir=dns-set init
terraform -chdir=dns-set test
terraform -chdir=dns-set test -verbose   # in cả plan/state của từng khối run</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn có Terraform 1.5.7, chưa có <code>terraform test</code>) — trên máy bạn, cần thấy:</strong> Terraform liệt kê tệp <code>tests/dns.tftest.hcl</code> và từng khối <code>run</code> kèm chữ "pass", cuối cùng báo tổng số bài pass/fail. Sửa <code>ttl = r.proxied ? 1 : r.ttl</code> thành <code>ttl = r.ttl</code> thì khối <code>proxied_record_gets_automatic_ttl</code> phải báo "fail" kèm đúng câu <code>error_message</code> của bạn. <strong>Đạt khi:</strong> trước khi sửa mọi khối pass, sau khi sửa đúng một khối fail, lệnh thoát mã khác 0.</p></div>
<p>So với bộ Node: <code>terraform test</code> không cần Node, hiểu sẵn biến và <code>expect_failures</code>, và khi đặt <code>command = apply</code> nó tự huỷ những gì đã tạo (theo trang tài liệu: cố gắng destroy mọi resource đã tạo khi hết tệp test). Bộ Node thì chạy được ở mọi phiên bản, đọc được cả JSON của plan (đếm số tài nguyên bị xoá chẳng hạn). Dự án thật hay dùng cả hai.</p>

<h3>Mock provider: thuê "thợ giả" để khỏi cần token</h3>
<p>Mô-đun thật của cuongthai.com dùng <code>cloudflare_dns_record</code>. Muốn <code>plan</code> hay <code>apply</code> nó thì cần token Cloudflare và mạng. <strong>Mock provider</strong> (nhà cung cấp giả, Terraform 1.7+) thay thợ Cloudflare thật bằng một người đóng thế: nó nhận mọi yêu cầu, không gọi mạng, tự điền các trường do nhà cung cấp trả về (computed) bằng giá trị giả, và bạn có thể ép giá trị cụ thể bằng <code>defaults</code>. Nhờ vậy ngay cả <code>command = apply</code> cũng chạy được mà không chạm gì.</p>
<p>Mô-đun Cloudflare (đúng phiên bản provider 5.30.0 như bài 2.5) và bài test của nó:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.7.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string
}

variable "records" {
  type = map(object({
    type    = string
    content = string
    proxied = optional(bool, false)
    ttl     = optional(number, 300)
  }))
}

resource "cloudflare_dns_record" "site" {
  for_each = var.records

  zone_id = var.zone_id
  name    = each.key == "@" ? var.zone_name : "&#36;{each.key}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = each.value.proxied ? 1 : each.value.ttl
}

output "record_ids" {
  value = { for k, r in cloudflare_dns_record.site : k =&gt; r.id }
}</code></pre>
<pre><code class="language-hcl"># Cần Terraform &gt;= 1.7 (mock_provider). Không token, không mạng, không tạo gì thật.
mock_provider "cloudflare" {
  mock_resource "cloudflare_dns_record" {
    defaults = {
      id = "mock-record-id"
    }
  }
}

variables {
  zone_id   = "mock-zone-id"
  zone_name = "example.test"
  records = {
    web = { type = "A", content = "203.0.113.10", proxied = true }
    ssh = { type = "A", content = "203.0.113.10" }
  }
}

run "proxied_gets_ttl_one" {
  command = apply

  assert {
    condition     = cloudflare_dns_record.site["web"].ttl == 1
    error_message = "A proxied record must have ttl 1."
  }

  assert {
    condition     = cloudflare_dns_record.site["ssh"].ttl == 300
    error_message = "A plain record keeps its own ttl."
  }

  assert {
    condition     = output.record_ids["web"] == "mock-record-id"
    error_message = "The output must carry the provider id."
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn có Terraform 1.5.7 và không được tải provider Cloudflare) — trên máy bạn, cần thấy:</strong> chạy <code>terraform -chdir=cloudflare init</code> rồi <code>terraform -chdir=cloudflare test</code> (cần Terraform 1.7 trở lên). Không cần token, không có gì xuất hiện trên Cloudflare. <strong>Đạt khi:</strong> khối <code>proxied_gets_ttl_one</code> báo pass; đổi <code>each.value.proxied ? 1 : each.value.ttl</code> thành <code>each.value.ttl</code> thì nó báo fail. Cú pháp <code>mock_provider</code>/<code>mock_resource</code>/<code>defaults</code> được kiểm bằng <code>fmt</code> ở trên, chưa được chạy.</p></div>
<p>OpenTofu cũng có <code>mock_provider</code>, <code>mock_resource</code>, <code>override_resource</code>; trang tài liệu <code>tofu test</code> không nói từ bản nào, nên nếu bạn dùng OpenTofu hãy đọc trang đó đối chiếu với bản bạn cài.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mock xanh không có nghĩa là API thật chịu.</strong> Provider giả nhận mọi thứ. Nó không biết Cloudflare từ chối TTL lạ, tên quá dài hay bản ghi trùng. Mock chỉ chứng minh <em>logic của bạn</em> (tính TTL, ghép tên, điều kiện) đúng; nó không chứng minh <em>nhà cung cấp</em> đồng ý. Đó cũng là bài học "build xanh không có nghĩa là ảnh chạy được" của cuongthai.com ngày 18/08/2026: một cửa kiểm chỉ có giá trị đúng bằng phạm vi nó thực sự thử.</p></div>

<h3>Kế hoạch xanh, apply đỏ: vì sao vẫn phải dựng thật</h3>
<p>Để thấy khoảng trống đó bằng mắt, ta thêm vào mô-đun một "API giả" do bài tự viết: một script bash từ chối TTL nằm trong khoảng 2 đến 59 (chỉ nhận 1 hoặc từ 60 trở lên), được gọi lúc apply bằng <code>local-exec</code>. Đây là luật của <em>script này</em>, không phải luật của Cloudflare hay nhà cung cấp nào; nó đóng vai "nhà cung cấp có luật riêng mà ta chưa biết":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# API DNS giả: nhận ttl = 1 (tự động) hoặc ttl &gt;= 60, từ chối phần còn lại.
set -euo pipefail
name="$1"
ttl="$2"
if [ "$ttl" -ne 1 ] &amp;&amp; [ "$ttl" -lt 60 ]; then
  echo "API error 400 for &#36;{name}: ttl must be 1 or &gt;= 60 (got &#36;{ttl})" &gt;&amp;2
  exit 1
fi
echo "API ok: &#36;{name} ttl=&#36;{ttl}"</code></pre>
<p>Cho một bản ghi TTL 30. Mọi luật của ta (kiểu, IPv4, tên) đều không cấm TTL 30, nên <code>plan</code> xanh, và mọi bài test tầng 2 cũng xanh:</p>
<div class="out">$ terraform plan (record with ttl 30)

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.record["web"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "203.0.113.10"
          + fqdn    = "web.example.test"
          + proxied = false
          + ttl     = 30
          + type    = "A"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + fqdns = {
      + web = "web.example.test"
    }
  + ttls  = {
      + web = 30
    }
(exit code 0)</div>
<p>Chỉ khi apply thật, "API" mới lên tiếng. Output ở phần Terratest-bằng-Node bên dưới (khối thứ hai) cho thấy đúng điều này.</p>

<h3>Tầng 3 — Dựng thật rồi huỷ: Terratest và bản mini bằng Node</h3>
<p><strong>Terratest</strong> là thư viện Go của Gruntwork để viết test hạ tầng: bài test là một hàm Go, chạy bằng <code>go test</code>, gọi Terraform thật, đọc output, khẳng định, rồi huỷ. Vì là Go nên bạn dùng được vòng lặp, HTTP, SSH, bất cứ thứ gì để kiểm hệ thống vừa dựng. Một bài test cho mô-đun của ta:</p>
<pre><code class="language-go">package test

import (
	"strings"
	"testing"

	"github.com/gruntwork-io/terratest/modules/random"
	"github.com/gruntwork-io/terratest/modules/terraform"
	test_structure "github.com/gruntwork-io/terratest/modules/test-structure"
	"github.com/stretchr/testify/assert"
)

func TestDnsSetApplies(t *testing.T) {
	t.Parallel()

	// Tên zone duy nhất cho mỗi lượt, để các lượt song song không trùng tên
	zone := "tt-" + strings.ToLower(random.UniqueID()) + ".example.test"

	// Mỗi lượt một bản sao riêng của mô-đun: state và .terraform/ riêng
	moduleDir := test_structure.CopyTerraformFolderToTemp(t, "..", "dns-set")

	opts := terraform.WithDefaultRetryableErrors(t, &amp;terraform.Options{
		TerraformDir: moduleDir,
		Vars: map[string]interface{}{
			"zone_name": zone,
		},
	})

	// defer vẫn chạy kể cả khi khẳng định phía dưới thất bại
	defer terraform.Destroy(t, opts)

	terraform.InitAndApply(t, opts)

	fqdns := terraform.OutputMap(t, opts, "fqdns")
	assert.Equal(t, zone, fqdns["@"])
	assert.Equal(t, "web."+zone, fqdns["web"])
}</code></pre>
<p>Bốn ý làm nên cả kỹ thuật: tên miền có <strong>hậu tố ngẫu nhiên</strong> và <strong>một bản sao tạm của thư mục mô-đun</strong> (tên ngẫu nhiên để không trùng tên, thư mục tạm để không trùng state: <code>test_structure.CopyTerraformFolderToTemp</code> cho mỗi lượt một <code>terraform.tfstate</code> và <code>.terraform/</code> riêng; nếu trỏ <code>TerraformDir</code> thẳng vào <code>../dns-set</code> thì các lượt song song ghi đè lên cùng một state), <code>defer terraform.Destroy</code> đặt <em>trước</em> khi apply (huỷ luôn chạy kể cả khi khẳng định phía dưới thất bại), và <code>InitAndApply</code> rồi đọc output. Hàm <code>terraform.WithDefaultRetryableErrors</code> bọc thêm việc tự thử lại với vài lỗi tạm thời đã biết. Muốn dùng OpenTofu thay Terraform thì đặt <code>TerraformBinary: "tofu"</code> trong <code>terraform.Options</code> (theo trang Quick start của Terratest). Chạy bằng <code>go test -v -timeout 30m</code>: Go mặc định cắt test sau 10 phút nên apply thật phải nới giờ.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Go) — trên máy bạn, cần thấy:</strong> trong thư mục <code>terratest/</code> chạy <code>go mod init labflow-test</code>, <code>go mod tidy</code>, rồi <code>go test -v -timeout 30m</code>. Terratest gọi <code>terraform init</code>, <code>apply</code>, <code>output</code>, <code>destroy</code> và in từng lệnh ra màn hình; cuối cùng <code>PASS</code>. Tên hàm/gói trong tệp được đối chiếu với trang tài liệu gói Go (pkg.go.dev) của Terratest ngày soạn; phiên bản Terratest đổi nhanh nên hãy đọc trang Quick start của nó để lấy đúng bản và phiên bản Go yêu cầu. Tệp này chưa được biên dịch ở đây. <strong>Đạt khi:</strong> test PASS và sau đó <code>terraform state list</code> trong thư mục tạm không còn gì.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đặt tên duy nhất</span><span class="lz-d">Hậu tố ngẫu nhiên cho mọi thứ có tên toàn cục (zone thử, bucket).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hẹn dọn trước (defer)</span><span class="lz-d">Ghi "sẽ huỷ" TRƯỚC khi tạo bất cứ thứ gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Apply thật</span><span class="lz-d">Chậm nhất, tốn tiền nhất. Nhà cung cấp thật có thể từ chối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khẳng định</span><span class="lz-d">Đọc output, gọi thử dịch vụ vừa dựng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Destroy + dọn rác</span><span class="lz-d">Huỷ trong mọi trường hợp; có bộ quét phòng khi cả quy trình chết.</span></div>
</div>
<p>Vì máy soạn không có Go, tôi viết cùng quy trình đó bằng Node (<code>apply-test.mjs</code>, in đầy đủ ở "Chạy thử từng bước") và chạy với Terraform thật. Nó dựng bản sao mô-đun trong thư mục tạm có tên ngẫu nhiên, apply thật, khẳng định, và huỷ trong khối <code>finally</code>. Hai lượt: mô-đun thường, và mô-đun có "API giả" với bản ghi TTL 30:</p>
<div class="out">$ node apply-test.mjs ok dns-set RUNS
workdir run-ddf7d7, zone tt-ddf7d7.example.test
init     25 ms
apply    61 ms exit 0
assert   apex fqdn is the zone name: PASS
destroy  56 ms exit 0, resources left: 0
(exit code 0)

$ node apply-test.mjs api dns-set-api RUNS
workdir run-f9e98a, zone tt-f9e98a.example.test
init     26 ms
apply    147 ms exit 1
API error 400 for web.tt-f9e98a.example.test: ttl must be 1 or &gt;= 60 (got 30)
destroy  44 ms exit 0, resources left: 0
(exit code 1)</div>
<p>Lượt đầu: apply, khẳng định PASS, destroy, còn 0 tài nguyên. Lượt hai: apply bị "API" từ chối (đúng câu lỗi của script), nhưng khối <code>finally</code> vẫn huỷ và dọn sạch — đó là lý do <code>defer</code> đặt trước. Các mili-giây ở đây rất nhỏ vì <code>terraform_data</code> không gọi ai; với nhà cung cấp thật thời gian thường chậm hơn đáng kể. Đây là một lần chạy trên máy soạn, máy bạn sẽ khác.</p>

<h3>Môi trường tạm: nơi test được phép làm bẩn</h3>
<p>Dựng thật thì phải dựng ở đâu đó. Quy tắc: <strong>môi trường tạm (ephemeral environment)</strong> là chỗ sinh ra để bỏ đi, cách ly khỏi production ở mọi tầng.</p>
<table>
<thead><tr><th>Cái cần cách ly</th><th>Cách làm</th><th>Nếu quên thì</th></tr></thead>
<tbody>
<tr><td>Tài khoản / zone / dự án</td><td>Tài khoản hoặc zone riêng chỉ để thử, token phạm vi hẹp chỉ cho nơi đó</td><td>Test sửa nhầm production</td></tr>
<tr><td>Tên tài nguyên</td><td>Hậu tố ngẫu nhiên mỗi lượt chạy</td><td>Hai lượt song song đạp nhau; tên trùng toàn cục</td></tr>
<tr><td>State</td><td>Mỗi lượt một state riêng (thư mục tạm, hoặc khoá state riêng) — xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a></td><td>Hai lượt ghi chung một state, huỷ nhầm của nhau</td></tr>
<tr><td>Thời hạn sống</td><td>Gắn nhãn (tag) "hết hạn lúc…" cho mọi tài nguyên thử</td><td>Bộ quét không biết cái nào được phép xoá</td></tr>
<tr><td>Trần chi phí</td><td>Hạn mức/ngân sách riêng của tài khoản thử</td><td>Một lượt rò chạy mãi</td></tr>
</tbody></table>
<p>Còn chuyện test chết giữa chừng: CI bị huỷ, máy mất điện, tiến trình bị giết thì khối <code>finally</code> không kịp chạy. Ở đây ta giả lập đúng tình huống đó (chương trình tự thoát ngay sau apply) rồi cho một <strong>bộ quét rác (sweeper)</strong> chạy sau, tìm mọi thư mục thử còn tài nguyên trong state và huỷ chúng:</p>
<div class="out">$ node apply-test.mjs crash dns-set RUNS
workdir run-c2bfde, zone tt-c2bfde.example.test
init     27 ms
apply    53 ms exit 0
assert   apex fqdn is the zone name: PASS
simulated crash: process dies before destroy (like a killed CI job)
(exit code 2)

$ node apply-test.mjs sweep dns-set RUNS
sweeper: run-c2bfde still holds 3 resources -&gt; destroy
sweeper: destroy exit 0, resources left: 0
(exit code 0)</div>
<p>Test chết (mã thoát 2) để lại ba tài nguyên; bộ quét tìm ra và huỷ. Ở cloud thật, bộ quét làm cùng việc nhưng tìm theo <em>nhãn hết hạn</em> trong tài khoản thử và chạy theo lịch (mỗi đêm chẳng hạn), vì state của lượt chết có thể không còn ai giữ.</p>
<div class="callout danger"><p><strong>Sự cố thật của cuongthai.com — 10/10/2026.</strong> Chạy test/dev ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài. Cách sửa: "hộp cát" lưu trữ và email khi không phải production, test thì bắt buộc và tự bật. Với IaC, nghĩa là test <strong>không bao giờ</strong> được cầm khoá của production: token riêng, zone riêng, bucket riêng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trỏ test tầng 3 vào zone/tài khoản thật "cho nhanh".</strong> Lệnh <code>destroy</code> của test xoá đúng những gì state của test biết, nhưng một biến sai (quên đặt <code>zone_name</code>, dùng giá trị mặc định là zone thật) là đủ để test <em>sửa</em> production. Đặt chốt ngay trong mô-đun thử: bài 2.5 đã làm với biến <code>zone_name</code> từ chối đúng tên zone production.</p></div>

<h3>Chi phí và thời gian: tính trước khi bật</h3>
<p>Tầng càng cao càng đắt cả tiền lẫn thời gian chờ, nên cần biết nó đắt cỡ nào <em>trước</em> khi gắn vào mỗi pull request. Đây là phép tính ước lượng (back-of-the-envelope: tính nhẩm trên mặt sau phong bì), không phải bảng giá: mọi con số đầu vào dưới đây là <strong>giả định tôi tự đặt cho ví dụ</strong>, bạn thay bằng số của bạn bằng cách truyền tham số cho script. Công thức: tiền = giá mỗi giờ × (số phút sống ÷ 60) × số lượt.</p>
<pre><code class="language-javascript">// cost.mjs — tính nhẩm chi phí cho môi trường test tạm.
// run: node cost.mjs [usdPerHour] [minutesAlive] [runsPerPr] [prsPerWeek] [leakHours]
// Mọi giá trị mặc định dưới đây là GIẢ ĐỊNH tự đặt cho ví dụ, không phải bảng giá thật.
const [usdPerHour = 0.02, minutesAlive = 12, runsPerPr = 3, prsPerWeek = 15, leakHours = 72] = process.argv.slice(2).map(Number);

const perRun = usdPerHour * (minutesAlive / 60);
const perWeek = perRun * runsPerPr * prsPerWeek;
const oneLeak = usdPerHour * leakHours;
const waitMinutesPerWeek = minutesAlive * runsPerPr * prsPerWeek;

console.log('ASSUMPTIONS (edit them): ' + JSON.stringify({ usdPerHour, minutesAlive, runsPerPr, prsPerWeek, leakHours }));
console.log(&#96;one test run alive for &#36;{minutesAlive} min costs   &#36;{perRun.toFixed(4)} USD&#96;);
console.log(&#96;&#36;{runsPerPr} runs x &#36;{prsPerWeek} PRs per week costs      &#36;{perWeek.toFixed(2)} USD&#96;);
console.log(&#96;one leaked environment for &#36;{leakHours} h costs &#36;{oneLeak.toFixed(2)} USD&#96;);
console.log(&#96;leak / one run = &#36;{(oneLeak / perRun).toFixed(0)}x&#96;);
console.log(&#96;people-time waiting on CI per week: &#36;{(waitMinutesPerWeek / 60).toFixed(1)} h (if runs were serial)&#96;);</code></pre>
<div class="out">$ node cost.mjs
ASSUMPTIONS (edit them): {"usdPerHour":0.02,"minutesAlive":12,"runsPerPr":3,"prsPerWeek":15,"leakHours":72}
one test run alive for 12 min costs   0.0040 USD
3 runs x 15 PRs per week costs      0.18 USD
one leaked environment for 72 h costs 1.44 USD
leak / one run = 360x
people-time waiting on CI per week: 9.0 h (if runs were serial)
(exit code 0)

$ node cost.mjs 0.05 20 4 10 48
ASSUMPTIONS (edit them): {"usdPerHour":0.05,"minutesAlive":20,"runsPerPr":4,"prsPerWeek":10,"leakHours":48}
one test run alive for 20 min costs   0.0167 USD
4 runs x 10 PRs per week costs      0.67 USD
one leaked environment for 48 h costs 2.40 USD
leak / one run = 144x
people-time waiting on CI per week: 13.3 h (if runs were serial)
(exit code 0)</div>
<p>Hai điều rút ra, đúng với mọi bộ số bạn thử. Thứ nhất, <strong>tiền của test đúng cách thường nhỏ</strong>; tiền thật nằm ở thời gian người ngồi chờ CI và ở các lượt <strong>rò</strong>: một môi trường quên huỷ tốn gấp nhiều lần một lượt chạy bình thường (ở bộ số mặc định là 360 lần). Thứ hai, vì vậy bộ quét rác và nhãn hết hạn không phải "cho đẹp": chúng là thứ giữ hoá đơn không phình. Quy tắc thực dụng: tầng 2 chạy ở mọi pull request; tầng 3 chạy khi mô-đun đổi (lọc theo đường dẫn), theo lịch ban đêm, hoặc khi gắn nhãn; chạy song song nhưng có trần số lượt.</p>
<table>
<thead><tr><th>Tầng</th><th>Cần token?</th><th>Tốc độ</th><th>Bắt được gì</th><th>Bỏ sót gì</th></tr></thead>
<tbody>
<tr><td>1 · Tĩnh (fmt/validate/tflint)</td><td>Không</td><td>Nhanh nhất</td><td>Cú pháp, tham chiếu, quy ước</td><td>Mọi lỗi về giá trị và hành vi</td></tr>
<tr><td>2 · Kế hoạch / provider giả</td><td>Không</td><td>Nhanh</td><td>Logic của bạn: tên, TTL, điều kiện, luật nhập</td><td>Việc nhà cung cấp từ chối hay hiểu khác</td></tr>
<tr><td>3 · Dựng thật rồi huỷ</td><td>Có (phạm vi hẹp)</td><td>Chậm, tốn tiền</td><td>Nhà cung cấp thật chịu cấu hình; output thật dùng được</td><td>Mọi thứ ngoài kịch bản bạn viết; tải thật</td></tr>
<tr><td>4 · Smoke sau deploy</td><td>Thường không</td><td>Nhanh nhưng đã là production</td><td>Hệ thống đang chạy trả lời đúng</td><td>Lỗi chỉ lộ khi có tải hay dữ liệu thật</td></tr>
</tbody></table>

<h3>Test cái gì cho đáng</h3>
<p>Có hai cách làm hỏng: không test gì, và test mọi thứ. Test gì cũng tốn công bảo trì; mỗi bài test phải <em>trả lời một câu hỏi đáng giá</em>. Một bộ lọc dùng được:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Test: logic của bạn</span><span class="v">Biểu thức, <code>for_each</code>, điều kiện, ghép tên, mặc định. Đây là chỗ <em>bạn</em> sai; tầng 2 bắt rẻ.</span></div>
<div class="kv"><span class="k">Test: hợp đồng của mô-đun</span><span class="v">Output nào có, kiểu gì, biến nào bị từ chối. Người dùng mô-đun (kể cả bạn sau ba tháng) dựa vào đó. Đổi hợp đồng thì test đỏ, đúng như ý.</span></div>
<div class="kv"><span class="k">Test: điều gây thiệt hại lớn</span><span class="v">"Không được xoá resource nào có nhãn prod", "không mở cổng ngoài". Hậu quả lớn, nên đáng cả một bài tầng 3, hoặc một luật policy (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4</a>).</span></div>
<div class="kv"><span class="k">KHÔNG test: hành vi của provider</span><span class="v">Đừng viết test chỉ để chứng minh Cloudflare tạo được bản ghi: đó là việc của họ. Bạn chỉ cần biết <em>cấu hình của bạn</em> được họ nhận (một lượt tầng 3 là đủ).</span></div>
<div class="kv"><span class="k">KHÔNG test: cấu hình chỉ có một dòng</span><span class="v">Một <code>cloudflare_dns_record</code> với giá trị viết thẳng thì <code>plan</code> + người review là đủ; test chỉ lặp lại chính dòng đó.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Test sao chép lại cấu hình.</strong> Bài test <code>assert ttl == 300</code> cho dòng <code>ttl = 300</code> không bắt được gì ngoài việc bạn sửa dòng đó (rồi phải sửa cả test). Test có giá trị khi khẳng định <em>quy tắc</em> ("proxied thì TTL là 1"), không phải chép lại <em>giá trị</em>.</p></div>

<h3>Góc kẻ xấu và giới hạn: test chặn được gì, không chặn được gì</h3>
<ul>
<li><strong>Chặn được:</strong> lỗi logic trong mô-đun, luật nhập sai, hồi quy (ai đó sửa mô-đun làm hỏng hành vi cũ), và — ở tầng 3 — việc nhà cung cấp từ chối cấu hình.</li>
<li><strong>Không chặn được: một lệnh sai trong tay người có quyền.</strong> Sự cố S3 us-east-1 tháng 02/2017: một lệnh gõ sai tham số khiến gỡ nhiều máy chủ hơn dự định; đọc <a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">bài tổng kết chính thức của AWS</a> để xem họ nêu gì. Test mô-đun không cứu được vụ này; thứ giúp là chốt chặn ở <em>kế hoạch</em> (ví dụ khẳng định "số tài nguyên bị xoá ≤ N", bài 10.4) và quyền hạn hẹp.</li>
<li><strong>Chưa diễn tập = chưa biết.</strong> GitLab.com ngày 31/01/2017 mất dữ liệu vì xoá nhầm trên máy chủ chính và nhiều cơ chế sao lưu không chạy như người ta tưởng (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo sau sự cố</a>); khoá Deploy VPS đã dạy phép thử duy nhất là một cú phục hồi thật (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">bài 10.4</a>). Hạ tầng cũng vậy: "dựng lại từ số 0 có bấm giờ" (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">12.4</a>) là bài test tầng 3 lớn nhất của cả khoá.</li>
<li><strong>Chi phí chuỗi cung ứng của chính test:</strong> test tầng 3 cầm token. Cho CI token phạm vi hẹp, chỉ ở môi trường thử (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>).</li>
</ul>

<h3>Với cuongthai.com: lúc nào đáng làm</h3>
<p>Hiện cuongthai.com chỉ có một cửa test hạ tầng ở tầng cuối: <strong>smoke-test sau deploy</strong> (gọi các route GET cốt lõi, route nào trả 404 thì coi deploy hỏng) — nó ra đời sau sự cố 02/07/2026. Đó là tầng 4 và nó đã đúng chỗ. Chưa có Terraform ⇒ chưa có gì để test ở tầng 2–3.</p>
<p>Khi bạn đưa DNS Cloudflare vào Terraform (chương 2–3), một mô-đun vài dòng thì <code>plan</code> + review là đủ, đừng viết test cho đẹp. Nó đáng test khi có <em>logic</em> (tính TTL, <code>for_each</code> qua nhiều môi trường) hoặc khi <em>nhiều người/nhiều repo</em> dùng chung. Một VPS và một script <code>deploy-nha.sh</code> vẫn đủ nếu hạ tầng ít đổi; cơ chế bài này bắt đầu đáng khi bạn lo "sửa mô-đun này có làm hỏng chỗ khác không".</p>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Cần: Terraform (hoặc OpenTofu) cài từ bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1</a>, Node 22+, và <code>jq</code> (tuỳ chọn). Không cần token hay tài khoản cloud.</p>
<ol>
<li>Tạo thư mục <code>kiem-thu/dns-set/</code> và lưu ba tệp <code>variables.tf</code>, <code>main.tf</code>, <code>outputs.tf</code> ở phần "Tầng 2" (tệp thứ tư <code>versions.tf</code> chỉ có <code>terraform { required_version = "&gt;= 1.5.0" }</code>). Lưu <code>plan-test.mjs</code> vào <code>kiem-thu/</code>.</li>
<li>Chạy <code>terraform -chdir=dns-set init</code> rồi <code>node plan-test.mjs dns-set</code>. Cần thấy năm dòng PASS và "5 passed, 0 failed".</li>
<li>Cài lỗi: trong <code>main.tf</code> đổi <code>ttl  = r.proxied ? 1 : r.ttl</code> thành <code>ttl  = r.ttl</code>, chạy lại. Cần thấy đúng một dòng FAIL và mã thoát 1. Trả lại dòng cũ.</li>
<li>Lưu tệp sau thành <code>kiem-thu/apply-test.mjs</code>, rồi chạy <code>mkdir runs</code> và <code>node apply-test.mjs ok dns-set runs</code>. Cần thấy apply, PASS, destroy, "resources left: 0". Thử <code>crash</code> rồi <code>sweep</code> để thấy bộ quét dọn rác.</li>
</ol>
<pre><code class="language-javascript">// apply-test.mjs — a tiny "Terratest in Node": really apply, assert, always destroy.
// run: node apply-test.mjs &lt;ok|api|crash|sweep&gt; &lt;module-dir&gt; &lt;base-dir&gt;
// (base-dir must exist; sweep ignores module-dir)
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2];
const moduleDir = path.resolve(process.argv[3]);
const base = path.resolve(process.argv[4]);
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const tf = (cwd, args, extra = {}) =&gt; spawnSync('terraform', args, { cwd, encoding: 'utf8', env: { ...env, ...extra } });
const ms = (t0) =&gt; &#96;&#36;{Math.round(performance.now() - t0)} ms&#96;;
const stateCount = (d) =&gt; tf(d, ['state', 'list']).stdout.split('&#92;n').filter(Boolean).length;

if (mode === 'sweep') {
  // Bộ quét: huỷ mọi thư mục thử còn tài nguyên trong state
  for (const name of fs.readdirSync(base)) {
    const d = path.join(base, name);
    if (!fs.existsSync(path.join(d, 'terraform.tfstate'))) continue;
    const n = stateCount(d);
    if (n === 0) continue;
    console.log(&#96;sweeper: &#36;{name} still holds &#36;{n} resources -&gt; destroy&#96;);
    const r = tf(d, ['destroy', '-auto-approve', '-no-color']);
    console.log(&#96;sweeper: destroy exit &#36;{r.status}, resources left: &#36;{stateCount(d)}&#96;);
  }
  process.exit(0);
}

const id = crypto.randomBytes(3).toString('hex');
const work = path.join(base, &#96;run-&#36;{id}&#96;);
fs.cpSync(moduleDir, work, { recursive: true, filter: (s) =&gt; !s.includes('.terraform') });
const zone = &#96;tt-&#36;{id}.example.test&#96;;
console.log(&#96;workdir run-&#36;{id}, zone &#36;{zone}&#96;);

let t0 = performance.now();
tf(work, ['init', '-no-color']);
console.log(&#96;init     &#36;{ms(t0)}&#96;);

const vars = { TF_VAR_zone_name: zone };
if (mode === 'api') vars.TF_VAR_records = JSON.stringify({ web: { type: 'A', content: '203.0.113.10', ttl: 30 } });

let failed = false;
try {
  t0 = performance.now();
  const a = tf(work, ['apply', '-auto-approve', '-no-color'], vars);
  console.log(&#96;apply    &#36;{ms(t0)} exit &#36;{a.status}&#96;);
  if (a.status !== 0) {
    failed = true;
    console.log(a.stderr.replace(/&#92;s+/g, ' ').match(/API error 400.*?&#92;(got &#92;d+&#92;)/)?.[0] ?? a.stderr);
  } else {
    const out = JSON.parse(tf(work, ['output', '-json'], vars).stdout);
    const ok = out.fqdns.value['@'] === zone;
    console.log(&#96;assert   apex fqdn is the zone name: &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
    failed = !ok;
  }
  if (mode === 'crash') {
    console.log('simulated crash: process dies before destroy (like a killed CI job)');
    process.exit(2);
  }
} finally {
  t0 = performance.now();
  const d = tf(work, ['destroy', '-auto-approve', '-no-color'], vars);
  console.log(&#96;destroy  &#36;{ms(t0)} exit &#36;{d.status}, resources left: &#36;{stateCount(work)}&#96;);
}
process.exit(failed ? 1 : 0);</code></pre>
<p>Nếu Terraform của bạn từ 1.6 trở lên, thêm <code>dns-set/tests/dns.tftest.hcl</code> ở trên và chạy <code>terraform -chdir=dns-set test</code> (xem callout "Chưa chạy trong bài" ở phần <code>terraform test</code>).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing, tuần đầu intern DevOps thường nhận lại một kho Terraform có sẵn. Việc nên làm: mở thư mục <code>tests/</code> hoặc <code>test/</code> của mô-đun trước khi sửa — đó là "bản mô tả hành vi" sống. Quy ước hay gặp: mọi thay đổi qua pull request; CI chạy kiểm tĩnh và test tầng 2 ở mọi PR, kèm bản <code>plan</code> cho người review; test tầng 3 chạy ở tài khoản thử riêng (theo lịch hoặc khi có nhãn), với tài nguyên gắn nhãn hết hạn và bộ quét rác chạy hằng đêm; mô-đun dùng chung có phiên bản và test là một phần của việc phát hành. Hỏi trước khi chạy test tầng 3 ở máy mình: nó cần thông tin xác thực nào, tài khoản nào, và ai trả tiền. Đừng bao giờ dùng khoá production để "chạy thử cho nhanh".</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Làm sao biết một thay đổi Terraform không làm hỏng gì trước khi apply?"</strong></p>
<p><em>Trả lời mẫu:</em> chạy fmt/validate, đọc <code>plan</code> (nó cho biết sẽ thêm/sửa/xoá gì), người khác review bản plan trong pull request; có test thì CI chạy chúng. <em>Đào sâu:</em> "Plan có đủ không?" — chưa: giá trị biết sau khi apply và việc nhà cung cấp từ chối thì plan không thấy. <em>Lỗi hay gặp:</em> nói "plan xanh là an toàn".</p>
<p><strong>2. (Intern/fresher) "terraform test dùng làm gì? Khác chạy plan bằng tay thế nào?"</strong></p>
<p><em>Mẫu:</em> viết bài test bằng HCL (<code>run</code>, <code>assert</code>), chạy tự động và lặp lại được; <code>command = plan</code> thì chỉ lập kế hoạch, <code>apply</code> thì dựng thật rồi huỷ. <em>Đào sâu:</em> "Phiên bản nào?" — từ 1.6, mock từ 1.7. <em>Lỗi:</em> quên rằng mặc định là <code>apply</code> nên có thể tạo tài nguyên thật.</p>
<p><strong>3. (1–2 năm) "Mock provider mang lại gì và có hạn chế gì?"</strong></p>
<p><em>Mẫu:</em> test logic không cần token, nhanh, không tốn tiền; nhưng provider giả nhận mọi thứ nên không bắt được việc API thật từ chối. <em>Đào sâu:</em> "Vậy bạn bổ sung bằng gì?" — vài bài tầng 3 ở môi trường tạm cho những đường dẫn quan trọng. <em>Lỗi:</em> tin test mock xanh là đã chứng minh chạy được.</p>
<p><strong>4. (3+ năm) "Thiết kế chiến lược test cho một mô-đun dùng chung bởi nhiều repo."</strong></p>
<p><em>Mẫu:</em> kim tự tháp: tĩnh và tầng 2 ở mọi PR; tầng 3 khi mô-đun đổi hoặc ban đêm, ở tài khoản thử với tên ngẫu nhiên, nhãn hết hạn, bộ quét rác, ngân sách; test hợp đồng (output/biến); mô-đun có phiên bản để người dùng nâng cấp có chủ đích. <em>Đào sâu:</em> "Chi phí và test chập chờn thì sao?" — đo thời gian, chạy song song có trần, thử lại có giới hạn, cô lập state. <em>Lỗi:</em> chạy mọi test thật ở mọi PR rồi bị tắt vì chậm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm bốn bước ở "Chạy thử từng bước" cho tới khi thấy "5 passed, 0 failed".</li>
<li>Viết thêm một test thứ sáu vào <code>plan-test.mjs</code>: bản ghi kiểu <code>MX</code> bị từ chối (luật <code>validation</code> chỉ cho A, CNAME, TXT). Chạy xem xanh.</li>
<li>Cài lỗi: sửa luật kiểu thành cho phép MX. Test thứ sáu có đỏ không? Nếu không, sửa test cho tới khi nó đỏ.</li>
<li>Chạy <code>node apply-test.mjs crash dns-set runs</code> rồi <code>sweep</code>; sau đó <code>terraform -chdir=runs/&lt;thư-mục&gt; state list</code> (đổi tên thư mục theo output) và xác nhận trống.</li>
<li>Chạy <code>node cost.mjs</code> với số của bạn (giá mỗi giờ, số phút, số lượt) và ghi ra: một lượt rò đắt gấp bao nhiêu lần một lượt thường?</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một test đỏ do chính bạn cài lỗi, một thư mục thử đã được quét sạch (state trống), và một dòng ghi tỉ lệ "rò/thường" tính từ số của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">terraform test (lệnh kiểm thử)</span><span class="v">Lệnh có từ Terraform 1.6 chạy các khối <code>run</code> trong tệp <code>.tftest.hcl</code>.</span></div>
<div class="kv"><span class="k">assert (khẳng định)</span><span class="v">Một điều kiện phải đúng; sai thì test đỏ và in thông báo lỗi.</span></div>
<div class="kv"><span class="k">mock provider (nhà cung cấp giả)</span><span class="v">Người đóng thế provider thật, không gọi mạng, tự điền giá trị giả (Terraform 1.7+).</span></div>
<div class="kv"><span class="k">Terratest</span><span class="v">Thư viện Go dựng hạ tầng thật, khẳng định rồi huỷ trong một bài <code>go test</code>.</span></div>
<div class="kv"><span class="k">ephemeral environment (môi trường tạm)</span><span class="v">Môi trường sinh ra để thử rồi bỏ, cách ly khỏi production.</span></div>
<div class="kv"><span class="k">sweeper (bộ quét rác)</span><span class="v">Việc chạy định kỳ tìm và huỷ tài nguyên thử bị bỏ sót.</span></div>
<div class="kv"><span class="k">mutation test (thử đột biến)</span><span class="v">Cài lỗi cố ý để xem test có đỏ không.</span></div>
<div class="kv"><span class="k">smoke test (kiểm khói)</span><span class="v">Gọi thử nhanh hệ thống đang chạy để biết "có sống không".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Test hạ tầng xếp tầng: tĩnh, kế hoạch/provider giả, dựng thật rồi huỷ, smoke sau deploy; chạy nhiều ở dưới, ít ở trên.</li>
<li><code>plan</code> xuất ra JSON và bạn khẳng định trên đó; <code>terraform test</code> (1.6+) và mock provider (1.7+) làm việc đó ngay trong HCL.</li>
<li>Test xanh chưa đáng tin cho đến khi bạn thấy nó đỏ vì một lỗi cài sẵn.</li>
<li>Mock và plan xanh không chứng minh API thật chịu; cần vài bài dựng thật, trong môi trường tạm với tên ngẫu nhiên, nhãn hết hạn, token hẹp và bộ quét rác.</li>
<li>Rò tốn nhiều hơn chạy đúng cách: tính trước chi phí và thời gian bằng giả định của bạn.</li>
<li>Test logic và hợp đồng, không test hành vi provider hay chép lại cấu hình.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/tests" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Tests</span><span class="lc-sub">Trang chính thức về tệp .tftest.hcl, khối run, assert, expect_failures và mock.</span></span>
</a>
<a class="link-card" href="https://terratest.gruntwork.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Terratest — tài liệu</span><span class="lc-sub">Quick start, thời hạn test (timeout) và cách chọn OpenTofu.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/cli/commands/test/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenTofu — lệnh tofu test</span><span class="lc-sub">Cùng ý với terraform test; đọc để biết cờ và cú pháp mock của OpenTofu.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS — tổng kết sự cố S3 tháng 02/2017</span><span class="lc-sub">Một lệnh sai tham số gây sự cố lớn: vì sao test mô-đun không đủ.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Security scanning: Checkov, Trivy config, and the misconfigurations that matter|||10.3 — Quét bảo mật: Checkov, Trivy config, và những cấu hình sai quan trọng",
      slug: "iac-10-3-bao-mat",
      type: "LESSON",
      isFreePreview: true,
      description: "Để máy quét đọc mã Terraform và bắt bucket công khai, cổng 22/5432 mở ra Internet, thiếu mã hoá, bí mật trong mã; phân biệt quét mã nguồn với quét plan, viết ngoại lệ có lý do và hạn, rồi gắn vào pull request.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Testing, security and policy for IaC</span>
<h2>Security scanning for Terraform: let a machine "inspector" read the blueprint and point at the dangerous spots before you build</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 5:14 · 6:16</strong>, the video says: the media S3 bucket is <em>not encrypted</em>.<br><strong>Correct:</strong> the code <strong>does not declare</strong> encryption. Since 5 January 2023 S3 encrypts every new object by itself (SSE-S3), so the data is still encrypted at rest. Declaring it is still worthwhile: the scanner and the reviewer see your intent, and it is where you choose a KMS key. The RDS part is right: <code>storage_encrypted = false</code> really does leave the disk unencrypted.</li></ul></div>
<p class="lead">Lesson 10.1 checked that the text is written correctly, lesson 10.2 checked that the infrastructure behaves correctly. This lesson asks the third question: <strong>it is correct and it runs, but is it safe?</strong> You will watch a scanner catch a public bucket, ports 22 and 5432 open to the whole Internet and an unencrypted disk; fix them until green; see why "green" is not "safe"; write exceptions that have a reason and an expiry date; and finally hook the scanner into a pull request.</p>

<h3>What a security scanner is: the fire inspector reading the blueprint</h3>
<p>Before a house is built, the fire inspector takes the blueprint and asks: where is the emergency exit? is anything sealed shut? They <strong>do not wait for a fire</strong> to find out. A security scanner for IaC (<em>Infrastructure as Code</em>) does exactly this to your <code>.tf</code> files: it reads the blueprint, compares it to a list of rules and reports every violation. It <strong>does not call the cloud, needs no account, creates nothing</strong>. The technical name is <em>static analysis</em> (reading code without running it); each thing it reports is a <em>finding</em>; the kind of mistake it hunts is a <em>misconfiguration</em>.</p>
<p>Worth remembering: this is neither a syntax error (lesson 10.1 catches those) nor a logic error (lesson 10.2 catches those). The configuration is <em>valid and runs fine</em> — but it leaves a door open.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS — S3 permissions: Block Public Access, bucket policy, ACL and encryption</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">Security groups and NACLs</a>: what a public bucket is, how Block Public Access stops it, which ports a security group lets in. This lesson <strong>does not re-teach</strong> those ideas; it teaches how to make a <strong>machine catch</strong> them from code, before anyone presses apply.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Is the text right?</span><span class="lz-d">fmt, validate, tflint: syntax, references, conventions.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Does it behave?</span><span class="lz-d">Read the plan, terraform test, build for real then destroy.</span></div>
<div class="lz-step"><span class="lz-k">10.3 (this one)</span><span class="lz-t">Is it safe?</span><span class="lz-d">Scan for misconfigurations: public, open ports, unencrypted, secrets in code.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Does it follow the team's rules?</span><span class="lz-d">Policy as code on the plan: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">see lesson 10.4</a>.</span></div>
</div>
<p>The four layers run cheap → expensive and fast → slow. Lessons 10.1 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">static checks</a>) and 10.2 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">testing</a>) taught the first two; 10.3 is the third, and it <em>resembles</em> layer 1 in that it only reads files.</p>

<h3>Two tools, one job: Checkov and Trivy config</h3>
<p>Two open-source tools are widely used for this. Know both: a client's project may use either.</p>
<table>
<thead><tr><th></th><th>Checkov</th><th>Trivy (the <code>trivy config</code> command)</th></tr></thead>
<tbody>
<tr><td>Install</td><td>a Python package (<code>pip</code>); newest version I read on 09 Dec 2026 on PyPI was 3.4.14</td><td>a single program; newest I read on 09 Dec 2026 on the GitHub releases page was v0.77.0</td></tr>
<tr><td>Scans</td><td>Terraform, plan JSON, and many other infrastructure file types (see <a href="https://www.checkov.io/" target="_blank" rel="noopener">checkov.io</a>)</td><td>Terraform and other infrastructure config files; other <code>trivy</code> commands also scan Docker images, source code… (DevSecOps course)</td></tr>
<tr><td>Basic command</td><td><code>checkov -d .</code></td><td><code>trivy config .</code></td></tr>
<tr><td>As a gate</td><td>exits non-zero when a finding is not skipped</td><td>flag <code>--exit-code 1</code>; filter by level with <code>--severity</code></td></tr>
<tr><td>Skip with a reason</td><td>comment <code>#checkov:skip=ID:reason</code> inside the resource block, or <code>--skip-check</code></td><td>a <code>.trivyignore</code> file (supports an <code>exp:YYYY-MM-DD</code> expiry) or an <code>#trivy:ignore:&lt;ID&gt;</code> comment inside the Terraform code (see the Exceptions section)</td></tr>
</tbody>
</table>
<p>What about <strong>tfsec</strong>? It was a very popular Terraform scanner. The Trivy documentation has a note "for tfsec users" saying Trivy is where the scanning effort is being consolidated; so if you meet an old repo that still uses tfsec, read it as the "ancestor" and check the official page for how to migrate.</p>
<p>Is it worth running both? Their rule sets differ and overlap partly. A small team is fine with one; a big team sometimes runs both because each catches a few things the other misses. Do not run both just because "more is better": two overlapping lists of warnings is more reading, not more safety.</p>
<p><strong>The machine that authored this lesson has neither Checkov nor Trivy.</strong> So the "real run" blocks below use three things that do exist there (Terraform 1.5.7, gitleaks, actionlint) and a <strong>toy scanner written in Node</strong> that I wrote myself (<code>scan-sim.mjs</code>). Its output always opens with a <code>MÔ PHỎNG</code> (simulation) line. It exists only so you can <em>see</em> how a scanner thinks; for real scanning, use Checkov or Trivy on your own machine through the "Not run in this lesson" blocks.</p>

<h3>The inspector's five questions</h3>
<p>The hundreds of Checkov or Trivy rules really revolve around a few questions. Remember these five and you can read most warnings:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Who can see it from the Internet?</div><div class="lz-nsub">A bucket with a public ACL, a database with <code>publicly_accessible = true</code>. Example rules in the Checkov index: <code>CKV_AWS_20</code> (S3 public read), <code>CKV_AWS_17</code> (public RDS).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which ports are open, to whom?</div><div class="lz-nsub">Inbound traffic (<em>ingress</em>) from <code>0.0.0.0/0</code> (every IPv4 address) to an admin port. Examples: <code>CKV_AWS_24</code> (port 22, SSH), <code>CKV_AWS_25</code> (port 3389, Remote Desktop).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is data sitting still encrypted?</div><div class="lz-nsub">Encryption at rest for S3 and RDS: <code>CKV_AWS_19</code> (S3), <code>CKV_AWS_16</code> (RDS).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Who may do what?</div><div class="lz-nsub">Over-broad permissions, such as allowing every action on every resource. The <em>least privilege</em> principle: grant exactly what is needed. The toy scanner of this lesson has no such rule; Checkov and Trivy have rules of this kind — see the example right below the diagram.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is there a secret in the code?</div><div class="lz-nsub">Passwords or access keys typed straight into a <code>.tf</code> file. A specialised tool does this (gitleaks); demo below.</div></div></div>
</div>
<p>Question 4 is the one you meet most often at work. Here is an IAM policy that "grants the whole world inside the account": every action (<code>Action</code>) on every resource (<code>Resource</code>), usually because someone wanted to "get it running now, tighten later" and left it forever. This block is <strong>print-only, not run</strong> (the authoring machine has no AWS provider):</p>
<pre><code class="language-hcl"># Too broad: every action on every resource (close to admin)
resource "aws_iam_policy" "ci_too_broad" {
  name = "labflow-ci"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "*"
      Resource = "*"
    }]
  })
}

# Fix: the exact actions, the exact resource
resource "aws_iam_policy" "ci_scoped" {
  name = "labflow-ci"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["s3:GetObject", "s3:PutObject"]
      Resource = "arn:aws:s3:::labflow-media-demo/*"
    }]
  })
}</code></pre>
<p>In Checkov's Policy Index (looked up 09 Dec 2026), the rule family for <code>aws_iam_policy</code> includes: <code>CKV_AWS_63</code> ("no <code>*</code> as a statement's action"), <code>CKV_AWS_62</code> ("no full <code>*:*</code> administrative policies"), <code>CKV_AWS_355</code> ("no <code>*</code> as resource for restrictable actions"). The "too broad" version above is exactly the kind they target; I did not run Checkov, so I do not claim which IDs will show on this exact file. If the policy is written with a <code>data "aws_iam_policy_document"</code> block, the matching rule is <code>CKV_AWS_49</code>.</p>
<p>Beyond the five there is a "hygiene" group: bucket access logging (<code>CKV_AWS_18</code>) and versioning — keeping old versions of objects (<code>CKV_AWS_21</code>). They are not open doors, but without them you cannot tell what happened during an incident or roll back. Real scanners usually report this group too, so real warning counts will be <em>higher</em> than the toy's.</p>
<div class="callout warn"><p>The <code>CKV_AWS_…</code> IDs above were checked against the Policy Index page on checkov.io on 09 Dec 2026. IDs can change or be added between versions: always look them up on the official page or in your scanner's output; do not memorise them.</p></div>

<h3>Run 1: a bad configuration, and what the machine catches</h3>
<p>Below is "LabFlow" infrastructure written sloppily: an image bucket, a security group for the app server, a PostgreSQL on RDS. Each sloppy spot is a mistake real people really make. (AWS is used because the built-in rules of Checkov/Trivy cover AWS very densely — the same thinking applies to other clouds.)</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

resource "aws_s3_bucket" "media" {
  bucket = "labflow-media-demo"
}

resource "aws_s3_bucket_acl" "media" {
  bucket = aws_s3_bucket.media.id
  acl    = "public-read"
}

resource "aws_security_group" "app" {
  name        = "labflow-app"
  description = "LabFlow app server"

  ingress {
    description = "ssh from anywhere"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "postgres from anywhere"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "https"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "labflow" {
  identifier          = "labflow-pg"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "labflow"
  password            = var.db_password
  publicly_accessible = true
  storage_encrypted   = false
}

variable "db_password" {
  type      = string
  sensitive = true
}</code></pre>
<p>First check the syntax with <code>terraform fmt</code> (lesson 10.1) — this file is written <em>correctly</em>, and that is the scary part:</p>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)</div>
<p>The text is right; <code>validate</code> would most likely pass too (I could not run it: it needs the AWS provider download). Now let the toy scanner read it:</p>
<div class="out">$ node scan-sim.mjs bad
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: bad/ (4 resources)
FAILED     S3_PUBLIC_ACCESS_BLOCK   aws_s3_bucket.media  (main.tf:10)  no aws_s3_bucket_public_access_block points at this bucket
FAILED     S3_ENCRYPT               aws_s3_bucket.media  (main.tf:10)  no server_side_encryption_configuration points at this bucket
FAILED     S3_PUBLIC_ACL            aws_s3_bucket_acl.media  (main.tf:16)  acl = "public-read"
FAILED     SG_ADMIN_PORT            aws_security_group.app  (main.tf:23)  ingress port 22 open to 0.0.0.0/0
FAILED     SG_DB_PORT               aws_security_group.app  (main.tf:31)  ingress port 5432 open to 0.0.0.0/0
FAILED     RDS_PUBLIC               aws_db_instance.labflow  (main.tf:55)  publicly_accessible = true
FAILED     RDS_ENCRYPT              aws_db_instance.labflow  (main.tf:56)  storage_encrypted = false
passed: 0  failed: 7  skipped: 0  unresolved: 0
(exit code 1)</div>
<p>Read line by line: bucket <code>media</code> has no public-access block and declares no encryption (on real AWS, S3 has encrypted every new object with its own key, SSE-S3, since 5 January 2023 even without this block, so the real Checkov may let <code>CKV_AWS_19</code> pass here; the toy rule only asks you to state it in code); the ACL is <code>public-read</code> (line 16); the security group opens ports 22 and 5432 to <code>0.0.0.0/0</code>; RDS is both public and unencrypted. The exit code is 1 — that is what turns CI red.</p>
<p>Notice <strong>what the machine does not report</strong>: port 443 open to everyone (the last rule of the security group). That is a website's HTTPS port — open on purpose. Good rules target admin and database ports rather than forbid everything open. If an image bucket really must be public (like a website's public images), that belongs to the "Exceptions with a reason" part below — not to switching the scanner off.</p>
<div class="callout warn"><p><strong>What this simulation keeps and drops.</strong> It reads <em>the file above itself</em> with a tiny HCL reader, then applies seven hand-written rules modelled on the <a href="https://www.checkov.io/5.Policy%20Index/terraform.html" target="_blank" rel="noopener">Checkov rule index</a>. It <strong>drops</strong>: functions, variables, modules, hundreds of other rules, severity levels, the full reference graph. Do not read its result as Checkov's result.</p></div>
<p>The core of a toy rule is short enough to read in one breath — so you can see there is no magic:</p>
<pre><code class="language-javascript">const portCovered = (blk, ports) =&gt; {
  const from = blk.attrs.from_port?.v; const to = blk.attrs.to_port?.v; const cidrs = blk.attrs.cidr_blocks?.v;
  if (typeof from !== 'number' || typeof to !== 'number' || !Array.isArray(cidrs)) return [];
  return cidrs.includes('0.0.0.0/0') ? ports.filter((p) =&gt; from &lt;= p &amp;&amp; p &lt;= to) : [];
};</code></pre>
<p>"An admin port open to the Internet" means: an <code>ingress</code> block, a from–to port range containing 22, and a CIDR list (<em>CIDR</em> — a way to write an IP range; <code>0.0.0.0/0</code> means "all") containing <code>0.0.0.0/0</code>. Real scanners do the same thing with a complete HCL parser.</p>
<p>With real Checkov you type the following (this block is <strong>not run in this lesson</strong>):</p>
<pre><code class="language-bash">cd bad
checkov -d . --framework terraform --compact --quiet
echo "exit code: $?"
trivy config --exit-code 1 --severity HIGH,CRITICAL .</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Checkov or Trivy) — on your machine you should see:</strong> Checkov prints a list of <code>Check: CKV_AWS_… FAILED</code> entries, each with the resource name, file and line range; among them must be entries for port 22 (<code>CKV_AWS_24</code>), public RDS (<code>CKV_AWS_17</code>), unencrypted RDS (<code>CKV_AWS_16</code>) and a publicly readable bucket (<code>CKV_AWS_20</code>). There will be <em>more than 7</em> entries because the real tool also reports logging, versioning… Trivy prints a table of rule ID, severity and resource. <strong>Done when:</strong> both commands exit non-zero and you can point to the line of <code>main.tf</code> behind each warning for port 22, port 5432 and public RDS.</p></div>

<h3>Fix it until green, then ask: does green mean safe?</h3>
<p>The fix: add a public-access block and encryption to the bucket, drop the public ACL, narrow port 22 to the office range (<code>203.0.113.0/24</code> is an address range reserved for documentation examples), take port 5432 off the Internet, make RDS non-public and encrypted:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

variable "db_password" {
  type      = string
  sensitive = true
}

resource "aws_s3_bucket" "media" {
  bucket = "labflow-media-demo"
}

resource "aws_s3_bucket_public_access_block" "media" {
  bucket                  = aws_s3_bucket.media.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "media" {
  bucket = aws_s3_bucket.media.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_security_group" "app" {
  name        = "labflow-app"
  description = "LabFlow app server"

  ingress {
    description = "ssh from the office only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["203.0.113.0/24"]
  }

  ingress {
    description = "https"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "labflow" {
  identifier          = "labflow-pg"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "labflow"
  password            = var.db_password
  publicly_accessible = false
  storage_encrypted   = true
}</code></pre>
<div class="out">$ node scan-sim.mjs good
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: good/ (5 resources)
passed: 6  failed: 0  skipped: 0  unresolved: 0
(exit code 0)

$ node scan-sim.mjs good --verbose
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: good/ (5 resources)
PASSED     S3_PUBLIC_ACCESS_BLOCK   aws_s3_bucket.media  (main.tf:15)
PASSED     S3_ENCRYPT               aws_s3_bucket.media  (main.tf:15)
PASSED     SG_ADMIN_PORT            aws_security_group.app  (main.tf:37)
PASSED     SG_DB_PORT               aws_security_group.app  (main.tf:37)
PASSED     RDS_PUBLIC               aws_db_instance.labflow  (main.tf:58)
PASSED     RDS_ENCRYPT              aws_db_instance.labflow  (main.tf:58)
passed: 6  failed: 0  skipped: 0  unresolved: 0
(exit code 0)</div>
<p>The toy scanner (seven rules) has no findings left. But pause on the word "green" for a moment.</p>
<div class="callout warn"><p><strong>The toy scanner's green is not real Checkov's green.</strong> With real Checkov, the "good" version only clears the errors from the five questions (ports 22/5432 open to the Internet, public RDS, public bucket). A "hygiene" group remains, which the hundreds of rules of the real tool add. Looked up in the Policy Index on 09 Dec 2026, IDs that may show on this file: bucket — <code>CKV_AWS_18</code> (access logging), <code>CKV_AWS_21</code> (versioning), <code>CKV_AWS_144</code> (cross-region replication), <code>CKV_AWS_145</code> (KMS encryption by default); RDS — <code>CKV_AWS_157</code> (Multi-AZ), <code>CKV_AWS_118</code> (enhanced monitoring — finer-grained metrics), <code>CKV_AWS_133</code> (backup policy), <code>CKV_AWS_293</code> (deletion protection). I could not run Checkov on the authoring machine, so I give no count; the number depends on the version. <strong>KMS</strong> (<em>Key Management Service</em>) is AWS's key service: an encryption key <em>you</em> manage — you decide who may use it and can revoke it; the <code>AES256</code> in the file above is a key held by S3 itself, which you do not control. So the pass criterion of this lesson is: <strong>no entry left about port 22/5432, public RDS or a public bucket</strong> — not "fully green". For the remaining hygiene items you fix them gradually or write an exception with a reason (next part).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the scanner is green so the infrastructure is safe".</strong> Green only means: <em>no violation of the rules the machine currently has</em>. In the file above, port 22 is still open to a whole <code>/24</code> (256 addresses) — the machine cannot know whether that range is really your office. The bucket is encrypted with <code>AES256</code>, not yet with your own KMS key (a different rule demands KMS — look it up in the Policy Index). And the machine has no idea whether the RDS password is strong. How to avoid it: treat the scanner as a <em>filter for common mistakes</em>, not a safety certificate; humans still review, and the team still has <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">its own policies</a> for what generic rules cannot know.</p></div>

<h3>Scan the source or scan the plan? One file, two views</h3>
<p>A scanner can read the <strong><code>.tf</code> files</strong> (source) or the <strong>plan as JSON</strong> printed by <code>terraform show -json</code> — already used in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">lesson 10.2</a>. The difference is large once the configuration uses variables, <code>for_each</code> or modules: in the source you see only the <em>recipe</em> (<code>var.rules</code>), in the plan you see the <em>finished values</em>.</p>
<p>This is a <strong>real run</strong> with Terraform 1.5.7. Because the authoring machine cannot download the AWS provider, I use <code>terraform_data</code> (a built-in resource, no provider needed) as a stand-in for "security group rules": three rules, created with <code>for_each</code> from a variable.</p>
<pre><code class="language-hcl">variable "rules" {
  type = map(object({
    port = number
    cidr = string
  }))
}

# Stand-in for aws_security_group_rule: terraform_data needs no provider,
# so it can be planned offline. The scanner reads the fields of "input".
resource "terraform_data" "ingress" {
  for_each = var.rules

  input = {
    direction = "ingress"
    port      = each.value.port
    cidr      = each.value.cidr
  }
}</code></pre>
<pre><code class="language-hcl">rules = {
  ssh = {
    port = 22
    cidr = "203.0.113.0/24"
  }
  web = {
    port = 443
    cidr = "0.0.0.0/0"
  }
  db = {
    port = 5432
    cidr = "0.0.0.0/0"
  }
}</code></pre>
<p>Let the toy scanner read the <em>source</em>, then make a real plan, print the values with <code>jq</code>, and let it read the <em>plan</em>:</p>
<div class="out">$ node scan-sim.mjs plan-scan   # reads the .tf source
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: plan-scan/ (1 resources)
UNRESOLVED SG_ADMIN_PORT            terraform_data.ingress  (main.tf:13)  input uses var./each. - the value only exists at plan time
UNRESOLVED SG_DB_PORT               terraform_data.ingress  (main.tf:13)  input uses var./each. - the value only exists at plan time
passed: 0  failed: 0  skipped: 0  unresolved: 2
(exit code 0)

$ terraform show -json tfplan | jq (the ingress inputs)
{"address":"terraform_data.ingress[&#92;"db&#92;"]","input":{"cidr":"0.0.0.0/0","direction":"ingress","port":5432}}
{"address":"terraform_data.ingress[&#92;"ssh&#92;"]","input":{"cidr":"203.0.113.0/24","direction":"ingress","port":22}}
{"address":"terraform_data.ingress[&#92;"web&#92;"]","input":{"cidr":"0.0.0.0/0","direction":"ingress","port":443}}
(exit code 0)

$ node scan-sim.mjs --plan plan.json   # reads the resolved plan
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: plan JSON plan.json
FAILED     SG_DB_PORT               terraform_data.ingress["db"]  (plan)  ingress port 5432 open to 0.0.0.0/0
passed: 5  failed: 1  skipped: 0  unresolved: 0
(exit code 1)</div>
<p>The source scan returns <code>UNRESOLVED</code>: it sees <code>each.value.port</code> but cannot know the value. The exit code is 0 — if CI looks only at the exit code, <strong>the rule exposing port 5432 to the Internet slips through quietly</strong>. Reading the plan shows at once that <code>terraform_data.ingress["db"]</code> opens port 5432 to <code>0.0.0.0/0</code>. Note the rule does <em>not</em> flag the <code>web</code> rule (port 443) — on purpose, as above.</p>
<div class="callout warn"><p><strong>Do not over-generalise the <code>UNRESOLVED</code> result.</strong> It is a limit of the <em>toy scanner</em>: my tiny HCL reader does not resolve variables. Checkov and Trivy have their own HCL evaluators and do much more. Checkov takes variable defaults and plugs them into the references (its "Handling Variables" page) and accepts extra value files with <code>--var-file</code>; Trivy evaluates variables and other elements of Terraform files and accepts value files with <code>--tf-vars</code>. I only checked the official pages for variables and tfvars; I have not checked locals and local modules, so this lesson does not claim they are resolved.</p>
<p>What they <strong>still miss</strong>: (1) <em>computed</em> values — known only after creation (generated IDs, IP addresses, DNS names); (2) <em>data sources</em> — they need the provider at plan time, and a static scanner does not call providers; (3) <em>remote modules not yet downloaded</em> — the scanner cannot see inside. The Terraform page of the Trivy 0.77 docs says it plainly: values of kinds (1) and (2) are treated as <code>unknown</code> or fall back to defaults, so they can cause false positives or false negatives. And the plan is no oracle either: anything still <code>(known after apply)</code> is unknown to the plan too; that page also notes that plan JSON lacks reference information inside expressions using <code>each</code>/<code>count</code>.</p>
<p>So the reason to scan the plan is: it holds the <em>final values Terraform has already computed</em> for every copy, so there is less guessing — not that source scanning is "blind". Doing both is the cheapest way to cover both kinds of gaps.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scan the source</span><span class="lz-d">Fast, no init, no token. The toy scanner resolves no variables; Checkov/Trivy resolve most of them but still miss computed values and remote modules.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">terraform plan -out</span><span class="lz-d">Terraform computes the real value of every resource.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">show -json → scan the plan</span><span class="lz-d">Sees every for_each copy. Needs init and read access, slower.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Approve, then apply</span><span class="lz-d">Both results attached to the PR for the reviewer.</span></div>
</div>
<p>How it is done in practice: scan the source at pre-commit and on every PR (cheap, catches most), add a plan scan at the PR step that already has a plan (catches what variables and modules hide). Both tools accept plan JSON: Checkov per its "Terraform Plan Scanning" page (<code>terraform show -json tfplan.binary &gt; tfplan.json</code> then <code>checkov -f tfplan.json</code>), Trivy per the Terraform page of the 0.77 docs (<code>trivy config tfplan.json</code>). I could not run these two commands on the authoring machine.</p>
<div class="callout danger"><p><strong>Plan files and plan JSON may contain sensitive values.</strong> Do not publish them as public CI "artifacts". The reason is the same as in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3 — state security</a>: Terraform records real values even when you marked them <code>sensitive = true</code>.</p></div>

<h3>Secrets in code: gitleaks catches them for real</h3>
<p>Question 5 — a password or key typed straight into a <code>.tf</code> file — is not what Checkov or Trivy config do best; the specialised tool is <strong>gitleaks</strong> (the authoring machine has version 8.30.1). Demo: I <strong>generate a fake key at run time</strong> (in the format of an AWS access key: <code>AKIA</code> + 16 random characters), write it into a temporary <code>main.tf</code>, then scan. The key is never written literally in the lesson; gitleaks runs with <code>--redact</code> so it does not print it either:</p>
<div class="out">$ gitleaks dir . --redact -v --no-banner
Finding:     REDACTED
Secret:      REDACTED
RuleID:      aws-access-token
Entropy:     3.684184
File:        ./secrets/main.tf
Line:        3
Fingerprint: ./secrets/main.tf:aws-access-token:3

11:36AM INF scanned ~89 bytes (89 bytes) in 1.79ms
11:36AM WRN leaks found: 1
(exit code 1)</div>
<p>You see: rule <code>aws-access-token</code>, the file, line 3, and the value masked as <code>REDACTED</code>. Exit code 1 → it can block a commit or a PR. (The <code>Entropy</code> line — how "random" the string is — changes on every run because the key is random; the number above is from the exact run copied into this lesson.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "deleting the key from the file fixes it".</strong> A key that was ever in a commit is still in Git history and anyone who clones can get it. The right move is to <strong>rotate (revoke) the key at once</strong>, then clean the code. ↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security — Secrets leaked in Git history</a>. How to prevent it in IaC: never write secrets into <code>.tf</code>; pass them through a variable (<code>TF_VAR_db_password</code>) or a secret store — and remember the value can still end up in state (lesson 4.3).</p></div>
<p>Secret scanners in the pipeline (gitleaks, TruffleHog, GitHub push protection) are a topic of the <a href="/courses/devsecops">DevSecOps</a> course — still being written, you will learn them in depth there. For now remember: IaC has two separate kinds of security bug — <em>misconfiguration</em> (Checkov/Trivy) and <em>leaked secrets</em> (gitleaks) — and you need both.</p>

<h3>Exceptions with a reason: three honest answers to a warning</h3>
<p>When the machine flags something, you have exactly three honest options:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">One</span><span class="lz-t">Fix</span><span class="lz-d">The default. Most warnings end here.</span></div>
<div class="lz-step"><span class="lz-k">Two</span><span class="lz-t">Accept, with a reason and an expiry</span><span class="lz-d">The risk is real but the trade-off is worth it. Write the reason, who approved, until when.</span></div>
<div class="lz-step"><span class="lz-k">Three</span><span class="lz-t">False positive</span><span class="lz-d">The machine misread the context. Record why it is wrong; if it repeats, tell the tool's maintainers.</span></div>
</div>
<p>Two and three need a place to be recorded — in the code, next to the resource, so the next person (and the PR reviewer) sees it. Checkov uses a comment inside the resource block; according to its official page the syntax is <code>checkov:skip=&lt;rule ID&gt;:&lt;reason&gt;</code> and the reason is <em>optional</em> — meaning the tool lets you skip <strong>without any explanation</strong>. Below are three buckets, one kind of exception each:</p>
<pre><code class="language-hcl">variable "db_password" {
  type      = string
  sensitive = true
}

resource "aws_s3_bucket" "logs" {
  #checkov:skip=CKV_AWS_19:logs bucket holds only public build logs; revisit when KMS key exists until=2027-03-01
  bucket = "labflow-build-logs"
}

resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket" "old" {
  #checkov:skip=CKV_AWS_19:temporary copy for the migration until=2026-11-01
  bucket = "labflow-old-copy"
}

resource "aws_s3_bucket_public_access_block" "old" {
  bucket                  = aws_s3_bucket.old.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket" "tmp" {
  #checkov:skip=CKV_AWS_19
  bucket = "labflow-tmp"
}

resource "aws_s3_bucket_public_access_block" "tmp" {
  bucket                  = aws_s3_bucket.tmp.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}</code></pre>
<p>Bucket <code>logs</code> has a reason and a distant expiry; bucket <code>old</code> has a reason but its expiry has passed; bucket <code>tmp</code> skips with not a word of explanation. Run the toy scanner with "today" fixed at 2026-12-09, run one has the <strong>expiry check</strong> on (it reads <code>until=…</code> in the reason) but does <em>not yet</em> require a reason; run two adds <strong>required reasons</strong> (flag <code>--require-reason</code>). Both are team rules, not Checkov features:</p>
<div class="out">$ node scan-sim.mjs skip
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: skip/ (6 resources)
FAILED     TEAM_EXCEPTION_EXPIRED   aws_s3_bucket.old  (main.tf:19)  skip of CKV_AWS_19 expired on 2026-11-01 (today 2026-12-09)
SKIPPED    S3_ENCRYPT               aws_s3_bucket.logs  (main.tf:6)  reason: logs bucket holds only public build logs; revisit when KMS key exists until=2027-03-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.old  (main.tf:19)  reason: temporary copy for the migration until=2026-11-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.tmp  (main.tf:32)  reason: (none)
passed: 3  failed: 1  skipped: 3  unresolved: 0
(exit code 1)

$ node scan-sim.mjs skip --require-reason
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: skip/ (6 resources)
FAILED     TEAM_EXCEPTION_EXPIRED   aws_s3_bucket.old  (main.tf:19)  skip of CKV_AWS_19 expired on 2026-11-01 (today 2026-12-09)
FAILED     TEAM_EXCEPTION_NEEDS_REASON aws_s3_bucket.tmp  (main.tf:32)  skip of CKV_AWS_19 has no reason
SKIPPED    S3_ENCRYPT               aws_s3_bucket.logs  (main.tf:6)  reason: logs bucket holds only public build logs; revisit when KMS key exists until=2027-03-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.old  (main.tf:19)  reason: temporary copy for the migration until=2026-11-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.tmp  (main.tf:32)  reason: (none)
passed: 3  failed: 2  skipped: 3  unresolved: 0
(exit code 1)</div>
<p>Look closely at the <code>FAILED</code> lines: run one already catches bucket <code>old</code> (<code>TEAM_EXCEPTION_EXPIRED</code>, exit code 1) because the expiry check is on — but bucket <code>tmp</code> still <strong>passes silently</strong>: a skip with not a word of explanation and nobody asks. Run two adds <code>--require-reason</code> and catches <code>tmp</code> too (<code>TEAM_EXCEPTION_NEEDS_REASON</code>); the <code>failed</code> count goes from 1 to 2. Lesson: "expired" and "must have a reason" are two independent rules, and with only one there is a hole. The <code>until=…</code> inside the reason and both rules are a <strong>team convention</strong>, simulated with code I wrote; Checkov (its Suppressing and Skipping page) makes the reason optional and has no built-in expiry for exceptions.</p>
<p>Trivy has more built in. Checked against the Trivy 0.77 docs (the "Filtering" section): (1) a <code>.trivyignore</code> file, one ID per line, with an expiry added as <code>exp:YYYY-MM-DD</code> (for example <code>AVD-AWS-0089 exp:2027-03-01</code>; the page shows <code>CVE-2019-14697 exp:2023-01-01</code> and says the file works for misconfigurations too); (2) a <code>.trivyignore.yaml</code> file (marked experimental, pointed to with <code>--ignorefile</code>) with an <code>expired_at</code> field; (3) an exception <strong>inside the Terraform code</strong> with an inline <code># trivy:ignore</code> comment — the Terraform page of the 0.77 docs mentions it; the usual form is <code>#trivy:ignore:&lt;ID&gt;</code> placed above the resource block. A date written straight into the inline comment: I did not see it on the page, so it is <strong>not certain</strong> — read the page before relying on it.</p>
<p>Besides the local comment there is <code>--skip-check CKV_AWS_20</code> (skip one rule for <em>the whole scan</em>, wildcards such as <code>CKV_AWS*</code> are supported). Careful: it is far heavier-handed than a comment on one resource.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an exception with no reason, no expiry, and forgotten.</strong> The day a <code>skip</code> is added everyone remembers why; six months later nobody dares remove it. The exception becomes hidden debt: that resource is <em>no longer checked</em>, forever. How to avoid it: make the reason mandatory (a simple CI rule blocks an empty <code>skip</code>), give it an expiry, and have a reviewer approve it in the PR. A good exception is text you would dare read aloud to the reviewer.</p></div>
<p>A plain-life principle: keep the exception <strong>as small as possible</strong>. If a website's image bucket must be public, only that bucket may be public, and it must still be encrypted and still have logging; do not switch off the whole S3 rule family for one bucket.</p>

<h3>Hook it into the path: a red PR for a bad configuration</h3>
<p>A scanner is only worth something if it runs <strong>every time</strong>, independent of anyone's memory. A minimal GitHub Actions workflow — checked by <code>actionlint</code> and re-read with js-yaml — runs both tools on the <code>infra/</code> directory:</p>
<pre><code class="language-yaml">name: iac-scan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
jobs:
  scan:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Checkov (pinned version)
        run: |
          python3 -m venv "$RUNNER_TEMP/venv"
          "$RUNNER_TEMP/venv/bin/pip" install "checkov==3.4.14"
          "$RUNNER_TEMP/venv/bin/checkov" -d infra --framework terraform --quiet --compact
      - name: Trivy config (pinned image tag)
        run: |
          docker run --rm -v "$PWD/infra:/infra:ro" aquasec/trivy:0.77.0 &#92;
            config --exit-code 1 --severity HIGH,CRITICAL /infra</code></pre>
<div class="out">$ actionlint iac-scan.yml

(exit code 0)

$ shellcheck-ish: js-yaml top-level keys
name, on, permissions, jobs
actions/checkout | Checkov (pinned version) | Trivy config (pinned image tag)
(exit code 0)</div>
<ul>
<li><code>permissions: contents: read</code> — the job only needs to read code; least privilege for the scanner itself.</li>
<li><code>checkov==3.4.14</code> and image <code>aquasec/trivy:0.77.0</code> — <strong>pinned versions</strong>. Unpinned, a new release with new rules can turn your PR red some Monday morning when nobody touched anything. Better still is pinning by <strong>digest</strong>: the hash of the image content itself, written as <code>aquasec/trivy@sha256:&lt;64 hex characters&gt;</code>. A tag such as <code>0.77.0</code> is only a label, and the image owner can push that label onto different content; a digest changes whenever the content changes. You get the digest from the <code>Digest: sha256:…</code> line that <code>docker pull</code> prints (I did not run Docker on the authoring machine). About the tag: I checked Docker Hub on 09 Dec 2026 — the Trivy image has tag <code>0.77.0</code> <strong>without a v</strong> (a tag <code>v0.77.0</code> does not exist), even though the GitHub releases page calls that release <code>v0.77.0</code>; the pip package has no v either: <code>checkov==3.4.14</code>.</li>
<li><code>--exit-code 1 --severity HIGH,CRITICAL</code> for Trivy: only serious findings block; low ones are reported, not blocking.</li>
<li><code>actions/checkout</code> pinned to a full SHA (as in lesson 10.1).</li>
</ul>
<h4>Modules from a registry or Git</h4>
<p>A scanner only sees the code it has. If <code>main.tf</code> calls <code>module "eks" { source = "terraform-aws-modules/eks/aws" }</code>, the module content lives outside the repo. With Checkov, add a flag so it downloads and scans external modules too (per its "Scanning Third-Party Terraform Modules" page; private modules need a token through environment variables, see that page):</p>
<pre><code class="language-bash">checkov -d infra --framework terraform --download-external-modules true</code></pre>
<p>Trivy <strong>downloads remote modules by itself while scanning</strong> (per the Terraform page of the 0.77 docs, on by default and it cannot be turned off from the command line). A safety consequence: scanning a stranger's repo can make Trivy call out to hosts chosen by the repo's author, so in CI allow outbound traffic only to registries you trust. The <code>--tf-exclude-downloaded-modules</code> flag only hides the findings of downloaded modules; it does not stop the download. (The two commands above are print-only; I could not run them.)</p>
<h4>Sending results to the GitHub Security tab with SARIF</h4>
<p><strong>SARIF</strong> (<em>Static Analysis Results Interchange Format</em>) is a standard JSON format for scanner results. GitHub reads it and shows each finding as an alert in the Security → Code scanning tab, right on the line of code in the PR, instead of a long log in the Actions tab. Both tools can emit SARIF: Checkov with <code>--output sarif</code> (<code>-o sarif</code>), Trivy with <code>--format sarif --output trivy.sarif</code>. Then use the <code>github/codeql-action/upload-sarif</code> action. This step needs the <code>security-events: write</code> permission for the job, so set it on this job alone instead of widening the whole workflow. A sample to try (<strong>print-only, not run through actionlint</strong>; replace <code>&lt;SHA&gt;</code> with the full commit SHA of the version you choose, pinned like <code>actions/checkout</code>):</p>
<pre><code class="language-yaml">permissions:
  contents: read
  security-events: write   # only this job needs it, to upload the SARIF
steps:
  - run: checkov -d infra --framework terraform -o sarif --output-file-path results || true
    # "|| true" so the scan step does not stop the job: we want the upload step to run
  - uses: github/codeql-action/upload-sarif@&lt;SHA&gt;
    with:
      sarif_file: results/results_sarif.sarif   # the name Checkov uses inside that folder</code></pre>
<p>Two notes: private repositories may need a paid GitHub plan to use Code scanning (<strong>not certain</strong>, read the GitHub page); and because <code>|| true</code> swallows the exit code, keep another scan step (like the workflow above) as the blocking gate.</p>
<p>Rolling a scanner into an existing repo usually produces a lot of old warnings. Do not switch blocking on at once: first run in report-only mode (Checkov has a <code>--soft-fail</code> flag — it still exits 0), let the team read, fix the most serious gradually, then switch blocking on and block only <em>new</em> findings. The concrete technique is a <strong>baseline</strong>: record the list of current warnings and from then on report only what is not in the list. Checkov does it with <code>--create-baseline</code> (writes a <code>.checkov.baseline</code> file) and then <code>--baseline .checkov.baseline</code> on later runs. This is familiar ground from the DevSecOps course, where you will learn it in depth.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — downloading the scanner from the Internet and running it directly.</strong> A line like <code>curl … | bash</code> in CI means you run someone else's code with your secrets. The <strong>Codecov</strong> incident (official security notice, updated from April 2021): the "Bash Uploader" script was modified to send the CI's environment variables out, and customers had to rotate all CI secrets. A security scanner is software too — pin its version and take it from the official source.</p></div>

<div class="callout danger"><p><strong>A real misconfiguration incident: Twilio, 19 July 2020.</strong> According to Twilio's official incident report (read 09 Dec 2026): one of their S3 buckets serving public content had the access policy of one path configured incorrectly; because of that, a bad actor uploaded a modified copy of the <code>TaskRouter JS SDK</code> JavaScript library (version v1.20 only) with injected code. The modified file may have stayed on the CDN or in browser caches for up to 24 hours after Twilio replaced it. Twilio judged it an opportunistic attack aimed at open S3 buckets across the Internet, not at them in particular. This is exactly the kind of mistake this lesson teaches: a configuration that is <em>valid and works</em>, but whose permissions are too wide. Prevention of the same kind: lock the bucket with Block Public Access, grant minimal write permission and let a configuration scanner (questions 1 and 4) review the bucket policy before apply. <strong>Not certain:</strong> I do not claim which specific Checkov or Trivy rule would catch Twilio's exact policy, and I give no numbers beyond the report. This incident is not in the course's list of pre-verified incidents; I use only what the report page states.</p></div>
<p>Keep the two kinds apart: <strong>Codecov</strong> (above) is a supply-chain case — a tool you trusted was altered; <strong>Twilio</strong> is a misconfiguration — your own resource was open too wide. IaC scanners defend against the second kind.</p>

<h3>Run it step by step (reproducible on your machine)</h3>
<p>You need: Terraform 1.5 or newer (installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lab lesson 0.1</a>), Python 3 to install Checkov (<code>pip install checkov</code>, or follow the <a href="https://www.checkov.io/" target="_blank" rel="noopener">official page</a>), and optionally Trivy. Parts 1–2 need only Terraform — no token or cloud account.</p>
<ol>
<li>Create the directory <code>scan-lab/plan-scan</code> with the two files <code>main.tf</code> and <code>terraform.tfvars</code> copied from the lesson.</li>
<li>Run it for real, then <strong>read the JSON</strong> under <code>resource_changes</code>; finally <code>apply</code> so a state exists (<code>terraform_data</code> needs no provider, so the apply is local and touches no cloud):</li>
</ol>
<pre><code class="language-bash">cd scan-lab/plan-scan
terraform init
terraform plan -out=tfplan
terraform show -json tfplan | jq -c '.resource_changes[] | {address, input: .change.after.input}'
terraform apply tfplan</code></pre>
<div class="callout ok"><p><strong>On your machine you should see</strong> (needs <code>jq</code>; or open <code>terraform show -json tfplan</code> directly and find <code>resource_changes</code>): three JSON lines, each with an <code>address</code> like <code>terraform_data.ingress["db"]</code> and an <code>input</code> with <code>cidr</code>, <code>direction</code>, <code>port</code> exactly as in <code>terraform.tfvars</code>. <strong>Done when:</strong> you see the <code>db</code> rule with port 5432 and <code>0.0.0.0/0</code>, and <code>apply</code> reports <code>Apply complete! Resources: 3 added</code>.</p></div>
<ol start="3">
<li>In <code>terraform.tfvars</code>, change the <code>cidr</code> of the <code>db</code> rule to <code>"10.0.0.0/8"</code> and run <code>terraform plan</code>. Only after the <code>apply</code> of step 2 is there a state to compare against; this is my real result:</li>
</ol>
<div class="out">$ terraform apply tfplan   # last 3 lines
terraform_data.ingress["web"]: Creation complete after 0s [id=4130659f-7609-1f27-8154-e4077968d93c]

Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan   # after editing cidr (excerpt)
  # terraform_data.ingress["db"] will be updated in-place
  ~ resource "terraform_data" "ingress" {
        id     = "1ed60a97-d112-c71e-118d-010ce24778de"
      ~ input  = {
          ~ cidr      = "0.0.0.0/0" -&gt; "10.0.0.0/8"
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - cidr      = "0.0.0.0/0"
          - direction = "ingress"
          - port      = 5432
        } -&gt; (known after apply)
    }
Plan: 0 to add, 1 to change, 0 to destroy.
(exit code 0)</div>
<p>Expected: <code>~ update in-place</code> for <code>terraform_data.ingress["db"]</code>, with <code>input.cidr</code> changing from <code>"0.0.0.0/0"</code> to <code>"10.0.0.0/8"</code>, and <code>Plan: 0 to add, 1 to change, 0 to destroy</code>. Changing <code>input</code> only updates in place, so the marker is <code>~</code>, not <code>-/+</code> (<code>-/+</code> appears only when the changed thing forces replacement, such as <code>triggers_replace</code>). If you forget the <code>apply</code>, the plan is still <code>+</code> (create) for all three rules and there is no diff at all. The <code>~</code> line with its <code>change.actions</code> and new <code>change.after</code> is what a plan scanner would read.</p>
<ol start="4">
<li>Create <code>scan-lab/bad</code>, copy <code>bad/main.tf</code>, run Checkov and Trivy as in the block above. Count the findings and match them against the inspector's five questions.</li>
<li>Copy <code>good/main.tf</code>, run again. The entries about ports 22/5432, public RDS and the public bucket must disappear; real Checkov still reports the hygiene group (logging, versioning, KMS, Multi-AZ…) — that is normal. Pick one remaining entry, add a <code>#checkov:skip=…:reason</code> comment and see whether the SKIPPED entry shows the reason.</li>
</ol>

<h3>The attacker's corner and the limits: a scanner reads code, not the running machine</h3>
<p>Attackers do not read your code. They <strong>scan the Internet</strong> for whatever is exposed: readable buckets, admin and database ports that answer. That is automated and constant, so a port 22 or 5432 open to everyone is almost certain to be tried as soon as it opens — nobody has to target you in particular. An IaC scanner stops that door from <em>ever existing</em>.</p>
<p>But it has three limits you must know:</p>
<ul>
<li><strong>It reads code, not reality.</strong> Someone editing by hand in the cloud console (drift — lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>) makes the real infrastructure differ from the code; the scanner stays green. A similar story on cuongthai.com itself: an sshd drop-in named <code>70-…</code> was "written" but lost to the <code>50-cloud-init</code> file, so the <em>written</em> configuration had no <em>effect</em>. A scanner that reads only the <code>70-…</code> file sees green. To know the truth you must ask the running machine (drift checks, effective-config checks).</li>
<li><strong>Built-in rules favour the big providers.</strong> The shipped rules concentrate on AWS/Azure/Google Cloud. For smaller providers such as Cloudflare (DNS, R2) I do not claim a number of rules; check the official page before trusting a "green". What the team needs but the generic set lacks becomes its own policy — lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4</a>.</li>
<li><strong>It does not understand intent.</strong> Port 443 open to everyone is right, port 5432 open to everyone is wrong — the machine knows only because someone wrote a rule. A rule that disagrees with intent is either noisy (false positives) or silent (misses).</li>
</ul>
<p>Depth on cloud and container security (Docker images, Kubernetes, cloud accounts) lives in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course — still being written, you will learn it in depth there.</p>

<h3>With cuongthai.com: when is it worth doing?</h3>
<p>Today cuongthai.com is one VPS, Docker Compose and scripts, so there are no AWS Terraform files to scan. But <strong>the five questions still apply by hand</strong>, and you can answer them today:</p>
<ul>
<li>Questions 1–2 (who sees it, which ports): are the PostgreSQL and Redis ports <em>published</em> on the VPS? In Compose, <code>ports: "5432:5432"</code> opens the port on every network interface of the machine. According to Docker's documentation, Docker writes its own network rules, which can bypass even the <code>ufw</code> firewall; read Docker's packet filtering page before trusting the firewall to hide it. Bind to <code>127.0.0.1</code>, or publish no port if only other containers need it.</li>
<li>Question 3: media on R2 — which bucket is public <em>on purpose</em>, which is not?</li>
<li>Question 5: <code>/opt/…/.env</code> is not in Git; what about <code>deploy-nha.sh</code> and the config files? Run gitleaks over the repo once — it takes a minute.</li>
</ul>
<p>When is it worth wiring Checkov/Trivy into a PR? When you have <strong>Terraform files describing cloud resources and people who review them</strong> (a SWP391 team project, or a client project). For one VPS + scripts, a manual checklist + gitleaks is enough; adding a scanner then adds noise for little gain.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Your first week on an outsourcing project</strong> is often inheriting Terraform someone else wrote. The first worthwhile job: run Checkov/Trivy on that repo to get a "security debt table" and learn the scariest spots (open ports, public buckets) before touching anything. Do not mass-fix — record, then ask the owner.</li>
<li>The scanner runs at <strong>pre-commit</strong> (fast), on the <strong>PR</strong> (the gate) and on a <strong>schedule</strong> (because new rules can catch old things).</li>
<li>Serious findings (HIGH/CRITICAL) block the merge; low ones become tickets. Old warnings are "frozen" as a <em>baseline</em> and only new ones block — so the team is not paralysed.</li>
<li><strong>Exceptions</strong> go through a PR, with a reason, a reviewer and an expiry; a periodic report counts the open exceptions.</li>
<li><strong>External modules and SARIF</strong>: real projects often call modules from a registry or Git, so Checkov needs <code>--download-external-modules true</code> (Trivy downloads them itself); push results to the GitHub Security tab with SARIF and <code>upload-sarif</code> so alerts appear right on the PR (see "Hook it into the path").</li>
<li>The plan scan sits beside the <code>plan</code> step in CI (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>); the team's own policies — <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>.</li>
</ul>

<h3>The interviewer will ask</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Q1 (intern/fresher): What are Checkov or Trivy config for? Can they replace review?</span><span class="v"><strong>Sample answer:</strong> they read IaC files, compare them to a rule set and report common misconfigurations — a public bucket, port 22 open to everyone, an unencrypted disk — before apply, with no cloud needed. They do not replace review because they only know the rules they have and do not understand intent. <strong>Follow-up:</strong> "Why is green still not safe?" — green = no violation of existing rules; missing rules, exceptions and drift remain. <strong>Common mistake:</strong> saying "once scanned, it is safe".</span></div>
<div class="kv"><span class="k">Q2 (intern/fresher): The scanner flags port 22 open to 0.0.0.0/0. What do you do?</span><span class="v"><strong>Sample answer:</strong> narrow it to the office/VPN range or use an access method that opens no port; if it truly must be open, a documented exception with a reviewer and an expiry. <strong>Follow-up:</strong> "Port 443 is open to everyone — why no warning?" — it is a public website, on purpose; the rule targets admin ports. <strong>Common mistake:</strong> adding <code>skip</code> just to turn it green with no reason written.</span></div>
<div class="kv"><span class="k">Q3 (1–2 years): How do scanning the source and scanning the plan differ, and which do you use?</span><span class="v"><strong>Sample answer:</strong> the source is fast and needs no init or token, but shows only the recipe: the toy scanner resolves no variables, while Checkov/Trivy resolve most (variables and tfvars files; locals and local modules not checked here) yet still miss computed values, data sources and remote modules not yet downloaded; the plan shows the final values Terraform has computed but needs init, is slower and contains sensitive data that must be protected. Use both: source on every PR, plan at the step that has a plan. <strong>Follow-up:</strong> "How do you treat an UNRESOLVED result?" — never as green. <strong>Common mistake:</strong> publishing the plan file as a public artifact.</span></div>
<div class="kv"><span class="k">Q4 (3+ years): An inherited repo has a great many findings. How do you bring in a scanner without paralysing the team?</span><span class="v"><strong>Sample answer:</strong> run report-only first, triage by severity and real risk, fix the most serious, freeze the rest as a baseline, switch blocking on for new findings; exceptions with reason + expiry + owner; pin the scanner version. <strong>Follow-up:</strong> "How do you measure progress?" — the number and age of open exceptions, the serious findings still standing. <strong>Common mistake:</strong> enabling full blocking on day one and watching the team switch the scanner off for good.</span></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>scan-lab/plan-scan</code> with <code>main.tf</code> and <code>terraform.tfvars</code> as in the lesson; run <code>terraform init</code>, <code>terraform plan -out=tfplan</code>, then <code>terraform show -json tfplan | jq -c '.resource_changes[] | {address, input: .change.after.input}'</code>.</li>
<li>Run <code>terraform apply tfplan</code> (local, no provider needed). Then change the <code>cidr</code> of the <code>db</code> rule to <code>"10.0.0.0/8"</code> in <code>terraform.tfvars</code>, run <code>terraform plan</code> and note the change marker of <code>terraform_data.ingress["db"]</code>: expect <code>~</code> (update in-place).</li>
<li>Install Checkov, copy <code>bad/main.tf</code> into its own directory, run <code>checkov -d . --framework terraform --compact --quiet</code>; note the three <code>CKV_AWS_…</code> IDs for port 22, public RDS and the publicly readable bucket.</li>
<li>Copy <code>good/main.tf</code>, run again: the IDs you noted in step 3 (port 22, public RDS, public bucket) must disappear, even though real Checkov still reports the hygiene group. Then add one <code>#checkov:skip=…:reason</code> with an <code>until=</code> phrase for a remaining warning.</li>
</ol><p><strong>Done when:</strong> you have (a) the <code>terraform show -json</code> output showing port 5432 with <code>0.0.0.0/0</code>, and, after applying and changing the cidr, a plan showing <code>~ update in-place</code> with <code>"0.0.0.0/0" -&gt; "10.0.0.0/8"</code>; (b) the list of <code>CKV_AWS_…</code> IDs from step 3; (c) for the "good" version, no entry left about port 22/5432, public RDS or a public bucket (it need not be fully green) and one SKIPPED entry that shows its reason.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SARIF</span><span class="v">A standard JSON format for scanner results; GitHub reads it to show alerts in the Security tab.</span></div>
<div class="kv"><span class="k">Misconfiguration</span><span class="v">A valid configuration that leaves a door open: public, open ports, unencrypted.</span></div>
<div class="kv"><span class="k">Digest</span><span class="v"><code>@sha256:…</code> fixes the content of a Docker image; a tag can be pushed onto different content.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">The scanner reports a problem that is actually intended or a misreading of context.</span></div>
<div class="kv"><span class="k">Ingress</span><span class="v">A rule letting traffic into a resource, with a port and an address range.</span></div>
<div class="kv"><span class="k">CIDR</span><span class="v">A way to write an IP range; <code>0.0.0.0/0</code> is every IPv4 address.</span></div>
<div class="kv"><span class="k">KMS</span><span class="v">Key Management Service: an encryption key you manage, with control over who uses it and the ability to revoke it; unlike a key S3 holds itself.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">The old findings "frozen" so that only new findings block.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An IaC scanner reads <code>.tf</code> or plan JSON and reports misconfigurations before apply; it does not call the cloud.</li>
<li>Five questions: who can see it, which ports are open, is it encrypted, are permissions broad, is there a secret in the code.</li>
<li>Green only means "no violation of the existing rules"; humans and the team's own policies are still needed.</li>
<li>Scanning source is fast but shows only the recipe (the toy scanner resolves no variables; Checkov/Trivy resolve most but miss computed values, data sources and remote modules); scanning the plan sees the final values but the plan file must be protected.</li>
<li>An exception needs a reason, a reviewer and an expiry — Checkov allows a skip with no reason, so the team needs its own rule.</li>
<li>A scanner reads code, not the running machine: you still need drift checks, a pinned scanner version, and gitleaks as a separate job.</li>
</ul>

<a class="link-card" href="https://www.checkov.io/5.Policy%20Index/terraform.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Checkov — Policy Index for Terraform</span><span class="lc-sub">The list of CKV_… rules with resources and descriptions; look here before trusting an ID.</span></span>
</a>
<a class="link-card" href="https://www.checkov.io/2.Basics/Suppressing%20and%20Skipping%20Policies.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Checkov — suppressing rules</span><span class="lc-sub">The skip comment syntax, --skip-check and the official examples.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/scanner/misconfiguration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — misconfiguration scanning</span><span class="lc-sub">The trivy config command, the file types scanned and how to read the results.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The modified Bash Uploader incident: why you must not run downloaded code in CI without pinning.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/configuration/filtering/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — filtering results</span><span class="lc-sub">The .trivyignore syntax with exp: and .trivyignore.yaml; read the part about exceptions with an expiry.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub — uploading a SARIF file</span><span class="lc-sub">How to send scanner results to the Security tab, and the permissions required.</span></span>
</a>
<a class="link-card" href="https://www.twilio.com/en-us/blog/incident-report-taskrouter-js-sdk-july-2020" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Twilio — TaskRouter JS SDK incident report</span><span class="lc-sub">The official report of the misconfigured S3 bucket: what happened and how they fixed it.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS — S3 Block Public Access</span><span class="lc-sub">The AWS page on blocking public access at bucket and account level.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Kiểm thử, bảo mật và chính sách cho IaC</span>
<h2>Quét bảo mật cho Terraform: để máy "thanh tra" đọc bản vẽ và chỉ ra chỗ nguy hiểm trước khi xây</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 5:14 · 6:16</strong>, video nói: bucket S3 chứa ảnh <em>không mã hoá</em>.<br><strong>Đúng là:</strong> mã <strong>không khai</strong> mã hoá. Từ 05/01/2023, S3 tự mã hoá mọi object mới (SSE-S3), nên dữ liệu vẫn được mã hoá khi lưu. Vẫn nên khai ra: máy quét và người duyệt thấy rõ ý định của bạn, và đó là chỗ chọn khoá KMS. Phần RDS thì video nói đúng: <code>storage_encrypted = false</code> là ổ đĩa không được mã hoá thật.</li></ul></div>
<p class="lead">Bài 10.1 kiểm chữ viết đúng chưa, bài 10.2 kiểm hạ tầng chạy đúng chưa. Bài này hỏi câu thứ ba: <strong>đúng rồi, chạy được rồi, nhưng có an toàn không?</strong> Bạn sẽ thấy một máy quét bắt bucket công khai, cổng 22 và 5432 mở ra cả Internet, ổ đĩa không mã hoá; sửa cho xanh; hiểu vì sao "xanh" chưa phải "an toàn"; viết ngoại lệ có lý do và có hạn; rồi gắn máy quét vào pull request.</p>

<h3>Máy quét bảo mật là gì: thanh tra phòng cháy duyệt bản vẽ</h3>
<p>Trước khi xây nhà, thanh tra phòng cháy cầm bản vẽ và hỏi: cửa thoát hiểm đâu? có chỗ nào bịt kín không? Họ <strong>không cần chờ nhà cháy</strong> mới phát hiện. Máy quét bảo mật cho IaC (<em>Infrastructure as Code</em> — hạ tầng bằng mã) làm đúng việc đó với tệp <code>.tf</code>: đọc bản vẽ, đối chiếu với một danh sách quy tắc, báo chỗ nào vi phạm. Nó <strong>không gọi cloud, không cần tài khoản, không tạo gì</strong>. Cái tên kỹ thuật là <em>static analysis</em> (phân tích tĩnh — đọc mã mà không chạy nó); mỗi chỗ nó báo gọi là một <em>finding</em> (phát hiện); loại lỗi nó tìm gọi là <em>misconfiguration</em> (cấu hình sai).</p>
<p>Chữ "cấu hình sai" đáng nhớ: đây không phải lỗi cú pháp (bài 10.1 bắt) và không phải lỗi logic (bài 10.2 bắt). Cấu hình <em>hợp lệ, chạy ngon</em>, nhưng để cửa mở.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS — Quyền S3: Block Public Access, bucket policy, ACL và mã hoá</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">Security group và NACL</a>: bucket công khai là gì, Block Public Access chặn thế nào, security group cho phép luồng vào cổng nào. Bài này <strong>không dạy lại</strong> các khái niệm đó; nó dạy cách để <strong>máy tự bắt</strong> chúng từ mã, trước khi ai đó bấm apply.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Chữ đúng chưa?</span><span class="lz-d">fmt, validate, tflint: cú pháp, tham chiếu, quy ước.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Chạy đúng chưa?</span><span class="lz-d">Đọc plan, terraform test, dựng thật rồi huỷ.</span></div>
<div class="lz-step"><span class="lz-k">10.3 (bài này)</span><span class="lz-t">An toàn chưa?</span><span class="lz-d">Quét cấu hình sai: công khai, cổng mở, không mã hoá, bí mật trong mã.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Đúng luật của đội chưa?</span><span class="lz-d">Policy as code trên plan: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">xem bài 10.4</a>.</span></div>
</div>
<p>Bốn lớp này xếp theo thứ tự rẻ → đắt, nhanh → chậm. Bài 10.1 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">kiểm tĩnh</a>) và 10.2 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">kiểm thử</a>) đã dạy hai lớp đầu; bài 10.3 là lớp thứ ba, và nó <em>giống</em> lớp 1 ở chỗ chỉ đọc tệp.</p>

<h3>Hai công cụ, một việc: Checkov và Trivy config</h3>
<p>Hai công cụ mã nguồn mở được dùng nhiều cho việc này. Bạn nên biết cả hai vì dự án của khách có thể dùng một trong hai.</p>
<table>
<thead><tr><th></th><th>Checkov</th><th>Trivy (lệnh <code>trivy config</code>)</th></tr></thead>
<tbody>
<tr><td>Cài</td><td>gói Python (<code>pip</code>); phiên bản mới nhất tôi đọc ngày 09/12/2026 trên PyPI là 3.4.14</td><td>một chương trình đơn lẻ; bản mới nhất tôi đọc ngày 09/12/2026 trên trang phát hành GitHub là v0.77.0</td></tr>
<tr><td>Quét gì</td><td>Terraform, plan dạng JSON, và nhiều loại tệp hạ tầng khác (xem <a href="https://www.checkov.io/" target="_blank" rel="noopener">checkov.io</a>)</td><td>Terraform và các tệp cấu hình hạ tầng khác; <code>trivy</code> còn quét ảnh Docker, mã nguồn… ở các lệnh khác (khoá DevSecOps)</td></tr>
<tr><td>Lệnh cơ bản</td><td><code>checkov -d .</code></td><td><code>trivy config .</code></td></tr>
<tr><td>Làm "cổng chặn"</td><td>thoát mã khác 0 khi có phát hiện không bị bỏ qua</td><td>cờ <code>--exit-code 1</code>; lọc mức độ bằng <code>--severity</code></td></tr>
<tr><td>Bỏ qua có lý do</td><td>chú thích <code>#checkov:skip=ID:lý do</code> trong khối resource, hoặc <code>--skip-check</code></td><td>tệp <code>.trivyignore</code> (có hạn <code>exp:YYYY-MM-DD</code>) hoặc chú thích <code>#trivy:ignore:&lt;ID&gt;</code> ngay trong mã Terraform (xem phần Ngoại lệ)</td></tr>
</tbody>
</table>
<p>Còn <strong>tfsec</strong>? Đó là máy quét Terraform một thời rất phổ biến. Trang tài liệu Trivy có ghi chú riêng "dành cho người dùng tfsec" nói rằng Trivy là nơi gộp các nỗ lực quét lại; nên khi gặp repo cũ còn tfsec, hãy hiểu đó là "tiền thân" và tra trang chính thức để biết cách chuyển.</p>
<p>Dùng cả hai có ích không? Chúng có bộ quy tắc khác nhau và chồng lấn một phần. Đội nhỏ chọn một công cụ là đủ; đội lớn đôi khi chạy cả hai vì mỗi bên bắt vài thứ bên kia bỏ sót. Đừng chạy cả hai chỉ vì "càng nhiều càng tốt": hai danh sách cảnh báo trùng nhau là thêm việc đọc, không thêm an toàn.</p>
<p><strong>Môi trường máy soạn bài này không có Checkov, Trivy.</strong> Vì vậy các khối "chạy thật" dưới đây dùng ba thứ có thật ở máy soạn (Terraform 1.5.7, gitleaks, actionlint) và một <strong>máy quét đồ chơi viết bằng Node</strong> tôi tự viết (<code>scan-sim.mjs</code>). Đầu ra của nó luôn mở bằng dòng <code>MÔ PHỎNG</code>. Nó chỉ để bạn <em>thấy</em> máy quét nghĩ thế nào; để quét thật, bạn dùng Checkov hay Trivy trên máy mình theo các khối "Chưa chạy trong bài".</p>

<h3>Năm câu hỏi của người thanh tra</h3>
<p>Hàng trăm quy tắc của Checkov hay Trivy thực chất chỉ xoay quanh vài câu hỏi. Nhớ năm câu này là đọc được phần lớn cảnh báo:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ai nhìn thấy nó từ Internet?</div><div class="lz-nsub">Bucket đặt ACL công khai, cơ sở dữ liệu có <code>publicly_accessible = true</code>. Quy tắc ví dụ trong mục lục Checkov: <code>CKV_AWS_20</code> (S3 cho đọc công khai), <code>CKV_AWS_17</code> (RDS công khai).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng nào mở, cho ai?</div><div class="lz-nsub">Luồng vào (<em>ingress</em>) từ <code>0.0.0.0/0</code> (mọi địa chỉ IPv4) vào cổng quản trị. Ví dụ: <code>CKV_AWS_24</code> (cổng 22, SSH), <code>CKV_AWS_25</code> (cổng 3389, Remote Desktop).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu nằm yên có được mã hoá không?</div><div class="lz-nsub">Mã hoá lúc lưu (<em>encryption at rest</em>) cho S3 và RDS: <code>CKV_AWS_19</code> (S3), <code>CKV_AWS_16</code> (RDS).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ai được làm gì?</div><div class="lz-nsub">Quyền quá rộng, kiểu cho phép mọi hành động trên mọi tài nguyên. Nguyên tắc <em>least privilege</em> (đặc quyền tối thiểu: chỉ cấp đúng đủ). Máy quét đồ chơi của bài không có quy tắc này; Checkov và Trivy có quy tắc loại này — xem ví dụ ngay dưới sơ đồ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Có bí mật nằm trong mã không?</div><div class="lz-nsub">Mật khẩu, khoá truy cập viết thẳng vào <code>.tf</code>. Phần này có công cụ chuyên (gitleaks), demo ở dưới.</div></div></div>
</div>
<p>Câu 4 là câu hay gặp nhất khi đi làm. Đây là một chính sách IAM "cho cả thế giới trong tài khoản": mọi hành động (<code>Action</code>) trên mọi tài nguyên (<code>Resource</code>), thường do ai đó muốn "cho chạy đã, siết sau" rồi để mãi. Bản này <strong>chỉ in, không chạy</strong> (máy soạn không có provider AWS):</p>
<pre><code class="language-hcl"># Quá rộng: mọi hành động trên mọi tài nguyên (gần như quyền quản trị)
resource "aws_iam_policy" "ci_too_broad" {
  name = "labflow-ci"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "*"
      Resource = "*"
    }]
  })
}

# Sửa: đúng hành động, đúng tài nguyên
resource "aws_iam_policy" "ci_scoped" {
  name = "labflow-ci"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["s3:GetObject", "s3:PutObject"]
      Resource = "arn:aws:s3:::labflow-media-demo/*"
    }]
  })
}</code></pre>
<p>Trong Policy Index của Checkov (tra ngày 09/12/2026), họ quy tắc cho <code>aws_iam_policy</code> gồm: <code>CKV_AWS_63</code> ("không cho <code>*</code> làm hành động"), <code>CKV_AWS_62</code> ("không tạo chính sách quản trị đầy đủ <code>*:*</code>"), <code>CKV_AWS_355</code> ("không cho <code>*</code> làm tài nguyên với các hành động giới hạn được"). Bản "quá rộng" ở trên là đúng loại chúng nhắm tới; tôi không chạy Checkov nên không khẳng định mã nào sẽ hiện chính xác trên tệp này. Nếu chính sách viết bằng khối <code>data "aws_iam_policy_document"</code>, quy tắc tương ứng là <code>CKV_AWS_49</code>.</p>
<p>Ngoài năm câu đó còn một nhóm "vệ sinh": bật nhật ký truy cập bucket (<code>CKV_AWS_18</code>), bật versioning — giữ phiên bản cũ của đối tượng (<code>CKV_AWS_21</code>). Chúng không phải cửa mở, nhưng thiếu chúng thì lúc có sự cố bạn không biết chuyện gì xảy ra hoặc không quay lại được. Máy quét thật thường báo cả nhóm này, nên số cảnh báo thật sẽ <em>nhiều hơn</em> máy đồ chơi.</p>
<div class="callout warn"><p>Các mã <code>CKV_AWS_…</code> ở trên tôi đối chiếu trên trang Policy Index của checkov.io ngày 09/12/2026. Mã có thể đổi hoặc thêm giữa các phiên bản: luôn tra lại trên trang chính thức hoặc trong đầu ra máy quét của bạn, đừng học thuộc.</p></div>

<h3>Chạy thử 1: một cấu hình xấu, và máy bắt được gì</h3>
<p>Dưới đây là hạ tầng "LabFlow" viết ẩu: một bucket ảnh, một security group cho máy ứng dụng, một PostgreSQL trên RDS. Mỗi chỗ ẩu là một lỗi người thật hay mắc. (Dùng AWS vì bộ quy tắc dựng sẵn của Checkov/Trivy phủ AWS rất dày — cùng cách nghĩ áp cho cloud khác.)</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

resource "aws_s3_bucket" "media" {
  bucket = "labflow-media-demo"
}

resource "aws_s3_bucket_acl" "media" {
  bucket = aws_s3_bucket.media.id
  acl    = "public-read"
}

resource "aws_security_group" "app" {
  name        = "labflow-app"
  description = "LabFlow app server"

  ingress {
    description = "ssh from anywhere"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "postgres from anywhere"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "https"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "labflow" {
  identifier          = "labflow-pg"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "labflow"
  password            = var.db_password
  publicly_accessible = true
  storage_encrypted   = false
}

variable "db_password" {
  type      = string
  sensitive = true
}</code></pre>
<p>Trước hết kiểm cú pháp bằng <code>terraform fmt</code> (bài 10.1) — tệp này viết <em>đúng</em>, và đó mới là điểm đáng sợ:</p>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)</div>
<p>Chữ đúng; <code>validate</code> cũng nhiều khả năng qua (tôi không chạy được vì cần tải provider AWS). Giờ cho máy quét đồ chơi đọc nó:</p>
<div class="out">$ node scan-sim.mjs bad
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: bad/ (4 resources)
FAILED     S3_PUBLIC_ACCESS_BLOCK   aws_s3_bucket.media  (main.tf:10)  no aws_s3_bucket_public_access_block points at this bucket
FAILED     S3_ENCRYPT               aws_s3_bucket.media  (main.tf:10)  no server_side_encryption_configuration points at this bucket
FAILED     S3_PUBLIC_ACL            aws_s3_bucket_acl.media  (main.tf:16)  acl = "public-read"
FAILED     SG_ADMIN_PORT            aws_security_group.app  (main.tf:23)  ingress port 22 open to 0.0.0.0/0
FAILED     SG_DB_PORT               aws_security_group.app  (main.tf:31)  ingress port 5432 open to 0.0.0.0/0
FAILED     RDS_PUBLIC               aws_db_instance.labflow  (main.tf:55)  publicly_accessible = true
FAILED     RDS_ENCRYPT              aws_db_instance.labflow  (main.tf:56)  storage_encrypted = false
passed: 0  failed: 7  skipped: 0  unresolved: 0
(exit code 1)</div>
<p>Đọc từng dòng: bucket <code>media</code> thiếu khối chặn công khai và không khai mã hoá (trên AWS thật, từ 05/01/2023 S3 tự mã hoá mọi đối tượng mới bằng khoá của chính nó, SSE-S3, kể cả khi thiếu khối này, nên Checkov thật có thể cho <code>CKV_AWS_19</code> đạt ở đây; luật đồ chơi chỉ đòi bạn ghi rõ trong mã); ACL đặt <code>public-read</code> (dòng 16); security group mở cổng 22 và cổng 5432 ra <code>0.0.0.0/0</code>; RDS vừa công khai vừa không mã hoá. Mã thoát là 1 — đó là thứ làm CI đỏ.</p>
<p>Để ý <strong>cái máy không báo</strong>: cổng 443 mở ra mọi nơi (dòng cuối của security group). Đó là cổng HTTPS của một website — mở là <em>chủ ý</em>. Quy tắc tốt nhắm vào cổng quản trị và cổng cơ sở dữ liệu chứ không cấm mọi thứ mở. Nếu bucket ảnh cần công khai thật (như ảnh công khai của một website), đó là chuyện của phần "Ngoại lệ có lý do" dưới đây — không phải chuyện tắt máy quét.</p>
<div class="callout warn"><p><strong>Mô phỏng này giữ gì và bỏ gì.</strong> Nó đọc <em>chính tệp trên</em> bằng một bộ đọc HCL tí hon, rồi áp bảy quy tắc tự viết theo mô hình của <a href="https://www.checkov.io/5.Policy%20Index/terraform.html" target="_blank" rel="noopener">mục lục quy tắc Checkov</a>. Nó <strong>bỏ</strong>: hàm, biến, module, hàng trăm quy tắc khác, mức độ nghiêm trọng, đồ thị tham chiếu đầy đủ. Đừng đọc kết quả của nó như kết quả của Checkov.</p></div>
<p>Phần lõi của một quy tắc đồ chơi ngắn đến mức đọc được trong một hơi — để thấy không có phép màu:</p>
<pre><code class="language-javascript">const portCovered = (blk, ports) =&gt; {
  const from = blk.attrs.from_port?.v; const to = blk.attrs.to_port?.v; const cidrs = blk.attrs.cidr_blocks?.v;
  if (typeof from !== 'number' || typeof to !== 'number' || !Array.isArray(cidrs)) return [];
  return cidrs.includes('0.0.0.0/0') ? ports.filter((p) =&gt; from &lt;= p &amp;&amp; p &lt;= to) : [];
};</code></pre>
<p>"Mở cổng quản trị ra Internet" nghĩa là: có một khối <code>ingress</code>, khoảng cổng từ-đến chứa 22, và danh sách CIDR (<em>CIDR</em> — cách viết dải địa chỉ IP, <code>0.0.0.0/0</code> là "tất cả") chứa <code>0.0.0.0/0</code>. Máy quét thật làm điều tương tự với bộ đọc HCL đầy đủ.</p>
<p>Với Checkov thật bạn gõ lệnh sau (khối này <strong>không chạy trong bài</strong>):</p>
<pre><code class="language-bash">cd bad
checkov -d . --framework terraform --compact --quiet
echo "exit code: $?"
trivy config --exit-code 1 --severity HIGH,CRITICAL .</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Checkov và Trivy) — trên máy bạn, cần thấy:</strong> Checkov in danh sách các mục <code>Check: CKV_AWS_… FAILED</code>, mỗi mục kèm tên tài nguyên, tệp và khoảng dòng; trong đó phải có mục về cổng 22 (<code>CKV_AWS_24</code>), RDS công khai (<code>CKV_AWS_17</code>), RDS không mã hoá (<code>CKV_AWS_16</code>), bucket cho đọc công khai (<code>CKV_AWS_20</code>). Số mục sẽ <em>nhiều hơn 7</em> vì máy thật còn báo nhật ký, versioning… Trivy in bảng gồm mã quy tắc, mức độ, tài nguyên. <strong>Đạt khi:</strong> cả hai lệnh thoát mã khác 0 và bạn chỉ ra được dòng nào của <code>main.tf</code> gây ra từng cảnh báo cổng 22, cổng 5432 và RDS công khai.</p></div>

<h3>Sửa cho xanh, rồi hỏi: xanh có nghĩa là an toàn?</h3>
<p>Bản sửa: thêm khối chặn truy cập công khai và mã hoá cho bucket, bỏ ACL công khai, thu hẹp cổng 22 về dải của văn phòng (<code>203.0.113.0/24</code> là dải địa chỉ dành riêng cho ví dụ trong tài liệu), bỏ cổng 5432 khỏi Internet, RDS không công khai và có mã hoá:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

variable "db_password" {
  type      = string
  sensitive = true
}

resource "aws_s3_bucket" "media" {
  bucket = "labflow-media-demo"
}

resource "aws_s3_bucket_public_access_block" "media" {
  bucket                  = aws_s3_bucket.media.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "media" {
  bucket = aws_s3_bucket.media.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_security_group" "app" {
  name        = "labflow-app"
  description = "LabFlow app server"

  ingress {
    description = "ssh from the office only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["203.0.113.0/24"]
  }

  ingress {
    description = "https"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "labflow" {
  identifier          = "labflow-pg"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "labflow"
  password            = var.db_password
  publicly_accessible = false
  storage_encrypted   = true
}</code></pre>
<div class="out">$ node scan-sim.mjs good
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: good/ (5 resources)
passed: 6  failed: 0  skipped: 0  unresolved: 0
(exit code 0)

$ node scan-sim.mjs good --verbose
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: good/ (5 resources)
PASSED     S3_PUBLIC_ACCESS_BLOCK   aws_s3_bucket.media  (main.tf:15)
PASSED     S3_ENCRYPT               aws_s3_bucket.media  (main.tf:15)
PASSED     SG_ADMIN_PORT            aws_security_group.app  (main.tf:37)
PASSED     SG_DB_PORT               aws_security_group.app  (main.tf:37)
PASSED     RDS_PUBLIC               aws_db_instance.labflow  (main.tf:58)
PASSED     RDS_ENCRYPT              aws_db_instance.labflow  (main.tf:58)
passed: 6  failed: 0  skipped: 0  unresolved: 0
(exit code 0)</div>
<p>Máy đồ chơi (bảy quy tắc) không còn phát hiện nào. Nhưng hãy dừng lại ở chữ "xanh" một chút.</p>
<div class="callout warn"><p><strong>Xanh của máy đồ chơi không phải xanh của Checkov thật.</strong> Với Checkov thật, bản "good" chỉ hết các lỗi thuộc năm câu hỏi (cổng 22/5432 mở ra Internet, RDS công khai, bucket công khai). Vẫn còn nhóm "vệ sinh" mà hàng trăm quy tắc của máy thật báo thêm. Tra Policy Index ngày 09/12/2026, các mã có thể hiện trên tệp này: bucket — <code>CKV_AWS_18</code> (nhật ký truy cập), <code>CKV_AWS_21</code> (versioning), <code>CKV_AWS_144</code> (sao chép sang vùng khác), <code>CKV_AWS_145</code> (mã hoá bằng KMS mặc định); RDS — <code>CKV_AWS_157</code> (Multi-AZ), <code>CKV_AWS_118</code> (enhanced monitoring — giám sát chi tiết), <code>CKV_AWS_133</code> (chính sách sao lưu), <code>CKV_AWS_293</code> (chống xoá nhầm). Tôi không chạy được Checkov ở máy soạn nên không đưa con số; số mục tuỳ phiên bản. <strong>KMS</strong> (<em>Key Management Service</em>) là dịch vụ khoá của AWS: khoá mã hoá do <em>bạn</em> quản lý, bạn quyết định ai được dùng và có thể thu hồi; còn <code>AES256</code> trong tệp trên là khoá do chính S3 giữ, bạn không kiểm soát. Vì vậy tiêu chí "đạt" của bài này là: <strong>không còn mục nào về cổng 22/5432, RDS công khai, bucket công khai</strong> — không phải "xanh hoàn toàn". Với phần vệ sinh còn lại, bạn sửa dần hoặc viết ngoại lệ có lý do (phần sau).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy quét xanh nên hạ tầng an toàn".</strong> Xanh chỉ có nghĩa: <em>không vi phạm những quy tắc máy đang có</em>. Trong tệp trên, cổng 22 vẫn mở cho cả một dải <code>/24</code> (256 địa chỉ) — máy không biết dải đó có đúng là văn phòng bạn không. Bucket mã hoá bằng <code>AES256</code> chứ chưa dùng khoá KMS của riêng bạn (có quy tắc khác đòi KMS — tra Policy Index). Và máy hoàn toàn không biết mật khẩu RDS có mạnh không. Cách tránh: coi máy quét là <em>lưới lọc lỗi phổ biến</em>, không phải chứng nhận an toàn; con người vẫn review, và vẫn có <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">policy riêng của đội</a> cho những điều máy chung không biết.</p></div>

<h3>Quét mã nguồn hay quét plan? Cùng một tệp, hai cái nhìn</h3>
<p>Máy quét có thể đọc <strong>tệp <code>.tf</code></strong> (mã nguồn) hoặc đọc <strong>plan dạng JSON</strong> do <code>terraform show -json</code> in ra — đã dùng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">bài 10.2</a>. Khác biệt lớn khi cấu hình dùng biến, <code>for_each</code>, module: trong mã nguồn bạn chỉ thấy <em>công thức</em> (<code>var.rules</code>), trong plan bạn thấy <em>giá trị đã tính xong</em>.</p>
<p>Đây là một demo <strong>chạy thật</strong> với Terraform 1.5.7. Vì máy soạn không tải được provider AWS, tôi dùng <code>terraform_data</code> (tài nguyên dựng sẵn, không cần provider) đóng vai "luật security group": ba luật, tạo bằng <code>for_each</code> từ một biến.</p>
<pre><code class="language-hcl">variable "rules" {
  type = map(object({
    port = number
    cidr = string
  }))
}

# Đóng vai aws_security_group_rule: terraform_data không cần provider,
# nên lập plan được khi không có mạng. Máy quét đọc các trường của "input".
resource "terraform_data" "ingress" {
  for_each = var.rules

  input = {
    direction = "ingress"
    port      = each.value.port
    cidr      = each.value.cidr
  }
}</code></pre>
<pre><code class="language-hcl">rules = {
  ssh = {
    port = 22
    cidr = "203.0.113.0/24"
  }
  web = {
    port = 443
    cidr = "0.0.0.0/0"
  }
  db = {
    port = 5432
    cidr = "0.0.0.0/0"
  }
}</code></pre>
<p>Cho máy quét đồ chơi đọc <em>mã nguồn</em>, rồi lập plan thật, in giá trị ra bằng <code>jq</code>, và cho nó đọc <em>plan</em>:</p>
<div class="out">$ node scan-sim.mjs plan-scan   # reads the .tf source
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: plan-scan/ (1 resources)
UNRESOLVED SG_ADMIN_PORT            terraform_data.ingress  (main.tf:13)  input uses var./each. - the value only exists at plan time
UNRESOLVED SG_DB_PORT               terraform_data.ingress  (main.tf:13)  input uses var./each. - the value only exists at plan time
passed: 0  failed: 0  skipped: 0  unresolved: 2
(exit code 0)

$ terraform show -json tfplan | jq (the ingress inputs)
{"address":"terraform_data.ingress[&#92;"db&#92;"]","input":{"cidr":"0.0.0.0/0","direction":"ingress","port":5432}}
{"address":"terraform_data.ingress[&#92;"ssh&#92;"]","input":{"cidr":"203.0.113.0/24","direction":"ingress","port":22}}
{"address":"terraform_data.ingress[&#92;"web&#92;"]","input":{"cidr":"0.0.0.0/0","direction":"ingress","port":443}}
(exit code 0)

$ node scan-sim.mjs --plan plan.json   # reads the resolved plan
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: plan JSON plan.json
FAILED     SG_DB_PORT               terraform_data.ingress["db"]  (plan)  ingress port 5432 open to 0.0.0.0/0
passed: 5  failed: 1  skipped: 0  unresolved: 0
(exit code 1)</div>
<p>Máy đọc mã nguồn trả <code>UNRESOLVED</code> (chưa xác định được): nó thấy <code>each.value.port</code> nhưng không biết giá trị. Mã thoát 0 — nếu CI chỉ nhìn mã thoát, <strong>luật cổng 5432 mở ra Internet lọt qua êm ru</strong>. Đọc plan thì thấy ngay <code>terraform_data.ingress["db"]</code> mở cổng 5432 cho <code>0.0.0.0/0</code>. Lưu ý quy tắc <em>không</em> báo luật <code>web</code> (cổng 443) — chủ ý đúng như trên.</p>
<div class="callout warn"><p><strong>Đừng khái quát kết quả <code>UNRESOLVED</code> quá tay.</strong> Nó là giới hạn của <em>máy đồ chơi</em>: bộ đọc HCL tí hon của tôi không giải biến. Checkov và Trivy có bộ đánh giá HCL riêng, nên làm được nhiều hơn hẳn. Checkov lấy giá trị mặc định của biến gắn vào chỗ tham chiếu (trang "Handling Variables") và nhận thêm tệp giá trị qua <code>--var-file</code>; Trivy đánh giá biến và các thành phần khác trong tệp Terraform, nhận tệp giá trị qua <code>--tf-vars</code>. Tôi chỉ đối chiếu trang chính thức ở phần biến và tfvars; tôi chưa kiểm locals và module cục bộ, nên bài không khẳng định hai thứ đó được giải.</p>
<p>Những gì chúng <strong>vẫn sót</strong>: (1) giá trị <em>computed</em> — chỉ biết sau khi tạo (ID tự sinh, địa chỉ IP, DNS); (2) <em>data source</em> — cần hỏi provider lúc plan, mà máy quét tĩnh không gọi provider; (3) <em>module từ xa chưa tải</em> — máy không thấy nội dung. Trang Terraform của Trivy 0.77 nói thẳng: các giá trị loại (1) và (2) bị coi là <code>unknown</code> hoặc rơi về giá trị mặc định, nên có thể báo nhầm hoặc bỏ sót. Và plan cũng không thần thánh: chỗ nào còn <code>(known after apply)</code> thì plan cũng chưa biết; trang đó còn ghi plan JSON thiếu thông tin tham chiếu trong biểu thức dùng <code>each</code>/<code>count</code>.</p>
<p>Vậy lý do để quét plan là: plan chứa <em>giá trị cuối cùng Terraform đã tính</em> cho từng bản sao, nên ít phải đoán hơn; không phải vì quét mã nguồn "mù hẳn". Quét cả hai là cách rẻ nhất để phủ cả hai kiểu sót.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét mã nguồn</span><span class="lz-d">Nhanh, không cần init hay token. Máy đồ chơi không giải biến; Checkov/Trivy giải được phần lớn nhưng vẫn sót giá trị computed và module từ xa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">terraform plan -out</span><span class="lz-d">Terraform tính giá trị thật cho từng tài nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">show -json → quét plan</span><span class="lz-d">Thấy từng bản sao của for_each. Cần init và quyền đọc, chậm hơn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Duyệt rồi mới apply</span><span class="lz-d">Cả hai kết quả đính vào PR cho người review.</span></div>
</div>
<p>Cách làm ngoài đời: quét mã nguồn ở pre-commit và mọi PR (rẻ, bắt được phần lớn), thêm quét plan ở bước PR đã có plan (bắt phần mà biến và module che đi). Cả hai công cụ đều nhận plan JSON: Checkov theo trang "Terraform Plan Scanning" (<code>terraform show -json tfplan.binary &gt; tfplan.json</code> rồi <code>checkov -f tfplan.json</code>), Trivy theo trang Terraform của bản 0.77 (<code>trivy config tfplan.json</code>). Tôi không chạy được hai lệnh này ở máy soạn.</p>
<div class="callout danger"><p><strong>Tệp plan và plan JSON có thể chứa giá trị nhạy cảm.</strong> Đừng đăng chúng làm "artifact" công khai của CI. Lý do giống bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3 — bảo mật state</a>: Terraform ghi giá trị thật, kể cả khi bạn đã đánh <code>sensitive = true</code>.</p></div>

<h3>Bí mật nằm trong mã: gitleaks bắt thật</h3>
<p>Câu hỏi số 5 — mật khẩu hay khoá viết thẳng trong <code>.tf</code> — không phải việc của Checkov hay Trivy config làm tốt nhất; có công cụ chuyên là <strong>gitleaks</strong> (máy soạn có sẵn bản 8.30.1). Demo: tôi <strong>sinh khoá giả lúc chạy</strong> (đúng định dạng của khoá truy cập AWS: <code>AKIA</code> + 16 ký tự ngẫu nhiên), ghi vào một tệp <code>main.tf</code> tạm, rồi quét. Khoá không bao giờ được viết cố định trong bài; gitleaks chạy với <code>--redact</code> nên cũng không in lại nó:</p>
<div class="out">$ gitleaks dir . --redact -v --no-banner
Finding:     REDACTED
Secret:      REDACTED
RuleID:      aws-access-token
Entropy:     3.684184
File:        ./secrets/main.tf
Line:        3
Fingerprint: ./secrets/main.tf:aws-access-token:3

11:36AM INF scanned ~89 bytes (89 bytes) in 1.79ms
11:36AM WRN leaks found: 1
(exit code 1)</div>
<p>Thấy: quy tắc <code>aws-access-token</code>, tệp, dòng 3, giá trị được che là <code>REDACTED</code>. Mã thoát 1 → chặn được commit hoặc PR. (Dòng <code>Entropy</code> — độ "ngẫu nhiên" của chuỗi — đổi mỗi lần chạy vì khoá sinh ngẫu nhiên; con số trên là của đúng lần chạy được chép vào bài.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá khoá khỏi tệp là xong.</strong> Khoá đã từng nằm trong một commit thì vẫn nằm trong lịch sử Git và ai clone đều lấy được. Việc đúng là <strong>thu hồi (rotate) khoá ngay</strong>, rồi mới dọn mã. ↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security — Bí mật lộ trong lịch sử Git</a>. Cách phòng trong IaC: không viết bí mật vào <code>.tf</code>; truyền qua biến (<code>TF_VAR_db_password</code>) hoặc kho bí mật — và nhớ rằng giá trị vẫn có thể nằm trong state (bài 4.3).</p></div>
<p>Máy quét bí mật trong pipeline (gitleaks, TruffleHog, push protection của GitHub) là chủ đề của khoá <a href="/courses/devsecops">DevSecOps</a> — khoá này còn đang soạn, bạn sẽ học kỹ ở đó. Ở đây chỉ cần nhớ: IaC có hai loại lỗi bảo mật tách biệt — <em>cấu hình sai</em> (Checkov/Trivy) và <em>bí mật lộ</em> (gitleaks) — và cần cả hai.</p>

<h3>Ngoại lệ có lý do: ba câu trả lời trung thực cho một cảnh báo</h3>
<p>Máy báo, bạn có đúng ba lựa chọn trung thực:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Một</span><span class="lz-t">Sửa</span><span class="lz-d">Cách mặc định. Phần lớn cảnh báo kết thúc ở đây.</span></div>
<div class="lz-step"><span class="lz-k">Hai</span><span class="lz-t">Chấp nhận có lý do và hạn</span><span class="lz-d">Rủi ro có thật nhưng đánh đổi đáng. Viết lý do, ai duyệt, đến khi nào.</span></div>
<div class="lz-step"><span class="lz-k">Ba</span><span class="lz-t">Báo nhầm (<em>false positive</em>)</span><span class="lz-d">Máy hiểu sai ngữ cảnh. Ghi vì sao nó sai; nếu hay lặp, báo cho chủ công cụ.</span></div>
</div>
<p>Hai và ba cần một chỗ ghi — ngay trong mã, cạnh tài nguyên, để người sau (và người review PR) thấy. Checkov dùng chú thích trong khối resource; theo trang tài liệu chính thức, cú pháp là <code>checkov:skip=&lt;ID quy tắc&gt;:&lt;lý do&gt;</code> và phần lý do là <em>tuỳ chọn</em> — nghĩa là máy cho phép bỏ qua <strong>không cần giải thích</strong>. Dưới đây là ba bucket, mỗi bucket một kiểu ngoại lệ:</p>
<pre><code class="language-hcl">variable "db_password" {
  type      = string
  sensitive = true
}

resource "aws_s3_bucket" "logs" {
  #checkov:skip=CKV_AWS_19:logs bucket holds only public build logs; revisit when KMS key exists until=2027-03-01
  bucket = "labflow-build-logs"
}

resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket" "old" {
  #checkov:skip=CKV_AWS_19:temporary copy for the migration until=2026-11-01
  bucket = "labflow-old-copy"
}

resource "aws_s3_bucket_public_access_block" "old" {
  bucket                  = aws_s3_bucket.old.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket" "tmp" {
  #checkov:skip=CKV_AWS_19
  bucket = "labflow-tmp"
}

resource "aws_s3_bucket_public_access_block" "tmp" {
  bucket                  = aws_s3_bucket.tmp.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}</code></pre>
<p>Bucket <code>logs</code> có lý do và hạn còn dài; bucket <code>old</code> có lý do nhưng hạn đã qua; bucket <code>tmp</code> bỏ qua không một chữ giải thích. Chạy máy quét đồ chơi với "hôm nay" cố định là 2026-12-09, lần một bật <strong>kiểm hạn</strong> (đọc <code>until=…</code> trong lý do) nhưng <em>chưa</em> bắt buộc lý do; lần hai thêm <strong>bắt buộc lý do</strong> (cờ <code>--require-reason</code>). Cả hai là quy tắc của đội, không phải của Checkov:</p>
<div class="out">$ node scan-sim.mjs skip
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: skip/ (6 resources)
FAILED     TEAM_EXCEPTION_EXPIRED   aws_s3_bucket.old  (main.tf:19)  skip of CKV_AWS_19 expired on 2026-11-01 (today 2026-12-09)
SKIPPED    S3_ENCRYPT               aws_s3_bucket.logs  (main.tf:6)  reason: logs bucket holds only public build logs; revisit when KMS key exists until=2027-03-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.old  (main.tf:19)  reason: temporary copy for the migration until=2026-11-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.tmp  (main.tf:32)  reason: (none)
passed: 3  failed: 1  skipped: 3  unresolved: 0
(exit code 1)

$ node scan-sim.mjs skip --require-reason
MÔ PHỎNG (không phải Checkov/Trivy thật) — quy tắc tự viết theo mô hình của checkov.io (Policy Index); chỉ đọc một tập con HCL
scan: skip/ (6 resources)
FAILED     TEAM_EXCEPTION_EXPIRED   aws_s3_bucket.old  (main.tf:19)  skip of CKV_AWS_19 expired on 2026-11-01 (today 2026-12-09)
FAILED     TEAM_EXCEPTION_NEEDS_REASON aws_s3_bucket.tmp  (main.tf:32)  skip of CKV_AWS_19 has no reason
SKIPPED    S3_ENCRYPT               aws_s3_bucket.logs  (main.tf:6)  reason: logs bucket holds only public build logs; revisit when KMS key exists until=2027-03-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.old  (main.tf:19)  reason: temporary copy for the migration until=2026-11-01
SKIPPED    S3_ENCRYPT               aws_s3_bucket.tmp  (main.tf:32)  reason: (none)
passed: 3  failed: 2  skipped: 3  unresolved: 0
(exit code 1)</div>
<p>Quan sát cho kỹ, nhìn vào dòng <code>FAILED</code>: lần một đã bắt bucket <code>old</code> (<code>TEAM_EXCEPTION_EXPIRED</code>, mã thoát 1) vì kiểm hạn đã bật — nhưng bucket <code>tmp</code> vẫn <strong>lặng lẽ qua</strong>: skip không một chữ giải thích mà không ai thắc mắc. Lần hai thêm <code>--require-reason</code> và bắt thêm <code>tmp</code> (<code>TEAM_EXCEPTION_NEEDS_REASON</code>); số <code>failed</code> tăng từ 1 lên 2. Bài học: "hết hạn" và "phải có lý do" là hai luật độc lập, thiếu một là có lỗ. Phần <code>until=…</code> trong lý do và hai luật này là <strong>quy ước của đội</strong>, mô phỏng bằng mã tôi viết; Checkov (trang Suppressing and Skipping) cho lý do tuỳ chọn và không có sẵn khái niệm hết hạn cho ngoại lệ.</p>
<p>Trivy thì có sẵn nhiều hơn. Đã đối chiếu tài liệu Trivy bản 0.77 (mục "Filtering"): (1) tệp <code>.trivyignore</code> mỗi dòng một mã, thêm hạn bằng <code>exp:YYYY-MM-DD</code> (ví dụ <code>AVD-AWS-0089 exp:2027-03-01</code>; trang ghi ví dụ dạng <code>CVE-2019-14697 exp:2023-01-01</code> và nói tệp này dùng được cho cả misconfiguration); (2) tệp <code>.trivyignore.yaml</code> (ghi là thử nghiệm, phải chỉ đường bằng <code>--ignorefile</code>) với trường <code>expired_at</code>; (3) ngoại lệ <strong>ngay trong mã Terraform</strong> bằng chú thích inline <code># trivy:ignore</code> — trang Terraform của bản 0.77 nhắc đến nó; dạng thường dùng là <code>#trivy:ignore:&lt;ID&gt;</code> đặt phía trên khối resource. Hạn ngày viết thẳng trong chú thích inline: tôi chưa thấy ghi trên trang nên <strong>Chưa chắc</strong>, hãy đọc trang trước khi dựa vào.</p>
<p>Ngoài chú thích cục bộ còn <code>--skip-check CKV_AWS_20</code> (bỏ qua một quy tắc cho <em>cả lần quét</em>, hỗ trợ cả ký tự đại diện như <code>CKV_AWS*</code>). Cẩn thận: nó nặng tay hơn nhiều so với chú thích ở một tài nguyên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ngoại lệ không lý do, không hạn, bị quên.</strong> Ngày thêm <code>skip</code> ai cũng nhớ vì sao; sáu tháng sau thì không ai dám xoá. Ngoại lệ trở thành nợ ẩn: tài nguyên đó <em>không còn được kiểm</em> mãi mãi. Cách tránh: lý do bắt buộc (một quy tắc CI đơn giản chặn <code>skip</code> trống), hạn rõ ràng, và một người duyệt trong PR. Ngoại lệ chuẩn mực là mẩu văn bản bạn dám đọc to trước người review.</p></div>
<p>Một nguyên tắc đời thường: ngoại lệ <strong>nhỏ nhất có thể</strong>. Bucket ảnh công khai cho website thì chỉ bucket đó được phép công khai, và vẫn phải mã hoá, vẫn bật nhật ký; đừng tắt cả họ quy tắc S3 chỉ vì một bucket.</p>

<h3>Gắn vào đường đi: PR đỏ khi có cấu hình xấu</h3>
<p>Máy quét chỉ có giá trị khi chạy <strong>mỗi lần</strong>, không phụ thuộc trí nhớ ai. Một workflow GitHub Actions tối thiểu — đã qua <code>actionlint</code> và đọc lại bằng js-yaml — chạy cả hai công cụ trên thư mục <code>infra/</code>:</p>
<pre><code class="language-yaml">name: iac-scan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
jobs:
  scan:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Checkov (pinned version)
        run: |
          python3 -m venv "$RUNNER_TEMP/venv"
          "$RUNNER_TEMP/venv/bin/pip" install "checkov==3.4.14"
          "$RUNNER_TEMP/venv/bin/checkov" -d infra --framework terraform --quiet --compact
      - name: Trivy config (pinned image tag)
        run: |
          docker run --rm -v "$PWD/infra:/infra:ro" aquasec/trivy:0.77.0 &#92;
            config --exit-code 1 --severity HIGH,CRITICAL /infra</code></pre>
<div class="out">$ actionlint iac-scan.yml

(exit code 0)

$ shellcheck-ish: js-yaml top-level keys
name, on, permissions, jobs
actions/checkout | Checkov (pinned version) | Trivy config (pinned image tag)
(exit code 0)</div>
<ul>
<li><code>permissions: contents: read</code> — job chỉ cần đọc mã; quyền tối thiểu cho chính máy quét.</li>
<li><code>checkov==3.4.14</code> và ảnh <code>aquasec/trivy:0.77.0</code> — <strong>ghim phiên bản</strong>. Không ghim thì một bản mới có quy tắc mới có thể làm đỏ PR của bạn vào một sáng thứ Hai chẳng ai đụng gì. Tốt hơn nữa là ghim theo <strong>digest</strong>: đó là mã băm của chính nội dung ảnh, viết dạng <code>aquasec/trivy@sha256:&lt;64 ký tự hex&gt;</code>. Tag như <code>0.77.0</code> chỉ là cái nhãn, chủ ảnh có thể đẩy lại nhãn đó sang nội dung khác; còn digest thì đổi nội dung là đổi mã. Bạn lấy digest từ dòng <code>Digest: sha256:…</code> mà <code>docker pull</code> in ra (tôi không chạy Docker ở máy soạn). Về tag: tôi đã kiểm trên Docker Hub ngày 09/12/2026, ảnh Trivy có tag <code>0.77.0</code> <strong>không chữ v</strong> (tag <code>v0.77.0</code> không tồn tại), dù trang phát hành GitHub gọi bản đó là <code>v0.77.0</code>; còn gói pip thì không có chữ v: <code>checkov==3.4.14</code>.</li>
<li><code>--exit-code 1 --severity HIGH,CRITICAL</code> cho Trivy: chỉ chặn các phát hiện nặng; mức thấp để báo cáo, không chặn.</li>
<li><code>actions/checkout</code> ghim theo SHA đầy đủ (như bài 10.1).</li>
</ul>
<h4>Module từ registry hoặc Git</h4>
<p>Máy quét chỉ thấy mã nó có trong tay. Nếu <code>main.tf</code> gọi <code>module "eks" { source = "terraform-aws-modules/eks/aws" }</code>, nội dung module nằm ngoài repo. Với Checkov, thêm cờ để nó tải và quét luôn module ngoài (theo trang "Scanning Third-Party Terraform Modules"; module riêng tư cần token qua biến môi trường, xem trang đó):</p>
<pre><code class="language-bash">checkov -d infra --framework terraform --download-external-modules true</code></pre>
<p>Trivy thì <strong>tự tải module từ xa khi quét</strong> (theo trang Terraform của bản 0.77, mặc định bật và không tắt được từ dòng lệnh). Hệ quả an toàn: quét một repo của người lạ có thể khiến Trivy gọi mạng tới máy do tác giả repo chọn, nên trong CI chỉ cho ra mạng tới registry bạn tin. Cờ <code>--tf-exclude-downloaded-modules</code> chỉ ẩn kết quả của module tải về, không ngăn tải. (Hai lệnh trên chỉ in, tôi không chạy được.)</p>
<h4>Đưa kết quả lên tab Security của GitHub bằng SARIF</h4>
<p><strong>SARIF</strong> (<em>Static Analysis Results Interchange Format</em>) là một định dạng JSON chuẩn cho kết quả máy quét. GitHub đọc nó và hiện từng phát hiện thành cảnh báo ở tab Security → Code scanning, ngay trên dòng mã trong PR, thay vì chỉ có log dài trong tab Actions. Cả hai công cụ xuất được SARIF: Checkov bằng <code>--output sarif</code> (<code>-o sarif</code>), Trivy bằng <code>--format sarif --output trivy.sarif</code>. Rồi dùng action <code>github/codeql-action/upload-sarif</code>. Bước này cần quyền <code>security-events: write</code> cho job, nên đặt riêng ở job này thay vì nới quyền toàn workflow. Mẫu để bạn thử (<strong>chỉ in, chưa qua actionlint</strong>; thay chỗ <code>&lt;SHA&gt;</code> bằng mã SHA đầy đủ của bản bạn chọn, ghim như <code>actions/checkout</code>):</p>
<pre><code class="language-yaml">permissions:
  contents: read
  security-events: write   # chỉ job này cần, để tải SARIF lên
steps:
  - run: checkov -d infra --framework terraform -o sarif --output-file-path results || true
    # "|| true" để bước quét không dừng job: ta muốn bước upload vẫn chạy
  - uses: github/codeql-action/upload-sarif@&lt;SHA&gt;
    with:
      sarif_file: results/results_sarif.sarif   # tên Checkov đặt trong thư mục đó</code></pre>
<p>Hai lưu ý: kho riêng tư có thể cần gói GitHub trả phí để dùng Code scanning (<strong>Chưa chắc</strong>, đọc trang GitHub); và vì <code>|| true</code> nuốt mã thoát, hãy giữ một bước quét khác (như trong workflow ở trên) làm cổng chặn.</p>
<p>Triển khai một máy quét vào repo đã có sẵn thường cho ra rất nhiều cảnh báo cũ. Đừng bật chế độ chặn ngay: chạy trước ở chế độ chỉ báo cáo (Checkov có cờ <code>--soft-fail</code> — vẫn thoát mã 0), cho đội đọc, sửa dần các nặng nhất, rồi mới bật chặn và chỉ chặn cảnh báo <em>mới</em>. Cách làm cụ thể là <strong>mốc nền</strong> (<em>baseline</em>): ghi lại danh sách cảnh báo hiện có, từ nay chỉ báo cái không có trong danh sách. Checkov làm bằng <code>--create-baseline</code> (ghi tệp <code>.checkov.baseline</code>) rồi <code>--baseline .checkov.baseline</code> ở các lần sau. Đây là phần quen thuộc ở khoá DevSecOps mà bạn sẽ học kỹ ở đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tải máy quét về chạy thẳng từ Internet.</strong> Dòng kiểu <code>curl … | bash</code> trong CI nghĩa là bạn chạy mã của người khác với bí mật của bạn. Vụ <strong>Codecov</strong> (trang thông báo bảo mật chính thức, cập nhật từ tháng 4/2021): script "Bash Uploader" bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Máy quét bảo mật cũng là phần mềm — cũng phải ghim phiên bản và lấy từ nguồn chính thức.</p></div>

<div class="callout danger"><p><strong>Sự cố thật về cấu hình sai: Twilio, 19/07/2020.</strong> Theo báo cáo sự cố chính thức của Twilio (tôi đọc ngày 09/12/2026): một bucket S3 phục vụ nội dung công khai của họ có chính sách truy cập của một đường dẫn không được cấu hình đúng; nhờ đó kẻ xấu tải lên một bản sửa đổi của thư viện JavaScript <code>TaskRouter JS SDK</code> (chỉ bản v1.20) có chèn mã. Bản bị sửa có thể còn nằm trên CDN hoặc trong bộ nhớ đệm trình duyệt tới 24 giờ sau khi Twilio đã thay. Twilio nhận định đó là đợt tấn công cơ hội nhắm vào bucket S3 mở trên Internet, không nhắm riêng họ. Đây đúng loại lỗi bài này dạy: cấu hình <em>hợp lệ và chạy được</em>, nhưng quyền quá rộng. Cách phòng cùng loại: khoá bucket bằng Block Public Access, cấp quyền ghi tối thiểu và để máy quét cấu hình (câu 1 và 4) soát chính sách bucket trước khi apply. <strong>Chưa chắc:</strong> tôi không khẳng định quy tắc cụ thể nào của Checkov hay Trivy sẽ bắt đúng chính sách của Twilio, và không nêu số liệu nào ngoài báo cáo. Sự cố này không nằm trong danh sách sự cố đã kiểm sẵn của khoá; tôi chỉ dùng đúng những gì trang báo cáo ghi.</p></div>
<p>Nhớ tách hai loại: <strong>Codecov</strong> (ở trên) là chuỗi cung ứng — công cụ bạn tin bị sửa; <strong>Twilio</strong> là cấu hình sai — chính tài nguyên của bạn mở quá rộng. Máy quét IaC chống loại thứ hai.</p>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Cần: Terraform từ 1.5 trở lên (cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài dựng lab 0.1</a>), Python 3 để cài Checkov (<code>pip install checkov</code>, hoặc theo <a href="https://www.checkov.io/" target="_blank" rel="noopener">trang chính thức</a>), và tuỳ chọn Trivy. Phần 1–2 chạy được chỉ với Terraform — không cần token hay tài khoản cloud.</p>
<ol>
<li>Tạo thư mục <code>scan-lab/plan-scan</code> với hai tệp <code>main.tf</code> và <code>terraform.tfvars</code> chép từ bài.</li>
<li>Chạy thật, rồi <strong>mở mã JSON ra đọc</strong> phần <code>resource_changes</code>; sau cùng <code>apply</code> để có state (<code>terraform_data</code> không cần provider nên apply cục bộ, không đụng cloud):</li>
</ol>
<pre><code class="language-bash">cd scan-lab/plan-scan
terraform init
terraform plan -out=tfplan
terraform show -json tfplan | jq -c '.resource_changes[] | {address, input: .change.after.input}'
terraform apply tfplan</code></pre>
<div class="callout ok"><p><strong>Trên máy bạn, cần thấy</strong> (cần cài <code>jq</code>; hoặc mở thẳng <code>terraform show -json tfplan</code> và tìm <code>resource_changes</code>): ba dòng JSON, mỗi dòng có <code>address</code> dạng <code>terraform_data.ingress["db"]</code> và <code>input</code> gồm <code>cidr</code>, <code>direction</code>, <code>port</code> đúng như trong <code>terraform.tfvars</code>. <strong>Đạt khi:</strong> bạn thấy luật <code>db</code> với cổng 5432 và <code>0.0.0.0/0</code>, và <code>apply</code> báo <code>Apply complete! Resources: 3 added</code>.</p></div>
<ol start="3">
<li>Trong <code>terraform.tfvars</code>, đổi <code>cidr</code> của luật <code>db</code> thành <code>"10.0.0.0/8"</code> rồi chạy <code>terraform plan</code>. Chỉ khi đã <code>apply</code> ở bước 2 mới có state để so sánh; đây là kết quả thật của tôi:</li>
</ol>
<div class="out">$ terraform apply tfplan   # last 3 lines
terraform_data.ingress["web"]: Creation complete after 0s [id=4130659f-7609-1f27-8154-e4077968d93c]

Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan   # after editing cidr (excerpt)
  # terraform_data.ingress["db"] will be updated in-place
  ~ resource "terraform_data" "ingress" {
        id     = "1ed60a97-d112-c71e-118d-010ce24778de"
      ~ input  = {
          ~ cidr      = "0.0.0.0/0" -&gt; "10.0.0.0/8"
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - cidr      = "0.0.0.0/0"
          - direction = "ingress"
          - port      = 5432
        } -&gt; (known after apply)
    }
Plan: 0 to add, 1 to change, 0 to destroy.
(exit code 0)</div>
<p>Kỳ vọng: <code>~ update in-place</code> cho <code>terraform_data.ingress["db"]</code>, với <code>input.cidr</code> đổi từ <code>"0.0.0.0/0"</code> sang <code>"10.0.0.0/8"</code>, và <code>Plan: 0 to add, 1 to change, 0 to destroy</code>. Đổi <code>input</code> chỉ cập nhật tại chỗ nên dấu là <code>~</code>, không phải <code>-/+</code> (<code>-/+</code> chỉ xuất hiện khi thứ bị đổi buộc phải thay mới, như <code>triggers_replace</code>). Nếu bạn quên <code>apply</code>, plan vẫn là <code>+</code> (create) cho cả ba luật và không có diff nào. Dòng <code>~</code> với <code>change.actions</code> và <code>change.after</code> mới là thứ máy quét plan sẽ đọc.</p>
<ol start="4">
<li>Tạo thư mục <code>scan-lab/bad</code>, chép <code>bad/main.tf</code>, chạy Checkov và Trivy như khối ở trên. Đếm số phát hiện và đối chiếu với năm câu hỏi của người thanh tra.</li>
<li>Chép <code>good/main.tf</code>, chạy lại. Các mục về cổng 22/5432, RDS công khai và bucket công khai phải biến mất; Checkov thật vẫn báo nhóm vệ sinh (logging, versioning, KMS, Multi-AZ…) — đó là bình thường. Chọn một mục còn lại, thêm chú thích <code>#checkov:skip=…:lý do</code> và xem mục SKIPPED có hiện lý do không.</li>
</ol>

<h3>Góc kẻ xấu và giới hạn: máy quét đọc mã, không đọc máy đang chạy</h3>
<p>Kẻ xấu không đọc mã của bạn. Họ <strong>quét Internet</strong> tìm thứ lộ ra: bucket đọc được, cổng quản trị và cổng cơ sở dữ liệu trả lời. Việc đó tự động và luôn diễn ra, nên một cổng 22 hay 5432 mở ra mọi nơi gần như chắc chắn bị thử ngay khi mở — không cần ai nhắm riêng bạn. Máy quét IaC là cách chặn <em>trước khi</em> cái cửa đó tồn tại.</p>
<p>Nhưng nó có ba giới hạn bạn phải biết:</p>
<ul>
<li><strong>Nó đọc mã, không đọc thực tế.</strong> Một người sửa tay trên giao diện cloud (drift — bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>) làm hạ tầng thật khác mã; máy quét vẫn xanh. Chuyện tương tự trên chính cuongthai.com: một drop-in sshd tên <code>70-…</code> đã "ghi" xong nhưng thua tệp <code>50-cloud-init</code>, nên cấu hình <em>đã ghi</em> không có <em>hiệu lực</em>. Máy quét nào chỉ đọc tệp <code>70-…</code> sẽ thấy xanh. Muốn biết thật, phải hỏi chính máy đang chạy (kiểm drift, kiểm cấu hình hiệu lực).</li>
<li><strong>Bộ quy tắc dựng sẵn thiên về nhà cung cấp lớn.</strong> Quy tắc có sẵn tập trung vào AWS/Azure/Google Cloud. Với các provider nhỏ hơn như Cloudflare (DNS, R2) tôi không khẳng định số quy tắc; hãy kiểm trên trang chính thức trước khi tin vào một lần "xanh". Điều đội cần mà bộ chung không có thì viết thành policy riêng — bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4</a>.</li>
<li><strong>Nó không hiểu ý đồ.</strong> Cổng 443 mở ra mọi nơi là đúng, cổng 5432 mở ra mọi nơi là sai — máy chỉ biết điều đó nhờ quy tắc ai đó viết. Quy tắc lệch ý đồ thì hoặc ồn ào (báo nhầm) hoặc im lặng (bỏ sót).</li>
</ul>
<p>Chiều sâu về bảo mật cloud và container (ảnh Docker, Kubernetes, tài khoản cloud) nằm ở khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> — còn đang soạn, bạn sẽ học kỹ ở đó.</p>

<h3>Với cuongthai.com: lúc nào đáng làm?</h3>
<p>Hiện cuongthai.com là một VPS, Docker Compose và script, nên không có tệp Terraform AWS để quét. Nhưng <strong>năm câu hỏi vẫn áp dụng bằng tay</strong>, và bạn trả lời được ngay hôm nay:</p>
<ul>
<li>Câu 1–2 (ai thấy, cổng nào mở): các cổng của PostgreSQL và Redis có được <em>publish</em> (đẩy ra ngoài) trên VPS không? Trong Compose, <code>ports: "5432:5432"</code> mở cổng trên mọi giao diện mạng của máy. Theo tài liệu Docker, Docker tự ghi luật mạng nên có thể vượt qua cả tường lửa <code>ufw</code>; hãy đọc trang packet filtering của Docker trước khi tin tường lửa che được. Gắn vào <code>127.0.0.1</code> hoặc không publish cổng nếu chỉ container khác cần dùng.</li>
<li>Câu 3: ảnh/video ở R2 — bucket nào công khai <em>chủ ý</em>, bucket nào không?</li>
<li>Câu 5: <code>/opt/…/.env</code> không nằm trong Git; còn <code>deploy-nha.sh</code> và các tệp cấu hình thì sao? Chạy gitleaks một lần trên repo — tốn một phút.</li>
</ul>
<p>Khi nào mới đáng gắn Checkov/Trivy vào PR? Khi bạn có <strong>tệp Terraform mô tả tài nguyên cloud và có người review</strong> (nhóm đồ án SWP391, hoặc dự án khách). Một VPS + script thì checklist tay + gitleaks là đủ; thêm máy quét lúc đó là thêm nhiễu mà ít lợi.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu ở dự án outsourcing</strong> thường là nhận lại Terraform người khác viết. Việc đáng làm đầu tiên: chạy Checkov/Trivy trên repo đó để có "bảng nợ bảo mật" và biết những chỗ đáng sợ nhất (cổng mở, bucket công khai) trước khi đụng vào bất cứ thứ gì. Đừng sửa hàng loạt — ghi lại, rồi hỏi người phụ trách.</li>
<li>Máy quét chạy ở <strong>pre-commit</strong> (nhanh), <strong>PR</strong> (cổng chặn) và <strong>lịch định kỳ</strong> (vì bộ quy tắc mới có thể bắt thứ cũ).</li>
<li>Phát hiện nặng (HIGH/CRITICAL) chặn merge; mức thấp thành ticket. Cảnh báo cũ được "đóng băng" làm mốc nền (<em>baseline</em>) rồi chỉ chặn cảnh báo mới — để đội không bị tê liệt.</li>
<li><strong>Ngoại lệ</strong> đi qua PR, có lý do, có người duyệt, có hạn; có báo cáo định kỳ số ngoại lệ đang mở.</li>
<li><strong>Module ngoài và SARIF</strong>: dự án thật hay gọi module từ registry/Git, nên Checkov cần <code>--download-external-modules true</code> (Trivy tự tải); kết quả nên đẩy lên tab Security của GitHub bằng SARIF và <code>upload-sarif</code> để cảnh báo hiện ngay trên PR (xem mục "Gắn vào đường đi").</li>
<li>Quét plan nằm cạnh bước <code>plan</code> trong CI (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>); policy riêng của đội — <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Câu 1 (intern/fresher): Checkov hay Trivy config dùng để làm gì? Nó có thay được việc review không?</span><span class="v"><strong>Mẫu:</strong> đọc tệp IaC, đối chiếu với bộ quy tắc, báo cấu hình sai phổ biến như bucket công khai, cổng 22 mở ra mọi nơi, ổ đĩa không mã hoá — trước khi apply; không cần cloud. Không thay review vì nó chỉ biết các quy tắc có sẵn, không hiểu ý đồ. <strong>Đào sâu:</strong> "Vì sao xanh vẫn chưa an toàn?" — mẫu: xanh = không vi phạm quy tắc hiện có; còn quy tắc thiếu, ngoại lệ, drift. <strong>Lỗi hay gặp:</strong> nói "quét xong là an toàn".</span></div>
<div class="kv"><span class="k">Câu 2 (intern/fresher): Máy báo cổng 22 mở cho 0.0.0.0/0. Bạn xử lý thế nào?</span><span class="v"><strong>Mẫu:</strong> thu hẹp về dải của văn phòng/VPN hoặc dùng cách truy cập không mở cổng; nếu bắt buộc mở thì ngoại lệ có lý do, người duyệt, hạn. <strong>Đào sâu:</strong> "Cổng 443 mở ra mọi nơi sao máy không báo?" — vì là website công khai chủ ý; quy tắc nhắm vào cổng quản trị. <strong>Lỗi hay gặp:</strong> thêm <code>skip</code> cho khỏi đỏ mà không ghi lý do.</span></div>
<div class="kv"><span class="k">Câu 3 (1–2 năm): Quét mã nguồn và quét plan khác nhau thế nào, bạn dùng cái nào?</span><span class="v"><strong>Mẫu:</strong> mã nguồn nhanh, không cần init hay token, nhưng chỉ thấy công thức: máy đồ chơi không giải biến, còn Checkov/Trivy giải được phần lớn (biến và tệp tfvars; locals và module cục bộ tôi chưa kiểm) mà vẫn sót giá trị computed, data source và module từ xa chưa tải; plan thấy giá trị cuối cùng Terraform đã tính nhưng cần init, chậm hơn và chứa dữ liệu nhạy cảm cần bảo vệ. Dùng cả hai: nguồn ở mọi PR, plan ở bước có plan. <strong>Đào sâu:</strong> "Kết quả UNRESOLVED nên xử lý ra sao?" — không được coi là xanh. <strong>Lỗi hay gặp:</strong> đăng tệp plan làm artifact công khai.</span></div>
<div class="kv"><span class="k">Câu 4 (3+ năm): Repo thừa kế có rất nhiều phát hiện. Bạn đưa máy quét vào mà không làm cả đội tê liệt thế nào?</span><span class="v"><strong>Mẫu:</strong> chạy chế độ chỉ báo cáo trước, phân loại theo mức độ và rủi ro thật, sửa các nặng nhất, đóng băng phần còn lại làm mốc nền, bật chặn cho cảnh báo mới; ngoại lệ có lý do + hạn + chủ; ghim phiên bản máy quét. <strong>Đào sâu:</strong> "Làm sao đo tiến độ?" — số ngoại lệ mở và tuổi của chúng, số phát hiện nặng còn tồn. <strong>Lỗi hay gặp:</strong> bật chặn toàn bộ ngay ngày đầu rồi bị cả đội tắt hẳn máy quét.</span></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>scan-lab/plan-scan</code> với <code>main.tf</code> và <code>terraform.tfvars</code> như trong bài; chạy <code>terraform init</code>, <code>terraform plan -out=tfplan</code>, rồi <code>terraform show -json tfplan | jq -c '.resource_changes[] | {address, input: .change.after.input}'</code>.</li>
<li>Chạy <code>terraform apply tfplan</code> (cục bộ, không cần provider). Rồi đổi <code>cidr</code> của luật <code>db</code> thành <code>"10.0.0.0/8"</code> trong <code>terraform.tfvars</code>, chạy <code>terraform plan</code> và ghi lại dấu thay đổi của <code>terraform_data.ingress["db"]</code>: kỳ vọng <code>~</code> (update in-place).</li>
<li>Cài Checkov, chép <code>bad/main.tf</code> vào thư mục riêng, chạy <code>checkov -d . --framework terraform --compact --quiet</code>; ghi lại ba mã <code>CKV_AWS_…</code> bạn thấy ứng với cổng 22, RDS công khai và bucket cho đọc công khai.</li>
<li>Chép <code>good/main.tf</code>, chạy lại: các mã bạn ghi ở bước 3 (cổng 22, RDS công khai, bucket công khai) phải biến mất, dù Checkov thật vẫn báo nhóm vệ sinh. Rồi thêm một <code>#checkov:skip=…:lý do</code> kèm câu <code>until=</code> cho một cảnh báo còn lại.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) đầu ra <code>terraform show -json</code> thấy cổng 5432 với <code>0.0.0.0/0</code>, và sau khi apply rồi đổi cidr, plan mới hiện <code>~ update in-place</code> với <code>"0.0.0.0/0" -&gt; "10.0.0.0/8"</code>; (b) danh sách mã <code>CKV_AWS_…</code> bước 3; (c) với bản "good", không còn mục nào về cổng 22/5432, RDS công khai, bucket công khai (không cần xanh hoàn toàn) và có một mục SKIPPED hiện lý do.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SARIF (định dạng kết quả quét)</span><span class="v">Định dạng JSON chuẩn của kết quả máy quét; GitHub đọc để hiện cảnh báo ở tab Security.</span></div>
<div class="kv"><span class="k">Misconfiguration (cấu hình sai)</span><span class="v">Cấu hình hợp lệ nhưng để lộ cửa: công khai, cổng mở, không mã hoá.</span></div>
<div class="kv"><span class="k">Digest (mã băm ảnh)</span><span class="v"><code>@sha256:…</code> cố định nội dung ảnh Docker; tag thì có thể bị đẩy lại sang nội dung khác.</span></div>
<div class="kv"><span class="k">False positive (báo nhầm)</span><span class="v">Máy báo lỗi nhưng thực ra đúng ý đồ hoặc hiểu sai ngữ cảnh.</span></div>
<div class="kv"><span class="k">Ingress (luồng vào)</span><span class="v">Luật cho phép lưu lượng đi vào một tài nguyên, kèm cổng và dải địa chỉ.</span></div>
<div class="kv"><span class="k">CIDR (dải địa chỉ IP)</span><span class="v">Cách viết dải IP; <code>0.0.0.0/0</code> là mọi địa chỉ IPv4.</span></div>
<div class="kv"><span class="k">KMS (dịch vụ quản lý khoá)</span><span class="v">Khoá mã hoá do bạn quản lý, kiểm soát ai dùng và thu hồi được; khác khoá do S3 tự giữ.</span></div>
<div class="kv"><span class="k">Baseline (mốc nền)</span><span class="v">Danh sách phát hiện cũ được "đóng băng" để chỉ chặn phát hiện mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Máy quét IaC đọc <code>.tf</code> hoặc plan JSON và báo cấu hình sai trước khi apply; nó không gọi cloud.</li>
<li>Năm câu hỏi: ai thấy được, cổng nào mở, có mã hoá không, quyền rộng không, bí mật có trong mã không.</li>
<li>Xanh chỉ là "không vi phạm quy tắc đang có"; con người và policy riêng vẫn cần.</li>
<li>Quét mã nguồn nhanh nhưng chỉ thấy công thức (máy đồ chơi không giải biến; Checkov/Trivy giải được phần lớn nhưng sót giá trị computed, data source, module từ xa); quét plan thấy giá trị cuối cùng nhưng phải bảo vệ tệp plan.</li>
<li>Ngoại lệ phải có lý do, người duyệt và hạn — Checkov cho skip không lý do, nên đội cần quy tắc riêng.</li>
<li>Máy quét đọc mã chứ không đọc máy đang chạy: vẫn cần kiểm drift, ghim phiên bản máy quét, và coi gitleaks là việc riêng.</li>
</ul>

<a class="link-card" href="https://www.checkov.io/5.Policy%20Index/terraform.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Checkov — Policy Index cho Terraform</span><span class="lc-sub">Danh sách quy tắc CKV_… với tài nguyên và mô tả; tra ở đây trước khi tin một mã.</span></span>
</a>
<a class="link-card" href="https://www.checkov.io/2.Basics/Suppressing%20and%20Skipping%20Policies.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Checkov — bỏ qua quy tắc</span><span class="lc-sub">Cú pháp chú thích skip, --skip-check và ví dụ chính thức.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/scanner/misconfiguration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — quét cấu hình sai</span><span class="lc-sub">Lệnh trivy config, các loại tệp được quét và cách đọc kết quả.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo bảo mật</span><span class="lc-sub">Vụ script Bash Uploader bị sửa: vì sao không chạy mã tải từ Internet trong CI mà không ghim.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/configuration/filtering/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — lọc kết quả</span><span class="lc-sub">Cú pháp .trivyignore với exp: và .trivyignore.yaml; đọc phần ngoại lệ có hạn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub — tải tệp SARIF lên</span><span class="lc-sub">Cách đưa kết quả máy quét lên tab Security, kèm quyền cần có.</span></span>
</a>
<a class="link-card" href="https://www.twilio.com/en-us/blog/incident-report-taskrouter-js-sdk-july-2020" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Twilio — báo cáo sự cố TaskRouter JS SDK</span><span class="lc-sub">Báo cáo chính thức vụ bucket S3 cấu hình sai: diễn biến và cách họ khắc phục.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS — Block Public Access của S3</span><span class="lc-sub">Trang AWS về chặn quyền truy cập công khai ở mức bucket và tài khoản.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Policy as code for plans: OPA/Conftest on plan JSON|||10.4 — Policy as code cho plan: OPA/Conftest trên plan dạng JSON",
      slug: "iac-10-4-policy",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết luật của đội (cấm xoá/thay thế tài nguyên nhãn prod, chỉ cho vài cỡ máy) bằng Rego, cho Conftest đọc terraform show -json, hiểu vì sao luật viết sai đường dẫn im lặng xanh, kiểm thử chính sách và đặt cổng chạy trước apply đúng tệp plan đã kiểm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Testing, security and policy for IaC</span>
<h2>Policy as code for plans: let a machine read the "estimate" and say "no" before the builder touches a wall</h2>
<p class="lead">Lesson 10.3 let a scanner ask "is this configuration safe?". This lesson asks a question closer to your own team: <strong>is this change allowed <em>here</em>?</strong> For example: "nobody may delete a resource labelled prod", "only small or medium machines may be rented". You will write those rules as code (policy as code), feed the machine the output of <code>terraform show -json</code>, watch it block four kinds of change, watch it <em>silently pass</em> one dangerous case, and then wire it into a "run before apply" gate.</p>

<h3>Why: reviewers get tired too</h3>
<p>At a company every infrastructure change goes through a pull request (PR — a request to merge code) with a plan attached and a reviewer. But the plan of a big change runs to hundreds of lines, and the most dangerous line (<code>will be destroyed</code>) can hide among harmless ones. A reviewer at five on a Friday skims past it. <strong>Policy as code</strong> is like a chief accountant reading the builder's estimate: they cannot build a house, but they own a rulebook ("never knock down a load-bearing wall", "no single item above a set price") and they <em>never get tired</em>. At the first violation they stamp "RETURNED" before anyone presses apply.</p>
<div class="callout ok"><p>Recall three guards you have met, and how this one differs. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">Lesson 3.4</a>: <code>prevent_destroy</code> lives <em>inside the code</em>, guards one resource, and whoever edits the code can remove it. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">Lesson 10.3</a>: a scanner ships with the tool vendor's general rules and asks "is this dangerous?". The policy in this lesson lives <em>outside</em> the infrastructure code, is owned by the platform team, reads the <em>plan</em> (what is about to happen) and states <em>your team's</em> rules. And <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">lesson 10.2</a> already showed how a machine reads plan JSON; here we use the same reading to <em>make a decision</em>.</p></div>
<table>
<thead><tr><th>Guard</th><th>Where it lives</th><th>Whose rule</th><th>How to remove it</th></tr></thead>
<tbody>
<tr><td><code>prevent_destroy</code> (3.4)</td><td>In the resource's code</td><td>The resource author</td><td>Edit the code (delete one line) and plan again</td></tr>
<tr><td>Scanner (10.3)</td><td>Tool plus built-in rules</td><td>The tool vendor</td><td>Write an exception in the code or the scan config</td></tr>
<tr><td>Policy on the plan (10.4)</td><td>A <code>policy/</code> folder, ideally in its own repo</td><td>Platform team / system owner</td><td>Change the policy — needs the policy owners' review</td></tr>
</tbody>
</table>

<h3>Three pieces: plan JSON, Rego and Conftest</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">terraform show -json</span><span class="lz-v">Turns the binary plan file into JSON: a list of "what will be created/changed/deleted, before and after". This is the policy's <em>input</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Rego</span><span class="lz-v">The rule language of OPA (Open Policy Agent). A Rego rule is a question asked of the JSON: "is there any element that matches the bad condition?".</span></div>
<div class="lz-layer"><span class="lz-k">OPA</span><span class="lz-v">The engine that runs Rego. According to the CNCF project page, OPA was accepted into the CNCF on 29 March 2018 and reached the Graduated level on 29 January 2021.</span></div>
<div class="lz-layer"><span class="lz-k">Conftest</span><span class="lz-v">A command-line tool that wraps OPA for config files: <code>conftest test plan.json</code> reads the file, runs the <code>deny</code>/<code>warn</code> rules in the <code>policy/</code> folder and returns a <strong>non-zero exit code</strong> on violations — what CI needs in order to block.</span></div>
</div>
<p>Conftest looks for rules in the <code>policy</code> folder by default, in the <code>main</code> namespace (the <code>package</code> line), and recognises three rule kinds: <code>deny</code> (reject, make the command fail), <code>warn</code> (warning) and <code>violation</code> (per the conftest.dev home page). By default it exits with code 1 only on a <em>failure</em>; the <code>--fail-on-warn</code> flag makes warnings fail too (Options page).</p>
<div class="callout warn"><p><strong>Versions — official pages read on 09/12/2026:</strong> the newest Conftest on the releases page is v0.71.1 (06 Oct), which bundles OPA 1.21.1; the newest OPA is v1.23.0 (26 Nov). The Rego syntax in this lesson (<code>deny contains msg if { … }</code>) is the syntax the official pages use for OPA 1.x. If you meet an <em>older</em> OPA/Conftest (client projects often stay on old versions) the syntax may differ — a rule will fail with a syntax error rather than run wrongly; then read the docs for that exact version. Every Conftest output in this lesson comes from <strong>real Conftest v0.71.1</strong> (Docker image, 09/12/2026) run on real plans produced by Terraform 1.5.7 — there is no simulated output.</p></div>

<h3>Set up the lab: a small LabFlow with labels and machine sizes</h3>
<p>The authoring machine has Terraform 1.5.7 and cannot download real providers, so I use <code>terraform_data</code> (a built-in resource that needs no provider) to <em>play the role of</em> a server and a DNS record. The "label" and "size" live inside <code>input</code> so the policy can read them. With a real provider the field names differ (see "The same idea with a real provider") but the shape of the plan JSON is identical. You need the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>.</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "nodes" {
  type = map(object({
    env  = string
    size = string
  }))
}

variable "dns_names" {
  type = map(string)
}

variable "with_pool" {
  type    = bool
  default = false
}

variable "api_token" {
  type      = string
  sensitive = true
  default   = "demo-not-a-real-secret"
}

# Stand-in for a VPS / cloud server: terraform_data needs no provider.
resource "terraform_data" "node" {
  for_each         = var.nodes
  triggers_replace = [each.value.size]
  input = {
    labels = { env = each.value.env, app = "labflow" }
    size   = each.value.size
  }
}

# Stand-in for a Cloudflare DNS record.
resource "terraform_data" "dns" {
  for_each = var.dns_names
  input = {
    labels = { env = each.value, app = "labflow" }
  }
}

resource "terraform_data" "seed" {
  count = var.with_pool ? 1 : 0
}

# Size comes from a value that only exists after apply.
resource "terraform_data" "pool" {
  count = var.with_pool ? 1 : 0
  input = {
    labels = { env = "dev", app = "labflow" }
    size   = terraform_data.seed[0].id
  }
}</code></pre>
<p>The last two resources, <code>seed</code> and <code>pool</code>, are created only when you pass <code>-var with_pool=true</code>; they serve the "Silent green" section below. Copy the whole file so you can reproduce the outputs in this lesson exactly.</p>
<p>Two details deserve a look. The line <code>triggers_replace = [each.value.size]</code> makes <em>changing the size = replacing the machine</em> (realistic: many providers cannot resize in place). And the <code>nodes</code> variable is a map, so <em>removing a key from the map = deleting the resource</em>. The base data (<code>base.tfvars</code>) has three machines and two DNS records:</p>
<pre><code class="language-hcl">nodes = {
  web     = { env = "prod", size = "small" }
  staging = { env = "staging", size = "small" }
  scratch = { env = "dev", size = "small" }
}

dns_names = {
  "labflow"         = "prod"
  "staging-labflow" = "staging"
}</code></pre>
<p>Build the base state once for real (real output, Terraform 1.5.7):</p>
<div class="out">$ terraform apply -auto-approve -var-file=base.tfvars  (last lines)

Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform state list
terraform_data.dns["labflow"]
terraform_data.dns["staging-labflow"]
terraform_data.node["scratch"]
terraform_data.node["staging"]
terraform_data.node["web"]
(exit code 0)</div>

<h3>Reading the plan with a machine: the shape of <code>terraform show -json</code></h3>
<p>The first step of any policy on a plan: <strong>save the plan to a file, then convert that file to JSON</strong>. Saving to a file matters (see "Run before apply" below); <code>terraform show -json tfplan</code> prints the JSON. Scenario 1: someone removes the <code>web</code> machine (labelled prod) from the code:</p>
<pre><code class="language-hcl"># Scenario 1: someone removes the prod web server from the code.
nodes = {
  staging = { env = "staging", size = "small" }
  scratch = { env = "dev", size = "small" }
}

dns_names = {
  "labflow"         = "prod"
  "staging-labflow" = "staging"
}</code></pre>
<div class="out">$ terraform plan -out=tfplan -var-file=s1-xoa-prod.tfvars  (lines about web)
terraform_data.node["web"]: Refreshing state... [id=cba4d68f-eb53-bb33-922e-0337f982f519]
  # terraform_data.node["web"] will be destroyed
  # (because key ["web"] is not in for_each map)
Plan: 0 to add, 0 to change, 1 to destroy.
(exit code 0)

$ terraform show -json tfplan | jq (top-level keys)
["configuration","format_version","planned_values","prior_state","resource_changes","terraform_version","timestamp","variables"]
(exit code 0)

$ terraform show -json tfplan | jq -c ".format_version, .terraform_version"
"1.2"
"1.5.7"
(exit code 0)

$ jq: the resource_change of web
{"address":"terraform_data.node[&#92;"web&#92;"]","type":"terraform_data","actions":["delete"],"before":{"labels":{"app":"labflow","env":"prod"},"size":"small"},"after":null}
(exit code 0)</div>
<p>Read the result. The top level has <code>resource_changes</code> — a list of every resource that is touched — plus <code>planned_values</code>, <code>prior_state</code>, <code>configuration</code> and <code>variables</code>. <code>format_version</code> here is <code>"1.2"</code>. Terraform's JSON-format page says: the <em>minor</em> version goes up when fields are only added (ignore unknown fields), the <em>major</em> version goes up on incompatible changes (reject input whose major version you do not understand). Your policy should keep that spirit: do not break on new fields.</p>
<p>Each <code>resource_changes</code> element has <code>address</code> (the full name), <code>type</code> and a <code>change</code> block with <code>actions</code> (what happens), <code>before</code> (value before) and <code>after</code> (value after). The last line of the output above shows <code>actions</code> is <code>["delete"]</code>, <code>before</code> still has the labels and <code>after</code> is <code>null</code> — once deleted there is no "after". This decides how rules must be written: <strong>to learn what labels a thing about to be deleted has, read <code>before</code>, not <code>after</code></strong>.</p>
<p>Per the JSON-format page, <code>actions</code> takes only seven combinations:</p>
<table>
<thead><tr><th><code>actions</code></th><th>Meaning</th><th>Symbol in the normal plan</th></tr></thead>
<tbody>
<tr><td><code>["no-op"]</code></td><td>Nothing changes</td><td>(not shown)</td></tr>
<tr><td><code>["create"]</code></td><td>Create — <code>before</code> is empty</td><td><code>+</code></td></tr>
<tr><td><code>["read"]</code></td><td>Read a data source</td><td><code>&lt;=</code></td></tr>
<tr><td><code>["update"]</code></td><td>Change in place</td><td><code>~</code></td></tr>
<tr><td><code>["delete"]</code></td><td>Delete — <code>after</code> is empty</td><td><code>-</code></td></tr>
<tr><td><code>["delete","create"]</code></td><td>Replace: delete the old one, then create the new one</td><td><code>-/+</code></td></tr>
<tr><td><code>["create","delete"]</code></td><td>Replace: create the new one first, then delete the old one</td><td><code>+/-</code></td></tr>
</tbody>
</table>
<p>The official page states why both replacements are written this way: so a caller can just <em>scan the list for "delete"</em> and recognise all three situations that involve a deletion. Remember this; it is the key to the first rule.</p>
<div class="callout warn"><p><strong>This table follows the JSON-format page read on 09/12/2026; newer Terraform versions may add values.</strong> The lab runs Terraform 1.5.7 while the page I read is the latest. To my knowledge (I could not confirm it on any page), a newer version may add actions, for example <code>forget</code> when a resource is dropped from state with a <code>removed</code> block — check the page for your own version. Consequence for rule writing: test <code>"delete" in actions</code> (the list contains delete), do not compare <code>actions == ["delete"]</code>, and do not assume there are only seven combinations. Rule 1 in this lesson does exactly that. But rule 2 uses <code>rc.change.actions == ["update"]</code>: it matches one single action, <code>update</code>, so it will <em>miss</em> any new combination that contains <code>update</code>. Writing <code>"update" in rc.change.actions</code> is broader — but add a test for it.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">terraform plan -out=tfplan</span><span class="lz-d">Terraform computes the "estimate" and seals it in a file.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">terraform show -json tfplan</span><span class="lz-d">Turns the sealed file into structured JSON.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">conftest test plan.json</span><span class="lz-d">Rego rules run on the JSON; any <code>deny</code> gives a non-zero exit code.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">terraform apply tfplan</span><span class="lz-d">Runs only if step 3 is green, and uses exactly the file that was checked.</span></div>
</div>

<h3>Rego in ten minutes: three ideas to read every rule in this lesson</h3>
<p><strong>Idea 1 — a rule is a question "is there anything bad?".</strong> Writing <code>deny contains msg if { … }</code> means: "for every way of making <em>all the lines in the braces</em> true at once, add a message <code>msg</code> to the set <code>deny</code>". An empty <code>deny</code> set = pass. Any element = fail, and Conftest prints each message.</p>
<p><strong>Idea 2 — the lines in a rule body are "AND".</strong> If any line is false (or <em>undefined</em>) the whole body does not match. <code>some rc in input.resource_changes</code> means "look at each element in turn"; <code>input</code> is the JSON file you pass in; <code>"delete" in rc.change.actions</code> means "the list contains the word delete"; <code>:=</code> assigns; <code>not</code> negates. Every <code>rc</code> that satisfies the <em>whole</em> body produces its <em>own</em> <code>msg</code>: a plan that deletes two prod resources puts two elements in <code>deny</code>. But <code>deny</code> is a <strong>set</strong>: two identical <code>msg</code> values collapse into one. Here the address is inside <code>msg</code>, so each resource yields a different sentence and none is lost; if you wrote a message without the address, two violations would show as a single line.</p>
<p><strong>Idea 3 — "undefined" is not the same as "false", and it is the source of the sneakiest bug.</strong> If a path such as <code>rc.change.before.input.labels.env</code> does not exist (because <code>before</code> is <code>null</code> on create), the expression is <em>undefined</em>, the body does not match, and the rule <em>silently skips</em>. The official OPA docs say: expressions that refer to undefined values are also undefined, including comparisons such as <code>!=</code>. We meet this again in "silent green".</p>
<p>With those three ideas, here is the <strong>whole <code>policy/main.rego</code></strong> — five rules. Right now read only rule 1 closely (lines 6–14): <strong>never delete or replace a resource labelled prod</strong>. The other four are explained one by one in the sections below, with line numbers so you can look them up again.</p>
<pre><code class="language-rego">package main

# Sizes the team agreed to pay for.
allowed_sizes := {"small", "medium"}

# Rule 1: never delete or replace a resource labelled env=prod.
# A replacement has "delete" in its actions too, so one check covers both.
deny contains msg if {
	some rc in input.resource_changes
	"delete" in rc.change.actions
	rc.change.before.input.labels.env == "prod"
	not approved_delete(rc.address)
	msg := sprintf("%s: deleting or replacing a prod resource is not allowed (actions: %v)", [rc.address, rc.change.actions])
}

# Rule 2: never remove the prod label by editing it
# (otherwise rule 1 can be dodged in two steps: relabel, then delete).
deny contains msg if {
	some rc in input.resource_changes
	rc.change.actions == ["update"]
	rc.change.before.input.labels.env == "prod"
	object.get(rc.change.after, ["input", "labels", "env"], "") != "prod"
	msg := sprintf("%s: the prod label may not be changed or removed", [rc.address])
}

# Rule 3: only sizes from the allowed list.
deny contains msg if {
	some rc in input.resource_changes
	size := rc.change.after.input.size
	not size in allowed_sizes
	msg := sprintf("%s: size %q is not allowed (allowed: %s)", [rc.address, size, concat(", ", sort(allowed_sizes))])
}

# Rule 4: a size that is unknown at plan time cannot be checked, so refuse it.
deny contains msg if {
	some rc in input.resource_changes
	rc.change.after_unknown.input.size == true
	msg := sprintf("%s: size is unknown until apply, cannot check it", [rc.address])
}

# Rule 5 (warning only): new things should carry an env label.
warn contains msg if {
	some rc in input.resource_changes
	rc.type == "terraform_data"
	"create" in rc.change.actions
	not rc.change.after.input.labels.env
	msg := sprintf("%s: no env label", [rc.address])
}</code></pre>
<p>Read it line by line like a sentence: "for every change <code>rc</code> in the plan; if the actions include <code>delete</code>; and the label <em>before</em> was <code>prod</code>; and this address is not in the approved-exception list — then reject, with a message naming the resource and the action". (The message is in English because in outsourcing projects policy and CI logs are usually English; Vietnamese works too.) The line <code>not approved_delete(…)</code> calls a function in the exceptions file — covered below.</p>

<h3>The first four scenarios: what the policy blocks</h3>
<p>Now we have rules, let them read real plans. The JSON files below were produced by Terraform 1.5.7; the <code>FAIL</code> lines are printed by <strong>real Conftest v0.71.1</strong>. Each line has the form <code>FAIL - &lt;file&gt; - &lt;namespace&gt; - &lt;message&gt;</code>. The last line, for example <code>5 tests, 4 passed, 0 warnings, 1 failure</code>, counts each <code>deny</code>/<code>warn</code> rule as one "test"; the command exits with 1 when there is a failure. (You will rebuild exactly these commands in "Run it step by step".)</p>
<p><strong>Scenario 1 — delete the prod machine.</strong> The plan from the previous section (<code>["delete"]</code>):</p>
<div class="out">$ conftest test --policy policy s1-xoa-prod.json
FAIL - s1-xoa-prod.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p><strong>Scenario 2 — resize the prod machine from small to medium.</strong> <code>medium</code> is on the allowed list, so it looks harmless. But because of <code>triggers_replace</code> the plan is <code>-/+</code>:</p>
<pre><code class="language-hcl"># Scenario 2: web (prod) goes small -&gt; medium. Size is allowed, but a size
# change forces replacement (triggers_replace), so the plan deletes prod.
nodes = {
  web     = { env = "prod", size = "medium" }
  staging = { env = "staging", size = "small" }
  scratch = { env = "dev", size = "small" }
}

dns_names = {
  "labflow"         = "prod"
  "staging-labflow" = "staging"
}</code></pre>
<div class="out">$ s2-thay-prod: actions of changed resources
{"address":"terraform_data.node[&#92;"web&#92;"]","actions":["delete","create"]}
(exit code 0)</div>
<div class="out">$ conftest test --policy policy s2-thay-prod.json
FAIL - s2-thay-prod.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete", "create"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p>Rule 1 still catches it, because <code>["delete","create"]</code> contains the word <code>delete</code>. A policy that only checks <code>actions == ["delete"]</code> lets <strong>every replacement</strong> through — and in practice replacing a prod machine (losing its disk, its IP) is as dangerous as deleting it. That is why Terraform's docs write both replacements in a "scan for delete" form.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Rule 1 — no deleting/replacing prod</div><div class="lz-nsub">Reads <code>before.input.labels.env</code> when <code>actions</code> has "delete". Catches scenarios 1 and 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rule 2 — no removing/changing the prod label</div><div class="lz-nsub">Closes the two-step dodge. Catches scenario 4.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Rule 3 — only sizes from the list</div><div class="lz-nsub">An allowlist. Catches scenario 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rule 4 — unknown size is rejected</div><div class="lz-nsub">Closes the silent-green hole. Catches the "pool" scenario.</div></div></div>
</div>
<p><strong>Scenario 4 — dodging the rule in two steps.</strong> With only rule 1, a lazy person (not necessarily a villain) does this: PR one relabels <code>web</code> from <code>prod</code> to <code>staging</code> — an in-place <code>update</code>, no <code>delete</code>, rule 1 stays quiet; PR two deletes <code>web</code>, whose label is now <code>staging</code>, so rule 1 stays quiet again. The plan of PR one:</p>
<div class="out">$ s4: before/after labels of web (an update, not a delete)
{"address":"terraform_data.node[&#92;"web&#92;"]","before":{"app":"labflow","env":"prod"},"after":{"app":"labflow","env":"staging"}}
(exit code 0)</div>
<p>Rule 2 (lines 16–24 of <code>main.rego</code>) closes this path: for a pure <code>update</code> whose label <em>before</em> is <code>prod</code>, the label <em>after</em> must still be <code>prod</code>. <code>object.get(…, "")</code> supplies an empty default when the label is removed entirely, so "label removed" is caught instead of falling into "undefined". Output:</p>
<div class="out">$ conftest test --policy policy s4-doi-nhan.json
FAIL - s4-doi-nhan.json - main - terraform_data.node["web"]: the prod label may not be changed or removed

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p><strong>Scenario 3 — renting an oversized machine.</strong> The dev machine <code>scratch</code> asks for <code>xlarge</code>. Rule 3 uses an <strong>allowlist</strong>:</p>
<pre><code class="language-rego"># Rule 3: only sizes from the allowed list.
deny contains msg if {
	some rc in input.resource_changes
	size := rc.change.after.input.size
	not size in allowed_sizes
	msg := sprintf("%s: size %q is not allowed (allowed: %s)", [rc.address, size, concat(", ", sort(allowed_sizes))])
}</code></pre>
<div class="out">$ conftest test --policy policy s3-xlarge.json
FAIL - s3-xlarge.json - main - terraform_data.node["scratch"]: size "xlarge" is not allowed (allowed: medium, small)

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p>Why an <em>allow</em> list (only small, medium) rather than a <em>deny</em> list (forbid xlarge)? A deny list is always incomplete: tomorrow the vendor ships a new size with a strange name and it slips through. An allowlist says "any size not named is not allowed" — safe by default. With AWS the same idea is a list of <code>t3.micro</code>, <code>t3.small</code> on the <code>instance_type</code> field.</p>
<p>And one <strong>harmless</strong> scenario, to make sure the policy does not obstruct people who do the right thing — adding a machine and DNS for the dev environment:</p>
<div class="out">$ conftest test --policy policy s5-sach.json

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)</div>
<div class="callout ok"><p>A good policy <em>allows</em> far more than it <em>forbids</em>. If the team is wrongly blocked three times a week they will find a way to switch the whole gate off. Always keep a "green" scenario in the policy's test suite (below).</p></div>

<h3>Silent green: when the size is "unknown", rule 3 sees nothing</h3>
<p>This is the nastiest spot in the lesson. Add a <code>pool</code> resource whose size comes from a value that exists <strong>only after apply</strong> (here the <code>id</code> Terraform generates when it creates <code>seed</code>). The plan says "known after apply" — not known yet. The plan says "known after apply" — not known yet. Generate the plan and read the JSON like this (<code>nodes</code> and <code>dns_names</code> come from <code>base.tfvars</code>, hence the <code>-var-file</code>):</p>
<pre><code class="language-bash">terraform plan -var-file=base.tfvars -var with_pool=true -out=tfplan
terraform show -json tfplan &gt; base.json
jq -c '.resource_changes[] | select(.address == "terraform_data.pool[0]") | {actions: .change.actions, after_input: .change.after.input, after_unknown_input: .change.after_unknown.input}' base.json</code></pre>
<div class="out">$ jq: the pool resource in the plan
{"actions":["create"],"after_input":{"labels":{"app":"labflow","env":"dev"}},"after_unknown_input":{"labels":{},"size":true}}
(exit code 0)</div>
<p>Look closely: <code>after_input</code> has <strong>no <code>size</code> field</strong>; it appears only in <code>after_unknown_input</code> as <code>true</code> (per the JSON-format page, <code>after_unknown</code> replaces every unknown value with <code>true</code>). So rule 3, which reads <code>after.input.size</code>, finds an <em>undefined</em> path ⇒ the body does not match ⇒ <strong>it reports nothing</strong>. To run rule 3 alone I put it in a policy folder of its own (just rule 3, copied from <code>main.rego</code>):</p>
<pre><code class="language-rego">package main

# Only rule 3, copied from policy/main.rego: no "unknown size" rule next to it.
allowed_sizes := {"small", "medium"}

deny contains msg if {
	some rc in input.resource_changes
	size := rc.change.after.input.size
	not size in allowed_sizes
	msg := sprintf("%s: size %q is not allowed (allowed: %s)", [rc.address, size, concat(", ", sort(allowed_sizes))])
}</code></pre>
<p>Run the rule-3-only folder, then all five rules of <code>policy/</code>:</p>
<div class="out">$ conftest test --policy policy-solo base.json   # only the "size is in the list" rule

1 test, 1 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)

$ conftest test --policy policy base.json        # all rules
WARN - base.json - main - terraform_data.seed[0]: no env label
FAIL - base.json - main - terraform_data.pool[0]: size is unknown until apply, cannot check it

5 tests, 3 passed, 1 warning, 1 failure, 0 exceptions
(exit code 1)</div>
<p>The rule-3-only run reports <code>1 test, 1 passed</code> and exits 0 — <strong>green</strong> — for a machine whose size nobody knows. Only with rule 4 ("unknown size is rejected") does the gate turn red. (The <code>WARN</code> line is rule 5: <code>seed</code> has no <code>env</code> label; <code>warn</code> does not make the command fail unless you use <code>--fail-on-warn</code>.)</p>
<p><strong>The "reject if unknown" rule must be written for every field, not only <code>size</code>.</strong> Rule 4 closes exactly one field. Any field another rule depends on can be "unknown" and silence that rule. Example: <code>env</code> taken from another resource — <code>after_unknown.input.labels.env</code> is <code>true</code> and <code>after.input.labels.env</code> does not exist. I tried a hand-written plan JSON like that with real Conftest: rule 2 still goes red, but only thanks to <code>object.get(…, "")</code> supplying an empty default — luck, not design; rule 5 wrongly warns "no env label" although the label will exist. A rule you add yourself that reads <code>after…labels.env</code> (for example "prod machines may only be small") would stay silently green. The rule of thumb: for each field a rule reads from <code>after</code>, add a "reject if the field's <code>after_unknown</code> is <code>true</code>" rule.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a policy with a wrong path stays silently GREEN.</strong> In Rego a path that does not exist makes the rule not match; it does not raise an error. Typing <code>lables</code> instead of <code>labels</code>, reading <code>after</code> when you needed <code>before</code>, or forgetting "unknown" values — the rule never fires, CI is always green, and you believe you are protected. How to avoid it: (1) always keep <strong>tests for the policy</strong> with both a case that must be blocked and a case that must pass; (2) for every important field add a "reject if unknown" rule (fail closed — on doubt, shut the door); (3) for each new rule, fire it at a real plan that violates it and watch it go red.</p></div>

<h3>Testing policies: policy is code too</h3>
<p>Both Conftest and OPA run Rego tests: Conftest with <code>conftest verify --policy ./policy</code> (per its home page the test file convention is <code>policy/<em>name</em>_test.rego</code>), OPA with <code>opa test . -v</code>. Test rules have names starting with <code>test_</code>; a test passes when the rule holds, and is reported as FAIL if the rule is undefined or yields a non-<code>true</code> value (OPA's policy-testing page). <code>with input as …</code> injects a fake plan. The last three tests are about exceptions; they are explained in the "Exceptions with a reason" section right below:</p>
<pre><code class="language-rego">package main

delete_prod := {"resource_changes": [{
	"address": "terraform_data.node[&#92;"web&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["delete"],
		"before": {"input": {"labels": {"env": "prod"}, "size": "small"}},
		"after": null,
	},
}]}

create_dev := {"resource_changes": [{
	"address": "terraform_data.node[&#92;"sandbox&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["create"],
		"before": null,
		"after": {"input": {"labels": {"env": "dev"}, "size": "medium"}},
		"after_unknown": {"id": true},
	},
}]}

test_deny_delete_prod if {
	count(deny) == 1 with input as delete_prod
}

test_allow_create_dev if {
	count(deny) == 0 with input as create_dev
}

# A prod DNS record whose deletion was approved (TICKET-123).
delete_approved := {"resource_changes": [{
	"address": "terraform_data.dns[&#92;"old-labflow&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["delete"],
		"before": {"input": {"labels": {"env": "prod"}}},
		"after": null,
	},
}]}

# Another prod DNS record, with no exception.
delete_other := {"resource_changes": [{
	"address": "terraform_data.dns[&#92;"labflow&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["delete"],
		"before": {"input": {"labels": {"env": "prod"}}},
		"after": null,
	},
}]}

# Two fixed "now" values, so the tests do not depend on the date they run.
before_expiry := time.parse_rfc3339_ns("2027-01-01T00:00:00Z")

after_expiry := time.parse_rfc3339_ns("2027-06-01T00:00:00Z")

test_allow_approved_delete if {
	count(deny) == 0 with input as delete_approved with now_ns as before_expiry
}

test_deny_unapproved_delete if {
	count(deny) == 1 with input as delete_other with now_ns as before_expiry
}

test_deny_expired_exception if {
	count(deny) == 1 with input as delete_approved with now_ns as after_expiry
}</code></pre>
<p>Five tests: one case that must be blocked (<code>test_deny_delete_prod</code>), one that must pass (<code>test_allow_create_dev</code>) and three exception cases. Run with real Conftest:</p>
<div class="out">$ conftest verify --policy policy

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions, 0 skipped
(exit code 0)</div>
<p>A compact way to trust a test suite is to <em>inject a bug</em> (mutation): I copied <code>policy/</code> to <code>policy-mut/</code> and deliberately mistyped <code>labels</code> as <code>lables</code> in rule 1 (the <code>&lt;</code> line is the correct version, the <code>&gt;</code> line the broken one). Then run <code>verify</code> on the broken copy, and also run <code>test</code> on the real delete-prod plan from scenario 1:</p>
<div class="out">$ # mutant: rule 1 now reads "lables" (typo)
&lt; 	rc.change.before.input.labels.env == "prod"
&gt; 	rc.change.before.input.lables.env == "prod"
(exit code 0)

$ conftest verify --policy policy-mut
FAIL - policy-mut/main_test.rego -  - data.main.test_deny_delete_prod
FAIL - policy-mut/main_test.rego -  - data.main.test_deny_unapproved_delete
FAIL - policy-mut/main_test.rego -  - data.main.test_deny_expired_exception

5 tests, 2 passed, 0 warnings, 3 failures, 0 exceptions, 0 skipped
(exit code 1)

$ conftest test --policy policy-mut s1-xoa-prod.json   # the real "delete prod" plan

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)</div>
<p>Read the result. (1) The three <code>test_deny_*</code> tests turn red, so the typo is caught on your machine, not in production. (2) The two "allow" tests (<code>test_allow_*</code>) stay green on the dead rule: with a dead rule "no <code>deny</code>" is always true — only the tests for cases that <em>must be blocked</em> expose it. That is why a suite always needs both directions. (3) The last line is silent green made visible: with the broken rule, <code>conftest test</code> on the very plan that deletes the prod machine reports <code>5 passed</code> and exits 0.</p>

<h3>Exceptions with a reason: a legitimate deletion must use the front door</h3>
<p>Sometimes deleting a prod resource is <em>right</em>: retiring an old hostname, removing a leftover record. If the policy has no door, people will switch the policy off. The front door is a separate file, one address at a time, with a ticket number:</p>
<pre><code class="language-rego">package main

# Approved one-off deletions of prod resources: address -&gt; expiry (UTC).
# One address per line, with the ticket in the comment.
# Changing this file needs the policy owners' review (CODEOWNERS).
approved_deletes := {
	"terraform_data.dns[&#92;"old-labflow&#92;"]": "2027-03-31T00:00:00Z", # TICKET-123: retire the old hostname
}

# "Now" lives in its own rule so a test can replace it with "now_ns as ...".
now_ns := time.now_ns()

# An exception counts only until its expiry date.
approved_delete(address) if {
	expires := approved_deletes[address]
	now_ns &lt; time.parse_rfc3339_ns(expires)
}</code></pre>
<p>Rule 1 already calls <code>approved_delete(rc.address)</code>. Three principles of a good exception: <strong>narrow</strong> (one exact address, no wildcards), <strong>with a reason</strong> (ticket in the comment), <strong>separate approver</strong> (this file sits in the policy repo; on GitHub a <code>CODEOWNERS</code> file can require the policy owners to approve every change under <code>policy/</code>). A fourth principle: <strong>with an expiry</strong>: each address carries an expiry date. After that date <code>approved_delete</code> is no longer true and rule 1 blocks again, even if nobody remembered to clean the line. An exception that has been used and still sits there is a hole waiting to be used; the expiry is a safety net, and tidying the line remains a human job.</p>
<p>The function <code>approved_delete</code> has two branches (is the address in the list, and is it still valid), so it needs <strong>three tests</strong>. All three are already in <code>main_test.rego</code> above (and are among the five passing tests in that output):</p>
<ul>
<li><code>test_allow_approved_delete</code> — deleting the approved address (<code>old-labflow</code>) while valid: <code>deny</code> must be empty.</li>
<li><code>test_deny_unapproved_delete</code> — deleting a different prod address (<code>labflow</code>), also while valid: it must still be blocked exactly once.</li>
<li><code>test_deny_expired_exception</code> — deleting the approved address but <em>after</em> the expiry date: it must be blocked again.</li>
</ul>
<p>"Now" is split out into its own rule <code>now_ns</code> so a test can replace it with a fixed date (<code>with now_ns as before_expiry</code>). If the tests used the real clock, on the expiry day they would turn red by themselves with nobody touching the code.</p>

<h3>Run before apply: the gate, and why to apply the exact file that was checked</h3>
<p>A policy has value only if it <strong>stands in front of apply</strong>. This is the smallest gate script that is good enough:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./gate.sh &lt;var-file&gt;      (CHECK overrides the policy command)
set -euo pipefail
varfile=&#36;{1:?usage: gate.sh &lt;var-file&gt;}
check=&#36;{CHECK:-conftest test --policy policy plan.json}
read -r -a check_cmd &lt;&lt;&lt;"$check"

terraform plan -input=false -no-color -out=tfplan -var-file="$varfile" &gt;plan.txt
terraform show -json tfplan &gt;plan.json

if "&#36;{check_cmd[@]}"; then
  echo "gate: policy PASS -&gt; applying the exact plan file that was checked"
  terraform apply -input=false -no-color tfplan
else
  echo "gate: policy FAIL -&gt; not applying, state untouched"
  exit 1
fi</code></pre>
<p>Three things to notice. (1) <code>set -euo pipefail</code> and <code>if "&#36;{check_cmd[@]}"</code>: when the policy command fails the <code>else</code> branch runs and the script exits with 1. (2) The default check is <code>conftest test --policy policy plan.json</code>, and the output below runs exactly this command (the <code>CHECK</code> variable only exists to swap in another command when needed). (3) <strong><code>terraform apply tfplan</code> — use exactly the plan file that was checked</strong>, not a bare <code>terraform apply</code>. Two real runs (the clean scenario is applied; the delete-prod scenario is blocked and the state is untouched):</p>
<div class="out">$ ./gate.sh s5-sach.tfvars

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
gate: policy PASS -&gt; applying the exact plan file that was checked
terraform_data.dns["sandbox-labflow"]: Creating...
terraform_data.node["sandbox"]: Creating...

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
(exit code 0)

$ ./gate.sh s1-xoa-prod.tfvars
FAIL - plan.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
gate: policy FAIL -&gt; not applying, state untouched
(exit code 1)

$ terraform state list   # web is still there
terraform_data.dns["labflow"]
terraform_data.dns["sandbox-labflow"]
terraform_data.dns["staging-labflow"]
terraform_data.node["sandbox"]
terraform_data.node["scratch"]
terraform_data.node["staging"]
terraform_data.node["web"]
(exit code 0)</div>
<p>Result: run 1 is green so Terraform really applies (two dev resources added). Run 2 is red so <strong>no <code>Creating</code>/<code>Destroying</code> line appears</strong>, and <code>terraform state list</code> still has <code>web</code>. (Run 2's plan also tidies <code>sandbox</code> because scenario 1's variable file does not mention it; the rule blocks only <code>web</code> because <code>sandbox</code> is labelled dev — as intended.)</p>
<p>Why apply <em>the checked file</em>? If a gate checks plan A and then applies from scratch, someone may have changed the code or the state in between, and the second plan produces something <em>nobody checked</em>. Applying the sealed file also lets Terraform refuse if the <strong>state</strong> has changed since the plan was made. Try it: make two plans from the same state (<code>plan-a</code>, <code>plan-b</code>), apply <code>plan-b</code> first, then apply <code>plan-a</code>:</p>
<div class="out">$ terraform plan -out=plan-a -var-file=s3-xlarge.tfvars
Plan: 1 to add, 0 to change, 3 to destroy.
(exit code 0)

$ terraform plan -out=plan-b -var-file=s4-doi-nhan.tfvars
Plan: 0 to add, 1 to change, 2 to destroy.
(exit code 0)

$ terraform apply plan-b   # someone else applies first
Apply complete! Resources: 0 added, 1 changed, 2 destroyed.
(exit code 0)

$ terraform apply plan-a   # the plan that was checked earlier

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)</div>
<p><strong>Reading the numbers.</strong> When both plans were made, the state still held <code>sandbox</code> (node and DNS, created by the green gate run) and neither variable file mentions it, so <em>each plan destroys the two <code>sandbox</code> resources</em>. <code>plan-a</code> (<code>s3-xlarge</code>): <code>scratch</code> changes size so it is replaced (1 create + 1 destroy), plus the two <code>sandbox</code> = <code>1 to add, 0 to change, 3 to destroy</code>. <code>plan-b</code> (<code>s4-doi-nhan</code>): the label of <code>web</code> is edited in place (1 change), plus the two <code>sandbox</code> = <code>0 to add, 1 to change, 2 to destroy</code>. So the line <code>0 added, 1 changed, 2 destroyed</code> for <code>plan-b</code> means: relabel <code>web</code> and tidy <code>sandbox</code>.</p>
<p>After that apply the state has changed, so <code>plan-a</code> (made from the old state) is refused with <code>Saved plan is stale</code>: Terraform will not apply a plan made from a state that has since changed. <strong>An important limit:</strong> this error catches only a changed <em>state</em> (different serial/lineage). If someone edits the real infrastructure by hand outside Terraform, the state does not change and Terraform does not notice at apply time; that only surfaces at the next plan/refresh as drift (lesson 6.2). When refused, start over: plan → check policy → apply; do not look for a way to force it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR opened</span><span class="lz-t">plan + policy check</span><span class="lz-d">The result (green/red, messages) shows on the PR for the reviewer.</span></div>
<div class="lz-step"><span class="lz-k">Review</span><span class="lz-t">a human reads the plan</span><span class="lz-d">The machine blocks hard rules; the human judges what is "reasonable".</span></div>
<div class="lz-step"><span class="lz-k">Merge</span><span class="lz-t">re-plan + re-check</span><span class="lz-d">State may have moved since the PR opened; check again on the fresh plan.</span></div>
<div class="lz-step"><span class="lz-k">Apply</span><span class="lz-t">apply the checked file</span><span class="lz-d">From CI, with a human approving the prod environment (lesson 11.1).</span></div>
</div>

<h3>Wiring it into CI</h3>
<p>In GitHub Actions, split two jobs. Job A: <strong>test the policies</strong> whenever the <code>policy/</code> folder changes. Job B: <strong>check the plan</strong> inside the PR's plan job (the whole flow is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>; this lesson only adds one checking step in the middle). The workflow for job A, which passed <code>actionlint</code> and was re-read with js-yaml (real output at the end of the lesson):</p>
<pre><code class="language-yaml">name: policy-tests
on:
  pull_request:
    paths:
      - "policy/**"
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Unit-test the policies (pinned image tag)
        run: |
          docker run --rm -v "$PWD:/project" openpolicyagent/conftest:v0.71.1 &#92;
            verify --policy policy</code></pre>
<p>The image <code>openpolicyagent/conftest:v0.71.1</code> is pinned by tag (tag existence checked on Docker Hub on 09/12/2026); the <code>docker run … openpolicyagent/conftest … test</code> form matches the example on the conftest.dev install page.</p>
<p>Job B — the plan-checking step — is what companies use most. Here is a minimal job (it passed <code>actionlint</code>; <strong>it has not run on a real GitHub runner</strong> because it needs a Terraform backend and cloud read access):</p>
<pre><code class="language-yaml">name: plan-check
on:
  pull_request:
permissions:
  contents: read
jobs:
  plan:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Fetch the policies from the policy repo, pinned to a tag
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          repository: example-org/iac-policies # placeholder name
          # if that repo is private, add "token:" (read-only PAT or GitHub App token): the default GITHUB_TOKEN only sees this repo
          ref: v1.4.0
          path: policy-src
          persist-credentials: false
      # (install Terraform, init with a read-only backend token: lesson 11.1 / 11.2)
      - name: Plan, then check that plan against the policies
        run: |
          terraform plan -input=false -out=tfplan
          terraform show -json tfplan &gt; plan.json
          docker run --rm -v "$PWD:/project" openpolicyagent/conftest:v0.71.1 &#92;
            test --policy policy-src/policy plan.json</code></pre>
<p>Three things to look at. (1) The chain <code>plan</code> → <code>show -json</code> → <code>conftest test</code> is exactly the diagram above: if the check goes red the job goes red, and the apply job (separate, after merge) must not run. (2) The policies come from a separate repo (<code>example-org/iac-policies</code> — a made-up name) <em>pinned by tag</em> <code>v1.4.0</code>, <strong>not</strong> from the PR's branch (see "Attacker's corner" below). (3) Installing Terraform, initialising the backend and cloud read access belong to <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>; the full job will live in 11.1 — here I only show where the check plugs in.</p>
<div class="callout ok"><p><strong>Run for real, but not on GitHub:</strong> the command the <code>verify</code> job uses (<code>conftest verify --policy policy</code> through the Docker image pinned at <code>v0.71.1</code>) ran on the authoring machine: 5 tests pass, and with the injected bug 3 tests go red (testing section above). What has not run is the workflow itself on a GitHub runner. <strong>Done when:</strong> you change <code>labels</code> to <code>lables</code> in <code>main.rego</code>, push to a test branch and see the <code>verify</code> job turn red.</p></div>

<h3>The same idea with a real provider</h3>
<p>The plan JSON of a real provider has the same frame; only the type and field names differ. With AWS, the <code>aws_instance</code> type has <code>instance_type</code> and <code>tags</code>. The point to remember is unchanged: the labels of a thing being <strong>deleted</strong> are in <code>before</code>.</p>
<pre><code class="language-rego">package main

# Same ideas for a real provider: the field names change, the shape does not.
allowed_types := {"t3.micro", "t3.small"}

deny contains msg if {
	some rc in input.resource_changes
	rc.type == "aws_instance"
	itype := rc.change.after.instance_type
	not itype in allowed_types
	msg := sprintf("%s: instance type %q is not allowed", [rc.address, itype])
}

# On delete, "after" is null: the tags live in "before".
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "aws_instance"
	"delete" in rc.change.actions
	rc.change.before.tags.env == "prod"
	msg := sprintf("%s: deleting or replacing a prod instance is not allowed", [rc.address])
}</code></pre>
<p>(This snippet is not run in the lesson — it needs the AWS provider and Conftest; the equivalent behaviour ran in the scenarios above using <code>terraform_data</code>. The field names <code>instance_type</code> and <code>tags</code> follow the <code>aws_instance</code> resource of the AWS provider — check the names in the provider docs before use.) For Cloudflare DNS/R2, resources may have no <code>env</code>-style label field; then the policy relies on the resource <em>type and address</em> (for example "every DNS record of the main zone needs an exception to be deleted") or on a naming convention. Open the real plan JSON of your trial zone and <em>see which fields exist</em> before writing a rule.</p>

<h3>Run it step by step (repeatable on your machine)</h3>
<p>You need the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. Create a folder and copy the files printed in full above: <code>main.tf</code> (with both <code>seed</code> and <code>pool</code>), <code>base.tfvars</code>, <code>s1-xoa-prod.tfvars</code>, <code>s2-thay-prod.tfvars</code>, and the three files in <code>policy/</code>: <code>main.rego</code>, <code>main_test.rego</code>, <code>exceptions.rego</code> (the other scenario files differ only in the line named in the comment at the top of each). Install Conftest from its install page (<code>brew install conftest</code> on macOS). If you only have Docker, wrap the image in a script named <code>conftest</code> in a folder on your <code>PATH</code> (this is how I ran every output in the lesson):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
sub=&#36;1; shift
exec docker run --rm -v "&#36;PWD:/project" openpolicyagent/conftest:v0.71.1 "&#36;sub" --no-color "&#36;@"</code></pre>
<p>Then run:</p>
<pre><code class="language-bash">terraform init
terraform apply -var-file=base.tfvars
terraform plan -out=tfplan -var-file=s1-xoa-prod.tfvars
terraform show -json tfplan &gt; plan.json
conftest test --policy policy plan.json
conftest verify --policy policy
echo "exit code: $?"</code></pre>
<p>Real output of the last two commands (Conftest v0.71.1, 09/12/2026, the plan of scenario 1):</p>
<div class="out">$ conftest test --policy policy plan.json
FAIL - plan.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)

$ conftest verify --policy policy

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions, 0 skipped
(exit code 0)</div>
<p>Reading it: the line <code>FAIL - plan.json - main - …</code> holds the file name, the namespace <code>main</code>, then the message with the address <code>terraform_data.node["web"]</code>; the last line says 5 rules, 4 passed, 1 failure; exit code 1. <code>conftest verify</code> reports <code>5 tests, 5 passed</code> — the five tests in <code>main_test.rego</code>. (The <code>(exit code …)</code> line is printed by the script that ran the lesson; on your machine read the exit code with <code>echo "exit code: &#36;?"</code> right after the command.) If <code>verify</code> goes red, the line <code>FAIL - …/main_test.rego - - data.main.test_…</code> names the test.</p>
<div class="callout ok"><p><strong>Done when:</strong> scenario 2 (<code>s2-thay-prod.tfvars</code>) is still blocked as in "The first four scenarios"; and <code>base.tfvars</code> (no change) makes <code>conftest test</code> exit 0:</p>
<div class="out">$ terraform plan -out=tfplan -var-file=base.tfvars | grep "No changes"
No changes. Your infrastructure matches the configuration.
(exit code 0)</div>
<p>Export the new plan to JSON (prints nothing), otherwise <code>plan.json</code> is still the plan of scenario 1 and the check turns red:</p>
<pre><code class="language-bash">terraform show -json tfplan &gt; plan.json</code></pre>
<div class="out">$ conftest test --policy policy plan.json

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)</div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Write the rule</span><span class="lz-d">From one "never…" sentence of the team.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Write two-way tests</span><span class="lz-d">One case to block, one case to pass.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Fire at a real plan</span><span class="lz-d">See red where it should be red, green where it should be green.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Wire into the gate</span><span class="lz-d">CI runs it before every apply.</span></div>
</div>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)

$ shellcheck gate.sh

(exit code 0)

$ actionlint .github/workflows/policy-gate.yml .github/workflows/plan-check.yml

(exit code 0)
$ js-yaml: top-level keys of policy-gate.yml
name, on, permissions, jobs
(exit code 0)</div>

<h3>The attacker's corner and the limits: a gate stands only where it is placed</h3>
<ul>
<li><strong>Plan JSON contains secrets.</strong> I made the variable <code>api_token</code> <code>sensitive = true</code> with a fake value. The plain <code>plan</code> command does not print it, but <code>plan.json</code> does (measured, Terraform 1.5.7):</li>
</ul>
<div class="out">$ terraform plan -var-file=s5-sach.tfvars | grep -c demo-not-a-real  # does the plan text show it?
0
(exit code 0)

$ jq -c ".variables.api_token" plan.json
{"value":"demo-not-a-real-secret"}
(exit code 0)</div>
<p>The <code>0</code> on the first line: the plan text does not contain the fake string. The next line: the <code>variables</code> section of the plan JSON <strong>holds that value in clear text</strong>. The JSON-format page tells you to combine <code>before/after</code> with <code>before_sensitive/after_sensitive</code> to avoid displaying sensitive values by accident — meaning the reader of the JSON must do the hiding. In practice: <strong>do not publish <code>plan.json</code> as a public CI artifact (a file CI keeps)</strong>, and do not paste it into a PR comment. Have the policy read the plan in its own job and print only the <em>messages</em>, not the whole JSON. (Same principle as <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>.)</p>
<ul>
<li><strong>Whoever writes the policy holds the power.</strong> If the checking job takes <code>policy/</code> from the PR's own branch, the PR author edits the rule and the PR "passes" by itself. Take the policy from the protected main branch (or a separate repo) and require the policy owners to approve every change.</li>
<li><strong>A gate only blocks roads that pass through it.</strong> Anyone who can still <code>apply</code> from a laptop, or click in the cloud console, bypasses it completely (and manual edits are drift too — lesson 6.2). The gate is trustworthy only when <em>apply can run only from CI</em> and ordinary people's cloud write permissions are narrowed.</li>
<li><strong>Policy does not replace IAM (access permissions).</strong> "Apply only from CI" is not guaranteed by Conftest; it lives in <em>permissions</em>: only the CI identity holds a token or role that can write to the cloud and to the state backend, while individual accounts are read-only. If someone's laptop still holds a write key, they run <code>terraform apply</code> directly and the policy is never asked. Policy answers "is this change allowed?"; permissions answer "who may make a change on their own?". You need both. The next step — giving CI short-lived, narrowly scoped credentials (OIDC, Cloudflare tokens limited to a zone) — is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>.</li>
<li><strong>The plan is not the whole truth.</strong> Unknown values (seen above), and anything a provider changes quietly during apply, may still be out of reach. Tests, scanners and policies are layers that complement each other, not replacements.</li>
<li><strong>Limiting "blast radius" is also a rule.</strong> The S3 us-east-1 incident of February 2017: according to AWS's official write-up (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>), one wrongly entered parameter in a command removed more servers than intended. A policy on the plan cannot recreate that incident, but it suggests a useful rule: <em>forbid a plan that deletes more than N resources</em> — a way to stop a "mistyped command" before it runs. That is the 🚀 exercise at the end.</li>
</ul>

<h3>For cuongthai.com: when is it worth it?</h3>
<p>cuongthai.com today is one VPS, Docker Compose and the <code>deploy-nha.sh</code> script, run by you alone. There is no plan for a policy to read yet, and "the team's rules" are your memory. The closest thing to a gate is the smoke test after deploy (a route that returns 404 means the deploy is bad): it blocks <em>after</em> the change is live, whereas a policy on the plan blocks <em>before</em>. One person, one VPS, no Terraform yet — Conftest is <strong>not yet worth it</strong>. It becomes worth it when: (1) two or more people touch the infrastructure; (2) prod and dev share a configuration/state; (3) you have at least once wished "a machine had stopped this"; (4) apply already runs from CI. Then start with <em>one</em> rule — "never delete anything labelled prod" — not twenty at once.</p>

<h3>How companies do it</h3>
<ul>
<li><strong>Policies live in a separate repo owned by the platform team</strong>, versioned (tags); every project pulls a pinned version; changing a policy also goes through a PR with tests.</li>
<li><strong>The gate shows on the PR:</strong> plan, scan result (10.3), policy result, cost estimate (10.5) — the reviewer reads four things side by side.</li>
<li><strong>There is an exception path with a ticket and an expiry</strong>; exceptions are reviewed regularly. Without this path people switch the gate off when in a hurry.</li>
<li><strong>"Apply only from CI" is enforced by permissions, not by policy:</strong> ordinary accounts are read-only on the cloud and only CI holds write access (narrowly scoped token, lesson 11.2). A policy only means something when every apply path goes through the gate.</li>
<li><strong>An intern's first week on a project</strong> often includes a PR that is red because of a policy. The right move: read the message, find the rule in the <code>policy/</code> folder, understand what it protects, then fix the PR — <em>not</em> edit the rule to make it green. If you think the rule is wrong, ask the policy owner.</li>
<li><strong>Projects you inherit from others</strong> often already have a <code>policy/</code> folder or <code>.rego</code> files you do not know: run <code>conftest verify</code> first and let the tests tell you what each rule does.</li>
<li>Clients may use other tools (Sentinel in HCP Terraform, a cloud platform's own policy service…): the idea "read the plan, apply rules, red means no apply" is the same; check the official docs of whichever tool they use.</li>
</ul>

<h3>Interview questions you will get</h3>
<p><strong>1. (Intern/fresher) "What is policy as code, and how is it different from a scanner like Checkov?"</strong><br>Sample: "Writing an organisation's rules as code so a machine checks them automatically. A scanner carries general rules for everyone (public buckets…); a policy is the team's own rule, such as forbidding deletion of resources labelled prod, and it often reads the plan to know the change that is about to happen." Follow-up: "Why read the plan instead of the code?" — the plan has computed values and concrete actions (<code>delete</code>, <code>update</code>). Common mistake: saying "this replaces human review". It does not — the machine blocks hard rules, the human judges the rest.</p>
<p><strong>2. (Intern/fresher) "How do you get the plan as JSON, and how do you tell a change is a deletion?"</strong><br>Sample: "<code>terraform plan -out=tfplan</code> then <code>terraform show -json tfplan</code>; in <code>resource_changes[].change.actions</code> look for the word <code>delete</code>." Follow-up: "What about replacement?" — <code>["delete","create"]</code> or <code>["create","delete"]</code>, both contain <code>delete</code>. Common mistake: checking only <code>== ["delete"]</code> and letting replacements through.</p>
<p><strong>3. (1–2 years) "What holes does your delete-prod rule have?"</strong><br>Sample: "Relabel then delete in two steps, so you need a rule forbidding removal of the prod label; the labels of a thing being deleted are in <code>before</code>, not <code>after</code>; and unknown values make a path undefined." Follow-up: "How do you know the rule is not silently dead?" — two-way tests with <code>conftest verify</code>/<code>opa test</code> and injecting bugs. Common mistake: believing a green CI means the rule works.</p>
<p><strong>4. (3+ years) "Design the policy process for 30 Terraform projects."</strong><br>Sample: "A central policy repo with versions and tests, projects pin a version; the gate in CI before apply, apply the exact checked plan file; exceptions with a ticket, an expiry and a separate approver; apply only from CI; readable messages; track how often rules block and how many exceptions exist to learn which rules cause pain." Follow-up: "How do you roll out a new rule without breaking 30 projects?" — run it as a warning (<code>warn</code>) for a while, then promote it to <code>deny</code>. Common mistake: switching <code>deny</code> on for everyone on day one.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Set up the lab from lesson 0.1, copy the files above, run <code>terraform apply -var-file=base.tfvars</code>.</li>
<li>Plan <code>s1-xoa-prod.tfvars</code>, export JSON, and use <code>jq</code> to print <code>address</code>, <code>actions</code> and <code>before.input.labels</code> of each change.</li>
<li>Install Conftest from the official page (or use the Docker wrapper script from "Run it step by step"), run <code>conftest test --policy policy plan.json</code> for s1 and s2, then run <code>conftest verify --policy policy</code>.</li>
<li>Inject a bug: change <code>labels</code> to <code>lables</code> in rule 1. Run both commands again: which one turns red, and is <code>conftest test</code> on the s1 plan still red?</li>
<li>🚀 Add rule 6: reject a plan with three or more <code>delete</code> changes, and write two tests for it.</li>
</ol><p><strong>Done when:</strong> you see <code>conftest test</code> red on s1 and s2, green on <code>base.tfvars</code>, and step 4 makes <code>conftest verify</code> red while <code>conftest test</code> on s1 turns green — proof that a policy is silently dead without tests.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">policy as code</span><span class="v">The organisation's rules written in a machine-runnable language for automatic checking.</span></div>
<div class="kv"><span class="k">OPA — Open Policy Agent</span><span class="v">The engine that evaluates policies; rules are written in Rego.</span></div>
<div class="kv"><span class="k">Rego</span><span class="v">OPA's rule language: ask "is there any bad element in the data?".</span></div>
<div class="kv"><span class="k">Conftest</span><span class="v">A command-line tool that runs Rego rules on config files; has <code>test</code> and <code>verify</code>.</span></div>
<div class="kv"><span class="k">plan JSON</span><span class="v">The output of <code>terraform show -json</code>: every change, before and after.</span></div>
<div class="kv"><span class="k">undefined</span><span class="v">A path that does not exist; the rule body does not match and the rule silently skips.</span></div>
<div class="kv"><span class="k">fail closed</span><span class="v">When unsure, reject instead of letting it pass.</span></div>
<div class="kv"><span class="k">blast radius</span><span class="v">How many things one mistake can damage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A policy on the plan states <em>your team's</em> rules, lives outside the infrastructure code, reads <code>terraform show -json</code>, and red means no apply.</li>
<li>To spot a deletion look for <code>delete</code> in <code>actions</code> (replacements included), and read labels from <code>before</code>, not <code>after</code>.</li>
<li>Use an allowlist for machine sizes; close the two-step dodge (relabel, then delete).</li>
<li>A path that does not exist makes a rule silently green: keep two-way tests, a "reject if unknown" rule, and inject bugs.</li>
<li>The gate must stand before apply and apply the exact checked plan file; Terraform refuses a stale plan when the state has changed (it does not catch hand edits outside Terraform — that is drift).</li>
<li>Exceptions are narrow, ticketed and separately approved; plan JSON holds sensitive values, so never publish it.</li>
</ul>

<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest — official site</span><span class="lc-sub">Install, the policy folder, test/verify, flags such as --fail-on-warn.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/terraform/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OPA — using it with Terraform</span><span class="lc-sub">The plan → JSON → evaluate flow, example rules over resource_changes.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/policy-testing/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OPA — policy testing</span><span class="lc-sub">test_* rules, with input as, opa test.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON output format</span><span class="lc-sub">Every field of the plan JSON: actions, before, after, after_unknown.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS — S3 incident write-up, February 2017</span><span class="lc-sub">One mistyped parameter in one command, and the lesson about blast radius.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Kiểm thử, bảo mật và chính sách cho IaC</span>
<h2>Policy as code cho plan: để máy đọc "bảng dự toán" và nói "không" trước khi thợ đục tường</h2>
<p class="lead">Bài 10.3 để máy quét hỏi "cấu hình này có an toàn không". Bài này hỏi câu khác, sát đội của bạn hơn: <strong>thay đổi này có được phép <em>ở chỗ chúng ta</em> không?</strong> Ví dụ: "không ai được xoá tài nguyên nhãn prod", "chỉ được thuê máy cỡ small hoặc medium". Bạn sẽ viết các luật đó thành mã (policy as code — chính sách viết thành mã), cho máy đọc <code>terraform show -json</code>, thấy nó chặn bốn kiểu thay đổi, thấy nó <em>im lặng cho qua</em> ở một chỗ hiểm, rồi gắn nó vào cổng "chạy trước apply".</p>

<h3>Vì sao cần: người duyệt cũng mệt</h3>
<p>Ở công ty, mọi thay đổi hạ tầng đi qua pull request (PR — yêu cầu gộp mã) kèm bản plan và một người review. Nhưng bản plan của một thay đổi lớn dài hàng trăm dòng, và dòng nguy hiểm nhất (<code>will be destroyed</code> — sẽ bị xoá) có thể nằm giữa đống dòng vô hại. Người review giờ thứ sáu chiều rất dễ lướt qua. <strong>Policy as code</strong> giống một kế toán trưởng đọc bảng dự toán của thợ: ông ta không biết xây nhà, nhưng có một cuốn sổ luật ("không phá tường chịu lực", "không mua vật liệu quá 5 triệu một món") và <em>không bao giờ mệt</em>. Thấy vi phạm là đóng dấu "TRẢ LẠI" ngay, trước khi ai bấm apply.</p>
<div class="callout ok"><p>Nhớ lại ba chốt bạn đã gặp, và chỗ bài này khác. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">Bài 3.4</a>: <code>prevent_destroy</code> nằm <em>trong mã</em>, bảo vệ một tài nguyên, và ai sửa mã là gỡ được. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">Bài 10.3</a>: máy quét mang sẵn luật chung của nhà cung cấp công cụ, hỏi "có nguy hiểm không". Chính sách của bài này nằm <em>ngoài</em> mã hạ tầng, do đội nền tảng sở hữu, đọc <em>plan</em> (cái sắp xảy ra) và nói luật <em>của đội bạn</em>. Và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">bài 10.2</a> đã cho bạn thấy cách máy đọc plan JSON; ở đây ta dùng chính cách đó để <em>ra quyết định</em>.</p></div>
<table>
<thead><tr><th>Chốt</th><th>Nằm ở đâu</th><th>Luật của ai</th><th>Gỡ bằng cách nào</th></tr></thead>
<tbody>
<tr><td><code>prevent_destroy</code> (3.4)</td><td>Trong mã của tài nguyên</td><td>Người viết tài nguyên</td><td>Sửa mã (xoá một dòng) rồi plan lại</td></tr>
<tr><td>Máy quét (10.3)</td><td>Công cụ + luật dựng sẵn</td><td>Nhà cung cấp công cụ</td><td>Ghi ngoại lệ trong mã hoặc cấu hình quét</td></tr>
<tr><td>Chính sách trên plan (10.4)</td><td>Thư mục <code>policy/</code>, tốt nhất ở kho riêng</td><td>Đội nền tảng / chủ hệ thống</td><td>Sửa chính sách — cần người sở hữu chính sách duyệt</td></tr>
</tbody>
</table>

<h3>Ba mảnh ghép: plan JSON, Rego, và Conftest</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">terraform show -json</span><span class="lz-v">Biến tệp plan nhị phân thành JSON: danh sách "sẽ tạo/sửa/xoá gì, trước và sau thế nào". Đây là <em>dữ liệu đầu vào</em> (input) của chính sách.</span></div>
<div class="lz-layer"><span class="lz-k">Rego</span><span class="lz-v">Ngôn ngữ viết luật của OPA (Open Policy Agent — "tác nhân chính sách mở"). Luật Rego là một câu hỏi lên JSON: "có phần tử nào thoả điều kiện xấu không?".</span></div>
<div class="lz-layer"><span class="lz-k">OPA</span><span class="lz-v">Bộ máy chạy Rego. Theo trang CNCF, OPA được nhận vào CNCF ngày 29/03/2018 và lên mức Graduated (tốt nghiệp) ngày 29/01/2021.</span></div>
<div class="lz-layer"><span class="lz-k">Conftest</span><span class="lz-v">Công cụ dòng lệnh gói OPA lại cho tệp cấu hình: <code>conftest test plan.json</code> đọc tệp, chạy luật <code>deny</code>/<code>warn</code> trong thư mục <code>policy/</code>, trả <strong>mã thoát khác 0</strong> khi có vi phạm — thứ mà CI cần để chặn.</span></div>
</div>
<p>Conftest mặc định tìm luật ở thư mục <code>policy</code>, trong namespace (không gian tên, tức dòng <code>package</code>) <code>main</code>, và nhận ra ba loại luật: <code>deny</code> (từ chối, làm lệnh thất bại), <code>warn</code> (cảnh báo) và <code>violation</code> (theo trang chủ conftest.dev). Mặc định chỉ khi có <em>failure</em> mới thoát mã 1; cờ <code>--fail-on-warn</code> làm cảnh báo cũng khiến thoát khác 0 (trang Options).</p>
<div class="callout warn"><p><strong>Phiên bản — đọc trang chính thức ngày 09/12/2026:</strong> Conftest bản mới nhất trên trang releases là v0.71.1 (06/10), bản này gói OPA 1.21.1; OPA bản mới nhất là v1.23.0 (26/11). Cú pháp Rego trong bài (<code>deny contains msg if { … }</code>) là cú pháp các trang chính thức hiện dùng cho OPA 1.x. Nếu bạn gặp công cụ OPA/Conftest <em>cũ</em> (dự án khách hàng hay kẹt bản cũ), cú pháp có thể khác — luật sẽ báo lỗi cú pháp chứ không chạy sai; khi đó đọc trang tài liệu đúng bản của họ. Mọi output Conftest trong bài là <strong>Conftest v0.71.1 chạy thật</strong> (ảnh Docker, ngày 09/12/2026) trên các plan thật do Terraform 1.5.7 sinh ra — không có output mô phỏng.</p></div>

<h3>Dựng lab: LabFlow thu nhỏ có nhãn và cỡ máy</h3>
<p>Terraform ở máy soạn là 1.5.7 và không tải được provider thật, nên tôi dùng <code>terraform_data</code> (tài nguyên dựng sẵn, không cần provider) <em>đóng vai</em> máy chủ và bản ghi DNS. Phần "nhãn" và "cỡ máy" nằm trong <code>input</code> để chính sách đọc được. Với provider thật, tên trường khác (xem mục "Cùng ý đó với provider thật") nhưng hình dạng plan JSON giống hệt. Cần lab dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>.</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "nodes" {
  type = map(object({
    env  = string
    size = string
  }))
}

variable "dns_names" {
  type = map(string)
}

variable "with_pool" {
  type    = bool
  default = false
}

variable "api_token" {
  type      = string
  sensitive = true
  default   = "demo-not-a-real-secret"
}

# Đóng vai VPS / máy chủ cloud: terraform_data không cần provider.
resource "terraform_data" "node" {
  for_each         = var.nodes
  triggers_replace = [each.value.size]
  input = {
    labels = { env = each.value.env, app = "labflow" }
    size   = each.value.size
  }
}

# Đóng vai bản ghi DNS Cloudflare.
resource "terraform_data" "dns" {
  for_each = var.dns_names
  input = {
    labels = { env = each.value, app = "labflow" }
  }
}

resource "terraform_data" "seed" {
  count = var.with_pool ? 1 : 0
}

# Cỡ máy lấy từ một giá trị chỉ có SAU khi apply.
resource "terraform_data" "pool" {
  count = var.with_pool ? 1 : 0
  input = {
    labels = { env = "dev", app = "labflow" }
    size   = terraform_data.seed[0].id
  }
}</code></pre>
<p>Hai tài nguyên cuối, <code>seed</code> và <code>pool</code>, chỉ được tạo khi bạn truyền <code>-var with_pool=true</code>; chúng phục vụ mục "Im lặng xanh" ở dưới. Hãy chép đủ cả tệp để dựng lại được đúng các output trong bài.</p>
<p>Hai chi tiết đáng nhìn. Dòng <code>triggers_replace = [each.value.size]</code> làm cho <em>đổi cỡ máy = thay máy mới</em> (giống thật: nhiều nhà cung cấp không đổi cỡ tại chỗ được). Và biến <code>nodes</code> là một map, nên <em>bỏ một khoá khỏi map = xoá tài nguyên</em>. Dữ liệu nền (<code>base.tfvars</code>) có ba máy và hai bản ghi DNS:</p>
<pre><code class="language-hcl">nodes = {
  web     = { env = "prod", size = "small" }
  staging = { env = "staging", size = "small" }
  scratch = { env = "dev", size = "small" }
}

dns_names = {
  "labflow"         = "prod"
  "staging-labflow" = "staging"
}</code></pre>
<p>Dựng trạng thái nền một lần cho thật (output chạy thật, Terraform 1.5.7):</p>
<div class="out">$ terraform apply -auto-approve -var-file=base.tfvars  (last lines)

Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform state list
terraform_data.dns["labflow"]
terraform_data.dns["staging-labflow"]
terraform_data.node["scratch"]
terraform_data.node["staging"]
terraform_data.node["web"]
(exit code 0)</div>

<h3>Đọc plan bằng máy: hình dạng của <code>terraform show -json</code></h3>
<p>Bước đầu của mọi chính sách trên plan: <strong>lưu plan ra tệp, rồi đổi tệp đó sang JSON</strong>. Lưu ra tệp là chuyện quan trọng (xem "Chạy trước apply" ở dưới); <code>terraform show -json tfplan</code> in JSON ra màn hình. Kịch bản 1: ai đó xoá máy <code>web</code> (nhãn prod) khỏi mã:</p>
<pre><code class="language-hcl"># Kịch bản 1: ai đó xoá máy chủ web prod khỏi mã.
nodes = {
  staging = { env = "staging", size = "small" }
  scratch = { env = "dev", size = "small" }
}

dns_names = {
  "labflow"         = "prod"
  "staging-labflow" = "staging"
}</code></pre>
<div class="out">$ terraform plan -out=tfplan -var-file=s1-xoa-prod.tfvars  (lines about web)
terraform_data.node["web"]: Refreshing state... [id=cba4d68f-eb53-bb33-922e-0337f982f519]
  # terraform_data.node["web"] will be destroyed
  # (because key ["web"] is not in for_each map)
Plan: 0 to add, 0 to change, 1 to destroy.
(exit code 0)

$ terraform show -json tfplan | jq (top-level keys)
["configuration","format_version","planned_values","prior_state","resource_changes","terraform_version","timestamp","variables"]
(exit code 0)

$ terraform show -json tfplan | jq -c ".format_version, .terraform_version"
"1.2"
"1.5.7"
(exit code 0)

$ jq: the resource_change of web
{"address":"terraform_data.node[&#92;"web&#92;"]","type":"terraform_data","actions":["delete"],"before":{"labels":{"app":"labflow","env":"prod"},"size":"small"},"after":null}
(exit code 0)</div>
<p>Đọc kết quả. Cấp ngoài cùng có <code>resource_changes</code> — danh sách mỗi tài nguyên bị đụng tới — cùng <code>planned_values</code>, <code>prior_state</code>, <code>configuration</code>, <code>variables</code>. <code>format_version</code> ở đây là <code>"1.2"</code>. Trang định dạng JSON của Terraform dặn: phiên bản <em>phụ</em> tăng khi chỉ thêm trường (hãy bỏ qua trường lạ), phiên bản <em>chính</em> tăng khi có thay đổi không tương thích (hãy từ chối đầu vào có phiên bản chính mình không hiểu). Chính sách của bạn nên giữ tinh thần đó: không "vỡ" khi gặp trường mới.</p>
<p>Mỗi phần tử <code>resource_changes</code> có <code>address</code> (tên đầy đủ), <code>type</code> và khối <code>change</code> gồm <code>actions</code> (làm gì), <code>before</code> (giá trị trước) và <code>after</code> (giá trị sau). Dòng cuối của output trên cho thấy <code>actions</code> là <code>["delete"]</code>, <code>before</code> còn đủ nhãn, <code>after</code> là <code>null</code> — vì đã xoá thì không còn "sau". Điều này sẽ quyết định cách viết luật: <strong>muốn biết thứ sắp bị xoá có nhãn gì, phải đọc <code>before</code>, không phải <code>after</code></strong>.</p>
<p>Theo trang định dạng JSON, <code>actions</code> chỉ nhận bảy tổ hợp:</p>
<table>
<thead><tr><th><code>actions</code></th><th>Nghĩa</th><th>Dấu trong plan thường</th></tr></thead>
<tbody>
<tr><td><code>["no-op"]</code></td><td>Không đổi gì</td><td>(không hiện)</td></tr>
<tr><td><code>["create"]</code></td><td>Tạo mới — <code>before</code> trống</td><td><code>+</code></td></tr>
<tr><td><code>["read"]</code></td><td>Đọc data source</td><td><code>&lt;=</code></td></tr>
<tr><td><code>["update"]</code></td><td>Sửa tại chỗ</td><td><code>~</code></td></tr>
<tr><td><code>["delete"]</code></td><td>Xoá — <code>after</code> trống</td><td><code>-</code></td></tr>
<tr><td><code>["delete","create"]</code></td><td>Thay thế: xoá cái cũ rồi tạo cái mới</td><td><code>-/+</code></td></tr>
<tr><td><code>["create","delete"]</code></td><td>Thay thế: tạo cái mới rồi mới xoá cái cũ</td><td><code>+/-</code></td></tr>
</tbody>
</table>
<p>Trang chính thức ghi rõ lý do hai kiểu thay thế được biểu diễn như vậy: để người gọi chỉ cần <em>quét danh sách tìm chữ "delete"</em> là nhận ra cả ba tình huống có xoá. Ghi nhớ điều này, nó là chìa khoá của luật đầu tiên.</p>
<div class="callout warn"><p><strong>Bảng này theo trang định dạng JSON đọc ngày 09/12/2026; bản Terraform mới hơn có thể thêm giá trị.</strong> Lab chạy Terraform 1.5.7, còn trang tôi đọc là bản mới nhất. Theo hiểu biết của tôi (chưa đối chiếu được trang nào), bản mới có thể thêm hành động mới, ví dụ <code>forget</code> khi bỏ một tài nguyên khỏi state bằng khối <code>removed</code> — hãy đối chiếu trang đúng bản của bạn. Hệ quả khi viết luật: kiểm <code>"delete" in actions</code> (danh sách có chữ delete), đừng so sánh <code>actions == ["delete"]</code>, và đừng giả định chỉ có bảy tổ hợp. Luật 1 trong bài làm đúng như vậy. Nhưng luật 2 dùng <code>rc.change.actions == ["update"]</code>: nó chỉ khớp một hành động duy nhất là <code>update</code>, nên sẽ <em>bỏ sót</em> mọi tổ hợp mới có chứa <code>update</code>. Viết <code>"update" in rc.change.actions</code> thì rộng hơn — nhưng hãy thêm test cho nó.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">terraform plan -out=tfplan</span><span class="lz-d">Terraform tính "dự toán" và niêm phong vào tệp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">terraform show -json tfplan</span><span class="lz-d">Đổi tệp niêm phong thành JSON có cấu trúc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">conftest test plan.json</span><span class="lz-d">Luật Rego chạy lên JSON; có <code>deny</code> thì mã thoát khác 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">terraform apply tfplan</span><span class="lz-d">Chỉ chạy khi bước 3 xanh, và dùng đúng tệp đã kiểm.</span></div>
</div>

<h3>Rego trong mười phút: ba ý đủ để đọc mọi luật trong bài</h3>
<p><strong>Ý 1 — một luật là một câu hỏi "có thứ xấu nào không?".</strong> Viết <code>deny contains msg if { … }</code> nghĩa là: "với mỗi cách làm cho <em>mọi dòng trong dấu ngoặc</em> cùng đúng, thêm một câu thông báo <code>msg</code> vào tập <code>deny</code>". Tập <code>deny</code> rỗng = đạt. Có phần tử = trượt, và Conftest in từng câu ra.</p>
<p><strong>Ý 2 — các dòng trong thân luật là "VÀ".</strong> Dòng nào sai (hoặc <em>không xác định</em>) thì cả thân luật coi như không khớp. <code>some rc in input.resource_changes</code> nghĩa là "xét lần lượt từng phần tử"; <code>input</code> là tệp JSON bạn đưa vào; <code>"delete" in rc.change.actions</code> là "danh sách có chữ delete"; <code>:=</code> là gán; <code>not</code> là phủ định. Mỗi <code>rc</code> thoả <em>cả</em> thân luật sinh ra <em>một</em> <code>msg</code> riêng: plan xoá hai tài nguyên prod thì <code>deny</code> có hai phần tử. Nhưng <code>deny</code> là một <strong>tập</strong> (set): hai <code>msg</code> giống hệt nhau gộp thành một. Trong bài này địa chỉ nằm trong <code>msg</code> nên mỗi tài nguyên cho một câu khác nhau và không bị gộp mất; nếu bạn viết câu thông báo không có địa chỉ, hai vi phạm sẽ chỉ hiện một dòng.</p>
<p><strong>Ý 3 — "không xác định" (undefined) khác "sai", và là nguồn của lỗi hiểm nhất.</strong> Nếu một đường dẫn như <code>rc.change.before.input.labels.env</code> không tồn tại (vì <code>before</code> là <code>null</code> khi tạo mới), biểu thức đó <em>không xác định</em>, thân luật không khớp, luật <em>im lặng bỏ qua</em>. Trang tài liệu chính thức của OPA nói: biểu thức tham chiếu giá trị không xác định cũng không xác định, kể cả phép so sánh <code>!=</code>. Ta sẽ gặp lại điều này ở mục "im lặng xanh".</p>
<p>Với ba ý đó, đây là <strong>toàn bộ <code>policy/main.rego</code></strong> — năm luật. Hôm nay chỉ cần đọc kỹ luật 1 (dòng 6–14): <strong>cấm xoá hay thay thế tài nguyên có nhãn prod</strong>. Bốn luật còn lại được giải thích từng cái ở các mục sau, kèm số dòng để bạn tra lại.</p>
<pre><code class="language-rego">package main

# Các cỡ máy cả đội đồng ý trả tiền.
allowed_sizes := {"small", "medium"}

# Luật 1: không bao giờ xoá hay thay thế tài nguyên có nhãn env=prod.
# Thay thế cũng có "delete" trong actions, nên một phép kiểm phủ cả hai.
deny contains msg if {
	some rc in input.resource_changes
	"delete" in rc.change.actions
	rc.change.before.input.labels.env == "prod"
	not approved_delete(rc.address)
	msg := sprintf("%s: deleting or replacing a prod resource is not allowed (actions: %v)", [rc.address, rc.change.actions])
}

# Luật 2: không được gỡ nhãn prod bằng cách sửa nhãn
# (nếu không, luật 1 bị lách hai bước: đổi nhãn rồi mới xoá).
deny contains msg if {
	some rc in input.resource_changes
	rc.change.actions == ["update"]
	rc.change.before.input.labels.env == "prod"
	object.get(rc.change.after, ["input", "labels", "env"], "") != "prod"
	msg := sprintf("%s: the prod label may not be changed or removed", [rc.address])
}

# Luật 3: chỉ cỡ máy nằm trong danh sách cho phép.
deny contains msg if {
	some rc in input.resource_changes
	size := rc.change.after.input.size
	not size in allowed_sizes
	msg := sprintf("%s: size %q is not allowed (allowed: %s)", [rc.address, size, concat(", ", sort(allowed_sizes))])
}

# Luật 4: cỡ máy chưa biết lúc plan thì không kiểm được, nên từ chối.
deny contains msg if {
	some rc in input.resource_changes
	rc.change.after_unknown.input.size == true
	msg := sprintf("%s: size is unknown until apply, cannot check it", [rc.address])
}

# Luật 5 (chỉ cảnh báo): thứ mới tạo nên mang nhãn env.
warn contains msg if {
	some rc in input.resource_changes
	rc.type == "terraform_data"
	"create" in rc.change.actions
	not rc.change.after.input.labels.env
	msg := sprintf("%s: no env label", [rc.address])
}</code></pre>
<p>Đọc từng dòng như đọc một câu: "với mỗi thay đổi <code>rc</code> trong plan; nếu hành động có <code>delete</code>; và nhãn <em>trước đây</em> là <code>prod</code>; và địa chỉ này không nằm trong danh sách ngoại lệ đã duyệt — thì từ chối, kèm câu nói rõ tài nguyên nào và hành động nào". (Câu thông báo viết tiếng Anh vì ở dự án outsourcing, chính sách và log CI thường dùng tiếng Anh; đổi sang tiếng Việt cũng được.) Dòng <code>not approved_delete(…)</code> gọi hàm ở tệp ngoại lệ — sẽ nói ở dưới.</p>

<h3>Bốn kịch bản đầu: chính sách chặn gì</h3>
<p>Đã có luật, giờ cho nó đọc plan thật. Các tệp JSON dưới đây do Terraform 1.5.7 sinh ra; các dòng <code>FAIL</code> do <strong>Conftest v0.71.1 thật</strong> in ra. Mỗi dòng có dạng <code>FAIL - &lt;tệp&gt; - &lt;namespace&gt; - &lt;câu thông báo&gt;</code>. Dòng cuối, ví dụ <code>5 tests, 4 passed, 0 warnings, 1 failure</code>, đếm mỗi luật <code>deny</code>/<code>warn</code> là một "test"; lệnh thoát với mã 1 khi có failure. (Bạn sẽ dựng lại đúng các lệnh này ở "Chạy thử từng bước".)</p>
<p><strong>Kịch bản 1 — xoá máy prod.</strong> Plan ở mục trước (<code>["delete"]</code>):</p>
<div class="out">$ conftest test --policy policy s1-xoa-prod.json
FAIL - s1-xoa-prod.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p><strong>Kịch bản 2 — đổi cỡ máy prod từ small sang medium.</strong> Cỡ <code>medium</code> nằm trong danh sách cho phép, nhìn bề ngoài vô hại. Nhưng vì <code>triggers_replace</code>, plan là <code>-/+</code>:</p>
<pre><code class="language-hcl"># Kịch bản 2: web (prod) đổi small -&gt; medium. Cỡ này được phép, nhưng đổi cỡ
# buộc thay thế (triggers_replace), nên plan xoá prod.
nodes = {
  web     = { env = "prod", size = "medium" }
  staging = { env = "staging", size = "small" }
  scratch = { env = "dev", size = "small" }
}

dns_names = {
  "labflow"         = "prod"
  "staging-labflow" = "staging"
}</code></pre>
<div class="out">$ s2-thay-prod: actions of changed resources
{"address":"terraform_data.node[&#92;"web&#92;"]","actions":["delete","create"]}
(exit code 0)</div>
<div class="out">$ conftest test --policy policy s2-thay-prod.json
FAIL - s2-thay-prod.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete", "create"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p>Luật 1 vẫn bắt được, vì <code>["delete","create"]</code> có chữ <code>delete</code>. Một chính sách chỉ kiểm <code>actions == ["delete"]</code> sẽ để lọt <strong>mọi lần thay thế</strong> — và trong thực tế, thay thế máy prod (mất đĩa, mất IP) nguy hiểm không kém xoá. Đây là lý do trang tài liệu Terraform đặt hai kiểu thay thế vào dạng "quét tìm delete".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Luật 1 — không xoá/thay thế prod</div><div class="lz-nsub">Đọc <code>before.input.labels.env</code> khi <code>actions</code> có "delete". Bắt kịch bản 1 và 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Luật 2 — không gỡ/đổi nhãn prod</div><div class="lz-nsub">Bịt đường lách hai bước. Bắt kịch bản 4.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Luật 3 — chỉ cỡ máy trong danh sách</div><div class="lz-nsub">Danh sách cho phép (allowlist). Bắt kịch bản 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Luật 4 — cỡ máy chưa biết thì từ chối</div><div class="lz-nsub">Bịt chỗ im lặng xanh. Bắt kịch bản "pool".</div></div></div>
</div>
<p><strong>Kịch bản 4 — lách luật bằng hai bước.</strong> Nếu chỉ có luật 1, kẻ lười (không hẳn kẻ xấu) làm thế này: PR thứ nhất đổi nhãn <code>web</code> từ <code>prod</code> sang <code>staging</code> — một lần <code>update</code> tại chỗ, không có <code>delete</code>, luật 1 không phản ứng; PR thứ hai xoá <code>web</code>, lúc này nhãn đã là <code>staging</code> nên luật 1 cũng không phản ứng. Plan của PR thứ nhất:</p>
<div class="out">$ s4: before/after labels of web (an update, not a delete)
{"address":"terraform_data.node[&#92;"web&#92;"]","before":{"app":"labflow","env":"prod"},"after":{"app":"labflow","env":"staging"}}
(exit code 0)</div>
<p>Luật 2 (dòng 16–24 của <code>main.rego</code>) bịt đường này: với một <code>update</code> thuần mà nhãn <em>trước</em> là <code>prod</code> thì nhãn <em>sau</em> phải vẫn là <code>prod</code>. Hàm <code>object.get(…, "")</code> cho giá trị mặc định rỗng khi nhãn bị gỡ hẳn, để trường hợp "xoá nhãn" cũng bị bắt thay vì rơi vào "không xác định". Output:</p>
<div class="out">$ conftest test --policy policy s4-doi-nhan.json
FAIL - s4-doi-nhan.json - main - terraform_data.node["web"]: the prod label may not be changed or removed

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p><strong>Kịch bản 3 — thuê máy quá cỡ.</strong> Máy dev <code>scratch</code> xin cỡ <code>xlarge</code>. Luật 3 dùng <strong>danh sách cho phép</strong>:</p>
<pre><code class="language-rego"># Luật 3: chỉ cỡ máy nằm trong danh sách cho phép.
deny contains msg if {
	some rc in input.resource_changes
	size := rc.change.after.input.size
	not size in allowed_sizes
	msg := sprintf("%s: size %q is not allowed (allowed: %s)", [rc.address, size, concat(", ", sort(allowed_sizes))])
}</code></pre>
<div class="out">$ conftest test --policy policy s3-xlarge.json
FAIL - s3-xlarge.json - main - terraform_data.node["scratch"]: size "xlarge" is not allowed (allowed: medium, small)

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)</div>
<p>Vì sao danh sách <em>cho phép</em> (chỉ small, medium) chứ không phải danh sách <em>cấm</em> (cấm xlarge)? Vì danh sách cấm luôn thiếu: ngày mai nhà cung cấp ra cỡ mới tên lạ, nó lọt qua. Danh sách cho phép thì "cỡ nào chưa được nhắc tên là chưa được phép" — an toàn theo mặc định. Với AWS, cùng ý này là danh sách <code>t3.micro</code>, <code>t3.small</code> trên trường <code>instance_type</code>.</p>
<p>Và một kịch bản <strong>vô hại</strong> để chắc chính sách không cản đường người làm đúng — thêm máy và DNS cho môi trường dev:</p>
<div class="out">$ conftest test --policy policy s5-sach.json

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)</div>
<div class="callout ok"><p>Chính sách tốt phải <em>cho phép</em> nhiều hơn <em>cấm</em>. Nếu đội bị chặn sai ba lần một tuần, họ sẽ tìm cách tắt cả cổng. Luôn có kịch bản "xanh" trong bộ test của chính sách (xem dưới).</p></div>

<h3>Im lặng xanh: khi cỡ máy "chưa biết" thì luật 3 không thấy gì</h3>
<p>Đây là chỗ hiểm nhất của bài. Thêm một tài nguyên <code>pool</code> có cỡ máy lấy từ giá trị <strong>chỉ có sau khi apply</strong> (ở đây là <code>id</code> do Terraform tự sinh khi tạo <code>seed</code>). Plan nói "known after apply" — chưa biết. Sinh plan và đọc JSON thế này (<code>nodes</code> và <code>dns_names</code> lấy từ <code>base.tfvars</code>, nên cần <code>-var-file</code>):</p>
<pre><code class="language-bash">terraform plan -var-file=base.tfvars -var with_pool=true -out=tfplan
terraform show -json tfplan &gt; base.json
jq -c '.resource_changes[] | select(.address == "terraform_data.pool[0]") | {actions: .change.actions, after_input: .change.after.input, after_unknown_input: .change.after_unknown.input}' base.json</code></pre>
<div class="out">$ jq: the pool resource in the plan
{"actions":["create"],"after_input":{"labels":{"app":"labflow","env":"dev"}},"after_unknown_input":{"labels":{},"size":true}}
(exit code 0)</div>
<p>Nhìn kỹ: trong <code>after_input</code> <strong>không có trường <code>size</code></strong>; nó chỉ xuất hiện trong <code>after_unknown_input</code> là <code>true</code> (theo trang định dạng: <code>after_unknown</code> thay mọi giá trị chưa biết bằng <code>true</code>). Vậy luật 3, vốn đọc <code>after.input.size</code>, thấy một đường dẫn <em>không xác định</em> ⇒ thân luật không khớp ⇒ <strong>không báo gì</strong>. Để chạy riêng luật 3, tôi đặt nó vào một thư mục chính sách riêng (chỉ luật 3, chép từ <code>main.rego</code>):</p>
<pre><code class="language-rego">package main

# Chỉ luật 3, chép từ policy/main.rego: không có luật "cỡ chưa biết" đi kèm.
allowed_sizes := {"small", "medium"}

deny contains msg if {
	some rc in input.resource_changes
	size := rc.change.after.input.size
	not size in allowed_sizes
	msg := sprintf("%s: size %q is not allowed (allowed: %s)", [rc.address, size, concat(", ", sort(allowed_sizes))])
}</code></pre>
<p>Chạy thư mục chỉ có luật 3, rồi chạy đủ năm luật của <code>policy/</code>:</p>
<div class="out">$ conftest test --policy policy-solo base.json   # only the "size is in the list" rule

1 test, 1 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)

$ conftest test --policy policy base.json        # all rules
WARN - base.json - main - terraform_data.seed[0]: no env label
FAIL - base.json - main - terraform_data.pool[0]: size is unknown until apply, cannot check it

5 tests, 3 passed, 1 warning, 1 failure, 0 exceptions
(exit code 1)</div>
<p>Lần chạy chỉ có luật 3 báo <code>1 test, 1 passed</code> và thoát mã 0 — <strong>xanh</strong> — với một máy mà không ai biết cỡ nào. Chỉ khi có luật 4 ("cỡ chưa biết thì từ chối") cổng mới đỏ. (Dòng <code>WARN</code> là luật 5: <code>seed</code> không có nhãn <code>env</code>; <code>warn</code> không làm lệnh thất bại, trừ khi bạn dùng <code>--fail-on-warn</code>.)</p>
<p><strong>Luật "chưa biết thì từ chối" phải viết cho từng trường, không chỉ <code>size</code>.</strong> Luật 4 chỉ bịt đúng một trường. Mọi trường mà một luật khác dựa vào đều có thể "chưa biết" và làm luật đó im lặng. Ví dụ <code>env</code> lấy từ resource khác: <code>after_unknown.input.labels.env</code> là <code>true</code>, còn <code>after.input.labels.env</code> không tồn tại. Tôi thử trên một plan JSON viết tay như vậy bằng Conftest thật: luật 2 vẫn đỏ, nhưng chỉ nhờ <code>object.get(…, "")</code> cho giá trị mặc định rỗng — may mắn chứ không phải thiết kế; luật 5 thì cảnh báo sai "no env label" dù nhãn sẽ có. Một luật bạn tự thêm mà đọc <code>after…labels.env</code> (ví dụ "máy prod chỉ được cỡ small") sẽ im lặng xanh. Quy tắc: với mỗi trường một luật đọc ở <code>after</code>, thêm luật "từ chối nếu <code>after_unknown</code> của trường đó là <code>true</code>".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chính sách viết sai đường dẫn sẽ im lặng XANH.</strong> Trong Rego, đường dẫn không tồn tại làm luật không khớp, chứ không báo lỗi. Gõ nhầm <code>lables</code> thay vì <code>labels</code>, hoặc đọc <code>after</code> trong khi thứ cần đọc là <code>before</code>, hoặc quên giá trị "chưa biết" — luật không bao giờ bắn, CI luôn xanh, và bạn tưởng mình được bảo vệ. Cách tránh: (1) luôn có <strong>bài test cho chính sách</strong> gồm cả ca phải bị chặn lẫn ca phải qua; (2) với mọi trường quan trọng, viết thêm luật "không biết thì từ chối" (fail closed — lỗi thì đóng cửa); (3) mỗi luật mới, thử bắn vào một plan thật có vi phạm và nhìn nó đỏ.</p></div>

<h3>Kiểm thử chính sách: chính sách cũng là mã</h3>
<p>Cả Conftest và OPA đều chạy test Rego: Conftest bằng <code>conftest verify --policy ./policy</code> (theo trang chủ, quy ước tệp test là <code>policy/<em>tên</em>_test.rego</code>), OPA bằng <code>opa test . -v</code>. Luật test có tên bắt đầu bằng <code>test_</code>; test là "đạt" khi luật <em>đúng</em>, và là "FAIL" nếu luật không xác định hay trả giá trị không phải <code>true</code> (trang policy-testing của OPA). <code>with input as …</code> cho phép nhét một plan giả vào. Ba test cuối trong tệp nói về ngoại lệ; chúng được giải thích ở mục "Ngoại lệ có lý do" ngay dưới:</p>
<pre><code class="language-rego">package main

delete_prod := {"resource_changes": [{
	"address": "terraform_data.node[&#92;"web&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["delete"],
		"before": {"input": {"labels": {"env": "prod"}, "size": "small"}},
		"after": null,
	},
}]}

create_dev := {"resource_changes": [{
	"address": "terraform_data.node[&#92;"sandbox&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["create"],
		"before": null,
		"after": {"input": {"labels": {"env": "dev"}, "size": "medium"}},
		"after_unknown": {"id": true},
	},
}]}

test_deny_delete_prod if {
	count(deny) == 1 with input as delete_prod
}

test_allow_create_dev if {
	count(deny) == 0 with input as create_dev
}

# Một bản ghi DNS prod đã được duyệt xoá (TICKET-123).
delete_approved := {"resource_changes": [{
	"address": "terraform_data.dns[&#92;"old-labflow&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["delete"],
		"before": {"input": {"labels": {"env": "prod"}}},
		"after": null,
	},
}]}

# Một bản ghi DNS prod khác, không có ngoại lệ.
delete_other := {"resource_changes": [{
	"address": "terraform_data.dns[&#92;"labflow&#92;"]",
	"type": "terraform_data",
	"change": {
		"actions": ["delete"],
		"before": {"input": {"labels": {"env": "prod"}}},
		"after": null,
	},
}]}

# Hai giá trị "bây giờ" cố định, để test không phụ thuộc ngày chạy.
before_expiry := time.parse_rfc3339_ns("2027-01-01T00:00:00Z")

after_expiry := time.parse_rfc3339_ns("2027-06-01T00:00:00Z")

test_allow_approved_delete if {
	count(deny) == 0 with input as delete_approved with now_ns as before_expiry
}

test_deny_unapproved_delete if {
	count(deny) == 1 with input as delete_other with now_ns as before_expiry
}

test_deny_expired_exception if {
	count(deny) == 1 with input as delete_approved with now_ns as after_expiry
}</code></pre>
<p>Năm test: một ca phải bị chặn (<code>test_deny_delete_prod</code>), một ca phải qua (<code>test_allow_create_dev</code>) và ba ca của ngoại lệ. Chạy bằng Conftest thật:</p>
<div class="out">$ conftest verify --policy policy

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions, 0 skipped
(exit code 0)</div>
<p>Cách nhỏ gọn để tin vào bộ test là <em>cài lỗi thử</em> (mutation): tôi sao <code>policy/</code> sang <code>policy-mut/</code> và cố tình gõ sai <code>labels</code> thành <code>lables</code> ở luật 1 (dòng <code>&lt;</code> là bản đúng, dòng <code>&gt;</code> là bản sai). Rồi chạy <code>verify</code> trên bản hỏng, và chạy luôn <code>test</code> trên đúng plan xoá prod ở kịch bản 1:</p>
<div class="out">$ # mutant: rule 1 now reads "lables" (typo)
&lt; 	rc.change.before.input.labels.env == "prod"
&gt; 	rc.change.before.input.lables.env == "prod"
(exit code 0)

$ conftest verify --policy policy-mut
FAIL - policy-mut/main_test.rego -  - data.main.test_deny_delete_prod
FAIL - policy-mut/main_test.rego -  - data.main.test_deny_unapproved_delete
FAIL - policy-mut/main_test.rego -  - data.main.test_deny_expired_exception

5 tests, 2 passed, 0 warnings, 3 failures, 0 exceptions, 0 skipped
(exit code 1)

$ conftest test --policy policy-mut s1-xoa-prod.json   # the real "delete prod" plan

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)</div>
<p>Đọc kết quả. (1) Ba test <code>test_deny_*</code> đỏ, nên lỗi gõ sai bị bắt ở máy bạn chứ không ở production. (2) Hai test "cho qua" (<code>test_allow_*</code>) vẫn xanh trên luật đã chết: một luật chết thì "không có <code>deny</code>" luôn đúng — chỉ test của ca <em>phải bị chặn</em> mới lộ ra. Vì thế bộ test luôn cần cả hai chiều. (3) Dòng cuối là im lặng xanh bằng mắt thấy: với luật hỏng, <code>conftest test</code> trên chính plan xoá máy prod báo <code>5 passed</code> và thoát 0.</p>

<h3>Ngoại lệ có lý do: lần xoá hợp lệ phải đi cửa chính</h3>
<p>Có lúc xoá tài nguyên prod là <em>đúng</em>: cho nghỉ tên miền cũ, dọn bản ghi thừa. Nếu chính sách không có cửa nào, người ta sẽ tắt chính sách. Cửa chính là tệp riêng, từng địa chỉ một, kèm mã phiếu:</p>
<pre><code class="language-rego">package main

# Các lần xoá tài nguyên prod đã được duyệt, dùng một lần: địa chỉ -&gt; ngày hết hạn (UTC).
# Mỗi dòng một địa chỉ, ghi mã phiếu trong chú thích.
# Sửa tệp này cần người sở hữu chính sách duyệt (CODEOWNERS).
approved_deletes := {
	"terraform_data.dns[&#92;"old-labflow&#92;"]": "2027-03-31T00:00:00Z", # TICKET-123: cho nghỉ tên miền cũ
}

# "Bây giờ" nằm trong một luật riêng để test thay được bằng "now_ns as ...".
now_ns := time.now_ns()

# Một ngoại lệ chỉ có hiệu lực đến ngày hết hạn.
approved_delete(address) if {
	expires := approved_deletes[address]
	now_ns &lt; time.parse_rfc3339_ns(expires)
}</code></pre>
<p>Luật 1 đã gọi <code>approved_delete(rc.address)</code>. Ba nguyên tắc của ngoại lệ tốt: <strong>hẹp</strong> (một địa chỉ cụ thể, không dùng ký tự đại diện), <strong>có lý do</strong> (mã phiếu trong chú thích), <strong>có người duyệt riêng</strong> (tệp này nằm trong kho chính sách; trên GitHub, tệp <code>CODEOWNERS</code> có thể buộc người sở hữu chính sách duyệt mọi sửa đổi vào thư mục <code>policy/</code>). Thêm nguyên tắc thứ tư, <strong>có hạn</strong>: mỗi địa chỉ đi kèm một ngày hết hạn. Sau ngày đó <code>approved_delete</code> không còn đúng và luật 1 lại chặn, dù ai đó quên dọn dòng này. Một ngoại lệ đã dùng xong mà còn nằm đó là một lỗ hổng chờ sẵn; hạn là lưới an toàn, còn dọn dòng vẫn là việc của người.</p>
<p>Hàm <code>approved_delete</code> có hai nhánh (địa chỉ có trong danh sách hay không, và còn hạn hay không), nên cần <strong>ba test</strong>. Cả ba đã nằm trong <code>main_test.rego</code> ở mục trên (và nằm trong năm test đạt ở output đó):</p>
<ul>
<li><code>test_allow_approved_delete</code> — xoá địa chỉ đã duyệt (<code>old-labflow</code>), khi còn hạn: <code>deny</code> phải rỗng.</li>
<li><code>test_deny_unapproved_delete</code> — xoá một địa chỉ prod khác (<code>labflow</code>), cũng khi còn hạn: vẫn phải bị chặn đúng một lần.</li>
<li><code>test_deny_expired_exception</code> — xoá đúng địa chỉ đã duyệt nhưng <em>sau</em> ngày hết hạn: phải bị chặn lại.</li>
</ul>
<p>"Bây giờ" được tách thành luật <code>now_ns</code> riêng để test thay bằng một ngày cố định (<code>with now_ns as before_expiry</code>). Nếu test dùng giờ thật thì đến đúng ngày hết hạn, test sẽ tự đỏ không ai đụng vào mã.</p>

<h3>Chạy trước apply: cổng, và vì sao phải apply đúng tệp đã kiểm</h3>
<p>Chính sách chỉ có giá trị nếu <strong>đứng chặn trước lệnh apply</strong>. Đây là script cổng nhỏ nhất đủ dùng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./gate.sh &lt;tệp-biến&gt;      (CHECK thay lệnh kiểm chính sách)
set -euo pipefail
varfile=&#36;{1:?usage: gate.sh &lt;var-file&gt;}
check=&#36;{CHECK:-conftest test --policy policy plan.json}
read -r -a check_cmd &lt;&lt;&lt;"$check"

terraform plan -input=false -no-color -out=tfplan -var-file="$varfile" &gt;plan.txt
terraform show -json tfplan &gt;plan.json

if "&#36;{check_cmd[@]}"; then
  echo "gate: policy PASS -&gt; applying the exact plan file that was checked"
  terraform apply -input=false -no-color tfplan
else
  echo "gate: policy FAIL -&gt; not applying, state untouched"
  exit 1
fi</code></pre>
<p>Chú ý ba điều. (1) <code>set -euo pipefail</code> và <code>if "&#36;{check_cmd[@]}"</code>: lệnh kiểm chính sách thất bại thì nhánh <code>else</code> chạy, script thoát mã 1. (2) Lệnh kiểm mặc định là <code>conftest test --policy policy plan.json</code>, và output bên dưới chạy đúng lệnh này (biến <code>CHECK</code> chỉ để thay bằng lệnh khác khi cần). (3) <strong><code>terraform apply tfplan</code> — dùng đúng tệp plan đã kiểm</strong>, không phải <code>terraform apply</code> trần. Hai kịch bản chạy thật (kịch bản sạch được apply; kịch bản xoá prod bị chặn và trạng thái còn nguyên):</p>
<div class="out">$ ./gate.sh s5-sach.tfvars

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
gate: policy PASS -&gt; applying the exact plan file that was checked
terraform_data.dns["sandbox-labflow"]: Creating...
terraform_data.node["sandbox"]: Creating...

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
(exit code 0)

$ ./gate.sh s1-xoa-prod.tfvars
FAIL - plan.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
gate: policy FAIL -&gt; not applying, state untouched
(exit code 1)

$ terraform state list   # web is still there
terraform_data.dns["labflow"]
terraform_data.dns["sandbox-labflow"]
terraform_data.dns["staging-labflow"]
terraform_data.node["sandbox"]
terraform_data.node["scratch"]
terraform_data.node["staging"]
terraform_data.node["web"]
(exit code 0)</div>
<p>Kết quả: lần 1 xanh nên Terraform apply thật (thêm hai tài nguyên dev). Lần 2 đỏ nên <strong>không có dòng <code>Creating</code>/<code>Destroying</code> nào</strong>, và <code>terraform state list</code> vẫn còn <code>web</code>. (Plan lần 2 còn dọn <code>sandbox</code> vì tệp biến kịch bản 1 không nhắc tới nó; luật chỉ chặn <code>web</code> vì <code>sandbox</code> nhãn dev — đúng ý.)</p>
<p>Vì sao phải apply <em>tệp đã kiểm</em>? Nếu cổng kiểm plan A rồi apply lại từ đầu, giữa hai bước đó có thể ai đó đã đổi mã hoặc đổi state, và lần plan thứ hai sinh ra thứ <em>chưa ai kiểm</em>. Apply tệp đã niêm phong thì Terraform còn tự từ chối nếu <strong>state</strong> đã đổi sau lúc lập plan. Thử: lập hai plan từ cùng một state (<code>plan-a</code>, <code>plan-b</code>), apply <code>plan-b</code> trước, rồi apply <code>plan-a</code>:</p>
<div class="out">$ terraform plan -out=plan-a -var-file=s3-xlarge.tfvars
Plan: 1 to add, 0 to change, 3 to destroy.
(exit code 0)

$ terraform plan -out=plan-b -var-file=s4-doi-nhan.tfvars
Plan: 0 to add, 1 to change, 2 to destroy.
(exit code 0)

$ terraform apply plan-b   # someone else applies first
Apply complete! Resources: 0 added, 1 changed, 2 destroyed.
(exit code 0)

$ terraform apply plan-a   # the plan that was checked earlier

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)</div>
<p><strong>Đọc các con số.</strong> Khi lập cả hai plan, state còn <code>sandbox</code> (node và DNS, tạo ở lần chạy cổng xanh) mà tệp biến của cả hai không nhắc tới, nên <em>mỗi plan đều xoá hai tài nguyên <code>sandbox</code></em>. <code>plan-a</code> (<code>s3-xlarge</code>): <code>scratch</code> đổi cỡ nên bị thay thế (1 tạo + 1 xoá), cộng hai <code>sandbox</code> = <code>1 to add, 0 to change, 3 to destroy</code>. <code>plan-b</code> (<code>s4-doi-nhan</code>): nhãn của <code>web</code> sửa tại chỗ (1 change), cộng hai <code>sandbox</code> = <code>0 to add, 1 to change, 2 to destroy</code>. Vì vậy dòng <code>0 added, 1 changed, 2 destroyed</code> của <code>plan-b</code> nghĩa là: đổi nhãn <code>web</code> và dọn <code>sandbox</code>.</p>
<p>Sau lần apply đó, state đã đổi, nên <code>plan-a</code> (lập từ state cũ) bị từ chối với <code>Saved plan is stale</code>: Terraform không chịu apply một plan lập từ state đã đổi. <strong>Giới hạn quan trọng:</strong> lỗi này chỉ bắt khi <em>state</em> đổi (serial/lineage khác). Nếu ai đó sửa hạ tầng thật bằng tay ngoài Terraform thì state không đổi, và Terraform không phát hiện ở bước apply; chuyện đó chỉ lộ ra ở lần plan/refresh kế tiếp dưới dạng drift (bài 6.2). Khi bị từ chối, làm lại từ đầu: plan → kiểm chính sách → apply, đừng tìm cách ép.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR mở</span><span class="lz-t">plan + kiểm chính sách</span><span class="lz-d">Kết quả (xanh/đỏ, câu thông báo) hiện ngay trên PR để người review đọc.</span></div>
<div class="lz-step"><span class="lz-k">Review</span><span class="lz-t">người duyệt đọc plan</span><span class="lz-d">Máy chặn luật cứng; người nhìn phần "hợp lý hay không".</span></div>
<div class="lz-step"><span class="lz-k">Merge</span><span class="lz-t">plan lại + kiểm lại</span><span class="lz-d">Trạng thái có thể đã đổi từ lúc mở PR; kiểm lại trên plan mới.</span></div>
<div class="lz-step"><span class="lz-k">Apply</span><span class="lz-t">apply đúng tệp đã kiểm</span><span class="lz-d">Từ CI, có người duyệt môi trường prod (bài 11.1).</span></div>
</div>

<h3>Gắn vào CI</h3>
<p>Trong GitHub Actions, hai việc nên tách. Việc A: <strong>kiểm thử chính sách</strong> mỗi khi thư mục <code>policy/</code> đổi. Việc B: <strong>kiểm plan</strong> trong job plan của PR (cách làm cả quy trình nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>, xin xem ở đó — bài này chỉ gắn một bước kiểm vào giữa). Workflow cho việc A, đã qua <code>actionlint</code> và đọc lại bằng js-yaml (output chạy thật ở cuối bài):</p>
<pre><code class="language-yaml">name: policy-tests
on:
  pull_request:
    paths:
      - "policy/**"
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Unit-test the policies (pinned image tag)
        run: |
          docker run --rm -v "$PWD:/project" openpolicyagent/conftest:v0.71.1 &#92;
            verify --policy policy</code></pre>
<p>Ảnh <code>openpolicyagent/conftest:v0.71.1</code> được ghim theo thẻ (đã kiểm thẻ tồn tại trên Docker Hub ngày 09/12/2026); lệnh <code>docker run … openpolicyagent/conftest … test</code> đúng dạng ví dụ trên trang cài đặt conftest.dev.</p>
<p>Việc B — bước kiểm plan — là thứ doanh nghiệp dùng nhiều nhất. Đây là một job tối thiểu (đã qua <code>actionlint</code>; <strong>chưa chạy trên runner GitHub thật</strong> vì cần backend Terraform và quyền đọc cloud):</p>
<pre><code class="language-yaml">name: plan-check
on:
  pull_request:
permissions:
  contents: read
jobs:
  plan:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Fetch the policies from the policy repo, pinned to a tag
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          repository: example-org/iac-policies # tên giả
          # nếu kho đó private thì thêm "token:" (PAT chỉ đọc hoặc token của GitHub App): GITHUB_TOKEN mặc định chỉ thấy kho này
          ref: v1.4.0
          path: policy-src
          persist-credentials: false
      # (cài Terraform, init với token backend chỉ đọc: bài 11.1 / 11.2)
      - name: Plan, then check that plan against the policies
        run: |
          terraform plan -input=false -out=tfplan
          terraform show -json tfplan &gt; plan.json
          docker run --rm -v "$PWD:/project" openpolicyagent/conftest:v0.71.1 &#92;
            test --policy policy-src/policy plan.json</code></pre>
<p>Ba điểm cần nhìn. (1) Chuỗi <code>plan</code> → <code>show -json</code> → <code>conftest test</code> đúng như sơ đồ ở trên: bước kiểm đỏ thì job đỏ, và job apply (chạy riêng sau khi merge) không được chạy. (2) Chính sách lấy từ một kho riêng (<code>example-org/iac-policies</code> — tên giả) <em>ghim theo tag</em> <code>v1.4.0</code>, <strong>không</strong> lấy từ nhánh của PR (xem "Góc kẻ xấu" bên dưới). (3) Cài Terraform, khởi tạo backend và quyền đọc cloud nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>; job đầy đủ sẽ nằm ở 11.1 — ở đây tôi chỉ chỉ ra chỗ gắn bước kiểm.</p>
<div class="callout ok"><p><strong>Đã chạy thật, chưa chạy trên GitHub:</strong> lệnh mà job <code>verify</code> dùng (<code>conftest verify --policy policy</code> qua ảnh Docker ghim <code>v0.71.1</code>) đã chạy ở máy soạn: 5 test đạt, và với bản cài lỗi thì 3 test đỏ (mục kiểm thử ở trên). Phần chưa chạy là chính workflow trên runner của GitHub. <strong>Đạt khi:</strong> sửa <code>labels</code> thành <code>lables</code> trong <code>main.rego</code>, đẩy lên một nhánh thử, thấy job <code>verify</code> đỏ.</p></div>

<h3>Cùng ý đó với provider thật</h3>
<p>Plan JSON của provider thật có cùng khung; chỉ tên loại và tên trường khác. Với AWS, loại <code>aws_instance</code> có <code>instance_type</code> và <code>tags</code>. Điểm cần nhớ vẫn thế: nhãn của thứ bị <strong>xoá</strong> nằm ở <code>before</code>.</p>
<pre><code class="language-rego">package main

# Cùng ý tưởng cho provider thật: tên trường đổi, hình dạng thì không.
allowed_types := {"t3.micro", "t3.small"}

deny contains msg if {
	some rc in input.resource_changes
	rc.type == "aws_instance"
	itype := rc.change.after.instance_type
	not itype in allowed_types
	msg := sprintf("%s: instance type %q is not allowed", [rc.address, itype])
}

# Khi xoá, "after" là null: nhãn nằm ở "before".
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "aws_instance"
	"delete" in rc.change.actions
	rc.change.before.tags.env == "prod"
	msg := sprintf("%s: deleting or replacing a prod instance is not allowed", [rc.address])
}</code></pre>
<p>(Đoạn này không chạy trong bài — cần provider AWS và Conftest; ý tương đương đã chạy ở các kịch bản phía trên bằng <code>terraform_data</code>. Tên trường <code>instance_type</code>, <code>tags</code> theo tài nguyên <code>aws_instance</code> của provider AWS — kiểm tên trong tài liệu provider trước khi dùng.) Với Cloudflare DNS/R2, tài nguyên có thể không có trường nhãn kiểu <code>env</code>; khi đó chính sách dựa vào <em>loại và địa chỉ</em> tài nguyên (ví dụ "mọi bản ghi DNS của zone chính đều cần ngoại lệ mới được xoá"), hoặc quy ước đặt tên. Hãy mở plan JSON thật của zone thử của bạn và <em>nhìn trường nào có</em> trước khi viết luật.</p>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Cần lab ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Tạo thư mục, chép các tệp đã in nguyên văn ở trên: <code>main.tf</code> (đủ cả <code>seed</code> và <code>pool</code>), <code>base.tfvars</code>, <code>s1-xoa-prod.tfvars</code>, <code>s2-thay-prod.tfvars</code>, và ba tệp trong <code>policy/</code> là <code>main.rego</code>, <code>main_test.rego</code>, <code>exceptions.rego</code> (các tệp kịch bản còn lại chỉ khác ở dòng nêu trong chú thích đầu mỗi tệp). Cài Conftest theo trang cài đặt (<code>brew install conftest</code> trên macOS). Nếu chỉ có Docker, tôi bọc ảnh thành một script tên <code>conftest</code> trong thư mục nằm trên <code>PATH</code> (đây là cách tôi chạy mọi output trong bài):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
sub=&#36;1; shift
exec docker run --rm -v "&#36;PWD:/project" openpolicyagent/conftest:v0.71.1 "&#36;sub" --no-color "&#36;@"</code></pre>
<p>Rồi chạy:</p>
<pre><code class="language-bash">terraform init
terraform apply -var-file=base.tfvars
terraform plan -out=tfplan -var-file=s1-xoa-prod.tfvars
terraform show -json tfplan &gt; plan.json
conftest test --policy policy plan.json
conftest verify --policy policy
echo "exit code: $?"</code></pre>
<p>Output thật của hai lệnh cuối (Conftest v0.71.1, 09/12/2026, plan của kịch bản 1):</p>
<div class="out">$ conftest test --policy policy plan.json
FAIL - plan.json - main - terraform_data.node["web"]: deleting or replacing a prod resource is not allowed (actions: ["delete"])

5 tests, 4 passed, 0 warnings, 1 failure, 0 exceptions
(exit code 1)

$ conftest verify --policy policy

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions, 0 skipped
(exit code 0)</div>
<p>Đọc: dòng <code>FAIL - plan.json - main - …</code> gồm tên tệp, namespace <code>main</code>, rồi câu thông báo kèm địa chỉ <code>terraform_data.node["web"]</code>; dòng cuối cho biết 5 luật, 4 đạt, 1 failure; mã thoát 1. <code>conftest verify</code> báo <code>5 tests, 5 passed</code> — năm test trong <code>main_test.rego</code>. (Dòng <code>(exit code …)</code> do script chạy bài in ra; trên máy bạn xem mã thoát bằng <code>echo "exit code: &#36;?"</code> ngay sau lệnh.) Nếu <code>verify</code> đỏ, dòng <code>FAIL - …/main_test.rego - - data.main.test_…</code> cho biết test nào.</p>
<div class="callout ok"><p><strong>Đạt khi:</strong> kịch bản 2 (<code>s2-thay-prod.tfvars</code>) vẫn bị chặn như ở mục "Bốn kịch bản đầu"; và <code>base.tfvars</code> (không đổi gì) cho <code>conftest test</code> thoát 0:</p>
<div class="out">$ terraform plan -out=tfplan -var-file=base.tfvars | grep "No changes"
No changes. Your infrastructure matches the configuration.
(exit code 0)</div>
<p>Xuất plan mới ra JSON (lệnh không in gì), nếu không <code>plan.json</code> vẫn là plan của kịch bản 1 và kiểm tra sẽ đỏ:</p>
<pre><code class="language-bash">terraform show -json tfplan &gt; plan.json</code></pre>
<div class="out">$ conftest test --policy policy plan.json

5 tests, 5 passed, 0 warnings, 0 failures, 0 exceptions
(exit code 0)</div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Viết luật</span><span class="lz-d">Từ một câu "không bao giờ…" của đội.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Viết test hai chiều</span><span class="lz-d">Một ca phải chặn, một ca phải qua.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bắn vào plan thật</span><span class="lz-d">Thấy đỏ đúng chỗ, xanh đúng chỗ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Gắn vào cổng</span><span class="lz-d">CI chạy trước mọi apply.</span></div>
</div>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)

$ shellcheck gate.sh

(exit code 0)

$ actionlint .github/workflows/policy-gate.yml .github/workflows/plan-check.yml

(exit code 0)
$ js-yaml: top-level keys of policy-gate.yml
name, on, permissions, jobs
(exit code 0)</div>

<h3>Góc kẻ xấu và giới hạn: cổng chỉ đứng ở cửa nó được đặt</h3>
<ul>
<li><strong>Plan JSON chứa bí mật.</strong> Tôi đặt biến <code>api_token</code> là <code>sensitive = true</code> với giá trị giả. Lệnh <code>plan</code> thường không in ra nó, nhưng <code>plan.json</code> thì có (đo thật, Terraform 1.5.7):</li>
</ul>
<div class="out">$ terraform plan -var-file=s5-sach.tfvars | grep -c demo-not-a-real  # does the plan text show it?
0
(exit code 0)

$ jq -c ".variables.api_token" plan.json
{"value":"demo-not-a-real-secret"}
(exit code 0)</div>
<p>Số <code>0</code> ở dòng đầu: văn bản plan không chứa chuỗi giả. Dòng sau: mục <code>variables</code> của plan JSON <strong>có giá trị đó ở dạng rõ</strong>. Trang định dạng JSON dặn ghép <code>before/after</code> với <code>before_sensitive/after_sensitive</code> để tránh hiển thị nhầm giá trị nhạy cảm — tức là người đọc JSON phải tự che. Hệ quả thực tế: <strong>đừng đăng <code>plan.json</code> làm artifact (tệp lưu lại của CI) công khai</strong>, và đừng dán nó vào bình luận PR. Chính sách nên đọc plan trong job riêng, chỉ in <em>câu thông báo</em> chứ không in cả JSON. (Chung nguyên tắc với <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>.)</p>
<ul>
<li><strong>Ai viết chính sách thì người đó có quyền.</strong> Nếu job kiểm lấy thư mục <code>policy/</code> từ chính nhánh của PR, người gửi PR sửa luật rồi PR tự "qua". Lấy chính sách từ nhánh chính đã bảo vệ (hoặc kho riêng), và buộc người sở hữu chính sách duyệt mọi thay đổi.</li>
<li><strong>Cổng chỉ chặn đường nào đi qua nó.</strong> Ai còn quyền <code>apply</code> từ laptop, hoặc sửa tay trên bảng điều khiển cloud, thì lách được hoàn toàn (và sửa tay còn là drift — bài 6.2). Cổng chỉ đáng tin khi <em>apply chỉ chạy được từ CI</em> và quyền ghi cloud của người thường được thu hẹp.</li>
<li><strong>Chính sách không thay IAM (quyền truy cập).</strong> "Chỉ apply từ CI" không do Conftest bảo đảm; nó nằm ở <em>quyền</em>: chỉ danh tính của CI mới có token hoặc vai trò ghi lên cloud và ghi vào backend state, còn tài khoản của từng người chỉ đọc. Nếu laptop của ai đó còn khoá ghi, họ chạy <code>terraform apply</code> thẳng và chính sách không bao giờ được hỏi. Chính sách trả lời "thay đổi này có được phép không?"; quyền trả lời "ai được tự mình thay đổi?". Cần cả hai. Bước tiếp theo — cấp cho CI thông tin xác thực ngắn hạn, phạm vi hẹp (OIDC, token Cloudflare giới hạn theo zone) — nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>.</li>
<li><strong>Plan không phải toàn bộ sự thật.</strong> Giá trị chưa biết (đã thấy), và tài nguyên mà provider đổi lén lúc apply, vẫn có thể ngoài tầm. Test, quét và chính sách là các lớp bổ sung nhau, không thay nhau.</li>
<li><strong>Giới hạn "tầm ảnh hưởng" (blast radius) cũng là một luật.</strong> Sự cố S3 us-east-1 tháng 02/2017: theo bản tường trình chính thức của AWS (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>), một tham số gõ sai trong một lệnh làm gỡ nhiều máy hơn dự định. Chính sách trên plan không tái hiện được sự cố đó, nhưng gợi một luật hữu ích: <em>cấm một plan xoá hơn N tài nguyên</em> — một cách chặn "lệnh gõ sai" trước khi nó chạy. Đây là bài tập 🚀 ở cuối.</li>
</ul>

<h3>Với cuongthai.com: lúc nào đáng làm?</h3>
<p>cuongthai.com hiện là một VPS, Docker Compose và script <code>deploy-nha.sh</code>, một mình bạn làm. Chưa có plan nào để chính sách đọc, và "luật của đội" đang là trí nhớ của bạn. Thứ gần nhất với cổng ở đây là smoke-test sau deploy (route trả 404 thì coi deploy hỏng): nó chặn <em>sau</em> khi thay đổi đã lên, còn chính sách trên plan chặn <em>trước</em>. Một mình, một VPS, chưa có Terraform thì <strong>chưa đáng</strong> dựng Conftest. Nó bắt đầu đáng khi: (1) có từ hai người cùng đụng hạ tầng; (2) prod và dev nằm chung một cấu hình/state; (3) bạn đã thấy ít nhất một lần "ước gì máy chặn được cái này"; (4) apply đã chạy từ CI. Khi đó bắt đầu bằng <em>một</em> luật — "không xoá thứ nhãn prod" — chứ đừng viết hai chục luật một lúc.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chính sách nằm ở kho riêng do đội nền tảng sở hữu</strong>, có phiên bản (tag), mọi dự án kéo về theo phiên bản ghim; sửa chính sách cũng qua PR có test.</li>
<li><strong>Cổng hiện trên PR:</strong> plan, kết quả quét (10.3), kết quả chính sách, ước tính chi phí (10.5) — người review đọc bốn thứ cạnh nhau.</li>
<li><strong>Có đường ngoại lệ có phiếu và hạn</strong>; ngoại lệ được rà soát định kỳ. Không có đường này thì người ta tắt cổng khi gấp.</li>
<li><strong>"Chỉ apply từ CI" được thực thi bằng quyền, không bằng chính sách:</strong> tài khoản người thường chỉ đọc cloud, chỉ CI giữ quyền ghi (token phạm vi hẹp, bài 11.2). Chính sách chỉ có nghĩa khi mọi đường apply đều đi qua cổng.</li>
<li><strong>Intern tuần đầu ở dự án</strong> thường gặp: một PR đỏ vì chính sách. Việc đúng: đọc câu thông báo, tìm luật trong thư mục <code>policy/</code>, hiểu luật bảo vệ cái gì, rồi sửa PR — <em>không</em> sửa luật cho hết đỏ. Nếu nghĩ luật sai, hỏi người sở hữu chính sách.</li>
<li><strong>Dự án nhận lại từ người khác</strong> hay đã có sẵn thư mục <code>policy/</code> hoặc <code>.rego</code> bạn chưa quen: chạy <code>conftest verify</code> trước, xem test nói luật làm gì.</li>
<li>Khách hàng có thể dùng công cụ khác (Sentinel trong HCP Terraform, chính sách riêng của nền tảng cloud…): ý tưởng "đọc plan, áp luật, đỏ thì không apply" giống nhau; kiểm trang chính thức của công cụ họ dùng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Policy as code là gì, và khác máy quét như Checkov chỗ nào?"</strong><br>Mẫu: "Là viết luật của tổ chức thành mã để máy kiểm tự động. Máy quét mang luật chung cho mọi người (bucket công khai…); chính sách thì là luật riêng của đội, ví dụ cấm xoá tài nguyên nhãn prod, và hay đọc plan để biết thay đổi sắp xảy ra." Đào sâu: "Vì sao đọc plan chứ không đọc mã?" — vì plan có giá trị đã tính xong và hành động cụ thể (<code>delete</code>, <code>update</code>). Lỗi hay gặp: nói "cái này thay cho review của người". Không — máy chặn luật cứng, người đánh giá phần còn lại.</p>
<p><strong>2. (Intern/fresher) "Lấy plan dạng JSON ra sao, và làm sao biết một thay đổi là xoá?"</strong><br>Mẫu: "<code>terraform plan -out=tfplan</code> rồi <code>terraform show -json tfplan</code>; trong <code>resource_changes[].change.actions</code> tìm chữ <code>delete</code>." Đào sâu: "Còn thay thế thì sao?" — <code>["delete","create"]</code> hoặc <code>["create","delete"]</code>, đều có <code>delete</code>. Lỗi hay gặp: chỉ kiểm <code>== ["delete"]</code> nên để lọt thay thế.</p>
<p><strong>3. (1–2 năm) "Luật chặn xoá prod của bạn có lỗ hổng nào?"</strong><br>Mẫu: "Đổi nhãn rồi xoá hai bước, nên cần luật cấm gỡ nhãn prod; nhãn của thứ bị xoá nằm ở <code>before</code> chứ không phải <code>after</code>; và giá trị chưa biết khiến đường dẫn không xác định." Đào sâu: "Làm sao biết luật không chết lặng?" — test hai chiều bằng <code>conftest verify</code>/<code>opa test</code> và cài lỗi thử. Lỗi hay gặp: tin CI xanh nghĩa là luật hoạt động.</p>
<p><strong>4. (3+ năm) "Thiết kế quy trình chính sách cho 30 dự án Terraform."</strong><br>Mẫu: "Kho chính sách trung tâm có phiên bản và test, dự án ghim phiên bản; cổng ở CI trước apply, apply đúng tệp plan đã kiểm; ngoại lệ có phiếu, hạn, người duyệt riêng; apply chỉ từ CI; báo lỗi dễ đọc; theo dõi số lần chặn và số ngoại lệ để biết luật nào gây phiền." Đào sâu: "Luật mới làm sao triển khai không vỡ 30 dự án?" — chạy ở chế độ cảnh báo (<code>warn</code>) trước một thời gian rồi nâng lên <code>deny</code>. Lỗi hay gặp: bật <code>deny</code> cho tất cả ngay hôm đầu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng lab ở bài 0.1, chép các tệp ở trên, chạy <code>terraform apply -var-file=base.tfvars</code>.</li>
<li>Lập plan cho <code>s1-xoa-prod.tfvars</code>, xuất JSON, dùng <code>jq</code> in <code>address</code>, <code>actions</code>, <code>before.input.labels</code> của từng thay đổi.</li>
<li>Cài Conftest theo trang chính thức (hoặc dùng script Docker ở mục "Chạy thử từng bước"), chạy <code>conftest test --policy policy plan.json</code> cho s1 và s2, rồi chạy <code>conftest verify --policy policy</code>.</li>
<li>Cài lỗi thử: đổi <code>labels</code> thành <code>lables</code> ở luật 1. Chạy lại cả hai lệnh: test nào đỏ, lệnh <code>test</code> trên plan s1 còn đỏ không?</li>
<li>🚀 Thêm luật 6: từ chối nếu một plan có từ 3 thay đổi <code>delete</code> trở lên, và viết hai test cho nó.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy <code>conftest test</code> đỏ trên s1 và s2, xanh trên <code>base.tfvars</code>, và bước 4 làm <code>conftest verify</code> đỏ trong khi <code>conftest test</code> trên s1 trở thành xanh — bằng chứng chính sách chết lặng nếu không có test.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">policy as code (chính sách viết thành mã)</span><span class="v">Luật của tổ chức viết bằng ngôn ngữ máy chạy được, để kiểm tự động.</span></div>
<div class="kv"><span class="k">OPA — Open Policy Agent</span><span class="v">Bộ máy đánh giá chính sách; luật viết bằng Rego.</span></div>
<div class="kv"><span class="k">Rego</span><span class="v">Ngôn ngữ luật của OPA: hỏi "có phần tử xấu nào trong dữ liệu không".</span></div>
<div class="kv"><span class="k">Conftest</span><span class="v">Công cụ dòng lệnh chạy luật Rego lên tệp cấu hình; có <code>test</code> và <code>verify</code>.</span></div>
<div class="kv"><span class="k">plan JSON (plan dạng JSON)</span><span class="v">Kết quả <code>terraform show -json</code>: mọi thay đổi, trước và sau.</span></div>
<div class="kv"><span class="k">undefined (không xác định)</span><span class="v">Đường dẫn không tồn tại; thân luật không khớp, luật im lặng bỏ qua.</span></div>
<div class="kv"><span class="k">fail closed (lỗi thì đóng)</span><span class="v">Không chắc thì từ chối, thay vì cho qua.</span></div>
<div class="kv"><span class="k">blast radius (tầm ảnh hưởng)</span><span class="v">Một sai sót làm hỏng được bao nhiêu thứ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chính sách trên plan là luật <em>của đội bạn</em>, nằm ngoài mã hạ tầng, đọc <code>terraform show -json</code> và đỏ thì không cho apply.</li>
<li>Thấy xoá thì đọc <code>actions</code> tìm <code>delete</code> (gồm cả thay thế), và đọc nhãn ở <code>before</code>, không phải <code>after</code>.</li>
<li>Dùng danh sách cho phép (allowlist) cho cỡ máy; bịt đường lách hai bước (đổi nhãn rồi xoá).</li>
<li>Đường dẫn không tồn tại làm luật im lặng xanh: luôn có test hai chiều, có luật "chưa biết thì từ chối", và cài lỗi thử.</li>
<li>Cổng phải đứng trước apply và apply đúng tệp plan đã kiểm; Terraform từ chối plan cũ khi state đã đổi (không bắt được sửa tay ngoài Terraform — đó là drift).</li>
<li>Ngoại lệ hẹp, có phiếu, có người duyệt; plan JSON chứa giá trị nhạy cảm nên không đăng công khai.</li>
</ul>

<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest — trang chính thức</span><span class="lc-sub">Cài đặt, thư mục policy, test/verify, các cờ như --fail-on-warn.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/terraform/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OPA — dùng với Terraform</span><span class="lc-sub">Quy trình plan → JSON → đánh giá, ví dụ luật trên resource_changes.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/policy-testing/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OPA — kiểm thử chính sách</span><span class="lc-sub">Luật test_*, with input as, opa test.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — định dạng JSON</span><span class="lc-sub">Mọi trường của plan JSON: actions, before, after, after_unknown.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS — tường trình sự cố S3 02/2017</span><span class="lc-sub">Một tham số gõ sai trong một lệnh, và bài học về giới hạn tầm ảnh hưởng.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — Cost on every pull request: Infracost and cost policies|||10.5 — Chi phí trên mỗi pull request: Infracost và chính sách chi phí",
      slug: "iac-10-5-chi-phi-pr",
      type: "LESSON",
      isFreePreview: true,
      description: "Thêm cột giá vào mỗi PR hạ tầng: đọc plan JSON, định giá trước/sau (chi phí nền và theo mức dùng), đặt cổng chặn thay đổi đắt bất thường, và hiểu rõ ước tính không nhìn thấy gì.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Testing, security and policy for IaC</span>
<h2>Cost on every pull request: let the plan also say "how much more will this month cost?"</h2>
<p class="lead">Lesson 10.4 let a machine read the plan and answer "is this change allowed?". This lesson asks the question reviewers forget: <strong>"how much will this change add to the bill?"</strong> You will see why a harmless-looking <code>~</code> can be the most expensive line in a PR, build a mini pricing machine that reads <code>terraform show -json</code>, set a gate against unusually expensive changes, and learn exactly what this estimate <em>cannot</em> see.</p>

<h3>Why: nobody reviews the bill</h3>
<p>Imagine hiring a builder. Before knocking down a wall, the builder hands you a <strong>quote</strong> (that is <code>terraform plan</code>). It says "knock down this wall, replace that pipe" — but <em>no prices</em>. You nod because the job sounds small, and at month end you learn the pipe was the most expensive one in the shop. Cloud infrastructure is the same: a PR changes <code>disk_gb = 40</code> to <code>disk_gb = 400</code>, the plan shows a single <code>~</code> (in-place edit), the reviewer sees "just a number" and approves. Money is charged by the hour, every day.</p>
<p><strong>Cost on pull request</strong> gives the quote one more column: <em>price</em>. Every PR gets a comment like "this month +36.00, up 57.6%". The money question gets asked <em>before</em> the merge, when fixing is cheap, instead of after the invoice.</p>
<div class="callout ok"><p>Recall three earlier lessons of this course: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">lesson 2.4</a> taught reading a plan (<code>+</code>, <code>~</code>, <code>-/+</code>); <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a> taught <code>for_each</code> (one more element in a list = one more machine); <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a> taught feeding <code>terraform show -json</code> to a machine, and the <em>silent green</em> when a value is unknown. This lesson reuses exactly those three things and adds a price column.</p></div>

<h3>Three pieces: plan JSON, a price list, a before/after comparison</h3>
<p>A cost-estimation machine does three jobs, whether it is Infracost or your own mini machine:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the change</span><span class="lz-d">Take the "before" and "after" resource lists from the plan JSON (or read the HCL code directly).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Look up prices</span><span class="lz-d">Each resource → price per hour/GB, taken from the provider's price list.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compare before / after</span><span class="lz-d">Monthly total of the main branch vs the PR branch → difference and percentage.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Comment + gate</span><span class="lz-d">Write the number into the PR; if it passes a threshold, turn the check red or ask for someone with authority.</span></div>
</div>
<p><strong>Infracost</strong> is a tool that does all four steps. According to its official documentation (read on 09/12/2026): it estimates cost for Terraform resources on <strong>AWS, Azure and Google Cloud</strong>; prices come from the <em>Cloud Pricing API</em> (their public price API, refreshed weekly); and the FAQ says the CLI does <em>not</em> send your plan JSON file or your cloud credentials to the pricing API — only things like counts of each resource type. Two facts to keep in mind because they shape this lesson:</p>
<ul>
<li>The documentation pages do <strong>not</strong> list Cloudflare or small VPS providers. For infrastructure like cuongthai.com (a VPS plus Cloudflare R2), the ready-made tool <em>cannot price it</em> — so this lesson writes its own price list. That is also the best way to learn: you see inside the box.</li>
<li>The tool splits money into two kinds (per the "usage-based resources" page): <strong>baseline cost</strong> (computed from configuration, assuming the machine runs <strong>730 hours/month</strong>) and <strong>usage-based cost</strong> (how many GB a bucket stores, how many API calls; it is not in the configuration, so you must <em>declare</em> it).</li>
</ul>
<div class="callout warn"><p><strong>The authoring machine has no Infracost, so this lesson does two clearly separate things.</strong> (1) <em>Real runs:</em> Terraform 1.5.7 with <code>terraform_data</code>, <code>terraform show -json</code>, <code>jq</code>, <code>actionlint</code>. (2) <em>Node simulation:</em> <code>cost-sim.mjs</code> reads the real plan JSON and applies the rules of the Infracost documentation (730 hours, baseline + usage) with a <strong>made-up price list invented by this lesson</strong>. Its output always opens with the line "MÔ PHỎNG (không phải Infracost thật)" (simulation, not the real Infracost). The simulation leaves out: real prices, discounts/commitments, thousands of resource types, and everything outside the plan.</p></div>

<h3>Set up the lab: a small LabFlow with machines, disks and one bucket</h3>
<p>We use <code>terraform_data</code> (a built-in Terraform resource that needs no provider and no network) to play three servers and one bucket. The field names (<code>size</code>, <code>disk_gb</code>) look like those of a real VPS, so how you read the plan stays the same when you move to a real provider.</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "servers" {
  type = map(object({
    size    = string
    disk_gb = number
  }))
}

variable "buckets" {
  type    = set(string)
  default = []
}

variable "late_size" {
  type    = bool
  default = false
}

# Stand-in for a VPS: terraform_data needs no provider.
resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = [each.value.size]
  input = {
    kind    = "server"
    size    = each.value.size
    disk_gb = each.value.disk_gb
  }
}

# Stand-in for an R2 bucket: its cost depends on usage, not on config.
resource "terraform_data" "bucket" {
  for_each = var.buckets
  input = {
    kind = "object_bucket"
  }
}

resource "terraform_data" "seed" {
  count = var.late_size ? 1 : 0
}

# Size comes from a value that only exists after apply.
resource "terraform_data" "late" {
  count = var.late_size ? 1 : 0
  input = {
    kind    = "server"
    size    = terraform_data.seed[0].id
    disk_gb = 40
  }
}</code></pre>
<p>The base infrastructure (main branch) has three machines and one bucket:</p>
<pre><code class="language-hcl">servers = {
  web    = { size = "medium", disk_gb = 40 }
  worker = { size = "small", disk_gb = 20 }
  db     = { size = "medium", disk_gb = 100 }
}

buckets = ["media"]</code></pre>
<p>The price list and the usage declaration — two small JSON files. <strong>Every price in this lesson is made up</strong>, so you can recompute it by hand:</p>
<pre><code class="language-json">{
  "note": "GIA GIA DINH do bai tu dat - KHONG phai gia cua nha cung cap nao",
  "hours_per_month": 730,
  "server_hourly": { "small": 0.01, "medium": 0.02, "large": 0.04, "xlarge": 0.08 },
  "disk_gb_month": 0.1,
  "bucket_gb_month": 0.02
}</code></pre>
<pre><code class="language-json">{
  "terraform_data.bucket[&#92;"media&#92;"]": { "storage_gb": 500 }
}</code></pre>
<p>Build the base infrastructure (state stays local, no cloud needed):</p>
<div class="out">$ terraform apply -auto-approve -var-file=base.tfvars  (last line)
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform state list
terraform_data.bucket["media"]
terraform_data.server["db"]
terraform_data.server["web"]
terraform_data.server["worker"]
(exit code 0)</div>
<p>Check the syntax of the lesson's files: <code>terraform fmt -check</code>, <code>validate</code>, <code>actionlint</code> for the workflow in a later section, and <code>js-yaml</code> re-reading the YAML files (printing top-level key names):</p>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)

$ terraform validate
Success! The configuration is valid.
(exit code 0)

$ actionlint .github/workflows/cost-pr.yml

(exit code 0)
$ js-yaml: top-level keys
.github/workflows/cost-pr.yml: name, on, permissions, jobs
infra/infracost.yml: version, usage_file, projects
infra/infracost-usage.yml: version, resource_usage
(exit code 0)</div>

<h3>The mini pricing machine: read plan JSON and add up money</h3>
<p>This is the whole machine (about 60 lines, no packages to install). Read it through three ideas. <strong>Idea 1:</strong> each change in the plan has two sides, <code>before</code> (now) and <code>after</code> (once applied) — we price both and subtract. On create, <code>before</code> is empty; on delete, <code>after</code> is empty. <strong>Idea 2:</strong> a server = hourly price × 730 + disk × price per GB; a bucket = declared usage × price per GB. <strong>Idea 3:</strong> anything that cannot be priced (<code>after_unknown</code>, missing usage) is <em>not</em> silently counted as 0 — it goes into the "CHƯA ĐỊNH GIÁ" (not priced) list.</p>
<pre><code class="language-javascript">// Usage: node cost-sim.mjs plan.json [--usage usage.json] [--approved]
import fs from 'node:fs';

const args = process.argv.slice(2);
const planFile = args[0];
const opt = (name) =&gt; (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const prices = read('prices.json');
const policy = read('cost-policy.json');
const usage = opt('--usage') ? read(opt('--usage')) : {};
const approved = args.includes('--approved');
const plan = read(planFile);
const money = (n) =&gt; n.toFixed(2).padStart(8);

// Price ONE side (before or after) of a change. Returns { cost, note }.
function price(address, input, unknown) {
  if (!input || input.kind === undefined) return { cost: 0, note: 'no-price' };
  if (input.kind === 'server') {
    if (unknown?.size) return { cost: 0, note: 'unknown' };
    const hourly = prices.server_hourly[input.size];
    if (hourly === undefined) return { cost: 0, note: 'unknown' };
    return { cost: hourly * prices.hours_per_month + input.disk_gb * prices.disk_gb_month, note: '' };
  }
  if (input.kind === 'object_bucket') {
    const u = usage[address];
    if (!u) return { cost: 0, note: 'usage-missing' };
    return { cost: u.storage_gb * prices.bucket_gb_month, note: '*' };
  }
  return { cost: 0, note: 'no-price' };
}

let before = 0, after = 0;
const flags = [];
console.log('MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/');
console.log(&#96;(&#36;{prices.hours_per_month} giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)&#96;);
console.log('resource                          action        trước     sau   chênh');
for (const rc of plan.resource_changes) {
  const b = price(rc.address, rc.change.before?.input, null);
  const a = price(rc.address, rc.change.after?.input, rc.change.after_unknown?.input);
  if (b.note === 'no-price' &amp;&amp; a.note === 'no-price') continue;
  before += b.cost; after += a.cost;
  const tag = a.note === '*' ? '*' : '';
  const changed = rc.change.actions.join('+') !== 'no-op';
  if (a.note === 'unknown') flags.push(&#96;&#36;{rc.address}: giá trị chưa biết lúc plan&#96;);
  if (a.note === 'usage-missing') flags.push(&#96;&#36;{rc.address}: chưa khai mức dùng&#96;);
  if (changed || a.cost &gt; 0 || a.note === 'unknown') {
    console.log(&#96;&#36;{(rc.address + tag).padEnd(33)} &#36;{rc.change.actions.join('+').padEnd(13)}&#36;{money(b.cost)}&#36;{money(a.cost)}&#36;{money(a.cost - b.cost)}&#36;{a.note === 'unknown' ? '  (?)' : ''}&#96;);
  }
}
const delta = after - before;
// Limit: with before = 0 (brand-new infrastructure) a percentage is undefined, so the
// percent gate cannot fire; we treat "new and costs money" as NEEDS APPROVAL instead.
const pct = before &gt; 0 ? (delta / before) * 100 : 0;
console.log(&#96;TỔNG/tháng: trước &#36;{before.toFixed(2)} → sau &#36;{after.toFixed(2)} (chênh &#36;{delta &gt;= 0 ? '+' : ''}&#36;{delta.toFixed(2)}, &#36;{pct &gt;= 0 ? '+' : ''}&#36;{pct.toFixed(1)}%)&#96;);
for (const f of flags) console.log(&#96;CHƯA ĐỊNH GIÁ: &#36;{f}&#96;);

const reasons = [];
if (after &gt; policy.max_total_monthly) { console.log(&#96;CỔNG: FAIL — tổng &#36;{after.toFixed(2)} vượt trần cứng &#36;{policy.max_total_monthly}&#96;); process.exit(1); }
if (delta &gt; policy.max_increase_monthly) reasons.push(&#96;tăng &#36;{delta.toFixed(2)} &gt; &#36;{policy.max_increase_monthly}/tháng&#96;);
if (pct &gt; policy.max_increase_pct) reasons.push(&#96;tăng &#36;{pct.toFixed(1)}% &gt; &#36;{policy.max_increase_pct}%&#96;);
if (before === 0 &amp;&amp; after &gt; 0) reasons.push('hạ tầng mới (trước = 0): không tính được %');
if (flags.length &gt; 0) reasons.push('có phần chưa định giá được');
if (reasons.length === 0) { console.log('CỔNG: PASS'); process.exit(0); }
if (approved) { console.log(&#96;CỔNG: PASS (đã có duyệt) — &#36;{reasons.join('; ')}&#96;); process.exit(0); }
console.log(&#96;CỔNG: CẦN DUYỆT — &#36;{reasons.join('; ')}&#96;);
process.exit(2);</code></pre>
<p><strong>A limit of this mini machine:</strong> the line <code>pct = before &gt; 0 ? … : 0</code> cannot compute a percentage when <code>before</code> is 0 (brand-new infrastructure), so the percentage gate would never fire there. The code therefore adds an extra reason — "new infrastructure (before = 0), percentage undefined" — and treats it as <em>needs approval</em> whenever the new setup costs money. Real tools have their own rules for this case; check how yours behaves.</p>
<p>The cost policy is a small separate file, so the team can change thresholds without touching code:</p>
<pre><code class="language-json">{
  "max_increase_monthly": 15,
  "max_increase_pct": 30,
  "max_total_monthly": 100
}</code></pre>

<h3>Four PRs, four lessons: the plan and the money do not move together</h3>
<p>Each scenario is a fake PR placed on top of the base infrastructure: we run <code>terraform plan -out</code>, convert it to JSON with <code>terraform show -json</code>, then hand it to the pricing machine. The base monthly total is <strong>62.50</strong> (made-up units). Check by hand: <code>web</code> of size medium = 0.02 × 730 = 14.60, plus a 40 GB disk × 0.10 = 4.00 → <strong>18.60</strong>, matching the first line of the output.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PR 1 — upgrade web medium → large</span><span class="lz-v">Plan: <code>-/+</code> (destroy and recreate). Money: +14.60 (+23.4%). Gate: pass. Easy to forget: in this lab the machine is <em>replaced</em>. <strong>The lab forces <code>-/+</code> with <code>triggers_replace = [each.value.size]</code>; with a real provider, read its own plan to see whether it shows <code>~</code> or <code>-/+</code> — do not infer it from this lesson.</strong> A real VPS or VM resize is often an in-place edit with a stop/start, or a replacement, depending on the provider.</span></div>
<div class="lz-layer"><span class="lz-k">PR 2 — add 3 workers with for_each</span><span class="lz-v">Plan: three <code>+</code> lines. Money: +27.90 (+44.6%). Gate: <strong>needs approval</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">PR 3 — web disk 40 → 400 GB</span><span class="lz-v">Plan: <strong>one single <code>~</code></strong>. Money: +36.00 (+57.6%) — the most expensive of the four. Gate: <strong>needs approval</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">PR 4 — remove a worker</span><span class="lz-v">Plan: one <code>-</code> line. Money: −9.30 (−14.9%). Gate: pass. Savings are worth recording too.</span></div>
</div>
<p>The plans of PR 1 and PR 3, straight from real Terraform (the whole <code>web</code> resource block plus the summary line; the other resources are cut):</p>
<div class="out">$ terraform plan -var-file=s3-tang-dia.tfvars  (web resource block + summary)
  # terraform_data.server["web"] will be updated in-place
  ~ resource "terraform_data" "server" {
        id               = "15ad1670-7c19-244e-0f90-210d9bb9faf6"
      ~ input            = {
          ~ disk_gb = 40 -&gt; 400
            # (2 unchanged attributes hidden)
        }
      ~ output           = {
          - disk_gb = 40
          - kind    = "server"
          - size    = "medium"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
(exit code 0)

$ terraform plan -var-file=s1-nang-web.tfvars  (web resource block + summary)
  # terraform_data.server["web"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "15ad1670-7c19-244e-0f90-210d9bb9faf6" -&gt; (known after apply)
      ~ input            = {
          ~ size    = "medium" -&gt; "large"
            # (2 unchanged attributes hidden)
        }
      ~ output           = {
          - disk_gb = 40
          - kind    = "server"
          - size    = "medium"
        } -&gt; (known after apply)
      ~ triggers_replace = [
          - "medium",
          + "large",
        ]
    }

Plan: 1 to add, 0 to change, 1 to destroy.
(exit code 0)</div>
<p>Look at the <code>input</code> block: PR 3 is just <code>~ disk_gb = 40 -&gt; 400</code>. (The <code>- disk_gb = 40</code>, <code>- kind</code>, <code>- size</code> lines further down belong to the <code>output</code> attribute: <code>terraform_data</code> copies <code>input</code> into <code>output</code>, so Terraform shows the old copy being dropped and the new one as <em>known after apply</em>. It is the same change seen twice, not extra changes — that is also why PR 1 shows <code>- size = "medium"</code> next to <code>~ size = "medium" -&gt; "large"</code>.) Reading the plan alone, this is the "lightest" change (no deletion, no replacement) — yet it adds the most money. That is why the price column needs to exist. The plan JSON gives the pricing machine exactly the two sides of that change:</p>
<div class="out">$ jq: web in s3 (before/after input)
{"address":"terraform_data.server[&#92;"web&#92;"]","actions":["update"],"before":{"disk_gb":40,"kind":"server","size":"medium"},"after":{"disk_gb":400,"kind":"server","size":"medium"}}
(exit code 0)</div>
<p>The pricing machine's result for PR 1 (full output, including the simulation label line), then PR 2, 3 and 4 (the three identical first lines dropped):</p>
<div class="out">$ node cost-sim.mjs s1-nang-web.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      delete+create   18.60   33.20   14.60
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 77.10 (chênh +14.60, +23.4%)
CỔNG: PASS
(exit code 0)</div>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
terraform_data.server["worker-2"] create           0.00    9.30    9.30
terraform_data.server["worker-3"] create           0.00    9.30    9.30
terraform_data.server["worker-4"] create           0.00    9.30    9.30
TỔNG/tháng: trước 62.50 → sau 90.40 (chênh +27.90, +44.6%)
CỔNG: CẦN DUYỆT — tăng 27.90 &gt; 15/tháng; tăng 44.6% &gt; 30%
(exit code 2)</div>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      update          18.60   54.60   36.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 98.50 (chênh +36.00, +57.6%)
CỔNG: CẦN DUYỆT — tăng 36.00 &gt; 15/tháng; tăng 57.6% &gt; 30%
(exit code 2)</div>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   delete           9.30    0.00   -9.30
TỔNG/tháng: trước 62.50 → sau 53.20 (chênh -9.30, -14.9%)
CỔNG: PASS
(exit code 0)</div>
<p>Notice the <code>*</code> after the bucket: that cost comes from the usage you declared (500 GB), not from configuration. And the last line of each block is the <strong>exit code</strong>: 0 = pass, 2 = needs approval, 1 = red. CI reads exactly this number.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a light plan" does not mean "light money".</strong> Reviewers skim past <code>~</code> lines because they destroy nothing. But disks, machine sizes, replica counts and bandwidth are all <em>values</em> edited in place — and values are where money grows. How to avoid it: do not judge only by the kind of action (<code>+</code>/<code>~</code>/<code>-</code>); look at the price column in the PR comment.</p></div>

<h3>When it is "unknown": the prettiest number is the wrong number</h3>
<p>In lesson 10.4 you saw rules go silently green when a machine size is "unknown at plan time". Cost falls into the same trap, in a more dangerous way: a new machine whose size comes from a value that only appears after apply. The plan JSON records what is unknown in <code>after_unknown</code>:</p>
<div class="out">$ jq: late[0] in s5 (what is unknown)
{"address":"terraform_data.late[0]","actions":["create"],"after":{"disk_gb":40,"kind":"server"},"after_unknown":{"size":true}}
(exit code 0)</div>
<p>The Infracost documentation says something similar: values known only at plan time cannot be estimated from HCL alone — so feed it the plan JSON. And even with plan JSON, the unknown part stays unknown. Our mini machine does not hide it:</p>
<div class="out">$ node cost-sim.mjs s5-chua-biet.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.late[0]            create           0.00    0.00    0.00  (?)
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 62.50 (chênh +0.00, +0.0%)
CHƯA ĐỊNH GIÁ: terraform_data.late[0]: giá trị chưa biết lúc plan
CỔNG: CẦN DUYỆT — có phần chưa định giá được
(exit code 2)</div>
<p>The total did not change (+0.00) but the gate does <strong>not</strong> let it through silently: it asks for approval because one machine has no known price. If the pricing machine treated "unknown" as 0, this PR would show "+0.00 — harmless" while adding a server.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "unknown" counted as 0.</strong> A cost comment saying "+0.00" has two very different meanings: "nothing changed" and "could not be measured". Always print the list of unpriced resources separately, and make the gate treat them as "needs a human look", not "pass".</p></div>

<h3>Usage-based cost: a PR edits no line and the money still jumps</h3>
<p>The R2 bucket in cuongthai.com has no price "by configuration": the cost depends on how many GB you store. The pricing machine cannot guess; you must declare it (Infracost reads a file called <code>infracost-usage.yml</code>; in the mini machine it is <code>usage.json</code>). If you forget to declare it, this is the result (see the "CHƯA ĐỊNH GIÁ" line), followed by the result once 500 GB is declared:</p>
<div class="out">$ node cost-sim.mjs base.json   (no usage file)
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 52.50 → sau 52.50 (chênh +0.00, +0.0%)
CHƯA ĐỊNH GIÁ: terraform_data.bucket["media"]: chưa khai mức dùng
CỔNG: CẦN DUYỆT — có phần chưa định giá được
(exit code 2)

$ node cost-sim.mjs base.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 62.50 (chênh +0.00, +0.0%)
CỔNG: PASS
(exit code 0)</div>
<p>Now try something scarier. Change no code at all, only the usage from 500 GB to 5000 GB (real data grew, or someone edited the declaration file to match reality). The command uses a second file, <code>usage-5tb.json</code>, which sits next to <code>usage.json</code> in the lab folder — create it with exactly this content:</p>
<pre><code class="language-json">{
  "terraform_data.bucket[&#92;"media&#92;"]": { "storage_gb": 5000 }
}</code></pre>
<div class="out">$ terraform plan -var-file=base.tfvars  (nothing changes in code)

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit code 0)

$ node cost-sim.mjs base.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 62.50 (chênh +0.00, +0.0%)
CỔNG: PASS
(exit code 0)

$ node cost-sim.mjs base.json --usage usage-5tb.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op          100.00  100.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 152.50 → sau 152.50 (chênh +0.00, +0.0%)
CỔNG: FAIL — tổng 152.50 vượt trần cứng 100
(exit code 1)</div>
<p>Two takeaways. One: Terraform says "no changes" but the cost estimate jumped from 62.50 to 152.50 — because <strong>usage-based cost is not in the plan</strong>. Two: the "total above the ceiling" gate (hard ceiling 100) catches it, while the "increase versus before" gates do <em>not</em>, since before and after share the same declaration file. So you need both kinds of threshold.</p>

<h3>Blocking unusually expensive changes: designing the gate</h3>
<p>A good cost gate answers three different questions, one threshold each:</p>
<table>
<thead><tr><th>Threshold</th><th>Question</th><th>What it catches</th><th>What it misses</th></tr></thead>
<tbody>
<tr><td>Absolute monthly increase (<code>max_increase_monthly</code>)</td><td>How much money does this PR add?</td><td>Big changes on a big system</td><td>Small systems: doubling can stay under the limit</td></tr>
<tr><td>Percentage increase (<code>max_increase_pct</code>)</td><td>How many times does this PR inflate the bill?</td><td>Big changes on a small system</td><td>Big systems: +5% is still a lot of money</td></tr>
<tr><td>Total ceiling (<code>max_total_monthly</code>)</td><td>Does the total exceed the budget?</td><td>Usage growing with no code change; small PRs adding up</td><td>Does not say which PR caused it</td></tr>
</tbody>
</table>
<p>The first two thresholds mean "needs approval" (a person with authority — system owner, FinOps, team lead — confirms with a label or a review); the hard ceiling goes plainly red. Here is how the mini machine handles PR 2 once approved (the <code>--approved</code> flag stands for "the cost-approved label is present on the PR"):</p>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
terraform_data.server["worker-2"] create           0.00    9.30    9.30
terraform_data.server["worker-3"] create           0.00    9.30    9.30
terraform_data.server["worker-4"] create           0.00    9.30    9.30
TỔNG/tháng: trước 62.50 → sau 90.40 (chênh +27.90, +44.6%)
CỔNG: PASS (đã có duyệt) — tăng 27.90 &gt; 15/tháng; tăng 44.6% &gt; 30%
(exit code 0)</div>
<p>Why "needs approval" instead of "forbidden": an expensive change can be <em>legitimate</em> (an exam period, a customer demo). The gate does not decide for humans; it only guarantees that a human <em>has seen the number</em>.</p>
<div class="callout ok"><p><strong>Two ready-made routes, per the Infracost documentation (read 09/12/2026).</strong> (1) <em>Guardrails</em> in Infracost Cloud: set thresholds "Cost change", "Cost change percentage", "Monthly cost threshold", block merging until someone approves; the current pricing page lists this feature under a paid plan — check the current pricing page. (2) Write your own Rego policy over Infracost's JSON output: the documentation calls this an <em>experimental</em> feature and recommends route (1). If you took <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>, route (2) feels familiar: same Rego, only the input is money instead of actions.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a red comment does not stop the Merge button.</strong> The Infracost documentation says it plainly: a red check does not by itself block a merge. To really block, the cost check must be a <em>required status check</em> in the GitHub branch protection rules, and only people on a defined list (CODEOWNERS or a reviewer team) may grant the approval label. Without that, the gate is only advice.</p></div>

<h3>Wiring it into the PR: a workflow and two config files</h3>
<p>The <code>infracost.yml</code> file declares "projects" (a Terraform folder plus per-environment variable files); the usage file declares usage. The two files below follow the examples in the documentation (the <code>version</code> keys of the two files differ — that is real, not a typo):</p>
<pre><code class="language-yaml">version: "0.3"
usage_file: infracost-usage.yml
projects:
  - path: infra
    name: dev
    terraform:
      var_files:
        - ../environment/dev.tfvars</code></pre>
<pre><code class="language-yaml">version: 0.1
resource_usage:
  aws_cloudwatch_log_group.my_group[*]:
    storage_gb: 1000</code></pre>
<p>The GitHub Actions workflow below follows the GitHub Actions integration page (read 09/12/2026): it runs inside Infracost's container image and checks out two copies of the code at exact commits — the base commit (<code>github.event.pull_request.base.sha</code>) into <code>base</code> and the PR's head commit (<code>github.event.pull_request.head.sha</code>) into <code>head</code> — then compares them. Why SHAs and not <code>github.base_ref</code>: <code>base_ref</code> is only a branch name that may have moved since the PR was opened, and a PR's default checkout ref is the <em>merge commit</em>, not the code you wrote, so the head checkout needs its own <code>ref</code>. The job <code>env</code> needs two lines: the Infracost token and <code>GITHUB_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}</code> — per the page, without the second one <code>infracost-ci diff</code> exits with code 1 before it scans anything. The workflow passed <code>actionlint</code> and was re-read by <code>js-yaml</code> in the check block above, but <strong><code>actionlint</code> only checks syntax and expression types; it cannot tell whether the job will run to success</strong> (a missing <code>GITHUB_TOKEN</code> line passes it, and would still turn the check red). It has <em>not been run</em>, because it needs a GitHub runner and your Infracost account.</p>
<pre><code class="language-yaml">name: cost-on-pr
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
  pull-requests: write
jobs:
  cost:
    runs-on: ubuntu-24.04
    container: ghcr.io/infracost/ci:2
    env:
      INFRACOST_CLI_AUTHENTICATION_TOKEN: &#36;{{ secrets.INFRACOST_CLI_AUTHENTICATION_TOKEN }}
      GITHUB_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.event.pull_request.base.sha }}
          path: base
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.event.pull_request.head.sha }}
          path: head
      - run: infracost-ci diff --base-path base --head-path head</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Infracost and no GitHub runner) — on your machine you should see:</strong> after opening a PR that edits the <code>infra/</code> folder, the Checks tab shows a <code>cost</code> job; the job reads the two folders <code>base</code> and <code>head</code> and prints a monthly cost-difference table. <code>diff</code> itself posts — or updates — the cost comment on the PR, using <code>GITHUB_TOKEN</code>; that is why the workflow grants <code>pull-requests: write</code> (without it the estimate still runs and only the comment fails). There is no separate comment command in the workflow because none is needed. When a guardrail blocks, the comment is posted first and then <code>diff</code> exits with code 1, so the red check arrives with its reason already on the PR. The Infracost GitHub App is the alternative path that needs no pipeline configuration. Read Infracost's <em>GitHub Actions</em> page for your version. <strong>Done when:</strong> a PR that changes <code>disk_gb</code> shows a non-zero money difference in the check or the comment.</p></div>
<div class="callout warn"><p><strong>Command names change between versions.</strong> Many tutorials online use <code>infracost breakdown</code>, <code>infracost diff</code> and <code>infracost comment github</code> (the documentation states that syntax belongs to CLI v0.10). The GitHub Actions page I read on 09/12/2026 uses only <code>infracost-ci diff</code> (on PRs), <code>infracost-ci scan --path</code> (a baseline run on the main branch) and <code>infracost-ci status</code> (marking a PR merged or closed). I have <em>not checked</em> any other command names, so I do not list them here. Whatever command you meet, run <code>--help</code> on that binary first; do not copy blindly. Install: follow the official docs page (Homebrew, Chocolatey or the install script), then <code>infracost auth login</code>; in CI use the variable <code>INFRACOST_CLI_AUTHENTICATION_TOKEN</code> stored as a secret.</p></div>
<div class="callout danger"><p><strong>Attacker's corner — the token and the "drifting" container.</strong> The workflow above uses the <code>pull_request</code> event (not <code>pull_request_target</code>) precisely because a PR from a stranger's branch can contain code that runs in the job; with <code>pull_request</code> from a fork, GitHub does not hand secrets to the job. If you "make it convenient" by switching to <code>pull_request_target</code> and checking out the PR's code, that code runs alongside your secrets. Also, the <code>:2</code> tag of the container image picks up new releases automatically (per the troubleshooting page) — convenient, but you are running code someone else updates; sensitive companies pin by digest. See <a href="https://docs.github.com/en/actions/reference/security/secure-use">GitHub's guide to using Actions securely</a>, and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a> for the plan/apply flow on PRs.</p></div>

<h3>Limits of an estimate: what it sees and what it does not</h3>
<p>A cost estimate is like a builder's quote: good for comparing two options, bad for reconciling an invoice. These are the layers it does <em>not</em> see:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Seen</span><span class="lz-v">Resources present in the configuration and in the price list, under the 730 hours/month assumption. This is the "baseline cost".</span></div>
<div class="lz-layer"><span class="lz-k">Seen if you declare it</span><span class="lz-v">Usage-based cost: GB stored, number of requests, bandwidth. The error of the declared usage is the error of the result.</span></div>
<div class="lz-layer"><span class="lz-k">Not seen (unknown)</span><span class="lz-v">Values that exist only after apply; resource types not yet supported (the documentation says unsupported types are listed in the scan output).</span></div>
<div class="lz-layer"><span class="lz-k">Not seen (outside Terraform)</span><span class="lz-v">Every cost coming from software running <em>on</em> the infrastructure: LLM calls, email, SMS, outside services. The plan does not know they exist.</span></div>
<div class="lz-layer"><span class="lz-k">Not seen (negotiated)</span><span class="lz-v">Discounts, commitments, credits, taxes. A public price list is only the list price.</span></div>
</div>
<p>One number you can check right now. "730 hours" is <code>8760 / 12</code> — the average month. Real months have 672 to 744 hours, so the same medium machine (made-up price 0.02/hour) gives:</p>
<div class="out">giá giả: medium = 0.02 / giờ
730 giờ (8760 / 12)  → 14.60
672 giờ (28 ngày)    → 13.44
744 giờ (31 ngày)    → 14.88</div>
<p>The gap is only a few percent for a machine running all month, but for machines switched on and off on a schedule, or autoscaling, the "runs 730 hours" assumption can be far off — the Infracost documentation also says the machine count of an autoscaling group is taken from <code>desired_capacity</code>, then <code>min_size</code>, defaulting to 1. This estimate is for <strong>catching anomalies</strong>, not for <strong>reconciling the invoice</strong>. Reconciliation belongs to the <a href="/courses/cloud-architecture">Cloud Architecture</a> course (FinOps framework, cost allocation) — that course is still being written, so you will only "learn it properly there" later.</p>
<div class="note-ct"><p>The cost ledger inside cuongthai.com itself is also an <strong>estimate</strong> and is used only to catch anomalies. Same philosophy: this number shows "today is unusually off", it is not for closing the books. The money for LLM calls comes from <em>calls</em>, not from Terraform — to learn how to cap it, see <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">lesson 6.2 of llm-apps</a>.</p></div>

<h3>Run it step by step (repeatable on your machine)</h3>
<p>You need Terraform 1.5 or later and Node 22 or later (install them in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>). Create a folder <code>cost-lab</code> and copy into it the files printed above: <code>main.tf</code>, <code>base.tfvars</code>, <code>prices.json</code>, <code>usage.json</code>, <code>cost-policy.json</code>, <code>cost-sim.mjs</code>, and create one more, <code>s3-tang-dia.tfvars</code> (same as <code>base.tfvars</code> but with <code>disk_gb = 400</code> for <code>web</code>).</p>
<pre><code class="language-bash">cd cost-lab
terraform init
terraform apply -auto-approve -var-file=base.tfvars
terraform plan -out=tfplan -var-file=s3-tang-dia.tfvars
terraform show -json tfplan &gt; s3-tang-dia.json
node cost-sim.mjs s3-tang-dia.json --usage usage.json
echo "exit code: $?"</code></pre>
<div class="callout ok"><p><strong>Done when:</strong> the first line prints "MÔ PHỎNG (không phải Infracost thật)", the <code>web</code> line shows <code>update</code> with a difference of <code>36.00</code>, the total moves from 62.50 to 98.50, the gate prints "CẦN DUYỆT" (needs approval) and <code>exit code: 2</code>. Then set <code>disk_gb</code> back to 40, run <code>plan</code> again → the exit code returns to 0.</p></div>

<h3>For cuongthai.com: when is it worth it?</h3>
<p>cuongthai.com today runs on <em>one</em> 6 GB VPS rented at a fixed monthly price, with images and video on R2. The bill is nearly flat: changing a line of code does not make the bill jump by itself. For this infrastructure a price column in the PR has almost nothing to do, and the ready-made tool cannot even price a VPS or Cloudflare. What can really make the bill jump is <em>work done inside the application</em>: one forgotten variable made background AI jobs run every morning and bill themselves (it really happened, and since then background jobs are OFF by default, with a daily money cap) — that kind of risk lives outside the plan and needs a guard in the application code, not in Terraform.</p>
<p>This mechanism starts to pay off when: (1) the infrastructure bills <em>by the hour/by usage</em> (cloud: hourly machines, disks, NAT gateways, many environments), (2) many people edit Terraform, especially newcomers, (3) there is a budget to hold (a customer's project). For your SWP391 team project on a cloud account with a real card, even a "+36.00" comment can save a teammate from switching on a huge disk by mistake.</p>

<h3>How companies do it</h3>
<ul>
<li><strong>Every infrastructure PR carries two attachments:</strong> the plan (what changes) and the cost (how much money changes). The reviewer reads both.</li>
<li><strong>Thresholds are held by the platform team</strong>, in a separate repo or in the tool (with CODEOWNERS); the PR author does not raise the threshold for their own PR.</li>
<li><strong>Mandatory tags</strong> (team, environment, project) so the real bill splits back to the right owner — before merge it is an estimate, after it runs you reconcile with the real bill.</li>
<li><strong>On outsourcing projects</strong> (like FPT Software), the customer usually has a fixed budget. An intern DevOps in week one will see cost comments on other people's PRs, and the first job is to learn to read them: which line is baseline, which carries the usage marker, which item is "not priced". Asking the mentor "who sets this threshold, who can lift it" is the right question.</li>
<li><strong>Two layers:</strong> pre-merge estimate (this lesson) + budget alerts/anomaly detection after it runs (the cloud-aws course and Cloud Architecture will cover that properly).</li>
</ul>

<h3>Interview questions you will get</h3>
<p><strong>1. (Intern/fresher) "How does a cost comment on a PR work?"</strong> Model answer: the tool reads the Terraform code or plan JSON of the base branch and the PR branch, looks up each resource's price in the provider's price list, sums per month and writes the difference into the PR. Follow-up: "Why does the number not match the invoice?" — because the estimate sees only configuration plus declared usage, not discounts, unknown values, or things running on the infrastructure. <em>Common mistake:</em> saying "accurate to the cent".</p>
<p><strong>2. (Fresher) "How do you estimate a usage-priced resource, such as a bucket?"</strong> Model answer: the price is not in the configuration, so usage must be declared (a usage file); without it the tool counts only the baseline or flags the gap. Follow-up: "What if usage grows with no code change?" — the plan does not change, and the "versus before" estimate does not change either if both sides share the same declaration file; you need a total ceiling and alerts after it runs. <em>Common mistake:</em> thinking all money is in the plan.</p>
<p><strong>3. (1–2 years) "How do you block expensive PRs without making the whole team hate you?"</strong> Model answer: use an absolute threshold + a percentage + a total ceiling; exceeding means "needs approval", not "forbidden"; make the check required and keep approvers on a clear list; let exceptions go through the front door. Follow-up: "Why both absolute and percentage?" — each misses one size of system. <em>Common mistake:</em> only commenting without a required check.</p>
<p><strong>4. (3+ years) "Design cost control for 20 teams sharing a platform."</strong> Model answer: mandatory tags for allocation; a pre-merge estimate on every infrastructure PR; budgets and anomaly alerts at the account level; a periodic report comparing estimates with the real bill to know the error; time-limited exceptions. Follow-up: "How do you know the estimate is any good?" — measure the gap between the estimate at merge time and the real cost after a month, per resource type. <em>Common mistake:</em> having only a pre-merge gate and no reconciliation loop.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Set up the lab as in "Run it step by step" and run the <code>s3-tang-dia</code> scenario. Write down three numbers: total before, total after, exit code.</li>
<li>Make a new scenario yourself: change <code>db</code> from <code>medium</code> to <code>large</code>. Predict the difference by hand first (hint: 0.04 − 0.02 = 0.02/hour), then run the machine to compare.</li>
<li>Edit <code>cost-policy.json</code>: lower <code>max_increase_monthly</code> to 5. Run the "upgrade web" scenario again — what changes in the result, and why?</li>
<li>Temporarily remove the <code>--usage</code> file from the command. Point at the "CHƯA ĐỊNH GIÁ" line and explain to a friend why the gate does not let it pass.</li>
</ol><p><strong>Done when:</strong> you can name a scenario whose plan is only <code>~</code> yet adds more money than a scenario with a <code>+</code> line, and prove it with real output from your own machine (disk 40 → 400: +36.00 versus one new worker: +9.30).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cost estimate</span><span class="v">A monthly money figure derived from configuration and a price list; not an invoice.</span></div>
<div class="kv"><span class="k">baseline cost</span><span class="v">The part of the money computable from configuration, assuming the machine runs 730 hours per month.</span></div>
<div class="kv"><span class="k">usage-based cost</span><span class="v">The part that depends on quantity used (GB, requests); must be declared separately.</span></div>
<div class="kv"><span class="k">guardrail</span><span class="v">A cost threshold that blocks a PR or asks for approval when exceeded.</span></div>
<div class="kv"><span class="k">required status check</span><span class="v">A GitHub check that must be green before merging; without it the gate is only advice.</span></div>
<div class="kv"><span class="k">after_unknown</span><span class="v">A plan JSON field marking values that exist only after apply.</span></div>
<div class="kv"><span class="k">FinOps</span><span class="v">The habit of measuring, allocating and optimising cloud money; lesson 10.5 is only the "before merge" step.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A plan says "what changes", not "what it costs" — a price column on the PR puts the money question before the merge.</li>
<li>A pricing machine reads plan JSON, looks up a price list, compares before/after; baseline cost (730 hours) is separate from usage-based cost (must be declared).</li>
<li>One <code>~</code> line (like a bigger disk) can cost more than several <code>+</code> lines; do not measure a PR by its action type.</li>
<li>"Unknown" must never become 0; always print the unpriced list and make the gate ask for a human look.</li>
<li>A good gate has three thresholds (absolute increase, percentage increase, total ceiling), says "needs approval" instead of "forbidden", and its check must be required.</li>
<li>An estimate is for catching anomalies, not reconciling invoices; money from software running on the infrastructure (LLMs…) is outside the plan.</li>
</ul>
<p>📌 Sources:</p>
<a class="link-card" href="https://www.infracost.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">💲</span>
  <span class="lc-body"><span class="lc-title">Infracost — official documentation</span><span class="lc-sub">Install, log in, scan Terraform/plan JSON; check the command names for your version.</span></span>
</a>
<a class="link-card" href="https://www.infracost.io/docs/features/usage_based_resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Infracost — usage-based resources</span><span class="lc-sub">Baseline versus usage-based cost, and the infracost-usage.yml file.</span></span>
</a>
<a class="link-card" href="https://www.infracost.io/docs/faq/" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">Infracost — FAQ</span><span class="lc-sub">Supported providers and what data goes to the pricing API.</span></span>
</a>
<a class="link-card" href="https://www.infracost.io/docs/infracost_cloud/guardrails/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Infracost — Guardrails</span><span class="lc-sub">Cost thresholds, blocking PRs and requiring approval before merge.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — plan JSON format</span><span class="lc-sub">The before, after and after_unknown fields the pricing machine reads.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub — using Actions securely</span><span class="lc-sub">Why pull_request_target plus checking out PR code is a trap for secrets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Kiểm thử, bảo mật và chính sách cho IaC</span>
<h2>Chi phí trên mỗi pull request: để cái plan nói luôn "tháng này đắt thêm bao nhiêu"</h2>
<p class="lead">Bài 10.4 cho máy đọc plan và trả lời "thay đổi này có được phép không?". Bài này hỏi câu mà người duyệt PR hay quên: <strong>"thay đổi này làm hoá đơn cuối tháng tăng bao nhiêu?"</strong> Bạn sẽ thấy vì sao một dòng <code>~</code> hiền lành có thể là dòng đắt nhất PR, tự dựng một máy định giá mini đọc <code>terraform show -json</code>, đặt cổng chặn thay đổi đắt bất thường, và biết rõ ước lượng này <em>không</em> nhìn thấy gì.</p>

<h3>Vì sao: hoá đơn không ai review</h3>
<p>Hình dung bạn thuê thợ sửa nhà. Trước khi đục tường, thợ đưa <strong>bảng dự toán</strong> (đó là <code>terraform plan</code>). Bảng ghi "đục tường này, thay ống kia" — nhưng <em>không ghi giá</em>. Bạn gật đầu vì việc nghe có vẻ nhỏ, cuối tháng mới biết ống kia là loại đắt nhất cửa hàng. Hạ tầng cloud y như vậy: PR chỉ đổi <code>disk_gb = 40</code> thành <code>disk_gb = 400</code>, plan chỉ hiện một dấu <code>~</code> (sửa tại chỗ), người duyệt thấy "chỉ sửa một số" và bấm duyệt. Tiền thì tính theo giờ, từng ngày.</p>
<p><strong>Chi phí trên PR</strong> (cost on pull request) là làm cho dự toán có thêm một cột: <em>giá</em>. Mỗi PR có một bình luận kiểu "tháng này +36,00, tăng 57,6%". Nhờ vậy câu hỏi tiền bạc được hỏi <em>trước</em> khi merge — lúc sửa còn rẻ — thay vì sau khi nhận hoá đơn.</p>
<div class="callout ok"><p>Nhớ lại ba bài trước trong khoá: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">bài 2.4</a> dạy đọc plan (<code>+</code>, <code>~</code>, <code>-/+</code>); <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a> dạy <code>for_each</code> (thêm một phần tử vào danh sách = thêm một máy); <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a> dạy đưa <code>terraform show -json</code> cho máy đọc và <em>im lặng xanh</em> khi giá trị chưa biết. Bài này dùng lại đúng ba thứ đó, thêm một cột giá.</p></div>

<h3>Ba mảnh ghép: plan JSON, bảng giá, so trước/sau</h3>
<p>Một máy định giá chi phí làm đúng ba việc, dù là Infracost hay máy mini của bạn:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc thay đổi</span><span class="lz-d">Lấy danh sách tài nguyên "trước" và "sau" từ plan JSON (hoặc đọc thẳng mã HCL).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tra bảng giá</span><span class="lz-d">Mỗi tài nguyên → giá mỗi giờ/GB. Giá lấy từ một bảng giá của nhà cung cấp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">So trước / sau</span><span class="lz-d">Tổng tháng của nhánh chính vs tổng tháng của nhánh PR → chênh lệch + phần trăm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bình luận + cổng</span><span class="lz-d">Ghi con số vào PR; nếu vượt ngưỡng thì cổng đỏ hoặc đòi người có quyền duyệt.</span></div>
</div>
<p><strong>Infracost</strong> là công cụ làm đủ bốn bước đó. Theo tài liệu chính thức (đọc ngày 09/12/2026): nó ước tính chi phí cho tài nguyên Terraform trên <strong>AWS, Azure và Google Cloud</strong>; giá lấy từ <em>Cloud Pricing API</em> (một API giá công khai của họ, cập nhật hằng tuần); và trang FAQ nói CLI <em>không gửi</em> tệp plan JSON hay khoá cloud của bạn lên API giá — chỉ gửi những thứ như số lượng từng loại tài nguyên. Hai điều bạn cần ghi nhớ ngay vì chúng quyết định bài này:</p>
<ul>
<li>Trang tài liệu <strong>không</strong> liệt kê Cloudflare hay nhà cung cấp VPS nhỏ. Với hạ tầng kiểu cuongthai.com (VPS + Cloudflare R2), công cụ có sẵn <em>không định giá được</em> — nên bài này tự viết bảng giá. Đó cũng là cách học tốt nhất: bạn thấy bên trong hộp.</li>
<li>Công cụ chia tiền thành hai loại (theo trang "usage-based resources"): <strong>chi phí nền</strong> (baseline — tính từ cấu hình, giả định máy chạy <strong>730 giờ/tháng</strong>) và <strong>chi phí theo mức dùng</strong> (usage-based — bucket lưu bao nhiêu GB, gọi API bao nhiêu lần; nó không có trong cấu hình nên bạn phải <em>khai</em>).</li>
</ul>
<div class="callout warn"><p><strong>Máy soạn không có Infracost, nên bài này làm hai việc tách bạch.</strong> (1) <em>Chạy thật:</em> Terraform 1.5.7 với <code>terraform_data</code>, <code>terraform show -json</code>, <code>jq</code>, <code>actionlint</code>. (2) <em>Mô phỏng Node:</em> <code>cost-sim.mjs</code> đọc plan JSON thật rồi áp các quy tắc của tài liệu Infracost (730 giờ, chi phí nền + mức dùng) với <strong>bảng giá GIẢ do bài tự đặt</strong>. Output của nó luôn mở đầu bằng dòng "MÔ PHỎNG (không phải Infracost thật)". Mô phỏng bỏ qua: giá thật, giảm giá/đặt trước, hàng nghìn loại tài nguyên, và mọi thứ ngoài plan.</p></div>

<h3>Dựng lab: LabFlow thu nhỏ có máy, đĩa và một bucket</h3>
<p>Ta dùng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không cần provider và không cần mạng) đóng vai ba máy chủ và một bucket R2. Tên trường (<code>size</code>, <code>disk_gb</code>) giống trường của một VPS thật, nên cách đọc plan giữ nguyên khi bạn chuyển sang provider thật.</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "servers" {
  type = map(object({
    size    = string
    disk_gb = number
  }))
}

variable "buckets" {
  type    = set(string)
  default = []
}

variable "late_size" {
  type    = bool
  default = false
}

# Đóng vai VPS: terraform_data không cần provider.
resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = [each.value.size]
  input = {
    kind    = "server"
    size    = each.value.size
    disk_gb = each.value.disk_gb
  }
}

# Đóng vai bucket R2: tiền phụ thuộc mức dùng, không phụ thuộc cấu hình.
resource "terraform_data" "bucket" {
  for_each = var.buckets
  input = {
    kind = "object_bucket"
  }
}

resource "terraform_data" "seed" {
  count = var.late_size ? 1 : 0
}

# Cỡ máy lấy từ một giá trị chỉ có SAU khi apply.
resource "terraform_data" "late" {
  count = var.late_size ? 1 : 0
  input = {
    kind    = "server"
    size    = terraform_data.seed[0].id
    disk_gb = 40
  }
}</code></pre>
<p>Hạ tầng gốc (nhánh chính) có ba máy và một bucket:</p>
<pre><code class="language-hcl">servers = {
  web    = { size = "medium", disk_gb = 40 }
  worker = { size = "small", disk_gb = 20 }
  db     = { size = "medium", disk_gb = 100 }
}

buckets = ["media"]</code></pre>
<p>Bảng giá và bảng khai mức dùng — hai tệp JSON nhỏ. <strong>Mọi con số giá trong bài là giả</strong>, để bạn tính lại bằng tay được:</p>
<pre><code class="language-json">{
  "note": "GIA GIA DINH do bai tu dat - KHONG phai gia cua nha cung cap nao",
  "hours_per_month": 730,
  "server_hourly": { "small": 0.01, "medium": 0.02, "large": 0.04, "xlarge": 0.08 },
  "disk_gb_month": 0.1,
  "bucket_gb_month": 0.02
}</code></pre>
<pre><code class="language-json">{
  "terraform_data.bucket[&#92;"media&#92;"]": { "storage_gb": 500 }
}</code></pre>
<p>Dựng hạ tầng gốc (state nằm cục bộ, không cần cloud):</p>
<div class="out">$ terraform apply -auto-approve -var-file=base.tfvars  (last line)
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform state list
terraform_data.bucket["media"]
terraform_data.server["db"]
terraform_data.server["web"]
terraform_data.server["worker"]
(exit code 0)</div>
<p>Kiểm tra cú pháp các tệp của bài: <code>terraform fmt -check</code>, <code>validate</code>, <code>actionlint</code> cho workflow ở phần sau, và <code>js-yaml</code> đọc lại các tệp YAML (in tên khoá cấp cao):</p>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)

$ terraform validate
Success! The configuration is valid.
(exit code 0)

$ actionlint .github/workflows/cost-pr.yml

(exit code 0)
$ js-yaml: top-level keys
.github/workflows/cost-pr.yml: name, on, permissions, jobs
infra/infracost.yml: version, usage_file, projects
infra/infracost-usage.yml: version, resource_usage
(exit code 0)</div>

<h3>Máy định giá mini: đọc plan JSON và cộng tiền</h3>
<p>Đây là toàn bộ máy (khoảng 60 dòng, không cần cài gói nào). Đọc theo ba ý. <strong>Ý 1:</strong> mỗi thay đổi trong plan có hai phía, <code>before</code> (hiện tại) và <code>after</code> (sau khi apply) — ta định giá cả hai phía rồi trừ nhau. Tạo mới thì <code>before</code> rỗng, xoá thì <code>after</code> rỗng. <strong>Ý 2:</strong> máy chủ = giá/giờ × 730 + đĩa × giá/GB; bucket = mức dùng đã khai × giá/GB. <strong>Ý 3:</strong> thứ gì không định giá được (<code>after_unknown</code>, thiếu mức dùng) thì <em>không</em> được tính thành 0 một cách âm thầm — nó vào danh sách "CHƯA ĐỊNH GIÁ".</p>
<pre><code class="language-javascript">// Dùng: node cost-sim.mjs plan.json [--usage usage.json] [--approved]
import fs from 'node:fs';

const args = process.argv.slice(2);
const planFile = args[0];
const opt = (name) =&gt; (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const prices = read('prices.json');
const policy = read('cost-policy.json');
const usage = opt('--usage') ? read(opt('--usage')) : {};
const approved = args.includes('--approved');
const plan = read(planFile);
const money = (n) =&gt; n.toFixed(2).padStart(8);

// Định giá MỘT phía (trước hoặc sau) của một thay đổi. Trả { cost, note }.
function price(address, input, unknown) {
  if (!input || input.kind === undefined) return { cost: 0, note: 'no-price' };
  if (input.kind === 'server') {
    if (unknown?.size) return { cost: 0, note: 'unknown' };
    const hourly = prices.server_hourly[input.size];
    if (hourly === undefined) return { cost: 0, note: 'unknown' };
    return { cost: hourly * prices.hours_per_month + input.disk_gb * prices.disk_gb_month, note: '' };
  }
  if (input.kind === 'object_bucket') {
    const u = usage[address];
    if (!u) return { cost: 0, note: 'usage-missing' };
    return { cost: u.storage_gb * prices.bucket_gb_month, note: '*' };
  }
  return { cost: 0, note: 'no-price' };
}

let before = 0, after = 0;
const flags = [];
console.log('MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/');
console.log(&#96;(&#36;{prices.hours_per_month} giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)&#96;);
console.log('resource                          action        trước     sau   chênh');
for (const rc of plan.resource_changes) {
  const b = price(rc.address, rc.change.before?.input, null);
  const a = price(rc.address, rc.change.after?.input, rc.change.after_unknown?.input);
  if (b.note === 'no-price' &amp;&amp; a.note === 'no-price') continue;
  before += b.cost; after += a.cost;
  const tag = a.note === '*' ? '*' : '';
  const changed = rc.change.actions.join('+') !== 'no-op';
  if (a.note === 'unknown') flags.push(&#96;&#36;{rc.address}: giá trị chưa biết lúc plan&#96;);
  if (a.note === 'usage-missing') flags.push(&#96;&#36;{rc.address}: chưa khai mức dùng&#96;);
  if (changed || a.cost &gt; 0 || a.note === 'unknown') {
    console.log(&#96;&#36;{(rc.address + tag).padEnd(33)} &#36;{rc.change.actions.join('+').padEnd(13)}&#36;{money(b.cost)}&#36;{money(a.cost)}&#36;{money(a.cost - b.cost)}&#36;{a.note === 'unknown' ? '  (?)' : ''}&#96;);
  }
}
const delta = after - before;
// Giới hạn: khi before = 0 (hạ tầng mới tinh) phần trăm không xác định, nên cổng %
// không báo được; ta coi "mới và tốn tiền" là CẦN DUYỆT.
const pct = before &gt; 0 ? (delta / before) * 100 : 0;
console.log(&#96;TỔNG/tháng: trước &#36;{before.toFixed(2)} → sau &#36;{after.toFixed(2)} (chênh &#36;{delta &gt;= 0 ? '+' : ''}&#36;{delta.toFixed(2)}, &#36;{pct &gt;= 0 ? '+' : ''}&#36;{pct.toFixed(1)}%)&#96;);
for (const f of flags) console.log(&#96;CHƯA ĐỊNH GIÁ: &#36;{f}&#96;);

const reasons = [];
if (after &gt; policy.max_total_monthly) { console.log(&#96;CỔNG: FAIL — tổng &#36;{after.toFixed(2)} vượt trần cứng &#36;{policy.max_total_monthly}&#96;); process.exit(1); }
if (delta &gt; policy.max_increase_monthly) reasons.push(&#96;tăng &#36;{delta.toFixed(2)} &gt; &#36;{policy.max_increase_monthly}/tháng&#96;);
if (pct &gt; policy.max_increase_pct) reasons.push(&#96;tăng &#36;{pct.toFixed(1)}% &gt; &#36;{policy.max_increase_pct}%&#96;);
if (before === 0 &amp;&amp; after &gt; 0) reasons.push('hạ tầng mới (trước = 0): không tính được %');
if (flags.length &gt; 0) reasons.push('có phần chưa định giá được');
if (reasons.length === 0) { console.log('CỔNG: PASS'); process.exit(0); }
if (approved) { console.log(&#96;CỔNG: PASS (đã có duyệt) — &#36;{reasons.join('; ')}&#96;); process.exit(0); }
console.log(&#96;CỔNG: CẦN DUYỆT — &#36;{reasons.join('; ')}&#96;);
process.exit(2);</code></pre>
<p><strong>Giới hạn của máy mini này:</strong> dòng <code>pct = before &gt; 0 ? … : 0</code> không tính được phần trăm khi <code>before</code> bằng 0 (hạ tầng mới tinh), nên cổng phần trăm không bao giờ báo ở trường hợp đó. Vì vậy mã thêm một lý do riêng — "hạ tầng mới (trước = 0): không tính được %" — và coi là <em>cần duyệt</em> mỗi khi hạ tầng mới có tốn tiền. Công cụ thật có quy tắc riêng cho trường hợp này; hãy kiểm xem công cụ của bạn xử lý ra sao.</p>
<p>Chính sách chi phí là một tệp nhỏ riêng, để đội đổi ngưỡng mà không đụng mã:</p>
<pre><code class="language-json">{
  "max_increase_monthly": 15,
  "max_increase_pct": 30,
  "max_total_monthly": 100
}</code></pre>

<h3>Bốn PR, bốn bài học: plan và tiền không đi cùng chiều</h3>
<p>Mỗi kịch bản là một PR giả đặt trên hạ tầng gốc: ta chạy <code>terraform plan -out</code>, đổi sang JSON bằng <code>terraform show -json</code>, rồi đưa cho máy định giá. Tổng tháng gốc là <strong>62,50</strong> (đơn vị giả). Tự kiểm tay: <code>web</code> cỡ medium = 0,02 × 730 = 14,60, cộng đĩa 40 GB × 0,10 = 4,00 → <strong>18,60</strong> khớp dòng đầu của output.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PR 1 — nâng web medium → large</span><span class="lz-v">Plan: <code>-/+</code> (xoá và tạo lại). Tiền: +14,60 (+23,4%). Cổng: qua. Điểm hay quên: trong lab này máy <em>bị thay thế</em>. <strong>Lab ép <code>-/+</code> bằng <code>triggers_replace = [each.value.size]</code>; với provider thật hãy đọc plan của chính nó xem là <code>~</code> hay <code>-/+</code>, đừng suy ra từ bài này.</strong> VPS hay VM thật đổi cỡ thường là sửa tại chỗ kèm tắt/khởi động lại, hoặc thay mới, tuỳ provider.</span></div>
<div class="lz-layer"><span class="lz-k">PR 2 — thêm 3 worker bằng for_each</span><span class="lz-v">Plan: ba dòng <code>+</code>. Tiền: +27,90 (+44,6%). Cổng: <strong>cần duyệt</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">PR 3 — đĩa web 40 → 400 GB</span><span class="lz-v">Plan: <strong>chỉ một dấu <code>~</code></strong>. Tiền: +36,00 (+57,6%) — đắt nhất trong bốn PR. Cổng: <strong>cần duyệt</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">PR 4 — bỏ worker</span><span class="lz-v">Plan: một dòng <code>-</code>. Tiền: −9,30 (−14,9%). Cổng: qua. Tiết kiệm cũng đáng ghi lại.</span></div>
</div>
<p>Plan của PR 1 và PR 3, lấy thẳng từ Terraform thật (giữ nguyên cả khối resource của <code>web</code> và dòng tổng kết; các resource khác đã cắt):</p>
<div class="out">$ terraform plan -var-file=s3-tang-dia.tfvars  (web resource block + summary)
  # terraform_data.server["web"] will be updated in-place
  ~ resource "terraform_data" "server" {
        id               = "15ad1670-7c19-244e-0f90-210d9bb9faf6"
      ~ input            = {
          ~ disk_gb = 40 -&gt; 400
            # (2 unchanged attributes hidden)
        }
      ~ output           = {
          - disk_gb = 40
          - kind    = "server"
          - size    = "medium"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
(exit code 0)

$ terraform plan -var-file=s1-nang-web.tfvars  (web resource block + summary)
  # terraform_data.server["web"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "15ad1670-7c19-244e-0f90-210d9bb9faf6" -&gt; (known after apply)
      ~ input            = {
          ~ size    = "medium" -&gt; "large"
            # (2 unchanged attributes hidden)
        }
      ~ output           = {
          - disk_gb = 40
          - kind    = "server"
          - size    = "medium"
        } -&gt; (known after apply)
      ~ triggers_replace = [
          - "medium",
          + "large",
        ]
    }

Plan: 1 to add, 0 to change, 1 to destroy.
(exit code 0)</div>
<p>Nhìn khối <code>input</code>: PR 3 chỉ là <code>~ disk_gb = 40 -&gt; 400</code>. (Các dòng <code>- disk_gb = 40</code>, <code>- kind</code>, <code>- size</code> phía dưới thuộc thuộc tính <code>output</code>: <code>terraform_data</code> sao chép <code>input</code> sang <code>output</code>, nên Terraform hiện bản cũ bị bỏ và bản mới <em>known after apply</em>. Đó là cùng một thay đổi hiện hai lần, không phải thay đổi thêm — cũng là lý do PR 1 có <code>- size = "medium"</code> cạnh <code>~ size = "medium" -&gt; "large"</code>.) Đọc plan thôi thì đây là thay đổi "nhẹ" nhất (không xoá, không thay thế) — vậy mà tiền tăng nhiều nhất. Đây là lý do cột giá cần tồn tại. Plan JSON cho máy định giá đúng hai phía của thay đổi ấy:</p>
<div class="out">$ jq: web in s3 (before/after input)
{"address":"terraform_data.server[&#92;"web&#92;"]","actions":["update"],"before":{"disk_gb":40,"kind":"server","size":"medium"},"after":{"disk_gb":400,"kind":"server","size":"medium"}}
(exit code 0)</div>
<p>Kết quả máy định giá cho PR 1 (xuất đầy đủ, có dòng nhãn mô phỏng), rồi PR 2, 3, 4 (bỏ bớt ba dòng đầu giống nhau):</p>
<div class="out">$ node cost-sim.mjs s1-nang-web.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      delete+create   18.60   33.20   14.60
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 77.10 (chênh +14.60, +23.4%)
CỔNG: PASS
(exit code 0)</div>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
terraform_data.server["worker-2"] create           0.00    9.30    9.30
terraform_data.server["worker-3"] create           0.00    9.30    9.30
terraform_data.server["worker-4"] create           0.00    9.30    9.30
TỔNG/tháng: trước 62.50 → sau 90.40 (chênh +27.90, +44.6%)
CỔNG: CẦN DUYỆT — tăng 27.90 &gt; 15/tháng; tăng 44.6% &gt; 30%
(exit code 2)</div>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      update          18.60   54.60   36.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 98.50 (chênh +36.00, +57.6%)
CỔNG: CẦN DUYỆT — tăng 36.00 &gt; 15/tháng; tăng 57.6% &gt; 30%
(exit code 2)</div>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   delete           9.30    0.00   -9.30
TỔNG/tháng: trước 62.50 → sau 53.20 (chênh -9.30, -14.9%)
CỔNG: PASS
(exit code 0)</div>
<p>Chú ý dấu <code>*</code> sau bucket: chi phí đó đến từ mức dùng bạn khai (500 GB), không phải từ cấu hình. Và dòng cuối của mỗi khối là <strong>mã thoát</strong> (exit code): 0 = qua, 2 = cần duyệt, 1 = đỏ. CI đọc đúng con số này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "plan nhẹ" không có nghĩa là "tiền nhẹ".</strong> Người duyệt hay lướt qua dòng <code>~</code> vì nó không phá gì. Nhưng đĩa, cỡ máy, số bản sao, băng thông đều là <em>giá trị</em> đổi tại chỗ — và chúng là nơi tiền tăng. Cách tránh: đừng chỉ nhìn loại hành động (<code>+</code>/<code>~</code>/<code>-</code>), nhìn cột giá trong bình luận PR.</p></div>

<h3>Khi "chưa biết": con số đẹp nhất là con số sai</h3>
<p>Trong bài 10.4 bạn đã thấy luật im lặng xanh khi cỡ máy "chưa biết lúc plan". Chi phí dính đúng bẫy đó, theo cách nguy hiểm hơn: máy mới có cỡ lấy từ một giá trị chỉ xuất hiện sau khi apply. Plan JSON ghi rõ điều chưa biết trong <code>after_unknown</code>:</p>
<div class="out">$ jq: late[0] in s5 (what is unknown)
{"address":"terraform_data.late[0]","actions":["create"],"after":{"disk_gb":40,"kind":"server"},"after_unknown":{"size":true}}
(exit code 0)</div>
<p>Tài liệu Infracost cũng nói điều tương tự: giá trị chỉ biết lúc plan thì không ước tính được chỉ từ HCL — nên nên đưa plan JSON. Và cả khi có plan JSON, phần chưa biết vẫn chưa biết. Máy mini của ta không giấu nó:</p>
<div class="out">$ node cost-sim.mjs s5-chua-biet.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.late[0]            create           0.00    0.00    0.00  (?)
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 62.50 (chênh +0.00, +0.0%)
CHƯA ĐỊNH GIÁ: terraform_data.late[0]: giá trị chưa biết lúc plan
CỔNG: CẦN DUYỆT — có phần chưa định giá được
(exit code 2)</div>
<p>Tổng không đổi (+0,00) nhưng cổng <strong>không</strong> cho qua yên lặng: nó đòi duyệt vì có một máy không biết giá. Nếu máy định giá coi "chưa biết" là 0 thì PR này hiện "+0,00 — vô hại" trong khi có thêm một máy chủ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chưa biết" bị tính thành 0.</strong> Bình luận chi phí "+0,00" có hai nghĩa rất khác nhau: "không đổi gì" và "không đo được". Hãy luôn in riêng danh sách tài nguyên chưa định giá, và cho cổng xử lý chúng là "cần người nhìn", không phải "qua".</p></div>

<h3>Chi phí theo mức dùng: PR không sửa dòng nào mà tiền vẫn nhảy</h3>
<p>Bucket R2 trong cuongthai.com không có giá "theo cấu hình": tiền phụ thuộc bạn lưu bao nhiêu GB. Máy định giá không đoán được; bạn phải khai (Infracost đọc một tệp <code>infracost-usage.yml</code>; ở máy mini là <code>usage.json</code>). Nếu quên khai, đây là kết quả (xem dòng "CHƯA ĐỊNH GIÁ"), rồi kết quả khi đã khai 500 GB:</p>
<div class="out">$ node cost-sim.mjs base.json   (no usage file)
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 52.50 → sau 52.50 (chênh +0.00, +0.0%)
CHƯA ĐỊNH GIÁ: terraform_data.bucket["media"]: chưa khai mức dùng
CỔNG: CẦN DUYỆT — có phần chưa định giá được
(exit code 2)

$ node cost-sim.mjs base.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 62.50 (chênh +0.00, +0.0%)
CỔNG: PASS
(exit code 0)</div>
<p>Bây giờ thử điều đáng sợ hơn. Không sửa một dòng mã, chỉ đổi mức dùng từ 500 GB lên 5000 GB (dữ liệu thật tăng lên, hoặc ai đó sửa tệp khai cho sát thực tế). Lệnh dùng một tệp thứ hai, <code>usage-5tb.json</code>, nằm cạnh <code>usage.json</code> trong thư mục lab — hãy tạo nó với đúng nội dung này:</p>
<pre><code class="language-json">{
  "terraform_data.bucket[&#92;"media&#92;"]": { "storage_gb": 5000 }
}</code></pre>
<div class="out">$ terraform plan -var-file=base.tfvars  (nothing changes in code)

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit code 0)

$ node cost-sim.mjs base.json --usage usage.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 62.50 → sau 62.50 (chênh +0.00, +0.0%)
CỔNG: PASS
(exit code 0)

$ node cost-sim.mjs base.json --usage usage-5tb.json
MÔ PHỎNG (không phải Infracost thật) — quy tắc theo https://www.infracost.io/docs/features/usage_based_resources/
(730 giờ/tháng; chi phí theo mức dùng đánh dấu *; bảng giá GIẢ trong prices.json)
resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op          100.00  100.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
TỔNG/tháng: trước 152.50 → sau 152.50 (chênh +0.00, +0.0%)
CỔNG: FAIL — tổng 152.50 vượt trần cứng 100
(exit code 1)</div>
<p>Hai điều rút ra. Một: Terraform nói "không có gì thay đổi" nhưng ước tính chi phí đã nhảy từ 62,50 lên 152,50 — vì <strong>chi phí theo mức dùng không nằm trong plan</strong>. Hai: cổng "tổng tháng vượt trần" (trần cứng 100) bắt được, còn các cổng "tăng so với trước" thì <em>không</em> bắt được, vì trước và sau cùng dùng chung một tệp khai. Vì thế cần cả hai loại ngưỡng.</p>

<h3>Chặn thay đổi đắt bất thường: thiết kế cái cổng</h3>
<p>Một cổng chi phí tốt trả lời ba câu hỏi khác nhau, mỗi câu một ngưỡng:</p>
<table>
<thead><tr><th>Ngưỡng</th><th>Câu hỏi</th><th>Bắt được gì</th><th>Bỏ sót gì</th></tr></thead>
<tbody>
<tr><td>Tăng tuyệt đối/tháng (<code>max_increase_monthly</code>)</td><td>PR này thêm bao nhiêu tiền?</td><td>Thay đổi lớn trên hệ thống lớn</td><td>Hệ thống nhỏ: tăng gấp đôi vẫn dưới ngưỡng</td></tr>
<tr><td>Tăng phần trăm (<code>max_increase_pct</code>)</td><td>PR này làm hoá đơn phình bao nhiêu lần?</td><td>Thay đổi lớn trên hệ thống nhỏ</td><td>Hệ thống lớn: +5% vẫn là một khoản to</td></tr>
<tr><td>Trần tổng (<code>max_total_monthly</code>)</td><td>Tổng có vượt ngân sách không?</td><td>Mức dùng tăng mà mã không đổi; PR nhỏ cộng dồn</td><td>Không nói PR nào gây ra</td></tr>
</tbody>
</table>
<p>Hai ngưỡng đầu "cần duyệt" (người có quyền — chủ hệ thống, FinOps, trưởng nhóm — xác nhận bằng một nhãn hay một review), trần cứng thì đỏ hẳn. Đây là cách máy mini xử lý PR 2 sau khi có duyệt (cờ <code>--approved</code> đại diện cho "nhãn cost-approved có mặt trên PR"):</p>
<div class="out">resource                          action        trước     sau   chênh
terraform_data.bucket["media"]*   no-op           10.00   10.00    0.00
terraform_data.server["db"]       no-op           24.60   24.60    0.00
terraform_data.server["web"]      no-op           18.60   18.60    0.00
terraform_data.server["worker"]   no-op            9.30    9.30    0.00
terraform_data.server["worker-2"] create           0.00    9.30    9.30
terraform_data.server["worker-3"] create           0.00    9.30    9.30
terraform_data.server["worker-4"] create           0.00    9.30    9.30
TỔNG/tháng: trước 62.50 → sau 90.40 (chênh +27.90, +44.6%)
CỔNG: PASS (đã có duyệt) — tăng 27.90 &gt; 15/tháng; tăng 44.6% &gt; 30%
(exit code 0)</div>
<p>Lý do "cần duyệt" thay vì "cấm": thay đổi đắt <em>có thể hợp lý</em> (một đợt thi, một đợt demo cho khách). Cổng không quyết thay con người; nó chỉ bảo đảm con người <em>đã nhìn thấy con số</em>.</p>
<div class="callout ok"><p><strong>Hai cách làm có sẵn, theo tài liệu Infracost (đọc 09/12/2026).</strong> (1) <em>Guardrails</em> (chốt chặn) trong Infracost Cloud: đặt ngưỡng "Cost change", "Cost change percentage", "Monthly cost threshold", chặn merge cho đến khi có người duyệt; trang giá hiện liệt kê tính năng này dưới gói trả phí — kiểm lại trang giá hiện hành. (2) Viết chính sách Rego riêng chạy trên kết quả JSON của Infracost: trang tài liệu gọi đây là tính năng <em>thử nghiệm</em> và khuyên dùng cách (1). Nếu bạn đã học <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>, ý tưởng cách (2) quen thuộc: cùng Rego, chỉ khác dữ liệu đầu vào là tiền thay vì hành động.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bình luận đỏ không ngăn được nút Merge.</strong> Tài liệu Infracost nói thẳng: một check đỏ tự nó không chặn merge. Muốn chặn thật, phải đặt check chi phí là <em>required status check</em> trong quy tắc bảo vệ nhánh của GitHub (branch protection), và chỉ người trong danh sách (CODEOWNERS hoặc nhóm duyệt) được gỡ nhãn duyệt. Không đặt thì cổng chỉ là lời khuyên.</p></div>

<h3>Gắn vào PR: workflow và hai tệp cấu hình</h3>
<p>Tệp <code>infracost.yml</code> khai các "dự án" (thư mục Terraform + tệp biến theo môi trường); tệp usage khai mức dùng. Hai tệp dưới đây theo đúng ví dụ trong tài liệu (khoá <code>version</code> của hai tệp khác nhau — đó là thật, không phải lỗi gõ):</p>
<pre><code class="language-yaml">version: "0.3"
usage_file: infracost-usage.yml
projects:
  - path: infra
    name: dev
    terraform:
      var_files:
        - ../environment/dev.tfvars</code></pre>
<pre><code class="language-yaml">version: 0.1
resource_usage:
  aws_cloudwatch_log_group.my_group[*]:
    storage_gb: 1000</code></pre>
<p>Workflow GitHub Actions dưới đây theo mẫu trang tích hợp GitHub Actions (đọc 09/12/2026): chạy trong container ảnh của Infracost, lấy hai bản mã tại đúng commit — commit gốc (<code>github.event.pull_request.base.sha</code>) vào <code>base</code>, commit đầu của PR (<code>github.event.pull_request.head.sha</code>) vào <code>head</code> — rồi so sánh. Vì sao dùng SHA mà không dùng <code>github.base_ref</code>: <code>base_ref</code> chỉ là tên nhánh, có thể đã lệch so với lúc PR mở; còn ref mặc định của PR là <em>merge commit</em>, không phải mã bạn viết, nên bước checkout head phải có <code>ref</code> riêng. Phần <code>env</code> của job cần hai dòng: token Infracost và <code>GITHUB_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}</code> — theo trang tài liệu, thiếu dòng thứ hai thì <code>infracost-ci diff</code> thoát mã 1 trước khi quét gì cả. Workflow đã qua <code>actionlint</code> và được <code>js-yaml</code> đọc lại ở khối kiểm phía trên, nhưng <strong><code>actionlint</code> chỉ kiểm cú pháp và kiểu biểu thức, không kiểm được job có chạy thành công không</strong> (thiếu dòng <code>GITHUB_TOKEN</code> vẫn qua actionlint mà check vẫn đỏ). Nó <em>chưa chạy</em> vì cần runner GitHub và tài khoản Infracost của bạn.</p>
<pre><code class="language-yaml">name: cost-on-pr
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
  pull-requests: write
jobs:
  cost:
    runs-on: ubuntu-24.04
    container: ghcr.io/infracost/ci:2
    env:
      INFRACOST_CLI_AUTHENTICATION_TOKEN: &#36;{{ secrets.INFRACOST_CLI_AUTHENTICATION_TOKEN }}
      GITHUB_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.event.pull_request.base.sha }}
          path: base
      - uses: actions/checkout@v4
        with:
          ref: &#36;{{ github.event.pull_request.head.sha }}
          path: head
      - run: infracost-ci diff --base-path base --head-path head</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Infracost và không có runner GitHub) — trên máy bạn, cần thấy:</strong> sau khi tạo một PR sửa thư mục <code>infra/</code>, tab Checks có job <code>cost</code>; job đọc hai thư mục <code>base</code> và <code>head</code> rồi in bảng chênh lệch chi phí theo tháng. Chính <code>diff</code> tự đăng — hoặc cập nhật — bình luận chi phí vào PR bằng <code>GITHUB_TOKEN</code>; vì thế workflow cấp <code>pull-requests: write</code> (thiếu quyền này thì ước tính vẫn chạy, chỉ phần bình luận lỗi). Workflow không có lệnh "comment" riêng vì không cần. Khi guardrail chặn, bình luận được đăng trước rồi <code>diff</code> mới thoát mã 1, nên check đỏ đến cùng lý do ngay trên PR. GitHub App của Infracost là đường thay thế, không cần cấu hình pipeline. Đọc trang <em>GitHub Actions</em> của Infracost cho đúng phiên bản. <strong>Đạt khi:</strong> PR đổi <code>disk_gb</code> cho thấy một số tiền chênh lệch khác 0 trong check hoặc bình luận.</p></div>
<div class="callout warn"><p><strong>Tên lệnh đổi theo phiên bản.</strong> Nhiều bài hướng dẫn trên mạng dùng <code>infracost breakdown</code>, <code>infracost diff</code> và <code>infracost comment github</code> (trang tài liệu ghi rõ cú pháp đó thuộc CLI v0.10). Trang GitHub Actions tôi đọc ngày 09/12/2026 chỉ dùng <code>infracost-ci diff</code> (trên PR), <code>infracost-ci scan --path</code> (chạy nền trên nhánh chính) và <code>infracost-ci status</code> (đánh dấu PR đã merge hoặc đóng). Tôi <em>chưa kiểm</em> tên lệnh nào khác nên không liệt kê ở đây. Gặp lệnh nào cũng chạy <code>--help</code> của binary đó trước, đừng copy mù. Cài đặt: theo trang tài liệu gốc (Homebrew, Chocolatey hay script cài), rồi <code>infracost auth login</code>; trong CI dùng biến <code>INFRACOST_CLI_AUTHENTICATION_TOKEN</code> lưu như secret.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu — token và container "trôi".</strong> Workflow trên dùng sự kiện <code>pull_request</code> (không dùng <code>pull_request_target</code>) chính vì PR từ nhánh lạ có thể chứa mã chạy trong job; với <code>pull_request</code> từ fork, GitHub không đưa secret vào job. Nếu bạn "cho tiện" chuyển sang <code>pull_request_target</code> rồi checkout mã của PR, mã đó chạy cùng secret. Thêm nữa, thẻ <code>:2</code> của ảnh container tự nhận bản mới (theo trang troubleshooting) — tiện, nhưng là bạn chạy mã người khác cập nhật; công ty nhạy cảm sẽ ghim theo digest. Xem <a href="https://docs.github.com/en/actions/reference/security/secure-use">tài liệu GitHub về dùng Actions an toàn</a>, và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a> cho luồng plan/apply trên PR.</p></div>

<h3>Giới hạn của ước tính: nó thấy gì, và không thấy gì</h3>
<p>Ước tính chi phí giống tờ báo giá của thợ: tốt để so hai phương án, tệ để đối chiếu hoá đơn. Các lớp sau là thứ nó <em>không</em> nhìn thấy:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thấy được</span><span class="lz-v">Tài nguyên có trong cấu hình và có trong bảng giá, theo giả định 730 giờ/tháng. Đây là phần "chi phí nền".</span></div>
<div class="lz-layer"><span class="lz-k">Thấy nếu bạn khai</span><span class="lz-v">Chi phí theo mức dùng: GB lưu, số yêu cầu, băng thông. Sai số của mức khai = sai số của kết quả.</span></div>
<div class="lz-layer"><span class="lz-k">Không thấy được (chưa biết)</span><span class="lz-v">Giá trị chỉ có sau khi apply; tài nguyên chưa được hỗ trợ (tài liệu nói: loại không hỗ trợ được liệt kê trong kết quả quét).</span></div>
<div class="lz-layer"><span class="lz-k">Không thấy được (ngoài Terraform)</span><span class="lz-v">Mọi khoản tiền đến từ phần mềm chạy <em>trên</em> hạ tầng: gọi LLM, email, SMS, dịch vụ ngoài. Plan không biết chúng tồn tại.</span></div>
<div class="lz-layer"><span class="lz-k">Không thấy được (thương lượng)</span><span class="lz-v">Giảm giá, cam kết dùng, tín dụng, thuế. Bảng giá công khai chỉ là giá niêm yết.</span></div>
</div>
<p>Một con số bạn tự kiểm được ngay. "730 giờ" là <code>8760 / 12</code> — trung bình một tháng. Tháng thật có 672 đến 744 giờ, nên cùng một máy medium (giá giả 0,02/giờ):</p>
<div class="out">giá giả: medium = 0.02 / giờ
730 giờ (8760 / 12)  → 14.60
672 giờ (28 ngày)    → 13.44
744 giờ (31 ngày)    → 14.88</div>
<p>Sai lệch chỉ vài phần trăm với máy chạy cả tháng, nhưng với máy bật tắt theo lịch hay autoscaling thì giả định "chạy 730 giờ" có thể sai xa — tài liệu Infracost cũng nói số lượng máy trong nhóm autoscaling được lấy từ <code>desired_capacity</code>, rồi <code>min_size</code>, mặc định 1. Ước tính này là <strong>bắt bất thường</strong>, không phải <strong>đối soát hoá đơn</strong>. Đối soát là việc của khoá <a href="/courses/cloud-architecture">Cloud Architecture</a> (khung FinOps, phân bổ chi phí) — khoá đang soạn, chỉ "sẽ học kỹ ở" đó.</p>
<div class="note-ct"><p>Sổ ghi chi phí trong chính cuongthai.com cũng là <strong>ước lượng</strong> và chỉ dùng để bắt bất thường. Cùng triết lý: số này để thấy "hôm nay lệch khác thường", không để quyết toán. Tiền gọi LLM đến từ <em>lượt gọi</em>, không đến từ Terraform — muốn học cách đặt trần cho nó, xem <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">bài 6.2 khoá llm-apps</a>.</p></div>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Cần Terraform 1.5 trở lên và Node 22 trở lên (cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>). Tạo thư mục <code>cost-lab</code>, chép vào đó các tệp đã in ở trên: <code>main.tf</code>, <code>base.tfvars</code>, <code>prices.json</code>, <code>usage.json</code>, <code>cost-policy.json</code>, <code>cost-sim.mjs</code>, và tạo thêm <code>s3-tang-dia.tfvars</code> (giống <code>base.tfvars</code> nhưng <code>disk_gb = 400</code> cho <code>web</code>).</p>
<pre><code class="language-bash">cd cost-lab
terraform init
terraform apply -auto-approve -var-file=base.tfvars
terraform plan -out=tfplan -var-file=s3-tang-dia.tfvars
terraform show -json tfplan &gt; s3-tang-dia.json
node cost-sim.mjs s3-tang-dia.json --usage usage.json
echo "exit code: $?"</code></pre>
<div class="callout ok"><p><strong>Đạt khi:</strong> dòng đầu in "MÔ PHỎNG (không phải Infracost thật)", dòng của <code>web</code> hiện <code>update</code> với chênh <code>36.00</code>, tổng chuyển từ 62.50 lên 98.50, cổng in "CẦN DUYỆT" và <code>exit code: 2</code>. Sau đó sửa <code>disk_gb</code> thành 40 lại, chạy lại <code>plan</code> → mã thoát về 0.</p></div>

<h3>Với cuongthai.com: lúc nào mới đáng làm?</h3>
<p>cuongthai.com hôm nay chạy trên <em>một</em> VPS 6 GB RAM thuê giá cố định theo tháng, ảnh/video ở R2. Hoá đơn gần như phẳng: đổi một dòng mã không làm hoá đơn tự nhảy. Với hạ tầng này, cột giá trong PR gần như không có việc để làm, và công cụ có sẵn còn không định giá được VPS và Cloudflare. Cái thật sự có thể làm hoá đơn nhảy là <em>việc chạy trong ứng dụng</em>: một biến bị quên khiến việc AI nền tự chạy mỗi sáng và tự tính tiền (đã xảy ra, và từ đó việc nền mặc định TẮT, có trần tiền theo ngày) — loại rủi ro đó nằm ngoài plan, cần chốt trong mã ứng dụng chứ không phải trong Terraform.</p>
<p>Cơ chế này bắt đầu đáng khi: (1) hạ tầng tính tiền <em>theo giờ/theo mức dùng</em> (cloud: máy theo giờ, đĩa, cổng NAT, đồng bộ nhiều môi trường), (2) nhiều người cùng sửa Terraform, nhất là người mới, (3) có ngân sách phải giữ (dự án của khách). Với đồ án nhóm SWP391 trên một tài khoản cloud có thẻ thật, ngay một bình luận "+36,00" cũng đủ cứu đồng đội khỏi bật nhầm một đĩa lớn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mọi PR hạ tầng có hai bản đính kèm:</strong> plan (cái gì đổi) và chi phí (đổi bao nhiêu tiền). Người review đọc cả hai.</li>
<li><strong>Ngưỡng do nhóm nền tảng giữ</strong>, nằm trong repo riêng hoặc trong công cụ (có CODEOWNERS); người mở PR không tự nâng ngưỡng cho PR của mình.</li>
<li><strong>Nhãn tag bắt buộc</strong> (đội, môi trường, dự án) để hoá đơn thật chia về đúng chủ — trước khi merge là ước tính, sau khi chạy là đối soát bằng hoá đơn thật.</li>
<li><strong>Ở dự án outsourcing</strong> (như FPT Software), khách thường có ngân sách cố định. Intern DevOps tuần đầu sẽ thấy bình luận chi phí trên PR của người khác, và việc đầu tiên là học đọc: dòng nào là chi phí nền, dòng nào có dấu theo mức dùng, mục nào "chưa định giá". Hỏi mentor "ngưỡng này ai đặt, ai gỡ được" là câu hỏi đúng.</li>
<li><strong>Hai tầng:</strong> ước tính trước merge (bài này) + cảnh báo ngân sách/phát hiện bất thường sau khi chạy (khoá cloud-aws và Cloud Architecture sẽ học kỹ).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Bình luận chi phí trên PR hoạt động thế nào?"</strong> Trả lời mẫu: công cụ đọc mã Terraform hoặc plan JSON của nhánh gốc và nhánh PR, tra giá từng tài nguyên trong bảng giá của nhà cung cấp, cộng theo tháng rồi ghi chênh lệch vào PR. Đào sâu: "Vì sao con số không khớp hoá đơn?" — vì ước tính chỉ thấy cấu hình + mức dùng đã khai, không thấy giảm giá, giá trị chưa biết, hay thứ chạy trên hạ tầng. <em>Lỗi hay gặp:</em> nói "chính xác từng đồng".</p>
<p><strong>2. (Fresher) "Tài nguyên tính tiền theo mức dùng, như bucket, ước tính thế nào?"</strong> Trả lời mẫu: giá không nằm trong cấu hình, nên phải khai mức dùng (tệp usage); không khai thì công cụ chỉ tính phần nền hoặc đánh dấu thiếu. Đào sâu: "Nếu mức dùng tăng mà mã không đổi?" — plan không đổi, ước tính "so với trước" cũng không đổi nếu hai bên dùng chung tệp khai; cần trần tổng và cảnh báo sau khi chạy. <em>Lỗi hay gặp:</em> tưởng mọi tiền đều có trong plan.</p>
<p><strong>3. (1–2 năm) "Làm sao chặn PR đắt mà không làm cả đội ghét?"</strong> Trả lời mẫu: dùng ngưỡng tuyệt đối + phần trăm + trần tổng; vượt thì "cần duyệt" chứ không "cấm"; đặt check là required và người duyệt nằm trong danh sách rõ ràng; cho ngoại lệ đi cửa chính. Đào sâu: "Vì sao cần cả tuyệt đối lẫn phần trăm?" — mỗi loại bỏ sót một cỡ hệ thống. <em>Lỗi hay gặp:</em> chỉ bình luận mà không đặt required check.</p>
<p><strong>4. (3+ năm) "Thiết kế quản lý chi phí cho 20 nhóm dùng chung nền tảng?"</strong> Trả lời mẫu: tag bắt buộc để phân bổ; ước tính trước merge trên mọi PR hạ tầng; ngân sách và cảnh báo bất thường ở tầng tài khoản; báo cáo định kỳ so ước tính với hoá đơn để biết độ lệch; chính sách ngoại lệ có hạn. Đào sâu: "Làm sao biết ước tính có tốt không?" — đo độ lệch giữa ước tính lúc merge và chi phí thật sau một tháng, theo từng loại tài nguyên. <em>Lỗi hay gặp:</em> chỉ có cổng trước merge, không có vòng đối soát.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng lab như phần "Chạy thử từng bước" và chạy kịch bản <code>s3-tang-dia</code>. Ghi lại ba con số: tổng trước, tổng sau, mã thoát.</li>
<li>Tự tạo kịch bản mới: đổi cỡ <code>db</code> từ <code>medium</code> sang <code>large</code>. Dự đoán trước bằng tay chênh lệch (gợi ý: 0,04 − 0,02 = 0,02/giờ), rồi chạy máy để đối chiếu.</li>
<li>Sửa <code>cost-policy.json</code>: hạ <code>max_increase_monthly</code> xuống 5. Chạy lại kịch bản "nâng web" — kết quả đổi thế nào, vì sao?</li>
<li>Xoá tạm tệp khai <code>--usage</code> khỏi lệnh. Chỉ ra dòng "CHƯA ĐỊNH GIÁ" và giải thích cho một người bạn vì sao cổng không cho qua.</li>
</ol><p><strong>Đạt khi:</strong> bạn nêu được một kịch bản có plan chỉ <code>~</code> mà tiền tăng nhiều hơn một kịch bản có dòng <code>+</code>, và chứng minh bằng output chạy thật của máy bạn (đĩa 40 → 400: +36,00 so với một worker mới: +9,30).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cost estimate (ước tính chi phí)</span><span class="v">Con số tiền/tháng suy ra từ cấu hình và bảng giá; không phải hoá đơn.</span></div>
<div class="kv"><span class="k">baseline cost (chi phí nền)</span><span class="v">Phần tiền tính được từ cấu hình, giả định máy chạy 730 giờ mỗi tháng.</span></div>
<div class="kv"><span class="k">usage-based cost (chi phí theo mức dùng)</span><span class="v">Phần tiền phụ thuộc lượng dùng (GB, số yêu cầu); phải khai riêng.</span></div>
<div class="kv"><span class="k">guardrail (chốt chặn)</span><span class="v">Ngưỡng chi phí chặn hoặc đòi duyệt PR khi vượt.</span></div>
<div class="kv"><span class="k">required status check (check bắt buộc)</span><span class="v">Phép kiểm GitHub đòi phải xanh mới cho merge; thiếu nó thì cổng chỉ là lời khuyên.</span></div>
<div class="kv"><span class="k">after_unknown (chưa biết sau khi apply)</span><span class="v">Trường trong plan JSON đánh dấu giá trị chỉ có sau apply.</span></div>
<div class="kv"><span class="k">FinOps (quản trị tài chính cloud)</span><span class="v">Thói quen đo, phân bổ và tối ưu tiền cloud; bài 10.5 chỉ là bước "trước merge".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Plan nói "đổi gì", không nói "tốn bao nhiêu" — cột giá trên PR đưa câu hỏi tiền bạc lên trước khi merge.</li>
<li>Máy định giá: đọc plan JSON, tra bảng giá, so trước/sau; chi phí nền (730 giờ) tách khỏi chi phí theo mức dùng (phải khai).</li>
<li>Một dòng <code>~</code> (như tăng đĩa) có thể đắt hơn nhiều dòng <code>+</code>; đừng đo PR bằng loại hành động.</li>
<li>"Chưa biết" không được thành 0; luôn in danh sách chưa định giá và cho cổng đòi người nhìn.</li>
<li>Cổng tốt có ba ngưỡng (tăng tuyệt đối, tăng phần trăm, trần tổng), "cần duyệt" thay vì "cấm", và check phải là bắt buộc.</li>
<li>Ước tính để bắt bất thường, không để đối soát; tiền từ phần mềm chạy trên hạ tầng (LLM…) nằm ngoài plan.</li>
</ul>
<p>📌 Nguồn đọc thêm:</p>
<a class="link-card" href="https://www.infracost.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">💲</span>
  <span class="lc-body"><span class="lc-title">Infracost — tài liệu chính thức</span><span class="lc-sub">Cài đặt, đăng nhập, quét Terraform/plan JSON; kiểm tên lệnh đúng phiên bản của bạn.</span></span>
</a>
<a class="link-card" href="https://www.infracost.io/docs/features/usage_based_resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Infracost — tài nguyên tính theo mức dùng</span><span class="lc-sub">Chi phí nền vs chi phí theo mức dùng, và tệp infracost-usage.yml.</span></span>
</a>
<a class="link-card" href="https://www.infracost.io/docs/faq/" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">Infracost — FAQ</span><span class="lc-sub">Nhà cung cấp được hỗ trợ và dữ liệu nào được gửi tới API giá.</span></span>
</a>
<a class="link-card" href="https://www.infracost.io/docs/infracost_cloud/guardrails/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Infracost — Guardrails</span><span class="lc-sub">Ngưỡng chi phí, chặn PR và đòi duyệt trước khi merge.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Terraform — định dạng JSON của plan</span><span class="lc-sub">Các trường before, after, after_unknown mà máy định giá đọc.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub — dùng Actions an toàn</span><span class="lc-sub">Vì sao pull_request_target + checkout mã PR là bẫy với secret.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — 🧪 Lab 10: One gate before apply — fmt, validate, plan, policy, cost|||10.6 — 🧪 Lab 10: Một cái cổng trước apply — fmt, validate, plan, policy, chi phí",
      slug: "iac-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Nối năm bài chương 10 thành một cổng kiểm chạy rẻ → đắt, chứng minh bằng mười ba kịch bản có kết luận mong đợi, rồi áp vào hạ tầng LabFlow ở Mốc dự án 10.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Chapter 10 lab + Course project milestone 10</span>
<h2>One gate in front of apply: five checks, thirteen scenarios, and proof that the gate blocks the right things</h2>
<p class="lead">Each of the five lessons in chapter 10 taught one checker. This lab wires them into ONE gate that runs from cheap to expensive, and then makes the gate prove itself: thirteen infrastructure changes, each with an expected verdict, and you must make all thirteen come out right. When you finish, you hold output showing that the gate blocks deleting a prod DNS record, opening SSH to the internet and an overpriced machine size, while still letting a harmless change through.</p>
<p><strong>You need:</strong> Terraform 1.5 or newer, Node 22+, Git, bash or zsh (on Windows use WSL2). The <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. Two optional tools for the hook part: <code>gitleaks</code> and <code>shellcheck</code>. No cloud account is needed, and no network after the tools are installed.</p>
<div class="callout warn"><p><strong>Three kinds of content in this lab.</strong> (1) <em>Really run</em> on the authoring machine (macOS arm64, Node 26.8.1, Terraform 1.5.7, gitleaks 8.30.1, shellcheck 0.11.0, actionlint 1.7.12): every block with output is a real run, copied verbatim. (2) <em>Simulated</em>: <code>terraform_data</code> (a built-in Terraform resource that creates nothing in any cloud) plays the DNS records, the server and the firewall; <code>policy.mjs</code> is a rule engine written in Node that reads the plan JSON and is <strong>not</strong> OPA/Conftest, tflint or Checkov. It keeps the idea of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a> (read the plan as JSON, return a list of violations) and leaves out Rego syntax, ready-made rule libraries and everything specific to a real provider. The price table in this lab is <em>lab units I made up</em>, not any vendor's prices. (3) <em>Not run</em>: real GitHub Actions, <code>terraform test</code> (needs Terraform 1.6 or newer; the authoring machine has 1.5.7), Checkov, tflint, Infracost, the real Cloudflare provider.</p></div>

<h3>Scenario: first week of the internship, one "harmless" PR</h3>
<p>This situation is made up. You just started as a DevOps intern. Your lead pastes this into the ticket:</p>
<blockquote><p>"Last week a PR deleted one prod DNS line. The diff showed a single red line, so it was approved in three minutes. Build a gate for the LabFlow infrastructure repo: every PR that touches infrastructure must pass it before anyone presses apply. Do not just write the gate. Prove it blocks what it should and does not block what it should not."</p></blockquote>
<p>Everyday picture: airport security. Nobody sends passengers straight to the body scanner. First the ticket is checked (cheap, fast, rejects many people), then the bags, and only then the steps that cost staff and time. An IaC gate works the same way: cheap work first, expensive work later, and one red check stops everything. There is one important difference. An airport never has to ask "does my scanner really detect knives?". Your gate does, and this lab spends its second half answering that question.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environments, and PEOPLE as a control</a>: a deploy step should sit behind a gate with a human approver. This lab does not repeat how to configure an environment. It builds the part that stands in front of the approver: a machine check that decides whether that person should be bothered at all.</p></div>
<table>
<thead><tr><th>Chapter 10 lesson</th><th>Check inside the gate</th><th>Where the lab uses it</th></tr></thead>
<tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1 Static checks</a></td><td>Check 1 <code>fmt</code>, check 2 <code>validate</code></td><td><code>gate.mjs</code>; the pre-commit hook</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">10.2 Testing</a></td><td>Check 3 <code>plan</code> (with <code>check</code>); and a test for the gate itself</td><td><code>suite.mjs</code>, <code>policy.test.mjs</code>, the "inject a bug into the gate" challenge</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3 Security scanning</a></td><td>Rules <code>SSH-WORLD</code>, <code>PROXY-PROD-A</code>; gitleaks in the hook</td><td><code>policy.mjs</code>; <code>hooks/pre-commit</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4 Policy as code</a></td><td>Check 4 <code>policy</code>: <code>PROD-NO-DELETE</code>, <code>SIZE-ALLOW</code>, exceptions with an expiry</td><td><code>policy.mjs</code>, <code>exceptions.json</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-chi-phi-pr">10.5 Cost on every PR</a></td><td>Rule <code>COST-BUDGET</code></td><td><code>policy.mjs</code> (the lab's assumed price table)</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">fmt</span><span class="lz-d">Is the file formatted? Takes a fraction of a second and removes sloppy mistakes.</span></div>
<div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">validate</span><span class="lz-d">Do references and types exist? It has not seen any variable value yet.</span></div>
<div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">plan + check</span><span class="lz-d">Now real values exist. Variable validation errors appear here. A check block only warns.</span></div>
<div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">policy</span><span class="lz-d">Read the plan JSON: deleting prod? SSH open? Too expensive? Is there a valid exception?</span></div>
<div class="lz-step"><span class="lz-k">After the gate</span><span class="lz-t">approver, apply</span><span class="lz-d">Only when the four checks before are green. Lessons 11.1 and 11.2 cover this part.</span></div>
</div>
<p>The pre-commit hook (gitleaks and <code>fmt</code>) is a side door next to your own machine, standing <em>before</em> this gate: a secret that slips into Git history is a secret that has leaked (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>), so it must be stopped at commit time and not wait for the PR.</p>

<h3>Requirements</h3>
<ol>
<li>Build the <code>labflow/</code> folder from the files in "Starter code". Run <code>node suite.mjs</code> and write down the summary line of the starter version.</li>
<li>Add the rule <code>SSH-WORLD</code> (port 22 open to <code>0.0.0.0/0</code> or <code>::/0</code>), run the suite again and note how many scenarios are right.</li>
<li>Add the rule <code>PROXY-PROD-A</code> (an A record with <code>env=prod</code> whose <code>proxied</code> is not <code>true</code>) and the rule <code>COST-BUDGET</code> (the sum of machine-size price after minus before is greater than <code>BUDGET_DELTA</code>).</li>
<li>Tighten the exceptions in <code>applyExceptions</code>: an exception with no reason (at least 10 characters), or no expiry date in <code>YYYY-MM-DD</code> form, or a date that does not exist (such as <code>2026-13-45</code> or <code>2026-02-31</code>), or already expired, is <strong>dropped</strong>, and the gate must print a warning that says why. An exception only waives the exact pair (rule, address) it names.</li>
<li><code>node suite.mjs</code> must print <code>13/13</code> scenarios as expected and exit with code 0.</li>
<li>Write <code>policy.test.mjs</code> run by <code>node --test</code>: each new rule (<code>SSH-WORLD</code>, <code>PROXY-PROD-A</code>, <code>COST-BUDGET</code>) has at least one "must block" case and one "must pass" case; exceptions get three more: expired (with a fixed "now"), a date that does not exist such as <code>2026-13-45</code>, and a missing reason. The reference version has 13 tests.</li>
<li>Install the pre-commit hook in a scratch Git repo. Prove two things with output: a clean commit passes, and a commit with a fake token is blocked. The fake token must be generated by code at run time and never pasted into any file of the repo.</li>
<li>Put the workflow <code>iac-gate.yml</code> in <code>.github/workflows/</code> (it runs <code>node --test</code> and <code>node suite.mjs</code> before <code>gate.mjs</code>), run <code>actionlint</code> until clean, and write two sentences saying what the gate in CI can <strong>not</strong> do yet compared with the gate on your machine.</li>
</ol>
<div class="callout ok"><p><strong>New to plan JSON?</strong> Before you do requirements 2–3, read the small section "Read this before gate.mjs" inside Starter code. It explains <code>terraform plan -out</code>, <code>terraform show -json</code> and why changing the machine size in this lab means "delete, then create". Once you understand those three things, you see why a rule only has to read <code>change.actions</code>.</p></div>

<h3>Starter code</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">main.tf · terraform.tfvars</span><span class="lz-v">A small LabFlow infrastructure: three DNS records, one server, two firewall rules. Everything is terraform_data.</span></div>
<div class="lz-layer"><span class="lz-k">gate.mjs</span><span class="lz-v">Runs the four checks in order; one red check stops it; exits 0 (pass) or 1 (blocked).</span></div>
<div class="lz-layer"><span class="lz-k">policy.mjs</span><span class="lz-v">Rules that read the plan JSON. The starter has only 2 rules and naive exception handling. This is the file you edit.</span></div>
<div class="lz-layer"><span class="lz-k">suite.mjs</span><span class="lz-v">Thirteen scenarios, each with an expected verdict. This is the lab's grader, and it is the test of the gate itself.</span></div>
<div class="lz-layer"><span class="lz-k">hooks/pre-commit · .github/workflows/iac-gate.yml</span><span class="lz-v">Two places to attach the gate to the path: your machine and the pull request.</span></div>
</div>
<p><strong><code>main.tf</code></strong>. Three details are worth a look: the <code>validation</code> of the <code>records</code> variable (rejects an unknown record type), the machine's <code>triggers_replace</code> (changing the size means rebuilding it, like many real providers), and the <code>check</code> block (an alarm, not a gate).</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  description = "Bản ghi DNS của LabFlow (terraform_data đóng vai cloudflare_record)"
  type = map(object({
    type    = string
    content = string
    proxied = bool
    env     = string
  }))

  validation {
    condition     = alltrue([for r in values(var.records) : contains(["A", "CNAME", "TXT"], r.type)])
    error_message = "type chỉ được là A, CNAME hoặc TXT."
  }
}

variable "vps_size" {
  description = "Cỡ máy chủ (tên do lab tự đặt)"
  type        = string
}

variable "vps_disk_gb" {
  type = number
}

variable "firewall_rules" {
  description = "Luật tường lửa: tên =&gt; cổng + dải IP được vào"
  type = map(object({
    port = number
    cidr = string
  }))
}

resource "terraform_data" "dns" {
  for_each = var.records
  input    = merge(each.value, { name = each.key })
}

resource "terraform_data" "vps" {
  # Giả lập loại tài nguyên mà đổi cỡ máy = dựng lại máy
  triggers_replace = [var.vps_size]
  input = {
    name    = "labflow-prod"
    size    = var.vps_size
    disk_gb = var.vps_disk_gb
    env     = "prod"
  }
}

resource "terraform_data" "firewall" {
  for_each = var.firewall_rules
  input = {
    name = each.key
    port = each.value.port
    cidr = each.value.cidr
    env  = "prod"
  }
}

# check = còi báo: sai thì CẢNH BÁO, không chặn apply
check "dia_du_lon" {
  assert {
    condition     = var.vps_disk_gb &gt;= 40
    error_message = "Đĩa dưới 40 GB: build ảnh Docker dễ đầy đĩa."
  }
}</code></pre>
<p><strong><code>terraform.tfvars</code></strong>. The addresses <code>192.0.2.x</code> and <code>203.0.113.x</code> are ranges reserved for documentation and belong to nobody. The size <code>vps-6gb</code> is inspired by the 6 GB VPS of cuongthai.com; the name is the lab's own.</p>
<pre><code class="language-hcl">records = {
  app     = { type = "A", content = "192.0.2.10", proxied = true, env = "prod" }
  api     = { type = "A", content = "192.0.2.10", proxied = true, env = "prod" }
  staging = { type = "A", content = "192.0.2.20", proxied = false, env = "staging" }
}

vps_size    = "vps-6gb"
vps_disk_gb = 80

firewall_rules = {
  ssh   = { port = 22, cidr = "203.0.113.7/32" }
  https = { port = 443, cidr = "0.0.0.0/0" }
}</code></pre>
<h4>Read this before <code>gate.mjs</code>: a saved plan, plan JSON, and why a size change is "delete, then create"</h4>
<p>The gate reads three things that earlier lessons only mention in passing. Here they are in one place:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">plan -out</span><span class="lz-d">Terraform works out the plan and saves it to a binary file. A person cannot read that file.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">show -json</span><span class="lz-d">Turns that file into JSON. Every resource that is touched is one element of the resource_changes array.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">rules read the JSON</span><span class="lz-d">policy.mjs asks for change.actions, change.before and change.after of each element.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">verdict</span><span class="lz-d">If any violation is left, the gate exits 1 and apply does not run.</span></div>
</div>
<ul>
<li><code>terraform plan -out=gate.tfplan</code> saves the plan to a file; <code>terraform show -json gate.tfplan</code> prints that file as machine-readable JSON. The gate and the rules read the <em>same</em> plan file, with no second calculation.</li>
<li><code>change.actions</code> is a <em>list</em>: <code>["create"]</code>, <code>["update"]</code>, <code>["delete"]</code>, <code>["no-op"]</code>, or <code>["delete","create"]</code>, which means <strong>replace</strong> (delete the old one, build a new one). <code>PROD-NO-DELETE</code> only asks "does the list contain <code>delete</code>?", so a real delete and a replacement both trigger it.</li>
<li>Why does a size change on <code>terraform_data.vps</code> replace it, while a disk change does not? <code>triggers_replace</code> is a list of "guard" values: when one value in it changes, Terraform does not edit in place but replaces the resource. Changing <code>input</code> (such as <code>disk_gb</code>) only edits in place. The lab uses this mechanism to imitate real providers, where many fields are also of the "change it and it must be rebuilt" kind.</li>
<li>Consequence for the lab: <em>every</em> machine-size change contains a <code>delete</code>, so every one triggers <code>PROD-NO-DELETE</code>. That is why the scenario <code>doi-co-may</code> expects both <code>PROD-NO-DELETE</code> and <code>COST-BUDGET</code>.</li>
</ul>
<p>A real excerpt from the authoring machine for two changes: disk 80 → 20, and machine size <code>vps-6gb</code> → <code>vps-16gb</code>. I trimmed it to the fields the rules need; the real plan JSON is much longer.</p>
<div class="out">$ terraform plan -out=pr.tfplan &amp;&amp; terraform show -json pr.tfplan   # đổi đĩa 80 → 20, trích terraform_data.vps
{
  "address": "terraform_data.vps",
  "change": {
    "actions": [
      "update"
    ],
    "before": {
      "input": {
        "size": "vps-6gb",
        "disk_gb": 80
      }
    },
    "after": {
      "input": {
        "size": "vps-6gb",
        "disk_gb": 20
      }
    }
  }
}

$ terraform plan -out=pr.tfplan &amp;&amp; terraform show -json pr.tfplan   # đổi cỡ máy vps-6gb → vps-16gb, trích terraform_data.vps
{
  "address": "terraform_data.vps",
  "change": {
    "actions": [
      "delete",
      "create"
    ],
    "before": {
      "input": {
        "size": "vps-6gb",
        "disk_gb": 80
      }
    },
    "after": {
      "input": {
        "size": "vps-16gb",
        "disk_gb": 80
      }
    }
  },
  "action_reason": "replace_because_cannot_update"
}</div>
<p>The disk change gives <code>actions</code> a single element <code>["update"]</code>. The size change gives <code>["delete","create"]</code>, plus a field <code>action_reason</code> that sits <em>beside</em> <code>change</code> (not inside it): <code>replace_because_cannot_update</code>, meaning "it must be replaced because it cannot be updated in place". Seeing <code>delete</code> in the list is enough for the rule to block.</p>
<p><strong><code>gate.mjs</code></strong>. Read three places closely: the order of the four checks; <code>check</code> only prints <code>WARN</code> and moves on; and the policy runs on <code>terraform show -json</code> of exactly the plan file just saved.</p>
<pre><code class="language-javascript">// gate.mjs — cổng kiểm TRƯỚC khi apply. Dùng: node gate.mjs [thư-mục-cấu-hình]
// Thứ tự rẻ → đắt: fmt → validate → plan (+ check) → policy trên plan JSON. Một bước đỏ là dừng.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { evaluate } from './policy.mjs';

const dir = process.argv[2] ?? '.';
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const tf = (sub, ...args) =&gt; spawnSync('terraform', [sub, '-no-color', ...args], { cwd: dir, env, encoding: 'utf8' });
const dong = (nhan, ok, ghiChu = '') =&gt; console.log(&#96;[&#36;{ok}] &#36;{nhan.padEnd(9)} &#36;{ghiChu}&#96;);
const ketThuc = (ok) =&gt; { console.log(ok ? '→ KẾT QUẢ: ĐƯỢC PHÉP APPLY' : '→ KẾT QUẢ: CHẶN — không apply'); process.exit(ok ? 0 : 1); };
const dongDau = (s) =&gt; (s.split('&#92;n').find((l) =&gt; l.trim().startsWith('Error:')) ?? s.split('&#92;n')[0]).trim();
// Lấy dòng lời nhắn (error_message) nằm ngay sau khung "│ …" của Terraform
const loiNhan = (s) =&gt; {
  const l = s.split('&#92;n'); let i = l.map((x) =&gt; x.trim().startsWith('│')).lastIndexOf(true);
  while (i &gt;= 0 &amp;&amp; ++i &lt; l.length) if (l[i].trim()) return l[i].trim();
  return '';
};

// 1. fmt: tệp sai định dạng thì exit code 3
const fmt = tf('fmt', '-check', '-diff');
if (fmt.status !== 0) { dong('fmt', 'FAIL', 'terraform fmt -check thấy tệp sai định dạng'); console.log(fmt.stdout.trimEnd()); ketThuc(false); }
dong('fmt', 'PASS', 'terraform fmt -check');

// 2. validate (cần init; với terraform_data không tải gì)
tf('init', '-input=false');
const val = tf('validate');
if (val.status !== 0) { dong('validate', 'FAIL', dongDau(val.stdout + val.stderr)); ketThuc(false); }
dong('validate', 'PASS', 'terraform validate');

// 3. plan lưu ra tệp; check block chỉ cảnh báo
const plan = tf('plan', '-input=false', '-out=gate.tfplan');
const text = plan.stdout + plan.stderr;
if (plan.status !== 0) { dong('plan', 'FAIL', &#96;&#36;{dongDau(text)} — &#36;{loiNhan(text)}&#96;); ketThuc(false); }
const demAction = { create: 0, update: 0, delete: 0 };
const json = JSON.parse(tf('show', '-json', 'gate.tfplan').stdout);
for (const rc of json.resource_changes ?? []) for (const a of ['create', 'update', 'delete']) if (rc.change.actions.includes(a)) demAction[a]++;
dong('plan', 'PASS', &#96;&#36;{demAction.create} thêm, &#36;{demAction.update} sửa, &#36;{demAction.delete} xoá&#96;);
// check block: plan JSON có mảng "checks"; status "fail" chỉ là cảnh báo
for (const c of json.checks ?? []) {
  if (c.status === 'fail') dong('check', 'WARN', &#96;&#36;{c.address.to_display}: &#36;{c.instances?.[0]?.problems?.[0]?.message ?? ''}  (cảnh báo, không chặn)&#96;);
}

// 4. policy trên plan JSON
const ngoaiLe = existsSync(&#96;&#36;{dir}/exceptions.json&#96;) ? JSON.parse(readFileSync(&#96;&#36;{dir}/exceptions.json&#96;, 'utf8')) : [];
const kq = evaluate(json, ngoaiLe);
for (const b of kq.badExceptions) console.log(&#96;[WARN] ngoai-le  &#36;{b}&#96;);
for (const v of kq.excepted) console.log(&#96;[MIEN] &#36;{v.rule.padEnd(14)} &#36;{v.address} — ngoại lệ: &#36;{v.reason}&#96;);
for (const v of kq.violations) console.log(&#96;[FAIL] &#36;{v.rule.padEnd(14)} &#36;{v.address} — &#36;{v.msg}&#96;);
dong('policy', kq.violations.length ? 'FAIL' : 'PASS', &#96;&#36;{kq.ruleCount} luật, &#36;{kq.violations.length} vi phạm, &#36;{kq.excepted.length} được miễn&#96;);
ketThuc(kq.violations.length === 0);</code></pre>
<p><strong><code>policy.mjs</code></strong>, starter version. It has two working rules and four <code>TODO</code> items for you. Note the naive <code>applyExceptions</code>: it waives any exception that matches a rule name and an address, with no question about a reason or an expiry.</p>
<pre><code class="language-javascript">// policy.mjs — BẢN KHỞI ĐẦU: mới có 2 luật; việc của bạn là thêm 3 luật còn lại (TODO 1–3) và siết ngoại lệ (TODO 4)
// MÔ PHỎNG (không phải OPA/Conftest thật): cùng ý tưởng "đọc plan JSON, trả về danh sách vi phạm".

export const SIZE_ALLOW = ['vps-2gb', 'vps-6gb', 'vps-16gb'];
// Bảng giá DO LAB TỰ ĐẶT (đơn vị lab, không phải tiền thật). Bài 10.5 dùng Infracost để lấy giá thật.
export const PRICE = { 'vps-2gb': 2, 'vps-6gb': 5, 'vps-16gb': 12, 'vps-64gb': 40 };
export const BUDGET_DELTA = 5;

const hasAction = (rc, a) =&gt; rc.change.actions.includes(a);

function ruleProdNoDelete(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    if (hasAction(rc, 'delete') &amp;&amp; rc.change.before?.input?.env === 'prod')
      out.push({ rule: 'PROD-NO-DELETE', address: rc.address, msg: 'xoá/dựng lại tài nguyên env=prod' });
  }
  return out;
}

function ruleSizeAllow(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    const size = rc.change.after?.input?.size;
    if (size !== undefined &amp;&amp; !SIZE_ALLOW.includes(size))
      out.push({ rule: 'SIZE-ALLOW', address: rc.address, msg: &#96;cỡ máy "&#36;{size}" không nằm trong danh sách cho phép&#96; });
  }
  return out;
}

// TODO 1: ruleProxyProdA   — bản ghi A, env=prod, mà proxied !== true
// TODO 2: ruleSshWorld     — port 22 với cidr 0.0.0.0/0 hoặc ::/0
// TODO 3: ruleCostBudget   — tổng (giá sau - giá trước) của cỡ máy &gt; BUDGET_DELTA
export const RULES = [ruleProdNoDelete, ruleSizeAllow];

// Bản NGÂY THƠ: ngoại lệ nào khớp rule + address là được miễn, không hỏi lý do, không hỏi hạn.
// TODO 4: bắt buộc reason (&gt;= 10 ký tự) và expires (YYYY-MM-DD, là ngày CÓ THẬT, chưa qua hạn) như bản lời giải.
export function applyExceptions(violations, exceptions) {
  const con = [], duocMien = [];
  for (const v of violations) {
    const e = exceptions.find((x) =&gt; x.rule === v.rule &amp;&amp; x.address === v.address);
    if (e) duocMien.push({ ...v, reason: e.reason ?? '(không ghi)' }); else con.push(v);
  }
  return { violations: con, excepted: duocMien, badExceptions: [] };
}

export function evaluate(plan, exceptions = [], now = new Date()) {
  const all = RULES.flatMap((r) =&gt; r(plan));
  return { ...applyExceptions(all, exceptions), ruleCount: RULES.length };
}</code></pre>
<p><strong><code>suite.mjs</code></strong>. Each scenario is a text replacement in <code>terraform.tfvars</code> (or an extra file, or an <code>exceptions.json</code>) together with <code>expect</code>: must the gate block, and by which rules. The suite builds the base infrastructure once in the operating system's temp folder, then for every scenario copies the base, edits it and runs <code>gate.mjs</code>. Read the <code>expect</code> of each line before you run it: it is the specification you are programming against.</p>
<pre><code class="language-javascript">// suite.mjs — bộ test hồi quy cho CỔNG: mỗi kịch bản = một thay đổi + kết luận mong đợi.
// Dùng: node suite.mjs            chạy cả bộ, in bảng đúng/sai
//       node suite.mjs xoa-prod   in toàn bộ output của gate cho một kịch bản
import { spawnSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = path.dirname(fileURLToPath(import.meta.url));
const tmp = process.env.SUITE_TMP ?? path.join(tmpdir(), 'labflow-suite');
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const bo = (src) =&gt; !/(&#92;.terraform|terraform&#92;.tfstate|gate&#92;.tfplan|exceptions&#92;.json)/.test(src);
const SSH = ['ssh   = { port = 22, cidr = "203.0.113.7/32" }', 'ssh   = { port = 22, cidr = "0.0.0.0/0" }'];
const THEM = (dong) =&gt; ['staging = {', &#96;&#36;{dong}&#92;n  staging = {&#96;];
const NGOAI_LE = (reason, expires) =&gt; [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]', reason, expires }];

// expect: chan = cổng phải chặn?  rules = tập luật/bước phải báo FAIL
export const KICH_BAN = [
  { ten: 'them-ban-ghi', thay: [THEM('docs    = { type = "CNAME", content = "app.example.test", proxied = false, env = "staging" }')], expect: { chan: false, rules: [] } },
  { ten: 'fmt-sai', tep: { 'extra.tf': 'locals {&#92;nghi_chu   =   "thụt lề sai"&#92;n  x = 1&#92;n}&#92;n' }, expect: { chan: true, rules: ['fmt'] } },
  { ten: 'type-sai', thay: [THEM('docs    = { type = "MX", content = "mail.example.test", proxied = false, env = "staging" }')], expect: { chan: true, rules: ['plan'] } },
  { ten: 'dia-nho', thay: [['vps_disk_gb = 80', 'vps_disk_gb = 20']], expect: { chan: false, rules: [] } },
  { ten: 'xoa-prod', thay: [['  api     = { type = "A", content = "192.0.2.10", proxied = true, env = "prod" }&#92;n', '']], expect: { chan: true, rules: ['PROD-NO-DELETE'] } },
  { ten: 'doi-co-may', thay: [['"vps-6gb"', '"vps-16gb"']], expect: { chan: true, rules: ['PROD-NO-DELETE', 'COST-BUDGET'] } },
  { ten: 'co-may-la', thay: [['"vps-6gb"', '"vps-64gb"']], expect: { chan: true, rules: ['PROD-NO-DELETE', 'SIZE-ALLOW', 'COST-BUDGET'] } },
  { ten: 'ssh-mo', thay: [SSH], expect: { chan: true, rules: ['SSH-WORLD'] } },
  { ten: 'dns-khong-proxy', thay: [['app     = { type = "A", content = "192.0.2.10", proxied = true', 'app     = { type = "A", content = "192.0.2.10", proxied = false']], expect: { chan: true, rules: ['PROXY-PROD-A'] } },
  { ten: 'ngoai-le-day-du', thay: [SSH], ngoaiLe: NGOAI_LE('mở 30 phút để thử từ mạng ký túc xá, ticket LAB-10', '2027-06-30'), expect: { chan: false, rules: [] } },
  { ten: 'ngoai-le-tron', thay: [SSH], ngoaiLe: [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]' }], expect: { chan: true, rules: ['SSH-WORLD'] } },
  { ten: 'ngoai-le-het-han', thay: [SSH], ngoaiLe: NGOAI_LE('mở tạm để thử từ mạng ký túc xá', '2026-01-31'), expect: { chan: true, rules: ['SSH-WORLD'] } },
  { ten: 'doi-co-may-ngoai-le', thay: [['"vps-6gb"', '"vps-16gb"']], ngoaiLe: [{ rule: 'PROD-NO-DELETE', address: 'terraform_data.vps', reason: 'nâng RAM đã duyệt, có bản sao lưu trước', expires: '2027-06-30' }], expect: { chan: true, rules: ['COST-BUDGET'] } },
];

function sao(tu, den) { rmSync(den, { recursive: true, force: true }); mkdirSync(path.dirname(den), { recursive: true }); cpSync(tu, den, { recursive: true, filter: bo }); }

function chayKichBan(nen, kb) {
  const d = path.join(tmp, 'kb-' + kb.ten);
  cpSync(nen, d, { recursive: true, force: true, filter: (s) =&gt; !/gate&#92;.tfplan/.test(s) });
  let tv = readFileSync(path.join(d, 'terraform.tfvars'), 'utf8');
  for (const [a, b] of kb.thay ?? []) { if (!tv.includes(a)) throw new Error(&#96;không thấy "&#36;{a}" trong terraform.tfvars&#96;); tv = tv.replace(a, b); }
  writeFileSync(path.join(d, 'terraform.tfvars'), tv);
  for (const [t, nd] of Object.entries(kb.tep ?? {})) writeFileSync(path.join(d, t), nd);
  if (kb.ngoaiLe) writeFileSync(path.join(d, 'exceptions.json'), JSON.stringify(kb.ngoaiLe, null, 2));
  const r = spawnSync(process.execPath, ['gate.mjs', '.'], { cwd: d, env, encoding: 'utf8' });
  const out = r.stdout + r.stderr;
  const rules = [...out.matchAll(/^&#92;[FAIL&#92;] (&#92;S+)/gm)].map((m) =&gt; m[1]).filter((x) =&gt; x !== 'policy');
  return { out, chan: r.status !== 0, rules: [...new Set(rules)] };
}

const nen = path.join(tmp, 'nen');
sao(goc, nen); // bản sao sạch của chính thư mục này, rồi dựng hạ tầng nền
spawnSync('terraform', ['init', '-no-color', '-input=false'], { cwd: nen, env });
const ap = spawnSync('terraform', ['apply', '-no-color', '-auto-approve', '-input=false'], { cwd: nen, env, encoding: 'utf8' });
if (ap.status !== 0) { console.error(ap.stdout + ap.stderr); process.exit(2); }

const chon = process.argv[2];
if (chon) {
  const kb = KICH_BAN.find((k) =&gt; k.ten === chon);
  if (!kb) { console.error('không có kịch bản ' + chon + '. Có: ' + KICH_BAN.map((k) =&gt; k.ten).join(', ')); process.exit(2); }
  process.stdout.write(chayKichBan(nen, kb).out);
  process.exit(0);
}

let dung = 0;
const tom = (c, r) =&gt; &#96;&#36;{c ? 'CHẶN' : 'CHO QUA'}&#36;{r.length ? ' [' + r.join(', ') + ']' : ''}&#96;;
for (const kb of KICH_BAN) {
  const got = chayKichBan(nen, kb);
  const e = kb.expect;
  const khop = got.chan === e.chan &amp;&amp; [...e.rules].sort().join() === [...got.rules].sort().join();
  if (khop) dung++;
  console.log(&#96;&#36;{khop ? '✔' : '✘'} &#36;{kb.ten.padEnd(20)} &#36;{khop ? tom(got.chan, got.rules) : &#96;mong &#36;{tom(e.chan, e.rules)}, gate cho &#36;{tom(got.chan, got.rules)}&#96;}&#96;);
}
console.log(&#96;&#92;n&#36;{dung}/&#36;{KICH_BAN.length} kịch bản đúng kỳ vọng&#96;);
process.exit(dung === KICH_BAN.length ? 0 : 1);</code></pre>
<p>Build the folder and try it before changing anything. The first commands only let you see the base infrastructure really get created; the suite builds its own copy.</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/ch10/labflow &amp;&amp; cd ~/iac-lab/ch10/labflow
# copy main.tf, terraform.tfvars, gate.mjs, policy.mjs, suite.mjs here
terraform fmt -check &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve
terraform state list</code></pre>
<p>On the authoring machine (I ran this in a temp folder). A clean <code>terraform fmt -check</code> prints nothing, so the script adds a line <code>exit 0</code> to show it exited 0; for <code>apply</code> I copied only the last line:</p>
<div class="out">$ terraform fmt -check
exit 0
$ terraform apply -auto-approve  (dòng cuối)
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.dns["api"]
terraform_data.dns["app"]
terraform_data.dns["staging"]
terraform_data.firewall["https"]
terraform_data.firewall["ssh"]
terraform_data.vps</div>
<p>Six resources and not one policy line yet. That is the "house" in a clean state. Now run the whole set of scenarios with the starter <code>policy.mjs</code>:</p>
<pre><code class="language-bash">node suite.mjs</code></pre>
<div class="out">$ node suite.mjs
✔ them-ban-ghi         CHO QUA
✔ fmt-sai              CHẶN [fmt]
✔ type-sai             CHẶN [plan]
✔ dia-nho              CHO QUA
✔ xoa-prod             CHẶN [PROD-NO-DELETE]
✘ doi-co-may           mong CHẶN [PROD-NO-DELETE, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE]
✘ co-may-la            mong CHẶN [PROD-NO-DELETE, SIZE-ALLOW, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE, SIZE-ALLOW]
✘ ssh-mo               mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ dns-khong-proxy      mong CHẶN [PROXY-PROD-A], gate cho CHO QUA
✔ ngoai-le-day-du      CHO QUA
✘ ngoai-le-tron        mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ ngoai-le-het-han     mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ doi-co-may-ngoai-le  mong CHẶN [COST-BUDGET], gate cho CHO QUA

6/13 kịch bản đúng kỳ vọng</div>
<p>The last line is your starting point. Read three things before you do anything:</p>
<ul>
<li><code>fmt-sai</code> and <code>type-sai</code> are blocked although you have written no rule yet: that is the work of check 1 and check 3, no policy needed.</li>
<li><code>xoa-prod</code> is already right thanks to the ready-made rule <code>PROD-NO-DELETE</code>.</li>
<li><code>ngoai-le-day-du</code> has a ✔ but is <strong>right by accident</strong>: the starter has no SSH rule, so there is nothing to waive. This green mark will not break when you add rules, but its meaning changes completely: from then on it proves the exception mechanism works.</li>
</ul>
<p>Look at one failing scenario in detail (<code>node suite.mjs ssh-mo</code>). This is the behaviour you must fix: SSH is open to the whole internet and the gate says "allowed to apply".</p>
<div class="out">$ node suite.mjs ssh-mo
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      0 thêm, 1 sửa, 0 xoá
[PASS] policy    2 luật, 0 vi phạm, 0 được miễn
→ KẾT QUẢ: ĐƯỢC PHÉP APPLY</div>

<h3>Five rules: what each one reports</h3>
<p>The suite compares the <em>names</em> of the rules that report FAIL, so use exactly these names. The first two already exist.</p>
<table>
<thead><tr><th>Rule name</th><th>Blocks when</th><th>Where the idea comes from</th></tr></thead>
<tbody>
<tr><td><code>PROD-NO-DELETE</code></td><td>The resource's actions include <code>delete</code> (a real delete, or a rebuild <code>delete,create</code>) and <code>before.input.env</code> is <code>prod</code></td><td>Lesson 10.4</td></tr>
<tr><td><code>SIZE-ALLOW</code></td><td><code>after.input.size</code> is not in <code>SIZE_ALLOW</code></td><td>Lesson 10.4</td></tr>
<tr><td><code>PROXY-PROD-A</code></td><td><code>after.input</code> is a record with <code>type = "A"</code>, <code>env = "prod"</code> and <code>proxied</code> is not <code>true</code></td><td>Lesson 10.3 (common misconfigurations)</td></tr>
<tr><td><code>SSH-WORLD</code></td><td><code>after.input.port</code> is 22 and <code>cidr</code> is <code>0.0.0.0/0</code> or <code>::/0</code></td><td>Lesson 10.3 (open ports)</td></tr>
<tr><td><code>COST-BUDGET</code></td><td>The sum over the plan of (price of the size after − price of the size before) is greater than <code>BUDGET_DELTA</code> (lab units)</td><td>Lesson 10.5</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>Why rules sit on the plan and not on the source code.</strong> The source says "what I want"; the plan says "what Terraform is about to do to what exists". Only the plan shows a <code>delete</code> caused by removing a key from a map, or by a changed <code>triggers_replace</code>. With a real provider the fields are <code>after.type</code> and <code>after.proxied</code> instead of <code>after.input.*</code>; lesson 10.4, the section "The same idea with a real provider", shows how to translate.</p></div>

<h3>Hints in three levels</h3>
<p>Wait 15 minutes of being stuck before reading level 1. Each level is more concrete than the one before.</p>
<h4>Level 1 — direction of thought</h4>
<ul>
<li>Run <code>node suite.mjs scenario-name</code> for one ✘ line and read the gate output: does the plan say "update" or "delete"? Should your rule look at <code>before</code> or <code>after</code>?</li>
<li>A resource being <em>deleted</em> has no <code>after</code> (it is <code>null</code>). Which rule must be careful about that?</li>
<li>An exception is a door. Ask: can someone add a line to <code>exceptions.json</code> without anyone knowing why?</li>
</ul>
<h4>Level 2 — tools to use</h4>
<ul>
<li>Each rule is a function <code>(plan) =&gt; array of violations</code> that walks <code>plan.resource_changes</code>. Copy <code>ruleSizeAllow</code> as a template.</li>
<li>Remember to add the function to the <code>RULES</code> array. Forgetting this is the most common mistake: the rule exists but never runs.</li>
<li>Cost: use the <code>PRICE</code> table. For a resource with <code>before</code>, subtract the price; with <code>after</code>, add the price. Add up the whole plan once.</li>
<li>Expiry date: compare <code>new Date(e.expires + 'T23:59:59Z')</code> with <code>now</code> (a parameter of <code>evaluate</code>, so tests can replace "now"). Watch out for two dates that "match the pattern but are wrong on the calendar": <code>2026-13-45</code> gives <code>Invalid Date</code>, and any comparison with <code>Invalid Date</code> is <code>false</code>, so the exception never expires; <code>2026-02-31</code> is rolled over by JavaScript into 3 March. Check <code>Number.isNaN(d.getTime())</code>, and check that <code>d.toISOString().slice(0, 10)</code> equals the original string.</li>
</ul>
<h4>Level 3 — close to the solution</h4>
<ul>
<li><code>PROXY-PROD-A</code>: take <code>const a = rc.change.after?.input</code>, then test <code>a?.type === 'A' &amp;&amp; a.env === 'prod' &amp;&amp; a.proxied !== true</code>. Use <code>!== true</code> and not <code>=== false</code>, so a missing value is caught as well.</li>
<li><code>applyExceptions</code>: split the exception list into two groups (valid, and dropped with a reason), then waive using only the valid group. Also return <code>badExceptions</code> so the gate prints <code>WARN</code>.</li>
<li>You added all three rules and the suite is still red on <code>ngoai-le-tron</code>? Almost surely you have not yet changed <code>applyExceptions</code>: the signature in the solution takes an extra parameter <code>now</code>.</li>
</ul>

<h3>Step by step, with evidence</h3>
<h4>Step A — add exactly one rule and watch the number move</h4>
<p>Add <code>ruleSshWorld</code> (see the solution if needed) to <code>policy.mjs</code>, put its name in <code>RULES</code>, and run again. On the authoring machine, exactly that action:</p>
<div class="out">$ node suite.mjs   (sau khi thêm ruleSshWorld vào RULES)
✔ them-ban-ghi         CHO QUA
✔ fmt-sai              CHẶN [fmt]
✔ type-sai             CHẶN [plan]
✔ dia-nho              CHO QUA
✔ xoa-prod             CHẶN [PROD-NO-DELETE]
✘ doi-co-may           mong CHẶN [PROD-NO-DELETE, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE]
✘ co-may-la            mong CHẶN [PROD-NO-DELETE, SIZE-ALLOW, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE, SIZE-ALLOW]
✔ ssh-mo               CHẶN [SSH-WORLD]
✘ dns-khong-proxy      mong CHẶN [PROXY-PROD-A], gate cho CHO QUA
✔ ngoai-le-day-du      CHO QUA
✘ ngoai-le-tron        mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ ngoai-le-het-han     mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ doi-co-may-ngoai-le  mong CHẶN [COST-BUDGET], gate cho CHO QUA

7/13 kịch bản đúng kỳ vọng</div>
<p>From 6 to 7: <code>ssh-mo</code> is no longer red. Four ✘ lines related to <code>COST-BUDGET</code> and <code>PROXY-PROD-A</code> remain, and the two exception lines are still wrong because <code>applyExceptions</code> is not tightened yet. This is how you really work with a rule set: add <em>one</em> thing, run the <em>whole</em> set, read the number.</p>
<h4>Step B — the other three rules and strict exceptions</h4>
<p>Continue following the rule table. After each rule run the related scenario to see the wording the gate prints. For example, switching to the size <code>vps-64gb</code> (not in the allowed list, and very expensive) triggers <em>three</em> rules at once:</p>
<div class="out">$ node suite.mjs co-may-la
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      1 thêm, 0 sửa, 1 xoá
[FAIL] PROD-NO-DELETE terraform_data.vps — xoá/dựng lại tài nguyên env=prod
[FAIL] SIZE-ALLOW     terraform_data.vps — cỡ máy "vps-64gb" không nằm trong danh sách cho phép
[FAIL] COST-BUDGET    (cả plan) — chi phí tháng tăng 35 đơn vị lab, trần là 5
[FAIL] policy    5 luật, 3 vi phạm, 0 được miễn
→ KẾT QUẢ: CHẶN — không apply</div>
<p>Each rule says exactly its own thing. The gate does not stop at the first red rule, because the person fixing the PR wants to know <em>everything</em> that is wrong in one go, not fix one item and push three times.</p>
<h4>Step C — an exception stops being a hole</h4>
<p>An exception with no reason is just the sentence "trust me". The solution drops it and says why:</p>
<div class="out">$ node suite.mjs ngoai-le-tron
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      0 thêm, 1 sửa, 0 xoá
[WARN] ngoai-le  ngoại lệ SSH-WORLD @ terraform_data.firewall["ssh"] bị bỏ: thiếu lý do (&gt;= 10 ký tự), thiếu ngày hết hạn YYYY-MM-DD
[FAIL] SSH-WORLD      terraform_data.firewall["ssh"] — cổng 22 mở cho cả internet
[FAIL] policy    5 luật, 1 vi phạm, 0 được miễn
→ KẾT QUẢ: CHẶN — không apply</div>
<p>And an exception only waives the rule it names. Moving to <code>vps-16gb</code> needs <code>PROD-NO-DELETE</code> waived (the machine is rebuilt), but the cost increase above the ceiling must still be blocked, because nobody asked to waive that:</p>
<div class="out">$ node suite.mjs doi-co-may-ngoai-le
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      1 thêm, 0 sửa, 1 xoá
[MIEN] PROD-NO-DELETE terraform_data.vps — ngoại lệ: nâng RAM đã duyệt, có bản sao lưu trước
[FAIL] COST-BUDGET    (cả plan) — chi phí tháng tăng 7 đơn vị lab, trần là 5
[FAIL] policy    5 luật, 1 vi phạm, 1 được miễn
→ KẾT QUẢ: CHẶN — không apply</div>
<h4>Step D — two checks that need no policy</h4>
<p>These two scenarios are already right from the starter version, but they teach two things that people often mix up. One: <code>validate</code> is green and <code>plan</code> is red.</p>
<div class="out">$ node suite.mjs type-sai
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[FAIL] plan      Error: Invalid value for variable — type chỉ được là A, CNAME hoặc TXT.
→ KẾT QUẢ: CHẶN — không apply</div>
<p>Two: <code>check</code> does not block. A 20 GB disk turns the <code>check</code> block red, the gate prints <code>WARN</code> and still lets the change through (<code>dia-nho</code> must be "pass" in the suite):</p>
<div class="out">$ node suite.mjs dia-nho
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      0 thêm, 1 sửa, 0 xoá
[WARN] check     check.dia_du_lon: Đĩa dưới 40 GB: build ảnh Docker dễ đầy đĩa.  (cảnh báo, không chặn)
[PASS] policy    5 luật, 0 vi phạm, 0 được miễn
→ KẾT QUẢ: ĐƯỢC PHÉP APPLY</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "validate is green" does not mean your variables are right.</strong> In the output above, <code>terraform validate</code> reports PASS for a configuration with a record of type <code>MX</code>, and only then does <code>plan</code> reject it. The reason: <code>validate</code> checks the configuration without variable values; a variable's <code>validation</code> block only runs once real values exist, that is, at <code>plan</code>. How to avoid it: never stop the pipeline at <code>validate</code>, and put <code>plan</code> in front of every step you call "checked".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a ✔ does not say your rule is right.</strong> <code>ngoai-le-day-du</code> is green from the starter version, but only because the SSH rule does not exist yet. A test that is green because <em>there is nothing to check</em> is more dangerous than a red one, since it makes you stop looking. How to avoid it: pair every "pass" case with a "block" case for the same thing (here <code>ngoai-le-tron</code>), so a rule that falls out of <code>RULES</code> turns at least one line red.</p></div>

<h3>Attach the gate in two places: hook and pull request</h3>
<p>A gate that runs by hand only works when people remember. The two cheapest ways to attach it:</p>
<p><strong>1. The pre-commit hook</strong> (runs right before Git creates a commit) with <code>terraform fmt</code> and gitleaks. Install it by copying to <code>.git/hooks/pre-commit</code> and running <code>chmod +x</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cài: cp hooks/pre-commit .git/hooks/pre-commit &amp;&amp; chmod +x .git/hooks/pre-commit
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

echo "pre-commit: terraform fmt -check"
terraform fmt -check -recursive -no-color

echo "pre-commit: gitleaks (chỉ quét phần đã git add)"
gitleaks git --pre-commit --staged --redact --verbose --no-banner --no-color</code></pre>
<p>To repeat it on your machine, save the hook as <code>labflow/hooks/pre-commit</code>, then use a throwaway repository:</p>
<pre><code class="language-bash">cd ~/iac-lab/ch10 &amp;&amp; git init -q thu-hook &amp;&amp; cd thu-hook
cp ../labflow/main.tf ../labflow/terraform.tfvars .
cp ../labflow/hooks/pre-commit .git/hooks/pre-commit &amp;&amp; chmod +x .git/hooks/pre-commit
git add main.tf terraform.tfvars &amp;&amp; git commit -m "ha tang LabFlow ban dau"
node -e "const c=require('node:crypto');require('node:fs').writeFileSync('secrets.auto.tfvars','cloudflare_api_token = \\"'+['gh','p_'].join('')+c.randomBytes(18).toString('hex')+'\\"\\n')"
git add secrets.auto.tfvars &amp;&amp; git commit -m "them token (lo tay)"   # must be blocked
cd .. &amp;&amp; rm -rf thu-hook</code></pre>
<p>Authoring machine: I built a scratch Git repo, installed this hook, made one clean commit, then tried to commit a file <code>secrets.auto.tfvars</code> holding a fake token. The fake token is <em>assembled at run time</em> from two string pieces and 36 random characters, so no whole token string exists in the code of this lesson; gitleaks ran with <code>--redact</code> so it does not print the token either. Entropy is a measure of how random the string looks and changes on every run.</p>
<div class="out">$ git commit -m "ha tang LabFlow ban dau"
[master (root-commit) 1981eba] ha tang LabFlow ban dau
 2 files changed, 82 insertions(+)
 create mode 100644 main.tf
 create mode 100644 terraform.tfvars
pre-commit: terraform fmt -check
pre-commit: gitleaks (chỉ quét phần đã git add)
12:30PM INF 0 commits scanned.
12:30PM INF scanned ~2002 bytes (2 KB) in 25.4ms
12:30PM INF no leaks found

$ git commit -m "them token (lo tay)"
pre-commit: terraform fmt -check
pre-commit: gitleaks (chỉ quét phần đã git add)
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.784184
File:        secrets.auto.tfvars
Line:        1
Fingerprint: secrets.auto.tfvars:github-pat:1

Finding:     cloudflare_api_token = "REDACTED"
Secret:      REDACTED
RuleID:      cloudflare-api-key
Entropy:     4.784184
File:        secrets.auto.tfvars
Line:        1
Fingerprint: secrets.auto.tfvars:cloudflare-api-key:1

12:30PM INF 0 commits scanned.
12:30PM INF scanned ~66 bytes (66 bytes) in 24.9ms
12:30PM WRN leaks found: 2

$ git log --oneline
1981eba ha tang LabFlow ban dau</div>
<p>The first commit passes, the second is blocked, and <code>git log</code> shows only one commit: the token never entered history. One small detail: gitleaks reports <em>two</em> rules for the same line (<code>github-pat</code> and <code>cloudflare-api-key</code>), because the fake string matches both patterns. A line reported several times is normal.</p>
<p><strong>2. A workflow on the pull request</strong>. Put this file at <code>.github/workflows/iac-gate.yml</code> of the repo (the <code>labflow/</code> folder sits directly under the repo root).</p>
<pre><code class="language-yaml">name: iac-gate

on:
  pull_request:
    paths:
      - "labflow/**"

permissions:
  contents: read

concurrency:
  group: iac-gate-&#36;{{ github.ref }}
  cancel-in-progress: true

jobs:
  gate:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    defaults:
      run:
        working-directory: labflow
    steps:
      - uses: actions/checkout@v4

      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      # Test cho CHÍNH cổng chạy trước: sửa luật mà làm hỏng luật khác thì đỏ ngay ở đây
      - name: Test đơn vị cho luật (policy.test.mjs)
        run: node --test policy.test.mjs

      - name: Bộ kịch bản có kết luận mong đợi (suite.mjs)
        run: node suite.mjs

      - name: Cổng kiểm (fmt, validate, plan, policy)
        run: node gate.mjs .</code></pre>
<p>The last three <code>node</code> commands of the job go from cheap to expensive, in the spirit of the gate: <code>node --test policy.test.mjs</code> takes a few milliseconds; <code>node suite.mjs</code> runs <code>plan</code> thirteen times, so it is the slowest step; <code>node gate.mjs .</code> checks the change in this very PR. The first two steps are where the "tests for the gate" argument takes effect in CI. Without them, a PR that edits <code>policy.mjs</code> is only checked <em>by the rules it just edited</em>: if it drops a rule by accident, the gate still goes green. Three notes:</p>
<ul>
<li><code>policy.test.mjs</code> imports <code>./policy.mjs</code>, so copy it into <code>labflow/</code> right next to <code>policy.mjs</code> (the solution keeps it in the <code>loi-giai/</code> folder beside the complete <code>policy.mjs</code>).</li>
<li>The starter version has only two rules, so <code>node suite.mjs</code> is red (6/13). Put the workflow into the repo only after you finish requirements 1–6; that is why requirement 8 comes after them.</li>
<li>A PR that edits a rule and also edits the test and <code>expect</code> still grades its own homework. Let the policy owner review those files (<code>CODEOWNERS</code>, as in the section "What if… and the attacker's corner").</li>
</ul>
<p>Check the two files just printed with dedicated tools, then use js-yaml (a Node library that reads YAML) to read the workflow back and make sure the indentation is intact:</p>
<div class="out">$ shellcheck hooks/pre-commit

$ actionlint .github/workflows/iac-gate.yml

js-yaml đọc workflow — khoá cấp cao: name, on, permissions, concurrency, jobs
các bước của job gate: actions/checkout@v4 | hashicorp/setup-terraform@v3 | actions/setup-node@v4 | Test đơn vị cho luật (policy.test.mjs) | Bộ kịch bản có kết luận mong đợi (suite.mjs) | Cổng kiểm (fmt, validate, plan, policy)</div>
<p>Two places in the workflow deserve explanation. <code>permissions: contents: read</code> gives the job's token minimal rights. Pinning <code>actions/checkout@v4</code> by major version tag is the basic level; the safer level is pinning by the full commit hash, which is exactly the lesson of the <code>tj-actions/changed-files</code> incident (March 2025, GitHub Advisory <code>GHSA-mrrh-fwg8-r2c3</code>: a popular action was injected with code that exposed secrets in CI logs). I do not fill in a commit hash here because I cannot verify it from the authoring machine: look it up on each action's release page when you do the lab.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub Actions and makes no network calls) — on your machine you should see:</strong> push a branch with a change inside <code>labflow/</code> and open a pull request: the Actions tab shows a job <code>gate</code> running six steps (checkout, set up Terraform, set up Node, <code>node --test</code>, <code>node suite.mjs</code>, <code>gate.mjs</code>). <strong>Done when</strong> the PR is green for a harmless change and red when you deliberately leave a <code>.tf</code> file badly formatted. The gate in this CI can <strong>not</strong> yet see real infrastructure: it runs on an empty state, so everything is a <code>create</code> and the rule <code>PROD-NO-DELETE</code> has nothing to bite on. For the gate to see deletes and replacements, the plan must run with remote state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>) and the CI's own identity (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>). That is the job of chapter 11.</p></div>
<p>One note on <code>cancel-in-progress: true</code> in the workflow: it fits a job that only <em>plans</em> (cancelling the older run when a new commit arrives loses nothing), but <strong>never</strong> set it on an <em>apply</em> job. Cancelling an apply halfway can leave infrastructure half built. Chapter 11 returns to this.</p>

<h3>Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead>
<tbody>
<tr><td>Rule <code>SSH-WORLD</code> right: blocks <code>ssh-mo</code>, does not block <code>https</code> open to everyone</td><td><code>suite.mjs</code> + unit tests</td><td>1</td></tr>
<tr><td>Rule <code>PROXY-PROD-A</code> right, does not block a <code>staging</code> record</td><td><code>suite.mjs</code>: <code>dns-khong-proxy</code>, <code>them-ban-ghi</code></td><td>1</td></tr>
<tr><td>Rule <code>COST-BUDGET</code>: counts both the price before and after, adds the whole plan</td><td><code>suite.mjs</code>: <code>doi-co-may</code>, <code>co-may-la</code>, <code>doi-co-may-ngoai-le</code></td><td>2</td></tr>
<tr><td>Strict exceptions: dropped when the reason or expiry is missing, the expiry is a date that does not exist, or it is expired; a clear warning is printed</td><td><code>suite.mjs</code>: the three <code>ngoai-le-*</code> scenarios</td><td>2</td></tr>
<tr><td><code>13/13</code> scenarios as expected and exit code 0</td><td>paste the output</td><td>1</td></tr>
<tr><td><code>policy.test.mjs</code>: each new rule has a block case and a pass case; exceptions have an expired case and a non-existent-date case</td><td><code>node --test</code> green</td><td>1</td></tr>
<tr><td>Hook: clean commit passes, commit with fake token blocked, token generated by code</td><td>paste output; <code>grep</code> of the repo finds no token</td><td>1</td></tr>
<tr><td><code>actionlint</code> clean and two sentences naming the limits of the gate in CI</td><td>paste output + read the sentences</td><td>1</td></tr>
</tbody>
</table>
<p>Editing <code>suite.mjs</code> (changing <code>expect</code>) to fit your own solution scores 0 for this part. The grader cannot know, but you can.</p>

<h3>What if… and the attacker's corner</h3>
<ul>
<li><strong>A new rule makes the gate block a good PR by mistake?</strong> Add a "must pass" scenario to the suite <em>first</em>, watch it go red, then fix the rule. A gate that is too noisy gets switched off, and then you lose everything it was catching.</li>
<li><strong>Someone adds a line to <code>exceptions.json</code>?</strong> With the solution, a line without a reason or an expiry is dropped. But that file is itself code: it must live in the repo, go through a PR, and the reviewer of that file should be a different person from whoever asks for the exception (on GitHub a <code>CODEOWNERS</code> file can force that).</li>
<li><strong>Does your suite depend on today's date?</strong> Yes. The scenario <code>ngoai-le-het-han</code> uses the date <code>2026-01-31</code>, already past, so it is always expired. On the other hand <code>2027-06-30</code> in the "valid exception" cases will turn expired by itself when that day comes: the suite then goes red and nobody changed the code. Lesson 10.4 splits "now" out into its own rule so tests can replace it; <code>evaluate</code> in this lab also takes <code>now</code> as a parameter for the same reason. If you keep the suite long term, make <code>suite.mjs</code> pass a fixed date.</li>
</ul>
<p><strong>The attacker's corner, and real incidents.</strong></p>
<ul>
<li><strong>S3 us-east-1, February 2017.</strong> AWS's official write-up (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>) tells how one command with a wrongly typed parameter disrupted S3 in the us-east-1 region. The lesson for your gate: a good gate limits the <em>scope</em> of a change, not only its type. The rule "total cost increase above the ceiling" and the rule "delete a prod resource" share one idea: one action must not do more than the person typing it meant to do.</li>
<li><strong>GitLab.com, 31 January 2017.</strong> The official postmortem (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">about.gitlab.com</a>): data was deleted by mistake on the primary database machine, several backup mechanisms did not work the way everyone assumed, and the usable copy was a snapshot an engineer had taken by hand about six hours earlier. The lesson: a gate that blocks deletes does <em>not replace</em> a backup whose restore you have rehearsed. They do different jobs (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4</a>).</li>
<li><strong>Knight Capital, 2012</strong> (qualitative only; no official page can be read from the authoring machine): one server was out of line with the configuration of the others. A PR gate cannot see this, since the gate only reads what is in the repo. A machine changed by hand outside the repo is the job of drift detection, in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</li>
<li><strong>cuongthai.com's own history, 18 August 2026.</strong> One deploy died halfway with <code>no space left on device</code>: the VPS disk dropped to 1.8 GB while building Next.js. The same day, the backend image was built from the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine) and the API returned 502 for about seven minutes, although build, push and swap were all green. The <code>check "dia_du_lon"</code> block in the lab is a small version of the first lesson. The second lesson is the limit of <em>every</em> gate: <strong>a green gate means "no rule you wrote was violated", not "the system works"</strong>. That needs a post-deploy smoke test, which cuongthai.com already has.</li>
</ul>
<p>In short, this gate can block: badly formatted configuration, wrong types, deleting prod by mistake, opening SSH, an expensive size change, a secret slipped in by hand. This gate can <strong>not</strong> block: drift (someone editing by hand outside Terraform), a person with apply rights taking a side road, a secret that already leaked earlier, a valid plan with the wrong intent, and any fault that only shows while the application runs.</p>

<h3>How it works at a company</h3>
<ul>
<li>Every infrastructure change goes through a PR with the plan attached. A job running the gate is a required check (<em>required status check</em>: a condition that must pass before merging), and only then comes the human reviewer. The reviewer reads the plan and does not re-read what the machine already checked.</li>
<li><code>apply</code> runs from CI with a human approval on an environment, not from a laptop. The policy rules live in their own repo with their own owner, and changing a rule is also a PR.</li>
<li>Rules are versioned, tested (like <code>policy.test.mjs</code>) and have exceptions with an expiry. At bigger companies the rules are usually written in a standard tool such as OPA/Conftest rather than hand-made Node; the idea stays the same.</li>
<li>On an outsourcing project (such as at FPT Software) you often <em>inherit</em> a Terraform repo someone else wrote, sometimes with no gate at all. What an intern can do in week one: add <code>fmt</code> and <code>validate</code> to CI first (the lowest risk), and only then propose policy.</li>
<li>The customer may require Jenkins, GitLab CI or Azure DevOps instead of GitHub Actions. The core (<code>gate.mjs</code> or an equivalent tool) does not change; only "who calls it" changes. Covered in depth later in the courses <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> and <a href="/courses/azure-devops">Azure DevOps</a>.</li>
<li>Secret scanning and configuration scanning inside pipelines belong to the <a href="/courses/devsecops">DevSecOps</a> course; here you only see IaC scanning and the hook.</li>
</ul>

<h3>Interview questions you may get</h3>
<p><strong>1. (Intern/fresher) "In what order does your IaC checking pipeline run its steps, and why?"</strong></p>
<ul>
<li>Sample answer: "From cheap to expensive: fmt, validate, plan, then policy on the plan JSON, and last the human approver and apply. Cheap errors are removed first so no plan is wasted, and one red step stops everything so the author fixes it fast."</li>
<li>Follow-up: "Why does the policy run on the plan and not on the code?" — the plan has the real actions (<code>delete</code>, <code>update</code>) after state is taken into account; the code does not tell you what a line removed from a map will do.</li>
<li>Common mistake: naming tools without being able to give the order or the reason; or saying "run everything once to be safe".</li>
</ul>
<p><strong>2. (Intern → 1 year) "Terraform validate is green but plan is red. Why can that happen?"</strong></p>
<ul>
<li>Sample answer: "validate checks syntax, references and types without variable values. A variable's validation block, and anything that depends on real values, only runs at plan."</li>
<li>Follow-up: "How does <code>check</code> differ from <code>validation</code>?" — <code>validation</code> makes the plan fail; <code>check</code> only warns and does not block apply.</li>
<li>Common mistake: believing "validate is green = the configuration is right".</li>
</ul>
<p><strong>3. (1–2 years) "A policy needs an exception for a valid delete. How do you design it so the exception does not become a hole?"</strong></p>
<ul>
<li>Sample answer: "Narrow (exactly one rule, exactly one address), with a reason recorded as a ticket id, with an expiry date, and kept in a file reviewed by the policy owner. An exception without a reason, or past its expiry, is dropped and the gate says so."</li>
<li>Follow-up: "How do you know the exception mechanism is not broken?" — tests: one valid exception must pass, one with no reason and one expired must be blocked, and "now" must be a parameter so the tests do not turn red with the calendar. Add one case whose expiry is a date that does not exist (such as <code>2026-13-45</code>): if the mechanism only checks the digit pattern, that case slips through and the exception lives forever.</li>
<li>Common mistake: using a wildcard for a whole group of resources, or letting an exception live forever.</li>
</ul>
<p><strong>4. (3+ years) "What does your gate miss, and how do you measure how far it can be trusted?"</strong></p>
<ul>
<li>Sample answer: "It only knows the rules I wrote, and only sees what is in the plan. It does not see drift, does not see 'known after apply' values, does not see faults at application run time. I measure it with a suite of scenarios that have expected verdicts, and I periodically inject bugs into the rules (mutation) to see whether the suite goes red."</li>
<li>Follow-up: "What does your rule do when the plan has an unknown value?" — the fail-closed way: an unknown value in a field the rule needs is treated as a violation, or forces a human to look, instead of silently passing.</li>
<li>Common mistake: treating "the pipeline is green" as proof of safety; or only saying "review carefully".</li>
</ul>

<h3>For cuongthai.com: when is it worth it</h3>
<p>cuongthai.com currently runs on one VPS, deploys with a hand-run script, GitHub Actions only runs lint and typecheck, and there is a smoke test after deploy. The infrastructure "Cloudflare DNS + one VPS" changes a few times a year, typed by one person. At that scale a multi-check gate on the plan is <strong>a bit much</strong>: the person who types is the person who reviews, and the cheapest, most effective moves are <code>fmt -check</code> and <code>validate</code> in a hook, plus <em>reading the plan</em> before typing <code>yes</code>. Gitleaks in the hook is worth it right away, since its cost is almost zero and the consequence of a token in Git history is rotating every key.</p>
<p>The full gate starts to pay off with any of three signs: a second person is allowed to touch the infrastructure (the SWP391 team project, or a teammate on a real project), several environments where one wrong delete of prod means an outage, or <code>apply</code> is handed to CI. At that point the scenario suite is what lets you change rules without fear.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Inject a bug into the gate.</strong> In the solution version, change <code>delta &gt; BUDGET_DELTA</code> to <code>delta &gt;= BUDGET_DELTA</code> and run the suite. Do not guess the result: run it and read the last line.</li>
</ul>
<p>With the original 13 scenarios the suite is still green at 13/13 although the rule is wrong exactly at the boundary: no scenario has a price difference <em>equal</em> to 5 (the existing cases are 7 and 35). Your job: add a scenario whose difference equals the ceiling exactly, and confirm it is green with the original solution and <strong>red</strong> with the mutated version. That is a test for the test. Building this case has two traps:</p>
<ul>
<li><strong>No pair of sizes differs by 5.</strong> <code>PRICE</code> is 2 / 5 / 12 / 40, so every pair differs by 3, 7, 10, 28, 35 or 38. The way out: add a size to the table. In <code>policy.mjs</code> add <code>'vps-10gb': 10</code> to <code>PRICE</code> <em>and</em> <code>'vps-10gb'</code> to <code>SIZE_ALLOW</code> (forget the second and <code>SIZE-ALLOW</code> blocks). Then <code>vps-6gb</code> → <code>vps-10gb</code> differs by exactly 10 − 5 = 5.</li>
<li><strong>Every size change rebuilds the machine.</strong> Because <code>triggers_replace = [var.vps_size]</code>, every size change contains a <code>delete</code> and triggers <code>PROD-NO-DELETE</code>; there is no way to "change the size without a rebuild". So attach a valid <code>PROD-NO-DELETE</code> exception for <code>terraform_data.vps</code>, so that only the cost rule is being tested.</li>
</ul>
<pre><code class="language-javascript">// policy.mjs — add one size to BOTH tables
export const SIZE_ALLOW = ['vps-2gb', 'vps-6gb', 'vps-10gb', 'vps-16gb'];
export const PRICE = { 'vps-2gb': 2, 'vps-6gb': 5, 'vps-10gb': 10, 'vps-16gb': 12, 'vps-64gb': 40 };

// suite.mjs — scenario number 14, placed in the KICH_BAN array
{ ten: 'chi-dung-tran', thay: [['"vps-6gb"', '"vps-10gb"']], ngoaiLe: [{ rule: 'PROD-NO-DELETE', address: 'terraform_data.vps', reason: 'nâng RAM đã duyệt, có bản sao lưu trước', expires: '2027-06-30' }], expect: { chan: false, rules: [] } },</code></pre>
<p>The authoring machine ran three passes: (a) the mutated rule with the 13 original scenarios; (b) the original <code>&gt;</code> rule with 14 scenarios; (c) the mutated <code>&gt;=</code> rule with 14 scenarios. I copied only the useful line of each pass.</p>
<div class="out">$ node suite.mjs   # (a) cài lỗi delta &gt;= BUDGET_DELTA, vẫn 13 kịch bản gốc
13/13 kịch bản đúng kỳ vọng

$ node suite.mjs   # (b) luật gốc &gt;, thêm vps-10gb và kịch bản thứ 14 chi-dung-tran
✔ chi-dung-tran        CHO QUA
14/14 kịch bản đúng kỳ vọng

$ node suite.mjs   # (c) luật cài lỗi &gt;=, cùng 14 kịch bản
✘ chi-dung-tran        mong CHO QUA, gate cho CHẶN [COST-BUDGET]
13/14 kịch bản đúng kỳ vọng</div>
<p>The three passes tell one story: (a) the rule is wrong at the boundary and the 13 original scenarios do not notice; (b) with the correct rule the new case is green, because a difference of exactly 5 must PASS; (c) with the mutated rule exactly one line goes red, <code>chi-dung-tran</code>, for <code>COST-BUDGET</code>. The suite now has 14 scenarios, so the number you expect on the last line becomes 14/14. The new case uses the <code>2027-06-30</code> expiry like the other exception cases, so the same date limit applies as in the section "What if… and the attacker's corner".</p>

<ul>
<li><strong>Fail-closed on unknown values.</strong> If a machine size comes from a value that only exists after apply, <code>after.input.size</code> will be missing from the plan JSON and rules based on it silently pass; lesson 10.4 calls this "green silence". Read that section and change the rule so an unknown field counts as a violation. I did not run this version, so build a scenario in the suite to prove it yourself.</li>
<li><strong>Move the test to <code>terraform test</code>.</strong> With Terraform 1.6 or newer, the scenario <code>type-sai</code> can be written as a <code>.tftest.hcl</code> file. The snippet below was <em>not run in this lesson</em> (the authoring machine is 1.5.7 and has no <code>terraform test</code> command); the <code>run</code> block and <code>expect_failures</code> follow the <a href="https://developer.hashicorp.com/terraform/language/tests" target="_blank" rel="noopener">official documentation</a>, and you run and compare it yourself.</li>
</ul>
<pre><code class="language-hcl">run "type_mx_bi_tu_choi" {
  command = plan

  variables {
    records = {
      docs = { type = "MX", content = "mail.example.test", proxied = false, env = "staging" }
    }
    vps_size       = "vps-6gb"
    vps_disk_gb    = 80
    firewall_rules = {}
  }

  expect_failures = [var.records]
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is Terraform 1.5.7 and has no <code>terraform test</code>) — on your machine you should see:</strong> the command <code>terraform test</code> reports <code>run "type_mx_bi_tu_choi"</code> as <code>pass</code>, meaning the configuration was rejected exactly as you expected. <strong>Done when</strong> changing <code>"MX"</code> to <code>"A"</code> turns that run into <code>fail</code>.</p></div>

<h3>🛠 Project milestone 10</h3>
<p>Work on the topic you registered in Section 0 (LabFlow or your own). Milestone 5 gave you modules and environments, milestone 6 import and drift, milestone 9 machines built from an image; milestone 10 puts a gate in front of all of them. Milestone 11 will put <code>plan</code> and <code>apply</code> into CI with OIDC.</p>
<p><strong>Required</strong></p>
<ol>
<li>One single command in your repo (<code>make gate</code>, <code>node gate.mjs</code> or an equivalent script) that runs <code>fmt</code> → <code>validate</code> → <code>plan</code> → policy and <strong>exits non-zero on error</strong>. The policy tool is your choice (Node, or OPA/Conftest if you have installed it).</li>
<li>At least <strong>three rules</strong> chosen from your own infrastructure (do not copy the lab's five), each with one "must block" case and one "must pass" case, plus one exception case (valid and invalid).</li>
<li>A pre-commit hook with <code>fmt</code> and gitleaks, tried with a deliberate commit containing a fake token generated at run time. Paste the output; <code>git log -p</code> of the repo must not contain the token.</li>
<li>A workflow that runs the gate on pull requests, <code>actionlint</code> clean. If your CI has no remote state yet, state what the gate in CI can and cannot see.</li>
<li><code>docs/gate.md</code>: a table "kind of error → which check catches it → which chapter 10 lesson" and <strong>three things your gate cannot catch</strong>.</li>
</ol>
<p><strong>Stretch (optional)</strong>: a "bug injected into a rule" scenario like the challenge above; real Checkov, tflint or Infracost if you can install them; <code>terraform test</code> if you use Terraform 1.6 or newer.</p>
<table>
<thead><tr><th>Topic</th><th>Three sensible rules</th></tr></thead>
<tbody>
<tr><td>LabFlow / SWP391 team project</td><td>No deleting prod DNS records; prod A records must go through the proxy; opening SSH to the internet needs an exception with an expiry</td></tr>
<tr><td>Blog, portfolio</td><td>The image bucket must not be public unless intended; no deleting the domain's root record; machine size within the allowed list</td></tr>
<tr><td>Node.js API with dev and prod</td><td>No replacing an <code>env=prod</code> machine without an exception; prod and dev must not share one secret value; a ceiling on cost increase per PR</td></tr>
<tr><td>Spring Boot service</td><td>The database port is not open to the internet; machine size within the list; a missing <code>env</code> label is an error</td></tr>
<tr><td>Home lab</td><td>Deleting a virtual machine needs an exception; machine names follow a convention; a maximum number of machines</td></tr>
<tr><td>Your own topic</td><td>All five required items above</td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> <code>make gate</code> (or the equivalent) prints a BLOCKED verdict for at least three deliberately wrong changes and a PASS verdict for one harmless change, each with output; the hook blocks a commit holding a fake token; <code>docs/gate.md</code> lists three things the gate cannot catch. If you could not run real CI, write "not run on a real machine" instead of claiming it passed.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<h4>The three missing rules</h4>
<p><strong><code>policy.mjs</code></strong> (the added part; the first two rules stay as they are):</p>
<pre><code class="language-javascript">function ruleProxyProdA(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    const a = rc.change.after?.input;
    if (rc.type === 'terraform_data' &amp;&amp; a?.type === 'A' &amp;&amp; a.env === 'prod' &amp;&amp; a.proxied !== true)
      out.push({ rule: 'PROXY-PROD-A', address: rc.address, msg: 'bản ghi A của prod phải đi qua proxy (proxied=true)' });
  }
  return out;
}

function ruleSshWorld(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    const a = rc.change.after?.input;
    if (a?.port === 22 &amp;&amp; ['0.0.0.0/0', '::/0'].includes(a.cidr))
      out.push({ rule: 'SSH-WORLD', address: rc.address, msg: 'cổng 22 mở cho cả internet' });
  }
  return out;
}

function ruleCostBudget(plan) {
  let delta = 0;
  for (const rc of plan.resource_changes ?? []) {
    const b = rc.change.before?.input?.size, a = rc.change.after?.input?.size;
    if (b !== undefined) delta -= PRICE[b] ?? 0;
    if (a !== undefined) delta += PRICE[a] ?? 0;
  }
  return delta &gt; BUDGET_DELTA
    ? [{ rule: 'COST-BUDGET', address: '(cả plan)', msg: &#96;chi phí tháng tăng &#36;{delta} đơn vị lab, trần là &#36;{BUDGET_DELTA}&#96; }]
    : [];
}</code></pre>
<p>And the rule list, do not forget it:</p>
<pre><code class="language-javascript">export const RULES = [ruleProdNoDelete, ruleSizeAllow, ruleProxyProdA, ruleSshWorld, ruleCostBudget];</code></pre>
<p>Two details: <code>rc.change.after?.input</code> uses <code>?.</code> because a deleted resource has <code>after</code> equal to <code>null</code>; and <code>ruleCostBudget</code> adds the whole plan once before comparing with the ceiling, so it reports one violation for the whole plan (shown as the label for the whole plan) and not one per machine.</p>
<h4>Strict exceptions</h4>
<pre><code class="language-javascript">// Ngoại lệ hợp lệ = đủ rule + address + reason (&gt;= 10 ký tự) + expires (ngày ISO, chưa qua hạn)
export function applyExceptions(violations, exceptions, now = new Date()) {
  const bad = [];
  const ok = exceptions.filter((e) =&gt; {
    const lyDo = [];
    if (!e.reason || e.reason.trim().length &lt; 10) lyDo.push('thiếu lý do (&gt;= 10 ký tự)');
    if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(e.expires ?? '')) lyDo.push('thiếu ngày hết hạn YYYY-MM-DD');
    else {
      const d = new Date(e.expires + 'T23:59:59Z');
      // Đúng mẫu chưa đủ: "2026-13-45" ra Invalid Date (so sánh với NaN luôn false ⇒ sống vĩnh viễn);
      // "2026-02-31" lại bị JS cuộn thành 03/03. Nên kiểm cả NaN lẫn "ngày đọc ngược ra khác ngày ghi".
      if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== e.expires) lyDo.push(&#96;ngày không hợp lệ &#36;{e.expires}&#96;);
      else if (d &lt; now) lyDo.push(&#96;đã hết hạn &#36;{e.expires}&#96;);
    }
    if (lyDo.length) bad.push(&#96;ngoại lệ &#36;{e.rule} @ &#36;{e.address} bị bỏ: &#36;{lyDo.join(', ')}&#96;);
    return lyDo.length === 0;
  });
  const con = [];
  const duocMien = [];
  for (const v of violations) {
    const e = ok.find((x) =&gt; x.rule === v.rule &amp;&amp; x.address === v.address);
    if (e) duocMien.push({ ...v, reason: e.reason, expires: e.expires });
    else con.push(v);
  }
  return { violations: con, excepted: duocMien, badExceptions: bad };
}</code></pre>
<p>Look at the date branch. The pattern <code>^&#92;d{4}-&#92;d{2}-&#92;d{2}$</code> only checks the shape of the string, not the calendar: <code>2026-13-45</code> passes the pattern, but <code>new Date('2026-13-45T23:59:59Z')</code> is <code>Invalid Date</code>, and <code>Invalid Date &lt; now</code> is always <code>false</code>, so a check that only has <code>&lt; now</code> treats that exception as not expired <em>forever</em>. That is exactly the "exception that lives forever" hole this lesson claims to close. So this branch drops the exception when <code>Number.isNaN(d.getTime())</code>. It also compares <code>d.toISOString().slice(0, 10)</code> with the original string, because JavaScript silently rolls <code>2026-02-31</code> over to 3 March 2026 without any error. Both cases have their own test below.</p>
<pre><code class="language-javascript">export function evaluate(plan, exceptions = [], now = new Date()) {
  const all = RULES.flatMap((r) =&gt; r(plan));
  return { ...applyExceptions(all, exceptions, now), ruleCount: RULES.length };
}</code></pre>
<p><code>gate.mjs</code> needs no change: it already reads <code>kq.badExceptions</code> and prints <code>WARN</code>. Running the whole set with the solution, authoring machine:</p>
<div class="out">$ node suite.mjs
✔ them-ban-ghi         CHO QUA
✔ fmt-sai              CHẶN [fmt]
✔ type-sai             CHẶN [plan]
✔ dia-nho              CHO QUA
✔ xoa-prod             CHẶN [PROD-NO-DELETE]
✔ doi-co-may           CHẶN [PROD-NO-DELETE, COST-BUDGET]
✔ co-may-la            CHẶN [PROD-NO-DELETE, SIZE-ALLOW, COST-BUDGET]
✔ ssh-mo               CHẶN [SSH-WORLD]
✔ dns-khong-proxy      CHẶN [PROXY-PROD-A]
✔ ngoai-le-day-du      CHO QUA
✔ ngoai-le-tron        CHẶN [SSH-WORLD]
✔ ngoai-le-het-han     CHẶN [SSH-WORLD]
✔ doi-co-may-ngoai-le  CHẶN [COST-BUDGET]

13/13 kịch bản đúng kỳ vọng</div>
<h4>Unit tests for the rules</h4>
<p>The tests build the plan JSON <em>by hand</em>, so they run in a few milliseconds and need no Terraform. <code>NOW</code> is fixed so the tests do not change with the calendar.</p>
<pre><code class="language-javascript">// policy.test.mjs — test đơn vị cho luật: nạp plan JSON TỰ VIẾT, không cần terraform
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from './policy.mjs';

const rc = (address, actions, before, after) =&gt; ({ address, type: 'terraform_data', change: { actions, before, after } });
const plan = (...rcs) =&gt; ({ resource_changes: rcs });
const NOW = new Date('2026-12-09T00:00:00Z'); // "bây giờ" cố định: test không đổi theo ngày
const rules = (p, e = []) =&gt; evaluate(p, e, NOW).violations.map((v) =&gt; v.rule);
const dns = (name, type, proxied, env) =&gt; rc(&#96;terraform_data.dns["&#36;{name}"]&#96;, ['create'], null, { input: { name, type, proxied, env } });
const doiMay = (truoc, sau) =&gt; rc('terraform_data.vps', ['delete', 'create'], { input: { env: 'prod', size: truoc } }, { input: { env: 'prod', size: sau } });
const SSH = rc('terraform_data.firewall["ssh"]', ['create'], null, { input: { port: 22, cidr: '::/0' } });
const NGOAI_LE = (expires) =&gt; [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]', reason: 'mở tạm để thử từ ký túc xá, LAB-10', expires }];

test('xoá tài nguyên env=prod bị chặn', () =&gt; {
  const p = plan(rc('terraform_data.dns["api"]', ['delete'], { input: { env: 'prod' } }, null));
  assert.deepEqual(rules(p), ['PROD-NO-DELETE']);
});

test('xoá tài nguyên env=staging được phép', () =&gt; {
  const p = plan(rc('terraform_data.dns["staging"]', ['delete'], { input: { env: 'staging' } }, null));
  assert.equal(evaluate(p, [], NOW).violations.length, 0);
});

test('SSH mở cho cả internet bị chặn, HTTPS mở thì không', () =&gt; {
  const ssh = plan(rc('terraform_data.firewall["ssh"]', ['update'], { input: { port: 22, cidr: '203.0.113.7/32' } }, { input: { port: 22, cidr: '0.0.0.0/0' } }));
  const https = plan(rc('terraform_data.firewall["https"]', ['create'], null, { input: { port: 443, cidr: '0.0.0.0/0' } }));
  assert.deepEqual(rules(ssh), ['SSH-WORLD']);
  assert.equal(evaluate(https, [], NOW).violations.length, 0);
});

test('PROXY-PROD-A: bản ghi A của prod không proxy bị chặn', () =&gt; {
  assert.deepEqual(rules(plan(dns('app', 'A', false, 'prod'))), ['PROXY-PROD-A']);
});

test('PROXY-PROD-A: proxied=true, hoặc staging, hoặc không phải loại A thì qua', () =&gt; {
  assert.equal(rules(plan(dns('app', 'A', true, 'prod'))).length, 0);
  assert.equal(rules(plan(dns('staging', 'A', false, 'staging'))).length, 0);
  assert.equal(rules(plan(dns('docs', 'CNAME', false, 'prod'))).length, 0);
});

test('COST-BUDGET: chênh 7 đơn vị lab (6gb → 16gb) bị chặn, kèm số tiền trong thông báo', () =&gt; {
  const v = evaluate(plan(doiMay('vps-6gb', 'vps-16gb')), [], NOW).violations.find((x) =&gt; x.rule === 'COST-BUDGET');
  assert.ok(v, 'phải có vi phạm COST-BUDGET');
  assert.match(v.msg, /tăng 7 /);
});

test('COST-BUDGET: chênh đúng bằng trần (5), chênh nhỏ hơn và giảm giá đều qua; chỉ "lớn hơn" mới chặn', () =&gt; {
  const khong = (p) =&gt; !rules(p).includes('COST-BUDGET');
  const maySau = (size) =&gt; rc('terraform_data.vps', ['create'], null, { input: { env: 'staging', size } });
  assert.ok(khong(plan(maySau('vps-6gb'))), 'tạo máy mới giá 5: chênh đúng 5, không &gt; 5');
  assert.ok(khong(plan(doiMay('vps-2gb', 'vps-6gb'))), 'chênh 3 ≤ 5');
  assert.ok(khong(plan(doiMay('vps-16gb', 'vps-6gb'))), 'giảm giá');
});

test('ngoại lệ hợp lệ, còn hạn: được miễn và không có cảnh báo', () =&gt; {
  const r = evaluate(plan(SSH), NGOAI_LE('2027-01-01'), NOW);
  assert.equal(r.violations.length, 0);
  assert.equal(r.excepted.length, 1);
  assert.equal(r.badExceptions.length, 0);
});

test('ngoại lệ thiếu lý do không có tác dụng', () =&gt; {
  const r = evaluate(plan(SSH), [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]', expires: '2027-01-01' }], NOW);
  assert.equal(r.violations.length, 1);
  assert.equal(r.badExceptions.length, 1);
});

test('ngoại lệ đã hết hạn (so với NOW cố định) bị bỏ và có badExceptions', () =&gt; {
  const r = evaluate(plan(SSH), NGOAI_LE('2026-12-08'), NOW);
  assert.deepEqual(r.violations.map((v) =&gt; v.rule), ['SSH-WORLD']);
  assert.equal(r.excepted.length, 0);
  assert.match(r.badExceptions[0], /đã hết hạn 2026-12-08/);
});

test('ngoại lệ hết hạn đúng NGÀY NOW vẫn còn hiệu lực đến hết ngày đó', () =&gt; {
  assert.equal(evaluate(plan(SSH), NGOAI_LE('2026-12-09'), NOW).violations.length, 0);
});

test('ngoại lệ có hạn là ngày không có thật (2026-13-45, 2026-02-31) bị bỏ, không sống vĩnh viễn', () =&gt; {
  for (const ngay of ['2026-13-45', '2026-02-31']) {
    const r = evaluate(plan(SSH), NGOAI_LE(ngay), NOW);
    assert.equal(r.violations.length, 1, &#96;&#36;{ngay} không được miễn&#96;);
    assert.match(r.badExceptions[0], /ngày không hợp lệ/);
  }
});

test('ngoại lệ chỉ miễn đúng luật + đúng địa chỉ đã ghi', () =&gt; {
  const e = [{ rule: 'PROD-NO-DELETE', address: 'terraform_data.vps', reason: 'nâng RAM đã duyệt', expires: '2027-01-01' }];
  assert.deepEqual(rules(plan(doiMay('vps-6gb', 'vps-16gb')), e), ['COST-BUDGET']);
});</code></pre>
<pre><code class="language-bash">node --test policy.test.mjs</code></pre>
<div class="out">✔ xoá tài nguyên env=prod bị chặn (1.240875ms)
✔ xoá tài nguyên env=staging được phép (0.091625ms)
✔ SSH mở cho cả internet bị chặn, HTTPS mở thì không (0.080666ms)
✔ PROXY-PROD-A: bản ghi A của prod không proxy bị chặn (0.077917ms)
✔ PROXY-PROD-A: proxied=true, hoặc staging, hoặc không phải loại A thì qua (0.08825ms)
✔ COST-BUDGET: chênh 7 đơn vị lab (6gb → 16gb) bị chặn, kèm số tiền trong thông báo (0.143583ms)
✔ COST-BUDGET: chênh đúng bằng trần (5), chênh nhỏ hơn và giảm giá đều qua; chỉ "lớn hơn" mới chặn (0.088875ms)
✔ ngoại lệ hợp lệ, còn hạn: được miễn và không có cảnh báo (0.279875ms)
✔ ngoại lệ thiếu lý do không có tác dụng (0.105375ms)
✔ ngoại lệ đã hết hạn (so với NOW cố định) bị bỏ và có badExceptions (0.114667ms)
✔ ngoại lệ hết hạn đúng NGÀY NOW vẫn còn hiệu lực đến hết ngày đó (0.062625ms)
✔ ngoại lệ có hạn là ngày không có thật (2026-13-45, 2026-02-31) bị bỏ, không sống vĩnh viễn (0.068334ms)
✔ ngoại lệ chỉ miễn đúng luật + đúng địa chỉ đã ghi (0.059875ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.882792</div>
<p>The times in brackets belong to one run on the authoring machine; yours will differ.</p>
<p>The test file has 13 cases. Each rule has both a block case and a pass case, and exceptions have all the edge cases:</p>
<table>
<thead><tr><th>Rule or mechanism</th><th>Must block / be dropped</th><th>Must pass / stay valid</th></tr></thead>
<tbody>
<tr><td><code>PROD-NO-DELETE</code></td><td>delete a resource with <code>env=prod</code></td><td>delete a resource with <code>env=staging</code></td></tr>
<tr><td><code>SSH-WORLD</code></td><td>port 22 open to <code>0.0.0.0/0</code></td><td>port 443 open to <code>0.0.0.0/0</code></td></tr>
<tr><td><code>PROXY-PROD-A</code></td><td>A record, prod, <code>proxied=false</code></td><td><code>proxied=true</code>; or staging; or a CNAME record</td></tr>
<tr><td><code>COST-BUDGET</code></td><td>difference of 7 (6gb → 16gb)</td><td>difference of exactly 5 (create a 6gb machine), difference of 3, and a price drop</td></tr>
<tr><td>Exceptions</td><td>missing reason; expired (against a fixed <code>NOW</code>); a date that does not exist (<code>2026-13-45</code>, <code>2026-02-31</code>)</td><td>valid and still in date; on the expiry day itself it is still valid until the day ends; it waives only the exact rule and address it names</td></tr>
</tbody>
</table>
<p>The "difference of exactly 5" case under <code>COST-BUDGET</code> is what lets the unit tests catch the boundary bug that the 13 original suite scenarios miss: change <code>&gt;</code> to <code>&gt;=</code> in the cost rule and run <code>node --test policy.test.mjs</code>, and exactly one test goes red (I tried this on the authoring machine). Unit tests need no Terraform, so they are cheap enough to run on every file save; the suite is more expensive but sees the whole gate run from start to end. The two layers complement each other.</p>
<h4>Sample PR description (paste into your own PR)</h4>
<pre><code class="language-text">Title: add SSH-WORLD rule, tighten exceptions
Plan (gate, authoring machine): 13/13 scenarios as expected
Tried: ssh-mo blocked; ngoai-le-day-du passes; ngoai-le-tron and ngoai-le-het-han blocked
Unit tests: 13 tests green (node --test policy.test.mjs)
Rollback: git revert of this commit is enough (only policy.mjs changed, no infrastructure yet)
Not caught: drift, unknown values after apply, faults at application run time</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the <code>labflow/</code> folder from the files in "Starter code" (copy exactly, change nothing). Run <code>terraform fmt -check</code>, <code>terraform init</code>, <code>terraform apply -auto-approve</code>, then <code>node suite.mjs</code>.</li>
<li>Run <code>node suite.mjs ssh-mo</code> and say out loud: why does the gate say "allowed to apply" for opening SSH to the internet?</li>
<li>Add <code>ruleSshWorld</code> and put it in <code>RULES</code>. Run the suite again.</li>
<li>Run <code>node suite.mjs dia-nho</code> and <code>node suite.mjs type-sai</code>. For each, point out which check (fmt, validate, plan, check, policy) reacts and why the gate passes or blocks.</li>
<li>Write a three-line PR description for your change following the sample in the solution: the suite result line and the rollback line.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>6/13</code> scenarios as expected and step 3 prints <code>7/13</code> (exactly the two numbers from the authoring machine). With the whole lab finished it prints <code>13/13</code> with exit code 0.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">gate</span><span class="v">A program that runs before apply and decides to pass or block.</span></div>
<div class="kv"><span class="k">fail fast</span><span class="v">Put cheap steps first; one red step stops everything so no expensive step is wasted.</span></div>
<div class="kv"><span class="k">plan JSON</span><span class="v">The result of <code>terraform show -json</code>: a machine-readable list of changes.</span></div>
<div class="kv"><span class="k">policy as code</span><span class="v">The rule of "what is allowed" lives in a tested file, not in the reviewer's head.</span></div>
<div class="kv"><span class="k">exception</span><span class="v">A narrow door for a valid case: one rule, one address, with a reason and an expiry.</span></div>
<div class="kv"><span class="k">fail-closed</span><span class="v">When unsure, block, instead of silently passing.</span></div>
<div class="kv"><span class="k">mutation</span><span class="v">Deliberately break the code and see whether the test suite goes red; if not, the tests are incomplete.</span></div>
<div class="kv"><span class="k">pre-commit hook</span><span class="v">A Git script that runs right before a commit is made; a non-zero exit cancels the commit.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A gate is four checks in order from cheap to expensive: <code>fmt</code>, <code>validate</code>, <code>plan</code>, policy; one red check stops everything.</li>
<li><code>validate</code> has no variable values, so a <code>validation</code> error only appears at <code>plan</code>; <code>check</code> only warns and does not block.</li>
<li>Rules that run on the plan JSON can see deletes and rebuilds; source code cannot.</li>
<li>An exception is narrow, has a reason and has an expiry; missing any one of the three, or an expiry that is not a real date, it is dropped and the gate must say why.</li>
<li>A green mark only means something when the scenario set pairs each "must block" case with a "must pass" case; inject bugs into the rules to test the test suite itself.</li>
<li>A green gate means "no rule you wrote was violated", not "the system works": drift, old secrets and run-time faults remain outside.</li>
</ul>
<p><strong>Read next:</strong> <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-6-quiz">10.7 — Chapter 10 quiz</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1 — Plan and apply in CI</a> · <a href="/courses/devsecops">DevSecOps course</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON Output Format</span><span class="lc-sub">The structure of the plan JSON that gate.mjs reads: resource_changes, change.actions, before, after, checks.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks</span><span class="lc-sub">The check block and assert: why it warns instead of blocking, and how it differs from validation and precondition.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The secret scanner used in the lab hook; read the pre-commit section and how to set exceptions.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">A static checker for GitHub Actions workflows: catches syntax, expression and action-input errors before you push.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">The official write-up: a delete-blocking gate does not replace a backup whose restore you have rehearsed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Lab chương 10 + Mốc dự án 10</span>
<h2>Một cái cổng trước apply: năm cửa kiểm, mười ba kịch bản, và bằng chứng rằng cổng chặn đúng chỗ</h2>
<p class="lead">Năm bài của chương 10 mỗi bài dạy một máy soát riêng. Lab này nối chúng thành MỘT cái cổng chạy theo thứ tự rẻ → đắt, rồi bắt cổng tự chứng minh: mười ba thay đổi hạ tầng, mỗi cái có kết luận mong đợi, và bạn phải làm cho cả mười ba đúng. Làm xong, bạn có output cho thấy cổng chặn việc xoá bản ghi prod, mở SSH ra internet, đổi cỡ máy quá đắt, và vẫn cho qua một thay đổi vô hại.</p>
<p><strong>Cần có:</strong> Terraform 1.5 trở lên, Node 22+, Git, bash hoặc zsh (Windows dùng WSL2). Thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Hai công cụ tuỳ chọn cho phần hook: <code>gitleaks</code> và <code>shellcheck</code>. Không cần tài khoản cloud, không cần mạng sau khi cài công cụ.</p>
<div class="callout warn"><p><strong>Ba loại nội dung trong lab.</strong> (1) <em>Chạy thật</em> ở máy soạn (macOS arm64, Node 26.8.1, Terraform 1.5.7, gitleaks 8.30.1, shellcheck 0.11.0, actionlint 1.7.12): mọi khối có output là lần chạy thật, chép nguyên văn. (2) <em>Mô phỏng</em>: <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không tạo gì trên cloud) đóng vai bản ghi DNS, máy chủ và tường lửa; <code>policy.mjs</code> là luật tự viết bằng Node đọc plan JSON, <strong>không phải</strong> OPA/Conftest, tflint hay Checkov. Nó giữ đúng ý "đọc plan dạng JSON rồi trả danh sách vi phạm" của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a> và bỏ qua cú pháp Rego, kho luật dựng sẵn và mọi thứ của provider thật. Bảng giá trong lab là <em>đơn vị lab do tôi tự đặt</em>, không phải giá nhà cung cấp. (3) <em>Chưa chạy</em>: GitHub Actions thật, <code>terraform test</code> (cần Terraform 1.6 trở lên, máy soạn là 1.5.7), Checkov, tflint, Infracost, provider Cloudflare thật.</p></div>

<h3>Bối cảnh: tuần đầu thực tập, một PR "trông vô hại"</h3>
<p>Đây là tình huống dựng ra. Bạn vừa nhận việc intern DevOps. Người phụ trách dán vào phiếu việc:</p>
<blockquote><p>"Tuần trước có PR xoá một dòng DNS của prod, nhìn chỉ thấy một dòng đỏ trong diff nên được duyệt trong ba phút. Hãy dựng cho repo hạ tầng LabFlow một cái cổng: PR nào đụng hạ tầng cũng phải qua nó trước khi ai đó bấm apply. Đừng chỉ viết cổng. Chứng minh nó chặn đúng cái cần chặn và không chặn nhầm."</p></blockquote>
<p>Liên tưởng đời thường: cổng an ninh sân bay. Người ta không đưa hành khách thẳng vào máy soi xương. Trước hết kiểm vé (rẻ, nhanh, loại được nhiều người), rồi soi hành lý, rồi mới tới những bước tốn người và tốn thời gian. Cổng IaC cũng vậy: việc rẻ đặt trước, việc đắt đặt sau, và một cửa đỏ là dừng, không cần đi tiếp. Khác sân bay ở một điểm quan trọng: sân bay không bao giờ phải tự hỏi "máy soi của mình có thật sự phát hiện dao không?". Cổng của bạn thì phải, và lab này dành cả nửa sau để trả lời câu đó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment, và CON NGƯỜI như một biện pháp kiểm soát</a>: một bước deploy nên đứng sau một cửa có người duyệt. Lab này không dạy lại cách cấu hình environment. Nó dựng phần đứng trước người duyệt: máy kiểm xem người ấy có nên bị làm phiền không.</p></div>
<table>
<thead><tr><th>Bài của chương 10</th><th>Cửa trong cổng</th><th>Lab dùng ở đâu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1 Kiểm tĩnh</a></td><td>Cửa 1 <code>fmt</code>, cửa 2 <code>validate</code></td><td><code>gate.mjs</code>; hook pre-commit</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">10.2 Kiểm thử</a></td><td>Cửa 3 <code>plan</code> (kèm <code>check</code>); và bài test của chính cổng</td><td><code>suite.mjs</code>, <code>policy.test.mjs</code>, thử thách "cài lỗi vào cổng"</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3 Quét bảo mật</a></td><td>Luật <code>SSH-WORLD</code>, <code>PROXY-PROD-A</code>; gitleaks ở hook</td><td><code>policy.mjs</code>; <code>hooks/pre-commit</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4 Policy as code</a></td><td>Cửa 4 <code>policy</code>: <code>PROD-NO-DELETE</code>, <code>SIZE-ALLOW</code>, ngoại lệ có hạn</td><td><code>policy.mjs</code>, <code>exceptions.json</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-chi-phi-pr">10.5 Chi phí trên PR</a></td><td>Luật <code>COST-BUDGET</code></td><td><code>policy.mjs</code> (bảng giá giả định của lab)</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">fmt</span><span class="lz-d">Tệp đúng định dạng chưa? Chưa tới một giây, loại lỗi cẩu thả.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">validate</span><span class="lz-d">Tham chiếu và kiểu có thật không? Chưa nhìn giá trị biến.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">plan + check</span><span class="lz-d">Bây giờ mới có giá trị thật. Lỗi validation của biến hiện ở đây. check chỉ cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">policy</span><span class="lz-d">Đọc plan JSON: xoá prod? SSH mở? Quá đắt? Có ngoại lệ hợp lệ không?</span></div>
<div class="lz-step"><span class="lz-k">Sau cổng</span><span class="lz-t">người duyệt, apply</span><span class="lz-d">Chỉ tới đây khi bốn cửa trước xanh. Bài 11.1 và 11.2 lo phần này.</span></div>
</div>
<p>Hook pre-commit (gitleaks và <code>fmt</code>) là cửa phụ ở sát máy bạn, đứng <em>trước</em> cả cổng này: bí mật lỡ vào lịch sử Git là bí mật đã lộ (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>), nên phải chặn ngay lúc commit chứ không đợi tới PR.</p>

<h3>Yêu cầu</h3>
<ol>
<li>Dựng thư mục <code>labflow/</code> từ các tệp ở mục "Mã khởi đầu". Chạy <code>node suite.mjs</code> và chép lại dòng tổng kết của bản khởi đầu.</li>
<li>Thêm luật <code>SSH-WORLD</code> (cổng 22 mở cho <code>0.0.0.0/0</code> hoặc <code>::/0</code>), chạy lại suite, ghi số kịch bản đúng.</li>
<li>Thêm luật <code>PROXY-PROD-A</code> (bản ghi loại A của <code>env=prod</code> mà <code>proxied</code> không phải <code>true</code>) và luật <code>COST-BUDGET</code> (tổng chênh giá cỡ máy sau trừ trước lớn hơn <code>BUDGET_DELTA</code>).</li>
<li>Siết ngoại lệ trong <code>applyExceptions</code>: không có lý do (ít nhất 10 ký tự) hoặc không có ngày hết hạn <code>YYYY-MM-DD</code>, hoặc ngày ấy không có thật (như <code>2026-13-45</code>, <code>2026-02-31</code>), hoặc đã hết hạn thì <strong>bị bỏ</strong>, và cổng phải in cảnh báo nói rõ vì sao. Ngoại lệ chỉ miễn đúng cặp (luật, địa chỉ) được ghi.</li>
<li><code>node suite.mjs</code> phải in <code>13/13 kịch bản đúng kỳ vọng</code> và thoát mã 0.</li>
<li>Viết <code>policy.test.mjs</code> chạy bằng <code>node --test</code>: mỗi luật mới (<code>SSH-WORLD</code>, <code>PROXY-PROD-A</code>, <code>COST-BUDGET</code>) có ít nhất một ca "phải chặn" và một ca "phải cho qua"; riêng ngoại lệ có thêm ba ca: hết hạn (với "bây giờ" cố định), ngày không có thật như <code>2026-13-45</code>, và thiếu lý do. Bản tham khảo có 13 test.</li>
<li>Cài hook pre-commit vào một kho Git thử. Chứng minh hai việc bằng output: commit sạch qua, commit có token giả bị chặn. Token giả phải do code sinh lúc chạy, không dán vào tệp nào của repo.</li>
<li>Đặt workflow <code>iac-gate.yml</code> vào <code>.github/workflows/</code> (nó chạy <code>node --test</code> và <code>node suite.mjs</code> trước <code>gate.mjs</code>), chạy <code>actionlint</code> sạch, và viết hai câu nói rõ cái cổng trong CI này <strong>chưa</strong> làm được gì so với cổng ở máy bạn.</li>
</ol>
<div class="callout ok"><p><strong>Chưa quen plan JSON?</strong> Trước khi làm yêu cầu 2–3, đọc mục nhỏ "Đọc trước khi vào gate.mjs" trong phần Mã khởi đầu. Nó giải thích <code>terraform plan -out</code>, <code>terraform show -json</code> và vì sao đổi cỡ máy trong lab là "xoá rồi tạo". Hiểu ba thứ đó là hiểu vì sao luật chỉ cần đọc <code>change.actions</code>.</p></div>

<h3>Mã khởi đầu</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">main.tf · terraform.tfvars</span><span class="lz-v">Hạ tầng LabFlow thu nhỏ: ba bản ghi DNS, một máy, hai luật tường lửa. Toàn bộ là terraform_data.</span></div>
<div class="lz-layer"><span class="lz-k">gate.mjs</span><span class="lz-v">Chạy bốn cửa theo thứ tự; một cửa đỏ là dừng; thoát mã 0 (cho qua) hoặc 1 (chặn).</span></div>
<div class="lz-layer"><span class="lz-k">policy.mjs</span><span class="lz-v">Luật đọc plan JSON. Bản khởi đầu mới có 2 luật và phần ngoại lệ còn ngây thơ. Đây là tệp bạn sửa.</span></div>
<div class="lz-layer"><span class="lz-k">suite.mjs</span><span class="lz-v">Mười ba kịch bản, mỗi cái kèm kết luận mong đợi. Đây là "máy chấm" của lab, và là bài test của chính cái cổng.</span></div>
<div class="lz-layer"><span class="lz-k">hooks/pre-commit · .github/workflows/iac-gate.yml</span><span class="lz-v">Hai nơi gắn cổng vào đường đi: máy bạn và pull request.</span></div>
</div>
<p><strong><code>main.tf</code></strong>. Ba chi tiết đáng nhìn: <code>validation</code> của biến <code>records</code> (chặn loại bản ghi lạ), <code>triggers_replace</code> của máy (đổi cỡ máy = dựng lại, giống nhiều provider thật), và khối <code>check</code> (còi báo, không phải cửa chặn).</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  description = "Bản ghi DNS của LabFlow (terraform_data đóng vai cloudflare_record)"
  type = map(object({
    type    = string
    content = string
    proxied = bool
    env     = string
  }))

  validation {
    condition     = alltrue([for r in values(var.records) : contains(["A", "CNAME", "TXT"], r.type)])
    error_message = "type chỉ được là A, CNAME hoặc TXT."
  }
}

variable "vps_size" {
  description = "Cỡ máy chủ (tên do lab tự đặt)"
  type        = string
}

variable "vps_disk_gb" {
  type = number
}

variable "firewall_rules" {
  description = "Luật tường lửa: tên =&gt; cổng + dải IP được vào"
  type = map(object({
    port = number
    cidr = string
  }))
}

resource "terraform_data" "dns" {
  for_each = var.records
  input    = merge(each.value, { name = each.key })
}

resource "terraform_data" "vps" {
  # Giả lập loại tài nguyên mà đổi cỡ máy = dựng lại máy
  triggers_replace = [var.vps_size]
  input = {
    name    = "labflow-prod"
    size    = var.vps_size
    disk_gb = var.vps_disk_gb
    env     = "prod"
  }
}

resource "terraform_data" "firewall" {
  for_each = var.firewall_rules
  input = {
    name = each.key
    port = each.value.port
    cidr = each.value.cidr
    env  = "prod"
  }
}

# check = còi báo: sai thì CẢNH BÁO, không chặn apply
check "dia_du_lon" {
  assert {
    condition     = var.vps_disk_gb &gt;= 40
    error_message = "Đĩa dưới 40 GB: build ảnh Docker dễ đầy đĩa."
  }
}</code></pre>
<p><strong><code>terraform.tfvars</code></strong>. Địa chỉ <code>192.0.2.x</code> và <code>203.0.113.x</code> là dải địa chỉ dành riêng cho tài liệu, không thuộc ai. Cỡ máy <code>vps-6gb</code> lấy cảm hứng từ VPS 6 GB của cuongthai.com, tên do lab đặt.</p>
<pre><code class="language-hcl">records = {
  app     = { type = "A", content = "192.0.2.10", proxied = true, env = "prod" }
  api     = { type = "A", content = "192.0.2.10", proxied = true, env = "prod" }
  staging = { type = "A", content = "192.0.2.20", proxied = false, env = "staging" }
}

vps_size    = "vps-6gb"
vps_disk_gb = 80

firewall_rules = {
  ssh   = { port = 22, cidr = "203.0.113.7/32" }
  https = { port = 443, cidr = "0.0.0.0/0" }
}</code></pre>
<h4>Đọc trước khi vào <code>gate.mjs</code>: plan lưu ra tệp, plan JSON, và vì sao đổi cỡ máy là "xoá rồi tạo"</h4>
<p>Cổng đọc ba thứ mà các bài trước chỉ nhắc rải rác. Gom lại ở đây:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">plan -out</span><span class="lz-d">Terraform tính kế hoạch rồi lưu ra một tệp nhị phân. Người không mở đọc được tệp này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">show -json</span><span class="lz-d">Đổi tệp đó thành JSON. Mỗi tài nguyên bị đụng tới là một phần tử của mảng resource_changes.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">luật đọc JSON</span><span class="lz-d">policy.mjs hỏi change.actions, change.before, change.after của từng phần tử.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">kết luận</span><span class="lz-d">Còn vi phạm thì cổng thoát mã 1 và apply không chạy.</span></div>
</div>
<ul>
<li><code>terraform plan -out=gate.tfplan</code> lưu kế hoạch ra tệp; <code>terraform show -json gate.tfplan</code> in tệp ấy thành JSON máy đọc được. Cổng và luật cùng đọc <em>một</em> tệp plan, không tính lại lần hai.</li>
<li><code>change.actions</code> là một <em>danh sách</em>: <code>["create"]</code>, <code>["update"]</code>, <code>["delete"]</code>, <code>["no-op"]</code>, hoặc <code>["delete","create"]</code> nghĩa là <strong>thay thế</strong> (xoá cái cũ, dựng cái mới). <code>PROD-NO-DELETE</code> chỉ hỏi "danh sách có chữ <code>delete</code> không", nên xoá thật lẫn thay thế đều dính.</li>
<li>Vì sao <code>terraform_data.vps</code> đổi cỡ thì thay thế, còn đổi đĩa thì không? <code>triggers_replace</code> là danh sách giá trị "gác cổng": đổi một giá trị trong đó, Terraform không sửa tại chỗ mà thay thế tài nguyên. Đổi <code>input</code> (như <code>disk_gb</code>) thì chỉ sửa tại chỗ. Lab dùng cơ chế này để giả lập provider thật, nơi nhiều trường cũng thuộc loại "đổi là phải dựng lại".</li>
<li>Hệ quả cho lab: <em>mọi</em> lần đổi cỡ máy đều có <code>delete</code>, nên đều dính <code>PROD-NO-DELETE</code>. Vì thế kịch bản <code>doi-co-may</code> mong cả <code>PROD-NO-DELETE</code> lẫn <code>COST-BUDGET</code>.</li>
</ul>
<p>Đoạn trích thật từ máy soạn cho hai thay đổi: đổi đĩa 80 → 20 và đổi cỡ máy <code>vps-6gb</code> → <code>vps-16gb</code>. Tôi đã lược, chỉ giữ các trường luật cần; plan JSON thật dài hơn nhiều.</p>
<div class="out">$ terraform plan -out=pr.tfplan &amp;&amp; terraform show -json pr.tfplan   # đổi đĩa 80 → 20, trích terraform_data.vps
{
  "address": "terraform_data.vps",
  "change": {
    "actions": [
      "update"
    ],
    "before": {
      "input": {
        "size": "vps-6gb",
        "disk_gb": 80
      }
    },
    "after": {
      "input": {
        "size": "vps-6gb",
        "disk_gb": 20
      }
    }
  }
}

$ terraform plan -out=pr.tfplan &amp;&amp; terraform show -json pr.tfplan   # đổi cỡ máy vps-6gb → vps-16gb, trích terraform_data.vps
{
  "address": "terraform_data.vps",
  "change": {
    "actions": [
      "delete",
      "create"
    ],
    "before": {
      "input": {
        "size": "vps-6gb",
        "disk_gb": 80
      }
    },
    "after": {
      "input": {
        "size": "vps-16gb",
        "disk_gb": 80
      }
    }
  },
  "action_reason": "replace_because_cannot_update"
}</div>
<p>Đổi đĩa cho <code>actions</code> một phần tử <code>["update"]</code>. Đổi cỡ máy cho <code>["delete","create"]</code>, kèm trường <code>action_reason</code> đứng <em>cạnh</em> <code>change</code> (không nằm trong nó): <code>replace_because_cannot_update</code>, nghĩa là "phải thay thế vì không sửa tại chỗ được". Chỉ cần thấy <code>delete</code> trong danh sách là đủ để luật chặn.</p>
<p><strong><code>gate.mjs</code></strong>. Đọc kỹ ba chỗ: thứ tự bốn cửa; <code>check</code> chỉ in <code>WARN</code> rồi đi tiếp; và policy chạy trên <code>terraform show -json</code> của đúng tệp plan vừa lưu.</p>
<pre><code class="language-javascript">// gate.mjs — cổng kiểm TRƯỚC khi apply. Dùng: node gate.mjs [thư-mục-cấu-hình]
// Thứ tự rẻ → đắt: fmt → validate → plan (+ check) → policy trên plan JSON. Một bước đỏ là dừng.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { evaluate } from './policy.mjs';

const dir = process.argv[2] ?? '.';
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const tf = (sub, ...args) =&gt; spawnSync('terraform', [sub, '-no-color', ...args], { cwd: dir, env, encoding: 'utf8' });
const dong = (nhan, ok, ghiChu = '') =&gt; console.log(&#96;[&#36;{ok}] &#36;{nhan.padEnd(9)} &#36;{ghiChu}&#96;);
const ketThuc = (ok) =&gt; { console.log(ok ? '→ KẾT QUẢ: ĐƯỢC PHÉP APPLY' : '→ KẾT QUẢ: CHẶN — không apply'); process.exit(ok ? 0 : 1); };
const dongDau = (s) =&gt; (s.split('&#92;n').find((l) =&gt; l.trim().startsWith('Error:')) ?? s.split('&#92;n')[0]).trim();
// Lấy dòng lời nhắn (error_message) nằm ngay sau khung "│ …" của Terraform
const loiNhan = (s) =&gt; {
  const l = s.split('&#92;n'); let i = l.map((x) =&gt; x.trim().startsWith('│')).lastIndexOf(true);
  while (i &gt;= 0 &amp;&amp; ++i &lt; l.length) if (l[i].trim()) return l[i].trim();
  return '';
};

// 1. fmt: tệp sai định dạng thì exit code 3
const fmt = tf('fmt', '-check', '-diff');
if (fmt.status !== 0) { dong('fmt', 'FAIL', 'terraform fmt -check thấy tệp sai định dạng'); console.log(fmt.stdout.trimEnd()); ketThuc(false); }
dong('fmt', 'PASS', 'terraform fmt -check');

// 2. validate (cần init; với terraform_data không tải gì)
tf('init', '-input=false');
const val = tf('validate');
if (val.status !== 0) { dong('validate', 'FAIL', dongDau(val.stdout + val.stderr)); ketThuc(false); }
dong('validate', 'PASS', 'terraform validate');

// 3. plan lưu ra tệp; check block chỉ cảnh báo
const plan = tf('plan', '-input=false', '-out=gate.tfplan');
const text = plan.stdout + plan.stderr;
if (plan.status !== 0) { dong('plan', 'FAIL', &#96;&#36;{dongDau(text)} — &#36;{loiNhan(text)}&#96;); ketThuc(false); }
const demAction = { create: 0, update: 0, delete: 0 };
const json = JSON.parse(tf('show', '-json', 'gate.tfplan').stdout);
for (const rc of json.resource_changes ?? []) for (const a of ['create', 'update', 'delete']) if (rc.change.actions.includes(a)) demAction[a]++;
dong('plan', 'PASS', &#96;&#36;{demAction.create} thêm, &#36;{demAction.update} sửa, &#36;{demAction.delete} xoá&#96;);
// check block: plan JSON có mảng "checks"; status "fail" chỉ là cảnh báo
for (const c of json.checks ?? []) {
  if (c.status === 'fail') dong('check', 'WARN', &#96;&#36;{c.address.to_display}: &#36;{c.instances?.[0]?.problems?.[0]?.message ?? ''}  (cảnh báo, không chặn)&#96;);
}

// 4. policy trên plan JSON
const ngoaiLe = existsSync(&#96;&#36;{dir}/exceptions.json&#96;) ? JSON.parse(readFileSync(&#96;&#36;{dir}/exceptions.json&#96;, 'utf8')) : [];
const kq = evaluate(json, ngoaiLe);
for (const b of kq.badExceptions) console.log(&#96;[WARN] ngoai-le  &#36;{b}&#96;);
for (const v of kq.excepted) console.log(&#96;[MIEN] &#36;{v.rule.padEnd(14)} &#36;{v.address} — ngoại lệ: &#36;{v.reason}&#96;);
for (const v of kq.violations) console.log(&#96;[FAIL] &#36;{v.rule.padEnd(14)} &#36;{v.address} — &#36;{v.msg}&#96;);
dong('policy', kq.violations.length ? 'FAIL' : 'PASS', &#96;&#36;{kq.ruleCount} luật, &#36;{kq.violations.length} vi phạm, &#36;{kq.excepted.length} được miễn&#96;);
ketThuc(kq.violations.length === 0);</code></pre>
<p><strong><code>policy.mjs</code></strong> bản khởi đầu. Có hai luật chạy được và bốn việc <code>TODO</code> cho bạn. Chú ý <code>applyExceptions</code> ngây thơ: nó miễn cho bất kỳ ngoại lệ nào khớp tên luật và địa chỉ, không hỏi lý do, không hỏi hạn.</p>
<pre><code class="language-javascript">// policy.mjs — BẢN KHỞI ĐẦU: mới có 2 luật; việc của bạn là thêm 3 luật còn lại (TODO 1–3) và siết ngoại lệ (TODO 4)
// MÔ PHỎNG (không phải OPA/Conftest thật): cùng ý tưởng "đọc plan JSON, trả về danh sách vi phạm".

export const SIZE_ALLOW = ['vps-2gb', 'vps-6gb', 'vps-16gb'];
// Bảng giá DO LAB TỰ ĐẶT (đơn vị lab, không phải tiền thật). Bài 10.5 dùng Infracost để lấy giá thật.
export const PRICE = { 'vps-2gb': 2, 'vps-6gb': 5, 'vps-16gb': 12, 'vps-64gb': 40 };
export const BUDGET_DELTA = 5;

const hasAction = (rc, a) =&gt; rc.change.actions.includes(a);

function ruleProdNoDelete(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    if (hasAction(rc, 'delete') &amp;&amp; rc.change.before?.input?.env === 'prod')
      out.push({ rule: 'PROD-NO-DELETE', address: rc.address, msg: 'xoá/dựng lại tài nguyên env=prod' });
  }
  return out;
}

function ruleSizeAllow(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    const size = rc.change.after?.input?.size;
    if (size !== undefined &amp;&amp; !SIZE_ALLOW.includes(size))
      out.push({ rule: 'SIZE-ALLOW', address: rc.address, msg: &#96;cỡ máy "&#36;{size}" không nằm trong danh sách cho phép&#96; });
  }
  return out;
}

// TODO 1: ruleProxyProdA   — bản ghi A, env=prod, mà proxied !== true
// TODO 2: ruleSshWorld     — port 22 với cidr 0.0.0.0/0 hoặc ::/0
// TODO 3: ruleCostBudget   — tổng (giá sau - giá trước) của cỡ máy &gt; BUDGET_DELTA
export const RULES = [ruleProdNoDelete, ruleSizeAllow];

// Bản NGÂY THƠ: ngoại lệ nào khớp rule + address là được miễn, không hỏi lý do, không hỏi hạn.
// TODO 4: bắt buộc reason (&gt;= 10 ký tự) và expires (YYYY-MM-DD, là ngày CÓ THẬT, chưa qua hạn) như bản lời giải.
export function applyExceptions(violations, exceptions) {
  const con = [], duocMien = [];
  for (const v of violations) {
    const e = exceptions.find((x) =&gt; x.rule === v.rule &amp;&amp; x.address === v.address);
    if (e) duocMien.push({ ...v, reason: e.reason ?? '(không ghi)' }); else con.push(v);
  }
  return { violations: con, excepted: duocMien, badExceptions: [] };
}

export function evaluate(plan, exceptions = [], now = new Date()) {
  const all = RULES.flatMap((r) =&gt; r(plan));
  return { ...applyExceptions(all, exceptions), ruleCount: RULES.length };
}</code></pre>
<p><strong><code>suite.mjs</code></strong>. Mỗi kịch bản là một đoạn thay chữ trong <code>terraform.tfvars</code> (hoặc thêm một tệp, hoặc thêm <code>exceptions.json</code>) cùng với <code>expect</code>: cổng có phải chặn không, và chặn bởi những luật nào. Suite dựng hạ tầng nền một lần trong thư mục tạm của hệ điều hành, rồi với mỗi kịch bản sao nền ra, sửa, chạy <code>gate.mjs</code>. Đọc <code>expect</code> của từng dòng trước khi chạy: đó là đặc tả bạn đang lập trình theo.</p>
<pre><code class="language-javascript">// suite.mjs — bộ test hồi quy cho CỔNG: mỗi kịch bản = một thay đổi + kết luận mong đợi.
// Dùng: node suite.mjs            chạy cả bộ, in bảng đúng/sai
//       node suite.mjs xoa-prod   in toàn bộ output của gate cho một kịch bản
import { spawnSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = path.dirname(fileURLToPath(import.meta.url));
const tmp = process.env.SUITE_TMP ?? path.join(tmpdir(), 'labflow-suite');
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const bo = (src) =&gt; !/(&#92;.terraform|terraform&#92;.tfstate|gate&#92;.tfplan|exceptions&#92;.json)/.test(src);
const SSH = ['ssh   = { port = 22, cidr = "203.0.113.7/32" }', 'ssh   = { port = 22, cidr = "0.0.0.0/0" }'];
const THEM = (dong) =&gt; ['staging = {', &#96;&#36;{dong}&#92;n  staging = {&#96;];
const NGOAI_LE = (reason, expires) =&gt; [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]', reason, expires }];

// expect: chan = cổng phải chặn?  rules = tập luật/bước phải báo FAIL
export const KICH_BAN = [
  { ten: 'them-ban-ghi', thay: [THEM('docs    = { type = "CNAME", content = "app.example.test", proxied = false, env = "staging" }')], expect: { chan: false, rules: [] } },
  { ten: 'fmt-sai', tep: { 'extra.tf': 'locals {&#92;nghi_chu   =   "thụt lề sai"&#92;n  x = 1&#92;n}&#92;n' }, expect: { chan: true, rules: ['fmt'] } },
  { ten: 'type-sai', thay: [THEM('docs    = { type = "MX", content = "mail.example.test", proxied = false, env = "staging" }')], expect: { chan: true, rules: ['plan'] } },
  { ten: 'dia-nho', thay: [['vps_disk_gb = 80', 'vps_disk_gb = 20']], expect: { chan: false, rules: [] } },
  { ten: 'xoa-prod', thay: [['  api     = { type = "A", content = "192.0.2.10", proxied = true, env = "prod" }&#92;n', '']], expect: { chan: true, rules: ['PROD-NO-DELETE'] } },
  { ten: 'doi-co-may', thay: [['"vps-6gb"', '"vps-16gb"']], expect: { chan: true, rules: ['PROD-NO-DELETE', 'COST-BUDGET'] } },
  { ten: 'co-may-la', thay: [['"vps-6gb"', '"vps-64gb"']], expect: { chan: true, rules: ['PROD-NO-DELETE', 'SIZE-ALLOW', 'COST-BUDGET'] } },
  { ten: 'ssh-mo', thay: [SSH], expect: { chan: true, rules: ['SSH-WORLD'] } },
  { ten: 'dns-khong-proxy', thay: [['app     = { type = "A", content = "192.0.2.10", proxied = true', 'app     = { type = "A", content = "192.0.2.10", proxied = false']], expect: { chan: true, rules: ['PROXY-PROD-A'] } },
  { ten: 'ngoai-le-day-du', thay: [SSH], ngoaiLe: NGOAI_LE('mở 30 phút để thử từ mạng ký túc xá, ticket LAB-10', '2027-06-30'), expect: { chan: false, rules: [] } },
  { ten: 'ngoai-le-tron', thay: [SSH], ngoaiLe: [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]' }], expect: { chan: true, rules: ['SSH-WORLD'] } },
  { ten: 'ngoai-le-het-han', thay: [SSH], ngoaiLe: NGOAI_LE('mở tạm để thử từ mạng ký túc xá', '2026-01-31'), expect: { chan: true, rules: ['SSH-WORLD'] } },
  { ten: 'doi-co-may-ngoai-le', thay: [['"vps-6gb"', '"vps-16gb"']], ngoaiLe: [{ rule: 'PROD-NO-DELETE', address: 'terraform_data.vps', reason: 'nâng RAM đã duyệt, có bản sao lưu trước', expires: '2027-06-30' }], expect: { chan: true, rules: ['COST-BUDGET'] } },
];

function sao(tu, den) { rmSync(den, { recursive: true, force: true }); mkdirSync(path.dirname(den), { recursive: true }); cpSync(tu, den, { recursive: true, filter: bo }); }

function chayKichBan(nen, kb) {
  const d = path.join(tmp, 'kb-' + kb.ten);
  cpSync(nen, d, { recursive: true, force: true, filter: (s) =&gt; !/gate&#92;.tfplan/.test(s) });
  let tv = readFileSync(path.join(d, 'terraform.tfvars'), 'utf8');
  for (const [a, b] of kb.thay ?? []) { if (!tv.includes(a)) throw new Error(&#96;không thấy "&#36;{a}" trong terraform.tfvars&#96;); tv = tv.replace(a, b); }
  writeFileSync(path.join(d, 'terraform.tfvars'), tv);
  for (const [t, nd] of Object.entries(kb.tep ?? {})) writeFileSync(path.join(d, t), nd);
  if (kb.ngoaiLe) writeFileSync(path.join(d, 'exceptions.json'), JSON.stringify(kb.ngoaiLe, null, 2));
  const r = spawnSync(process.execPath, ['gate.mjs', '.'], { cwd: d, env, encoding: 'utf8' });
  const out = r.stdout + r.stderr;
  const rules = [...out.matchAll(/^&#92;[FAIL&#92;] (&#92;S+)/gm)].map((m) =&gt; m[1]).filter((x) =&gt; x !== 'policy');
  return { out, chan: r.status !== 0, rules: [...new Set(rules)] };
}

const nen = path.join(tmp, 'nen');
sao(goc, nen); // bản sao sạch của chính thư mục này, rồi dựng hạ tầng nền
spawnSync('terraform', ['init', '-no-color', '-input=false'], { cwd: nen, env });
const ap = spawnSync('terraform', ['apply', '-no-color', '-auto-approve', '-input=false'], { cwd: nen, env, encoding: 'utf8' });
if (ap.status !== 0) { console.error(ap.stdout + ap.stderr); process.exit(2); }

const chon = process.argv[2];
if (chon) {
  const kb = KICH_BAN.find((k) =&gt; k.ten === chon);
  if (!kb) { console.error('không có kịch bản ' + chon + '. Có: ' + KICH_BAN.map((k) =&gt; k.ten).join(', ')); process.exit(2); }
  process.stdout.write(chayKichBan(nen, kb).out);
  process.exit(0);
}

let dung = 0;
const tom = (c, r) =&gt; &#96;&#36;{c ? 'CHẶN' : 'CHO QUA'}&#36;{r.length ? ' [' + r.join(', ') + ']' : ''}&#96;;
for (const kb of KICH_BAN) {
  const got = chayKichBan(nen, kb);
  const e = kb.expect;
  const khop = got.chan === e.chan &amp;&amp; [...e.rules].sort().join() === [...got.rules].sort().join();
  if (khop) dung++;
  console.log(&#96;&#36;{khop ? '✔' : '✘'} &#36;{kb.ten.padEnd(20)} &#36;{khop ? tom(got.chan, got.rules) : &#96;mong &#36;{tom(e.chan, e.rules)}, gate cho &#36;{tom(got.chan, got.rules)}&#96;}&#96;);
}
console.log(&#96;&#92;n&#36;{dung}/&#36;{KICH_BAN.length} kịch bản đúng kỳ vọng&#96;);
process.exit(dung === KICH_BAN.length ? 0 : 1);</code></pre>
<p>Dựng thư mục và thử trước khi sửa gì. Ba lệnh đầu chỉ để bạn thấy hạ tầng nền thật sự được tạo; suite tự dựng bản riêng của nó.</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/ch10/labflow &amp;&amp; cd ~/iac-lab/ch10/labflow
# chép main.tf, terraform.tfvars, gate.mjs, policy.mjs, suite.mjs vào đây
terraform fmt -check &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve
terraform state list</code></pre>
<p>Trên máy soạn (tôi chạy trong một thư mục tạm). <code>terraform fmt -check</code> thật không in gì khi sạch, nên script in thêm dòng <code>exit 0</code> để bạn thấy nó thoát mã 0; với <code>apply</code> tôi chỉ chép dòng cuối:</p>
<div class="out">$ terraform fmt -check
exit 0
$ terraform apply -auto-approve  (dòng cuối)
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.dns["api"]
terraform_data.dns["app"]
terraform_data.dns["staging"]
terraform_data.firewall["https"]
terraform_data.firewall["ssh"]
terraform_data.vps</div>
<p>Sáu tài nguyên, chưa một dòng policy nào. Đó là "nhà" ở trạng thái sạch. Bây giờ chạy cả bộ kịch bản với <code>policy.mjs</code> khởi đầu:</p>
<pre><code class="language-bash">node suite.mjs</code></pre>
<div class="out">$ node suite.mjs
✔ them-ban-ghi         CHO QUA
✔ fmt-sai              CHẶN [fmt]
✔ type-sai             CHẶN [plan]
✔ dia-nho              CHO QUA
✔ xoa-prod             CHẶN [PROD-NO-DELETE]
✘ doi-co-may           mong CHẶN [PROD-NO-DELETE, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE]
✘ co-may-la            mong CHẶN [PROD-NO-DELETE, SIZE-ALLOW, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE, SIZE-ALLOW]
✘ ssh-mo               mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ dns-khong-proxy      mong CHẶN [PROXY-PROD-A], gate cho CHO QUA
✔ ngoai-le-day-du      CHO QUA
✘ ngoai-le-tron        mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ ngoai-le-het-han     mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ doi-co-may-ngoai-le  mong CHẶN [COST-BUDGET], gate cho CHO QUA

6/13 kịch bản đúng kỳ vọng</div>
<p>Dòng cuối là điểm xuất phát của bạn. Đọc kỹ ba điều trước khi làm gì:</p>
<ul>
<li><code>fmt-sai</code> và <code>type-sai</code> được chặn dù bạn chưa viết luật nào: đó là việc của cửa 1 và cửa 3, không cần policy.</li>
<li><code>xoa-prod</code> đã đúng nhờ luật <code>PROD-NO-DELETE</code> có sẵn.</li>
<li><code>ngoai-le-day-du</code> mang dấu ✔ nhưng <strong>đúng do nhầm</strong>: bản khởi đầu chưa có luật SSH nên chẳng có gì để miễn. Dấu xanh này sẽ không vỡ khi bạn thêm luật, nhưng ý nghĩa của nó đổi hẳn: từ lúc đó nó chứng minh cơ chế ngoại lệ hoạt động.</li>
</ul>
<p>Xem một kịch bản hỏng ở dạng chi tiết (<code>node suite.mjs ssh-mo</code>). Đây là hành vi bạn cần sửa: SSH mở ra cả internet, và cổng nói "được phép apply".</p>
<div class="out">$ node suite.mjs ssh-mo
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      0 thêm, 1 sửa, 0 xoá
[PASS] policy    2 luật, 0 vi phạm, 0 được miễn
→ KẾT QUẢ: ĐƯỢC PHÉP APPLY</div>

<h3>Năm luật: mỗi luật báo lỗi gì</h3>
<p>Suite so sánh <em>tên luật</em> bị báo FAIL, nên bạn phải dùng đúng tên này. Hai luật đầu đã có.</p>
<table>
<thead><tr><th>Tên luật</th><th>Chặn khi</th><th>Nguồn ý tưởng</th></tr></thead>
<tbody>
<tr><td><code>PROD-NO-DELETE</code></td><td>Hành động của tài nguyên có <code>delete</code> (xoá hẳn, hoặc dựng lại <code>delete,create</code>) và <code>before.input.env</code> là <code>prod</code></td><td>Bài 10.4</td></tr>
<tr><td><code>SIZE-ALLOW</code></td><td><code>after.input.size</code> không nằm trong <code>SIZE_ALLOW</code></td><td>Bài 10.4</td></tr>
<tr><td><code>PROXY-PROD-A</code></td><td><code>after.input</code> là bản ghi <code>type = "A"</code>, <code>env = "prod"</code>, và <code>proxied</code> khác <code>true</code></td><td>Bài 10.3 (cấu hình sai hay gặp)</td></tr>
<tr><td><code>SSH-WORLD</code></td><td><code>after.input.port</code> là 22 và <code>cidr</code> là <code>0.0.0.0/0</code> hoặc <code>::/0</code></td><td>Bài 10.3 (cổng mở)</td></tr>
<tr><td><code>COST-BUDGET</code></td><td>Tổng (giá cỡ máy sau − giá cỡ máy trước) của cả plan lớn hơn <code>BUDGET_DELTA</code> (đơn vị lab)</td><td>Bài 10.5</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>Vì sao luật nằm trên plan chứ không trên mã nguồn?</strong> Mã nguồn nói "tôi muốn gì"; plan nói "Terraform sắp làm gì với cái đang có". Chỉ plan mới thấy được <code>delete</code> do bạn xoá một khoá khỏi map, hay do <code>triggers_replace</code> đổi. Với provider thật, các trường nằm ở <code>after.type</code>, <code>after.proxied</code> thay vì <code>after.input.*</code>; bài 10.4, mục "Cùng ý đó với provider thật", chỉ rõ cách đổi.</p></div>

<h3>Gợi ý ba bậc</h3>
<p>Kẹt 15 phút mới đọc bậc 1. Mỗi bậc cụ thể hơn bậc trước.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Chạy <code>node suite.mjs ten-kich-ban</code> cho một dòng ✘ và đọc output của gate: plan nói "sửa" hay "xoá"? Luật của bạn nên nhìn vào <code>before</code> hay <code>after</code>?</li>
<li>Tài nguyên bị <em>xoá</em> không có <code>after</code> (nó là <code>null</code>). Luật nào cần cẩn thận với điều đó?</li>
<li>Ngoại lệ là một cánh cửa. Hỏi: ai đó có thể thêm một dòng vào <code>exceptions.json</code> mà không ai biết vì sao không?</li>
</ul>
<h4>Bậc 2 — công cụ cần dùng</h4>
<ul>
<li>Mỗi luật là một hàm <code>(plan) =&gt; mảng vi phạm</code>, đi qua <code>plan.resource_changes</code>. Sao chép <code>ruleSizeAllow</code> làm khuôn.</li>
<li>Nhớ thêm hàm vào mảng <code>RULES</code>. Quên bước này là lỗi phổ biến nhất: luật tồn tại nhưng không bao giờ chạy.</li>
<li>Chi phí: dùng bảng <code>PRICE</code>. Với tài nguyên có <code>before</code>, trừ giá; có <code>after</code>, cộng giá. Cả plan cộng một lần.</li>
<li>Ngày hết hạn: so <code>new Date(e.expires + 'T23:59:59Z')</code> với <code>now</code> (tham số của <code>evaluate</code>, để test thay được "bây giờ"). Cẩn thận hai ngày "đúng mẫu mà sai lịch": <code>2026-13-45</code> cho <code>Invalid Date</code>, và so sánh với <code>Invalid Date</code> luôn ra <code>false</code> nên ngoại lệ không bao giờ hết hạn; còn <code>2026-02-31</code> bị JavaScript cuộn thành 03/03. Kiểm <code>Number.isNaN(d.getTime())</code>, và kiểm <code>d.toISOString().slice(0, 10)</code> phải bằng đúng chuỗi ban đầu.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li><code>PROXY-PROD-A</code>: lấy <code>const a = rc.change.after?.input</code>, rồi kiểm <code>a?.type === 'A' &amp;&amp; a.env === 'prod' &amp;&amp; a.proxied !== true</code>. Dùng <code>!== true</code> chứ không <code>=== false</code>, để giá trị thiếu cũng bị bắt.</li>
<li><code>applyExceptions</code>: lọc danh sách ngoại lệ thành hai nhóm (hợp lệ, bị bỏ kèm lý do), rồi chỉ dùng nhóm hợp lệ để miễn. Trả thêm <code>badExceptions</code> để cổng in <code>WARN</code>.</li>
<li>Bạn đã thêm đủ ba luật mà suite vẫn đỏ <code>ngoai-le-tron</code>? Gần như chắc chắn bạn chưa sửa <code>applyExceptions</code>: chữ ký hàm bản lời giải nhận thêm tham số <code>now</code>.</li>
</ul>

<h3>Làm từng bước, kèm bằng chứng</h3>
<h4>Bước A — thêm đúng một luật, thấy con số nhích</h4>
<p>Thêm <code>ruleSshWorld</code> (xem lời giải nếu cần) vào <code>policy.mjs</code>, đặt tên vào <code>RULES</code>, rồi chạy lại. Máy soạn, đúng thao tác ấy:</p>
<div class="out">$ node suite.mjs   (sau khi thêm ruleSshWorld vào RULES)
✔ them-ban-ghi         CHO QUA
✔ fmt-sai              CHẶN [fmt]
✔ type-sai             CHẶN [plan]
✔ dia-nho              CHO QUA
✔ xoa-prod             CHẶN [PROD-NO-DELETE]
✘ doi-co-may           mong CHẶN [PROD-NO-DELETE, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE]
✘ co-may-la            mong CHẶN [PROD-NO-DELETE, SIZE-ALLOW, COST-BUDGET], gate cho CHẶN [PROD-NO-DELETE, SIZE-ALLOW]
✔ ssh-mo               CHẶN [SSH-WORLD]
✘ dns-khong-proxy      mong CHẶN [PROXY-PROD-A], gate cho CHO QUA
✔ ngoai-le-day-du      CHO QUA
✘ ngoai-le-tron        mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ ngoai-le-het-han     mong CHẶN [SSH-WORLD], gate cho CHO QUA
✘ doi-co-may-ngoai-le  mong CHẶN [COST-BUDGET], gate cho CHO QUA

7/13 kịch bản đúng kỳ vọng</div>
<p>Từ 6 lên 7: <code>ssh-mo</code> hết đỏ. Bốn dòng ✘ liên quan tới <code>COST-BUDGET</code> và <code>PROXY-PROD-A</code> còn nguyên, và hai dòng ngoại lệ vẫn sai vì <code>applyExceptions</code> chưa được siết. Đây là cách làm việc thật với một bộ luật: mỗi lần thêm <em>một</em> thứ, chạy lại <em>cả bộ</em>, và đọc con số.</p>
<h4>Bước B — ba luật còn lại và ngoại lệ chặt</h4>
<p>Làm tiếp theo bảng luật. Khi đó chạy kịch bản liên quan để thấy câu chữ cổng in ra. Ví dụ đổi sang cỡ <code>vps-64gb</code> (không nằm trong danh sách, và rất đắt) kích hoạt <em>ba</em> luật cùng lúc:</p>
<div class="out">$ node suite.mjs co-may-la
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      1 thêm, 0 sửa, 1 xoá
[FAIL] PROD-NO-DELETE terraform_data.vps — xoá/dựng lại tài nguyên env=prod
[FAIL] SIZE-ALLOW     terraform_data.vps — cỡ máy "vps-64gb" không nằm trong danh sách cho phép
[FAIL] COST-BUDGET    (cả plan) — chi phí tháng tăng 35 đơn vị lab, trần là 5
[FAIL] policy    5 luật, 3 vi phạm, 0 được miễn
→ KẾT QUẢ: CHẶN — không apply</div>
<p>Mỗi luật nói đúng việc của mình. Cổng không dừng ở luật đầu tiên đỏ, vì người sửa PR muốn biết <em>tất cả</em> những gì sai trong một lần, chứ không phải sửa từng cái rồi đẩy lại ba lượt.</p>
<h4>Bước C — ngoại lệ không còn là lỗ hổng</h4>
<p>Một ngoại lệ không có lý do là lời nói "tin tôi đi". Bản lời giải bỏ ngoại lệ ấy và nói rõ vì sao:</p>
<div class="out">$ node suite.mjs ngoai-le-tron
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      0 thêm, 1 sửa, 0 xoá
[WARN] ngoai-le  ngoại lệ SSH-WORLD @ terraform_data.firewall["ssh"] bị bỏ: thiếu lý do (&gt;= 10 ký tự), thiếu ngày hết hạn YYYY-MM-DD
[FAIL] SSH-WORLD      terraform_data.firewall["ssh"] — cổng 22 mở cho cả internet
[FAIL] policy    5 luật, 1 vi phạm, 0 được miễn
→ KẾT QUẢ: CHẶN — không apply</div>
<p>Và ngoại lệ chỉ miễn đúng luật nó ghi. Đổi cỡ máy lên <code>vps-16gb</code> cần miễn <code>PROD-NO-DELETE</code> (máy bị dựng lại), nhưng khoản chi tăng vượt trần vẫn phải bị chặn, vì không ai xin miễn khoản đó:</p>
<div class="out">$ node suite.mjs doi-co-may-ngoai-le
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      1 thêm, 0 sửa, 1 xoá
[MIEN] PROD-NO-DELETE terraform_data.vps — ngoại lệ: nâng RAM đã duyệt, có bản sao lưu trước
[FAIL] COST-BUDGET    (cả plan) — chi phí tháng tăng 7 đơn vị lab, trần là 5
[FAIL] policy    5 luật, 1 vi phạm, 1 được miễn
→ KẾT QUẢ: CHẶN — không apply</div>
<h4>Bước D — hai cửa không cần policy</h4>
<p>Hai kịch bản này đúng ngay từ bản khởi đầu, nhưng chúng dạy hai điều hay bị nhầm. Một: <code>validate</code> xanh mà <code>plan</code> đỏ.</p>
<div class="out">$ node suite.mjs type-sai
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[FAIL] plan      Error: Invalid value for variable — type chỉ được là A, CNAME hoặc TXT.
→ KẾT QUẢ: CHẶN — không apply</div>
<p>Hai: <code>check</code> không chặn. Đĩa 20 GB làm khối <code>check</code> đỏ, cổng in <code>WARN</code> và vẫn cho qua (<code>dia-nho</code> phải là CHO QUA trong suite):</p>
<div class="out">$ node suite.mjs dia-nho
[PASS] fmt       terraform fmt -check
[PASS] validate  terraform validate
[PASS] plan      0 thêm, 1 sửa, 0 xoá
[WARN] check     check.dia_du_lon: Đĩa dưới 40 GB: build ảnh Docker dễ đầy đĩa.  (cảnh báo, không chặn)
[PASS] policy    5 luật, 0 vi phạm, 0 được miễn
→ KẾT QUẢ: ĐƯỢC PHÉP APPLY</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "validate xanh" không có nghĩa là biến của bạn đúng.</strong> Ở output trên, <code>terraform validate</code> báo PASS cho cấu hình có bản ghi loại <code>MX</code>, rồi <code>plan</code> mới từ chối. Lý do: <code>validate</code> kiểm cấu hình mà không có giá trị biến; khối <code>validation</code> của biến chỉ chạy khi đã có giá trị thật, tức là ở <code>plan</code>. Cách tránh: đừng bao giờ dừng pipeline ở <code>validate</code>; và đặt <code>plan</code> trước mọi bước coi là "đã kiểm".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dấu ✔ không nói luật của bạn đúng.</strong> <code>ngoai-le-day-du</code> xanh ngay từ bản khởi đầu, nhưng chỉ vì luật SSH chưa tồn tại. Một bài test xanh vì <em>không có gì để kiểm</em> còn nguy hiểm hơn một bài đỏ, vì nó khiến bạn ngừng nhìn. Cách tránh: mỗi ca "cho qua" nên đi kèm một ca "chặn" cùng thứ (ở đây là <code>ngoai-le-tron</code>), để một luật bị rơi khỏi <code>RULES</code> làm đỏ ít nhất một dòng.</p></div>

<h3>Gắn cổng vào hai nơi: hook và pull request</h3>
<p>Cổng chạy bằng tay thì chỉ có tác dụng khi người ta nhớ. Hai cách gắn rẻ nhất:</p>
<p><strong>1. Hook pre-commit</strong> (chạy ngay trước khi Git tạo commit) với <code>terraform fmt</code> và gitleaks. Cài bằng cách chép vào <code>.git/hooks/pre-commit</code> rồi <code>chmod +x</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cài: cp hooks/pre-commit .git/hooks/pre-commit &amp;&amp; chmod +x .git/hooks/pre-commit
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

echo "pre-commit: terraform fmt -check"
terraform fmt -check -recursive -no-color

echo "pre-commit: gitleaks (chỉ quét phần đã git add)"
gitleaks git --pre-commit --staged --redact --verbose --no-banner --no-color</code></pre>
<p>Muốn làm lại trên máy bạn, lưu hook thành <code>labflow/hooks/pre-commit</code> rồi dùng một kho Git thử, xong thì xoá:</p>
<pre><code class="language-bash">cd ~/iac-lab/ch10 &amp;&amp; git init -q thu-hook &amp;&amp; cd thu-hook
cp ../labflow/main.tf ../labflow/terraform.tfvars .
cp ../labflow/hooks/pre-commit .git/hooks/pre-commit &amp;&amp; chmod +x .git/hooks/pre-commit
git add main.tf terraform.tfvars &amp;&amp; git commit -m "ha tang LabFlow ban dau"
node -e "const c=require('node:crypto');require('node:fs').writeFileSync('secrets.auto.tfvars','cloudflare_api_token = \\"'+['gh','p_'].join('')+c.randomBytes(18).toString('hex')+'\\"\\n')"
git add secrets.auto.tfvars &amp;&amp; git commit -m "them token (lo tay)"   # phải bị chặn
cd .. &amp;&amp; rm -rf thu-hook</code></pre>
<p>Máy soạn: tôi dựng một kho Git tạm, cài hook này, commit một lần sạch, rồi cố commit một tệp <code>secrets.auto.tfvars</code> chứa token giả. Token giả được <em>ghép lúc chạy</em> từ hai mảnh chuỗi và 36 ký tự ngẫu nhiên, nên không có chuỗi nguyên khối nào trong mã của bài này; gitleaks chạy với <code>--redact</code> nên nó cũng không in token ra. Entropy là số đo độ ngẫu nhiên của chuỗi, đổi mỗi lần chạy.</p>
<div class="out">$ git commit -m "ha tang LabFlow ban dau"
[master (root-commit) 1981eba] ha tang LabFlow ban dau
 2 files changed, 82 insertions(+)
 create mode 100644 main.tf
 create mode 100644 terraform.tfvars
pre-commit: terraform fmt -check
pre-commit: gitleaks (chỉ quét phần đã git add)
12:30PM INF 0 commits scanned.
12:30PM INF scanned ~2002 bytes (2 KB) in 25.4ms
12:30PM INF no leaks found

$ git commit -m "them token (lo tay)"
pre-commit: terraform fmt -check
pre-commit: gitleaks (chỉ quét phần đã git add)
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.784184
File:        secrets.auto.tfvars
Line:        1
Fingerprint: secrets.auto.tfvars:github-pat:1

Finding:     cloudflare_api_token = "REDACTED"
Secret:      REDACTED
RuleID:      cloudflare-api-key
Entropy:     4.784184
File:        secrets.auto.tfvars
Line:        1
Fingerprint: secrets.auto.tfvars:cloudflare-api-key:1

12:30PM INF 0 commits scanned.
12:30PM INF scanned ~66 bytes (66 bytes) in 24.9ms
12:30PM WRN leaks found: 2

$ git log --oneline
1981eba ha tang LabFlow ban dau</div>
<p>Commit đầu qua, commit hai bị chặn, và <code>git log</code> chỉ còn một commit: token chưa vào lịch sử. Một chi tiết nhỏ: gitleaks báo <em>hai</em> luật cho cùng một dòng (<code>github-pat</code> và <code>cloudflare-api-key</code>), vì chuỗi giả khớp mẫu của cả hai. Gặp một dòng bị báo nhiều lần là bình thường.</p>
<p><strong>2. Workflow trên pull request</strong>. Đặt tệp này ở <code>.github/workflows/iac-gate.yml</code> của kho (thư mục <code>labflow/</code> nằm ngay dưới gốc kho).</p>
<pre><code class="language-yaml">name: iac-gate

on:
  pull_request:
    paths:
      - "labflow/**"

permissions:
  contents: read

concurrency:
  group: iac-gate-&#36;{{ github.ref }}
  cancel-in-progress: true

jobs:
  gate:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    defaults:
      run:
        working-directory: labflow
    steps:
      - uses: actions/checkout@v4

      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      # Test cho CHÍNH cổng chạy trước: sửa luật mà làm hỏng luật khác thì đỏ ngay ở đây
      - name: Test đơn vị cho luật (policy.test.mjs)
        run: node --test policy.test.mjs

      - name: Bộ kịch bản có kết luận mong đợi (suite.mjs)
        run: node suite.mjs

      - name: Cổng kiểm (fmt, validate, plan, policy)
        run: node gate.mjs .</code></pre>
<p>Ba lệnh <code>node</code> cuối job đi theo thứ tự rẻ → đắt, đúng tinh thần của cổng: <code>node --test policy.test.mjs</code> mất vài mili giây; <code>node suite.mjs</code> chạy mười ba lần <code>plan</code> nên là bước lâu nhất; <code>node gate.mjs .</code> kiểm đúng thay đổi của PR này. Hai bước đầu là chỗ luận điểm "test cho cổng" có hiệu lực trong CI. Thiếu chúng, một PR sửa <code>policy.mjs</code> chỉ được kiểm <em>bằng chính luật vừa sửa</em>: lỡ làm rơi một luật thì cổng vẫn xanh. Ba lưu ý:</p>
<ul>
<li><code>policy.test.mjs</code> import <code>./policy.mjs</code>, nên chép nó vào <code>labflow/</code> ngay cạnh <code>policy.mjs</code> (bản lời giải để nó ở thư mục <code>loi-giai/</code> cạnh bản <code>policy.mjs</code> đầy đủ).</li>
<li>Bản khởi đầu mới có hai luật nên <code>node suite.mjs</code> đỏ (6/13). Chỉ đặt workflow vào kho sau khi xong yêu cầu 1–6; vì vậy yêu cầu 8 đứng sau chúng.</li>
<li>Một PR vừa sửa luật vừa sửa luôn test và <code>expect</code> thì vẫn tự chấm bài của mình. Hãy để người sở hữu chính sách duyệt các tệp ấy (<code>CODEOWNERS</code>, như ở mục "Nếu… thì sao").</li>
</ul>
<p>Kiểm hai tệp vừa in bằng công cụ chuyên dụng, rồi dùng js-yaml (thư viện Node đọc YAML) đọc lại workflow để chắc thụt lề không hỏng:</p>
<div class="out">$ shellcheck hooks/pre-commit

$ actionlint .github/workflows/iac-gate.yml

js-yaml đọc workflow — khoá cấp cao: name, on, permissions, concurrency, jobs
các bước của job gate: actions/checkout@v4 | hashicorp/setup-terraform@v3 | actions/setup-node@v4 | Test đơn vị cho luật (policy.test.mjs) | Bộ kịch bản có kết luận mong đợi (suite.mjs) | Cổng kiểm (fmt, validate, plan, policy)</div>
<p>Hai chỗ trong workflow đáng giải thích. <code>permissions: contents: read</code> cho token của job quyền tối thiểu. Ghim <code>actions/checkout@v4</code> theo nhãn phiên bản chính là mức cơ bản; mức an toàn hơn là ghim theo mã commit đầy đủ, đúng bài học của sự cố <code>tj-actions/changed-files</code> (tháng 3/2025, GitHub Advisory <code>GHSA-mrrh-fwg8-r2c3</code>: một action phổ biến bị chèn mã làm lộ bí mật trong log CI). Tôi không điền mã commit ở đây vì không thể kiểm nó từ máy soạn: hãy tra trang phát hành của từng action lúc bạn làm.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitHub Actions và không gọi mạng) — trên máy bạn, cần thấy:</strong> đẩy một nhánh có thay đổi trong <code>labflow/</code>, mở pull request: tab Actions hiện job <code>gate</code> chạy sáu bước (checkout, setup Terraform, setup Node, <code>node --test</code>, <code>node suite.mjs</code>, <code>gate.mjs</code>). <strong>Đạt khi</strong> PR xanh với thay đổi vô hại, và đỏ khi bạn cố tình để một tệp <code>.tf</code> sai định dạng. Cổng ở CI này <strong>chưa</strong> thấy được hạ tầng thật: nó chạy trên state rỗng nên mọi thứ đều là <code>create</code>, và luật <code>PROD-NO-DELETE</code> không có đất diễn. Muốn cổng thấy được xoá/thay, plan phải chạy với state từ xa (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>) và danh tính của CI (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>). Đó là việc của chương 11.</p></div>
<p>Một lưu ý về <code>cancel-in-progress: true</code> trong workflow: nó hợp với job chỉ <em>plan</em> (huỷ lượt cũ khi có commit mới thì không mất gì), nhưng <strong>đừng bao giờ</strong> đặt nó cho job <em>apply</em>. Huỷ một apply giữa chừng có thể để lại hạ tầng dở dang. Chương 11 quay lại chuyện này.</p>

<h3>Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td>Luật <code>SSH-WORLD</code> đúng: chặn <code>ssh-mo</code>, không chặn <code>https</code> mở cho mọi nơi</td><td><code>suite.mjs</code> + test đơn vị</td><td>1</td></tr>
<tr><td>Luật <code>PROXY-PROD-A</code> đúng, không chặn bản ghi <code>staging</code></td><td><code>suite.mjs</code>: <code>dns-khong-proxy</code>, <code>them-ban-ghi</code></td><td>1</td></tr>
<tr><td>Luật <code>COST-BUDGET</code>: tính cả giá trước lẫn giá sau, cộng cả plan</td><td><code>suite.mjs</code>: <code>doi-co-may</code>, <code>co-may-la</code>, <code>doi-co-may-ngoai-le</code></td><td>2</td></tr>
<tr><td>Ngoại lệ chặt: bỏ khi thiếu lý do, thiếu hạn, hạn là ngày không có thật, hoặc hết hạn; in cảnh báo rõ</td><td><code>suite.mjs</code>: ba kịch bản <code>ngoai-le-*</code></td><td>2</td></tr>
<tr><td><code>13/13 kịch bản đúng kỳ vọng</code> và mã thoát 0</td><td>dán output</td><td>1</td></tr>
<tr><td><code>policy.test.mjs</code>: mỗi luật mới có ca chặn và ca cho qua; ngoại lệ có ca hết hạn và ca ngày không có thật</td><td><code>node --test</code> xanh</td><td>1</td></tr>
<tr><td>Hook: commit sạch qua, commit có token giả bị chặn, token sinh bằng code</td><td>dán output; <code>grep</code> kho không thấy token</td><td>1</td></tr>
<tr><td><code>actionlint</code> sạch và hai câu nêu giới hạn của cổng trong CI</td><td>dán output + đọc câu</td><td>1</td></tr>
</tbody>
</table>
<p>Sửa <code>suite.mjs</code> cho vừa với lời giải của bạn (đổi <code>expect</code>) là phần này tính 0 điểm. Máy chấm không biết, còn bạn thì biết.</p>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Thêm luật mới làm cổng chặn nhầm một PR tốt?</strong> Thêm kịch bản "phải cho qua" vào suite <em>trước</em>, thấy nó đỏ, rồi sửa luật. Cổng ồn quá thì người ta tắt cổng, và lúc đó mất cả những gì nó bắt được.</li>
<li><strong>Ai đó thêm một dòng vào <code>exceptions.json</code>?</strong> Với lời giải, dòng thiếu lý do hoặc hạn bị bỏ. Nhưng chính tệp ấy vẫn là mã: nó phải nằm trong kho, đi qua PR, và người duyệt tệp nên khác người xin ngoại lệ (trên GitHub có thể dùng tệp <code>CODEOWNERS</code> để buộc điều đó).</li>
<li><strong>Suite của bạn có phụ thuộc vào ngày hôm nay không?</strong> Có. Kịch bản <code>ngoai-le-het-han</code> dùng ngày <code>2026-01-31</code>, đã qua, nên luôn hết hạn. Ngược lại <code>2027-06-30</code> trong các ca "ngoại lệ hợp lệ" sẽ tự thành hết hạn khi ngày ấy tới: lúc đó suite đỏ mà không ai sửa mã. Bài 10.4 tách "bây giờ" ra thành một luật riêng để test thay được; <code>evaluate</code> của lab cũng nhận <code>now</code> làm tham số vì lý do đó. Nếu giữ suite lâu dài, hãy cho <code>suite.mjs</code> truyền một ngày cố định.</li>
</ul>
<p><strong>Góc kẻ xấu, và những vụ có thật.</strong></p>
<ul>
<li><strong>S3 us-east-1, 02/2017.</strong> Bản tường trình chính thức của AWS (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>) kể một lệnh gõ sai tham số gây gián đoạn S3 ở vùng us-east-1. Điều rút ra cho cổng của bạn: một cổng tốt chặn <em>phạm vi</em> thay đổi, không chỉ chặn loại thay đổi. Luật "tổng chi phí tăng quá trần" và luật "xoá tài nguyên prod" cùng một ý: một thao tác không được phép làm nhiều hơn người gõ nó định làm.</li>
<li><strong>GitLab.com, 31/01/2017.</strong> Postmortem chính thức (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">about.gitlab.com</a>): xoá nhầm dữ liệu trên máy CSDL chính, nhiều cơ chế sao lưu không chạy được như mọi người tưởng, và bản dùng được là một snapshot do một kỹ sư tạo tay khoảng sáu giờ trước. Điều rút ra: cổng chặn xoá <em>không thay</em> sao lưu đã diễn tập phục hồi. Hai thứ làm hai việc khác nhau (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4</a>).</li>
<li><strong>Knight Capital, 2012</strong> (chỉ nói định tính, không có trang chính thức đọc được từ máy soạn): một máy chủ lệch cấu hình so với các máy còn lại. Cổng PR không thấy được vụ này, vì cổng chỉ đọc cái nằm trong repo. Máy bị đổi tay ngoài repo là chuyện của phát hiện drift, ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</li>
<li><strong>Việc của chính cuongthai.com, 18/08/2026.</strong> Một lần deploy chết giữa chừng vì <code>no space left on device</code>: đĩa VPS tụt còn 1,8 GB khi build Next.js. Cũng hôm đó, ảnh backend dựng nhầm Dockerfile (nền Alpine/musl mà engine Prisma bản glibc) làm API chết 502 khoảng bảy phút, dù build, đẩy và tráo đều xanh. Khối <code>check "dia_du_lon"</code> trong lab là bản thu nhỏ của bài học thứ nhất. Bài học thứ hai là giới hạn của <em>mọi</em> cổng: <strong>cổng xanh nghĩa là "không vi phạm luật bạn đã viết", không phải "hệ thống chạy được"</strong>. Việc đó cần smoke-test sau deploy, thứ cuongthai.com đã có.</li>
</ul>
<p>Tóm lại cổng này chặn được: cấu hình sai định dạng, sai kiểu, xoá nhầm prod, mở SSH, đổi cỡ máy đắt, bí mật lỡ tay. Cổng này <strong>không</strong> chặn được: drift (ai sửa tay ngoài Terraform), một người có quyền apply đi đường vòng, bí mật đã lộ từ trước, plan hợp lệ nhưng ý đồ sai, và mọi lỗi chỉ hiện lúc ứng dụng chạy.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mọi thay đổi hạ tầng đi bằng PR kèm bản plan. Một job chạy cổng bắt buộc xanh (<em>required status check</em>: điều kiện bắt buộc trước khi cho gộp) rồi mới tới người duyệt. Người duyệt đọc plan, không đọc lại những gì máy đã kiểm.</li>
<li><code>apply</code> chạy từ CI, có người duyệt trên một environment, không chạy từ laptop. Luật policy sống ở một kho riêng, có chủ sở hữu riêng, và sửa luật cũng là một PR.</li>
<li>Luật có phiên bản, có test (như <code>policy.test.mjs</code>), và có ngoại lệ có hạn. Ở công ty lớn hơn, luật thường viết bằng công cụ chuẩn như OPA/Conftest chứ không bằng Node tự chế; ý tưởng giữ nguyên.</li>
<li>Ở dự án outsourcing (như FPT Software), bạn hay <em>nhận lại</em> repo Terraform người khác viết, đôi khi chưa có cổng nào. Việc intern làm được ngay ở tuần đầu: thêm <code>fmt</code> và <code>validate</code> vào CI trước (ít rủi ro nhất), rồi mới đề xuất thêm policy.</li>
<li>Khách hàng có thể bắt dùng Jenkins, GitLab CI hay Azure DevOps thay GitHub Actions. Phần cốt lõi (<code>gate.mjs</code> hay công cụ tương đương) không đổi; chỉ phần "ai gọi nó" đổi. Sẽ học kỹ ở các khoá <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> và <a href="/courses/azure-devops">Azure DevOps</a>.</li>
<li>Quét bí mật và quét cấu hình trong pipeline là phạm vi của khoá <a href="/courses/devsecops">DevSecOps</a>; ở đây bạn chỉ thấy phần quét IaC và hook.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Pipeline kiểm tra IaC của bạn chạy các bước theo thứ tự nào, và vì sao?"</strong></p>
<ul>
<li>Trả lời mẫu: "Từ rẻ tới đắt: fmt, validate, plan, rồi policy trên plan dạng JSON, cuối cùng mới tới người duyệt và apply. Lỗi rẻ nên bị loại trước để khỏi tốn plan, và một bước đỏ thì dừng cho người sửa nhanh."</li>
<li>Đào sâu: "Vì sao policy chạy trên plan chứ không trên mã?" — plan mới có hành động thật (<code>delete</code>, <code>update</code>) sau khi tính cả state; mã không cho biết một dòng bị xoá khỏi map sẽ làm gì.</li>
<li>Lỗi hay gặp: kể tên công cụ mà không nói được thứ tự hay lý do; hoặc nói "chạy hết một lượt cho chắc".</li>
</ul>
<p><strong>2. (Intern → 1 năm) "Terraform validate xanh nhưng plan đỏ. Vì sao có thể?"</strong></p>
<ul>
<li>Trả lời mẫu: "validate kiểm cú pháp, tham chiếu, kiểu, mà không có giá trị biến. Khối validation của biến, và mọi thứ phụ thuộc giá trị thật, chỉ chạy ở plan."</li>
<li>Đào sâu: "Thế <code>check</code> khác <code>validation</code> chỗ nào?" — <code>validation</code> làm plan thất bại; <code>check</code> chỉ cảnh báo và không chặn apply.</li>
<li>Lỗi hay gặp: nghĩ "validate xanh = cấu hình đúng".</li>
</ul>
<p><strong>3. (1–2 năm) "Policy cần một ngoại lệ cho lần xoá hợp lệ. Bạn thiết kế thế nào để ngoại lệ không thành lỗ hổng?"</strong></p>
<ul>
<li>Trả lời mẫu: "Hẹp (đúng một luật, đúng một địa chỉ), có lý do ghi bằng mã phiếu, có ngày hết hạn, và nằm trong tệp do người sở hữu chính sách duyệt. Ngoại lệ thiếu lý do hoặc hết hạn thì bị bỏ và cổng báo."</li>
<li>Đào sâu: "Làm sao biết cơ chế ngoại lệ không hỏng?" — test: một ca ngoại lệ hợp lệ phải qua, một ca thiếu lý do và một ca hết hạn phải bị chặn, và 'bây giờ' phải là tham số để test không tự đỏ theo ngày. Thêm một ca hạn là ngày không có thật (như <code>2026-13-45</code>): nếu cơ chế chỉ kiểm mẫu chữ số thì ca này lọt qua và ngoại lệ sống mãi.</li>
<li>Lỗi hay gặp: dùng ký tự đại diện cho cả nhóm tài nguyên, hoặc cho ngoại lệ sống vĩnh viễn.</li>
</ul>
<p><strong>4. (3 năm trở lên) "Cổng của bạn bỏ lọt gì, và bạn đo độ tin cậy của nó thế nào?"</strong></p>
<ul>
<li>Trả lời mẫu: "Nó chỉ biết luật tôi đã viết, và chỉ thấy cái nằm trong plan. Nó không thấy drift, không thấy giá trị 'known after apply', không thấy lỗi lúc chạy ứng dụng. Tôi đo bằng một suite kịch bản có kết luận mong đợi, và định kỳ cài lỗi vào luật (mutation) xem suite có đỏ không."</li>
<li>Đào sâu: "Plan có giá trị chưa biết thì luật bạn xử lý ra sao?" — theo hướng fail-closed: giá trị chưa biết ở trường mà luật cần thì coi là vi phạm hoặc buộc người xem, thay vì im lặng cho qua.</li>
<li>Lỗi hay gặp: coi "pipeline xanh" là bằng chứng an toàn; hoặc chỉ nói "review kỹ".</li>
</ul>

<h3>Với cuongthai.com: khi nào đáng làm</h3>
<p>cuongthai.com hiện chạy trên một VPS, deploy bằng một script chạy tay, GitHub Actions chỉ chạy lint và typecheck, và có smoke-test sau deploy. Hạ tầng "DNS Cloudflare + một VPS" thay đổi vài lần một năm, một người gõ. Với quy mô đó, một cái cổng nhiều cửa trên plan là <strong>hơi thừa</strong>: người gõ chính là người duyệt, và việc rẻ nhất, hiệu quả nhất là <code>fmt -check</code> với <code>validate</code> trong hook, cộng với việc <em>đọc plan</em> trước khi gõ <code>yes</code>. Gitleaks trong hook thì đáng làm ngay, vì chi phí gần bằng không và hậu quả của một token lọt vào lịch sử Git là xoay toàn bộ khoá.</p>
<p>Cổng đầy đủ bắt đầu đáng khi có một trong ba dấu hiệu: có người thứ hai được đụng hạ tầng (đồ án nhóm SWP391, hoặc một đồng đội ở dự án), có nhiều môi trường mà một lần xoá nhầm prod là mất dịch vụ, hoặc <code>apply</code> được giao cho CI. Khi ấy suite kịch bản là thứ khiến bạn dám sửa luật mà không sợ.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Cài lỗi vào cổng.</strong> Trong bản lời giải, đổi <code>delta &gt; BUDGET_DELTA</code> thành <code>delta &gt;= BUDGET_DELTA</code> rồi chạy suite. Đừng đoán kết quả: chạy, rồi đọc dòng cuối.</li>
</ul>
<p>Với 13 kịch bản gốc, suite vẫn xanh 13/13 dù luật đã sai đúng ở điểm biên: không kịch bản nào có chênh giá <em>đúng bằng</em> 5 (các ca hiện có là 7 và 35). Việc của bạn: thêm một kịch bản có chênh đúng bằng trần, xác nhận nó xanh với lời giải gốc và <strong>đỏ</strong> với bản đã cài lỗi. Đó là bài test cho chính bài test. Dựng ca này có hai cái bẫy:</p>
<ul>
<li><strong>Không có cặp cỡ nào chênh 5.</strong> <code>PRICE</code> là 2 / 5 / 12 / 40 nên mọi cặp chênh 3, 7, 10, 28, 35 hoặc 38. Cách làm: thêm một cỡ vào bảng. Trong <code>policy.mjs</code> thêm <code>'vps-10gb': 10</code> vào <code>PRICE</code> <em>và</em> <code>'vps-10gb'</code> vào <code>SIZE_ALLOW</code> (quên cái sau thì <code>SIZE-ALLOW</code> chặn). Khi đó <code>vps-6gb</code> → <code>vps-10gb</code> chênh đúng 10 − 5 = 5.</li>
<li><strong>Đổi cỡ nào cũng dựng lại máy.</strong> Vì <code>triggers_replace = [var.vps_size]</code>, mọi lần đổi cỡ đều có <code>delete</code> và dính <code>PROD-NO-DELETE</code>; không có cách "đổi cỡ mà không dựng lại". Vậy hãy kèm một ngoại lệ <code>PROD-NO-DELETE</code> hợp lệ cho <code>terraform_data.vps</code>, để chỉ còn luật chi phí bị thử.</li>
</ul>
<pre><code class="language-javascript">// policy.mjs — thêm một cỡ máy vào CẢ HAI bảng
export const SIZE_ALLOW = ['vps-2gb', 'vps-6gb', 'vps-10gb', 'vps-16gb'];
export const PRICE = { 'vps-2gb': 2, 'vps-6gb': 5, 'vps-10gb': 10, 'vps-16gb': 12, 'vps-64gb': 40 };

// suite.mjs — kịch bản thứ 14, đặt trong mảng KICH_BAN
{ ten: 'chi-dung-tran', thay: [['"vps-6gb"', '"vps-10gb"']], ngoaiLe: [{ rule: 'PROD-NO-DELETE', address: 'terraform_data.vps', reason: 'nâng RAM đã duyệt, có bản sao lưu trước', expires: '2027-06-30' }], expect: { chan: false, rules: [] } },</code></pre>
<p>Máy soạn chạy ba lượt: (a) luật cài lỗi với 13 kịch bản gốc; (b) luật gốc <code>&gt;</code> với 14 kịch bản; (c) luật cài lỗi <code>&gt;=</code> với 14 kịch bản. Tôi chỉ chép dòng có ích của mỗi lượt.</p>
<div class="out">$ node suite.mjs   # (a) cài lỗi delta &gt;= BUDGET_DELTA, vẫn 13 kịch bản gốc
13/13 kịch bản đúng kỳ vọng

$ node suite.mjs   # (b) luật gốc &gt;, thêm vps-10gb và kịch bản thứ 14 chi-dung-tran
✔ chi-dung-tran        CHO QUA
14/14 kịch bản đúng kỳ vọng

$ node suite.mjs   # (c) luật cài lỗi &gt;=, cùng 14 kịch bản
✘ chi-dung-tran        mong CHO QUA, gate cho CHẶN [COST-BUDGET]
13/14 kịch bản đúng kỳ vọng</div>
<p>Ba lượt kể một chuyện: (a) luật sai ở điểm biên mà 13 kịch bản gốc vẫn không phát hiện; (b) với luật đúng, ca mới xanh vì chênh đúng 5 phải CHO QUA; (c) với luật cài lỗi, đúng một dòng đỏ là <code>chi-dung-tran</code>, và lý do là <code>COST-BUDGET</code>. Suite giờ có 14 kịch bản, nên số bạn kỳ vọng ở dòng cuối đổi thành 14/14. Ca mới dùng ngoại lệ hết hạn <code>2027-06-30</code> như các ca ngoại lệ khác, nên cùng giới hạn về ngày ở mục "Nếu… thì sao".</p>

<ul>
<li><strong>Fail-closed với giá trị chưa biết.</strong> Nếu cỡ máy lấy từ một giá trị chỉ có sau khi apply, <code>after.input.size</code> sẽ thiếu trong plan JSON và các luật dựa vào nó im lặng cho qua; bài 10.4 gọi đó là "im lặng xanh". Đọc mục ấy rồi sửa luật để trường chưa biết bị coi là vi phạm. Tôi không chạy bản này, nên hãy tự dựng một kịch bản trong suite để chứng minh.</li>
<li><strong>Đưa test sang <code>terraform test</code>.</strong> Với Terraform 1.6 trở lên, kịch bản <code>type-sai</code> có thể viết thành một tệp <code>.tftest.hcl</code>. Đoạn dưới <em>không chạy trong bài này</em> (máy soạn là 1.5.7, chưa có lệnh <code>terraform test</code>); khối <code>run</code> và <code>expect_failures</code> theo <a href="https://developer.hashicorp.com/terraform/language/tests" target="_blank" rel="noopener">tài liệu chính thức</a>, bạn tự chạy và đối chiếu.</li>
</ul>
<pre><code class="language-hcl">run "type_mx_bi_tu_choi" {
  command = plan

  variables {
    records = {
      docs = { type = "MX", content = "mail.example.test", proxied = false, env = "staging" }
    }
    vps_size       = "vps-6gb"
    vps_disk_gb    = 80
    firewall_rules = {}
  }

  expect_failures = [var.records]
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn là Terraform 1.5.7, không có <code>terraform test</code>) — trên máy bạn, cần thấy:</strong> lệnh <code>terraform test</code> báo <code>run "type_mx_bi_tu_choi"</code> là <code>pass</code>, nghĩa là cấu hình bị từ chối đúng như bạn mong. <strong>Đạt khi</strong> đổi <code>"MX"</code> thành <code>"A"</code> thì run đó chuyển thành <code>fail</code>.</p></div>

<h3>🛠 Mốc dự án 10</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (LabFlow hoặc đề riêng). Mốc 5 cho bạn module và môi trường, mốc 6 cho import và drift, mốc 9 cho máy dựng từ image; mốc 10 đặt một cái cổng trước tất cả những thứ đó. Mốc 11 sẽ đặt <code>plan</code> và <code>apply</code> vào CI với OIDC.</p>
<p><strong>Bắt buộc</strong></p>
<ol>
<li>Một lệnh duy nhất trong repo của bạn (<code>make gate</code>, <code>node gate.mjs</code> hay script tương đương) chạy <code>fmt</code> → <code>validate</code> → <code>plan</code> → policy và <strong>thoát khác 0 khi có lỗi</strong>. Công cụ policy tự chọn (Node, hoặc OPA/Conftest nếu bạn đã cài).</li>
<li>Ít nhất <strong>ba luật</strong> chọn từ chính hạ tầng của bạn (không chép nguyên năm luật của lab), mỗi luật có một ca "phải chặn" và một ca "phải cho qua", và một ca ngoại lệ (hợp lệ và không hợp lệ).</li>
<li>Hook pre-commit có <code>fmt</code> và gitleaks, đã thử bằng một commit cố ý có token giả sinh lúc chạy. Dán output; <code>git log -p</code> của repo không được chứa token.</li>
<li>Workflow chạy cổng trên pull request, <code>actionlint</code> sạch. Nếu CI của bạn chưa có state từ xa, ghi rõ cổng ở CI thấy được gì và không thấy gì.</li>
<li><code>docs/gate.md</code>: một bảng "loại lỗi → cửa nào bắt → bài nào của chương 10" và <strong>ba điều cổng của bạn không bắt được</strong>.</li>
</ol>
<p><strong>Nâng cao (tuỳ chọn)</strong>: một kịch bản "cài lỗi vào luật" như thử thách trên; Checkov, tflint hay Infracost thật nếu bạn cài được; <code>terraform test</code> nếu dùng Terraform 1.6 trở lên.</p>
<table>
<thead><tr><th>Đề tài</th><th>Ba luật hợp lý</th></tr></thead>
<tbody>
<tr><td>LabFlow / web đồ án SWP391</td><td>Không xoá bản ghi DNS prod; bản ghi A của prod phải qua proxy; mở SSH ra internet phải có ngoại lệ có hạn</td></tr>
<tr><td>Blog, portfolio</td><td>Bucket ảnh không được công khai ngoài ý định; không xoá bản ghi gốc của tên miền; cỡ máy trong danh sách cho phép</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Không thay máy <code>env=prod</code> mà không có ngoại lệ; prod và dev không dùng chung một giá trị bí mật; trần chi phí tăng mỗi PR</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Cổng CSDL không mở ra internet; cỡ máy trong danh sách; thiếu nhãn <code>env</code> là lỗi</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Xoá một máy ảo phải có ngoại lệ; tên máy theo quy ước; số máy tối đa</td></tr>
<tr><td>Tự chọn</td><td>Đủ năm mục bắt buộc ở trên</td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> <code>make gate</code> (hay tương đương) in kết luận CHẶN cho ít nhất ba thay đổi cố ý sai và CHO QUA cho một thay đổi vô hại, mỗi cái kèm output; hook chặn được commit có token giả; <code>docs/gate.md</code> có ba điều cổng không bắt được. Chưa chạy được CI thật thì ghi "chưa chạy trên máy thật", đừng ghi là đã đạt.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Ba luật còn thiếu</h4>
<p><strong><code>policy.mjs</code></strong> (phần thêm vào; hai luật đầu giữ nguyên):</p>
<pre><code class="language-javascript">function ruleProxyProdA(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    const a = rc.change.after?.input;
    if (rc.type === 'terraform_data' &amp;&amp; a?.type === 'A' &amp;&amp; a.env === 'prod' &amp;&amp; a.proxied !== true)
      out.push({ rule: 'PROXY-PROD-A', address: rc.address, msg: 'bản ghi A của prod phải đi qua proxy (proxied=true)' });
  }
  return out;
}

function ruleSshWorld(plan) {
  const out = [];
  for (const rc of plan.resource_changes ?? []) {
    const a = rc.change.after?.input;
    if (a?.port === 22 &amp;&amp; ['0.0.0.0/0', '::/0'].includes(a.cidr))
      out.push({ rule: 'SSH-WORLD', address: rc.address, msg: 'cổng 22 mở cho cả internet' });
  }
  return out;
}

function ruleCostBudget(plan) {
  let delta = 0;
  for (const rc of plan.resource_changes ?? []) {
    const b = rc.change.before?.input?.size, a = rc.change.after?.input?.size;
    if (b !== undefined) delta -= PRICE[b] ?? 0;
    if (a !== undefined) delta += PRICE[a] ?? 0;
  }
  return delta &gt; BUDGET_DELTA
    ? [{ rule: 'COST-BUDGET', address: '(cả plan)', msg: &#96;chi phí tháng tăng &#36;{delta} đơn vị lab, trần là &#36;{BUDGET_DELTA}&#96; }]
    : [];
}</code></pre>
<p>Và danh sách luật, đừng quên:</p>
<pre><code class="language-javascript">export const RULES = [ruleProdNoDelete, ruleSizeAllow, ruleProxyProdA, ruleSshWorld, ruleCostBudget];</code></pre>
<p>Hai chi tiết: <code>rc.change.after?.input</code> dùng <code>?.</code> vì tài nguyên bị xoá có <code>after</code> là <code>null</code>; và <code>ruleCostBudget</code> cộng cả plan một lần rồi mới so với trần, nên nó báo một vi phạm cho cả plan (<code>(cả plan)</code>) chứ không phải một vi phạm cho mỗi máy.</p>
<h4>Ngoại lệ chặt</h4>
<pre><code class="language-javascript">// Ngoại lệ hợp lệ = đủ rule + address + reason (&gt;= 10 ký tự) + expires (ngày ISO, chưa qua hạn)
export function applyExceptions(violations, exceptions, now = new Date()) {
  const bad = [];
  const ok = exceptions.filter((e) =&gt; {
    const lyDo = [];
    if (!e.reason || e.reason.trim().length &lt; 10) lyDo.push('thiếu lý do (&gt;= 10 ký tự)');
    if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(e.expires ?? '')) lyDo.push('thiếu ngày hết hạn YYYY-MM-DD');
    else {
      const d = new Date(e.expires + 'T23:59:59Z');
      // Đúng mẫu chưa đủ: "2026-13-45" ra Invalid Date (so sánh với NaN luôn false ⇒ sống vĩnh viễn);
      // "2026-02-31" lại bị JS cuộn thành 03/03. Nên kiểm cả NaN lẫn "ngày đọc ngược ra khác ngày ghi".
      if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== e.expires) lyDo.push(&#96;ngày không hợp lệ &#36;{e.expires}&#96;);
      else if (d &lt; now) lyDo.push(&#96;đã hết hạn &#36;{e.expires}&#96;);
    }
    if (lyDo.length) bad.push(&#96;ngoại lệ &#36;{e.rule} @ &#36;{e.address} bị bỏ: &#36;{lyDo.join(', ')}&#96;);
    return lyDo.length === 0;
  });
  const con = [];
  const duocMien = [];
  for (const v of violations) {
    const e = ok.find((x) =&gt; x.rule === v.rule &amp;&amp; x.address === v.address);
    if (e) duocMien.push({ ...v, reason: e.reason, expires: e.expires });
    else con.push(v);
  }
  return { violations: con, excepted: duocMien, badExceptions: bad };
}</code></pre>
<p>Chú ý nhánh kiểm ngày. Mẫu <code>^&#92;d{4}-&#92;d{2}-&#92;d{2}$</code> chỉ kiểm hình dạng chuỗi, chưa kiểm lịch: <code>2026-13-45</code> qua được mẫu, nhưng <code>new Date('2026-13-45T23:59:59Z')</code> là <code>Invalid Date</code> mà <code>Invalid Date &lt; now</code> luôn là <code>false</code>, nên một kiểm tra chỉ có <code>&lt; now</code> sẽ coi ngoại lệ ấy là chưa hết hạn <em>mãi mãi</em>. Đó đúng là lỗ hổng "ngoại lệ sống vĩnh viễn" mà bài đang bịt. Vì vậy nhánh này bỏ ngoại lệ nếu <code>Number.isNaN(d.getTime())</code>. Nó còn so <code>d.toISOString().slice(0, 10)</code> với chuỗi gốc, vì JavaScript lặng lẽ cuộn <code>2026-02-31</code> thành 03/03/2026 mà không báo lỗi. Cả hai ca có test riêng ở dưới.</p>
<pre><code class="language-javascript">export function evaluate(plan, exceptions = [], now = new Date()) {
  const all = RULES.flatMap((r) =&gt; r(plan));
  return { ...applyExceptions(all, exceptions, now), ruleCount: RULES.length };
}</code></pre>
<p><code>gate.mjs</code> không phải sửa: nó đã đọc <code>kq.badExceptions</code> và in <code>WARN</code>. Chạy cả bộ với lời giải, máy soạn:</p>
<div class="out">$ node suite.mjs
✔ them-ban-ghi         CHO QUA
✔ fmt-sai              CHẶN [fmt]
✔ type-sai             CHẶN [plan]
✔ dia-nho              CHO QUA
✔ xoa-prod             CHẶN [PROD-NO-DELETE]
✔ doi-co-may           CHẶN [PROD-NO-DELETE, COST-BUDGET]
✔ co-may-la            CHẶN [PROD-NO-DELETE, SIZE-ALLOW, COST-BUDGET]
✔ ssh-mo               CHẶN [SSH-WORLD]
✔ dns-khong-proxy      CHẶN [PROXY-PROD-A]
✔ ngoai-le-day-du      CHO QUA
✔ ngoai-le-tron        CHẶN [SSH-WORLD]
✔ ngoai-le-het-han     CHẶN [SSH-WORLD]
✔ doi-co-may-ngoai-le  CHẶN [COST-BUDGET]

13/13 kịch bản đúng kỳ vọng</div>
<h4>Test đơn vị cho luật</h4>
<p>Test dựng plan JSON <em>bằng tay</em> nên chạy trong vài mili giây và không cần Terraform. <code>NOW</code> cố định để test không đổi theo ngày.</p>
<pre><code class="language-javascript">// policy.test.mjs — test đơn vị cho luật: nạp plan JSON TỰ VIẾT, không cần terraform
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from './policy.mjs';

const rc = (address, actions, before, after) =&gt; ({ address, type: 'terraform_data', change: { actions, before, after } });
const plan = (...rcs) =&gt; ({ resource_changes: rcs });
const NOW = new Date('2026-12-09T00:00:00Z'); // "bây giờ" cố định: test không đổi theo ngày
const rules = (p, e = []) =&gt; evaluate(p, e, NOW).violations.map((v) =&gt; v.rule);
const dns = (name, type, proxied, env) =&gt; rc(&#96;terraform_data.dns["&#36;{name}"]&#96;, ['create'], null, { input: { name, type, proxied, env } });
const doiMay = (truoc, sau) =&gt; rc('terraform_data.vps', ['delete', 'create'], { input: { env: 'prod', size: truoc } }, { input: { env: 'prod', size: sau } });
const SSH = rc('terraform_data.firewall["ssh"]', ['create'], null, { input: { port: 22, cidr: '::/0' } });
const NGOAI_LE = (expires) =&gt; [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]', reason: 'mở tạm để thử từ ký túc xá, LAB-10', expires }];

test('xoá tài nguyên env=prod bị chặn', () =&gt; {
  const p = plan(rc('terraform_data.dns["api"]', ['delete'], { input: { env: 'prod' } }, null));
  assert.deepEqual(rules(p), ['PROD-NO-DELETE']);
});

test('xoá tài nguyên env=staging được phép', () =&gt; {
  const p = plan(rc('terraform_data.dns["staging"]', ['delete'], { input: { env: 'staging' } }, null));
  assert.equal(evaluate(p, [], NOW).violations.length, 0);
});

test('SSH mở cho cả internet bị chặn, HTTPS mở thì không', () =&gt; {
  const ssh = plan(rc('terraform_data.firewall["ssh"]', ['update'], { input: { port: 22, cidr: '203.0.113.7/32' } }, { input: { port: 22, cidr: '0.0.0.0/0' } }));
  const https = plan(rc('terraform_data.firewall["https"]', ['create'], null, { input: { port: 443, cidr: '0.0.0.0/0' } }));
  assert.deepEqual(rules(ssh), ['SSH-WORLD']);
  assert.equal(evaluate(https, [], NOW).violations.length, 0);
});

test('PROXY-PROD-A: bản ghi A của prod không proxy bị chặn', () =&gt; {
  assert.deepEqual(rules(plan(dns('app', 'A', false, 'prod'))), ['PROXY-PROD-A']);
});

test('PROXY-PROD-A: proxied=true, hoặc staging, hoặc không phải loại A thì qua', () =&gt; {
  assert.equal(rules(plan(dns('app', 'A', true, 'prod'))).length, 0);
  assert.equal(rules(plan(dns('staging', 'A', false, 'staging'))).length, 0);
  assert.equal(rules(plan(dns('docs', 'CNAME', false, 'prod'))).length, 0);
});

test('COST-BUDGET: chênh 7 đơn vị lab (6gb → 16gb) bị chặn, kèm số tiền trong thông báo', () =&gt; {
  const v = evaluate(plan(doiMay('vps-6gb', 'vps-16gb')), [], NOW).violations.find((x) =&gt; x.rule === 'COST-BUDGET');
  assert.ok(v, 'phải có vi phạm COST-BUDGET');
  assert.match(v.msg, /tăng 7 /);
});

test('COST-BUDGET: chênh đúng bằng trần (5), chênh nhỏ hơn và giảm giá đều qua; chỉ "lớn hơn" mới chặn', () =&gt; {
  const khong = (p) =&gt; !rules(p).includes('COST-BUDGET');
  const maySau = (size) =&gt; rc('terraform_data.vps', ['create'], null, { input: { env: 'staging', size } });
  assert.ok(khong(plan(maySau('vps-6gb'))), 'tạo máy mới giá 5: chênh đúng 5, không &gt; 5');
  assert.ok(khong(plan(doiMay('vps-2gb', 'vps-6gb'))), 'chênh 3 ≤ 5');
  assert.ok(khong(plan(doiMay('vps-16gb', 'vps-6gb'))), 'giảm giá');
});

test('ngoại lệ hợp lệ, còn hạn: được miễn và không có cảnh báo', () =&gt; {
  const r = evaluate(plan(SSH), NGOAI_LE('2027-01-01'), NOW);
  assert.equal(r.violations.length, 0);
  assert.equal(r.excepted.length, 1);
  assert.equal(r.badExceptions.length, 0);
});

test('ngoại lệ thiếu lý do không có tác dụng', () =&gt; {
  const r = evaluate(plan(SSH), [{ rule: 'SSH-WORLD', address: 'terraform_data.firewall["ssh"]', expires: '2027-01-01' }], NOW);
  assert.equal(r.violations.length, 1);
  assert.equal(r.badExceptions.length, 1);
});

test('ngoại lệ đã hết hạn (so với NOW cố định) bị bỏ và có badExceptions', () =&gt; {
  const r = evaluate(plan(SSH), NGOAI_LE('2026-12-08'), NOW);
  assert.deepEqual(r.violations.map((v) =&gt; v.rule), ['SSH-WORLD']);
  assert.equal(r.excepted.length, 0);
  assert.match(r.badExceptions[0], /đã hết hạn 2026-12-08/);
});

test('ngoại lệ hết hạn đúng NGÀY NOW vẫn còn hiệu lực đến hết ngày đó', () =&gt; {
  assert.equal(evaluate(plan(SSH), NGOAI_LE('2026-12-09'), NOW).violations.length, 0);
});

test('ngoại lệ có hạn là ngày không có thật (2026-13-45, 2026-02-31) bị bỏ, không sống vĩnh viễn', () =&gt; {
  for (const ngay of ['2026-13-45', '2026-02-31']) {
    const r = evaluate(plan(SSH), NGOAI_LE(ngay), NOW);
    assert.equal(r.violations.length, 1, &#96;&#36;{ngay} không được miễn&#96;);
    assert.match(r.badExceptions[0], /ngày không hợp lệ/);
  }
});

test('ngoại lệ chỉ miễn đúng luật + đúng địa chỉ đã ghi', () =&gt; {
  const e = [{ rule: 'PROD-NO-DELETE', address: 'terraform_data.vps', reason: 'nâng RAM đã duyệt', expires: '2027-01-01' }];
  assert.deepEqual(rules(plan(doiMay('vps-6gb', 'vps-16gb')), e), ['COST-BUDGET']);
});</code></pre>
<pre><code class="language-bash">node --test policy.test.mjs</code></pre>
<div class="out">✔ xoá tài nguyên env=prod bị chặn (1.240875ms)
✔ xoá tài nguyên env=staging được phép (0.091625ms)
✔ SSH mở cho cả internet bị chặn, HTTPS mở thì không (0.080666ms)
✔ PROXY-PROD-A: bản ghi A của prod không proxy bị chặn (0.077917ms)
✔ PROXY-PROD-A: proxied=true, hoặc staging, hoặc không phải loại A thì qua (0.08825ms)
✔ COST-BUDGET: chênh 7 đơn vị lab (6gb → 16gb) bị chặn, kèm số tiền trong thông báo (0.143583ms)
✔ COST-BUDGET: chênh đúng bằng trần (5), chênh nhỏ hơn và giảm giá đều qua; chỉ "lớn hơn" mới chặn (0.088875ms)
✔ ngoại lệ hợp lệ, còn hạn: được miễn và không có cảnh báo (0.279875ms)
✔ ngoại lệ thiếu lý do không có tác dụng (0.105375ms)
✔ ngoại lệ đã hết hạn (so với NOW cố định) bị bỏ và có badExceptions (0.114667ms)
✔ ngoại lệ hết hạn đúng NGÀY NOW vẫn còn hiệu lực đến hết ngày đó (0.062625ms)
✔ ngoại lệ có hạn là ngày không có thật (2026-13-45, 2026-02-31) bị bỏ, không sống vĩnh viễn (0.068334ms)
✔ ngoại lệ chỉ miễn đúng luật + đúng địa chỉ đã ghi (0.059875ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.882792</div>
<p>Thời gian trong ngoặc là thời gian của một lần chạy trên máy soạn; máy bạn sẽ khác.</p>
<p>Bộ test có 13 ca. Mỗi luật có đủ cặp chặn / cho qua, và ngoại lệ có đủ các ca biên:</p>
<table>
<thead><tr><th>Luật hoặc cơ chế</th><th>Ca phải chặn / bị bỏ</th><th>Ca phải cho qua / còn hiệu lực</th></tr></thead>
<tbody>
<tr><td><code>PROD-NO-DELETE</code></td><td>xoá tài nguyên <code>env=prod</code></td><td>xoá tài nguyên <code>env=staging</code></td></tr>
<tr><td><code>SSH-WORLD</code></td><td>cổng 22 mở <code>0.0.0.0/0</code></td><td>cổng 443 mở <code>0.0.0.0/0</code></td></tr>
<tr><td><code>PROXY-PROD-A</code></td><td>bản ghi A, prod, <code>proxied=false</code></td><td><code>proxied=true</code>; hoặc staging; hoặc loại CNAME</td></tr>
<tr><td><code>COST-BUDGET</code></td><td>chênh 7 (6gb → 16gb)</td><td>chênh đúng 5 (tạo máy 6gb), chênh 3, và giảm giá</td></tr>
<tr><td>Ngoại lệ</td><td>thiếu lý do; hết hạn (với <code>NOW</code> cố định); ngày không có thật (<code>2026-13-45</code>, <code>2026-02-31</code>)</td><td>hợp lệ còn hạn; đúng ngày hạn vẫn còn hiệu lực đến hết ngày; chỉ miễn đúng luật và địa chỉ đã ghi</td></tr>
</tbody>
</table>
<p>Ca "chênh đúng 5" ở <code>COST-BUDGET</code> là thứ khiến test đơn vị bắt được lỗi biên mà 13 kịch bản gốc của suite bỏ lọt: đổi <code>&gt;</code> thành <code>&gt;=</code> trong luật chi phí rồi chạy <code>node --test policy.test.mjs</code>, đúng một test đỏ (tôi đã thử trên máy soạn). Test đơn vị không cần Terraform nên đủ rẻ để chạy mọi lần lưu tệp; suite thì đắt hơn nhưng thấy cả cổng chạy từ đầu đến cuối. Hai lớp bổ sung cho nhau.</p>
<h4>Mô tả PR mẫu (dán vào PR của bạn)</h4>
<pre><code class="language-text">Tiêu đề: thêm luật SSH-WORLD, siết ngoại lệ
Plan (gate, máy soạn): 13/13 kịch bản đúng kỳ vọng
Đã thử: ssh-mo bị chặn; ngoai-le-day-du qua; ngoai-le-tron và ngoai-le-het-han bị chặn
Test đơn vị: 13 test xanh (node --test policy.test.mjs)
Quay lại: git revert commit này là đủ (chỉ đổi policy.mjs, chưa đổi hạ tầng nào)
Không bắt được: drift, giá trị chưa biết sau apply, lỗi lúc ứng dụng chạy</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>labflow/</code> từ các tệp ở mục "Mã khởi đầu" (chép nguyên, đừng sửa gì). Chạy <code>terraform fmt -check</code>, <code>terraform init</code>, <code>terraform apply -auto-approve</code> rồi <code>node suite.mjs</code>.</li>
<li>Chạy <code>node suite.mjs ssh-mo</code> và nói thành lời: vì sao gate nói "ĐƯỢC PHÉP APPLY" cho việc mở SSH ra internet?</li>
<li>Thêm <code>ruleSshWorld</code> và đặt nó vào <code>RULES</code>. Chạy lại suite.</li>
<li>Chạy <code>node suite.mjs dia-nho</code> và <code>node suite.mjs type-sai</code>. Với mỗi cái, chỉ ra cửa nào (fmt, validate, plan, check, policy) có phản ứng và vì sao cổng cho qua hay chặn.</li>
<li>Viết ba dòng mô tả PR cho thay đổi của bạn theo mẫu ở lời giải: dòng kết quả suite và dòng "quay lại".</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>6/13 kịch bản đúng kỳ vọng</code> và bước 3 in <code>7/13 kịch bản đúng kỳ vọng</code> (đúng hai con số trên máy soạn). Toàn bộ lab xong thì <code>13/13 kịch bản đúng kỳ vọng</code> với mã thoát 0.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">gate (cổng kiểm)</span><span class="v">Chương trình chạy trước apply và quyết định cho qua hay chặn.</span></div>
<div class="kv"><span class="k">fail fast (hỏng sớm, dừng sớm)</span><span class="v">Đặt bước rẻ trước, một bước đỏ là dừng, khỏi tốn bước đắt.</span></div>
<div class="kv"><span class="k">plan JSON (plan dạng JSON)</span><span class="v">Kết quả của <code>terraform show -json</code>: danh sách thay đổi máy đọc được.</span></div>
<div class="kv"><span class="k">policy as code (chính sách viết thành mã)</span><span class="v">Luật "cái gì được phép" nằm trong tệp có test, thay vì trong đầu người duyệt.</span></div>
<div class="kv"><span class="k">exception (ngoại lệ)</span><span class="v">Cánh cửa hẹp cho trường hợp hợp lệ: một luật, một địa chỉ, có lý do, có hạn.</span></div>
<div class="kv"><span class="k">fail-closed (lỗi thì khoá)</span><span class="v">Không biết chắc thì chặn, thay vì cho qua im lặng.</span></div>
<div class="kv"><span class="k">mutation (cài lỗi để thử test)</span><span class="v">Cố ý làm sai mã rồi xem bộ test có đỏ không; không đỏ nghĩa là test thiếu.</span></div>
<div class="kv"><span class="k">pre-commit hook (móc chạy trước commit)</span><span class="v">Script Git chạy ngay trước khi tạo commit; thoát khác 0 thì commit bị huỷ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một cái cổng là bốn cửa theo thứ tự rẻ → đắt: <code>fmt</code>, <code>validate</code>, <code>plan</code>, policy; một cửa đỏ là dừng.</li>
<li><code>validate</code> không có giá trị biến, nên lỗi <code>validation</code> chỉ hiện ở <code>plan</code>; <code>check</code> chỉ cảnh báo, không chặn.</li>
<li>Luật chạy trên plan JSON mới thấy được xoá và dựng lại; mã nguồn thì không.</li>
<li>Ngoại lệ hẹp, có lý do, có hạn; thiếu một trong ba, hoặc hạn là ngày không có thật, thì bị bỏ và cổng phải nói vì sao.</li>
<li>Dấu xanh chỉ có nghĩa khi bộ kịch bản có ca "phải chặn" đi cặp với ca "phải cho qua"; cài lỗi vào luật để thử chính bộ test.</li>
<li>Cổng xanh là "không vi phạm luật đã viết", không phải "hệ thống chạy được": drift, bí mật cũ và lỗi lúc chạy vẫn nằm ngoài.</li>
</ul>
<p><strong>Đọc tiếp:</strong> <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-6-quiz">10.7 — Kiểm tra chương 10</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1 — Plan và apply trong CI</a> · <a href="/courses/devsecops">khoá DevSecOps</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON Output Format</span><span class="lc-sub">Cấu trúc plan dạng JSON mà gate.mjs đọc: resource_changes, change.actions, before, after, checks.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks</span><span class="lc-sub">Khối check và assert: vì sao nó cảnh báo chứ không chặn, khác gì validation và precondition.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ quét bí mật dùng trong hook ở lab; đọc phần pre-commit và cách đặt ngoại lệ.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Bộ kiểm tĩnh cho workflow GitHub Actions: bắt lỗi cú pháp, biểu thức và đầu vào của action trước khi đẩy lên.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">Bản tường trình chính thức: chặn xoá không thay sao lưu đã diễn tập phục hồi.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.7 — Chapter 10 quiz|||10.7 — Kiểm tra Chương 10",
      slug: "iac-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về validate và plan, hook và CI, plan xanh apply đỏ, thử đột biến, quét nguồn và plan, change.actions, plan cũ và giá chưa biết.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>A green light at one gate is not a green light at the next</h2>
<p class="lead">Eight situations from Chapter 10, in lesson order, 12 minutes. The chapter was about gates (checks that stop a bad change before it reaches real infrastructure): static checks, tests, security scans, policy on the plan, and cost. The quiz did not run tflint, Checkov, Conftest or Infracost. Each answer rests on the chapter's lessons plus a real check with Terraform 1.5.7 (local resources only), Git and small Node programs, recorded in <code>chay/iac-10-6-quiz/01-kiem-cau-hoi.txt</code>.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1 Static checks</a> · 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">10.2 Testing</a> · 5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3 Security scanning</a> · 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4 Policy on the plan</a> · 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-chi-phi-pr">10.5 Cost on every pull request</a>. Two or more wrong: redo the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-lab">10.6 lab</a>.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why <code>terraform validate</code> can be green while <code>terraform plan</code> is red, and which of the two I trust before a merge.</li>
<li>I know why a pre-commit hook (a script Git runs before each commit) gives fast feedback but is not the real door, and what must run in CI instead.</li>
<li>I can explain what a plan-level test cannot see, and which layer applies in a throwaway environment and destroys it afterwards.</li>
<li>I know how to check that a test can fail, by planting a bug on purpose (a mutation).</li>
<li>I can read <code>change.actions</code> in plan JSON and tell a delete from a replacement, and I know why a scanner that reads only source text can say "zero findings" about a value that comes from a variable.</li>
<li>I know why a stale saved plan is refused, and why an unknown value must never be priced as 0.00.</li>
</ul>
<h3>The thread of Chapter 10</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Look</span><span class="lz-d">fmt, validate, tflint, hooks: cheap checks of the text, before any plan.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Try</span><span class="lz-d">Tests on the plan, then a few real apply-and-destroy runs in a throwaway environment.</span></div>
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Scan</span><span class="lz-d">Security scanners and secret finders read the source and the resolved plan; exceptions carry a reason.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Judge</span><span class="lz-d">Policy rules read the plan JSON; apply exactly the plan that was checked.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Price</span><span class="lz-d">Estimate the monthly cost change per PR; what cannot be priced goes to a human.</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Join</span><span class="lz-d">The lab joins the gates into one door with scenarios, tests for the tests and dated exceptions.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it was green, so it is checked".</strong> Every gate in this chapter can be green for a reason that has nothing to do with your change: validate does not know the value of a root variable, a source scanner cannot read a value that exists only at plan time, a test that asserts too little cannot fail, and an unknown price is silently counted as 0.00. Before you trust a green light, ask what that gate could actually see, and plant a bug on purpose to find out (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">10.2</a>).</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first intern week you will rarely design these gates; you will meet them as red checks on a pull request (a request to merge a change). Read the failing job before you ask for help, and never bypass a gate to get a merge. Interviewers like the question "your plan is green and apply failed: what happened?". cuongthai.com (one VPS, Docker Compose, a deploy script run by hand, GitHub Actions only for lint and typecheck) has the same lesson without Terraform: on 18/08/2026 the image build, the push and the swap were all green, and the API still returned 502 for about seven minutes. "Green build" did not mean "image that runs", which is why a check before the push was added. Plan-level gates for a single VPS are probably more machinery than it needs today; they start to pay off when more than one person can change the infrastructure.</p></div>
<h3>📌 Where to read more</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/tests" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: tests</span><span class="lc-sub">The official page for terraform test, test files and assertions (needs Terraform 1.6 or newer).</span></span>
</a>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Run policy rules written in Rego against Terraform plan JSON and other structured files.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Đèn xanh ở một cổng chưa phải đèn xanh ở cổng sau</h2>
<p class="lead">Tám tình huống của Chương 10, xếp theo thứ tự bài, làm trong 12 phút. Chương này nói về các cổng (gate — chốt kiểm chặn thay đổi xấu trước khi nó chạm hạ tầng thật): kiểm tĩnh, kiểm thử, quét bảo mật, chính sách trên plan và chi phí. Khi soạn quiz không chạy tflint, Checkov, Conftest hay Infracost. Mỗi đáp án dựa trên các bài của chương, kèm một phép kiểm thật với Terraform 1.5.7 (chỉ tài nguyên cục bộ), Git và vài chương trình Node nhỏ, ghi ở <code>chay/iac-10-6-quiz/01-kiem-cau-hoi.txt</code>.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1 Kiểm tĩnh</a> · câu 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">10.2 Kiểm thử</a> · câu 5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3 Quét bảo mật</a> · câu 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4 Chính sách trên plan</a> · câu 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-chi-phi-pr">10.5 Chi phí trên mỗi pull request</a>. Sai từ hai câu trở lên thì làm lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-lab">lab 10.6</a>.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao <code>terraform validate</code> có thể xanh trong khi <code>terraform plan</code> đỏ, và tin cái nào hơn trước khi merge.</li>
<li>Tôi biết vì sao hook pre-commit (script Git chạy trước mỗi lần commit) cho phản hồi nhanh nhưng không phải cửa thật, và cái gì phải chạy ở CI.</li>
<li>Tôi giải thích được test mức plan không thấy điều gì, và tầng nào thật sự apply trong môi trường tạm rồi huỷ sau đó.</li>
<li>Tôi biết cách kiểm một test có khả năng đỏ hay không, bằng cách cài lỗi có chủ đích (đột biến — mutation).</li>
<li>Tôi đọc được <code>change.actions</code> trong plan JSON và phân biệt xoá với thay thế, và biết vì sao máy quét chỉ đọc chữ trong nguồn có thể báo "không có lỗi" về giá trị đến từ biến.</li>
<li>Tôi biết vì sao plan đã lưu nhưng cũ (stale) bị từ chối, và vì sao giá trị chưa biết không bao giờ được tính là 0.00.</li>
</ul>
<h3>Mạch của Chương 10</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Nhìn</span><span class="lz-d">fmt, validate, tflint, hook: kiểm rẻ trên chữ, trước mọi plan.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Thử</span><span class="lz-d">Test trên plan, rồi vài lượt apply-và-huỷ thật trong môi trường tạm.</span></div>
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Quét</span><span class="lz-d">Máy quét bảo mật và máy tìm bí mật đọc nguồn lẫn plan đã giải giá trị; ngoại lệ phải có lý do.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Phán</span><span class="lz-d">Luật chính sách đọc plan JSON; apply đúng tệp plan đã kiểm.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Tính tiền</span><span class="lz-d">Ước tính chênh lệch chi phí tháng cho mỗi PR; thứ không định giá được thì giao cho người.</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Ghép</span><span class="lz-d">Lab ghép các cổng thành một cửa với kịch bản, test cho test và ngoại lệ có hạn.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "nó xanh, vậy là đã kiểm".</strong> Mọi cổng trong chương này đều có thể xanh vì một lý do chẳng liên quan tới thay đổi của bạn: validate không biết giá trị của biến root, máy quét nguồn không đọc được giá trị chỉ có lúc plan, test khẳng định quá ít thì không thể đỏ, và một giá cả chưa biết bị tính âm thầm là 0.00. Trước khi tin một đèn xanh, hãy hỏi cổng đó thật sự nhìn thấy được gì, và cài lỗi có chủ đích để biết (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">10.2</a>).</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập, bạn hiếm khi tự thiết kế các cổng này; bạn sẽ gặp chúng dưới dạng check đỏ trên một pull request (yêu cầu merge một thay đổi). Hãy đọc job bị đỏ trước khi hỏi, và đừng bao giờ lách cổng để được merge. Người phỏng vấn thích câu "plan xanh mà apply đỏ: chuyện gì đã xảy ra?". cuongthai.com (một VPS, Docker Compose, script deploy chạy tay, GitHub Actions chỉ chạy lint và typecheck) có đúng bài học đó mà không cần Terraform: ngày 18/08/2026 build ảnh, đẩy ảnh và tráo container đều xanh, vậy mà API vẫn trả 502 khoảng bảy phút. "Build xanh" không có nghĩa "ảnh chạy được", nên người ta thêm một chốt kiểm trước khi đẩy. Các cổng ở mức plan cho một VPS đơn lẻ có lẽ là nhiều máy móc hơn mức nó cần hôm nay; chúng bắt đầu đáng công khi có hơn một người được đổi hạ tầng.</p></div>
<h3>📌 Đọc thêm</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/tests" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: tests</span><span class="lc-sub">Trang chính thức về terraform test, tệp test và assertion (cần Terraform 1.6 trở lên).</span></span>
</a>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Chạy luật chính sách viết bằng Rego trên plan JSON của Terraform và các tệp có cấu trúc khác.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A module \"record\" has a validation rule \"ttl must be at least 60\". The root passes ttl = var.record_ttl, and terraform.tfvars sets record_ttl = 5. CI runs terraform validate and it is green. What happens at terraform plan?|||Module \"record\" có luật validation \"ttl phải ≥ 60\". Root truyền ttl = var.record_ttl, còn terraform.tfvars đặt record_ttl = 5. CI chạy terraform validate và xanh. Chuyện gì xảy ra ở terraform plan?",
            "options": [
              "Plan is green too, and the bad value is caught only when the provider rejects it at apply|||Plan cũng xanh, và giá trị sai chỉ bị bắt khi nhà cung cấp từ chối ở bước apply",
              "Plan is green; validate already ran every validation rule with the values from terraform.tfvars|||Plan xanh; validate đã chạy mọi luật validation với các giá trị lấy từ terraform.tfvars",
              "Plan fails with \"Invalid value for variable\", because validate never sees root variable values|||Plan lỗi \"Invalid value for variable\", vì validate không biết giá trị của biến root",
              "Plan fails only if you also pass -var record_ttl=5; terraform.tfvars is never read by plan|||Plan chỉ lỗi nếu bạn truyền thêm -var record_ttl=5; plan không bao giờ đọc terraform.tfvars"
            ],
            "correctIndex": 2,
            "explanation": "C. The run for this quiz (Terraform 1.5.7, local module): validate printed \"Success! The configuration is valid.\" and plan then stopped with \"Invalid value for variable … ttl must be at least 60\". validate checks syntax and references without the values of root variables, so B is the tempting mistake. A is wrong because the module rule fires at plan, long before any provider. D is wrong: terraform.tfvars is read automatically. Keep validate as the cheap first gate and still run plan (lesson 10.1).|||C. Phép chạy cho quiz này (Terraform 1.5.7, module cục bộ): validate in \"Success! The configuration is valid.\" rồi plan dừng với \"Invalid value for variable … ttl must be at least 60\". validate kiểm cú pháp và tham chiếu mà không có giá trị của biến root, nên B là lỗi dễ mắc nhất. A sai vì luật của module nổ ở plan, rất lâu trước khi tới nhà cung cấp. D sai: terraform.tfvars được đọc tự động. Giữ validate làm cổng rẻ đầu tiên nhưng vẫn phải chạy plan (bài 10.1).",
            "points": 1
          },
          {
            "question": "The team has a pre-commit hook that runs terraform fmt -check. A teammate in a hurry runs git commit --no-verify with a badly formatted main.tf and pushes. What actually stops it from reaching the main branch?|||Nhóm có hook pre-commit chạy terraform fmt -check. Một bạn vội chạy git commit --no-verify với main.tf sai định dạng rồi push. Cái gì thật sự chặn nó khỏi nhánh main?",
            "options": [
              "A required CI check that runs the same terraform fmt -check on the server|||Một check bắt buộc ở CI, chạy đúng lệnh terraform fmt -check đó trên máy chủ",
              "The hook itself: git still runs it on push even when --no-verify was used at commit time|||Chính cái hook: git vẫn chạy nó lúc push dù lúc commit đã dùng --no-verify",
              "Nothing needs to stop it: formatting is cosmetic and terraform plan ignores badly formatted files|||Không cần chặn gì: định dạng chỉ là chuyện thẩm mỹ và terraform plan bỏ qua tệp sai định dạng",
              "Git refuses --no-verify on a branch that has a pre-commit hook installed|||Git từ chối --no-verify trên nhánh đã cài hook pre-commit"
            ],
            "correctIndex": 0,
            "explanation": "A. In the run for this quiz the hook blocked the normal commit (exit 1), --no-verify committed anyway, and the same terraform fmt -check -recursive then printed main.tf with exit code 3 — exactly what CI would see. B is wrong: this is a pre-commit hook, it runs only at commit time, and a push does not run it again. C is half true (plan does read the file) but the point of the gate is a diff nobody has to argue about. Hooks give fast feedback; CI is the real door (lessons 10.1 and 10.6).|||A. Trong phép chạy cho quiz này, hook chặn lần commit thường (mã thoát 1), --no-verify vẫn commit được, rồi chính lệnh terraform fmt -check -recursive in ra main.tf với mã thoát 3 — đúng điều CI sẽ thấy. B sai: đây là hook pre-commit, chỉ chạy lúc commit, và lệnh push không chạy lại nó. C đúng một nửa (plan vẫn đọc được tệp) nhưng mục đích của cổng là một diff không ai phải cãi nhau. Hook cho phản hồi nhanh; CI mới là cửa thật (bài 10.1 và 10.6).",
            "points": 1
          },
          {
            "question": "A module test suite runs terraform plan and checks the plan: all green. The temporary-environment job then runs terraform apply and fails: the provisioner got \"ttl rejected\" from the API and exited with status 7. Why could no plan-only test see this?|||Bộ test của module chạy terraform plan và kiểm plan: tất cả xanh. Job môi trường tạm sau đó chạy terraform apply và đỏ: provisioner nhận \"ttl rejected\" từ API rồi thoát với mã 7. Vì sao test chỉ dựa vào plan không thể thấy điều này?",
            "options": [
              "Plan is unreliable for modules, because it skips their resources; the fix is to raise the test timeout and run it again|||Plan không đáng tin với module vì bỏ qua tài nguyên bên trong; cách sửa là tăng thời gian chờ của test rồi chạy lại",
              "The plan was cached from an earlier run; terraform plan -refresh=false would have shown it|||Plan bị lấy từ bộ nhớ đệm của lần chạy trước; terraform plan -refresh=false sẽ cho thấy lỗi",
              "A mock provider shows it, because mocks call the real API for the failing resource|||Mock provider sẽ cho thấy, vì mock gọi API thật cho tài nguyên bị lỗi",
              "Plan only computes changes from code and state; the API says no at apply, so some test must really apply|||Plan chỉ tính thay đổi từ mã và state; API từ chối lúc apply, nên phải có test thật sự apply"
            ],
            "correctIndex": 3,
            "explanation": "D. In the run for this quiz, plan said \"Plan: 1 to add, 0 to change, 0 to destroy.\" and apply stopped with \"local-exec provisioner error … exit status 7\"; the half-made resource was left in state marked tainted, which is why cleanup needs a sweeper as well. C is the opposite of the truth: a mock replaces the provider, so it can never reveal a rejection from the real API. Plan-level tests are cheap and stay; apply-level tests are slow and few (lesson 10.2).|||D. Trong phép chạy cho quiz này, plan in \"Plan: 1 to add, 0 to change, 0 to destroy.\" còn apply dừng với \"local-exec provisioner error … exit status 7\"; tài nguyên dở dang vẫn nằm trong state, bị đánh dấu tainted — vì thế dọn dẹp cần thêm bộ quét rác. C ngược với sự thật: mock thay chính nhà cung cấp, nên không bao giờ lộ ra việc API thật từ chối. Test ở mức plan rẻ nên giữ; test ở mức apply chậm nên ít (bài 10.2).",
            "points": 1
          },
          {
            "question": "Your module has two plan-level tests: \"the plan creates exactly one record\" and \"the record has a ttl that is a number\". A teammate quietly changes the code to ttl = var.ttl, removing the proxied rule. You run the suite and see all green. What does that tell you, and what do you do?|||Module của bạn có hai test mức plan: \"plan tạo đúng một bản ghi\" và \"bản ghi có ttl là một số\". Một bạn lặng lẽ đổi mã thành ttl = var.ttl, bỏ luật proxied. Bạn chạy bộ test và thấy xanh hết. Điều đó nói gì, và bạn làm gì?",
            "options": [
              "The change is safe; green means the module still behaves as specified|||Thay đổi an toàn; xanh nghĩa là module vẫn đúng như đặc tả",
              "The suite never checked that rule; plant a bug on purpose and strengthen it until a test turns red|||Bộ test chưa hề kiểm luật đó; cài lỗi có chủ đích và siết test tới khi có test đỏ",
              "The tests are fine; run the whole suite twice more, since a flaky first run can hide a real failure|||Test ổn; chạy lại cả bộ thêm hai lần, vì lần đầu chập chờn có thể che mất một lỗi thật",
              "Delete the second test; a test that has never failed is just noise, and the suite runs faster without it|||Xoá test thứ hai; test chưa từng đỏ chỉ là nhiễu, bỏ đi bộ test chạy nhanh hơn"
            ],
            "correctIndex": 1,
            "explanation": "B. In the run for this quiz, both weak checks, \"one record in the plan\" and \"the record has a numeric ttl\", passed on the good code AND on the mutant (ttl = var.ttl still gives the number 300), so the green suite said nothing about the proxied rule. A third check, \"proxied=true gives ttl 1\", passed on the good code and FAILED on the mutant: that is the kind of test that can catch the change. A green suite proves only what it asserts; planting a bug on purpose shows whether a test can fail. The tests here are small Node programs reading the real plan JSON, not terraform test. The lab in 10.6 does the same with a gate. C blames flakiness without evidence, and D removes a weak test instead of strengthening it.|||B. Trong phép chạy cho quiz này, hai kiểm tra yếu, \"có một bản ghi trong plan\" và \"bản ghi có ttl là một số\", đều xanh với mã đúng VÀ với mã đột biến (ttl = var.ttl vẫn cho số 300), nên bộ test xanh không nói gì về luật proxied. Kiểm tra thứ ba, \"proxied=true cho ttl 1\", xanh với mã đúng và ĐỎ với mã đột biến: đó mới là loại test bắt được thay đổi này. Bộ test xanh chỉ chứng minh điều nó khẳng định; cài lỗi có chủ đích cho thấy test có khả năng đỏ hay không. Các test ở đây là chương trình Node nhỏ đọc plan JSON thật, không phải terraform test. Lab ở 10.6 làm đúng việc này với một cổng. C đổ cho sự chập chờn mà không có bằng chứng, còn D bỏ một test yếu thay vì làm nó mạnh lên.",
            "points": 1
          },
          {
            "question": "A scanner that reads the .tf text reports zero findings. The file says cidr = var.db_cidr for a database port 5432 rule, and terraform.tfvars sets db_cidr = \"0.0.0.0/0\". How do you read \"zero findings\"?|||Một máy quét đọc chữ trong tệp .tf báo không có lỗi. Tệp ghi cidr = var.db_cidr cho luật cổng cơ sở dữ liệu 5432, còn terraform.tfvars đặt db_cidr = \"0.0.0.0/0\". Bạn hiểu \"không có lỗi\" thế nào?",
            "options": [
              "It proves little: the source holds only var.db_cidr, so scan the plan JSON too|||Chưa chứng minh gì: nguồn chỉ có var.db_cidr, nên quét cả plan JSON",
              "The database is safe; variables are resolved and checked by the scanner at its default severity|||Cơ sở dữ liệu an toàn; máy quét đã giải và kiểm mọi biến ở mức nghiêm trọng mặc định",
              "The scanner is broken; a correct scanner always finds 0.0.0.0/0 in the source|||Máy quét hỏng; máy quét đúng luôn tìm thấy 0.0.0.0/0 trong nguồn",
              "Add checkov:skip with a reason, so the finding stops appearing in the report|||Thêm checkov:skip kèm lý do, để lỗi thôi xuất hiện trong báo cáo"
            ],
            "correctIndex": 0,
            "explanation": "A. In the run for this quiz the string \"0.0.0.0/0\" appears 0 times in main.tf, while terraform show -json of the plan holds {\"cidr\":\"0.0.0.0/0\",\"port\":5432}. A reader of the source cannot know a value that exists only at plan time; real scanners are told the values (a var file) or are pointed at the plan. B assumes what the lesson says not to assume. D hides a real finding: a skip needs a reason because the risk is accepted, not because the tool cannot see it (lesson 10.3).|||A. Trong phép chạy cho quiz này, chuỗi \"0.0.0.0/0\" xuất hiện 0 lần trong main.tf, còn terraform show -json của plan chứa {\"cidr\":\"0.0.0.0/0\",\"port\":5432}. Người đọc nguồn không thể biết giá trị chỉ có ở lúc plan; máy quét thật được cho biết giá trị (tệp biến) hoặc được trỏ vào plan. B giả định đúng điều bài dặn đừng giả định. D che một lỗi thật: skip cần lý do vì rủi ro đã được chấp nhận, không phải vì máy không nhìn thấy (bài 10.3).",
            "points": 1
          },
          {
            "question": "A policy says \"never delete resources labelled prod\" and is written as: block when change.actions equals [\"delete\"]. A PR changes a trigger so that Terraform replaces the prod web server. The policy stays green. What is wrong?|||Chính sách \"không bao giờ xoá tài nguyên nhãn prod\" được viết là: chặn khi change.actions bằng [\"delete\"]. Một PR đổi một trigger khiến Terraform thay thế máy chủ web prod. Chính sách vẫn xanh. Sai ở đâu?",
            "options": [
              "The policy is right; a replacement counts as an update, and an update never deletes a running resource|||Chính sách đúng; thay thế được tính là cập nhật, mà cập nhật thì không bao giờ xoá tài nguyên",
              "plan JSON hides replacements; only terraform apply output shows them|||plan JSON giấu việc thay thế; chỉ output của terraform apply mới cho thấy",
              "The rule should compare with [\"create\"], because replacement starts with creating|||Luật nên so với [\"create\"], vì thay thế bắt đầu bằng việc tạo",
              "A replacement is [\"delete\",\"create\"]; test whether \"delete\" is IN the list, not equality|||Thay thế là [\"delete\",\"create\"]; phải kiểm \"delete\" có TRONG danh sách, không so bằng"
            ],
            "correctIndex": 3,
            "explanation": "D. The run for this quiz read real plan JSON: removing the resource gives [\"delete\"]; replacing it gives [\"delete\",\"create\"]; with create_before_destroy it gives [\"create\",\"delete\"]. The equality rule blocked only the first. The sound rule (\"delete\" is in actions) blocked all three. The checks were two lines of Node, not Rego or Conftest, but the data is the real thing a Conftest rule would read (lesson 10.4). A is the dangerous belief: a replaced server is destroyed and rebuilt, so whatever lived only on it is gone.|||D. Phép chạy cho quiz này đọc plan JSON thật: xoá tài nguyên cho [\"delete\"]; thay thế cho [\"delete\",\"create\"]; có create_before_destroy thì cho [\"create\",\"delete\"]. Luật so bằng chỉ chặn trường hợp đầu. Luật đúng (\"delete\" nằm trong actions) chặn cả ba. Phép kiểm chỉ là hai dòng Node, không phải Rego hay Conftest, nhưng dữ liệu là đúng thứ mà một luật Conftest sẽ đọc (bài 10.4). A là niềm tin nguy hiểm: máy bị thay thế là bị huỷ rồi dựng lại, thứ gì chỉ nằm trên nó đều mất.",
            "points": 1
          },
          {
            "question": "The pipeline saves plan-a, runs the policy check on it (green) and waits for approval. Meanwhile a colleague applies a different plan, plan-b. Then the pipeline runs terraform apply plan-a. What happens, and why is that the safe outcome?|||Pipeline lưu plan-a, chạy kiểm chính sách trên nó (xanh) rồi chờ duyệt. Trong lúc đó đồng nghiệp apply một plan khác, plan-b. Sau đó pipeline chạy terraform apply plan-a. Chuyện gì xảy ra, và vì sao đó là kết cục an toàn?",
            "options": [
              "It applies anyway: a saved plan file is self-contained, so the green policy check and the approval are still valid|||Nó vẫn apply: tệp plan đã lưu tự đủ, nên kết quả kiểm chính sách và sự phê duyệt vẫn còn hiệu lực",
              "Terraform refuses with \"Saved plan is stale\": the state has changed, so plan again and re-check|||Terraform từ chối với \"Saved plan is stale\": state đã đổi, nên phải plan lại và kiểm lại",
              "It applies only the parts of plan-a that do not conflict with plan-b|||Nó chỉ apply những phần của plan-a không xung đột với plan-b",
              "It silently re-plans and applies the new plan, which is fine because policy ran once|||Nó âm thầm plan lại và apply plan mới, ổn thôi vì chính sách đã chạy một lần"
            ],
            "correctIndex": 1,
            "explanation": "B. In the run for this quiz plan-a said \"3 to destroy\" and plan-b \"1 to destroy\"; after plan-b was applied, applying plan-a ended with \"Error: Saved plan is stale\" (exit 1) and the state still held the two nodes plan-b left. Refusing is safe because the approval was for a world that no longer exists. A and D both apply something nobody reviewed. The pipeline must apply exactly the checked file, and re-run the gate after re-planning (lesson 10.4).|||B. Trong phép chạy cho quiz này plan-a ghi \"3 to destroy\" và plan-b ghi \"1 to destroy\"; sau khi plan-b được apply, apply plan-a kết thúc bằng \"Error: Saved plan is stale\" (mã thoát 1) và state vẫn còn hai node mà plan-b để lại. Từ chối là an toàn vì sự phê duyệt dành cho một thế giới không còn tồn tại. A và D đều apply thứ không ai đã duyệt. Pipeline phải apply đúng tệp đã kiểm, và chạy lại cổng sau khi plan lại (bài 10.4).",
            "points": 1
          },
          {
            "question": "A cost gate reads the plan JSON and prices each resource. A PR adds a server whose size comes from another resource's attribute that is \"known after apply\". The comment says \"+0.00 / month\" and the gate is green. What is the right design?|||Một cổng chi phí đọc plan JSON và định giá từng tài nguyên. Một PR thêm máy chủ có cỡ lấy từ thuộc tính của tài nguyên khác \"known after apply\". Bình luận ghi \"+0.00 / tháng\" và cổng xanh. Thiết kế đúng là gì?",
            "options": [
              "Trust the 0.00: a resource the tool cannot price is free until the bill says otherwise|||Tin con số 0.00: tài nguyên mà công cụ không định giá được thì miễn phí cho tới khi hoá đơn nói khác",
              "Block every PR that contains any unknown value, forever, with no way for a person to approve it|||Chặn vĩnh viễn mọi PR có giá trị chưa biết, không có cách nào để người duyệt cho qua",
              "Report it as \"not priced: value unknown at plan time\" and require a human approval|||Báo là \"chưa định giá: giá trị chưa biết lúc plan\" và đòi người duyệt",
              "Re-run the estimate after apply and revert the server if it turns out to be expensive|||Chạy lại ước tính sau apply và gỡ máy chủ nếu hoá ra đắt"
            ],
            "correctIndex": 2,
            "explanation": "C. In the run for this quiz the plan JSON for the server had after = {\"input\":{\"name\":\"web\"}…} with no size, and after_unknown = {\"input\":{\"size\":true}…}; a naive reader that looks up after.input.size gets undefined and prices it 0.00. \"Unknown\" is not \"zero\": the gate must fail closed to a human, as the mini pricer of lesson 10.5 does. B is too strict to live with, and D pays the bill first. The prices in those lessons are made-up lab prices, not a provider's.|||C. Trong phép chạy cho quiz này, plan JSON của máy chủ có after = {\"input\":{\"name\":\"web\"}…} không có size, và after_unknown = {\"input\":{\"size\":true}…}; bộ đọc ngây thơ tra after.input.size ra undefined rồi tính giá 0.00. \"Chưa biết\" không phải \"bằng không\": cổng phải đóng về phía người duyệt, như máy định giá mini ở bài 10.5. B quá chặt để sống chung, còn D trả tiền trước rồi mới biết. Giá trong các bài đó là giá giả của lab, không phải giá của nhà cung cấp.",
            "points": 1
          }
        ]
      },
    },
  ],
};
