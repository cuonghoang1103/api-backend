/**
 * infrastructure-as-code — Chapter 13 — Interviews and certifications / Chương 13 — Phỏng vấn và chứng chỉ
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T12:52. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 13 — Interviews and certifications|||Chương 13 — Phỏng vấn và chứng chỉ",
  description: "Chuẩn bị cho vị trí DevOps/Platform.",
  lessons: [
    {
      title: "13.1 — HashiCorp Certified: Terraform Associate — scope and practice|||13.1 — HashiCorp Certified: Terraform Associate — phạm vi và cách luyện",
      slug: "iac-13-1-terraform-associate",
      type: "LESSON",
      isFreePreview: true,
      description: "Đề Terraform Associate (004) gồm tám mảng nào, có đáng thi với người nhắm Intern DevOps không, và luyện bằng cách chạy thật bảy mệnh đề hay ra thi (gồm khoá state, thay thế tài nguyên, bật log).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.1 · Interviews and certifications</span>
<h2>The Terraform Associate certificate: what it covers, whether it is worth it, and how to prepare by running things instead of memorising</h2>
<p class="lead">This lesson answers three questions: which areas the Terraform Associate exam covers today (read from HashiCorp's official page on 09/12/2026), how much that certificate is worth to someone aiming at an Intern DevOps job, and how to prepare so that a multiple-choice exam stops being rote learning. When you finish you have a map of the eight exam areas, a real lab that lets you check seven statements the exam likes to ask (including state locking, forced replacement and verbose logging), and you know which parts of the exam this course teaches in depth and which you must read on your own.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform installed (the machine that authored this lesson used 1.5.7; anything from 1.5 up runs the commands below), and chapters 2–6 behind you. This lesson does not re-teach each command; it teaches how to <em>turn what you learned into exam points</em>.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics on AWS</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State: S3 backend, locking and drift</a>: the lifecycle <code>init → plan → apply → destroy</code>, variables, modules, and state as the book that records "which resources are mine". This course goes deeper in chapters 2–6; the current lesson only <em>organises</em> them the way the exam asks. The table that maps every exam objective to a lesson of this course is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">lesson 13.4</a>.</p></div>

<h3>To sit the exam or not? A straight look at your goal</h3>
<p>Your immediate goal is to apply for an Intern DevOps role at FPT Software. Employers of interns rarely demand a certificate; they want to see that you <strong>have done it with your own hands</strong> and can say why. A certificate is <em>one extra signal</em>; it cannot replace a repository with a real project. It does two things well: it forces you to organise areas you use but have not named (state locking, drift, <code>terraform import</code>), and it gives the interviewer a common reference point for follow-up questions.</p>
<p>The blunt advice: <strong>do the course's running project first, take the exam later</strong>. Someone who has rebuilt the LabFlow infrastructure from zero (chapter 12) will find the Associate exam quite familiar. Someone who only read theory often fails the "what happens if…" questions — exactly the kind that only running things can answer.</p>

<h3>Exam facts — read from the official page on 09/12/2026</h3>
<p>Every figure below comes from HashiCorp's <a href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">Certifications page</a> and the accompanying Terraform Associate page, read on 09/12/2026. The page shows no update date, so <strong>always reopen it before you register</strong> — the exam version changes from time to time.</p>
<table><thead><tr><th>Item</th><th>Terraform Associate</th><th>Note</th></tr></thead><tbody>
<tr><td>Name and exam code</td><td>HashiCorp Certified: Terraform Associate (004)</td><td>The three digits are the exam version; older versions (002, 003) are mentioned in the recertification section</td></tr>
<tr><td>Terraform version the exam is based on</td><td>Terraform 1.12</td><td>The authoring machine has 1.5.7, the current release at reading time was 1.17.3 — the exam is not "the latest"</td></tr>
<tr><td>Format</td><td>Multiple choice, online proctored</td><td>"Proctored" = watched by a person or system through your webcam</td></tr>
<tr><td>Duration</td><td>1 hour</td><td></td></tr>
<tr><td>Price</td><td>USD 70.50 plus local taxes and fees; "free retake not included"</td><td>Detailed retake rules: the page does not state them, see HashiCorp's exam rules</td></tr>
<tr><td>Validity</td><td>2 years</td><td>The page explains recertification by the code of the exam you passed</td></tr>
<tr><td>Language</td><td>English</td><td>Terms in this lesson are explained so you get used to the English words</td></tr>
<tr><td>Number of questions, passing score</td><td><strong>Not stated on the page</strong></td><td>Do not guess; check the page and the exam guide when you register</td></tr>
</tbody></table>
<p>The same page lists two higher certificates: <strong>Terraform Infrastructure Engineer Professional (002)</strong> (multiple choice, 90 minutes, USD 200, based on Terraform 1.15, expects experience with Terraform in production) and <strong>Terraform Authoring and Operations Advanced</strong> (a hands-on lab exam based on Terraform 1.6; the overview page says no more than that). For a student about to start an OJT (internship), the Associate is the sensible level; the other two wait until you have real experience.</p>
<div class="callout warn"><p><strong>Why write down the reading date?</strong> The price, duration, exam code and tested Terraform version all change. This lesson is a snapshot of 09/12/2026. If you read it months later, treat the figures above as "where to look", not as eternal facts.</p></div>

<h3>The eight areas of exam 004 — a map</h3>
<p>The exam page lists eight groups of objectives. It gives <strong>no percentage weight</strong> per area, so this lesson does not guess either. Below are the area names as the page gives them (with a short explanation) and the nearest lesson of this course for review. <strong>The numbers 1–8 are only the order of listing in this lesson</strong>, not official objective numbers; labels such as "4h" or "7a" that you may meet online come from the numbering of an older exam, so this lesson refers to objectives by name.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Infrastructure as Code (IaC) with Terraform</div><div class="lz-nsub">What IaC is, its benefits, how Terraform handles multi-cloud. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Terraform fundamentals (providers, state)</div><div class="lz-nsub">Installing and pinning provider versions, several providers in one configuration, what state is. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Core Terraform workflow</div><div class="lz-nsub">init, validate, plan, apply, destroy, fmt. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a>. This area runs entirely on your own machine — see the lab below.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terraform configuration</div><div class="lz-nsub">resource/data, variables, outputs, complex types, functions, dependencies, custom conditions, sensitive data. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Terraform modules</div><div class="lz-nsub">Using and writing modules, inputs/outputs, versions. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Terraform state management</div><div class="lz-nsub">Local backend, state locking, remote state, drift. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Maintain infrastructure with Terraform</div><div class="lz-nsub">Import existing infrastructure, inspect state with the CLI, turn on verbose logging. Review: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a>; logging, <code>-replace</code> and the <code>import</code> block are run for real in Statement 7 below.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">HCP Terraform — HashiCorp's cloud service for Terraform</div><div class="lz-nsub">An area this course only skims (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>). Read the official documentation yourself if you want to sit the exam.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Vault" in the exam is not Ansible's "Vault".</strong> If the exam (the configuration area, sensitive-data part) mentions Vault for holding secrets, that is <strong>HashiCorp Vault</strong>, a service that holds secrets. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Ansible Vault in lesson 8.2</a> is a tool that encrypts Ansible variable files — same word, different product. When you see Vault in a Terraform exam, think HashiCorp Vault.</p></div>

<h3>The lifecycle and where state steps in</h3>
<p>The core-workflow and state-management areas are the easiest points to win if you remember <em>one picture</em>. Analogy: writing code is drawing the photo of the model dish; <code>plan</code> is the cost estimate before renovating; <code>apply</code> is the workers starting to knock down walls; state is the land-title book that records "which plot is mine". Each command reads or writes that book at a different place:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Write</span><span class="lz-t">fmt</span><span class="lz-d">Fixes the formatting of .tf files. Does not read state, does not touch infrastructure.</span></div>
<div class="lz-step"><span class="lz-k">Prepare</span><span class="lz-t">init</span><span class="lz-d">Downloads providers and modules; prepares the backend (where the book is kept).</span></div>
<div class="lz-step"><span class="lz-k">Check</span><span class="lz-t">validate</span><span class="lz-d">Checks syntax and internal consistency of the configuration. Does not compare with real infrastructure.</span></div>
<div class="lz-step"><span class="lz-k">Estimate</span><span class="lz-t">plan</span><span class="lz-d">READS state, refreshes it IN MEMORY from reality, compares with code, prints what it would do. Writes no state file and changes no infrastructure.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">apply</span><span class="lz-d">Does the work and WRITES state continuously: as each resource finishes, state is updated; it does not wait until the end. With a saved plan file it does not ask for approval again.</span></div>
<div class="lz-step"><span class="lz-k">Tear down</span><span class="lz-t">destroy</span><span class="lz-d">Removes each thing state records, updating state as it goes; at the end state holds no resources.</span></div>
</div>
<p>A consequence the exam likes: if <code>apply</code> dies half-way (network lost, one resource errors), the resources already created <em>are already in state</em>, so running <code>plan</code> again shows only what is missing — Terraform does not start from scratch. (With a remote backend the writes may be batched into short intervals, but the principle holds: written as work progresses, not once at the end.) As for <code>plan</code>, even though it refreshes state, the refreshed result lives only in memory for that run and is used to compute the plan.</p>

<h3>Step-by-step run: seven statements the exam likes, checked by machine</h3>
<p>The Associate is multiple choice, but most questions are about <em>behaviour</em>: "what happens if you run command X?". The most effective way to prepare is to run it and look. Below is a small configuration that uses only the built-in <code>terraform_data</code> resource (no cloud account, no network). It stands in for a real Cloudflare DNS record: change a line and you see the same symbols you would see on real infrastructure.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  type = map(string)
  default = {
    www = "203.0.113.10"
    api = "203.0.113.11"
  }
}

variable "api_token" {
  type      = string
  sensitive = true
  default   = "token-gia-chi-de-demo"
}

# Stand-in for cloudflare_dns_record: one per map entry.
resource "terraform_data" "dns" {
  for_each = var.records
  input    = each.value
}

# Stand-in for a resource that keeps a secret.
resource "terraform_data" "worker" {
  input = var.api_token
}

module "site" {
  source = "./modules/site"
  name   = "labflow"
}

output "site_url" {
  value = module.site.url
}

output "token" {
  value     = var.api_token
  sensitive = true
}</code></pre>
<p>A local module (a sub-folder, the modules area):</p>
<pre><code class="language-text">variable "name" {
  type = string
}

resource "terraform_data" "site" {
  input = "https://&#36;{var.name}.example.test"
}

output "url" {
  value = terraform_data.site.output
}</code></pre>
<p>Retype them in your <code>iac-lab/associate</code> folder (two files, at exactly the paths <code>main.tf</code> and <code>modules/site/main.tf</code>). All outputs below were produced by a real run of Terraform 1.5.7 on the authoring machine (macOS arm64) and are stored in <code>chay/iac-13-1-terraform-associate/</code> (files numbered 02–38, in the order you type); ids are random, so yours will differ, but the shape of the output is the same. <strong>Follow the statements in order, 1 to 7</strong>: each one ends in the state the next one needs.</p>

<h4>Statement 1 — fmt only fixes formatting, and <code>-check</code> reports through the exit code</h4>
<p>A badly formatted file (missing spaces, crooked indentation) makes <code>terraform fmt -check -diff</code> print the difference and exit with code 3; a correct file gives code 0. CI uses this exit code to block a pull request.</p>
<div class="out">$ terraform fmt -check -diff -no-color
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,4 +1,4 @@
 variable "name" {
-type=string
-    default   =   "x"
+  type    = string
+  default = "x"
 }
[mã thoát: 3]</div>
<p>The last line, <code>[mã thoát: 3]</code> (exit code 3), was added by the demo script, not by Terraform. The difference to remember: <strong><code>terraform fmt</code> (without <code>-check</code>) rewrites the files in place</strong> and prints the names of the files it changed; <strong><code>-check</code> only reports and changes nothing</strong>. Both process only the current directory by default; add <code>-recursive</code> to descend into sub-folders such as <code>modules/site</code>.</p>
<div class="out">$ terraform fmt -no-color
main.tf
[mã thoát: 0]
main.tf sau khi sửa:
variable "name" {
  type    = string
  default = "x"
}</div>
<p>A correctly formatted tree makes <code>fmt -check -recursive</code> print nothing and exit with 0:</p>
<div class="out">$ terraform fmt -check -recursive -no-color
[mã thoát: 0]</div>

<h4>Statement 2 — init, validate, plan, apply: who does what</h4>
<p><code>init</code> downloads providers and modules. Here the provider is the built-in <code>terraform_data</code>, so nothing else is downloaded:</p>
<div class="out">$ terraform init -no-color

Initializing the backend...
Initializing modules...
- site in modules/site

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
[mã thoát: 0]</div>
<p><code>validate</code> only checks that the configuration is internally valid; it does not touch state or infrastructure:</p>
<div class="out">$ terraform validate -no-color
Success! The configuration is valid.

[mã thoát: 0]</div>
<p>The first plan: four things "will be created". Note <code>input = (sensitive value)</code> on <code>worker</code> — Terraform hides sensitive values from the screen:</p>
<div class="out">$ terraform plan -no-color
…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + site_url = (known after apply)
  + token    = (sensitive value)
[mã thoát: 0]</div>
<p>Apply for real, then list what state holds (the maintain-infrastructure area: "use the CLI to inspect state"):</p>
<div class="out">$ terraform apply -auto-approve -no-color
…
terraform_data.worker: Creating...
module.site.terraform_data.site: Creating...
terraform_data.dns["www"]: Creating...
terraform_data.dns["api"]: Creating...
terraform_data.worker: Creation complete after 0s [id=8daafd18-ada4-3f7d-a9a7-4bad0c67a552]
module.site.terraform_data.site: Creation complete after 0s [id=c18d3de4-1f00-b19c-b4ac-5f9ddf3b8dfb]
terraform_data.dns["api"]: Creation complete after 0s [id=fafec156-4a6c-d6b6-d127-b9ebf87e15bf]
terraform_data.dns["www"]: Creation complete after 0s [id=0b54adb6-ddca-9864-f550-87d99b023b7b]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>
<div class="out">$ terraform state list
terraform_data.dns["api"]
terraform_data.dns["www"]
terraform_data.worker
module.site.terraform_data.site
[mã thoát: 0]</div>

<h4>Statement 3 — plan changes nothing when code matches; change one line and you see <code>~</code></h4>
<p><strong>(Before the edit)</strong> — run plan right after apply. The code matches state, so there is nothing to do. Notice the <code>Refreshing state…</code> lines: plan still refreshes state, it just writes nothing to the file:</p>
<div class="out">$ terraform plan -no-color
module.site.terraform_data.site: Refreshing state... [id=c18d3de4-1f00-b19c-b4ac-5f9ddf3b8dfb]
terraform_data.dns["api"]: Refreshing state... [id=fafec156-4a6c-d6b6-d127-b9ebf87e15bf]
terraform_data.worker: Refreshing state... [id=8daafd18-ada4-3f7d-a9a7-4bad0c67a552]
terraform_data.dns["www"]: Refreshing state... [id=0b54adb6-ddca-9864-f550-87d99b023b7b]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>Now edit the <strong>IP value</strong> of <code>www</code> in the <code>records</code> variable (change the number, not the key name <code>www</code>):</p>
<pre><code class="language-text">variable "records" {
  default = {
-   www = "203.0.113.10"
+   www = "203.0.113.99"
    api = "203.0.113.11"
  }
}</code></pre>
<p><strong>(After changing the <code>www</code> line to <code>.99</code>)</strong> — plan again; this is a separate run:</p>
<div class="out">$ terraform plan -no-color
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "0b54adb6-ddca-9864-f550-87d99b023b7b"
      ~ input  = "203.0.113.10" -&gt; "203.0.113.99"
      ~ output = "203.0.113.10" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p><code>~ update in-place</code> means edited on the spot, nothing deleted. The exam often asks: "which symbol means destroy and rebuild?" — it is <code>-/+</code> (<code>-/+ destroy and then create replacement</code>), which appears when a changed attribute forces replacement; revisit <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">lesson 2.4</a>.</p>

<h4>Statement 3b — save the plan to a file, then apply exactly that file</h4>
<p>This is how pipelines with a human approver work: plan → a person reads it → apply <em>exactly the approved plan</em>. Keep the line <code>www = "203.0.113.99"</code> and continue:</p>
<pre><code class="language-bash">terraform plan -out=tfplan      # save the plan to the file tfplan
terraform show tfplan           # read the file back (the reviewer does this step)
terraform apply tfplan          # do exactly that file, no "yes" prompt</code></pre>
<div class="out">$ terraform plan -out=tfplan -no-color
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "0b54adb6-ddca-9864-f550-87d99b023b7b"
      ~ input  = "203.0.113.10" -&gt; "203.0.113.99"
      ~ output = "203.0.113.10" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<div class="out">$ terraform apply -no-color tfplan
terraform_data.dns["www"]: Modifying... [id=0b54adb6-ddca-9864-f550-87d99b023b7b]
terraform_data.dns["www"]: Modifications complete after 0s [id=0b54adb6-ddca-9864-f550-87d99b023b7b]

Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

Outputs:

site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>
<p><code>apply tfplan</code> does not ask for "yes" again, because the plan is itself the approved thing; if infrastructure or state changed between plan and apply, Terraform rejects the stale plan file (this follows the Terraform documentation; the lesson did not run it). See <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">lesson 1.4</a> for why this underpins the review workflow. <strong>From here on the lab keeps <code>www = "203.0.113.99"</code> in both code and state</strong>; the outputs of Statements 4–7 rely on that state. Delete the <code>tfplan</code> file (it may contain sensitive values).</p>

<h4>Statement 4 — RENAME a block in code: without <code>moved</code> Terraform reads it as "delete the old one, create a new one"</h4>
<p>Rename the block <code>terraform_data.dns</code> to <code>terraform_data.ban_ghi</code> in <code>main.tf</code>. State is recorded by <em>address</em>; a new address means "a different plot":</p>
<div class="out">$ terraform plan -no-color
…
Terraform will perform the following actions:

  # terraform_data.ban_ghi["api"] will be created
  + resource "terraform_data" "ban_ghi" {
      + id     = (known after apply)
      + input  = "203.0.113.11"
      + output = (known after apply)
    }

  # terraform_data.ban_ghi["www"] will be created
  + resource "terraform_data" "ban_ghi" {
      + id     = (known after apply)
      + input  = "203.0.113.99"
      + output = (known after apply)
    }

  # terraform_data.dns["api"] will be destroyed
  # (because terraform_data.dns is not in configuration)
  - resource "terraform_data" "dns" {
      - id     = "fafec156-4a6c-d6b6-d127-b9ebf87e15bf" -&gt; null
      - input  = "203.0.113.11" -&gt; null
      - output = "203.0.113.11" -&gt; null
    }

  # terraform_data.dns["www"] will be destroyed
  # (because terraform_data.dns is not in configuration)
  - resource "terraform_data" "dns" {
      - id     = "0b54adb6-ddca-9864-f550-87d99b023b7b" -&gt; null
      - input  = "203.0.113.99" -&gt; null
      - output = "203.0.113.99" -&gt; null
    }

Plan: 2 to add, 0 to change, 2 to destroy.
[mã thoát: 0]</div>
<p>On real infrastructure the DNS record would be deleted and recreated — possibly a few minutes of lost connectivity. Add a <code>moved</code> block (file <code>moved.tf</code>) to say "this is the same thing, only renamed":</p>
<pre><code class="language-text">moved {
  from = terraform_data.dns
  to   = terraform_data.ban_ghi
}</code></pre>
<p>Plan again — nothing left to do, only a note that the resource "has moved":</p>
<div class="out">$ terraform plan -no-color
…
Terraform will perform the following actions:

  # terraform_data.dns["api"] has moved to terraform_data.ban_ghi["api"]
    resource "terraform_data" "ban_ghi" {
        id     = "fafec156-4a6c-d6b6-d127-b9ebf87e15bf"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.dns["www"] has moved to terraform_data.ban_ghi["www"]
    resource "terraform_data" "ban_ghi" {
        id     = "0b54adb6-ddca-9864-f550-87d99b023b7b"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p><strong>Undo before the next statement:</strong> rename <code>ban_ghi</code> back to <code>dns</code> in <code>main.tf</code> and delete <code>moved.tf</code>. Because we only ran <em>plan</em>, state still says <code>dns</code>, so plan must return to "nothing to do":</p>
<div class="out">$ terraform plan -no-color
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>(If you did run <code>apply</code> while <code>moved</code> was in place, state already says <code>ban_ghi</code>; then either keep the name <code>ban_ghi</code> and replace every <code>terraform_data.dns</code> in Statements 6–7 with <code>terraform_data.ban_ghi</code>, or rename back together with a <code>moved</code> block pointing the other way.) The <code>moved</code> block was taught in depth together with <code>state mv</code> in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>; here you only need the exam reflex: <strong>changing an address without declaring it = delete + create</strong>.</p>

<h4>Statement 5 — <code>sensitive = true</code> hides the screen, not the state</h4>
<p>Ask for all outputs and <code>token</code> is hidden; ask for it <em>by name</em> with <code>terraform output token</code> and the real value is printed:</p>
<div class="out">$ terraform output
site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>
<div class="out">$ terraform output token
"token-gia-chi-de-demo"
[mã thoát: 0]</div>
<p>Why does <code>apply</code> hide it while <code>output token</code> prints it? <code>sensitive</code> is a <em>display mask</em> applied where Terraform prints things on its own (plan, apply, the list of outputs). When you deliberately ask for exactly one value by name (or use <code>-json</code>), Terraform treats that as an intentional request and gives the real value. And in the state file the value sits in clear text:</p>
<div class="out">đọc terraform.tfstate bằng JSON.parse:
resources[worker].attributes.input = {"value":"token-gia-chi-de-demo","type":"string"}</div>
<p>A real detail worth noticing: the mask applies <em>per marked attribute</em>, and an attribute derived from it can leak. In the <code>terraform plan -destroy</code> below, <code>worker</code>'s <code>input</code> is hidden, but <code>output</code> — an attribute <code>terraform_data</code> copies from <code>input</code> by itself — prints <code>token-gia-chi-de-demo</code> in full. The real <code>destroy</code> at the end of the lab prints the same (see <code>chay/iac-13-1-terraform-associate/38-destroy.txt</code>). This is the behaviour of 1.5.7 on the authoring machine; the lesson did not check newer versions, so do not assume yours hides it:</p>
<div class="out">$ terraform plan -destroy -no-color
…
  # terraform_data.worker will be destroyed
  - resource "terraform_data" "worker" {
      - id     = "8daafd18-ada4-3f7d-a9a7-4bad0c67a552" -&gt; null
      - input  = (sensitive value) -&gt; null
      - output = "token-gia-chi-de-demo" -&gt; null
    }
…</div>
<p>This is the sensitive-data part of the configuration area and of state: whoever can read the state file can read the secret. Lesson 3.1 and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a> already covered the defence (encrypted remote state, narrow read access).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>sensitive = true</code> means "encrypted".</strong> It only hides the value from logs and the screen, and only on the attributes that are marked. Choosing the answer "sensitive values are not stored in state" is a very common mistake. How to avoid it: remember "<em>sensitive hides from eyes, not from disk</em>" and rerun the commands above yourself.</p></div>

<h4>Statement 6 — a line missing from the book: Terraform thinks "the house was never built"</h4>
<p>Simulate losing a line of the book with <code>terraform state rm</code> (it removes one resource from state, and does <em>not</em> delete it in the real world), then plan. The address contains <code>[</code> and <code>"</code>, so <strong>wrap it in single quotes</strong>:</p>
<pre><code class="language-bash">terraform state rm 'terraform_data.dns["www"]'</code></pre>
<p>Why? The shell (bash, zsh) strips the <code>"</code> before Terraform receives the argument, so Terraform gets <code>dns[www]</code> — a wrong address. zsh (the macOS default) goes further and treats <code>[www]</code> as a glob pattern and stops at once with "no matches found". Single quotes tell the shell to keep the string as typed. The two outputs below are the unquoted command typed in zsh and in bash:</p>
<div class="out">$ terraform state rm terraform_data.dns["www"]    # chạy trong zsh
zsh:1: no matches found: terraform_data.dns[www]
[mã thoát: 1]</div>
<div class="out">$ terraform state rm terraform_data.dns["www"]    # chạy trong bash

Error: Index value required

  on  line 1:
  (source code not available)

Index brackets must contain either a literal number or a literal string.

[mã thoát: 1]</div>
<p>Typed correctly, with single quotes:</p>
<div class="out">$ terraform state rm 'terraform_data.dns["www"]'
Removed terraform_data.dns["www"]
Successfully removed 1 resource instance(s).
[mã thoát: 0]</div>
<div class="out">$ terraform plan -no-color
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = "203.0.113.99"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>The <code>www</code> record still exists in the real world, but Terraform no longer holds its "land title", so it asks to create a new one. On real infrastructure this usually ends in an "already exists" error or a stray duplicate. The way out is to bring it back with <code>import</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>; an <code>import</code> block example is in Statement 7). In the lab a <code>terraform_data</code> has no "real world", so the quick way back is to run <code>terraform apply</code> again and put <code>www</code> back as it was:</p>
<div class="out">$ terraform apply -auto-approve -no-color
…
Plan: 1 to add, 0 to change, 0 to destroy.
terraform_data.dns["www"]: Creating...
terraform_data.dns["www"]: Creation complete after 0s [id=b6eff3ac-0a81-8883-dbb7-02b0bedad3a8]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>

<h4>Statement 7 — forced replacement, drift check, verbose logs, workspaces, import, state locking</h4>
<p>Six things the exam asks that <code>terraform_data</code> can run for real on 1.5.7. One short passage each.</p>
<p><strong>7a. <code>apply -replace=ADDRESS</code> — force one resource to be replaced.</strong> This is the current replacement for <code>terraform taint</code> (the <code>taint</code> command is marked deprecated). The plan shows <code>-/+</code> and the line "will be replaced, as requested". The address contains <code>["…"]</code>, so it needs single quotes too (quoting just the value part is fine):</p>
<pre><code class="language-bash">terraform apply -replace='terraform_data.dns["www"]'</code></pre>
<div class="out">$ terraform apply -auto-approve -replace='terraform_data.dns["www"]' -no-color
…
  # terraform_data.dns["www"] will be replaced, as requested
-/+ resource "terraform_data" "dns" {
      ~ id     = "b6eff3ac-0a81-8883-dbb7-02b0bedad3a8" -&gt; (known after apply)
      ~ output = "203.0.113.99" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.dns["www"]: Destroying... [id=b6eff3ac-0a81-8883-dbb7-02b0bedad3a8]
terraform_data.dns["www"]: Destruction complete after 0s
terraform_data.dns["www"]: Creating...
terraform_data.dns["www"]: Creation complete after 0s [id=659446bc-4068-a81c-cb2a-2beda941e361]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<p><strong>7b. <code>plan -refresh-only</code> — detect drift.</strong> Drift is when real infrastructure was changed outside Terraform (someone edited the console by hand) so it differs from state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>). The <code>-refresh-only</code> mode only compares state with the real world and proposes updating the <em>state</em>; it touches neither the configuration nor the infrastructure. A <code>terraform_data</code> has no "real world" to drift from, so the lab can only show the no-drift case; with real infrastructure, if something differs, the plan opens with a notice of the form "Objects have changed outside of Terraform" followed by the changed attributes (this part could not be run on the authoring machine):</p>
<div class="out">$ terraform plan -refresh-only -no-color
terraform_data.worker: Refreshing state... [id=8daafd18-ada4-3f7d-a9a7-4bad0c67a552]
terraform_data.dns["api"]: Refreshing state... [id=fafec156-4a6c-d6b6-d127-b9ebf87e15bf]
terraform_data.dns["www"]: Refreshing state... [id=659446bc-4068-a81c-cb2a-2beda941e361]
module.site.terraform_data.site: Refreshing state... [id=c18d3de4-1f00-b19c-b4ac-5f9ddf3b8dfb]

No changes. Your infrastructure still matches the configuration.

Terraform has checked that the real remote objects still match the result of
your most recent changes, and found no differences.
[mã thoát: 0]</div>
<p><strong>7c. <code>TF_LOG</code> — turn on verbose logging.</strong> Set the environment variable <code>TF_LOG</code> to one of the levels <code>TRACE</code>, <code>DEBUG</code>, <code>INFO</code>, <code>WARN</code>, <code>ERROR</code> (<code>TRACE</code> is the most verbose), and <code>TF_LOG_PATH</code> to write to a file instead of mixing with the screen. Below are a few lines picked from the log file. Note that <code>[ERROR]</code> lines appear even in a successful run — the <code>[ERROR]</code> level inside the log does not mean the command failed. DEBUG/TRACE logs of a real provider can include API request data, so do not paste a whole log into a public place:</p>
<pre><code class="language-bash">TF_LOG=DEBUG TF_LOG_PATH=./terraform-debug.log terraform plan
unset TF_LOG TF_LOG_PATH      # turn it off when done</code></pre>
<div class="out">$ TF_LOG=DEBUG TF_LOG_PATH=./terraform-debug.log terraform plan
(màn hình vẫn in plan như thường; log đi vào tệp)
$ wc -l &lt; terraform-debug.log
79
$ grep -E 'Terraform version|Go runtime|CLI command|backend/local|AttachSchema' terraform-debug.log
2026-12-09T18:31:19.213+0700 [INFO]  Terraform version: 1.5.7
2026-12-09T18:31:19.214+0700 [INFO]  Go runtime version: go1.23.1
2026-12-09T18:31:19.214+0700 [INFO]  CLI command args: []string{"plan", "-no-color"}
2026-12-09T18:31:19.218+0700 [INFO]  backend/local: starting Plan operation
2026-12-09T18:31:19.225+0700 [ERROR] AttachSchemaTransformer: No provider config schema available for provider["terraform.io/builtin/terraform"]
2026-12-09T18:31:19.226+0700 [ERROR] AttachSchemaTransformer: No provider config schema available for provider["terraform.io/builtin/terraform"]
2026-12-09T18:31:19.227+0700 [INFO]  backend/local: plan operation completed</div>
<p><strong>7d. <code>terraform workspace</code> — several states for one configuration.</strong> Each workspace has its own state in the same backend (the local backend keeps them in the <code>terraform.tfstate.d/</code> folder); the default workspace is named <code>default</code> and cannot be deleted. A workspace separates only <em>state</em>, not access rights or credentials, so it does not replace real environment separation (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a>):</p>
<div class="out">$ terraform workspace list
* default

[mã thoát: 0]</div>
<div class="out">$ terraform workspace new demo -no-color
Created and switched to workspace "demo"!

You're now on a new, empty workspace. Workspaces isolate their state,
so if you run "terraform plan" Terraform will not see any existing state
for this configuration.
[mã thoát: 0]</div>
<p><code>workspace new</code> switches to <code>demo</code> automatically, and Terraform refuses to delete the workspace you are currently on (error <code>Workspace "demo" is your active workspace</code>). So switch back to <code>default</code> first, then delete:</p>
<div class="out">$ terraform workspace select default -no-color
Switched to workspace "default".
[mã thoát: 0]</div>
<div class="out">$ terraform workspace delete demo -no-color
Deleted workspace "demo"!
[mã thoát: 0]</div>
<p><strong>7e. The <code>import</code> block (since Terraform 1.5) — bring existing resources in with code.</strong> Instead of running the <code>terraform import</code> command by hand, you declare in a <code>.tf</code> file that "the resource with this id becomes that address"; the import then shows up in the plan ("1 to import") so it can be reviewed like any other change. The example below imports a <code>terraform_data</code> with id <code>abc</code> (for real infrastructure the id follows the provider's format, see the resource documentation):</p>
<pre><code class="language-text">import {
  to = terraform_data.y
  id = "abc"
}

resource "terraform_data" "y" {
  input = "a"
}</code></pre>
<div class="out">$ terraform plan -no-color
terraform_data.y: Preparing import... [id=abc]
terraform_data.y: Refreshing state... [id=abc]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.y will be updated in-place
  # (imported from "abc")
  ~ resource "terraform_data" "y" {
        id     = "abc"
      + input  = "a"
      + output = (known after apply)
    }

Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p><strong>7f. State locking — two commands touching one state.</strong> In the demo a slow <code>apply</code> (it has <code>sleep 8</code>) holds the lock; a second <code>plan</code> started meanwhile is blocked at once. The <code>Who</code> field in the output was replaced by a placeholder so the user name and machine name are not exposed:</p>
<div class="out">$ terraform plan -no-color

Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        02facb08-b4e0-e3cb-fb0a-014fa31ca6b2
  Path:      terraform.tfstate
  Operation: OperationTypeApply
  Who:       nguoi-dung@may-tinh
  Version:   1.5.7
  Created:   2026-12-09 11:31:19.441714 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[mã thoát: 1]</div>
<p>A summary table of the commands just met — the last column is what the exam circles around ("does this command lock state, does it write state?"):</p>
<table><thead><tr><th>Command</th><th>What it does</th><th>Locks state? Writes state?</th></tr></thead><tbody>
<tr><td><code>plan</code></td><td>Refreshes in memory, prints the plan</td><td>Takes the lock (unless <code>-lock=false</code>); does NOT write the state file</td></tr>
<tr><td><code>apply</code></td><td>Carries out the plan</td><td>Takes the lock; writes state as it progresses</td></tr>
<tr><td><code>apply -replace=ADDRESS</code></td><td>Destroys then recreates exactly one address</td><td>Same as <code>apply</code></td></tr>
<tr><td><code>plan -refresh-only</code></td><td>Compares state with the real world, detects drift</td><td>Takes the lock; writes nothing. The <code>apply -refresh-only</code> form writes state to match reality (infrastructure unchanged)</td></tr>
<tr><td><code>state rm</code> / <code>state mv</code></td><td>Edits the book, infrastructure unchanged</td><td>Takes the lock; writes state</td></tr>
<tr><td><code>import</code> (command or block)</td><td>Brings an existing resource into state</td><td>Takes the lock; writes state (with a block, written at apply)</td></tr>
<tr><td><code>force-unlock LOCK_ID</code></td><td>Removes a stuck lock</td><td>Only removes the lock, does not change state contents</td></tr>
</tbody></table>
<p>The <code>workspace new/select/delete</code> commands and <code>TF_LOG</code> are outside the table: they change or read which state is used, or the log level, and are not planning operations. More on <code>moved</code> and <code>state mv</code> is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>; the plan to revise every objective is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">lesson 13.4</a>.</p>

<h3>The dependency graph — what the exam asks in one sentence</h3>
<p><code>terraform graph</code> prints the graph in DOT format. You need not read all of it; just look at the arrows of <code>worker</code> and <code>dns</code>:</p>
<div class="out">…
		"[root] terraform_data.dns (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.dns (expand)" -&gt; "[root] var.records"
		"[root] terraform_data.worker (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.worker (expand)" -&gt; "[root] var.api_token"
…</div>
<p>The arrow <code>A -&gt; B</code> here means "A needs B first": <code>dns</code> needs <code>var.records</code>, <code>worker</code> needs <code>var.api_token</code>. An <em>implicit</em> dependency comes from referencing a value; <code>depends_on</code> is an <em>explicit</em> dependency for when no reference exists (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">lesson 3.3</a>). When the lab is done, run <code>terraform destroy</code> to clean up.</p>

<h3>What you CANNOT run on the machine: real providers</h3>
<p>The exam asks a lot about providers, backends and the registry — things that need a network and an account. The configuration below uses the real Cloudflare provider. It passed <code>terraform fmt -check</code> on the authoring machine, but it was <strong>not initialised or applied</strong>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~&gt; 5.0"
    }
  }
}

variable "zone_id" {
  type = string
}

provider "cloudflare" {
  # The API token is read from the CLOUDFLARE_API_TOKEN environment variable.
}

resource "cloudflare_dns_record" "www" {
  zone_id = var.zone_id
  name    = "www"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 1
  proxied = true
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN="…a narrow-scope token for your test zone…"
terraform init
terraform plan -var zone_id="&lt;your-zone-id&gt;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot download providers from the registry) — on your machine you should see:</strong> <code>init</code> downloads the provider <code>cloudflare/cloudflare</code> and records the chosen version in the lock file <code>.terraform.lock.hcl</code>; <code>plan</code> reports one <code>cloudflare_dns_record.www</code> "will be created". <strong>Done when:</strong> you can explain why pinning <code>version = "~&gt; 5.0"</code> is safer than leaving it empty (lesson 2.3) and why the token lives in an environment variable and not in a .tf file. Use a test zone, never the cuongthai.com zone.</p></div>

<h3>Backends and state locking: what is certainly true, and what you still read yourself</h3>
<p>The state-management area is where the exam asks a lot. You have just seen locking run for real in Statement 7f; below are sentences you can copy straight into your revision notes:</p>
<ul>
<li><strong>The local backend is the default.</strong> Declare nothing and state lives in the file <code>terraform.tfstate</code> in the directory you run from. The local backend's lock only protects between processes on the same machine and disk.</li>
<li><strong>Remote backends support locking</strong> (for example S3, see the <a href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">S3 backend documentation</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>): that lets several people or CI jobs share one state without overwriting each other. Not every backend has locking; it depends on the backend type.</li>
<li><strong>The lock is released automatically when the command ends</strong> (on success, or on an ordinary error). You do nothing.</li>
<li><strong>A blocked command reports "Error acquiring the state lock"</strong> with <code>Lock Info</code> (ID, Operation, Who, Created) as in Statement 7f. Read it to learn who is running; you can wait with <code>-lock-timeout=5m</code>.</li>
<li><strong><code>terraform force-unlock LOCK_ID</code> is only for when you are sure no process still holds the lock</strong> (for example a CI job that died completely). Unlocking the lock of a running <code>apply</code> by mistake can corrupt state. <code>-lock=false</code> is even more dangerous: it removes the protection altogether.</li>
</ul>
<p>HCP Terraform (running on HashiCorp's servers, holding state, managing permissions) is only skimmed in this course; read the official documentation on <a href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">state</a> and the HCP Terraform pages, then answer three questions in your own words: <em>what if two people apply at once? where does state live? who may read it?</em> If you cannot answer smoothly, do not register yet.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>A certificate does not replace process.</strong> In an outsourcing project every infrastructure change goes through a pull request with a plan attached and a reviewer; apply runs from CI with an approval, not from a laptop. An intern with a certificate who still edits the console by hand still creates drift.</li>
<li><strong>An intern DevOps' first week is often reading Terraform someone else wrote.</strong> Projects usually hand you an existing repository: several environment folders, internal modules with versions, remote state with locking and encryption. The most valuable skill is reading a <code>plan</code> and saying "what will this <code>-/+</code> delete".</li>
<li><strong>The exam is based on one specific Terraform version</strong> (1.12 according to the page), while a project may run a much older one. On joining, first look at <code>required_version</code> and the provider lock file; do not assume every feature in the exam exists.</li>
</ul>
<p><strong>Scenario 1 — drift after a PR is approved</strong> (reconstructed for learning; this is a typical scenario, not a real incident of one particular company). A PR changes the IP of the <code>www</code> record, with a plan attached that has exactly one <code>~ update in-place</code> line; the reviewer approves. While the PR waits to be merged, a colleague opens the Cloudflare console and edits the <code>api</code> record by hand. After the merge the pipeline plans again and shows an extra change on <code>api</code> that the PR never touched — the approved plan no longer matches reality. The right handling: run <code>terraform plan -refresh-only</code> to see the "changed outside Terraform" part on its own (not mixed with the PR's change), ask the person why they edited it, then choose: change the code to match reality and <code>apply -refresh-only</code> to update state, or let a normal <code>apply</code> overwrite it back to what the code says. Prevention: limit hand-editing rights on the console, run plan on a schedule to catch drift early (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>), and plan again right before apply (or apply exactly the saved plan file, Statement 3b).</p>
<p><strong>Scenario 2 — two people apply at once.</strong> Two teammates run <code>apply</code> against the same remote state. The latecomer gets "Error acquiring the state lock" with <code>Lock Info</code> showing who holds it and since when (Statement 7f above is the real shape). The right reflex: read <code>Who</code>/<code>Created</code>, ask that person or look at the CI job; wait or use <code>-lock-timeout</code>. Do <em>not</em> run <code>force-unlock</code> or <code>-lock=false</code> just to "get through". Lesson 13.3 will teach how to tell these two scenarios in an interview (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">lesson 13.3</a>).</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How does <code>terraform plan</code> differ from <code>terraform apply</code>?"</strong></p>
<ul>
<li><em>Model answer:</em> plan reads state, refreshes it in memory from the real infrastructure and compares it with the configuration to print a plan; plan changes no infrastructure and writes no state file. Apply carries it out and writes state continuously as each resource finishes. In CI the plan is saved to a file so apply runs exactly the approved one.</li>
<li><em>Follow-up:</em> "What if someone changes the infrastructure between plan and apply?" — with a saved plan, Terraform refuses if the state has changed; with a plain apply it recomputes the plan. "What if apply dies half-way?" — what finished is in state, and running again does only the rest.</li>
<li><em>Common mistake:</em> saying "plan checks syntax errors" — that is <code>validate</code>'s job; or saying "state is written once at the end of apply".</li>
</ul>
<p><strong>2. (Fresher) "Are secrets safe in Terraform if you declare <code>sensitive = true</code>?"</strong></p>
<ul>
<li><em>Model answer:</em> not entirely. It hides the value on screen, but the value stays in clear text in state; so state must live in an encrypted backend with narrow read access.</li>
<li><em>Follow-up:</em> "How do you keep secrets out of state?" — reading a secret with a <code>data</code> source or a variable and assigning it to an attribute still puts the value <strong>in state</strong>; fetching it from an external secret store does not change that by itself. Only the "ephemeral" mechanisms do not store it: <strong>ephemeral resources</strong> and <strong>ephemeral variables/outputs</strong> (Terraform 1.10 and later), and <strong>write-only arguments</strong> (1.11 and later) — the value exists only while the run lasts and is not written to state or the plan file. The authoring machine is 1.5.7, so these mechanisms <em>could not be run here</em>; exam 004 is based on 1.12 and may ask, so read the official documentation. The approach "let the target service generate the secret" (lesson 4.3) only helps when Terraform does not read the value back; if it does (for example through a resource attribute), it enters state again.</li>
<li><em>Common mistake:</em> saying "sensitive encrypts the value", or "using a data source from a secret store keeps it out of state".</li>
</ul>
<p><strong>3. (1–2 years) "What happens when you rename a resource in code, and how do you avoid breaking infrastructure?"</strong></p>
<ul>
<li><em>Model answer:</em> state is recorded by address, so a new address makes plan want to delete the old and create a new one. Use a <code>moved</code> block (or <code>terraform state mv</code>) to say it is the same thing.</li>
<li><em>Follow-up:</em> "When is <code>moved</code> not enough?" — when switching to a different resource type or provider and the target provider does not support the move (since Terraform 1.8 some type pairs do); then you need another approach such as import.</li>
<li><em>Common mistake:</em> hand-editing the state file.</li>
</ul>
<p><strong>4. (3+ years) "Should you take a certificate, or invest in other ways to prove your Terraform ability?"</strong></p>
<ul>
<li><em>Model answer:</em> a certificate proves you know concepts and commands; what proves you can operate is a repository with PRs that carry plans, remote state with locking, a drift check, and being able to tell of one time a plan saved you from an incident. The two complement each other.</li>
<li><em>Follow-up:</em> "Tell me about a time a plan saved you." Prepare one real story from your own lab (for example Statement 4: plan showed "2 to destroy" because you renamed and forgot <code>moved</code>).</li>
<li><em>Common mistake:</em> a generic answer with no concrete example.</li>
</ul>
<p>A fuller list of questions is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">lesson 13.3</a>.</p>

<h3>What IaC prevents, and what it does NOT</h3>
<p>The AWS S3 us-east-1 incident of February 2017 began with a manually run operational command, executed per an internal procedure, in which one parameter was typed wrongly (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's official report</a>). <strong>This incident was NOT caused by Terraform or by IaC</strong>; the lesson uses it as an example of <em>a wide-impact command with no preview step</em>, which is exactly what <code>plan</code> plus review addresses: <code>plan</code> lets you look at the plan <em>before</em> the work starts, so a wrong parameter has a chance of being caught by a reviewer. Do not say in an interview that "Terraform caused the 2017 S3 outage". And a plan only saves you when someone really reads it.</p>
<p>On cuongthai.com the equivalent lesson comes from nginx. The nginx configuration sits outside the Docker image (a bind-mount), so the <code>deploy-nha.sh</code> script "never deployed an nginx change"; and <code>nginx.conf</code> was written with <code>mv</code>, which changes the inode — the bind-mount lesson. Both are cases of "written ≠ in effect" that Terraform alone would not see either: it knows the resource was created, not whether the process inside the machine has read the new configuration. That is why this course adds Ansible (chapters 7–8) and a post-deploy check.</p>

<h3>For cuongthai.com: is this certificate needed?</h3>
<p>No. cuongthai.com runs on one VPS with Docker Compose and a deploy script; one person operates it. The eight exam areas (especially HCP Terraform, the module registry, managing many environments) belong to organisations where many people touch the infrastructure. For one VPS plus a script, Terraform's value is that DNS and R2 buckets can be rebuilt from code; the certificate is a matter of career goals, not of cuongthai.com. It is worth taking when you are about to apply for a DevOps/Cloud role and have finished at least chapters 2–6 and the running project.</p>

<h3>How to practise — three rounds</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Round 1 — Run</span><span class="lz-v">Retype the lab above, in the order of statements 1–7. For each exam objective, find at least one command whose result you have seen with your own eyes.</span></div>
<div class="lz-layer"><span class="lz-k">Round 2 — Explain</span><span class="lz-v">For each command/block: say aloud "what it reads, what it writes, whether it locks state, when it fails". Say it out loud or write it down; wherever you hesitate, go back to the matching lesson.</span></div>
<div class="lz-layer"><span class="lz-k">Round 3 — Cross-check</span><span class="lz-v">Open the latest official objectives list and tick every line you can do; an unticked line means documentation to read (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">lesson 13.4</a>).</span></div>
</div>
<p>Note: do not use "leaked exams" or answer sets of unclear origin. They are often for the wrong version, and when a question is phrased a little differently you cannot tell where you went wrong. The most reliable source for what the exam asks is HashiCorp's own page.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — studying from an old objectives list.</strong> Exam 004 and the older ones (002, 003) differ, and the HashiCorp page has a section on the differences. Before studying, reopen the certificate page, write down the exam code and the Terraform version it tests, and only then choose materials. How to avoid it: write the exam code and the reading date at the top of your study notes.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>iac-lab/associate</code>, copy <code>main.tf</code> and <code>modules/site/main.tf</code> as above. Run <code>terraform fmt -check -recursive</code>, then <code>init</code>, <code>validate</code>, <code>plan</code>, <code>apply</code>.</li>
<li>In the <code>records</code> variable, change the <strong>IP value</strong> of <code>www</code> from <code>203.0.113.10</code> to <code>203.0.113.99</code> (keep the key name <code>www</code>), run <code>plan</code> and read the result: which symbol appears? Then run <code>plan -out=tfplan</code>, <code>show tfplan</code>, <code>apply tfplan</code> and delete <code>tfplan</code>.</li>
<li>Rename <code>terraform_data.dns</code> to <code>terraform_data.ban_ghi</code>, run plan, see "destroy + create". Add the <code>moved</code> block and plan again; then rename back to <code>dns</code>, delete <code>moved.tf</code> and plan to see "No changes".</li>
<li>Run <code>terraform output token</code>, open <code>terraform.tfstate</code> and find the token; run <code>terraform plan -destroy</code> and find the <code>output =</code> line of <code>worker</code>. Then <code>terraform state rm 'terraform_data.dns["www"]'</code> (single quotes), plan, and <code>apply</code> to bring <code>www</code> back; also try <code>terraform apply -replace='terraform_data.dns["www"]'</code> and <code>TF_LOG=DEBUG TF_LOG_PATH=./dbg.log terraform plan</code>.</li>
<li>Reopen HashiCorp's certificate page and write on paper: exam code, tested Terraform version, price, duration, and the date you read it.</li>
</ol><p><strong>Done when:</strong> you have (a) a plan showing <code>~ update in-place</code> for <code>www</code> and an <code>apply tfplan</code> that did not ask "yes", (b) a plan showing destroy + create for the rename, and a plan "0 to add, 0 to change, 0 to destroy" after adding <code>moved</code>, (c) the token in clear text in state and the <code>output =</code> line exposed in <code>plan -destroy</code>, (d) a working <code>state rm</code> with single quotes, a <code>-/+ … will be replaced, as requested</code> plan from <code>-replace</code>, and a <code>dbg.log</code> file containing a <code>Terraform version</code> line, (e) a note with all five facts about the exam.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Terraform Associate (HashiCorp's entry-level certificate)</span><span class="v">An online multiple-choice exam, currently code 004, based on Terraform 1.12 according to the official page.</span></div>
<div class="kv"><span class="k">in-place update / replacement</span><span class="v">Plan shows <code>~</code> when an attribute changes without deleting the resource; <code>-/+</code> when it must be deleted and created again.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Declares "the old address is now the new address" so Terraform does not delete and recreate.</span></div>
<div class="kv"><span class="k">sensitive</span><span class="v">A flag that hides a value from the screen, per marked attribute; it neither encrypts it nor keeps it out of state.</span></div>
<div class="kv"><span class="k">saved plan</span><span class="v">The result of <code>plan -out</code>; applying that file carries out exactly the approved plan without asking again.</span></div>
<div class="kv"><span class="k">state lock</span><span class="v">A mechanism so only one command at a time may write state; the second one is blocked with "Error acquiring the state lock".</span></div>
<div class="kv"><span class="k">drift</span><span class="v">Real infrastructure changed outside Terraform so it differs from state; <code>plan -refresh-only</code> helps to detect it.</span></div>
<div class="kv"><span class="k">HCP Terraform (HashiCorp's cloud service for Terraform)</span><span class="v">The last exam area: runs plan/apply and keeps state on HashiCorp's service.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The Associate exam is currently code 004, an online one-hour multiple-choice test based on Terraform 1.12 (HashiCorp page read on 09/12/2026); the page does not state the number of questions or the passing score — always recheck before you sit it.</li>
<li>The exam has eight objective groups; the core workflow, configuration, modules, state management and maintenance (import, logging) can be tried at once on your machine with <code>terraform_data</code>.</li>
<li><code>plan</code> refreshes state in memory and writes no file; <code>apply</code> writes state continuously per resource, so an apply that dies half-way keeps what finished.</li>
<li><code>sensitive = true</code> only hides the screen, per marked attribute; the value stays in clear text in state. Only ephemeral and write-only mechanisms (1.10/1.11 and later) keep it out of state.</li>
<li>An address with <code>["…"]</code> must be wrapped in single quotes in the shell; <code>-replace</code> replaces <code>taint</code>; <code>plan -refresh-only</code> detects drift; <code>force-unlock</code> only when you are sure no process holds the lock.</li>
<li>A certificate is a secondary signal; a real project with PRs that carry plans is the main evidence for an Intern DevOps role; HCP Terraform and real backends need your own reading of the documentation.</li>
</ul>

<p>📌 Read more from official sources:</p>
<a class="link-card" href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">HashiCorp — Infrastructure Automation certifications</span><span class="lc-sub">The source page for the exam code, the tested Terraform version, the price and the latest objectives.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">The documentation on state, where many questions on fundamentals, state management and maintenance come from.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">Every option of plan, including <code>-out</code>, <code>-replace</code>, <code>-lock-timeout</code> and the refresh-only mode.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS — the S3 incident report of February 2017</span><span class="lc-sub">An operational incident (not Terraform): how one mistyped parameter led to a major outage, and how AWS changed its process.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.1 · Phỏng vấn và chứng chỉ</span>
<h2>Chứng chỉ Terraform Associate: thi gì, đáng thi không, và luyện bằng cách chạy thật chứ không học thuộc</h2>
<p class="lead">Bài này trả lời ba câu: đề Terraform Associate hiện nay gồm những mảng nào (đọc từ trang chính thức của HashiCorp ngày 09/12/2026), chứng chỉ ấy đáng bao nhiêu với một người đang nhắm vị trí Intern DevOps, và luyện thế nào để đề trắc nghiệm không còn là "học vẹt". Học xong bạn có bản đồ tám mảng thi, một lab chạy thật để tự kiểm bảy mệnh đề hay ra thi (kể cả khoá state, thay thế tài nguyên và bật log), và biết phần nào của đề khoá này dạy sâu, phần nào phải tự đọc thêm.</p>
<p><strong>Bạn cần:</strong> thư mục <code>iac-lab</code> từ <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform đã cài (máy soạn bài này dùng 1.5.7; từ 1.5 trở lên chạy được các lệnh dưới đây), và đã đi qua các chương 2–6. Bài này không dạy lại từng lệnh; nó dạy cách <em>biến kiến thức đã học thành điểm thi</em>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản trên AWS</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State: backend S3, khoá và lệch cấu hình</a>: vòng đời <code>init → plan → apply → destroy</code>, biến, module, và state là cuốn sổ ghi "tài nguyên nào là của mình". Khoá này đi sâu hơn ở chương 2–6; bài hiện tại chỉ <em>hệ thống hoá</em> chúng theo cách đề thi hỏi. Bảng đối chiếu từng mục tiêu thi với từng bài của khoá nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">bài 13.4</a>.</p></div>

<h3>Thi hay không? Nhìn thẳng vào mục tiêu của Cường</h3>
<p>Mục tiêu trước mắt của bạn là nộp đơn Intern DevOps ở FPT Software. Nhà tuyển dụng intern hiếm khi đòi chứng chỉ; họ muốn thấy bạn <strong>đã tự tay làm</strong> và nói được vì sao. Chứng chỉ là <em>một tín hiệu thêm</em>, không thay được một repo có dự án thật. Hai điều chứng chỉ làm tốt: ép bạn hệ thống hoá những mảng bạn quen dùng nhưng chưa gọi tên (state locking, drift, <code>terraform import</code>), và cho người phỏng vấn một mốc chung để hỏi tiếp.</p>
<p>Lời khuyên thẳng: <strong>làm dự án xuyên suốt của khoá trước, thi sau</strong>. Một người đã dựng lại hạ tầng LabFlow từ số 0 (chương 12) sẽ thấy đề Associate khá quen. Người chỉ đọc lý thuyết rồi thi thường rớt ở câu "chuyện gì xảy ra nếu…" — đúng loại câu mà chạy thật mới trả lời được.</p>

<h3>Thông tin đề — đọc từ trang chính thức ngày 09/12/2026</h3>
<p>Mọi số dưới đây lấy từ trang <a href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">Certifications của HashiCorp</a> và trang Terraform Associate đi kèm, đọc ngày 09/12/2026. Trang không ghi ngày cập nhật, nên <strong>luôn mở lại trang trước khi đăng ký</strong> — đề đổi phiên bản theo từng đợt.</p>
<table><thead><tr><th>Mục</th><th>Terraform Associate</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td>Tên và mã đề</td><td>HashiCorp Certified: Terraform Associate (004)</td><td>Mã 3 chữ số là phiên bản đề; đề cũ hơn (002, 003) được nhắc ở phần tái chứng nhận</td></tr>
<tr><td>Bản Terraform đề dựa trên</td><td>Terraform 1.12</td><td>Máy soạn bài này là 1.5.7, bản hiện hành lúc đọc là 1.17.3 — đề không "mới nhất"</td></tr>
<tr><td>Dạng đề</td><td>Trắc nghiệm (multiple choice), thi trực tuyến có giám sát (online proctored)</td><td>Chữ "proctored" = có người/hệ thống giám thị qua webcam</td></tr>
<tr><td>Thời lượng</td><td>1 giờ</td><td></td></tr>
<tr><td>Lệ phí</td><td>70,50 USD chưa gồm thuế/phí địa phương; "không kèm lượt thi lại miễn phí"</td><td>Quy định thi lại chi tiết: trang không nêu, xem quy định thi của HashiCorp</td></tr>
<tr><td>Hiệu lực</td><td>2 năm</td><td>Trang có hướng dẫn tái chứng nhận theo mã đề bạn đã đậu</td></tr>
<tr><td>Ngôn ngữ</td><td>Tiếng Anh</td><td>Thuật ngữ trong bài này đều kèm nghĩa Việt để bạn quen mặt chữ</td></tr>
<tr><td>Số câu, điểm đạt</td><td><strong>Trang không ghi</strong></td><td>Không đoán; xem trang và hướng dẫn thi khi đăng ký</td></tr>
</tbody></table>
<p>Cùng trang còn có hai chứng chỉ cao hơn: <strong>Terraform Infrastructure Engineer Professional (002)</strong> (trắc nghiệm, 90 phút, 200 USD, dựa trên Terraform 1.15, yêu cầu kinh nghiệm dùng Terraform trong môi trường production) và <strong>Terraform Authoring and Operations Advanced</strong> (thi thực hành trong lab, dựa trên Terraform 1.6; trang tổng quan chỉ ghi vậy). Với sinh viên sắp OJT, Associate là bậc hợp lý; hai bậc kia để sau khi đã có kinh nghiệm thật.</p>
<div class="callout warn"><p><strong>Vì sao phải ghi ngày đọc?</strong> Số tiền, thời lượng, mã đề và bản Terraform được thi đều đổi. Bài này là ảnh chụp ngày 09/12/2026. Nếu bạn đọc sau nhiều tháng, hãy coi các con số trên là "cách tìm", không phải "sự thật vĩnh viễn".</p></div>

<h3>Tám mảng của đề 004 — bản đồ</h3>
<p>Trang đề liệt kê tám nhóm mục tiêu. Trang <strong>không ghi tỉ trọng phần trăm</strong> từng mảng, nên bài này cũng không đoán. Dưới đây là tên mảng theo trang (kèm nghĩa Việt) và bài của khoá này gần nhất để ôn. <strong>Số 1–8 chỉ là thứ tự liệt kê trong bài này</strong>, không phải số mục tiêu chính thức của đề; các số kiểu "4h", "7a" mà bạn có thể gặp trên mạng là cách đánh số của đề cũ, nên bài này gọi mục tiêu bằng tên.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Infrastructure as Code (IaC) with Terraform — IaC và Terraform</div><div class="lz-nsub">IaC là gì, lợi ích, Terraform xử lý đa đám mây ra sao. Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Terraform fundamentals — nền tảng (provider, state)</div><div class="lz-nsub">Cài và ghim phiên bản provider, nhiều provider trong một cấu hình, state là gì. Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Core Terraform workflow — quy trình cốt lõi</div><div class="lz-nsub">init, validate, plan, apply, destroy, fmt. Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a>. Mảng này chạy thật được hoàn toàn trên máy bạn — lab bên dưới.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terraform configuration — viết cấu hình</div><div class="lz-nsub">resource/data, biến, output, kiểu phức hợp, hàm, phụ thuộc, điều kiện kiểm tra, dữ liệu nhạy cảm (sensitive data). Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Terraform modules — module</div><div class="lz-nsub">Dùng và viết module, đầu vào/đầu ra, phiên bản. Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Terraform state management — quản lý state</div><div class="lz-nsub">Backend cục bộ, khoá state, state từ xa, drift. Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Maintain infrastructure with Terraform — bảo trì hạ tầng</div><div class="lz-nsub">Nhập (import) hạ tầng có sẵn, xem state bằng CLI, bật log chi tiết. Ôn: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a>; phần log, <code>-replace</code> và <code>import</code> block có chạy thật ở Mệnh đề 7 bên dưới.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">HCP Terraform — dịch vụ Terraform trên đám mây của HashiCorp</div><div class="lz-nsub">Mảng khoá này chỉ lướt (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>). Phải tự đọc tài liệu chính thức nếu muốn thi.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Vault" trong đề không phải "Vault" của Ansible.</strong> Nếu đề (nhóm cấu hình, phần dữ liệu nhạy cảm) nhắc tới Vault để giữ bí mật, đó là <strong>HashiCorp Vault</strong>, một dịch vụ giữ bí mật. Còn <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Ansible Vault ở bài 8.2</a> là công cụ mã hoá tệp biến của Ansible — cùng chữ "Vault", khác sản phẩm. Gặp chữ Vault trong đề Terraform thì nghĩ tới HashiCorp Vault.</p></div>

<h3>Vòng đời và chỗ state chen vào</h3>
<p>Nhóm quy trình cốt lõi và nhóm quản lý state là hai nhóm ghi điểm dễ nhất nếu bạn nhớ <em>một bức tranh</em>. Liên tưởng: viết code là vẽ ảnh món ăn mẫu; <code>plan</code> là bảng dự toán trước khi sửa nhà; <code>apply</code> là lúc thợ đục tường; state là sổ đỏ ghi "mảnh đất nào là của mình". Mỗi lệnh đọc hoặc ghi cuốn sổ ở một chỗ khác nhau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Viết</span><span class="lz-t">fmt</span><span class="lz-d">Chỉnh định dạng tệp .tf. Không đọc state, không chạm hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">Khởi tạo</span><span class="lz-t">init</span><span class="lz-d">Tải provider, module; chuẩn bị backend (nơi cất sổ).</span></div>
<div class="lz-step"><span class="lz-k">Kiểm tra</span><span class="lz-t">validate</span><span class="lz-d">Kiểm cú pháp và tính nhất quán của cấu hình. Không so với hạ tầng thật.</span></div>
<div class="lz-step"><span class="lz-k">Dự toán</span><span class="lz-t">plan</span><span class="lz-d">ĐỌC state, làm mới (refresh) nó TRONG BỘ NHỚ theo hạ tầng thật, so với code, in việc sẽ làm. Không ghi file state, không sửa hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">Thi công</span><span class="lz-t">apply</span><span class="lz-d">Làm thật và GHI state liên tục: mỗi tài nguyên xong là state được cập nhật, không đợi tới cuối. Với tệp plan đã lưu thì không hỏi duyệt lại.</span></div>
<div class="lz-step"><span class="lz-k">Dỡ bỏ</span><span class="lz-t">destroy</span><span class="lz-d">Xoá từng thứ state đang ghi, cập nhật state dần; cuối cùng state không còn tài nguyên nào.</span></div>
</div>
<p>Hệ quả hay ra thi: nếu <code>apply</code> chết giữa chừng (mất mạng, một tài nguyên báo lỗi), những tài nguyên đã tạo xong <em>đã nằm trong state</em>, nên chạy lại <code>plan</code> chỉ thấy phần còn thiếu — Terraform không tạo lại từ đầu. (Với backend từ xa, việc ghi có thể gom thành đợt ngắn, nhưng nguyên tắc vẫn là ghi theo tiến độ chứ không một lần ở cuối.) Còn <code>plan</code> thì dù làm mới state, kết quả làm mới chỉ nằm trong bộ nhớ của lần chạy đó và được dùng để tính kế hoạch.</p>

<h3>Chạy thử từng bước: bảy mệnh đề hay ra thi, tự kiểm bằng máy</h3>
<p>Đề Associate là trắc nghiệm, nhưng phần lớn câu hỏi <em>hành vi</em>: "chạy lệnh X thì chuyện gì xảy ra?". Cách luyện hiệu quả nhất là tự chạy rồi nhìn. Dưới đây là một cấu hình nhỏ chỉ dùng tài nguyên dựng sẵn <code>terraform_data</code> (không cần tài khoản cloud, không cần mạng). Nó đóng thế cho bản ghi DNS Cloudflare thật: đổi dòng nào thì thấy dấu nào, y hệt khi làm với hạ tầng thật.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  type = map(string)
  default = {
    www = "203.0.113.10"
    api = "203.0.113.11"
  }
}

variable "api_token" {
  type      = string
  sensitive = true
  default   = "token-gia-chi-de-demo"
}

# Đóng thế cloudflare_dns_record: mỗi phần tử của map một bản ghi.
resource "terraform_data" "dns" {
  for_each = var.records
  input    = each.value
}

# Đóng thế một tài nguyên có giữ bí mật.
resource "terraform_data" "worker" {
  input = var.api_token
}

module "site" {
  source = "./modules/site"
  name   = "labflow"
}

output "site_url" {
  value = module.site.url
}

output "token" {
  value     = var.api_token
  sensitive = true
}</code></pre>
<p>Module cục bộ (một thư mục con, nhóm module):</p>
<pre><code class="language-text">variable "name" {
  type = string
}

resource "terraform_data" "site" {
  input = "https://&#36;{var.name}.example.test"
}

output "url" {
  value = terraform_data.site.output
}</code></pre>
<p>Gõ lại trong thư mục <code>iac-lab/associate</code> của bạn (tạo hai tệp trên đúng đường dẫn <code>main.tf</code> và <code>modules/site/main.tf</code>). Mọi output dưới đây chạy thật bằng Terraform 1.5.7 trên máy soạn (macOS arm64) và nằm trong <code>chay/iac-13-1-terraform-associate/</code> (tệp đánh số 02–38, theo đúng thứ tự bạn gõ); id là mã ngẫu nhiên nên máy bạn sẽ khác, còn hình dạng của output thì giống. <strong>Làm đúng thứ tự từ Mệnh đề 1 tới 7</strong>: mỗi mệnh đề kết thúc ở trạng thái mà mệnh đề sau cần.</p>

<h4>Mệnh đề 1 — fmt chỉ sửa định dạng, và <code>-check</code> báo bằng mã thoát</h4>
<p>Tệp sai định dạng (thiếu khoảng trắng, thụt lề lệch) thì <code>terraform fmt -check -diff</code> in phần chênh và thoát với mã 3; tệp đúng thì mã 0. CI dùng mã thoát này để chặn PR.</p>
<div class="out">$ terraform fmt -check -diff -no-color
main.tf
--- old/main.tf
+++ new/main.tf
@@ -1,4 +1,4 @@
 variable "name" {
-type=string
-    default   =   "x"
+  type    = string
+  default = "x"
 }
[mã thoát: 3]</div>
<p>Dòng cuối <code>[mã thoát: 3]</code> do chương trình chạy thử của bài ghi lại, không phải của Terraform. Khác biệt cần nhớ: <strong><code>terraform fmt</code> (không <code>-check</code>) sửa tệp tại chỗ</strong> và in tên các tệp đã sửa; <strong><code>-check</code> chỉ báo, không sửa gì</strong>. Cả hai mặc định chỉ xử lý thư mục hiện tại; thêm <code>-recursive</code> để đi vào thư mục con như <code>modules/site</code>.</p>
<div class="out">$ terraform fmt -no-color
main.tf
[mã thoát: 0]
main.tf sau khi sửa:
variable "name" {
  type    = string
  default = "x"
}</div>
<p>Tệp đúng chuẩn thì <code>fmt -check -recursive</code> không in gì và mã thoát 0:</p>
<div class="out">$ terraform fmt -check -recursive -no-color
[mã thoát: 0]</div>

<h4>Mệnh đề 2 — init, validate, plan, apply: ai làm gì</h4>
<p><code>init</code> tải provider và module. Ở đây provider là <code>terraform_data</code> dựng sẵn nên không tải gì thêm:</p>
<div class="out">$ terraform init -no-color

Initializing the backend...
Initializing modules...
- site in modules/site

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
[mã thoát: 0]</div>
<p><code>validate</code> chỉ kiểm cấu hình có hợp lệ về mặt nội bộ, không động tới state hay hạ tầng:</p>
<div class="out">$ terraform validate -no-color
Success! The configuration is valid.

[mã thoát: 0]</div>
<p>Plan lần đầu: bốn thứ "sẽ được tạo". Chú ý <code>input = (sensitive value)</code> ở <code>worker</code> — Terraform che giá trị nhạy cảm khỏi màn hình:</p>
<div class="out">$ terraform plan -no-color
…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + site_url = (known after apply)
  + token    = (sensitive value)
[mã thoát: 0]</div>
<p>Apply thật, rồi liệt kê những gì state đang giữ (nhóm bảo trì hạ tầng: "dùng CLI để xem state"):</p>
<div class="out">$ terraform apply -auto-approve -no-color
…
terraform_data.worker: Creating...
module.site.terraform_data.site: Creating...
terraform_data.dns["www"]: Creating...
terraform_data.dns["api"]: Creating...
terraform_data.worker: Creation complete after 0s [id=8daafd18-ada4-3f7d-a9a7-4bad0c67a552]
module.site.terraform_data.site: Creation complete after 0s [id=c18d3de4-1f00-b19c-b4ac-5f9ddf3b8dfb]
terraform_data.dns["api"]: Creation complete after 0s [id=fafec156-4a6c-d6b6-d127-b9ebf87e15bf]
terraform_data.dns["www"]: Creation complete after 0s [id=0b54adb6-ddca-9864-f550-87d99b023b7b]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>
<div class="out">$ terraform state list
terraform_data.dns["api"]
terraform_data.dns["www"]
terraform_data.worker
module.site.terraform_data.site
[mã thoát: 0]</div>

<h4>Mệnh đề 3 — plan không đổi gì khi code khớp; đổi một dòng thì thấy dấu <code>~</code></h4>
<p><strong>(Trước khi sửa)</strong> — chạy plan ngay sau apply. Code khớp state nên không còn việc gì để làm. Để ý các dòng <code>Refreshing state…</code>: plan vẫn làm mới state, chỉ là không ghi gì ra file:</p>
<div class="out">$ terraform plan -no-color
module.site.terraform_data.site: Refreshing state... [id=c18d3de4-1f00-b19c-b4ac-5f9ddf3b8dfb]
terraform_data.dns["api"]: Refreshing state... [id=fafec156-4a6c-d6b6-d127-b9ebf87e15bf]
terraform_data.worker: Refreshing state... [id=8daafd18-ada4-3f7d-a9a7-4bad0c67a552]
terraform_data.dns["www"]: Refreshing state... [id=0b54adb6-ddca-9864-f550-87d99b023b7b]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>Bây giờ sửa <strong>giá trị IP</strong> của <code>www</code> trong biến <code>records</code> (đổi con số, không đổi tên khoá <code>www</code>):</p>
<pre><code class="language-text">variable "records" {
  default = {
-   www = "203.0.113.10"
+   www = "203.0.113.99"
    api = "203.0.113.11"
  }
}</code></pre>
<p><strong>(Sau khi sửa dòng <code>www</code> thành <code>.99</code>)</strong> — plan lại, lần này là một lần chạy khác:</p>
<div class="out">$ terraform plan -no-color
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "0b54adb6-ddca-9864-f550-87d99b023b7b"
      ~ input  = "203.0.113.10" -&gt; "203.0.113.99"
      ~ output = "203.0.113.10" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p><code>~ update in-place</code> nghĩa là sửa tại chỗ, không xoá. Đề hay hỏi: "ký hiệu nào nghĩa là phá rồi dựng lại?" — đó là <code>-/+</code> (<code>-/+ destroy and then create replacement</code>), xuất hiện khi thuộc tính đổi buộc phải thay thế; xem lại ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">bài 2.4</a>.</p>

<h4>Mệnh đề 3b — lưu plan ra tệp rồi apply đúng tệp đó</h4>
<p>Đây là cách các pipeline có người duyệt hoạt động: plan → người xem → apply <em>đúng bản đã duyệt</em>. Giữ nguyên dòng <code>www = "203.0.113.99"</code> và chạy tiếp:</p>
<pre><code class="language-bash">terraform plan -out=tfplan      # lưu kế hoạch ra tệp tfplan
terraform show tfplan           # đọc lại tệp (người duyệt xem bước này)
terraform apply tfplan          # làm đúng tệp đó, không hỏi "yes" nữa</code></pre>
<div class="out">$ terraform plan -out=tfplan -no-color
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "0b54adb6-ddca-9864-f550-87d99b023b7b"
      ~ input  = "203.0.113.10" -&gt; "203.0.113.99"
      ~ output = "203.0.113.10" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<div class="out">$ terraform apply -no-color tfplan
terraform_data.dns["www"]: Modifying... [id=0b54adb6-ddca-9864-f550-87d99b023b7b]
terraform_data.dns["www"]: Modifications complete after 0s [id=0b54adb6-ddca-9864-f550-87d99b023b7b]

Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

Outputs:

site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>
<p><code>apply tfplan</code> không hỏi "yes" lại, vì bản plan đã là thứ được duyệt; nếu hạ tầng/state đổi giữa lúc plan và apply thì Terraform từ chối tệp plan cũ (điểm này theo tài liệu Terraform, bài không chạy thử). Xem lại ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">bài 1.4</a> vì sao đây là nền của quy trình review. <strong>Từ đây lab giữ <code>www = "203.0.113.99"</code> trong cả code lẫn state</strong>; các output ở Mệnh đề 4–7 đều dựa trên trạng thái này. Xoá tệp <code>tfplan</code> đi (nó có thể chứa giá trị nhạy cảm).</p>

<h4>Mệnh đề 4 — đổi TÊN khối trong code: không có <code>moved</code> thì Terraform hiểu là xoá cái cũ, tạo cái mới</h4>
<p>Đổi tên khối <code>terraform_data.dns</code> thành <code>terraform_data.ban_ghi</code> trong <code>main.tf</code>. Với Terraform, state ghi theo <em>địa chỉ</em>; địa chỉ mới nghĩa là "mảnh đất khác":</p>
<div class="out">$ terraform plan -no-color
…
Terraform will perform the following actions:

  # terraform_data.ban_ghi["api"] will be created
  + resource "terraform_data" "ban_ghi" {
      + id     = (known after apply)
      + input  = "203.0.113.11"
      + output = (known after apply)
    }

  # terraform_data.ban_ghi["www"] will be created
  + resource "terraform_data" "ban_ghi" {
      + id     = (known after apply)
      + input  = "203.0.113.99"
      + output = (known after apply)
    }

  # terraform_data.dns["api"] will be destroyed
  # (because terraform_data.dns is not in configuration)
  - resource "terraform_data" "dns" {
      - id     = "fafec156-4a6c-d6b6-d127-b9ebf87e15bf" -&gt; null
      - input  = "203.0.113.11" -&gt; null
      - output = "203.0.113.11" -&gt; null
    }

  # terraform_data.dns["www"] will be destroyed
  # (because terraform_data.dns is not in configuration)
  - resource "terraform_data" "dns" {
      - id     = "0b54adb6-ddca-9864-f550-87d99b023b7b" -&gt; null
      - input  = "203.0.113.99" -&gt; null
      - output = "203.0.113.99" -&gt; null
    }

Plan: 2 to add, 0 to change, 2 to destroy.
[mã thoát: 0]</div>
<p>Trên hạ tầng thật, bản ghi DNS bị xoá rồi tạo lại — có thể gây mất kết nối vài phút. Thêm khối <code>moved</code> (tệp <code>moved.tf</code>) để nói "đây cùng là một thứ, chỉ đổi tên":</p>
<pre><code class="language-text">moved {
  from = terraform_data.dns
  to   = terraform_data.ban_ghi
}</code></pre>
<p>Plan lại — không còn việc phải làm, chỉ có thông báo "đã chuyển":</p>
<div class="out">$ terraform plan -no-color
…
Terraform will perform the following actions:

  # terraform_data.dns["api"] has moved to terraform_data.ban_ghi["api"]
    resource "terraform_data" "ban_ghi" {
        id     = "fafec156-4a6c-d6b6-d127-b9ebf87e15bf"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.dns["www"] has moved to terraform_data.ban_ghi["www"]
    resource "terraform_data" "ban_ghi" {
        id     = "0b54adb6-ddca-9864-f550-87d99b023b7b"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p><strong>Hoàn tác trước khi sang mệnh đề sau:</strong> đổi <code>ban_ghi</code> về lại <code>dns</code> trong <code>main.tf</code> và xoá <code>moved.tf</code>. Vì ta mới chỉ <em>plan</em>, state vẫn ghi <code>dns</code>, nên plan phải trở lại "không có gì để làm":</p>
<div class="out">$ terraform plan -no-color
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>(Nếu bạn lỡ <code>apply</code> khi đang có <code>moved</code>, state đã đổi sang <code>ban_ghi</code>; khi đó hoặc giữ tên <code>ban_ghi</code> và thay mọi <code>terraform_data.dns</code> ở Mệnh đề 6–7 bằng <code>terraform_data.ban_ghi</code>, hoặc đổi tên ngược lại kèm một khối <code>moved</code> theo chiều ngược.) Khối <code>moved</code> đã được <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a> dạy kỹ cùng <code>state mv</code>; ở đây bạn chỉ cần nhớ phản xạ thi: <strong>đổi địa chỉ mà không khai báo = xoá + tạo</strong>.</p>

<h4>Mệnh đề 5 — <code>sensitive = true</code> che màn hình, không che state</h4>
<p>Hỏi tất cả output thì <code>token</code> bị che; nhưng hỏi <em>đích danh</em> bằng <code>terraform output token</code> thì in giá trị thật:</p>
<div class="out">$ terraform output
site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>
<div class="out">$ terraform output token
"token-gia-chi-de-demo"
[mã thoát: 0]</div>
<p>Vì sao <code>apply</code> giấu còn <code>output token</code> thì in? <code>sensitive</code> là một <em>cờ che khi hiển thị</em> ở những chỗ Terraform tự in ra (plan, apply, danh sách output). Khi bạn chủ động đòi đúng một giá trị theo tên (hoặc dùng <code>-json</code>), Terraform coi đó là yêu cầu có chủ đích và đưa giá trị thật. Còn trong tệp state, giá trị nằm dạng chữ rõ:</p>
<div class="out">đọc terraform.tfstate bằng JSON.parse:
resources[worker].attributes.input = {"value":"token-gia-chi-de-demo","type":"string"}</div>
<p>Chi tiết thật đáng để ý: cờ che <em>theo từng thuộc tính được đánh dấu</em>, còn thuộc tính suy ra từ nó có thể lộ. Trong <code>terraform plan -destroy</code> dưới đây, <code>input</code> của <code>worker</code> bị che, nhưng <code>output</code> — thuộc tính mà <code>terraform_data</code> tự sao từ <code>input</code> — in nguyên văn <code>token-gia-chi-de-demo</code>. Lệnh <code>destroy</code> thật ở cuối lab cũng in y hệt (xem <code>chay/iac-13-1-terraform-associate/38-destroy.txt</code>). Đây là hành vi của bản 1.5.7 trên máy soạn; bài không kiểm bản mới hơn, nên đừng giả định bản của bạn tự che:</p>
<div class="out">$ terraform plan -destroy -no-color
…
  # terraform_data.worker will be destroyed
  - resource "terraform_data" "worker" {
      - id     = "8daafd18-ada4-3f7d-a9a7-4bad0c67a552" -&gt; null
      - input  = (sensitive value) -&gt; null
      - output = "token-gia-chi-de-demo" -&gt; null
    }
…</div>
<p>Đây là nhóm "dữ liệu nhạy cảm" của phần cấu hình và cả phần state: ai đọc được tệp state là đọc được bí mật. Bài 3.1 và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a> đã nói cách phòng (state từ xa mã hoá, quyền đọc hẹp).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng <code>sensitive = true</code> là "đã mã hoá".</strong> Nó chỉ ẩn khỏi log và màn hình, và chỉ ở những thuộc tính được đánh dấu. Chọn nhầm đáp án "giá trị sensitive không được lưu trong state" là lỗi rất hay gặp. Cách tránh: nhớ câu "<em>sensitive che mắt, không che đĩa</em>" và tự chạy lại các lệnh phía trên.</p></div>

<h4>Mệnh đề 6 — mất một dòng trong sổ: Terraform tưởng "nhà chưa xây"</h4>
<p>Giả lập mất sổ bằng <code>terraform state rm</code> (gỡ một tài nguyên khỏi state, <em>không</em> xoá nó ngoài đời), rồi plan. Địa chỉ có dấu <code>[</code>, <code>"</code> nên <strong>phải bọc nháy đơn</strong>:</p>
<pre><code class="language-bash">terraform state rm 'terraform_data.dns["www"]'</code></pre>
<p>Vì sao? Shell (bash, zsh) bóc dấu <code>"</code> trước khi Terraform nhận được, nên Terraform nhận <code>dns[www]</code> — sai địa chỉ. Riêng zsh (mặc định trên macOS) còn coi <code>[www]</code> là mẫu glob và dừng ngay với "no matches found". Nháy đơn bảo shell giữ nguyên chuỗi. Hai output dưới đây là gõ không nháy trong zsh và bash:</p>
<div class="out">$ terraform state rm terraform_data.dns["www"]    # chạy trong zsh
zsh:1: no matches found: terraform_data.dns[www]
[mã thoát: 1]</div>
<div class="out">$ terraform state rm terraform_data.dns["www"]    # chạy trong bash

Error: Index value required

  on  line 1:
  (source code not available)

Index brackets must contain either a literal number or a literal string.

[mã thoát: 1]</div>
<p>Gõ đúng, có nháy đơn:</p>
<div class="out">$ terraform state rm 'terraform_data.dns["www"]'
Removed terraform_data.dns["www"]
Successfully removed 1 resource instance(s).
[mã thoát: 0]</div>
<div class="out">$ terraform plan -no-color
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = "203.0.113.99"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Bản ghi <code>www</code> vẫn còn ngoài đời, nhưng Terraform không còn "sổ đỏ" của nó nên đòi tạo mới. Trên hạ tầng thật, việc này thường kết thúc bằng lỗi "đã tồn tại" hoặc một bản sao thừa. Lối ra là nhập lại bằng <code>import</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>; ví dụ <code>import</code> block ở Mệnh đề 7). Trong lab, tài nguyên <code>terraform_data</code> không có "ngoài đời", nên cách nhanh nhất là <code>terraform apply</code> lại để đưa <code>www</code> về như cũ:</p>
<div class="out">$ terraform apply -auto-approve -no-color
…
Plan: 1 to add, 0 to change, 0 to destroy.
terraform_data.dns["www"]: Creating...
terraform_data.dns["www"]: Creation complete after 0s [id=b6eff3ac-0a81-8883-dbb7-02b0bedad3a8]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

site_url = "https://labflow.example.test"
token = &lt;sensitive&gt;
[mã thoát: 0]</div>

<h4>Mệnh đề 7 — thay thế có chủ đích, kiểm drift, bật log, workspace, import, khoá state</h4>
<p>Sáu thứ đề hay hỏi mà <code>terraform_data</code> chạy thật được trên 1.5.7. Mỗi thứ một đoạn ngắn.</p>
<p><strong>7a. <code>apply -replace=ĐỊA_CHỈ</code> — ép thay một tài nguyên.</strong> Đây là cách hiện nay thay cho <code>terraform taint</code> (lệnh <code>taint</code> đã bị đánh dấu lỗi thời). Plan hiện <code>-/+</code> và dòng "will be replaced, as requested". Địa chỉ có <code>["…"]</code> nên cũng phải bọc nháy đơn (bọc quanh phần giá trị cũng được):</p>
<pre><code class="language-bash">terraform apply -replace='terraform_data.dns["www"]'</code></pre>
<div class="out">$ terraform apply -auto-approve -replace='terraform_data.dns["www"]' -no-color
…
  # terraform_data.dns["www"] will be replaced, as requested
-/+ resource "terraform_data" "dns" {
      ~ id     = "b6eff3ac-0a81-8883-dbb7-02b0bedad3a8" -&gt; (known after apply)
      ~ output = "203.0.113.99" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.dns["www"]: Destroying... [id=b6eff3ac-0a81-8883-dbb7-02b0bedad3a8]
terraform_data.dns["www"]: Destruction complete after 0s
terraform_data.dns["www"]: Creating...
terraform_data.dns["www"]: Creation complete after 0s [id=659446bc-4068-a81c-cb2a-2beda941e361]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<p><strong>7b. <code>plan -refresh-only</code> — phát hiện drift.</strong> Drift là lúc hạ tầng thật bị sửa ngoài Terraform (ai đó sửa tay trên console) nên khác state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>). Chế độ <code>-refresh-only</code> chỉ so state với thế giới thật và đề nghị cập nhật <em>state</em>; nó không đụng cấu hình hay hạ tầng. <code>terraform_data</code> không có "thế giới thật" nào để lệch, nên lab chỉ cho ra trường hợp không drift; với hạ tầng thật, nếu có lệch, plan sẽ mở đầu bằng thông báo dạng "Objects have changed outside of Terraform" kèm danh sách thuộc tính đã đổi (phần này bài không chạy được ở máy soạn):</p>
<div class="out">$ terraform plan -refresh-only -no-color
terraform_data.worker: Refreshing state... [id=8daafd18-ada4-3f7d-a9a7-4bad0c67a552]
terraform_data.dns["api"]: Refreshing state... [id=fafec156-4a6c-d6b6-d127-b9ebf87e15bf]
terraform_data.dns["www"]: Refreshing state... [id=659446bc-4068-a81c-cb2a-2beda941e361]
module.site.terraform_data.site: Refreshing state... [id=c18d3de4-1f00-b19c-b4ac-5f9ddf3b8dfb]

No changes. Your infrastructure still matches the configuration.

Terraform has checked that the real remote objects still match the result of
your most recent changes, and found no differences.
[mã thoát: 0]</div>
<p><strong>7c. <code>TF_LOG</code> — bật log chi tiết.</strong> Đặt biến môi trường <code>TF_LOG</code> với một trong các mức <code>TRACE</code>, <code>DEBUG</code>, <code>INFO</code>, <code>WARN</code>, <code>ERROR</code> (<code>TRACE</code> nhiều nhất), và <code>TF_LOG_PATH</code> để ghi vào tệp thay vì trộn với màn hình. Dưới đây là vài dòng chọn từ tệp log. Lưu ý dòng <code>[ERROR]</code> xuất hiện cả ở lần chạy thành công — mức <code>[ERROR]</code> trong log không có nghĩa lệnh đã thất bại. Log ở mức DEBUG/TRACE của provider thật có thể chứa cả dữ liệu yêu cầu API, nên đừng dán nguyên log lên chỗ công khai:</p>
<pre><code class="language-bash">TF_LOG=DEBUG TF_LOG_PATH=./terraform-debug.log terraform plan
unset TF_LOG TF_LOG_PATH      # tắt khi xong</code></pre>
<div class="out">$ TF_LOG=DEBUG TF_LOG_PATH=./terraform-debug.log terraform plan
(màn hình vẫn in plan như thường; log đi vào tệp)
$ wc -l &lt; terraform-debug.log
79
$ grep -E 'Terraform version|Go runtime|CLI command|backend/local|AttachSchema' terraform-debug.log
2026-12-09T18:31:19.213+0700 [INFO]  Terraform version: 1.5.7
2026-12-09T18:31:19.214+0700 [INFO]  Go runtime version: go1.23.1
2026-12-09T18:31:19.214+0700 [INFO]  CLI command args: []string{"plan", "-no-color"}
2026-12-09T18:31:19.218+0700 [INFO]  backend/local: starting Plan operation
2026-12-09T18:31:19.225+0700 [ERROR] AttachSchemaTransformer: No provider config schema available for provider["terraform.io/builtin/terraform"]
2026-12-09T18:31:19.226+0700 [ERROR] AttachSchemaTransformer: No provider config schema available for provider["terraform.io/builtin/terraform"]
2026-12-09T18:31:19.227+0700 [INFO]  backend/local: plan operation completed</div>
<p><strong>7d. <code>terraform workspace</code> — nhiều state cho cùng một cấu hình.</strong> Mỗi workspace có state riêng trong cùng backend (backend cục bộ cất ở thư mục <code>terraform.tfstate.d/</code>); workspace mặc định tên <code>default</code>, không xoá được. Workspace chỉ tách <em>state</em>, không tách quyền truy cập hay thông tin đăng nhập, nên không thay cho việc tách môi trường thật (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a>):</p>
<div class="out">$ terraform workspace list
* default

[mã thoát: 0]</div>
<div class="out">$ terraform workspace new demo -no-color
Created and switched to workspace "demo"!

You're now on a new, empty workspace. Workspaces isolate their state,
so if you run "terraform plan" Terraform will not see any existing state
for this configuration.
[mã thoát: 0]</div>
<p><code>workspace new</code> tự chuyển sang <code>demo</code>, và Terraform không cho xoá workspace đang chọn (lỗi <code>Workspace "demo" is your active workspace</code>). Vì vậy phải chuyển về <code>default</code> trước rồi mới xoá:</p>
<div class="out">$ terraform workspace select default -no-color
Switched to workspace "default".
[mã thoát: 0]</div>
<div class="out">$ terraform workspace delete demo -no-color
Deleted workspace "demo"!
[mã thoát: 0]</div>
<p><strong>7e. <code>import</code> block (từ Terraform 1.5) — nhập tài nguyên có sẵn bằng code.</strong> Thay vì lệnh <code>terraform import</code> chạy tay, bạn khai báo trong <code>.tf</code> rằng "tài nguyên có id này sẽ là địa chỉ kia"; việc nhập hiện ngay trong plan ("1 to import") nên review được như mọi thay đổi khác. Ví dụ dưới đây nhập một <code>terraform_data</code> có id <code>abc</code> (với hạ tầng thật, id theo định dạng của provider, xem tài liệu của tài nguyên):</p>
<pre><code class="language-text">import {
  to = terraform_data.y
  id = "abc"
}

resource "terraform_data" "y" {
  input = "a"
}</code></pre>
<div class="out">$ terraform plan -no-color
terraform_data.y: Preparing import... [id=abc]
terraform_data.y: Refreshing state... [id=abc]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.y will be updated in-place
  # (imported from "abc")
  ~ resource "terraform_data" "y" {
        id     = "abc"
      + input  = "a"
      + output = (known after apply)
    }

Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p><strong>7f. Khoá state — hai lệnh cùng chạm một state.</strong> Trong demo, một <code>apply</code> chậm (có <code>sleep 8</code>) đang giữ khoá; một <code>plan</code> chạy thứ hai bị chặn ngay. Trường <code>Who</code> trong output đã được thay bằng chữ giữ chỗ để không lộ tên người dùng và tên máy:</p>
<div class="out">$ terraform plan -no-color

Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        02facb08-b4e0-e3cb-fb0a-014fa31ca6b2
  Path:      terraform.tfstate
  Operation: OperationTypeApply
  Who:       nguoi-dung@may-tinh
  Version:   1.5.7
  Created:   2026-12-09 11:31:19.441714 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[mã thoát: 1]</div>
<p>Bảng tóm tắt các lệnh vừa gặp — cột cuối là câu hỏi đề hay xoay quanh ("lệnh này có khoá state không, có ghi state không?"):</p>
<table><thead><tr><th>Lệnh</th><th>Làm gì</th><th>Khoá state? Ghi state?</th></tr></thead><tbody>
<tr><td><code>plan</code></td><td>Làm mới trong bộ nhớ, in kế hoạch</td><td>Lấy khoá (trừ khi <code>-lock=false</code>); KHÔNG ghi file state</td></tr>
<tr><td><code>apply</code></td><td>Thực hiện kế hoạch</td><td>Lấy khoá; ghi state theo tiến độ</td></tr>
<tr><td><code>apply -replace=ĐỊA_CHỈ</code></td><td>Xoá rồi tạo lại đúng một địa chỉ</td><td>Như <code>apply</code></td></tr>
<tr><td><code>plan -refresh-only</code></td><td>So state với thế giới thật, phát hiện drift</td><td>Lấy khoá; không ghi. Bản <code>apply -refresh-only</code> thì ghi state cho khớp thực tế (không đổi hạ tầng)</td></tr>
<tr><td><code>state rm</code> / <code>state mv</code></td><td>Sửa cuốn sổ, không đổi hạ tầng</td><td>Lấy khoá; ghi state</td></tr>
<tr><td><code>import</code> (lệnh hoặc block)</td><td>Đưa tài nguyên có sẵn vào state</td><td>Lấy khoá; ghi state (với block thì ghi khi apply)</td></tr>
<tr><td><code>force-unlock ID_KHOÁ</code></td><td>Gỡ một khoá bị kẹt</td><td>Chỉ gỡ khoá, không đổi nội dung state</td></tr>
</tbody></table>
<p>Các lệnh <code>workspace new/select/delete</code> và <code>TF_LOG</code> nằm ngoài bảng: chúng đổi/đọc việc dùng state nào hoặc mức log chứ không phải một thao tác kế hoạch. Phần <code>moved</code> và <code>state mv</code> chi tiết hơn ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>; kế hoạch ôn trọn các mục tiêu nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">bài 13.4</a>.</p>

<h3>Đồ thị phụ thuộc — thứ đề hay hỏi bằng một câu</h3>
<p><code>terraform graph</code> in đồ thị dạng DOT. Không cần đọc hết; chỉ nhìn các mũi tên của <code>worker</code> và <code>dns</code>:</p>
<div class="out">…
		"[root] terraform_data.dns (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.dns (expand)" -&gt; "[root] var.records"
		"[root] terraform_data.worker (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.worker (expand)" -&gt; "[root] var.api_token"
…</div>
<p>Mũi tên <code>A -&gt; B</code> ở đây nghĩa "A cần B có trước": <code>dns</code> cần <code>var.records</code>, <code>worker</code> cần <code>var.api_token</code>. Phụ thuộc <em>ngầm</em> sinh ra từ việc tham chiếu một giá trị; <code>depends_on</code> là phụ thuộc <em>tường minh</em> khi không có tham chiếu (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">bài 3.3</a>). Làm xong lab thì chạy <code>terraform destroy</code> để dọn.</p>

<h3>Phần KHÔNG chạy được ở máy: provider thật</h3>
<p>Đề thi hỏi nhiều về provider, backend, registry — những thứ cần mạng và tài khoản. Cấu hình dưới đây dùng provider Cloudflare thật. Nó đã qua <code>terraform fmt -check</code> trên máy soạn, nhưng <strong>chưa được init hay apply</strong>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~&gt; 5.0"
    }
  }
}

variable "zone_id" {
  type = string
}

provider "cloudflare" {
  # Token API được đọc từ biến môi trường CLOUDFLARE_API_TOKEN.
}

resource "cloudflare_dns_record" "www" {
  zone_id = var.zone_id
  name    = "www"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 1
  proxied = true
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN="…token phạm vi hẹp của zone thử…"
terraform init
terraform plan -var zone_id="&lt;zone-id-cua-ban&gt;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider từ registry) — trên máy bạn, cần thấy:</strong> <code>init</code> tải provider <code>cloudflare/cloudflare</code> và ghi bản đã chọn vào tệp khoá <code>.terraform.lock.hcl</code>; <code>plan</code> báo một bản ghi <code>cloudflare_dns_record.www</code> "will be created". <strong>Đạt khi:</strong> bạn trả lời được vì sao ghim <code>version = "~&gt; 5.0"</code> an toàn hơn để trống (bài 2.3) và token nằm ở biến môi trường chứ không nằm trong tệp .tf. Dùng zone thử, không dùng zone của cuongthai.com.</p></div>

<h3>Backend và khoá state: những điều chắc chắn đúng, và phần còn phải tự đọc</h3>
<p>Nhóm quản lý state là chỗ đề hỏi nhiều. Bạn vừa thấy khoá chạy thật ở Mệnh đề 7f; dưới đây là các câu có thể ghi thẳng vào sổ ôn:</p>
<ul>
<li><strong>Backend cục bộ (local) là mặc định.</strong> Không khai báo gì thì state nằm trong tệp <code>terraform.tfstate</code> ở thư mục đang chạy. Khoá của backend cục bộ chỉ bảo vệ giữa các tiến trình trên cùng máy/ổ đĩa.</li>
<li><strong>Backend từ xa hỗ trợ khoá</strong> (ví dụ S3, xem <a href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">tài liệu backend S3</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>): nhờ vậy nhiều người/CI dùng chung một state mà không ghi chồng lên nhau. Không phải backend nào cũng có khoá; tính năng này tuỳ loại backend.</li>
<li><strong>Khoá tự giải phóng khi lệnh kết thúc</strong> (thành công hay lỗi thường). Bạn không phải làm gì.</li>
<li><strong>Lệnh bị chặn báo "Error acquiring the state lock"</strong> kèm <code>Lock Info</code> (ID, Operation, Who, Created) như ở Mệnh đề 7f. Đọc nó để biết ai đang chạy; có thể đợi bằng <code>-lock-timeout=5m</code>.</li>
<li><strong><code>terraform force-unlock ID_KHOÁ</code> chỉ dùng khi chắc chắn không còn tiến trình nào đang giữ khoá</strong> (ví dụ job CI chết hẳn). Gỡ nhầm khoá của một <code>apply</code> đang chạy có thể làm hỏng state. <code>-lock=false</code> còn nguy hiểm hơn: bỏ hẳn bảo vệ.</li>
</ul>
<p>Phần HCP Terraform (chạy ở máy chủ của HashiCorp, giữ state, quản lý quyền) khoá này chỉ lướt; hãy đọc tài liệu chính thức về <a href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">state</a> và các trang HCP Terraform, rồi tự trả lời bằng lời của mình ba câu: <em>hai người apply cùng lúc thì sao? state nằm ở đâu? ai được đọc nó?</em> Nếu chưa trả lời trôi chảy thì chưa nên đăng ký thi.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chứng chỉ không thay quy trình.</strong> Ở dự án outsourcing, mọi thay đổi hạ tầng đi qua pull request có bản plan đính kèm và người review; apply chạy từ CI có duyệt chứ không từ laptop. Một intern có chứng chỉ mà vẫn sửa tay trên console thì vẫn tạo drift.</li>
<li><strong>Tuần đầu của intern DevOps thường là đọc Terraform người khác viết.</strong> Dự án thường giao lại repo đã có: nhiều thư mục môi trường, module nội bộ có phiên bản, state từ xa có khoá và mã hoá. Kỹ năng đáng giá nhất là đọc <code>plan</code> và nói được "dấu <code>-/+</code> này sẽ xoá cái gì".</li>
<li><strong>Đề dựa trên một bản Terraform cụ thể</strong> (1.12 theo trang), còn dự án có thể đang dùng bản cũ hơn nhiều. Vào dự án, việc đầu tiên là xem <code>required_version</code> và tệp khoá provider, đừng giả định mọi tính năng của đề đều có.</li>
</ul>
<p><strong>Tình huống 1 — drift sau khi PR được duyệt</strong> (dựng lại để học; đây là một kịch bản điển hình, không phải sự cố có thật của một công ty cụ thể). Một PR đổi IP bản ghi <code>www</code>, đính kèm plan chỉ có đúng một dòng <code>~ update in-place</code>; reviewer duyệt. Trong lúc PR chờ merge, một đồng nghiệp vào console Cloudflare sửa tay bản ghi <code>api</code>. Sau merge, pipeline plan lại và hiện thêm một thay đổi ở <code>api</code> mà PR không hề đụng tới — plan đã duyệt không còn khớp thực tế. Cách xử lý đúng: chạy <code>terraform plan -refresh-only</code> để thấy riêng phần "đã đổi ngoài Terraform" (không lẫn với thay đổi của PR), hỏi người sửa tay vì sao, rồi chọn một: sửa code cho khớp thực tế và <code>apply -refresh-only</code> để cập nhật state, hoặc để <code>apply</code> thường ghi đè về như code. Cách phòng: hạn chế quyền sửa tay trên console, chạy plan định kỳ để bắt drift sớm (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>), và plan lại ngay trước khi apply (hoặc apply đúng tệp plan đã lưu, Mệnh đề 3b).</p>
<p><strong>Tình huống 2 — hai người cùng apply.</strong> Hai thành viên cùng chạy <code>apply</code> lên cùng một state từ xa. Người đến sau nhận "Error acquiring the state lock" với <code>Lock Info</code> ghi ai đang giữ và từ lúc nào (Mệnh đề 7f ở trên là hình dạng thật). Phản xạ đúng: đọc <code>Who</code>/<code>Created</code>, hỏi người đó hoặc xem job CI; đợi hoặc dùng <code>-lock-timeout</code>. <em>Không</em> chạy <code>force-unlock</code> hay <code>-lock=false</code> chỉ để "cho qua". Bài 13.3 sẽ dạy kỹ cách kể hai tình huống này trong phỏng vấn (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">bài 13.3</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Anh/chị nói xem <code>terraform plan</code> khác <code>terraform apply</code> thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> plan đọc state, làm mới nó trong bộ nhớ theo hạ tầng thật rồi so với cấu hình để in kế hoạch; plan không sửa hạ tầng và không ghi file state. Apply mới thực hiện và ghi state liên tục khi từng tài nguyên xong. Cho CI, người ta lưu plan ra tệp để apply đúng bản đã duyệt.</li>
<li><em>Đào sâu:</em> "Nếu giữa plan và apply có người sửa hạ tầng thì sao?" — với tệp plan đã lưu, Terraform từ chối nếu state đã đổi; với apply không tệp, nó tính lại plan. "Nếu apply chết giữa chừng?" — phần đã xong nằm trong state, chạy lại chỉ làm phần còn lại.</li>
<li><em>Lỗi hay gặp:</em> nói "plan kiểm tra lỗi cú pháp" — đó là việc của <code>validate</code>; hoặc nói "state chỉ được ghi một lần ở cuối apply".</li>
</ul>
<p><strong>2. (Fresher) "Bí mật trong Terraform có an toàn không nếu khai <code>sensitive = true</code>?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> không hoàn toàn. Nó ẩn khỏi màn hình, nhưng giá trị vẫn nằm dạng rõ trong state; nên state phải ở backend mã hoá và quyền đọc hẹp.</li>
<li><em>Đào sâu:</em> "Làm sao tránh để bí mật vào state?" — đọc bí mật bằng <code>data</code> source hoặc biến rồi gán cho thuộc tính thì giá trị <strong>vẫn vào state</strong>; lấy từ kho bí mật bên ngoài không tự thay đổi điều đó. Chỉ có các cơ chế "tạm thời" mới không lưu: <strong>ephemeral resource</strong> và <strong>ephemeral variable/output</strong> (Terraform 1.10 trở lên), và <strong>write-only argument</strong> (1.11 trở lên) — giá trị chỉ tồn tại trong lúc chạy, không ghi vào state hay tệp plan. Máy soạn bài này là 1.5.7 nên các cơ chế này <em>không chạy thử được</em>; đề 004 dựa trên 1.12 nên có thể hỏi, hãy đọc tài liệu chính thức. Cách "để dịch vụ đích tự sinh bí mật" (bài 4.3) chỉ giúp khi Terraform không đọc giá trị đó về; nếu đọc về (ví dụ qua thuộc tính của tài nguyên) thì nó lại vào state.</li>
<li><em>Lỗi hay gặp:</em> nói "sensitive mã hoá giá trị", hoặc "dùng data source lấy từ kho bí mật thì không vào state".</li>
</ul>
<p><strong>3. (1–2 năm) "Đổi tên một resource trong code thì chuyện gì xảy ra, và làm sao tránh phá hạ tầng?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> state ghi theo địa chỉ, địa chỉ đổi thì plan muốn xoá cũ tạo mới. Dùng khối <code>moved</code> (hoặc <code>terraform state mv</code>) để báo đây là cùng một thứ.</li>
<li><em>Đào sâu:</em> "Khi nào <code>moved</code> không đủ?" — khi đổi sang tài nguyên khác loại hoặc khác provider mà provider đích không hỗ trợ chuyển (từ Terraform 1.8, một số cặp loại thì được); khi đó cần cách khác như import.</li>
<li><em>Lỗi hay gặp:</em> sửa tay tệp state.</li>
</ul>
<p><strong>4. (3+ năm) "Bạn có nên thi chứng chỉ hay đầu tư vào cách khác để chứng minh năng lực Terraform?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> chứng chỉ chứng minh biết khái niệm và lệnh; thứ chứng minh vận hành là repo có PR kèm plan, state từ xa có khoá, drift check, và kể lại được một lần plan cứu mình khỏi sự cố. Hai thứ bổ sung nhau.</li>
<li><em>Đào sâu:</em> "Kể một lần plan cứu bạn." Chuẩn bị sẵn một câu chuyện thật từ lab của bạn (ví dụ Mệnh đề 4: plan hiện "2 to destroy" vì đổi tên mà quên <code>moved</code>).</li>
<li><em>Lỗi hay gặp:</em> trả lời chung chung, không có ví dụ cụ thể.</li>
</ul>
<p>Danh sách câu hỏi đầy đủ hơn ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">bài 13.3</a>.</p>

<h3>IaC chặn được gì, và KHÔNG chặn được gì</h3>
<p>Sự cố S3 us-east-1 tháng 02/2017 của AWS bắt nguồn từ một lệnh vận hành chạy tay theo quy trình nội bộ, trong đó một tham số bị gõ sai (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">báo cáo chính thức của AWS</a>). <strong>Sự cố này KHÔNG phải của Terraform hay của IaC</strong>; bài dùng nó như ví dụ về <em>một lệnh phá diện rộng thiếu bước xem trước</em>, đúng thứ mà <code>plan</code> cộng review giải quyết: <code>plan</code> cho bạn nhìn kế hoạch <em>trước</em> khi thi công, nên một tham số sai có cơ hội bị người review bắt. Đừng phát biểu trong phỏng vấn rằng "Terraform gây ra sự cố S3 2017". Và một plan chỉ cứu khi có người đọc nó thật.</p>
<p>Ở cuongthai.com, bài học tương tự đến từ việc nginx. Cấu hình nginx nằm ngoài ảnh Docker (bind-mount), nên script <code>deploy-nha.sh</code> "chưa bao giờ deploy thay đổi nginx"; và <code>nginx.conf</code> được ghi bằng <code>mv</code>, làm đổi inode — bài học bind-mount. Cả hai đều là kiểu "đã ghi ≠ có hiệu lực" mà Terraform một mình cũng không thấy: nó biết resource đã tạo, không biết tiến trình bên trong máy đã đọc cấu hình mới chưa. Đó là lý do khoá này có thêm Ansible (chương 7–8) và cửa kiểm sau deploy.</p>

<h3>Với cuongthai.com: có cần chứng chỉ này không?</h3>
<p>Không. cuongthai.com chạy trên một VPS với Docker Compose và script deploy; một người vận hành. Tám mảng thi (nhất là HCP Terraform, module registry, quản trị nhiều môi trường) thuộc về tổ chức nhiều người cùng đụng vào hạ tầng. Với một VPS + script, giá trị Terraform là DNS và bucket R2 có thể dựng lại từ code; còn chứng chỉ là chuyện của mục tiêu nghề, không phải của cuongthai.com. Đáng thi khi: bạn sắp ứng tuyển vị trí DevOps/Cloud, đã làm xong ít nhất chương 2–6 và dự án xuyên suốt.</p>

<h3>Cách luyện — ba vòng</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vòng 1 — Chạy</span><span class="lz-v">Tự gõ lại lab trên, đúng thứ tự mệnh đề 1–7. Với mỗi mục tiêu của đề, tìm ít nhất một lệnh bạn đã thấy kết quả bằng mắt.</span></div>
<div class="lz-layer"><span class="lz-k">Vòng 2 — Giải thích</span><span class="lz-v">Mỗi lệnh/khối: nói bằng lời "nó đọc gì, ghi gì, khoá state không, thất bại khi nào". Nói to hoặc viết ra; ngập ngừng chỗ nào thì quay lại bài tương ứng.</span></div>
<div class="lz-layer"><span class="lz-k">Vòng 3 — Đối chiếu</span><span class="lz-v">Mở danh sách mục tiêu chính thức mới nhất, gạch từng dòng đã làm được; dòng chưa gạch là việc phải đọc tài liệu (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">bài 13.4</a>).</span></div>
</div>
<p>Lưu ý: không dùng "đề rò rỉ" hay bộ đáp án không rõ nguồn. Chúng thường sai phiên bản, và khi gặp câu phát biểu hơi khác thì bạn không biết mình sai ở đâu. Nguồn đáng tin nhất để biết đề hỏi gì là trang chính thức của HashiCorp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — học theo một danh sách mục tiêu cũ.</strong> Đề 004 và đề cũ (002, 003) khác nhau, và trang HashiCorp có phần ghi riêng sự khác biệt. Trước khi ôn, mở lại trang chứng chỉ, ghi lại mã đề và bản Terraform được thi, rồi mới chọn tài liệu. Cách tránh: ghi mã đề và ngày đọc vào ghi chú ôn tập của bạn.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>iac-lab/associate</code>, chép <code>main.tf</code> và <code>modules/site/main.tf</code> như trên. Chạy <code>terraform fmt -check -recursive</code>, rồi <code>init</code>, <code>validate</code>, <code>plan</code>, <code>apply</code>.</li>
<li>Trong biến <code>records</code>, đổi <strong>giá trị IP</strong> của <code>www</code> từ <code>203.0.113.10</code> thành <code>203.0.113.99</code> (giữ nguyên tên khoá <code>www</code>), chạy <code>plan</code> và đọc kết quả: dấu nào xuất hiện? Rồi <code>plan -out=tfplan</code>, <code>show tfplan</code>, <code>apply tfplan</code> và xoá <code>tfplan</code>.</li>
<li>Đổi tên <code>terraform_data.dns</code> thành <code>terraform_data.ban_ghi</code>, plan, xem "destroy + create". Thêm khối <code>moved</code>, plan lại; rồi đổi tên về <code>dns</code>, xoá <code>moved.tf</code> và plan để thấy "No changes".</li>
<li>Chạy <code>terraform output token</code>, mở <code>terraform.tfstate</code> và tìm token; chạy <code>terraform plan -destroy</code> và tìm dòng <code>output =</code> của <code>worker</code>. Sau đó <code>terraform state rm 'terraform_data.dns["www"]'</code> (nháy đơn), plan, <code>apply</code> để đưa <code>www</code> về; thử thêm <code>terraform apply -replace='terraform_data.dns["www"]'</code> và <code>TF_LOG=DEBUG TF_LOG_PATH=./dbg.log terraform plan</code>.</li>
<li>Mở lại trang chứng chỉ của HashiCorp, ghi ra giấy: mã đề, bản Terraform được thi, lệ phí, thời lượng, ngày bạn đọc.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) một plan hiện <code>~ update in-place</code> cho <code>www</code> và một <code>apply tfplan</code> không hỏi "yes", (b) một plan hiện destroy + create cho việc đổi tên, một plan "0 to add, 0 to change, 0 to destroy" sau khi thêm <code>moved</code>, (c) token dạng chữ rõ trong state và dòng <code>output =</code> lộ trong <code>plan -destroy</code>, (d) lệnh <code>state rm</code> có nháy đơn chạy đúng, một plan <code>-/+ … will be replaced, as requested</code> với <code>-replace</code>, và tệp <code>dbg.log</code> có dòng <code>Terraform version</code>, (e) tờ ghi chú có đủ năm thông tin về đề.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Terraform Associate (chứng chỉ bậc nhập môn của HashiCorp)</span><span class="v">Đề trắc nghiệm trực tuyến, hiện là mã 004, dựa trên Terraform 1.12 theo trang chính thức.</span></div>
<div class="kv"><span class="k">in-place update / replacement (sửa tại chỗ / thay thế)</span><span class="v">Plan hiện <code>~</code> khi thuộc tính đổi mà không xoá tài nguyên; hiện <code>-/+</code> khi phải xoá rồi tạo lại.</span></div>
<div class="kv"><span class="k">moved block (khối chuyển địa chỉ)</span><span class="v">Khai báo "địa chỉ cũ nay là địa chỉ mới" để Terraform không xoá rồi tạo lại.</span></div>
<div class="kv"><span class="k">sensitive (nhạy cảm)</span><span class="v">Cờ che giá trị khỏi màn hình theo từng thuộc tính được đánh dấu; không mã hoá và không loại khỏi state.</span></div>
<div class="kv"><span class="k">saved plan (tệp plan đã lưu)</span><span class="v">Kết quả <code>plan -out</code>; <code>apply</code> tệp này thực hiện đúng bản đã duyệt, không hỏi lại.</span></div>
<div class="kv"><span class="k">state lock (khoá state)</span><span class="v">Cơ chế để một lúc chỉ một lệnh được ghi state; lệnh thứ hai bị chặn bằng "Error acquiring the state lock".</span></div>
<div class="kv"><span class="k">drift (lệch cấu hình)</span><span class="v">Hạ tầng thật bị sửa ngoài Terraform nên khác state; <code>plan -refresh-only</code> giúp phát hiện.</span></div>
<div class="kv"><span class="k">HCP Terraform (dịch vụ Terraform đám mây của HashiCorp)</span><span class="v">Nhóm cuối của đề: chạy plan/apply và giữ state trên dịch vụ của HashiCorp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đề Associate hiện là mã 004, trắc nghiệm trực tuyến 1 giờ, dựa trên Terraform 1.12 (theo trang HashiCorp đọc ngày 09/12/2026); số câu và điểm đạt trang không ghi — luôn kiểm lại trước khi thi.</li>
<li>Đề có tám nhóm mục tiêu; quy trình cốt lõi, cấu hình, module, quản lý state và bảo trì (import, log) chạy thử được ngay trên máy với <code>terraform_data</code>.</li>
<li><code>plan</code> làm mới state trong bộ nhớ và không ghi file; <code>apply</code> ghi state liên tục theo từng tài nguyên, nên apply chết giữa chừng vẫn giữ phần đã xong.</li>
<li><code>sensitive = true</code> chỉ che màn hình, theo từng thuộc tính được đánh dấu; giá trị vẫn nằm chữ rõ trong state. Chỉ ephemeral và write-only (1.10/1.11 trở lên) mới không vào state.</li>
<li>Gõ địa chỉ có <code>["…"]</code> vào shell phải bọc nháy đơn; <code>-replace</code> thay <code>taint</code>; <code>plan -refresh-only</code> phát hiện drift; <code>force-unlock</code> chỉ khi chắc không còn tiến trình giữ khoá.</li>
<li>Chứng chỉ là tín hiệu phụ; dự án thật có PR kèm plan mới là bằng chứng chính cho vị trí Intern DevOps; HCP Terraform và backend thật cần tự đọc tài liệu.</li>
</ul>

<p>📌 Đọc thêm từ nguồn chính thức:</p>
<a class="link-card" href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">HashiCorp — Infrastructure Automation certifications</span><span class="lc-sub">Trang gốc để xem mã đề, bản Terraform được thi, lệ phí và danh sách mục tiêu mới nhất.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Tài liệu về state, chỗ nhiều câu hỏi nhóm nền tảng, quản lý state và bảo trì xuất phát.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">Mọi tuỳ chọn của plan, gồm <code>-out</code>, <code>-replace</code>, <code>-lock-timeout</code> và chế độ chỉ làm mới.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS — báo cáo sự cố S3 tháng 02/2017</span><span class="lc-sub">Sự cố vận hành (không phải Terraform): vì sao một lệnh gõ sai tham số kéo theo sự cố lớn, và AWS sửa quy trình thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.2 — Red Hat Certified Engineer (EX294) and Ansible skills employers look for|||13.2 — Red Hat Certified Engineer (EX294) và kỹ năng Ansible nhà tuyển dụng tìm",
      slug: "iac-13-2-ansible-cert",
      type: "LESSON",
      isFreePreview: true,
      description: "Kỳ thi thực hành EX294 kiểm tra gì (đọc từ trang Red Hat 09/12/2026), kỹ năng Ansible nhà tuyển dụng tìm, và có đáng thi hay không với một sinh viên nhắm Intern DevOps.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.2 · Interviews and certifications</span>
<h2>Red Hat EX294 is a hands-on exam, and employers read your Ansible by what survives a reboot, not by a badge</h2>
<p class="lead">This lesson answers three questions: what the Red Hat Certified Engineer in Ansible exam (EX294) really tests (read from Red Hat's official pages on 09/12/2026), which Ansible skills job posts keep asking for, and whether a student aiming at an Intern DevOps role should sit it. You leave with a map from the official study points to this course, a small simulation that shows why "the playbook ran green" is not the same as "the exam passes", and a way to measure the job market yourself instead of trusting anyone's guess.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22+, and chapters 7–8 (Ansible) at least skimmed. No Ansible install is needed for the runnable part: the demos are Node simulations that read the very playbooks printed below.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-4-trinh-quan-ly-dich-vu">Deploy to a VPS 3.4 — keeping it running with a service manager</a>: a service has two separate states (running now, and starting at boot). This lesson reuses that idea, because the exam grades it.</p><p><strong>New in this lesson — the firewall has two layers.</strong> <code>ufw</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">deploy 12.3</a>) saves a rule as soon as you add it; there is no separate "running" copy. <code>firewalld</code> (the firewall tool of the RHEL family, similar to ufw) keeps a running copy and a saved copy, and a rule can be in one without the other. You can look at both: <code>firewall-cmd --list-services</code> shows the running layer, <code>firewall-cmd --permanent --list-services</code> shows the saved layer. The Ansible modules themselves are taught in chapters 7–8 of this course; here we only point to them (see lessons, not "already learned").</p></div>

<h3>What EX294 is — facts read on 09/12/2026</h3>
<p>Everything below comes from three official Red Hat pages read on 09/12/2026 (links at the bottom). The pages show no "last updated" date, so <strong>re-open them before you register</strong>. Where a page is silent, this lesson says "the page does not state it" and does not guess.</p>
<table><thead><tr><th>Item</th><th>What the page says</th></tr></thead><tbody>
<tr><td>Exam title</td><td>"Red Hat Certified Advanced System Administrator in Ansible Exam" (code EX294)</td></tr>
<tr><td>Credential it counts toward</td><td>Red Hat Certified Engineer in Ansible (RHCE); the RHCE page lists EX200 (RHCSA) plus EX294 for it. RHCSA = Red Hat Certified System Administrator, Red Hat's foundation Linux administration certificate</td></tr>
<tr><td>Format</td><td>Performance-based (hands-on): you use Ansible playbooks to perform real tasks on several systems; results are checked on freshly installed systems</td></tr>
<tr><td>Tools on the exam</td><td>Red Hat Ansible Automation Platform; study points name <code>ansible-navigator</code>, Content Collections, Git and VS Code</td></tr>
<tr><td>Allowed material</td><td>No internet; documentation that ships with the product is available</td></tr>
<tr><td>Result</td><td>Usually reported within 3 U.S. business days</td></tr>
<tr><td>Prerequisites listed</td><td>RH124 and RH134 (or RH199; these are Red Hat's Linux administration courses) or equivalent experience; AU294 (its Ansible course) or equivalent experience. RHCSA (EX200) is required to hold RHCE</td></tr>
<tr><td>Price, duration, validity, remote or in-person</td><td><strong>The page does not state them</strong> — you choose a location and see options at "Get started"</td></tr>
<tr><td>RHEL / Ansible version</td><td>The EX294 page says objectives follow "the most recent Red Hat product version"; it does not name a version. The EX200 page says it is based on RHEL 10</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting an old blog post about "RHCE".</strong> Exam versions, objectives and prerequisites change between RHEL releases, so an old post may describe an exam that is no longer that way. The pages read here give no version history, so this lesson cannot tell you exactly what changed. (The EX200 page also links to another EX294 page whose address ends in "-8"; it may be an older RHEL 8 edition, but this lesson did not open it — unchecked.) Rule: take the code, the objectives and the prerequisites only from the official page you opened today.</p></div>

<h3>"Hands-on" means the grader looks at the machine, not at your answer</h3>
<p>A performance-based exam (an exam where you do real tasks on real machines, instead of picking answers) is closer to a job than to a quiz. Think of a driving test: nobody asks you to describe how to park, an examiner watches the car. The page says the grading runs on the systems. It adds a sentence that decides many results: configurations <strong>must persist after reboot without intervention</strong> (they must still be there after the machine restarts, with nobody typing anything).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the task</span><span class="lz-d">Several machines, a control node (the machine you run Ansible from) and managed nodes (the machines it configures).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write the playbook</span><span class="lz-d">Inventory, ansible.cfg, roles, templates, vault — look up module options in the shipped docs.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run it</span><span class="lz-d">With ansible-navigator or ansible-playbook. Green output is not a score.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Grader checks the machine</span><span class="lz-d">Including the state after a restart. Runtime-only changes are lost.</span></div>
</div>
<p>The same rule lives in your own work. In cuongthai.com, an sshd drop-in file named <code>70-…</code> was "written" yet lost to <code>50-cloud-init</code> — "written" was not "in effect". Another time the deploy script "never deployed nginx changes" because the config was a bind-mount outside the image. The exam turns this experience into a grading rule: judge the machine, not the log.</p>

<h3>Main topics — the official study points mapped to this course</h3>
<p>Red Hat's page lists "study points for the exam". The table groups them (wording shortened) and points to the lesson here that teaches the same skill. Same-course lessons are links to read, not claims that you already passed them.</p>
<table><thead><tr><th>Study point (EX294 page)</th><th>Where in this course</th><th>Gap to close yourself</th></tr></thead><tbody>
<tr><td>Core components: inventories, modules, variables, facts, plays, playbooks, configuration files, roles; look things up in the provided docs</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4</a></td><td>Practise finding an option with <code>ansible-doc</code> without a browser</td></tr>
<tr><td>Loops, conditional tasks, handling task failure</td><td><strong>No lesson teaches these.</strong> (7.2 covers apt/copy/template/service/user, handlers, <code>--check/--diff</code> and execution order; 7.3 covers idempotence only.)</td><td>Self-study <code>loop</code>, <code>when</code>, <code>block/rescue</code> — short examples right below the table</td></tr>
<tr><td>Create and modify ansible.cfg; static inventory with groups; SSH keys to managed nodes; privilege escalation</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5</a></td><td>Build the control-node setup from an empty folder, fast</td></tr>
<tr><td>Roles; install roles and Content Collections and use them</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1</a></td><td>Install from a requirements file offline-style as the exam would</td></tr>
<tr><td>Templates; Ansible Vault in playbooks</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a></td><td>None big — practise the commands until typing is automatic</td></tr>
<tr><td>Automate RHCSA tasks: packages and repositories, services, firewall rules, file systems, storage devices, file content, archiving, task scheduling, security, users and groups</td><td>Partly <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5</a></td><td><strong>Biggest gap:</strong> this course's lab is Ubuntu (apt, ufw). The exam is Red Hat: <code>dnf</code> (the RHEL package manager, like apt) and <code>firewalld</code> (like ufw, but with running and saved layers), plus storage and file-system modules this course does not teach. <strong>SELinux</strong> (contexts, booleans) is also not taught here, because Ubuntu uses AppArmor — see the paragraph below the table</td></tr>
<tr><td>Run playbooks with <code>ansible-navigator</code> and <code>ansible-playbook</code>; <code>ansible-navigator.yml</code>; Git clone/add; VS Code and a development container</td><td>Only <code>ansible-playbook</code> here; Git in the <a href="/courses/git">Git course</a></td><td>Install ansible-navigator and learn its settings file; practise <code>git clone</code> and <code>git add</code></td></tr>
</tbody></table>
<p>Read the table as honest advice: after chapters 7–8 you cover most of the Ansible half of the exam (not <code>loop</code>, <code>when</code>, <code>block/rescue</code>), but not the "Red Hat Linux half" (dnf, firewalld, storage, SELinux) and not the tool ritual (ansible-navigator). That gap, not the Ansible syntax, is what usually decides the result.</p>

<h3>Gaps no lesson fills: loop, when, block/rescue and SELinux</h3>
<p>Three Ansible keywords from the study points have no lesson in this course. Each is small; type each one once. The playbook <code>web-tot.yml</code> below uses <code>block/rescue</code>, so read this first. (Fragments, not a whole playbook.)</p>
<pre><code class="language-yaml"># loop: one task, several items
- ansible.builtin.user:
    name: "{{ item }}"
    state: present
  loop: [alice, bob, carol]

# when: run the task only if the condition is true
- ansible.builtin.dnf:
    name: nginx
    state: present
  when: ansible_facts['os_family'] == 'RedHat'

# block/rescue: rescue runs only if a task in the block fails
- block:
    - ansible.builtin.command: nginx -t
  rescue:
    - ansible.builtin.fail:
        msg: nginx -t thất bại, dừng lại và xem lỗi</code></pre>
<ul>
<li><code>loop</code>: <code>{{ item }}</code> takes each value in turn, so one task creates three users.</li>
<li><code>when</code>: if the condition is false the task is skipped (the output says <code>skipping</code>) and nothing is changed.</li>
<li><code>block/rescue</code>: if a task in <code>block</code> fails, the tasks in <code>rescue</code> run. If rescue then finishes without error, Ansible treats the failure as <em>handled</em> and the play carries on. So a rescue that only prints a message stops nothing; to stop the run, end the rescue with <code>fail</code>, as above.</li>
</ul>
<p><strong>SELinux</strong> (Security-Enhanced Linux, a security layer of the RHEL family) can block a service even when it is started, enabled and the firewall is open. The study point "security" covers it: <em>contexts</em> are labels on files and ports, <em>booleans</em> are on/off switches. It is a classic place to fail on the exam: <code>state: started</code> is green and nginx is still refused. This course does not teach it (Ubuntu uses AppArmor). Starting points: the modules <code>ansible.posix.seboolean</code> and <code>community.general.sefcontext</code>; check the module names and options with <code>ansible-doc</code> for the version you use. On a RHEL-family VM, <code>getenforce</code> shows whether SELinux is on.</p>

<h3>Run it step by step: "green" versus "survives a reboot"</h3>
<p>Here is a playbook for a RHEL web machine, written the way the exam wants. Save it as <code>web-tot.yml</code> in your lab folder. RHEL details: <code>dnf</code> replaces apt, and <code>wheel</code> is the RHEL-family group whose members may use sudo (like Ubuntu's <code>sudo</code> group). The last task is the <code>block/rescue</code> from the section above: if <code>nginx -t</code> fails, the rescue ends with <code>fail</code>, the run stops for that machine, and the handler (which only runs at the end of a successful play) does not restart nginx. In this sample the template is a web page, so <code>nginx -t</code> is only a sanity check; when you template a real nginx config, put the same check straight after it (or use the <code>validate:</code> option of the template module).</p>
<pre><code class="language-yaml">---
- name: Máy web RHEL cho bài thi mẫu
  hosts: web
  become: true
  vars:
    ops_user: opsbot
  tasks:
    - name: Cài nginx
      ansible.builtin.dnf:
        name: nginx
        state: present

    - name: Tạo tài khoản vận hành
      ansible.builtin.user:
        name: "{{ ops_user }}"
        groups: wheel
        append: true

    - name: Đẩy trang chủ từ template
      ansible.builtin.template:
        src: index.html.j2
        dest: /usr/share/nginx/html/index.html
        mode: "0644"
      notify: Khởi động lại nginx

    - name: Chạy nginx ngay và khi khởi động máy
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

    - name: Mở cổng http, có hiệu lực ngay và sau reboot
      ansible.posix.firewalld:
        service: http
        permanent: true
        immediate: true
        state: enabled

    - name: Dọn log hằng đêm
      ansible.builtin.cron:
        name: don-log
        minute: "30"
        hour: "2"
        job: /usr/local/bin/don-log.sh

    - name: Thử cấu hình, lỗi thì báo rõ
      block:
        - name: Kiểm cú pháp nginx
          ansible.builtin.command: nginx -t
          changed_when: false
      rescue:
        - name: Dừng khi cấu hình lỗi
          ansible.builtin.fail:
            msg: nginx -t thất bại, dừng lại và xem lỗi

  handlers:
    - name: Khởi động lại nginx
      ansible.builtin.service:
        name: nginx
        state: restarted</code></pre>
<p>Now the simulation. <strong>It is not Ansible and not the exam.</strong> It keeps one rule from the docs of <code>ansible.builtin.service</code> (<code>state: started</code> starts the unit now; <code>enabled: true</code> makes it start at boot) and one from <code>ansible.posix.firewalld</code> (<code>immediate: true</code> changes the running firewall; <code>permanent: true</code> writes the saved config). It ignores everything else: packages, templates, real systemd, real firewalld. It reads the YAML file with js-yaml, applies those rules, "reboots" the model (a unit runs again only if enabled; the firewall keeps only saved rules) and checks. Save it as <code>01-mo-phong-reboot.mjs</code> next to the playbook (it needs <code>js-yaml</code>: run <code>npm install js-yaml@4</code> in a scratch folder first).</p>
<pre><code class="language-javascript">// SIMULATION (not real Ansible) — a model of "running now" and "kept after reboot"
// following ansible.builtin.service (state/enabled) and ansible.posix.firewalld (immediate/permanent).
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2];
const play = yaml.load(fs.readFileSync(file, 'utf8'))[0];
const host = { pkgs: new Set(), running: new Set(), enabled: new Set(), fwNow: new Set(), fwDisk: new Set() };
const want = [];

for (const t of play.tasks) {
  if (t['ansible.builtin.dnf']) host.pkgs.add(t['ansible.builtin.dnf'].name);
  const s = t['ansible.builtin.service'];
  if (s) {
    if (s.state === 'started') { host.running.add(s.name); want.push(['reboot', &#96;dịch vụ &#36;{s.name} chạy&#96;, () =&gt; host.running.has(s.name)]); }
    if (s.enabled === true) host.enabled.add(s.name);
  }
  const f = t['ansible.posix.firewalld'];
  if (f &amp;&amp; f.state === 'enabled') {
    const k = f.service ?? f.port;
    if (f.immediate) host.fwNow.add(k);
    if (f.permanent) host.fwDisk.add(k);
    want.push(['now', &#96;cổng &#36;{k} mở NGAY&#96;, () =&gt; host.fwNow.has(k)]);
    want.push(['reboot', &#96;cổng &#36;{k} mở sau reboot&#96;, () =&gt; host.fwNow.has(k)]);
  }
}
const check = (when) =&gt; want.filter((w) =&gt; w[0] === when).map((w) =&gt; &#96;  &#36;{w[2]() ? 'ĐẠT ' : 'TRƯỢT'}  &#36;{w[1]}&#96;);

console.log(&#96;MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu service và firewalld của ansible&#96;);
console.log(&#96;playbook: &#36;{file}&#96;);
console.log('— ngay sau khi chạy playbook:');
for (const l of want.filter((w) =&gt; w[0] === 'now').map((w) =&gt; &#96;  &#36;{w[2]() ? 'ĐẠT ' : 'TRƯỢT'}  &#36;{w[1]}&#96;)) console.log(l);
// reboot: a unit comes back only if enabled; the firewall keeps only rules saved to disk
host.running = new Set([...host.enabled]);
host.fwNow = new Set(host.fwDisk);
console.log('— sau khi khởi động lại máy:');
for (const l of check('reboot')) console.log(l);</code></pre>
<p>Run it on a rushed version of the playbook (<code>web-loi.yml</code>: <code>service</code> without <code>enabled</code>, a firewall rule with only <code>immediate</code>, another with only <code>permanent</code>):</p>
<pre><code class="language-bash">node 01-mo-phong-reboot.mjs web-loi.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu service và firewalld của ansible
playbook: chay/iac-13-2-ansible-cert/web-loi.yml
— ngay sau khi chạy playbook:
  ĐẠT   cổng http mở NGAY
  TRƯỢT  cổng 8080/tcp mở NGAY
— sau khi khởi động lại máy:
  TRƯỢT  dịch vụ nginx chạy
  TRƯỢT  cổng http mở sau reboot
  ĐẠT   cổng 8080/tcp mở sau reboot</div>
<p>(The path in the second line is the authoring machine's; yours will differ.) Read it like a grader: right after the run, <code>http</code> is open but 8080 is not, because 8080 was only saved to disk. After the restart it flips: nginx is not running (nobody enabled it) and <code>http</code> is closed (it was never saved), while 8080 appears. Now the good playbook:</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu service và firewalld của ansible
playbook: chay/iac-13-2-ansible-cert/web-tot.yml
— ngay sau khi chạy playbook:
  ĐẠT   cổng http mở NGAY
— sau khi khởi động lại máy:
  ĐẠT   dịch vụ nginx chạy
  ĐẠT   cổng http mở sau reboot</div>
<p>Same machine, same module names, different two keys: <code>enabled: true</code> and <code>permanent: true</code> together with <code>immediate: true</code>. A student who only watched the green <code>ok/changed</code> summary would not see any difference between the two runs.</p>
<p>One more simulation, to see how much of the study-point list a playbook touches. Again: it only detects module names and keywords in the YAML; it is not a score.</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — dò theo study points của trang EX294
tệp: chay/iac-13-2-ansible-cert/web-tot.yml · số module khác nhau: 8
  CÓ       Gói và kho (packages)
  CÓ       Dịch vụ (services)
  CÓ       Tường lửa (firewall rules)
  CÓ       Người dùng và nhóm (users, groups)
  CÓ       Lịch tác vụ (task scheduling)
  CÓ       Template cấu hình
  CÓ       Handler
  CÓ       Xử lý lỗi (block/rescue)
  chưa có  Điều kiện (when)
  chưa có  Vòng lặp (loop)
  chưa có  Ansible Vault
  chưa có  Role (roles:)
Không dò được từ playbook: ansible.cfg, ansible-navigator.yml, inventory, khoá SSH, sudo, Git, VS Code.</div>
<p>To run for real you need two more files in the same folder. <code>inventory.ini</code> (edit the address and user to match your VM) and <code>index.html.j2</code> (one line, a Jinja2 template):</p>
<pre><code class="language-text">[web]
rhel1 ansible_host=192.168.64.10 ansible_user=rocky</code></pre>
<pre><code class="language-text">&lt;h1&gt;Hello from {{ inventory_hostname }}&lt;/h1&gt;</code></pre>
<p><strong>Where to get a RHEL-family VM for free:</strong> Rocky Linux and AlmaLinux are free RHEL-compatible distributions (same <code>dnf</code>, <code>firewalld</code>, SELinux, <code>wheel</code>), good enough to practise. Red Hat also offers a no-cost Developer subscription for individuals to run real RHEL; this lesson did not check its current conditions, so read Red Hat's own page before relying on it. To create the VM use a desktop virtualiser such as VirtualBox or UTM (examples; pick one that runs on your computer) and install from the distribution's ISO; Multipass launches Ubuntu images, so it does not fit here. Create a user with sudo and put your SSH public key on it, then put that user and the VM's address in the inventory. Install the collection once: <code>ansible-galaxy collection install ansible.posix</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible and no RHEL) — on your machine you should see:</strong> after you install Ansible in a virtual environment, <code>ansible-playbook --syntax-check web-tot.yml</code> should print the playbook name and finish without error; <code>ansible-doc ansible.posix.firewalld</code> should print the module's options including <code>permanent</code> and <code>immediate</code> (install the <code>ansible.posix</code> collection if it is missing). Against the VM: <code>ansible-playbook -i inventory.ini web-tot.yml</code>, run it again (second run: <code>changed=0</code>), restart the VM, then check <code>systemctl is-active nginx</code>, <code>firewall-cmd --list-services</code> (running layer) and <code>firewall-cmd --permanent --list-services</code> (saved layer). <strong>Done when:</strong> nginx is active and <code>http</code> is listed in both lists after the restart. To run through <code>ansible-navigator</code> instead, install it as its documentation says and use <code>ansible-navigator run web-tot.yml -m stdout</code>; by default it uses an execution environment (a container image with Ansible and its libraries), so it needs a container engine — read its settings page for the options of your version.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green run is not a passing machine.</strong> Everything that makes the exam hard is invisible in the run summary: runtime-only changes, a service that is not enabled, a firewall rule not saved, a mount not written to the persistent table. Habit that fixes it: after every playbook in practice, restart the VM and check by hand. If the check fails after the restart, the playbook is wrong, whatever colour it printed.</p></div>

<h3>Ansible skills employers look for — measure, do not guess</h3>
<p>This lesson does not quote percentages of job posts, because the authoring session has no dataset to cite. Qualitatively, posts that mention Ansible usually mix it with the same neighbours. You can see the pattern in three layers:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Around Ansible</span><span class="lz-v">Terraform for provisioning, CI that runs playbooks, lint and tests (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">8.3</a>), dynamic inventory and AWX (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-6-dynamic-inventory-awx">8.6</a>), images (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3</a>)</span></div>
<div class="lz-layer"><span class="lz-k">Ansible core</span><span class="lz-v">Idempotent playbooks, roles, variables and templates, handlers, vault, reading someone else's role</span></div>
<div class="lz-layer"><span class="lz-k">Foundation</span><span class="lz-v">Linux administration, SSH and keys, users and permissions, services, firewall, Git</span></div>
</div>
<p>The exam covers the lower two layers well and the top one hardly at all. <strong>Author's hypothesis, not measured:</strong> a job post for an Intern DevOps at an outsourcing company probably cares more about the top layer plus the CI tool the customer chose. Do not trust it; test it with ten minutes of work. Copy the text of 8–10 real posts you find (Intern/Junior DevOps) into separate text files in a folder, then count:</p>
<pre><code class="language-bash">cd tin-tuyen-dung
for w in ansible terraform jenkins gitlab docker kubernetes aws azure linux python; do
  printf '%s: ' "&#36;w"; grep -il "&#36;w" *.txt | wc -l
done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the posts are yours, the authoring machine has none) — on your machine you should see:</strong> one line per keyword with the number of files that mention it (case-insensitive). <strong>Done when:</strong> you can say, with your own numbers, which three keywords appear in most posts and whether "Red Hat", "RHCE" or "EX294" appears at all.</p></div>

<h3>Is it worth it for a student?</h3>
<p>Direct answer for Cường: <strong>not as a first step, and only if a concrete reason appears.</strong> Reasons, from the facts above:</p>
<ul>
<li><strong>It is two exams, not one.</strong> The RHCE page lists EX200 (RHCSA) and EX294 for the Ansible credential. The prerequisite courses are RH124/RH134 or RH199, and AU294 — or equivalent experience. The pages state no price, so you cannot even budget yet; ask Red Hat for current options.</li>
<li><strong>Your stack is not Red Hat.</strong> Your VPS and lab are Ubuntu; your day job is Node.js. A large part of the effort goes into RHEL-specific skills (dnf, firewalld, storage) that your first job may not use.</li>
<li><strong>A repo beats a badge for an intern.</strong> A role with a green second run (<code>changed=0</code>), a Molecule test and a pull request is evidence an interviewer can open. The Terraform Associate (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a>) is cheaper to attempt and matches the course.</li>
<li><strong>When it does pay.</strong> If a project at your company is on RHEL-family servers, or your employer sponsors the exam, or a customer asks for it. This lesson found no source saying FPT Software requires or funds it — ask your mentor or HR instead of assuming.</li>
</ul>
<p>A sensible order: finish the course project (chapter 12), do the Terraform Associate review (13.1), and use the EX294 study points as a <em>practice syllabus</em> for Ansible even without taking the exam. If you later decide to sit it, you will already own the "Ansible half".</p>

<h3>What IaC and a certificate can and cannot stop</h3>
<p>A playbook that restarts nginx only when the config changes prevents the "I forgot to restart" mistake; it does not prevent a wrong value from being rolled out everywhere. The S3 outage of February 2017 was a mistyped parameter in a manual operations command, and the official report (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>) explains how AWS changed its tooling. It was not an Ansible or Terraform incident; it shows that a certificate teaches commands, while safety comes from limits built into the process. A related lesson, in qualitative terms only: in the Knight Capital case of 2012, one server whose configuration differed from the others is part of the story — the reason to apply config to every machine the same way and to verify them all.</p>
<div class="callout ok"><p><strong>The exam teaches the habit that prevents your own incident:</strong> verify the end state on the machine. In cuongthai.com the same habit is the post-deploy smoke test that rejects a 404 — a different tool, the same idea.</p></div>

<h3>With cuongthai.com: when is this overkill?</h3>
<p>cuongthai.com runs on one VPS with Docker Compose and a deploy script, with secrets in the <code>.env</code> on the server. For one machine that you rebuild rarely, you do not need Ansible, and you certainly do not need an exam. The moment it pays: you want to rebuild that VPS from nothing in a known time, or you run a second machine. Then the SSH hardening and the Compose role from chapters 7–8 replace the manual steps. The exam checklist is still useful as a list of things that must be true after a reboot — check your VPS against it once.</p>

<h3>At work: how it actually goes</h3>
<ul>
<li><strong>Intern DevOps, first week:</strong> you are rarely asked to write a new playbook. You are asked to run an existing one with <code>--check --diff</code> against a test group, read why a task shows <code>changed</code> on every run, and fix one small role. Outsourcing projects often hand you Ansible written by someone else.</li>
<li><strong>Changes go through a pull request</strong> with lint output and, at better teams, a role test; running from a laptop against production is avoided. Secrets stay in Vault or an external store, never in plain variables (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a>).</li>
<li><strong>Customers pick tools.</strong> One project runs Ansible from Jenkins, another from GitLab CI or Azure DevOps; the playbook is the same, the runner differs.</li>
<li><strong>Nobody asks "did it pass the exam?"</strong> They ask "what happens when you run it twice, and after a reboot?"</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "What does idempotent mean? Give an Ansible example."</strong></p>
<ul>
<li><em>Sample answer:</em> running the same playbook once or ten times leaves the machine in the same state; tasks declare a state ("package present", "service started and enabled"), so the second run reports <code>ok</code> and not <code>changed</code>.</li>
<li><em>Dig deeper:</em> "Why does a <code>shell</code> task break it?" — it runs every time unless you add <code>creates</code> or <code>changed_when</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a>).</li>
<li><em>Common wrong answer:</em> "it means running again does not give an error" — an error-free rerun can still change things.</li>
</ul>
<p><strong>2. (Intern/fresher) "A service is started by your playbook. After a reboot it is down. Why?"</strong></p>
<ul>
<li><em>Sample answer:</em> <code>state: started</code> only starts it now; without <code>enabled: true</code> it will not start at boot. Same shape for firewalld: <code>immediate</code> vs <code>permanent</code>.</li>
<li><em>Dig deeper:</em> "How do you prove it?" — restart a test VM and check, as the simulation above models.</li>
<li><em>Common wrong answer:</em> "run the playbook again after each reboot".</li>
</ul>
<p><strong>3. (1–2 years) "How do you see what a playbook will change before touching production?"</strong></p>
<ul>
<li><em>Sample answer:</em> <code>--check --diff</code> on a staging group, plus lint in CI.</li>
<li><em>Dig deeper:</em> "Can check mode be wrong?" — some modules, such as <code>command</code> and <code>shell</code>, do not support check mode and are skipped, so the preview can hide their effect.</li>
<li><em>Common wrong answer:</em> "check mode is a perfect dry run".</li>
</ul>
<p><strong>4. (3+ years) "Terraform builds the server, Ansible configures it. When would you drop Ansible for images?"</strong></p>
<ul>
<li><em>Sample answer:</em> when machines are cattle (numbered, replaceable): bake the configuration into an image and replace instead of patching; keep Ansible for what must be configured on long-lived hosts (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3</a>).</li>
<li><em>Dig deeper:</em> "What about drift on a long-lived host?" — scheduled runs in check mode or replacement on a schedule.</li>
<li><em>Common wrong answer:</em> "they are competitors".</li>
</ul>
<p>Practise out loud with the DevOps mock interview in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">Interview Prep — lab: a 45-minute DevOps mock</a>. More Q&amp;A in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">lesson 13.3</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>web-tot.yml</code> and <code>01-mo-phong-reboot.mjs</code> from this lesson in one folder, run <code>npm install js-yaml@4</code> there, and run the simulation on <code>web-tot.yml</code>. Confirm all lines say <code>ĐẠT</code>.</li>
<li>Copy it to <code>web-thu.yml</code>, delete the line <code>enabled: true</code>, run the simulation again. Which line flips, and why?</li>
<li>Start again from <code>web-tot.yml</code> (not <code>web-thu.yml</code>), change <code>permanent: true</code> to <code>permanent: false</code> and run again: which line changes? Then also delete <code>immediate: true</code> and run once more to see the other line change too.</li>
<li>Open the official EX294 page, copy the study points into a file, and mark each as <em>done in a lesson</em>, <em>done only on Ubuntu</em> or <em>never practised</em>. Write your top three gaps.</li>
<li>Collect 8 job posts and run the counting loop above.</li>
</ol><p><strong>Done when:</strong> step 2 shows the nginx line failing after the reboot, step 3 shows exactly one firewall line changing (only the after-reboot line; the "open NOW" line still passes because <code>immediate: true</code> is still there), the extra edit then makes the "open NOW" line fail too, and you have a written list of three gaps and three keyword counts.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">EX294</span><span class="v">Red Hat's hands-on Ansible exam; counts toward the Ansible RHCE credential.</span></div>
<div class="kv"><span class="k">Performance-based exam</span><span class="v">An exam graded on the state of machines you configured, not on answers.</span></div>
<div class="kv"><span class="k">Control node / managed node</span><span class="v">The machine you run Ansible from / the machines it configures.</span></div>
<div class="kv"><span class="k">Persist after reboot</span><span class="v">A setting that is still true after a restart with no human action.</span></div>
<div class="kv"><span class="k">ansible-navigator</span><span class="v">A command-line tool to run playbooks, named in the study points.</span></div>
<div class="kv"><span class="k">Execution environment</span><span class="v">A container image holding Ansible and its libraries.</span></div>
<div class="kv"><span class="k">Study points</span><span class="v">The official list of skills the exam may require.</span></div>
<div class="kv"><span class="k">RHCSA</span><span class="v">Red Hat Certified System Administrator: Red Hat's foundation Linux administration certificate, required before RHCE.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>EX294 is a hands-on exam graded on the machines; the Red Hat pages (read 09/12/2026) do not state price, duration or validity, so check them before registering.</li>
<li>RHCE in Ansible needs EX200 (RHCSA) as well as EX294; old blog posts describe other versions.</li>
<li>"The playbook ran green" is not "the machine survives a reboot": enable services, save firewall rules, then restart and check.</li>
<li>Chapters 7–8 cover most of the Ansible half of the study points; <code>loop</code>/<code>when</code>/<code>block-rescue</code>, the Red Hat Linux half (dnf, firewalld, SELinux, storage) and ansible-navigator are your own gap.</li>
<li>Measure the job market with your own count of real posts; do not rely on anyone's percentage, including a course's.</li>
<li>For an Intern DevOps application a green-second-run repo and a reviewed pull request are stronger than a badge; sit EX294 only with a concrete reason.</li>
</ul>

<p>📌 Read more from official sources:</p>
<a class="link-card" href="https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat — EX294 exam page</span><span class="lc-sub">The official study points, prerequisites and the rule about persisting after reboot. Re-read it before registering.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/certification/rhce" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Red Hat — RHCE certification</span><span class="lc-sub">Which exams make up each credential level and what to take next.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ansible documentation</span><span class="lc-sub">Module options such as service and the collections; the same text you can reach offline with ansible-doc.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">The linter teams run in CI before a playbook is merged.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.2 · Phỏng vấn và chứng chỉ</span>
<h2>Red Hat EX294 là kỳ thi thực hành, và nhà tuyển dụng đọc Ansible của bạn qua thứ còn sống sau khi khởi động lại máy, không qua tấm bằng</h2>
<p class="lead">Bài này trả lời ba câu: kỳ thi Red Hat Certified Engineer in Ansible (EX294) thật sự kiểm tra gì (đọc từ các trang chính thức của Red Hat ngày 09/12/2026), tin tuyển dụng hay đòi kỹ năng Ansible nào, và một sinh viên nhắm vị trí Intern DevOps có nên thi không. Học xong bạn có bản đồ từ các "study points" chính thức sang khoá này, một mô phỏng nhỏ cho thấy vì sao "playbook chạy xanh" không có nghĩa là "qua đề", và cách tự đo thị trường thay vì tin lời đoán của ai.</p>
<p><strong>Bạn cần:</strong> thư mục <code>iac-lab</code> từ <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22+, và đã đọc lướt chương 7–8 (Ansible). Phần chạy thử KHÔNG cần cài Ansible: các demo là mô phỏng bằng Node, đọc đúng những playbook in ngay dưới đây.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-4-trinh-quan-ly-dich-vu">Deploy lên VPS 3.4 — giữ cho nó chạy bằng trình quản lý dịch vụ</a>: một dịch vụ có hai trạng thái tách rời (đang chạy bây giờ, và tự chạy khi bật máy). Bài này dùng lại ý đó, vì đề thi chấm nó.</p><p><strong>Mới trong bài này — tường lửa có hai lớp.</strong> <code>ufw</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">deploy 12.3</a>) lưu luật ngay khi bạn thêm; không có bản "đang chạy" tách riêng. <code>firewalld</code> (công cụ tường lửa của họ RHEL, gần giống ufw) giữ một bản đang chạy và một bản đã lưu, và một luật có thể nằm ở lớp này mà không nằm ở lớp kia. Bạn xem được cả hai: <code>firewall-cmd --list-services</code> cho lớp đang chạy, <code>firewall-cmd --permanent --list-services</code> cho lớp đã lưu. Bản thân các module Ansible được dạy ở chương 7–8 của khoá này; ở đây chỉ trỏ tới (xem bài, không phải "đã học").</p></div>

<h3>EX294 là gì — sự thật đọc ngày 09/12/2026</h3>
<p>Mọi thứ dưới đây lấy từ ba trang chính thức của Red Hat đọc ngày 09/12/2026 (link ở cuối bài). Các trang không ghi ngày cập nhật, nên <strong>mở lại trước khi đăng ký</strong>. Chỗ trang không nói, bài này viết "trang không ghi" chứ không đoán.</p>
<table><thead><tr><th>Mục</th><th>Trang ghi gì</th></tr></thead><tbody>
<tr><td>Tên kỳ thi</td><td>"Red Hat Certified Advanced System Administrator in Ansible Exam" (mã EX294)</td></tr>
<tr><td>Chứng chỉ nó góp vào</td><td>Red Hat Certified Engineer in Ansible (RHCE); trang RHCE liệt kê EX200 (RHCSA) cộng EX294 cho chứng chỉ này. RHCSA = Red Hat Certified System Administrator, chứng chỉ quản trị Linux nền của Red Hat</td></tr>
<tr><td>Dạng thi</td><td>Dựa trên thực hành (performance-based): bạn dùng playbook Ansible làm việc thật trên nhiều hệ thống; kết quả được kiểm trên các hệ thống mới cài</td></tr>
<tr><td>Công cụ trong đề</td><td>Red Hat Ansible Automation Platform; study points nhắc <code>ansible-navigator</code>, Content Collection, Git và VS Code</td></tr>
<tr><td>Tài liệu được dùng</td><td>Không có internet; tài liệu đi kèm sản phẩm có sẵn trong phòng thi</td></tr>
<tr><td>Kết quả</td><td>Thường báo trong vòng 3 ngày làm việc của Mỹ</td></tr>
<tr><td>Điều kiện tiên quyết (prerequisites) trang liệt kê</td><td>RH124 và RH134 (hoặc RH199; đây là các khoá quản trị Linux của Red Hat) hoặc kinh nghiệm tương đương; AU294 (khoá Ansible của họ) hoặc kinh nghiệm tương đương. Muốn có RHCE thì phải có RHCSA (EX200)</td></tr>
<tr><td>Giá, thời lượng, hiệu lực, thi từ xa hay tại điểm thi</td><td><strong>Trang không ghi</strong> — bạn chọn địa điểm và xem lựa chọn ở nút "Get started"</td></tr>
<tr><td>Phiên bản RHEL / Ansible</td><td>Trang EX294 nói mục tiêu bám "phiên bản sản phẩm Red Hat mới nhất"; không nêu số bản. Trang EX200 nói dựa trên RHEL 10</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin một bài blog cũ về "RHCE".</strong> Phiên bản đề, mục tiêu và điều kiện tiên quyết thay đổi theo từng bản RHEL, nên một bài cũ có thể mô tả một đề nay không còn như vậy. Các trang đọc ở đây không ghi lịch sử phiên bản, nên bài này không nói được chính xác cái gì đã đổi. (Trang EX200 còn trỏ tới một trang EX294 khác có địa chỉ đuôi "-8"; có thể là bản RHEL 8 cũ, nhưng bài này chưa mở nên chưa kiểm.) Quy tắc: mã đề, mục tiêu, điều kiện chỉ lấy từ trang chính thức bạn tự mở hôm nay.</p></div>

<h3>"Thi thực hành" nghĩa là người chấm nhìn vào cái máy, không nhìn vào câu trả lời</h3>
<p>Kỳ thi dựa trên thực hành (performance-based exam — bạn làm việc thật trên máy thật thay vì chọn đáp án) giống việc đi làm hơn là làm quiz. Hãy nghĩ tới thi lái xe: không ai bảo bạn kể cách đỗ xe, giám khảo nhìn chiếc xe. Trang ghi việc chấm chạy trên các hệ thống. Nó thêm một câu quyết định nhiều kết quả: cấu hình <strong>phải còn nguyên sau khi khởi động lại mà không ai can thiệp</strong> (persist after reboot — khởi động lại máy rồi vẫn còn, không có ai gõ thêm lệnh).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đề</span><span class="lz-d">Nhiều máy: control node (máy điều khiển — nơi bạn chạy Ansible) và managed node (máy bị quản lý — máy được cấu hình).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết playbook</span><span class="lz-d">Inventory, ansible.cfg, role, template, vault — tra tuỳ chọn module trong tài liệu có sẵn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy</span><span class="lz-d">Bằng ansible-navigator hoặc ansible-playbook. Màn hình xanh chưa phải điểm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Người chấm kiểm máy</span><span class="lz-d">Gồm cả trạng thái sau khi khởi động lại. Thay đổi chỉ nằm trong bộ nhớ sẽ mất.</span></div>
</div>
<p>Cùng quy tắc ấy nằm trong chính việc của bạn. Ở cuongthai.com, một drop-in sshd tên <code>70-…</code> từng được "ghi" mà vẫn thua <code>50-cloud-init</code> — "đã ghi" không có nghĩa là "có hiệu lực". Một lần khác, script deploy "chưa bao giờ deploy thay đổi nginx" vì cấu hình là bind-mount nằm ngoài ảnh. Đề thi biến kinh nghiệm đó thành luật chấm: xét cái máy, đừng xét cái log.</p>

<h3>Chủ đề chính — study points chính thức đặt cạnh khoá này</h3>
<p>Trang của Red Hat liệt kê "study points for the exam" (những điểm cần ôn). Bảng dưới gom nhóm (rút gọn câu chữ) và trỏ tới bài của khoá này dạy cùng kỹ năng. Bài cùng khoá là link để đọc, không phải lời khẳng định bạn đã học xong.</p>
<table><thead><tr><th>Study point (trang EX294)</th><th>Ở đâu trong khoá này</th><th>Khoảng trống phải tự lấp</th></tr></thead><tbody>
<tr><td>Thành phần cốt lõi: inventory, module, biến, facts, play, playbook, tệp cấu hình, role; tra cứu trong tài liệu có sẵn</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4</a></td><td>Tập tìm một tuỳ chọn bằng <code>ansible-doc</code> mà không mở trình duyệt</td></tr>
<tr><td>Vòng lặp, task có điều kiện, xử lý task lỗi</td><td><strong>Chưa có bài nào dạy.</strong> (7.2 chỉ có apt/copy/template/service/user, handler, <code>--check/--diff</code> và thứ tự thực thi; 7.3 chỉ có idempotent.)</td><td>Tự học <code>loop</code>, <code>when</code>, <code>block/rescue</code> — ví dụ ngắn ngay dưới bảng</td></tr>
<tr><td>Tạo và sửa ansible.cfg; inventory tĩnh có nhóm; khoá SSH cho máy bị quản lý; nâng quyền</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5</a></td><td>Dựng máy điều khiển từ thư mục trống cho nhanh</td></tr>
<tr><td>Role; cài role và Content Collection rồi dùng</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1</a></td><td>Cài từ tệp requirements kiểu phòng thi không có internet</td></tr>
<tr><td>Template; Ansible Vault trong playbook</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a></td><td>Không lớn — gõ lệnh cho thành phản xạ</td></tr>
<tr><td>Tự động hoá việc RHCSA: gói và kho, dịch vụ, luật tường lửa, hệ thống tệp, thiết bị lưu trữ, nội dung tệp, nén/lưu trữ, lịch tác vụ, bảo mật, người dùng và nhóm</td><td>Một phần ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5</a></td><td><strong>Khoảng trống lớn nhất:</strong> lab khoá này chạy Ubuntu (apt, ufw). Đề là Red Hat: <code>dnf</code> (trình quản lý gói của RHEL, như apt) và <code>firewalld</code> (như ufw nhưng có lớp đang chạy và lớp đã lưu), cộng module lưu trữ và hệ thống tệp mà khoá này không dạy. <strong>SELinux</strong> (contexts, booleans) cũng không được dạy ở đây vì Ubuntu dùng AppArmor — xem đoạn dưới bảng</td></tr>
<tr><td>Chạy playbook bằng <code>ansible-navigator</code> và <code>ansible-playbook</code>; <code>ansible-navigator.yml</code>; Git clone/add; VS Code và development container</td><td>Ở đây chỉ có <code>ansible-playbook</code>; Git ở <a href="/courses/git">khoá Git</a></td><td>Cài ansible-navigator và học tệp cài đặt của nó; tập <code>git clone</code>, <code>git add</code></td></tr>
</tbody></table>
<p>Hãy đọc bảng như một lời khuyên thẳng: học xong chương 7–8 bạn phủ phần lớn nửa "Ansible" của đề (trừ <code>loop</code>, <code>when</code>, <code>block/rescue</code>), nhưng chưa phủ nửa "Linux kiểu Red Hat" (dnf, firewalld, lưu trữ, SELinux) và chưa phủ nghi thức công cụ (ansible-navigator). Khoảng trống đó, không phải cú pháp Ansible, thường là thứ quyết định kết quả.</p>

<h3>Khoảng trống chưa bài nào lấp: loop, when, block/rescue và SELinux</h3>
<p>Ba từ khoá Ansible trong study points chưa có bài nào dạy ở khoá này. Mỗi cái nhỏ; hãy gõ mỗi cái một lần. Playbook <code>web-tot.yml</code> bên dưới dùng <code>block/rescue</code>, nên đọc phần này trước. (Đây là các mảnh, không phải playbook đầy đủ.)</p>
<pre><code class="language-yaml"># loop: một task, nhiều phần tử
- ansible.builtin.user:
    name: "{{ item }}"
    state: present
  loop: [alice, bob, carol]

# when: chỉ chạy task nếu điều kiện đúng
- ansible.builtin.dnf:
    name: nginx
    state: present
  when: ansible_facts['os_family'] == 'RedHat'

# block/rescue: rescue chỉ chạy khi một task trong block lỗi
- block:
    - ansible.builtin.command: nginx -t
  rescue:
    - ansible.builtin.fail:
        msg: nginx -t thất bại, dừng lại và xem lỗi</code></pre>
<ul>
<li><code>loop</code>: <code>{{ item }}</code> lần lượt nhận từng giá trị, nên một task tạo ba người dùng.</li>
<li><code>when</code>: điều kiện sai thì task bị bỏ qua (output ghi <code>skipping</code>) và không đổi gì.</li>
<li><code>block/rescue</code>: nếu một task trong <code>block</code> lỗi thì các task trong <code>rescue</code> chạy. Nếu rescue chạy xong không lỗi, Ansible coi lỗi đã được <em>xử lý</em> và play chạy tiếp. Vậy một rescue chỉ in thông báo thì không chặn được gì; muốn dừng lần chạy, kết thúc rescue bằng <code>fail</code> như trên.</li>
</ul>
<p><strong>SELinux</strong> (Security-Enhanced Linux, một lớp bảo mật của họ RHEL) có thể chặn một dịch vụ dù nó đã started, đã enabled và tường lửa đã mở. Study point "security" nói tới nó: <em>context</em> là nhãn gắn trên tệp và cổng, <em>boolean</em> là công tắc bật/tắt. Đây là chỗ kinh điển để trượt đề: <code>state: started</code> xanh mà nginx vẫn bị từ chối. Khoá này không dạy nó (Ubuntu dùng AppArmor). Điểm khởi đầu: module <code>ansible.posix.seboolean</code> và <code>community.general.sefcontext</code>; hãy kiểm tên module và tuỳ chọn bằng <code>ansible-doc</code> của bản bạn dùng. Trên máy ảo họ RHEL, <code>getenforce</code> cho biết SELinux đang bật hay không.</p>

<h3>Chạy thử từng bước: "xanh" so với "sống sót qua reboot"</h3>
<p>Đây là playbook cho một máy web RHEL, viết đúng kiểu đề thi muốn. Lưu thành <code>web-tot.yml</code> trong thư mục lab. Chi tiết RHEL: <code>dnf</code> thay cho apt, còn <code>wheel</code> là nhóm của họ RHEL mà thành viên được dùng sudo (như nhóm <code>sudo</code> của Ubuntu). Task cuối là <code>block/rescue</code> ở mục trên: nếu <code>nginx -t</code> lỗi thì rescue kết thúc bằng <code>fail</code>, lần chạy dừng trên máy đó, và handler (chỉ chạy ở cuối một play thành công) không khởi động lại nginx. Trong ví dụ này template là một trang web nên <code>nginx -t</code> chỉ là kiểm tra cho có; khi bạn dựng template cấu hình nginx thật, đặt cùng kiểu kiểm tra ngay sau nó (hoặc dùng tuỳ chọn <code>validate:</code> của module template).</p>
<pre><code class="language-yaml">---
- name: Máy web RHEL cho bài thi mẫu
  hosts: web
  become: true
  vars:
    ops_user: opsbot
  tasks:
    - name: Cài nginx
      ansible.builtin.dnf:
        name: nginx
        state: present

    - name: Tạo tài khoản vận hành
      ansible.builtin.user:
        name: "{{ ops_user }}"
        groups: wheel
        append: true

    - name: Đẩy trang chủ từ template
      ansible.builtin.template:
        src: index.html.j2
        dest: /usr/share/nginx/html/index.html
        mode: "0644"
      notify: Khởi động lại nginx

    - name: Chạy nginx ngay và khi khởi động máy
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

    - name: Mở cổng http, có hiệu lực ngay và sau reboot
      ansible.posix.firewalld:
        service: http
        permanent: true
        immediate: true
        state: enabled

    - name: Dọn log hằng đêm
      ansible.builtin.cron:
        name: don-log
        minute: "30"
        hour: "2"
        job: /usr/local/bin/don-log.sh

    - name: Thử cấu hình, lỗi thì báo rõ
      block:
        - name: Kiểm cú pháp nginx
          ansible.builtin.command: nginx -t
          changed_when: false
      rescue:
        - name: Dừng khi cấu hình lỗi
          ansible.builtin.fail:
            msg: nginx -t thất bại, dừng lại và xem lỗi

  handlers:
    - name: Khởi động lại nginx
      ansible.builtin.service:
        name: nginx
        state: restarted</code></pre>
<p>Giờ tới phần mô phỏng. <strong>Nó không phải Ansible và không phải đề thi.</strong> Nó giữ một quy tắc trong tài liệu của <code>ansible.builtin.service</code> (<code>state: started</code> bật ngay bây giờ; <code>enabled: true</code> làm nó tự chạy khi bật máy) và một quy tắc của <code>ansible.posix.firewalld</code> (<code>immediate: true</code> đổi tường lửa đang chạy; <code>permanent: true</code> ghi cấu hình đã lưu). Nó BỎ QUA mọi thứ khác: gói, template, systemd thật, firewalld thật. Nó đọc tệp YAML bằng js-yaml, áp hai quy tắc đó, "khởi động lại" mô hình (dịch vụ chỉ chạy lại nếu đã enabled; tường lửa chỉ giữ luật đã lưu) rồi kiểm. Lưu thành <code>01-mo-phong-reboot.mjs</code> cạnh playbook (cần <code>js-yaml</code>: chạy <code>npm install js-yaml@4</code> trong một thư mục thử trước).</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Ansible thật) — mô hình "đang chạy" và "còn sau reboot"
// theo ansible.builtin.service (state/enabled) và ansible.posix.firewalld (immediate/permanent).
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2];
const play = yaml.load(fs.readFileSync(file, 'utf8'))[0];
const host = { pkgs: new Set(), running: new Set(), enabled: new Set(), fwNow: new Set(), fwDisk: new Set() };
const want = [];

for (const t of play.tasks) {
  if (t['ansible.builtin.dnf']) host.pkgs.add(t['ansible.builtin.dnf'].name);
  const s = t['ansible.builtin.service'];
  if (s) {
    if (s.state === 'started') { host.running.add(s.name); want.push(['reboot', &#96;dịch vụ &#36;{s.name} chạy&#96;, () =&gt; host.running.has(s.name)]); }
    if (s.enabled === true) host.enabled.add(s.name);
  }
  const f = t['ansible.posix.firewalld'];
  if (f &amp;&amp; f.state === 'enabled') {
    const k = f.service ?? f.port;
    if (f.immediate) host.fwNow.add(k);
    if (f.permanent) host.fwDisk.add(k);
    want.push(['now', &#96;cổng &#36;{k} mở NGAY&#96;, () =&gt; host.fwNow.has(k)]);
    want.push(['reboot', &#96;cổng &#36;{k} mở sau reboot&#96;, () =&gt; host.fwNow.has(k)]);
  }
}
const check = (when) =&gt; want.filter((w) =&gt; w[0] === when).map((w) =&gt; &#96;  &#36;{w[2]() ? 'ĐẠT ' : 'TRƯỢT'}  &#36;{w[1]}&#96;);

console.log(&#96;MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu service và firewalld của ansible&#96;);
console.log(&#96;playbook: &#36;{file}&#96;);
console.log('— ngay sau khi chạy playbook:');
for (const l of want.filter((w) =&gt; w[0] === 'now').map((w) =&gt; &#96;  &#36;{w[2]() ? 'ĐẠT ' : 'TRƯỢT'}  &#36;{w[1]}&#96;)) console.log(l);
// reboot: tiến trình chỉ lên lại nếu enabled; tường lửa chỉ còn luật đã ghi đĩa
host.running = new Set([...host.enabled]);
host.fwNow = new Set(host.fwDisk);
console.log('— sau khi khởi động lại máy:');
for (const l of check('reboot')) console.log(l);</code></pre>
<p>Chạy nó trên bản playbook làm vội (<code>web-loi.yml</code>: <code>service</code> thiếu <code>enabled</code>, một luật tường lửa chỉ có <code>immediate</code>, một luật khác chỉ có <code>permanent</code>):</p>
<pre><code class="language-bash">node 01-mo-phong-reboot.mjs web-loi.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu service và firewalld của ansible
playbook: chay/iac-13-2-ansible-cert/web-loi.yml
— ngay sau khi chạy playbook:
  ĐẠT   cổng http mở NGAY
  TRƯỢT  cổng 8080/tcp mở NGAY
— sau khi khởi động lại máy:
  TRƯỢT  dịch vụ nginx chạy
  TRƯỢT  cổng http mở sau reboot
  ĐẠT   cổng 8080/tcp mở sau reboot</div>
<p>(Đường dẫn ở dòng thứ hai là của máy soạn; máy bạn sẽ khác.) Đọc như người chấm: ngay sau khi chạy, <code>http</code> mở nhưng 8080 chưa, vì 8080 mới chỉ được lưu xuống đĩa. Sau khi khởi động lại thì đảo ngược: nginx không chạy (không ai enabled) và <code>http</code> đóng (chưa bao giờ được lưu), còn 8080 thì xuất hiện. Giờ tới playbook tốt:</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu service và firewalld của ansible
playbook: chay/iac-13-2-ansible-cert/web-tot.yml
— ngay sau khi chạy playbook:
  ĐẠT   cổng http mở NGAY
— sau khi khởi động lại máy:
  ĐẠT   dịch vụ nginx chạy
  ĐẠT   cổng http mở sau reboot</div>
<p>Cùng một máy, cùng tên module, khác đúng hai khoá: <code>enabled: true</code>, và <code>permanent: true</code> đi cùng <code>immediate: true</code>. Sinh viên chỉ nhìn bảng tổng kết xanh <code>ok/changed</code> sẽ không thấy hai lần chạy khác nhau ở đâu.</p>
<p>Thêm một mô phỏng nữa, để xem một playbook chạm vào bao nhiêu mục trong danh sách study points. Nhắc lại: nó chỉ dò tên module và từ khoá trong YAML, không phải điểm số.</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — dò theo study points của trang EX294
tệp: chay/iac-13-2-ansible-cert/web-tot.yml · số module khác nhau: 8
  CÓ       Gói và kho (packages)
  CÓ       Dịch vụ (services)
  CÓ       Tường lửa (firewall rules)
  CÓ       Người dùng và nhóm (users, groups)
  CÓ       Lịch tác vụ (task scheduling)
  CÓ       Template cấu hình
  CÓ       Handler
  CÓ       Xử lý lỗi (block/rescue)
  chưa có  Điều kiện (when)
  chưa có  Vòng lặp (loop)
  chưa có  Ansible Vault
  chưa có  Role (roles:)
Không dò được từ playbook: ansible.cfg, ansible-navigator.yml, inventory, khoá SSH, sudo, Git, VS Code.</div>
<p>Để chạy thật bạn cần thêm hai tệp trong cùng thư mục. <code>inventory.ini</code> (sửa địa chỉ và user cho khớp máy ảo của bạn) và <code>index.html.j2</code> (một dòng, template Jinja2):</p>
<pre><code class="language-text">[web]
rhel1 ansible_host=192.168.64.10 ansible_user=rocky</code></pre>
<pre><code class="language-text">&lt;h1&gt;Hello from {{ inventory_hostname }}&lt;/h1&gt;</code></pre>
<p><strong>Lấy máy ảo họ RHEL miễn phí ở đâu:</strong> Rocky Linux và AlmaLinux là bản phân phối miễn phí tương thích RHEL (cùng <code>dnf</code>, <code>firewalld</code>, SELinux, <code>wheel</code>), đủ để luyện tập. Red Hat cũng có gói Developer subscription không mất phí cho cá nhân để chạy RHEL thật; bài này chưa kiểm điều kiện hiện hành của nó, nên hãy đọc trang của chính Red Hat trước khi dựa vào. Để tạo máy ảo, dùng một phần mềm ảo hoá trên máy bàn như VirtualBox hoặc UTM (chỉ là ví dụ; chọn cái chạy được trên máy bạn) và cài từ ISO của bản phân phối; Multipass chỉ chạy ảnh Ubuntu nên không hợp ở đây. Tạo một user có sudo và đặt khoá SSH công khai của bạn cho user đó, rồi điền user và địa chỉ máy ảo vào inventory. Cài collection một lần: <code>ansible-galaxy collection install ansible.posix</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible và không có RHEL) — trên máy bạn, cần thấy:</strong> sau khi cài Ansible trong môi trường ảo, <code>ansible-playbook --syntax-check web-tot.yml</code> in tên playbook và kết thúc không lỗi; <code>ansible-doc ansible.posix.firewalld</code> in các tuỳ chọn của module, gồm <code>permanent</code> và <code>immediate</code> (cài collection <code>ansible.posix</code> nếu thiếu). Với máy ảo: <code>ansible-playbook -i inventory.ini web-tot.yml</code>, chạy lại lần hai (<code>changed=0</code>), khởi động lại máy ảo, rồi kiểm <code>systemctl is-active nginx</code>, <code>firewall-cmd --list-services</code> (lớp đang chạy) và <code>firewall-cmd --permanent --list-services</code> (lớp đã lưu). <strong>Đạt khi:</strong> sau khi khởi động lại, nginx active và <code>http</code> nằm trong cả hai danh sách. Muốn chạy qua <code>ansible-navigator</code>, cài theo tài liệu của nó rồi dùng <code>ansible-navigator run web-tot.yml -m stdout</code>; mặc định nó chạy trong execution environment (môi trường chạy là một ảnh container chứa Ansible và thư viện), nên cần công cụ container — đọc trang cài đặt của nó để biết tuỳ chọn ở bản bạn dùng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy xanh chưa phải máy đạt.</strong> Mọi thứ làm đề khó đều không hiện ra trong bảng tổng kết lần chạy: thay đổi chỉ nằm trong bộ nhớ, dịch vụ chưa enabled, luật tường lửa chưa lưu, điểm gắn kết chưa ghi vào bảng bền vững. Thói quen chữa bệnh này: mỗi playbook luyện tập xong thì khởi động lại máy ảo và kiểm bằng tay. Nếu sau khởi động lại mà kiểm trượt, playbook sai, bất kể nó in màu gì.</p></div>

<h3>Kỹ năng Ansible nhà tuyển dụng tìm — hãy đo, đừng đoán</h3>
<p>Bài này không trích phần trăm tin tuyển dụng, vì phiên soạn không có bộ dữ liệu nào để dẫn nguồn. Nói định tính: tin nhắc Ansible thường đi kèm cùng một nhóm "hàng xóm". Mẫu hình hiện ra theo ba tầng:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Quanh Ansible</span><span class="lz-v">Terraform để cấp phát, CI chạy playbook, lint và kiểm thử (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">8.3</a>), inventory động và AWX (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-6-dynamic-inventory-awx">8.6</a>), image (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3</a>)</span></div>
<div class="lz-layer"><span class="lz-k">Lõi Ansible</span><span class="lz-v">Playbook idempotent, role, biến và template, handler, vault, đọc được role của người khác</span></div>
<div class="lz-layer"><span class="lz-k">Nền</span><span class="lz-v">Quản trị Linux, SSH và khoá, người dùng và quyền, dịch vụ, tường lửa, Git</span></div>
</div>
<p>Đề thi phủ tốt hai tầng dưới và gần như không chạm tầng trên cùng. <strong>Giả thuyết của tác giả, chưa đo:</strong> tin tuyển Intern DevOps ở công ty outsourcing có lẽ quan tâm tầng trên cùng cộng công cụ CI mà khách hàng đã chọn. Đừng tin nó; hãy kiểm bằng mười phút làm việc. Chép chữ của 8–10 tin thật bạn tìm được (Intern/Junior DevOps) vào các tệp văn bản riêng trong một thư mục, rồi đếm:</p>
<pre><code class="language-bash">cd tin-tuyen-dung
for w in ansible terraform jenkins gitlab docker kubernetes aws azure linux python; do
  printf '%s: ' "&#36;w"; grep -il "&#36;w" *.txt | wc -l
done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (các tin là của bạn, máy soạn không có) — trên máy bạn, cần thấy:</strong> mỗi từ khoá một dòng, kèm số tệp có nhắc tới nó (không phân biệt hoa thường). <strong>Đạt khi:</strong> bạn nói được, bằng số của chính mình, ba từ khoá xuất hiện nhiều nhất và liệu "Red Hat", "RHCE" hay "EX294" có xuất hiện không.</p></div>

<h3>Có đáng với sinh viên không?</h3>
<p>Trả lời thẳng cho Cường: <strong>không phải bước đầu tiên, và chỉ khi có một lý do cụ thể.</strong> Lý do, từ những sự thật ở trên:</p>
<ul>
<li><strong>Đó là hai kỳ thi chứ không phải một.</strong> Trang RHCE liệt kê EX200 (RHCSA) và EX294 cho chứng chỉ Ansible. Khoá tiền đề là RH124/RH134 hoặc RH199, và AU294 — hoặc kinh nghiệm tương đương. Các trang không ghi giá nên bạn chưa lập được ngân sách; hãy hỏi Red Hat lựa chọn hiện hành.</li>
<li><strong>Stack của bạn không phải Red Hat.</strong> VPS và lab của bạn là Ubuntu; việc chính của bạn là Node.js. Một phần lớn công sức đổ vào kỹ năng riêng của RHEL (dnf, firewalld, lưu trữ) mà công việc đầu tiên có thể không dùng.</li>
<li><strong>Với intern, một repo mạnh hơn tấm bằng.</strong> Một role có lần chạy thứ hai xanh (<code>changed=0</code>), một bài test Molecule và một pull request là bằng chứng người phỏng vấn mở ra xem được. Terraform Associate (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a>) rẻ hơn để thử và khớp với khoá này.</li>
<li><strong>Khi nào đáng.</strong> Nếu dự án ở công ty chạy máy chủ họ RHEL, hoặc công ty tài trợ lệ phí, hoặc khách hàng yêu cầu. Bài này không tìm thấy nguồn nào nói FPT Software đòi hay trả phí cho chứng chỉ này — hỏi mentor hoặc HR, đừng tự giả định.</li>
</ul>
<p>Thứ tự hợp lý: xong dự án khoá (chương 12), ôn Terraform Associate (13.1), và dùng study points của EX294 như một <em>đề cương luyện</em> Ansible dù không thi. Nếu sau này bạn quyết định thi, bạn đã có sẵn "nửa Ansible".</p>

<h3>IaC và chứng chỉ chặn được gì, không chặn được gì</h3>
<p>Một playbook chỉ khởi động lại nginx khi cấu hình đổi sẽ chặn lỗi "quên khởi động lại"; nó không chặn được việc một giá trị sai bị đẩy lên mọi máy. Sự cố S3 tháng 02/2017 là một tham số gõ sai trong lệnh vận hành chạy tay, và báo cáo chính thức (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>) giải thích AWS đã đổi công cụ thế nào. Đó không phải sự cố của Ansible hay Terraform; nó cho thấy chứng chỉ dạy lệnh, còn sự an toàn đến từ giới hạn dựng sẵn trong quy trình. Một bài học liên quan, chỉ nói định tính: trong vụ Knight Capital năm 2012, một máy chủ có cấu hình lệch so với các máy còn lại là một phần câu chuyện — lý do để áp cấu hình lên mọi máy theo cùng một cách và kiểm tất cả.</p>
<div class="callout ok"><p><strong>Đề thi dạy đúng thói quen chặn sự cố của chính bạn:</strong> kiểm trạng thái cuối trên máy. Ở cuongthai.com thói quen ấy là smoke-test sau deploy từ chối kết quả 404 — công cụ khác, cùng một ý.</p></div>

<h3>Với cuongthai.com: khi nào là quá tay?</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose và một script deploy, bí mật nằm ở <code>.env</code> trên máy chủ. Với một máy ít khi dựng lại, bạn chưa cần Ansible, càng không cần một kỳ thi. Lúc nó có lời: bạn muốn dựng lại VPS đó từ trống trong một thời gian đã biết, hoặc chạy máy thứ hai. Khi đó phần siết SSH và role Compose ở chương 7–8 thay các bước làm tay. Danh sách của đề vẫn hữu ích như một bảng "điều phải đúng sau khi khởi động lại" — kiểm VPS của bạn theo nó một lần.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của Intern DevOps:</strong> hiếm khi bạn được giao viết playbook mới. Bạn được giao chạy playbook có sẵn với <code>--check --diff</code> trên nhóm máy thử, đọc xem vì sao một task báo <code>changed</code> mỗi lần chạy, và sửa một role nhỏ. Dự án outsourcing thường giao lại Ansible do người khác viết.</li>
<li><strong>Thay đổi đi qua pull request</strong> có kết quả lint và, ở đội tốt, có test role; tránh chạy từ laptop lên production. Bí mật nằm trong Vault hoặc kho bên ngoài, không để ở biến thường (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a>).</li>
<li><strong>Khách hàng chọn công cụ.</strong> Dự án này chạy Ansible từ Jenkins, dự án kia từ GitLab CI hoặc Azure DevOps; playbook như nhau, chỉ khác bộ chạy.</li>
<li><strong>Không ai hỏi "bạn có qua đề thi không?"</strong> Họ hỏi "chạy hai lần thì sao, và sau khi khởi động lại thì sao?"</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Idempotent nghĩa là gì? Cho một ví dụ Ansible."</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> chạy cùng một playbook một lần hay mười lần đều để máy ở cùng một trạng thái; task khai báo trạng thái ("gói đã có", "dịch vụ đã chạy và đã enabled") nên lần hai báo <code>ok</code> chứ không phải <code>changed</code>.</li>
<li><em>Đào sâu:</em> "Vì sao task <code>shell</code> phá điều đó?" — nó chạy mỗi lần trừ khi bạn thêm <code>creates</code> hoặc <code>changed_when</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a>).</li>
<li><em>Lỗi hay gặp:</em> "nghĩa là chạy lại không báo lỗi" — chạy lại không lỗi vẫn có thể làm đổi máy.</li>
</ul>
<p><strong>2. (Intern/fresher) "Playbook của bạn đã bật một dịch vụ. Sau reboot nó chết. Vì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>state: started</code> chỉ bật ngay bây giờ; thiếu <code>enabled: true</code> thì nó không tự chạy khi bật máy. Firewalld cùng hình dạng: <code>immediate</code> so với <code>permanent</code>.</li>
<li><em>Đào sâu:</em> "Chứng minh thế nào?" — khởi động lại một máy ảo thử và kiểm, đúng như mô phỏng phía trên.</li>
<li><em>Lỗi hay gặp:</em> "chạy lại playbook sau mỗi lần reboot".</li>
</ul>
<p><strong>3. (1–2 năm) "Làm sao biết playbook sẽ đổi gì trước khi đụng vào production?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>--check --diff</code> trên nhóm staging, cộng lint trong CI.</li>
<li><em>Đào sâu:</em> "Chế độ check có thể sai không?" — một số module như <code>command</code> và <code>shell</code> không hỗ trợ check mode và bị bỏ qua, nên bản xem trước có thể giấu hiệu ứng của chúng.</li>
<li><em>Lỗi hay gặp:</em> "check mode là chạy thử hoàn hảo".</li>
</ul>
<p><strong>4. (3+ năm) "Terraform dựng máy, Ansible cấu hình nó. Khi nào bạn bỏ Ansible để dùng image?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> khi máy là đàn bò (đánh số, thay được): nướng cấu hình vào image rồi thay thế thay vì vá; giữ Ansible cho thứ phải cấu hình trên máy sống lâu (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3</a>).</li>
<li><em>Đào sâu:</em> "Còn drift trên máy sống lâu?" — chạy định kỳ ở chế độ check, hoặc thay máy theo lịch.</li>
<li><em>Lỗi hay gặp:</em> "hai thứ là đối thủ của nhau".</li>
</ul>
<p>Tập nói thành tiếng với buổi thử DevOps ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">Phỏng vấn IT — lab: phỏng vấn thử DevOps 45 phút</a>. Thêm câu hỏi ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">bài 13.3</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>web-tot.yml</code> và <code>01-mo-phong-reboot.mjs</code> từ bài vào một thư mục, chạy <code>npm install js-yaml@4</code> ở đó, rồi chạy mô phỏng trên <code>web-tot.yml</code>. Xác nhận mọi dòng đều <code>ĐẠT</code>.</li>
<li>Chép thành <code>web-thu.yml</code>, xoá dòng <code>enabled: true</code>, chạy mô phỏng lại. Dòng nào đảo kết quả, và vì sao?</li>
<li>Bắt đầu lại từ <code>web-tot.yml</code> (không phải <code>web-thu.yml</code>), đổi <code>permanent: true</code> thành <code>permanent: false</code> rồi chạy lại: dòng nào đổi? Sau đó xoá thêm <code>immediate: true</code> và chạy lần nữa để thấy dòng còn lại cũng đổi.</li>
<li>Mở trang EX294 chính thức, chép các study points vào một tệp, và đánh dấu từng mục: <em>đã làm ở một bài</em>, <em>chỉ làm trên Ubuntu</em> hay <em>chưa luyện bao giờ</em>. Viết ra ba khoảng trống lớn nhất.</li>
<li>Gom 8 tin tuyển dụng và chạy vòng lặp đếm ở trên.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 cho thấy dòng nginx trượt sau reboot, bước 3 cho thấy đúng một dòng tường lửa đổi (chỉ dòng sau reboot; dòng "mở NGAY" vẫn ĐẠT vì <code>immediate: true</code> còn đó), sửa thêm thì dòng "mở NGAY" cũng trượt, và bạn có danh sách viết tay ba khoảng trống cùng ba số đếm từ khoá.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">EX294</span><span class="v">Kỳ thi Ansible thực hành của Red Hat; góp vào chứng chỉ RHCE nhánh Ansible.</span></div>
<div class="kv"><span class="k">Performance-based exam (thi dựa trên thực hành)</span><span class="v">Kỳ thi chấm theo trạng thái máy bạn cấu hình, không chấm theo đáp án.</span></div>
<div class="kv"><span class="k">Control node / managed node (máy điều khiển / máy bị quản lý)</span><span class="v">Máy bạn chạy Ansible / các máy nó cấu hình.</span></div>
<div class="kv"><span class="k">Persist after reboot (còn nguyên sau khi khởi động lại)</span><span class="v">Cài đặt vẫn đúng sau khi khởi động lại mà không ai thao tác.</span></div>
<div class="kv"><span class="k">ansible-navigator</span><span class="v">Công cụ dòng lệnh để chạy playbook, được nêu trong study points.</span></div>
<div class="kv"><span class="k">Execution environment (môi trường chạy)</span><span class="v">Một ảnh container chứa Ansible và các thư viện của nó.</span></div>
<div class="kv"><span class="k">Study points (điểm cần ôn)</span><span class="v">Danh sách kỹ năng chính thức mà đề có thể đòi hỏi.</span></div>
<div class="kv"><span class="k">RHCSA (chứng chỉ quản trị Linux nền của Red Hat)</span><span class="v">Red Hat Certified System Administrator: chứng chỉ quản trị Linux nền, cần có trước khi lấy RHCE.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>EX294 là kỳ thi thực hành chấm trên máy; trang Red Hat (đọc 09/12/2026) không ghi giá, thời lượng hay hiệu lực, nên phải kiểm trước khi đăng ký.</li>
<li>RHCE nhánh Ansible cần cả EX200 (RHCSA) lẫn EX294; bài blog cũ mô tả các phiên bản khác.</li>
<li>"Playbook chạy xanh" không phải "máy sống sót qua reboot": enable dịch vụ, lưu luật tường lửa, rồi khởi động lại và kiểm.</li>
<li>Chương 7–8 phủ phần lớn nửa Ansible của study points; <code>loop</code>/<code>when</code>/<code>block-rescue</code>, nửa Linux kiểu Red Hat (dnf, firewalld, SELinux, lưu trữ) và ansible-navigator là khoảng trống bạn tự lấp.</li>
<li>Đo thị trường bằng số đếm tin thật của bạn; đừng dựa vào phần trăm của ai, kể cả của một khoá học.</li>
<li>Với đơn Intern DevOps, repo có lần chạy thứ hai xanh và một pull request được review mạnh hơn tấm bằng; chỉ thi EX294 khi có lý do cụ thể.</li>
</ul>

<p>📌 Đọc thêm từ nguồn chính thức:</p>
<a class="link-card" href="https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat — trang kỳ thi EX294</span><span class="lc-sub">Study points chính thức, điều kiện tiên quyết và luật cấu hình phải còn sau reboot. Đọc lại trước khi đăng ký.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/certification/rhce" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Red Hat — chứng chỉ RHCE</span><span class="lc-sub">Mỗi cấp chứng chỉ gồm những kỳ thi nào và nên thi gì tiếp theo.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Ansible</span><span class="lc-sub">Tuỳ chọn của các module như service và các collection; cùng nội dung bạn tra offline bằng ansible-doc.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">Bộ soát lỗi mà các đội chạy trong CI trước khi merge playbook.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.3 — Interview questions: state, drift, Terraform vs Ansible, zero-downtime changes|||13.3 — Câu hỏi phỏng vấn: state, drift, Terraform vs Ansible, thay đổi không downtime",
      slug: "iac-13-3-cau-hoi",
      type: "LESSON",
      isFreePreview: true,
      description: "Sáu câu hỏi phỏng vấn Intern DevOps về IaC (state, hai người apply cùng lúc, Terraform vs Ansible, plan cứu bạn, import và drift, đổi không downtime), mỗi câu có đáp án mẫu và thí nghiệm chạy thật để bạn trả lời bằng thứ mình đã thấy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.3 · Interviews and certifications</span>
<h2>An IaC interview does not ask which commands you memorised; it asks whether you have seen state, locks, plan and drift behave</h2>
<p class="lead">This lesson drills the six questions asked most often for an Intern DevOps role: where state lives and why, what happens when two people apply at once, how Terraform differs from Ansible, tell me about a time a plan saved you, import and drift, and changing infrastructure with no downtime (no moment when the site is dead). Each question comes with a 30-second model answer, a follow-up, the usual mistakes, and a few-minute experiment so you answer with something you watched happen, not something you memorised.</p>
<p><strong>You need:</strong> Terraform 1.5 or newer (the authoring machine used 1.5.7, so your version may print a few words differently), Node 22+ (for two timed experiments and two simulations), and an empty folder such as <code>iac-lab</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. No cloud account: every experiment uses <code>terraform_data</code> (a resource built into Terraform that touches no network and stands in for a "server" or a "DNS record").</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: S3 backend, locks and drift</a>: state is a JSON file that links each address in your code to a real resource ID and stores every attribute, passwords included. Put it in a locked S3 bucket and a second apply is refused. This lesson does not re-teach the AWS part; it turns those ideas into answers you can say in 30 seconds and adds new experiments.</p></div>
<p>The depth lives in chapters 4 and 6 of this course: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>. Treat them as reference you will read in depth later; this lesson does not assume you memorised them.</p>

<h3>What an interviewer is really grading</h3>
<p>Think of a driving test. The examiner does not ask you to recite the rules; they sit beside you and watch when you brake. An IaC (Infrastructure as Code — infrastructure written as code) interview works the same way: the interviewer wants to know whether you have ever seen the machine misbehave. "What is Terraform" is answerable by anyone. "What happens when two people apply at once" separates people who ran it from people who read slides.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Name it</span><span class="lz-d">One sentence: what it is, what it is for. No detours.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mechanism</span><span class="lz-d">How it works inside: which file, which command, which order.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Risk</span><span class="lz-d">How it breaks and who pays for it.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Evidence</span><span class="lz-d">"I ran it and saw this line" — one sentence, but the one they remember.</span></div>
</div>
<p>These four steps are the frame for every question below. Interviewers usually work through three levels:</p>
<table><thead><tr><th>Level</th><th>What they want to hear</th><th>Typical question</th></tr></thead><tbody>
<tr><td>Intern / fresher</td><td>Correct concepts, tools not mixed up, you ran it once yourself</td><td>What is state? How does Terraform differ from Ansible? What if two people apply at once?</td></tr>
<tr><td>1–2 years</td><td>You can handle mismatch: import, drift, renaming without breaking, changing without an outage</td><td>A hand-made resource must now be managed by code? Someone edited the console by hand?</td></tr>
<tr><td>3+ years</td><td>You design a process for many people, limit blast radius, and plan recovery</td><td>Twenty engineers change infrastructure at once — how do you set up the process?</td></tr>
</tbody></table>

<h3>Set up your exam table in five minutes</h3>
<p>Every experiment below runs in a small lab folder. Create a folder <code>phong-van</code> and put this <code>main.tf</code> in it. It has three things: a "VPS" (changing the image forces a rebuild), two "DNS records" set from a map, and a "database" that holds a fake password.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-22.04"
}

variable "records" {
  type = map(string)
  default = {
    www = "203.0.113.10"
    api = "203.0.113.11"
  }
}

variable "db_password" {
  type      = string
  sensitive = true
  default   = "mat-khau-gia-de-hoc"
}

# Stand-in for a VPS: a new image means a new machine.
resource "terraform_data" "vps" {
  triggers_replace = [var.image]
}

# Stand-in for Cloudflare DNS records: one per map entry.
resource "terraform_data" "dns" {
  for_each = var.records
  input    = each.value
}

# Stand-in for a resource that keeps a secret.
resource "terraform_data" "db" {
  input = var.db_password
}</code></pre>
<p>Now initialise and apply. <code>init</code> prepares the folder (nothing is downloaded this time because <code>terraform_data</code> is already inside Terraform). <code>apply -auto-approve</code> builds all four resources without asking again — use that flag only in a lab.</p>
<pre><code class="language-bash">mkdir phong-van &amp;&amp; cd phong-van
terraform init
terraform apply -auto-approve</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color
…
Plan: 4 to add, 0 to change, 0 to destroy.
terraform_data.vps: Creating...
terraform_data.db: Creating...
terraform_data.dns["api"]: Creating...
terraform_data.dns["www"]: Creating...
terraform_data.vps: Creation complete after 0s [id=2402caee-0fe0-fd78-8744-ae3d20cb1cae]
terraform_data.db: Creation complete after 0s [id=83a3392e-5ba5-a566-4056-1c795ee9ecc9]
terraform_data.dns["api"]: Creation complete after 0s [id=7155b1e3-3674-cf5c-27f0-cffa84477234]
terraform_data.dns["www"]: Creation complete after 0s [id=105a0291-3dd7-09e7-2345-26c8c25cff08]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="callout warn"><p><strong>How the output in this lesson differs from your machine:</strong> the exit-code line and the <code>$ terraform …</code> line are added by the script that ran the lesson, and each <code>id</code> is random every run. A Terraform newer than 1.5.7 may print a few extra or different words — the meaning stays the same.</p></div>

<h3>Question 1 — "What is state, where is it stored, and why does Terraform need it?"</h3>
<p><strong>Everyday picture:</strong> state is the land register that records "which plot is ours". Terraform remembers nothing between two runs; it reads the register to learn whether the house in your code has been built and what its real number is. Lose the register and it believes nothing was built, so it builds a new one.</p>
<blockquote><p><strong>Model answer (30 seconds):</strong> "State is the JSON file Terraform uses to remember which resource in the code matches which real resource, with its current attributes. It needs state to know what already exists, so a plan can compute what to add, change or delete. By default the state is a <code>terraform.tfstate</code> file next to the code; on real projects I keep it in a remote backend such as S3 (with locking and bucket versioning turned on) or HCP Terraform, and a narrow read permission because state can hold secrets. I deleted state once on purpose and watched the plan ask to create everything again."</p></blockquote>
<p>Here is the evidence for step 4. First, what state says:</p>
<pre><code class="language-bash">terraform state list
terraform state show 'terraform_data.dns["www"]'</code></pre>
<div class="out">$ terraform state list
terraform_data.db
terraform_data.dns["api"]
terraform_data.dns["www"]
terraform_data.vps
[mã thoát: 0]</div>
<div class="out">$ terraform state show 'terraform_data.dns["www"]'
# terraform_data.dns["www"]:
resource "terraform_data" "dns" {
    id     = "105a0291-3dd7-09e7-2345-26c8c25cff08"
    input  = "203.0.113.10"
    output = "203.0.113.10"
}
[mã thoát: 0]</div>
<p>The list above is the register: each line is a resource in your code. The line <code>terraform_data.dns["www"]</code> has an <code>id</code> — the real house number. If this were a Cloudflare record, the <code>id</code> would be the record's ID on Cloudflare. Open it directly to see it is plain JSON (<code>terraform state pull</code> prints it to the screen on any operating system):</p>
<div class="out">$ terraform state pull
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 5,
  "lineage": "7c65ae08-df80-28f8-91e8-ac7f1856407f",
  "outputs": {},
  "resources": [
…</div>
<p>Keys to remember: <code>serial</code> (a version counter that rises whenever state changes), <code>lineage</code> (an ID for this state's "family line", so two unrelated states are never mixed), <code>resources</code> (the list). Now the most important part of "why": play the person who lost the register. The <code>-state=</code> flag makes Terraform read a different state file — here one that does not exist, a blank register — and your real file is untouched:</p>
<pre><code class="language-bash">terraform plan -state=khong-co.tfstate</code></pre>
<div class="out">$ terraform plan -no-color -state=khong-co.tfstate
…
Plan: 4 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>All four resources already exist in the real world, but with a blank register Terraform thinks nothing exists and plans to create them again. With a real DNS record that apply would usually fail with "already exists"; with something that does not enforce unique names (like a VPS) it would <em>really create a second machine and bill you</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Default: a file next to the code</span><span class="lz-v"><code>terraform.tfstate</code> on your laptop. Enough to learn. No lock between people, and losing the laptop loses the register.</span></div>
<div class="lz-layer"><span class="lz-k">Remote backend</span><span class="lz-v">An S3 bucket (locked through DynamoDB or <code>use_lockfile</code>), HCP Terraform, PostgreSQL. The whole team reads one register — see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Protection around the register</span><span class="lz-v">Locking (one writer at a time), versioning (rescue after a slip), encryption, narrow read access — because the register holds secrets too.</span></div>
</div>
<p><strong>Follow-up 1: "Why not commit state to Git?"</strong> Three reasons, any one is enough. One: state can hold passwords in plain text (see just below), and Git history cannot be cleanly erased. Two: Git has no lock — two branches editing one JSON file will conflict or, worse, merge smoothly and wrongly. Three: state changes on every apply and creates noise commits; what should be versioned is the code, while state is the "current situation".</p>
<p>Now look at what is inside state — the variable <code>db_password</code> is declared with <code>sensitive = true</code>:</p>
<pre><code class="language-bash">terraform state show terraform_data.db
terraform state pull</code></pre>
<div class="out">$ terraform state show -no-color terraform_data.db
# terraform_data.db:
resource "terraform_data" "db" {
    id     = "83a3392e-5ba5-a566-4056-1c795ee9ecc9"
    input  = (sensitive value)
    output = "mat-khau-gia-de-hoc"
}
[mã thoát: 0]</div>
<div class="out">…
            "id": "83a3392e-5ba5-a566-4056-1c795ee9ecc9",
            "input": {
              "value": "mat-khau-gia-de-hoc",
              "type": "string"
            },
            "output": {
              "value": "mat-khau-gia-de-hoc",
              "type": "string"
            },
…</div>
<p><code>sensitive = true</code> only says "do not print this value in the CLI" — the result is the line <code>input = (sensitive value)</code>. In the state file itself, <code>"value": "mat-khau-gia-de-hoc"</code> sits in plain text. In this run the <code>output</code> attribute (a copy of <code>input</code>) is also shown openly by <code>state show</code>. This is what interviewers love to hear you say unprompted: "<code>sensitive</code> hides the screen, it does not encrypt state".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering "state stores the configuration".</strong> Configuration lives in code (the <code>.tf</code> files); state stores the <em>current situation</em> and the mapping between code and real resources. A one-line correct answer is: "state is Terraform's memory of what it created". Saying "state is a backup" is also wrong — it is not a backup of your infrastructure, and if the infrastructure is lost, state cannot rebuild it.</p></div>

<h3>Question 2 — "What happens when two people apply at the same time?"</h3>
<p><strong>Everyday picture:</strong> the state lock is the sign "under repair, do not enter". The first person hangs the sign before knocking down a wall; the second arrives, sees the sign and must wait. Without the sign, two workers edit the same blueprint and the one who saves last wipes out the other's part.</p>
<blockquote><p><strong>Model answer (30 seconds):</strong> "Terraform locks state before a plan or apply. The second person is blocked with 'Error acquiring the state lock', which says who holds it, and must wait or run again. The lock only works if the backend supports it — S3 (a DynamoDB table, or <code>use_lockfile</code> from Terraform 1.10), HCP Terraform and PostgreSQL all have a way to lock. I ran two applies in parallel and saw the second one blocked; I also turned the lock off with <code>-lock=false</code> to see the damage: one person overwrote the other's result."</p></blockquote>
<p>This experiment needs <strong>two terminal windows</strong>. It was checked on macOS/Linux; on Windows, <code>local-exec</code> runs through <code>cmd</code> instead of <code>/bin/sh</code>, so use WSL to be safe (the command below avoids nested quotes, but the output in this lesson only shows <code>/bin/sh</code>). Create a folder <code>dua</code> with the <code>main.tf</code> below. Each "person" adds one resource on their own branch; the number in the map is how many milliseconds the creation takes, so the slow one leaves a gap for the other person to step in:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "them" {
  type    = map(number)
  default = {}
}

# The base that both people start from.
resource "terraform_data" "nen" {
  input = "co-so"
}

# Each person's branch adds one resource; the number is how many
# milliseconds the creation takes (the slow one gives time to collide).
resource "terraform_data" "them" {
  for_each = var.them
  input    = each.key

  provisioner "local-exec" {
    command = "node tao.mjs &#36;{each.key} &#36;{each.value}"
  }
}</code></pre>
<p>The <code>local-exec</code> command (it runs on your machine while the resource is created) calls a file <code>tao.mjs</code> next to <code>main.tf</code>; that file just waits and then writes a <code>.da-tao</code> file — the file plays "a real resource that now exists in the world". Keeping the code in its own file means no nested quotes inside the command string:</p>
<pre><code class="language-javascript">// Stand-in for slow creation: wait, then write a marker file ("the real resource now exists").
import { writeFileSync } from 'node:fs';

const [ten, ms] = process.argv.slice(2);
setTimeout(() =&gt; writeFileSync(&#96;&#36;{ten}.da-tao&#96;, 'xong'), Number(ms));</code></pre>
<p>Three variable files, for the two people and for the merged branch:</p>
<pre><code class="language-text"># a.tfvars — person A, the slow resource
them = {
  cham = 5000
}

# b.tfvars — person B, the fast resource
them = {
  nhanh = 0
}

# gop.tfvars — the code of both branches after merging (used in the second experiment)
them = {
  cham  = 5000
  nhanh = 0
}</code></pre>
<p>Run <code>terraform init</code> and then <code>terraform apply -auto-approve</code> once to build the base. To redo the experiment from scratch, first delete <code>terraform.tfstate*</code> and every <code>*.da-tao</code> file; otherwise <code>cham</code> already exists and A no longer runs for 5 seconds. After that:</p>
<pre><code class="language-bash"># window 1 (person A): start it and leave it, about 5 seconds
terraform apply -auto-approve -var-file=a.tfvars

# window 2 (person B): type this RIGHT AWAY while window 1 is still running
terraform apply -auto-approve -var-file=b.tfvars</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color -var-file=b.tfvars

Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        6d47db47-2c73-b708-5730-34d2931f69f4
  Path:      terraform.tfstate
  Operation: OperationTypeApply
  Who:       nguoi-dung@may-tinh
  Version:   1.5.7
  Created:   2026-12-09 12:08:57.777864 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[mã thoát: 1]</div>
<p>Person B is blocked at once, and the message tells you who (<code>Who</code>), doing what (<code>Operation</code>) and since when (<code>Created</code>). When A finishes, B can run again and passes. The last lines of A's run:</p>
<div class="out">$ terraform apply -auto-approve -no-color -var-file=a.tfvars   (chạy ở cửa sổ 1, đang chạy khi B bị chặn)
…
terraform_data.them["cham"] (local-exec): Executing: ["/bin/sh" "-c" "node tao.mjs cham 5000"]
terraform_data.them["cham"]: Creation complete after 5s [id=12191b9c-a5ea-b2ac-8f74-c45713205b7d]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<p>The lock only guarantees <em>order</em>; it does not merge anyone's code. If B simply reruns <code>b.tfvars</code> (B's code has no <code>cham</code>), the plan would <strong>delete</strong> the <code>cham</code> that A just created. B must first merge A's code into the branch, then run with <code>gop.tfvars</code>:</p>
<div class="out">$ terraform plan -no-color -var-file=gop.tfvars
…
  + resource "terraform_data" "them" {
      + id     = (known after apply)
      + input  = "nhanh"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Only <code>nhanh</code> is added; <code>cham</code> stays untouched because state already has it.</p>
<p><strong>The lock lives in the backend, not in Terraform.</strong> S3 locks through a DynamoDB table (the old way, now marked deprecated in the docs) or <code>use_lockfile = true</code> (a lock file next to the state, needs Terraform 1.10 or later); HCP Terraform locks by itself; PostgreSQL uses the database's own locks. This lesson has not verified locking on R2: DynamoDB-style locking cannot be used there, and <code>use_lockfile</code> needs R2 to support conditional writes — open the Cloudflare and Terraform docs and check before relying on it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A hangs the sign</span><span class="lz-d">A takes the lock and starts creating the slow resource.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">B is blocked</span><span class="lz-d">B sees the lock, stops with an error and does not touch state.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">A writes state, releases the lock</span><span class="lz-d">State now contains <code>cham</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">B merges A's code, runs again</span><span class="lz-d">B merges A's code into their branch and runs again with <code>gop.tfvars</code>: B reads the new state (it has <code>cham</code>) and the plan only adds <code>nhanh</code>.</span></div>
</div>
<p>Now do what a 3+ year interviewer asks next: "And if the lock is off?" Create a new folder <code>dua-khong-khoa</code> and copy only five files into it — <code>main.tf</code>, <code>tao.mjs</code>, <code>a.tfvars</code>, <code>b.tfvars</code>, <code>gop.tfvars</code> — and <strong>not</strong> <code>.terraform</code>, <code>*.tfstate*</code> or <code>*.da-tao</code> (with the old state carried over, A already has <code>cham</code>, does not run for 5 seconds and the experiment breaks). Then run <code>init</code> and apply the base there, then run the same two commands, with <code>-lock=false</code> added for B:</p>
<pre><code class="language-bash"># window 1 (person A)
terraform apply -auto-approve -var-file=a.tfvars

# window 2 (person B), while A is still running
terraform apply -auto-approve -lock=false -var-file=b.tfvars</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color -lock=false -var-file=b.tfvars
…
Plan: 1 to add, 0 to change, 0 to destroy.
terraform_data.them["nhanh"]: Creating...
terraform_data.them["nhanh"]: Provisioning with 'local-exec'...
terraform_data.them["nhanh"] (local-exec): Executing: ["/bin/sh" "-c" "node tao.mjs nhanh 0"]
terraform_data.them["nhanh"]: Creation complete after 1s [id=11def061-625c-30c0-91f8-705ca5ab58f4]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<p>Both report success. Now ask state, and ask the folder what the "real world" contains:</p>
<div class="out">$ terraform state list
terraform_data.nen
terraform_data.them["cham"]
[mã thoát: 0]</div>
<div class="out">$ ls *.da-tao
cham.da-tao
nhanh.da-tao
[mã thoát: 0]</div>
<p>Both <code>.da-tao</code> files exist — both resources were really created. But state only knows <code>cham</code>: A's run finished later and overwrote B's version of state (A was working from the copy it read at the start, which had no <code>nhanh</code>). This is a <em>lost update</em>. The damage shows up when the code of both branches is merged:</p>
<pre><code class="language-bash">terraform plan -var-file=gop.tfvars</code></pre>
<div class="out">$ terraform plan -no-color -var-file=gop.tfvars
…

Terraform will perform the following actions:

  # terraform_data.them["nhanh"] will be created
  + resource "terraform_data" "them" {
      + id     = (known after apply)
      + input  = "nhanh"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Terraform asks to create <code>nhanh</code> again, although it already exists. With a real resource the outcome is an "already exists" error or — worse — a second billed copy. The file <code>gop.tfvars</code> just merges the two maps above into one. This result is <strong>one run</strong> on a local backend; the principle (the later write overwrites the earlier one) applies to any backend without a lock, but the exact outcome depends on when the two sides read and write.</p>
<p><strong>Follow-up 2: "What if the lock gets stuck?"</strong> A lock can get stuck when an apply is killed halfway (network drop, machine off). The command to release it is <code>terraform force-unlock &lt;LOCK_ID&gt;</code>, taking the <code>ID</code> from the error message. Only do it when you are sure nobody is still running — if you release the lock of a live run you have just created the "lock off" experiment above. A gentler option when you only want to wait for the other person: <code>-lock-timeout=60s</code> tells Terraform to retry for up to 60 seconds instead of failing at once.</p>
<div class="callout warn"><p><strong>Not run in this lesson (this lesson creates no stuck lock; practising <code>force-unlock</code> is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>) — on your machine you should see:</strong> after <code>terraform force-unlock</code> with the right ID, Terraform prints one line confirming the lock was released; a wrong ID gives an error. <strong>Done when:</strong> you can explain why, before releasing, you must ask "who holds the lock, and are they still running".</p></div>
<p><strong>Seen in real life:</strong> on cuongthai.com, on 03/07/2026 two deploy workflows started by a push to <code>main</code> raced each other, and the feed returned error 500 because the database schema lagged behind the new image; on 06/07/2026 they raced again while recreating the backend container. It is the same kind of fault in a different place: two things writing the same "state" with no sign on the door. The project fixed it by dropping deploy-on-push and deploying only with one hand-run script in a fixed order — turning "many people" into "one path". At a company, the matching answer for Terraform is: apply runs only from CI, one run at a time (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>). Careful: a queue is not a lock either — on 19–20/08/2026, when releasing the desktop app, several sessions pressed release together and bumped the version number 11 times in 4.5 hours, because GitHub Actions <code>concurrency:</code> only <em>queues</em> runs and does not block duplicates (<a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">lesson 7.2 of the GitHub Actions course</a>). The real lock lives in state and the backend, not in a queue.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "when blocked, just add <code>-lock=false</code> to go faster".</strong> That is exactly the lost-update experiment above. An interviewer who hears this will mark a red flag. When blocked: read <code>Who</code> and <code>Created</code>, ask that person, wait, or use <code>-lock-timeout</code>. Use <code>force-unlock</code> only when you are sure that run is dead.</p></div>

<h3>Question 3 — "How is Terraform different from Ansible?"</h3>
<p><strong>Everyday picture:</strong> Terraform is the builder working from blueprints — land, foundation, walls, plumbing. Ansible is the housekeeper who visits each home and follows a checklist (skipping any job already done). Packer is the factory that pre-builds a prefabricated house: build once, copy many times.</p>
<blockquote><p><strong>Model answer (30 seconds):</strong> "Terraform provisions: it creates and changes resources (servers, DNS, buckets) through a provider's API and remembers them in state. Ansible configures: it logs into a machine (usually over SSH) and brings packages, files and services to the right state, with no state file because each task checks the machine to see whether it is already right. I usually use both: Terraform builds the VPS and DNS, Ansible installs Docker and hardens SSH on that VPS."</p></blockquote>
<table><thead><tr><th></th><th>Terraform</th><th>Ansible</th><th>Packer</th></tr></thead><tbody>
<tr><td>What it does</td><td>Provisions resources</td><td>Configures inside the machine</td><td>Builds an image (a disk snapshot of a machine)</td></tr>
<tr><td>Talks to</td><td>The provider's API</td><td>The target machine, usually over SSH</td><td>A temporary machine, saved as an image</td></tr>
<tr><td>Remembers with</td><td>State</td><td>No state; every task re-checks the machine</td><td>The image is the product</td></tr>
<tr><td>Run it again</td><td>Plan shows "No changes"</td><td>A task that is already right reports "ok", not "changed"</td><td>Each run produces a new image</td></tr>
<tr><td>Fits which part of cuongthai.com</td><td>VPS, Cloudflare DNS, R2 bucket</td><td>Harden SSH, install Docker, place Compose</td><td>A pre-built golden machine (lesson 9.2)</td></tr>
</tbody></table>
<p>The idea of "run again, nothing changes" is <em>idempotent</em> (running once or ten times gives the same end result). With Terraform you can see it yourself by planning again in the <code>phong-van</code> folder without editing anything:</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -no-color -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>The <code>-detailed-exitcode</code> flag turns the exit code of <code>plan</code> into three values: 0 means no changes, 2 means changes, 1 means error. The line <code>[mã thoát: 0]</code> is added by the script that ran the lesson; on your machine read the exit code with <code>echo $?</code> (bash, zsh) or <code>$LASTEXITCODE</code> (PowerShell). The 0 above proves "No changes". Change the image and run again to see code 2 — the exact mechanism CI uses to say "infrastructure differs from code" without a human reading text:</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode -var image=ubuntu-24.04</code></pre>
<div class="out">$ terraform plan -no-color -detailed-exitcode -var image=ubuntu-24.04
…
    }

Plan: 1 to add, 0 to change, 1 to destroy.
[mã thoát: 2]</div>
<p><strong>Follow-up 3: "Can Terraform run commands inside a machine? Can Ansible create servers?"</strong> Both can, but it is outside their main job. Terraform has <code>provisioner</code> blocks (such as <code>local-exec</code> and <code>remote-exec</code>); the Terraform documentation treats them as a last resort, because Terraform cannot track what the command inside actually did. Ansible has cloud modules that create machines, but with no state it is hard to know which machines are "yours" when it is time to clean up. A good rule: <em>what must be remembered and removable belongs to Terraform; what is state inside a machine belongs to Ansible</em>. More in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">lesson 1.2</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Ansible is Terraform written in YAML".</strong> The two differ in whether there is state, and in whether they talk to an API or to a machine. An Ansible <code>shell</code> task runs every time and reports "changed" unless you add more — the classic idempotency bug, see lesson 7.3.</p></div>

<h3>Question 4 — "Tell me about a time a plan saved you"</h3>
<p>This is a behavioral question — the interviewer wants a real story, not a definition. Use the STAR frame: <em>Situation</em> (the context), <em>Task</em> (what had to be done), <em>Action</em> (what you did), <em>Result</em> (what happened). The storytelling technique is covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">lesson 2.2 of the Interview Prep course</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3</a>. What this lesson handles is giving you <em>a real story to tell</em>.</p>
<p>The classic story where a plan saves someone is the index trap of <code>count</code>. Situation: you have three DNS records <code>www</code>, <code>api</code>, <code>blog</code> written with <code>count</code> over a list, and you want to drop <code>www</code> at the front of the list. Create a folder <code>dem-count</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "ten" {
  type    = list(string)
  default = ["www", "api", "blog"]
}

# Stand-in for three DNS records, addressed by position (0, 1, 2).
resource "terraform_data" "dns" {
  count            = length(var.ten)
  triggers_replace = [var.ten[count.index]]
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<p>Now write a file <code>bo-www.tfvars</code> with a single line <code>ten = ["api", "blog"]</code> and look at the plan. Note that you only meant to remove one record.</p>
<pre><code class="language-bash">terraform plan -var-file=bo-www.tfvars</code></pre>
<div class="out">…

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.dns[0] must be replaced
-/+ resource "terraform_data" "dns" {
      ~ id               = "b01be014-1cc9-5fb8-c8e4-143b99a3bfa6" -&gt; (known after apply)
      ~ triggers_replace = [
          - "www",
          + "api",
        ]
    }

  # terraform_data.dns[1] must be replaced
-/+ resource "terraform_data" "dns" {
      ~ id               = "740da598-fd50-7828-4ec5-ea355fb99461" -&gt; (known after apply)
      ~ triggers_replace = [
          - "api",
          + "blog",
        ]
    }

  # terraform_data.dns[2] will be destroyed
  # (because index [2] is out of range for count)
  - resource "terraform_data" "dns" {
      - id               = "8fb69fd6-1dc1-ee68-8269-623d7466fd95" -&gt; null
      - triggers_replace = [
          - "blog",
        ] -&gt; null
…</div>
<p>The plan says: <em>replace</em> records [0] and [1], <em>delete</em> record [2]. The reason: <code>count</code> addresses resources by position. Drop the first item and <code>api</code> slides to position 0, <code>blog</code> to position 1, and position 2 disappears. The consequence depends on the attribute: for real Cloudflare DNS records, the record that was <code>www</code> is turned (name and IP) into <code>api</code>, the <code>api</code> record into <code>blog</code>, and the old <code>blog</code> record is deleted — midway through the apply two records can share a name or one name can briefly disappear, and the API may refuse partway; for a VPS, changing <code>image</code> rebuilds the machine. The lab uses <code>triggers_replace</code> to simulate the "replaced" part (an attribute of that kind forces destroy then create). The line <code>Plan: 2 to add, 0 to change, 3 to destroy.</code> counts together: two records replaced (each is both a destroy and an add) plus one record deleted outright, so it is 3 destroys, not 2 + 3. That line is the handbrake a reviewer can read before anything is touched.</p>
<p>Fix it with <code>for_each</code> (address by name). Create a folder <code>dem-for-each</code>, copy the file and change exactly two things: keep the resource name, turn <code>count = length(var.ten)</code> into <code>for_each = toset(var.ten)</code>, and turn <code>var.ten[count.index]</code> into <code>each.key</code>. Apply the first time and plan with the same <code>bo-www.tfvars</code>:</p>
<div class="out">…

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be destroyed
  # (because key ["www"] is not in for_each map)
  - resource "terraform_data" "dns" {
      - id               = "c590c156-3af3-91af-f68e-28d28223a3ed" -&gt; null
      - triggers_replace = [
          - "www",
        ] -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
[mã thoát: 2]</div>
<p>This time there is exactly one change: delete <code>www</code>. Two untouched resources stay untouched. A story you can tell in 40 seconds:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">Situation</div><div class="lz-nsub">I took over a Terraform repo that used <code>count</code> for a list of DNS records, and had to remove the first record.</div></div></div>
<div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Task</div><div class="lz-nsub">Delete exactly one record without disturbing the other two.</div></div></div>
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Action</div><div class="lz-nsub">I ran <code>plan</code> first, saw 2 "must be replaced" lines and 1 "will be destroyed" line, with the summary <code>2 to add, 3 to destroy</code>, stopped, switched to <code>for_each</code> and planned again.</div></div></div>
<div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Result</div><div class="lz-nsub">The plan shrank to one destroy. Since then I set a rule: a list that may lose a middle item uses <code>for_each</code>, and every PR carries its plan.</div></div></div>
</div>
<p><strong>Important — tell the truth.</strong> If you tell the story from this lab, say "I did this in a lab exercise" and tell it clearly. Interviewers spot an invented story within a few questions (they ask "which record exactly, which line did the plan show", and you have nothing). A true lab story beats a made-up project story. If you want a story from cuongthai.com itself, look at the right place: this project does not use Terraform, but it has two "plans" of its own: the <em>smoke test after deploy</em> (on 02/07/2026 production ran a half-built image missing the <code>/api/v1/gifs</code> route and returned 404, and since then the script blocks on a 404) and the <em>gate before pushing an image</em> (on 18/08/2026 the wrong Dockerfile was built — Alpine base with a glibc Prisma engine — so the build was green, the push was green, the swap was green, then the backend restarted forever and the API was down with 502 for about seven minutes). These two are stories of a <em>missing</em> plan rather than a plan that saved you: they give you an honest answer to "so what did you learn about looking before acting".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — telling a story with no number or command line.</strong> "The plan saved me from deleting the wrong thing" sounds memorised. "The plan printed <code>3 to destroy</code> when I expected one" sounds like someone who did it. Bring one real line of output.</p></div>

<h3>Question 5 — "How do you import an existing resource? What is drift?"</h3>
<p>The two questions travel together because they are two faces of one problem: something already exists in the world that the code or state does not know about.</p>
<p><strong>Everyday picture:</strong> import is registering an already-built house in the land register. Drift is someone secretly repainting the wall — the register and the house no longer match.</p>
<blockquote><p><strong>Model answer — import (30 seconds):</strong> "Since Terraform 1.5 there is an <code>import</code> block in the code: <code>to</code> is the address in the code, <code>id</code> is the real resource's ID. <code>plan</code> reports 'to import', and <code>apply</code> writes the resource into state. Import only puts it into state, so the code must describe the current reality; after import, <code>plan</code> must be clean. If a <code>~</code> line remains, the code does not match reality yet."</p><p><strong>Model answer — drift (30 seconds):</strong> "Drift is real infrastructure that has moved away from state and code because someone edited it by hand. I find it with <code>plan</code> (the refresh compared with the code) or <code>plan -refresh-only</code>, run on a schedule in CI; I resolve it in one of three ways: apply to overwrite back to the code, change the code to match reality, or accept it on purpose."</p></blockquote>
<p>Try import: the folder <code>nhap</code> has an <code>import</code> block that points at a resource that "already exists" with the ID <code>may-cu-01</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# A resource that already exists in the "real world" with id may-cu-01.
import {
  to = terraform_data.may_cu
  id = "may-cu-01"
}

resource "terraform_data" "may_cu" {
  input = "ubuntu-22.04"
}</code></pre>
<pre><code class="language-bash">terraform init
terraform plan</code></pre>
<div class="out">$ terraform plan -no-color
terraform_data.may_cu: Preparing import... [id=may-cu-01]
terraform_data.may_cu: Refreshing state... [id=may-cu-01]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.may_cu will be updated in-place
  # (imported from "may-cu-01")
  ~ resource "terraform_data" "may_cu" {
        id     = "may-cu-01"
      + input  = "ubuntu-22.04"
      + output = (known after apply)
    }

Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Look at the last line: <code>Plan: 1 to import</code>. Because <code>terraform_data</code> has no "real world" to read attributes from, the plan still has a <code>~ update in-place</code> line to set <code>input</code>; with a real cloud resource the attributes are read from the API and the plan is clean when the code matches reality (if not, that is a sign the code is wrong — fix the code until it is clean). Apply, then plan again:</p>
<div class="out">$ terraform apply -auto-approve -no-color
…

Apply complete! Resources: 1 imported, 0 added, 1 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="out">$ terraform plan -no-color -detailed-exitcode
…

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>Desired result: <code>1 imported</code>, then a plan with "No changes". Generating code from an existing resource, and bulk import, are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>.</p>
<p>Now drift. The authoring machine has no real provider for Terraform to read Cloudflare, so we <strong>simulate</strong> the "compare with the real world" part, using the <em>real state</em> of your <code>phong-van</code> folder. The simulation keeps the rule "state is compared with reality and the mismatch falls into three kinds" from the <a href="https://developer.hashicorp.com/terraform/tutorials/state/resource-drift" target="_blank" rel="noopener">resource drift tutorial</a>, and skips everything else: no API calls, no secondary attributes, no refresh ordering.</p>
<p>The script calls <code>terraform show -json</code> in the <code>phong-van</code> folder itself to get the real state (<code>terraform</code> must be on your PATH). Save both files in the <em>parent</em> of <code>phong-van</code>. The "real world" file says: <code>www</code> was changed to another IP by someone, <code>api</code> was deleted, and a <code>blog</code> record was created by hand:</p>
<pre><code class="language-json">{
  "dns": {
    "www": "203.0.113.99",
    "blog": "203.0.113.50"
  }
}</code></pre>
<p>Save the JSON above as <code>the-gioi-that.json</code>, and the script as <code>02-mo-phong-drift.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of drift detection: compare the lab's REAL state (terraform show -json) with a pretend "real world".
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const trangThai = JSON.parse(execFileSync('terraform', ['show', '-json'], { cwd: 'phong-van', encoding: 'utf8' }));
const theGioiThat = JSON.parse(fs.readFileSync('the-gioi-that.json', 'utf8')).dns;

console.log('MÔ PHỎNG (không phải terraform thật) — ý theo https://developer.hashicorp.com/terraform/tutorials/state/resource-drift');
console.log('Bỏ qua: gọi API thật, thuộc tính phụ, thứ tự refresh. Chỉ so một thuộc tính (input) của các bản ghi dns.&#92;n');

// what the state records: { www: "203.0.113.10", api: "203.0.113.11" }
const trongState = {};
for (const r of trangThai.values.root_module.resources) {
  if (r.type === 'terraform_data' &amp;&amp; r.name === 'dns') trongState[r.index] = r.values.input;
}

const ketQua = [];
for (const [ten, giaTri] of Object.entries(trongState)) {
  if (!(ten in theGioiThat)) ketQua.push([ten, 'MẤT', &#96;state có &#36;{giaTri}, thực tế không còn&#96;]);
  else if (theGioiThat[ten] !== giaTri) ketQua.push([ten, 'LỆCH (drift)', &#96;state &#36;{giaTri} → thực tế &#36;{theGioiThat[ten]}&#96;]);
  else ketQua.push([ten, 'khớp', giaTri]);
}
for (const ten of Object.keys(theGioiThat)) {
  if (!(ten in trongState)) ketQua.push([ten, 'NGOÀI CODE', &#96;thực tế có &#36;{theGioiThat[ten]}, state không biết&#96;]);
}
for (const [ten, loai, chiTiet] of ketQua) console.log(&#96;&#36;{ten.padEnd(6)} &#36;{loai.padEnd(13)} &#36;{chiTiet}&#96;);

const cach = {
  'LỆCH (drift)': ['apply thường: ghi đè về code (xoá việc sửa tay)', 'sửa code theo thực tế rồi plan: chấp nhận việc sửa tay', 'refresh-only: chỉ cập nhật state, không đổi hạ tầng'],
  'MẤT': ['apply: tạo lại theo code'],
  'NGOÀI CODE': ['import vào code (bài 6.1) nếu muốn quản lý; hoặc để yên nếu không thuộc dự án'],
};
console.log('&#92;nCách xử lý theo từng loại:');
for (const [loai, ds] of Object.entries(cach)) for (const c of ds) console.log(&#96;- &#36;{loai}: &#36;{c}&#96;);</code></pre>
<pre><code class="language-bash">node 02-mo-phong-drift.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải terraform thật) — ý theo https://developer.hashicorp.com/terraform/tutorials/state/resource-drift
Bỏ qua: gọi API thật, thuộc tính phụ, thứ tự refresh. Chỉ so một thuộc tính (input) của các bản ghi dns.

api    MẤT           state có 203.0.113.11, thực tế không còn
www    LỆCH (drift)  state 203.0.113.10 → thực tế 203.0.113.99
blog   NGOÀI CODE    thực tế có 203.0.113.50, state không biết

Cách xử lý theo từng loại:
- LỆCH (drift): apply thường: ghi đè về code (xoá việc sửa tay)
- LỆCH (drift): sửa code theo thực tế rồi plan: chấp nhận việc sửa tay
- LỆCH (drift): refresh-only: chỉ cập nhật state, không đổi hạ tầng
- MẤT: apply: tạo lại theo code
- NGOÀI CODE: import vào code (bài 6.1) nếu muốn quản lý; hoặc để yên nếu không thuộc dự án</div>
<p>Three kinds of mismatch, three different treatments: <code>www</code> is drift in the proper sense; <code>api</code> is a missing resource; <code>blog</code> lives outside the code. The general loop:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Detect</span><span class="lz-d">A scheduled plan in CI; exit code 2 means a mismatch.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask why</span><span class="lz-d">Who changed it and why — an incident or an urgent fix?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick one path</span><span class="lz-d">Overwrite back to code, change the code to match, or accept.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stop it recurring</span><span class="lz-d">Remove console write access, write down the emergency route.</span></div>
</div>
<p><strong>Follow-up 4: "Why not always fix drift by running apply?"</strong> Because "the person who secretly repainted the wall" is sometimes rescuing the system at 2 a.m. An immediate apply would wipe an emergency patch. The right move is to ask, decide, then record it in code. Details and <code>ignore_changes</code> are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking import writes the code.</strong> The old <code>terraform import</code> command and the <code>import</code> block only write to state; you still need a matching <code>resource</code> block. Terraform has an experimental config-generation feature, but its output must be read and edited by hand (lesson 6.1). Someone who says "import generates the code for me" has usually never imported a real resource.</p></div>

<h3>Question 6 — "How do you change infrastructure with no downtime?"</h3>
<p><strong>Everyday picture:</strong> you cannot change a wheel while the car is moving; but you can park a new car next to it, then move the driver across, then retire the old one. That is "create the new one first, switch traffic, then remove the old one".</p>
<blockquote><p><strong>Model answer (30 seconds):</strong> "Zero downtime does not come from Terraform by itself; it comes from order. For a resource that gets replaced I set <code>create_before_destroy</code> so Terraform creates the new one before destroying the old one. But a new one that merely exists is not enough — there must be a health check, and only then traffic switches (load balancer, nginx upstream, DNS). With Ansible I roll out in batches with <code>serial</code> and stop if the first batch fails. And I read the plan to know in advance what is 'must be replaced'."</p></blockquote>
<p>See the real order. The folder <code>thay</code> holds exactly one stand-in "VPS":</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-22.04"
}

# Stand-in for a VPS: a new image means a new machine.
resource "terraform_data" "vps" {
  triggers_replace = [var.image]
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform apply -auto-approve -var image=ubuntu-24.04</code></pre>
<p>The second apply, by default, goes in the order <em>destroy first, create second</em> — the sign is <code>-/+</code> in the plan:</p>
<div class="out">$ terraform apply -auto-approve -no-color -var image=ubuntu-24.04
…
terraform_data.vps: Destroying... [id=69f4eaac-8ae4-1cf3-8b34-a2ac543d7b3a]
terraform_data.vps: Destruction complete after 0s
terraform_data.vps: Creating...
terraform_data.vps: Creation complete after 0s [id=c15680de-6578-e142-1942-2ec28eef10bb]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[mã thoát: 0]</div>
<p>Between "Destroying" and "Creating" is a gap. With a real server, that gap is time when no machine serves users. Now add a <code>lifecycle</code> block to the <code>vps</code> resource (just before the closing <code>}</code> of the <code>resource</code> block) and change the image again:</p>
<pre><code class="language-text">  lifecycle {
    create_before_destroy = true
  }</code></pre>
<pre><code class="language-bash">terraform apply -auto-approve -var image=ubuntu-26.04</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color -var image=ubuntu-26.04
…
Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.vps: Creating...
terraform_data.vps: Creation complete after 0s [id=137f5c80-0a9d-8211-4764-a2d5cee48fe8]
terraform_data.vps (deposed object be28703c): Destroying... [id=c15680de-6578-e142-1942-2ec28eef10bb]
terraform_data.vps: Destruction complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[mã thoát: 0]</div>
<p>The sign changes to <code>+/-</code> (<em>create replacement and then destroy</em>) and the log order flips: <code>Creating</code> first, then the old one (called a <code>deposed object</code> — an object put on the bench) is <code>Destroying</code>. One block changed and the order reversed. More detail, including how a duplicate name makes <code>create_before_destroy</code> fail, is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Plan says replace</span><span class="lz-d">The line <code>must be replaced</code> — read it before you agree.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Create the new one</span><span class="lz-d"><code>create_before_destroy</code> — the old one still serves.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Health check</span><span class="lz-d">Does the new one answer correctly? If not, stop here.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Switch traffic</span><span class="lz-d">Load balancer, nginx upstream or DNS points to the new one.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Remove the old one</span><span class="lz-d">Only once the new one takes traffic steadily.</span></div>
</div>
<p><strong>Follow-up 5: "Why is Terraform alone not enough?"</strong> Terraform knows "the new one was created", not "the new one is healthy". The health check and the traffic switch belong to something else — a load balancer's health check, or a step in Ansible. On cuongthai.com this is the lesson of the 18/08/2026 incident: "a green build does not mean the image runs". Swapping containers without dropping requests is already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">lesson 13.4 of the Deploy to a VPS course</a>, and rolling updates with <code>serial</code> in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">lesson 8.4</a> — read those two for depth, and do not talk as though this lesson taught them.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>create_before_destroy</code> means "never any downtime".</strong> It only reverses the order. If the new one is created but not ready (still starting, not through a health check) and traffic has already moved to it, you still have downtime — it is just somewhere else. Also, resources that demand a unique name cannot have two copies at the same time.</p></div>

<h3>How it is done at a company</h3>
<p>The first week of an intern DevOps on an outsourcing project (like FPT Software) is usually <strong>not</strong> writing new infrastructure. It is taking over Terraform/Ansible someone else wrote for a client. Five things to do, in order — and each is a sentence in an interview:</p>
<ul>
<li><strong>Find where state lives.</strong> Open the <code>backend</code> block in the code: S3, HCP Terraform or PostgreSQL? Who can read it? Is there locking and versioning? (Question 1.)</li>
<li><strong>Run <code>plan</code>, not <code>apply</code>.</strong> On the dev environment, is the plan clean or not? If not, is it drift or code that was never applied? (Question 5.)</li>
<li><strong>Read how infrastructure changes are made.</strong> Every change goes through a PR with its plan attached and a reviewer; apply runs from CI with approval, not from a laptop; hand-editing the console counts as drift. (Questions 2 and 4.)</li>
<li><strong>Know which environment has which state.</strong> dev, staging and prod each get their own state so one mistake cannot drag all three down (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">lesson 5.4</a>).</li>
<li><strong>Find the runbook.</strong> When a lock is stuck, state is broken, or someone edits by hand at midnight, what does the team do? If there is no runbook, writing it is your first job.</li>
</ul>

<h3>The interviewer will ask</h3>
<p>Four more questions, rising in difficulty. For each: a short answer, a follow-up, the usual mistake.</p>
<p><strong>1 — Intern/fresher: "How is <code>plan</code> different from <code>apply</code>, and why not apply directly?"</strong></p>
<blockquote><p>Answer: "<code>plan</code> computes the changes needed by comparing code, state and infrastructure, and only prints them; <code>apply</code> really performs them. I run plan first to see whether any line is a surprise, such as <code>destroy</code> or <code>must be replaced</code>." <strong>Follow-up:</strong> "Between reviewing the plan and applying, the infrastructure may change — how do you make sure what was approved is what gets applied?" Answer: save <code>plan -out=tfplan</code> and then <code>apply tfplan</code> (lesson 2.4). <strong>Usual mistake:</strong> saying "plan tries to create the resources and then deletes them" — plan creates nothing.</p></blockquote>
<p><strong>2 — 1–2 years: "<code>state mv</code>, <code>state rm</code>, <code>moved</code>, <code>import</code> — when do you use which?"</strong></p>
<blockquote><p>Answer: "To rename or move a resource in code without breaking it: a <code>moved</code> block (it lives in the code history and helps everyone) or <code>state mv</code> (one time, by hand). To take a resource out of state without deleting it in the world: <code>state rm</code>. To bring an existing resource into state: <code>import</code>." <strong>Follow-up:</strong> "What if you <code>state rm</code> the wrong thing?" Answer: <code>import</code> it back, or restore the previous state version (a versioned backend — lesson 4.4). <strong>Usual mistake:</strong> editing the state's JSON file by hand.</p></blockquote>
<p><strong>3 — 1–2 years: "How do Terraform and OpenTofu differ?"</strong></p>
<blockquote><p>Answer: "OpenTofu is a fork (a branch split off) of Terraform announced by the Linux Foundation on 20/09/2023, after HashiCorp changed Terraform's licence from MPL 2.0 to the Business Source License 1.1 in August 2023. The HCL syntax and the workflow are very close. I choose by the client's requirement and the licence, and I pin the tool version in the project." <strong>Follow-up:</strong> "What should you watch when switching to OpenTofu?" Answer: read the official migration guide and check each provider and version. <strong>Usual mistake:</strong> stating specific licence terms with confidence without having read the original page, or saying "OpenTofu is free Terraform". Source: the <a href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">Linux Foundation announcement</a>.</p></blockquote>
<p><strong>4 — 3+ years: "Twenty engineers change infrastructure at once — how do you set up the process?"</strong></p>
<blockquote><p>Answer: "Split state by environment and by component to limit blast radius; state sits in a remote backend with locking, encryption and narrow access. Every change goes through a PR: the plan runs automatically and is attached to the PR, the reviewer reads the plan and not just the code; apply runs only from CI, with approval, using OIDC rather than long-lived keys; IaC scanning and policy run before approval; a scheduled plan catches drift. There are runbooks for stuck locks, broken state, and a controlled emergency route." <strong>Follow-up:</strong> "At 2 a.m. there is an incident and the on-call person must fix something outside the process?" Answer: there is a 'break-glass' route that allows a hand fix, on condition it is logged and brought into code the next morning (change the code to match reality, or import it if it is a new resource) — because a hand fix that is not recorded is exactly drift. <strong>Usual mistake:</strong> banning hand edits absolutely with no emergency route (people will work around it), or letting everyone apply from a laptop.</p></blockquote>

<h3>What IaC prevents, and what it does NOT</h3>
<p>The question hidden under every question above: do you understand the limits. Three public incidents teach three different limits:</p>
<ul>
<li><strong>GitLab.com, 31/01/2017.</strong> An engineer deleted data on the primary database machine while handling a replication incident; GitLab.com was down for hours and permanently lost data changes in roughly the 17:20–00:00 UTC window. The usable snapshot was one an engineer had made by hand about 6 hours earlier; several other backup mechanisms did not work as assumed. Lesson: IaC rebuilds <em>infrastructure</em>, not <em>data</em>; a backup only counts once you have rehearsed the restore (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab's postmortem</a>; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">lesson 10.4 of the Deploy to a VPS course</a>). With Terraform: <code>prevent_destroy</code> blocks an accidental <code>destroy</code> of an important resource (lesson 3.4), but it does not replace backups.</li>
<li><strong>AWS S3 us-east-1, 02/2017.</strong> One operational command was typed with a wrong parameter, and the consequences spread much wider than intended. Lesson: a powerful tool needs a limit on blast radius and a preview step — exactly the role of plan. Read <a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's description of the event</a> to see what they changed; do not trust this lesson's memory for details.</li>
<li><strong>cuongthai.com itself:</strong> a deploy once ran "green" while <em>not changing nginx</em>, because that file is a bind-mount that lives outside the image; nginx.conf was written with <code>mv</code>, which changes the inode; an sshd drop-in named <code>70-</code> lost to <code>50-cloud-init</code> — "written" does not mean "in effect". That is the kind of fault where the code is right and the machine is wrong. IaC helps (one place describes it, and it can be re-run), but only if you <em>check the result on the machine</em>, not the log.</li>
</ul>
<div class="callout ok"><p>A short rule to tell the interviewer: IaC prevents <em>configuration mismatch caused by hands</em> and makes changes <em>readable before they happen</em>. IaC does not prevent <em>data loss</em>, <em>a wrong patch</em>, or <em>correct code with too wide an effect</em>.</p></div>

<h3>For cuongthai.com: do you need Terraform and Ansible?</h3>
<p>Today cuongthai.com is one VPS running Docker Compose; images are built on a home machine, the VPS pulls them and swaps containers, deploys go through the script <code>deploy-nha.sh</code>, and secrets sit in a <code>.env</code> on the VPS. At that size, one VPS and one script are still <strong>enough</strong> — and there is no "two people applying at once" if one person presses the button. Terraform becomes worth it when there are <em>many things to remember and rebuild</em>: Cloudflare DNS records, an R2 bucket, firewall rules, and when you want to rebuild the whole system from zero without relying on memory (that is the goal of chapter 12). Ansible becomes worth it when you need a second machine identical to the first, or want to answer "how does this machine differ from that one". If you ask yourself "am I making work for myself?": do it for <em>the story you will be able to tell</em> and for the course's <em>running project</em> (LabFlow), not out of fear of lacking tools.</p>

<h3>Practise your own answers</h3>
<p>Write your answers in your own words in a file <code>tra-loi.md</code> — one section per question, starting with <code>## Câu 1</code>, <code>## Câu 2</code>, <code>## Câu 4</code> (the headings stay in Vietnamese because the script searches for them). Then use the script below, a <strong>simulated grader</strong>: it only searches your file for keywords and tells you which points you have not mentioned. It is <em>not</em> a real interviewer and does not understand sentences — if you write a synonym it does not know, it will not see it, so read "missing" as a hint, not a score. The keywords are Vietnamese, so write your answers in Vietnamese or edit the patterns.</p>
<pre><code class="language-javascript">// SIMULATION of a grader: read your tra-loi.md and count which key points of the model answer you mentioned.
// NOT a real interviewer — it only looks for keywords and does not understand sentences.
import fs from 'node:fs';

// Không dùng cờ /i: chữ ngắn như "CI" hay "S3" sẽ khớp nhầm bên trong từ khác (vd. "ci" trong "quyết"). Chữ hoa/thường viết bằng [Xx].
const tieuChi = {
  'Câu 1 — State lưu ở đâu và vì sao': [
    ['ánh xạ code ↔ tài nguyên thật', /[Áá]nh xạ|&#92;b[Mm]ap(ping)?&#92;b|tương ứng/],
    ['không có state thì tạo trùng', /tạo (lại|trùng|mới)|to add|&#92;bcreate&#92;b/],
    ['chứa bí mật dạng rõ', /bí mật|&#92;b[Ss]ecret|nhạy cảm|dạng rõ|plaintext/],
    ['để từ xa (S3/HCP)', /từ xa|&#92;b[Rr]emote|&#92;bS3&#92;b|&#92;bHCP&#92;b|backend/],
    ['có khoá state', /[Kk]hoá|&#92;b[Ll]ock/],
  ],
  'Câu 2 — Hai người apply cùng lúc': [
    ['khoá state', /[Kk]hoá|&#92;b[Ll]ock/],
    ['người sau bị chặn hoặc chờ', /chặn|chờ|từ chối|lock-timeout|Error acquiring/],
    ['khoá cần backend hỗ trợ', /&#92;b[Bb]ackend|&#92;bS3&#92;b|DynamoDB|use_lockfile|từ xa/],
    ['-lock=false và force-unlock là đồ nguy hiểm', /lock=false|force-unlock/],
    ['đường apply duy nhất qua CI', /&#92;bCI&#92;b|&#92;b[Pp]ipeline|hàng đợi|một đường/],
  ],
  'Câu 4 — Kể một lần plan cứu bạn': [
    ['bối cảnh (tình huống)', /[Tt]ình huống|[Bb]ối cảnh|[Hh]ôm đó|[Ll]úc đó/],
    ['plan đã hiện gì', /&#92;b[Pp]lan&#92;b/],
    ['dòng nguy hiểm (destroy/replace)', /[Dd]estroy|[Rr]eplace|thay thế|xoá|must be replaced/],
    ['bạn đã làm gì', /sửa|đổi|chuyển|for_each|moved/],
    ['bài học / quy trình mới', /[Bb]ài học|[Tt]ừ đó|[Qq]uy trình|&#92;b[Rr]eview&#92;b|&#92;bCI&#92;b/],
  ],
};

const file = process.argv[2] ?? 'tra-loi.md';
const text = fs.readFileSync(file, 'utf8');
const phan = text.split(/^## /m).slice(1);
console.log('MÔ PHỎNG (không phải người phỏng vấn thật) — chỉ tìm từ khoá trong ' + file);
for (const [tieuDe, ds] of Object.entries(tieuChi)) {
  const so = tieuDe.split(' — ')[0];
  const noiDung = phan.find((p) =&gt; p.startsWith(so)) ?? '';
  const thieu = ds.filter(([, re]) =&gt; !re.test(noiDung)).map(([ten]) =&gt; ten);
  console.log(&#96;&#92;n&#36;{tieuDe}: &#36;{ds.length - thieu.length}/&#36;{ds.length}&#96;);
  if (!noiDung) console.log('  (chưa có mục "## ' + so + '" trong tệp)');
  for (const t of thieu) console.log('  thiếu: ' + t);
}</code></pre>
<pre><code class="language-bash">node 03-cham-cau-tra-loi.mjs tra-loi.md</code></pre>
<p>Use this short sample (it deliberately leaves out a few points) as your <code>tra-loi.md</code> to see exactly the output below:</p>
<pre><code class="language-text">## Câu 1
State là sổ ánh xạ: tài nguyên nào trong code ứng với tài nguyên thật nào. Terraform đọc nó để biết cái gì đã có. Mất state là nó tưởng chưa tạo gì và tạo lại. State có thể chứa mật khẩu dạng rõ, nên em để ở S3 chứ không commit vào Git.

## Câu 2
Terraform khoá state khi apply. Người thứ hai chạy lúc đó sẽ bị chặn với lỗi Error acquiring the state lock. Em chỉ dùng force-unlock khi chắc chắn lượt kia đã chết.

## Câu 4
Hôm đó em xoá một bản ghi đầu danh sách. Plan hiện hai dòng must be replaced và một dòng will be destroyed, tổng kết 3 to destroy. Em đổi count sang for_each rồi plan lại chỉ còn một destroy.</code></pre>
<p>Output:</p>
<div class="out">MÔ PHỎNG (không phải người phỏng vấn thật) — chỉ tìm từ khoá trong tra-loi.md

Câu 1 — State lưu ở đâu và vì sao: 4/5
  thiếu: có khoá state

Câu 2 — Hai người apply cùng lúc: 3/5
  thiếu: khoá cần backend hỗ trợ
  thiếu: đường apply duy nhất qua CI

Câu 4 — Kể một lần plan cứu bạn: 4/5
  thiếu: bài học / quy trình mới</div>
<p>Three habits to own an answer: say it aloud against a clock (30 seconds for an answer, 60 for a story), ask yourself "what if the interviewer cuts in here", and always keep one real line of output ready as your "evidence". To see which of these a certificate measures, read <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">lesson 13.1</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-2-ansible-cert">13.2</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the <code>phong-van</code> folder from the lesson, run <code>init</code> and <code>apply</code>. Run <code>terraform state list</code> and keep the output.</li>
<li>Do the "lost register" experiment: <code>terraform plan -state=khong-co.tfstate</code>. Note the <code>Plan: … to add</code> line and say one sentence aloud: "why it asks to create everything again".</li>
<li>Do the lock experiment with the folder <code>dua</code> (two windows), then repeat in <code>dua-khong-khoa</code> with <code>-lock=false</code>. Note: which error appears in the first experiment, and what <code>terraform state list</code> is missing in the second.</li>
<li>Write answers for Questions 1, 2 and 4 into <code>tra-loi.md</code>, run the grading script, and add points until each question scores 5/5. Question 4 must be told with one real output line of your own.</li>
</ol><p><strong>Done when:</strong> you can answer Question 2 in 30 seconds without looking, and name exactly two things: the error when blocked (<code>Error acquiring the state lock</code>) and the consequence of turning the lock off (state lacks a resource that was really created).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">state</span><span class="v">The JSON file Terraform uses to remember which resource in the code matches which real resource.</span></div>
<div class="kv"><span class="k">state lock</span><span class="v">The mechanism that lets only one plan/apply write state at a time.</span></div>
<div class="kv"><span class="k">lost update</span><span class="v">When two sides write to the same place and the later write overwrites the earlier side's part.</span></div>
<div class="kv"><span class="k">drift</span><span class="v">Real infrastructure that has become different from code/state because someone changed it outside the process.</span></div>
<div class="kv"><span class="k">import</span><span class="v">Writing an existing resource into state so Terraform starts managing it.</span></div>
<div class="kv"><span class="k">idempotent</span><span class="v">Running once or many times gives the same final result.</span></div>
<div class="kv"><span class="k">create_before_destroy</span><span class="v">A lifecycle rule that reverses the order when a resource is replaced.</span></div>
<div class="kv"><span class="k">STAR</span><span class="v">A storytelling frame: Situation, Task, Action, Result.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An IaC interview measures whether you have seen the machine behave; a good answer has four steps: name it, mechanism, risk, evidence.</li>
<li>State is Terraform's memory (mapping code to real resources), not configuration and not a backup; <code>sensitive = true</code> hides the screen and does not encrypt state.</li>
<li>Two people applying at once: the lock blocks the second; turning it off with <code>-lock=false</code> causes a lost update and state forgets a resource that was really created.</li>
<li>Terraform provisions and remembers with state; Ansible configures inside the machine and re-checks the machine on every task; Packer builds images.</li>
<li><code>plan</code> is the handbrake: a <code>count</code> index shift shows up as "must be replaced" before it does harm; <code>-detailed-exitcode</code> gives CI a code of 0 or 2.</li>
<li>Import registers an existing resource in state and drift is a mismatch from hand edits; no downtime comes from order (<code>create_before_destroy</code>) plus a health check plus a traffic switch.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">The official page on what state is, why it exists and how it is stored.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/locking" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform — State locking</span><span class="lc-sub">How the lock works, the -lock-timeout flag and force-unlock.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">The import block, its arguments and how a plan reports it.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/tutorials/state/resource-drift" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Tutorial — Manage resource drift</span><span class="lc-sub">Detect and fix drift step by step with refresh-only plans.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle arguments</span><span class="lc-sub">create_before_destroy, prevent_destroy and ignore_changes, with their limits.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/getting_started/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Ansible — Getting started</span><span class="lc-sub">What Ansible is and how it differs from a provisioning tool.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.3 · Phỏng vấn và chứng chỉ</span>
<h2>Phỏng vấn IaC không hỏi bạn thuộc lệnh nào, mà hỏi bạn đã tự thấy state, khoá, plan và drift hành xử ra sao</h2>
<p class="lead">Bài này luyện sáu câu hỏi hay gặp nhất khi xin Intern DevOps: state lưu ở đâu và vì sao, hai người apply cùng lúc thì sao, Terraform khác Ansible thế nào, kể một lần plan cứu bạn, import và drift, và đổi hạ tầng mà không downtime (không có lúc web chết). Mỗi câu có đáp án mẫu 30 giây, câu hỏi đào sâu, lỗi hay gặp — và một thí nghiệm vài phút để bạn trả lời bằng thứ chính mình đã nhìn thấy, không phải thứ đã học thuộc.</p>
<p><strong>Bạn cần:</strong> Terraform 1.5 trở lên (máy soạn bài dùng 1.5.7 — bản của bạn có thể in khác vài chữ), Node 22+ (để chạy hai thí nghiệm có hẹn giờ và hai mô phỏng), một thư mục trống như <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Không cần tài khoản cloud: mọi thí nghiệm dùng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không gọi mạng — đóng vai "máy chủ" và "bản ghi DNS").</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: backend S3, khoá và lệch cấu hình</a>: state là một tệp JSON nối mỗi địa chỉ trong code với một mã tài nguyên thật và lưu mọi thuộc tính — kể cả mật khẩu. Đặt nó trong bucket S3 có khoá thì người apply thứ hai bị từ chối. Bài này không dạy lại phần AWS; nó biến các ý đó thành câu nói được trong 30 giây và thêm thí nghiệm mới.</p></div>
<p>Phần sâu nằm ở chương 4 và 6 của khoá này: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>. Hãy coi chúng là tài liệu tra cứu "sẽ học kỹ ở"; bài này không giả định bạn đã thuộc.</p>

<h3>Người phỏng vấn thật sự chấm cái gì</h3>
<p>Hãy nghĩ tới bài thi lái xe. Giám khảo không bắt bạn đọc thuộc luật; họ ngồi bên cạnh và xem bạn đạp phanh lúc nào. Phỏng vấn IaC (Infrastructure as Code — hạ tầng viết thành code) cũng vậy: người hỏi muốn biết bạn có từng thấy cái máy làm gì khi nó hỏng không. Câu "Terraform là gì" ai cũng trả lời được. Câu "hai người apply cùng lúc thì sao" tách người đã chạy thử khỏi người chỉ đọc slide.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gọi tên</span><span class="lz-d">Một câu: nó là gì, để làm gì. Không vòng vo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cơ chế</span><span class="lz-d">Nó chạy thế nào bên trong: tệp nào, lệnh nào, thứ tự nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Rủi ro</span><span class="lz-d">Khi nó hỏng thì hỏng kiểu gì, ai chịu hậu quả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bằng chứng</span><span class="lz-d">"Em đã chạy thử, thấy dòng này" — một câu duy nhất, nhưng là câu được nhớ.</span></div>
</div>
<p>Bốn bước này là khung cho mọi câu trong bài. Còn ba cấp độ người hỏi thường dùng:</p>
<table><thead><tr><th>Cấp</th><th>Họ muốn nghe</th><th>Câu điển hình</th></tr></thead><tbody>
<tr><td>Intern / fresher</td><td>Khái niệm đúng, không nhầm vai các công cụ, từng tự chạy một lần</td><td>State là gì? Terraform khác Ansible chỗ nào? Hai người apply cùng lúc thì sao?</td></tr>
<tr><td>1–2 năm</td><td>Biết xử lý khi lệch: import, drift, đổi tên không phá, đổi mà không chết</td><td>Tài nguyên tạo tay giờ muốn quản bằng code? Có người sửa tay trên console thì sao?</td></tr>
<tr><td>3+ năm</td><td>Thiết kế quy trình cho nhiều người, giới hạn phạm vi ảnh hưởng, phục hồi</td><td>20 kỹ sư cùng đổi hạ tầng — bạn dựng quy trình thế nào?</td></tr>
</tbody></table>

<h3>Dựng bàn thi trong năm phút</h3>
<p>Mọi thí nghiệm dưới đây chạy trên một thư mục lab nhỏ. Tạo thư mục <code>phong-van</code>, chép tệp <code>main.tf</code> sau vào đó. Nó có ba thứ: một "VPS" (đổi image thì phải dựng lại), hai "bản ghi DNS" đặt theo map, và một "CSDL" giữ mật khẩu giả.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-22.04"
}

variable "records" {
  type = map(string)
  default = {
    www = "203.0.113.10"
    api = "203.0.113.11"
  }
}

variable "db_password" {
  type      = string
  sensitive = true
  default   = "mat-khau-gia-de-hoc"
}

# Đóng thế một VPS: đổi image là thành một máy mới.
resource "terraform_data" "vps" {
  triggers_replace = [var.image]
}

# Đóng thế bản ghi DNS Cloudflare: mỗi phần tử của map một bản ghi.
resource "terraform_data" "dns" {
  for_each = var.records
  input    = each.value
}

# Đóng thế một tài nguyên có giữ bí mật.
resource "terraform_data" "db" {
  input = var.db_password
}</code></pre>
<p>Giờ khởi tạo và áp dụng. <code>init</code> chuẩn bị thư mục (lần này không tải gì vì <code>terraform_data</code> đã nằm sẵn trong Terraform). <code>apply -auto-approve</code> dựng cả bốn tài nguyên mà không hỏi lại — chỉ dùng cờ này trong lab.</p>
<pre><code class="language-bash">mkdir phong-van &amp;&amp; cd phong-van
terraform init
terraform apply -auto-approve</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color
…
Plan: 4 to add, 0 to change, 0 to destroy.
terraform_data.vps: Creating...
terraform_data.db: Creating...
terraform_data.dns["api"]: Creating...
terraform_data.dns["www"]: Creating...
terraform_data.vps: Creation complete after 0s [id=2402caee-0fe0-fd78-8744-ae3d20cb1cae]
terraform_data.db: Creation complete after 0s [id=83a3392e-5ba5-a566-4056-1c795ee9ecc9]
terraform_data.dns["api"]: Creation complete after 0s [id=7155b1e3-3674-cf5c-27f0-cffa84477234]
terraform_data.dns["www"]: Creation complete after 0s [id=105a0291-3dd7-09e7-2345-26c8c25cff08]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="callout warn"><p><strong>Lệnh trong bài khác máy bạn ở chỗ nào:</strong> mã thoát <code>[mã thoát: 0]</code>, dòng <code>$ terraform …</code> là do bộ chạy bài ghi lại; các mã <code>id</code> là chuỗi ngẫu nhiên mỗi lần. Terraform mới hơn 1.5.7 có thể in thêm hoặc đổi vài dòng chữ — ý nghĩa giữ nguyên.</p></div>

<h3>Câu 1 — "State là gì, lưu ở đâu, và vì sao cần nó?"</h3>
<p><strong>Liên tưởng:</strong> state là sổ đỏ ghi "mảnh đất nào là của mình". Terraform không nhớ gì giữa hai lần chạy; nó đọc sổ để biết căn nhà trong code đã xây ngoài đời chưa, mã số nhà thật là gì. Mất sổ, nó tưởng chưa xây gì và xây cái mới.</p>
<blockquote><p><strong>Đáp án mẫu (30 giây):</strong> "State là tệp JSON Terraform dùng để nhớ: mỗi tài nguyên trong code ứng với tài nguyên thật nào, kèm thuộc tính hiện tại. Nó cần state để biết cái gì đã tồn tại, nên plan mới tính được phần cần thêm, đổi, xoá. Mặc định state nằm tệp <code>terraform.tfstate</code> cạnh code; ở dự án thật em để nó ở backend từ xa như S3 (bật khoá và bật phiên bản cho bucket) hoặc HCP Terraform, vì state có thể chứa bí mật nên quyền đọc phải hẹp. Em đã thử xoá state và thấy plan đòi tạo lại tất cả."</p></blockquote>
<p>Bây giờ lấy "bằng chứng" của bước 4. Đầu tiên, state nói gì:</p>
<pre><code class="language-bash">terraform state list
terraform state show 'terraform_data.dns["www"]'</code></pre>
<div class="out">$ terraform state list
terraform_data.db
terraform_data.dns["api"]
terraform_data.dns["www"]
terraform_data.vps
[mã thoát: 0]</div>
<div class="out">$ terraform state show 'terraform_data.dns["www"]'
# terraform_data.dns["www"]:
resource "terraform_data" "dns" {
    id     = "105a0291-3dd7-09e7-2345-26c8c25cff08"
    input  = "203.0.113.10"
    output = "203.0.113.10"
}
[mã thoát: 0]</div>
<p>Danh sách địa chỉ ở trên chính là "sổ": mỗi dòng là một tài nguyên trong code. Dòng <code>terraform_data.dns["www"]</code> có <code>id</code> — mã số nhà thật. Nếu đây là bản ghi Cloudflare, <code>id</code> sẽ là mã bản ghi DNS bên Cloudflare. Mở thẳng tệp để thấy nó là JSON thường (<code>terraform state pull</code> in nội dung ra màn hình, không phụ thuộc hệ điều hành):</p>
<div class="out">$ terraform state pull
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 5,
  "lineage": "7c65ae08-df80-28f8-91e8-ac7f1856407f",
  "outputs": {},
  "resources": [
…</div>
<p>Các khoá cần nhớ: <code>serial</code> (số thứ tự phiên bản, tăng mỗi lần state đổi), <code>lineage</code> (mã "dòng dõi" của state, để không trộn nhầm hai state khác nhau), <code>resources</code> (danh sách tài nguyên). Giờ tới phần quan trọng nhất cho câu "vì sao cần": đóng vai người mất sổ. Cờ <code>-state=</code> cho Terraform đọc một tệp state khác — ở đây là tệp không tồn tại, tức "sổ trắng", và tệp thật không bị đụng tới:</p>
<pre><code class="language-bash">terraform plan -state=khong-co.tfstate</code></pre>
<div class="out">$ terraform plan -no-color -state=khong-co.tfstate
…
Plan: 4 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Cả bốn tài nguyên đã có ngoài đời, nhưng với "sổ trắng", Terraform tưởng chưa có gì và định tạo lại. Với bản ghi DNS thật, lần apply đó thường sẽ lỗi vì "đã tồn tại"; với thứ không bắt trùng tên (như một VPS), nó sẽ <em>thật sự tạo máy thứ hai và tính tiền</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mặc định: tệp cạnh code</span><span class="lz-v"><code>terraform.tfstate</code> trên máy bạn. Đủ để học. Không khoá giữa nhiều người, mất máy là mất sổ.</span></div>
<div class="lz-layer"><span class="lz-k">Backend từ xa</span><span class="lz-v">Bucket S3 (khoá bằng DynamoDB hoặc <code>use_lockfile</code>), HCP Terraform, PostgreSQL. Cả nhóm cùng đọc một sổ — xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Bảo vệ quanh sổ</span><span class="lz-v">Khoá (một người ghi một lúc), phiên bản hoá (cứu khi lỡ tay), mã hoá, quyền đọc hẹp — vì sổ chứa cả bí mật.</span></div>
</div>
<p><strong>Câu đào sâu 1: "Vì sao không commit state vào Git?"</strong> Ba lý do, cái nào cũng đủ. Một: state có thể chứa mật khẩu dạng chữ thường (xem ngay dưới), mà lịch sử Git thì không xoá sạch được. Hai: Git không có khoá — hai nhánh cùng sửa một tệp JSON sẽ xung đột hoặc, tệ hơn, merge êm nhưng sai. Ba: state đổi mỗi lần apply, tạo ra commit rác; thứ cần đổi theo phiên bản là code, còn state là "hiện trạng".</p>
<p>Giờ nhìn thứ nằm trong state — biến <code>db_password</code> khai báo <code>sensitive = true</code>:</p>
<pre><code class="language-bash">terraform state show terraform_data.db
terraform state pull</code></pre>
<div class="out">$ terraform state show -no-color terraform_data.db
# terraform_data.db:
resource "terraform_data" "db" {
    id     = "83a3392e-5ba5-a566-4056-1c795ee9ecc9"
    input  = (sensitive value)
    output = "mat-khau-gia-de-hoc"
}
[mã thoát: 0]</div>
<div class="out">…
            "id": "83a3392e-5ba5-a566-4056-1c795ee9ecc9",
            "input": {
              "value": "mat-khau-gia-de-hoc",
              "type": "string"
            },
            "output": {
              "value": "mat-khau-gia-de-hoc",
              "type": "string"
            },
…</div>
<p><code>sensitive = true</code> chỉ nói "đừng in giá trị này ra CLI" — dòng <code>input = (sensitive value)</code> là kết quả. Còn trong tệp state, <code>"value": "mat-khau-gia-de-hoc"</code> nằm dạng chữ thường. Trong lần chạy này, cả thuộc tính <code>output</code> (bản sao của <code>input</code>) cũng hiện rõ ở <code>state show</code>. Đây là điều người phỏng vấn thích nghe bạn tự nói ra: "<code>sensitive</code> che màn hình, không mã hoá state".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời "state để lưu cấu hình".</strong> Cấu hình nằm trong code (tệp <code>.tf</code>); state lưu <em>hiện trạng</em> và phép ánh xạ code ↔ tài nguyên thật. Câu trả lời đúng một ý: "state là trí nhớ của Terraform về thứ nó đã tạo". Người nói "state là backup" cũng sai — nó không phải bản sao lưu hạ tầng, mất hạ tầng thì state không dựng lại được gì.</p></div>

<h3>Câu 2 — "Hai người apply cùng lúc thì sao?"</h3>
<p><strong>Liên tưởng:</strong> khoá state là tấm biển "đang sửa, đừng vào". Người thứ nhất treo biển trước khi đục tường; người thứ hai đến sau thấy biển thì phải chờ. Không có biển, hai thợ cùng sửa một bản vẽ rồi người ghi sau xoá mất phần người ghi trước.</p>
<blockquote><p><strong>Đáp án mẫu (30 giây):</strong> "Terraform khoá state trước khi plan hoặc apply. Người thứ hai bị chặn với lỗi 'Error acquiring the state lock' kèm thông tin ai đang giữ, và phải chờ hoặc chạy lại. Khoá chỉ hoạt động nếu backend hỗ trợ — S3 (bảng DynamoDB, hoặc <code>use_lockfile</code> từ Terraform 1.10), HCP Terraform và PostgreSQL đều có cách khoá. Em đã chạy thử hai apply song song và thấy người sau bị chặn; em cũng tắt khoá bằng <code>-lock=false</code> để xem hậu quả: một người ghi đè kết quả của người kia."</p></blockquote>
<p>Làm thí nghiệm cần <strong>hai cửa sổ terminal</strong>. Thí nghiệm kiểm trên macOS/Linux; trên Windows, lệnh <code>local-exec</code> chạy qua <code>cmd</code> thay vì <code>/bin/sh</code> nên hãy dùng WSL cho chắc (lệnh bên dưới đã tránh dấu nháy lồng nhau, nhưng output trong bài chỉ có <code>/bin/sh</code>). Tạo thư mục <code>dua</code> với <code>main.tf</code> dưới đây. Mỗi "người" thêm một tài nguyên trên nhánh của mình; con số trong map là số mili-giây việc tạo kéo dài, để cái chậm tạo khoảng hở cho người kia chen vào:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "them" {
  type    = map(number)
  default = {}
}

# Nền mà cả hai người cùng xuất phát.
resource "terraform_data" "nen" {
  input = "co-so"
}

# Nhánh của mỗi người thêm một tài nguyên; con số là số
# mili-giây việc tạo kéo dài (cái chậm tạo khoảng hở để hai người đụng nhau).
resource "terraform_data" "them" {
  for_each = var.them
  input    = each.key

  provisioner "local-exec" {
    command = "node tao.mjs &#36;{each.key} &#36;{each.value}"
  }
}</code></pre>
<p>Lệnh <code>local-exec</code> (chạy ở máy bạn lúc tạo tài nguyên) gọi một tệp <code>tao.mjs</code> nằm cạnh <code>main.tf</code>; tệp này chỉ chờ rồi ghi một tệp <code>.da-tao</code> — tệp đó đóng vai "tài nguyên thật đã nằm ngoài đời". Đặt mã vào tệp riêng để khỏi phải lồng dấu nháy trong chuỗi lệnh:</p>
<pre><code class="language-javascript">// Stand-in for slow creation: wait, then write a marker file ("the real resource now exists").
import { writeFileSync } from 'node:fs';

const [ten, ms] = process.argv.slice(2);
setTimeout(() =&gt; writeFileSync(&#96;&#36;{ten}.da-tao&#96;, 'xong'), Number(ms));</code></pre>
<p>Ba tệp biến cho hai người và cho nhánh đã gộp:</p>
<pre><code class="language-text"># a.tfvars — người A, tài nguyên chậm
them = {
  cham = 5000
}

# b.tfvars — người B, tài nguyên nhanh
them = {
  nhanh = 0
}

# gop.tfvars — code của hai nhánh sau khi gộp (dùng ở thí nghiệm thứ hai)
them = {
  cham  = 5000
  nhanh = 0
}</code></pre>
<p>Chạy <code>terraform init</code> rồi <code>terraform apply -auto-approve</code> một lần để dựng phần nền. Muốn làm lại thí nghiệm từ đầu thì xoá <code>terraform.tfstate*</code> và mọi tệp <code>*.da-tao</code> trước, nếu không <code>cham</code> đã có sẵn và A không còn chạy 5 giây. Sau đó:</p>
<pre><code class="language-bash"># cửa sổ 1 (người A): chạy rồi để đó, mất khoảng 5 giây
terraform apply -auto-approve -var-file=a.tfvars

# cửa sổ 2 (người B): gõ NGAY trong lúc cửa sổ 1 còn chạy
terraform apply -auto-approve -var-file=b.tfvars</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color -var-file=b.tfvars

Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        6d47db47-2c73-b708-5730-34d2931f69f4
  Path:      terraform.tfstate
  Operation: OperationTypeApply
  Who:       nguoi-dung@may-tinh
  Version:   1.5.7
  Created:   2026-12-09 12:08:57.777864 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[mã thoát: 1]</div>
<p>Người B bị chặn ngay, và thông báo cho biết ai (<code>Who</code>), làm gì (<code>Operation</code>), lúc nào (<code>Created</code>). Khi A xong, B chạy lại là qua. Hai dòng cuối của lượt A:</p>
<div class="out">$ terraform apply -auto-approve -no-color -var-file=a.tfvars   (chạy ở cửa sổ 1, đang chạy khi B bị chặn)
…
terraform_data.them["cham"] (local-exec): Executing: ["/bin/sh" "-c" "node tao.mjs cham 5000"]
terraform_data.them["cham"]: Creation complete after 5s [id=12191b9c-a5ea-b2ac-8f74-c45713205b7d]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<p>Khoá chỉ bảo đảm <em>thứ tự</em>, không gộp code hộ ai. Nếu B chạy lại nguyên <code>b.tfvars</code> (code của B không có <code>cham</code>), plan sẽ <strong>xoá</strong> <code>cham</code> vừa được A tạo. B phải gộp code của A vào nhánh trước, rồi chạy với <code>gop.tfvars</code>:</p>
<div class="out">$ terraform plan -no-color -var-file=gop.tfvars
…
  + resource "terraform_data" "them" {
      + id     = (known after apply)
      + input  = "nhanh"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Chỉ <code>nhanh</code> được thêm; <code>cham</code> nằm yên vì state đã có nó.</p>
<p><strong>Khoá nằm ở backend, không ở Terraform.</strong> S3 khoá bằng bảng DynamoDB (cách cũ, tài liệu hiện đánh dấu deprecated) hoặc <code>use_lockfile = true</code> (tệp khoá nằm cạnh state, cần Terraform 1.10 trở lên); HCP Terraform tự khoá; PostgreSQL dùng khoá của chính CSDL. Bài này chưa kiểm khoá trên R2: khoá kiểu DynamoDB không dùng được ở đó, và <code>use_lockfile</code> cần R2 hỗ trợ ghi có điều kiện — hãy mở tài liệu Cloudflare và Terraform kiểm trước khi dựa vào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A treo biển</span><span class="lz-d">A lấy khoá, bắt đầu tạo tài nguyên chậm.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">B bị chặn</span><span class="lz-d">B thấy khoá, dừng với lỗi và không đụng vào state.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">A ghi state, nhả khoá</span><span class="lz-d">State có thêm <code>cham</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">B gộp code của A, chạy lại</span><span class="lz-d">B gộp code của A vào nhánh của mình, chạy lại với <code>gop.tfvars</code>: B đọc state mới (đã có <code>cham</code>) và plan chỉ thêm <code>nhanh</code>.</span></div>
</div>
<p>Giờ làm điều người phỏng vấn 3+ năm hay hỏi tiếp: "Nếu khoá bị tắt thì sao?" Tạo thư mục mới <code>dua-khong-khoa</code> và chỉ chép vào đó năm tệp <code>main.tf</code>, <code>tao.mjs</code>, <code>a.tfvars</code>, <code>b.tfvars</code>, <code>gop.tfvars</code> — <strong>không</strong> chép <code>.terraform</code>, <code>*.tfstate*</code> hay <code>*.da-tao</code> (mang theo state cũ thì A đã có <code>cham</code> sẵn, không chạy 5 giây và thí nghiệm hỏng). Rồi <code>init</code> và <code>apply</code> phần nền trong đó, rồi chạy cùng hai lệnh, lần này B thêm <code>-lock=false</code>:</p>
<pre><code class="language-bash"># cửa sổ 1 (người A)
terraform apply -auto-approve -var-file=a.tfvars

# cửa sổ 2 (người B), trong lúc A còn chạy
terraform apply -auto-approve -lock=false -var-file=b.tfvars</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color -lock=false -var-file=b.tfvars
…
Plan: 1 to add, 0 to change, 0 to destroy.
terraform_data.them["nhanh"]: Creating...
terraform_data.them["nhanh"]: Provisioning with 'local-exec'...
terraform_data.them["nhanh"] (local-exec): Executing: ["/bin/sh" "-c" "node tao.mjs nhanh 0"]
terraform_data.them["nhanh"]: Creation complete after 1s [id=11def061-625c-30c0-91f8-705ca5ab58f4]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<p>Cả hai đều báo thành công. Giờ hỏi state và hỏi thư mục xem "thế giới thật" có gì:</p>
<div class="out">$ terraform state list
terraform_data.nen
terraform_data.them["cham"]
[mã thoát: 0]</div>
<div class="out">$ ls *.da-tao
cham.da-tao
nhanh.da-tao
[mã thoát: 0]</div>
<p>Hai tệp <code>.da-tao</code> đều có — cả hai tài nguyên đã được tạo ngoài đời. Nhưng state chỉ biết <code>cham</code>: lượt của A kết thúc sau và ghi đè bản state của B (dựa trên bản state A đọc từ lúc đầu, chưa có <code>nhanh</code>). Đây là <em>mất cập nhật</em> (lost update). Hậu quả hiện ra khi code của hai nhánh gộp lại:</p>
<pre><code class="language-bash">terraform plan -var-file=gop.tfvars</code></pre>
<div class="out">$ terraform plan -no-color -var-file=gop.tfvars
…

Terraform will perform the following actions:

  # terraform_data.them["nhanh"] will be created
  + resource "terraform_data" "them" {
      + id     = (known after apply)
      + input  = "nhanh"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Terraform đòi tạo lại <code>nhanh</code>, dù nó đã tồn tại. Với tài nguyên thật, kết cục là lỗi "already exists" hoặc — tệ hơn — một bản sao thứ hai tính tiền. Tệp <code>gop.tfvars</code> chỉ là gộp hai map ở trên thành một. Kết quả trên là <strong>một lần chạy</strong> với backend cục bộ; nguyên lý (ghi sau đè ghi trước) áp dụng cho mọi backend không khoá, nhưng thứ tự chính xác phụ thuộc thời điểm hai bên đọc và ghi.</p>
<p><strong>Câu đào sâu 2: "Khoá kẹt thì làm gì?"</strong> Khoá có thể kẹt khi lượt apply bị giết giữa chừng (mất mạng, tắt máy). Lệnh gỡ là <code>terraform force-unlock &lt;LOCK_ID&gt;</code>, lấy <code>ID</code> từ thông báo lỗi. Chỉ gỡ khi chắc chắn không còn ai đang chạy — nếu bạn gỡ khoá của một lượt đang sống, bạn vừa tự tạo đúng thí nghiệm "tắt khoá" ở trên. Cách mềm hơn khi chỉ muốn đợi người kia: <code>-lock-timeout=60s</code> bảo Terraform thử lại tới 60 giây thay vì thất bại ngay.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (bài này không tạo khoá kẹt thật; việc diễn tập <code>force-unlock</code> nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>) — trên máy bạn, cần thấy:</strong> sau <code>terraform force-unlock</code> với ID đúng, Terraform in một dòng xác nhận khoá đã được mở; ID sai thì báo lỗi. <strong>Đạt khi:</strong> bạn giải thích được vì sao trước khi gỡ phải hỏi "ai đang giữ khoá, họ còn chạy không".</p></div>
<p><strong>Thấy ở đời thật:</strong> ở cuongthai.com, ngày 03/07/2026 hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, và feed trả lỗi 500 vì schema CSDL đi sau ảnh mới; ngày 06/07/2026 lại đua khi tạo lại container backend. Đó là cùng loại lỗi, chỉ khác chỗ: hai thứ ghi vào cùng một "trạng thái" không có biển báo. Cách sửa của dự án là bỏ deploy-khi-push và chỉ deploy bằng một script chạy tay theo trình tự cố định — tức là biến "nhiều người" thành "một đường đi". Ở công ty, câu trả lời tương đương cho Terraform là: apply chỉ chạy từ CI, một lượt một lúc (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>). Cẩn thận: hàng đợi cũng không phải khoá — ngày 19–20/08/2026, khi phát hành app desktop, nhiều phiên cùng bấm phát hành làm tăng 11 lần số phiên bản trong 4,5 giờ, vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không chặn việc trùng (<a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">bài 7.2 khoá GitHub Actions</a>). Khoá thật nằm ở state/backend, không ở hàng đợi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "khi bị chặn thì thêm <code>-lock=false</code> cho nhanh".</strong> Đó đúng là thí nghiệm mất cập nhật ở trên. Người phỏng vấn nghe câu này sẽ ghi một dấu đỏ. Khi bị chặn: đọc <code>Who</code> và <code>Created</code>, hỏi người đó, đợi, hoặc dùng <code>-lock-timeout</code>. <code>force-unlock</code> chỉ khi chắc lượt kia đã chết.</p></div>

<h3>Câu 3 — "Terraform khác Ansible thế nào?"</h3>
<p><strong>Liên tưởng:</strong> Terraform là người dựng nhà từ bản vẽ — lo đất, móng, tường, ống nước. Ansible là người quản gia đi từng nhà làm theo danh sách việc (việc nào xong rồi thì bỏ qua). Packer là xưởng đúc sẵn căn nhà lắp ghép: dựng một lần, chép ra nhiều bản.</p>
<blockquote><p><strong>Đáp án mẫu (30 giây):</strong> "Terraform là công cụ cấp phát: nó tạo và đổi tài nguyên (máy chủ, DNS, bucket) qua API của nhà cung cấp, và nhớ chúng bằng state. Ansible là công cụ cấu hình: nó đăng nhập máy (qua SSH) rồi đặt gói, tệp, dịch vụ về đúng trạng thái, không cần state file vì mỗi task tự kiểm máy xem đã đúng chưa. Thường dùng cả hai: Terraform dựng VPS và DNS, Ansible cài Docker và siết SSH trên VPS đó."</p></blockquote>
<table><thead><tr><th></th><th>Terraform</th><th>Ansible</th><th>Packer</th></tr></thead><tbody>
<tr><td>Làm gì</td><td>Cấp phát tài nguyên</td><td>Cấu hình bên trong máy</td><td>Đóng gói image (ảnh đĩa máy)</td></tr>
<tr><td>Nói chuyện với</td><td>API của nhà cung cấp</td><td>Máy đích, thường qua SSH</td><td>Một máy tạm, rồi lưu thành image</td></tr>
<tr><td>Nhớ bằng</td><td>State</td><td>Không có state; mỗi task kiểm lại máy</td><td>Image là sản phẩm</td></tr>
<tr><td>Chạy lại thì</td><td>Plan thấy "No changes"</td><td>Task đã đúng thì báo "ok", không phải "changed"</td><td>Mỗi lần chạy ra một image mới</td></tr>
<tr><td>Hợp với phần nào của cuongthai.com</td><td>VPS, DNS Cloudflare, bucket R2</td><td>Siết SSH, cài Docker, đặt Compose</td><td>Máy mẫu đúc sẵn (bài 9.2)</td></tr>
</tbody></table>
<p>Ý "chạy lại thì không đổi gì" là <em>idempotent</em> (chạy một lần hay mười lần cũng ra cùng kết quả). Với Terraform, bạn tự thấy bằng cách chạy lại <code>apply</code> trong thư mục <code>phong-van</code> mà không sửa gì:</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -no-color -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>Cờ <code>-detailed-exitcode</code> đổi mã thoát của <code>plan</code> thành ba giá trị: 0 là không có thay đổi, 2 là có thay đổi, 1 là lỗi. Dòng <code>[mã thoát: 0]</code> là bộ chạy bài ghi thêm; trên máy bạn xem mã thoát bằng <code>echo $?</code> (bash, zsh) hoặc <code>$LASTEXITCODE</code> (PowerShell). Mã 0 ở trên chứng minh "No changes". Đổi image rồi chạy lại để thấy mã 2 — chính cơ chế để CI báo "hạ tầng lệch code" mà không cần người đọc chữ:</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode -var image=ubuntu-24.04</code></pre>
<div class="out">$ terraform plan -no-color -detailed-exitcode -var image=ubuntu-24.04
…
    }

Plan: 1 to add, 0 to change, 1 to destroy.
[mã thoát: 2]</div>
<p><strong>Câu đào sâu 3: "Terraform có chạy lệnh trong máy được không? Ansible có tạo máy chủ được không?"</strong> Có cả hai, nhưng là phần ngoài vai chính. Terraform có <code>provisioner</code> (như <code>local-exec</code>, <code>remote-exec</code>); tài liệu Terraform coi chúng là cách cuối cùng, vì Terraform không theo dõi được điều lệnh bên trong đã làm. Ansible có module tạo máy trên cloud, nhưng nó không có state nên khó biết máy nào "của mình" để dọn. Cách chọn đúng việc: <em>thứ gì cần nhớ và xoá được thì để Terraform; thứ gì là trạng thái bên trong máy thì để Ansible</em>. Xem thêm <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">bài 1.2</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Ansible là Terraform nhưng dùng YAML".</strong> Hai công cụ khác nhau ở chỗ có hay không có state, và ở việc nói chuyện với API hay với máy. Một task <code>shell</code> trong Ansible chạy lại mỗi lần và báo "changed" nếu bạn không dặn thêm — đó là lỗi idempotent kinh điển, xem bài 7.3.</p></div>

<h3>Câu 4 — "Kể một lần plan cứu bạn"</h3>
<p>Đây là câu hỏi hành vi (behavioral) — người hỏi muốn nghe một câu chuyện có thật, không phải định nghĩa. Dùng khung STAR: <em>Situation</em> (bối cảnh), <em>Task</em> (việc cần làm), <em>Action</em> (bạn làm gì), <em>Result</em> (kết quả). Cách kể kỹ hơn ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">bài 2.2 khoá Phỏng vấn</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3</a>. Điều bài này lo là cho bạn <em>một chuyện có thật để kể</em>.</p>
<p>Chuyện tiêu biểu mà plan cứu người nhất là lỗi chỉ số của <code>count</code>. Tình huống: bạn có ba bản ghi DNS <code>www</code>, <code>api</code>, <code>blog</code> viết bằng <code>count</code> trên một danh sách, và muốn bỏ <code>www</code> ở đầu danh sách. Hãy tạo thư mục <code>dem-count</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "ten" {
  type    = list(string)
  default = ["www", "api", "blog"]
}

# Đóng thế ba bản ghi DNS, gọi theo vị trí (0, 1, 2).
resource "terraform_data" "dns" {
  count            = length(var.ten)
  triggers_replace = [var.ten[count.index]]
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<p>Bây giờ viết tệp <code>bo-www.tfvars</code> chỉ có một dòng <code>ten = ["api", "blog"]</code> và xem plan. Chú ý: bạn chỉ muốn bỏ một bản ghi.</p>
<pre><code class="language-bash">terraform plan -var-file=bo-www.tfvars</code></pre>
<div class="out">…

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.dns[0] must be replaced
-/+ resource "terraform_data" "dns" {
      ~ id               = "b01be014-1cc9-5fb8-c8e4-143b99a3bfa6" -&gt; (known after apply)
      ~ triggers_replace = [
          - "www",
          + "api",
        ]
    }

  # terraform_data.dns[1] must be replaced
-/+ resource "terraform_data" "dns" {
      ~ id               = "740da598-fd50-7828-4ec5-ea355fb99461" -&gt; (known after apply)
      ~ triggers_replace = [
          - "api",
          + "blog",
        ]
    }

  # terraform_data.dns[2] will be destroyed
  # (because index [2] is out of range for count)
  - resource "terraform_data" "dns" {
      - id               = "8fb69fd6-1dc1-ee68-8269-623d7466fd95" -&gt; null
      - triggers_replace = [
          - "blog",
        ] -&gt; null
…</div>
<p>Plan nói: <em>thay thế</em> bản ghi [0] và [1], <em>xoá</em> bản ghi [2]. Lý do: <code>count</code> gọi tài nguyên bằng vị trí. Bỏ phần tử đầu thì <code>api</code> trượt xuống vị trí 0, <code>blog</code> xuống vị trí 1, vị trí 2 không còn. Hậu quả tuỳ thuộc tính: với bản ghi DNS Cloudflare thật, bản ghi vốn là <code>www</code> bị đổi (cả tên lẫn IP) thành <code>api</code>, bản ghi <code>api</code> thành <code>blog</code>, còn bản ghi <code>blog</code> cũ bị xoá — giữa lượt apply có lúc hai bản ghi trùng tên hoặc một tên tạm biến mất, và API có thể từ chối giữa chừng; với một VPS thì đổi <code>image</code> là dựng lại máy. Lab dùng <code>triggers_replace</code> để mô phỏng phần "bị thay" (thuộc tính kiểu này buộc destroy rồi create). Dòng <code>Plan: 2 to add, 0 to change, 3 to destroy.</code> đếm gộp: hai bản ghi bị thay (mỗi cái vừa destroy vừa add) cộng một bản ghi bị xoá hẳn, nên là 3 destroy chứ không phải 2 + 3. Dòng đó là cái "phanh tay" mà người review đọc được trước khi bất cứ thứ gì bị đụng.</p>
<p>Sửa bằng <code>for_each</code> (gọi theo tên). Tạo thư mục <code>dem-for-each</code>, chép tệp trên và thay đúng hai chỗ: tên tài nguyên giữ nguyên, <code>count = length(var.ten)</code> thành <code>for_each = toset(var.ten)</code>, và <code>var.ten[count.index]</code> thành <code>each.key</code>. Lần apply đầu và plan với cùng <code>bo-www.tfvars</code>:</p>
<div class="out">…

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy

Terraform will perform the following actions:

  # terraform_data.dns["www"] will be destroyed
  # (because key ["www"] is not in for_each map)
  - resource "terraform_data" "dns" {
      - id               = "c590c156-3af3-91af-f68e-28d28223a3ed" -&gt; null
      - triggers_replace = [
          - "www",
        ] -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
[mã thoát: 2]</div>
<p>Lần này đúng một thay đổi: xoá <code>www</code>. Ba tài nguyên không bị đụng thành hai tài nguyên không bị đụng. Chuyện kể trong 40 giây có thể là:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">Bối cảnh</div><div class="lz-nsub">Em nhận một repo Terraform dùng <code>count</code> cho danh sách bản ghi DNS và cần bỏ bản ghi đầu tiên.</div></div></div>
<div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Việc</div><div class="lz-nsub">Chỉ xoá đúng một bản ghi, không làm gián đoạn hai bản còn lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Hành động</div><div class="lz-nsub">Em chạy <code>plan</code> trước, thấy 2 dòng "must be replaced" và 1 dòng "will be destroyed", tổng kết <code>2 to add, 3 to destroy</code>, dừng lại, đổi sang <code>for_each</code> rồi chạy plan lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Kết quả</div><div class="lz-nsub">Plan chỉ còn một destroy. Từ đó em đặt luật: danh sách có thể bỏ phần tử ở giữa thì dùng <code>for_each</code>, và PR phải đính kèm bản plan.</div></div></div>
</div>
<p><strong>Quan trọng — nói đúng sự thật.</strong> Nếu bạn kể chuyện từ lab này, hãy nói "em làm trong một bài lab", rồi kể nó thật rõ. Người phỏng vấn nhìn ra chuyện bịa trong vài câu hỏi (họ hỏi "tên bản ghi cụ thể là gì, plan hiện dòng nào", và bạn không có). Chuyện lab có thật tốt hơn chuyện dự án bịa. Còn nếu bạn muốn một chuyện từ chính cuongthai.com, hãy nhìn đúng chỗ: dự án này không dùng Terraform, nhưng có hai "plan" của nó: <em>smoke-test sau deploy</em> (ngày 02/07/2026 production chạy một bản dựng dở thiếu route <code>/api/v1/gifs</code> nên trả 404, và từ đó script chặn 404) và <em>chốt kiểm trước khi đẩy ảnh</em> (ngày 18/08/2026 dựng nhầm Dockerfile — nền Alpine với engine Prisma bản glibc — nên build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút). Hai chuyện này là "thiếu plan" chứ không phải "plan cứu": chúng cho bạn câu trả lời thật khi được hỏi "vậy bạn học được gì về việc nhìn trước khi làm".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kể chuyện không có con số hay dòng lệnh.</strong> "Plan đã cứu em khỏi xoá nhầm" nghe như học thuộc. "Plan in ra <code>3 to destroy</code> trong khi em tính xoá một" nghe như người từng làm. Hãy mang theo một dòng output thật.</p></div>

<h3>Câu 5 — "Import tài nguyên có sẵn thế nào? Drift là gì?"</h3>
<p>Hai câu đi cùng nhau vì chúng là hai mặt của một vấn đề: ngoài đời đã có thứ mà code/state không biết.</p>
<p><strong>Liên tưởng:</strong> import là đăng ký một căn nhà đã xây sẵn vào sổ đỏ. Drift là có người lén sơn lại tường không báo — sổ và nhà không còn khớp.</p>
<blockquote><p><strong>Đáp án mẫu — import (30 giây):</strong> "Từ Terraform 1.5 có khối <code>import</code> trong code: <code>to</code> là địa chỉ trong code, <code>id</code> là mã tài nguyên thật. <code>plan</code> sẽ ghi 'to import', <code>apply</code> ghi tài nguyên vào state. Import chỉ đưa vào state, nên code phải mô tả đúng hiện trạng; sau khi import, <code>plan</code> phải sạch. Nếu còn dòng <code>~</code> nghĩa là code chưa khớp thực tế." </p><p><strong>Đáp án mẫu — drift (30 giây):</strong> "Drift là hạ tầng thật đã lệch khỏi state/code do ai đó sửa tay. Phát hiện bằng <code>plan</code> (so refresh với code) hoặc <code>plan -refresh-only</code>, kiểm định kỳ trong CI; xử lý bằng một trong ba cách: apply để ghi đè về code, sửa code theo thực tế, hoặc chấp nhận có chủ đích."</p></blockquote>
<p>Thử import: thư mục <code>nhap</code> có khối <code>import</code> trỏ vào một tài nguyên "đã tồn tại" với id <code>may-cu-01</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# Một tài nguyên đã có sẵn ở "thế giới thật" với id may-cu-01.
import {
  to = terraform_data.may_cu
  id = "may-cu-01"
}

resource "terraform_data" "may_cu" {
  input = "ubuntu-22.04"
}</code></pre>
<pre><code class="language-bash">terraform init
terraform plan</code></pre>
<div class="out">$ terraform plan -no-color
terraform_data.may_cu: Preparing import... [id=may-cu-01]
terraform_data.may_cu: Refreshing state... [id=may-cu-01]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.may_cu will be updated in-place
  # (imported from "may-cu-01")
  ~ resource "terraform_data" "may_cu" {
        id     = "may-cu-01"
      + input  = "ubuntu-22.04"
      + output = (known after apply)
    }

Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Dòng cuối: <code>Plan: 1 to import</code>. Vì <code>terraform_data</code> không có "thế giới thật" để đọc thuộc tính, nên plan còn một dòng <code>~ update in-place</code> để đặt <code>input</code>; với tài nguyên cloud thật, thuộc tính được đọc từ API và plan sạch khi code đúng hiện trạng (nếu không, đó là tín hiệu code sai — sửa code đến khi sạch). Apply rồi plan lại:</p>
<div class="out">$ terraform apply -auto-approve -no-color
…

Apply complete! Resources: 1 imported, 0 added, 1 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="out">$ terraform plan -no-color -detailed-exitcode
…

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[mã thoát: 0]</div>
<p>Kết quả mong muốn: <code>1 imported</code>, rồi plan "No changes". Chi tiết cách sinh code từ tài nguyên có sẵn, và import hàng loạt, ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>.</p>
<p>Giờ drift. Máy soạn không có provider thật để Terraform tự đọc Cloudflare, nên ta <strong>mô phỏng</strong> phần "so với thế giới thật", dùng <em>chính state thật</em> của thư mục <code>phong-van</code>. Mô phỏng này giữ quy tắc "state đối chiếu thực tế, phân loại ba kiểu lệch" theo tài liệu <a href="https://developer.hashicorp.com/terraform/tutorials/state/resource-drift" target="_blank" rel="noopener">resource drift</a>, và bỏ qua mọi thứ khác: không gọi API, không thuộc tính phụ, không thứ tự refresh.</p>
<p>Script tự gọi <code>terraform show -json</code> trong thư mục <code>phong-van</code> để lấy state thật (cần <code>terraform</code> có trong PATH). Hãy lưu hai tệp ở thư mục <em>cha</em> của <code>phong-van</code>. Tệp "thế giới thật" nói: <code>www</code> bị ai đó đổi sang IP khác, <code>api</code> bị xoá, và có một bản ghi <code>blog</code> do ai đó tạo tay:</p>
<pre><code class="language-json">{
  "dns": {
    "www": "203.0.113.99",
    "blog": "203.0.113.50"
  }
}</code></pre>
<p>Lưu đoạn JSON trên thành <code>the-gioi-that.json</code>, và script thành <code>02-mo-phong-drift.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG phát hiện drift: so state THẬT của lab (terraform show -json) với "thế giới thật" giả lập.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const trangThai = JSON.parse(execFileSync('terraform', ['show', '-json'], { cwd: 'phong-van', encoding: 'utf8' }));
const theGioiThat = JSON.parse(fs.readFileSync('the-gioi-that.json', 'utf8')).dns;

console.log('MÔ PHỎNG (không phải terraform thật) — ý theo https://developer.hashicorp.com/terraform/tutorials/state/resource-drift');
console.log('Bỏ qua: gọi API thật, thuộc tính phụ, thứ tự refresh. Chỉ so một thuộc tính (input) của các bản ghi dns.&#92;n');

// trạng thái ghi trong state: { www: "203.0.113.10", api: "203.0.113.11" }
const trongState = {};
for (const r of trangThai.values.root_module.resources) {
  if (r.type === 'terraform_data' &amp;&amp; r.name === 'dns') trongState[r.index] = r.values.input;
}

const ketQua = [];
for (const [ten, giaTri] of Object.entries(trongState)) {
  if (!(ten in theGioiThat)) ketQua.push([ten, 'MẤT', &#96;state có &#36;{giaTri}, thực tế không còn&#96;]);
  else if (theGioiThat[ten] !== giaTri) ketQua.push([ten, 'LỆCH (drift)', &#96;state &#36;{giaTri} → thực tế &#36;{theGioiThat[ten]}&#96;]);
  else ketQua.push([ten, 'khớp', giaTri]);
}
for (const ten of Object.keys(theGioiThat)) {
  if (!(ten in trongState)) ketQua.push([ten, 'NGOÀI CODE', &#96;thực tế có &#36;{theGioiThat[ten]}, state không biết&#96;]);
}
for (const [ten, loai, chiTiet] of ketQua) console.log(&#96;&#36;{ten.padEnd(6)} &#36;{loai.padEnd(13)} &#36;{chiTiet}&#96;);

const cach = {
  'LỆCH (drift)': ['apply thường: ghi đè về code (xoá việc sửa tay)', 'sửa code theo thực tế rồi plan: chấp nhận việc sửa tay', 'refresh-only: chỉ cập nhật state, không đổi hạ tầng'],
  'MẤT': ['apply: tạo lại theo code'],
  'NGOÀI CODE': ['import vào code (bài 6.1) nếu muốn quản lý; hoặc để yên nếu không thuộc dự án'],
};
console.log('&#92;nCách xử lý theo từng loại:');
for (const [loai, ds] of Object.entries(cach)) for (const c of ds) console.log(&#96;- &#36;{loai}: &#36;{c}&#96;);</code></pre>
<pre><code class="language-bash">node 02-mo-phong-drift.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải terraform thật) — ý theo https://developer.hashicorp.com/terraform/tutorials/state/resource-drift
Bỏ qua: gọi API thật, thuộc tính phụ, thứ tự refresh. Chỉ so một thuộc tính (input) của các bản ghi dns.

api    MẤT           state có 203.0.113.11, thực tế không còn
www    LỆCH (drift)  state 203.0.113.10 → thực tế 203.0.113.99
blog   NGOÀI CODE    thực tế có 203.0.113.50, state không biết

Cách xử lý theo từng loại:
- LỆCH (drift): apply thường: ghi đè về code (xoá việc sửa tay)
- LỆCH (drift): sửa code theo thực tế rồi plan: chấp nhận việc sửa tay
- LỆCH (drift): refresh-only: chỉ cập nhật state, không đổi hạ tầng
- MẤT: apply: tạo lại theo code
- NGOÀI CODE: import vào code (bài 6.1) nếu muốn quản lý; hoặc để yên nếu không thuộc dự án</div>
<p>Ba kiểu lệch, ba cách xử lý khác nhau: <code>www</code> là drift đúng nghĩa; <code>api</code> là tài nguyên mất; <code>blog</code> nằm ngoài code. Vòng xử lý chung:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phát hiện</span><span class="lz-d">Plan định kỳ trong CI, mã thoát 2 là có lệch.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hỏi vì sao</span><span class="lz-d">Ai sửa, vì sao — sự cố hay việc khẩn cấp?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn một đường</span><span class="lz-d">Ghi đè về code, sửa code theo thực tế, hoặc chấp nhận.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chặn tái phát</span><span class="lz-d">Thu quyền sửa tay trên console, ghi lại quy trình khẩn cấp.</span></div>
</div>
<p><strong>Câu đào sâu 4: "Vì sao không xử lý drift bằng cách luôn apply?"</strong> Vì "người lén sơn tường" đôi khi đang cứu hệ thống lúc 2 giờ sáng. Apply ngay sẽ xoá mất bản vá khẩn cấp. Việc đúng là hỏi, quyết, rồi ghi lại vào code. Chi tiết và <code>ignore_changes</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ import sinh ra code.</strong> Lệnh <code>terraform import</code> (kiểu cũ) và khối <code>import</code> chỉ ghi vào state; bạn vẫn phải có khối <code>resource</code> khớp. Terraform có tính năng sinh cấu hình thử nghiệm, nhưng kết quả cần đọc và sửa tay (bài 6.1). Người nói "import tạo luôn code cho em" thường chưa từng import một tài nguyên thật.</p></div>

<h3>Câu 6 — "Đổi hạ tầng mà không downtime thế nào?"</h3>
<p><strong>Liên tưởng:</strong> thay bánh xe khi xe vẫn chạy là không được; nhưng thay cả chiếc xe bằng chiếc xe mới đã đỗ sẵn cạnh, rồi mới đổi tài xế sang, thì được. Đó là ý "tạo cái mới trước, chuyển lưu lượng, rồi mới bỏ cái cũ".</p>
<blockquote><p><strong>Đáp án mẫu (30 giây):</strong> "Không downtime không đến từ Terraform tự nhiên; nó đến từ thứ tự. Với tài nguyên bị thay thế, em đặt <code>create_before_destroy</code> để Terraform tạo bản mới trước rồi mới huỷ bản cũ. Nhưng bản mới sống chưa đủ — phải có bước kiểm sức khoẻ, rồi mới chuyển lưu lượng (load balancer, nginx upstream, DNS). Với Ansible em chạy theo lô bằng <code>serial</code> và dừng nếu lô đầu hỏng. Và em kiểm plan để biết trước chỗ nào bị 'must be replaced'."</p></blockquote>
<p>Xem thứ tự thật. Thư mục <code>thay</code> có đúng một "VPS" đóng thế:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-22.04"
}

# Đóng thế một VPS: đổi image là thành một máy mới.
resource "terraform_data" "vps" {
  triggers_replace = [var.image]
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform apply -auto-approve -var image=ubuntu-24.04</code></pre>
<p>Lần apply thứ hai, mặc định, theo thứ tự <em>huỷ trước, tạo sau</em> — dấu hiệu là <code>-/+</code> trong plan:</p>
<div class="out">$ terraform apply -auto-approve -no-color -var image=ubuntu-24.04
…
terraform_data.vps: Destroying... [id=69f4eaac-8ae4-1cf3-8b34-a2ac543d7b3a]
terraform_data.vps: Destruction complete after 0s
terraform_data.vps: Creating...
terraform_data.vps: Creation complete after 0s [id=c15680de-6578-e142-1942-2ec28eef10bb]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[mã thoát: 0]</div>
<p>Giữa "Destroying" và "Creating" là khoảng trống. Với một máy chủ thật, đó là thời gian không có máy nào phục vụ. Giờ thêm một khối <code>lifecycle</code> vào tài nguyên <code>vps</code> (ngay trước dấu <code>}</code> cuối của khối <code>resource</code>) và đổi image lần nữa:</p>
<pre><code class="language-text">  lifecycle {
    create_before_destroy = true
  }</code></pre>
<pre><code class="language-bash">terraform apply -auto-approve -var image=ubuntu-26.04</code></pre>
<div class="out">$ terraform apply -auto-approve -no-color -var image=ubuntu-26.04
…
Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.vps: Creating...
terraform_data.vps: Creation complete after 0s [id=137f5c80-0a9d-8211-4764-a2d5cee48fe8]
terraform_data.vps (deposed object be28703c): Destroying... [id=c15680de-6578-e142-1942-2ec28eef10bb]
terraform_data.vps: Destruction complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[mã thoát: 0]</div>
<p>Dấu hiệu đổi thành <code>+/-</code> (<em>create replacement and then destroy</em>), và thứ tự log đổi: <code>Creating</code> trước, rồi bản cũ (gọi là <code>deposed object</code> — đối tượng bị cho nghỉ) mới bị <code>Destroying</code>. Chỉ đổi một khối mà thứ tự lật ngược. Chi tiết, kể cả cảnh tên trùng làm <code>create_before_destroy</code> thất bại, ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Plan báo thay thế</span><span class="lz-d">Dòng <code>must be replaced</code> — đọc nó trước khi gật.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tạo bản mới</span><span class="lz-d"><code>create_before_destroy</code> — bản cũ vẫn phục vụ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kiểm sức khoẻ</span><span class="lz-d">Bản mới trả lời đúng chưa? Chưa thì dừng ở đây.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chuyển lưu lượng</span><span class="lz-d">Load balancer, nginx upstream hoặc DNS trỏ sang bản mới.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Bỏ bản cũ</span><span class="lz-d">Chỉ khi bản mới đã nhận lưu lượng ổn.</span></div>
</div>
<p><strong>Câu đào sâu 5: "Vì sao Terraform một mình chưa đủ?"</strong> Terraform biết "bản mới đã được tạo", không biết "bản mới đã khoẻ". Bước kiểm sức khoẻ và bước chuyển lưu lượng thuộc về thứ khác — health check của load balancer, hoặc bước của Ansible. Trong cuongthai.com, đó chính là bài học của sự cố 18/08/2026: "build xanh không có nghĩa là ảnh chạy được". Phần tráo container mà không rơi request đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">bài 13.4 khoá Deploy lên VPS</a>, và rolling update bằng <code>serial</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">bài 8.4</a> — hai bài đó bạn đọc để đào sâu, đừng nói như thể bài này đã dạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ <code>create_before_destroy</code> là "không bao giờ downtime".</strong> Nó chỉ đảo thứ tự. Nếu bản mới tạo xong nhưng chưa sẵn sàng (chưa khởi động xong, chưa qua health check) mà lưu lượng đã chuyển sang, bạn vẫn có downtime — chỉ là nó nằm ở chỗ khác. Ngoài ra, những thứ yêu cầu tên duy nhất không cho tồn tại hai bản cùng lúc.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu của một intern DevOps ở dự án outsourcing (như FPT Software) thường <strong>không phải</strong> viết hạ tầng mới. Nó là nhận lại Terraform/Ansible người khác viết cho khách hàng. Năm việc bạn nên làm, theo thứ tự — và mỗi việc là một câu trong phỏng vấn:</p>
<ul>
<li><strong>Tìm state ở đâu.</strong> Mở khối <code>backend</code> trong code: S3, HCP Terraform hay PostgreSQL? Ai có quyền đọc? Có khoá và phiên bản hoá không? (Câu 1.)</li>
<li><strong>Chạy <code>plan</code>, không chạy <code>apply</code>.</strong> Trên môi trường dev, <code>plan</code> sạch hay lệch? Nếu lệch, đó là drift hay code chưa apply? (Câu 5.)</li>
<li><strong>Đọc quy trình đổi hạ tầng.</strong> Mọi đổi qua PR có bản plan đính kèm và người review; apply từ CI có duyệt chứ không từ laptop; sửa tay trên console bị coi là drift. (Câu 2, 4.)</li>
<li><strong>Biết môi trường nào tách state nào.</strong> dev/staging/prod mỗi nơi một state, để một lỗi không kéo cả ba (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">bài 5.4</a>).</li>
<li><strong>Tìm runbook.</strong> Khi khoá kẹt, state hỏng hay có người sửa tay lúc nửa đêm, nhóm làm gì? Nếu không có runbook, đó là việc đầu tiên bạn viết.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu nữa, tăng dần độ khó. Mỗi câu: đáp án ngắn, câu đào sâu, lỗi hay gặp.</p>
<p><strong>1 — Intern/fresher: "<code>plan</code> khác <code>apply</code> thế nào, vì sao không apply thẳng?"</strong></p>
<blockquote><p>Đáp án: "<code>plan</code> tính ra thay đổi cần làm bằng cách so code, state và hạ tầng, và chỉ in ra; <code>apply</code> mới thực sự thực hiện. Em chạy plan trước để đọc xem có dòng nào bất ngờ như <code>destroy</code> hay <code>must be replaced</code>." <strong>Đào sâu:</strong> "Giữa lúc review plan và lúc apply, hạ tầng có thể đổi — làm sao đảm bảo cái được duyệt chính là cái được apply?" Đáp: lưu <code>plan -out=tfplan</code> rồi <code>apply tfplan</code> (bài 2.4). <strong>Lỗi hay gặp:</strong> nói "plan thử tạo tài nguyên rồi xoá" — plan không tạo gì.</p></blockquote>
<p><strong>2 — 1–2 năm: "<code>state mv</code>, <code>state rm</code>, <code>moved</code>, <code>import</code> — khi nào dùng cái nào?"</strong></p>
<blockquote><p>Đáp án: "Đổi tên hay chuyển tài nguyên trong code mà không muốn phá: khối <code>moved</code> (có lịch sử trong code, ai cũng được lợi) hoặc <code>state mv</code> (một lần, tay). Bỏ tài nguyên khỏi state mà không xoá ngoài đời: <code>state rm</code>. Đưa tài nguyên có sẵn vào state: <code>import</code>." <strong>Đào sâu:</strong> "Lỡ <code>state rm</code> nhầm thì sao?" Đáp: <code>import</code> lại, hoặc khôi phục từ phiên bản state trước (backend có phiên bản hoá — bài 4.4). <strong>Lỗi hay gặp:</strong> xoá tay trong tệp JSON của state.</p></blockquote>
<p><strong>3 — 1–2 năm: "Terraform và OpenTofu khác nhau thế nào?"</strong></p>
<blockquote><p>Đáp án: "OpenTofu là bản fork (nhánh tách ra) từ Terraform do Linux Foundation công bố ngày 20/09/2023, sau khi HashiCorp đổi giấy phép Terraform từ MPL 2.0 sang Business Source License 1.1 hồi tháng 8/2023. Cú pháp HCL và quy trình rất giống nhau. Em chọn theo yêu cầu của khách hàng và giấy phép; ghim phiên bản công cụ trong dự án." <strong>Đào sâu:</strong> "Chuyển sang OpenTofu có gì cần để ý?" Đáp: đọc hướng dẫn di chuyển chính thức, kiểm từng provider và phiên bản. <strong>Lỗi hay gặp:</strong> nói chắc về điều khoản giấy phép cụ thể khi chưa đọc trang gốc; hoặc nói "OpenTofu là Terraform miễn phí". Nguồn: <a href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">thông báo của Linux Foundation</a>.</p></blockquote>
<p><strong>4 — 3+ năm: "20 kỹ sư cùng đổi hạ tầng — bạn dựng quy trình thế nào?"</strong></p>
<blockquote><p>Đáp án: "Tách state theo môi trường và theo thành phần để giới hạn phạm vi ảnh hưởng; state ở backend từ xa có khoá, mã hoá, quyền hẹp. Mọi đổi qua PR: plan chạy tự động và đính vào PR, người review đọc plan chứ không chỉ đọc code; apply chỉ từ CI, có duyệt, dùng OIDC chứ không giữ khoá sống lâu; quét IaC và policy trước khi duyệt; plan định kỳ để bắt drift. Có runbook cho khoá kẹt, state hỏng, và đường khẩn cấp có kiểm soát." <strong>Đào sâu:</strong> "2 giờ sáng có sự cố, người trực cần sửa gấp ngoài quy trình thì sao?" Đáp: có đường 'phá kính' (break-glass) cho phép sửa tay, với điều kiện ghi lại và sáng hôm sau đưa vào code (sửa code cho khớp thực tế, hoặc import nếu là tài nguyên mới) — vì sửa tay mà không ghi lại chính là drift. <strong>Lỗi hay gặp:</strong> cấm tuyệt đối sửa tay mà không có đường khẩn cấp (người ta sẽ lách), hoặc để mọi người apply từ laptop.</p></blockquote>

<h3>IaC chặn được gì, và KHÔNG chặn được gì</h3>
<p>Câu hỏi ẩn dưới mọi câu hỏi trên: bạn có hiểu giới hạn không. Ba sự cố công khai dạy ba giới hạn khác nhau:</p>
<ul>
<li><strong>GitLab.com, 31/01/2017.</strong> Một kỹ sư xoá nhầm dữ liệu trên máy CSDL chính khi xử lý sự cố nhân bản; GitLab.com ngừng nhiều giờ và mất vĩnh viễn thay đổi dữ liệu trong khoảng 17:20–00:00 UTC. Bản snapshot dùng được là bản một kỹ sư tạo tay khoảng 6 giờ trước; nhiều cơ chế sao lưu khác không chạy được như tưởng. Bài học: IaC dựng lại <em>hạ tầng</em>, không dựng lại <em>dữ liệu</em>; sao lưu chỉ có giá trị khi đã diễn tập phục hồi (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo sự cố của GitLab</a>; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">bài 10.4 khoá Deploy VPS</a>). Với Terraform: <code>prevent_destroy</code> chặn <code>destroy</code> nhầm tài nguyên quan trọng (bài 3.4), nhưng không thay được sao lưu.</li>
<li><strong>AWS S3 us-east-1, 02/2017.</strong> Một lệnh vận hành bị gõ sai một tham số, và hậu quả lan rộng hơn nhiều so với dự định. Bài học: công cụ mạnh cần chốt giới hạn tác động và bước xem trước — đúng vai plan. Đọc <a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">trang mô tả sự cố của AWS</a> để biết họ sửa gì, đừng tin trí nhớ của bài này cho chi tiết.</li>
<li><strong>Chính cuongthai.com:</strong> deploy từng chạy "xanh" mà <em>không đổi nginx</em>, vì thứ đó là bind-mount nằm ngoài ảnh; nginx.conf ghi bằng <code>mv</code> đổi inode; drop-in sshd <code>70-</code> thua <code>50-cloud-init</code> — "đã ghi" không có nghĩa là "có hiệu lực". Đó là loại lỗi code đúng, máy sai. IaC giúp (một nơi mô tả, chạy lại được), nhưng chỉ khi bạn <em>kiểm kết quả ở máy</em>, không kiểm log.</li>
</ul>
<div class="callout ok"><p>Quy tắc rút gọn để nói với người phỏng vấn: IaC chặn <em>lệch cấu hình do tay</em> và làm thay đổi <em>đọc được trước khi làm</em>. IaC không chặn <em>mất dữ liệu</em>, <em>bản vá sai</em>, hay <em>code đúng nhưng ảnh hưởng quá rộng</em>.</p></div>

<h3>Với cuongthai.com: có cần Terraform và Ansible không?</h3>
<p>Hiện tại cuongthai.com là một VPS chạy Docker Compose; ảnh dựng ở máy nhà, VPS kéo về và tráo, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm trong <code>.env</code> trên VPS. Với quy mô đó, một VPS và một script vẫn <strong>đủ</strong> — và không có "hai người apply cùng lúc" nếu chỉ có một người bấm. Terraform đáng dùng khi có <em>nhiều thứ cần nhớ và dựng lại được</em>: bản ghi DNS Cloudflare, bucket R2, quy tắc tường lửa, và khi bạn muốn dựng lại cả hệ thống từ số 0 mà không dựa vào trí nhớ (đó là mục tiêu của chương 12). Ansible đáng dùng khi bạn cần máy thứ hai giống hệt máy thứ nhất, hoặc muốn trả lời "máy này khác máy kia chỗ nào". Nếu bạn tự hỏi "mình có đang tạo việc không?": hãy làm vì <em>câu chuyện bạn kể được</em> và vì <em>dự án xuyên suốt</em> của khoá (LabFlow), đừng làm vì sợ thiếu công cụ.</p>

<h3>Luyện câu trả lời của chính bạn</h3>
<p>Viết đáp án bằng lời của bạn vào tệp <code>tra-loi.md</code> — mỗi câu một mục bắt đầu bằng <code>## Câu 1</code>, <code>## Câu 2</code>, <code>## Câu 4</code>. Rồi dùng script sau, một <strong>mô phỏng người chấm</strong>: nó chỉ tìm từ khoá trong tệp của bạn và báo ý nào bạn chưa nhắc. Nó <em>không</em> phải người phỏng vấn thật, không hiểu câu chữ — bạn nói "ứng với" thay vì "ánh xạ" thì nó không biết đó là cùng ý, nên đọc "thiếu" như gợi ý chứ không phải điểm số.</p>
<pre><code class="language-javascript">// MÔ PHỎNG người chấm: đọc tra-loi.md của bạn và đếm xem đã nhắc đủ các ý trong đáp án mẫu chưa.
// KHÔNG phải người phỏng vấn thật — chỉ tìm từ khoá, không hiểu câu chữ.
import fs from 'node:fs';

// Không dùng cờ /i: chữ ngắn như "CI" hay "S3" sẽ khớp nhầm bên trong từ khác (vd. "ci" trong "quyết"). Chữ hoa/thường viết bằng [Xx].
const tieuChi = {
  'Câu 1 — State lưu ở đâu và vì sao': [
    ['ánh xạ code ↔ tài nguyên thật', /[Áá]nh xạ|&#92;b[Mm]ap(ping)?&#92;b|tương ứng/],
    ['không có state thì tạo trùng', /tạo (lại|trùng|mới)|to add|&#92;bcreate&#92;b/],
    ['chứa bí mật dạng rõ', /bí mật|&#92;b[Ss]ecret|nhạy cảm|dạng rõ|plaintext/],
    ['để từ xa (S3/HCP)', /từ xa|&#92;b[Rr]emote|&#92;bS3&#92;b|&#92;bHCP&#92;b|backend/],
    ['có khoá state', /[Kk]hoá|&#92;b[Ll]ock/],
  ],
  'Câu 2 — Hai người apply cùng lúc': [
    ['khoá state', /[Kk]hoá|&#92;b[Ll]ock/],
    ['người sau bị chặn hoặc chờ', /chặn|chờ|từ chối|lock-timeout|Error acquiring/],
    ['khoá cần backend hỗ trợ', /&#92;b[Bb]ackend|&#92;bS3&#92;b|DynamoDB|use_lockfile|từ xa/],
    ['-lock=false và force-unlock là đồ nguy hiểm', /lock=false|force-unlock/],
    ['đường apply duy nhất qua CI', /&#92;bCI&#92;b|&#92;b[Pp]ipeline|hàng đợi|một đường/],
  ],
  'Câu 4 — Kể một lần plan cứu bạn': [
    ['bối cảnh (tình huống)', /[Tt]ình huống|[Bb]ối cảnh|[Hh]ôm đó|[Ll]úc đó/],
    ['plan đã hiện gì', /&#92;b[Pp]lan&#92;b/],
    ['dòng nguy hiểm (destroy/replace)', /[Dd]estroy|[Rr]eplace|thay thế|xoá|must be replaced/],
    ['bạn đã làm gì', /sửa|đổi|chuyển|for_each|moved/],
    ['bài học / quy trình mới', /[Bb]ài học|[Tt]ừ đó|[Qq]uy trình|&#92;b[Rr]eview&#92;b|&#92;bCI&#92;b/],
  ],
};

const file = process.argv[2] ?? 'tra-loi.md';
const text = fs.readFileSync(file, 'utf8');
const phan = text.split(/^## /m).slice(1);
console.log('MÔ PHỎNG (không phải người phỏng vấn thật) — chỉ tìm từ khoá trong ' + file);
for (const [tieuDe, ds] of Object.entries(tieuChi)) {
  const so = tieuDe.split(' — ')[0];
  const noiDung = phan.find((p) =&gt; p.startsWith(so)) ?? '';
  const thieu = ds.filter(([, re]) =&gt; !re.test(noiDung)).map(([ten]) =&gt; ten);
  console.log(&#96;&#92;n&#36;{tieuDe}: &#36;{ds.length - thieu.length}/&#36;{ds.length}&#96;);
  if (!noiDung) console.log('  (chưa có mục "## ' + so + '" trong tệp)');
  for (const t of thieu) console.log('  thiếu: ' + t);
}</code></pre>
<pre><code class="language-bash">node 03-cham-cau-tra-loi.mjs tra-loi.md</code></pre>
<p>Dùng tệp mẫu ngắn này (cố ý để thiếu vài ý) làm <code>tra-loi.md</code> để thấy đúng đầu ra bên dưới:</p>
<pre><code class="language-text">## Câu 1
State là sổ ánh xạ: tài nguyên nào trong code ứng với tài nguyên thật nào. Terraform đọc nó để biết cái gì đã có. Mất state là nó tưởng chưa tạo gì và tạo lại. State có thể chứa mật khẩu dạng rõ, nên em để ở S3 chứ không commit vào Git.

## Câu 2
Terraform khoá state khi apply. Người thứ hai chạy lúc đó sẽ bị chặn với lỗi Error acquiring the state lock. Em chỉ dùng force-unlock khi chắc chắn lượt kia đã chết.

## Câu 4
Hôm đó em xoá một bản ghi đầu danh sách. Plan hiện hai dòng must be replaced và một dòng will be destroyed, tổng kết 3 to destroy. Em đổi count sang for_each rồi plan lại chỉ còn một destroy.</code></pre>
<p>Đầu ra:</p>
<div class="out">MÔ PHỎNG (không phải người phỏng vấn thật) — chỉ tìm từ khoá trong tra-loi.md

Câu 1 — State lưu ở đâu và vì sao: 4/5
  thiếu: có khoá state

Câu 2 — Hai người apply cùng lúc: 3/5
  thiếu: khoá cần backend hỗ trợ
  thiếu: đường apply duy nhất qua CI

Câu 4 — Kể một lần plan cứu bạn: 4/5
  thiếu: bài học / quy trình mới</div>
<p>Ba kỹ thuật làm chủ câu trả lời: nói thành tiếng với đồng hồ (30 giây cho đáp án, 60 giây cho câu chuyện), tự hỏi "nếu người hỏi cắt ngang ở đây thì sao", và luôn cất sẵn một dòng output thật như "bằng chứng". Để biết chứng chỉ đo phần nào của những điều này, xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">bài 13.1</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-2-ansible-cert">13.2</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>phong-van</code> theo bài, chạy <code>init</code> và <code>apply</code>. Chạy <code>terraform state list</code> và chụp (hoặc ghi lại) output.</li>
<li>Làm thí nghiệm "mất sổ": <code>terraform plan -state=khong-co.tfstate</code>. Ghi lại dòng <code>Plan: … to add</code> và nói thành tiếng một câu: "vì sao nó đòi tạo lại".</li>
<li>Làm thí nghiệm khoá với thư mục <code>dua</code> (hai cửa sổ), rồi làm lại trong <code>dua-khong-khoa</code> với <code>-lock=false</code>. Ghi lại: lỗi nào hiện ở thí nghiệm đầu, và <code>terraform state list</code> thiếu gì ở thí nghiệm sau.</li>
<li>Viết đáp án cho Câu 1, 2 và 4 vào <code>tra-loi.md</code>, chạy script chấm, bổ sung đến khi mỗi câu đủ 5/5. Câu 4 phải kể bằng một dòng output thật của bạn.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được Câu 2 trong 30 giây mà không nhìn bài, và nêu đúng hai thứ: tên lỗi khi bị chặn (<code>Error acquiring the state lock</code>) và hậu quả khi tắt khoá (state thiếu tài nguyên đã tạo thật).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">state (sổ trạng thái)</span><span class="v">Tệp JSON Terraform dùng để nhớ tài nguyên nào trong code ứng với tài nguyên thật nào.</span></div>
<div class="kv"><span class="k">state lock (khoá state)</span><span class="v">Cơ chế để một lúc chỉ một lượt plan/apply được ghi state.</span></div>
<div class="kv"><span class="k">lost update (mất cập nhật)</span><span class="v">Khi hai bên ghi cùng một nơi và bên ghi sau ghi đè phần của bên trước.</span></div>
<div class="kv"><span class="k">drift (lệch cấu hình)</span><span class="v">Hạ tầng thật đã khác code/state vì ai đó sửa ngoài quy trình.</span></div>
<div class="kv"><span class="k">import (nhập)</span><span class="v">Ghi một tài nguyên có sẵn vào state để Terraform bắt đầu quản lý nó.</span></div>
<div class="kv"><span class="k">idempotent (chạy lại không đổi)</span><span class="v">Chạy một lần hay nhiều lần đều ra cùng một kết quả cuối.</span></div>
<div class="kv"><span class="k">create_before_destroy (tạo trước, huỷ sau)</span><span class="v">Quy tắc lifecycle đảo thứ tự khi thay thế tài nguyên.</span></div>
<div class="kv"><span class="k">STAR</span><span class="v">Khung kể chuyện: Situation, Task, Action, Result.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phỏng vấn IaC đo xem bạn đã tự thấy máy hành xử ra sao; câu trả lời tốt có bốn bước: gọi tên, cơ chế, rủi ro, bằng chứng.</li>
<li>State là trí nhớ của Terraform (ánh xạ code ↔ tài nguyên thật), không phải cấu hình, không phải bản sao lưu; <code>sensitive = true</code> che màn hình chứ không mã hoá state.</li>
<li>Hai người apply cùng lúc: khoá chặn người sau; tắt khoá bằng <code>-lock=false</code> làm mất cập nhật và state quên tài nguyên đã tạo thật.</li>
<li>Terraform cấp phát và nhớ bằng state; Ansible cấu hình bên trong máy và kiểm lại máy mỗi task; Packer đóng image.</li>
<li><code>plan</code> là phanh tay: <code>count</code> lệch chỉ số hiện thành "must be replaced" trước khi gây hại; <code>-detailed-exitcode</code> cho CI mã 0 hoặc 2.</li>
<li>Import đăng ký tài nguyên có sẵn vào state, drift là lệch do sửa tay; không downtime đến từ thứ tự (<code>create_before_destroy</code>) cộng kiểm sức khoẻ cộng chuyển lưu lượng.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Trang chính thức về state là gì, vì sao có và lưu thế nào.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/locking" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform — State locking</span><span class="lc-sub">Khoá hoạt động ra sao, cờ -lock-timeout và force-unlock.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">Khối import, các đối số và cách plan báo kết quả.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/tutorials/state/resource-drift" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Tutorial — Manage resource drift</span><span class="lc-sub">Phát hiện và xử lý drift từng bước với plan refresh-only.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle arguments</span><span class="lc-sub">create_before_destroy, prevent_destroy, ignore_changes và giới hạn của chúng.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/getting_started/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Ansible — Getting started</span><span class="lc-sub">Ansible là gì và khác công cụ cấp phát ở đâu.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.4 — Terraform Associate objectives mapped to this course|||13.4 — Đối chiếu đề cương Terraform Associate với khoá này",
      slug: "iac-13-4-doi-chieu-associate",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt 37 mục tiêu con của đề Terraform Associate (004, đọc từ trang HashiCorp ngày 09/12/2026) cạnh từng bài của khoá, chỉ ra phần khoá dạy ít (HCP Terraform, hàm, điều kiện tuỳ chỉnh) và chia kế hoạch ôn 14 ngày theo chỗ hổng của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.4 · Interviews and certifications</span>
<h2>Mapping the Terraform Associate objectives to this course: what you have learned, what is still thin, and two weeks to fill it</h2>
<p class="lead">Lesson 13.1 gave you the map of the eight exam areas. This lesson goes one level finer: it sets the <strong>37 sub-objectives</strong> of the Terraform Associate (004) exam next to each lesson of the course, shows which ones the course teaches deeply, which partly, and which you must mostly read yourself, then splits two weeks of revision around your own gaps. By the end you have a machine-checked mapping table, a real lab for the exam topics the course covers thinly, and a 14-day plan.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or newer (the authoring machine used 1.5.7), Node 22+ for the self-scoring part, and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">lesson 13.1</a>. This lesson does not re-teach each command; it answers "what should I revise first?".</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics on AWS</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State: S3 backend, locking and drift</a>: the <code>init → plan → apply → destroy</code> cycle, variables, modules and state. This course goes deeper in chapters 2–6; the present lesson only <em>maps</em> them to the exam instead of re-teaching them.</p></div>

<h3>Reading the latest official objectives: where and what</h3>
<p>The "exam objectives" are the list of things HashiCorp says you must be able to do. It is the <em>only</em> trustworthy statement of the exam scope; every "objective ↔ lesson" table written by anyone else (this one included) is just a translation into a course. On <strong>09/12/2026</strong> I read, then reopened once more to check each figure, three official pages (what follows is as I read them that day; HashiCorp may have changed them since):</p>
<ul>
<li><a href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">The Infrastructure Automation certifications overview</a>: lists the certifications with the "product version tested".</li>
<li><a href="https://developer.hashicorp.com/certifications/terraform-associate" target="_blank" rel="noopener">The Terraform Associate page</a>: exam code, format, duration, fee, validity, and the objectives list.</li>
<li><a href="https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004" target="_blank" rel="noopener">Exam Content List — Terraform Associate 004</a>: the same objectives, plus the "what changed since 003" section.</li>
</ul>
<p>What they say: the <strong>Terraform Associate (004)</strong> exam tests <strong>Terraform 1.12</strong>, is multiple choice, taken online with a proctor, lasts 1 hour, costs USD 70.50 plus local taxes and fees, is valid for 2 years, and is in English. It has <strong>8 objective groups and 37 sub-objectives</strong> (3+4+7+8+4+4+3+4; add them yourself). The review page also says the exam includes HCP Terraform content and has a "Four new topics" section (<em>new since 003</em>): the <code>depends_on</code> and <code>create_before_destroy</code> lifecycle rules (label attached to 4f), custom conditions (4g), ephemeral values and write-only arguments (label attached to 4h), and HCP Terraform workspaces and projects (8c). All three pages agree on Terraform 1.12; the fee and validity appear only on the Terraform Associate page (the overview page gives just "hour-long multiple-choice exam" and the version).</p>
<p><strong>What the pages do NOT say</strong> (so this lesson does not guess): the number of questions, the passing score, the weight of each group, the last-updated date, the retirement date of 003. The authoring machine has Terraform 1.5.7, the exam targets 1.12, and the current release at reading time was 1.17.3 (HashiCorp's checkpoint, read on 08/12/2026), so some exam topics cannot run on the authoring machine; the lesson says which.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the "new topic" label does not match the objective's wording.</strong> The wording of objective 4h (identical on both pages) is "Understand best practices for managing sensitive data, including secrets management with Vault" (Vault here means <strong>HashiCorp Vault</strong>, not the Ansible Vault of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">lesson 8.2</a>); it does not mention ephemeral. But the review page's "Four new topics" section attaches 4h to "Ephemeral values and write-only arguments". Likewise 4f is worded "Define resource dependencies in configuration" while the new-topic label is "depends_on and create_before_destroy lifecycle rules". So do not pick one reading: revise <em>both</em> (sensitive values in state, Vault, ephemeral/write-only) and reopen the page before the exam date.</p></div>

<h3>How to read one objective</h3>
<p>Every objective starts with a verb. A study hint (my reading, not a HashiCorp rule): <em>Explain / Describe</em> lean toward understanding a concept, such as "what is state locking"; <em>Use / Write / Configure / Manage / Apply</em> lean toward behaviour, such as "what happens when I type this command". The second group can run on your machine, so that is the group to <strong>type yourself</strong> rather than just read.</p>
<p>Analogy: the objectives are a health-check form before starting a job. Each line asks "can you do this yet?". The table below is that form, with one extra column: "which lesson of the course taught you this".</p>

<h3>Objectives ↔ lessons table</h3>
<p>The three levels in the "Level" column: <strong>Deep</strong> = the course has a main lesson and runs it for real; <strong>Partial</strong> = taught or mentioned but the exam asks more widely, or that part cannot run on the authoring machine, so you must add to it; <strong>Thin</strong> = the course barely teaches it and you must read it yourself. "Deep" is counted by main lesson plus a real run, even when only one lesson does it (7c: one lesson in chapter 13, lesson 13.1, runs <code>TF_LOG</code> for real). An objective where the course only teaches how to write it and there is no evidence of coverage of what the exam asks is rated "Partial" (4g). This is the <em>author's judgement</em>, not an official HashiCorp mapping. Lesson numbers like "2.4" link to the matching lesson of the course.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · IaC with Terraform (3 objectives)</span><span class="lz-v">All 3 Deep — lessons 1.1, 1.3, 2.3</span></div>
<div class="lz-layer"><span class="lz-k">2 · Fundamentals: providers, state (4)</span><span class="lz-v">All 4 Deep — lessons 2.3, 4.1</span></div>
<div class="lz-layer"><span class="lz-k">3 · Core workflow (7)</span><span class="lz-v">All 7 Deep — lessons 2.2, 2.4</span></div>
<div class="lz-layer"><span class="lz-k">4 · Writing configuration (8)</span><span class="lz-v">4 Deep, 4 Partial (4d complex types, 4e functions, 4g custom conditions, 4h sensitive data)</span></div>
<div class="lz-layer"><span class="lz-k">5 · Modules (4)</span><span class="lz-v">All 4 Deep — lessons 5.1, 5.2</span></div>
<div class="lz-layer"><span class="lz-k">6 · State management (4)</span><span class="lz-v">All 4 Deep — lessons 4.1, 4.2, 6.2</span></div>
<div class="lz-layer"><span class="lz-k">7 · Maintaining infrastructure (3)</span><span class="lz-v">All 3 Deep — lessons 6.1, 4.1; 7c (verbose logging) has just one lesson, 13.1, but runs for real</span></div>
<div class="lz-layer"><span class="lz-k">8 · HCP Terraform (4)</span><span class="lz-v">3 Partial, 1 Thin (8c) — the thinnest group of the course</span></div>
</div>
<table><thead><tr><th>ID</th><th>Objective (English name as on the page)</th><th>Level</th><th>Course lessons</th></tr></thead><tbody>
<tr><td><strong>1a</strong></td><td>Explain what IaC is</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1</a></td></tr>
<tr><td><strong>1b</strong></td><td>Describe the advantages of IaC patterns</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">1.4</a></td></tr>
<tr><td><strong>1c</strong></td><td>Terraform: multi-cloud, hybrid cloud, service-agnostic</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>2a</strong></td><td>Install and version Terraform providers</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">6.3</a></td></tr>
<tr><td><strong>2b</strong></td><td>Describe how Terraform uses providers</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>2c</strong></td><td>Configuration using multiple providers</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>2d</strong></td><td>How Terraform uses and manages state</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a></td></tr>
<tr><td><strong>3a</strong></td><td>Describe the Terraform workflow</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3b</strong></td><td>Initialize a working directory</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>3c</strong></td><td>Validate a configuration</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a></td></tr>
<tr><td><strong>3d</strong></td><td>Generate and review an execution plan</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3e</strong></td><td>Apply changes to infrastructure</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3f</strong></td><td>Destroy Terraform-managed infrastructure</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3g</strong></td><td>Formatting and style (fmt)</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a></td></tr>
<tr><td><strong>4a</strong></td><td>resource vs data blocks</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5</a></td></tr>
<tr><td><strong>4b</strong></td><td>Resource attributes and cross-resource references</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a></td></tr>
<tr><td><strong>4c</strong></td><td>Variables and outputs</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a></td></tr>
<tr><td><strong>4d</strong></td><td>Complex types</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a></td></tr>
<tr><td><strong>4e</strong></td><td>Expressions and functions</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a></td></tr>
<tr><td><strong>4f</strong></td><td>Define resource dependencies in configuration</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4</a></td></tr>
<tr><td><strong>4g</strong></td><td>Validate configuration using custom conditions</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a></td></tr>
<tr><td><strong>4h</strong></td><td>Best practices for sensitive data, incl. secrets management with Vault</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a></td></tr>
<tr><td><strong>5a</strong></td><td>How Terraform sources modules</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a></td></tr>
<tr><td><strong>5b</strong></td><td>Variable scope within modules</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a></td></tr>
<tr><td><strong>5c</strong></td><td>Use modules in configuration</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a></td></tr>
<tr><td><strong>5d</strong></td><td>Manage module versions</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a></td></tr>
<tr><td><strong>6a</strong></td><td>Describe the local backend</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a></td></tr>
<tr><td><strong>6b</strong></td><td>Describe state locking</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a></td></tr>
<tr><td><strong>6c</strong></td><td>Configure remote state (backend block)</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a></td></tr>
<tr><td><strong>6d</strong></td><td>Manage resource drift and state</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a></td></tr>
<tr><td><strong>7a</strong></td><td>Import existing infrastructure</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a></td></tr>
<tr><td><strong>7b</strong></td><td>Use the CLI to inspect state</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a></td></tr>
<tr><td><strong>7c</strong></td><td>Verbose logging (TF_LOG)</td><td>Deep</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a></td></tr>
<tr><td><strong>8a</strong></td><td>Use HCP Terraform to create infrastructure</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a></td></tr>
<tr><td><strong>8b</strong></td><td>HCP Terraform collaboration and governance</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a></td></tr>
<tr><td><strong>8c</strong></td><td>HCP Terraform workspaces and projects</td><td>Thin</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3</a></td></tr>
<tr><td><strong>8d</strong></td><td>HCP Terraform integration</td><td>Partial</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a></td></tr>
</tbody></table>
<p>The table lives in the file <code>muc-tieu.mjs</code>; the counts "Deep 29, Partial 7, Thin 1" and the per-group totals in the diagram above come from the program below, which also checks that every lesson slug exists in the course outline (a wrong slug is an error line).</p>
<div class="callout ok"><p><strong>Run 1 — count the table.</strong> The program <code>01-bang-muc-tieu.mjs</code> (it lives in the authoring lane's demo folder, which learners do not have; a mini version you can type is further down) prints 37 rows and then the totals:</p></div>
<div class="out">1a  S  Explain what IaC is                                        1.1
1b  S  Describe the advantages of IaC patterns                    1.1, 1.4
1c  S  Terraform: multi-cloud, hybrid cloud, service-agnostic     1.3, 2.3
…
---
tổng mục tiêu con: 37; S=29 V=7 I=1; slug sai: 0
nhóm 1 IaC with Terraform         S=3 V=0 I=0
nhóm 2 Terraform fundamentals     S=4 V=0 I=0
nhóm 3 Core Terraform workflow    S=7 V=0 I=0
nhóm 4 Terraform configuration    S=4 V=4 I=0
nhóm 5 Terraform modules          S=4 V=0 I=0
nhóm 6 State management           S=4 V=0 I=0
nhóm 7 Maintain infrastructure    S=3 V=0 I=0
nhóm 8 HCP Terraform              S=0 V=3 I=1</div>
<p><strong>Reading the output:</strong> the program prints Vietnamese labels. <code>S</code> = Sâu = Deep, <code>V</code> = Vừa = Partial, <code>I</code> = Ít = Thin; <code>tổng mục tiêu con</code> = total sub-objectives, <code>slug sai</code> = wrong slugs, <code>nhóm</code> = group. So S=29 V=7 I=1 means 29 Deep, 7 Partial, 1 Thin.</p>
<p>Group 8 is where the course is thinnest, because HCP Terraform is a service that needs an account; lessons 11.3 and 4.2 explain the concepts and the <code>cloud</code> block but do not run it. Group 4 has four "Partial" rows: 4d and 4e because the exam asks <em>more widely</em> (more functions, more types) than where the course stops; 4g because the course teaches how to write conditions while the exam also asks when each runs and whether it blocks (output 02 does not measure 4f/4g, so there is no coverage evidence); 4h because the course does not teach HashiCorp Vault.</p>
<h4>Raw evidence: in how many lessons is an objective mentioned</h4>
<p>So that you do not rely only on the author's rating, another program scans the Vietnamese text of 83 lessons outside chapter 13 by keyword (the functions <code>cidrsubnet</code>/<code>merge</code>/<code>lookup</code>…, <code>TF_LOG</code>, <code>HCP Terraform</code>…) and counts lessons that mention it. "Mentioned" does not mean "taught well", but "0 lessons" is certainly a gap:</p>
<div class="out">số bài quét: 83
4d  bài nhắc=32  top: 3-2-vong-lap×17 2-2-hcl×15 2-6-lab×7
4e  bài nhắc=16  top: 8-2-vault×10 3-5-lab×9 5-1-module×5
4h  bài nhắc= 8  top: 4-3-bao-mat×15 8-2-vault×14 3-1-bien×7
6b  bài nhắc=11  top: 4-2-remote×22 11-1-ci×8 11-5-lab×5
7c  bài nhắc= 0  top: —
8a  bài nhắc=13  top: 11-3-atlantis×16 4-2-remote×8 11-5-lab×2
8b  bài nhắc= 2  top: 11-3-atlantis×3 10-4-policy×1
8c  bài nhắc= 2  top: 11-3-atlantis×2 4-2-remote×2
8d  bài nhắc= 2  top: 11-3-atlantis×4 4-2-remote×2</div>
<p>Two lines worth reading: <code>7c</code> has 0 lessons mentioning <code>TF_LOG</code> outside chapter 13 (so verbose logging lives in just one lesson, 13.1; it is still rated "Deep" because that lesson runs it for real, but if you skip chapter 13 this objective becomes a gap), and <code>8b</code>, <code>8c</code>, <code>8d</code> are mentioned in only 2 lessons. The count for <code>4e</code> is inflated by lesson 8.2 (Ansible Vault) because keywords like <code>merge(</code>/<code>lookup(</code> also appear in Ansible; do not read it as "the course teaches Terraform functions in 16 lessons".</p>

<h3>Exam topics the course teaches thinly</h3>
<p>Five gaps come out of the table. Each has its own way to fill it:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HCP Terraform (8a–8d)</div><div class="lz-nsub">The course explains it in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, but the authoring machine has no account so nothing ran for real. Fill it by: creating an account, <code>terraform login</code>, one workspace, one run; read the docs on projects, policy and VCS integration.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Complex types and functions (4d, 4e)</div><div class="lz-nsub">The course teaches list/map/object (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>) and loops (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a>) but does not walk the whole function catalogue. Fill it with <code>terraform console</code> (lab below).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Custom conditions: when each is checked (4g)</div><div class="lz-nsub">The course teaches how to write them (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>); the exam likes to ask <em>when</em> each kind runs and whether it blocks apply, and no measurement shows the course covers that (so 4g is rated Partial). Fill it by running all four kinds for real (lab below).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Secrets: HashiCorp Vault, ephemeral, write-only (4h)</div><div class="lz-nsub">The course teaches <code>sensitive</code> and secrets sitting in plain text in state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>) but not HashiCorp Vault. Ephemeral/write-only belong to a Terraform newer than the authoring machine, so they cannot be run here; read the docs.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Verbose logging (7c) and the local backend (6a)</div><div class="lz-nsub"><code>TF_LOG</code> appears in just one lesson, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a>, but runs for real there. The local backend (the <code>terraform.tfstate</code> file and its <code>.backup</code> copy) is in the lab below.</div></div></div>
</div>
<p><strong>The exam is on 1.12, the course runs 1.5.7: which feature starts in which version.</strong> Only versions I checked are listed; for the rest I do not guess — check the changelog before you study them:</p>
<table><thead><tr><th>Feature</th><th>Starts in</th><th>Runs on the authoring machine (1.5.7)?</th></tr></thead><tbody>
<tr><td><code>import</code> block</td><td>1.5 (checked)</td><td>Yes</td></tr>
<tr><td><code>check</code> block</td><td>1.5 (checked; used in the lab below)</td><td>Yes</td></tr>
<tr><td><code>terraform test</code></td><td>1.6 (checked)</td><td>No</td></tr>
<tr><td><code>removed</code> block</td><td>1.7 (checked)</td><td>No</td></tr>
<tr><td>ephemeral values, write-only arguments</td><td>after 1.5.7 — check the changelog</td><td>No</td></tr>
<tr><td>any other feature newer than 1.5.7</td><td>check the changelog</td><td>Unknown</td></tr>
</tbody></table>

<h3>Step-by-step run: fill four gaps with real Terraform</h3>
<p>Every command below uses only the built-in <code>terraform_data</code> resource, so no network and no account are needed. Create the folder <code>iac-lab/doi-chieu</code> and put the following <code>main.tf</code> in it (it stands in for a LabFlow configuration: a list of service ports, a few variables, and four kinds of condition). The file passed <code>terraform fmt -check</code> and <code>validate</code> on the authoring machine.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "env" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env phải là dev hoặc prod."
  }
}

variable "ports" {
  type = list(object({
    name  = string
    port  = number
    proto = optional(string, "tcp")
  }))
  default = [
    { name = "http", port = 80 },
    { name = "dns", port = 53, proto = "udp" },
  ]
}

variable "ttl" {
  type    = number
  default = 300
}

locals {
  tags      = merge({ app = "labflow" }, { env = var.env })
  subnet    = cidrsubnet("10.0.0.0/16", 8, 2)
  ten_cong  = [for p in var.ports : "&#36;{p.name}/&#36;{p.proto}"]
  ten_gop   = join(",", local.ten_cong)
  dau_tien  = coalesce(null, "", "vps-1")
  port_theo = { for p in var.ports : p.name =&gt; p.port }
}

resource "terraform_data" "dich_vu" {
  input = local.ten_gop

  lifecycle {
    precondition {
      condition     = length(var.ports) &gt;= 2
      error_message = "Cần ít nhất hai cổng."
    }
    postcondition {
      condition     = length(self.output) &lt; 20
      error_message = "Chuỗi cổng quá dài (&gt;= 20 ký tự)."
    }
  }
}

check "ttl_du_lon" {
  assert {
    condition     = var.ttl &gt;= 60
    error_message = "ttl dưới 60 giây — DNS sẽ bị hỏi lại quá dày."
  }
}

output "tags" {
  value = local.tags
}</code></pre>
<p>Quick read: the variable <code>ports</code> is a <em>list of objects</em> with an <em>optional</em> field <code>proto</code> whose default is <code>"tcp"</code> (complex types, objective 4d). The <code>locals</code> block uses four functions (<code>merge</code>, <code>cidrsubnet</code>, <code>join</code>, <code>coalesce</code>) and two <code>for</code> expressions (objective 4e). The four condition kinds (objective 4g): <code>validation</code> inside a variable, <code>precondition</code> and <code>postcondition</code> inside a resource's <code>lifecycle</code>, and the <code>check</code> block (available since Terraform 1.5).</p>
<div class="out">$ terraform init -no-color

Initializing the backend...

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
[mã thoát: 0]

$ terraform validate -no-color
Success! The configuration is valid.

[mã thoát: 0]</div>

<h4>Step 1 — Complex types and functions with <code>terraform console</code></h4>
<p><code>terraform console</code> is a place to try expressions without touching infrastructure. Run <code>terraform init</code> first (no network needed, since only the built-in provider is used; its output is above) — the console needs an initialised folder. Then type them one at a time; I use <code>echo … |</code> so the lesson can record them, but you can open the console and type directly.</p>
<pre><code class="language-bash">terraform init
echo 'local.subnet' | terraform console -var env=dev
echo 'local.ten_cong' | terraform console -var env=dev
echo 'local.port_theo' | terraform console -var env=dev
echo 'local.dau_tien' | terraform console -var env=dev
echo 'lookup(local.port_theo, "ssh", 22)' | terraform console -var env=dev
echo 'toset(["a", "b", "a"])' | terraform console -var env=dev</code></pre>
<div class="out">$ echo 'local.subnet' | terraform console -no-color -var env=dev
"10.0.2.0/24"
$ echo 'local.ten_cong' | terraform console -no-color -var env=dev
[
  "http/tcp",
  "dns/udp",
]
$ echo 'local.port_theo' | terraform console -no-color -var env=dev
{
  "dns" = 53
  "http" = 80
}
$ echo 'local.dau_tien' | terraform console -no-color -var env=dev
"vps-1"
$ echo 'lookup(local.port_theo, "ssh", 22)' | terraform console -no-color -var env=dev
22
$ echo 'toset(["a", "b", "a"])' | terraform console -no-color -var env=dev
toset([
  "a",
  "b",
])</div>
<p>Reading the results: <code>cidrsubnet("10.0.0.0/16", 8, 2)</code> adds 8 bits to the /16 network and takes slot number 2, giving <code>10.0.2.0/24</code>. <code>coalesce(null, "", "vps-1")</code> returns the <em>first value that is neither null nor empty</em>, here <code>"vps-1"</code>. <code>lookup</code> with a missing key returns the default (22). <code>toset</code> removes duplicates and has <em>no order</em>: <code>"a"</code> appears once. The exam likes exactly this kind of behaviour ("which function returns the first non-empty value?").</p>

<h4>Step 2 — Four conditions, four moments</h4>
<p>The same idea, "check the value is right", comes in four mechanisms that differ in <em>when</em> they run and <em>how hard they block</em>. Run them in order:</p>
<pre><code class="language-bash">terraform plan -var env=staging
terraform plan -var env=dev -var 'ports=[{name="http",port=80}]'
terraform plan -var env=dev -var 'ports=[{name="http-cong-rat-dai",port=80},{name="dns",port=53}]'
terraform plan -var env=dev -var ttl=30</code></pre>
<p><strong>(a) Variable <code>validation</code></strong> — the value <code>staging</code> is not in the allowed list; the plan fails (exit code 1). Version 1.5.7 prints part of a plan before the error; I cut that part with <code>…</code>.</p>
<div class="out">$ terraform plan -no-color -var env=staging
…
Error: Invalid value for variable

  on main.tf line 5:
   5: variable "env" {
    ├────────────────
    │ var.env is "staging"

env phải là dev hoặc prod.

This was checked by the validation rule at main.tf:8,3-13.
[mã thoát: 1]</div>
<p><strong>(b) <code>precondition</code></strong> — checked <em>before</em> the resource is created; one port instead of two, so the plan fails and the message says "var.ports is list of object with 1 element".</p>
<div class="out">$ terraform plan -no-color -var env=dev -var 'ports=[{name="http",port=80}]'
…
Error: Resource precondition failed

  on main.tf line 45, in resource "terraform_data" "dich_vu":
  45:       condition     = length(var.ports) &gt;= 2
    ├────────────────
    │ var.ports is list of object with 1 element

Cần ít nhất hai cổng.
[mã thoát: 1]</div>
<p><strong>(c) <code>postcondition</code></strong> — checked <em>after</em> creation. At plan time <code>self.output</code> is still "known after apply", so the plan <strong>reports no error</strong> (exit code 0) even though the port string is too long:</p>
<div class="out">$ terraform plan -no-color -var env=dev -var 'ports=[{name="http-cong-rat-dai",port=80},{name="dns",port=53}]'
…
      + id     = (known after apply)
      + input  = "http-cong-rat-dai/tcp,dns/tcp"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Only apply catches it. I ran this step in a separate temporary folder so it does not dirty the lab's state. <strong>Do the same on your machine:</strong> run the apply of (c) in a copy (<code>cp -r doi-chieu doi-chieu-c &amp;&amp; cd doi-chieu-c</code>); if you already ran it inside <code>doi-chieu</code>, before Step 3 run <code>terraform destroy -auto-approve -var env=dev</code> or <code>rm -f terraform.tfstate*</code>, otherwise state already holds <code>terraform_data.dich_vu</code> with the old input and Step 3 will not show "1 added" as in the sample output. Look closely: the resource is <em>already created</em> before the error appears, and afterwards <code>state list</code> still shows it in state:</p>
<div class="out">$ terraform apply -auto-approve -no-color -var env=dev -var 'ports=[{name="http-cong-rat-dai",port=80},{name="dns",port=53}]'
…
terraform_data.dich_vu: Creation complete after 0s [id=b9507aa6-f236-b120-1c76-e2b430b56953]

Error: Resource postcondition failed

  on main.tf line 49, in resource "terraform_data" "dich_vu":
  49:       condition     = length(self.output) &lt; 20
    ├────────────────
    │ self.output is "http-cong-rat-dai/tcp,dns/tcp"

Chuỗi cổng quá dài (&gt;= 20 ký tự).
[mã thoát: 1]

$ terraform state list -no-color
terraform_data.dich_vu
[mã thoát: 0]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the plan is green" does not mean every condition passed.</strong> A <code>postcondition</code> that reads a value the plan does not know yet is only checked at apply, and by then the resource is already in state. Exams and interviews like to ask "which condition blocks <em>before</em> creation and which <em>after</em>?". To block early, use <code>validation</code> and <code>precondition</code> on values known from the input.</p></div>
<p><strong>(d) <code>check</code></strong> — only a <em>warning</em>, it does not block: exit code 0 and plan/apply carry on.</p>
<div class="out">$ terraform plan -no-color -var env=dev -var ttl=30
…
Warning: Check block assertion failed

  on main.tf line 57, in check "ttl_du_lon":
  57:     condition     = var.ttl &gt;= 60
    ├────────────────
    │ var.ttl is 30

ttl dưới 60 giây — DNS sẽ bị hỏi lại quá dày.
[mã thoát: 0]</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">When variables load</span><span class="lz-t">validation</span><span class="lz-d">Fails the plan at once, before any resource is touched.</span></div>
<div class="lz-step"><span class="lz-k">Before creation</span><span class="lz-t">precondition</span><span class="lz-d">Fails with an error; the resource has not been created.</span></div>
<div class="lz-step"><span class="lz-k">After creation</span><span class="lz-t">postcondition</span><span class="lz-d">A value unknown at plan time is only caught at apply, with the resource already in state.</span></div>
<div class="lz-step"><span class="lz-k">Every run</span><span class="lz-t">check</span><span class="lz-d">Warning only; the exit code does not change.</span></div>
</div>

<h4>Step 2b — Four sample questions in exam style (a mould for practice exams)</h4>
<p>These are questions <strong>written for this lesson</strong> so you can see how the exam asks; they are not real exam questions (HashiCorp does not publish them). The official page only says the exam is multiple choice; the number of questions and the passing score are not stated. Each question carries an objective ID; cover the "Answer" part, choose, then check.</p>
<div class="callout ok">
<p><strong>Question 1 [4e].</strong> Which function returns the first argument that is neither null nor empty? (A) <code>lookup</code> (B) <code>coalesce</code> (C) <code>concat</code> (D) <code>one</code></p>
<p><strong>Answer: B.</strong> <code>coalesce(null, "", "vps-1")</code> gives <code>"vps-1"</code> (Step 1). <code>lookup</code> reads a key from a map; <code>concat</code> joins lists; <code>one</code> takes the single element of a list/set.</p>
<p><strong>Question 2 [4g].</strong> A <code>postcondition</code> block in a resource's <code>lifecycle</code> reads a value the plan does not know yet (known after apply). When is it checked? (A) when variables load, before the plan (B) before the resource is created (C) after the resource is created, i.e. at apply; a failure makes apply error (D) it only warns and does not change the exit code</p>
<p><strong>Answer: C.</strong> (A) is <code>validation</code>; (B) is <code>precondition</code>; (D) is <code>check</code>. In the lab the resource was already in state when the error appeared.</p>
<p><strong>Question 3 [4g].</strong> A <code>check</code> block has a failing <code>assert</code>. You run <code>terraform plan</code>. What happens? (A) the plan errors, exit code 1 (B) the plan shows a warning and completes, exit code 0 (C) it errors only at apply (D) it is ignored silently</p>
<p><strong>Answer: B.</strong> Lab (d) prints "Warning: Check block assertion failed" with exit code 0. (A) is how <code>validation</code>/<code>precondition</code> behave.</p>
<p><strong>Question 4 [6a, 6b].</strong> The configuration has no <code>backend</code> block. Which is true? (A) state is the file <code>terraform.tfstate</code> in the working directory; state-writing commands lock the file on that machine, and people on other machines cannot see the lock (B) state lives in HCP Terraform by default (C) there is no state until a backend is configured (D) state lives in <code>~/.terraform.d</code></p>
<p><strong>Answer: A.</strong> Step 3 shows the <code>terraform.tfstate</code> file right in the folder. (B) and (C) are wrong because the local backend is the default; (D) is the plugin/CLI config folder, not state.</p>
</div>
<p><strong>A mould for writing your own questions</strong> (use it on days 11–13): one line with the <em>objective ID</em>; a question that opens with a situation ("You run command X and…") or "which function/block/command…"; four options, the three wrong ones taken from real confusions (such as <code>validation</code> ↔ <code>precondition</code>); the answer plus one line "why the other three are wrong". After writing, run the commands on your machine to check the answer.</p>

<h4>Step 3 — The local backend: where state lives when you configure nothing</h4>
<p>The configuration above has no <code>backend</code> block, so Terraform uses the <strong>local backend</strong> (objective 6a): state is a file <code>terraform.tfstate</code> right in the working directory. Apply once and look at the folder; apply a second time (changing <code>env</code>) and look again. Start from a folder with no state: if you already applied (c) here, clear the state first (<code>terraform destroy -auto-approve -var env=dev</code> or <code>rm -f terraform.tfstate*</code>) or do Step 3 in a clean copy.</p>
<pre><code class="language-bash">terraform apply -auto-approve -var env=dev
ls -1
terraform apply -auto-approve -var env=prod
ls -1
terraform state list</code></pre>
<div class="out">$ ls -1
main.tf
terraform.tfstate

$ ls -1
main.tf
terraform.tfstate
terraform.tfstate.backup

$ terraform state list -no-color
terraform_data.dich_vu</div>
<p>After the second apply <code>terraform.tfstate.backup</code> appears: the state of the previous run, so you can go back after a slip. So the question "what does a remote backend add over the local one?" has a visible answer: the state file sits on <em>one</em> machine (not shareable), and its lock <strong>only works on that machine</strong>: state-writing commands (<code>apply</code>…) lock the file while they run, so two commands on the same machine do not overwrite each other, but someone on another machine cannot see that lock; a lock <em>shared</em> by the whole team exists only with a remote backend. Those two points are why <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a> moves to a remote backend.</p>
<p>The second apply shows one more thing: changing only <code>env</code> inside <code>tags</code> (an output) gives "0 added, 0 changed, 0 destroyed" — no resource was touched, only the output changed.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no HCP Terraform account, no Vault, and Terraform 1.5.7 has no ephemeral/write-only) — on your machine you should do:</strong> (1) create an HCP Terraform account, add the <code>cloud</code> block from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>, <code>terraform login</code>, <code>terraform init</code>, one run; (2) with a newer Terraform, try an <code>ephemeral</code> variable and check whether it appears in state; (3) read the page on <em>secrets management with Vault</em> in the Terraform docs. <strong>Done when:</strong> you can explain in your own words the difference between <code>sensitive</code> (hidden from the screen, still plain in state — see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>) and a temporary value that never enters state.</p></div>

<h3>The two-week revision plan</h3>
<p>The idea: do not revise all 37 objectives evenly. Revise by <strong>your own gaps</strong>: an objective the course teaches thinly <em>and</em> you feel weak on goes first. The program <code>04-ke-hoach.mjs</code> scores priority = level weight (Deep 1, Partial 2, Thin 3) × (3 − self-rating), where the self-rating 0–3 is yours (0 never heard of it, 1 heard but never did it, 2 can do it, 3 can explain it to someone else). The self-ratings below are an <strong>example set by the lesson</strong>, not anyone's measurement; the assumption is 14 days × 90 minutes = 21 hours:</p>
<div class="out">ngân sách: 14 ngày × 90 phút = 21 giờ
--- 8 mục ưu tiên cao nhất (điểm = trọng số mức × (3 − tự đánh giá)) ---
8c  điểm=9  mức=I  HCP Terraform workspaces and projects
8b  điểm=6  mức=V  HCP Terraform collaboration and governance
8d  điểm=6  mức=V  HCP Terraform integration
4d  điểm=4  mức=V  Complex types
4e  điểm=4  mức=V  Expressions and functions
4h  điểm=4  mức=V  Best practices for sensitive data, incl. secrets management with Vault
8a  điểm=4  mức=V  Use HCP Terraform to create infrastructure
4g  điểm=2  mức=V  Validate configuration using custom conditions
--- chia 21 giờ theo tổng điểm từng nhóm (làm tròn xuống 0,5 giờ) ---
nhóm 1 IaC with Terraform         điểm= 2  ≈ 0.5 giờ
nhóm 2 Terraform fundamentals     điểm= 4  ≈ 1.0 giờ
nhóm 3 Core Terraform workflow    điểm= 7  ≈ 2.0 giờ
nhóm 4 Terraform configuration    điểm=18  ≈ 5.5 giờ
nhóm 5 Terraform modules          điểm= 4  ≈ 1.0 giờ
nhóm 6 State management           điểm= 3  ≈ 0.5 giờ
nhóm 7 Maintain infrastructure    điểm= 4  ≈ 1.0 giờ
nhóm 8 HCP Terraform              điểm=25  ≈ 7.5 giờ</div>
<p><strong>Reading the output:</strong> <code>ngân sách</code> = budget, <code>ngày</code> = days, <code>phút</code> = minutes, <code>giờ</code> = hours, <code>điểm</code> = score, <code>mức</code> = level (S/V/I as above; the letter after <code>mức=</code> is the level), <code>nhóm</code> = group, <code>chia 21 giờ theo tổng điểm từng nhóm</code> = split 21 hours by each group's total score, <code>làm tròn xuống 0,5 giờ</code> = rounded down to 0.5 hour. The same decoding applies to the mini program's output below (<code>ôn trước</code> = revise first).</p>
<p>The groups add up to 19 hours after rounding down; the spare two hours go to practice exams. With the example data, group 8 (HCP Terraform) and group 4 eat most of the hours, as the mapping table predicted. Your data will give a different order; that is the point.</p>
<p>A mini version for you to <strong>type yourself</strong> (5 data rows, same formula), save it as <code>mini.mjs</code> and run <code>node mini.mjs</code>:</p>
<pre><code class="language-javascript">// Bản mini người học gõ lại được: mỗi dòng là [mã mục tiêu, tên, mức khoá dạy (1 sâu, 2 vừa, 3 ít), điểm tự đánh giá 0-3]
const rows = [
  ['3d', 'Generate and review a plan', 1, 3],
  ['4e', 'Expressions and functions', 2, 1],
  ['6b', 'Describe state locking', 1, 2],
  ['7c', 'Verbose logging (TF_LOG)', 1, 0],
  ['8c', 'HCP Terraform workspaces and projects', 3, 0],
];
const diem = rows.map(([id, ten, muc, tdg]) =&gt; ({ id, ten, p: muc * (3 - tdg) }));
diem.sort((a, b) =&gt; b.p - a.p);
for (const x of diem) console.log(&#96;&#36;{x.id}  điểm=&#36;{x.p}  &#36;{x.ten}&#96;);
console.log(&#96;ôn trước: &#36;{diem[0].id}&#96;);</code></pre>
<div class="out">8c  điểm=9  HCP Terraform workspaces and projects
4e  điểm=4  Expressions and functions
7c  điểm=3  Verbose logging (TF_LOG)
6b  điểm=1  Describe state locking
3d  điểm=0  Generate and review a plan
ôn trước: 8c</div>
<p>From that priority list, the 14-day schedule. 90 minutes a day is an <em>assumption</em>; if you study all day at university, spread it over 3–4 weeks rather than cramming.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Day 1</span><span class="lz-t">Score yourself</span><span class="lz-d">Reread the three official pages, rate all 37 objectives, run the priority program.</span></div>
<div class="lz-step"><span class="lz-k">Days 2–7</span><span class="lz-t">Fill gaps</span><span class="lz-d">HCP Terraform, types and functions, conditions, secrets, logging — Thin and Partial first.</span></div>
<div class="lz-step"><span class="lz-k">Days 8–10</span><span class="lz-t">Revise Deep ones</span><span class="lz-d">Providers, workflow, modules, state, import — retype the labs, do not only read.</span></div>
<div class="lz-step"><span class="lz-k">Days 11–13</span><span class="lz-t">Practice exams</span><span class="lz-d">One timed hour, copy down wrong answers, go back to the matching objective.</span></div>
<div class="lz-step"><span class="lz-k">Day 14</span><span class="lz-t">Rest + check</span><span class="lz-d">Reopen the official pages to see what changed; book the exam.</span></div>
</div>
<table><thead><tr><th>Day</th><th>Work</th><th>Lesson / document</th><th>Done when</th></tr></thead><tbody>
<tr><td>1</td><td>Read the 3 official pages; fill <code>tu-danh-gia.json</code>; run the priorities</td><td>This lesson, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a></td><td>You have your own list of 8 priority objectives</td></tr>
<tr><td>2</td><td>HCP Terraform: workspace, run, speculative plan; what a project is</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, HCP docs</td><td>Write 5 lines "workspace vs project" from the docs without looking</td></tr>
<tr><td>3</td><td>HCP: account, <code>terraform login</code>, <code>cloud</code> block, one run; policy and integrations</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a></td><td>You see the run in the Runs tab</td></tr>
<tr><td>4</td><td>Complex types + functions in the console</td><td>Lab step 1; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a></td><td>Predict 5 expressions correctly before running them</td></tr>
<tr><td>5</td><td>The four conditions; <code>depends_on</code>, <code>create_before_destroy</code></td><td>Lab step 2; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4</a></td><td>Build the "checked when, blocks or not" table without looking</td></tr>
<tr><td>6</td><td>Sensitive data, Vault, ephemeral; <code>TF_LOG</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>, 13.1</td><td>Say why <code>sensitive</code> does not encrypt state</td></tr>
<tr><td>7</td><td>Light rest: rerun the lab of lesson 13.1 from the start</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a></td><td>Every command of the lab 13.1 gives the sample result</td></tr>
<tr><td>8</td><td>Providers and workflow</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-7-quiz">chapter 2 quiz</a></td><td>Quiz ≥ 7/8</td></tr>
<tr><td>9</td><td>Modules and remote state</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-6-quiz">chapter 5 quiz</a></td><td>Explain variable scope in a module</td></tr>
<tr><td>10</td><td>Drift, import, state CLI</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-5-quiz">chapter 6 quiz</a></td><td>Import one object into state and get an empty plan</td></tr>
<tr><td>11</td><td>Practice exam 1: one timed hour, questions you write from the 37 objectives using the Step 2b mould + chapter 3–4 quizzes</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-6-quiz">3.6</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-6-quiz">4.6</a></td><td>Every wrong answer is tagged with an objective ID</td></tr>
<tr><td>12</td><td>Fix day 11's mistakes, retype the related parts</td><td>By objective ID</td><td>No objective left with priority score ≥ 6</td></tr>
<tr><td>13</td><td>Practice exam 2; reread the three official pages</td><td>Official pages</td><td>You know whether code/version/fee changed</td></tr>
<tr><td>14</td><td>Rest; check online-proctoring requirements; book</td><td>HashiCorp registration page</td><td>The exam slot is in your calendar</td></tr>
</tbody></table>
<p>Because the exam does not publish the number of questions or the passing score, a "practice exam" here is a question set <em>you write yourself</em> from the 37 objectives plus the course's chapter quizzes; do not treat its score as a prediction of the real one.</p>

<h3>How it works at a company</h3>
<p>On an outsourcing project, an intern DevOps's first week is rarely "write Terraform from a blank page". It is usually <strong>taking over</strong> a Terraform or Ansible repository someone else wrote, reading a pull request's <code>plan</code>, and asking the mentor "where does this repo's state live, and who may apply". A certificate does not replace those tasks, but the mapping table gives you the vocabulary to ask correctly: which backend (6a–6c), are modules pinned (5d), is there a custom condition stopping bad input (4g), where does apply run — CI, Atlantis or HCP Terraform (group 8). Every infrastructure change goes through a PR with the plan attached; state is remote with locking, encryption and narrow read access (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>).</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern) "You have two weeks to prepare for Terraform Associate. How do you revise?"</strong> Model answer: "I read the official objectives, score the 37 items from 0 to 3, revise first what I am weak on and what the course teaches thinly, like HCP Terraform, and I retype the commands instead of only reading." Follow-up: <em>why not revise evenly?</em> — time is limited and items I can already do gain least from extra hours. Common mistake: "I memorise exam dumps from the internet" — the exam changes version and numbering.</p>
<p><strong>2. (Fresher) "How do <code>validation</code>, <code>precondition</code>, <code>postcondition</code> and <code>check</code> differ?"</strong> Model answer: four moments and strengths as in the diagram above; only <code>check</code> does not block. Follow-up: <em>why is a postcondition not caught at plan time?</em> — the value is still "known after apply". Common mistake: thinking a green plan means every condition passed.</p>
<p><strong>3. (1–2 years) "The plan succeeds but apply fails — why?"</strong> Model answer: a value only known after creation (postcondition), a provider/permission error, a service quota, dependency ordering; after the failure, resources already created are in state, so a new plan shows only what is missing. Follow-up: <em>how do you tell what is already in state?</em> — <code>terraform state list</code>. Common mistake: rerunning apply without reading the new plan.</p>
<p><strong>4. (3+ years) "When do you pick HCP Terraform, and when your own S3 backend + CI?"</strong> Model answer: HCP sells state, locking, permissions, remote runs and policy ready-made; the cost is money and vendor lock-in (read the current pricing terms); building it yourself gives control but you operate it. Follow-up: <em>where does Atlantis sit?</em> — between the two (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>). Common mistake: calling one side "better" without naming the team's constraints.</p>

<h3>What IaC and certificates stop, and what they do NOT stop</h3>
<p>A multiple-choice certificate proves you remember command behaviour; it does not prove you rehearsed. The two public incidents below are <strong>not Terraform or IaC incidents</strong>; the lesson uses them to connect to two things it just taught: custom conditions and state.</p>
<ul>
<li><strong>S3 us-east-1, February 2017</strong> began with an operations command typed with a wrong parameter (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's official report</a>). Link to the lesson: this is the kind of error <code>validation</code> and <code>precondition</code> exist to stop, if the parameter goes through a variable with a rule (for example <code>contains(["dev","prod"], var.env)</code> in the lab rejects <code>staging</code> at plan time). Limit: a rule only stops values you thought of; a hand-typed command outside IaC passes through no rule.</li>
<li><strong>GitLab.com, 31/01/2017</strong> deleted data on the primary database machine while several backup mechanisms did not work as people believed (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab's postmortem</a>); the lesson is that a backup is only worth something once you have rehearsed the restore. Link to the lesson: state needs rehearsing too. The local backend has only one <code>.backup</code> file on the same machine (Step 3), while shared state needs a remote backend with versioning and locking; recovering state after a mistake is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</li>
</ul>
<p><strong>An illustrative Terraform scenario (set up by this lesson, not a real incident).</strong> A teammate opens a PR that reduces <code>ports</code> to one port. You read the PR's plan: it is red with the message <em>var.ports is list of object with 1 element</em> from the <code>precondition</code> (the output in the lab's Step 2, item b) — the error is stopped before anything is created. But if the PR only makes the port string longer than 20 characters, the plan stays <em>green</em> because the <code>postcondition</code> cannot be checked yet (Step 2, item c); the error appears only at apply, when the resource is already in state. How to defend: read the plan rather than just the green colour, prefer <code>validation</code>/<code>precondition</code> for values known from the input, and keep state in a backend with locking, encryption and narrow access (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>) so one failed apply does not turn into two people overwriting each other's state. Plan and conditions stop <em>part</em> of bad input; they do not replace a recovery drill.</p>

<h3>For cuongthai.com: take the exam yet?</h3>
<p>cuongthai.com runs on one VPS with Docker Compose and the <code>deploy-nha.sh</code> script; it has no HCP Terraform and no multi-environment modules. For that infrastructure, a certificate does not make the site better. What makes it better is what the course lessons point out: for example nginx is a <em>bind-mounted thing outside the image</em> that the script never deployed — that is a machine-configuration job (Ansible, chapters 7–8), not something you gain by passing a Terraform exam. When to take it: after the course-long project is done and an internship application is in hand, or when your company or school needs a common yardstick. If you do, the table above tells you how ready you are.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>iac-lab/doi-chieu</code>, copy the <code>main.tf</code> above, and run <code>terraform init</code> and <code>terraform validate</code>.</li>
<li>Run the four <code>plan</code> commands of Step 2 and write down for each: error or warning, and the exit code (<code>echo $?</code>).</li>
<li>Apply with <code>env=dev</code>, then <code>env=prod</code>, and confirm the file <code>terraform.tfstate.backup</code> exists.</li>
<li>Type <code>mini.mjs</code>, replace the self-ratings with your own and run it.</li>
</ol><p><strong>Done when:</strong> you have a four-row table (validation, precondition, postcondition, check) whose "when" and "blocks?" columns are filled from your own machine's output, and <code>mini.mjs</code> prints a first priority that matches your feeling about your weakest spot.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Exam objectives</span><span class="v">The list of things HashiCorp says a candidate must be able to do; the exam follows it.</span></div>
<div class="kv"><span class="k">Proctored</span><span class="v">Taken online with a system or person supervising through the webcam.</span></div>
<div class="kv"><span class="k">Local backend</span><span class="v">State is the file <code>terraform.tfstate</code> in the working directory; it locks only on one machine, with no lock shared between machines.</span></div>
<div class="kv"><span class="k">Custom condition</span><span class="v">The group <code>validation</code>, <code>precondition</code>, <code>postcondition</code>, <code>check</code>: rules you write to check values.</span></div>
<div class="kv"><span class="k">Known after apply</span><span class="v">A value that cannot be computed at plan time; a condition that reads it is only checked at apply.</span></div>
<div class="kv"><span class="k">HCP Terraform</span><span class="v">HashiCorp's hosted Terraform service (formerly Terraform Cloud): state, remote runs, permissions, policy.</span></div>
<div class="kv"><span class="k">Ephemeral value</span><span class="v">A value that exists only during the run and, per the docs, is not stored in state or plan; needs a Terraform newer than 1.5.7.</span></div>
<div class="kv"><span class="k">Console (<code>terraform console</code>)</span><span class="v">A place to try expressions and functions without touching infrastructure.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The Terraform Associate (004) exam has 8 groups and 37 sub-objectives; the official pages do not state the number of questions, the passing score or the weights, so distrust anyone who quotes them.</li>
<li>The course teaches 29 objectives deeply, 7 partly and 1 barely; the HCP Terraform group is the thinnest because it needs an account.</li>
<li><code>validation</code> and <code>precondition</code> block before creation; <code>postcondition</code> blocks after creation; <code>check</code> only warns.</li>
<li>A green plan does not mean every condition passed: a "known after apply" value is only checked at apply, with the resource already in state.</li>
<li>With no <code>backend</code> block, state is a local file with a <code>.backup</code> copy; the lock works on one machine only, and a lock shared by the team needs a remote backend.</li>
<li>Revise by priority = course level × (3 − self-rating) over 14 days, then reopen the official pages before booking the exam.</li>
</ul>
<p>Further reading (official pages):</p>
<a class="link-card" href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">HashiCorp — Infrastructure Automation certifications</span><span class="lc-sub">Overview of the Terraform certifications with the product version tested; reopen it before you register.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Exam Content List — Terraform Associate 004</span><span class="lc-sub">The full list of 37 sub-objectives and what changed since the 003 exam.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks and custom conditions</span><span class="lc-sub">Official docs on check blocks and custom conditions; read them to see exactly when each kind runs.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Docs on state and backends; the foundation of exam group 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.4 · Phỏng vấn và chứng chỉ</span>
<h2>Đối chiếu đề cương Terraform Associate với khoá này: cái gì đã học, cái gì còn hổng, và hai tuần để lấp</h2>
<p class="lead">Bài 13.1 cho bạn bản đồ tám mảng của đề. Bài này đi một bước chi tiết hơn: đặt <strong>37 mục tiêu con</strong> của đề Terraform Associate (004) cạnh từng bài của khoá, chỉ ra mục nào khoá dạy sâu, mục nào chỉ dạy vừa, mục nào gần như để bạn tự đọc, rồi chia hai tuần ôn theo đúng chỗ hổng của bạn. Học xong bạn có một bảng đối chiếu kiểm được bằng máy, một lab chạy thật cho các mục đề hỏi mà khoá dạy ít, và một kế hoạch 14 ngày.</p>
<p><strong>Bạn cần:</strong> thư mục <code>iac-lab</code> từ <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên (máy soạn dùng 1.5.7), Node 22+ cho phần tự chấm, và đã đọc <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">bài 13.1</a>. Bài này không dạy lại từng lệnh; nó trả lời câu hỏi "ôn cái gì trước".</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản trên AWS</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State: backend S3, khoá và lệch cấu hình</a>: vòng đời <code>init → plan → apply → destroy</code>, biến, module và state. Khoá này đã đi sâu hơn ở các chương 2–6; bài hiện tại chỉ <em>đối chiếu</em> chúng với đề thi chứ không dạy lại.</p></div>

<h3>Đọc đề cương chính thức bản mới nhất: đọc ở đâu, đọc gì</h3>
<p>"Đề cương" (exam objectives) là danh sách những việc HashiCorp nói bạn phải làm được. Đây là tài liệu <em>duy nhất</em> đáng tin về phạm vi thi; mọi bảng "mục tiêu ↔ bài" của người khác (kể cả bài này) chỉ là bản dịch ra khoá học. Ngày <strong>09/12/2026</strong> tôi đọc, rồi mở lại một lần nữa để đối chiếu từng số, ba trang chính thức (nội dung dưới đây là theo bản tôi đọc hôm đó; HashiCorp có thể đã đổi từ sau ngày này):</p>
<ul>
<li><a href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">Trang tổng quan chứng chỉ Infrastructure Automation</a>: liệt kê các chứng chỉ, kèm "phiên bản sản phẩm được thi".</li>
<li><a href="https://developer.hashicorp.com/certifications/terraform-associate" target="_blank" rel="noopener">Trang Terraform Associate</a>: mã đề, dạng thi, thời lượng, lệ phí, hiệu lực, và danh sách mục tiêu.</li>
<li><a href="https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004" target="_blank" rel="noopener">Exam Content List — Terraform Associate 004</a>: cùng danh sách mục tiêu, thêm phần "khác gì so với đề 003".</li>
</ul>
<p>Điều đọc được: đề <strong>Terraform Associate (004)</strong>, thi trên Terraform <strong>1.12</strong>, trắc nghiệm, thi trực tuyến có giám sát (online proctored), 1 giờ, 70,50 USD chưa gồm thuế và phí địa phương, hiệu lực 2 năm, bằng tiếng Anh. Đề có <strong>8 nhóm mục tiêu và 37 mục tiêu con</strong> (3+4+7+8+4+4+3+4; bạn tự cộng lại được). Trang review ghi thêm: đề có nội dung HCP Terraform, và mục "Four new topics" (bốn chủ đề <em>mới so với đề 003</em>): <code>depends_on</code> và <code>create_before_destroy</code> (nhãn gắn với 4f), điều kiện tuỳ chỉnh (4g), giá trị tạm "ephemeral" và đối số chỉ ghi "write-only" (nhãn gắn với 4h), và workspace/project của HCP Terraform (8c). Cả ba trang cùng ghi Terraform 1.12; lệ phí và hiệu lực chỉ có ở trang Terraform Associate (trang tổng quan chỉ ghi "hour-long multiple-choice exam" và phiên bản).</p>
<p><strong>Điều trang KHÔNG ghi</strong> (nên bài này không đoán): số câu hỏi, điểm đạt, tỉ trọng từng nhóm, ngày cập nhật, ngày ngừng đề 003. Máy soạn có Terraform 1.5.7 còn đề thi 1.12 và bản hiện hành lúc đọc là 1.17.3 (theo checkpoint của HashiCorp, đọc ngày 08/12/2026), nên có chỗ đề hỏi mà máy bạn chưa chạy được; bài sẽ nói rõ chỗ nào.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhãn "chủ đề mới" không trùng chữ của mục tiêu.</strong> Chữ mục tiêu 4h (giống nhau ở hai trang) là "Understand best practices for managing sensitive data, including secrets management with Vault" (Vault ở đây là <strong>HashiCorp Vault</strong>, khác Ansible Vault ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">bài 8.2</a>), không nhắc ephemeral. Nhưng mục "Four new topics" của trang review lại gắn 4h với "Ephemeral values and write-only arguments". Tương tự, 4f có chữ "Define resource dependencies in configuration" còn nhãn mới là "depends_on and create_before_destroy lifecycle rules". Vì vậy đừng chọn một cách đọc: ôn <em>cả hai</em> (sensitive trong state, Vault, ephemeral/write-only) và mở lại trang trước ngày thi.</p></div>

<h3>Cách đọc một mục tiêu</h3>
<p>Mỗi mục tiêu bắt đầu bằng một động từ. Gợi ý cách ôn (đây là cách đọc của tôi, không phải quy định của HashiCorp): <em>Explain / Describe</em> (giải thích, mô tả) nghiêng về hiểu khái niệm, như "state locking là gì"; <em>Use / Write / Configure / Manage / Apply</em> (dùng, viết, cấu hình, quản lý, áp dụng) nghiêng về hành vi, như "gõ lệnh này thì chuyện gì xảy ra". Nhóm sau chạy thật được trên máy, nên đó là nhóm bạn nên <strong>tự gõ</strong> thay vì chỉ đọc.</p>
<p>Liên tưởng: đề cương như phiếu kiểm tra sức khoẻ trước khi vào việc. Mỗi dòng hỏi "bạn làm được việc này chưa?". Bảng dưới đây là phiếu đó, kèm cột "khoá đã dạy bạn việc ấy ở bài nào".</p>

<h3>Bảng mục tiêu ↔ bài</h3>
<p>Ba mức ở cột "Mức": <strong>Sâu</strong> = khoá có bài dạy chính và có chạy thật; <strong>Vừa</strong> = có dạy hoặc nhắc nhưng đề hỏi rộng hơn, hoặc phần đó không chạy thật được ở máy soạn, nên cần bổ sung; <strong>Ít</strong> = khoá hầu như không dạy, phải tự đọc. Mức "Sâu" tính theo bài dạy chính và có chạy thật, kể cả khi chỉ một bài làm việc đó (7c: một bài ở chương 13, bài 13.1, chạy <code>TF_LOG</code> thật). Mục chỉ dạy cách viết mà chưa có bằng chứng về độ phủ đề hỏi thì xếp "Vừa" (4g). Đây là <em>đánh giá của người soạn</em>, không phải đối chiếu chính thức của HashiCorp. Số bài dạng "2.4" là link tới bài tương ứng của khoá.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · IaC với Terraform (3 mục)</span><span class="lz-v">Sâu cả 3 — bài 1.1, 1.3, 2.3</span></div>
<div class="lz-layer"><span class="lz-k">2 · Nền tảng: provider, state (4 mục)</span><span class="lz-v">Sâu cả 4 — bài 2.3, 4.1</span></div>
<div class="lz-layer"><span class="lz-k">3 · Quy trình cốt lõi (7 mục)</span><span class="lz-v">Sâu cả 7 — bài 2.2, 2.4</span></div>
<div class="lz-layer"><span class="lz-k">4 · Viết cấu hình (8 mục)</span><span class="lz-v">Sâu 4, Vừa 4 (4d kiểu phức hợp, 4e hàm, 4g điều kiện tuỳ chỉnh, 4h dữ liệu nhạy cảm)</span></div>
<div class="lz-layer"><span class="lz-k">5 · Module (4 mục)</span><span class="lz-v">Sâu cả 4 — bài 5.1, 5.2</span></div>
<div class="lz-layer"><span class="lz-k">6 · Quản lý state (4 mục)</span><span class="lz-v">Sâu cả 4 — bài 4.1, 4.2, 6.2</span></div>
<div class="lz-layer"><span class="lz-k">7 · Bảo trì hạ tầng (3 mục)</span><span class="lz-v">Sâu cả 3 — bài 6.1, 4.1; riêng 7c (log chi tiết) chỉ có một bài, 13.1, nhưng chạy thật</span></div>
<div class="lz-layer"><span class="lz-k">8 · HCP Terraform (4 mục)</span><span class="lz-v">Vừa 3, Ít 1 (8c) — nhóm hổng nhất của khoá</span></div>
</div>
<table><thead><tr><th>Mục</th><th>Mục tiêu (tên tiếng Anh theo trang)</th><th>Mức</th><th>Bài khoá này</th></tr></thead><tbody>
<tr><td><strong>1a</strong></td><td>Explain what IaC is</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1</a></td></tr>
<tr><td><strong>1b</strong></td><td>Describe the advantages of IaC patterns</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">1.4</a></td></tr>
<tr><td><strong>1c</strong></td><td>Terraform: multi-cloud, hybrid cloud, service-agnostic</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>2a</strong></td><td>Install and version Terraform providers</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">6.3</a></td></tr>
<tr><td><strong>2b</strong></td><td>Describe how Terraform uses providers</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>2c</strong></td><td>Configuration using multiple providers</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>2d</strong></td><td>How Terraform uses and manages state</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a></td></tr>
<tr><td><strong>3a</strong></td><td>Describe the Terraform workflow</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3b</strong></td><td>Initialize a working directory</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a></td></tr>
<tr><td><strong>3c</strong></td><td>Validate a configuration</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a></td></tr>
<tr><td><strong>3d</strong></td><td>Generate and review an execution plan</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3e</strong></td><td>Apply changes to infrastructure</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3f</strong></td><td>Destroy Terraform-managed infrastructure</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a></td></tr>
<tr><td><strong>3g</strong></td><td>Formatting and style (fmt)</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a></td></tr>
<tr><td><strong>4a</strong></td><td>resource vs data blocks</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5</a></td></tr>
<tr><td><strong>4b</strong></td><td>Resource attributes and cross-resource references</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a></td></tr>
<tr><td><strong>4c</strong></td><td>Variables and outputs</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a></td></tr>
<tr><td><strong>4d</strong></td><td>Complex types</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a></td></tr>
<tr><td><strong>4e</strong></td><td>Expressions and functions</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a></td></tr>
<tr><td><strong>4f</strong></td><td>Define resource dependencies in configuration</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4</a></td></tr>
<tr><td><strong>4g</strong></td><td>Validate configuration using custom conditions</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a></td></tr>
<tr><td><strong>4h</strong></td><td>Best practices for sensitive data, incl. secrets management with Vault</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a></td></tr>
<tr><td><strong>5a</strong></td><td>How Terraform sources modules</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a></td></tr>
<tr><td><strong>5b</strong></td><td>Variable scope within modules</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a></td></tr>
<tr><td><strong>5c</strong></td><td>Use modules in configuration</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a></td></tr>
<tr><td><strong>5d</strong></td><td>Manage module versions</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a></td></tr>
<tr><td><strong>6a</strong></td><td>Describe the local backend</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a></td></tr>
<tr><td><strong>6b</strong></td><td>Describe state locking</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a></td></tr>
<tr><td><strong>6c</strong></td><td>Configure remote state (backend block)</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a></td></tr>
<tr><td><strong>6d</strong></td><td>Manage resource drift and state</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a></td></tr>
<tr><td><strong>7a</strong></td><td>Import existing infrastructure</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a></td></tr>
<tr><td><strong>7b</strong></td><td>Use the CLI to inspect state</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1</a></td></tr>
<tr><td><strong>7c</strong></td><td>Verbose logging (TF_LOG)</td><td>Sâu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a></td></tr>
<tr><td><strong>8a</strong></td><td>Use HCP Terraform to create infrastructure</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a></td></tr>
<tr><td><strong>8b</strong></td><td>HCP Terraform collaboration and governance</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a></td></tr>
<tr><td><strong>8c</strong></td><td>HCP Terraform workspaces and projects</td><td>Ít</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3</a></td></tr>
<tr><td><strong>8d</strong></td><td>HCP Terraform integration</td><td>Vừa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a></td></tr>
</tbody></table>
<p>Bảng nằm trong tệp <code>muc-tieu.mjs</code>; con số "Sâu 29, Vừa 7, Ít 1" và các dòng tổng theo nhóm ở sơ đồ trên do chương trình dưới đây đếm, đồng thời kiểm từng slug bài có tồn tại trong khung khoá (một slug sai là dòng báo lỗi).</p>
<div class="callout ok"><p><strong>Chạy thử 1 — đếm bảng.</strong> Chương trình <code>01-bang-muc-tieu.mjs</code> (nằm trong thư mục demo của bài soạn, người học không có sẵn; ở dưới có bản mini để bạn tự gõ) in 37 dòng rồi phần tổng:</p></div>
<div class="out">1a  S  Explain what IaC is                                        1.1
1b  S  Describe the advantages of IaC patterns                    1.1, 1.4
1c  S  Terraform: multi-cloud, hybrid cloud, service-agnostic     1.3, 2.3
…
---
tổng mục tiêu con: 37; S=29 V=7 I=1; slug sai: 0
nhóm 1 IaC with Terraform         S=3 V=0 I=0
nhóm 2 Terraform fundamentals     S=4 V=0 I=0
nhóm 3 Core Terraform workflow    S=7 V=0 I=0
nhóm 4 Terraform configuration    S=4 V=4 I=0
nhóm 5 Terraform modules          S=4 V=0 I=0
nhóm 6 State management           S=4 V=0 I=0
nhóm 7 Maintain infrastructure    S=3 V=0 I=0
nhóm 8 HCP Terraform              S=0 V=3 I=1</div>
<p>Nhóm 8 là chỗ khoá mỏng nhất, vì HCP Terraform là dịch vụ có tài khoản; bài 11.3 và 4.2 giải thích khái niệm và khối <code>cloud</code> nhưng không chạy thật. Nhóm 4 có bốn mục "Vừa": 4d, 4e vì đề hỏi <em>rộng</em> (nhiều hàm, nhiều kiểu) hơn chỗ khoá dừng; 4g vì khoá dạy cách viết còn đề hỏi thêm lúc nào chạy và có chặn không (output 02 không đo 4f/4g nên không có bằng chứng độ phủ); 4h vì khoá không dạy HashiCorp Vault.</p>
<h4>Bằng chứng thô: mục tiêu được nhắc ở bao nhiêu bài</h4>
<p>Để khỏi chỉ tin đánh giá của người soạn, một chương trình khác quét văn bản tiếng Việt của 83 bài ngoài chương 13 theo từ khoá (hàm <code>cidrsubnet</code>/<code>merge</code>/<code>lookup</code>…, <code>TF_LOG</code>, <code>HCP Terraform</code>…) rồi đếm bài có nhắc. "Nhắc" không có nghĩa là "dạy tốt", nhưng "0 bài nhắc" thì chắc chắn là hổng:</p>
<div class="out">số bài quét: 83
4d  bài nhắc=32  top: 3-2-vong-lap×17 2-2-hcl×15 2-6-lab×7
4e  bài nhắc=16  top: 8-2-vault×10 3-5-lab×9 5-1-module×5
4h  bài nhắc= 8  top: 4-3-bao-mat×15 8-2-vault×14 3-1-bien×7
6b  bài nhắc=11  top: 4-2-remote×22 11-1-ci×8 11-5-lab×5
7c  bài nhắc= 0  top: —
8a  bài nhắc=13  top: 11-3-atlantis×16 4-2-remote×8 11-5-lab×2
8b  bài nhắc= 2  top: 11-3-atlantis×3 10-4-policy×1
8c  bài nhắc= 2  top: 11-3-atlantis×2 4-2-remote×2
8d  bài nhắc= 2  top: 11-3-atlantis×4 4-2-remote×2</div>
<p>Hai dòng đáng đọc: <code>7c</code> có 0 bài nhắc <code>TF_LOG</code> ngoài chương 13 (nên phần bật log chỉ có ở một bài, 13.1; vẫn xếp "Sâu" vì bài đó chạy thật, nhưng nếu bạn bỏ qua chương 13 thì mục này rơi vào hổng), và <code>8b</code>, <code>8c</code>, <code>8d</code> chỉ nhắc ở 2 bài. Số "bài nhắc" của <code>4e</code> bị kéo bởi bài 8.2 (Ansible Vault) vì từ khoá <code>merge(</code>/<code>lookup(</code> cũng gặp trong Ansible; đừng đọc nó như "khoá dạy 16 bài về hàm Terraform".</p>

<h3>Phần đề hỏi mà khoá dạy ít</h3>
<p>Từ bảng, năm chỗ cần bù. Mỗi chỗ có cách bù riêng:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HCP Terraform (8a–8d)</div><div class="lz-nsub">Khoá giải thích ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a> nhưng máy soạn không có tài khoản nên không chạy thật. Bù bằng: tạo tài khoản, <code>terraform login</code>, một workspace, một lượt run; đọc tài liệu về project, policy và tích hợp VCS.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểu phức hợp và hàm (4d, 4e)</div><div class="lz-nsub">Khoá dạy kiểu list/map/object (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>) và vòng lặp (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a>) nhưng không duyệt cả danh mục hàm. Bù bằng <code>terraform console</code> (lab bên dưới).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Điều kiện tuỳ chỉnh: lúc nào bị kiểm (4g)</div><div class="lz-nsub">Khoá dạy cách viết (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>); đề hay hỏi thêm <em>lúc nào</em> mỗi loại chạy và có chặn apply không, và không có số đo nào cho thấy khoá phủ phần đó (nên 4g xếp Vừa). Bù bằng chạy thật bốn loại điều kiện (lab bên dưới).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bí mật: HashiCorp Vault, ephemeral, write-only (4h)</div><div class="lz-nsub">Khoá dạy <code>sensitive</code> và bí mật nằm rõ trong state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>) nhưng không dạy HashiCorp Vault. Ephemeral/write-only thuộc Terraform mới hơn máy soạn nên không chạy thử được; phải đọc tài liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bật log chi tiết (7c) và backend cục bộ (6a)</div><div class="lz-nsub"><code>TF_LOG</code> chỉ có ở một bài, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a>, nhưng chạy thật ở đó. Backend cục bộ (tệp <code>terraform.tfstate</code> và bản sao <code>.backup</code>) có ở lab dưới.</div></div></div>
</div>
<p><strong>Đề thi 1.12, khoá chạy 1.5.7: tính năng nào bắt đầu từ bản nào.</strong> Chỉ ghi số bản đã kiểm; các bản còn lại không đoán, hãy tra changelog trước khi học:</p>
<table><thead><tr><th>Tính năng</th><th>Bắt đầu từ</th><th>Chạy ở máy soạn (1.5.7)?</th></tr></thead><tbody>
<tr><td>khối <code>import</code></td><td>1.5 (đã kiểm)</td><td>Có</td></tr>
<tr><td>khối <code>check</code></td><td>1.5 (đã kiểm; có trong lab dưới)</td><td>Có</td></tr>
<tr><td><code>terraform test</code></td><td>1.6 (đã kiểm)</td><td>Không</td></tr>
<tr><td>khối <code>removed</code></td><td>1.7 (đã kiểm)</td><td>Không</td></tr>
<tr><td>ephemeral, đối số write-only</td><td>sau 1.5.7 — tra changelog</td><td>Không</td></tr>
<tr><td>mọi tính năng khác mới hơn 1.5.7</td><td>tra changelog</td><td>Không biết</td></tr>
</tbody></table>

<h3>Chạy thử từng bước: lấp bốn chỗ hổng bằng Terraform thật</h3>
<p>Mọi lệnh dưới đây chỉ dùng tài nguyên dựng sẵn <code>terraform_data</code>, không cần mạng hay tài khoản. Tạo thư mục <code>iac-lab/doi-chieu</code>, đặt tệp <code>main.tf</code> sau (nó đóng thế cho một cấu hình LabFlow: danh sách cổng dịch vụ, vài biến, bốn loại điều kiện). Tệp đã qua <code>terraform fmt -check</code> và <code>validate</code> trên máy soạn.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "env" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env phải là dev hoặc prod."
  }
}

variable "ports" {
  type = list(object({
    name  = string
    port  = number
    proto = optional(string, "tcp")
  }))
  default = [
    { name = "http", port = 80 },
    { name = "dns", port = 53, proto = "udp" },
  ]
}

variable "ttl" {
  type    = number
  default = 300
}

locals {
  tags      = merge({ app = "labflow" }, { env = var.env })
  subnet    = cidrsubnet("10.0.0.0/16", 8, 2)
  ten_cong  = [for p in var.ports : "&#36;{p.name}/&#36;{p.proto}"]
  ten_gop   = join(",", local.ten_cong)
  dau_tien  = coalesce(null, "", "vps-1")
  port_theo = { for p in var.ports : p.name =&gt; p.port }
}

resource "terraform_data" "dich_vu" {
  input = local.ten_gop

  lifecycle {
    precondition {
      condition     = length(var.ports) &gt;= 2
      error_message = "Cần ít nhất hai cổng."
    }
    postcondition {
      condition     = length(self.output) &lt; 20
      error_message = "Chuỗi cổng quá dài (&gt;= 20 ký tự)."
    }
  }
}

check "ttl_du_lon" {
  assert {
    condition     = var.ttl &gt;= 60
    error_message = "ttl dưới 60 giây — DNS sẽ bị hỏi lại quá dày."
  }
}

output "tags" {
  value = local.tags
}</code></pre>
<p>Đọc nhanh: biến <code>ports</code> là <em>list của object</em> có trường <code>proto</code> <em>tuỳ chọn</em> với giá trị mặc định <code>"tcp"</code> (kiểu phức hợp, mục 4d). Khối <code>locals</code> dùng bốn hàm (<code>merge</code>, <code>cidrsubnet</code>, <code>join</code>, <code>coalesce</code>) và hai biểu thức <code>for</code> (mục 4e). Bốn loại điều kiện (mục 4g): <code>validation</code> trong biến, <code>precondition</code> và <code>postcondition</code> trong <code>lifecycle</code> của tài nguyên, và khối <code>check</code> (có từ Terraform 1.5).</p>
<div class="out">$ terraform init -no-color

Initializing the backend...

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
[mã thoát: 0]

$ terraform validate -no-color
Success! The configuration is valid.

[mã thoát: 0]</div>

<h4>Bước 1 — Kiểu phức hợp và hàm bằng <code>terraform console</code></h4>
<p><code>terraform console</code> là chỗ gõ thử biểu thức mà không đụng hạ tầng. Chạy <code>terraform init</code> trước (không cần mạng, vì chỉ dùng provider dựng sẵn; output ở trên) — console cần thư mục đã init. Rồi gõ từng dòng; tôi dùng <code>echo … |</code> để bài ghi lại được, bạn có thể vào console rồi gõ trực tiếp.</p>
<pre><code class="language-bash">terraform init
echo 'local.subnet' | terraform console -var env=dev
echo 'local.ten_cong' | terraform console -var env=dev
echo 'local.port_theo' | terraform console -var env=dev
echo 'local.dau_tien' | terraform console -var env=dev
echo 'lookup(local.port_theo, "ssh", 22)' | terraform console -var env=dev
echo 'toset(["a", "b", "a"])' | terraform console -var env=dev</code></pre>
<div class="out">$ echo 'local.subnet' | terraform console -no-color -var env=dev
"10.0.2.0/24"
$ echo 'local.ten_cong' | terraform console -no-color -var env=dev
[
  "http/tcp",
  "dns/udp",
]
$ echo 'local.port_theo' | terraform console -no-color -var env=dev
{
  "dns" = 53
  "http" = 80
}
$ echo 'local.dau_tien' | terraform console -no-color -var env=dev
"vps-1"
$ echo 'lookup(local.port_theo, "ssh", 22)' | terraform console -no-color -var env=dev
22
$ echo 'toset(["a", "b", "a"])' | terraform console -no-color -var env=dev
toset([
  "a",
  "b",
])</div>
<p>Đọc kết quả: <code>cidrsubnet("10.0.0.0/16", 8, 2)</code> cắt mạng /16 thêm 8 bit rồi lấy ô số 2, ra <code>10.0.2.0/24</code>. <code>coalesce(null, "", "vps-1")</code> trả giá trị <em>đầu tiên không null và không rỗng</em>, ra <code>"vps-1"</code>. <code>lookup</code> với khoá không có thì trả giá trị mặc định (22). <code>toset</code> loại phần tử trùng và <em>không có thứ tự</em>: <code>"a"</code> chỉ còn một. Đề hay hỏi đúng loại hành vi này ("hàm nào trả giá trị đầu tiên không rỗng?").</p>

<h4>Bước 2 — Bốn điều kiện, bốn thời điểm</h4>
<p>Cùng một ý "kiểm giá trị cho đúng", bốn cơ chế khác nhau ở <em>lúc</em> chạy và <em>sức chặn</em>. Chạy lần lượt:</p>
<pre><code class="language-bash">terraform plan -var env=staging
terraform plan -var env=dev -var 'ports=[{name="http",port=80}]'
terraform plan -var env=dev -var 'ports=[{name="http-cong-rat-dai",port=80},{name="dns",port=53}]'
terraform plan -var env=dev -var ttl=30</code></pre>
<p><strong>(a) <code>validation</code> của biến</strong> — giá trị <code>staging</code> không nằm trong danh sách; plan thất bại (mã thoát 1). Bản 1.5.7 còn in một phần plan trước khi báo lỗi; phần đó tôi bỏ bằng dấu <code>…</code>.</p>
<div class="out">$ terraform plan -no-color -var env=staging
…
Error: Invalid value for variable

  on main.tf line 5:
   5: variable "env" {
    ├────────────────
    │ var.env is "staging"

env phải là dev hoặc prod.

This was checked by the validation rule at main.tf:8,3-13.
[mã thoát: 1]</div>
<p><strong>(b) <code>precondition</code></strong> — kiểm <em>trước</em> khi tạo tài nguyên; một cổng thay vì hai nên plan thất bại, thông báo kể "var.ports is list of object with 1 element".</p>
<div class="out">$ terraform plan -no-color -var env=dev -var 'ports=[{name="http",port=80}]'
…
Error: Resource precondition failed

  on main.tf line 45, in resource "terraform_data" "dich_vu":
  45:       condition     = length(var.ports) &gt;= 2
    ├────────────────
    │ var.ports is list of object with 1 element

Cần ít nhất hai cổng.
[mã thoát: 1]</div>
<p><strong>(c) <code>postcondition</code></strong> — kiểm <em>sau</em> khi tạo. Ở plan, <code>self.output</code> còn là "known after apply" (chưa biết) nên plan <strong>không báo lỗi</strong> (mã thoát 0) dù chuỗi cổng đã quá dài:</p>
<div class="out">$ terraform plan -no-color -var env=dev -var 'ports=[{name="http-cong-rat-dai",port=80},{name="dns",port=53}]'
…
      + id     = (known after apply)
      + input  = "http-cong-rat-dai/tcp,dns/tcp"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Phải apply thì mới bị bắt. Tôi chạy bước này trong thư mục tạm riêng để không làm bẩn state của lab. <strong>Trên máy bạn cũng nên vậy:</strong> chạy apply của (c) trong bản sao (<code>cp -r doi-chieu doi-chieu-c &amp;&amp; cd doi-chieu-c</code>); nếu lỡ chạy trong <code>doi-chieu</code>, trước Bước 3 hãy <code>terraform destroy -auto-approve -var env=dev</code> hoặc <code>rm -f terraform.tfstate*</code>, nếu không state đã có <code>terraform_data.dich_vu</code> với input cũ và Bước 3 sẽ không ra "1 added" như output mẫu. Nhìn kỹ: tài nguyên đã được <em>tạo xong</em> rồi lỗi mới hiện, và sau đó <code>state list</code> vẫn thấy nó trong state:</p>
<div class="out">$ terraform apply -auto-approve -no-color -var env=dev -var 'ports=[{name="http-cong-rat-dai",port=80},{name="dns",port=53}]'
…
terraform_data.dich_vu: Creation complete after 0s [id=b9507aa6-f236-b120-1c76-e2b430b56953]

Error: Resource postcondition failed

  on main.tf line 49, in resource "terraform_data" "dich_vu":
  49:       condition     = length(self.output) &lt; 20
    ├────────────────
    │ self.output is "http-cong-rat-dai/tcp,dns/tcp"

Chuỗi cổng quá dài (&gt;= 20 ký tự).
[mã thoát: 1]

$ terraform state list -no-color
terraform_data.dich_vu
[mã thoát: 0]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "plan xanh" không có nghĩa là mọi điều kiện đã qua.</strong> <code>postcondition</code> đọc giá trị mà plan chưa biết thì chỉ bị kiểm lúc apply, và lúc đó tài nguyên đã nằm trong state. Đề thi và phỏng vấn thích hỏi "điều kiện nào chặn <em>trước</em> khi tạo, điều kiện nào <em>sau</em>?". Muốn chặn sớm, dùng <code>validation</code> và <code>precondition</code> trên giá trị đã biết từ đầu vào.</p></div>
<p><strong>(d) <code>check</code></strong> — chỉ <em>cảnh báo</em>, không chặn: mã thoát 0 và plan/apply vẫn tiếp tục.</p>
<div class="out">$ terraform plan -no-color -var env=dev -var ttl=30
…
Warning: Check block assertion failed

  on main.tf line 57, in check "ttl_du_lon":
  57:     condition     = var.ttl &gt;= 60
    ├────────────────
    │ var.ttl is 30

ttl dưới 60 giây — DNS sẽ bị hỏi lại quá dày.
[mã thoát: 0]</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lúc nạp biến</span><span class="lz-t">validation</span><span class="lz-d">Sai thì plan lỗi ngay, chưa đụng tài nguyên nào.</span></div>
<div class="lz-step"><span class="lz-k">Trước khi tạo</span><span class="lz-t">precondition</span><span class="lz-d">Sai thì lỗi, tài nguyên chưa được tạo.</span></div>
<div class="lz-step"><span class="lz-k">Sau khi tạo</span><span class="lz-t">postcondition</span><span class="lz-d">Giá trị chưa biết ở plan thì chỉ bị bắt lúc apply, tài nguyên đã nằm trong state.</span></div>
<div class="lz-step"><span class="lz-k">Mọi lần chạy</span><span class="lz-t">check</span><span class="lz-d">Chỉ cảnh báo (Warning), không đổi mã thoát.</span></div>
</div>

<h4>Bước 2b — Bốn câu mẫu kiểu đề (làm khuôn cho thi thử)</h4>
<p>Đây là câu <strong>bài tự soạn</strong> để bạn thấy đề hỏi kiểu gì, không phải câu thi thật (HashiCorp không công bố câu hỏi). Trang chính thức chỉ nói đề là trắc nghiệm; số câu và điểm đạt thì không ghi. Mỗi câu gắn một mã mục tiêu; che phần "Đáp án" lại, tự chọn, rồi mới đối chiếu.</p>
<div class="callout ok">
<p><strong>Câu 1 [4e].</strong> Hàm nào trả về giá trị đầu tiên không phải null và không rỗng trong danh sách đối số? (A) <code>lookup</code> (B) <code>coalesce</code> (C) <code>concat</code> (D) <code>one</code></p>
<p><strong>Đáp án: B.</strong> <code>coalesce(null, "", "vps-1")</code> ra <code>"vps-1"</code> (Bước 1). <code>lookup</code> tra khoá trong map; <code>concat</code> nối list; <code>one</code> lấy phần tử duy nhất của list/set.</p>
<p><strong>Câu 2 [4g].</strong> Một khối <code>postcondition</code> trong <code>lifecycle</code> của tài nguyên đọc một giá trị mà plan chưa biết (known after apply). Nó được kiểm khi nào? (A) lúc nạp biến, trước plan (B) trước khi tài nguyên được tạo (C) sau khi tài nguyên được tạo, tức lúc apply; sai thì apply lỗi (D) chỉ cảnh báo, không đổi mã thoát</p>
<p><strong>Đáp án: C.</strong> (A) là <code>validation</code>; (B) là <code>precondition</code>; (D) là <code>check</code>. Ở lab, tài nguyên đã nằm trong state khi lỗi hiện ra.</p>
<p><strong>Câu 3 [4g].</strong> Một khối <code>check</code> có <code>assert</code> sai. Bạn chạy <code>terraform plan</code>. Chuyện gì xảy ra? (A) plan lỗi, mã thoát 1 (B) plan hiện cảnh báo và hoàn tất, mã thoát 0 (C) chỉ lỗi khi apply (D) bị bỏ qua, không báo gì</p>
<p><strong>Đáp án: B.</strong> Lab (d) ra "Warning: Check block assertion failed" và mã thoát 0. (A) là hành vi của <code>validation</code>/<code>precondition</code>.</p>
<p><strong>Câu 4 [6a, 6b].</strong> Cấu hình không có khối <code>backend</code>. Câu nào đúng? (A) state là tệp <code>terraform.tfstate</code> trong thư mục làm việc; lệnh ghi state khoá tệp trên máy đó, người ở máy khác không thấy khoá (B) state mặc định nằm trên HCP Terraform (C) không có state cho tới khi cấu hình backend (D) state nằm ở <code>~/.terraform.d</code></p>
<p><strong>Đáp án: A.</strong> Bước 3 thấy tệp <code>terraform.tfstate</code> ngay trong thư mục. (B) và (C) sai vì local backend là mặc định; (D) là thư mục plugin/cấu hình CLI, không phải state.</p>
</div>
<p><strong>Khuôn để bạn tự soạn câu</strong> (dùng ở ngày 11–13): một dòng <em>mã mục tiêu</em>; một câu hỏi bắt đầu bằng tình huống ("Bạn chạy lệnh X thì…") hoặc "hàm/khối/lệnh nào…"; bốn phương án, ba phương án sai lấy từ khái niệm dễ nhầm có thật (như <code>validation</code> ↔ <code>precondition</code>); đáp án kèm một dòng "vì sao ba phương án kia sai". Soạn xong, tự chạy lệnh trên máy để kiểm đáp án.</p>

<h4>Bước 3 — Backend cục bộ: state nằm ở đâu khi chưa cấu hình gì</h4>
<p>Cấu hình trên không có khối <code>backend</code>, nên Terraform dùng <strong>backend cục bộ</strong> (local backend, mục 6a): state là một tệp <code>terraform.tfstate</code> ngay trong thư mục làm việc. Apply lần đầu rồi xem thư mục; apply lần hai (đổi <code>env</code>) rồi xem lại. Bắt đầu từ thư mục chưa có state: nếu bạn đã apply (c) ở đây, xoá state trước (<code>terraform destroy -auto-approve -var env=dev</code> hoặc <code>rm -f terraform.tfstate*</code>) hoặc làm Bước 3 ở bản sao sạch.</p>
<pre><code class="language-bash">terraform apply -auto-approve -var env=dev
ls -1
terraform apply -auto-approve -var env=prod
ls -1
terraform state list</code></pre>
<div class="out">$ ls -1
main.tf
terraform.tfstate

$ ls -1
main.tf
terraform.tfstate
terraform.tfstate.backup

$ terraform state list -no-color
terraform_data.dich_vu</div>
<p>Sau lần apply thứ hai xuất hiện <code>terraform.tfstate.backup</code>: bản state của lần trước, để quay lại khi lỡ tay. Vì vậy câu hỏi "backend cục bộ có gì mà backend từ xa phải thêm?" có đáp án thấy được: tệp state nằm trên <em>một</em> máy (không chia sẻ được), và khoá của nó <strong>chỉ có tác dụng trên máy đó</strong>: lệnh ghi state (<code>apply</code>…) khoá tệp trong lúc chạy, nên hai lệnh trên cùng máy không đè nhau, nhưng người ở máy khác không thấy khoá ấy; khoá <em>dùng chung</em> cho cả nhóm chỉ có ở backend từ xa. Hai điểm này là lý do <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a> chuyển sang backend từ xa.</p>
<p>Lần apply thứ hai ở trên cũng cho thấy một điểm khác: chỉ đổi <code>env</code> trong <code>tags</code> (một output) thì "0 added, 0 changed, 0 destroyed" — không có tài nguyên nào bị đụng, chỉ output đổi.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản HCP Terraform, không có Vault, và Terraform 1.5.7 chưa có ephemeral/write-only) — trên máy bạn, cần làm:</strong> (1) tạo tài khoản HCP Terraform, thêm khối <code>cloud</code> theo <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>, <code>terraform login</code>, <code>terraform init</code>, một lượt run; (2) với Terraform mới, thử một biến <code>ephemeral</code> và đọc xem nó có xuất hiện trong state hay không; (3) đọc trang <em>secrets management with Vault</em> trong tài liệu Terraform. <strong>Đạt khi:</strong> bạn tự giải thích được bằng lời mình sự khác nhau giữa <code>sensitive</code> (che khỏi màn hình, vẫn nằm rõ trong state — xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>) và giá trị tạm không bao giờ vào state.</p></div>

<h3>Kế hoạch ôn hai tuần</h3>
<p>Ý tưởng: không ôn đều 37 mục. Ôn theo <strong>chỗ hổng của bạn</strong>: mục khoá dạy ít <em>và</em> bạn thấy mình yếu thì ôn trước. Chương trình <code>04-ke-hoach.mjs</code> chấm điểm ưu tiên = trọng số mức (Sâu 1, Vừa 2, Ít 3) × (3 − tự đánh giá), với tự đánh giá 0–3 do bạn điền (0 chưa nghe, 1 nghe rồi chưa tự làm, 2 tự làm được, 3 giải thích được cho người khác). Dữ liệu tự đánh giá dưới đây là <strong>ví dụ do bài đặt ra</strong>, không phải số đo của ai; giả định 14 ngày × 90 phút = 21 giờ:</p>
<div class="out">ngân sách: 14 ngày × 90 phút = 21 giờ
--- 8 mục ưu tiên cao nhất (điểm = trọng số mức × (3 − tự đánh giá)) ---
8c  điểm=9  mức=I  HCP Terraform workspaces and projects
8b  điểm=6  mức=V  HCP Terraform collaboration and governance
8d  điểm=6  mức=V  HCP Terraform integration
4d  điểm=4  mức=V  Complex types
4e  điểm=4  mức=V  Expressions and functions
4h  điểm=4  mức=V  Best practices for sensitive data, incl. secrets management with Vault
8a  điểm=4  mức=V  Use HCP Terraform to create infrastructure
4g  điểm=2  mức=V  Validate configuration using custom conditions
--- chia 21 giờ theo tổng điểm từng nhóm (làm tròn xuống 0,5 giờ) ---
nhóm 1 IaC with Terraform         điểm= 2  ≈ 0.5 giờ
nhóm 2 Terraform fundamentals     điểm= 4  ≈ 1.0 giờ
nhóm 3 Core Terraform workflow    điểm= 7  ≈ 2.0 giờ
nhóm 4 Terraform configuration    điểm=18  ≈ 5.5 giờ
nhóm 5 Terraform modules          điểm= 4  ≈ 1.0 giờ
nhóm 6 State management           điểm= 3  ≈ 0.5 giờ
nhóm 7 Maintain infrastructure    điểm= 4  ≈ 1.0 giờ
nhóm 8 HCP Terraform              điểm=25  ≈ 7.5 giờ</div>
<p>Tổng các nhóm là 19 giờ sau khi làm tròn xuống; hai giờ dư dành cho thi thử. Với dữ liệu ví dụ, nhóm 8 (HCP Terraform) và nhóm 4 nuốt gần hết giờ, đúng như bảng đối chiếu dự đoán. Dữ liệu của bạn sẽ ra thứ tự khác; đó là mục đích.</p>
<p>Bản mini để bạn <strong>tự gõ</strong> (5 dòng dữ liệu, cùng công thức), lưu thành <code>mini.mjs</code> rồi <code>node mini.mjs</code>:</p>
<pre><code class="language-javascript">// Bản mini người học gõ lại được: mỗi dòng là [mã mục tiêu, tên, mức khoá dạy (1 sâu, 2 vừa, 3 ít), điểm tự đánh giá 0-3]
const rows = [
  ['3d', 'Generate and review a plan', 1, 3],
  ['4e', 'Expressions and functions', 2, 1],
  ['6b', 'Describe state locking', 1, 2],
  ['7c', 'Verbose logging (TF_LOG)', 1, 0],
  ['8c', 'HCP Terraform workspaces and projects', 3, 0],
];
const diem = rows.map(([id, ten, muc, tdg]) =&gt; ({ id, ten, p: muc * (3 - tdg) }));
diem.sort((a, b) =&gt; b.p - a.p);
for (const x of diem) console.log(&#96;&#36;{x.id}  điểm=&#36;{x.p}  &#36;{x.ten}&#96;);
console.log(&#96;ôn trước: &#36;{diem[0].id}&#96;);</code></pre>
<div class="out">8c  điểm=9  HCP Terraform workspaces and projects
4e  điểm=4  Expressions and functions
7c  điểm=3  Verbose logging (TF_LOG)
6b  điểm=1  Describe state locking
3d  điểm=0  Generate and review a plan
ôn trước: 8c</div>
<p>Từ danh sách ưu tiên đó, lịch 14 ngày. Mỗi ngày 90 phút là <em>giả định</em>; nếu bạn đi học cả ngày, chia lại cho 3–4 tuần chứ đừng nén.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngày 1</span><span class="lz-t">Chấm điểm</span><span class="lz-d">Đọc lại ba trang chính thức, tự đánh giá 37 mục, chạy chương trình ưu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 2–7</span><span class="lz-t">Lấp hổng</span><span class="lz-d">HCP Terraform, kiểu và hàm, điều kiện, bí mật, log — mục Ít và Vừa trước.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 8–10</span><span class="lz-t">Ôn mục Sâu</span><span class="lz-d">Provider, workflow, module, state, import — tự gõ lại lab, không chỉ đọc.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 11–13</span><span class="lz-t">Thi thử</span><span class="lz-d">Bấm giờ 1 giờ, chép lại câu sai, quay về mục tiêu tương ứng.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 14</span><span class="lz-t">Nghỉ + kiểm</span><span class="lz-d">Mở lại trang chính thức xem có đổi gì; đặt lịch thi.</span></div>
</div>
<table><thead><tr><th>Ngày</th><th>Việc</th><th>Bài / tài liệu</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>1</td><td>Đọc 3 trang chính thức; điền <code>tu-danh-gia.json</code>; chạy ưu tiên</td><td>Bài này, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a></td><td>Có danh sách 8 mục ưu tiên của riêng bạn</td></tr>
<tr><td>2</td><td>HCP Terraform: workspace, run, speculative plan; project là gì</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, tài liệu HCP</td><td>Viết 5 dòng "workspace khác project thế nào" từ tài liệu, không nhìn bài</td></tr>
<tr><td>3</td><td>HCP: tài khoản, <code>terraform login</code>, khối <code>cloud</code>, một run; policy và tích hợp</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a></td><td>Thấy run trong tab Runs</td></tr>
<tr><td>4</td><td>Kiểu phức hợp + hàm bằng console</td><td>Lab bước 1; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">2.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2</a></td><td>Tự đoán đúng 5 biểu thức rồi mới chạy</td></tr>
<tr><td>5</td><td>Bốn điều kiện; <code>depends_on</code>, <code>create_before_destroy</code></td><td>Lab bước 2; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4</a></td><td>Lập bảng "kiểm lúc nào, chặn không" không nhìn bài</td></tr>
<tr><td>6</td><td>Dữ liệu nhạy cảm, Vault, ephemeral; <code>TF_LOG</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>, 13.1</td><td>Nói được vì sao <code>sensitive</code> không mã hoá state</td></tr>
<tr><td>7</td><td>Nghỉ nhẹ: chạy lại lab bài 13.1 từ đầu</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1</a></td><td>Mọi lệnh của lab 13.1 ra đúng kết quả mẫu</td></tr>
<tr><td>8</td><td>Provider và workflow</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">2.3</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">2.4</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-7-quiz">quiz chương 2</a></td><td>Quiz đúng ≥ 7/8</td></tr>
<tr><td>9</td><td>Module và state từ xa</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-2-registry">5.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-6-quiz">quiz chương 5</a></td><td>Giải thích phạm vi biến trong module</td></tr>
<tr><td>10</td><td>Drift, import, state CLI</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-5-quiz">quiz chương 6</a></td><td>Nhập một vật vào state và plan rỗng</td></tr>
<tr><td>11</td><td>Thi thử 1: bấm 1 giờ, câu tự soạn từ 37 mục theo khuôn ở Bước 2b + quiz chương 3–4</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-6-quiz">3.6</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-6-quiz">4.6</a></td><td>Mỗi câu sai gắn một mã mục tiêu</td></tr>
<tr><td>12</td><td>Sửa chỗ sai của ngày 11, tự gõ lại phần liên quan</td><td>Theo mã mục tiêu</td><td>Không còn mục nào điểm ưu tiên ≥ 6</td></tr>
<tr><td>13</td><td>Thi thử 2; đọc lại ba trang chính thức</td><td>Trang chính thức</td><td>Biết đề có đổi mã/phiên bản/lệ phí không</td></tr>
<tr><td>14</td><td>Nghỉ; kiểm điều kiện thi trực tuyến; đặt lịch</td><td>Trang đăng ký của HashiCorp</td><td>Lịch thi nằm trong lịch cá nhân</td></tr>
</tbody></table>
<p>Vì đề không công bố số câu và điểm đạt, "thi thử" ở đây là bộ câu hỏi <em>bạn tự soạn</em> từ 37 mục cộng quiz các chương của khoá; đừng coi điểm của nó là dự đoán điểm thật.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing, tuần đầu của intern DevOps hiếm khi là "viết Terraform từ trang trắng". Thường là <strong>nhận lại</strong> một repo Terraform hoặc Ansible người khác viết, đọc <code>plan</code> của một pull request, và hỏi mentor "state của repo này nằm đâu, ai được apply". Chứng chỉ không thay những việc đó, nhưng bảng đối chiếu cho bạn ngôn ngữ để hỏi đúng: backend nào (6a–6c), module ghim phiên bản chưa (5d), có điều kiện tuỳ chỉnh nào chặn đầu vào xấu (4g), apply chạy ở đâu — CI, Atlantis hay HCP Terraform (nhóm 8). Mọi thay đổi hạ tầng đi qua PR có bản plan đính kèm; state từ xa có khoá, mã hoá, quyền đọc hẹp (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "Em có hai tuần ôn Terraform Associate, em ôn thế nào?"</strong> Mẫu: "Em đọc đề cương chính thức, tự chấm 37 mục từ 0 đến 3, ôn trước mục em yếu và mục khoá dạy ít như HCP Terraform, rồi tự gõ lại các lệnh thay vì chỉ đọc." Đào sâu: <em>vì sao không ôn đều?</em> — vì thời gian có hạn, mục em đã tự làm được hưởng lợi ít nhất từ giờ ôn thêm. Lỗi hay gặp: nói "em học thuộc đề trên mạng" — đề đổi phiên bản và cách đánh số.</p>
<p><strong>2. (Fresher) "<code>validation</code>, <code>precondition</code>, <code>postcondition</code> và <code>check</code> khác nhau thế nào?"</strong> Mẫu: bốn thời điểm và sức chặn như sơ đồ ở trên; chỉ <code>check</code> không chặn. Đào sâu: <em>vì sao postcondition không bị bắt lúc plan?</em> — giá trị còn "known after apply". Lỗi hay gặp: nghĩ plan xanh là mọi điều kiện đã qua.</p>
<p><strong>3. (1–2 năm) "Plan thành công mà apply lỗi, vì sao?"</strong> Mẫu: giá trị chỉ biết sau khi tạo (postcondition), lỗi provider/quyền, trần dịch vụ, thứ tự phụ thuộc; sau lỗi, tài nguyên đã tạo nằm trong state nên chạy plan lại chỉ thấy phần còn thiếu. Đào sâu: <em>làm sao biết tài nguyên nào đã nằm trong state?</em> — <code>terraform state list</code>. Lỗi hay gặp: chạy lại apply mà không đọc plan mới.</p>
<p><strong>4. (3+ năm) "Khi nào chọn HCP Terraform, khi nào tự dựng backend S3 + CI?"</strong> Mẫu: HCP bán sẵn state, khoá, quyền, run từ xa, policy; đổi lại là chi phí/khoá vào nhà cung cấp (xem điều khoản giá hiện hành); tự dựng cho phép kiểm soát nhưng phải tự vận hành. Đào sâu: <em>Atlantis nằm ở đâu?</em> — giữa hai bên ( <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>). Lỗi hay gặp: nói một bên "tốt hơn" mà không nêu ràng buộc của đội.</p>

<h3>IaC và chứng chỉ chặn được gì, và KHÔNG chặn được gì</h3>
<p>Một chứng chỉ trắc nghiệm chứng minh bạn nhớ hành vi lệnh; nó không chứng minh bạn đã diễn tập. Hai sự cố công khai dưới đây <strong>không phải sự cố Terraform hay IaC</strong>; bài dùng chúng để nối với hai thứ bài vừa dạy: điều kiện tuỳ chỉnh và state.</p>
<ul>
<li><strong>S3 us-east-1, tháng 02/2017</strong> bắt nguồn từ một lệnh vận hành gõ sai tham số (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">báo cáo chính thức của AWS</a>). Nối với bài: đó là loại lỗi mà <code>validation</code> và <code>precondition</code> sinh ra để chặn, nếu tham số đi qua một biến có luật (ví dụ <code>contains(["dev","prod"], var.env)</code> ở lab chặn <code>staging</code> ngay lúc plan). Giới hạn: luật chỉ chặn giá trị bạn đã nghĩ tới; lệnh gõ tay ngoài IaC không đi qua luật nào.</li>
<li><strong>GitLab.com, 31/01/2017</strong> xoá nhầm dữ liệu trên máy CSDL chính trong khi nhiều cơ chế sao lưu không chạy như người ta tưởng (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem của GitLab</a>); bài học là sao lưu chỉ có giá trị khi đã diễn tập phục hồi. Nối với bài: state cũng là thứ cần diễn tập. Backend cục bộ chỉ có một tệp <code>.backup</code> trên cùng máy (Bước 3), còn state dùng chung cần backend từ xa có phiên bản và khoá; cách khôi phục state khi lỡ tay ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</li>
</ul>
<p><strong>Tình huống minh hoạ gắn Terraform (do bài đặt ra, không phải sự cố có thật).</strong> Một đồng đội mở PR đổi <code>ports</code> thành một cổng. Bạn đọc plan của PR: nó đỏ với thông báo <em>var.ports is list of object with 1 element</em> từ <code>precondition</code> (output ở Bước 2, mục b) — lỗi bị chặn trước khi tạo gì. Nhưng nếu PR chỉ làm chuỗi cổng dài quá 20 ký tự, plan vẫn <em>xanh</em> vì <code>postcondition</code> chưa kiểm được (Bước 2, mục c); lỗi chỉ hiện lúc apply, khi tài nguyên đã vào state. Cách phòng: đọc kỹ plan chứ đừng chỉ nhìn màu xanh, ưu tiên <code>validation</code>/<code>precondition</code> cho giá trị biết từ đầu vào, và để state ở backend có khoá, mã hoá, quyền hẹp (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>) để một lần apply lỗi không biến thành hai người ghi đè state của nhau. Plan và điều kiện chặn được <em>một phần</em> lỗi đầu vào; chúng không thay được diễn tập phục hồi.</p>

<h3>Với cuongthai.com: thi hay chưa?</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose và script <code>deploy-nha.sh</code>; chưa có HCP Terraform, chưa có module nhiều môi trường. Với hạ tầng đó, chứng chỉ không làm site tốt hơn. Thứ làm site tốt hơn là việc các bài của khoá chỉ ra: ví dụ nginx là thứ <em>bind-mount nằm ngoài ảnh</em> mà script chưa bao giờ deploy, đó là việc của cấu hình máy (Ansible, chương 7–8), không phải việc bạn học được bằng cách thi Terraform. Khi nào nên thi: sau khi xong dự án xuyên suốt và đã có đơn thực tập trong tay, hoặc khi công ty/trường bạn cần một mốc chung. Nếu thi, bảng ở trên cho biết bạn đã sẵn sàng bao nhiêu phần.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>iac-lab/doi-chieu</code>, chép <code>main.tf</code> ở trên, chạy <code>terraform init</code> và <code>terraform validate</code>.</li>
<li>Chạy bốn lệnh <code>plan</code> của Bước 2 và ghi lại cho mỗi lệnh: lỗi hay cảnh báo, mã thoát bao nhiêu (<code>echo $?</code>).</li>
<li>Apply với <code>env=dev</code>, rồi <code>env=prod</code>, và xác nhận có tệp <code>terraform.tfstate.backup</code>.</li>
<li>Gõ <code>mini.mjs</code>, đổi điểm tự đánh giá thành của bạn và chạy.</li>
</ol><p><strong>Đạt khi:</strong> bạn có một bảng bốn dòng (validation, precondition, postcondition, check) với cột "lúc nào" và "chặn không" điền đúng từ output của chính máy bạn, và <code>mini.mjs</code> in ra mục ưu tiên đầu tiên khớp với cảm nhận của bạn về chỗ yếu nhất.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Exam objectives (đề cương thi)</span><span class="v">Danh sách việc HashiCorp nói người thi phải làm được; đề thi bám theo.</span></div>
<div class="kv"><span class="k">Proctored (có giám sát)</span><span class="v">Thi trực tuyến có hệ thống hoặc người giám sát qua webcam.</span></div>
<div class="kv"><span class="k">Local backend (backend cục bộ)</span><span class="v">State là tệp <code>terraform.tfstate</code> trong thư mục làm việc; chỉ khoá được trên một máy, không có khoá dùng chung giữa nhiều máy.</span></div>
<div class="kv"><span class="k">Custom condition (điều kiện tuỳ chỉnh)</span><span class="v">Nhóm <code>validation</code>, <code>precondition</code>, <code>postcondition</code>, <code>check</code>: tự đặt luật kiểm giá trị.</span></div>
<div class="kv"><span class="k">Known after apply (biết sau khi apply)</span><span class="v">Giá trị chưa tính được ở plan; điều kiện đọc nó chỉ bị kiểm lúc apply.</span></div>
<div class="kv"><span class="k">HCP Terraform</span><span class="v">Dịch vụ Terraform trên đám mây của HashiCorp (tên cũ Terraform Cloud): state, run từ xa, quyền, policy.</span></div>
<div class="kv"><span class="k">Ephemeral value (giá trị tạm)</span><span class="v">Giá trị chỉ tồn tại trong lúc chạy, theo tài liệu không được lưu vào state hay plan; cần Terraform mới hơn 1.5.7.</span></div>
<div class="kv"><span class="k">Console (<code>terraform console</code>)</span><span class="v">Chỗ gõ thử biểu thức và hàm mà không đụng hạ tầng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đề Terraform Associate (004) có 8 nhóm và 37 mục tiêu con; trang chính thức không ghi số câu, điểm đạt hay tỉ trọng, nên đừng tin ai đưa các con số đó.</li>
<li>Khoá dạy sâu 29 mục, dạy vừa 7 mục và hầu như không dạy 1 mục; nhóm HCP Terraform là chỗ mỏng nhất vì cần tài khoản.</li>
<li><code>validation</code> và <code>precondition</code> chặn trước khi tạo; <code>postcondition</code> chặn sau khi tạo; <code>check</code> chỉ cảnh báo.</li>
<li>Plan xanh không có nghĩa mọi điều kiện đã qua: giá trị "known after apply" chỉ bị kiểm lúc apply, tài nguyên đã nằm trong state.</li>
<li>Không có khối <code>backend</code> thì state là tệp cục bộ kèm bản <code>.backup</code>; khoá chỉ có tác dụng trên một máy, còn khoá dùng chung cho cả nhóm cần backend từ xa.</li>
<li>Ôn theo điểm ưu tiên = mức khoá dạy × (3 − tự đánh giá), 14 ngày, rồi mở lại trang chính thức trước khi đặt lịch thi.</li>
</ul>
<p>Đọc thêm (trang chính thức):</p>
<a class="link-card" href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">HashiCorp — Infrastructure Automation certifications</span><span class="lc-sub">Trang tổng quan các chứng chỉ Terraform, kèm phiên bản sản phẩm được thi; mở lại trước khi đăng ký.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Exam Content List — Terraform Associate 004</span><span class="lc-sub">Danh sách đầy đủ 37 mục tiêu con và phần khác biệt so với đề 003.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks và custom conditions</span><span class="lc-sub">Tài liệu chính thức về check block, điều kiện tuỳ chỉnh; đọc để thấy đúng thời điểm mỗi loại chạy.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Tài liệu về state và backend; nền cho nhóm 6 của đề.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.5 — 🧪 Lab 13: A take-home on a running Terraform repo|||13.5 — 🧪 Lab 13: Bài take-home trên repo Terraform đang chạy",
      slug: "iac-13-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 13: refactor count sang for_each bằng moved, nhập kho cũ bằng import, sửa playbook có lỗi, chấm bằng máy chấm chạy Terraform thật (lộ cả chỗ máy chấm hụt), rồi Mốc dự án 13: bộ hồ sơ phỏng vấn dẫn từng câu trả lời tới bằng chứng chạy lại được.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.5 · 🧪 Chapter 13 Lab + 🛠 Project Milestone 13</span>
<h2>A first-week internship take-home: change a running Terraform repo without breaking it, fix a playbook, then explain it in your own words</h2>
<p class="lead">The four lessons of chapter 13 gave you the certification exam, Ansible skills, six interview questions and the objectives table. This lab folds them into ONE graded piece of work: a running Terraform repo you must refactor without deleting anything by mistake, an Ansible playbook with planted faults, and three spoken answers. The grader runs real Terraform, shows you where it catches faults, and also shows you where it misses one.</p>

<h3>Setting: Wednesday morning of your first internship week</h3>
<p>You are a DevOps intern at an outsourcing company. The client moved the project to your team; the old team left a Terraform repo that manages DNS and an image store. Your mentor says: "Before I give you the right to <code>apply</code>, do a small task for me. The repo uses <code>count</code>; I want it on <code>for_each</code>. The infrastructure is running, so <strong>no record may be deleted and recreated</strong>. There is also an old store created by hand in the console; bring it into code. Then read this playbook for me. This afternoon I will ask three questions out loud."</p>
<p class="note-ct">This scenario is a practice story written for the course, and the mentor is a fictional character. It is not the process of FPT Software or of any specific company. What is real: on outsourcing projects you often inherit Terraform and Ansible written by someone else, and the first useful job is changing it without breaking what runs.</p>
<p>Think of <strong>a practical exam for an electrician</strong>. The examiner does not ask "do you know how to wire"; they hand you a panel that is feeding a whole street and say: renumber the breakers, and cut power to nobody. Terraform is the same: the <strong>state</strong> (the ledger of "which resource in code matches which thing in the real world") is the breaker numbering sheet. Change the label without updating the ledger and Terraform believes the old house is gone and sends a builder to knock down walls for a new one.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS, lesson 11.2 — Terraform basics: init, plan, apply, destroy</a>: <code>init</code> downloads plugins, <code>plan</code> is the cost estimate, <code>apply</code> is the builder starting work. This lab uses exactly those three commands and spends its time on the harder part: changing what is already running.</p></div>

<h3>Map: where the four chapter 13 lessons sit in the lab</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">13.1</span><div class="lz-nbody"><div class="lz-ntitle">Terraform Associate: lifecycle, state, moved, import</div><div class="lz-nsub">Part A. Most of the grader's seven gates match Associate exam objectives: <code>fmt</code>, <code>validate</code>, <code>moved</code>, <code>import</code> and <code>validation</code>; <code>idempotent</code> (the second plan is clean) is the same idea as plan unchanged. <code>stable</code> (removing <code>www</code> deletes exactly one record) is not an exam objective; it is the practical check that keys are names, not positions.</div></div></div>
<div class="lz-node"><span class="lz-badge">13.2</span><div class="lz-nbody"><div class="lz-ntitle">Ansible: a "green" playbook is not necessarily a good one</div><div class="lz-nsub">Part B. One playbook with five violations; you fix it until the simulated checker reports 0.</div></div></div>
<div class="lz-node"><span class="lz-badge">13.3</span><div class="lz-nbody"><div class="lz-ntitle">Six interview questions: state, two people applying, drift, the plan that saved you</div><div class="lz-nsub">Part C. Three spoken answers this afternoon; you grade yourself with a rubric. The lab also gives you a "the plan that saved you" story built on real numbers.</div></div></div>
<div class="lz-node"><span class="lz-badge">13.4</span><div class="lz-nbody"><div class="lz-ntitle">Objectives mapping: know where you are weak</div><div class="lz-nsub">The closing step: you point at where the grader is weak and where you are weak. It is the same skill as reading the objectives table in lesson 13.4.</div></div></div>
</div>

<h3>Requirements</h3>
<ol>
<li><strong>Set up the lab</strong> following "Set up the exam folder", and build the "running infrastructure" from <code>de/main.tf</code>.</li>
<li><strong>Part A, Terraform:</strong> edit <code>bai-lam/main.tf</code> until <code>node cham.mjs de bai-lam</code> prints <code>7/7 gates passed</code>. Three jobs: change <code>count</code> to <code>for_each</code> so the plan creates and deletes no record; bring in the old store <code>kho-cu-01</code> with an <code>import</code> block (not by creating a new store); add a <code>validation</code> that rejects bad record names.</li>
<li><strong>Part B, Ansible:</strong> copy <code>playbook-loi.yml</code> to <code>playbook-cua-toi.yml</code> and fix it until <code>node ansible/lint-mo-phong.mjs ansible/playbook-cua-toi.yml</code> reports <code>0 vi phạm</code>.</li>
<li><strong>Part C, spoken answers:</strong> answer three questions out loud (a rename that breaks nothing; importing the old store; why "green on my machine" is not enough), at most two minutes each, and grade yourself with the rubric.</li>
<li><strong>Plant a faulty submission</strong> of your own (the sixth one), run the grader, and paste the output once when it CATCHES it and once when it PASSES after the fix.</li>
<li><strong>Project Milestone 13</strong> (end of the lesson).</li>
</ol>

<h3>Set up the exam folder</h3>
<p>You need Terraform 1.5 or newer (the <code>import</code> block exists from 1.5) and Node 22 or newer. Installation is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. This lab uses only the built-in <code>terraform_data</code> resource, so you need no cloud account and no network after installing.</p>
<pre><code class="language-bash">mkdir -p bai-thi/de bai-thi/ansible &amp;&amp; cd bai-thi
npm init -y
npm install js-yaml@4
mkdir bai-lam</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (you type it on your own machine) — on your machine you should see:</strong> a <code>node_modules/js-yaml</code> folder appears and the command ends without error. <strong>Done when:</strong> <code>terraform version</code> prints 1.5 or newer and <code>node --version</code> prints v22 or newer. The install is the only step needing the internet; every later command runs locally.</p></div>

<h3>Starting code: the exam, a repo still using count</h3>
<p>Copy the file below into <code>de/main.tf</code>. This is the "running infrastructure": three fake DNS records (<code>goc</code>, <code>www</code>, <code>api</code>) numbered by <code>count</code>, and an image store. It uses <code>terraform_data</code> (a resource built into Terraform that needs no external provider) so the lab runs on your machine without touching real DNS.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "ban_ghi" {
  type    = list(string)
  default = ["goc", "www", "api"]
}

resource "terraform_data" "dns" {
  count = length(var.ban_ghi)
  input = "&#36;{var.ban_ghi[count.index]}.labflow.test"
}

resource "terraform_data" "kho_anh" {
  input = "r2:labflow-anh"
}</code></pre>
<p>With <code>count</code>, a record's address is <code>terraform_data.dns[0]</code>, <code>[1]</code>, <code>[2]</code>: <strong>the position in the list</strong>. With <code>for_each</code> the address is <code>terraform_data.dns["goc"]</code>: <strong>the name</strong>. The same record, two different labels. Terraform compares labels in code with labels in state; a label that is not in state is treated as a new resource. Lesson 3.2 taught the difference between the two; this lab makes you switch without breaking anything.</p>
<p>Build the "running infrastructure" in your working folder:</p>
<pre><code class="language-bash">cp de/main.tf bai-lam/main.tf
cd bai-lam
terraform init
terraform apply -auto-approve
terraform state list
cd ..</code></pre>
<p>On the authoring machine (macOS arm64, Terraform 1.5.7, Node 26.8.1; yours will differ in ids and timing), those steps give:</p>
<div class="out">$ terraform init
Initializing the backend...
Initializing provider plugins...
Terraform has been successfully initialized!
[mã thoát: 0]</div>
<div class="out">$ terraform apply -auto-approve
terraform_data.kho_anh: Creation complete after 0s [id=34b00db6-88e3-4c24-dc98-184903ba4bf6]
terraform_data.dns[1]: Creation complete after 0s [id=3188ff4f-2b48-451f-0f74-e7635739adfe]
terraform_data.dns[0]: Creation complete after 0s [id=b0cda04c-331b-9e44-5213-1b2ac621a23c]
terraform_data.dns[2]: Creation complete after 0s [id=084a4f8e-0d7a-6ef6-b57d-360140a00214]
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="out">$ terraform state list
terraform_data.dns[0]
terraform_data.dns[1]
terraform_data.dns[2]
terraform_data.kho_anh
[mã thoát: 0]</div>
<p>Note the four addresses in the state ledger: three records carry <code>[0]</code>, <code>[1]</code>, <code>[2]</code>. Your goal is to give those three records names with <strong>no record deleted</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the original state</span><span class="lz-d">The grader takes <code>de/main.tf</code> and runs <code>apply</code> in a temporary folder of its own. This is the "running infrastructure".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Put your work on top</span><span class="lz-d">Your <code>main.tf</code> is copied over it. The state is still the original state.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Seven gates</span><span class="lz-d">It runs <code>fmt</code>, <code>validate</code>, <code>plan</code>, <code>apply</code>, a second <code>plan</code> and two <code>plan</code> runs with changed variables.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">One line per gate</span><span class="lz-d"><code>PASS</code> or <code>FAIL</code> with a reason, then the total <code>N/7 gates passed</code>.</span></div>
</div>

<h3>Read the grader before you run it</h3>
<p>Copy the file below into <code>cham.mjs</code> (same folder as <code>de/</code> and <code>bai-lam/</code>). Read all of it; never run what you have not read. The most important point is in the first three comment lines: <strong>the grader rebuilds the original state itself</strong> and does not trust the <code>terraform.tfstate</code> file in your folder. You will see why shortly.</p>
<pre><code class="language-javascript">// Máy chấm bài take-home: node cham.mjs &lt;thư-mục-đề&gt; &lt;thư-mục-bài-làm&gt;
// Nó TỰ dựng lại state gốc từ &lt;thư-mục-đề&gt; trong một thư mục tạm, rồi đặt main.tf của bạn lên trên.
// Nghĩa là nó KHÔNG tin tệp terraform.tfstate trong thư mục bài làm của bạn.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const chat = process.argv.includes('--chat');
const [de, bai] = process.argv.slice(2).filter((a) =&gt; !a.startsWith('--')).map((p) =&gt; path.resolve(p));
const goc = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(path.join(goc, '.run'), { recursive: true });
const tam = fs.mkdtempSync(path.join(goc, '.run', 'cham-'));
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(tam, '.tfd') };

function tf(args) {
  const r = spawnSync('terraform', args, { cwd: tam, env, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
}
const dem = (out) =&gt; {
  const m = out.match(/Plan: (?:(&#92;d+) to import, )?(&#92;d+) to add, (&#92;d+) to change, (&#92;d+) to destroy/);
  return m ? { imp: +(m[1] ?? 0), add: +m[2], chg: +m[3], del: +m[4] } : { imp: 0, add: 0, chg: 0, del: 0 };
};

// Bước 0: dựng state gốc từ đề (giống hạ tầng "đang chạy" trước khi bạn refactor)
fs.copyFileSync(path.join(de, 'main.tf'), path.join(tam, 'main.tf'));
tf(['init', '-no-color', '-input=false']);
tf(['apply', '-auto-approve', '-no-color', '-input=false']);
// Đặt bài làm của bạn lên trên
fs.copyFileSync(path.join(bai, 'main.tf'), path.join(tam, 'main.tf'));
tf(['init', '-no-color', '-input=false']);

const kq = [];
const cua = (ten, ok, lyDo) =&gt; kq.push({ ten, ok, lyDo });

const fmt = tf(['fmt', '-check', '-no-color']);
cua('fmt', fmt.code === 0, fmt.code === 0 ? 'đúng định dạng' : 'terraform fmt -check báo lệch: ' + fmt.out.trim().split('&#92;n')[0]);

const val = tf(['validate', '-no-color']);
cua('validate', val.code === 0, val.code === 0 ? 'cấu hình hợp lệ' : (val.out.match(/Error: .*/) ?? ['lỗi'])[0]);

const p1 = tf(['plan', '-no-color', '-input=false']);
const kieu = chat ? 'created|destroyed|updated in-place' : 'created|destroyed';
const dnsDoi = [...p1.out.matchAll(new RegExp(&#96;# (terraform_data&#92;&#92;.dns&#92;&#92;S*) will be (&#36;{kieu})&#96;, 'g'))].length;
cua('moved', p1.code === 0 &amp;&amp; dnsDoi === 0,
  p1.code !== 0 ? 'plan lỗi' : &#96;plan trên state gốc: &#36;{dnsDoi} thao tác &#36;{chat ? 'tạo, xoá hoặc sửa tại chỗ' : 'tạo hoặc xoá'} bản ghi dns (cần 0)&#96;);

const ap = tf(['apply', '-auto-approve', '-no-color', '-input=false']);
const sh = tf(['state', 'show', '-no-color', 'terraform_data.kho_cu']);
const idKho = (sh.out.match(/^&#92;s*id&#92;s*=&#92;s*"([^"]*)"/m) ?? [])[1];
cua('import', ap.code === 0 &amp;&amp; idKho === 'kho-cu-01',
  idKho === undefined ? 'không có terraform_data.kho_cu trong state' : idKho === 'kho-cu-01' ? 'kho_cu có id kho-cu-01 (đã nhập, không tạo mới)' : &#96;kho_cu có id &#36;{idKho} (bị TẠO MỚI, không phải nhập)&#96;);

const p2 = tf(['plan', '-no-color', '-input=false', '-detailed-exitcode']);
cua('idempotent', p2.code === 0, p2.code === 0 ? 'plan lần hai: không đổi gì' : &#96;plan lần hai thoát &#36;{p2.code}&#96;);

const p3 = tf(['plan', '-no-color', '-input=false', '-var', 'ban_ghi=["goc","api"]']);
const c3 = dem(p3.out);
cua('stable', c3.add === 0 &amp;&amp; c3.chg === 0 &amp;&amp; c3.del === 1,
  &#96;bỏ "www": &#36;{c3.add} thêm, &#36;{c3.chg} sửa, &#36;{c3.del} xoá (cần 0, 0, 1)&#96;);

const p4 = tf(['plan', '-no-color', '-input=false', '-var', 'ban_ghi=["Sai Ten"]']);
cua('validation', p4.code === 1 &amp;&amp; /Invalid value for variable/.test(p4.out),
  p4.code === 1 ? 'tên sai bị từ chối' : 'tên "Sai Ten" vẫn lọt qua plan');

let xanh = 0;
for (const k of kq) { if (k.ok) xanh++; console.log(&#96;&#36;{k.ok ? 'PASS' : 'FAIL'}  &#36;{k.ten.padEnd(11)} &#36;{k.lyDo}&#96;); }
console.log(&#96;&#36;{xanh}/&#36;{kq.length} gates passed&#96;);
fs.rmSync(tam, { recursive: true, force: true });
process.exit(xanh === kq.length ? 0 : 1);</code></pre>
<table><thead><tr><th>Gate</th><th>Question</th><th>Fault it catches</th></tr></thead><tbody>
<tr><td><code>fmt</code></td><td>Is <code>terraform fmt -check</code> clean</td><td>Bad formatting, noisy review diffs</td></tr>
<tr><td><code>validate</code></td><td>Is the configuration valid</td><td>Syntax errors, wrong references</td></tr>
<tr><td><code>moved</code></td><td>Does the plan on the original state create or delete any dns record</td><td>Switching <code>count</code> to <code>for_each</code> without <code>moved</code>: three records deleted and rebuilt</td></tr>
<tr><td><code>import</code></td><td>After apply, does <code>kho_cu</code> have id <code>kho-cu-01</code></td><td>Writing a resource without <code>import</code>: Terraform CREATES a new store with a random id</td></tr>
<tr><td><code>idempotent</code></td><td>Does the second plan exit 0</td><td>A configuration that always wants a change (lesson 7.3 teaches the same idea for Ansible)</td></tr>
<tr><td><code>stable</code></td><td>Removing <code>www</code> from the list: is the plan exactly 1 delete, 0 add, 0 change</td><td>Keys chosen by position instead of name</td></tr>
<tr><td><code>validation</code></td><td>Is the name <code>"Sai Ten"</code> rejected</td><td>Forgetting to guard the input</td></tr>
</tbody></table>
<h3>Trial 1: the untouched exam, only 4/7</h3>
<p>Run the grader on <code>de</code> itself (the exam with nothing changed):</p>
<pre><code class="language-bash">node cham.mjs de de</code></pre>
<div class="out">$ node cham.mjs de de
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
FAIL  import      không có terraform_data.kho_cu trong state
PASS  idempotent  plan lần hai: không đổi gì
FAIL  stable      bỏ "www": 0 thêm, 1 sửa, 1 xoá (cần 0, 0, 1)
FAIL  validation  tên "Sai Ten" vẫn lọt qua plan
4/7 gates passed
[mã thoát: 1]</div>
<p>Four gates are green though you have done nothing. That is the lesson: <code>fmt</code>, <code>validate</code>, <code>moved</code> and <code>idempotent</code> are green <strong>because there is nothing yet to break</strong>. A green gate only means something if that gate could have gone red. The three red gates are your three jobs: the old store, records by name, a guard on names. Look at the <code>stable</code> gate: with <code>count</code>, dropping <code>www</code> gives "0 add, 1 change, 1 destroy": Terraform deletes the last record and <strong>changes</strong> the middle one (<code>api</code> slides up into the place of <code>www</code>). On real DNS that is a record changing content when you did not intend it. Lesson 13.3 showed you this in Question 4; here you fix it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "green" is not "done".</strong> Seeing 4/7 green when you run the grader on an empty exam is normal. If you submit after looking only at the green count and not at each line, you are trusting a number, not evidence. Each time you see green, ask: "has this gate ever been red?". Lesson 12.5 said this about graders; this lab repeats it because it is the most common beginner mistake.</p></div>

<h3>Part B: read a playbook with faults</h3>
<p>Lesson 13.2 taught that a green playbook is not necessarily a good one. Here is the old team's playbook; save it as <code>ansible/playbook-loi.yml</code> (task names are kept in English because they are identifiers):</p>
<pre><code class="language-yaml">---
- name: Prepare the LabFlow host
  hosts: labflow
  become: true
  tasks:
    - name: Install Docker and ufw
      apt:
        name:
          - docker.io
          - ufw
        state: latest

    - name: Check Docker version
      ansible.builtin.command: docker --version

    - ansible.builtin.command: /usr/local/bin/init-db.sh

    - name: Keep nginx enabled
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<p>The authoring machine has no Ansible or <code>ansible-lint</code>, so the checker below is a <strong>SIMULATION</strong>: it reads the YAML with js-yaml and applies exactly <strong>four rules, by the names in the ansible-lint documentation</strong>. It skips everything else the real ansible-lint does (dozens of rules, reading roles, checking Jinja syntax). Copy it into <code>ansible/lint-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG ansible-lint: đọc playbook bằng js-yaml và áp bốn luật. Không phải ansible-lint thật.
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2];
const plays = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải ansible-lint thật) — bốn luật theo tên trong tài liệu ansible-lint (ansible.readthedocs.io/projects/lint)');
console.log(&#96;khoá cấp cao của play đầu: &#36;{Object.keys(plays[0]).join(', ')}&#96;);

const LOI = [];
const KHONG_PHAI_MODULE = ['name', 'become', 'when', 'register', 'changed_when', 'args', 'vars', 'notify', 'tags', 'loop'];
const modun = (t) =&gt; Object.keys(t).find((k) =&gt; !KHONG_PHAI_MODULE.includes(k));
const LENH = new Set(['command', 'shell', 'ansible.builtin.command', 'ansible.builtin.shell']);
const MODULE_LOI = new Set(['apt', 'command', 'shell', 'service', 'copy', 'template', 'file', 'systemd']);

for (const play of plays) {
  play.tasks.forEach((t, i) =&gt; {
    const ten = t.name ?? &#96;(task #&#36;{i + 1} không có tên)&#96;;
    const mod = modun(t);
    if (!t.name) LOI.push([ten, 'name[missing]', 'task không có name']);
    if (MODULE_LOI.has(mod)) LOI.push([ten, 'fqcn[action-core]', &#96;dùng "&#36;{mod}" thay vì ansible.builtin.&#36;{mod}&#96;]);
    const args = typeof t[mod] === 'object' &amp;&amp; t[mod] ? t[mod] : {};
    if (['apt', 'ansible.builtin.apt'].includes(mod) &amp;&amp; args.state === 'latest') LOI.push([ten, 'package-latest', 'state: latest — mỗi lần chạy có thể đổi phiên bản gói']);
    const coBuoc = 'changed_when' in t || t.args?.creates || t.args?.removes;
    if (LENH.has(mod) &amp;&amp; !coBuoc) LOI.push([ten, 'no-changed-when', &#96;&#36;{mod} luôn báo "changed", kể cả khi không đổi gì&#96;]);
  });
}
for (const [ten, luat, lyDo] of LOI) console.log(&#96;FAIL  &#36;{luat.padEnd(18)} &#36;{ten} — &#36;{lyDo}&#96;);
console.log(LOI.length ? &#96;&#36;{LOI.length} vi phạm&#96; : '0 vi phạm');
process.exit(LOI.length ? 1 : 0);</code></pre>
<pre><code class="language-bash">node ansible/lint-mo-phong.mjs ansible/playbook-loi.yml</code></pre>
<div class="out">$ node ansible/lint-mo-phong.mjs ansible/playbook-loi.yml
MÔ PHỎNG (không phải ansible-lint thật) — bốn luật theo tên trong tài liệu ansible-lint (ansible.readthedocs.io/projects/lint)
khoá cấp cao của play đầu: name, hosts, become, tasks
FAIL  fqcn[action-core]  Install Docker and ufw — dùng "apt" thay vì ansible.builtin.apt
FAIL  package-latest     Install Docker and ufw — state: latest — mỗi lần chạy có thể đổi phiên bản gói
FAIL  no-changed-when    Check Docker version — ansible.builtin.command luôn báo "changed", kể cả khi không đổi gì
FAIL  name[missing]      (task #3 không có tên) — task không có name
FAIL  no-changed-when    (task #3 không có tên) — ansible.builtin.command luôn báo "changed", kể cả khi không đổi gì
5 vi phạm
[mã thoát: 1]</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">fqcn[action-core]</span><span class="lz-v">Call modules by their full name (<code>ansible.builtin.apt</code>) so they cannot be mixed up with a same-named module from another collection.</span></div>
<div class="lz-layer"><span class="lz-k">package-latest</span><span class="lz-v"><code>state: latest</code> lets every run upgrade a package: same playbook, two machines, two results.</span></div>
<div class="lz-layer"><span class="lz-k">no-changed-when</span><span class="lz-v"><code>command</code> always reports "changed". A second run still shows "changed" though nothing changed, and you lose the ability to see which run really changed something.</span></div>
<div class="lz-layer"><span class="lz-k">name[missing]</span><span class="lz-v">An unnamed task turns the run log into "TASK [ansible.builtin.command]", hard to read at 2 a.m.</span></div>
</div>
<p>Note: these four rule names appear on the ansible-lint rules list page (read on 09/12/2026), but the real tool does not run on the authoring machine. On your machine, install <code>ansible-lint</code> from the official page, run it on the same file and compare with the table above.</p>

<h3>Part C: three spoken answers this afternoon</h3>
<p>The mentor asks out loud. Record on your phone, at most two minutes each, in Vietnamese (if the interview is in English, repeat in English afterwards). Shape of each answer: <strong>one direct answer → why → one number or one command you ran in this lab</strong>.</p>
<ol>
<li>"You just changed count to for_each and the plan is clean. How did you do it, and why not <code>state mv</code>?"</li>
<li>"The old store was made by hand in the console. How do you bring it into Terraform, and how do you know it is in?"</li>
<li>"You ran the grader on your machine and it is green. Why do I still not trust it?"</li>
</ol>
<p>Questions 1 and 2 revise Question 5 of lesson 13.3 (import, drift). Question 3 is what this lab teaches by itself: trust evidence that can be re-run on a DIFFERENT machine, not "it is green on mine". Model answers for all three are in the solution section.</p>

<h3>Hints in three levels</h3>
<p>Try first. Open level 1 only when stuck, then 2, then 3.</p>
<h4>Level 1: a direction</h4>
<p>For the relabel: what tells Terraform "the record that used to be number 0 is now called <code>goc</code>"? The answer must live <strong>in the code</strong>, so teammates and CI, who do not have your machine, receive it too. For the old store: there is a block in code meant for "a resource that already exists; take it into the state".</p>
<h4>Level 2: closer</h4>
<p>The relabel block is <code>moved</code> with two attributes, <code>from</code> and <code>to</code>; write three blocks, one per record. The import block is <code>import</code> with <code>to</code> (the address in code) and <code>id</code> (the real-world identifier; in the lab it is <code>kho-cu-01</code>). The name guard is <code>validation</code> inside the <code>variable</code> block with <code>condition</code> and <code>error_message</code>; use <code>can(regex(...))</code>.</p>
<h4>Level 3: near the solution</h4>
<p>Change <code>count = length(var.ban_ghi)</code> to <code>for_each = toset(var.ban_ghi)</code> and <code>var.ban_ghi[count.index]</code> to <code>each.key</code>. Add three <code>moved</code> blocks like <code>from = terraform_data.dns[0]</code>, <code>to = terraform_data.dns["goc"]</code>. Add a <code>kho_cu</code> resource with an <code>import</code> block using <code>id = "kho-cu-01"</code>. Guard names with <code>alltrue([for t in var.ban_ghi : can(regex("^[a-z0-9-]+$", t))])</code>.</p>
<p>Reading that guard and <code>toset</code>: the <code>for</code> expression walks the names and builds a list of true/false, one per name; <code>can(regex(...))</code> returns true when the name matches the pattern and false instead of an error when it does not; <code>alltrue</code> demands that every item is true. <code>toset</code> turns the list into a set so its values can serve as the keys of <code>for_each</code> (which accepts only a map or a set of strings, not a list).</p>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Part A: seven Terraform gates</td><td>3</td><td>Your output shows <code>7/7 gates passed</code> on <code>bai-lam</code>; you can say what each gate checks</td></tr>
<tr><td>Understand <code>moved</code> over <code>state mv</code></td><td>1.5</td><td>You explain it from the "my machine is clean, the grader is red" output in the solution section: <code>state mv</code> edits ONE copy of the state, <code>moved</code> lives in code so everyone receives it</td></tr>
<tr><td>Part B: playbook</td><td>1.5</td><td><code>0 vi phạm</code> on <code>playbook-cua-toi.yml</code>; you explain two of the four rules in your own words</td></tr>
<tr><td>A faulty submission you planted yourself</td><td>2</td><td>Output once when the grader CATCHES it (exactly one gate red, the gate you predicted beforehand) and once when it PASSES after the fix</td></tr>
<tr><td>Part C: three spoken answers</td><td>1.5</td><td>Each ≤ 2 minutes with a direct answer, a "why", and one real number or command from the lab</td></tr>
<tr><td>Honesty about the simulation</td><td>0.5</td><td>Your submission says: Terraform is the real tool, the Ansible part is a simulation</td></tr>
</tbody></table>

<h3>What the grader catches, and what it does NOT</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Catches</span><span class="lz-v">formatting, syntax, relabels that delete and rebuild, an import turned into a create, a plan that always wants a change, keys chosen by position, missing input guards, four playbook rules.</span></div>
<div class="lz-layer"><span class="lz-k">Does NOT catch</span><span class="lz-v">a silent edit of a record's value (the first version of the <code>moved</code> gate counts only creates and deletes and ignores in-place changes: you will see it in the solution section); real infrastructure that differs from <code>terraform_data</code> (API limits, partial failures); someone editing by hand in the console (drift); an over-broad token.</span></div>
<div class="lz-layer"><span class="lz-k">Foundation of every gate</span><span class="lz-v">A person decides which gates are worth having, and reads the result. A grader shortens the checking; it does not replace judgement.</span></div>
</div>
<p>Two real incidents place this boundary in context (stated only to the extent the official sources allow):</p>
<ul>
<li><strong>GitLab.com, 31/01/2017</strong> (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">official postmortem</a>): while handling a replication incident, data on the primary database host was deleted by mistake; GitLab.com was down for hours and permanently lost data changes in roughly 17:20–00:00 UTC. The usable snapshot was one an engineer had taken by hand about 6 hours before, because several other backup mechanisms did not work as people believed. Lesson for this lab: until a check has been shown a real fault, you do not know whether it catches one.</li>
<li><strong>S3 us-east-1, February 2017</strong> (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS official summary</a>): an operations command with one mistyped parameter had a wider effect than intended. That was not an IaC incident, but the lesson is the same: a large change must be visible before it runs. That is the job of <code>plan</code>, and it is why the <code>moved</code> gate reads the plan.</li>
</ul>
<p>From cuongthai.com: an sshd config file whose name began with <code>70-</code> lost to the file <code>50-cloud-init</code>. The file was written correctly, "green" at every writing step, and still <strong>had no effect</strong>. It is the same kind of fault as a grader that misses: checking what you wrote, not what actually runs.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if you forget <code>moved</code> and just <code>apply</code>?</strong> With <code>terraform_data</code> you lose three old ids and get three new ones. With real DNS records, the records are deleted and recreated; in between, that name may not resolve. That is why <code>plan</code> comes first.</li>
<li><strong>What if the grader fails halfway?</strong> It builds in a temporary folder under <code>.run/</code> and deletes it at the end. A failure midway may leave a <code>cham-…</code> folder; delete <code>.run/</code> by hand and leave your own folder alone.</li>
<li><strong>What if your Terraform is newer than 1.5.7?</strong> The current version when this was written was 1.17.3 (<code>checkpoint-api.hashicorp.com</code>, read 08/12/2026). The plan wording may differ slightly; <code>fmt</code>, <code>moved</code> and <code>import</code> work as above. If the <code>Plan:</code> line changes wording, fix the regex in the <code>dem</code> function of the grader.</li>
<li><strong>What if you reorder blocks in <code>main.tf</code>?</strong> It makes no difference: Terraform reads the dependency graph, not line order.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li><strong>A refactor goes through a pull request with the plan attached.</strong> The reviewer reads the <code>Plan:</code> line and looks for the words "destroy" and "replace" before reading code. The <code>moved</code> gate in this lab automates exactly that.</li>
<li><strong>A <code>moved</code> block lives in code, not in a hand-typed command.</strong> Teammates and CI, who do not have your terminal, receive the same relabel. Keep the <code>moved</code> block until every environment has applied: remove it early and an environment that has not yet applied will again see "delete then create".</li>
<li><strong>Inheriting someone else's repo</strong> is common on outsourcing projects. First job: run a read-only <code>plan</code>, see whether it is clean (if not: drift, or code that was never merged), check the backend and who can touch the state, scan for secrets. Nobody should <code>apply</code> before knowing what the plan says.</li>
<li><strong>Playbooks go into the pipeline through <code>ansible-lint</code>.</strong> The four rules in this lab are the gates interns hit most in week one.</li>
<li><strong>A runbook for a broken state or a stuck lock</strong> (lessons 4.4 and 4.2): written down and rehearsed.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>Intern/fresher level — "How do you change <code>count</code> to <code>for_each</code> without breaking the infrastructure?"</strong></p>
<p><em>Model answer:</em> "I write a <code>moved</code> block for each record, from the address with a number to the address with a name. Then <code>terraform plan</code> must show 0 to create and 0 to destroy. I see the 'has moved' lines in the plan before I <code>apply</code>." <em>Follow-up:</em> "How is that different from <code>state mv</code>?" Answer: <code>state mv</code> is typed by hand and edits exactly one state at once (the local file, or the shared remote state), with no review, and must be repeated for every environment; <code>moved</code> lives in code, so it goes through the pull request and every environment receives it at the next plan/apply. <em>Common mistake:</em> saying "I <code>destroy</code> and then <code>apply</code> again", or using <code>state mv</code> and telling nobody.</p>
<p><strong>Intern/fresher level — "A resource already exists in the console. How do you bring it into Terraform?"</strong></p>
<p><em>Model answer:</em> "I write a <code>resource</code> block that matches reality, add an <code>import</code> block with the address and the real-world id, run <code>plan</code>, and I am only done when the second plan is clean." <em>Follow-up:</em> "What if you only write the <code>resource</code> and skip <code>import</code>?" Terraform will create a new one (in the lab a random id instead of <code>kho-cu-01</code>; on a real service it may report a conflict or make a second copy). <em>Common mistake:</em> thinking that writing a <code>resource</code> makes Terraform recognise the thing that already exists.</p>
<p><strong>1–2 years level — "How do you know the plan in the PR matches the plan at apply time?"</strong></p>
<p><em>Model answer:</em> "I save the plan to a file (<code>-out</code>) at review time and apply that exact file; I do not run a fresh plan at apply time." <em>Follow-up:</em> "What if the state changed in between?" Terraform refuses the old plan file. <em>Common mistake:</em> re-running <code>apply</code> without a plan file and believing it is the same.</p>
<p><strong>3+ years level — "You inherit the old team's Terraform repo. What do you do in week one?"</strong></p>
<p><em>Model answer:</em> "Read before touching: where is the backend, who has access, is the state encrypted. Run a read-only plan. If the plan wants changes while nobody changed code, that is drift; I record it and ask, I do not rush to fix it. Rebuild everything in a test environment to learn whether it really rebuilds." <em>Follow-up:</em> "Does a clean plan prove the repo is right?" No: it only proves code matches state; other things (secrets, data) must be checked separately. <em>Common mistake:</em> "let me just apply and see" on a real environment.</p>

<h3>For cuongthai.com: when is all this worth it</h3>
<p>cuongthai.com today is one VPS, Docker Compose and the <code>deploy-nha.sh</code> script. There is no DNS record you fear losing to a refactor: you edit in the Cloudflare console and you are done. One VPS plus one script is still enough when there is one person, one environment and little change. A grader like this is worth it when <strong>someone else will touch your infrastructure</strong> (a group project, an internship, an outsourcing project) or when you are about to refactor something you cannot undo. This lab is practice for that situation, not a reason to build Terraform for a one-person website.</p>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Change a record's content in your work (for example <code>.test</code> to <code>.com</code>), run the grader and guess whether it is green or red. Then open the solution section to compare.</li>
<li>Write an eighth gate: <code>terraform plan -refresh-only -detailed-exitcode</code> exits 0 = no drift, 2 = drift (without <code>-detailed-exitcode</code> it exits 0 even when there is drift, so the gate could never go red). What does it catch that the other seven do not? Careful: with <code>terraform_data</code> nothing outside Terraform can change it, so this gate is always green here, the very fault "a gate that has never been red" this lab warns about. It only means something on real cloud resources that someone edited by hand.</li>
<li>Run the real <code>ansible-lint</code> on <code>playbook-loi.yml</code> (if you have it) and count what it reports beyond the four simulated rules.</li>
</ul>

<h3>🛠 Project Milestone 13</h3>
<p>Do this on the topic you registered in Section 0 (LabFlow or your own). Earlier milestones gave you an infrastructure repo that runs and has been rehearsed. Milestone 13 turns it into something you <strong>carry into the interview room</strong>: a file set that ties each answer to a piece of evidence that can be re-run.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick a real refactor</span><span class="lz-d">One change in your LabFlow repo whose plan must stay clean: a relabel, a module split, importing something that already exists.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Turn it into an exam + grader</span><span class="lz-d">A <code>de/</code> folder (before) and a <code>giai/</code> folder (after), plus a copy of <code>cham.mjs</code> adapted to your exam, at least 5 gates.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Plant two faulty submissions</span><span class="lz-d">Each faulty one is caught by exactly one gate; paste the output.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Write the file set</span><span class="lz-d"><code>docs/chuong-13.md</code>: the six interview questions of lesson 13.3, each with a file or command as evidence from your repo.</span></div>
</div>
<p><strong>Required</strong></p>
<ol>
<li>An exam of your own (<code>de/</code> and <code>giai/</code>) built from a real refactor of the infrastructure repo for your topic; your grader has at least <strong>5 gates</strong>, one of which checks that "the plan on the original state creates and deletes nothing". Paste the output for <code>de</code> (red on the gates you must work on) and for <code>giai</code> (all green).</li>
<li>At least <strong>two faulty submissions</strong> specific to your topic, each caught by exactly one gate; paste the CATCH output and the PASS output after the fix.</li>
<li><code>docs/chuong-13.md</code> with <strong>six sections</strong> (one per question of lesson 13.3), each containing: a two-minute answer in your own words, and one "evidence" line pointing to a file, command or output in your repo.</li>
<li><strong>Three things your grader does not catch</strong>, written in the same file (hints: an in-place value change, real infrastructure that differs from <code>terraform_data</code>, drift).</li>
<li>A three-row "my gaps" table: three Associate exam objectives (see lesson 13.4) where you are weak, each row with a deadline you set yourself.</li>
</ol>
<p><strong>Stretch (optional)</strong>: run your grader in GitHub Actions on every pull request (lesson 11.1); paste a plan excerpt into the PR comment; use the <code>--chat</code> flag as in the solution section.</p>
<pre><code class="language-bash">node cham.mjs de giai
node cham.mjs de bai-lam</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (your infrastructure repo and topic are not on the authoring machine) — on your machine you should see:</strong> each command prints one <code>PASS</code>/<code>FAIL</code> line per gate and a total <code>N/N gates passed</code>. <strong>Done when:</strong> <code>node cham.mjs de giai</code> is green on every gate, <code>node cham.mjs de de</code> is red exactly on the gates you predicted, and both faulty submissions are caught at the right gate.</p></div>
<table><thead><tr><th>Topic</th><th>What this milestone means</th></tr></thead><tbody>
<tr><td>LabFlow / SWP391 project site</td><td>Exam: change LabFlow's DNS record list from <code>count</code> to <code>for_each</code>; bring a hand-made R2 bucket into code with <code>import</code></td></tr>
<tr><td>Blog, portfolio</td><td>Exam: one bucket and a few DNS records; refactor record names with the plan unchanged</td></tr>
<tr><td>Node.js API with dev and prod</td><td>Exam: extract a shared block into a module for two environments, with <code>moved</code> so the state does not change</td></tr>
<tr><td>Spring Boot service</td><td>Exam: a deploy playbook with a <code>no-changed-when</code> fault; the simulated checker and the real <code>ansible-lint</code> (if you have it)</td></tr>
<tr><td>Home lab</td><td>Exam: rename the Multipass VMs in code without rebuilding them</td></tr>
<tr><td>Your own</td><td>All five required items above</td></tr>
</tbody></table>
<p><strong>Done when:</strong> your grader is green on every gate for <code>giai</code>; both faulty submissions are caught at the right gate; <code>docs/chuong-13.md</code> has all six sections and the "three things the grader does not catch" part; the "my gaps" table has three rows. After this milestone, <strong>register your end-of-course project topic</strong> if you have not yet, then take the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-5-quiz">chapter 13 quiz</a>.</p>

<h3>✅ Reference solution (read only after you have tried)</h3>
<h4>Part A: the solution file</h4>
<p>Save it as <code>giai/main.tf</code> (create the folder with <code>mkdir giai</code>, next to <code>de/</code>); the grader and the practice below read it.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "ban_ghi" {
  type    = list(string)
  default = ["goc", "www", "api"]

  validation {
    condition     = alltrue([for t in var.ban_ghi : can(regex("^[a-z0-9-]+$", t))])
    error_message = "Ten ban ghi chi gom chu thuong, so va gach noi."
  }
}

resource "terraform_data" "dns" {
  for_each = toset(var.ban_ghi)
  input    = "&#36;{each.key}.labflow.test"
}

moved {
  from = terraform_data.dns[0]
  to   = terraform_data.dns["goc"]
}

moved {
  from = terraform_data.dns[1]
  to   = terraform_data.dns["www"]
}

moved {
  from = terraform_data.dns[2]
  to   = terraform_data.dns["api"]
}

resource "terraform_data" "kho_anh" {
  input = "r2:labflow-anh"
}

import {
  to = terraform_data.kho_cu
  id = "kho-cu-01"
}

resource "terraform_data" "kho_cu" {
  input = "r2:labflow-cu"
}</code></pre>
<p>The plan on the original state: three "has moved" lines, one line importing the old store, and most important, <strong>0 add, 0 destroy</strong>:</p>
<div class="out">$ terraform plan   # main.tf = lời giải, state = hạ tầng gốc
terraform_data.kho_cu: Preparing import... [id=kho-cu-01]
  # terraform_data.dns[2] has moved to terraform_data.dns["api"]
  # terraform_data.dns[0] has moved to terraform_data.dns["goc"]
  # terraform_data.dns[1] has moved to terraform_data.dns["www"]
  # (imported from "kho-cu-01")
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<pre><code class="language-bash">node cham.mjs de giai</code></pre>
<div class="out">$ node cham.mjs de giai
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
7/7 gates passed
[mã thoát: 0]</div>
<p>Where does the <code>1 to change</code> come from? <code>terraform_data</code> is imported with an <em>empty</em> <code>input</code>, while the code writes <code>"r2:labflow-cu"</code>, so <code>kho_cu</code> is updated in place once, in the same run as the import; after that the plan is clean. This is specific to <code>terraform_data</code> (a real cloud resource usually imports with its real attributes). The <code>moved</code> gate counts only <code>dns*</code> addresses, so this one <code>kho_cu</code> change never confuses it. The same line <code>1 to import, ... 1 to change</code> therefore appears in the plans of faulty 1, faulty 3 (on your own machine) and faulty 5 too; read the other numbers there (in faulty 5, <code>4 to change</code> = 3 records + this one).</p>
<p>Apply, then plan again: the old store is imported (not created), the three records are renamed, and the answer is <code>No changes</code>.</p>
<div class="out">$ terraform apply -auto-approve
  # terraform_data.dns[2] has moved to terraform_data.dns["api"]
  # terraform_data.dns[0] has moved to terraform_data.dns["goc"]
  # terraform_data.dns[1] has moved to terraform_data.dns["www"]
terraform_data.kho_cu: Importing... [id=kho-cu-01]
terraform_data.kho_cu: Import complete [id=kho-cu-01]
Apply complete! Resources: 1 imported, 0 added, 1 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="out">$ terraform plan -detailed-exitcode
No changes. Your infrastructure matches the configuration.
[mã thoát: 0]</div>
<div class="out">$ terraform state list
terraform_data.dns["api"]
terraform_data.dns["goc"]
terraform_data.dns["www"]
terraform_data.kho_anh
terraform_data.kho_cu
[mã thoát: 0]</div>
<h4>Five faulty submissions, and which gate catches which</h4>
<p><strong>Faulty 1: <code>for_each</code> but no <code>moved</code>.</strong> The plan on the original state deletes all three numbered records and creates three named ones:</p>
<div class="out">$ terraform plan   # for_each nhưng KHÔNG có khối moved
  # terraform_data.dns[0] will be destroyed
  # terraform_data.dns[1] will be destroyed
  # terraform_data.dns[2] will be destroyed
  # terraform_data.dns["api"] will be created
  # terraform_data.dns["goc"] will be created
  # terraform_data.dns["www"] will be created
Plan: 1 to import, 3 to add, 1 to change, 3 to destroy.
[mã thoát: 0]</div>
<div class="out">$ node cham.mjs de sai-1-khong-moved
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
FAIL  moved       plan trên state gốc: 6 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<p><strong>Faulty 2: a <code>resource "kho_cu"</code> without <code>import</code>.</strong> The <code>import</code> gate is red because the new store has a random id (the id below belongs to this run):</p>
<div class="out">$ node cham.mjs de sai-2-khong-import
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
FAIL  import      kho_cu có id 4c7be3f7-1285-89f3-1738-b5f3f6225f23 (bị TẠO MỚI, không phải nhập)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<p><strong>Faulty 3: the <code>state mv</code> shortcut.</strong> The same code without <code>moved</code> as in faulty 1, but this time you "fix" it with three <code>state mv</code> commands on your own machine:</p>
<div class="out">$ terraform state mv 'terraform_data.dns[0]' 'terraform_data.dns["goc"]'
Move "terraform_data.dns[0]" to "terraform_data.dns[&#92;"goc&#92;"]"
Successfully moved 1 object(s).
$ terraform state mv 'terraform_data.dns[1]' 'terraform_data.dns["www"]'
Move "terraform_data.dns[1]" to "terraform_data.dns[&#92;"www&#92;"]"
Successfully moved 1 object(s).
$ terraform state mv 'terraform_data.dns[2]' 'terraform_data.dns["api"]'
Move "terraform_data.dns[2]" to "terraform_data.dns[&#92;"api&#92;"]"
Successfully moved 1 object(s).</div>
<p>The plan in your own folder:</p>
<div class="out">$ terraform plan   # trong thư mục của CHÍNH BẠN, sau ba lệnh state mv
  # (imported from "kho-cu-01")
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Clean. No dns record is created or deleted: your machine is fixed. Then the grader, which builds its own original state, runs on the same code:</p>
<div class="out">$ node cham.mjs de sai-3-state-mv
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
FAIL  moved       plan trên state gốc: 6 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "clean on my machine" because you edited your own state.</strong> It is the same code and the same fault as faulty 1. The only difference is that <code>state mv</code> edited ONE copy of the state, yours. In this lab the state is a file on your machine, so any other state (a teammate's copy, another environment, the grader) still shows six create-and-delete operations. With a shared remote state it is different: <code>state mv</code> changes the shared state immediately, with no pull request and no review, and anyone still on the old code sees a plan that wants to destroy and create. A <code>moved</code> block lives in code so everyone receives the same relabel. How to avoid it: always let the grader (or CI) build its own original state, and prefer <code>moved</code> over <code>state mv</code> for relabels like this.</p></div>
<p><strong>Faulty 4: no <code>validation</code>.</strong></p>
<div class="out">$ node cham.mjs de sai-4-khong-validation
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
FAIL  validation  tên "Sai Ten" vẫn lọt qua plan
6/7 gates passed
[mã thoát: 1]</div>
<p><strong>Faulty 5: the grader misses.</strong> The submission is right in every way except that it changes <code>.test</code> to <code>.com</code> in the record content. On real DNS that is three records changing content in a running environment. The first version of the grader passes all seven gates:</p>
<div class="out">$ node cham.mjs de sai-5-doi-gia-tri
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
7/7 gates passed
[mã thoát: 0]</div>
<p>Yet the plan clearly shows three records changed in place (the <code>~</code> sign):</p>
<div class="out">$ terraform plan   # trên state gốc, bài làm đã đổi .test thành .com
  # terraform_data.dns["api"] will be updated in-place
  # terraform_data.dns["goc"] will be updated in-place
  # terraform_data.dns["www"] will be updated in-place
  # terraform_data.kho_cu will be updated in-place
  # (imported from "kho-cu-01")
Plan: 1 to import, 0 to add, 4 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>The first version of the <code>moved</code> gate counts only "create" and "destroy" and ignores "update in place". Why it missed: I wrote the gate from the fault I thought of (delete and recreate), not from every way a plan can differ. Tighten it with the <code>--chat</code> flag (already in <code>cham.mjs</code>), which also counts "updated in-place":</p>
<div class="out">$ node cham.mjs de sai-5-doi-gia-tri --chat
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
FAIL  moved       plan trên state gốc: 3 thao tác tạo, xoá hoặc sửa tại chỗ bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<p>And the real solution is still green with the stricter gate:</p>
<div class="out">$ node cham.mjs de giai --chat
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo, xoá hoặc sửa tại chỗ bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
7/7 gates passed
[mã thoát: 0]</div>
<p>The same lesson as 12.5: show the grader a fault you <strong>had not thought of</strong> to find out where a gate is weak. Every miss becomes a new gate.</p>
<h4>Formatting of every .tf file in the lesson</h4>
<pre><code class="language-bash">terraform fmt -check -recursive -diff de giai sai-1-khong-moved sai-2-khong-import sai-3-state-mv sai-4-khong-validation sai-5-doi-gia-tri</code></pre>
<div class="out">$ terraform fmt -check -recursive -diff   # mọi .tf trong bài

[mã thoát: 0]</div>
<p>No output and exit code 0 mean every file is correctly formatted.</p>
<h4>Part B: the fixed playbook</h4>
<pre><code class="language-yaml">---
- name: Prepare the LabFlow host
  hosts: labflow
  become: true
  tasks:
    - name: Install Docker and ufw
      ansible.builtin.apt:
        name:
          - docker.io
          - ufw
        state: present

    - name: Check Docker version
      ansible.builtin.command: docker --version
      changed_when: false

    - name: Initialise the database once
      ansible.builtin.command: /usr/local/bin/init-db.sh
      args:
        creates: /var/lib/labflow/.db-ready

    - name: Keep nginx enabled
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<div class="out">$ node ansible/lint-mo-phong.mjs ansible/playbook-tot.yml
MÔ PHỎNG (không phải ansible-lint thật) — bốn luật theo tên trong tài liệu ansible-lint (ansible.readthedocs.io/projects/lint)
khoá cấp cao của play đầu: name, hosts, become, tasks
0 vi phạm
[mã thoát: 0]</div>
<p>Four fixes: the full name <code>ansible.builtin.apt</code> (fqcn); <code>state: present</code> instead of <code>latest</code> (package-latest); <code>changed_when: false</code> for the read-only command and <code>creates:</code> for the run-once command (no-changed-when); a <code>name</code> for the third task (name[missing]). This is the result of a <strong>simulation</strong> (reading YAML and comparing against each rule), not of the real <code>ansible-lint</code>.</p>
<h4>Part C: model answers</h4>
<p><strong>Question 1:</strong> "I write three <code>moved</code> blocks, one per record, from the numbered address to the named address. The plan on the original state shows 0 to add and 0 to destroy. I do not use <code>state mv</code> because that command edits only one state, by hand and without review; in this lab every other state would still show six create and delete operations. <code>moved</code> lives in code so every environment receives it." <strong>Question 2:</strong> "I write a <code>resource</code> that matches reality and add <code>import</code> with the id <code>kho-cu-01</code>. I know it is in when the second plan says <code>No changes</code> and <code>state show</code> prints the id <code>kho-cu-01</code>, not a random id." <strong>Question 3:</strong> "Green on my machine only says my state is fine. The grader builds its own original state and is still red on the shortcut submission. I trust only evidence that can be re-run on another machine."</p>
<h4>How to plant the sixth faulty submission</h4>
<p>Copy <code>giai</code> to <code>sai-cua-toi</code> and break one thing: for example change a key in <code>moved</code> to a key that does not exist (<code>"wwww"</code>), or remove <code>alltrue</code>. <em>Predict first</em> which gate goes red, write it on paper, then run. If the grader goes red on a different gate than you predicted, that is when you learn the most.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>giai/main.tf</code> to <code>bai-lam/main.tf</code>. Run <code>node cham.mjs de bai-lam</code> and note the total line.</li>
<li>In <code>bai-lam/main.tf</code>, add <code>"blog"</code> to the <code>default</code> of <code>ban_ghi</code> and run the grader again. Predict first: which gate changes, and why (more than one may change)?</li>
<li>Remove the <code>moved</code> block for <code>"api"</code>. Predict first, then run. How many create or delete operations are reported?</li>
<li>Run <code>node cham.mjs de bai-lam --chat</code> and compare with the run without <code>--chat</code>.</li>
</ol><p><strong>Done when:</strong> you have two grader outputs (one for the correct version, one for the version without the <code>moved</code> of <code>"api"</code>) and you can say in words why the <code>moved</code> line differs between them.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">take-home</span><span class="v">A test you do alone, hand in, and have graded against clear criteria.</span></div>
<div class="kv"><span class="k">refactor</span><span class="v">Change how something is written without changing what runs; here the plan must create and delete nothing.</span></div>
<div class="kv"><span class="k">gate</span><span class="v">An automatic check whose result is PASS or FAIL with a reason.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">A block in code saying "the old address is now the new address", so the state is not misread as a lost resource.</span></div>
<div class="kv"><span class="k">import block</span><span class="v">A block in code saying "the thing that already exists with this id belongs at this address"; available from Terraform 1.5.</span></div>
<div class="kv"><span class="k">baseline</span><span class="v">The state before you change anything; the grader builds it itself so it does not trust your state.</span></div>
<div class="kv"><span class="k">lint</span><span class="v">Reading code and reporting violations of conventions without running it.</span></div>
<div class="kv"><span class="k">simulation</span><span class="v">A program you wrote that imitates a real tool's rules; it is not that tool.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Refactoring running infrastructure is safe only when <code>plan</code> on the original state shows 0 creates and 0 deletes; <code>moved</code> and <code>import</code> are the two blocks that achieve that.</li>
<li>A green gate means something only if that gate could have gone red; running the grader on the empty exam and on faulty submissions is how you find out.</li>
<li><code>state mv</code> edits ONE state, by hand and without review; <code>moved</code> lives in code so everyone and CI receive it.</li>
<li>A grader misses when it checks only the faults its author thought of; every miss becomes a new gate.</li>
<li>Terraform in the lab is the real tool (1.5.7); the Ansible part is a four-rule simulation and does not replace <code>ansible-lint</code>.</li>
<li>Your three spoken answers need one direct sentence, one "why" and one piece of evidence that can be re-run.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: Refactoring (moved block)</span><span class="lc-sub">The official page on the <code>moved</code> block and the ways to relabel resources without breaking state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform: Import</span><span class="lc-sub">The <code>import</code> block, how to bring in existing resources, and how to generate configuration from imported ones.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">ansible-lint: rules list</span><span class="lc-sub">The full description of each rule; use it to compare with the four simulated rules in the lesson.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem of 31/01/2017</span><span class="lc-sub">The lesson that "a check that has never caught a real fault is not yet trustworthy".</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.5 · 🧪 Lab chương 13 + 🛠 Mốc dự án 13</span>
<h2>Bài take-home tuần đầu thực tập: sửa một repo Terraform đang chạy mà không phá nó, sửa một playbook, rồi nói lại bằng lời của bạn</h2>
<p class="lead">Bốn bài của chương 13 cho bạn đề thi chứng chỉ, kỹ năng Ansible, sáu câu phỏng vấn và bảng đối chiếu đề cương. Lab này gom chúng vào MỘT bài làm được chấm: một repo Terraform đang chạy cần refactor (tái cấu trúc) mà không xoá nhầm gì, một playbook Ansible có lỗi cài sẵn, và ba câu vấn đáp. Máy chấm chạy Terraform thật, cho bạn thấy nó bắt đúng chỗ nào, và để lộ luôn chỗ nó bị hụt.</p>

<h3>Bối cảnh: sáng thứ Tư của tuần thực tập đầu tiên</h3>
<p>Bạn là intern DevOps ở một công ty outsourcing. Khách chuyển dự án cho đội của bạn; đội cũ để lại một repo Terraform đang quản lý DNS và kho ảnh. Mentor nói: "Trước khi anh cho em quyền <code>apply</code>, em làm giúp anh một bài nhỏ. Repo đang dùng <code>count</code>, anh muốn nó dùng <code>for_each</code>. Hạ tầng đang chạy, <strong>không được xoá và tạo lại bản ghi nào</strong>. Có thêm một kho cũ tạo tay trên console, đưa nó vào code. Rồi em đọc giúp anh cái playbook này. Chiều anh hỏi miệng ba câu."</p>
<p class="note-ct">Tình huống trên là bài luyện tự soạn, mentor là nhân vật hư cấu. Nó không phải quy trình của FPT Software hay của công ty nào cụ thể. Điều thật là: ở dự án outsourcing bạn thường nhận lại Terraform và Ansible do người khác viết, và việc đầu tiên đáng làm là sửa nó mà không làm hỏng thứ đang chạy.</p>
<p>Hãy nghĩ tới <strong>một ca thi tay nghề của thợ điện</strong>. Giám khảo không hỏi "bạn có biết đi dây không", mà đưa một tủ điện đang cấp điện cho cả dãy phố và nói: đổi cách đánh số cầu dao, đừng ngắt điện nhà nào. Terraform cũng vậy: <strong>state</strong> (sổ ghi "tài nguyên nào trong code ứng với món nào ngoài đời") là bảng đánh số cầu dao. Đổi nhãn mà không cập nhật sổ thì Terraform tưởng nhà cũ đã mất và cho thợ đục tường dựng nhà mới.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS, bài 11.2 — Terraform cơ bản: init, plan, apply, destroy</a>: <code>init</code> tải plugin, <code>plan</code> là bản dự toán, <code>apply</code> là thợ bắt tay vào làm. Lab này dùng đúng ba lệnh đó và dành thời gian cho phần khó hơn: sửa cái đang chạy.</p></div>

<h3>Bản đồ: bốn bài chương 13 nằm ở đâu trong lab</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">13.1</span><div class="lz-nbody"><div class="lz-ntitle">Terraform Associate: vòng đời, state, moved, import</div><div class="lz-nsub">Phần A. Phần lớn bảy cửa của máy chấm ứng với mục tiêu đề Associate: <code>fmt</code>, <code>validate</code>, <code>moved</code>, <code>import</code> và <code>validation</code>; <code>idempotent</code> (plan lần hai sạch) là cùng ý với plan không đổi. <code>stable</code> (bỏ <code>www</code> thì xoá đúng một bản ghi) không phải mục tiêu đề thi, đó là kiểm tra thực tế rằng khoá là tên chứ không phải vị trí.</div></div></div>
<div class="lz-node"><span class="lz-badge">13.2</span><div class="lz-nbody"><div class="lz-ntitle">Ansible: playbook "xanh" chưa chắc tốt</div><div class="lz-nsub">Phần B. Một playbook có năm vi phạm; bạn sửa tới khi bộ kiểm mô phỏng báo 0.</div></div></div>
<div class="lz-node"><span class="lz-badge">13.3</span><div class="lz-nbody"><div class="lz-ntitle">Sáu câu phỏng vấn: state, hai người apply, drift, plan cứu bạn</div><div class="lz-nsub">Phần C. Ba câu vấn đáp chiều nay; bạn tự chấm bằng rubric. Lab còn cho bạn "câu chuyện plan cứu bạn" dựa trên số thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">13.4</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu đề cương: biết mình hổng chỗ nào</div><div class="lz-nsub">Kết bài: bạn chỉ ra chỗ máy chấm hổng và chỗ bạn hổng. Cùng một kỹ năng với việc đọc bảng mục tiêu ở bài 13.4.</div></div></div>
</div>

<h3>Yêu cầu</h3>
<ol>
<li><strong>Dựng lab</strong> theo mục "Dựng thư mục thi" và dựng "hạ tầng đang chạy" từ <code>de/main.tf</code>.</li>
<li><strong>Phần A, Terraform:</strong> sửa <code>bai-lam/main.tf</code> tới khi <code>node cham.mjs de bai-lam</code> ra <code>7/7 gates passed</code>. Ba việc: đổi <code>count</code> thành <code>for_each</code> mà plan không tạo hay xoá bản ghi nào; nhập kho cũ <code>kho-cu-01</code> bằng <code>import</code> block (không tạo kho mới); thêm <code>validation</code> chặn tên bản ghi sai.</li>
<li><strong>Phần B, Ansible:</strong> chép <code>playbook-loi.yml</code> thành <code>playbook-cua-toi.yml</code> và sửa tới khi <code>node ansible/lint-mo-phong.mjs ansible/playbook-cua-toi.yml</code> báo <code>0 vi phạm</code>.</li>
<li><strong>Phần C, vấn đáp:</strong> trả lời thành tiếng ba câu (đổi nhãn mà không phá; nhập kho cũ; vì sao "xanh ở máy em" chưa đủ), mỗi câu tối đa hai phút, tự chấm theo rubric.</li>
<li><strong>Tự cài một bài làm sai</strong> của riêng bạn (bài thứ sáu), cho máy chấm chạy, và dán output một lần BẮT và một lần CHO QUA sau khi sửa.</li>
<li><strong>Mốc dự án 13</strong> (cuối bài).</li>
</ol>

<h3>Dựng thư mục thi</h3>
<p>Bạn cần Terraform từ 1.5 trở lên (khối <code>import</code> có từ 1.5) và Node 22 trở lên. Cách cài đã có ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Lab này chỉ dùng tài nguyên <code>terraform_data</code> dựng sẵn, nên không cần tài khoản cloud, không cần mạng sau lúc cài.</p>
<pre><code class="language-bash">mkdir -p bai-thi/de bai-thi/ansible &amp;&amp; cd bai-thi
npm init -y
npm install js-yaml@4
mkdir bai-lam</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (người học tự gõ trên máy mình) — trên máy bạn, cần thấy:</strong> thư mục <code>node_modules/js-yaml</code> xuất hiện và lệnh kết thúc không lỗi. <strong>Đạt khi:</strong> <code>terraform version</code> in số từ 1.5 trở lên và <code>node --version</code> in v22 trở lên. Phần cài mạng này là việc duy nhất cần internet; mọi lệnh sau chạy cục bộ.</p></div>

<h3>Mã khởi đầu: đề thi, một repo đang dùng count</h3>
<p>Chép tệp dưới vào <code>de/main.tf</code>. Đây là "hạ tầng đang chạy": ba bản ghi DNS giả (<code>goc</code>, <code>www</code>, <code>api</code>) đánh số theo <code>count</code>, và một kho ảnh. Dùng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không cần provider ngoài) để lab chạy được ở máy bạn mà không đụng DNS thật.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "ban_ghi" {
  type    = list(string)
  default = ["goc", "www", "api"]
}

resource "terraform_data" "dns" {
  count = length(var.ban_ghi)
  input = "&#36;{var.ban_ghi[count.index]}.labflow.test"
}

resource "terraform_data" "kho_anh" {
  input = "r2:labflow-anh"
}</code></pre>
<p>Với <code>count</code>, địa chỉ của bản ghi là <code>terraform_data.dns[0]</code>, <code>[1]</code>, <code>[2]</code>: <strong>số thứ tự trong danh sách</strong>. Với <code>for_each</code> địa chỉ là <code>terraform_data.dns["goc"]</code>: <strong>tên</strong>. Cùng một bản ghi, hai cái nhãn khác nhau. Terraform so nhãn trong code với nhãn trong state; nhãn mới không có trong state thì nó coi là tài nguyên mới. Bài 3.2 đã dạy khác biệt giữa hai cách; lab này bắt bạn đổi cách mà không phá gì.</p>
<p>Dựng "hạ tầng đang chạy" ở thư mục làm của bạn:</p>
<pre><code class="language-bash">cp de/main.tf bai-lam/main.tf
cd bai-lam
terraform init
terraform apply -auto-approve
terraform state list
cd ..</code></pre>
<p>Trên máy soạn (macOS arm64, Terraform 1.5.7, Node 26.8.1; máy bạn sẽ khác ở ID và thời gian), ba bước đó cho:</p>
<div class="out">$ terraform init
Initializing the backend...
Initializing provider plugins...
Terraform has been successfully initialized!
[mã thoát: 0]</div>
<div class="out">$ terraform apply -auto-approve
terraform_data.kho_anh: Creation complete after 0s [id=34b00db6-88e3-4c24-dc98-184903ba4bf6]
terraform_data.dns[1]: Creation complete after 0s [id=3188ff4f-2b48-451f-0f74-e7635739adfe]
terraform_data.dns[0]: Creation complete after 0s [id=b0cda04c-331b-9e44-5213-1b2ac621a23c]
terraform_data.dns[2]: Creation complete after 0s [id=084a4f8e-0d7a-6ef6-b57d-360140a00214]
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="out">$ terraform state list
terraform_data.dns[0]
terraform_data.dns[1]
terraform_data.dns[2]
terraform_data.kho_anh
[mã thoát: 0]</div>
<p>Chú ý bốn địa chỉ trong sổ state: ba bản ghi mang số <code>[0]</code>, <code>[1]</code>, <code>[2]</code>. Mục tiêu của bạn là ba bản ghi đó mang tên mà <strong>không bản ghi nào bị xoá</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng state gốc</span><span class="lz-d">Máy chấm lấy <code>de/main.tf</code>, chạy <code>apply</code> trong một thư mục tạm của nó. Đây là "hạ tầng đang chạy".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt bài làm lên trên</span><span class="lz-d">Chép <code>main.tf</code> của bạn đè lên. State vẫn là state gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bảy cửa</span><span class="lz-d">Chạy <code>fmt</code>, <code>validate</code>, <code>plan</code>, <code>apply</code>, <code>plan</code> lần hai và hai phép <code>plan</code> với biến đổi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Một dòng mỗi cửa</span><span class="lz-d"><code>PASS</code> hoặc <code>FAIL</code> kèm lý do và dòng tổng <code>N/7 gates passed</code>.</span></div>
</div>

<h3>Đọc máy chấm trước khi chạy nó</h3>
<p>Chép tệp dưới vào <code>cham.mjs</code> (cùng thư mục với <code>de/</code> và <code>bai-lam/</code>). Đọc hết; đừng chạy thứ bạn chưa đọc. Điểm quan trọng nhất nằm ở ba dòng comment đầu: <strong>máy chấm tự dựng lại state gốc</strong> và không tin tệp <code>terraform.tfstate</code> trong thư mục của bạn. Lát nữa bạn sẽ thấy vì sao.</p>
<pre><code class="language-javascript">// Take-home grader: node cham.mjs &lt;exam-folder&gt; &lt;your-folder&gt;
// It REBUILDS the original state from &lt;exam-folder&gt; in a temporary folder, then puts your main.tf on top.
// So it does NOT trust the terraform.tfstate file inside your own folder.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const chat = process.argv.includes('--chat');
const [de, bai] = process.argv.slice(2).filter((a) =&gt; !a.startsWith('--')).map((p) =&gt; path.resolve(p));
const goc = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(path.join(goc, '.run'), { recursive: true });
const tam = fs.mkdtempSync(path.join(goc, '.run', 'cham-'));
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(tam, '.tfd') };

function tf(args) {
  const r = spawnSync('terraform', args, { cwd: tam, env, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
}
const dem = (out) =&gt; {
  const m = out.match(/Plan: (?:(&#92;d+) to import, )?(&#92;d+) to add, (&#92;d+) to change, (&#92;d+) to destroy/);
  return m ? { imp: +(m[1] ?? 0), add: +m[2], chg: +m[3], del: +m[4] } : { imp: 0, add: 0, chg: 0, del: 0 };
};

// Step 0: build the original state from the exam (like the infrastructure "already running" before your refactor)
fs.copyFileSync(path.join(de, 'main.tf'), path.join(tam, 'main.tf'));
tf(['init', '-no-color', '-input=false']);
tf(['apply', '-auto-approve', '-no-color', '-input=false']);
// Put your work on top
fs.copyFileSync(path.join(bai, 'main.tf'), path.join(tam, 'main.tf'));
tf(['init', '-no-color', '-input=false']);

const kq = [];
const cua = (ten, ok, lyDo) =&gt; kq.push({ ten, ok, lyDo });

const fmt = tf(['fmt', '-check', '-no-color']);
cua('fmt', fmt.code === 0, fmt.code === 0 ? 'đúng định dạng' : 'terraform fmt -check báo lệch: ' + fmt.out.trim().split('&#92;n')[0]);

const val = tf(['validate', '-no-color']);
cua('validate', val.code === 0, val.code === 0 ? 'cấu hình hợp lệ' : (val.out.match(/Error: .*/) ?? ['lỗi'])[0]);

const p1 = tf(['plan', '-no-color', '-input=false']);
const kieu = chat ? 'created|destroyed|updated in-place' : 'created|destroyed';
const dnsDoi = [...p1.out.matchAll(new RegExp(&#96;# (terraform_data&#92;&#92;.dns&#92;&#92;S*) will be (&#36;{kieu})&#96;, 'g'))].length;
cua('moved', p1.code === 0 &amp;&amp; dnsDoi === 0,
  p1.code !== 0 ? 'plan lỗi' : &#96;plan trên state gốc: &#36;{dnsDoi} thao tác &#36;{chat ? 'tạo, xoá hoặc sửa tại chỗ' : 'tạo hoặc xoá'} bản ghi dns (cần 0)&#96;);

const ap = tf(['apply', '-auto-approve', '-no-color', '-input=false']);
const sh = tf(['state', 'show', '-no-color', 'terraform_data.kho_cu']);
const idKho = (sh.out.match(/^&#92;s*id&#92;s*=&#92;s*"([^"]*)"/m) ?? [])[1];
cua('import', ap.code === 0 &amp;&amp; idKho === 'kho-cu-01',
  idKho === undefined ? 'không có terraform_data.kho_cu trong state' : idKho === 'kho-cu-01' ? 'kho_cu có id kho-cu-01 (đã nhập, không tạo mới)' : &#96;kho_cu có id &#36;{idKho} (bị TẠO MỚI, không phải nhập)&#96;);

const p2 = tf(['plan', '-no-color', '-input=false', '-detailed-exitcode']);
cua('idempotent', p2.code === 0, p2.code === 0 ? 'plan lần hai: không đổi gì' : &#96;plan lần hai thoát &#36;{p2.code}&#96;);

const p3 = tf(['plan', '-no-color', '-input=false', '-var', 'ban_ghi=["goc","api"]']);
const c3 = dem(p3.out);
cua('stable', c3.add === 0 &amp;&amp; c3.chg === 0 &amp;&amp; c3.del === 1,
  &#96;bỏ "www": &#36;{c3.add} thêm, &#36;{c3.chg} sửa, &#36;{c3.del} xoá (cần 0, 0, 1)&#96;);

const p4 = tf(['plan', '-no-color', '-input=false', '-var', 'ban_ghi=["Sai Ten"]']);
cua('validation', p4.code === 1 &amp;&amp; /Invalid value for variable/.test(p4.out),
  p4.code === 1 ? 'tên sai bị từ chối' : 'tên "Sai Ten" vẫn lọt qua plan');

let xanh = 0;
for (const k of kq) { if (k.ok) xanh++; console.log(&#96;&#36;{k.ok ? 'PASS' : 'FAIL'}  &#36;{k.ten.padEnd(11)} &#36;{k.lyDo}&#96;); }
console.log(&#96;&#36;{xanh}/&#36;{kq.length} gates passed&#96;);
fs.rmSync(tam, { recursive: true, force: true });
process.exit(xanh === kq.length ? 0 : 1);</code></pre>
<table><thead><tr><th>Cửa</th><th>Hỏi gì</th><th>Bắt lỗi nào</th></tr></thead><tbody>
<tr><td><code>fmt</code></td><td><code>terraform fmt -check</code> có sạch không</td><td>Định dạng lệch, diff review ồn</td></tr>
<tr><td><code>validate</code></td><td>Cấu hình có hợp lệ không</td><td>Lỗi cú pháp, tham chiếu sai</td></tr>
<tr><td><code>moved</code></td><td>Plan trên state gốc có tạo hay xoá bản ghi dns nào không</td><td>Đổi <code>count</code> sang <code>for_each</code> mà thiếu <code>moved</code>: ba bản ghi bị xoá và dựng lại</td></tr>
<tr><td><code>import</code></td><td>Sau apply, <code>kho_cu</code> có id <code>kho-cu-01</code> không</td><td>Viết resource mà không <code>import</code>: Terraform TẠO một kho mới với id ngẫu nhiên</td></tr>
<tr><td><code>idempotent</code></td><td>Plan lần hai có thoát 0 không</td><td>Cấu hình luôn đòi đổi (bài 7.3 dạy cùng ý cho Ansible)</td></tr>
<tr><td><code>stable</code></td><td>Bỏ <code>www</code> khỏi danh sách thì plan có đúng 1 xoá, 0 thêm, 0 sửa không</td><td>Khoá dựa vào thứ tự thay vì tên</td></tr>
<tr><td><code>validation</code></td><td>Tên <code>"Sai Ten"</code> có bị từ chối không</td><td>Quên rào dữ liệu đầu vào</td></tr>
</tbody></table>
<h3>Chạy thử 1: đề chưa sửa, mới 4/7</h3>
<p>Chạy máy chấm lên chính <code>de</code> (đề chưa sửa gì):</p>
<pre><code class="language-bash">node cham.mjs de de</code></pre>
<div class="out">$ node cham.mjs de de
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
FAIL  import      không có terraform_data.kho_cu trong state
PASS  idempotent  plan lần hai: không đổi gì
FAIL  stable      bỏ "www": 0 thêm, 1 sửa, 1 xoá (cần 0, 0, 1)
FAIL  validation  tên "Sai Ten" vẫn lọt qua plan
4/7 gates passed
[mã thoát: 1]</div>
<p>Bốn cửa xanh dù bạn chưa làm gì. Đó là điều cần học: <code>fmt</code>, <code>validate</code>, <code>moved</code> và <code>idempotent</code> xanh <strong>vì chưa có gì để hỏng</strong>. Một cửa xanh chỉ có nghĩa khi nó từng có khả năng đỏ. Ba cửa đỏ là ba việc bạn phải làm: kho cũ, bản ghi theo tên, rào tên. Để ý cửa <code>stable</code>: bỏ <code>www</code> khỏi danh sách với <code>count</code> cho "0 thêm, 1 sửa, 1 xoá": Terraform xoá bản ghi cuối và <strong>sửa</strong> bản ghi ở giữa (<code>api</code> dồn lên chỗ <code>www</code>). Trên DNS thật, đó là một bản ghi đổi nội dung mà bạn không định đổi. Bài 13.3 đã cho bạn thấy điều này ở Câu 4; ở đây bạn sửa nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh" không phải "đã làm".</strong> Chạy máy chấm lên đề trống mà thấy 4/7 xanh là chuyện bình thường. Nếu bạn nộp bài khi chỉ nhìn số xanh mà không nhìn từng dòng, bạn đang tin một con số, không phải một bằng chứng. Mỗi lần xanh, hãy hỏi: "cửa này từng đỏ chưa?". Bài 12.5 đã nói điều này về máy chấm; lab này lặp lại vì đây là lỗi phổ biến nhất của người mới.</p></div>

<h3>Phần B: đọc một playbook có lỗi</h3>
<p>Chương 13.2 đã dạy: playbook chạy xanh chưa chắc tốt. Đây là playbook của đội cũ, lưu vào <code>ansible/playbook-loi.yml</code> (tên task giữ tiếng Anh vì là định danh):</p>
<pre><code class="language-yaml">---
- name: Prepare the LabFlow host
  hosts: labflow
  become: true
  tasks:
    - name: Install Docker and ufw
      apt:
        name:
          - docker.io
          - ufw
        state: latest

    - name: Check Docker version
      ansible.builtin.command: docker --version

    - ansible.builtin.command: /usr/local/bin/init-db.sh

    - name: Keep nginx enabled
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<p>Máy soạn không có Ansible hay <code>ansible-lint</code>, nên bộ kiểm dưới là <strong>MÔ PHỎNG</strong>: nó đọc YAML bằng js-yaml và áp đúng <strong>bốn luật theo tên trong tài liệu ansible-lint</strong>. Nó bỏ qua mọi thứ khác ansible-lint thật làm (hàng chục luật, đọc vai trò, kiểm cú pháp Jinja). Chép vào <code>ansible/lint-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of ansible-lint: reads the playbook with js-yaml and applies four rules. Not the real ansible-lint.
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2];
const plays = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải ansible-lint thật) — bốn luật theo tên trong tài liệu ansible-lint (ansible.readthedocs.io/projects/lint)');
console.log(&#96;khoá cấp cao của play đầu: &#36;{Object.keys(plays[0]).join(', ')}&#96;);

const LOI = [];
const KHONG_PHAI_MODULE = ['name', 'become', 'when', 'register', 'changed_when', 'args', 'vars', 'notify', 'tags', 'loop'];
const modun = (t) =&gt; Object.keys(t).find((k) =&gt; !KHONG_PHAI_MODULE.includes(k));
const LENH = new Set(['command', 'shell', 'ansible.builtin.command', 'ansible.builtin.shell']);
const MODULE_LOI = new Set(['apt', 'command', 'shell', 'service', 'copy', 'template', 'file', 'systemd']);

for (const play of plays) {
  play.tasks.forEach((t, i) =&gt; {
    const ten = t.name ?? &#96;(task #&#36;{i + 1} không có tên)&#96;;
    const mod = modun(t);
    if (!t.name) LOI.push([ten, 'name[missing]', 'task không có name']);
    if (MODULE_LOI.has(mod)) LOI.push([ten, 'fqcn[action-core]', &#96;dùng "&#36;{mod}" thay vì ansible.builtin.&#36;{mod}&#96;]);
    const args = typeof t[mod] === 'object' &amp;&amp; t[mod] ? t[mod] : {};
    if (['apt', 'ansible.builtin.apt'].includes(mod) &amp;&amp; args.state === 'latest') LOI.push([ten, 'package-latest', 'state: latest — mỗi lần chạy có thể đổi phiên bản gói']);
    const coBuoc = 'changed_when' in t || t.args?.creates || t.args?.removes;
    if (LENH.has(mod) &amp;&amp; !coBuoc) LOI.push([ten, 'no-changed-when', &#96;&#36;{mod} luôn báo "changed", kể cả khi không đổi gì&#96;]);
  });
}
for (const [ten, luat, lyDo] of LOI) console.log(&#96;FAIL  &#36;{luat.padEnd(18)} &#36;{ten} — &#36;{lyDo}&#96;);
console.log(LOI.length ? &#96;&#36;{LOI.length} vi phạm&#96; : '0 vi phạm');
process.exit(LOI.length ? 1 : 0);</code></pre>
<pre><code class="language-bash">node ansible/lint-mo-phong.mjs ansible/playbook-loi.yml</code></pre>
<div class="out">$ node ansible/lint-mo-phong.mjs ansible/playbook-loi.yml
MÔ PHỎNG (không phải ansible-lint thật) — bốn luật theo tên trong tài liệu ansible-lint (ansible.readthedocs.io/projects/lint)
khoá cấp cao của play đầu: name, hosts, become, tasks
FAIL  fqcn[action-core]  Install Docker and ufw — dùng "apt" thay vì ansible.builtin.apt
FAIL  package-latest     Install Docker and ufw — state: latest — mỗi lần chạy có thể đổi phiên bản gói
FAIL  no-changed-when    Check Docker version — ansible.builtin.command luôn báo "changed", kể cả khi không đổi gì
FAIL  name[missing]      (task #3 không có tên) — task không có name
FAIL  no-changed-when    (task #3 không có tên) — ansible.builtin.command luôn báo "changed", kể cả khi không đổi gì
5 vi phạm
[mã thoát: 1]</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">fqcn[action-core]</span><span class="lz-v">Gọi module bằng tên đầy đủ (<code>ansible.builtin.apt</code>) để không nhầm với module cùng tên trong bộ sưu tập khác.</span></div>
<div class="lz-layer"><span class="lz-k">package-latest</span><span class="lz-v"><code>state: latest</code> làm mỗi lần chạy có thể nâng phiên bản gói: cùng playbook, hai máy, hai kết quả.</span></div>
<div class="lz-layer"><span class="lz-k">no-changed-when</span><span class="lz-v"><code>command</code> luôn báo "changed". Chạy lần hai vẫn đỏ chữ "changed" dù không đổi gì, và bạn mất khả năng nhìn ra lần nào thật sự đổi.</span></div>
<div class="lz-layer"><span class="lz-k">name[missing]</span><span class="lz-v">Task không tên làm log chạy thành "TASK [ansible.builtin.command]" khó đọc lúc 2 giờ sáng.</span></div>
</div>
<p>Ghi chú: bốn tên luật này có trong trang danh sách luật của ansible-lint (đọc ngày 09/12/2026), nhưng công cụ thật không chạy ở máy soạn. Trên máy bạn, cài <code>ansible-lint</code> theo trang chính thức, chạy trên cùng tệp và so với bảng trên.</p>

<h3>Phần C: ba câu vấn đáp chiều nay</h3>
<p>Mentor hỏi miệng. Ghi âm điện thoại, mỗi câu tối đa hai phút, nói tiếng Việt (nếu phỏng vấn tiếng Anh thì lặp lại bằng tiếng Anh sau). Cấu trúc mỗi câu: <strong>một câu trả lời thẳng → vì sao → một con số hoặc một lệnh bạn đã chạy trong lab này</strong>.</p>
<ol>
<li>"Em vừa đổi count sang for_each mà plan sạch. Em làm thế nào, và vì sao không dùng <code>state mv</code>?"</li>
<li>"Kho cũ tạo tay trên console. Em đưa nó vào Terraform thế nào, và em biết nó đã vào chưa bằng cách nào?"</li>
<li>"Em chạy máy chấm trên máy mình xanh. Vì sao anh vẫn không tin?"</li>
</ol>
<p>Câu 1 và 2 ôn Câu 5 của bài 13.3 (import, drift). Câu 3 là thứ lab này dạy riêng: tin vào bằng chứng chạy lại được trên máy KHÁC, không tin "ở máy em xanh". Mẫu trả lời cho cả ba ở mục lời giải.</p>

<h3>Gợi ý ba bậc</h3>
<p>Tự làm trước. Kẹt mới mở bậc 1, rồi 2, rồi 3.</p>
<h4>Bậc 1: hướng nghĩ</h4>
<p>Với việc đổi nhãn: cái gì nói cho Terraform "bản ghi cũ mang số 0 giờ mang tên <code>goc</code>"? Câu trả lời phải nằm <strong>trong code</strong>, để đồng đội và CI, những người không có máy của bạn, cũng nhận được. Với kho cũ: có một khối trong code dành cho "tài nguyên đã tồn tại, hãy nhận nó vào state".</p>
<h4>Bậc 2: gần hơn</h4>
<p>Khối đổi nhãn tên là <code>moved</code> với hai thuộc tính <code>from</code> và <code>to</code>; viết ba khối, mỗi bản ghi một khối. Khối nhập tên là <code>import</code> với <code>to</code> (địa chỉ trong code) và <code>id</code> (định danh ngoài đời; trong lab là <code>kho-cu-01</code>). Rào tên là <code>validation</code> trong khối <code>variable</code> với <code>condition</code> và <code>error_message</code>; dùng <code>can(regex(...))</code>.</p>
<h4>Bậc 3: gần lời giải</h4>
<p>Đổi <code>count = length(var.ban_ghi)</code> thành <code>for_each = toset(var.ban_ghi)</code> và <code>var.ban_ghi[count.index]</code> thành <code>each.key</code>. Thêm ba <code>moved</code> kiểu <code>from = terraform_data.dns[0]</code>, <code>to = terraform_data.dns["goc"]</code>. Thêm resource <code>kho_cu</code> kèm <code>import</code> với <code>id = "kho-cu-01"</code>. Rào tên bằng <code>alltrue([for t in var.ban_ghi : can(regex("^[a-z0-9-]+$", t))])</code>.</p>
<p>Đọc câu rào và <code>toset</code>: biểu thức <code>for</code> duyệt từng tên và tạo một danh sách true/false, mỗi tên một giá trị; <code>can(regex(...))</code> trả true nếu tên khớp mẫu, và trả false (thay vì báo lỗi) nếu không khớp; <code>alltrue</code> đòi mọi phần tử đều true. <code>toset</code> biến danh sách thành tập (set) để giá trị của nó làm khoá cho <code>for_each</code> (<code>for_each</code> chỉ nhận map hoặc tập chuỗi, không nhận list).</p>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Phần A: bảy cửa Terraform</td><td>3</td><td>Output của bạn có <code>7/7 gates passed</code> trên <code>bai-lam</code>; bạn nói được mỗi cửa kiểm gì</td></tr>
<tr><td>Hiểu <code>moved</code> hơn <code>state mv</code></td><td>1,5</td><td>Giải thích được dựa trên output "máy bạn sạch, máy chấm đỏ" ở mục lời giải: <code>state mv</code> chỉ sửa MỘT bản state, <code>moved</code> nằm trong code nên mọi nơi nhận</td></tr>
<tr><td>Phần B: playbook</td><td>1,5</td><td><code>0 vi phạm</code> trên <code>playbook-cua-toi.yml</code>; giải thích được hai trong bốn luật bằng lời của bạn</td></tr>
<tr><td>Bài làm sai do bạn tự cài</td><td>2</td><td>Output một lần máy chấm BẮT (đúng một cửa đỏ, đúng cửa bạn dự đoán trước) và một lần CHO QUA sau khi sửa</td></tr>
<tr><td>Phần C: ba câu vấn đáp</td><td>1,5</td><td>Mỗi câu ≤ 2 phút, có câu trả lời thẳng, "vì sao", và một con số hoặc lệnh thật từ lab</td></tr>
<tr><td>Trung thực về mô phỏng</td><td>0,5</td><td>Bài nộp ghi rõ: Terraform là công cụ thật, phần Ansible là mô phỏng</td></tr>
</tbody></table>

<h3>Máy chấm bắt được gì, và KHÔNG bắt được gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bắt được</span><span class="lz-v">định dạng, cú pháp, đổi nhãn làm xoá và dựng lại, nhập kho cũ thành tạo kho mới, plan luôn đòi đổi, khoá chọn theo thứ tự, thiếu rào đầu vào, bốn luật playbook.</span></div>
<div class="lz-layer"><span class="lz-k">KHÔNG bắt được</span><span class="lz-v">một lần sửa im lặng giá trị bản ghi (cửa <code>moved</code> bản đầu chỉ đếm tạo và xoá, bỏ qua sửa tại chỗ: bạn sẽ thấy ở mục lời giải); hạ tầng thật khác <code>terraform_data</code> (giới hạn API, lỗi từng phần); một người sửa tay ngoài console (drift); quyền token quá rộng.</span></div>
<div class="lz-layer"><span class="lz-k">Nền của mọi cửa</span><span class="lz-v">Một người quyết định cửa nào đáng có, và đọc kết quả. Máy chấm rút ngắn việc kiểm; nó không thay phán đoán.</span></div>
</div>
<p>Hai sự cố thật đặt ranh giới này vào ngữ cảnh (chỉ nêu đúng mức nguồn chính thức cho phép):</p>
<ul>
<li><strong>GitLab.com, 31/01/2017</strong> (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem chính thức</a>): trong lúc xử lý sự cố nhân bản, dữ liệu trên máy CSDL chính bị xoá nhầm; GitLab.com ngừng nhiều giờ và mất vĩnh viễn các thay đổi dữ liệu trong khoảng 17:20–00:00 UTC. Bản snapshot dùng được là bản một kỹ sư tạo tay khoảng 6 giờ trước đó, vì nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng. Bài học cho lab này: một bộ kiểm chưa từng được cho xem một lỗi thật thì bạn chưa biết nó bắt được hay không.</li>
<li><strong>S3 us-east-1, tháng 2/2017</strong> (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">tóm tắt chính thức của AWS</a>): một lệnh vận hành gõ sai tham số khiến hậu quả lan rộng hơn dự định. Đó không phải sự cố IaC, nhưng cùng bài học: thay đổi lớn cần được nhìn thấy trước khi chạy. Đó là việc của <code>plan</code>, và là lý do cửa <code>moved</code> đọc plan.</li>
</ul>
<p>Về cuongthai.com: một tệp cấu hình sshd tên bắt đầu bằng <code>70-</code> bị tệp <code>50-cloud-init</code> thắng. Tệp đã ghi đúng, "xanh" ở mọi bước ghi, mà <strong>không có hiệu lực</strong>. Đó là cùng loại lỗi với máy chấm hụt: kiểm cái bạn ghi, không kiểm cái chạy thật.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu bạn quên <code>moved</code> và <code>apply</code> luôn thì sao?</strong> Với <code>terraform_data</code> thì mất ba id cũ và có ba id mới. Với bản ghi DNS thật thì bản ghi bị xoá rồi tạo lại; trong khoảng giữa, tên miền đó có thể không phân giải. Chính vì thế <code>plan</code> đứng trước.</li>
<li><strong>Nếu máy chấm lỗi giữa chừng?</strong> Nó dựng trong một thư mục tạm dưới <code>.run/</code> và xoá cuối lượt. Lỗi giữa chừng có thể để lại thư mục <code>cham-…</code>; xoá tay <code>.run/</code>, không đụng thư mục của bạn.</li>
<li><strong>Nếu Terraform của bạn mới hơn 1.5.7?</strong> Số hiện hành lúc soạn là 1.17.3 (<code>checkpoint-api.hashicorp.com</code>, đọc 08/12/2026). Chữ trong plan có thể khác chút; <code>fmt</code>, <code>moved</code>, <code>import</code> vẫn dùng như trên. Nếu dòng <code>Plan:</code> đổi cách viết, sửa regex ở hàm <code>dem</code> trong máy chấm.</li>
<li><strong>Nếu bạn đổi thứ tự khối trong <code>main.tf</code>?</strong> Không ảnh hưởng: Terraform đọc đồ thị phụ thuộc, không đọc theo thứ tự dòng.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Refactor đi qua pull request kèm bản plan.</strong> Người review đọc dòng <code>Plan:</code> và tìm chữ "destroy" và "replace" trước khi đọc mã. Cửa <code>moved</code> trong lab này làm tự động đúng việc đó.</li>
<li><strong>Khối <code>moved</code> nằm trong code, không nằm trong lệnh gõ tay.</strong> Đồng đội và CI, những người không có terminal của bạn, nhận cùng một phép đổi nhãn. Giữ khối <code>moved</code> cho tới khi mọi môi trường đã apply xong: xoá sớm thì môi trường chưa apply sẽ lại thấy "xoá rồi tạo".</li>
<li><strong>Nhận lại repo của người khác</strong> là việc thường gặp ở dự án outsourcing. Việc đầu: chạy <code>plan</code> chỉ đọc, xem plan có sạch không (nếu không: drift hoặc code chưa merge), kiểm backend và quyền của state, quét bí mật. Chưa ai nên <code>apply</code> trước khi biết plan nói gì.</li>
<li><strong>Playbook vào pipeline qua <code>ansible-lint</code>.</strong> Bốn luật trong lab này là cửa phổ biến nhất mà intern bị chặn ở tuần đầu.</li>
<li><strong>Runbook khi state hỏng hay khoá kẹt</strong> (bài 4.4 và 4.2): ghi sẵn, đã diễn tập.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Em đổi <code>count</code> sang <code>for_each</code> mà không phá hạ tầng thế nào?"</strong></p>
<p><em>Câu trả lời mẫu:</em> "Em viết khối <code>moved</code> cho từng bản ghi, từ địa chỉ có số sang địa chỉ có tên. Rồi <code>terraform plan</code> phải cho 0 tạo, 0 xoá. Em thấy dòng 'has moved' trong plan trước khi <code>apply</code>." <em>Đào sâu:</em> "Khác <code>state mv</code> chỗ nào?" Trả lời: <code>state mv</code> là lệnh gõ tay, sửa ngay đúng một state (tệp trên máy, hoặc state từ xa dùng chung), không ai duyệt, và phải gõ lại cho từng môi trường; <code>moved</code> nằm trong code nên đi qua pull request và mọi môi trường nhận ở lần plan/apply kế. <em>Lỗi hay gặp:</em> nói "em <code>destroy</code> rồi <code>apply</code> lại"; hoặc dùng <code>state mv</code> rồi không nói với ai.</p>
<p><strong>Cấp intern/fresher — "Tài nguyên đã có trên console, đưa vào Terraform thế nào?"</strong></p>
<p><em>Mẫu:</em> "Em viết khối <code>resource</code> khớp thực tế, thêm khối <code>import</code> với địa chỉ và id ngoài đời, chạy <code>plan</code>, và chỉ xong khi plan thứ hai sạch." <em>Đào sâu:</em> "Nếu em chỉ viết <code>resource</code> mà không <code>import</code>?" Terraform sẽ tạo mới (ở lab là id ngẫu nhiên thay vì <code>kho-cu-01</code>; ở dịch vụ thật có thể báo trùng hoặc tạo bản thứ hai). <em>Lỗi hay gặp:</em> tưởng viết <code>resource</code> là Terraform tự nhận ra món đã có.</p>
<p><strong>Cấp 1–2 năm — "Làm sao anh biết plan trong PR giống plan lúc apply?"</strong></p>
<p><em>Mẫu:</em> "Lưu plan thành tệp (<code>-out</code>) lúc review, và apply đúng tệp đó; không chạy plan mới lúc apply." <em>Đào sâu:</em> "Nếu state đổi giữa hai lúc?" Terraform từ chối tệp plan cũ. <em>Lỗi hay gặp:</em> chạy lại <code>apply</code> không có tệp plan và tin là giống.</p>
<p><strong>Cấp 3+ năm — "Nhận một repo Terraform của đội cũ. Tuần đầu anh làm gì?"</strong></p>
<p><em>Mẫu:</em> "Đọc trước khi chạm: backend ở đâu, ai có quyền, state có mã hoá không. Chạy plan chỉ đọc. Nếu plan đòi sửa trong khi không ai đổi code thì đó là drift, ghi lại và hỏi, không vội sửa. Dựng thử toàn bộ ở môi trường thử để biết nó dựng lại được thật không." <em>Đào sâu:</em> "Plan sạch có chứng minh repo đúng không?" Không: nó chỉ chứng minh code khớp state; chỗ khác (bí mật, dữ liệu) cần kiểm riêng. <em>Lỗi hay gặp:</em> "apply thử xem sao" trên môi trường thật.</p>

<h3>Với cuongthai.com: khi nào đáng làm cả cái này</h3>
<p>cuongthai.com hôm nay là một VPS, Docker Compose, và script <code>deploy-nha.sh</code>. Không có bản ghi DNS nào bạn sợ mất vì refactor: bạn sửa trên console Cloudflare và xong. Một VPS cộng một script vẫn đủ khi chỉ có một người, một môi trường, và ít thay đổi. Máy chấm kiểu này đáng làm khi <strong>một người khác sẽ chạm vào hạ tầng của bạn</strong> (đồ án nhóm, thực tập, dự án outsourcing) hoặc khi bạn sắp refactor thứ không đảo ngược được. Lab này là buổi tập cho tình huống đó, không phải lý do để dựng Terraform cho một trang web một người.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Đổi nội dung một bản ghi trong bài làm (ví dụ <code>.test</code> thành <code>.com</code>), chạy máy chấm, và đoán xem nó xanh hay đỏ. Rồi mở mục lời giải để đối chiếu.</li>
<li>Viết thêm cửa thứ tám: <code>terraform plan -refresh-only -detailed-exitcode</code> thoát 0 = không drift, 2 = có drift (thiếu <code>-detailed-exitcode</code> thì lệnh thoát 0 kể cả khi có drift, cửa không bao giờ đỏ). Nó bắt thứ gì mà bảy cửa kia không bắt? Lưu ý: với <code>terraform_data</code> không có gì bên ngoài Terraform sửa được nó, nên ở đây cửa này luôn xanh, đúng lỗi "cửa chưa từng đỏ" mà bài cảnh báo. Cửa chỉ có nghĩa trên tài nguyên cloud thật có người sửa tay.</li>
<li>Chạy <code>ansible-lint</code> thật trên <code>playbook-loi.yml</code> (nếu có) và đếm xem nó báo thêm gì ngoài bốn luật mô phỏng.</li>
</ul>

<h3>🛠 Mốc dự án 13</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (LabFlow hoặc đề riêng). Các mốc trước cho bạn repo hạ tầng chạy được và có diễn tập. Mốc 13 biến nó thành thứ bạn <strong>mang vào phòng phỏng vấn</strong>: một bộ hồ sơ dẫn từng câu trả lời tới một bằng chứng chạy lại được.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn một refactor thật</span><span class="lz-d">Một thay đổi trong repo LabFlow của bạn mà plan phải sạch: đổi nhãn, tách module, nhập một món có sẵn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biến nó thành đề + máy chấm</span><span class="lz-d">Thư mục <code>de/</code> (trước) và <code>giai/</code> (sau), cộng một bản <code>cham.mjs</code> sửa cho đề của bạn, tối thiểu 5 cửa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cài hai bài làm sai</span><span class="lz-d">Mỗi bài sai bị đúng một cửa bắt; dán output.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Viết hồ sơ</span><span class="lz-d"><code>docs/chuong-13.md</code>: sáu câu phỏng vấn của bài 13.3, mỗi câu kèm tệp hoặc lệnh bằng chứng trong repo của bạn.</span></div>
</div>
<p><strong>Bắt buộc</strong></p>
<ol>
<li>Một đề thi của riêng bạn (<code>de/</code> và <code>giai/</code>) dựng từ một refactor thật của repo hạ tầng đề tài; máy chấm của bạn có ít nhất <strong>5 cửa</strong>, trong đó có cửa kiểm "plan trên state gốc không tạo hay xoá gì". Dán output <code>de</code> (đỏ ở những cửa phải làm) và <code>giai</code> (xanh hết).</li>
<li>Ít nhất <strong>hai bài làm sai</strong> riêng của đề tài, mỗi bài bị đúng một cửa bắt; dán output BẮT và output CHO QUA sau khi sửa.</li>
<li><code>docs/chuong-13.md</code> có <strong>sáu mục</strong> (một mục cho mỗi câu ở bài 13.3), mỗi mục gồm: câu trả lời hai phút viết bằng lời của bạn, và một dòng "bằng chứng" trỏ tới tệp, lệnh hoặc output trong repo.</li>
<li><strong>Ba điều máy chấm của bạn không bắt được</strong>, viết ra trong cùng tệp (gợi ý: giá trị đổi tại chỗ, hạ tầng thật khác <code>terraform_data</code>, drift).</li>
<li>Một bảng "hổng của tôi" ba dòng: ba mục tiêu của đề Associate (xem bài 13.4) mà bạn còn yếu, mỗi dòng có hạn chót tự đặt.</li>
</ol>
<p><strong>Nâng cao (tuỳ chọn)</strong>: chạy máy chấm của bạn trong GitHub Actions trên mỗi pull request (bài 11.1); chép một đoạn plan vào bình luận PR; dùng cờ <code>--chat</code> như ở mục lời giải.</p>
<pre><code class="language-bash">node cham.mjs de giai
node cham.mjs de bai-lam</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (repo hạ tầng và đề tài của bạn không có trên máy soạn) — trên máy bạn, cần thấy:</strong> mỗi lệnh in một dòng <code>PASS</code>/<code>FAIL</code> cho mỗi cửa và dòng tổng <code>N/N gates passed</code>. <strong>Đạt khi:</strong> <code>node cham.mjs de giai</code> xanh mọi cửa, <code>node cham.mjs de de</code> đỏ đúng ở những cửa bạn dự đoán, và hai bài làm sai bị bắt đúng cửa.</p></div>
<table><thead><tr><th>Đề tài</th><th>Mốc này cụ thể là</th></tr></thead><tbody>
<tr><td>LabFlow / web đồ án SWP391</td><td>Đề thi: đổi danh sách bản ghi DNS của LabFlow từ <code>count</code> sang <code>for_each</code>; đưa bucket R2 làm tay vào code bằng <code>import</code></td></tr>
<tr><td>Blog, portfolio</td><td>Đề thi: một bucket và vài bản ghi DNS; refactor tên bản ghi mà plan không đổi</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Đề thi: tách một khối dùng chung thành module cho hai môi trường, với <code>moved</code> để state không đổi</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Đề thi: một playbook triển khai có lỗi <code>no-changed-when</code>; bộ kiểm mô phỏng và <code>ansible-lint</code> thật (nếu có)</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Đề thi: đổi tên các máy ảo Multipass trong code mà không dựng lại</td></tr>
<tr><td>Tự chọn</td><td>Đủ năm mục bắt buộc ở trên</td></tr>
</tbody></table>
<p><strong>Đạt khi:</strong> máy chấm của bạn cho <code>giai</code> xanh mọi cửa; hai bài sai bị bắt đúng cửa; <code>docs/chuong-13.md</code> đủ sáu mục và phần "ba điều máy chấm không bắt được"; bảng "hổng của tôi" đủ ba dòng. Xong mốc này, hãy <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> nếu chưa làm, rồi làm <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-5-quiz">bài kiểm tra chương 13</a>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Phần A: tệp lời giải</h4>
<p>Lưu vào <code>giai/main.tf</code> (tạo thư mục bằng <code>mkdir giai</code>, cạnh <code>de/</code>); máy chấm và phần Thực hành bên dưới đọc tệp này.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "ban_ghi" {
  type    = list(string)
  default = ["goc", "www", "api"]

  validation {
    condition     = alltrue([for t in var.ban_ghi : can(regex("^[a-z0-9-]+$", t))])
    error_message = "Ten ban ghi chi gom chu thuong, so va gach noi."
  }
}

resource "terraform_data" "dns" {
  for_each = toset(var.ban_ghi)
  input    = "&#36;{each.key}.labflow.test"
}

moved {
  from = terraform_data.dns[0]
  to   = terraform_data.dns["goc"]
}

moved {
  from = terraform_data.dns[1]
  to   = terraform_data.dns["www"]
}

moved {
  from = terraform_data.dns[2]
  to   = terraform_data.dns["api"]
}

resource "terraform_data" "kho_anh" {
  input = "r2:labflow-anh"
}

import {
  to = terraform_data.kho_cu
  id = "kho-cu-01"
}

resource "terraform_data" "kho_cu" {
  input = "r2:labflow-cu"
}</code></pre>
<p>Plan trên state gốc: ba dòng "has moved", một dòng nhập kho cũ, và quan trọng nhất <strong>0 thêm, 0 xoá</strong>:</p>
<div class="out">$ terraform plan   # main.tf = lời giải, state = hạ tầng gốc
terraform_data.kho_cu: Preparing import... [id=kho-cu-01]
  # terraform_data.dns[2] has moved to terraform_data.dns["api"]
  # terraform_data.dns[0] has moved to terraform_data.dns["goc"]
  # terraform_data.dns[1] has moved to terraform_data.dns["www"]
  # (imported from "kho-cu-01")
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<pre><code class="language-bash">node cham.mjs de giai</code></pre>
<div class="out">$ node cham.mjs de giai
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
7/7 gates passed
[mã thoát: 0]</div>
<p>Vậy <code>1 to change</code> từ đâu ra? <code>terraform_data</code> được import với <code>input</code> <em>rỗng</em>, còn code ghi <code>"r2:labflow-cu"</code>, nên <code>kho_cu</code> được sửa tại chỗ một lần ngay trong lần chạy import; sau đó plan sạch. Đây là đặc thù của <code>terraform_data</code> (tài nguyên cloud thật thường import về với đúng thuộc tính thật). Cửa <code>moved</code> chỉ đếm địa chỉ <code>dns*</code>, nên một thay đổi của <code>kho_cu</code> này không làm nó nhầm. Vì vậy dòng <code>1 to import, ... 1 to change</code> cũng có trong plan của bài sai 1, bài sai 3 (trên máy bạn) và bài sai 5; hãy đọc các con số còn lại ở đó (bài sai 5: <code>4 to change</code> = 3 bản ghi + thay đổi này).</p>
<p>Apply rồi plan lại: kho cũ được nhập (không phải tạo), ba bản ghi đổi tên và <code>No changes</code>.</p>
<div class="out">$ terraform apply -auto-approve
  # terraform_data.dns[2] has moved to terraform_data.dns["api"]
  # terraform_data.dns[0] has moved to terraform_data.dns["goc"]
  # terraform_data.dns[1] has moved to terraform_data.dns["www"]
terraform_data.kho_cu: Importing... [id=kho-cu-01]
terraform_data.kho_cu: Import complete [id=kho-cu-01]
Apply complete! Resources: 1 imported, 0 added, 1 changed, 0 destroyed.
[mã thoát: 0]</div>
<div class="out">$ terraform plan -detailed-exitcode
No changes. Your infrastructure matches the configuration.
[mã thoát: 0]</div>
<div class="out">$ terraform state list
terraform_data.dns["api"]
terraform_data.dns["goc"]
terraform_data.dns["www"]
terraform_data.kho_anh
terraform_data.kho_cu
[mã thoát: 0]</div>
<h4>Năm bài làm hỏng, và cái nào bị bắt ở đâu</h4>
<p><strong>Bài sai 1: <code>for_each</code> nhưng thiếu <code>moved</code>.</strong> Plan trên state gốc xoá cả ba bản ghi có số và tạo ba bản ghi có tên:</p>
<div class="out">$ terraform plan   # for_each nhưng KHÔNG có khối moved
  # terraform_data.dns[0] will be destroyed
  # terraform_data.dns[1] will be destroyed
  # terraform_data.dns[2] will be destroyed
  # terraform_data.dns["api"] will be created
  # terraform_data.dns["goc"] will be created
  # terraform_data.dns["www"] will be created
Plan: 1 to import, 3 to add, 1 to change, 3 to destroy.
[mã thoát: 0]</div>
<div class="out">$ node cham.mjs de sai-1-khong-moved
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
FAIL  moved       plan trên state gốc: 6 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<p><strong>Bài sai 2: có <code>resource "kho_cu"</code> mà không <code>import</code>.</strong> Cửa <code>import</code> đỏ vì kho mới có id ngẫu nhiên (id bạn thấy dưới đây là của lần chạy này):</p>
<div class="out">$ node cham.mjs de sai-2-khong-import
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
FAIL  import      kho_cu có id 4c7be3f7-1285-89f3-1738-b5f3f6225f23 (bị TẠO MỚI, không phải nhập)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<p><strong>Bài sai 3: đi đường tắt <code>state mv</code>.</strong> Cùng code thiếu <code>moved</code> như bài sai 1, nhưng lần này bạn "sửa" bằng ba lệnh <code>state mv</code> trên máy mình:</p>
<div class="out">$ terraform state mv 'terraform_data.dns[0]' 'terraform_data.dns["goc"]'
Move "terraform_data.dns[0]" to "terraform_data.dns[&#92;"goc&#92;"]"
Successfully moved 1 object(s).
$ terraform state mv 'terraform_data.dns[1]' 'terraform_data.dns["www"]'
Move "terraform_data.dns[1]" to "terraform_data.dns[&#92;"www&#92;"]"
Successfully moved 1 object(s).
$ terraform state mv 'terraform_data.dns[2]' 'terraform_data.dns["api"]'
Move "terraform_data.dns[2]" to "terraform_data.dns[&#92;"api&#92;"]"
Successfully moved 1 object(s).</div>
<p>Plan ở thư mục của chính bạn:</p>
<div class="out">$ terraform plan   # trong thư mục của CHÍNH BẠN, sau ba lệnh state mv
  # (imported from "kho-cu-01")
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Sạch. Không một bản ghi dns nào bị tạo hay xoá: máy bạn đã sửa. Rồi máy chấm, vốn dựng state gốc riêng, chạy trên cùng code:</p>
<div class="out">$ node cham.mjs de sai-3-state-mv
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
FAIL  moved       plan trên state gốc: 6 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ở máy em sạch" vì em đã sửa state của em.</strong> Đây là cùng một mã, cùng một lỗi như bài sai 1. Khác nhau duy nhất là <code>state mv</code> đã sửa MỘT bản state, của bạn. Trong lab, state là tệp trên máy bạn, nên mọi state khác (bản của đồng đội, môi trường khác, máy chấm) vẫn thấy sáu thao tác tạo và xoá. Với state từ xa dùng chung thì khác: <code>state mv</code> đổi ngay state chung, không qua pull request, không ai duyệt, và ai còn ở mã cũ sẽ thấy plan đòi xoá rồi tạo. Khối <code>moved</code> nằm trong code nên mọi nơi nhận cùng phép đổi nhãn. Cách tránh: luôn cho máy chấm (hoặc CI) dựng state gốc riêng, và ưu tiên <code>moved</code> hơn <code>state mv</code> khi đổi nhãn kiểu này.</p></div>
<p><strong>Bài sai 4: thiếu <code>validation</code>.</strong></p>
<div class="out">$ node cham.mjs de sai-4-khong-validation
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
FAIL  validation  tên "Sai Ten" vẫn lọt qua plan
6/7 gates passed
[mã thoát: 1]</div>
<p><strong>Bài sai 5: máy chấm hụt.</strong> Bài làm đúng mọi thứ, chỉ đổi <code>.test</code> thành <code>.com</code> trong nội dung bản ghi. Với DNS thật, đó là ba bản ghi đổi nội dung trên môi trường chạy. Máy chấm bản đầu cho qua cả bảy cửa:</p>
<div class="out">$ node cham.mjs de sai-5-doi-gia-tri
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo hoặc xoá bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
7/7 gates passed
[mã thoát: 0]</div>
<p>Còn plan thì thấy rõ ba bản ghi bị sửa tại chỗ (dấu <code>~</code>):</p>
<div class="out">$ terraform plan   # trên state gốc, bài làm đã đổi .test thành .com
  # terraform_data.dns["api"] will be updated in-place
  # terraform_data.dns["goc"] will be updated in-place
  # terraform_data.dns["www"] will be updated in-place
  # terraform_data.kho_cu will be updated in-place
  # (imported from "kho-cu-01")
Plan: 1 to import, 0 to add, 4 to change, 0 to destroy.
[mã thoát: 0]</div>
<p>Cửa <code>moved</code> bản đầu chỉ đếm "tạo" và "xoá" nên bỏ qua "sửa tại chỗ". Lý do nó hụt: tôi viết cửa dựa trên lỗi tôi nghĩ tới (xoá và tạo lại), không phải mọi cách plan có thể khác. Chỉnh bằng cờ <code>--chat</code> (đã có trong <code>cham.mjs</code>), đếm thêm "updated in-place":</p>
<div class="out">$ node cham.mjs de sai-5-doi-gia-tri --chat
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
FAIL  moved       plan trên state gốc: 3 thao tác tạo, xoá hoặc sửa tại chỗ bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
6/7 gates passed
[mã thoát: 1]</div>
<p>Và lời giải thật vẫn xanh với cửa chặt hơn:</p>
<div class="out">$ node cham.mjs de giai --chat
PASS  fmt         đúng định dạng
PASS  validate    cấu hình hợp lệ
PASS  moved       plan trên state gốc: 0 thao tác tạo, xoá hoặc sửa tại chỗ bản ghi dns (cần 0)
PASS  import      kho_cu có id kho-cu-01 (đã nhập, không tạo mới)
PASS  idempotent  plan lần hai: không đổi gì
PASS  stable      bỏ "www": 0 thêm, 0 sửa, 1 xoá (cần 0, 0, 1)
PASS  validation  tên sai bị từ chối
7/7 gates passed
[mã thoát: 0]</div>
<p>Bài học cùng loại với bài 12.5: cho máy chấm xem lỗi bạn <strong>chưa nghĩ tới</strong> mới biết cửa hổng. Mỗi lần hụt là một cửa mới.</p>
<h4>Định dạng của mọi tệp .tf trong bài</h4>
<pre><code class="language-bash">terraform fmt -check -recursive -diff de giai sai-1-khong-moved sai-2-khong-import sai-3-state-mv sai-4-khong-validation sai-5-doi-gia-tri</code></pre>
<div class="out">$ terraform fmt -check -recursive -diff   # mọi .tf trong bài

[mã thoát: 0]</div>
<p>Không in gì và mã thoát 0 nghĩa là mọi tệp đã đúng định dạng.</p>
<h4>Phần B: playbook đã sửa</h4>
<pre><code class="language-yaml">---
- name: Prepare the LabFlow host
  hosts: labflow
  become: true
  tasks:
    - name: Install Docker and ufw
      ansible.builtin.apt:
        name:
          - docker.io
          - ufw
        state: present

    - name: Check Docker version
      ansible.builtin.command: docker --version
      changed_when: false

    - name: Initialise the database once
      ansible.builtin.command: /usr/local/bin/init-db.sh
      args:
        creates: /var/lib/labflow/.db-ready

    - name: Keep nginx enabled
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<div class="out">$ node ansible/lint-mo-phong.mjs ansible/playbook-tot.yml
MÔ PHỎNG (không phải ansible-lint thật) — bốn luật theo tên trong tài liệu ansible-lint (ansible.readthedocs.io/projects/lint)
khoá cấp cao của play đầu: name, hosts, become, tasks
0 vi phạm
[mã thoát: 0]</div>
<p>Bốn sửa: dùng tên đầy đủ <code>ansible.builtin.apt</code> (fqcn); <code>state: present</code> thay <code>latest</code> (package-latest); <code>changed_when: false</code> cho lệnh chỉ đọc và <code>creates:</code> cho lệnh chỉ chạy một lần (no-changed-when); thêm <code>name</code> cho task thứ ba (name[missing]). Đây là kết quả của <strong>mô phỏng</strong> (đọc YAML và so từng luật), không phải của <code>ansible-lint</code> thật.</p>
<h4>Phần C: mẫu trả lời</h4>
<p><strong>Câu 1:</strong> "Em viết ba khối <code>moved</code>, mỗi bản ghi một khối, từ địa chỉ có số sang địa chỉ có tên. Plan trên state gốc cho 0 thêm và 0 xoá. Em không dùng <code>state mv</code> vì lệnh đó gõ tay, chỉ sửa một state và không ai duyệt; trong lab, mọi state khác vẫn thấy sáu thao tác tạo và xoá. <code>moved</code> nằm trong code nên môi trường nào cũng nhận." <strong>Câu 2:</strong> "Viết <code>resource</code> khớp thực tế, thêm <code>import</code> với id <code>kho-cu-01</code>. Em biết đã vào khi plan lần hai báo <code>No changes</code> và <code>state show</code> cho id <code>kho-cu-01</code> chứ không phải một id ngẫu nhiên." <strong>Câu 3:</strong> "Máy em xanh chỉ nói state của em ổn. Máy chấm dựng state gốc riêng và vẫn đỏ ở bài đi đường tắt. Em chỉ tin bằng chứng chạy lại được trên máy khác."</p>
<h4>Cách tự cài bài làm sai thứ sáu</h4>
<p>Chép <code>giai</code> thành <code>sai-cua-toi</code> và phá một thứ: ví dụ đổi tên một khoá trong <code>moved</code> thành khoá không có (<code>"wwww"</code>), hoặc bỏ <code>alltrue</code>. <em>Dự đoán trước</em> cửa nào đỏ, ghi ra giấy, rồi chạy. Nếu máy chấm đỏ ở cửa khác với dự đoán, đó là lúc học được nhiều nhất.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>giai/main.tf</code> sang <code>bai-lam/main.tf</code>. Chạy <code>node cham.mjs de bai-lam</code> và ghi dòng tổng.</li>
<li>Trong <code>bai-lam/main.tf</code>, thêm <code>"blog"</code> vào <code>default</code> của <code>ban_ghi</code> và chạy lại máy chấm. Dự đoán trước: cửa nào đổi, vì sao (có thể hơn một cửa đổi)?</li>
<li>Bỏ khối <code>moved</code> của <code>"api"</code>. Dự đoán trước, rồi chạy. Có bao nhiêu thao tác tạo hoặc xoá được báo?</li>
<li>Chạy <code>node cham.mjs de bai-lam --chat</code> và so với lần không có <code>--chat</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn có hai output máy chấm (một cho bản đúng, một cho bản bỏ <code>moved</code> của <code>"api"</code>) và nói bằng lời vì sao dòng <code>moved</code> đổi giữa hai bản.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">take-home (bài làm ở nhà)</span><span class="v">Bài kiểm tra bạn làm một mình, nộp lại, được chấm theo tiêu chí rõ.</span></div>
<div class="kv"><span class="k">refactor (tái cấu trúc)</span><span class="v">Đổi cách viết mà không đổi thứ đang chạy; ở đây plan phải không tạo hay xoá gì.</span></div>
<div class="kv"><span class="k">gate (cửa chấm)</span><span class="v">Một phép kiểm tự động có kết quả PASS hoặc FAIL kèm lý do.</span></div>
<div class="kv"><span class="k">moved block (khối đổi nhãn)</span><span class="v">Khối trong code nói "địa chỉ cũ giờ là địa chỉ mới", để state không bị hiểu nhầm là mất tài nguyên.</span></div>
<div class="kv"><span class="k">import block (khối nhập)</span><span class="v">Khối trong code nói "món đã có ngoài đời mang id này thuộc về địa chỉ này"; có từ Terraform 1.5.</span></div>
<div class="kv"><span class="k">baseline (trạng thái gốc)</span><span class="v">State trước khi bạn đổi gì; máy chấm tự dựng nó để không tin state của bạn.</span></div>
<div class="kv"><span class="k">lint (kiểm luật viết)</span><span class="v">Đọc mã và báo vi phạm quy ước mà không chạy nó.</span></div>
<div class="kv"><span class="k">mô phỏng (simulation)</span><span class="v">Chương trình tự viết bắt chước quy tắc của công cụ thật; không phải công cụ đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Refactor hạ tầng đang chạy chỉ an toàn khi <code>plan</code> trên state gốc cho 0 tạo và 0 xoá; <code>moved</code> và <code>import</code> là hai khối làm được điều đó.</li>
<li>Cửa xanh chỉ có nghĩa khi cửa đó từng có khả năng đỏ; chạy máy chấm lên đề trống và lên bài sai là cách biết.</li>
<li><code>state mv</code> sửa MỘT state, bằng tay và không ai duyệt; <code>moved</code> nằm trong code nên mọi người và CI nhận.</li>
<li>Máy chấm hụt khi chỉ kiểm lỗi người viết nghĩ tới; mỗi lần hụt thành một cửa mới.</li>
<li>Terraform trong lab là công cụ thật (1.5.7); phần Ansible là mô phỏng bốn luật, không thay <code>ansible-lint</code>.</li>
<li>Ba câu vấn đáp của bạn cần một câu thẳng, một "vì sao" và một bằng chứng chạy lại được.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: Refactoring (moved block)</span><span class="lc-sub">Trang chính thức về khối <code>moved</code> và các cách đổi nhãn tài nguyên mà không phá state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform: Import</span><span class="lc-sub">Khối <code>import</code>, cách nhập tài nguyên có sẵn, và sinh cấu hình từ tài nguyên đã nhập.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">ansible-lint: danh sách luật</span><span class="lc-sub">Mô tả đầy đủ từng luật; dùng để đối chiếu với bốn luật mô phỏng trong bài.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem 31/01/2017</span><span class="lc-sub">Bài học "bộ kiểm chưa từng bắt lỗi thật thì chưa đáng tin".</span></span>
</a>
</div>
`,
    },
    {
      title: "13.6 — Chapter 13 quiz|||13.6 — Kiểm tra Chương 13",
      slug: "iac-13-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về sensitive trong state, plan đã lưu bị cũ, bền qua reboot, count so với for_each, import có thay thế, validation và postcondition, biểu thức console, state mv và moved.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Quiz</span>
<h2>An answer you can say is not yet an answer you have seen</h2>
<p class="lead">Eight situations from Chapter 13, in lesson order, 12 minutes. The chapter was about being asked: the Terraform Associate exam, the Red Hat EX294 practical exam, six interview questions and a take-home lab. So each question here is shaped like something an examiner or interviewer could really put in front of you, and each answer rests on a real check: Terraform 1.5.7 (local resources only, no network) for seven questions, and one small simulation (question 3) that says so on its first line. Everything is recorded in <code>chay/iac-13-5-quiz/01-kiem-cau-hoi.txt</code> and <code>02-mo-phong-reboot.txt</code>.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1 Terraform Associate</a> · 3 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-2-ansible-cert">13.2 EX294 and Ansible skills</a> · 4–5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">13.3 Interview questions</a> · 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">13.4 Associate objectives mapped to the course</a> · 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-lab">13.5 Lab 13</a>. Two or more wrong: redo the 13.5 lab, because it makes you break the rename and import gates on purpose.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what <code>sensitive = true</code> hides on the screen and what it does not hide in the state file.</li>
<li>I know what Terraform does with a saved plan file when the state has changed since it was made.</li>
<li>I can tell "the module made the service run now" from "the service is still there after a reboot".</li>
<li>I can explain why <code>count</code> over a list is dangerous when you remove the middle item, and I read an import plan to its last line: "to import" does not mean "nothing will change".</li>
<li>I can say what each of the three checks looks at: validation checks an input value, precondition checks before a resource is created or changed (at plan time when the value is already known), postcondition checks after, once the resource exists.</li>
<li>I know why <code>terraform state mv</code> on one laptop does not migrate the other environments, and what does.</li>
</ul>
<h3>The thread of Chapter 13</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">13.1</span><span class="lz-t">The exam</span><span class="lz-d">Eight areas, seven statements you can run: plan, state, moved, sensitive, locks; read the date on the official page.</span></div>
<div class="lz-step"><span class="lz-k">13.2</span><span class="lz-t">The practical exam</span><span class="lz-d">EX294: the examiner looks at the machine, after a reboot; running now is not surviving later.</span></div>
<div class="lz-step"><span class="lz-k">13.3</span><span class="lz-t">The interview</span><span class="lz-d">State, two people at once, count against for_each, import and drift, replace order: answers backed by an experiment.</span></div>
<div class="lz-step"><span class="lz-k">13.4</span><span class="lz-t">The map</span><span class="lz-d">37 objectives against the lessons; the gaps are custom conditions, functions and HCP Terraform.</span></div>
<div class="lz-step"><span class="lz-k">13.5</span><span class="lz-t">The take-home</span><span class="lz-d">Refactor with moved, import an old object, fix a playbook; a grader that must itself be shown to turn red.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I know the answer, so I have seen it".</strong> Four of these questions have a wrong option that sounds exactly like what you would say in an interview: "the password is hidden" (1), "the apply rolled back" (6), "import means nothing changes" (5), "the code is shared so the plan is the same" (8). Each is false for a reason you can only be sure of by running the command once. The habit that separates a memorised answer from a known one is the same each time: ask "what would I see on the screen if this were true?", then run the smallest example and look (the 13.1 lab and the 13.5 lab do exactly this, and they use <code>terraform_data</code> so you need no cloud account).</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first week as a DevOps intern on an outsourced project you will probably be asked to read someone else's plan before it is applied, and to say "this one is safe" or "this one is not". The five habits of this chapter are the whole of that skill: read every line of the plan and not only the total (question 4), treat "1 to import" as a plan to be read (5), remember that a red apply may have created something (6), remember that a rename is a state change in every environment (8), and test persistence with a reboot instead of trusting "the task ran" (3). For one person on one VPS, cuongthai.com shows why the lock and the saved plan exist even without Terraform: on 03/07/2026 and again on 06/07/2026 two deploy processes started by pushes to <code>main</code> raced each other (a 500 on the feed, then a backend container stuck at <code>Exited (137)</code>); the fix was to drop deploy-on-push and deploy only with a script run by hand, which is the one-person version of "only one apply at a time". A VPS plus a script is enough while one person changes it; the lock, the saved plan and the review start to pay off when a second person can change the same thing.</p></div>
<h3>📌 Where to read more</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Terraform: sensitive data in state</span><span class="lc-sub">The official page behind question 1: what sensitive hides, and why the state must be protected.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform: refactoring with moved blocks</span><span class="lc-sub">The official page behind question 8: how a moved block lets every environment follow a rename.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: custom conditions and checks</span><span class="lc-sub">Validation, precondition, postcondition and check, the page behind question 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Kiểm tra</span>
<h2>Câu trả lời nói được chưa chắc là câu trả lời đã thấy tận mắt</h2>
<p class="lead">Tám tình huống của Chương 13, xếp theo thứ tự bài, làm trong 12 phút. Cả chương nói về chuyện bị hỏi: đề thi Terraform Associate, kỳ thi thực hành Red Hat EX294, sáu câu phỏng vấn và một bài take-home (bài làm mang về nhà). Nên mỗi câu ở đây có hình dạng của thứ giám khảo hay người phỏng vấn thật sự có thể đặt trước mặt bạn, và mỗi đáp án dựa trên một phép kiểm thật: Terraform 1.5.7 (chỉ tài nguyên cục bộ, không cần mạng) cho bảy câu, cùng một mô phỏng nhỏ (câu 3) có ghi rõ ở dòng đầu. Tất cả được ghi ở <code>chay/iac-13-5-quiz/01-kiem-cau-hoi.txt</code> và <code>02-mo-phong-reboot.txt</code>.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-1-terraform-associate">13.1 Terraform Associate</a> · câu 3 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-2-ansible-cert">13.2 EX294 và kỹ năng Ansible</a> · câu 4–5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-3-cau-hoi">13.3 Câu hỏi phỏng vấn</a> · câu 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">13.4 Đối chiếu đề cương Associate với khoá này</a> · câu 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-lab">13.5 Lab 13</a>. Sai từ hai câu trở lên thì làm lại lab 13.5, vì lab bắt bạn tự phá cửa đổi tên và cửa import một cách có chủ ý.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được <code>sensitive = true</code> che gì trên màn hình và KHÔNG che gì trong tệp state.</li>
<li>Tôi biết Terraform làm gì với tệp plan đã lưu khi state đã đổi kể từ lúc tạo plan.</li>
<li>Tôi phân biệt được "tác vụ làm dịch vụ chạy ngay bây giờ" với "dịch vụ vẫn còn sau một lần reboot".</li>
<li>Tôi giải thích được vì sao <code>count</code> trên một danh sách nguy hiểm khi xoá phần tử ở giữa, và tôi đọc plan của import tới dòng cuối: "to import" không có nghĩa là "sẽ không đổi gì".</li>
<li>Tôi nói được ba phép kiểm nhìn vào gì: validation kiểm giá trị đầu vào, precondition kiểm trước khi tạo hoặc sửa tài nguyên (ngay lúc plan nếu giá trị đã biết), postcondition kiểm sau, khi tài nguyên đã tồn tại.</li>
<li>Tôi biết vì sao <code>terraform state mv</code> trên một laptop không chuyển giúp các môi trường khác, và cái gì làm được việc đó.</li>
</ul>
<h3>Mạch của Chương 13</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">13.1</span><span class="lz-t">Kỳ thi</span><span class="lz-d">Tám mảng, bảy mệnh đề chạy được: plan, state, moved, sensitive, khoá; đọc ngày ghi trên trang chính thức.</span></div>
<div class="lz-step"><span class="lz-k">13.2</span><span class="lz-t">Thi thực hành</span><span class="lz-d">EX294: giám khảo nhìn vào cái máy, sau một lần reboot; chạy được ngay chưa phải là còn lại về sau.</span></div>
<div class="lz-step"><span class="lz-k">13.3</span><span class="lz-t">Phỏng vấn</span><span class="lz-d">State, hai người cùng lúc, count so với for_each, import và drift, thứ tự thay thế: câu trả lời có thí nghiệm đỡ lưng.</span></div>
<div class="lz-step"><span class="lz-k">13.4</span><span class="lz-t">Tấm bản đồ</span><span class="lz-d">37 mục tiêu đặt cạnh các bài; chỗ hổng là điều kiện tuỳ chỉnh, hàm và HCP Terraform.</span></div>
<div class="lz-step"><span class="lz-k">13.5</span><span class="lz-t">Bài mang về</span><span class="lz-d">Refactor bằng moved, import một đối tượng cũ, sửa playbook; máy chấm cũng phải được chứng minh là biết đỏ.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi biết đáp án nghĩa là tôi đã thấy nó".</strong> Bốn câu của quiz này có một phương án sai nghe y như điều bạn sẽ nói khi phỏng vấn: "mật khẩu đã bị che" (1), "apply đã hoàn tác" (6), "import nghĩa là không đổi gì" (5), "mã dùng chung nên plan giống nhau" (8). Mỗi cái sai vì một lý do mà bạn chỉ chắc chắn khi đã chạy lệnh một lần. Thói quen phân biệt câu trả lời thuộc lòng với câu trả lời đã biết luôn giống nhau: tự hỏi "nếu điều này đúng thì mình sẽ thấy gì trên màn hình?", rồi chạy ví dụ nhỏ nhất và nhìn (lab 13.1 và lab 13.5 làm đúng việc này, và dùng <code>terraform_data</code> nên bạn không cần tài khoản cloud nào).</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu làm intern DevOps ở một dự án outsourcing, nhiều khả năng bạn được nhờ đọc plan của người khác trước khi apply và nói "cái này an toàn" hay "cái này không". Năm thói quen của chương này chính là toàn bộ kỹ năng đó: đọc từng dòng của plan chứ không chỉ dòng tổng (câu 4), coi "1 to import" là một bản plan phải đọc (5), nhớ rằng apply đỏ có thể đã tạo ra thứ gì đó (6), nhớ rằng đổi tên là thay đổi state ở MỌI môi trường (8), và thử độ bền bằng một lần reboot thay vì tin "tác vụ đã chạy" (3). Với một người trên một VPS, cuongthai.com cho thấy vì sao có khoá và có plan đã lưu ngay cả khi không dùng Terraform: ngày 03/07/2026 rồi lại 06/07/2026, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau (feed trả lỗi 500, rồi container backend chết ở <code>Exited (137)</code>); cách sửa là bỏ deploy-khi-push và chỉ deploy bằng một script chạy tay, tức là phiên bản một người của "mỗi lúc chỉ một apply". Một VPS cộng một script là đủ khi chỉ một người sửa nó; khoá, plan đã lưu và lượt duyệt chỉ bắt đầu đáng giá khi có người thứ hai cùng sửa một thứ.</p></div>
<h3>📌 Đọc thêm ở đâu</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Terraform: dữ liệu nhạy cảm trong state</span><span class="lc-sub">Trang chính thức đứng sau câu 1: sensitive che gì, và vì sao phải bảo vệ state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform: refactor bằng khối moved</span><span class="lc-sub">Trang chính thức đứng sau câu 8: khối moved giúp mọi môi trường theo kịp một lần đổi tên thế nào.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: điều kiện tuỳ chỉnh và check</span><span class="lc-sub">Validation, precondition, postcondition và check, trang đứng sau câu 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A variable db_password is marked sensitive = true and used in a resource input and in an output. After apply, a teammate says \"the password is safe, Terraform hides it\". Which statement is true?|||Biến db_password được đánh dấu sensitive = true và dùng trong input của một tài nguyên và trong một output. Sau apply, một đồng đội nói \"mật khẩu an toàn rồi, Terraform che nó đi\". Phát biểu nào đúng?",
            "options": [
              "sensitive = true encrypts the value inside terraform.tfstate, so the state file can be committed|||sensitive = true mã hoá giá trị bên trong terraform.tfstate, nên có thể commit tệp state",
              "The value is hidden everywhere, including terraform output db_password, which prints <sensitive>|||Giá trị bị che ở mọi nơi, kể cả terraform output db_password vốn in <sensitive>",
              "It is masked on screen, but the state file and terraform output db_password still show it|||Nó bị che trên màn hình, nhưng tệp state và terraform output db_password vẫn lộ nó",
              "The value is kept out of the state when the backend is remote|||Giá trị không được ghi vào state khi backend là từ xa"
            ],
            "correctIndex": 2,
            "explanation": "C. Real run (Terraform 1.5.7, terraform_data, a made-up password): plan shows \"password = (sensitive value)\", apply prints \"db_password = <sensitive>\", terraform output lists \"<sensitive>\" — but terraform output db_password prints the value in quotes, and grep -c finds it on 3 lines of terraform.tfstate. B is the tempting mistake: it is true of the list, false of the named output. A and D invent protections that sensitive does not give; it only changes what the CLI prints. Real protection is on the state: a backend with encryption and narrow read access (lessons 4.2–4.3).|||C. Phép chạy thật (Terraform 1.5.7, terraform_data, mật khẩu tự bịa): plan hiện \"password = (sensitive value)\", apply in \"db_password = <sensitive>\", terraform output liệt kê \"<sensitive>\" — nhưng terraform output db_password in giá trị ra trong dấu nháy, và grep -c tìm thấy nó ở 3 dòng của terraform.tfstate. B là lỗi dễ mắc nhất: đúng với danh sách, sai với output gọi đúng tên. A và D tự nghĩ ra lớp bảo vệ mà sensitive không có; nó chỉ đổi cái CLI in ra. Bảo vệ thật nằm ở state: backend có mã hoá và quyền đọc hẹp (bài 4.2–4.3).",
            "points": 1
          },
          {
            "question": "Ha runs terraform plan -out=ha.tfplan at 09:00 and gets it reviewed. At 09:30 Nam applies another change to the same state. At 10:00 Ha runs terraform apply ha.tfplan. What happens?|||Hà chạy terraform plan -out=ha.tfplan lúc 09:00 và nhờ người xem. Lúc 09:30 Nam apply một thay đổi khác lên cùng state. Lúc 10:00 Hà chạy terraform apply ha.tfplan. Chuyện gì xảy ra?",
            "options": [
              "Terraform refuses with \"Saved plan is stale\", because the state has changed since the plan|||Terraform từ chối với \"Saved plan is stale\", vì state đã đổi kể từ lúc lập plan",
              "Terraform applies Ha's plan on top of Nam's change and merges both|||Terraform apply plan của Hà đè lên thay đổi của Nam và gộp cả hai",
              "Terraform applies Ha's plan and silently overwrites Nam's change, because the plan file wins|||Terraform apply plan của Hà và lặng lẽ ghi đè thay đổi của Nam, vì tệp plan luôn thắng",
              "Terraform asks \"Do you want to perform these actions?\" again, because a saved plan is only a suggestion|||Terraform hỏi lại \"Do you want to perform these actions?\", vì plan đã lưu chỉ là gợi ý"
            ],
            "correctIndex": 0,
            "explanation": "A. Real run (Terraform 1.5.7, local state): Ha's plan said \"0 to add, 1 to change\"; after Nam's apply, apply ha.tfplan stopped with \"Error: Saved plan is stale — the given plan file can no longer be applied because the state was changed by another operation after the plan was created\", and a fresh plan against the new state said \"No changes\". Lesson 13.1 only said this from the documentation; this run is the first time the course sees it. D is wrong twice: a saved plan is applied without a prompt when it is valid, and here it is refused. This is also why the pipeline of 12.3 plans again after merge.|||A. Phép chạy thật (Terraform 1.5.7, state cục bộ): plan của Hà ghi \"0 to add, 1 to change\"; sau khi Nam apply, apply ha.tfplan dừng với \"Error: Saved plan is stale — the given plan file can no longer be applied because the state was changed by another operation after the plan was created\", còn một plan mới trên state mới ghi \"No changes\". Bài 13.1 mới chỉ nói điều này theo tài liệu; phép chạy này là lần đầu khoá thấy tận mắt. D sai hai lần: plan đã lưu hợp lệ thì apply KHÔNG hỏi lại, và ở đây nó bị từ chối. Cũng vì thế đường ống ở 12.3 plan lại sau khi merge.",
            "points": 1
          },
          {
            "question": "An EX294-style task: after your playbook runs, the examiner reboots the machine and then checks. The playbook has: nginx service started + enabled; vsftpd service started only (on RHEL a freshly installed vsftpd is disabled until someone enables it); firewalld https with permanent: true only; firewalld http with permanent: false and immediate: true. Which row is the correct pair \"right after the run | after the reboot\" for the four items (nginx, vsftpd, https, http)?|||Một đề kiểu EX294: sau khi playbook chạy xong, giám khảo khởi động lại máy rồi mới chấm. Playbook có: dịch vụ nginx started + enabled; dịch vụ vsftpd chỉ started (trên RHEL, vsftpd mới cài mặc định ở trạng thái disabled cho tới khi có người enable); firewalld https chỉ permanent: true; firewalld http với permanent: false và immediate: true. Hàng nào là cặp đúng \"ngay sau khi chạy | sau reboot\" cho bốn mục (nginx, vsftpd, https, http)?",
            "options": [
              "Right after: all four pass | after reboot: all four pass, because Ansible made them the \"desired state\"|||Ngay sau: cả bốn đạt | sau reboot: cả bốn đạt, vì Ansible đã đưa chúng về \"trạng thái mong muốn\"",
              "Right after: nginx, vsftpd pass; https, http fail | after reboot: nginx, vsftpd, https pass|||Ngay sau: nginx, vsftpd đạt; https, http trượt | sau reboot: nginx, vsftpd, https đạt",
              "Right after: nginx, https pass | after reboot: nginx, https, http pass|||Ngay sau: nginx, https đạt | sau reboot: nginx, https, http đạt",
              "Right after: nginx, vsftpd, http pass; https fails | after reboot: nginx and https pass; vsftpd and http fail|||Ngay sau: nginx, vsftpd, http đạt; https trượt | sau reboot: nginx và https đạt; vsftpd và http trượt"
            ],
            "correctIndex": 3,
            "explanation": "D. SIMULATION, not Ansible (02-mo-phong-reboot.mjs reads web-reboot.yml with js-yaml and applies two rules from the ansible.builtin.service and ansible.posix.firewalld documentation: a service survives a reboot only if enabled; a firewall rule survives only if permanent, and is open now only if immediate). Result: right after the run vsftpd is up (started) and http is open (immediate), https is not yet open (permanent only); after the reboot vsftpd is gone (a fresh vsftpd install is disabled by default, and the task never enabled it; this is why the example is vsftpd and not chronyd, which RHEL-family systems enable on install and which would survive the reboot anyway) and http is gone (not permanent), https is open. The sim ignores everything else (packages, module names). The tempting wrong answer is A: \"desired state\" holds for the moment the task ran, not for the next boot. The lesson is 13.2: the examiner looks at the machine, so test with a real reboot.|||D. MÔ PHỎNG, không phải Ansible (02-mo-phong-reboot.mjs đọc web-reboot.yml bằng js-yaml rồi áp hai quy tắc trong tài liệu ansible.builtin.service và ansible.posix.firewalld: dịch vụ chỉ sống sau reboot nếu enabled; luật tường lửa chỉ còn sau reboot nếu permanent, và chỉ mở ngay nếu immediate). Kết quả: ngay sau khi chạy, vsftpd đang chạy (started) và http đang mở (immediate), https chưa mở (chỉ permanent); sau reboot vsftpd mất (vsftpd mới cài mặc định là disabled và tác vụ không enable nó; vì thế ví dụ dùng vsftpd chứ không dùng chronyd, thứ mà họ RHEL bật sẵn khi cài nên vẫn sống sau reboot) và http mất (không permanent), https mở. Mô phỏng bỏ qua mọi thứ khác (gói, tên module). Đáp án sai dễ chọn nhất là A: \"trạng thái mong muốn\" đúng cho lúc tác vụ chạy, không đúng cho lần khởi động sau. Bài học của 13.2: giám khảo nhìn vào cái máy, nên phải thử bằng một lần reboot thật.",
            "points": 1
          },
          {
            "question": "The DNS records are made with count = length(var.names) and the list is [\"blog\", \"api\", \"shop\"]. Someone deletes \"api\" from the MIDDLE of the list and the plan shows \"1 to add, 0 to change, 2 to destroy\". What happened and what is the structural fix?|||Các bản ghi DNS được tạo bằng count = length(var.names) và danh sách là [\"blog\", \"api\", \"shop\"]. Có người xoá \"api\" ở GIỮA danh sách và plan hiện \"1 to add, 0 to change, 2 to destroy\". Chuyện gì đã xảy ra và cách sửa về cấu trúc là gì?",
            "options": [
              "Terraform is buggy with lists; the fix is to run terraform apply -refresh=false|||Terraform lỗi với danh sách; cách sửa là chạy terraform apply -refresh=false",
              "count tracks position: \"shop\" moved from [2] to [1]; key the records by name with for_each|||count bám theo vị trí: \"shop\" trượt từ [2] sang [1]; hãy gắn bản ghi theo tên bằng for_each",
              "Only \"api\" is destroyed; the other two numbers are Terraform counting its own bookkeeping|||Chỉ \"api\" bị xoá; hai con số còn lại là Terraform đếm sổ sách nội bộ",
              "The plan is wrong because list order must be alphabetical; sort the list and the plan will show \"1 to destroy\"|||Plan sai vì thứ tự danh sách phải theo bảng chữ cái; sắp xếp lại danh sách thì plan sẽ hiện \"1 to destroy\""
            ],
            "correctIndex": 1,
            "explanation": "B. Real run (Terraform 1.5.7, terraform_data with triggers_replace standing in for a record name): with count the plan lists \"terraform_data.rec[1] must be replaced\" and \"rec[2] will be destroyed (because index [2] is out of range for count)\" — \"Plan: 1 to add, 0 to change, 2 to destroy\". The same removal with for_each = toset(var.names) lists only rec[\"api\"] will be destroyed — \"Plan: 0 to add, 0 to change, 1 to destroy\". With real DNS records the replaced \"shop\" would be a moment where the site name does not answer. C is the tempting mistake: the extra numbers are real actions on real objects. A good plan review means reading every line, not only the summary (interview question 4 of lesson 13.3).|||B. Phép chạy thật (Terraform 1.5.7, terraform_data với triggers_replace đóng vai tên bản ghi): với count, plan liệt kê \"terraform_data.rec[1] must be replaced\" và \"rec[2] will be destroyed (because index [2] is out of range for count)\" — \"Plan: 1 to add, 0 to change, 2 to destroy\". Cùng việc xoá đó với for_each = toset(var.names) chỉ liệt kê rec[\"api\"] will be destroyed — \"Plan: 0 to add, 0 to change, 1 to destroy\". Với bản ghi DNS thật, \"shop\" bị thay nghĩa là có một khoảnh khắc tên miền đó không trả lời. C là lỗi dễ mắc nhất: các con số thừa là hành động thật trên đồ vật thật. Duyệt plan tốt nghĩa là đọc từng dòng, không chỉ dòng tổng kết (câu phỏng vấn số 4 của bài 13.3).",
            "points": 1
          },
          {
            "question": "You write an import block for an existing server and a resource with triggers_replace = \"ubuntu-22.04\" that does not match what the object has. terraform plan prints \"Plan: 1 to import, 1 to add, 0 to change, 1 to destroy\" and a warning. How do you read it?|||Bạn viết khối import cho một máy chủ sẵn có và một resource có triggers_replace = \"ubuntu-22.04\" không khớp với thứ đối tượng thật đang có. terraform plan in \"Plan: 1 to import, 1 to add, 0 to change, 1 to destroy\" kèm một cảnh báo. Bạn đọc nó thế nào?",
            "options": [
              "\"1 to import\" means the object is simply being adopted; the add and destroy are cosmetic and can be applied|||\"1 to import\" nghĩa là đối tượng chỉ được nhận về; phần add và destroy chỉ là hình thức, cứ apply được",
              "Import and replace cancel out, so the real server keeps running untouched|||Import và thay thế triệt tiêu nhau, nên máy chủ thật cứ chạy yên",
              "Import always fails when the code differs, so nothing will be applied|||Import luôn lỗi khi mã khác thật, nên sẽ không apply gì cả",
              "The server would be imported, then destroyed and created again; fix the code before you apply|||Máy chủ sẽ được nhập về rồi bị xoá và tạo lại; hãy sửa mã trước khi apply"
            ],
            "correctIndex": 3,
            "explanation": "D. Real run (Terraform 1.5.7, import block on a terraform_data with id web-cu-01): with the mismatching triggers_replace the plan prints \"must be replaced\", \"(imported from \"web-cu-01\")\" and \"Warning: this will destroy the imported resource\", total \"1 to import, 1 to add, 0 to change, 1 to destroy\". After the line is removed the plan prints \"1 to import, 0 to add, 0 to change, 0 to destroy\", and apply ends \"Resources: 1 imported, 0 added, 0 changed, 0 destroyed\". Import brings an object under management; it does not promise the code matches it. A is the tempting mistake. terraform_data is a stand-in: with a real provider the attributes that force replacement are different, so read each plan (lesson 13.3, question 5; the lab of 13.5).|||D. Phép chạy thật (Terraform 1.5.7, khối import trên một terraform_data có id web-cu-01): với triggers_replace không khớp, plan in \"must be replaced\", \"(imported from \"web-cu-01\")\" và \"Warning: this will destroy the imported resource\", tổng \"1 to import, 1 to add, 0 to change, 1 to destroy\". Khi bỏ dòng đó đi, plan in \"1 to import, 0 to add, 0 to change, 0 to destroy\", và apply kết thúc \"Resources: 1 imported, 0 added, 0 changed, 0 destroyed\". Import đưa một đối tượng vào quản lý; nó không hứa rằng mã khớp với đối tượng. A là lỗi dễ mắc nhất. terraform_data chỉ là đồ thế: với provider thật, thuộc tính nào buộc thay thế sẽ khác, nên phải đọc từng plan (bài 13.3, câu 5; lab của 13.5).",
            "points": 1
          },
          {
            "question": "A variable has validation ttl >= 60. A resource has a postcondition self.output.ttl >= 300. A teammate runs apply with ttl=120 after a green plan. The apply ends in red with \"Resource postcondition failed\". What is the state of the world?|||Một biến có validation ttl >= 60. Một resource có postcondition self.output.ttl >= 300. Một đồng đội chạy apply với ttl=120 sau một plan xanh. Apply kết thúc đỏ với \"Resource postcondition failed\". Tình trạng lúc đó ra sao?",
            "options": [
              "The resource exists and is in the state; the red apply says the result broke a rule|||Resource đã được tạo và nằm trong state; apply đỏ nghĩa là kết quả phạm luật",
              "Nothing was created: a failed postcondition rolls the whole apply back|||Chưa có gì được tạo: postcondition hỏng sẽ hoàn tác cả lần apply",
              "Only validation would have caught it; postconditions only run in terraform test|||Chỉ validation mới bắt được; postcondition chỉ chạy trong terraform test",
              "The resource was created but marked tainted, so the next apply recreates it automatically|||Resource được tạo nhưng bị đánh dấu tainted, nên lần apply sau tự tạo lại"
            ],
            "correctIndex": 0,
            "explanation": "A. Real run (Terraform 1.5.7): validation with ttl=5 stops at plan (\"Invalid value for variable\", nothing created). With ttl=120 the plan is green (\"1 to add\"), because self.output is unknown until apply; the apply prints \"Creation complete\" and then \"Error: Resource postcondition failed\". terraform state list then shows terraform_data.record, terraform state show prints it with ttl = 120 and no tainted mark, and plan -var ttl=120 fails again with the same error. Applying ttl=600 ends \"Resources: 0 added, 1 changed, 0 destroyed\". B is the tempting mistake (terraform does not roll back); D is wrong because no tainted mark appeared. Validation guards inputs before anything happens; postcondition guards results after it has happened (lesson 13.4).|||A. Phép chạy thật (Terraform 1.5.7): validation với ttl=5 dừng ngay ở plan (\"Invalid value for variable\", chưa tạo gì). Với ttl=120 thì plan xanh (\"1 to add\"), vì self.output chưa biết cho tới lúc apply; apply in \"Creation complete\" rồi \"Error: Resource postcondition failed\". terraform state list khi đó hiện terraform_data.record, terraform state show in nó với ttl = 120 và không có dấu tainted, và plan -var ttl=120 lại lỗi cùng lỗi đó. Apply với ttl=600 kết thúc \"Resources: 0 added, 1 changed, 0 destroyed\". B là lỗi dễ mắc nhất (Terraform không hoàn tác); D sai vì không có dấu tainted nào xuất hiện. Validation canh ĐẦU VÀO trước khi có chuyện gì; postcondition canh KẾT QUẢ sau khi chuyện đã xảy ra (bài 13.4).",
            "points": 1
          },
          {
            "question": "With locals sites = { www = {ttl=60, proxied=true}, api = {ttl=60, proxied=false}, blog = {ttl=120, proxied=false} }, an exam question asks the values of length([for k, v in local.sites : k if v.ttl < 300 && !v.proxied]) and try(local.sites[\"shop\"].ttl, 0). Which pair is right?|||Với locals sites = { www = {ttl=60, proxied=true}, api = {ttl=60, proxied=false}, blog = {ttl=120, proxied=false} }, một câu thi hỏi giá trị của length([for k, v in local.sites : k if v.ttl < 300 && !v.proxied]) và try(local.sites[\"shop\"].ttl, 0). Cặp nào đúng?",
            "options": [
              "3 and an error \"Invalid index\"|||3 và lỗi \"Invalid index\"",
              "1 and 0|||1 và 0",
              "2 and 0|||2 và 0",
              "2 and null|||2 và null"
            ],
            "correctIndex": 2,
            "explanation": "C. Real run in terraform console (Terraform 1.5.7): the list expression returns [\"api\", \"blog\"] (the keys in sorted order, only the entries with ttl below 300 AND not proxied: www has ttl 60 but is proxied, so the AND drops it), so length is 2; try(local.sites[\"shop\"].ttl, 0) returns 0 because try catches the \"Invalid index\" error and gives the fallback. Without try, local.sites[\"shop\"].ttl is an \"Error: Invalid index\". lookup(local.sites, \"shop\", {...}) gives a default for a missing KEY of a map, while try also catches other errors. A (3) is the OR mistake: with || the filter also lets www through (ttl 60 is below 300), so the list is [api, blog, www], length 3 (the Q7 run prints it); B (1) is an undercount: it keeps only one of the two matching entries. D forgets that the second argument of try is the fallback value. Console is the cheapest way to answer such questions: type them (lesson 13.4).|||C. Phép chạy thật trong terraform console (Terraform 1.5.7): biểu thức danh sách trả [\"api\", \"blog\"] (các khoá theo thứ tự sắp xếp, chỉ những mục có ttl dưới 300 VÀ không bật proxy: www có ttl 60 nhưng đang bật proxy nên VÀ loại nó), nên length là 2; try(local.sites[\"shop\"].ttl, 0) trả 0 vì try bắt lỗi \"Invalid index\" và đưa giá trị dự phòng. Không có try thì local.sites[\"shop\"].ttl là \"Error: Invalid index\". lookup(local.sites, \"shop\", {...}) cho giá trị mặc định khi thiếu KHOÁ của map, còn try bắt cả các lỗi khác. A (3) là lỗi HOẶC: với || bộ lọc cho www lọt qua nữa (ttl 60 nhỏ hơn 300), danh sách thành [api, blog, www], length 3 (lần chạy Q7 có in ra); B (1) là đếm thiếu: chỉ giữ một trong hai mục thoả điều kiện. D quên rằng đối số thứ hai của try là giá trị dự phòng. Console là cách rẻ nhất để trả lời loại câu này: cứ gõ thử (bài 13.4).",
            "points": 1
          },
          {
            "question": "A PR renames terraform_data.web to terraform_data.site. Lin runs terraform state mv terraform_data.web terraform_data.site against the dev state; plan in dev says \"No changes\". The code is merged with no moved block. What does plan show in prod, which has its own state?|||Một PR đổi tên terraform_data.web thành terraform_data.site. Lin chạy terraform state mv terraform_data.web terraform_data.site trên state của dev; plan ở dev báo \"No changes\". Mã được merge mà không có khối moved. Plan ở prod, nơi có state riêng, hiện gì?",
            "options": [
              "\"No changes\" too, because both environments share the same code and Terraform compares code only|||Cũng \"No changes\", vì hai môi trường dùng chung mã và Terraform chỉ so mã với nhau",
              "\"Plan: 1 to add, 0 to change, 1 to destroy\": state mv edited only the dev state|||\"Plan: 1 to add, 0 to change, 1 to destroy\": state mv chỉ sửa state của dev",
              "Terraform refuses to plan in prod until someone runs state mv there|||Terraform từ chối plan ở prod cho tới khi có người chạy state mv ở đó",
              "\"Plan: 0 to add, 1 to change, 0 to destroy\": the resource is renamed in place|||\"Plan: 0 to add, 1 to change, 0 to destroy\": resource được đổi tên tại chỗ"
            ],
            "correctIndex": 1,
            "explanation": "B. Real run (Terraform 1.5.7, two directories with the same code and separate local states standing for dev and prod): after state mv in dev, plan says \"No changes\"; plan in prod says \"terraform_data.site will be created\", \"terraform_data.web will be destroyed (because terraform_data.web is not in configuration)\" and \"1 to add, 0 to change, 1 to destroy\". After a moved block is added to the code, plan in prod says \"terraform_data.web has moved to terraform_data.site\" with \"0 to add, 0 to change, 0 to destroy\", and apply ends \"0 added, 0 changed, 0 destroyed\". A is the tempting mistake: code is shared, state is not. This is the same trap as bad submission 3 in the lab of 13.5, and the reason state mv stays an emergency tool while moved goes through a pull request.|||B. Phép chạy thật (Terraform 1.5.7, hai thư mục cùng mã và state cục bộ riêng đóng vai dev và prod): sau state mv ở dev, plan báo \"No changes\"; plan ở prod báo \"terraform_data.site will be created\", \"terraform_data.web will be destroyed (because terraform_data.web is not in configuration)\" và \"1 to add, 0 to change, 1 to destroy\". Sau khi thêm khối moved vào mã, plan ở prod báo \"terraform_data.web has moved to terraform_data.site\" với \"0 to add, 0 to change, 0 to destroy\", và apply kết thúc \"0 added, 0 changed, 0 destroyed\". A là lỗi dễ mắc nhất: mã thì dùng chung, state thì không. Đây là cái bẫy của bài nộp sai số 3 trong lab 13.5, và là lý do state mv chỉ là đồ cấp cứu còn moved thì đi qua pull request.",
            "points": 1
          }
        ]
      },
    },
  ],
};
